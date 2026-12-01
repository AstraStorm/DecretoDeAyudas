// Economía de quien sella y su casa. El prejuicio está en las instituciones y
// en algunos personajes; el juego se ríe de ellos, no de la gente de la cola.
// (Los periódicos, circulares y comentarios de la cola de cada día están en DAYS.)
import type { DayNum } from '../engine/types';

export const ECONOMY = {
  /** Ahorros al empezar. */
  startSavings: 40,
  salary: 32,
  /** Prima Antifraude por cada denegación (Jefatura no mira si estaba justificada). */
  bonusDenial: 10,
  /** Complemento de Integración Preferente: extra si la persona denegada nació fuera. */
  bonusForeign: 15,
  /** Multas de auditoría: la primera de cada día es un aviso; las siguientes suben. */
  penaltyBase: 10,
  penaltyStep: 5,
  /** Expediente por cohecho: sobre aceptado en un caso mal resuelto. */
  bribeFine: 60,
  /** Sellito FALSO en un papel que de verdad lo era, y multa por cada sellito equivocado. */
  markBonus: 5,
  markFine: 5,
};

/** Multa del error número `k` (0, 1, 2…) del día. */
export const penaltyFor = (k: number) => (k === 0 ? 0 : ECONOMY.penaltyBase + (k - 1) * ECONOMY.penaltyStep);

export interface Expense { id: string; label: string; amount: number; required?: boolean; skipNote: string }

const BASE: Expense[] = [
  { id: 'comida', label: 'Comida', amount: 18, skipNote: 'cena de pan con aceite' },
  { id: 'calefaccion', label: 'Calefacción', amount: 12, skipNote: 'casa fría' },
  { id: 'medicinas', label: 'Medicinas de tu madre', amount: 22, skipNote: 'tu madre tose' },
];

/** Gastos de la noche: el alquiler llega los viernes (día 5, 10, 15…). Lo que ya tienes en casa los abarata. */
export function expensesFor(day: DayNum, owned: string[] = []): Expense[] {
  const out = BASE.map((e) => ({ ...e }));
  if (owned.includes('microondas')) out[0] = { ...out[0], amount: 12, label: 'Comida (con microondas)' };
  if (owned.includes('estufa')) out[1] = { ...out[1], amount: 4, label: 'Calefacción (estufa)' };
  if (day >= 3) out[2].skipNote = 'tu madre tose más';
  if (day >= 5) out[2].skipNote = 'tu madre ya no tose: duerme mucho';
  if (day % 5 === 0) out.unshift({ id: 'alquiler', label: 'TU alquiler (atrasado)', amount: 100, skipNote: 'carta del casero' });
  return out;
}

/** Final de la campaña: la ventanilla también es para ti. */
export const EPILOGUE = {
  paid: 'Pagaste tu alquiler con la Prima Antifraude. Cada denegación de esta semana es ahora un trozo de tu techo. Duermes bien. Bastante bien. Casi.',
  unpaid: 'No te llegó para el alquiler. El lunes pides cita en la ventanilla 4. Te atiende tu sustituto. Lleva el Decreto 06 abierto: «los funcionarios municipales deberán acreditar doce meses de arrepentimiento».',
};

// ------------------------------------------------------------------ escaparate: caprichos y trampas de cada noche

export interface Offer {
  id: string;
  label: string;
  amount: number;
  /** Qué hace (se muestra al comprar). */
  note: string;
  /** Se puede volver a comprar (la lotería). */
  repeat?: boolean;
}

export const SHOP: Offer[] = [
  { id: 'play', label: 'La Play 5 con el GTA VI', amount: 130, note: 'Tu sobrino lleva meses pidiéndotela. Tú también. No sirve para nada. Por eso la quieres.' },
  { id: 'estufa', label: 'Estufa eléctrica de segunda mano', amount: 35, note: 'La calefacción pasa a costar 4 € la noche.' },
  { id: 'microondas', label: 'Microondas y una torre de táperes', amount: 25, note: 'La comida pasa a costar 12 € en vez de 18.' },
  { id: 'seguro', label: 'Seguro médico privado (oferta primer mes)', amount: 60, note: 'Tu madre aguanta una mala noche más antes de empeorar.' },
  { id: 'abrigo', label: 'Abrigo de plumas para tu madre', amount: 40, note: 'Las noches de frío le afectan la mitad.' },
  { id: 'bandera', label: 'Bandera de España para el balcón', amount: 15, note: 'El presidente vecinal te saluda por la calle. Jefatura te sube la prima: +3 € por cada denegación.' },
  { id: 'loteria', label: 'Décimo de lotería', amount: 20, note: 'Mañana se sortea. Esta vez sí.', repeat: true },
  { id: 'tele', label: 'Tele de 65 pulgadas a plazos (0 € hoy)', amount: 0, note: 'Diez cuotas de 14 €, una cada día. «Sin intereses» con intereses.' },
  { id: 'curso', label: 'Curso de árabe online', amount: 20, note: 'Para entender lo que dicen en la cola. Jefatura toma nota de que «se está yendo al otro lado».' },
  { id: 'futbol', label: 'Entrada para el Madrid–Barça', amount: 90, note: 'Noventa minutos sin decretos. En la grada gritan cosas peores que en tu cola.' },
  { id: 'patinete', label: 'Patinete eléctrico', amount: 70, note: 'Llegas antes al trabajo. Nadie te lo agradece.' },
];

export const CUOTA_TELE = 14;
export const PRIMA_BANDERA = 3;

// ------------------------------------------------------------------ finales del modo historia

export interface Ending { title: string; text: string }

export const ENDINGS: Record<string, Ending> = {
  familia: { title: 'La Familia', text: 'El lunes, la ventanilla 4 tiene una maceta con claveles rojos. Ya no hay decretos: hay recomendaciones. Cobras el triple y no duermes. Tu madre tiene medicinas, un chófer y miedo.' },
  revolucion: { title: 'Vecinos sin Decreto', text: 'La Gaceta lo publica todo: las primas por denegar, los sobres, el chico de prácticas que redactaba los decretos. La plaza se llena. El alcalde dimite en directo. Te despiden por filtrar, pero en el barrio no te dejan pagar ni un café. El lunes no hay decreto. El martes tampoco. El miércoles alguien propone uno «pequeñito».' },
  escandalo: { title: 'Fuentes de la ventanilla 4', text: 'La Gaceta saca el reportaje. El alcalde pierde por 37 votos. El nuevo alcalde te despide el lunes «por filtración» y firma el Decreto 11: «Prioridad Vecinal». La ventanilla sigue abierta. Tú no.' },
  ascenso: { title: 'Jefe de sección', text: 'Los favores se pagan: el lunes eres Jefe de Sección. Despacho, complemento por cada denegación de tu antigua ventanilla y un sustituto nuevo en la 4. Le das el libro de decretos y le dices: «No te fíes de lo que digan, aquí mandan los papeles». Te suena de algo.' },
  ejemplar: { title: 'Funcionario ejemplar', text: 'Ni un sobre, ni un favor, casi ningún error. Jefatura te pone de ejemplo en un PowerPoint. La cola se ha reducido a la mitad. El barrio, también.' },
  lieja: { title: 'Rumbo a Lieja', text: 'Con lo ahorrado compras dos billetes a Lieja. La madre de Alejandro os deja el sofá. En Bélgica también hay ventanillas, pero dan patatas fritas. Tu madre aprende a decir «une fois».' },
  lunes: { title: 'El lunes, Decreto 11', text: 'Nada cambia. Las elecciones las gana el de siempre con otro nombre. El lunes a las 9:00 hay un decreto nuevo en tu mesa. Lo abres. Empieza igual que todos.' },
};
