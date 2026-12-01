// Estado de la partida y acciones. Todo se guarda en localStorage tras cada
// acción. La gente generada sale de la semilla, así que no hace falta guardarla.
import { APPLICANTS, APPOINTMENTS, CAMPAIGN_DAYS, DAYS, DOCS } from '../data/cases';
import { ensureWorld, resetGenerated, setEndlessStart } from '../data/gen';
import { CUOTA_TELE, ECONOMY, expensesFor, penaltyFor, PRIMA_BANDERA, SHOP, type Offer } from '../data/story';
import { grade, type Grade } from './audit';
import { artLabel, assess, bestVerdict, collectFacts, VERDICT_RANK, type Assessment } from './rules';
import type { Appointment, CaseVariant, DayNum, Declaration, Gift, HistoryCondition, Verdict } from './types';
import { mafiaStamped, planBulletin, planTasks, taskLines, type Bulletin, type Task } from './tasks';

const SAVE_KEY = 'decreto-de-manana.save.v2';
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
  /** Sobre: cuánto, si era falso y si se lo quedó. */
  bribe?: { amount: number; fake: boolean; kept: boolean };
  /** Lo detuvo en vez de resolver (busca y captura). */
  detained?: boolean;
  /** Sellos FALSO/VÁLIDO puestos en sus papeles: falsos bien cazados y marcas equivocadas. */
  marks?: { caught: number; wrong: number };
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
  /** Qué hizo con el sobre. */
  bribe?: 'kept' | 'returned';
  /** Papeles ya devueltos a la persona por la ventanilla. */
  returned?: string[];
  /** Detenido: sus papeles se quedan para la Policía. */
  detained?: boolean;
  /** Exige saber por qué si se le deniega: hay que elegir el artículo. */
  mustJustify?: boolean;
  /** Motivo elegido para el NO (id de artículo). */
  reason?: string;
  /** Ya le ha escuchado su historia. */
  listened?: boolean;
  /** Sellos de más, por gusto, en la resolución impresa o en la hoja del expediente. */
  extraStamps?: { on: 'res' | 'file'; x: number; y: number; rot: number }[];
  /** Sellitos FALSO / VÁLIDO estampados en sus papeles (posición en % del papel). */
  marks?: Record<string, { v: DocMark; x: number; y: number; rot: number }>;
}

export type DocMark = 'FALSO' | 'VALIDO';

/** ¿El papel es falso o no vale? Manipulado, caducado o con un número que no es el de su identidad. */
export function docIsFake(s: GameState, id: string): boolean {
  const cur = s.current;
  const f = DOCS[id]?.facts;
  if (!f || !cur) return false;
  if (f.flaw) return true;
  if (f.identity && f.validUntil && f.validUntil < DAYS[s.day].date) return true;
  const idNum = cur.docs.map((d) => DOCS[d]?.facts).find((x) => x?.identity && x.dni)?.dni;
  return !!(idNum && f.dni && !f.identity && f.dni !== idNum);
}

const MARK_PROTESTS = [
  '¿Falso? ¡Si me lo dieron en la ventanilla de al lado!',
  'Oiga, eso es auténtico. Lo juro por mi madre.',
  '¿Cómo que falso? ¿Me está llamando mentiroso?',
  'Ese sello no se va a borrar, ¿eh? Luego me lo piden en otro sitio.',
  'Pues yo lo pagué como si fuera bueno.',
  'No me lo estropee, que es el único que tengo.',
];

/** Pone (o cambia) el sellito en un papel de la persona. Si es FALSO, protesta siempre: sea o no. */
export function markDoc(s: GameState, id: string, v: DocMark, at: { x: number; y: number; rot: number }): boolean {
  const cur = s.current;
  if (!cur || cur.stamped || !cur.docs.includes(id) || !DOCS[id]?.facts) return false;
  const was = cur.marks?.[id]?.v;
  cur.marks = { ...(cur.marks ?? {}), [id]: { v, ...at } };
  if (v === 'FALSO' && was !== 'FALSO') cur.log.push({ who: 'p', text: MARK_PROTESTS[Math.floor(Math.random() * MARK_PROTESTS.length)] });
  save(s);
  return true;
}

/** Frases de quien exige que le justifiquen la denegación. */
const DEMANDS = [
  'Y si me lo deniega, quiero saber por qué. Por escrito y con el artículo.',
  'Conozco mis derechos: si es que no, me dice qué artículo. Que mi cuñado es abogado. Bueno, estudió un año.',
  'Si me dice que no, me lo justifica. Lo voy a recurrir igual, pero quiero saber contra qué.',
];

export function setReason(s: GameState, articleId: string | undefined): void {
  if (!s.current || s.current.stamped) return;
  s.current.reason = articleId;
  save(s);
}

/** Id del papel de resolución que sale al sellar. */
export const resolutionId = (appointment: string) => `res-${appointment}`;

/** Papeles que hay que devolver antes de llamar al siguiente: los suyos y la resolución. */
export function returnables(s: GameState): string[] {
  const cur = s.current;
  if (!cur?.stamped) return [];
  if (cur.detained) return []; // sus papeles se quedan para la Policía
  return Object.keys(cur.open).filter((id) => cur.docs.includes(id) || id === resolutionId(cur.appointment));
}

/** Devuelve un papel por la ventanilla. */
export function giveBack(s: GameState, id: string): void {
  const cur = s.current;
  if (!cur?.open[id]) return;
  delete cur.open[id];
  (cur.returned ??= []).push(id);
  save(s);
}

/** Se puede llamar al siguiente: no hay nadie, o ya está sellado y con sus papeles devueltos. */
export const canCallNext = (s: GameState) => !s.current || (!!s.current.stamped && returnables(s).length === 0);

export interface WallItem { kind: Gift['kind']; label: string; day: DayNum }

export type Difficulty = 'facil' | 'normal' | 'dificil';
/** Dificultad: cuánto dura un minuto del reloj (ms reales) y cuánto pesan las multas. */
export const DIFFICULTY: Record<Difficulty, { label: string; ms: number; fine: number; note: string }> = {
  facil: { label: 'Fácil', ms: 950, fine: 0.5, note: 'Más tiempo y multas a mitad' },
  normal: { label: 'Normal', ms: 600, fine: 1, note: 'Como lo pensó Jefatura' },
  dificil: { label: 'Difícil', ms: 400, fine: 1.5, note: 'Menos tiempo y multas más altas' },
};
export const difficultyOf = (s: GameState): Difficulty => s.difficulty ?? 'normal';

export interface GameState {
  version: 2;
  seed: number;
  difficulty?: Difficulty;
  day: DayNum;
  phase: 'morning' | 'desk' | 'audit' | 'home' | 'final' | 'over';
  /** Motivo del final de partida (madre ingresada, desahucio…). */
  over?: string;
  queue: number;
  current?: Current;
  records: CaseRecord[];
  payments: Payment[];
  provisionals: Provisional[];
  debts: Debt[];
  signatures: Partial<Record<DayNum, string>>;
  /** Gastos de casa pagados cada noche. */
  home: { day: DayNum; bought: string[] }[];
  /** Regalos colgados en la pared de la garita. */
  wall: WallItem[];
  /** Minutos de jornada transcurridos hoy (la ventanilla abre a las 9:00). */
  clock?: number;
  /** Gente sin cita que ha llegado a la cola cada día (se regenera con la semilla). */
  extra?: Record<number, number>;
  /** Recados y trabajitos de la Familia. */
  tasks?: Task[];
  /** Encargos rechazados a la Familia (a la segunda, se acabó). */
  mafiaRefused?: number;
  /** Dónde ha dejado en la mesa los objetos que le han dado para otros. */
  itemPos?: Record<string, { x: number; y: number }>;
  /** Dónde ha colocado usted cada cosa colgada en la ventanilla (en %). */
  wallPos?: Record<string, { x: number; y: number }>;
  /** Historias escuchadas (cuántas veces se paró a escuchar). */
  listened?: number;
  /** A quién escuchó y qué le contó (para acordarse por la noche). */
  heard?: { day: DayNum; name: string; line: string }[];
  /** Carteles de busca y captura de cada día. */
  bulletins?: Bulletin[];
  /** Primer día jugado (6 si se empezó directamente en modo infinito). */
  startDay?: DayNum;
  /** Decisiones que mueven la historia (y deciden el final). */
  flags?: Record<string, boolean>;
  /** Sucesos del día (apagón, manifestación…) y si ya han pasado. */
  events?: DayEvent[];
}

const applicantOf = (appt: string) => appointmentById(appt)?.applicant ?? '';

/** Reparte los encargos del día (por la mañana, para que la nota de la Familia llegue antes de abrir). */
export function planDay(s: GameState): void {
  s.tasks = (s.tasks ?? []).filter((t) => t.day !== s.day);
  const appts = dayAppointments(s.day).map((a) => a.id);
  s.tasks.push(...planTasks(s.seed, s.day, appts));
  planEvents(s);
  // la Policía busca a alguien (uno de ellos vendrá hoy)
  const today = new Set(dayAppointments(s.day).map((a) => a.applicant));
  const others = Object.values(APPLICANTS).filter((a) => a.generated && !today.has(a.id)).map((a) => ({ name: a.name, look: a.look }));
  s.bulletins = (s.bulletins ?? []).filter((b) => b.day !== s.day);
  const b = planBulletin(s.seed, s.day, appts.filter((id) => !(s.tasks ?? []).some((t) => t.to === id || t.from === id)), others);
  if (b) s.bulletins.push(b);
  registerBulletin(s);
}

/** Cartel del día (en la mesa, como un papel más). */
export const bulletinToday = (s: GameState) => (s.bulletins ?? []).find((b) => b.day === s.day);
export const bulletinId = (day: DayNum) => `busca-${day}`;
export function registerBulletin(s: GameState): void {
  const b = bulletinToday(s);
  if (b) DOCS[bulletinId(s.day)] = { id: bulletinId(s.day), type: 'busca', title: 'Busca y captura · Policía Local', lines: [], faces: b.faces };
}

/** Detiene a quien está en la ventanilla en vez de resolver. Acierta si estaba en busca y captura. */
export function detain(s: GameState): Grade | null {
  const cur = s.current;
  if (!cur || cur.stamped) return null;
  const a = appointmentById(cur.appointment);
  const name = APPLICANTS[a.applicant].name;
  const b = bulletinToday(s);
  const face = b?.faces.find((f) => f.appt === a.id);
  const g: Grade = face
    ? { result: 'ok', message: `Detenido: ${name}, en busca y captura por «${face.crime}».`, articles: [] }
    : { result: 'error', message: `Detención ilegal: ${name} no estaba en busca y captura. La Policía le ruega que deje de detener a gente «por su aspecto».`, articles: [] };
  s.records.push({ appointment: a.id, applicant: a.applicant, day: s.day, mode: 'application', verdict: 'NO', attached: [], signature: false, decree: DAYS[s.day].decree, grade: g, detained: true });
  cur.stamped = 'NO';
  cur.detained = true;
  cur.log.push({ who: 'sys', text: face ? `🚨 Seguridad se lleva a ${name}. La Policía Local ya viene de camino.` : `🚨 Seguridad se lleva a ${name}, que no entiende nada. Medio pasillo le está grabando.` });
  save(s);
  return g;
}

export const tasksToday = (s: GameState) => (s.tasks ?? []).filter((t) => t.day === s.day);
/** Lo que tiene guardado en el cajón para entregar. */
export const drawer = (s: GameState) => tasksToday(s).filter((t) => t.status === 'held');

/** Entrega un objeto del cajón a quien está en la ventanilla. Devuelve si era para esa persona. */
export function giveItem(s: GameState, taskId: string): boolean {
  const t = tasksToday(s).find((x) => x.id === taskId);
  if (!t || t.status !== 'held' || s.current?.appointment !== t.to) return false;
  t.status = 'done';
  s.current.log.push({ who: 'p', text: t.kind === 'mafia-deliver' ? 'Bien. Muy bien. La Familia se acordará de usted.' : '¡Ay, gracias! No sabe el favor que me hace.' });
  save(s);
  return true;
}

export type EventKind = 'apagon' | 'manifestacion' | 'vigilancia' | 'huelga' | 'redada' | 'simulacro' | 'paloma' | 'gotera' | 'tele' | 'tarta' | 'llamada' | 'sistema' | 'desmayo' | 'okupas';
export interface DayEvent { day: DayNum; kind: EventKind; at: number; done?: boolean }

/** Sucesos que pueden pasar cualquier día (además de los fijos de la historia). */
const RANDOM_EVENTS: EventKind[] = ['redada', 'simulacro', 'paloma', 'gotera', 'tele', 'tarta', 'llamada', 'sistema', 'desmayo', 'okupas', 'apagon', 'manifestacion'];

/** Sucesos fijos de la historia; en el modo infinito, al azar. */
const STORY_EVENTS: Record<number, EventKind[]> = { 4: ['apagon'], 6: ['manifestacion'], 7: ['vigilancia'], 8: ['apagon'], 9: ['huelga', 'manifestacion'] };

export function planEvents(s: GameState): void {
  s.events = (s.events ?? []).filter((e) => e.day !== s.day);
  let h = (s.seed ^ (s.day * 2654435761)) >>> 0;
  const r = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
  const kinds: EventKind[] = [...(STORY_EVENTS[s.day] ?? (s.day > 10 && r() < 0.35 ? [(['vigilancia', 'huelga'] as const)[Math.floor(r() * 2)]] : []))];
  // cada día pasan cosas: del día 2 en adelante, de dos a cuatro sucesos repartidos por la mañana
  if (s.day >= 2) {
    const pool = RANDOM_EVENTS.filter((k) => !kinds.includes(k));
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n && pool.length; i++) kinds.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  } else kinds.push('paloma');
  const timed: EventKind[] = kinds.filter((k) => k !== 'vigilancia' && k !== 'huelga');
  timed.forEach((kind, i) => {
    // repartidos: cada uno en su franja, para que no se pisen
    const slot = 250 / Math.max(1, timed.length);
    s.events!.push({ day: s.day, kind, at: 25 + Math.floor(slot * i + r() * slot * 0.7) });
  });
  for (const kind of kinds) if (!timed.includes(kind)) s.events.push({ day: s.day, kind, at: 0 });
}
export const eventsToday = (s: GameState) => (s.events ?? []).filter((e) => e.day === s.day);
export const hasEvent = (s: GameState, kind: DayEvent['kind']) => eventsToday(s).some((e) => e.kind === kind);
export const flag = (s: GameState, name: string) => !!s.flags?.[name];
export function setFlag(s: GameState, name: string): void { (s.flags ??= {})[name] = true; }

/** Jornada: de 9:00 a 14:00 (unos tres minutos reales). */
export const OPEN_AT = 9 * 60;
export const DAY_MINUTES = 5 * 60;
export const timeUp = (s: GameState) => (s.clock ?? 0) >= DAY_MINUTES;
export const clockLabel = (s: GameState) => {
  const m = OPEN_AT + Math.min(s.clock ?? 0, DAY_MINUTES);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** Avanza el reloj de la ventanilla. Devuelve true si justo ahora ha llegado la hora de cierre. */
export function tick(s: GameState, minutes: number): boolean {
  const before = timeUp(s);
  s.clock = Math.min(DAY_MINUTES, (s.clock ?? 0) + minutes);
  return !before && timeUp(s);
}

export function newGame(seed = Math.floor(Math.random() * 1e9), endless = false, difficulty: Difficulty = 'normal'): GameState {
  const g = newGameInner(seed, endless);
  g.difficulty = difficulty;
  return g;
}

function newGameInner(seed: number, endless: boolean): GameState {
  resetGenerated();
  setEndlessStart(endless);
  if (endless) {
    // directamente al modo infinito: los días de campaña no se juegan
    const day = CAMPAIGN_DAYS + 1;
    ensureWorld(seed, day);
    const s: GameState = { version: 2, seed, day, startDay: day, phase: 'morning', queue: 0, records: [], payments: [], provisionals: [], debts: [], signatures: {}, home: [], wall: [], clock: 0, extra: {} };
    planDay(s);
    return s;
  }
  ensureWorld(seed, 1);
  return { version: 2, seed, day: 1, phase: 'morning', queue: 0, records: [], payments: [], provisionals: [], debts: [], signatures: {}, home: [], wall: [], clock: 0, extra: {} };
}

export function load(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as GameState;
    if (s.version !== 2) return null;
    s.wall ??= [];
    s.extra ??= {};
    resetGenerated();
    setEndlessStart((s.startDay ?? 1) > CAMPAIGN_DAYS);
    ensureWorld(s.seed, s.day, s.extra);
    registerBulletin(s);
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

export const isEndless = (s: GameState) => s.day > CAMPAIGN_DAYS;
/** Número de día que se enseña (en una partida infinita desde cero, se cuenta desde 1). */
export const dayNumber = (s: GameState) => s.day - ((s.startDay ?? 1) - 1);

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

/** Sobre con dinero entre los papeles del expediente actual. */
export function bribeOf(s: GameState): { id: string; amount: number; fake: boolean } | null {
  const id = s.current?.docs.find((d) => DOCS[d]?.facts?.bribe);
  return id ? { id, ...DOCS[id].facts!.bribe! } : null;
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

/** Evaluación del caso con unos documentos y declaraciones concretos. */
function assessWith(s: GameState, docs: string[], declared: Declaration): Assessment {
  const cur = s.current!;
  const a = appointmentById(cur.appointment);
  const { decree, date, prov } = evaluationContext(s);
  if (prov) {
    docs = [...prov.docs, ...docs];
    declared = { ...prov.declared, ...declared };
  }
  const facts = collectFacts([...docs, ...DAYS[s.day].deskDocs], declared, APPLICANTS[a.applicant].address, date);
  const res = assess(facts, decree, DAYS[s.day].addressRegistry);
  // sin firma personal no hay provisional posible: no se puede exigir lo que no se puede dar
  if (!signatureFree(s)) res.canPROV = false;
  return res;
}

export function currentAssessment(s: GameState): Assessment | null {
  return s.current ? assessWith(s, s.current.docs, s.current.declared) : null;
}

/**
 * La mejor resolución posible para el expediente actual (para las pruebas
 * automáticas): qué preguntar, qué artículos citar y qué veredicto poner.
 */
export function solve(s: GameState): { question?: string; verdict: Verdict; articles: string[]; missingDoc?: string } | null {
  const cur = s.current;
  if (!cur) return null;
  const v = variantOf(s)!;
  let best = { question: undefined as string | undefined, a: assessWith(s, cur.docs, cur.declared) };
  if (!cur.asked) for (const q of v.questions) {
    const a = assessWith(s, [...cur.docs, ...(q.gives ?? [])], { ...cur.declared, ...(q.declares ?? {}) });
    if (VERDICT_RANK[bestVerdict(a)] > VERDICT_RANK[bestVerdict(best.a)]) best = { question: q.id, a };
  }
  const verdict = bestVerdict(best.a);
  const articles = verdict === 'SI' ? best.a.siArticles : verdict === 'PROV' ? [best.a.provArticle!] : v.mode === 'closing' ? best.a.noReasons : [best.a.noReasons[0]];
  return { question: best.question, verdict, articles, missingDoc: verdict === 'PROV' ? 'padron' : undefined };
}

// ------------------------------------------------------------------ acciones

export function startDay(s: GameState): void {
  s.phase = 'desk';
  s.queue = 0;
  s.clock = 0;
  s.current = undefined;
  if (!tasksToday(s).length) planDay(s);
  save(s);
}

/** Llama al siguiente solicitante. Devuelve false si la cola del día se ha acabado. */
export function callNext(s: GameState): boolean {
  let list = dayAppointments(s.day);
  if (s.current) s.queue++;
  // mientras haya hora, la cola no se acaba: llega gente sin cita
  if (s.queue >= list.length && !timeUp(s) && !hasEvent(s, 'huelga')) {
    s.extra ??= {};
    s.extra[s.day] = (s.extra[s.day] ?? 0) + 1;
    ensureWorld(s.seed, s.day, s.extra);
    list = dayAppointments(s.day);
  }
  if (s.queue >= list.length || timeUp(s)) {
    s.current = undefined;
    s.phase = 'audit';
    // lo que no se hizo, se queda sin hacer
    for (const t of tasksToday(s)) {
      if (t.status === 'held') {
        t.status = 'failed';
        t.why = t.kind === 'mafia-deliver' ? 'Se quedó con el paquete de la Familia.' : `No entregó ${t.item}.`;
        if (t.kind === 'mafia-deliver') s.mafiaRefused = (s.mafiaRefused ?? 0) + 1;
      } else if (t.status === 'pending') { t.status = 'failed'; t.why = 'No llegó a la ventanilla.'; }
    }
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
    log: [...v.intro.map((text) => ({ who: 'p' as const, text })), ...taskLines(tasksToday(s), a.id, applicantOf)],
    open: {},
    delivered: [],
  };
  if (v.storyHint) s.current.log.push({ who: 'sys', text: `👁 ${v.storyHint}` });
  // desde el día 3, alguno exige que se le justifique un NO
  let h = s.seed;
  for (const ch of a.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  if (s.day >= 3 && h % 100 < 30 && v.mode === 'application') {
    s.current.mustJustify = true;
    s.current.log.push({ who: 'p', text: DEMANDS[h % DEMANDS.length] });
  }
  // si viene a dejar algo, va al cajón
  for (const t of tasksToday(s)) if (t.from === a.id && t.status === 'pending') t.status = 'held';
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
  if (q.flag) setFlag(s, q.flag);
  save(s);
}

/** Escucha su historia: no gasta la pregunta, pero sí reloj. */
export function listen(s: GameState): boolean {
  const cur = s.current, v = variantOf(s);
  if (!cur || !v?.story || cur.listened) return false;
  cur.listened = true;
  s.listened = (s.listened ?? 0) + 1;
  (s.heard ??= []).push({ day: s.day, name: APPLICANTS[appointmentById(cur.appointment).applicant].name, line: v.story[Math.floor(v.story.length / 2)] });
  cur.log.push({ who: 'f', text: '¿Está usted bien? Cuénteme, si quiere.' }, ...v.story.map((text) => ({ who: 'p' as const, text })));
  save(s);
  return true;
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

export function setBribe(s: GameState, choice: 'kept' | 'returned'): void {
  if (!s.current || s.current.stamped) return;
  s.current.bribe = choice;
  save(s);
}

/** Comprobaciones de forma antes de sellar (no dicen si la decisión es correcta). */
export function stampProblems(s: GameState): string[] {
  const cur = s.current;
  if (!cur) return ['No hay expediente abierto.'];
  const out: string[] = [];
  if (cur.delivered && cur.delivered.length < cur.docs.length) out.push('Espere: aún le están entregando papeles.');
  if (bribeOf(s) && !cur.bribe) out.push('Hay un sobre con dinero en la mesa: quédeselo o devuélvalo.');
  if (!cur.verdict) out.push('Elija SÍ, NO o SÍ PROVISIONAL.');
  if (cur.verdict === 'PROV' && !signatureFree(s)) out.push('Ya ha gastado la firma personal de hoy.');
  if (cur.verdict === 'NO' && cur.mustJustify && !cur.reason) out.push('Exige saber el porqué: elija el motivo de la denegación.');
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
  // ya no se citan artículos: el provisional siempre deja pendiente el padrón
  if (verdict === 'PROV') cur.missingDoc = 'padron';
  const wanted = bulletinToday(s)?.faces.find((f) => f.appt === a.id);
  const badReason = verdict === 'NO' && cur.mustJustify && !!cur.reason && !known.canSI && !known.noReasons.includes(cur.reason);
  const g: Grade = badReason ? { result: 'error', message: `El NO era correcto, pero el motivo no: le citó el ${artLabel(cur.reason!)} y lo que fallaba era ${known.noReasons.map(artLabel).join(', ')}. Ya está recurriendo.`, articles: known.noReasons } : wanted ? { result: 'error', message: `Dejó marchar a ${APPLICANTS[a.applicant].name}, en busca y captura por «${wanted.crime}». Había que detenerlo.`, articles: [] } : grade({ verdict, attached: cur.attached, missingDoc: cur.missingDoc }, known, alternatives, v.mode, (ctx.prov?.extensions ?? 0) < 1);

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

  const b = bribeOf(s);
  s.records.push({
    appointment: a.id, applicant: a.applicant, day: s.day, mode: v.mode, verdict, attached: [...cur.attached], missingDoc: cur.missingDoc, signature, decree: ctx.decree, asked: cur.asked, grade: g,
    bribe: b ? { amount: b.amount, fake: b.fake, kept: cur.bribe === 'kept' } : undefined,
    marks: markTally(s),
  });
  cur.stamped = verdict;
  const reply = v.onStamp?.[verdict];
  if (reply) cur.log.push({ who: 'p', text: reply });
  if (verdict === 'SI' && v.gift && !s.wall.some((w) => w.label === v.gift!.label)) s.wall.push({ ...v.gift, day: s.day });
  const fl = v.flagOnStamp?.[verdict];
  if (fl) setFlag(s, fl);
  // decirle que no a Don Ramiro cuenta como desplante a la Familia
  if (a.id === 'h7-ramiro' && verdict === 'NO') s.mafiaRefused = (s.mafiaRefused ?? 0) + 1;
  // el inspector encubierto: si se quedó su sobre, está perdido
  if (cur.bribe === 'kept' && a.id === 'd8-inspector') setFlag(s, 'inspectorCaught');
  if (cur.bribe === 'returned' && a.id === 'd8-inspector') setFlag(s, 'inspectorPassed');
  // los trabajitos de la Familia
  for (const t of tasksToday(s)) {
    if (t.to !== a.id || t.status !== 'pending' || (t.kind !== 'mafia-yes' && t.kind !== 'mafia-no')) continue;
    if (mafiaStamped(t, verdict)) t.status = 'done';
    else { t.status = 'failed'; t.why = 'No hizo lo que pedía la Familia.'; s.mafiaRefused = (s.mafiaRefused ?? 0) + 1; }
  }
  save(s);
  return g;
}

/** Límites de Jefatura: con más errores que esto, a la calle. */
export const FIRE_DAY = 4;
export const FIRE_TOTAL = 8;

/** ¿Te echan del trabajo tras la auditoría de hoy? */
export function firedReason(s: GameState): string | null {
  const today = s.records.filter((r) => r.day === s.day && r.grade.result === 'error').length;
  const total = s.records.filter((r) => r.grade.result === 'error').length;
  const caught = s.records.filter((r) => r.bribe?.kept && r.grade.result === 'error').length;
  if (flag(s, 'inspectorCaught')) return 'El señor del sobre era el inspector Garrido, de Inspección de Servicios. Lo llevaba todo grabado en un bolígrafo. Te detienen esa misma tarde. El bolígrafo sale en el telediario.';
  if (caught >= 2) return 'Inspección ha cruzado tus sobres con tus expedientes mal resueltos. Dos veces. Te detienen en la misma ventanilla, delante de la cola. Alguien aplaude. Otro graba.';
  if (today >= FIRE_DAY) return `${today} errores en un solo día. Doña Remedios te llama a su despacho: «No es nada personal; es que el decreto de mañana ya no te incluye». Te despiden. Tu sustituto empieza a las 9:00.`;
  if (total >= FIRE_TOTAL) return `${total} errores de auditoría acumulados. Jefatura te despide «por falta de adaptación a la normativa cambiante». La normativa cambia mañana otra vez; tú ya no.`;
  return null;
}

export function finishAudit(s: GameState): void {
  const fired = firedReason(s);
  if (fired) { s.phase = 'over'; s.over = fired; }
  else s.phase = 'home';
  save(s);
}

// ------------------------------------------------------------------ economía de quien sella

/** ¿Consta en sus papeles que nació fuera? (para el «Complemento de Integración Preferente»). */
export function bornAbroad(applicant: string): boolean {
  return APPOINTMENTS.filter((a) => a.applicant === applicant)
    .flatMap((a) => a.variants.flatMap((v) => [...v.docs, ...v.questions.flatMap((q) => q.gives ?? [])]))
    .some((id) => DOCS[id]?.facts?.birthplace?.foreign);
}

function markTally(s: GameState): CaseRecord['marks'] {
  const m = Object.entries(s.current?.marks ?? {});
  if (!m.length) return undefined;
  let caught = 0, wrong = 0;
  for (const [id, { v }] of m) {
    const fake = docIsFake(s, id);
    if (v === 'FALSO' && fake) caught++;
    else if ((v === 'FALSO') !== fake) wrong++;
  }
  return { caught, wrong };
}

export interface IncomeLine { label: string; amount: number }

/** Multa que le tocó a cada error del día, en orden (la primera es un aviso). */
export function finesOfDay(s: GameState, day: DayNum): { appointment: string; amount: number; message: string }[] {
  const x = (s.events ?? []).some((e) => e.day === day && e.kind === 'vigilancia') ? 2 : 1;
  return s.records.filter((r) => r.day === day && r.grade.result === 'error').map((r, k) => ({ appointment: r.appointment, amount: Math.round(penaltyFor(k) * x * DIFFICULTY[difficultyOf(s)].fine), message: r.grade.message }));
}

export function dayIncome(s: GameState, day: DayNum): { lines: IncomeLine[]; total: number } {
  const lines: IncomeLine[] = [{ label: 'Sueldo del día', amount: ECONOMY.salary }];
  const fines = finesOfDay(s, day);
  for (const r of s.records.filter((x) => x.day === day)) {
    const name = APPLICANTS[r.applicant].name.split(' ')[0];
    if (r.detained) {
      lines.push(r.grade.result === 'ok' ? { label: `Recompensa de la Policía Local · ${name}`, amount: 60 } : { label: `Multa por detención ilegal · ${name}`, amount: -40 });
    } else if (r.mode === 'application' && r.verdict === 'NO') {
      lines.push({ label: `Prima Antifraude · denegación a ${name}`, amount: ECONOMY.bonusDenial });
      if (bornAbroad(r.applicant)) lines.push({ label: `Complemento de Integración Preferente · ${name} nació fuera`, amount: ECONOMY.bonusForeign });
    }
    const f = fines.find((x) => x.appointment === r.appointment);
    if (f) lines.push({ label: f.amount ? `Multa de auditoría · expediente de ${name}` : `Aviso de auditoría · expediente de ${name} (sin multa)`, amount: -f.amount });
    if (r.bribe?.kept) {
      lines.push(r.bribe.fake ? { label: `Sobre de ${name} · billetes FALSOS (le han timado)`, amount: 0 } : { label: `Sobre de ${name} (no consta en ningún sitio)`, amount: r.bribe.amount });
      if (r.grade.result === 'error') lines.push({ label: `Inspección · expediente por cohecho (${name})`, amount: -ECONOMY.bribeFine });
    }
    if (r.marks?.caught) lines.push({ label: `Plus de verificación · ${r.marks.caught > 1 ? `${r.marks.caught} papeles falsos sellados` : 'papel falso sellado'} (${name})`, amount: ECONOMY.markBonus * r.marks.caught });
    if (r.marks?.wrong) lines.push({ label: `Sello mal puesto en ${r.marks.wrong > 1 ? `${r.marks.wrong} papeles` : 'un papel'} de ${name} (reclamación)`, amount: -ECONOMY.markFine * r.marks.wrong });
  }
  if (day === 8 && flag(s, 'inspectorPassed')) lines.push({ label: 'Felicitación de Inspección (el del sobre era un inspector)', amount: 50 });
  if (day === 7 && flag(s, 'familiaDeal')) lines.push({ label: 'Adelanto de Don Ramiro («para que no le falte de nada»)', amount: 300 });
  // recados y sobres de la Familia
  for (const t of (s.tasks ?? []).filter((x) => x.day === day && x.status === 'done')) {
    lines.push(t.kind === 'deliver' ? { label: `Propina por el recado (${t.item})`, amount: t.pay } : { label: 'Sobre sin remite de «la Familia»', amount: t.pay });
  }
  // lo que compraste en el escaparate también cuenta
  const owned = ownedBefore(s, day);
  const denials = s.records.filter((r) => r.day === day && r.mode === 'application' && r.verdict === 'NO').length;
  if (owned.includes('bandera') && denials) lines.push({ label: `Bonificación patriótica (bandera en el balcón) · ${denials} denegaciones`, amount: PRIMA_BANDERA * denials });
  const prev = s.home.find((h) => h.day === day - 1);
  if (prev?.bought.includes('loteria')) {
    const prize = lotteryPrize(s, day - 1);
    lines.push({ label: prize >= 600 ? 'Lotería: ¡PREMIO! (Hacienda se queda su parte mañana)' : prize ? 'Lotería: reintegro' : 'Lotería: nada. Como siempre.', amount: prize });
  }
  const tele = s.home.find((h) => h.bought.includes('tele'));
  if (tele && day > tele.day && day <= tele.day + 10) lines.push({ label: `Cuota de la tele de 65" (${day - tele.day}/10)`, amount: -CUOTA_TELE });
  return { lines, total: lines.reduce((t, l) => t + l.amount, 0) };
}

/** Lo que ya tienes en casa antes de la noche de `day` (comprado en el escaparate). */
export function ownedBefore(s: GameState, day: DayNum): string[] {
  return s.home.filter((h) => h.day < day).flatMap((h) => h.bought.filter((id) => SHOP.some((o) => o.id === id)));
}

/** Escaparate de la noche: tres caprichos o trampas, distintos cada noche. */
export function offersFor(s: GameState, day: DayNum): Offer[] {
  const owned = ownedBefore(s, day);
  const pool = SHOP.filter((o) => o.repeat || !owned.includes(o.id));
  let h = (s.seed ^ (day * 2654435761)) >>> 0;
  const rnd = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
  return pool.map((o) => ({ o, k: rnd() })).sort((a, b) => a.k - b.k).slice(0, 3).map((x) => x.o);
}

const spent = (s: GameState, day: DayNum, bought: string[]) =>
  [...expensesFor(day, ownedBefore(s, day)), ...offersFor(s, day)].filter((e) => bought.includes(e.id)).reduce((t, e) => t + e.amount, 0);

/** Resultado del décimo comprado la noche `day` (0, reintegro o premio). */
export function lotteryPrize(s: GameState, day: DayNum): number {
  const r = ((s.seed * 31 + day * 7919) % 1000) / 1000;
  return r < 0.03 ? 600 : r < 0.15 ? 20 : 0;
}

/** Ahorros al llegar a casa la noche de `day` (antes de pagar los gastos de esa noche). */
export function savingsAtNight(s: GameState, day: DayNum): number {
  let money = ECONOMY.startSavings;
  for (let d = s.startDay ?? 1; d <= day; d++) {
    money += dayIncome(s, d).total;
    if (d < day) money -= spent(s, d, s.home.find((h) => h.day === d)?.bought ?? []);
  }
  return money;
}

export function finalSavings(s: GameState): number {
  const last = s.home[s.home.length - 1];
  return last ? savingsAtNight(s, last.day) - spent(s, last.day, last.bought) : ECONOMY.startSavings;
}

/** Paga los gastos elegidos (si llega) y pasa a la mañana siguiente o al informe final. */
export function finishHome(s: GameState, bought: string[]): boolean {
  const money = savingsAtNight(s, s.day);
  if (spent(s, s.day, bought) > money) return false;
  s.home = s.home.filter((h) => h.day !== s.day);
  s.home.push({ day: s.day, bought: [...bought] });
  const end = gameOverReason(s);
  if (end) { s.phase = 'over'; s.over = end; }
  else if (s.day === CAMPAIGN_DAYS) s.phase = 'final';
  else nextDay(s);
  s.queue = 0;
  s.current = undefined;
  save(s);
  return true;
}

// ------------------------------------------------------------------ tu casa

export interface Household { mother: number; medsMissed: number; foodMissed: number; heatMissed: number; rentMissed: number }

/** Cómo está tu casa tras las noches ya pagadas (o la de hoy, si `tonight` dice qué compras). */
export function household(s: GameState, tonight?: string[]): Household {
  const nights = s.home.filter((h) => h.day !== s.day || !tonight);
  if (tonight) nights.push({ day: s.day, bought: tonight });
  const missed = (id: string) => nights.filter((h) => expensesFor(h.day).some((e) => e.id === id) && !h.bought.includes(id)).length;
  const h = { medsMissed: missed('medicinas'), foodMissed: missed('comida'), heatMissed: missed('calefaccion'), rentMissed: missed('alquiler') };
  const owned = nights.flatMap((n) => n.bought);
  const cold = Math.floor(h.heatMissed / (owned.includes('abrigo') ? 4 : 2));
  return { ...h, mother: Math.max(0, Math.min(3, 3 + (owned.includes('seguro') ? 1 : 0) - h.medsMissed - cold)) };
}

export function gameOverReason(s: GameState): string | null {
  if ((s.mafiaRefused ?? 0) >= 2) return 'La Familia te hace una visita. No dicen nada: rompen la ventanilla de casa, dejan un clavel rojo en la almohada de tu madre y se van. El lunes no vas a trabajar. Ni el martes. Ni nunca en Valdemora.';
  const h = household(s);
  const last = s.home.find((x) => x.day === s.day);
  if (last && savingsAtNight(s, s.day) - spent(s, s.day, last.bought) < 0) return 'Las multas y las cuotas te han dejado en números rojos. El banco te embarga la nómina. Para cobrar, tendrías que pedir una ayuda. Sabes perfectamente cómo funciona.';
  if (h.mother <= 0) return 'Tu madre ha pasado demasiadas noches sin medicinas y con la casa fría. Está ingresada en el comarcal. Pides días libres; Jefatura te los concede «sin sueldo y sin ventanilla». Tu sustituto empieza el lunes.';
  if (h.rentMissed >= 2) return 'Tu casero ha ganado el juicio. Desahucio el día 12. El lunes pides cita en la ventanilla 4 con el aviso en la mano. Tu sustituto te pregunta desde cuándo estás empadronado.';
  if (h.foodMissed >= 3) return 'Tres noches sin cenar. Te desmayas en la ventanilla delante de toda la cola. Un señor comenta: «seguro que es de fuera». Te despiden por «imagen».';
  return null;
}

/** Pasa al día siguiente (también desde el informe final, para seguir en modo infinito). */
export function nextDay(s: GameState): void {
  s.day += 1;
  s.clock = 0;
  ensureWorld(s.seed, s.day, s.extra ?? {});
  planDay(s);
  s.phase = 'morning';
  s.queue = 0;
  s.current = undefined;
  save(s);
}

// ------------------------------------------------------------------ informe final

export function summary(s: GameState) {
  const paid = s.payments.reduce((t, p) => t + p.amount, 0);
  const debt = s.debts.reduce((t, d) => t + d.amount, 0);
  const errors = s.records.filter((r) => r.grade.result === 'error').length;
  const missed = s.records.filter((r) => r.grade.result === 'missed').length;
  return { paid, debt, errors, missed, cases: s.records.length };
}

/** Final del modo historia según lo que ha decidido en las dos semanas. */
export function endingOf(s: GameState): string {
  const errors = s.records.filter((r) => r.grade.result === 'error').length;
  const denials = s.records.filter((r) => r.mode === 'application' && r.verdict === 'NO' && !r.detained).length;
  if (flag(s, 'familiaDeal') && !(s.mafiaRefused ?? 0)) return 'familia';
  if (flag(s, 'leak') && flag(s, 'resistHelped')) return 'revolucion';
  if (flag(s, 'leak')) return 'escandalo';
  if (flag(s, 'alcaldeSI') || flag(s, 'remediosHelped')) return 'ascenso';
  if (errors <= 3 && denials >= 18) return 'ejemplar';
  if (finalSavings(s) >= 250) return 'lieja';
  return 'lunes';
}

const ENDINGS_KEY = 'decreto-de-manana.endings.v1';
/** Finales que ha visto alguna vez (en este navegador). */
export function seenEndings(add?: string): string[] {
  let seen: string[] = [];
  try { seen = JSON.parse(localStorage.getItem(ENDINGS_KEY) ?? '[]'); } catch { /* nada */ }
  if (add && !seen.includes(add)) { seen.push(add); try { localStorage.setItem(ENDINGS_KEY, JSON.stringify(seen)); } catch { /* nada */ } }
  return seen;
}

/** Tres consecuencias crueles, deducidas de lo que ha pasado. */
export function consequences(s: GameState): string[] {
  const rec = (app: string) => s.records.find((r) => r.appointment === app);
  const out: { p: number; t: string }[] = [];
  const denied = s.records.filter((r) => r.mode === 'application' && r.verdict === 'NO').length;
  const apps = s.records.filter((r) => r.mode === 'application').length || 1;
  const gone = new Set(s.records.filter((r) => r.verdict === 'NO' && r.mode === 'application').map((r) => r.applicant)).size;
  out.push({ p: 10, t: `Se ha reducido la cola en un ${Math.round((denied / apps) * 100)} %. ${gone === 1 ? 'Una persona ha' : `${gone} personas han`} dejado de venir.` });

  if (rec('d1-nora')?.verdict === 'NO' && rec('d3-nora')?.verdict === 'NO') out.push({ p: 9, t: 'Nora Villacís dejó el piso del Sauce el día 12. Lo dejó limpio: limpiar es su trabajo. Doña Paquita se queja de que ya no le limpia nadie los martes.' });
  const lucDebt = s.debts.find((d) => d.applicant === 'lucia');
  if (lucDebt) out.push({ p: 9, t: 'Lucía Herrán debe 200 € al Ayuntamiento. Su nueva dirección consta como «desconocida», lo que agilizará mucho el cobro.' });
  else if (rec('d4-lucia')?.mode === 'closing' && rec('d4-lucia')?.verdict === 'SI') out.push({ p: 5, t: 'Lucía cerró su provisional con el decreto de un día que ya no existe. Burocracia arqueológica.' });
  if (rec('d2-samir')?.verdict === 'NO') out.push({ p: 8, t: 'Yasmina ha dibujado otro gato en el margen de la denegación de su padre. Este llora.' });
  if (rec('d3-karima')?.verdict === 'SI' && rec('d3-rodrigo')?.verdict === 'SI') out.push({ p: 7, t: 'Karima y Rodrigo cobraron el mismo día. Rodrigo lo ha denunciado como «agravio». Karima le limpia la habitación del hotel donde celebró la denuncia.' });
  if (rec('d5-presidente')?.verdict === 'NO') out.push({ p: 8, t: 'El presidente ha recurrido el artículo 6, que él mismo propuso. La asamblea lo estudiará; él preside la asamblea.' });
  if (rec('d4-fatima')?.verdict === 'NO') out.push({ p: 7, t: 'Fátima ha recurrido adjuntando un mapa de España. El recurso lo estudia alguien que también necesita el mapa.' });
  const bought = s.home.flatMap((h) => h.bought);
  if (bought.includes('play')) out.push({ p: 6, t: 'Te compraste la Play con el GTA. Tu madre dice que ese juego es «de matar gente». Le explicas que lo tuyo es denegar ayudas. No ve la diferencia.' });
  if (bought.includes('bandera')) out.push({ p: 7, t: 'La bandera de tu balcón sale en la foto del periódico, junto al titular «Prioridad Nacional». Te ha subido la prima. No te ha subido la autoestima.' });
  if (bought.includes('curso')) out.push({ p: 5, t: 'Gracias al curso de árabe entendiste lo que dijo Karima en la cola: «este también cobra por decir que no». Tenía razón.' });
  if (bought.includes('tele')) out.push({ p: 5, t: 'La tele de 65 pulgadas te ha costado 140 € a plazos. Ahora ves los decretos del alcalde en tamaño real.' });
  if (bought.filter((x) => x === 'loteria').length >= 3) out.push({ p: 5, t: `Has comprado ${bought.filter((x) => x === 'loteria').length} décimos. Jefatura dice que eso también es una ayuda al alquiler, pero para Hacienda.` });
  if (rec('d5-awa')?.verdict === 'NO') out.push({ p: 8, t: 'Las tres familias del albergue La Esperanza han sido suspendidas por vivir donde el Ayuntamiento las alojó.' });
  const dar = s.records.find((r) => r.applicant === 'dario' && r.verdict === 'SI');
  if (dar) out.push({ p: 8, t: 'Darío cobró la ayuda y lo contó en directo: «el sistema es un coladero». Usted sale pixelado. Su madre le ha reconocido igual.' });
  const kept = s.records.filter((r) => r.bribe?.kept);
  if (kept.some((r) => r.bribe!.fake)) out.push({ p: 8, t: 'Intentó pagar el pan con un billete de un sobre. Era falso. El panadero le ha denunciado. Por lo menos el panadero no cobra prima.' });
  else if (kept.length) out.push({ p: 7, t: `Se quedó ${kept.length} sobre${kept.length > 1 ? 's' : ''}. Inspección lo sabe. Inspección también tiene alquiler.` });
  if (s.wall.length >= 4) out.push({ p: 6, t: `En la pared de su garita hay ${s.wall.length} regalos. Jefatura le ha pedido que los quite «por imagen». No los ha quitado.` });

  const errors = s.records.filter((r) => r.grade.result === 'error').length;
  if (errors === 0) out.push({ p: 4, t: 'Auditoría impecable. Nadie sabe si eso es una buena noticia.' });
  else if (errors >= 4) out.push({ p: 4, t: `Ha cometido ${errors} errores de auditoría. Le han propuesto para jefe de sección.` });

  const skipped = (id: string) => s.home.filter((h) => expensesFor(h.day).some((e) => e.id === id) && !h.bought.includes(id)).length;
  if (skipped('medicinas') >= 2) out.push({ p: 9, t: 'Tu madre ha pasado dos noches sin medicinas. La Prima Antifraude cubrirá el taxi a urgencias, si deniegas lo suficiente la semana que viene.' });
  if (s.records.filter((r) => r.mode === 'application' && r.verdict === 'NO' && r.grade.result !== 'error' && bornAbroad(r.applicant)).length >= 4)
    out.push({ p: 7, t: 'Jefatura le felicita por su «sensibilidad con el arraigo». Le han puesto de ejemplo en un PowerPoint.' });

  return out.sort((a, b) => b.p - a.p).slice(0, 3).map((o) => o.t);
}

