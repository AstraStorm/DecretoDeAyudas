// Cada partida, otro país: el umbral de ingresos de cada decreto y lo que gana
// cada persona cambian con la semilla, y algunos días de la historia traen un
// anexo con un requisito más. Todo se aplica sobre los datos fijos y se deshace
// al empezar otra partida (restoreVariety).
import { APPOINTMENTS, DAYS, DOCS } from './cases';
import { ARTICLES, DECREES } from './decrees';
import { euros } from './docs';
import type { Article, ArticleRule } from '../engine/types';

type Rng = () => number;
function mulberry(a: number): Rng {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T>(r: Rng, xs: T[]): T => xs[Math.floor(r() * xs.length)];

/** Umbrales base de la historia (los que están escritos en los datos). */
const BASE = [700, 850, 900];

/** Economía de la partida: cuánto se mueve el umbral «normal» y los demás. */
export const econ = { shift: 0, t: { 700: 700, 850: 850, 900: 900 } as Record<number, number> };

// copia de lo original, para poder deshacer
const ORIG = {
  docs: new Map<string, { income: number; lines: [string, string][] }>(),
  arts: new Map<string, { text: string; rule: ArticleRule }>(),
  decrees: new Map<string, { articles: string[]; changed: string[]; circular?: string; preamble?: string }>(),
  days: new Map<number, { morning: string[]; memo: string[]; chatter: string[] }>(),
  texts: new Map<object, Record<string, unknown>>(),
};
for (const d of Object.values(DOCS)) if (d.facts?.income !== undefined) ORIG.docs.set(d.id, { income: d.facts.income, lines: d.lines.map((l) => [...l] as [string, string]) });
for (const a of Object.values(ARTICLES)) ORIG.arts.set(a.id, { text: a.text, rule: { ...a.rule } as ArticleRule });
for (const d of Object.values(DECREES)) ORIG.decrees.set(d.id, { articles: [...d.articles], changed: [...d.changed], circular: d.circular, preamble: d.preamble });
for (const d of Object.values(DAYS)) ORIG.days.set(d.day, { morning: [...d.morning], memo: [...d.memo], chatter: [...d.chatter] });
const STORY_ARTICLES = new Set(Object.keys(ARTICLES));

/** Cambia cada umbral escrito en un texto por el de esta partida (sin tocar «3.900» ni «1.900»). */
function mapThresholds(text: string): string {
  return text.replace(/(?<![\d.,])(700|720|849|850|899|900)(?![\d])/g, (m) => {
    const n = Number(m);
    const base = n === 720 ? 700 : n === 849 ? 850 : n === 899 ? 900 : n;
    return String(econ.t[base] + (n - base));
  });
}

/** Lo que gana alguien en esta partida: queda al mismo lado de cada umbral (y los casos al límite, igual de al límite). */
function mapIncome(x: number, r: Rng): number {
  if (x >= 1100) return x;
  for (const b of BASE) if (Math.abs(x - b) <= 30) return econ.t[b] + (x - b);
  const anchors: [number, number][] = [[0, 0], [700, econ.t[700]], [850, econ.t[850]], [900, econ.t[900]], [1100, 1100]];
  let i = 0;
  while (i < anchors.length - 2 && x > anchors[i + 1][0]) i++;
  const [x0, y0] = anchors[i], [x1, y1] = anchors[i + 1];
  const y = y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  // un poco de ruido dentro del mismo tramo, sin acercarse a los bordes
  const lo = (i === 0 ? Math.max(150, y0 + 20) : y0 + 32), hi = y1 - 32;
  const noisy = Math.max(lo, Math.min(hi, y + (r() - 0.5) * 80));
  return Math.round(noisy / 5) * 5;
}

const fmt = (n: number) => (n >= 1000 ? `${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, '0')}` : String(n));

/** Guarda una vez el texto original de algo que se va a reescribir. */
function keep(o: object, keys: string[]): Record<string, unknown> {
  let saved = ORIG.texts.get(o);
  if (!saved) {
    saved = {};
    for (const k of keys) saved[k] = JSON.parse(JSON.stringify((o as Record<string, unknown>)[k] ?? null));
    ORIG.texts.set(o, saved);
  }
  return saved;
}

/** Anexos que pueden caer en un día de la historia (un requisito más). */
const ANNEXES: { id: string; title: string; text: string; rule: ArticleRule; note: string }[] = [
  { id: 'anx-esfuerzo', title: 'Anexo · Cultura del esfuerzo', text: 'Solo cuentan los **ingresos por trabajo**. Quien cobre una **pensión o un subsidio** no tiene derecho: «ya cobra del Estado», dice el concejal, que cobra del Estado.', rule: { kind: 'workersOnly' }, note: 'Anexo de última hora: pensiones y subsidios, fuera.' },
  { id: 'anx-joven', title: 'Anexo · Plan Juventud Valdemora', text: 'Solo pueden cobrar las personas de **hasta 45 años**. «Los mayores ya tienen piso», según el preámbulo.', rule: { kind: 'age', max: 45 }, note: 'Anexo: solo hasta 45 años. Los mayores, que tiren de piso.' },
  { id: 'anx-madurez', title: 'Anexo · Madurez Responsable', text: 'Solo pueden cobrar las personas de **30 años o más**. Los jóvenes «que vuelvan con sus padres».', rule: { kind: 'age', min: 30 }, note: 'Anexo: los menores de 30, a casa de sus padres.' },
  { id: 'anx-natalidad', title: 'Anexo · Plan Natalidad', text: 'La ayuda es solo para quien **acredite un menor a su cargo** con el libro de familia. «Sin niños no hay futuro, y sin futuro no hay ayuda.»', rule: { kind: 'minorRequired' }, note: 'Anexo: sin libro de familia, no hay ayuda.' },
];

/** Aplica la economía y los anexos de la semilla `seed` (deshace antes lo de otra partida). */
export function applyVariety(seed: number): void {
  restoreVariety();
  const r = mulberry(seed * 48271 + 11);
  // umbrales: el «normal» se mueve entre −150 y +150; los recortes, con su propia distancia
  econ.shift = pick(r, [-150, -120, -100, -80, -50, -30, 0, 30, 50, 80, 100, 120, 150]);
  econ.t[900] = 900 + econ.shift;
  econ.t[850] = econ.t[900] - pick(r, [30, 40, 50, 60, 80]);
  econ.t[700] = econ.t[850] - pick(r, [110, 130, 150, 170]);

  for (const a of Object.values(ARTICLES)) {
    if (!STORY_ARTICLES.has(a.id) || a.rule.kind !== 'income') continue;
    const base = ORIG.arts.get(a.id)!.rule as { below: number };
    a.rule = { ...a.rule, below: econ.t[base.below] ?? base.below };
    a.text = mapThresholds(ORIG.arts.get(a.id)!.text);
  }
  for (const d of Object.values(DECREES)) {
    const o = ORIG.decrees.get(d.id);
    if (!o) continue;
    if (o.circular) d.circular = mapThresholds(o.circular);
    if (o.preamble) d.preamble = mapThresholds(o.preamble);
  }
  for (const d of Object.values(DAYS)) {
    const o = ORIG.days.get(d.day);
    if (!o) continue;
    d.morning = o.morning.map(mapThresholds);
    d.memo = o.memo.map(mapThresholds);
    d.chatter = o.chatter.map(mapThresholds);
  }

  // sueldos y pensiones de la gente fija, y lo que dicen de ellos
  const changed = new Map<number, number>();
  for (const [id, o] of ORIG.docs) {
    const d = DOCS[id];
    const income = mapIncome(o.income, r);
    d.facts!.income = income;
    d.lines = o.lines.map(([k, v]) => [k, /€$/.test(v) && /percibir|mensual|importe|ingres/i.test(k) ? euros(income) : v] as [string, string]);
    if (!d.lines.some(([, v]) => v === euros(income))) {
      const last = d.lines.length - 1;
      d.lines[last] = [d.lines[last][0], euros(income)];
    }
    if (income !== o.income) changed.set(o.income, income);
  }
  for (const a of APPOINTMENTS) {
    for (const v of a.variants) {
      const own = [...v.docs, ...v.questions.flatMap((q) => q.gives ?? [])].filter((id) => ORIG.docs.has(id));
      if (!own.length) continue;
      const saved = keep(v, ['intro', 'questions', 'onStamp']) as { intro: string[]; questions: typeof v.questions; onStamp: typeof v.onStamp };
      const swap = (t: string) => {
        let out = t;
        for (const id of own) {
          const from = ORIG.docs.get(id)!.income, to = DOCS[id].facts!.income!;
          if (from === to) continue;
          out = out.replace(new RegExp(`(?<![\\d.,])${fmt(from).replace('.', '\\.')}(?![\\d])`, 'g'), fmt(to));
        }
        return mapThresholds(out);
      };
      v.intro = saved.intro.map(swap);
      v.questions = saved.questions.map((q) => ({ ...q, ask: swap(q.ask), answer: swap(q.answer) }));
      if (saved.onStamp) v.onStamp = Object.fromEntries(Object.entries(saved.onStamp).map(([k, t]) => [k, swap(t as string)]));
    }
  }

  // anexos: dos días de la historia (del 3 al 9) traen un requisito más
  const days = [3, 4, 5, 6, 7, 8, 9].sort(() => r() - 0.5).slice(0, 2);
  for (const day of days) {
    const decree = DECREES[DAYS[day]?.decree];
    if (!decree) continue;
    const kinds = new Set(decree.articles.map((id) => ARTICLES[id].rule.kind));
    const options = ANNEXES.filter((x) => !kinds.has(x.rule.kind));
    if (!options.length) continue;
    const x = pick(r, options);
    const id = `${x.id}-${day}`;
    ARTICLES[id] = { id, num: String(decree.articles.length + 1), title: x.title, text: x.text, rule: x.rule } as Article;
    decree.articles = [...decree.articles, id];
    decree.changed = [...decree.changed, id];
    DAYS[day].morning = [...DAYS[day].morning, `📎 ${x.note}`];
  }
}

/** Deja los datos fijos como estaban escritos. */
export function restoreVariety(): void {
  econ.shift = 0;
  econ.t = { 700: 700, 850: 850, 900: 900 };
  for (const [id, o] of ORIG.arts) { ARTICLES[id].text = o.text; ARTICLES[id].rule = { ...o.rule } as ArticleRule; }
  for (const id of Object.keys(ARTICLES)) if (id.startsWith('anx-')) delete ARTICLES[id];
  for (const [id, o] of ORIG.decrees) Object.assign(DECREES[id], { articles: [...o.articles], changed: [...o.changed], circular: o.circular, preamble: o.preamble });
  for (const [day, o] of ORIG.days) if (DAYS[day]) Object.assign(DAYS[day], { morning: [...o.morning], memo: [...o.memo], chatter: [...o.chatter] });
  for (const [id, o] of ORIG.docs) { DOCS[id].facts!.income = o.income; DOCS[id].lines = o.lines.map((l) => [...l] as [string, string]); }
  for (const [obj, saved] of ORIG.texts) for (const [k, v] of Object.entries(saved)) (obj as Record<string, unknown>)[k] = v === null ? undefined : JSON.parse(JSON.stringify(v));
}
