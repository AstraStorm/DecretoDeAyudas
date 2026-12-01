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
};

/** Multa del error número `k` (0, 1, 2…) del día. */
export const penaltyFor = (k: number) => (k === 0 ? 0 : ECONOMY.penaltyBase + (k - 1) * ECONOMY.penaltyStep);

export interface Expense { id: string; label: string; amount: number; required?: boolean; skipNote: string }

const BASE: Expense[] = [
  { id: 'comida', label: 'Comida', amount: 18, skipNote: 'cena de pan con aceite' },
  { id: 'calefaccion', label: 'Calefacción', amount: 12, skipNote: 'casa fría' },
  { id: 'medicinas', label: 'Medicinas de tu madre', amount: 22, skipNote: 'tu madre tose' },
];

/** Gastos de la noche: el alquiler llega los viernes (día 5, 10, 15…). */
export function expensesFor(day: DayNum): Expense[] {
  const out = BASE.map((e) => ({ ...e }));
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
