// Historia alrededor de la ventanilla: prensa del barrio, circulares de
// Jefatura, la economía de quien sella y los gastos de casa.
// El prejuicio está en las instituciones y en algunos personajes; el juego
// se ríe de ellos, no de la gente de la cola.
import type { DayNum } from '../engine/types';

export interface Newspaper { name: string; headline: string; sub: string; small: string[] }

export const NEWSPAPERS: Record<DayNum, Newspaper> = {
  1: {
    name: 'LA GACETA DEL BARRIO',
    headline: 'LAS AYUDAS, ¿PARA LOS DE SIEMPRE O PARA LOS DE FUERA?',
    sub: 'Un vecino que prefiere no dar su nombre (E. B., presidente) asegura que «aquí ya no se oye hablar en cristiano ni en la cola del pan».',
    small: ['Encuesta: el 64 % cree que los extranjeros cobran más ayudas. El 0 % ha visto los datos.', 'Sube el alquiler un 11 %. Los expertos culpan al clima.'],
  },
  2: {
    name: 'LA GACETA DEL BARRIO',
    headline: 'EL AYUNTAMIENTO EXIGIRÁ DOCE MESES DE ARRAIGO A LOS NACIDOS FUERA',
    sub: '«Es una medida de integración», explica el concejal: «que se integren un poco más antes de comer».',
    small: ['Polémica por una niña que dibujó un gato en un formulario oficial.', 'La cola de la ventanilla 4 baja un 12 %. «El plan funciona», celebra la Asociación Vecinal.'],
  },
  3: {
    name: 'LA GACETA DEL BARRIO',
    headline: 'ENTRA EN VIGOR EL PLAN ANTIFRAUDE VECINAL',
    sub: 'Los domicilios con «demasiados apellidos» quedarán bajo sospecha. El presidente vecinal promete «barrer hasta el último buzón».',
    small: ['Un albergue municipal, investigado por albergar.', 'Funcionarios municipales piden ayudas al alquiler. «Paradójico», dice un portavoz que también la ha pedido.'],
  },
};

export const MEMOS: Record<DayNum, string[]> = {
  1: [
    'JEFATURA DE SECCIÓN · CIRCULAR INTERNA 1/2026',
    'Bienvenido/a. Recuerde que un apellido largo suele venir con documentación corta. No lo decimos nosotros: lo dice la experiencia de la ventanilla 3, que cerró por exceso de experiencia.',
    'Se activa la Prima Antifraude: cada denegación suma a su nómina. Si además la persona nació fuera, suma más («Complemento de Integración Preferente»). Auditoría multa los errores, pero Auditoría está en otra planta y sube poco.',
    'Doña Remedios, Jefa de Sección. P.D.: El café de la máquina es para el personal nacional. Es broma. Pero no del todo.',
  ],
  2: [
    'JEFATURA DE SECCIÓN · CIRCULAR INTERNA 2/2026',
    'Felicidades: ayer la cola bajó. Arriba están muy contentos. Abajo, en la cola, menos, pero abajo siempre se quejan.',
    'Con el nuevo artículo 2, los nacidos fuera necesitan doce meses de padrón. Si alguien le dice que eso es discriminatorio, recuérdele que está escrito, y lo escrito no discrimina: solo distingue.',
    'Doña Remedios. P.D.: Si alguien trae hijos, no se ablande. Los niños también tienen apellidos.',
  ],
  3: [
    'JEFATURA DE SECCIÓN · CIRCULAR INTERNA 3/2026',
    'Hoy empieza el Plan Antifraude Vecinal. La Asociación nos ha hecho llegar una lista de domicilios «a vigilar». No está ordenada alfabéticamente: está ordenada por apellidos difíciles.',
    'Un domicilio con muchos hogares no demuestra fraude. Pero queda muy bien en las estadísticas.',
    'Doña Remedios. P.D.: Este mes no habrá subida de sueldo. Hay que dar ejemplo de austeridad a los solicitantes.',
  ],
};

// ------------------------------------------------------------------ economía de quien sella

export const ECONOMY = {
  /** Ahorros al empezar. */
  startSavings: 40,
  salary: 42,
  /** Prima Antifraude por cada denegación (Jefatura no mira si estaba justificada). */
  bonusDenial: 10,
  /** Complemento de Integración Preferente: extra si la persona denegada nació fuera. */
  bonusForeign: 15,
  /** Multa por cada error de auditoría (aparte de la prima). */
  penaltyError: 10,
};

export interface Expense { id: string; label: string; amount: number; required?: boolean; skipNote: string }

export const EXPENSES: Record<DayNum, Expense[]> = {
  1: [
    { id: 'comida', label: 'Comida', amount: 18, skipNote: 'cena de pan con aceite' },
    { id: 'calefaccion', label: 'Calefacción', amount: 12, skipNote: 'casa fría' },
    { id: 'medicinas', label: 'Medicinas de tu madre', amount: 22, skipNote: 'tu madre tose' },
  ],
  2: [
    { id: 'comida', label: 'Comida', amount: 18, skipNote: 'cena de pan sin aceite' },
    { id: 'calefaccion', label: 'Calefacción', amount: 12, skipNote: 'casa fría' },
    { id: 'medicinas', label: 'Medicinas de tu madre', amount: 22, skipNote: 'tu madre tose más' },
  ],
  3: [
    { id: 'alquiler', label: 'TU alquiler (atrasado)', amount: 100, skipNote: 'carta del casero' },
    { id: 'comida', label: 'Comida', amount: 18, skipNote: 'no hay cena' },
    { id: 'calefaccion', label: 'Calefacción', amount: 12, skipNote: 'casa fría' },
    { id: 'medicinas', label: 'Medicinas de tu madre', amount: 22, skipNote: 'tu madre ya no tose: duerme mucho' },
  ],
};

export const HOME_LINES: Record<DayNum, string> = {
  1: 'Llegas a casa. Tu madre pregunta qué tal el trabajo. Le dices que bien, que hoy has ayudado a mucha gente. Técnicamente has atendido a mucha gente.',
  2: 'En la tele, el presidente vecinal sale hablando de «limpiar el barrio». Tu madre cambia de canal. En el otro canal sale también.',
  3: 'En el buzón hay una carta del casero. Pide el alquiler atrasado. Sugiere, muy amablemente, que si no puedes pagar «hay ayudas para eso».',
};

/** Final: la ventanilla también es para ti. */
export const EPILOGUE = {
  paid: 'Pagaste tu alquiler con la Prima Antifraude. Cada denegación de esta semana es ahora un trozo de tu techo. Duermes bien. Bastante bien. Casi.',
  unpaid: 'No te llegó para el alquiler. El lunes pides cita en la ventanilla 4. Te atiende tu sustituto. Lleva el Decreto 04 abierto: «los funcionarios municipales deberán acreditar doce meses de arrepentimiento».',
};

/** Lo que se oye en la cola. Prejuicios de pasillo: el juego se ríe de quien los dice. */
export const QUEUE_CHATTER: Record<DayNum, string[]> = {
  1: [
    'A los de fuera se lo dan todo, oiga.',
    'Yo vengo a ver si me toca. Como la lotería, pero con fotocopias.',
    'Ese de la bici seguro que no paga impuestos. — Es repartidor, paga hasta el aire.',
    'Antes esto era un barrio decente. — ¿Cuándo? — Antes.',
    'Mi cuñado dice que si hablas en inglés te atienden antes.',
    'No soy racista, pero… — Ya empezamos.',
    'Huele a comida rara. — Es mi bocadillo de chorizo. — Ah, entonces no.',
  ],
  2: [
    '¿Doce meses para los de fuera? Me parece poco. — Usted nació en Albacete. — Por eso.',
    'Hay uno grabando. Sonría, que es para un vídeo de los de fuera.',
    '¿Y tú de dónde eres? — De Melilla. — Ya, pero de dónde de verdad.',
    'La cola ha bajado. Algo habrán hecho los de la cola.',
    'Esa del pañuelo seguro que tiene cinco hijos. — Tiene uno y es médico.',
    'Primero los de aquí. — ¿Y usted de dónde es? — De Cuenca, pero de los de antes.',
  ],
  3: [
    'Tres buzones en un portal… eso es mafia. — Es mi portal. — Ah. Pues mafia buena.',
    'El presidente dice que barramos el barrio. ¿Con qué escoba?',
    'He denunciado a mi vecino, por si acaso. Era mi hermano.',
    'En el albergue viven como sardinas. — Porque el Ayuntamiento los metió ahí. — Pues eso.',
    'Yo ya no pido nada, que luego te miran como si fueras extranjero.',
    'Dicen que el plan antifraude ha pillado al del plan antifraude.',
  ],
};
