// Lo que se oye en la cola: frases sueltas generadas por combinación y broncas
// que acaban a golpes. Política, racismo y quejas de toda la vida, todo en boca
// de la gente de la cola (el juego se ríe de todos por igual).

type Rng = () => number;
const pick = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

const PARTIES = ['el PSOE', 'el PP', 'Vox', 'Sumar', 'Podemos'];
const CURSES = ['me cago en la puta', 'joder', 'hostia ya', 'me cago en todo', 'manda huevos', 'la madre que lo parió', 'coño ya'];
const BLAME = ['los de fuera', 'los rojos', 'los fachas', 'los moros', 'Bruselas', 'Madrid', 'los catalanes', 'los jubilados', 'los jóvenes', 'el algoritmo', 'el alcalde', 'la Agenda 2030', 'el cambio climático', 'los okupas', 'los bancos', 'el Gobierno', 'los funcionarios'];
const WAIT = ['Tres horas de cola', 'Llevo aquí desde las siete', 'He pedido el día libre para esto', 'Me han dado el número 4.012', 'Esto va más lento que el AVE a Extremadura', 'Ni en Hacienda tanta cola'];
const MUNDANE = [
  '¿Alguien tiene un boli? — Tengo uno del PP. — Vale, si escribe…',
  '¡Mamá, que estoy en la cola! ¡Que sí, que he comido! ¡Que no, que no me ha mirado nadie mal! Bueno, un poco.',
  'El Madrid ha perdido. Así no se puede venir a pedir nada.',
  '¿Esto es para lo del alquiler o para lo de la vacuna? — Para lo del alquiler. — Ah, pues me quedo igual.',
  'Me he dejado el DNI en casa. — ¿Y qué haces aquí? — Hacer cola, que también cuenta.',
  'Huele a croqueta. — Son mías, de casa. ¿Quieres? — Venga.',
  '¿Sabéis si el de la ventanilla es majo? — Depende del decreto.',
  'Mi cuñado dice que con un enchufe te lo dan sin cola. — ¿Y dónde está tu cuñado? — En la cola.',
  'Llueve. — Dentro no. — Todavía.',
  'El de seguridad está jugando al Candy Crush. — Pues que nos proteja con el Candy Crush.',
];
const RACE = [
  'Los moros pasan sin cola. — Pasan con la misma cola que tú, pero sin quejarse.',
  'Mira la gitana esa, seguro que lo cobra. — Es tu prima, Jonathan. — Ah, pues que lo cobre.',
  'Los panchitos siempre en grupo. — Es una familia. — ¿Toda? — Toda.',
  'Esa negra no habla español. — Habla cuatro idiomas, incluido el tuyo, y mejor.',
  'El chino ese seguro que tiene un bazar. — Es médico. — Pues un bazar de medicinas.',
  'Los rumanos roban. — Te arreglé el coche gratis el verano pasado. — Ya, Florin, tú no.',
];

/** Una frase suelta de la cola: queja, política, racismo de barra de bar o lo de siempre. */
export function chatterLine(r: Rng, dayLines: string[]): string {
  const k = r();
  if (k < 0.25 && dayLines.length) return pick(r, dayLines);
  if (k < 0.42) return `${pick(r, WAIT)}, ${pick(r, CURSES)}. Esto es culpa de ${pick(r, BLAME)}.`;
  if (k < 0.62) {
    const a = pick(r, PARTIES);
    let b = pick(r, PARTIES);
    while (b === a) b = pick(r, PARTIES);
    return pick(r, [
      `Esto lo arregla ${b}. — ${b}? ${cap(pick(r, CURSES))}, son iguales que ${a}.`,
      `Yo voté a ${a} y mira dónde estoy. — Yo a ${b} y estoy en la misma cola.`,
      `${cap(a)} y ${b}, la misma mierda con distinto logo.`,
      `¡Puto ${pick(r, ['Sánchez', 'Feijóo', 'Abascal', 'Ayuso', 'Yolanda'])}! — Señora, que no está aquí. — ¡Pues que venga!`,
      `Esta cola la ha hecho ${a}. — La ha hecho el alcalde. — Que es de ${b}. — Pues los dos.`,
    ]);
  }
  if (k < 0.8) return pick(r, RACE);
  return pick(r, MUNDANE);
}

const cap = (x: string) => x[0].toUpperCase() + x.slice(1);

/** Broncas: dos frases que se van calentando antes de llegar a las manos. */
export const FIGHTS: [string, string, string][] = [
  ['¡Puto Perro Sánchez, que os lo da todo a los de fuera!', '¡Y tú vota al PP, que roban lo mismo pero con corbata!', '¡Repite eso, rojo de mierda!'],
  ['¡Facha de Vox, vete a tu cortijo!', '¡Rojo de mierda, vete a Venezuela!', '¡Que te parto la cara, payaso!'],
  ['¡Los de Sumar, perroflautas, a currar!', '¡Curro más que tú, que estás en la cola, gilipollas!', '¡A mí no me llames gilipollas!'],
  ['¡Abascal os va a echar a patadas, moro!', '¡Soy de Teruel, imbécil!', '¡Pues tienes cara de moro igual!'],
  ['¡Ayuso es la mejor, libertad!', '¡Libertad de tomarte cañas mientras cierran el ambulatorio!', '¡Comunista!'],
  ['¡Podemos os ha comido el cerebro!', '¡A ti te lo comió Telecinco!', '¡Me cago en tu madre!'],
  ['¡Viva Franco!', '¡Franco está muerto y tú en la cola, subnormal!', '¡Ven aquí si tienes huevos!'],
  ['¡Me has colado, sudaca!', '¡Llevo aquí desde las seis, cayetano de mierda!', '¡Seguridad! ¡Bueno, no, ya lo arreglo yo!'],
  ['¡Este payo me ha empujado!', '¡Calla, gitano, que vas a robar el turno!', '¡Repite eso fuera!'],
  ['¡El PSOE os ha regalado el país!', '¡El PP os dio los recortes y aplaudíais!', '¡Te voy a recortar yo los dientes!'],
];
