// Tercera tanda de gente de Valdemora: más personajes sueltos que entran en el
// sorteo de cada partida (día al azar). El motor los juzga igual que a todos.
import type { Applicant, Appointment, DocDef, Gift } from '../engine/types';
import { bp, envelope, eviction, idCard, padron, payslip } from './docs';

export const CAMEO3_ADDRESSES: Record<string, { id: string; label: string }> = {
  'c3-cripto': { id: 'c3-cripto', label: 'C/ Nueva, 2, 6º (coliving «Hustle House»)' },
  'c3-abuela': { id: 'c3-abuela', label: 'C/ del Molino, 18, bajo' },
  'c3-cura': { id: 'c3-cura', label: 'Pza. de la Iglesia, 1 (casa parroquial)' },
  'c3-fitness': { id: 'c3-fitness', label: 'C/ Huertas, 30, 2º A' },
  'c3-taxi': { id: 'c3-taxi', label: 'C/ San Roque, 12, 1º' },
  'c3-gh': { id: 'c3-gh', label: 'Av. de la Constitución, 44, 3º C' },
  'c3-opositor': { id: 'c3-opositor', label: 'C/ Cervantes, 19, 4º (casa de sus padres)' },
  'c3-piramide': { id: 'c3-piramide', label: 'C/ Labradores, 8, 1º B' },
  'c3-torero': { id: 'c3-torero', label: 'C/ Real, 2, principal' },
  'c3-camarera': { id: 'c3-camarera', label: 'C/ del Pozo, 25, 2º' },
  'c3-pakistan': { id: 'c3-pakistan', label: 'C/ Doctor Fleming, 8, bajo (Bazar Iqbal)' },
  'c3-nigeria': { id: 'c3-nigeria', label: 'C/ Esperanza, 3, 2º D' },
};

const A = (id: string, name: string, voice: 'f' | 'm', look: Applicant['look'], accent?: string[]): Applicant => ({ id, name, household: `h-${id}`, address: `c3-${id}`, voice, look, accent });

export const CAMEO3_APPLICANTS: Record<string, Applicant> = {
  cripto: A('cripto', 'Borja Mari Sáenz de Tejada', 'm', { skin: '#f0c7a6', hair: '#c8a15a', shirt: '#1d1d24', hairStyle: 'quiff', face: 'long', brows: 'smug', outfit: 'pijo', accent: '#2f5d7a', accessory: 'phone' }),
  abuela: A('abuela', 'Encarnación «La Encarna» Molina Ruiz', 'f', { skin: '#efc6a8', hair: '#e8e8e8', shirt: '#1d1d1d', hairStyle: 'bun', face: 'round', age: 2, brows: 'flat', outfit: 'cardigan', accent: '#3a3a3a', tired: true }),
  cura: A('cura', 'Padre Emeka Okonkwo', 'm', { skin: '#4a2e20', hair: '#111', shirt: '#111', hairStyle: 'short', face: 'round', outfit: 'collar', glasses: 'round', brows: 'flat' }, ['en-NG', 'en-GB']),
  fitness: A('fitness', 'Vanesa «Vane Fit» Cortés Lima', 'f', { skin: '#d9a982', hair: '#2b2018', shirt: '#d84ea0', hairStyle: 'ponytail', face: 'oval', outfit: 'chandal', accent: '#ffffff', hoops: true, accessory: 'phone', brows: 'smug' }),
  taxi: A('taxi', 'Paco Jiménez Lorca', 'm', { skin: '#e3b796', hair: '#8f8a84', shirt: '#e8e0cc', hairStyle: 'bald', face: 'square', age: 2, beard: 'mustache', outfit: 'collar', brows: 'smug', glasses: 'sun' }),
  gh: A('gh', 'Jessica «La Jessi» Domínguez', 'f', { skin: '#e8b48f', hair: '#e0c27a', shirt: '#ff6b9a', hairStyle: 'long', face: 'oval', earrings: true, hoops: true, brows: 'smug', outfit: 'tee' }),
  opositor: A('opositor', 'Ignacio Valverde Soto', 'm', { skin: '#eac2a3', hair: '#5a4a3a', shirt: '#6a6a5a', hairStyle: 'short', face: 'long', tired: true, glasses: 'square', beard: 'stubble', outfit: 'cardigan', accent: '#dcd6c8', brows: 'worried' }),
  piramide: A('piramide', 'Mari Luz Peinado Romero', 'f', { skin: '#efc3a4', hair: '#a8432a', shirt: '#7a3b6e', hairStyle: 'perm', face: 'round', age: 1, earrings: true, accessory: 'pearls', outfit: 'cardigan', accent: '#f4e6d6', brows: 'smug' }),
  torero: A('torero', 'Curro «El Niño de Valdemora» Romero Vázquez', 'm', { skin: '#d9a982', hair: '#2b2018', shirt: '#b3261e', hairStyle: 'slick', face: 'square', age: 2, outfit: 'tie', accent: '#e0b030', brows: 'smug' }),
  camarera: A('camarera', 'Yuliana Restrepo Ospina', 'f', { skin: '#c99a73', hair: '#1d1612', shirt: '#1d1d1d', hairStyle: 'long', face: 'oval', earrings: true, outfit: 'apron', tired: true }, ['es-CO', 'es-MX', 'es-US']),
  bazar: A('bazar', 'Imran Iqbal Butt', 'm', { skin: '#b5835e', hair: '#16110e', shirt: '#4a5a3a', hairStyle: 'short', face: 'long', beard: 'full', outfit: 'collar', brows: 'flat' }, ['ur', 'hi', 'en-IN']),
  blessing: A('blessing', 'Blessing Adeyemi Okafor', 'f', { skin: '#5a3826', hair: '#0f0b09', shirt: '#e0a000', hairStyle: 'wrap', accent: '#2f6b3a', face: 'round', earrings: true, outfit: 'scrubs' }, ['en-NG', 'en-GB']),
};

const ID = (who: string, surname: string, name: string, sex: 'M' | 'F', nat: string, born: string, place: string, country: string, num: string, valid: string, address: string): DocDef =>
  idCard({ id: `${who}-id`, surname, name, sex, nationality: nat, born, birthplace: bp(place, country), number: num, validUntil: valid, address });

export const CAMEO3_DOCS: DocDef[] = [
  ID('cripto', 'Sáenz de Tejada', 'Borja María', 'M', 'ESP', '1998-02-14', 'Madrid', 'España', '50221873-W', '2030-02-14', 'C/ Nueva, 2, 6º'),
  payslip({ id: 'cripto-ing', kind: 'Extracto de ganancias', company: 'Exchange de criptomonedas', holder: 'Borja María Sáenz de Tejada', dni: '50221873-W', role: 'Trader (autodenominado)', amount: 430, footer: 'En enero: +9.800 € «sobre el papel». En febrero: el papel se quemó.' }),
  padron({ id: 'cripto-pad', holder: 'Borja María Sáenz de Tejada', dni: '50221873-W', address: 'C/ Nueva, 2, 6º', since: '2025-10-01' }),
  envelope('cripto-sobre', 100, true, '«100 € en $VALDECOIN. Mañana valen 1.000. Fíate, bro.»'),

  ID('abuela', 'Molina Ruiz', 'Encarnación', 'F', 'ESP', '1941-03-19', 'Valdemora', 'España', '00221455-M', '2099-01-01', 'C/ del Molino, 18, bajo'),
  payslip({ id: 'abuela-pen', kind: 'Certificado de pensión', company: 'Pensión no contributiva', holder: 'Encarnación Molina Ruiz', dni: '00221455-M', amount: 560, footer: 'La mitad se la manda a un nieto que «está en Londres estudiando». No está estudiando.' }),
  padron({ id: 'abuela-pad', holder: 'Encarnación Molina Ruiz', dni: '00221455-M', address: 'C/ del Molino, 18, bajo', since: '1962-06-01' }),
  eviction('abuela-des', 'Encarnación Molina Ruiz', 'C/ del Molino, 18, bajo', '20/03/2026, 9:00 h · El fondo «Molino Living» compra el edificio'),

  ID('cura', 'Okonkwo', 'Emeka', 'M', 'NGA', '1984-08-08', 'Enugu', 'Nigeria', 'Y-4410982-P', '2028-08-08', 'Pza. de la Iglesia, 1'),
  payslip({ id: 'cura-ing', kind: 'Asignación', company: 'Obispado (Diócesis de Valdemora)', holder: 'Emeka Okonkwo', dni: 'Y-4410982-P', role: 'Párroco', amount: 840, footer: 'El cepillo de los domingos no cuenta. «Es de Dios», escrito a lápiz.' }),
  padron({ id: 'cura-pad', holder: 'Emeka Okonkwo', dni: 'Y-4410982-P', address: 'Pza. de la Iglesia, 1', since: '2023-09-01' }),

  ID('fitness', 'Cortés Lima', 'Vanesa', 'F', 'ESP', '2000-06-21', 'Sevilla', 'España', '77110354-K', '2031-06-21', 'C/ Huertas, 30, 2º A'),
  payslip({ id: 'fitness-ing', kind: 'Certificado de ingresos', company: 'Colaboraciones en redes (Instagram)', holder: 'Vanesa Cortés Lima', dni: '77110354-K', role: 'Influencer fitness (12.400 seguidores)', amount: 880, footer: 'Pagado en especie: 14 kg de proteína en polvo y un cupón del 10 %.' }),
  padron({ id: 'fitness-pad', holder: 'Vanesa Cortés Lima', dni: '77110354-K', address: 'C/ Huertas, 30, 2º A', since: '2024-01-15' }),

  ID('taxi', 'Jiménez Lorca', 'Francisco', 'M', 'ESP', '1961-01-10', 'Valdemora', 'España', '00877631-S', '2099-01-01', 'C/ San Roque, 12, 1º'),
  payslip({ id: 'taxi-ing', kind: 'Rendimientos de actividad', company: 'Licencia de taxi nº 7 (autónomo)', holder: 'Francisco Jiménez Lorca', dni: '00877631-S', amount: 960, footer: '«Si no fuera por los Uber, ganaba el doble.» Los Uber llegaron hace un mes.' }),
  padron({ id: 'taxi-pad', holder: 'Francisco Jiménez Lorca', dni: '00877631-S', address: 'C/ San Roque, 12, 1º', since: '1985-04-04' }),

  ID('gh', 'Domínguez Pérez', 'Jessica', 'F', 'ESP', '1995-12-24', 'Albacete', 'España', '47554320-J', '2029-12-24', 'Av. de la Constitución, 44, 3º C'),
  payslip({ id: 'gh-ing', kind: 'Certificado de ingresos', company: 'Bolos en discotecas de la comarca', holder: 'Jessica Domínguez Pérez', dni: '47554320-J', role: 'Ex concursante de reality (2019)', amount: 650, footer: 'Ingresos en descenso desde 2019. «Es que ahora la gente ve TikTok», a boli rosa.' }),
  padron({ id: 'gh-pad', holder: 'Jessica Domínguez Pérez', dni: '47554320-J', address: 'Av. de la Constitución, 44, 3º C', since: '2021-03-03' }),

  ID('opositor', 'Valverde Soto', 'Ignacio', 'M', 'ESP', '1988-09-30', 'Valdemora', 'España', '48003317-V', '2030-09-30', 'C/ Cervantes, 19, 4º'),
  payslip({ id: 'opositor-ing', kind: 'Certificado de ingresos', company: 'Clases particulares (sin factura, declaradas)', holder: 'Ignacio Valverde Soto', dni: '48003317-V', role: 'Opositor a notarías (11.º año)', amount: 300, footer: 'Lleva once años opositando. Se sabe el Código Civil, pero no su propio número de cuenta.' }),
  padron({ id: 'opositor-pad', holder: 'Ignacio Valverde Soto', dni: '48003317-V', address: 'C/ Cervantes, 19, 4º', since: '1988-10-15' }),

  ID('piramide', 'Peinado Romero', 'María Luz', 'F', 'ESP', '1976-05-05', 'Valdemora', 'España', '30551210-L', '2028-05-05', 'C/ Labradores, 8, 1º B'),
  payslip({ id: 'piramide-ing', kind: 'Certificado de ingresos', company: 'BeautyLife Network (venta multinivel)', holder: 'María Luz Peinado Romero', dni: '30551210-L', role: 'Diamond Executive Leader', amount: 1240, tipex: 1240, footer: 'Han tapado con típex los «gastos de kit de iniciación».' }),
  padron({ id: 'piramide-pad', holder: 'María Luz Peinado Romero', dni: '30551210-L', address: 'C/ Labradores, 8, 1º B', since: '2008-02-02' }),

  ID('torero', 'Romero Vázquez', 'Francisco', 'M', 'ESP', '1958-04-12', 'Valdemora', 'España', '00655411-T', '2099-01-01', 'C/ Real, 2, principal'),
  payslip({ id: 'torero-pen', kind: 'Certificado de pensión', company: 'Jubilación · Seguridad Social', holder: 'Francisco Romero Vázquez', dni: '00655411-T', amount: 710, footer: 'Torero retirado. «Cotizó poco porque los toros no cotizan», explica el propio certificado, a boli.' }),
  padron({ id: 'torero-pad', holder: 'Francisco Romero Vázquez', dni: '00655411-T', address: 'C/ Real, 2, principal', since: '1958-05-01' }),

  ID('camarera', 'Restrepo Ospina', 'Yuliana', 'F', 'COL', '1993-07-20', 'Medellín', 'Colombia', 'Y-8821004-R', '2027-11-30', 'C/ del Pozo, 25, 2º'),
  payslip({ id: 'camarera-ing', company: 'Bar El Casino', holder: 'Yuliana Restrepo Ospina', dni: 'Y-8821004-R', role: 'Camarera (contrato de 20 h, trabaja 50)', amount: 710 }),
  padron({ id: 'camarera-pad', holder: 'Yuliana Restrepo Ospina', dni: 'Y-8821004-R', address: 'C/ del Pozo, 25, 2º', since: '2024-11-02' }),

  ID('bazar', 'Iqbal Butt', 'Imran', 'M', 'PAK', '1979-11-11', 'Gujrat', 'Pakistán', 'X-9182733-B', '2029-11-11', 'C/ Doctor Fleming, 8, bajo'),
  payslip({ id: 'bazar-ing', kind: 'Rendimientos de actividad', company: 'Bazar Iqbal (abierto de 7 a 23 h)', holder: 'Imran Iqbal Butt', dni: 'X-9182733-B', amount: 820, footer: '«Abierto 365 días». A boli: «366 en bisiesto».' }),
  padron({ id: 'bazar-pad', holder: 'Imran Iqbal Butt', dni: 'X-9182733-B', address: 'C/ Doctor Fleming, 8, bajo', since: '2012-05-20' }),

  ID('blessing', 'Adeyemi Okafor', 'Blessing', 'F', 'NGA', '1990-02-02', 'Lagos', 'Nigeria', 'Z-6677120-A', '2028-02-02', 'C/ Esperanza, 3, 2º D'),
  payslip({ id: 'blessing-ing', company: 'Hospital Comarcal', holder: 'Blessing Adeyemi Okafor', dni: 'Z-6677120-A', role: 'Auxiliar de enfermería (en Lagos era enfermera jefa)', amount: 890 }),
  padron({ id: 'blessing-pad', holder: 'Blessing Adeyemi Okafor', dni: 'Z-6677120-A', address: 'C/ Esperanza, 3, 2º D', since: '2023-12-01' }),
];

const app = (who: string, docs: string[], intro: string[], q: [string, string, string][], si: string, no: string, gift?: Gift): Appointment => ({
  id: `c-${who}`, day: 0, applicant: who,
  variants: [{ when: { kind: 'always' }, mode: 'application', intro, docs, questions: q.map(([id, ask, answer]) => ({ id, ask, answer })), onStamp: { SI: si, NO: no, PROV: 'Gracias. Mañana le traigo lo que falta.' }, gift }],
});

export const CAMEO3_APPOINTMENTS: Appointment[] = [
  app('cripto', ['cripto-id', 'cripto-ing', 'cripto-pad', 'cripto-sobre'],
    ['Qué tal, bro. Borja Mari. Soy trader. Bueno, era. El mercado está bajista, ¿sabes? Como yo.', 'Vivo en un coliving con otros nueve emprendedores. Compartimos baño, sueños y una tostadora.'],
    [['cripto', '¿Qué pasó con sus criptomonedas?', 'Tenía 9.800 en $VALDECOIN. Ahora tengo 4. Euros no: monedas. Valen 0,0001. Pero el roadmap es brutal, bro.'], ['sobre', '¿Qué es este sobre?', 'Cien euros en tokens. Bueno, un código QR. Mañana valen diez veces más. O nada. Es lo emocionante.']],
    'Brutal. Esto lo meto todo en $VALDECOIN, que está a punto de explotar. Digo, el alquiler.', 'Bajista, como todo. No pasa nada: HODL.', { kind: 'ficha', label: 'Moneda física de $VALDECOIN (vale 0,0001 €) (de Borja Mari)' }),
  app('abuela', ['abuela-id', 'abuela-pen', 'abuela-pad', 'abuela-des'],
    ['Buenos días, hijo. Ochenta y cinco años en la misma casa. Me echan porque la ha comprado un fondo de Luxemburgo que se llama «Molino Living». Yo vivo en el molino, pero no living.', 'Mi nieto está en Londres estudiando. Le mando la mitad de la pensión. Estudia mucho, ¿eh? Por la noche, sobre todo.'],
    [['nieto', '¿Qué estudia su nieto?', 'Algo de «influencers». Me manda fotos con gafas de sol en una piscina. Allí hace calor, por lo visto.'], ['fondo', '¿Ha hablado con el fondo?', 'Llamé al teléfono y me salió una máquina en inglés. Le dije que yo de aquí no me muevo. La máquina dijo «thank you». Muy educada.']],
    'Ay, gracias, hijo. Tome, unas rosquillas de anís que he hecho esta mañana. Del horno de toda la vida, que también me lo quieren quitar.', 'Pues me quedo hasta que me saquen. Ochenta y cinco años, ya no tengo prisa.', { kind: 'corazon', label: 'Servilleta de ganchillo con un corazón (de La Encarna)' }),
  app('cura', ['cura-id', 'cura-ing', 'cura-pad'],
    ['La paz sea con usted. Padre Emeka, el párroco nuevo. Sí, el negro, ya me lo han dicho tres señoras en la misa de ocho. Con cariño, dicen.', 'El obispado me paga poco y la casa parroquial tiene goteras. Rezo para que pare de llover, pero aquí Dios no hace horas extra.'],
    [['senoras', '¿Le tratan bien en la parroquia?', 'Me quieren mucho para bautizar a los nietos. Para cenar en su casa, menos. Doña Rosario me trae croquetas, pero las deja en la puerta.'], ['vocacion', '¿Por qué vino a España?', 'Aquí faltan curas. En Nigeria sobramos. Es como el fútbol: importan lo que no tienen. Y luego dicen que venimos a quitar el trabajo.']],
    'Dios se lo pague. Bueno, que se lo pague el obispado, que tiene más.', 'Rezaré por usted. Y por el decreto, que lo necesita más.', { kind: 'estampita', label: 'Estampita de San Martín de Porres (del Padre Emeka)' }),
  app('fitness', ['fitness-id', 'fitness-ing', 'fitness-pad'],
    ['Holiii, ¿me grabas un momento? Es para un reel: «pidiendo ayudas con actitud». Bueno, si no, no.', 'Me pagan en proteína. Tengo catorce kilos en casa. Lo que no tengo es para el alquiler. Hago batidos con el casero, a ver si cuela.'],
    [['proteina', '¿Le pagan en proteína?', 'En proteína y en códigos de descuento. Con el código VANE10 tienes un 10 %. ¿Quieres? Te lo regalo. Es lo único que me sobra.'], ['seguidores', '¿Cuántos seguidores tiene?', 'Doce mil cuatrocientos. La mitad son bots de Indonesia. Pero los bots también son comunidad, ¿no?']],
    '¡Ole! Esto lo subo con el filtro de «mindset ganador». Te etiqueto, ¿cómo es tu Insta?', 'Bueno, no pasa nada. La negatividad, fuera. Respira. Me voy al gym a llorar haciendo sentadillas.'),
  app('taxi', ['taxi-id', 'taxi-ing', 'taxi-pad'],
    ['Buenas. Paco, el taxi siete. Cuarenta años al volante. Y ahora vienen los Uber, con sus cochecitos negros y sus conductores de… de donde sean. A ocho euros la carrera. Así no se puede.', 'Yo no soy racista, ¿eh? Yo soy taxista. Que es peor, según mi mujer.'],
    [['uber', '¿Cuánto le han quitado los Uber?', 'La mitad. Bueno, la cuarta parte. Bueno, llegaron hace un mes, pero la intención es lo que cuenta. ¡Un mes y ya me han arruinado la vida!'], ['radio', '¿Qué escucha en el taxi?', 'La radio de las mañanas, la que dice las verdades. Los pasajeros se bajan antes de llegar. Así hago más carreras.']],
    'Gracias, jefe. Cuando quiera, le llevo gratis. Bueno, con descuento. Bueno, le pongo la radio.', 'Esto es culpa de los Uber. Y del Gobierno. Y de Bruselas. Y de los Uber, otra vez.'),
  app('gh', ['gh-id', 'gh-ing', 'gh-pad'],
    ['¡Hola, cari! ¿No me conoces? La Jessi, de la edición de 2019. La de la piscina. ¿No? Bueno, es que ahora la gente ve TikTok.', 'Vivo de bolos en discotecas de la comarca. Me pagan por aparecer y decir «¡holaaa, Albacete!». A veces estoy en Cuenca y lo digo igual.'],
    [['fama', '¿Cuánto gana por bolo?', 'Antes, mil. Ahora, cincuenta y la cena. Bueno, la cena no. Unas bravas. Bueno, las bravas las pago yo.'], ['volver', '¿Volvería a la tele?', 'Me han llamado para un reality de supervivencia en una isla. Sin comida, sin luz y sin agua. Como mi piso, pero con cámaras.']],
    '¡Me encantaaaa! Esto lo cuento en el próximo bolo. Te mando un beso, cari.', 'Pues fatal, cari. Ni en la isla me trataron así. Bueno, sí. Pero había cámaras.', { kind: 'foto', label: 'Foto firmada de La Jessi (edición 2019)' }),
  app('opositor', ['opositor-id', 'opositor-ing', 'opositor-pad'],
    ['Buenos días. Ignacio. Opositor a notarías. Undécimo año. Este es el bueno. El año pasado también lo era.', 'Vivo en casa de mis padres desde hace treinta y siete años. Técnicamente, desde que nací. Mi madre dice que ya tocaría independizarme. Por eso vengo.'],
    [['temas', '¿Cuántos temas se sabe?', 'Trescientos cuarenta y dos. De memoria. Si quiere le canto el artículo 1.255 del Código Civil. No, ¿verdad? Nadie quiere.'], ['padres', '¿Por qué pide ayuda al alquiler si vive con sus padres?', 'Porque mis padres me quieren cobrar alquiler. Para «motivarme». Tres años de motivación al mes. Perdón, trescientos euros.']],
    'Gracias. Lo invertiré en temario. Y en un flexo nuevo, que el mío es de 2014, como mi primera convocatoria.', 'Lo entiendo. Yo tampoco me aprobaría. Volveré el año que viene. Como siempre.', { kind: 'marcapaginas', label: 'Marcapáginas del Código Civil, gastadísimo (de Ignacio)' }),
  app('piramide', ['piramide-id', 'piramide-ing', 'piramide-pad'],
    ['¡Hola, guapa! Mari Luz, Diamond Executive Leader de BeautyLife. ¿Has oído hablar de la libertad financiera? Yo tampoco la he visto, pero está ahí, cerquita.', 'Pido la ayuda porque estoy en una fase de inversión. He comprado once kits de iniciación. Ahora solo me falta que alguien me compre uno a mí.'],
    [['papel', '¿Por qué hay típex en sus ingresos?', 'Ay, eso son los gastos. Los gastos no cuentan, son inversión. Lo pone en el manual de BeautyLife, capítulo uno: «Tú no gastas, tú siembras».'], ['negocio', '¿Me explica su negocio?', 'Muy fácil: tú compras un kit, convences a tres amigas, ellas a tres amigas… ¿Te apuntas? Tú tienes cara de líder. Y de tener amigas.']],
    '¡Gracias, reina! ¿Te dejo un catálogo? Te hago precio de Diamond.', 'Pues tú te lo pierdes. Cuando sea millonaria, no te vendo ni una crema.'),
  app('torero', ['torero-id', 'torero-pen', 'torero-pad'],
    ['Buenos días. Curro Romero Vázquez, «El Niño de Valdemora». Diecisiete orejas y un rabo en la feria de 1983. ¿No le suena? La juventud de hoy…', 'Me queda una pensión de setecientos euros y un traje de luces que ya no me cierra. Lo de cotizar no se hacía en los ruedos, hijo.'],
    [['toros', '¿Echa de menos los toros?', 'Cada mañana. Ahora toreo el autobús de las nueve: llego tarde, pero con arte.'], ['politica', '¿Qué opina del decreto de hoy?', 'Que en mi época las cosas se decían a la cara. Ahora se dicen en un decreto. Yo prefiero la cara. Y la plaza.']],
    '¡Olé! Le brindo esta ayuda, maestro. Tome, una montera vieja, pa la pared.', 'Pues me voy como me iba de las plazas: con la cabeza alta y una cornada.', { kind: 'chapa', label: 'Montera vieja del «Niño de Valdemora»' }),
  app('camarera', ['camarera-id', 'camarera-ing', 'camarera-pad'],
    ['Buenos días, mi reina. Yuliana. Trabajo en el Bar El Casino. Tengo contrato de veinte horas y trabajo cincuenta. Las otras treinta son «por amor al arte», dice el jefe.', 'Cuando digo que soy de Medellín, el jefe hace el chiste de siempre. Yo le sirvo el café con la sonrisa de siempre. Y con la de siempre se lo cobro.'],
    [['horas', '¿Ha denunciado las horas extra?', 'Ay, mi reina, si denuncio me quedo sin trabajo y sin papeles. El jefe lo sabe. Por eso es tan simpático.'], ['casino', '¿Conoce a los que juegan a la tragaperras?', 'A todos. Uno, Alejandro, le habla a la máquina como si fuera su novia. Le digo que la Cleopatra no lo quiere. No me escucha.']],
    'Gracias, de verdad. Hoy le pongo el café gratis. Bueno, el jefe no se entera.', 'Ya, ya. Lo de siempre. Vuelvo al bar, que a las dos se llena.', { kind: 'flores', label: 'Flores de papel de servilleta del Casino (de Yuliana)' }),
  app('bazar', ['bazar-id', 'bazar-ing', 'bazar-pad'],
    ['Buenos días, jefe. Imran, el del bazar de la esquina. Abro de siete a once de la noche, todos los días. Bueno, ayer cerré a las diez, que me dolía la espalda.', 'En la cola me han dicho que «los pakistaníes no se integran». Abro a las siete. ¿A qué hora se integra la gente aquí?'],
    [['bazar', '¿Qué se vende más en su bazar?', 'Cargadores, cervezas frías a las once y tiritas. La gente de aquí me compra todo lo que no vende nadie a esas horas. Luego dicen que no me integro.'], ['familia', '¿Tiene familia aquí?', 'Mi mujer y tres hijos. El mayor habla con acento de Valdemora. Dice «ojú». Mi madre en Gujrat no le entiende.']],
    'Gracias, jefe. Mañana le guardo un cargador. Gratis. Bueno, a mitad de precio.', 'Vale. Mañana abro a las siete otra vez. Como siempre.'),
  app('blessing', ['blessing-id', 'blessing-ing', 'blessing-pad'],
    ['Good morning. Blessing. En Lagos era enfermera jefa de un hospital de trescientas camas. Aquí soy auxiliar. Mi título lleva tres años «en trámite».', 'Un paciente me preguntó si yo sabía poner inyecciones «de verdad». Le puse la suya. Sin dolor. Luego pidió que se la pusiera la «enfermera de aquí».'],
    [['titulo', '¿Por qué no le convalidan el título?', 'Falta un sello. Luego otro. Luego otro. Ahora piden un papel de Nigeria que ya no existe, porque el ministerio que lo daba tampoco existe.'], ['pacientes', '¿Cómo la tratan los pacientes?', 'Los mayores me quieren mucho. Al principio me miran raro, luego me cogen la mano. A los hijos les cuesta más.']],
    'Thank you, God bless. Y gracias a usted, que también cuenta.', 'Okay. Mañana tengo turno de noche. Ahí no hay decretos, hay pacientes.', { kind: 'corazon', label: 'Pulsera de hospital con «gracias» escrito (de Blessing)' }),
];
