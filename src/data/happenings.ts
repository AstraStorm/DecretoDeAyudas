// Pequeñas cosas que hace la gente en la ventanilla mientras usted mira sus
// papeles: les suena el móvil, les da la tos, enseñan una foto, se desmayan…
import type { Applicant } from '../engine/types';

export interface Micro {
  /** Clase de animación de la persona (micro-<anim>). */
  anim: 'phone' | 'cry' | 'cough' | 'angry' | 'pray' | 'photo' | 'faint' | 'sneeze' | 'eat' | 'baby' | 'yawn' | 'selfie' | 'sweat' | 'drop' | 'knock';
  emoji?: string;
  sound?: 'ring' | 'bang' | 'sob' | 'flap';
  ms: number;
  /** Lo que se ve (en cursiva, en el diálogo). */
  sys?: string;
  /** Lo que dice. */
  say?: string[];
  /** Minutos que se pierden. */
  minutes?: number;
  /** Solo para mayores (2) o para jóvenes (0). */
  age?: 0 | 2;
}

const MICROS: Micro[] = [
  { anim: 'phone', emoji: '📱', sound: 'ring', ms: 5200, sys: '📱 Le suena el móvil. Un politono de reguetón a todo volumen.', say: ['¿Sí? … Mamá, estoy en la ventanilla. … Que sí, que llevo el DNI. … Te cuelgo, te cuelgo.'] },
  { anim: 'phone', emoji: '📱', sound: 'ring', ms: 5200, sys: '📱 Le vibra el móvil. Mira la pantalla y lo cuelga sin contestar.', say: ['Es el casero. Llama todos los días a esta hora. Puntual, eso sí.'] },
  { anim: 'phone', emoji: '📱', sound: 'ring', ms: 5200, sys: '📱 Contesta una llamada en altavoz sin querer.', say: ['«LE LLAMAMOS DE SU COMPAÑÍA ELÉCTRICA PARA OFRECERLE…» ¡Ay, perdón, perdón!'] },
  { anim: 'cough', emoji: '💨', ms: 3200, sys: '😷 Le da un ataque de tos. Se tapa con el codo, como dijeron en la tele.', say: ['Perdone. Es el piso: tiene humedad hasta en el armario. Y en mí.'] },
  { anim: 'sneeze', emoji: '💦', ms: 2400, sys: '🤧 Estornuda tres veces seguidas contra el cristal.', say: ['¡Jesús! Bueno, me lo digo yo, que aquí no lo dice nadie.'] },
  { anim: 'photo', emoji: '🖼️', ms: 5200, sys: '🖼️ Saca una foto de la cartera y la pega al cristal: dos críos en una playa.', say: ['Son mis hijos. Por si le ayuda a decidir. No sé si ayuda. A mí me ayuda.'] },
  { anim: 'pray', emoji: '🙏', ms: 4800, sys: '🙏 Junta las manos y mueve los labios en silencio mientras usted lee.', say: ['Nada, nada. Usted siga. Yo estoy hablando con otra ventanilla.'] },
  { anim: 'eat', emoji: '🥪', ms: 4200, sys: '🥪 Saca un bocadillo de papel de aluminio y le da un mordisco.', say: ['Perdón. Llevo aquí desde las siete. ¿Quiere un poco? Es de tortilla.'] },
  { anim: 'baby', emoji: '👶', sound: 'sob', ms: 5200, sys: '👶 Llora un bebé en un carrito a su lado. Lo mece con el pie mientras habla.', say: ['Shhh, shhh… Ya casi está, cariño. El señor está mirando los papeles.'] },
  { anim: 'yawn', emoji: '🥱', ms: 3000, sys: '🥱 Bosteza con toda la mandíbula.', say: ['Perdone. Salgo de un turno de noche. Lo de dormir lo dejo para el finde.'] },
  { anim: 'selfie', emoji: '🤳', ms: 3800, sys: '🤳 Se hace un selfie con usted de fondo.', say: ['Para el grupo de la familia. «Aquí, peleando con la burocracia». Sonría.'], age: 0 },
  { anim: 'sweat', emoji: '💧', ms: 4600, sys: '😰 Suda. Se seca la frente con un pañuelo de papel que ya está empapado.', say: ['Es el calor. Aquí hace calor, ¿no? A mí me hace mucho calor.'] },
  { anim: 'drop', emoji: '🪙', ms: 3400, sys: '🪙 Se le cae el monedero y las monedas ruedan por el suelo del vestíbulo.', say: ['¡Ay! Que no se escape ninguna, que esa es la de la merienda.'], minutes: 2 },
  { anim: 'knock', emoji: '✊', sound: 'bang', ms: 2600, sys: '✊ Da unos golpecitos impacientes en el cristal.', say: ['¿Va bien? ¿Falta algo? Es que tengo el parking contado.'] },
  { anim: 'angry', emoji: '💢', sound: 'bang', ms: 3600, sys: '💢 Pierde los nervios y da un puñetazo en el mostrador.', say: ['¡Es que llevo tres ventanillas esta semana! ¡Tres! … Perdone. No es con usted. O sí. No sé.'] },
  { anim: 'cry', emoji: '😢', sound: 'sob', ms: 5600, sys: '😢 Se le escapan las lágrimas sin avisar. Se las seca rápido, con rabia.', say: ['No es nada. Es que hoy no he dormido. Siga, siga.'] },
  { anim: 'faint', emoji: '💫', ms: 5200, sys: '💫 Se marea y tiene que agarrarse al mostrador. Seguridad le trae un vaso de agua.', say: ['Ya está, ya está. No he desayunado. Bueno, ni cenado. Ya está.'], minutes: 5 },
  { anim: 'pray', emoji: '📿', ms: 4600, sys: '📿 Saca un rosario y lo pasa entre los dedos.', say: ['A San Judas Tadeo, el de las causas perdidas. Hoy le ha tocado a usted ser San Judas.'], age: 2 },
  { anim: 'photo', emoji: '🩻', ms: 5000, sys: '🩻 Le enseña una radiografía a contraluz por la ventanilla.', say: ['Es mi espalda. No es un papel del expediente, pero así entiende por qué no puedo limpiar más horas.'], age: 2 },
  { anim: 'phone', emoji: '🎧', ms: 4200, sys: '🎧 Tiene un auricular puesto. De vez en cuando se ríe solo.', say: ['¿Eh? No, no, le escucho. Es un pódcast de crímenes. Muy relajante.'], age: 0 },
];

/** Elige una cosa que encaje con la persona (los mayores no se hacen selfies). */
export function pickMicro(a: Applicant, r: () => number): Micro {
  const age = a.look.age ?? 1;
  const pool = MICROS.filter((m) => m.age === undefined || (m.age === 0 ? age === 0 : age === 2));
  return pool[Math.floor(r() * pool.length)];
}
