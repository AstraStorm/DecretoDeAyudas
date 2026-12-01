// Generador de gente y de días. Con la misma semilla sale siempre lo mismo,
// así que la partida guardada solo necesita la semilla. Registra lo que crea
// en los mismos mapas que la campaña (APPLICANTS, DOCS, APPOINTMENTS, DAYS…),
// y el motor de reglas decide qué es correcto igual que con los personajes fijos.
import type { Appointment, Applicant, ArticleRule, CaseVariant, DocDef, Gift, Look, Question } from '../engine/types';
import { ADDRESSES, APPLICANTS, APPOINTMENTS, CAMPAIGN_DAYS, DAYS, DOCS, EXTRA_PEOPLE } from './cases';
import { ARTICLES, DECREES, DECREE_ORDER } from './decrees';
import { applyVariety, econ, restoreVariety } from './variety';
import { gendered, storyFor } from './stories';
import { bp, envelope, eviction, familyBook, idCard, license, MUNICIPIO, NAT_CODE, padron, passport, payslip } from './docs';

NAT_CODE['Reino Unido'] = 'GBR';

// ------------------------------------------------------------------ azar con semilla

type Rng = () => number;
function mulberry(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const chance = (r: Rng, p: number) => r() < p;

// ------------------------------------------------------------------ procedencias

interface Origin {
  key: string;
  country: string;
  weight: number;
  places: string[];
  m: string[];
  f: string[];
  surnames: string[];
  /** Dos apellidos (costumbre española). */
  double?: boolean;
  skins: string[];
  hairs: string[];
  /** Probabilidad de pañuelo en mujeres. */
  wrap?: number;
  /** Probabilidad de tener nacionalidad española aun nacido fuera. */
  nationalized?: number;
  /** Lo que le pasa por ser de donde es. */
  prejudice: string[];
}

const ES_M = ['Antonio', 'José', 'Manuel', 'Francisco', 'David', 'Javier', 'Daniel', 'Carlos', 'Jesús', 'Alejandro', 'Miguel', 'Rafael', 'Pablo', 'Sergio', 'Jorge', 'Alberto', 'Luis', 'Raúl', 'Adrián', 'Óscar', 'Hugo'];
const ES_F = ['María', 'Carmen', 'Ana', 'Isabel', 'Laura', 'Cristina', 'Marta', 'Pilar', 'Rosa', 'Elena', 'Sara', 'Paula', 'Raquel', 'Silvia', 'Nuria', 'Alba', 'Irene', 'Noelia', 'Rocío', 'Encarna'];
const ES_S = ['García', 'Fernández', 'González', 'Rodríguez', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez', 'Martín', 'Jiménez', 'Ruiz', 'Hernández', 'Díaz', 'Moreno', 'Muñoz', 'Álvarez', 'Romero', 'Alonso', 'Navarro', 'Torres', 'Domínguez', 'Vázquez', 'Ramos', 'Gil', 'Serrano', 'Blanco', 'Molina', 'Castro', 'Ortiz', 'Rubio', 'Marín', 'Sanz', 'Iglesias', 'Medina'];
const LIGHT = ['#f0c7a6', '#e3b796', '#eac2a3', '#d9a982', '#efc3a4', '#f2d0b5'];
const DARK_HAIR = ['#1d1612', '#2b2018', '#16110e', '#3b2a1c', '#0f0b09'];

const ORIGINS: Origin[] = [
  {
    key: 'local', country: 'España', weight: 16, places: [MUNICIPIO], m: ES_M, f: ES_F, surnames: ES_S, double: true, skins: LIGHT, hairs: [...DARK_HAIR, '#5a4a3a', '#8b5a2b'],
    prejudice: [],
  },
  {
    key: 'spain', country: 'España', weight: 12, places: ['Madrid', 'Sevilla', 'Zaragoza', 'Albacete', 'Badajoz', 'Cáceres', 'Jaén', 'Lugo', 'Murcia', 'Teruel', 'Huelva', 'Vigo', 'León', 'Bilbao'], m: ES_M, f: ES_F, surnames: ES_S, double: true, skins: LIGHT, hairs: [...DARK_HAIR, '#5a4a3a', '#8b5a2b', '#a8432a'],
    prejudice: ['Llevo veinte años aquí y en el bar me siguen llamando «el forastero». Soy de Albacete. A cuarenta minutos.'],
  },
  {
    key: 'gitano', country: 'España', weight: 6, places: [MUNICIPIO, 'Sevilla', 'Granada', 'Jerez', 'Badajoz'], m: ['Antonio', 'Manuel', 'Rafael', 'Samuel', 'Israel', 'Joaquín'], f: ['Remedios', 'Rocío', 'Estrella', 'Saray', 'Esperanza', 'Pastora'], surnames: ['Heredia', 'Montoya', 'Cortés', 'Amaya', 'Flores', 'Santiago', 'Vargas', 'Jiménez'], double: true, skins: ['#c99a73', '#b98a63', '#d2a079'], hairs: DARK_HAIR,
    prejudice: [
      'En el súper el guardia me sigue desde la puerta. Hoy he comprado un yogur. Lo ha acompañado hasta la caja.',
      'Llamé por un piso. Al decir mi apellido estaba alquilado. Mi prima llamó diciendo que se apellidaba García: estaba libre.',
      'Somos de aquí desde hace cinco siglos. Me siguen preguntando de dónde vengo.',
      'En el colegio sentaron a mi hija al fondo «porque estos niños faltan mucho». No ha faltado ni un día.',
      '«Gitano tenías que ser», dijo el guardia del súper. Yo solo estaba pagando. Con tarjeta, para más señas.',
    ],
  },
  {
    key: 'marruecos', country: 'Marruecos', weight: 12, places: ['Casablanca', 'Tánger', 'Nador', 'Rabat', 'Fez', 'Tetuán', 'Alhucemas', 'Agadir'],
    m: ['Mohamed', 'Youssef', 'Hamid', 'Rachid', 'Said', 'Karim', 'Mustafa', 'Adil', 'Hicham', 'Omar'], f: ['Khadija', 'Naima', 'Amina', 'Salma', 'Nadia', 'Latifa', 'Hafsa', 'Imane', 'Zineb', 'Fatiha'],
    surnames: ['El Amrani', 'Bouzid', 'El Fassi', 'Ouahbi', 'Chakir', 'Tazi', 'Alaoui', 'Haddad', 'Bennani', 'Ziani'], skins: ['#c8956c', '#b5835e', '#d0a07a', '#a87a55'], hairs: DARK_HAIR, wrap: 0.35, nationalized: 0.2,
    prejudice: [
      'En el autobús una señora se ha cambiado de asiento al verme. Luego me ha pedido que le bajara la maleta.',
      'El casero me dijo por teléfono que sí. Al verme, que el piso «ya estaba alquilado». Lo volvieron a anunciar esa tarde.',
      'Me han parado tres veces este mes para pedirme papeles. A mi compañero Javier, ninguna. Javier tiene antecedentes.',
      'En el trabajo me llaman «el moro». Tengo nombre. Lo pone en la nómina, aquí, mire.',
      'Un señor en la cola me ha dicho «moro de mierda, a tu país». Mi país es este desde hace catorce años. El suyo también, supongo.',
    ],
  },
  {
    key: 'rumania', country: 'Rumanía', weight: 7, places: ['Bucarest', 'Iasi', 'Brasov', 'Constanza', 'Timisoara', 'Bacau'],
    m: ['Ion', 'Mihai', 'Andrei', 'Costel', 'Florin', 'Gheorghe', 'Vasile'], f: ['Ioana', 'Mihaela', 'Daniela', 'Andreea', 'Florentina', 'Elena'],
    surnames: ['Popescu', 'Ionescu', 'Dumitru', 'Stan', 'Radu', 'Constantin', 'Munteanu', 'Georgescu'], skins: ['#f2d0b5', '#efc6a8', '#e8c0a0'], hairs: [...DARK_HAIR, '#6a4a2a', '#c8a15a'], nationalized: 0.1,
    prejudice: [
      'Cuando digo que soy rumana, me agarran el bolso. Soy contable. Les cuadro las cuentas a los del bolso.',
      'En el bar me preguntan si sé de cobre. Sé de Excel.',
      'Mi hijo dice que en el colegio le preguntan si duerme en una caravana. Dormimos en un tercero sin ascensor.',
      'En el mercado me llaman «rumana ladrona». Les vendo la fruta más barata que nadie. Ladrona, como mucho, de mí misma.',
    ],
  },
  {
    key: 'ecuador', country: 'Ecuador', weight: 6, places: ['Quito', 'Guayaquil', 'Loja', 'Ambato', 'Machala'],
    m: ['Wilson', 'Edison', 'Byron', 'Darwin', 'Jorge', 'Luis'], f: ['Mayra', 'Jessica', 'Gabriela', 'Verónica', 'Rosa', 'Diana'],
    surnames: ['Quishpe', 'Guamán', 'Andrade', 'Cevallos', 'Chiriboga', 'Zambrano', 'Paredes'], skins: ['#b88560', '#c99a73', '#a8774f'], hairs: DARK_HAIR, nationalized: 0.35,
    prejudice: [
      'Cuido a una señora de noventa años. Su hijo me dice que «aquí no estamos en la selva». Ella me llama «hija».',
      'Me tratan de usted hasta que oyen mi acento. Luego de tú, y luego de «oye».',
      'Me dicen que hablo muy bien el español. Es mi idioma. Lo hablaban ustedes antes que yo, pero lo hablaban peor.',
      'En el parque una señora me gritó «panchita, vuelve a tu país». Su padre está en mi cuidado los domingos. A él le gusta mi país.',
    ],
  },
  {
    key: 'colombia', country: 'Colombia', weight: 6, places: ['Bogotá', 'Medellín', 'Cali', 'Pereira', 'Barranquilla'],
    m: ['Andrés', 'Jhon', 'Camilo', 'Julián', 'Esteban', 'Wilmer'], f: ['Yuliana', 'Paola', 'Viviana', 'Leidy', 'Natalia', 'Marcela'],
    surnames: ['Restrepo', 'Ospina', 'Arango', 'Cárdenas', 'Mosquera', 'Valencia'], skins: ['#c99a73', '#8a5a3c', '#e3b796', '#6b4430'], hairs: DARK_HAIR, nationalized: 0.3,
    prejudice: [
      'Cuando digo que soy de Medellín, hacen el chiste. Siempre el mismo. Soy enfermera.',
      'En la entrevista me preguntaron si «era de las que vienen a buscar marido». Vine a buscar trabajo. Encontré los dos, el marido era peor.',
      '«Sudaca», me dicen cuando aparco mejor que ellos. O sea, a menudo.',
    ],
  },
  {
    key: 'senegal', country: 'Senegal', weight: 6, places: ['Dakar', 'Thiès', 'Saint-Louis', 'Ziguinchor', 'Kaolack'],
    m: ['Mamadou', 'Ousmane', 'Cheikh', 'Ibrahima', 'Moussa', 'Abdoulaye'], f: ['Fatou', 'Aminata', 'Mariama', 'Khady', 'Ndeye', 'Coumba'],
    surnames: ['Diop', 'Fall', 'Sow', 'Ba', 'Diallo', 'Mbaye', 'Gueye', 'Sarr'], skins: ['#6b4430', '#5a3826', '#4a2e20', '#7a5038'], hairs: DARK_HAIR, wrap: 0.5,
    prejudice: [
      'En la tienda el guardia me sigue por los pasillos. Hoy le he pedido que me ayude a llevar la compra.',
      'Me preguntan si vine en patera. Vine en avión, con beca. Ahora friego platos con un máster.',
      'Me tocan el pelo sin preguntar. Luego me preguntan de dónde soy. En ese orden.',
      'Un chaval me llamó «negro de mierda» en el autobús. Luego me pidió que le dejara pasar. Le dejé: yo sí tengo educación.',
    ],
  },
  {
    key: 'china', country: 'China', weight: 4, places: ['Qingtian', 'Wenzhou', 'Fuzhou', 'Shanghái'],
    m: ['Wei', 'Jun', 'Lei', 'Hao', 'Ming'], f: ['Li Na', 'Xiu', 'Mei', 'Yan', 'Lan'], surnames: ['Wang', 'Li', 'Zhang', 'Chen', 'Liu', 'Lin', 'Zhou'], skins: ['#f0d0b0', '#e8c39e', '#f3d6b8'], hairs: DARK_HAIR, nationalized: 0.15,
    prejudice: [
      'Me preguntan si el bazar es mío. Soy enfermera en urgencias. A lo mejor le cosí a usted la ceja.',
      'A mi hijo le llaman «el chino» en el colegio. Nació en Valdemora. Es más de aquí que el alcalde.',
      '«Chino capuchino», me cantan los niños. Los padres se ríen. Yo les hago la declaración de la renta en la gestoría.',
    ],
  },
  {
    key: 'ucrania', country: 'Ucrania', weight: 4, places: ['Kiev', 'Járkov', 'Odesa', 'Leópolis', 'Mariúpol'],
    m: ['Oleksandr', 'Dmytro', 'Andriy', 'Serhiy', 'Mykola'], f: ['Olena', 'Iryna', 'Oksana', 'Tetiana', 'Yulia'], surnames: ['Kovalenko', 'Shevchenko', 'Bondarenko', 'Tkachenko', 'Melnyk'], skins: ['#f2d0b5', '#f5d9c4', '#efc6a8'], hairs: ['#c8a15a', '#8b5a2b', '#5a4a3a', '#e0c27a'],
    prejudice: ['Cuando llegué todo el mundo me ayudaba: salía en las noticias. Luego dejé de salir y empezaron a preguntarme cuándo me iba.'],
  },
  {
    key: 'venezuela', country: 'Venezuela', weight: 4, places: ['Caracas', 'Maracaibo', 'Barquisimeto', 'Maracay'],
    m: ['José Gregorio', 'Yeferson', 'Ender', 'Luis Alfredo'], f: ['Yusbelis', 'Mariángel', 'Yohana', 'Daniela'], surnames: ['Briceño', 'Rivas', 'Mendoza', 'Uzcátegui', 'Hernández'], skins: ['#c99a73', '#e3b796', '#8a5a3c'], hairs: DARK_HAIR, nationalized: 0.25,
    prejudice: ['Era ingeniera en Caracas. Aquí me han dicho que «allí todo es fácil de convalidar». Llevo cuatro años esperando el sello.'],
  },
  {
    key: 'pakistan', country: 'Pakistán', weight: 3, places: ['Lahore', 'Gujrat', 'Karachi', 'Sialkot'],
    m: ['Muhammad', 'Ali', 'Imran', 'Bilal', 'Usman'], f: ['Ayesha', 'Sana', 'Hina', 'Rabia'], surnames: ['Khan', 'Hussain', 'Iqbal', 'Ahmed', 'Raza'], skins: ['#b5835e', '#a87a55', '#c08a62'], hairs: DARK_HAIR, wrap: 0.4,
    prejudice: ['Abro la tienda a las siete y cierro a las once. Me dicen que «no nos integramos». ¿A qué hora se integra uno?'],
  },
  {
    key: 'nigeria', country: 'Nigeria', weight: 3, places: ['Lagos', 'Benin City', 'Abuya', 'Ibadán'],
    m: ['Chinedu', 'Emeka', 'Tunde', 'Ifeanyi'], f: ['Blessing', 'Chioma', 'Ngozi', 'Funmi'], surnames: ['Okafor', 'Adeyemi', 'Okonkwo', 'Eze', 'Balogun'], skins: ['#5a3826', '#4a2e20', '#6b4430'], hairs: DARK_HAIR, wrap: 0.4,
    prejudice: ['En la entrevista me preguntaron si sabía inglés «de verdad» o «de allí». Hablo cuatro idiomas. El entrevistador, uno y medio.'],
  },
  {
    key: 'guiri', country: 'Reino Unido', weight: 3, places: ['Manchester', 'Liverpool', 'Birmingham', 'Leeds', 'Newcastle'],
    m: ['Nigel', 'Barry', 'Keith', 'Derek', 'Graham'], f: ['Sharon', 'Linda', 'Brenda', 'Maureen', 'Tracey'], surnames: ['Smith', 'Jones', 'Taylor', 'Wilkinson', 'Hughes', 'Clarke'],
    skins: ['#f6d2c0', '#f3c9b4'], hairs: ['#e8e2d0', '#c8a15a', '#d9cfb8'], prejudice: [],
  },
];

// ------------------------------------------------------------------ formas de hablar (muy de estereotipo)

interface Speech { pre?: string[]; post?: string[]; swaps?: [RegExp, string][] }

const ANDALUZ: Speech = {
  pre: ['Illo, ', 'Ojú, ', 'Mi arma, ', 'Quillo, '],
  post: [', ¿sabe usté?', ', quillo.', ', ¡qué fatiga!'],
  swaps: [[/\bpara\b/g, 'pa'], [/\bnada\b/g, 'ná'], [/\btodo\b/g, 'to'], [/\bestá\b/g, 'ehtá'], [/\bestoy\b/g, 'ehtoy'], [/([aeiou])do\b/g, '$1o'], [/\busted\b/g, 'usté']],
};
const LATINO: Speech = { swaps: [[/\bdinero\b/g, 'plata'], [/\bcoche\b/g, 'carro'], [/\bpiso\b/g, 'apartamento'], [/\bvale\b/g, 'listo'], [/\bcurro\b/g, 'chamba'], [/\bvosotros\b/g, 'ustedes']] };
const SPEECH: Record<string, Speech> = {
  andaluz: ANDALUZ,
  gitano: { ...ANDALUZ, pre: ['Primo, ', 'Ay, mi arma, ', 'Mire usté, primo, '], post: [', por mis muertos.', ', primo.', ', que Dios se lo pague.'] },
  gallego: { pre: ['Carallo, ', 'Bueno, ho, '], post: [', ¿no?', ', ho.', ', depende.'] },
  vasco: { pre: ['Aibá, ', 'Pues, '], post: [', pues.', ', ¿eh?', ', aibalaostia.'] },
  colombia: { ...LATINO, pre: ['Ay, mi reina, ', 'Vea, ', 'Parce, ', 'Qué pena con usted, pero '], post: [', ¿sí o qué?', ', parce.', ', ¿me entiende?'] },
  venezuela: { ...LATINO, pre: ['Mira, pana, ', 'Chamo, ', 'Epa, '], post: [', qué vaina.', ', ¿sabes?', ', chamo.'] },
  ecuador: { ...LATINO, swaps: [...LATINO.swaps!, [/\bmucho\b/g, 'full']], pre: ['Achachay, ', 've, ñaño, ', 'Ya, mi señor, '], post: [', pues.', ', ve.', ', ¿sí me entiende?'] },
  marruecos: { pre: ['Wallah, ', 'Hermano, ', 'Mira, amigo, ', 'Escucha, jefe, '], post: [', hamdulillah.', ', inshallah.', ', wallah.', ', hermano.'] },
  senegal: { pre: ['Bon, ', 'Mon frère, ', 'Ah, voilà, '], post: [', voilà.', ', c’est la vie.', ', inshallah.'] },
  nigeria: { pre: ['My brother, ', 'Abeg, ', 'Oga, '], post: [', no wahala.', ', God dey.', ', my brother.'] },
  rumania: { pre: ['Doamne, ', 'Da, da, ', 'Mira, '], post: [', bine.', ', ¿sí?', ', doamne.'] },
  ucrania: { pre: ['Tak, ', 'Bozhe, ', 'Perdone, '], post: [', dyakuyu.', ', ¿sí?'] },
  pakistan: { pre: ['Bhai, ', 'Mira, jefe, ', 'Amigo, '], post: [', inshallah.', ', bhai.', ', amigo.'] },
  china: { pre: ['Hola, hola, ', 'Jefe, ', 'Perdone, perdone, '], post: [', vale, vale.', ', muy bien, muy bien.', ', jefe.'] },
  guiri: { pre: ['Well, ', 'Sorry, ', 'Oh, '], post: [', innit?', ', lovely.', ', you know.'] },
};

/** Voz con acento: la de su idioma leyendo en castellano. */
const ACCENT: Record<string, string[]> = {
  colombia: ['es-CO', 'es-MX', 'es-US', 'es-419'], venezuela: ['es-VE', 'es-MX', 'es-US', 'es-419'], ecuador: ['es-EC', 'es-MX', 'es-US', 'es-419'],
  marruecos: ['ar', 'fr-FR'], senegal: ['fr-FR', 'fr'], nigeria: ['en-NG', 'en-GB', 'en'], rumania: ['ro', 'it-IT'], ucrania: ['uk', 'ru', 'pl'],
  pakistan: ['ur', 'hi', 'en-IN'], china: ['zh-CN', 'zh'], guiri: ['en-GB', 'en-US', 'en'],
};

/** Habla de cada sitio según dónde nació (los de Sevilla, de Vigo o de Bilbao, también). */
function speechKey(o: Origin, place: string): string | undefined {
  if (o.key === 'spain') return /Sevilla|Huelva|Jaén|Granada|Jerez|Badajoz/.test(place) ? 'andaluz' : /Vigo|Lugo/.test(place) ? 'gallego' : /Bilbao/.test(place) ? 'vasco' : undefined;
  return SPEECH[o.key] ? o.key : undefined;
}

/** Pasa una frase por su forma de hablar: palabras de allí y alguna muletilla al principio o al final. */
function accentize(r: Rng, key: string | undefined, text: string): string {
  const sp = key ? SPEECH[key] : undefined;
  if (!sp || !text) return text;
  let t = text;
  for (const [re, to] of sp.swaps ?? []) t = t.replace(re, to);
  if (sp.pre && chance(r, 0.55)) t = pick(r, sp.pre) + t[0].toLowerCase() + t.slice(1);
  if (sp.post && chance(r, 0.45)) t = t.replace(/[.!?…]*$/, '') + pick(r, sp.post);
  return t;
}

/** Españoles que sueltan lo suyo mientras esperan. */
const BIGOT = [
  '¡A los moros les dan pisos y a mí me dan número! — Y enseña su número, como prueba.',
  'Esto antes era España. Ahora entras al súper y está lleno de moros y panchitos. — Usted entra al súper a las once, cuando los demás están trabajando.',
  'Los sudacas vienen a quitarnos el trabajo. — ¿Qué trabajo? — Pues el que sea.',
  'Los gitanos no trabajan. — Mi suegro lleva cuarenta años en el mercadillo. — Eso no es trabajar, es vender.',
  'Los chinos lo cobran todo en negro. — ¿Y su reforma de la cocina cómo la pagó? — Eso es distinto.',
  'Menos ayudas para moros y más para los de aquí. — ¿Y si el moro es de aquí? — Pues moro igual.',
  'Los menas, los menas… ¿Usted ha visto alguno? — En la tele. — Ya.',
  'Yo con los negros no tengo nada, ¿eh? Mientras estén en su sitio. — ¿Y cuál es su sitio? — Pues… la obra.',
  'Sánchez les regala los pisos a los moros y Feijóo no dice ni mu. Y los de Vox, mucho hablar y luego cobran como todos.',
  'El PSOE trae a los de fuera, el PP los contrata en negro y Vox les echa la culpa. Y yo, en la cola.',
  'Yo vengo porque los de fuera lo acaparan todo. ¿Que hoy no? Pues algo acapararán.',
  'No soy racista, pero en mi portal ya no se oye hablar en cristiano. Bueno, en mi portal no se oye nada: vivo solo.',
  'Mírele bien los papeles a los de detrás, que esos moros se los prestan entre ellos.',
  'Antes aquí éramos todos de aquí. Bueno, mi abuelo era de Jaén, pero eso es distinto.',
  'A los de fuera les dan pisos. A mí me dan número. — Y enseña su número, como prueba.',
  'Esto es como en la tele: unos trabajan y otros cobran. Yo soy de los que cobran, pero porque me toca.',
];
const NEUTRAL = [
  'Es la primera vez que pido algo. Me da vergüenza hasta la silla.',
  'He tenido que pedir el día libre para venir. Sin sueldo, claro.',
  'Mi hermana me ha dicho que aquí te tratan bien. Mi hermana vive en Suiza.',
  'Traigo todo lo que me dijeron por teléfono. Por teléfono me dijeron tres cosas distintas.',
];

interface Job { text: string; company: string; role: string; min: number; max: number; outfit: Look['outfit']; old?: boolean; pension?: boolean }
const JOBS: Job[] = [
  { text: 'Limpio oficinas de noche', company: 'Limpiezas Nocturnas S.L.', role: 'Limpieza', min: 560, max: 900, outfit: 'apron' },
  { text: 'Cuido a una señora mayor, interna', company: 'Familia particular (régimen hogar)', role: 'Cuidadora', min: 600, max: 950, outfit: 'cardigan' },
  { text: 'Trabajo en el campo, en la fresa', company: 'Agrícola Las Marismas', role: 'Peón agrícola', min: 520, max: 980, outfit: 'tee' },
  { text: 'Soy camarero en un bar de la plaza', company: 'Bar El Casino', role: 'Camarero/a', min: 700, max: 1100, outfit: 'collar' },
  { text: 'Reparto paquetes en furgoneta', company: 'Envíos Rayo Express', role: 'Repartidor/a', min: 750, max: 1150, outfit: 'vest' },
  { text: 'Trabajo en un almacén de fruta', company: 'Frutas Hermanos Prieto', role: 'Mozo/a de almacén', min: 680, max: 1000, outfit: 'vest' },
  { text: 'Soy cajera del súper', company: 'Supermercados Ahorramás', role: 'Cajero/a', min: 720, max: 1050, outfit: 'collar' },
  { text: 'Trabajo en la obra, cuando hay obra', company: 'Construcciones Ladrillo Feliz', role: 'Peón de albañil', min: 600, max: 1200, outfit: 'tee' },
  { text: 'Cocino en un restaurante del puerto', company: 'Restaurante La Marea', role: 'Ayudante de cocina', min: 700, max: 1000, outfit: 'apron' },
  { text: 'Soy auxiliar de enfermería', company: 'Residencia San Roque', role: 'Auxiliar', min: 800, max: 1150, outfit: 'scrubs' },
  { text: 'Soy teleoperador', company: 'Call center Atiéndete S.A.', role: 'Teleoperador/a', min: 650, max: 950, outfit: 'hoodie' },
  { text: 'Estoy jubilado', company: 'Jubilación · Seguridad Social', role: '', min: 480, max: 1100, outfit: 'cardigan', old: true, pension: true },
];

/** Estereotipos de toda la vida: aspecto, frases y reacción al sello. */
interface Archetype {
  key: string;
  origins: string[];
  /** Probabilidad de que alguien de esas procedencias salga así. */
  chance: number;
  sex?: 'M' | 'F';
  look: (sex: 'M' | 'F', r: Rng) => Partial<Look>;
  job?: Job;
  intro: string[];
  si: string[];
  no: string[];
}

const ARCHETYPES: Archetype[] = [
  {
    key: 'facha', origins: ['local', 'spain'], chance: 0.14, sex: 'M',
    look: (_, r) => ({ hairStyle: 'slick', hair: pick(r, ['#2b2018', '#5a4a3a', '#16110e']), outfit: 'polo', shirt: pick(r, ['#1f3a5a', '#2c4a3a', '#6a1a1a']), accent: '#f1bf00', accessory: 'pin', brows: 'smug', glasses: chance(r, 0.4) ? 'sun' : undefined, beard: chance(r, 0.4) ? 'mustache' : undefined }),
    intro: [
      '¡Arriba España! Vengo por lo mío, que soy español de los de verdad, no como esos putos moros que vienen a por la paguita.',
      'Me cago en la puta, en mi barrio ya hay más kebabs que bares. Bueno, bares también hay. Pero menos.',
      'Esto con Franco no pasaba. Bueno, pasaba, pero no salía en la tele.',
      'Que me den la ayuda y que se la quiten a los menas, joder, que es de sentido común.',
      'Yo voto a quien hay que votar. ¿Sabe usted a quién? Pues eso. Y la ayuda, para los de aquí.',
      'En el bar decimos que esto es una dictadura progre. Luego pedimos otra caña con el dinero del paro.',
      'El puto Sánchez y sus socios nos han vendido. Y los del PP, unos cobardes, que no se atreven a echar a nadie. Solo Vox dice las cosas claras, coño.',
      'Los de Sumar y Podemos, todos perroflautas comunistas viviendo de la teta del Estado. Como yo, pero yo con razón.',
    ],
    si: ['¡Viva España! Y viva usted, que es de los nuestros.', 'Así me gusta, primero los de casa. Y los de fuera, a su puta casa.'],
    no: ['¡Esto es una puta dictadura progre! … ¿Cómo que lo firma el alcalde que voté yo?', 'Me cago en la madre que parió al decreto. Esto lo arreglamos en las urnas. O en el bar.'],
  },
  {
    key: 'perroflauta', origins: ['local', 'spain'], chance: 0.12,
    look: (sex, r) => ({ hairStyle: 'dreads', hair: pick(r, ['#5a4a3a', '#8b5a2b', '#2b2018']), outfit: 'patches', shirt: pick(r, ['#4a5a3a', '#6a4a6a', '#5a5040']), accent: pick(r, ['#d8a21f', '#2f6b3a', '#b3261e']), beard: sex === 'M' ? 'stubble' : undefined, earrings: true, brows: 'flat', age: 0 }),
    job: { text: 'Trabajo en un bar vegano cooperativo', company: 'Cooperativa La Raíz Libre', role: 'Socia trabajadora', min: 380, max: 640, outfit: 'patches' },
    intro: [
      'Hola, compa. Vengo con Kropotkin, mi perro, que es de la asamblea. Se ha quedado fuera porque no le dejan entrar. Fascistas.',
      'El sistema es una puta mierda opresora, pero la ayuda la quiero igual, ¿eh? Que hay que vivir.',
      'Cobro 400 € y una kombucha al día. La kombucha no la declaro, que es en especie.',
      'Antes okupaba, pero me desokuparon. ¿Hay ayuda para reokupar?',
      'Esto es violencia institucional, tía. Bueno, tío. Bueno, persona funcionaria.',
      'Me han dicho «perroflauta» en la cola. Ni perro, ni flauta: djembé. Un respeto.',
      'Los fachas de Vox y los peperos son lo mismo con distinta gomina. Y el PSOE, la socialdemocracia de mierda que les abre la puerta.',
      'Yo no voto, que votar es legitimar el sistema. Pero si votara, nada de Sumar, que se han vendido. Bueno, a lo mejor Podemos. O no.',
    ],
    si: ['Gracias, compañere. Esto va directo a la caja de resistencia. Y al alquiler, vale.', 'Mira, por una vez el Estado sirve para algo. No se lo digas a la asamblea.'],
    no: ['Pues nada, otra vez el Estado opresor. ¿Me dejas el boli? Es para una pancarta.', 'Joder, ni con el padrón en regla. Esto lo llevamos al 15-M. Bueno, a lo que quede del 15-M.'],
  },
  {
    key: 'gitano', origins: ['gitano'], chance: 0.8,
    look: (sex, r) => (sex === 'M'
      ? { hairStyle: pick(r, ['slick', 'curly'] as const), hair: '#111', outfit: 'collar', shirt: pick(r, ['#7a1a2a', '#1d1d1d', '#e8e0cc']), accessory: 'chain', beard: chance(r, 0.5) ? 'mustache' : undefined }
      : { hairStyle: pick(r, ['long', 'bun'] as const), hair: '#111', outfit: 'cardigan', shirt: pick(r, ['#1d1d1d', '#7a1a2a']), accent: '#e0352a', hoops: true, accessory: 'chain' }),
    job: { text: 'Tengo un puesto en el mercadillo de los jueves', company: 'Venta ambulante (licencia municipal)', role: 'Vendedor/a ambulante', min: 420, max: 980, outfit: 'collar' },
    intro: [
      'Buenos días, primo. Vengo por lo mío, que mi prima la de Jerez dice que aquí lo dan. ¡Por mis muertos que gano lo que pone ahí!',
      'Vendo bragas en el mercadillo, tres por cinco euros. Si quiere le traigo unas, de regalo, ¿eh?, que no es soborno.',
      'En mi boda había quinientos invitados y ninguno del Ayuntamiento. Ahora vengo yo, a ver si me invitan ustedes.',
      'Me mira usted como el guardia del súper, mi arma. Tranquilo, que los papeles los traigo todos. Por mis muertos.',
      'El tío Manolo dice que en esta ventanilla la gente es legal. El tío Manolo dice muchas cosas.',
      'En la cola un payo me ha dicho «gitano de mierda». Le he dicho que de mierda será su peinado. Lleva diez minutos tocándoselo.',
      'Los políticos solo vienen al barrio en elecciones, primo. El del PP me dio un mechero y el del PSOE una gorra. Ninguno me dio un piso.',
    ],
    si: ['¡Olé! Que Dios se lo pague, que el Ayuntamiento ya me paga a mí.', 'Ay, qué arte tiene usted sellando. Le invito a la próxima boda, que es en mayo.'],
    no: ['Ay, mi madre. Pues nada, a vender más bragas. ¿Usted quiere unas? Tres por cinco.', '¿Por mis muertos que no? Pues por los suyos también, hombre.'],
  },
  {
    key: 'cayetano', origins: ['local', 'spain'], chance: 0.08,
    look: (_, r) => ({ hairStyle: 'slick', hair: pick(r, ['#8b5a2b', '#c8a15a', '#5a4a3a']), outfit: 'pijo', shirt: '#a9c4e6', accent: pick(r, ['#b3261e', '#2f6b3a', '#e8c35a']), accessory: 'pin', brows: 'smug', age: 0 }),
    job: { text: 'Soy business developer en la empresa de mi padre', company: 'Inversiones Familiares Patrimonio S.L.', role: 'Business developer', min: 820, max: 1600, outfit: 'pijo' },
    intro: [
      'Hola, buenas. Me he independizado de mis padres. Bueno, me pagan el alquiler, pero la idea es la idea, ¿sabes?',
      'Mi nómina es de ochocientos y pico porque así tributamos menos. Lo hace el asesor de papá. Un crack.',
      'En verano Sotogrande, en invierno Baqueira y en marzo ventanilla 4. La vida, tío.',
      'Los de fuera vienen a vivir de las ayudas. Yo vengo a vivir de las ayudas, pero porque soy de aquí, que es distinto.',
      'Perdona, ¿esto va rápido? Tengo pádel a las doce y luego brunch.',
      'Yo soy de Ayuso, ¿eh? Libertad. Y bajar impuestos. Y la ayuda esta, que la pago yo con mis impuestos. Bueno, los de papá.',
      'Los de Podemos quieren quitarnos todo. A mí no me pueden quitar nada: todo está a nombre de papá.',
    ],
    si: ['Top. Esto me lo gasto en el pádel. Digo, en el alquiler.', 'Genial, ya le digo a papá que el sistema funciona.'],
    no: ['¿Pero tú sabes quién es mi padre? … ¿Cómo que no te importa? Qué fuerte, tío.', 'Vale, vale. Ya llamo a papá. Él conoce al alcalde. Bueno, juega al golf con él.'],
  },
  {
    key: 'cani', origins: ['local', 'spain'], chance: 0.1,
    look: (sex, r) => ({ hairStyle: sex === 'F' ? 'ponytail' : pick(r, ['slick', 'short'] as const), hair: pick(r, ['#16110e', '#2b2018', '#c8a15a']), outfit: 'chandal', shirt: pick(r, ['#1d1d24', '#b3261e', '#2f5d7a', '#6a3d5c']), hoops: sex === 'F', accessory: sex === 'M' ? pick(r, ['cap', 'chain'] as const) : 'chain', accent: '#ffffff', age: 0, brows: 'smug' }),
    job: { text: 'Trabajo en la peluquería de mi tía', company: 'Peluquería Yeni Estilistas', role: 'Ayudante (uñas y mechas)', min: 450, max: 900, outfit: 'chandal' },
    intro: [
      'Illo, ¿esto es pa lo del alquiler? Que mi novio dice que aquí te dan doscientos pavos por la cara.',
      'Me cago en tu vida, la cola, ¿eh? Tres horas, illo. Ni en el concierto de Bad Gyal.',
      'Yo no soy racista, yo odio a todo el mundo por igual. Al moro, al payo, a la del tercero…',
      'Si me la das te hago las cejas gratis, que las llevas fatal, que lo sepas.',
      'Mi prima la Jenni cobró esto el mes pasado y se compró unas Jordan. Yo lo quiero pa la renta, ¿eh?, que soy responsable.',
      'Los políticos son todos unos hijos de puta, illo. El PSOE, el PP, Vox, los morados… Todos. Menos el de mi barrio, que me arregló la farola.',
    ],
    si: ['¡Ole mi arma! Esto lo celebro en el Burger.', 'Qué fuerte, me la ha dado. Lo subo a Insta ahora mismo.'],
    no: ['¿Qué dices, chacho? Pues vale. Me cago en todo.', 'Pues que te den, illo. Con cariño, ¿eh?'],
  },
  {
    key: 'guiri', origins: ['guiri'], chance: 1,
    look: () => ({ sunburn: true, age: 2, outfit: 'polo', shirt: '#e8e0cc', accent: '#2f5d7a', glasses: 'sun', hairStyle: 'short' }),
    job: { text: 'Estoy jubilado en la costa', company: 'UK State Pension', role: '', min: 620, max: 1200, outfit: 'polo', old: true, pension: true },
    intro: [
      'Hello! No soy inmigrante, soy «expat». Llevo veinte años en Valdemora y no sé decir «empadronamiento». Empa… dro… Sorry.',
      'En la cola un señor dice «los extranjeros nos quitan todo». Luego me ve y dice «tú no, tú eres guiri». Very nice people.',
      'Mi pensión es en libras. Con el Brexit, ahora es menos. Como mi paciencia.',
      'I love Spain! Sol, paella, sangría… y esta oficina. Bueno, esta oficina no.',
      'Yo voté Brexit para que no vinieran extranjeros. Y ahora el extranjero soy yo. Bloody hell.',
    ],
    si: ['Lovely! Gracias, amigo. ¿Una cerveza luego?', 'Brilliant. Mañana se lo cuento a todo el pub inglés.'],
    no: ['Brexit, I suppose. Everything is Brexit.', 'Oh dear. In England this would be… well, also no.'],
  },
];

const STREETS = ['C/ Real', 'C/ del Molino', 'C/ San Roque', 'Av. de la Constitución', 'C/ Cervantes', 'C/ Huertas', 'C/ del Pozo', 'Pza. del Mercado', 'C/ Nueva', 'C/ de la Fuente', 'C/ Labradores', 'C/ Doctor Fleming'];

const GIFTS: Gift['kind'][] = ['gato', 'casa', 'sol', 'flores', 'corazon'];
const GIFT_LABEL: Record<string, string> = { gato: 'Dibujo de un gato', casa: 'Dibujo de una casa con chimenea', sol: 'Dibujo de un sol con gafas', flores: 'Dibujo de flores', corazon: 'Corazón de papel' };

// ------------------------------------------------------------------ fechas

const WEEKDAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const iso = (d: Date) => d.toISOString().slice(0, 10);
const parse = (s: string) => new Date(`${s}T12:00:00Z`);
function addDays(s: string, n: number): string { const d = parse(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
function monthsBefore(s: string, m: number, day: number): string { const d = parse(s); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - m); d.setUTCDate(Math.min(day, 28)); return iso(d); }
/** «Febrero 2026»: el mes anterior a la fecha (el de la última nómina). */
function lastMonth(s: string): string {
  const d = parse(s);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - 1);
  const m = MONTHS[d.getUTCMonth()];
  return `${m[0].toUpperCase()}${m.slice(1)} ${d.getUTCFullYear()}`;
}
const label = (s: string) => { const d = parse(s); return `${WEEKDAYS[d.getUTCDay()]}, ${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}`; };

/** Fecha del día `n` (los fines de semana la ventanilla cierra). */
export function dateOfDay(n: number): string {
  let s = DAYS[CAMPAIGN_DAYS]?.date ?? '2026-03-06';
  for (let d = CAMPAIGN_DAYS; d < n; d++) {
    s = addDays(s, 1);
    while ([0, 6].includes(parse(s).getUTCDay())) s = addDays(s, 1);
  }
  return s;
}

// ------------------------------------------------------------------ personas

function idNumber(r: Rng, foreign: boolean): string {
  const L = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const n = int(r, 1000000, 9999999);
  return foreign ? `${pick(r, ['X', 'Y', 'Z'])}-${n}-${L[n % 23]}` : `${String(int(r, 10000000, 79999999))}-${L[n % 23]}`;
}

function alterNumber(n: string): string {
  const i = n.search(/\d/) + 3;
  const d = (Number(n[i]) + 3) % 10;
  return n.slice(0, i) + d + n.slice(i + 1);
}

function makeLook(r: Rng, o: Origin, sex: 'M' | 'F', age: 0 | 1 | 2, job: Job): Look {
  const hairStyle: Look['hairStyle'] =
    sex === 'F'
      ? o.wrap && chance(r, o.wrap) ? 'wrap' : age === 2 ? pick(r, ['perm', 'bun', 'short'] as const) : pick(r, ['long', 'ponytail', 'bun', 'curly', 'short'] as const)
      : age === 2 ? pick(r, ['bald', 'short'] as const) : pick(r, ['short', 'short', 'curly', 'quiff', 'bald'] as const);
  const hair = age === 2 ? pick(r, ['#c9c4cf', '#9a958f', '#bbb']) : pick(r, o.hairs);
  return {
    skin: pick(r, o.skins), hair, shirt: pick(r, ['#5a6b7a', '#7a4a4a', '#3c5a3c', '#8a7a5a', '#4a4a6a', '#9a6a3a', '#2f5d7a', '#6a3d5c', '#b86a2a', '#444c66']),
    hairStyle, face: pick(r, ['oval', 'round', 'long', 'square'] as const), age,
    eyes: pick(r, ['#3b2a1f', '#4a2f1c', '#2b1d14', '#4b6b3a', '#5f86a8']),
    brows: pick(r, ['flat', 'flat', 'worried', 'smug'] as const), tired: chance(r, 0.35),
    beard: sex === 'M' && chance(r, 0.45) ? pick(r, ['full', 'stubble', 'mustache'] as const) : undefined,
    glasses: chance(r, 0.22) ? pick(r, ['round', 'square'] as const) : undefined,
    earrings: sex === 'F' && chance(r, 0.6),
    outfit: job.outfit,
    accessory: chance(r, 0.18) ? pick(r, sex === 'F' ? (['pearls', 'headphones', 'cap'] as const) : (['cap', 'headphones', 'pin'] as const)) : undefined,
    accent: pick(r, ['#d8a21f', '#7a3b6e', '#2f6b5a', '#b3261e', '#2f5d7a', '#e8e0cc']),
    freckles: chance(r, 0.15) || undefined,
    mole: chance(r, 0.18) || undefined,
    scar: chance(r, 0.07) || undefined,
    nosering: age < 2 && chance(r, 0.08) || undefined,
    tattoo: age < 2 && chance(r, 0.1) || undefined,
    beanie: hairStyle !== 'wrap' && chance(r, 0.08) || undefined,
  };
}

export interface GenOptions {
  day: number;
  date: string;
  decreeId: string;
  /** Domicilios del registro donde se puede meter a alguien (modo infinito). */
  registry?: Record<string, string[]>;
}

/** Crea una persona con sus papeles y su cita, y lo registra todo. */
export function generatePerson(r: Rng, id: string, opt: GenOptions): Appointment {
  const total = ORIGINS.reduce((t, o) => t + o.weight, 0);
  let roll = r() * total;
  const o = ORIGINS.find((x) => (roll -= x.weight) < 0) ?? ORIGINS[0];
  const sex: 'M' | 'F' = chance(r, 0.5) ? 'M' : 'F';
  const first = pick(r, sex === 'M' ? o.m : o.f);
  const surname = o.double ? `${pick(r, o.surnames)} ${pick(r, ES_S)}` : o.country === 'China' ? pick(r, o.surnames) : `${pick(r, o.surnames)}${chance(r, 0.3) ? ` ${pick(r, o.surnames)}` : ''}`;
  const name = o.country === 'China' ? `${surname} ${first}` : `${first} ${surname}`;
  const foreign = o.country !== 'España';
  const nationality = foreign && !(o.nationalized && chance(r, o.nationalized)) ? NAT_CODE[o.country] : 'ESP';
  const arch = ARCHETYPES.find((a) => a.origins.includes(o.key) && (!a.sex || a.sex === sex) && chance(r, a.chance));
  const job = arch?.job ?? pick(r, JOBS);
  const age: 0 | 1 | 2 = job.old ? 2 : pick(r, [0, 0, 1, 1, 2] as const);
  const look = { ...makeLook(r, o, sex, age, job), ...(arch?.look(sex, r) ?? {}) };
  const born = `${Number(opt.date.slice(0, 4)) - (age === 2 ? int(r, 66, 84) : age === 1 ? int(r, 40, 60) : int(r, 20, 38))}-${String(int(r, 1, 12)).padStart(2, '0')}-${String(int(r, 1, 28)).padStart(2, '0')}`;
  const place = pick(r, o.places);
  const birth = bp(place, o.country);

  // domicilio
  let addrId = `g-${id}`;
  let household = `h-${id}`;
  if (opt.registry && chance(r, 0.3)) {
    const crowded = Object.keys(opt.registry);
    addrId = pick(r, crowded);
    opt.registry[addrId].push(household);
  } else ADDRESSES[addrId] = { id: addrId, label: `${pick(r, STREETS)}, ${int(r, 1, 60)}, ${pick(r, ['bajo', '1º', '2º B', '3º A', '4º', 'ático'])}` };
  const address = ADDRESSES[addrId].label;

  // papeles
  const num = idNumber(r, nationality !== 'ESP');
  const decree = DECREES[opt.decreeId];
  const rules = decree.articles.map((a) => ARTICLES[a].rule);
  const has = (k: ArticleRule['kind']) => rules.some((x) => x.kind === k);
  const needsPadron = has('padron') || has('bornIn');
  // sueldos de la partida: el oficio marca el tramo y el umbral del decreto decide de qué lado cae
  const incRule = rules.find((x) => x.kind === 'income') as { below: number } | undefined;
  const T = incRule?.below ?? econ.t[900];
  const lo = job.min + econ.shift, hi = job.max + econ.shift;
  const under = chance(r, 0.7);
  const income = under
    ? Math.min(T - 5, int(r, Math.floor(Math.min(lo, T - 60) / 10), Math.floor(Math.min(hi, T - 10) / 10)) * 10 + int(r, 0, 9))
    : int(r, Math.ceil(T / 10), Math.max(Math.ceil(T / 10) + 1, Math.floor(hi / 10) + 2)) * 10 + int(r, 0, 9);
  const months = chance(r, 0.5) ? int(r, 1, 14) : int(r, 15, 240);
  const since = monthsBefore(opt.date, months, int(r, 1, 28));
  const minor = age < 2 && chance(r, 0.3);
  const evicted = has('urgency') && chance(r, 0.3);
  const noPadronDoc = needsPadron && evicted && chance(r, 0.6);

  const fraudKinds = ['tipex', 'numero', 'caducado', 'foto', 'sinsello', 'nombre'] as const;
  const fraud = opt.day >= 2 && chance(r, opt.day >= 6 ? 0.22 : 0.18) ? pick(r, fraudKinds.filter((k) => (k !== 'sinsello' && k !== 'numero') || (needsPadron && !noPadronDoc))) : undefined;
  const bribe = opt.day >= 3 && chance(r, 0.12);

  const P = `${id}-`;
  const docs: DocDef[] = [];
  const validUntil = fraud === 'caducado' ? addDays(opt.date, -int(r, 12, 400)) : addDays(opt.date, int(r, 200, 3000));
  const otherLook = fraud === 'foto' ? makeLook(r, pick(r, ORIGINS), sex, age, job) : undefined;
  // identidad: casi siempre DNI/NIE; a veces pasaporte, y a veces el carnet de conducir (que no sirve)
  const idSpec = { id: `${P}id`, surname, name: first, sex, nationality, born, birthplace: birth, number: num, validUntil, address, photo: otherLook, flaw: otherLook ? 'La foto del documento de identidad no es de la persona que tiene delante.' : undefined };
  const idForm = opt.day < 2 ? 'id' : chance(r, 0.12) ? 'pass' : chance(r, 0.12) ? 'carnet' : 'id';
  const realId = idForm === 'pass' ? passport({ ...idSpec, passNo: `P${String.fromCharCode(65 + int(r, 0, 25))}${String.fromCharCode(65 + int(r, 0, 25))}${int(r, 100000, 999999)}` }) : idCard(idSpec);
  const forgotId = idForm === 'carnet' && chance(r, 0.3);
  if (idForm === 'carnet') { docs.push(license({ ...idSpec, id: `${P}car` })); DOCS[realId.id] = realId; }
  else docs.push(realId);
  const realIncome = fraud === 'tipex' ? Math.max(income, T + 50 + int(r, 0, 25) * 10) : income;
  const shown = fraud === 'tipex' ? T - int(r, 2, 28) * 10 : income;
  docs.push(payslip({
    id: `${P}ing`, kind: job.pension ? 'Certificado de pensión' : 'Nómina', company: job.company, role: job.role || undefined, dni: num, period: lastMonth(opt.date),
    holder: fraud === 'nombre' ? `${pick(r, sex === 'M' ? o.m : o.f)} ${pick(r, o.surnames)}` : name,
    amount: shown, tipex: fraud === 'tipex' ? realIncome : undefined,
    flaw: fraud === 'nombre' ? 'El titular de la nómina no es la persona que solicita.' : undefined,
  }));
  if (needsPadron && !noPadronDoc) docs.push(padron({ id: `${P}pad`, holder: name, dni: fraud === 'numero' ? alterNumber(num) : num, address, since, noSeal: fraud === 'sinsello' }));
  if (evicted) docs.push(eviction(`${P}des`, name, address, `${int(r, 8, 28)}/${opt.date.slice(5, 7)}/${opt.date.slice(0, 4)}`, chance(r, 0.5)));
  const family = minor ? familyBook(`${P}fam`, `${pick(r, chance(r, 0.5) ? o.m : o.f)} ${surname.split(' ')[0]}`, `${Number(opt.date.slice(0, 4)) - int(r, 2, 14)}-0${int(r, 1, 9)}-1${int(r, 0, 9)}`, name, address) : undefined;
  if (family) docs.push(family);
  if (bribe) docs.push(envelope(`${P}sob`, pick(r, [20, 50, 50, 100]), chance(r, 0.4), pick(r, ['«Para el café.»', '«Para muchos cafés.»', '«Por las molestias. Usted ya me entiende.»', '«Mi primo dice que así funciona aquí.»'])));
  for (const d of docs) DOCS[d.id] = d;

  // lo que dice
  // el oficio, en masculino o femenino según quién lo diga
  const jobText = sex === 'F'
    ? job.text.replace(/camarero/, 'camarera').replace(/teleoperador/, 'teleoperadora').replace(/jubilado/, 'jubilada')
    : job.text.replace(/cajera/, 'cajero');
  const job1 = `${jobText}${job.pension ? '' : `. Gano ${shown} € al mes`}${minor ? `, y tengo ${pick(r, ['un crío', 'una niña', 'dos críos'])} en casa` : ''}.`;
  const intro: string[] = [];
  intro.push(chance(r, 0.5) ? `Buenos días. ${job1}` : job1);
  const bigot = !arch && !foreign && o.key !== 'gitano' && chance(r, 0.38);
  if (arch) {
    const a1 = pick(r, arch.intro);
    intro.push(a1, pick(r, arch.intro.filter((x) => x !== a1)));
  } else if (bigot) intro.push(pick(r, BIGOT));
  else if (o.prejudice.length && chance(r, 0.85)) intro.push(pick(r, o.prejudice));
  else if (foreign && nationality === 'ESP') intro.push('Tengo DNI desde hace años. En la cola me han dicho que «eso no es ser español de verdad». ¿Hay un DNI de verdad y otro de mentira?');
  else intro.push(pick(r, NEUTRAL));
  if (evicted) intro.push(pick(r, ['Me echan del piso este mes. El casero quiere alquilarlo «a gente de confianza».', 'Tengo un desahucio encima. Lo traigo, por si ayuda.']));

  const qs: Question[] = [];
  if (idForm === 'carnet') qs.push(forgotId
    ? { id: 'dni', ask: '¿Tiene el DNI o el pasaporte?', answer: '¿El carnet no vale? Si sale mi cara… El DNI me lo he dejado en casa. Está en el otro pantalón.' }
    : { id: 'dni', ask: '¿Tiene el DNI o el pasaporte?', answer: 'Ah, ¿el carnet no vale? Espere… sí, aquí lo tengo. Al fondo del bolso, debajo de los tiques.', gives: [realId.id] });
  if (noPadronDoc) qs.push({ id: 'padron', ask: '¿Desde cuándo está empadronado/a?', answer: `Desde hace ${months} meses. El certificado lo pedí, pero no me lo han dado todavía.`, declares: { padronMonths: months } });
  if (family) qs.push({ id: 'cargo', ask: '¿Tiene menores a cargo?', answer: 'Sí. Aquí tiene el libro de familia.', gives: [family.id] });
  if (family) docs.splice(docs.indexOf(family), 1);
  if (fraud) qs.push({
    id: 'papel', ask: '¿Me explica este papel?',
    answer: {
      tipex: 'Me equivoqué al rellenarlo. Bueno, me equivoqué a propósito, pero con buena intención.',
      numero: 'Será un error de la máquina. Las máquinas se equivocan, ¿no? Ustedes sí.',
      caducado: 'Pedí cita para renovarlo hace meses. Me la dieron para junio. Del año que viene.',
      foto: 'Soy yo, de joven. Con otra cara, otro pelo y otra nariz. La vida cambia mucho.',
      sinsello: 'Me lo hizo un primo que trabaja… cerca del Ayuntamiento. Muy cerca.',
      nombre: 'Es la nómina de mi cuñado. Ganamos lo mismo. Más o menos. Él un poco menos.',
    }[fraud],
  });
  if (bribe) qs.push({ id: 'sobre', ask: '¿Qué es este sobre?', answer: pick(r, ['Un detalle. Aquí todo el mundo lo hace, ¿no? En la tele lo hacen.', 'Nada. Bueno, algo. Bueno, cincuenta. O cien. No lo he contado delante de usted.']) });
  qs.push({ id: 'origen', ask: foreign ? '¿Cuánto tiempo lleva en España?' : '¿Cuánto tiempo lleva en Valdemora?', answer: foreign ? `${int(r, 3, 22)} años. Mis hijos dicen «tío» y «mola». Ya no tengo vuelta atrás.` : pick(r, ['Toda la vida. Bueno, salvo dos años en Alemania, pero eso es distinto.', 'Desde que me casé. Me casé aquí, me divorcié aquí. Muy de aquí.']) });
  qs.push({ id: 'trabajo', ask: '¿Cuántas horas trabaja?', answer: pick(r, ['Las que me dejan. Unas cuarenta y cinco; en la nómina pone veinte.', 'Mañana y noche. Por la tarde vengo a ventanillas.', 'Pocas. Por eso estoy aquí.']) });

  // cada uno habla como habla (las frases de los estereotipos ya vienen con su estilo)
  const sk = speechKey(o, place);
  const talk = (t: string) => accentize(r, sk, t);
  for (let i = 0; i < intro.length; i++) if (!arch || i === 0) intro[i] = talk(intro[i]);
  for (const q of qs) q.answer = talk(q.answer);
  // algunos cargan con algo y, si se les escucha, lo cuentan
  const life = opt.day >= 2 && !arch && !bigot && chance(r, 0.2) ? storyFor(r, o.key, sex, age) : undefined;
  const applicant: Applicant = { id, name, household, address: addrId, look, voice: sex === 'F' ? 'f' : 'm', generated: true, accent: ACCENT[o.key] };
  APPLICANTS[id] = applicant;

  const variant: CaseVariant = {
    when: { kind: 'always' }, mode: 'application', intro, docs: docs.map((d) => d.id), questions: qs.slice(0, 2),
    onStamp: arch ? { SI: pick(r, arch.si), NO: pick(r, arch.no), PROV: talk('Gracias. Mañana le traigo el certificado, si me lo dan.') } : {
      SI: bigot ? 'Ya era hora de que se lo dieran a uno de aquí.' : talk(pick(r, ['Gracias. De verdad. No sabe lo que es esto.', 'Gracias. Voy a llamar a mi madre. Llora por todo, pero esta vez es por algo bueno.', 'Gracias. Hoy pago la luz.'])),
      NO: bigot ? 'Claro. A mí no. Seguro que al de detrás sí.' : talk(pick(r, ['Ya. Lo de siempre.', 'Vale. Volveré mañana. Mañana será otro decreto.', 'Ni con papeles ni sin papeles. Ya no sé qué papel me falta.'])),
      PROV: talk('Gracias. Mañana le traigo el certificado, si me lo dan.'),
    },
    story: life?.lines.map((t) => talk(gendered(t, sex))),
    storyHint: life ? gendered(life.hint, sex) : undefined,
    gift: chance(r, life ? 0.5 : 0.22) ? (() => { const k = pick(r, GIFTS); return { kind: k, label: `${GIFT_LABEL[k]} (de ${first})` }; })() : undefined,
  };
  return { id, day: opt.day, applicant: id, variants: [variant] };
}

// ------------------------------------------------------------------ días del modo infinito

interface RuleTemplate {
  title: string;
  rule: ArticleRule;
  text: string;
  headline: string;
  sub: string;
}

function ruleTemplates(r: Rng): RuleTemplate[] {
  const ally = pick(r, ['Marruecos', 'Rumanía', 'Ucrania', 'Colombia', 'Senegal', 'China']);
  const outcast = pick(r, ['Marruecos', 'Rumanía', 'Ecuador', 'Senegal', 'Pakistán', 'Nigeria']);
  return [
    { title: 'Prioridad nacional (bis)', rule: { kind: 'nationality', allow: ['ESP'] }, text: 'Solo cobran las personas con **nacionalidad española (DNI)**. Las tarjetas de residencia **no dan derecho**.', headline: 'VUELVE LA PRIORIDAD NACIONAL: «ESTA VEZ CON OTRA LETRA»', sub: 'El alcalde reintroduce el criterio tumbado por Bruselas «cambiando la tipografía».' },
    { title: 'Europeos de bien', rule: { kind: 'nationality', allow: ['ESP', 'ROU', 'UKR'] }, text: 'Pueden cobrar las nacionalidades **española, rumana y ucraniana**. El resto **no tiene derecho**. «Europeos de bien», según el preámbulo.', headline: '«EUROPEOS DE BIEN»: LA AYUDA SE ABRE A RUMANOS Y UCRANIANOS', sub: 'La concejalía explica que «se parecen más a nosotros». Los rumanos, que la semana pasada robaban cobre, hoy son «familia europea».' },
    { title: `Convenio con ${ally}`, rule: { kind: 'padron', min: 6, minForeign: 12, byCountry: { [ally]: 0, 'España': 12 } }, text: `Seis meses de padrón; **doce si nació fuera**. Los nacidos en **${ally}** quedan **exentos** por convenio. Los nacidos en **España**, por reciprocidad, **doce meses**.`, headline: `NUEVO CONVENIO CON ${ally.toUpperCase()}: EXENTOS DEL PADRÓN`, sub: `A cambio de un acuerdo comercial, los nacidos en ${ally} pasan sin padrón. El barrio, otra vez, en pie de guerra.` },
    { title: `Cupo de ${outcast}`, rule: { kind: 'padron', min: 6, minForeign: 12, byCountry: { [outcast]: 36 } }, text: `Seis meses de padrón; **doce si nació fuera**. Los nacidos en **${outcast}** necesitan **treinta y seis meses** «por motivos estadísticos».`, headline: `«MOTIVOS ESTADÍSTICOS»: TRES AÑOS DE PADRÓN PARA LOS NACIDOS EN ${outcast.toUpperCase()}`, sub: 'El concejal no sabe explicar qué estadística. «Una que vi», precisa.' },
    { title: 'Arraigo de sangre (reformado)', rule: { kind: 'bornIn', local: true, orPadronMonths: 120 }, text: 'Solo cobran los **nacidos en Valdemora** o con **diez años de padrón**.', headline: 'EL ARRAIGO DE SANGRE VUELVE «REFORMADO»', sub: 'La reforma consiste en cambiar la fecha del decreto. El Constitucional tardará un mes en enterarse.' },
    { title: 'Nacidos en España', rule: { kind: 'bornIn', countries: ['España'], orPadronMonths: 60 }, text: 'Solo cobran los **nacidos en España** o quienes acrediten **cinco años (60 meses) de padrón**. Tener DNI **no basta**.', headline: '«ESPAÑOL ES QUIEN NACE AQUÍ»: EL DNI YA NO BASTA', sub: 'Los nacionalizados descubren que eran españoles «a prueba». Un notario dimite en directo.' },
    { title: 'Plan Juventud', rule: { kind: 'age', max: 35 }, text: 'Solo cobran las personas de **35 años o menos**. «Los jóvenes son el futuro», dice el decreto. Los demás, por lo visto, el pasado.', headline: 'PLAN JUVENTUD: LA AYUDA, SOLO HASTA LOS 35', sub: 'El concejal de Juventud, de 61 años, presenta la medida en TikTok. Se le ve el dedo durante todo el vídeo.' },
    { title: 'Nuestros Mayores', rule: { kind: 'age', min: 60 }, text: 'Solo cobran las personas de **60 años o más**. «Ellos levantaron este país», según el preámbulo. Los que lo levantan ahora, que esperen.', headline: '«NUESTROS MAYORES PRIMERO»: LA AYUDA, DE 60 PARA ARRIBA', sub: 'A tres meses de las elecciones, el alcalde descubre que los jubilados votan. Y madrugan.' },
    { title: 'Plan Natalidad', rule: { kind: 'minorRequired' }, text: 'La ayuda es solo para quien **acredite un menor a su cargo** con el libro de familia. «España necesita niños», dice el concejal, que vive con tres perros.', headline: 'PLAN NATALIDAD: SIN NIÑOS, NO HAY AYUDA', sub: 'Las parejas jóvenes calculan cuánto cuesta un hijo para cobrar 200 €. Sale a deber.' },
    { title: 'Cultura del Esfuerzo', rule: { kind: 'workersOnly' }, text: 'Solo cuentan los **ingresos por trabajo**. Pensiones y subsidios **no dan derecho**: «quien cobra sin trabajar, que no cobre dos veces».', headline: 'CULTURA DEL ESFUERZO: PENSIONISTAS Y PARADOS, FUERA', sub: 'La medida la firma un concejal que no ha cotizado nunca: «Lo mío es vocación».' },
    { title: 'Hispanidad', rule: { kind: 'nationality', allow: ['ESP', 'ECU', 'COL', 'VEN', 'PER', 'BOL'] }, text: 'Pueden cobrar las nacionalidades **española, ecuatoriana, colombiana, venezolana, peruana y boliviana**. «Hermanos de lengua», según el preámbulo. Los demás, primos lejanos.', headline: 'DECRETO HISPANIDAD: LA AYUDA, SOLO «PARA LOS QUE HABLAN COMO NOSOTROS»', sub: 'El concejal de Cultura confunde Bolivia con Bélgica en la rueda de prensa. Bélgica no entra.' },
    { title: 'Padrón exprés', rule: { kind: 'padron', min: 1, minForeign: 1 }, text: 'Basta con **un mes** de padrón, se haya nacido donde se haya nacido. Un juez ha tumbado todo lo demás y el Ayuntamiento, por una vez, ha obedecido.', headline: 'UN JUEZ TUMBA LOS PLAZOS: UN MES DE PADRÓN PARA TODOS', sub: 'El alcalde acata la sentencia «con respeto y con asco», según un micrófono que se quedó abierto.' },
    { title: 'Integración acelerada', rule: { kind: 'padron', min: 3, minForeign: 24 }, text: 'Tres meses de padrón para los nacidos en España; **veinticuatro** para los nacidos fuera. «Acelerada» se refiere a los nacidos en España.', headline: 'INTEGRACIÓN ACELERADA (PARA LOS YA INTEGRADOS)', sub: 'El Gobierno local rebaja el padrón «a los de casa» y lo dobla a los demás. Lo llama «equilibrio».' },
  ];
}

const ENDLESS_SMALL = [
  'Encuesta: el 71 % cree que el decreto de hoy es injusto. El 71 % no sabe cuál es.',
  'Doña Remedios, jefa de sección, pide la ayuda al alquiler. Se la deniega su propio decreto.',
  'La ventanilla 3 sigue cerrada «por reorganización». Ya tiene su propia página de fans.',
  'Sube el alquiler otro 4 %. Los expertos culpan a la luna.',
  'La Asociación Vecinal pide «más mano dura». No especifica con quién.',
  'Un vecino denuncia a otro por «parecer de fuera». Resultan ser gemelos.',
];

/** Crea el día `n` del modo infinito (decreto, sucesos, gente) y lo registra. */
function generateEndlessDay(seed: number, n: number): void {
  const r = mulberry(seed * 7919 + n * 104729);
  const date = dateOfDay(n);
  const templates = ruleTemplates(r);
  const main = pick(r, templates);
  const below = pick(r, [800, 850, 900, 950]) + econ.shift;
  const did = `D${String(n).padStart(2, '0')}`;
  const mk = (suffix: string, num: string, title: string, text: string, rule: ArticleRule) => {
    const id = `g${n}-${suffix}`;
    ARTICLES[id] = { id, num, title, text, rule };
    return id;
  };
  const arts: string[] = ['art-validez'];
  const changed: string[] = [];
  const band = chance(r, 0.15) ? below - pick(r, [250, 300, 350]) : undefined;
  const inc = below === econ.t[900] && band === undefined ? 'art-ingresos' : band !== undefined ? mk('ing', '2', `Clase media trabajadora (${band}–${below} €)`, `Ayuda de **200 €** solo si los ingresos están **entre ${band} € y ${below} €** (sin llegar a ${below}). «Los de abajo ya tienen otras ayudas», dice el preámbulo. No dice cuáles.`, { kind: 'income', below, above: band }) : mk('ing', '2', `Umbral de ingresos (${below} €)`, `Ayuda de **200 €** si los ingresos mensuales son **inferiores a ${below} €**.`, { kind: 'income', below });
  arts.push(inc);
  if (inc !== 'art-ingresos') changed.push(inc);
  const mainId = mk('main', '3', main.title, main.text, main.rule);
  arts.push(mainId);
  changed.push(mainId);
  // a partir de unos días, a veces llega un segundo requisito de propina
  const extraPool = templates.filter((t) => ['age', 'minorRequired', 'workersOnly'].includes(t.rule.kind) && t.rule.kind !== main.rule.kind);
  if (n > CAMPAIGN_DAYS + 3 && chance(r, 0.35) && extraPool.length) {
    const ex = pick(r, extraPool);
    const exId = mk('extra', '4', ex.title, ex.text, ex.rule);
    arts.push(exId);
    changed.push(exId);
  }
  const padronRule = main.rule.kind === 'padron';
  if (padronRule) { arts.push('art-menor'); if (chance(r, 0.6)) arts.push('art-urgencia'); }
  let registry: Record<string, string[]> | undefined;
  const deskDocs: string[] = [];
  if (chance(r, 0.35)) {
    arts.push('art-domicilio', 'art-municipal');
    registry = { 'c-esperanza-14': ['h-ndiaye', 'h-camara', 'h-ruiz-ortiz'], 'c-olmo-1': ['h-prats', 'h-lozano'] };
    deskDocs.push(`g${n}-registro`, 'listado-municipal');
  }
  DECREES[did] = {
    id: did, day: n, title: `Decreto ${String(n).padStart(2, '0')} · ${main.title}`, articles: arts, changed,
    preamble: pick(r, ['Deroga lo de ayer, que derogaba lo de anteayer.', 'Aprobado en pleno extraordinario a las 7:45.', 'Redactado durante el desayuno. Se nota.']),
    circular: pick(r, ['«Aplíquese con rigor y sin preguntas.»', '«Si no lo entiende, aplíquelo más fuerte.»', '«Mañana habrá otro. No se encariñe.»']),
  };
  if (!DECREE_ORDER.includes(did)) DECREE_ORDER.push(did);

  const appts: Appointment[] = [];
  const opt: GenOptions = { day: n, date, decreeId: did, registry };
  // algún personaje con historia que aún no ha salido se deja caer por la ventanilla
  const loose = APPOINTMENTS.filter((a) => a.id.startsWith('c-') && a.day === 0);
  for (let k = r() < 0.7 ? 1 : 2; k > 0 && loose.length; k--) loose.splice(Math.floor(r() * loose.length), 1)[0].day = n;
  for (let i = 0; i < 7; i++) appts.push(generatePerson(r, `g${n}p${i}`, opt));
  if (registry) {
    DOCS[`g${n}-registro`] = {
      id: `g${n}-registro`, type: 'registro', title: `Registro de solicitudes por domicilio · ${date.slice(8)}/${date.slice(5, 7)}`,
      lines: [...Object.entries(registry).map(([a, hs]) => [ADDRESSES[a].label.replace(/ \(.*\)/, ''), `${new Set(hs).size} hogares`] as [string, string]), ['Resto de domicilios', '1 hogar']],
      footer: 'Recuento cerrado a las 08:00. Válido para todo el turno.',
    };
  }
  APPOINTMENTS.push(...appts);
  DAYS[n] = {
    day: n, date, dateLabel: label(date), decree: did, deskDocs, addressRegistry: registry,
    morning: [`Día ${n} en la ventanilla. Ya ha perdido la cuenta de los decretos.`, 'Lea el libro antes de abrir: hoy manda el artículo 3.'],
    event: { paper: 'LA GACETA DEL BARRIO', headline: main.headline, sub: main.sub, small: [pick(r, ENDLESS_SMALL), pick(r, ENDLESS_SMALL)] },
    memo: ['JEFATURA DE SECCIÓN · CIRCULAR INTERNA', pick(r, ['Arriba están contentos. Abajo, en la cola, menos.', 'La cola ha bajado. Nadie sabe si por el decreto o por el frío.', 'Inspección ha pedido los sobres de la semana. Usted sabrá.']), 'Recuerde: los papeles falsos se deniegan por el artículo 1, sea quien sea quien los traiga.'],
    homeLine: pick(r, ['Tu madre ya no pregunta qué tal el trabajo.', 'En la tele, otro decreto. Tu madre apaga la tele.', 'Cenas mirando el libro de decretos. Por si acaso.']),
    chatter: [...Object.values(DAYS).filter((d) => d.day <= CAMPAIGN_DAYS).flatMap((d) => d.chatter)].sort(() => r() - 0.5).slice(0, 8),
  };
}

// ------------------------------------------------------------------ registro

let built = new Set<number>();
let builtSeed: number | null = null;

/** Garantiza que existen todos los días hasta `upTo` con la semilla de la partida. */
/** Gente que llega a la cola cuando ya no queda nadie con cita (la jornada va por reloj). */
const grown = new Map<number, number>();
function growDay(seed: number, n: number, count: number): void {
  const have = grown.get(n) ?? 0;
  const day = DAYS[n];
  for (let i = have; i < count; i++) {
    const r = mulberry(seed * 131 + n * 7717 + i * 104729);
    APPOINTMENTS.push(generatePerson(r, `g${n}x${i}`, { day: n, date: day.date, decreeId: day.decree }));
  }
  grown.set(n, Math.max(have, count));
}

/** Garantiza los días hasta `upTo` y la gente extra que ya llegó cada día (`extra`). */
export function ensureWorld(seed: number, upTo: number, extra: Record<number, number> = {}): void {
  ensureDays(seed, upTo);
  for (let n = 1; n <= upTo; n++) if (extra[n]) growDay(seed, n, extra[n]);
}

function ensureDays(seed: number, upTo: number): void {
  if (builtSeed !== null && builtSeed !== seed) resetGenerated();
  if (builtSeed !== seed) applyVariety(seed);
  builtSeed = seed;
  for (let n = 1; n <= upTo; n++) {
    if (built.has(n)) continue;
    built.add(n);
    if (n <= CAMPAIGN_DAYS) {
      const r = mulberry(seed * 31 + n * 977);
      const day = DAYS[n];
      // cada partida, la gente fija llega en otro orden
      // reparto de la partida (se decide al montar el día 1): qué historias y qué personajes salen, y cuándo
      if (n === 1) castForSeed(seed);
      const ordered = APPOINTMENTS.filter((a) => a.day === n);
      // (se parte de un orden fijo, por id, para que la misma semilla dé siempre el mismo orden)
      const story = [...ordered].sort((x, y) => (x.id < y.id ? -1 : 1)).map((a) => ({ a, k: r() })).sort((x, y) => x.k - y.k).map((x) => x.a);
      const first = APPOINTMENTS.indexOf(ordered[0]);
      for (const a of ordered) APPOINTMENTS.splice(APPOINTMENTS.indexOf(a), 1);
      APPOINTMENTS.splice(first, 0, ...story);
      // si este día hay poca gente con historia, se rellena con más gente de la calle
      const extras = Math.max(EXTRA_PEOPLE[n] ?? 0, 5 - story.length);
      for (let i = 0; i < extras; i++) {
        const a = generatePerson(r, `g${n}p${i}`, { day: n, date: day.date, decreeId: day.decree });
        // después de los personajes fijos, que con la jornada por reloj no hay que perderse
        const at = APPOINTMENTS.indexOf(story[story.length - 1]) + 1 + i;
        APPOINTMENTS.splice(at, 0, a);
      }
    } else generateEndlessDay(seed, n);
  }
}

const STORY_APPTS = new Set(APPOINTMENTS.map((a) => a.id));
/** Partida empezada directamente en modo infinito: los personajes sueltos se guardan para esos días. */
let endlessStart = false;
export function setEndlessStart(on: boolean): void { endlessStart = on; }
/** Día original de cada cita fija (los personajes sueltos empiezan en 0: sin día). */
const ORIGINAL_DAY = new Map(APPOINTMENTS.map((a) => [a.id, a.day]));

/**
 * Cada partida es distinta: se eligen al azar qué historias de la campaña salen
 * (enteras, con sus visitas de varios días) y qué personajes sueltos aparecen y
 * en qué día. Lo que queda fuera se pone en el día 0 (no sale).
 */
function castForSeed(seed: number): void {
  const r = mulberry(seed * 13 + 7);
  for (const a of APPOINTMENTS) if (ORIGINAL_DAY.has(a.id)) a.day = ORIGINAL_DAY.get(a.id)!;
  const story = APPOINTMENTS.filter((a) => ORIGINAL_DAY.has(a.id) && a.id.startsWith('d'));
  // historias por persona (Nora del día 1 y del día 3 van juntas)
  const arcs = new Map<string, typeof story>();
  for (const a of story) arcs.set(a.applicant, [...(arcs.get(a.applicant) ?? []), a]);
  const kept = new Set<string>();
  for (const who of arcs.keys()) if (r() < 0.55) kept.add(who);
  // que ningún día se quede sin al menos dos personas con historia
  for (let d = 1; d <= CAMPAIGN_DAYS; d++) {
    const options = [...arcs.entries()].filter(([who, as]) => !kept.has(who) && as.some((a) => a.day === d)).map(([who]) => who);
    while ([...kept].filter((who) => arcs.get(who)!.some((a) => a.day === d)).length < 2 && options.length) kept.add(options.splice(Math.floor(r() * options.length), 1)[0]);
  }
  for (const [who, as] of arcs) if (!kept.has(who)) for (const a of as) a.day = 0;
  // personajes sueltos (los colegas y los demás): unos trece por partida, cada uno en un día al azar
  const loose = APPOINTMENTS.filter((a) => a.id.startsWith('c-')).map((a) => ({ a, k: r() })).sort((x, y) => x.k - y.k).map((x) => x.a);
  loose.forEach((a, i) => { a.day = i < 13 && !endlessStart ? 1 + Math.floor(r() * CAMPAIGN_DAYS) : 0; });
}
const STORY_DAYS = new Set(Object.keys(DAYS).map(Number));

/** Quita todo lo generado (al empezar partida nueva con otra semilla). */
export function resetGenerated(): void {
  for (let i = APPOINTMENTS.length - 1; i >= 0; i--) if (!STORY_APPTS.has(APPOINTMENTS[i].id)) APPOINTMENTS.splice(i, 1);
  for (const a of APPOINTMENTS) if (ORIGINAL_DAY.has(a.id)) a.day = ORIGINAL_DAY.get(a.id)!;
  for (const k of Object.keys(DAYS).map(Number)) if (!STORY_DAYS.has(k)) delete DAYS[k];
  for (const k of Object.keys(APPLICANTS)) if (APPLICANTS[k].generated) delete APPLICANTS[k];
  built = new Set();
  builtSeed = null;
  restoreVariety();
  grown.clear();
}
