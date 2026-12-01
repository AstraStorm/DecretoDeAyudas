// Encargos del día: recados entre la gente de la cola y los trabajitos de «la
// Familia», la mafia del barrio. Se reparten al azar cada día con la semilla de
// la partida, así que cada partida es distinta.
import { APPLICANTS } from '../data/cases';
import type { DayNum, Verdict } from './types';

export type TaskKind = 'deliver' | 'mafia-yes' | 'mafia-no' | 'mafia-deliver';

export interface Task {
  id: string;
  kind: TaskKind;
  day: DayNum;
  /** Cita de quien le da el objeto (recados). */
  from?: string;
  /** Cita de quien lo recibe, o el objetivo de la Familia. */
  to: string;
  item?: string;
  pay: number;
  status: 'pending' | 'held' | 'done' | 'failed';
  /** Por qué falló (para la auditoría). */
  why?: string;
}

const ITEMS = ['una bolsa con medicinas', 'unas llaves con un llavero de la Virgen', 'un táper de lentejas', 'un sobre con fotos de la boda', 'un móvil viejo con la pantalla rota', 'un rosco de Reyes envuelto en papel de periódico', 'un cargador de móvil', 'una carta escrita a mano'];

type Rng = () => number;
function rng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));

/** Reparte los encargos del día entre las primeras citas (las que da tiempo a atender). */
export function planTasks(seed: number, day: DayNum, appts: string[]): Task[] {
  const r = rng(seed * 7 + day * 4099);
  const out: Task[] = [];
  const n = Math.min(appts.length, 6);
  if (n < 3) return out;
  const used = new Set<number>();
  const free = (lo: number, hi: number) => {
    const opts = Array.from({ length: hi - lo + 1 }, (_, k) => lo + k).filter((k) => k < n && !used.has(k));
    if (!opts.length) return -1;
    const k = opts[Math.floor(r() * opts.length)];
    used.add(k);
    return k;
  };
  // recado entre dos personas de la cola (desde el día 2)
  if (day >= 2 && r() < 0.8) {
    const i = free(0, 2), j = free(i + 1, n - 1);
    if (i >= 0 && j > i) out.push({ id: `t${day}-rec`, kind: 'deliver', day, from: appts[i], to: appts[j], item: ITEMS[Math.floor(r() * ITEMS.length)], pay: int(r, 2, 4) * 5, status: 'pending' });
  }
  // la Familia aparece el día 3 y ya no se va
  if (day >= 3 && (day <= 5 || r() < 0.6)) {
    const kinds: TaskKind[] = day === 3 ? ['mafia-yes'] : day === 4 ? ['mafia-deliver'] : day === 5 ? ['mafia-no'] : ['mafia-yes', 'mafia-no', 'mafia-deliver'];
    const kind = kinds[Math.floor(r() * kinds.length)];
    if (kind === 'mafia-deliver') {
      const i = free(0, 2), j = free(i + 1, n - 1);
      if (i >= 0 && j > i) out.push({ id: `t${day}-maf`, kind, day, from: appts[i], to: appts[j], item: 'un paquete sellado con cinta marrón', pay: 200, status: 'pending' });
    } else {
      const j = free(1, n - 1);
      if (j >= 0) out.push({ id: `t${day}-maf`, kind, day, to: appts[j], pay: kind === 'mafia-yes' ? 150 : 120, status: 'pending' });
    }
  }
  return out;
}

const nameOf = (appt: string, applicant: (a: string) => string) => APPLICANTS[applicant(appt)]?.name ?? 'alguien';

/** Nota anónima de la mañana con el trabajito de la Familia. */
export function mafiaNote(t: Task, applicant: (a: string) => string, refused: number): string[] {
  const threat = refused ? 'La última vez no cumplió. No habrá una tercera conversación como esta.' : 'Somos gente seria. Usted también, ¿verdad?';
  const who = nameOf(t.to, applicant);
  const body =
    t.kind === 'mafia-yes' ? `Hoy vendrá alguien con un clavel rojo en la solapa. Dele el SÍ, pase lo que pase. ${t.pay} € para usted.`
    : t.kind === 'mafia-no' ? `Hoy vendrá ${who}. Deniéguele la ayuda. No pregunte por qué. ${t.pay} € para usted.`
    : `Hoy un amigo le dejará un paquete. Entrégueselo, sin abrirlo, al del clavel rojo. ${t.pay} € para usted.`;
  return [body, threat, '— La Familia. (Quemar después de leer.)'];
}

/** Frases que añade la gente implicada en un encargo cuando llega a la ventanilla. */
export function taskLines(tasks: Task[], appt: string, applicant: (a: string) => string): { who: 'p'; text: string }[] {
  const out: { who: 'p'; text: string }[] = [];
  for (const t of tasks) {
    if (t.status !== 'pending' && t.status !== 'held') continue;
    if (t.from === appt && t.kind === 'deliver') out.push({ who: 'p', text: `Oiga, una cosa: ¿le puede dar ${t.item} a ${nameOf(t.to, applicant)}? Viene luego, está en la cola. Se lo agradecería.` });
    if (t.from === appt && t.kind === 'mafia-deliver') out.push({ who: 'p', text: 'Esto es de parte de la Familia. Para el del clavel. No lo abra, no lo pierda, no pregunte.' });
    if (t.to === appt && t.kind === 'deliver') out.push({ who: 'p', text: `¿Le han dejado algo para mí? Me dijo ${nameOf(t.from!, applicant)} que pasaría por aquí.` });
    if (t.to === appt && (t.kind === 'mafia-yes' || t.kind === 'mafia-deliver')) out.push({ who: 'p', text: t.kind === 'mafia-yes' ? 'Buenos días. Vengo recomendado. Ya sabe por quién. Bonito clavel, ¿verdad?' : 'Creo que tiene algo para mí. De parte de unos amigos.' });
  }
  return out;
}

/** ¿Cumplió el encargo de la Familia con este sello? */
export function mafiaStamped(t: Task, verdict: Verdict): boolean {
  return t.kind === 'mafia-yes' ? verdict !== 'NO' : t.kind === 'mafia-no' ? verdict === 'NO' : true;
}

// ------------------------------------------------------------------ busca y captura

export interface WantedFace { name: string; look: import('./types').Look; crime: string; appt?: string }
export interface Bulletin { day: DayNum; faces: WantedFace[]; /** Cita del buscado que vendrá hoy (si viene). */ appt?: string }

const CRIMES = [
  'Estafa con pisos turísticos sin licencia', 'Robo de cable de cobre en la vía del tren', 'Fuga del centro penitenciario de Valdemora',
  'Impago de 37 multas de la ORA', 'Venta de décimos de lotería falsos', 'Falsificación de DNI en serie', 'Tráfico de jamones robados',
  'Estafa piramidal de batidos «detox»', 'Agresión a un árbitro de regional', 'Robo de la caja de la cofradía', 'Okupación del chalé del concejal',
];

/**
 * Cartel de la Policía Local: uno de los buscados vendrá hoy a la ventanilla
 * (alguien de la gente de la calle) y los demás son de relleno.
 */
export function planBulletin(seed: number, day: DayNum, appts: string[], others: { name: string; look: import('./types').Look }[]): Bulletin | null {
  const r = rng(seed * 17 + day * 7907);
  if (day < 2 || r() > 0.85) return null;
  const street = appts.slice(0, 6).filter((a) => a.startsWith('g'));
  if (!street.length) return null;
  const appt = street[Math.floor(r() * street.length)];
  const ap = APPLICANTS[appointmentApplicant(appt)];
  const faces: WantedFace[] = [{ name: ap.name, look: ap.look, crime: CRIMES[Math.floor(r() * CRIMES.length)], appt }];
  const pool = others.filter((o) => o.name !== ap.name);
  for (let i = 0; i < 2 && pool.length; i++) {
    const o = pool.splice(Math.floor(r() * pool.length), 1)[0];
    faces.push({ name: o.name, look: o.look, crime: CRIMES[Math.floor(r() * CRIMES.length)] });
  }
  // el orden del cartel, al azar
  faces.sort(() => r() - 0.5);
  return { day, faces, appt };
}

/** Quién es el titular de una cita generada (g{día}p{n} / g{día}x{n}): su propio id. */
const appointmentApplicant = (appt: string) => appt;
