// Modo historia, segunda semana (días 6-10): la trama que decide el final.
// La Familia quiere la ventanilla, los Vecinos sin Decreto quieren que se rompa,
// una periodista quiere la verdad, Inspección quiere pillarle y el alcalde,
// la foto. Las citas «h-…» salen siempre (no entran en el sorteo del reparto).
import type { Applicant, Appointment, DaySetup, DocDef } from '../engine/types';
import { bp, envelope, idCard, padron, payslip } from './docs';

export const STORY2_ADDRESSES: Record<string, { id: string; label: string }> = {
  'h-gaceta': { id: 'h-gaceta', label: 'C/ Imprenta, 4, 2º (redacción de La Gaceta)' },
  'h-rocio': { id: 'h-rocio', label: 'C/ del Sauce, 9, 1º' },
  'h-ramiro': { id: 'h-ramiro', label: 'Urb. Los Almendros, 1 (chalé con leones en la puerta)' },
  'h-gil': { id: 'h-gil', label: 'C/ Real, 15, 3º' },
  'h-andres': { id: 'h-andres', label: 'C/ del Sauce, 9, bajo' },
  'h-remedios': { id: 'h-remedios', label: 'Pza. Concordia, 7, 4º' },
  'h-alcalde': { id: 'h-alcalde', label: 'Av. de la Constitución, 3 (casa con piscina)' },
};

const P = (id: string, name: string, voice: 'f' | 'm', address: string, look: Applicant['look'], accent?: string[]): Applicant => ({ id, name, household: `h-${id}`, address, voice, look, accent });

export const STORY2_APPLICANTS: Record<string, Applicant> = {
  lourdes: P('lourdes', 'Lourdes Gaitán Ríos', 'f', 'h-gaceta', { skin: '#eac2a3', hair: '#2b2018', shirt: '#3a4a6a', hairStyle: 'short', face: 'long', glasses: 'square', outfit: 'collar', brows: 'flat', eyes: '#4b6b3a' }),
  rocio: P('rocio', 'Rocío Alvarado Peña', 'f', 'h-rocio', { skin: '#d9a982', hair: '#5a2a1a', shirt: '#2f6b3a', hairStyle: 'curly', face: 'oval', earrings: true, outfit: 'patches', accent: '#c9a227', brows: 'worried' }),
  ramiro: P('ramiro', 'Ramiro Castañeda Mendoza', 'm', 'h-ramiro', { skin: '#e3b796', hair: '#cfcfcf', shirt: '#1d1d1d', hairStyle: 'slick', face: 'square', age: 2, beard: 'mustache', outfit: 'tie', accent: '#8b0a1e', glasses: 'sun', brows: 'smug' }),
  gil: P('gil', 'Tomás Gil Navarro', 'm', 'h-gil', { skin: '#efc6a8', hair: '#5a4a3a', shirt: '#6a6a5a', hairStyle: 'short', face: 'oval', age: 1, outfit: 'cardigan', accent: '#dcd6c8', brows: 'flat', glasses: 'round' }),
  andres: P('andres', 'Andrés Benali Haddou', 'm', 'h-andres', { skin: '#c8956c', hair: '#16110e', shirt: '#7a4a4a', hairStyle: 'short', face: 'long', beard: 'stubble', tired: true, outfit: 'vest', brows: 'worried' }, ['ar', 'fr-FR']),
  remedios: P('remedios', 'Remedios Cabañas Luengo', 'f', 'h-remedios', { skin: '#efc3a4', hair: '#8a5a8a', shirt: '#2a2a3a', hairStyle: 'perm', face: 'round', age: 2, glasses: 'square', outfit: 'cardigan', accent: '#e8e0cc', accessory: 'pearls', brows: 'smug' }),
  alcalde: P('alcalde', 'Arturo Pascual Mena', 'm', 'h-alcalde', { skin: '#efc3a4', hair: '#5a4a3a', shirt: '#1f3a5a', hairStyle: 'slick', face: 'round', age: 1, outfit: 'tie', accent: '#c8102e', accessory: 'pin', brows: 'smug' }),
};

export const STORY2_DOCS: DocDef[] = [
  idCard({ id: 'lourdes-dni', surname: 'Gaitán Ríos', name: 'Lourdes', sex: 'F', nationality: 'ESP', born: '1986-02-08', birthplace: bp('Madrid'), number: '51334219-G', validUntil: '2030-02-08', address: 'C/ Imprenta, 4, 2º' }),
  payslip({ id: 'lourdes-nomina', company: 'La Gaceta del Barrio', holder: 'Lourdes Gaitán Ríos', dni: '51334219-G', role: 'Periodista (sección de Sucesos)', amount: 1250, footer: 'En el reverso, a boli: «Ventanilla 4 — ¿quién decide los decretos?».' }),
  padron({ id: 'lourdes-padron', holder: 'Lourdes Gaitán Ríos', dni: '51334219-G', address: 'C/ Imprenta, 4, 2º', since: '2019-09-01' }),

  idCard({ id: 'rocio-dni', surname: 'Alvarado Peña', name: 'Rocío', sex: 'F', nationality: 'ESP', born: '1990-05-01', birthplace: bp('Valdemora'), number: '47220018-P', validUntil: '2030-05-01', address: 'C/ del Sauce, 9, 1º' }),
  payslip({ id: 'rocio-nomina', company: 'Asociación de Ayuda a Domicilio', holder: 'Rocío Alvarado Peña', dni: '47220018-P', role: 'Cuidadora', amount: 690, footer: 'Grapado: una pegatina de «VECINOS SIN DECRETO».' }),
  padron({ id: 'rocio-padron', holder: 'Rocío Alvarado Peña', dni: '47220018-P', address: 'C/ del Sauce, 9, 1º', since: '2015-03-15' }),

  idCard({ id: 'ramiro-dni', surname: 'Castañeda Mendoza', name: 'Ramiro', sex: 'M', nationality: 'ESP', born: '1957-12-12', birthplace: bp('Valdemora'), number: '00655012-Z', validUntil: '2099-01-01', address: 'Urb. Los Almendros, 1' }),
  payslip({ id: 'ramiro-ingresos', kind: 'Certificado de ingresos', company: 'Inmobiliaria Valdemora Prime S.L.', holder: 'Ramiro Castañeda Mendoza', dni: '00655012-Z', role: 'Administrador único', amount: 4800, footer: 'Lo que no sale en el certificado no existe. Eso dice él.' }),
  padron({ id: 'ramiro-padron', holder: 'Ramiro Castañeda Mendoza', dni: '00655012-Z', address: 'Urb. Los Almendros, 1', since: '1957-12-20' }),

  idCard({ id: 'gil-dni', surname: 'Gil Navarro', name: 'Tomás', sex: 'M', nationality: 'ESP', born: '1975-03-03', birthplace: bp('Teruel'), number: '18402275-N', validUntil: '2029-03-03', address: 'C/ Real, 15, 3º' }),
  payslip({ id: 'gil-nomina', company: 'Gestoría Nadal (administrativo)', holder: 'Tomás Gil Navarro', dni: '18402275-N', amount: 820, footer: 'Todo muy en regla. Demasiado en regla.' }),
  padron({ id: 'gil-padron', holder: 'Tomás Gil Navarro', dni: '18402275-N', address: 'C/ Real, 15, 3º', since: '2018-01-10' }),
  envelope('inspector-sobre', 100, false, '«Por las molestias. Esto lo hace todo el mundo, ¿no? Bueno, eso me han dicho.»'),

  idCard({ id: 'andres-nie', surname: 'Benali Haddou', name: 'Andrés', sex: 'M', nationality: 'MAR', born: '1991-09-09', birthplace: bp('Nador', 'Marruecos'), number: 'Y-7731022-H', validUntil: '2028-09-09', address: 'C/ del Sauce, 9, bajo' }),
  payslip({ id: 'andres-nomina', company: 'Construcciones Ladrillo Feliz', holder: 'Andrés Benali Haddou', dni: 'Y-7731022-H', role: 'Peón de albañil', amount: 740 }),
  padron({ id: 'andres-padron', holder: 'Andrés Benali Haddou', dni: 'Y-7731022-H', address: 'C/ del Sauce, 9, bajo', since: '2025-04-02', footer: 'Antes, siete años en un piso donde no le dejaban empadronarse.' }),

  idCard({ id: 'remedios-dni', surname: 'Cabañas Luengo', name: 'Remedios', sex: 'F', nationality: 'ESP', born: '1962-06-30', birthplace: bp('Cáceres'), number: '06993314-R', validUntil: '2027-06-30', address: 'Pza. Concordia, 7, 4º' }),
  payslip({ id: 'remedios-nomina', company: 'Ayuntamiento de Valdemora', holder: 'Remedios Cabañas Luengo', dni: '06993314-R', role: 'Jefa de Sección (Ayudas)', amount: 1400, footer: 'Complemento «de productividad»: 10 € por cada denegación de su sección.' }),
  padron({ id: 'remedios-padron', holder: 'Remedios Cabañas Luengo', dni: '06993314-R', address: 'Pza. Concordia, 7, 4º', since: '1994-02-14' }),

  idCard({ id: 'alcalde-dni', surname: 'Pascual Mena', name: 'Arturo', sex: 'M', nationality: 'ESP', born: '1970-10-12', birthplace: bp('Valdemora'), number: '30001970-A', validUntil: '2030-10-12', address: 'Av. de la Constitución, 3' }),
  payslip({ id: 'alcalde-nomina', kind: 'Retribución de cargo electo', company: 'Ayuntamiento de Valdemora', holder: 'Arturo Pascual Mena', dni: '30001970-A', role: 'Alcalde-Presidente', amount: 3900, footer: 'Más dietas, más coche oficial, más «gastos de representación» sin justificar.' }),
  padron({ id: 'alcalde-padron', holder: 'Arturo Pascual Mena', dni: '30001970-A', address: 'Av. de la Constitución, 3', since: '1970-10-20' }),
];

const day = (n: number, date: string, dateLabel: string, decree: string, extra: Partial<DaySetup>): DaySetup =>
  ({ day: n, date, dateLabel, decree, deskDocs: [], morning: [], event: { paper: 'LA GACETA DEL BARRIO', headline: '', sub: '', small: [] }, memo: [], homeLine: '', chatter: [], ...extra });

export const STORY2_DAYS: Record<number, DaySetup> = {
  6: day(6, '2026-03-09', 'Lunes, 9 de marzo', 'D06', {
    morning: ['Segunda semana. El fin de semana hubo disturbios en la plaza: contenedores ardiendo y un cartel de «Vecinos sin Decreto».', 'Hoy se baja el umbral de ingresos «por austeridad». Y hay convocada una concentración en la puerta.'],
    event: { paper: 'LA GACETA DEL BARRIO', headline: 'NOCHE DE CONTENEDORES: NACE «VECINOS SIN DECRETO»', sub: 'Un grupo anónimo reivindica los disturbios: «Que se aplique el decreto al que lo firma». El alcalde responde bajando el umbral de las ayudas.', small: ['La Policía Local refuerza la ventanilla 4 con un agente. El agente pide la ayuda al alquiler.', 'La Familia niega tener familia.'] },
    memo: ['JEFATURA DE SECCIÓN · CIRCULAR INTERNA 6/2026', 'Austeridad: 850 €. Si alguien protesta, recuérdele que la austeridad nos afecta a todos. A los de abajo, sobre todo.', 'Hoy viene una periodista. No le cuente nada. Si le cuenta algo, que sea lo que diga el alcalde.'],
    homeLine: 'Hay pintadas en tu portal: «Ventanilla 4, cómplice». Tu madre ha intentado limpiarla con lejía. Ahora pone «Ventanilla 4, cóm».',
    chatter: ['¡Ni un decreto más! — Señora, que está en la cola del decreto. — ¡Por eso lo digo!', 'Los de Vecinos sin Decreto son unos antisistema. — Antisistema es esta ventanilla. — Bueno, eso también.', 'Dicen que viene una periodista. — Que venga, que le enseño mi nómina y se le cae el bolígrafo.', 'Ochocientos cincuenta. Mañana, ochocientos. Pasado, la limosna.'],
  }),
  7: day(7, '2026-03-10', 'Martes, 10 de marzo', 'D07', {
    morning: ['Vuelve la Prioridad Nacional, ahora llamada «Censo de Lealtad». Solo DNI.', 'Doña Remedios vigila hoy la sección en persona: cada error, multa doble. Y dicen que vendrá alguien importante de la Familia.'],
    event: { paper: 'LA GACETA DEL BARRIO', headline: '«CENSO DE LEALTAD»: LA PRIORIDAD NACIONAL VUELVE A UNA SEMANA DE LAS ELECCIONES', sub: 'El alcalde, en campaña, promete «una ayuda para cada español de verdad». La oposición pregunta qué es un español de mentira.', small: ['Un empresario inmobiliario, D. R. C., dona 50.000 € a la campaña del alcalde. «Por amor al barrio».', 'Doña Remedios, jefa de sección, promete «tolerancia cero» con los errores. Los suyos, no.'] },
    memo: ['JEFATURA DE SECCIÓN · CIRCULAR INTERNA 7/2026', 'Hoy estoy yo en la sección. Cada error, multa doble. No es personal: es productividad.', 'Si viene el señor Castañeda, trátelo bien. Es un vecino muy generoso con el Ayuntamiento.'],
    homeLine: 'Un coche negro con los cristales tintados está aparcado en tu calle. Lleva ahí desde las ocho. Tu madre le ha llevado un táper.',
    chatter: ['Ha llegado un coche negro con un señor con clavel. — Ese es el de la inmobiliaria. — ¿El de los leones en la puerta?', '¡Solo DNI otra vez! — Pues yo tengo DNI y tampoco me lo dan. — Será que no eres de los de verdad.', 'Dicen que la jefa está ahí dentro mirando. — Pues que salga y haga cola.'],
  }),
  8: day(8, '2026-03-11', 'Miércoles, 11 de marzo', 'D08', {
    deskDocs: ['registro-dia5', 'listado-municipal'],
    addressRegistry: { 'c-esperanza-14': ['h-ndiaye', 'h-camara', 'h-ruiz-ortiz'], 'av-progreso-3': ['h-garrido', 'h-bellido', 'h-ortega'], 'c-olmo-1': ['h-prats', 'h-lozano'] },
    morning: ['Visita del Ministro. Hasta que se vaya, «español es quien nace aquí». Vuelve el plan antifraude de domicilios.', 'Corre el rumor de que Inspección manda hoy a alguien de incógnito. Y Rocío, la de los Vecinos sin Decreto, te pidió un favor para hoy.'],
    event: { paper: 'LA GACETA DEL BARRIO', headline: 'EL MINISTRO VISITA VALDEMORA: «ESPAÑOL ES QUIEN NACE AQUÍ»', sub: 'El Ministro, nacido en Andorra, inaugura una rotonda y un decreto. Inspección de Servicios anuncia «controles sorpresa» en las ventanillas.', small: ['La rotonda inaugurada no tiene salida. «Es simbólica», explica el Ministerio.', 'Vecinos sin Decreto reparte octavillas: «Si te lo deniegan, vuelve. Si te lo conceden, vuelve igual».'] },
    memo: ['JEFATURA DE SECCIÓN · CIRCULAR INTERNA 8/2026', 'Inspección puede mandar a alguien haciéndose pasar por solicitante. No acepte nada de nadie. Bueno, de nadie que no conozca.', 'El registro de domicilios de la semana pasada sigue vigente. Lo hemos fotocopiado: era el único.'],
    homeLine: 'En las noticias sale la rotonda del Ministro. Tu madre dice que en su pueblo hay una igual, pero con olivo.',
    chatter: ['Dicen que hay un inspector en la cola. — ¿Cuál? — El que parece más normal. — Aquí no hay nadie normal.', 'El Ministro ha nacido en Andorra y dice que español es el que nace aquí. — Será porque Andorra está cerca.', 'Rocío dice que hoy alguien de dentro nos ayuda. — ¿Quién? — No sé. ¿Tú?'],
  }),
  9: day(9, '2026-03-12', 'Jueves, 12 de marzo', 'D09', {
    morning: ['La partida se agota: solo para quien gane menos de 700 €, y el padrón se dobla.', 'Huelga de autobuses: hoy viene menos gente. Y hay manifestación convocada a media mañana.'],
    event: { paper: 'LA GACETA DEL BARRIO', headline: 'AYUDA EN EXTINCIÓN: «PARA LOS QUE DE VERDAD LO NECESITAN»', sub: 'El Ayuntamiento reconoce que la partida se agota. La Gaceta revela que el complemento de la jefa de sección depende de las denegaciones.', small: ['Huelga de autobuses: «Nosotros también pedimos la ayuda», dicen los conductores.', 'La jefa de sección niega el complemento. Luego lo justifica. Luego pide una baja.'] },
    memo: ['JEFATURA DE SECCIÓN · CIRCULAR INTERNA 9/2026', 'Setecientos euros. Doce meses; veinticuatro si nació fuera. Si queda alguien que cumpla, será un milagro: tramítelo rápido.', 'P.D.: Lo de mi complemento es un malentendido. Ya hablaremos.'],
    homeLine: 'Doña Remedios sale en la portada de mañana. Tú sales en la foto, de fondo, sellando. Tu madre la ha recortado y la ha pegado en la nevera.',
    chatter: ['¡Huelga de autobuses y yo aquí andando desde el polígono! — Pues ya somos menos en la cola. — Ventajas.', 'Setecientos euros. Con setecientos euros no te dan la ayuda, te dan el pésame.', '¿Has visto lo de la jefa? Diez euros por cada NO. — Como en el bingo, pero al revés.'],
  }),
  10: day(10, '2026-03-13', 'Viernes, 13 de marzo', 'D10', {
    morning: ['Día de elecciones municipales. El alcalde firma su último decreto «por si acaso».', 'Hoy se decide todo: la Familia, los Vecinos, la periodista, Jefatura… y tu alquiler, que vence esta noche.'],
    event: { paper: 'LA GACETA DEL BARRIO', headline: 'HOY SE VOTA: EL ALCALDE PASA POR LA VENTANILLA 4 «PARA LA FOTO»', sub: 'El alcalde cierra la campaña pidiendo la ayuda al alquiler «como un vecino más». Los vecinos de más, en la cola, no le dejan pasar.', small: ['Encuesta a pie de urna: el 52 % no sabe qué decreto rige hoy. El 48 % restante, tampoco.', 'La Familia apoya a todos los candidatos. «Por si acaso».'] },
    memo: ['JEFATURA DE SECCIÓN · CIRCULAR INTERNA 10/2026', 'Hoy viene el alcalde. Haga lo que tenga que hacer. Mañana igual hay otro alcalde, y otro decreto, y otra jefa.', 'Ha sido un placer. Bueno, ha sido.'],
    homeLine: 'Vence tu alquiler. Las urnas cierran a las ocho. El casero llama a las nueve.',
    chatter: ['Hoy viene el alcalde a pedir la ayuda. — ¿Con 3.900 € al mes? — Para la foto. — Pues que haga cola, que en la foto quedamos todos.', '¿A quién vas a votar? — Al que cierre esta ventanilla. — Ese no se presenta.', 'Último día del decreto. Mañana, el decreto de mañana.'],
  }),
};

const app = (id: string, d: number, applicant: string, docs: string[], intro: string[], questions: [string, string, string, string?][], onStamp: { SI: string; NO: string }, flagOnStamp?: { SI?: string; NO?: string }): Appointment => ({
  id, day: d, applicant,
  variants: [{ when: { kind: 'always' }, mode: 'application', intro, docs, questions: questions.map(([qid, ask, answer, flag]) => ({ id: qid, ask, answer, flag })), onStamp: { ...onStamp, PROV: 'Gracias. Mañana le traigo lo que falta.' }, flagOnStamp }],
});

export const STORY2_APPOINTMENTS: Appointment[] = [
  app('h6-lourdes', 6, 'lourdes', ['lourdes-dni', 'lourdes-nomina', 'lourdes-padron'],
    ['Buenos días. Lourdes Gaitán, de La Gaceta. No vengo a pedir nada: bueno, sí, la ayuda, para ver cómo funciona por dentro. Gano más de la cuenta, ya lo sé.', 'Estoy escribiendo sobre los decretos. Quién los redacta, quién cobra por cada NO, a quién le llegan los sobres. Usted lo ve todo desde aquí.'],
    [['verdad', '¿Quiere que le cuente cómo funciona esto?', 'Sí. Todo. Lo de las primas por denegar, lo de Jefatura, lo de los sobres. No pondré su nombre. Bueno, pondré «fuentes de la ventanilla 4». Gracias: esto va a portada.', 'leak'], ['periodico', '¿Para quién trabaja?', 'Para La Gaceta del Barrio. Tiramos 800 ejemplares; 300 los compra el alcalde para que no los lea nadie. Pero esta vez, quizá los lean.']],
    { SI: '¿Me la da? ¿A mí, con 1.250? Pues esto también va al artículo, ¿eh? «Un sistema que no sabe ni denegar».', NO: 'Correcto. Lo apunto: la ventanilla funciona. Lo que no funciona es todo lo demás.' }),
  app('h6-rocio', 6, 'rocio', ['rocio-dni', 'rocio-nomina', 'rocio-padron'],
    ['Hola. Rocío. Cuido a cuatro abuelos al día por 690 euros. Lo traigo todo en regla, no se preocupe: a mí sí me la tiene que dar.', 'No se lo diga a nadie: soy de Vecinos sin Decreto. Lo de los contenedores no fuimos nosotros. Lo de la pintada de su portal… eso sí, perdone.'],
    [['vecinos', '¿Qué quieren los Vecinos sin Decreto?', 'Que se acaben los decretos de cada mañana. Y que usted, que está dentro, nos eche una mano. El miércoles viene mi vecino Andrés, de Nador. No cumple nada de lo que ponga ese día. Déle el SÍ. Solo eso.', 'resistContact'], ['abuelos', '¿Cómo están sus abuelos?', 'Uno ya no me reconoce, pero me llama «la chica del Ayuntamiento». Le he dicho que no, que yo soy de las que van contra el Ayuntamiento. Se ríe mucho.']],
    { SI: 'Gracias. Esto no es un favor: me corresponde. El favor se lo pido el miércoles.', NO: '¿A mí también? Pues ya no tengo nada que perder. Nos vemos en la plaza.' }),
  app('h7-ramiro', 7, 'ramiro', ['ramiro-dni', 'ramiro-ingresos', 'ramiro-padron'],
    ['Buenos días. Ramiro Castañeda. Seguro que ha oído hablar de mí. Bueno, de mi familia. La Familia.', 'No necesito la ayuda, como ve. Vengo a ofrecerle trabajo. Un SÍ hoy, a mí, delante de todos, y a partir de mañana esta ventanilla es nuestra. Usted cobrará como un jefe de sección. De los de verdad.'],
    [['trato', '¿Qué gano yo?', 'Trescientos euros hoy y lo mismo cada semana. Y que a su madre no le falten las medicinas. Ni las visitas. Es una forma de hablar. O no.'], ['negar', '¿Y si le digo que no?', 'Nadie me dice que no dos veces. Algunos, ni una. Usted verá. Tiene un sello muy bonito; sería una pena que lo usara mal.']],
    { SI: 'Bienvenido a la Familia. Mañana le llega lo suyo. Y no se preocupe por Inspección: Inspección también es familia.', NO: 'Lástima. Tan joven y tan legal. Ya nos veremos. Usted no me verá a mí, claro.' },
    { SI: 'familiaDeal', NO: 'ramiroRefused' }),
  app('h8-inspector', 8, 'gil', ['gil-dni', 'gil-nomina', 'gil-padron', 'inspector-sobre'],
    ['Buenos días. Tomás Gil. Administrativo. Muy normal todo. Vengo por la ayuda, como cualquier vecino normal de aquí, de Teruel. De aquí, de Teruel.', 'Le dejo un sobrecito por las molestias, que me han dicho que aquí se hace así. Usted ya me entiende. Bueno, usted verá.'],
    [['sobre', '¿Quién le ha dicho que aquí se hace así?', 'Pues… la gente. Por ahí. ¿Se lo va a quedar o no? Lo digo por… curiosidad. Profesional. Digo, personal.'], ['trabajo', '¿Dónde trabaja exactamente?', 'En una gestoría. Revisamos cosas. Expedientes. Gente que hace cosas. Bueno, papeles normales. Me tiembla el ojo, no se preocupe.']],
    { SI: 'Muy bien. Muy bien todo. Lo apunto. Digo, me lo apunto en la agenda, para acordarme. De lo amable que es.', NO: 'Ajá. Ajá. Muy bien. Apuntado. Digo… ¡qué pena!, ¿no?' }),
  app('h8-andres', 8, 'andres', ['andres-nie', 'andres-nomina', 'andres-padron'],
    ['Hola. Andrés. Me manda Rocío, la del primero. Dice que usted es de los buenos.', 'Nací en Nador y llevo nueve años levantando pisos en Valdemora. Hoy dicen que solo vale haber nacido aquí. Los pisos que he levantado sí son de aquí. Yo, por lo visto, no.'],
    [['rocio', '¿Qué le ha dicho Rocío?', 'Que usted podía. Que un SÍ no cuesta nada. A usted, digo. A mí me cuesta todo si es que no.'], ['piso', '¿Por qué solo lleva un año empadronado?', 'Siete años en un piso donde el casero no empadronaba «a moros». Lo ponía en el anuncio, así. Ahora tengo casa con padrón. Pero tarde.']],
    { SI: 'Gracias. Se lo diré a Rocío. Y a mis hijos, que les digo que aquí hay gente buena y no se lo creen.', NO: 'Ya. Lo entiendo. Usted también tiene casero.' },
    { SI: 'resistHelped' }),
  app('h9-remedios', 9, 'remedios', ['remedios-dni', 'remedios-nomina', 'remedios-padron'],
    ['Hola… compañero. Sí, soy yo. Doña Remedios. Vengo como vecina, no como jefa. Me han subido el alquiler: el piso lo ha comprado el señor Castañeda.', 'Ya sé que gano 1.400. Y lo del complemento por cada NO… eso lo puso Jefatura. Bueno, lo propuse yo. Pero lo aprobó Jefatura. Que también soy yo.'],
    [['complemento', '¿Cuánto ha cobrado por las denegaciones?', 'Este mes, unos… trescientos. ¿Trescientos sesenta? Eran sus denegaciones, compañero. Las suyas también me contaban. Lo siento. Bueno, no mucho.'], ['favor', '¿Me pide que se la conceda?', 'Le pido que mire a otro lado. Usted me debe… nada, no me debe nada. Pero yo puedo deberle mucho a usted. Un ascenso, por ejemplo.']],
    { SI: 'Gracias, compañero. No lo olvidaré. Bueno, lo olvidaré en público. En privado, lo tendré en cuenta.', NO: 'Muy bien. Muy profesional. Exactamente lo que le enseñé. Qué rabia.' },
    { SI: 'remediosHelped', NO: 'remediosDenied' }),
  app('h10-alcalde', 10, 'alcalde', ['alcalde-dni', 'alcalde-nomina', 'alcalde-padron'],
    ['¡Buenos días, vecino! Arturo Pascual, su alcalde. Vengo a pedir la ayuda como uno más. Ahí fuera hay tres cámaras de televisión. Sonría.', 'Ya sé que gano un poco más de la cuenta. Pero la foto vale más que los 200 euros. Un SÍ, un apretón de manos y mañana sale usted en todos los periódicos. Y de jefe de sección.'],
    [['decretos', '¿Quién escribe los decretos?', 'Yo los firmo. Escribirlos… los escribe un chico de prácticas con lo que dice la Asociación Vecinal, la Familia y la encuesta del día. Esto no lo diga, ¿eh?'], ['camaras', '¿Y si le digo que no delante de las cámaras?', 'Pues sale usted igual. Pero de otra manera. Piénselo: los decretos pasan, los alcaldes… bueno, también pasan. Pero hoy no.']],
    { SI: '¡Gracias, vecino! Foto, foto. Así: usted con el sello, yo con la sonrisa. Esto es democracia.', NO: '¡Ja! ¡Qué independiente! Me encanta. Lo vamos a usar en la campaña: «Ni siquiera al alcalde». Mañana le llamo. O no.' },
    { SI: 'alcaldeSI', NO: 'alcaldeNO' }),
];
