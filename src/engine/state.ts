// Estado de la partida y acciones. Todo se guarda en localStorage tras cada
// acción: decisiones, firmas, pagos, provisionales y deudas sobreviven a una recarga.
import { APPLICANTS, APPOINTMENTS, DAYS, DOCS } from '../data/cases';
import { DECREES } from '../data/decrees';
import { ECONOMY, EXPENSES } from '../data/story';
import { grade, type Grade } from './audit';
import { assess, collectFacts, type Assessment } from './rules';
import type { Appointment, CaseVariant, DayNum, Declaration, HistoryCondition, Verdict } from './types';

const SAVE_KEY = 'decreto-de-manana.save.v1';
export const AID = 200;

export interface Payment { id: string; applicant: string; appointment: string; day: DayNum; amount: number; decree: string; kind: 'ordinario' | 'provisional' }
export interface Provisional {
  applicant: string; appointment: string; day: DayNum; date: string; decree: string; payment: string; missingDoc: string;
  status: 'pendiente' | 'cerrado' | 'prorrogado' | 'reintegro'; extensions: number;
  /** Expediente tal como se firmó: al cerrarlo se evalúa con estos papeles más los nuevos. */
  docs: string[]; declared: Declaration;
}
export interface Debt { applicant: string; amount: number; day: DayNum; reason: string }

export interface CaseRecord {
  appointment: string;
  applicant: string;
  day: DayNum;
  mode: 'application' | 'closing';
  verdict: Verdict;
  attached: string[];
  missingDoc?: string;
  signature: boolean;
  decree: string;
  asked?: string;
  grade: Grade;
}

export interface Current {
  appointment: string;
  variant: number;
  asked?: string;
  docs: string[];
  declared: Declaration;
  attached: string[];
  verdict?: Verdict;
  missingDoc?: string;
  stamped?: Verdict;
  /** Dónde se estampó el sello sobre la hoja del expediente (en %). */
  stampAt?: { x: number; y: number; rot: number };
  /** Líneas del diálogo mostradas (persona: 'p', funcionario: 'f'). */
  log: { who: 'p' | 'f' | 'sys'; text: string }[];
  /** Papeles que ya ha entregado por la ranura (llegan de uno en uno). */
  delivered?: string[];
  /** Papeles sobre la mesa: posición y si siguen doblados. */
  open: Record<string, { x: number; y: number; z: number; folded?: boolean }>;
}

export interface GameState {
  version: 1;
  day: DayNum;
  phase: 'morning' | 'desk' | 'audit' | 'home' | 'final';
  queue: number;
  current?: Current;
  records: CaseRecord[];
  payments: Payment[];
  provisionals: Provisional[];
  debts: Debt[];
  signatures: Partial<Record<DayNum, string>>;
  /** Gastos de casa pagados cada noche. */
  home: { day: DayNum; bought: string[] }[];
}

export function newGame(): GameState {
  return { version: 1, day: 1, phase: 'morning', queue: 0, records: [], payments: [], provisionals: [], debts: [], signatures: {}, home: [] };
}

export function load(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as GameState;
    if (s.version !== 1) return null;
    s.home ??= [];
    return s;
  } catch {
    return null;
  }
}

export function save(s: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch {
    /* sin almacenamiento: se juega igual */
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* nada */
  }
}

// ------------------------------------------------------------------ consultas

export const dayAppointments = (day: DayNum) => APPOINTMENTS.filter((a) => a.day === day);
export const appointmentById = (id: string) => APPOINTMENTS.find((a) => a.id === id)!;

export function pendingProvisional(s: GameState, applicant: string): Provisional | undefined {
  return s.provisionals.find((p) => p.applicant === applicant && (p.status === 'pendiente' || p.status === 'prorrogado'));
}

function matches(s: GameState, applicant: string, c: HistoryCondition): boolean {
  if (c.kind === 'always') return true;
  if (c.kind === 'provisionalPending') return !!pendingProvisional(s, applicant);
  const last = [...s.records].reverse().find((r) => r.applicant === applicant && r.mode === 'application');
  if (c.kind === 'lastVerdict') return last?.verdict === c.verdict;
  return !s.payments.some((p) => p.applicant === applicant);
}

export function pickVariant(s: GameState, a: Appointment): number {
  const i = a.variants.findIndex((v) => matches(s, a.applicant, v.when));
  return i < 0 ? a.variants.length - 1 : i;
}

export function variantOf(s: GameState): CaseVariant | null {
  if (!s.current) return null;
  return appointmentById(s.current.appointment).variants[s.current.variant];
}

export function signatureFree(s: GameState): boolean {
  return !s.signatures[s.day];
}

/** Decreto y fecha con los que se evalúa el expediente actual. */
export function evaluationContext(s: GameState): { decree: string; date: string; prov?: Provisional } {
  const cur = s.current!;
  const a = appointmentById(cur.appointment);
  const v = a.variants[cur.variant];
  if (v.mode === 'closing') {
    const prov = pendingProvisional(s, a.applicant);
    if (prov) return { decree: prov.decree, date: prov.date, prov };
  }
  return { decree: DAYS[s.day].decree, date: DAYS[s.day].date };
}

function deskDocs(s: GameState): string[] {
  return DAYS[s.day].deskDocs;
}

/** Evaluación del caso con unos documentos y declaraciones concretos. */
function assessWith(s: GameState, docs: string[], declared: Declaration): Assessment {
  const cur = s.current!;
  const a = appointmentById(cur.appointment);
  const { decree, date, prov } = evaluationContext(s);
  if (prov) {
    docs = [...prov.docs, ...docs];
    declared = { ...prov.declared, ...declared };
  }
  const facts = collectFacts([...docs, ...deskDocs(s)], declared, APPLICANTS[a.applicant].address, date);
  return assess(facts, decree, DAYS[s.day].addressRegistry);
}

export function currentAssessment(s: GameState): Assessment | null {
  return s.current ? assessWith(s, s.current.docs, s.current.declared) : null;
}

// ------------------------------------------------------------------ acciones

export function startDay(s: GameState): void {
  s.phase = 'desk';
  s.queue = 0;
  s.current = undefined;
  save(s);
}

/** Llama al siguiente solicitante. Devuelve false si la cola del día se ha acabado. */
export function callNext(s: GameState): boolean {
  const list = dayAppointments(s.day);
  if (s.current) s.queue++;
  if (s.queue >= list.length) {
    s.current = undefined;
    s.phase = 'audit';
    save(s);
    return false;
  }
  const a = list[s.queue];
  const vi = pickVariant(s, a);
  const v = a.variants[vi];
  s.current = {
    appointment: a.id,
    variant: vi,
    docs: [...v.docs],
    declared: { ...(v.declares ?? {}) },
    attached: [],
    log: v.intro.map((text) => ({ who: 'p' as const, text })),
    open: {},
    delivered: [],
  };
  save(s);
  return true;
}

export function ask(s: GameState, questionId: string): void {
  const cur = s.current!;
  if (cur.asked || cur.stamped) return;
  const q = variantOf(s)!.questions.find((x) => x.id === questionId);
  if (!q) return;
  cur.asked = q.id;
  cur.log.push({ who: 'f', text: q.ask }, { who: 'p', text: q.answer });
  for (const d of q.gives ?? []) if (!cur.docs.includes(d)) {
    cur.docs.push(d);
  }
  if (q.declares) Object.assign(cur.declared, q.declares);
  save(s);
}

export function toggleArticle(s: GameState, id: string, on?: boolean): void {
  const cur = s.current;
  if (!cur || cur.stamped) return;
  const has = cur.attached.includes(id);
  const want = on ?? !has;
  if (want && !has) cur.attached.push(id);
  if (!want && has) cur.attached = cur.attached.filter((x) => x !== id);
  save(s);
}

export function setVerdict(s: GameState, v: Verdict | undefined): void {
  if (!s.current || s.current.stamped) return;
  s.current.verdict = v;
  save(s);
}

export function setMissingDoc(s: GameState, doc: string | undefined): void {
  if (!s.current || s.current.stamped) return;
  s.current.missingDoc = doc;
  save(s);
}

/** Comprobaciones de forma antes de sellar (no dicen si la decisión es correcta). */
export function stampProblems(s: GameState): string[] {
  const cur = s.current;
  if (!cur) return ['No hay expediente abierto.'];
  const out: string[] = [];
  if (cur.delivered && cur.delivered.length < cur.docs.length) out.push('Espere: aún le están entregando papeles.');
  if (!cur.verdict) out.push('Elija SÍ, NO o SÍ PROVISIONAL.');
  if (cur.verdict === 'SI' && !cur.attached.length) out.push('Un SÍ exige justificar los requisitos con artículos.');
  if (cur.verdict === 'NO' && !cur.attached.length) out.push('Un NO exige al menos un motivo de denegación (un artículo).');
  if (cur.verdict === 'PROV') {
    if (!cur.attached.some((id) => DECREES[evaluationContext(s).decree].articles.includes(id) && id === 'art-urgencia'))
      out.push('El provisional exige citar el artículo de urgencia.');
    if (!cur.missingDoc) out.push('Indique qué documento falta.');
    if (!signatureFree(s)) out.push('Ya ha gastado la firma personal de hoy.');
  }
  return out;
}

export function stamp(s: GameState): Grade | null {
  const cur = s.current;
  if (!cur || cur.stamped || stampProblems(s).length) return null;
  const a = appointmentById(cur.appointment);
  const v = a.variants[cur.variant];
  const ctx = evaluationContext(s);
  const known = assessWith(s, cur.docs, cur.declared);
  // ¿qué habría pasado preguntando otra cosa? (solo se puede hacer una pregunta)
  const alternatives = v.questions
    .filter((q) => q.id !== cur.asked)
    .map((q) => {
      const docs = [...v.docs, ...(q.gives ?? [])];
      const declared = { ...(v.declares ?? {}), ...(q.declares ?? {}) };
      return { question: q.ask, assessment: assessWith(s, docs, declared) };
    });
  const verdict = cur.verdict!;
  const g = grade({ verdict, attached: cur.attached, missingDoc: cur.missingDoc }, known, alternatives, v.mode, (ctx.prov?.extensions ?? 0) < 1);

  const signature = verdict === 'PROV';
  if (signature) s.signatures[s.day] = a.id;

  if (v.mode === 'application') {
    if (verdict !== 'NO') {
      const pay: Payment = { id: `pay-${a.id}`, applicant: a.applicant, appointment: a.id, day: s.day, amount: AID, decree: ctx.decree, kind: verdict === 'PROV' ? 'provisional' : 'ordinario' };
      s.payments.push(pay);
      if (verdict === 'PROV')
        s.provisionals.push({ applicant: a.applicant, appointment: a.id, day: s.day, date: ctx.date, decree: ctx.decree, payment: pay.id, missingDoc: cur.missingDoc!, status: 'pendiente', extensions: 0, docs: [...cur.docs], declared: { ...cur.declared } });
    }
  } else if (ctx.prov) {
    // cierre de provisional: nunca vuelve a pagar
    if (verdict === 'SI') ctx.prov.status = 'cerrado';
    else if (verdict === 'PROV') { ctx.prov.status = 'prorrogado'; ctx.prov.extensions++; }
    else {
      ctx.prov.status = 'reintegro';
      s.debts.push({ applicant: a.applicant, amount: AID, day: s.day, reason: 'Reintegro de pago provisional sin certificado' });
    }
  }

  s.records.push({ appointment: a.id, applicant: a.applicant, day: s.day, mode: v.mode, verdict, attached: [...cur.attached], missingDoc: cur.missingDoc, signature, decree: ctx.decree, asked: cur.asked, grade: g });
  cur.stamped = verdict;
  const reply = v.onStamp?.[verdict];
  if (reply) cur.log.push({ who: 'p', text: reply });
  save(s);
  return g;
}

export function finishAudit(s: GameState): void {
  s.phase = 'home';
  save(s);
}

// ------------------------------------------------------------------ economía de quien sella

/** ¿Consta en sus papeles que nació fuera? (para el «Complemento de Integración Preferente»). */
export function bornAbroad(applicant: string): boolean {
  return APPOINTMENTS.filter((a) => a.applicant === applicant)
    .flatMap((a) => a.variants.flatMap((v) => [...v.docs, ...v.questions.flatMap((q) => q.gives ?? [])]))
    .some((id) => DOCS[id]?.facts?.birthplace?.foreign);
}

export interface IncomeLine { label: string; amount: number }

export function dayIncome(s: GameState, day: DayNum): { lines: IncomeLine[]; total: number } {
  const lines: IncomeLine[] = [{ label: 'Sueldo del día', amount: ECONOMY.salary }];
  for (const r of s.records.filter((x) => x.day === day)) {
    const name = APPLICANTS[r.applicant].name.split(' ')[0];
    if (r.mode === 'application' && r.verdict === 'NO') {
      lines.push({ label: `Prima Antifraude · denegación a ${name}`, amount: ECONOMY.bonusDenial });
      if (bornAbroad(r.applicant)) lines.push({ label: `Complemento de Integración Preferente · ${name} nació fuera`, amount: ECONOMY.bonusForeign });
    }
    if (r.grade.result === 'error') lines.push({ label: `Multa de auditoría · expediente de ${name}`, amount: -ECONOMY.penaltyError });
  }
  return { lines, total: lines.reduce((t, l) => t + l.amount, 0) };
}

const spent = (day: DayNum, bought: string[]) => EXPENSES[day].filter((e) => bought.includes(e.id)).reduce((t, e) => t + e.amount, 0);

/** Ahorros al llegar a casa la noche de `day` (antes de pagar los gastos de esa noche). */
export function savingsAtNight(s: GameState, day: DayNum): number {
  let money = ECONOMY.startSavings;
  for (let d = 1 as DayNum; d <= day; d = (d + 1) as DayNum) {
    money += dayIncome(s, d).total;
    if (d < day) money -= spent(d, s.home.find((h) => h.day === d)?.bought ?? []);
  }
  return money;
}

export function finalSavings(s: GameState): number {
  const last = s.home[s.home.length - 1];
  return last ? savingsAtNight(s, last.day) - spent(last.day, last.bought) : ECONOMY.startSavings;
}

/** Paga los gastos elegidos (si llega) y pasa a la mañana siguiente o al informe final. */
export function finishHome(s: GameState, bought: string[]): boolean {
  const money = savingsAtNight(s, s.day);
  if (spent(s.day, bought) > money) return false;
  s.home = s.home.filter((h) => h.day !== s.day);
  s.home.push({ day: s.day, bought: [...bought] });
  if (s.day < 3) {
    s.day = (s.day + 1) as DayNum;
    s.phase = 'morning';
  } else s.phase = 'final';
  s.queue = 0;
  s.current = undefined;
  save(s);
  return true;
}

// ------------------------------------------------------------------ informe final

export function summary(s: GameState) {
  const paid = s.payments.reduce((t, p) => t + p.amount, 0);
  const debt = s.debts.reduce((t, d) => t + d.amount, 0);
  const errors = s.records.filter((r) => r.grade.result === 'error').length;
  const missed = s.records.filter((r) => r.grade.result === 'missed').length;
  return { paid, debt, errors, missed, cases: s.records.length };
}

/** Tres consecuencias crueles, deducidas de lo que ha pasado. */
export function consequences(s: GameState): string[] {
  const rec = (app: string) => s.records.find((r) => r.appointment === app);
  const out: { p: number; t: string }[] = [];
  const denied = s.records.filter((r) => r.mode === 'application' && r.verdict === 'NO').length;
  const apps = s.records.filter((r) => r.mode === 'application').length || 1;
  const gone = new Set(s.records.filter((r) => r.verdict === 'NO' && r.mode === 'application').map((r) => r.applicant)).size;
  out.push({ p: 10, t: `Se ha reducido la cola en un ${Math.round((denied / apps) * 100)} %. ${gone === 1 ? 'Una persona ha' : `${gone} personas han`} dejado de venir.` });

  const n1 = rec('d1-nora'), n2 = rec('d2-nora');
  if (n1?.verdict === 'NO' && n2?.verdict === 'NO') out.push({ p: 9, t: 'Nora Villacís dejó el piso del Sauce el día 12. Lo dejó limpio: limpiar es su trabajo.' });
  else if (n1?.verdict === 'PROV' && n2?.mode === 'closing' && n2.verdict === 'SI') out.push({ p: 6, t: 'El expediente de Nora está cerrado y conforme. Febrero está pagado. Marzo es un problema de otro decreto.' });
  else if (n2?.verdict === 'NO' && n2.mode === 'closing') out.push({ p: 9, t: 'A Nora se le reclama un reintegro por un certificado que trajo en mano. El recurso tarda once meses.' });

  const lucDebt = s.debts.find((d) => d.applicant === 'lucia');
  if (lucDebt) out.push({ p: 9, t: 'Lucía Herrán debe 200 € al Ayuntamiento. Su nueva dirección consta como «desconocida», lo que agilizará mucho el cobro.' });
  else if (rec('d3-lucia')?.verdict === 'PROV') out.push({ p: 5, t: 'A Lucía le prorrogaron un día. Un día es exactamente lo que dura una prórroga.' });

  const s1 = rec('d1-samir'), s2 = rec('d2-samir');
  if (s1?.verdict === 'SI' && s2?.verdict === 'SI') out.push({ p: 7, t: 'Samir cobró dos días seguidos. El algoritmo lo ha marcado como «sospechosamente necesitado».' });
  else if (s2?.verdict === 'NO') out.push({ p: 8, t: 'Yasmina ha dibujado otro gato en el margen de la denegación de su padre. Este llora.' });

  const pr = rec('d3-presidente'), mt = rec('d3-mateo');
  if (pr?.verdict === 'NO') out.push({ p: 8, t: 'El presidente ha recurrido el artículo 5, que él mismo propuso. La asamblea lo estudiará; él preside la asamblea.' });
  else if (pr && mt?.verdict === 'NO') out.push({ p: 9, t: 'Av. del Progreso, 3: un buzón, tres hogares, una sola ayuda. Adivine para quién.' });

  if (rec('d1-rodrigo')?.verdict === 'SI') out.push({ p: 6, t: 'Rodrigo le ha puesto un 10 en la encuesta. La encuesta ha sido anulada por conflicto de intereses.' });
  if (rec('d3-awa')?.verdict === 'NO') out.push({ p: 8, t: 'Las tres familias del albergue La Esperanza han sido suspendidas por vivir donde el Ayuntamiento las alojó.' });
  if (rec('d2-ivan')?.verdict === 'SI') out.push({ p: 5, t: 'Iván cobró dos días antes de cumplir los requisitos. Su gato lo celebró durmiendo.' });

  const pq = rec('d1-paquita');
  if (pq?.verdict === 'SI' && n1?.verdict === 'NO') out.push({ p: 7, t: 'Doña Paquita cobró la ayuda y le dio a Nora, su asistenta, «una propina»: cinco euros y un táper que hay que devolverle.' });
  const fa = rec('d2-fatima');
  if (fa?.verdict === 'NO') out.push({ p: 8, t: 'Fátima ha recurrido adjuntando un mapa. El recurso lo estudia alguien que también necesita el mapa.' });
  else if (fa?.verdict === 'SI') out.push({ p: 5, t: 'Fátima pidió que le corrigieran la ficha. Ahora pone «Melilla (?)».' });
  const da = rec('d2-dario');
  if (da?.verdict === 'NO') out.push({ p: 7, t: 'El vídeo «Me discriminan por español» lleva 400.000 visitas. Usted sale pixelado. Su madre le ha reconocido igual.' });
  else if (da?.verdict === 'SI') out.push({ p: 8, t: 'Darío cobró la ayuda con 1.140 € de ingresos y lo contó en directo. Auditoría estaba entre los espectadores.' });
  if (rec('d3-ortega')?.verdict === 'NO') out.push({ p: 7, t: 'Ramón Ortega ha dejado de repartir folletos. Ahora reparte recursos de alzada, portal por portal.' });

  const errors = s.records.filter((r) => r.grade.result === 'error').length;
  if (errors === 0) out.push({ p: 4, t: 'Auditoría impecable. Nadie sabe si eso es una buena noticia.' });
  else if (errors >= 4) out.push({ p: 4, t: `Ha cometido ${errors} errores de auditoría. Le han propuesto para jefe de sección.` });

  const skipped = (id: string) => s.home.filter((h) => EXPENSES[h.day].some((e) => e.id === id) && !h.bought.includes(id)).length;
  if (skipped('medicinas') >= 2) out.push({ p: 9, t: 'Tu madre ha pasado dos noches sin medicinas. La Prima Antifraude cubrirá el taxi a urgencias, si deniegas lo suficiente la semana que viene.' });
  if (s.records.filter((r) => r.mode === 'application' && r.verdict === 'NO' && r.grade.result !== 'error' && bornAbroad(r.applicant)).length >= 2)
    out.push({ p: 7, t: 'Jefatura le felicita por su «sensibilidad con el arraigo». Le han puesto de ejemplo en un PowerPoint.' });

  return out.sort((a, b) => b.p - a.p).slice(0, 3).map((o) => o.t);
}
