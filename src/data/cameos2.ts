// Más gente fija de Valdemora: ocho personajes que, como los colegas, caen
// cada partida en un día al azar de la campaña. El motor los juzga igual.
import type { Applicant, Appointment, DocDef } from '../engine/types';
import { bp, envelope, idCard, padron, payslip } from './docs';

export const CAMEO2_ADDRESSES = {
  'c-iglesia-9': { id: 'c-iglesia-9', label: 'C/ de la Iglesia, 9, 2º' },
  'c-trap-3': { id: 'c-trap-3', label: 'C/ Labradores, 3, bajo B' },
  'c-mercado-1': { id: 'c-mercado-1', label: 'Pza. del Mercado, 1, 1º (encima de la frutería)' },
  'c-fuente-20': { id: 'c-fuente-20', label: 'C/ de la Fuente, 20, 4º C' },
  'c-cervantes-5': { id: 'c-cervantes-5', label: 'C/ Cervantes, 5, 3º 1ª' },
  'c-funcionarios-2': { id: 'c-funcionarios-2', label: 'C/ Doctor Fleming, 2, 5º A' },
  'c-coches-1': { id: 'c-coches-1', label: 'Ctra. de la Estación, km 1 (Automóviles El Rápido)' },
  'c-real-77': { id: 'c-real-77', label: 'C/ Real, 77, principal' },
};

export const CAMEO2_APPLICANTS: Record<string, Applicant> = {
  rosario: { id: 'rosario', name: 'Rosario Escribano Ugarte', household: 'h-escribano', address: 'c-iglesia-9', voice: 'f', look: { skin: '#f0c9ad', hair: '#d0cbd4', shirt: '#2a2a3a', hairStyle: 'perm', face: 'long', age: 2, brows: 'smug', glasses: 'round', outfit: 'cardigan', accent: '#f0e6d6', accessory: 'pearls' } },
  kevin: { id: 'kevin', name: 'Kevin Jonathan Ruiz Molina', household: 'h-ruiz-molina', address: 'c-trap-3', voice: 'm', look: { skin: '#e3b796', hair: '#16110e', shirt: '#1d1d24', hairStyle: 'slick', face: 'long', outfit: 'chandal', accessory: 'chain', brows: 'smug', beard: 'stubble' } },
  moha: { id: 'moha', name: 'Mohamed «Moha» El Haddad', household: 'h-elhaddad', address: 'c-mercado-1', voice: 'm', accent: ['ar', 'fr-FR'], look: { skin: '#c8956c', hair: '#16110e', shirt: '#a50044', hairStyle: 'short', face: 'round', beard: 'full', outfit: 'apron', brows: 'flat' } },
  svetlana: { id: 'svetlana', name: 'Svetlana Petrova Ivanenko', household: 'h-petrova', address: 'c-fuente-20', voice: 'f', accent: ['uk', 'ru', 'pl'], look: { skin: '#f5d9c4', hair: '#e0c27a', shirt: '#3a4a6a', hairStyle: 'bun', face: 'long', age: 1, tired: true, eyes: '#5f86a8', outfit: 'collar', earrings: true } },
  josep: { id: 'josep', name: 'Josep Maria Puig i Ferrer', household: 'h-puig', address: 'c-cervantes-5', voice: 'm', accent: ['ca'], look: { skin: '#eac2a3', hair: '#8f8a84', shirt: '#c9a227', hairStyle: 'short', face: 'square', age: 1, glasses: 'round', beard: 'full', outfit: 'cardigan', accent: '#b3261e', brows: 'smug' } },
  begona: { id: 'begona', name: 'Begoña Sánchez del Pozo', household: 'h-sanchez-pozo', address: 'c-funcionarios-2', voice: 'f', look: { skin: '#eac2a3', hair: '#8b5a2b', shirt: '#6a5a8a', hairStyle: 'bun', face: 'round', age: 1, glasses: 'square', outfit: 'cardigan', accent: '#e8e0cc', brows: 'smug', accessory: 'pin' } },
  manolo: { id: 'manolo', name: 'Manuel «El Rápido» Heredia Cortés', household: 'h-heredia', address: 'c-coches-1', voice: 'm', look: { skin: '#b98a63', hair: '#111', shirt: '#e8e0cc', hairStyle: 'slick', face: 'square', age: 1, beard: 'mustache', outfit: 'collar', accessory: 'chain', glasses: 'sun', brows: 'smug' } },
  juancarlos: { id: 'juancarlos', name: 'Juan Carlos Borbón Pérez', household: 'h-borbon-perez', address: 'c-real-77', voice: 'm', look: { skin: '#efc3a4', hair: '#cfcfcf', shirt: '#1f3a5a', hairStyle: 'bald', face: 'round', age: 2, outfit: 'tie', accent: '#c8102e', brows: 'flat', accessory: 'pin' } },
};

export const CAMEO2_DOCS: DocDef[] = [
  idCard({ id: 'rosario-dni', surname: 'Escribano Ugarte', name: 'Rosario', sex: 'F', nationality: 'ESP', born: '1948-10-07', birthplace: bp('Burgos'), number: '13044182-H', validUntil: '2099-01-01', address: 'C/ de la Iglesia, 9, 2º' }),
  payslip({ id: 'rosario-pension', kind: 'Certificado de pensión', company: 'Viudedad · Seguridad Social', holder: 'Rosario Escribano Ugarte', dni: '13044182-H', amount: 790, footer: 'Una estampita de San Josemaría grapada en la esquina.' }),
  padron({ id: 'rosario-padron', holder: 'Rosario Escribano Ugarte', dni: '13044182-H', address: 'C/ de la Iglesia, 9, 2º', since: '1980-05-15' }),

  idCard({ id: 'kevin-dni', surname: 'Ruiz Molina', name: 'Kevin Jonathan', sex: 'M', nationality: 'ESP', born: '2003-01-30', birthplace: bp('Valdemora'), number: '49981327-B', validUntil: '2028-01-30', address: 'C/ Labradores, 3, bajo B' }),
  payslip({ id: 'kevin-ingresos', kind: 'Certificado de ingresos', company: 'Plataforma de reparto', holder: 'Kevin Jonathan Ruiz Molina', dni: '49981327-B', role: 'Rider (y artista)', amount: 710, footer: 'Ingresos por streams de «Lil Kevo»: 0,42 €. Lo pone él a mano, orgulloso.' }),
  padron({ id: 'kevin-padron', holder: 'Kevin Jonathan Ruiz Molina', dni: '49981327-B', address: 'C/ Labradores, 3, bajo B', since: '2003-02-10' }),

  idCard({ id: 'moha-dni', surname: 'El Haddad', name: 'Mohamed', sex: 'M', nationality: 'ESP', born: '1981-06-12', birthplace: bp('Nador', 'Marruecos'), number: '44590213-R', validUntil: '2030-06-12', address: 'Pza. del Mercado, 1, 1º' }),
  payslip({ id: 'moha-ingresos', kind: 'Rendimientos de actividad', company: 'Frutería Moha (autónomo)', holder: 'Mohamed El Haddad', dni: '44590213-R', amount: 850, footer: 'Las naranjas de la portada son de regalo. Dice.' }),
  padron({ id: 'moha-padron', holder: 'Mohamed El Haddad', dni: '44590213-R', address: 'Pza. del Mercado, 1, 1º', since: '2006-03-01' }),

  idCard({ id: 'svetlana-nie', surname: 'Petrova Ivanenko', name: 'Svetlana', sex: 'F', nationality: 'UKR', born: '1979-12-03', birthplace: bp('Járkov', 'Ucrania'), number: 'Z-3311908-K', validUntil: '2027-04-01', address: 'C/ de la Fuente, 20, 4º C' }),
  payslip({ id: 'svetlana-nomina', company: 'Limpiezas Brillo Total S.L.', holder: 'Svetlana Petrova Ivanenko', dni: 'Z-3311908-K', role: 'Limpiadora (antes, profesora de piano en el conservatorio)', amount: 620 }),
  padron({ id: 'svetlana-padron', holder: 'Svetlana Petrova Ivanenko', dni: 'Z-3311908-K', address: 'C/ de la Fuente, 20, 4º C', since: '2022-04-11' }),

  idCard({ id: 'josep-dni', surname: 'Puig i Ferrer', name: 'Josep Maria', sex: 'M', nationality: 'ESP', born: '1971-09-11', birthplace: bp('Vic'), number: '77211840-J', validUntil: '2029-09-11', address: 'C/ Cervantes, 5, 3º 1ª' }),
  payslip({ id: 'josep-nomina', company: 'Llibreria La Senyera (en liquidación)', holder: 'Josep Maria Puig i Ferrer', dni: '77211840-J', role: 'Llibreter', amount: 880, footer: 'Todo en catalán. Ha traducido él mismo al castellano la cifra: «ochocientos ochenta, que és el mateix».' }),
  padron({ id: 'josep-padron', holder: 'Josep Maria Puig i Ferrer', dni: '77211840-J', address: 'C/ Cervantes, 5, 3º 1ª', since: '2020-07-20' }),

  idCard({ id: 'begona-dni', surname: 'Sánchez del Pozo', name: 'Begoña', sex: 'F', nationality: 'ESP', born: '1968-04-25', birthplace: bp('Valdemora'), number: '30872215-D', validUntil: '2028-04-25', address: 'C/ Doctor Fleming, 2, 5º A' }),
  payslip({ id: 'begona-nomina', company: 'Ayuntamiento de Valdemora', holder: 'Begoña Sánchez del Pozo', dni: '30872215-D', role: 'Auxiliar administrativa (ventanilla 2)', amount: 1150, footer: 'Trienios, complemento de destino y «complemento de antigüedad en la ventanilla 2».' }),
  padron({ id: 'begona-padron', holder: 'Begoña Sánchez del Pozo', dni: '30872215-D', address: 'C/ Doctor Fleming, 2, 5º A', since: '1990-02-01' }),
  envelope('begona-sobre', 2, false, '«Vale por un café de la máquina. Entre compañeras nos entendemos.»'),

  idCard({ id: 'manolo-dni', surname: 'Heredia Cortés', name: 'Manuel', sex: 'M', nationality: 'ESP', born: '1975-08-15', birthplace: bp('Valdemora'), number: '28771402-T', validUntil: '2025-11-30', address: 'Ctra. de la Estación, km 1' }),
  payslip({ id: 'manolo-ingresos', kind: 'Rendimientos de actividad', company: 'Automóviles El Rápido (autónomo)', holder: 'Manuel Heredia Cortés', dni: '28771402-T', amount: 760, footer: '«Este mes se ha vendido poco. El mes que viene, el Seat León del escaparate, seguro.»' }),
  padron({ id: 'manolo-padron', holder: 'Manuel Heredia Cortés', dni: '28771402-T', address: 'Ctra. de la Estación, km 1', since: '1999-09-09' }),

  idCard({ id: 'juancarlos-dni', surname: 'Borbón Pérez', name: 'Juan Carlos', sex: 'M', nationality: 'ESP', born: '1953-01-05', birthplace: bp('Valdemora'), number: '00431977-E', validUntil: '2099-01-01', address: 'C/ Real, 77, principal' }),
  payslip({ id: 'juancarlos-pension', kind: 'Certificado de pensión', company: 'Jubilación · Seguridad Social', holder: 'Juan Carlos Borbón Pérez', dni: '00431977-E', amount: 870, footer: 'A boli: «sin cuentas en Suiza, que conste». Nadie se lo había preguntado.' }),
  padron({ id: 'juancarlos-padron', holder: 'Juan Carlos Borbón Pérez', dni: '00431977-E', address: 'C/ Real, 77, principal', since: '1975-11-22' }),
];

const app = (id: string, applicant: string, docs: string[], intro: string[], questions: [string, string, string][], si: string, no: string, gift?: { kind: 'estampita' | 'ficha' | 'sol' | 'flores' | 'corazon' | 'postal' | 'chapa'; label: string }): Appointment => ({
  id, day: 0, applicant,
  variants: [{
    when: { kind: 'always' }, mode: 'application', intro, docs,
    questions: questions.map(([qid, ask, answer]) => ({ id: qid, ask, answer })),
    onStamp: { SI: si, NO: no, PROV: 'Gracias. Mañana le traigo lo que falta.' },
    gift,
  }],
});

export const CAMEO2_APPOINTMENTS: Appointment[] = [
  app('c-rosario', 'rosario', ['rosario-dni', 'rosario-pension', 'rosario-padron'],
    ['Ave María Purísima. Vengo por la ayuda, que Dios proveerá, pero por si acaso vengo yo también.', 'Yo rezo mucho por los inmigrantes, ¿eh? Para que se vuelvan a su casa, con su familia, que es donde mejor están.'],
    [['misa', '¿Va mucho a misa?', 'Todos los días a las ocho. El cura nuevo es de Nigeria. Muy majo, muy negrito. Lo digo con cariño, ¿eh?'], ['familia', '¿Tiene familia que la ayude?', 'Mis siete hijos. Bueno, seis: el pequeño se fue a Berlín a hacer cosas de ordenadores y no ha vuelto a misa.']],
    'Que Dios se lo pague. Tome un rosario de los de Fátima. El de Portugal, no la de la cola.', 'Rezaré por usted. Para que se arrepienta.', { kind: 'estampita', label: 'Rosario de plástico de Fátima (de Doña Rosario)' }),
  app('c-kevin', 'kevin', ['kevin-dni', 'kevin-ingresos', 'kevin-padron'],
    ['Qué pasa, jefe. Kevin. Bueno, Lil Kevo en el mundo del trap. Yo no pido, yo facturo. Pero este mes facturo poco.', 'Mi próximo tema se llama «Ventanilla 4». Si me la das, sales en el videoclip. Si no, también, pero de malo.'],
    [['trap', '¿Cuánto gana con la música?', 'Cuarenta y dos céntimos en streams. Pero la clave es la visibilidad, bro. El dinero viene después. Según mi primo.'], ['reparto', '¿Cuántas horas reparte?', 'Diez al día. Escribo las letras en los semáforos. «Rojo el semáforo, rojo mi cuenta…». Fuego, ¿eh?']],
    'Fuaaa. Esto va al tema, jefe. Sales en los agradecimientos.', 'Vale, vale. Tú sales en el tema. Y no de bueno, ¿eh?', { kind: 'ficha', label: 'Púa de guitarra de «Lil Kevo» (de Kevin)' }),
  app('c-moha', 'moha', ['moha-dni', 'moha-ingresos', 'moha-padron'],
    ['Wallah, buenos días, jefe. Moha, el de la frutería de la plaza. Veinte años vendiendo naranjas aquí y todavía me preguntan de dónde soy. De la plaza, hermano. De la plaza.', 'Tengo DNI desde 2014. Y soy del Barça, que eso aquí es peor que ser moro.'],
    [['barca', '¿Del Barça en Valdemora?', 'Desde Ronaldinho, hermano. Aquí me lo perdonan todo menos eso. El otro día un señor me dijo «moro de mierda» y luego «y encima culé». Lo segundo le dolía más.'], ['fruta', '¿Le va bien la frutería?', 'Las naranjas, bien. Los tomates, mal: los traen de Marruecos y aquí la gente dice que los de fuera nos quitan el trabajo. Los tomates, hermano. Los tomates.']],
    'Hamdulillah. Mañana le guardo las mejores naranjas, gratis. No es soborno: es la plaza.', 'Wallah. Veinte años de naranjas para esto. Bueno, mañana vengo otra vez.', { kind: 'sol', label: 'Una naranja con cara pintada a boli (de Moha)' }),
  app('c-svetlana', 'svetlana', ['svetlana-nie', 'svetlana-nomina', 'svetlana-padron'],
    ['Buenos días. Svetlana. Era profesora de piano en el conservatorio de Járkov. Ahora limpio el conservatorio de aquí. Por lo menos oigo los pianos.', 'Cuando llegué todos me ayudaban. Ahora, en la cola, una señora me ha dicho que «ya ha pasado bastante tiempo». ¿Bastante para qué?'],
    [['piano', '¿Sigue tocando?', 'Por las noches, en un teclado de juguete de mi vecina. Chopin suena raro con lucecitas, pero suena.'], ['volver', '¿Piensa volver?', 'Mi casa ya no existe. Mi calle tampoco. Tengo una foto. Si quiere se la enseño, pero luego tengo que llorar fuera, que aquí hay cola.']],
    'Dyakuyu. Esta noche toco algo para usted. En el teclado de juguete.', 'Bueno. Ya estoy acostumbrada a esperar. Es lo único que se me da mejor que el piano.', { kind: 'corazon', label: 'Partitura de Chopin con un corazón (de Svetlana)' }),
  app('c-josep', 'josep', ['josep-dni', 'josep-nomina', 'josep-padron'],
    ['Bon dia. ¿Tienen el formulario en catalán? ¿No? Pues lo relleno en castellano, pero que conste en acta que me sabe greu.', 'Me vine de Vic por amor. El amor se acabó; la hipoteca, no.'],
    [['catala', '¿Por qué en catalán?', 'Por principios. Y porque en Vic los formularios son más cortos. Aquí, para pedir 200 euros, me han hecho firmar en cuatro sitios. Ni en Hacienda, home.'], ['llibreria', '¿La librería va mal?', 'Está en liquidación. Vendo libros en catalán en Valdemora. Me han comprado tres. Dos los he comprado yo.']],
    'Moltes gràcies. Bueno, muchas gracias. Que conste que lo he dicho en los dos idiomas.', 'Ho sabia. Esto en Vic no pasaba. Bueno, sí pasaba, pero en catalán.'),
  app('c-begona', 'begona', ['begona-dni', 'begona-nomina', 'begona-padron', 'begona-sobre'],
    ['Hola, compañera. Begoña, de la ventanilla 2. Sí, la de las fichas. Entre funcionarias nos entendemos, ¿verdad?', 'Vengo a pedir la ayuda porque el alquiler está imposible. Y porque si la piden los de fuera, por qué no yo, que llevo treinta años aquí sentada.'],
    [['ficha', '¿Por qué pone «Marruecos (?)» en las fichas?', 'Ay, hija, por la cara. Treinta años de ventanilla te dan ojo. A veces fallo, pero ¿y lo que acierto? Bueno, eso no lo apunto.'], ['sobre', '¿Qué es este sobre?', 'Un vale para un café de la máquina. Dos euros. Entre compañeras, ¿qué menos?']],
    'Gracias, guapa. Te debo un café. Bueno, ya te lo he dado. Pues otro.', '¿A mí? ¿A una compañera? Esto lo hablo con Doña Remedios. Y con el sindicato. Y con mi prima, que es de Jefatura.'),
  app('c-manolo', 'manolo', ['manolo-dni', 'manolo-ingresos', 'manolo-padron'],
    ['¡Buenas, jefe! Manolo, el Rápido, el de los coches de la carretera. ¿Necesita coche? Tengo un Seat León que vuela. Bueno, que anda.', 'Vengo por lo del alquiler, que este mes se ha vendido poco. El mes que viene, el León, por mis muertos.'],
    [['dni', '¿Sabe que su DNI está caducado?', 'Ay, primo, lo renuevo la semana que viene, por mis muertos. Es que en la comisaría me dan cita para junio. Del año que viene. Como a todo el mundo.'], ['coche', '¿Cuánto pide por el León?', 'Para usted, tres mil. Para el de la cola, cuatro. Es broma, primo. O no. Depende de la ayuda.']],
    '¡Olé! Cuando quiera el León, se lo dejo a precio de primo.', 'Ay, mi madre. Pues nada, a vender el León. Si lo vendo, vuelvo con el DNI nuevo. Por mis muertos.', { kind: 'chapa', label: 'Ambientador de pino de Automóviles El Rápido (de Manolo)' }),
  app('c-juancarlos', 'juancarlos', ['juancarlos-dni', 'juancarlos-pension', 'juancarlos-padron'],
    ['Buenos días. Juan Carlos Borbón. Pérez. Borbón Pérez. Sí, como el otro. No, no soy pariente. Bueno, eso dice mi madre.', 'Pregunta sincera: ¿llamarse así da puntos? Lo digo porque al otro le daban de todo.'],
    [['suiza', '¿Tiene cuentas en el extranjero?', 'Ni una. Lo he puesto en el certificado, que me lo preguntan siempre. Lo más lejos que tengo es una cartilla en Caja Rural de Cuenca.'], ['elefante', '¿Alguna afición?', 'La caza no, ¿eh? Por si acaso. Hago crucigramas. Ninguno con elefantes.']],
    'Muchas gracias. No me lo pienso gastar en Abu Dabi, que conste.', 'Lo entiendo. Si fuera el otro, ya me la habrían dado. Y con escolta.', { kind: 'postal', label: 'Postal de Abu Dabi «que me mandó un primo, no pregunten» (de Juan Carlos)' }),
];
