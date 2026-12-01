// Cuarta tanda de gente de Valdemora: cuarenta personajes sueltos más para el
// sorteo de cada partida. Algunos traen papeles falsos, caducados o que no cuadran.
import type { Applicant, Appointment, DocDef, Gift, Look } from '../engine/types';
import { bp, envelope, eviction, idCard, padron, payslip } from './docs';

interface Spec {
  who: string;
  name: string;
  voice: 'f' | 'm';
  look: Look;
  accent?: string[];
  /** Apellidos y nombre tal como salen en el documento. */
  surname: string;
  given: string;
  nat: string;
  born: string;
  place: [string, string?];
  num: string;
  valid: string;
  addr: string;
  since: string;
  inc: { company: string; kind?: string; role?: string; amount: number; footer?: string; tipex?: number; dni?: string };
  /** Foto de otra persona en el documento. */
  photo?: Look;
  evict?: string;
  bribe?: [number, boolean, string];
  intro: string[];
  q: [string, string, string][];
  si: string;
  no: string;
  gift?: Gift;
}

const S: Spec[] = [
  {
    who: 'q-dron', name: 'Hugo Benavides Prieto', voice: 'm', look: { skin: '#f0c7a6', hair: '#3a2a1a', shirt: '#2f5d7a', hairStyle: 'short', face: 'round', glasses: 'square', outfit: 'hoodie', accessory: 'headphones' },
    surname: 'Benavides Prieto', given: 'Hugo', nat: 'ESP', born: '1999-04-03', place: ['Valdemora'], num: '50662190-H', valid: '2031-04-03', addr: 'C/ Alfareros, 40, 3º', since: '2023-02-10',
    inc: { company: 'Repartos aéreos Valdemora S.L.', role: 'Piloto de dron de reparto (en pruebas)', amount: 690, footer: 'Tres pedidos entregados. Dos en el tejado equivocado. Uno en la piscina municipal.' },
    intro: ['Hola. Hugo. Reparto pizzas con dron. Bueno, las intento repartir.', 'La semana pasada una pizza cayó en el patio de la cárcel. Me dieron cinco estrellas. Desde dentro.'],
    q: [['dron', '¿Cuántos drones ha perdido?', 'Cuatro. Uno lo tiene una cigüeña en el campanario. Lo usa de nido. Le he puesto nombre: Amazon.'], ['sueldo', '¿Le pagan por pedido?', 'Por pedido entregado. Si cae en un tejado, me lo descuentan. Si cae en la piscina, me lo descuentan y me multan.']],
    si: '¡Gracias! Le mando una pizza por dron. Mire al cielo y apártese.', no: 'Vale. Me voy volando. Bueno, andando. El dron está en el campanario.', gift: { kind: 'postal', label: 'Foto aérea de la ventanilla hecha con dron (de Hugo)' },
  },
  {
    who: 'q-vidente', name: 'Madame Rocío Escobar Llamas', voice: 'f', look: { skin: '#e3b796', hair: '#5a1a3a', shirt: '#4a1d5a', hairStyle: 'long', face: 'oval', earrings: true, hoops: true, accessory: 'chain', brows: 'smug' },
    surname: 'Escobar Llamas', given: 'Rocío', nat: 'ESP', born: '1970-10-31', place: ['Valdemora'], num: '30771145-R', valid: '2029-10-31', addr: 'C/ Luna, 13, bajo', since: '1999-09-09',
    inc: { company: 'Gabinete esotérico «Los Astros»', kind: 'Rendimientos de actividad', role: 'Vidente y tarotista', amount: 780, footer: 'No previó la subida del alquiler. «Mercurio retrógrado», a boli.' },
    intro: ['Ya sabía que me iba a tocar con usted. Lo vi en las cartas. La de la ventanilla con ojeras.', 'Leo el futuro de todo el barrio. El mío no, que da mala suerte. Y mire cómo me va.'],
    q: [['futuro', '¿Qué ve en mi futuro?', 'Un decreto. Luego otro. Luego otro más. Y una persona muy cansada al final. No se preocupe: la persona no es usted. Bueno, sí.'], ['clientes', '¿Quién le consulta?', 'Medio Ayuntamiento. Los concejales me preguntan si habrá elecciones. Yo les digo que sí. Siempre aciertan.']],
    si: 'Lo sabía. Las cartas nunca fallan. Bueno, fallan, pero hoy no.', no: 'También lo sabía. Por eso traje pañuelos. Y una maldición pequeñita, de las de oficina.', gift: { kind: 'estampita', label: 'Carta del tarot «La Rueda de la Fortuna» (de Madame Rocío)' },
  },
  {
    who: 'q-ucrania', name: 'Oksana Melnyk', voice: 'f', look: { skin: '#f2cfb5', hair: '#d8b878', shirt: '#2f5d7a', hairStyle: 'bun', face: 'oval', tired: true, brows: 'worried', outfit: 'cardigan', accent: '#e8d64a' }, accent: ['uk-UA', 'ru-RU', 'pl-PL'],
    surname: 'Melnyk', given: 'Oksana', nat: 'UKR', born: '1986-08-24', place: ['Járkov', 'Ucrania'], num: 'Y-7310025-M', valid: '2027-03-04', addr: 'C/ Esperanza, 7, 1º', since: '2022-04-20',
    inc: { company: 'Limpiezas Brillo S.L.', role: 'Limpiadora (en Járkov, profesora de piano)', amount: 720 },
    intro: ['Buenos días. Oksana. De Járkov. Allí daba clases de piano. Aquí limpio el conservatorio. Por la noche, cuando no hay nadie, toco un poco.', 'Mi marido se quedó allí. Hablamos cada noche a las once. Si a las once no llama, no duermo.'],
    q: [['piano', '¿Sigue tocando?', 'Diez minutos cada noche, antes de fregar el escenario. El vigilante se sienta en la última fila. No dice nada. Una vez aplaudió.'], ['marido', '¿Cómo está su marido?', 'Ayer llamó a las once y cuatro. Cuatro minutos. Fueron los más largos del año.']],
    si: 'Gracias. Esta noche tocaré algo alegre. Hace mucho que no.', no: 'Entiendo. Esta noche tocaré algo triste. Tengo mucho repertorio.', gift: { kind: 'flores', label: 'Girasol de papel (de Oksana)' },
  },
  {
    who: 'q-youtuber', name: 'Álex «ElAlexPlays» Ferrer Gómez', voice: 'm', look: { skin: '#f0c7a6', hair: '#6a3fd0', shirt: '#111', hairStyle: 'quiff', face: 'long', brows: 'smug', outfit: 'hoodie', accessory: 'headphones', freckles: true },
    surname: 'Ferrer Gómez', given: 'Alejandro', nat: 'ESP', born: '2004-01-12', place: ['Valdemora'], num: '51009283-F', valid: '2034-01-12', addr: 'C/ Rosal, 9, 4º B', since: '2024-09-01',
    inc: { company: 'Plataforma de vídeos (ingresos por anuncios)', kind: 'Certificado de ingresos', role: 'Creador de contenido (gaming)', amount: 410, footer: 'Su vídeo más visto: «Me caigo de la silla en directo (REAL)». 2,1 millones de visitas. Pagaron 38 €.' },
    intro: ['¿Qué pasa, familia? Bueno, perdón. Costumbre. Hola. Álex. Hago directos de videojuegos.', 'Le pedí a mi madre que me cobrara alquiler para tener un contrato. Para ser independiente, ¿sabe? Me cobra ciento cincuenta y la comida aparte.'],
    q: [['directo', '¿Está grabando ahora?', 'No, no. Bueno, un poquito. Para un vídeo de «un día en la vida de un streamer». Usted sale pixelado. Si quiere.'], ['futuro', '¿Qué hará si no le va bien?', 'Mi madre dice que oposiciones. Yo digo que un pódcast. Mi madre ha dicho que eso es peor.']],
    si: '¡VAMOOOS! Perdón. Gracias. Le dedico el próximo directo.', no: 'F en el chat. Bueno, no hay chat. F en mi cabeza.', gift: { kind: 'skin', label: 'Pegatina de «ElAlexPlays» (de Álex)' },
  },
  {
    who: 'q-pastor', name: 'Ceferino Rubio Moreno', voice: 'm', look: { skin: '#c99a73', hair: '#8f8a84', shirt: '#6a5a3a', hairStyle: 'bald', face: 'square', age: 2, beard: 'stubble', outfit: 'patches', accessory: 'cap', accent: '#3a4a2a', sunburn: true },
    surname: 'Rubio Moreno', given: 'Ceferino', nat: 'ESP', born: '1957-07-16', place: ['Valdemora'], num: '00488120-C', valid: '2099-01-01', addr: 'Camino del Cerro, s/n', since: '1957-08-01',
    inc: { company: 'Ganadería ovina (autónomo)', kind: 'Rendimientos de actividad', role: 'Pastor, 312 ovejas', amount: 640, footer: 'La lana ya no se vende. Las ovejas siguen comiendo igual.' },
    intro: ['Buenas. Ceferino, el pastor. Trescientas doce ovejas. Bueno, trescientas once: una se ha hecho famosa en internet y ya no quiere volver.', 'Me suben el arriendo del corral. El dueño quiere hacer un «glamping». Que es dormir en el campo, pero pagando.'],
    q: [['oveja', '¿Qué oveja se ha hecho famosa?', 'La Paca. Se subió al tejado de la iglesia. Le hicieron un vídeo. Ahora tiene más seguidores que el alcalde. Y más sentido común.'], ['glamping', '¿Qué es eso del glamping?', 'Gente de Madrid que viene a dormir donde yo duermo desde hace cincuenta años. Pero ellos con wifi y yo con las ovejas.']],
    si: 'Gracias, hijo. Le traeré un queso. Curado. Como yo.', no: 'Pues nada. Me vuelvo con las ovejas. Ellas no me piden papeles.', gift: { kind: 'iman', label: 'Cencerro pequeño (de Ceferino)' },
  },
  {
    who: 'q-venezuela', name: 'Gabriela Lugo Salazar', voice: 'f', look: { skin: '#d9a982', hair: '#2b2018', shirt: '#ffd23f', hairStyle: 'curly', face: 'oval', earrings: true, outfit: 'tee', brows: 'flat' }, accent: ['es-VE', 'es-US', 'es-419'],
    surname: 'Lugo Salazar', given: 'Gabriela', nat: 'VEN', born: '1991-06-05', place: ['Maracaibo', 'Venezuela'], num: 'Y-6120394-G', valid: '2028-06-05', addr: 'C/ Cervantes, 30, 2º', since: '2024-01-08',
    inc: { company: 'Clínica dental Sonrisas', role: 'Recepcionista (en Maracaibo, odontóloga)', amount: 860 },
    intro: ['Buenos días, mi amor. Gabriela. En Maracaibo era dentista. Aquí cojo el teléfono de una clínica dental. Le digo a la gente «abra la boca» por costumbre.', 'Mi título está en el Ministerio. Lleva dos años allí. Ya debe de tener padrón propio.'],
    q: [['titulo', '¿Por qué no ejerce?', 'Me piden un papel de mi universidad. La universidad cerró. El que lo firmaba se fue a Chile. Le escribí. Ahora es uber en Santiago.'], ['pacientes', '¿Le preguntan cosas los pacientes?', 'Todos. Me dicen «¿usted qué haría?». Yo les digo: «Yo no soy dentista, mi amor». Y luego les digo lo que haría.']],
    si: '¡Ay, gracias, mi amor! Venga a la clínica, que le hago descuento. Bueno, el dentista. Yo le cojo el teléfono.', no: 'Bueno. Otro papel que no sirve. Ya tengo una carpeta llena.',
  },
  {
    who: 'q-chef', name: 'Gonzalo «Gonzzo» Arrieta Ibáñez', voice: 'm', look: { skin: '#eac2a3', hair: '#2b2018', shirt: '#f4f1e6', hairStyle: 'slick', face: 'long', beard: 'full', outfit: 'apron', brows: 'smug', tattoo: true },
    surname: 'Arrieta Ibáñez', given: 'Gonzalo', nat: 'ESP', born: '1985-03-21', place: ['Bilbao', 'España'], num: '45200781-G', valid: '2029-03-21', addr: 'C/ Mayor, 3, 1º', since: '2021-06-15',
    inc: { company: 'Restaurante «Gonzzo» (cerrado)', kind: 'Rendimientos de actividad', role: 'Chef (ex concursante de talent culinario)', amount: 1150, footer: 'Cerrado por «reformas». Las reformas son las deudas.' },
    intro: ['Buenas. Gonzalo, «Gonzzo». Salí en la tele, en el programa de cocina. Hice una esferificación de morcilla. El jurado lloró. De pena, creo.', 'Mi restaurante cerró. Era cocina de autor. El autor era yo, y el único cliente, también.'],
    q: [['menu', '¿Qué servía en su restaurante?', 'Deconstrucción de cocido. Te traían el garbanzo solo, en un plato enorme, con humo. Treinta y dos euros. La gente pedía pan.'], ['ingresos', '¿Sigue ganando eso?', 'Eso ganaba el año pasado. Ahora hago bocadillos en el bar de la estación. Los deconstruyo un poquito. El jefe no se entera.']],
    si: 'Gracias. Le invito a una esferificación. De lo que quiera. Menos de morcilla.', no: 'Lo entiendo. A mí también me suspendieron en la tele. Fue peor: me suspendió una niña de doce años.', gift: { kind: 'comedor', label: 'Cuchara de degustación con una esfera seca (de Gonzzo)' },
  },
  {
    who: 'q-senegal', name: 'Ousmane Diallo Ba', voice: 'm', look: { skin: '#3e2518', hair: '#0f0b09', shirt: '#2f6b3a', hairStyle: 'short', face: 'long', outfit: 'vest', brows: 'flat' }, accent: ['fr-FR', 'fr'],
    surname: 'Diallo Ba', given: 'Ousmane', nat: 'SEN', born: '1994-04-04', place: ['Dakar', 'Senegal'], num: 'Y-5530218-D', valid: '2027-08-19', addr: 'C/ Esperanza, 14 (Albergue)', since: '2025-07-01',
    inc: { company: 'Construcciones Hermanos Pardo', role: 'Peón de obra', amount: 760 },
    intro: ['Bonjour. Buenos días. Ousmane. Trabajo en la obra de los pisos nuevos de la avenida. Los pisos que yo no puedo pagar.', 'Cada mañana pongo ladrillos de un piso de lujo. Por la noche duermo en el albergue. Me sé de memoria el baño de la planta cuatro. Tiene jacuzzi.'],
    q: [['obra', '¿Cuántos pisos están construyendo?', 'Ochenta. Con piscina y gimnasio. El jefe dice que se venden «a gente de fuera». Yo soy de fuera. No creo que lo diga por mí.'], ['futbol', '¿Juega al fútbol?', 'Los domingos, con los del albergue. Ganamos al equipo de los concejales. No nos volvieron a invitar.']],
    si: 'Merci beaucoup. Gracias. Mañana pongo los ladrillos más rectos.', no: 'D\'accord. Mañana a las siete, en la obra. Los ladrillos no esperan.',
  },
  {
    who: 'q-monja', name: 'Sor Inmaculada Ferrández Pujol', voice: 'f', look: { skin: '#efc6a8', hair: '#111', shirt: '#1d1d1d', hairStyle: 'wrap', accent: '#1d1d1d', face: 'round', age: 2, glasses: 'round', outfit: 'collar', brows: 'smug' },
    surname: 'Ferrández Pujol', given: 'Inmaculada', nat: 'ESP', born: '1948-12-08', place: ['Valdemora'], num: '00321998-I', valid: '2099-01-01', addr: 'Convento de las Clarisas, Pza. Mayor, 4', since: '1971-01-01',
    inc: { company: 'Obrador del convento (dulces)', kind: 'Rendimientos de actividad', role: 'Repostera', amount: 520, footer: 'Las yemas se venden por un torno. Nadie ve a nadie. Hacienda tampoco.' },
    intro: ['Ave María Purísima. Sor Inmaculada, del convento. Vendemos yemas por el torno. Nadie nos ve la cara, pero todo el pueblo nos debe dinero.', 'Somos cuatro hermanas. La más joven tiene setenta y nueve. El obispado quiere vender el convento a una cadena de hoteles «con encanto».'],
    q: [['hotel', '¿Qué será del convento?', 'Un hotel boutique. Dicen que mantendrán «la esencia monacal». Habrá spa en la cripta. Que Dios les perdone. Yo no.'], ['yemas', '¿Cuánto venden?', 'Cien cajas por Navidad. El resto del año, el alcalde viene los jueves y se lleva tres sin pagar. Dice que es «patrimonio».']],
    si: 'Dios se lo pague, hija. Tome, unas yemas. No le cobro. Bueno, un donativo.', no: 'Rezaré por usted. Y un poquito contra usted, que también es oración.', gift: { kind: 'estampita', label: 'Caja de yemas del convento, vacía (de Sor Inmaculada)' },
  },
  {
    who: 'q-tipex', name: 'Raúl Bermejo Casado', voice: 'm', look: { skin: '#e3b796', hair: '#2b2018', shirt: '#444c66', hairStyle: 'short', face: 'square', beard: 'stubble', outfit: 'polo', brows: 'smug', accessory: 'chain' },
    surname: 'Bermejo Casado', given: 'Raúl', nat: 'ESP', born: '1983-02-02', place: ['Valdemora'], num: '47120556-R', valid: '2030-02-02', addr: 'C/ Huertas, 2, 3º A', since: '2010-03-03',
    inc: { company: 'Concesionario Motor Sur', role: 'Comercial de coches', amount: 640, tipex: 1640, footer: 'Comisiones incluidas. Las de verdad, no.' },
    intro: ['Qué pasa, jefe. Raúl, del concesionario. ¿Necesita coche? No, ¿verdad? Bueno, yo necesito la ayuda. Estamos igual.', 'Gano poquísimo. Seiscientos. Bueno, seiscientos cuarenta. Está ahí, en el papel. Mírelo bien. No, mejor no lo mire tanto.'],
    q: [['papel', '¿Por qué hay típex en la nómina?', 'Eso es que la impresora del concesionario mancha. Es una impresora vieja. Como los coches que vendemos.'], ['coche', '¿Qué coche tiene usted?', 'Un Audi. Pero es de demostración. Bueno, lo demuestro todos los días desde hace tres años.']],
    si: 'Así me gusta, jefe. Cuando quiera un coche, le hago precio. Precio de amigo. Que es el mismo, pero con una sonrisa.', no: 'Vale, vale. Ya me voy. En el Audi. De demostración.',
  },
  {
    who: 'q-caducado', name: 'Antonia Calvo Marín', voice: 'f', look: { skin: '#efc6a8', hair: '#c9c4cf', shirt: '#4a6a8a', hairStyle: 'perm', face: 'round', age: 2, glasses: 'square', outfit: 'cardigan', accent: '#e6e0d0', brows: 'worried' },
    surname: 'Calvo Marín', given: 'Antonia', nat: 'ESP', born: '1950-05-30', place: ['Valdemora'], num: '00412377-A', valid: '2025-05-30', addr: 'C/ del Pozo, 9, 1º', since: '1975-02-01',
    inc: { company: 'Pensión de viudedad · Seguridad Social', kind: 'Certificado de pensión', amount: 610 },
    intro: ['Buenos días, bonita. Antonia. Vengo por lo del alquiler. Lo traigo todo, que mi hija me lo ha puesto en una carpeta con pegatinas de colores.', 'Desde que murió mi Ramón no salgo casi. Hoy he salido. Me he puesto los pendientes.'],
    q: [['dni', '¿Ha mirado la fecha de su DNI?', '¿La fecha? Ay, no. El DNI no se caduca, ¿no? Como yo. Bueno, yo sí. Pero despacito.'], ['ramon', '¿Cómo era Ramón?', 'Muy serio. Trabajó cuarenta años en la fábrica de harina. Llegaba blanco a casa. Ahora cuando hago bizcocho me acuerdo de él.']],
    si: 'Ay, gracias, bonita. Se lo contaré a mi hija. Y a Ramón, en el cementerio.', no: 'Vaya. Pues vuelvo otro día. Con el DNI nuevo, si me lo hacen. Me dan cita para mayo.', gift: { kind: 'corazon', label: 'Pañuelo bordado con una R (de Antonia)' },
  },
  {
    who: 'q-china', name: 'Wei Lin Zhang', voice: 'f', look: { skin: '#f0d0b0', hair: '#111', shirt: '#b3261e', hairStyle: 'ponytail', face: 'oval', glasses: 'round', outfit: 'apron', brows: 'flat' }, accent: ['zh-CN', 'zh-TW'],
    surname: 'Zhang', given: 'Wei Lin', nat: 'CHN', born: '1997-02-10', place: ['Wenzhou', 'China'], num: 'X-8810342-Z', valid: '2028-02-10', addr: 'C/ Mayor, 52, 1º (encima del bazar)', since: '2016-09-01',
    inc: { company: 'Bazar familiar Zhang', role: 'Dependienta y contable', amount: 690 },
    intro: ['Buenos días. Wei Lin. Llevo aquí desde los diecinueve. Hablo valenciano, castellano y un poco de andaluz por la clientela.', 'Todo el mundo me pregunta si el bazar «es de la mafia china». Es de mi padre. Mi padre tiene setenta años y hace sudokus.'],
    q: [['bazar', '¿Cuántas horas abren?', 'De nueve a diez. Mi padre dice que cerrar es perder clientes. Yo digo que dormir también es importante. No me escucha.'], ['estudios', '¿Estudió aquí?', 'Administración de Empresas, a distancia, de noche, en la trastienda. Saqué matrícula. Mi padre me dio un sobre rojo con veinte euros.']],
    si: 'Gracias. Si necesita pilas, cargadores o paraguas, ya sabe.', no: 'Vale. Vuelvo al bazar. Mi padre dice que esto ya lo sabía.',
  },
  {
    who: 'q-funambulo', name: 'Leandro Castellví Rius', voice: 'm', look: { skin: '#f0c7a6', hair: '#c8a15a', shirt: '#e85a2a', hairStyle: 'ponytail', face: 'long', beard: 'stubble', outfit: 'patches', earrings: true },
    surname: 'Castellví Rius', given: 'Leandro', nat: 'ESP', born: '1990-08-08', place: ['Girona', 'España'], num: '40998712-L', valid: '2030-08-08', addr: 'C/ Nueva, 21, ático', since: '2025-03-15',
    inc: { company: 'Malabares en semáforos', kind: 'Declaración de ingresos', role: 'Artista de calle', amount: 480, footer: 'Media: 2,30 € por semáforo en rojo. Los verdes no cuentan.' },
    intro: ['¡Hola! Leandro. Hago malabares en el semáforo de la rotonda. El de la gasolinera. Seguro que me ha visto. Con fuego.', 'Un día se me cayó una maza en el capó de la Policía Local. Me pusieron una multa y luego me pidieron que lo repitiera. Para un vídeo.'],
    q: [['semaforo', '¿Cuánto gana en un día?', 'Depende del semáforo. Si dura treinta segundos, da para tres mazas y una reverencia. Si dura quince, solo la reverencia.'], ['fuego', '¿No es peligroso el fuego?', 'Peligroso es el alquiler. El fuego, si lo miras bien, es bastante tranquilo.']],
    si: '¡Gracias! Le dedico el próximo semáforo. Mírelo en rojo.', no: 'Bueno. Me vuelvo a la rotonda. Allí al menos me pitan con cariño.',
  },
  {
    who: 'q-foto', name: 'Martín Esteve Lozano', voice: 'm', look: { skin: '#e8b48f', hair: '#3a2a1a', shirt: '#3c5a3c', hairStyle: 'curly', face: 'oval', outfit: 'tee', brows: 'worried' },
    photo: { skin: '#e3b796', hair: '#8f8a84', shirt: '#3c5a3c', hairStyle: 'bald', face: 'square', beard: 'mustache', age: 2 },
    surname: 'Esteve Lozano', given: 'Martín', nat: 'ESP', born: '1996-11-21', place: ['Valdemora'], num: '50340021-M', valid: '2031-11-21', addr: 'C/ Labradores, 15, 2º', since: '2020-01-20',
    inc: { company: 'Almacenes Lozano', role: 'Mozo de almacén', amount: 790 },
    intro: ['Hola. Martín. Bueno, eso pone en el DNI. Soy yo. Más joven. Bueno, más mayor. Es una foto antigua.', 'Trabajo en el almacén de mi tío. Mi tío también se llama Martín. A veces nos confunden. En los papeles, sobre todo.'],
    q: [['foto', '¿Por qué la foto no se parece a usted?', 'Es que estaba enfermo ese día. Muy enfermo. Se me cayó el pelo y me salió bigote. Luego me curé.'], ['tio', '¿Su tío también pide la ayuda?', 'No, no. Mi tío tiene tres pisos. No necesita ayuda. Bueno, la pidió el año pasado. Con su DNI. Que es este. Digo, otro.']],
    si: 'Gracias. Ahora corro, que mi tío necesita el DNI para ir al banco. Digo, el mío.', no: 'Vale, vale. Ya me voy. No le diga nada a mi tío.',
  },
  {
    who: 'q-jubilado', name: 'Venancio Alonso Gil', voice: 'm', look: { skin: '#e3b796', hair: '#e8e8e8', shirt: '#7a6a4a', hairStyle: 'short', face: 'round', age: 2, glasses: 'square', outfit: 'cardigan', accent: '#a89a7a', beard: 'mustache' },
    surname: 'Alonso Gil', given: 'Venancio', nat: 'ESP', born: '1944-01-17', place: ['Valdemora'], num: '00198732-V', valid: '2099-01-01', addr: 'C/ Real, 40, 2º', since: '1969-03-10',
    inc: { company: 'Jubilación · Seguridad Social', kind: 'Certificado de pensión', amount: 830 },
    intro: ['Buenos días. Venancio. Jubilado. Vengo todas las mañanas a mirar las obras de la avenida, y hoy he dicho: ya que estoy, pido la ayuda.', 'Las obras van mal. Les falta un encofrado. Se lo he dicho al encargado. Me ha dicho que me vaya. Pero con cariño.'],
    q: [['obras', '¿Qué tal van las obras?', 'Fatal. Llevan tres semanas con la misma zanja. Yo, en el cincuenta y ocho, hice una presa en Asturias en menos tiempo. Bueno, ayudé. Llevaba el bocadillo.'], ['mujer', '¿Vive solo?', 'Con mi mujer, la Consuelo. Ella me echa de casa por las mañanas para poder ver la tele tranquila. Por eso vengo a las obras.']],
    si: 'Muy bien, muchacha. Ahora me voy a contarle al encargado que me la han dado. Le va a encantar.', no: 'Pues nada. Me vuelvo a las obras, que la zanja no se mira sola.',
  },
  {
    who: 'q-marruecos', name: 'Nadia El Amrani', voice: 'f', look: { skin: '#c8956c', hair: '#1a120d', shirt: '#5a3a7a', hairStyle: 'wrap', accent: '#c9a3d0', face: 'oval', outfit: 'scrubs', brows: 'flat', earrings: true }, accent: ['ar', 'fr-FR'],
    surname: 'El Amrani', given: 'Nadia', nat: 'MAR', born: '1995-09-14', place: ['Tánger', 'Marruecos'], num: 'X-9921455-N', valid: '2029-09-14', addr: 'C/ Alfareros, 6, 2º', since: '2019-02-01',
    inc: { company: 'Farmacia Ldo. Ortega', role: 'Técnica de farmacia', amount: 880 },
    intro: ['Buenos días. Nadia. Trabajo en la farmacia de la plaza. Soy la que le dice a todo el pueblo cómo tomarse las pastillas.', 'Una señora no quería que le atendiera yo. Pidió «a la española». La española era yo; la otra era de Rumanía. Al final la atendió el farmacéutico, que es de Badajoz.'],
    q: [['farmacia', '¿Qué le piden más en la farmacia?', 'Tranquilizantes. Desde que hay un decreto nuevo cada día, se han triplicado. El farmacéutico quiere poner su foto en el escaparate. La de usted.'], ['familia', '¿Su familia está aquí?', 'Mis padres en Tánger. Cada verano cruzo el Estrecho con la maleta llena de jamón york para mi hermano. Allí no hay del bueno, dice.']],
    si: 'Gracias. Si necesita algo para el estrés, ya sabe dónde estoy. Sin receta, no. Pero le doy consejo.', no: 'Vale. Le recomiendo tila. Para usted, no para mí.',
  },
  {
    who: 'q-okupa', name: 'Iker Zubiri Lasa', voice: 'm', look: { skin: '#eac2a3', hair: '#1d1612', shirt: '#2a2a2a', hairStyle: 'dreads', face: 'long', outfit: 'patches', nosering: true, beard: 'stubble' },
    surname: 'Zubiri Lasa', given: 'Iker', nat: 'ESP', born: '1997-05-01', place: ['Pamplona', 'España'], num: '72554031-I', valid: '2028-05-01', addr: 'C/ Fábrica, 1 (antigua harinera, «centro social»)', since: '2025-11-01',
    inc: { company: 'Huerto urbano autogestionado', kind: 'Declaración de ingresos', role: 'Hortelano y profesor de guitarra', amount: 300, footer: 'Ingresos en especie: calabacines. Muchos calabacines.' },
    evict: '25/03/2026 · Desalojo de la antigua harinera',
    intro: ['Kaixo. Iker. Vivo en la harinera vieja. Bueno, «vivo». La rehabilitamos. Antes era un sitio de jeringuillas; ahora hay huerto y biblioteca.', 'El Ayuntamiento quiere desalojarnos para hacer un parking. Un parking en un sitio donde ahora hay tomates. Usted me dirá.'],
    q: [['harinera', '¿Es legal vivir en la harinera?', 'Legal, legal… El edificio llevaba veinte años abandonado. El dueño es un banco. El banco no sabía ni que lo tenía. Le escribimos para avisar. No contestó.'], ['calabacines', '¿Cuántos calabacines tiene?', 'Ciento y pico. Le puedo dar diez. Nadie quiere calabacines en marzo. Ni en ningún mes, la verdad.']],
    si: 'Eskerrik asko. Le dejo calabacines en la ventanilla. No lo puedo evitar.', no: 'Ya. Lo esperaba. El parking también lo esperaba.', gift: { kind: 'flores', label: 'Calabacín con lazo (de Iker)' },
  },
  {
    who: 'q-azafata', name: 'Claudia Rivas Toledo', voice: 'f', look: { skin: '#e8b48f', hair: '#2b2018', shirt: '#2f5d7a', hairStyle: 'bun', face: 'oval', outfit: 'tie', accent: '#b3261e', earrings: true, brows: 'smug' },
    surname: 'Rivas Toledo', given: 'Claudia', nat: 'ESP', born: '1992-12-12', place: ['Valdemora'], num: '48810034-C', valid: '2032-12-12', addr: 'C/ Cervantes, 2, 5º', since: '2022-05-05',
    inc: { company: 'Aerolínea de bajo coste', role: 'Tripulante de cabina (contrato fijo discontinuo)', amount: 920, footer: 'En invierno, discontinua. En verano, también: le cambian los turnos cada día.' },
    intro: ['Buenos días y bienvenida a bordo. Perdón. Costumbre. Claudia. Azafata de vuelos baratos.', 'Me pagan por hora de vuelo. Si hay retraso, no cuenta. Ayer estuve seis horas en Barajas sonriendo. Gratis.'],
    q: [['vuelos', '¿Le gusta volar?', 'Me gustaba. Ahora sé que el café de a bordo es agua del grifo calentada. Y que las salidas de emergencia están a ambos lados de este pasillo.'], ['sueldo', '¿Su sueldo es fijo?', 'Fijo discontinuo. Es decir: fijo que es discontinuo. Este mes he volado tres días. Este mes ganaré poco. El alquiler, en cambio, vuela todos.']],
    si: 'Gracias por volar con nosotros. Le deseamos una feliz estancia en la ventanilla.', no: 'Les informamos de que la ayuda ha sido cancelada. Disculpen las molestias.',
  },
  {
    who: 'q-boxeador', name: 'Jonathan «El Martillo» Heredia Cortés', voice: 'm', look: { skin: '#c99a73', hair: '#111', shirt: '#b3261e', hairStyle: 'short', face: 'square', scar: true, outfit: 'chandal', accent: '#ffd23f', accessory: 'chain', brows: 'flat' },
    surname: 'Heredia Cortés', given: 'Jonathan', nat: 'ESP', born: '1993-07-07', place: ['Valdemora'], num: '50117742-J', valid: '2030-07-07', addr: 'Barrio de San Blas, bloque 3, 1º', since: '1993-08-01',
    inc: { company: 'Gimnasio de boxeo «El Martillo»', kind: 'Rendimientos de actividad', role: 'Entrenador (clases gratis a los chavales del barrio)', amount: 560 },
    intro: ['Buenas. Jonathan. «El Martillo». Fui campeón de España del peso medio en 2017. Ahora entreno a los chavales del barrio. Gratis, casi todos.', 'Los chavales que vienen al gimnasio no están en la calle. Eso no sale en ningún papel, pero el barrio lo sabe.'],
    q: [['chavales', '¿Cuántos chavales entrena?', 'Treinta y dos. Tres ya compiten. Uno, el Yeray, va a ser campeón. Ese tiene derecha de verdad. Y es buen chaval, que es lo importante.'], ['gitano', '¿Le han puesto pegas por algo?', 'Siempre. Que si el apellido, que si el barrio. Cuando gané el campeonato me pusieron en la portada del periódico local. «Un vecino de Valdemora». Esa vez sí era vecino.']],
    si: 'Gracias. Esto va para la luz del gimnasio, que nos la cortan. Pásese un día, que le enseño a pegar. A los decretos, digo.', no: 'Vale. He perdido peleas peores. Me levanto. Siempre.', gift: { kind: 'chapa', label: 'Venda de boxeo firmada (de «El Martillo»)' },
  },
  {
    who: 'q-numero', name: 'Esther Pallarés Vidal', voice: 'f', look: { skin: '#efc3a4', hair: '#a8432a', shirt: '#7a8a5a', hairStyle: 'long', face: 'oval', freckles: true, outfit: 'collar', brows: 'worried' },
    surname: 'Pallarés Vidal', given: 'Esther', nat: 'ESP', born: '1989-03-03', place: ['Valdemora'], num: '47665120-E', valid: '2031-03-03', addr: 'C/ del Molino, 2, 3º', since: '2017-06-06',
    inc: { company: 'Gestoría Pallarés', role: 'Administrativa', amount: 740, dni: '47665210-E' },
    intro: ['Hola. Esther. Trabajo en la gestoría de mi hermano. Me encargo de que los papeles de los demás estén perfectos.', 'Los míos no los revisa nadie. En casa del herrero…'],
    q: [['numero', '¿Ha comprobado los números de sus papeles?', '¿Los números? Claro. Bueno, los hizo mi hermano. Mi hermano es disléxico con los números. Pero muy buen gestor. De los demás.'], ['gestoria', '¿Qué hace en la gestoría?', 'Ayudo a la gente a pedir ayudas como esta. Ahora sé lo que se siente al otro lado. No me gusta.']],
    si: 'Gracias. Voy a revisar todos los papeles que ha hecho mi hermano este año. Ay, Dios.', no: 'Ya. Seguro que es algún número. Mi hermano otra vez.',
  },
  {
    who: 'q-bolivia', name: 'Rosa Quispe Mamani', voice: 'f', look: { skin: '#a8754f', hair: '#111', shirt: '#d84ea0', hairStyle: 'ponytail', face: 'round', outfit: 'apron', accent: '#3c8a5a', earrings: true, tired: true }, accent: ['es-BO', 'es-PE', 'es-419'],
    surname: 'Quispe Mamani', given: 'Rosa', nat: 'BOL', born: '1980-10-10', place: ['Cochabamba', 'Bolivia'], num: 'Y-4100988-Q', valid: '2028-10-10', addr: 'C/ Huertas, 18, bajo', since: '2015-03-01',
    inc: { company: 'Familia Larrañaga (empleada de hogar interna)', role: 'Cuidadora de persona mayor', amount: 820, footer: 'Libra los domingos de 10 a 20 h. El resto, también trabaja si la señora se despierta.' },
    intro: ['Buenos días, señorita. Rosa. Cuido a doña Pilar, de noventa y tres años. Llevo con ella once años. Más que con mi familia.', 'Doña Pilar me llama «la boliviana» delante de las visitas y «mi niña» cuando estamos solas. Me quedo con lo segundo.'],
    q: [['pilar', '¿Cómo está doña Pilar?', 'Ya no reconoce a sus hijos. A mí sí. Los hijos vienen en Navidad y se enfadan conmigo por eso.'], ['hijos', '¿Tiene hijos?', 'Dos, en Cochabamba. El mayor ya es ingeniero. No lo vi graduarse; me mandaron un vídeo. Lo he visto doscientas veces.']],
    si: 'Gracias, señorita. Doña Pilar se alegrará. Bueno, no se enterará. Pero yo sí.', no: 'Bueno. Vuelvo con doña Pilar, que a las doce toma la pastilla.', gift: { kind: 'flores', label: 'Pulsera de lana de colores (de Rosa)' },
  },
  {
    who: 'q-concejal', name: 'Fernando de la Vega Ruiz-Mateos', voice: 'm', look: { skin: '#f0c7a6', hair: '#5a4a3a', shirt: '#1d2a44', hairStyle: 'slick', face: 'long', outfit: 'tie', accent: '#c8102e', accessory: 'pin', brows: 'smug' },
    surname: 'de la Vega Ruiz-Mateos', given: 'Fernando', nat: 'ESP', born: '1979-06-06', place: ['Madrid', 'España'], num: '05321998-F', valid: '2029-06-06', addr: 'Urb. Los Pinos, chalet 7', since: '2023-05-28',
    inc: { company: 'Ayuntamiento de Valdemora', kind: 'Nómina', role: 'Concejal de Hacienda', amount: 2900, footer: 'Más dietas. Más kilometraje. Más «asesoría externa» de su cuñado.' },
    bribe: [300, false, '«Para agilizar. Sin factura, como Dios manda.»'],
    intro: ['Buenos días. Fernando de la Vega, concejal de Hacienda. No, no vengo a inspeccionar. Vengo a pedir. Como un ciudadano más. Más o menos.', 'Mi chalet tiene la hipoteca alta. Y la piscina, la depuradora rota. Son tiempos duros para todos.'],
    q: [['sueldo', '¿Cobra usted 2.900 euros?', 'Brutos. En neto, mucho menos. Y tengo que pagar el colegio de los niños, el club de pádel y la cuota del partido. Uno no es de piedra.'], ['sobre', '¿Qué es este sobre?', 'Nada. Un detalle. Por las molestias. En este Ayuntamiento siempre se ha hecho así. Pregunte a su jefe.']],
    si: 'Sabía que entendería. Le diré a su jefe que es usted un elemento valioso. Muy valioso.', no: 'Muy bien. Tomo nota. Tomo nota de todo, ¿eh? Soy el de Hacienda.',
  },
  {
    who: 'q-rumania', name: 'Ionela Popescu', voice: 'f', look: { skin: '#e8c0a0', hair: '#5a3a2a', shirt: '#3c8a5a', hairStyle: 'long', face: 'oval', outfit: 'tee', earrings: true, brows: 'flat', accessory: 'phone' }, accent: ['ro-RO', 'it-IT'],
    surname: 'Popescu', given: 'Ionela', nat: 'ROU', born: '1988-01-24', place: ['Iași', 'Rumanía'], num: 'X-7712340-P', valid: '2030-01-24', addr: 'C/ San Roque, 3, 2º', since: '2009-11-11',
    inc: { company: 'Cooperativa agrícola San Isidro', role: 'Jornalera (temporada de la fresa y del ajo)', amount: 700 },
    intro: ['Buna ziua. Buenos días. Ionela. Diecisiete años aquí. Fresas en primavera, ajos en verano, aceitunas en invierno.', 'Mis hijos nacieron aquí. Hablan con acento de Valdemora y me corrigen el castellano. Tienen razón casi siempre.'],
    q: [['campo', '¿Cómo es el trabajo en el campo?', 'Doblada ocho horas. Mi espalda tiene cuarenta y cinco años; yo, treinta y ocho. Pero las fresas salen bonitas.'], ['hijos', '¿Qué quieren ser sus hijos?', 'La mayor, médica. El pequeño, youtuber. Le he dicho que los youtubers también se doblan. Ante la cámara.']],
    si: 'Mulțumesc. Gracias. Le traigo fresas la semana que viene. De las bonitas.', no: 'Bueno. Mañana, ajos. La vida sigue, como la temporada.',
  },
  {
    who: 'q-mago', name: 'El Gran Faustino (Faustino Pérez Leal)', voice: 'm', look: { skin: '#e3b796', hair: '#111', shirt: '#4a1d5a', hairStyle: 'slick', face: 'long', age: 1, beard: 'mustache', outfit: 'tie', accent: '#ffd23f', brows: 'smug' },
    surname: 'Pérez Leal', given: 'Faustino', nat: 'ESP', born: '1966-04-01', place: ['Valdemora'], num: '30115567-P', valid: '2028-04-01', addr: 'C/ Luna, 1, 1º', since: '1990-07-07',
    inc: { company: 'Espectáculos de magia (comuniones y bodas)', kind: 'Rendimientos de actividad', role: 'Ilusionista', amount: 600, footer: 'Desde que los niños tienen tablet, ningún truco les sorprende. Salvo uno: el del alquiler.' },
    intro: ['¡Buenos días! El Gran Faustino. Elija una carta. Cualquiera. No, no me mire así. Vale. Sin carta.', 'Hago magia en comuniones. Los niños me graban con el móvil a cámara lenta y me descubren todos los trucos. Luego lo suben. Tengo más vídeos desmontándome que haciendo magia.'],
    q: [['truco', '¿Me hace un truco?', 'Mire: aquí tengo su ayuda. ¡Y ahora… desapareció! Bueno, eso lo hace el Ayuntamiento solo. Sin mi ayuda.'], ['ninos', '¿Le gustan los niños?', 'Me gustaban. Ahora me piden que haga desaparecer a sus padres. Una vez me lo pidió un padre. Con los niños.']],
    si: '¡Tachán! Y aparece la ayuda. ¡Es magia! Bueno, es usted.', no: 'Y la ayuda… desaparece. Siempre me sale el mismo truco.', gift: { kind: 'ficha', label: 'Carta marcada (el as de corazones, de El Gran Faustino)' },
  },
  {
    who: 'q-siria', name: 'Yasmin Haddad', voice: 'f', look: { skin: '#d9a982', hair: '#1a120d', shirt: '#2f6f8f', hairStyle: 'wrap', accent: '#e8e0cc', face: 'oval', glasses: 'square', outfit: 'cardigan', brows: 'worried' }, accent: ['ar', 'en-GB'],
    surname: 'Haddad', given: 'Yasmin', nat: 'SYR', born: '1987-03-15', place: ['Alepo', 'Siria'], num: 'Y-3320114-H', valid: '2026-12-31', addr: 'C/ Esperanza, 22, 3º', since: '2021-10-10',
    inc: { company: 'Academia de idiomas Babel', role: 'Profesora de inglés y árabe', amount: 810 },
    intro: ['Buenos días. Yasmin. En Alepo era arquitecta. Ahora enseño inglés. Los edificios que diseñé ya no existen. Los verbos irregulares, sí.', 'Tengo protección internacional. Me protege de volver. Del alquiler, no.'],
    q: [['alepo', '¿Vuelve a Alepo alguna vez?', 'Mi calle sale en Google Maps como estaba en 2011. A veces paseo por ella con el ratón. Hay una panadería en la esquina. Ya no está.'], ['alumnos', '¿Qué tal sus alumnos?', 'Me quieren. Uno me preguntó si en Siria había ordenadores. Le enseñé mis planos. Los hice en AutoCAD en 2009. Se quedó callado.']],
    si: 'Shukran. Gracias. Hoy le diré a mi hija que hay gente buena en las ventanillas.', no: 'Comprendo. He pasado por peores oficinas. En peores fronteras.', gift: { kind: 'casa', label: 'Dibujo a mano de una casa de Alepo (de Yasmin)' },
  },
  {
    who: 'q-padel', name: 'Cayetana Urquijo Montalvo', voice: 'f', look: { skin: '#f2cfb5', hair: '#e0c27a', shirt: '#f4f1e6', hairStyle: 'ponytail', face: 'long', outfit: 'pijo', accent: '#2f5d7a', accessory: 'pearls', brows: 'smug', glasses: 'sun' },
    surname: 'Urquijo Montalvo', given: 'Cayetana', nat: 'ESP', born: '1996-09-09', place: ['Madrid', 'España'], num: '02998716-C', valid: '2031-09-09', addr: 'Urb. Los Pinos, chalet 22', since: '2025-06-01',
    inc: { company: 'Club de pádel Los Pinos', role: 'Monitora de pádel (prácticas)', amount: 450, footer: 'Sueldo simbólico. Lo simbólico lo pone papá.' },
    intro: ['Holi. Cayetana. Doy clases de pádel en el club. Bueno, prácticas. Sin cobrar casi. Es por la experiencia, ¿sabes?', 'Vivo en un chalet de papá. Pero el chalet es de papá, no mío. Yo técnicamente soy pobre. Lo pone en mi nómina.'],
    q: [['chalet', '¿Paga alquiler por el chalet?', 'Papá me cobra un euro simbólico. Para que aprenda el valor del dinero. Ya lo he aprendido: un euro.'], ['ayuda', '¿Para qué quiere la ayuda?', 'Para independizarme. Bueno, para unas palas nuevas. Las mías son del año pasado. Es que si no, me miran raro en el club.']],
    si: '¡Qué fuerte! Gracias. Te invito a un partido. Bueno, no, que es caro.', no: 'Vale, no pasa nada. Se lo digo a papá. Papá conoce al alcalde.',
  },
  {
    who: 'q-peru', name: 'Wilmer Huamán Condori', voice: 'm', look: { skin: '#a8754f', hair: '#111', shirt: '#e0a21f', hairStyle: 'short', face: 'round', outfit: 'vest', accessory: 'cap', accent: '#b3261e', brows: 'flat' }, accent: ['es-PE', 'es-419'],
    surname: 'Huamán Condori', given: 'Wilmer', nat: 'PER', born: '1984-07-28', place: ['Cusco', 'Perú'], num: 'X-6610321-W', valid: '2029-07-28', addr: 'C/ Alfareros, 31, 1º', since: '2008-08-08',
    inc: { company: 'Mudanzas Express Valdemora', role: 'Mozo de mudanzas', amount: 870 },
    intro: ['Buenos días, joven. Wilmer. Hago mudanzas. He mudado a medio pueblo. Al alcalde, tres veces. Siempre a una casa más grande.', 'He subido pianos a quintos sin ascensor. Lo que no puedo subir es el alquiler.'],
    q: [['mudanzas', '¿Cuál ha sido la mudanza más difícil?', 'Una señora que se llevaba sesenta cajas de figuritas de Lladró. Cada una envuelta en un periódico distinto. Tardé dos días. No se rompió ninguna. Me dio un euro de propina.'], ['cusco', '¿Echa de menos Cusco?', 'El cielo. Aquí el cielo es bonito, pero allí está más cerca. Allí estiras la mano y casi lo tocas.']],
    si: 'Gracias, joven. Si algún día se muda, le hago precio. Y no le rompo nada.', no: 'Ya. Bueno, a las tres tengo un piano. Hasta luego.',
  },
  {
    who: 'q-poeta', name: 'Eulalia Verdú Sanchis', voice: 'f', look: { skin: '#efc6a8', hair: '#8f8a84', shirt: '#5a3a5a', hairStyle: 'bun', face: 'long', age: 1, glasses: 'round', outfit: 'cardigan', accent: '#c8a0c8', brows: 'worried', mole: true },
    surname: 'Verdú Sanchis', given: 'Eulalia', nat: 'ESP', born: '1963-02-21', place: ['Alicante', 'España'], num: '21775034-E', valid: '2028-02-21', addr: 'C/ del Tinte, 2, ático', since: '2001-04-23',
    inc: { company: 'Derechos de autor y talleres de poesía', kind: 'Declaración de ingresos', role: 'Poeta (Premio Provincial de 1997)', amount: 380, footer: 'Último libro: 212 ejemplares vendidos. 180 los compró su madre.' },
    intro: ['Buenos días. Eulalia. Poeta. Sí, todavía existen. Somos pocos y pedimos ayudas.', 'He escrito un poema sobre esta cola. Se titula «Número 47». Es muy largo. Como la cola.'],
    q: [['poema', '¿Me lee el poema?', '«Espero, luego existo. / Me llaman, luego dudo. / Me deniegan, luego escribo.» Es el principio. Tiene cuarenta estrofas más.'], ['premio', '¿Qué premio ganó?', 'El Provincial de Poesía de 1997. Me dieron una placa y un jamón. La placa la tengo. El jamón lo comimos en un fin de semana.']],
    si: 'Gracias. Le dedicaré un soneto. Uno corto, que sé que tiene prisa.', no: 'Lo sabía. Esto me dará para un libro entero. Gracias, en el fondo.', gift: { kind: 'marcapaginas', label: 'Poema en una servilleta: «Ventanilla 4» (de Eulalia)' },
  },
  {
    who: 'q-ecuador', name: 'Byron Chalá Mina', voice: 'm', look: { skin: '#5a3826', hair: '#111', shirt: '#2f6b3a', hairStyle: 'short', face: 'square', outfit: 'chandal', accent: '#ffd23f', brows: 'flat', beard: 'stubble' }, accent: ['es-EC', 'es-419'],
    surname: 'Chalá Mina', given: 'Byron', nat: 'ECU', born: '1990-05-24', place: ['Esmeraldas', 'Ecuador'], num: 'X-8100543-B', valid: '2024-05-24', addr: 'C/ Rosal, 20, 3º', since: '2012-02-14',
    inc: { company: 'Polideportivo Municipal', role: 'Conserje y entrenador de fútbol base', amount: 780 },
    intro: ['Buenas, ¿qué más? Byron. Soy el conserje del polideportivo y entreno a los alevines. Vamos primeros de la liga.', 'Los padres en la grada me gritan cosas. Cuando ganamos, «¡míster!». Cuando perdemos, otras cosas.'],
    q: [['nie', '¿Ha visto la fecha de su tarjeta?', '¿Caducada? Uy. Pedí cita para renovarla en enero. Me la dieron para… a ver… junio. Mientras tanto, estoy en el limbo. Como el VAR.'], ['equipo', '¿Cómo va el equipo?', 'Primeros. El delantero, el Hugo, es un crack. Tiene diez años y ya me discute las tácticas. Tiene razón a veces.']],
    si: '¡Golazo! Gracias. Este sábado le dedico el partido.', no: 'Vale. Tarjeta roja. Bueno, amarilla. Vuelvo cuando renueve.',
  },
  {
    who: 'q-tatuador', name: 'Sara «Tinta» Molins Ferrer', voice: 'f', look: { skin: '#f0c7a6', hair: '#2a8a8a', shirt: '#1d1d1d', hairStyle: 'short', face: 'oval', tattoo: true, nosering: true, earrings: true, outfit: 'tee', brows: 'smug' },
    surname: 'Molins Ferrer', given: 'Sara', nat: 'ESP', born: '1994-10-28', place: ['Valencia', 'España'], num: '29004413-S', valid: '2030-10-28', addr: 'C/ Nueva, 8, bajo (estudio)', since: '2022-02-22',
    inc: { company: 'Estudio de tatuaje «Tinta»', kind: 'Rendimientos de actividad', role: 'Tatuadora', amount: 950, footer: 'En temporada de despedidas de soltero, triplica. Luego vienen a borrárselo.' },
    intro: ['Hola. Sara. Tatuadora. No, no le voy a tatuar. Bueno, si quiere…', 'La semana pasada tatué el escudo del Ayuntamiento a un concejal. En el gemelo. Luego cambió de partido y me pidió que le pusiera otro encima.'],
    q: [['tatuaje', '¿Cuál es el tatuaje más raro que ha hecho?', 'Un decreto. Entero. En la espalda de un funcionario jubilado. Decía que era el único que entendía. Tardé seis sesiones.'], ['clientes', '¿Quién se tatúa en Valdemora?', 'Todo el mundo. La abuela del tercero se hizo una golondrina a los ochenta. Dice que es por si se pierde.']],
    si: 'Genial. Pásate y te hago un descuento. En algo pequeñito. Una tilde.', no: 'Vale. Me lo tatuaré para acordarme: «Ventanilla 4, NO».', gift: { kind: 'chapa', label: 'Diseño de tatuaje: un sello que dice «SÍ» (de Sara)' },
  },
  {
    who: 'q-camionero', name: 'Bernardo Toledano Sáez', voice: 'm', look: { skin: '#e3b796', hair: '#5a4a3a', shirt: '#4a6a8a', hairStyle: 'bald', face: 'round', age: 1, beard: 'full', outfit: 'collar', accessory: 'cap', accent: '#b3261e', tired: true },
    surname: 'Toledano Sáez', given: 'Bernardo', nat: 'ESP', born: '1971-11-30', place: ['Valdemora'], num: '30887766-B', valid: '2029-11-30', addr: 'C/ San Roque, 44, 1º', since: '1995-05-15',
    inc: { company: 'Transportes Sáez (autónomo)', kind: 'Rendimientos de actividad', role: 'Camionero', amount: 1020, footer: 'El gasoil se come la mitad. La otra mitad, los peajes.' },
    intro: ['Buenas. Bernardo. Camionero. Treinta años en la carretera. Me conozco todas las áreas de servicio de España. La de Despeñaperros tiene las mejores croquetas.', 'Duermo más en la cabina que en casa. Mi mujer dice que tiene un marido a distancia. Como las universidades.'],
    q: [['carretera', '¿Cuántos kilómetros hace al año?', 'Ciento cincuenta mil. He dado la vuelta al mundo tres veces y media. Sin salir de la Nacional IV.'], ['familia', '¿Ve a su familia?', 'Los fines de semana. Mi hija tiene catorce años y ya no me cuenta nada. Me lo cuenta por WhatsApp, cuando estoy en Algeciras.']],
    si: 'Gracias, chaval. Le traigo croquetas de Despeñaperros la próxima vez.', no: 'Vale. Me vuelvo a la carretera. Ahí al menos las señales están claras.',
  },
  {
    who: 'q-argentina', name: 'Martina Bianchi Ruiz', voice: 'f', look: { skin: '#f0c7a6', hair: '#6a4a2a', shirt: '#5f8fb0', hairStyle: 'curly', face: 'oval', outfit: 'tee', earrings: true, brows: 'smug' }, accent: ['es-AR', 'es-419'],
    surname: 'Bianchi Ruiz', given: 'Martina', nat: 'ARG', born: '1993-03-08', place: ['Rosario', 'Argentina'], num: 'Y-2290871-B', valid: '2029-03-08', addr: 'C/ Cervantes, 15, 1º', since: '2023-04-04',
    inc: { company: 'Consulta de psicología (autónoma)', kind: 'Rendimientos de actividad', role: 'Psicóloga', amount: 890, footer: 'La mitad de sus pacientes son funcionarios de la ventanilla de al lado.' },
    intro: ['Buen día. Martina. Psicóloga. Sí, argentina y psicóloga, ya sé, ya sé. El chiste ya me lo hicieron en la cola.', 'Tengo varios pacientes que trabajan aquí. No le puedo decir quiénes. Pero usted tiene cara de necesitar una sesión.'],
    q: [['pacientes', '¿De qué hablan sus pacientes?', 'Secreto profesional. Pero le diré una palabra: «decretos». Y otra: «insomnio». Y otra: «jefatura». Eso son tres. Ya está.'], ['consejo', '¿Me daría un consejo?', 'Respire. Cuando venga el próximo decreto, respire. Y si no funciona, venga a mi consulta. Le hago precio de vecina.']],
    si: 'Bárbaro. Gracias. ¿Y usted cómo se siente con esta decisión?', no: 'Bueno. Esto lo vamos a trabajar. Usted y yo. En terapia.',
  },
  {
    who: 'q-limpia', name: 'Milagros Expósito Rey', voice: 'f', look: { skin: '#c99a73', hair: '#2b2018', shirt: '#5a7a9a', hairStyle: 'bun', face: 'round', age: 1, outfit: 'scrubs', tired: true, brows: 'flat' },
    surname: 'Expósito Rey', given: 'Milagros', nat: 'ESP', born: '1968-08-15', place: ['Valdemora'], num: '30448812-M', valid: '2028-08-15', addr: 'C/ del Pozo, 31, bajo', since: '1990-01-01',
    inc: { company: 'Limpiezas Brillo S.L. (subcontrata del Ayuntamiento)', role: 'Limpiadora de este mismo edificio', amount: 690 },
    intro: ['Hola, cariño. ¿No me conoces? Milagros. Te limpio la mesa todas las noches. La tienes llena de migas de magdalena.', 'Limpio este edificio desde hace veinte años. Antes era del Ayuntamiento; ahora soy de una subcontrata. Hago lo mismo por cuatrocientos euros menos.'],
    q: [['edificio', '¿Qué ve por las noches en el edificio?', 'De todo. El de Jefatura duerme en su despacho los martes. Y alguien deja sobres en la papelera de la planta dos. No los toco. Los veo.'], ['subcontrata', '¿Por qué la subcontrataron?', 'Para «ahorrar». El Ayuntamiento paga lo mismo; la diferencia se la queda la empresa. Que es del cuñado del concejal. Pero eso no lo he dicho yo.']],
    si: 'Ay, gracias, cariño. Esta noche te dejo la mesa como los chorros del oro.', no: 'Vale. Esta noche las migas te las dejo.', gift: { kind: 'iman', label: 'Bayeta amarilla doblada en forma de corazón (de Milagros)' },
  },
  {
    who: 'q-india', name: 'Priya Ramaswamy', voice: 'f', look: { skin: '#a8754f', hair: '#111', shirt: '#d84ea0', hairStyle: 'long', face: 'oval', earrings: true, glasses: 'square', outfit: 'collar', brows: 'flat' }, accent: ['en-IN', 'hi'],
    surname: 'Ramaswamy', given: 'Priya', nat: 'IND', born: '1990-12-01', place: ['Chennai', 'India'], num: 'Y-1180943-R', valid: '2029-12-01', addr: 'C/ Mayor, 77, 4º', since: '2024-02-02',
    inc: { company: 'Consultora tecnológica (teletrabajo)', role: 'Programadora sénior', amount: 1600, footer: 'Trabaja para una empresa de Múnich desde una mesa plegable de Valdemora.' },
    intro: ['Hello. Buenos días. Priya. Programadora. Trabajo en remoto para una empresa alemana desde aquí. El wifi del pueblo es mi mayor enemigo.', 'Gano bien, lo sé. Pero el casero me sube el alquiler cada vez que me ve con el portátil.'],
    q: [['sueldo', '¿Gana 1.600 euros?', 'Sí. Lo sé, es más que el límite. Vengo porque el casero dice que si me dan la ayuda, me baja el alquiler. No lo entiendo, pero él insiste.'], ['pueblo', '¿Por qué vive en Valdemora?', 'Por la tranquilidad. Y por el jamón. Mi madre en Chennai no lo entiende. Le mandé una foto de un jamón entero y me preguntó si era un arma.']],
    si: 'Thank you. Gracias. Le arreglo el ordenador de la ventanilla si quiere. Hace un ruido raro.', no: 'Okay. Lo esperaba. Mis números no engañan. Son mi trabajo.',
  },
  {
    who: 'q-nieto', name: 'Kevin Jesús Romero Molina', voice: 'm', look: { skin: '#e8b48f', hair: '#e0c27a', shirt: '#ff6b9a', hairStyle: 'quiff', face: 'oval', glasses: 'sun', outfit: 'tee', accessory: 'chain', brows: 'smug' },
    surname: 'Romero Molina', given: 'Kevin Jesús', nat: 'ESP', born: '2001-08-18', place: ['Valdemora'], num: '51223904-K', valid: '2033-08-18', addr: 'C/ del Molino, 18, bajo', since: '2026-01-15',
    inc: { company: 'Agencia de influencers (Londres)', kind: 'Certificado de ingresos', role: '«Estudiante» en Londres (ahora no)', amount: 200, footer: 'Ingresos reales: lo que le manda su abuela.' },
    intro: ['¿Qué pasa? Kevin. Acabo de volver de Londres. Estaba estudiando. Bueno, estaba en Londres.', 'Ahora vivo con mi abuela, la Encarna. Se ha empadronado conmigo. Digo, yo con ella.'],
    q: [['londres', '¿Qué estudiaba en Londres?', 'Marketing digital. Bueno, hacía fotos en una piscina para una agencia. Eso es marketing digital, ¿no? Mi abuela creía que era Medicina.'], ['abuela', '¿Su abuela le mandaba dinero?', 'La mitad de su pensión. Ahora que lo dice en alto… suena fatal. Le voy a devolver algo. Cuando sea famoso.']],
    si: 'Brutal. Esto se lo doy a mi abuela. Bueno, la mitad.', no: 'Vale, vale. Igual me pongo a trabajar. En algo de verdad. Mañana.',
  },
  {
    who: 'q-guinea', name: 'Fatoumata Camara Sylla', voice: 'f', look: { skin: '#3e2518', hair: '#0f0b09', shirt: '#e85a2a', hairStyle: 'wrap', accent: '#2f6b3a', face: 'round', earrings: true, hoops: true, outfit: 'apron', brows: 'flat' }, accent: ['fr-FR', 'fr'],
    surname: 'Camara Sylla', given: 'Fatoumata', nat: 'GIN', born: '1985-01-01', place: ['Conakri', 'Guinea'], num: 'Y-7740021-C', valid: '2028-09-30', addr: 'C/ Esperanza, 14 (Albergue)', since: '2024-06-20',
    inc: { company: 'Mercado municipal (puesto de trenzas)', kind: 'Declaración de ingresos', role: 'Peluquera de trenzas', amount: 520 },
    intro: ['Bonjour. Fatoumata. Hago trenzas en el mercado, los sábados. Tardo seis horas en una cabeza. Las niñas del pueblo vienen ahora también.', 'Mi fecha de nacimiento es «uno de enero». Como la de casi todos los de mi pueblo. Allí nadie apuntaba el día. Aquí todos lo preguntan.'],
    q: [['trenzas', '¿Cuánto cobra por unas trenzas?', 'Cuarenta euros. Seis horas. Haga la cuenta. Las señoras de aquí dicen que es caro. Luego van a la peluquería de la plaza y pagan cincuenta por un corte de veinte minutos.'], ['cumple', '¿De verdad nació el uno de enero?', 'Mi madre dice que nací en la estación de lluvias, un martes, cuando murió el jefe del pueblo. El funcionario puso uno de enero. Celebro los dos.']],
    si: 'Merci. Venga el sábado y le hago dos trenzas. Gratis. Le quedarán bien.', no: 'D\'accord. El sábado, en el mercado. Allí no piden papeles, piden trenzas.', gift: { kind: 'flores', label: 'Cuentas de colores para trenzas (de Fatoumata)' },
  },
  {
    who: 'q-barbero', name: 'Tomás Ugarte Peña', voice: 'm', look: { skin: '#e3b796', hair: '#e8e8e8', shirt: '#f4f1e6', hairStyle: 'slick', face: 'long', age: 2, beard: 'mustache', outfit: 'apron', brows: 'smug' },
    surname: 'Ugarte Peña', given: 'Tomás', nat: 'ESP', born: '1949-03-19', place: ['Valdemora'], num: '00266541-T', valid: '2099-01-01', addr: 'Pza. Mayor, 9, 1º (encima de la barbería)', since: '1949-04-01',
    inc: { company: 'Barbería Ugarte (fundada en 1921)', kind: 'Rendimientos de actividad', role: 'Barbero, tercera generación', amount: 670, footer: 'Ahora hay seis barberías «de diseño» en la calle. Cobran 25 € por lo que él hace por 9.' },
    intro: ['Buenos días. Tomás, el barbero de la plaza. Le corté el pelo a su abuelo. Y a su padre. A usted no, que se lo corta en uno de esos sitios con neones.', 'Me han subido el local. El dueño quiere poner una «barbería de concepto». Que es una barbería, pero con un perro salchicha en la puerta.'],
    q: [['barberia', '¿Cuánto lleva abierta la barbería?', 'Desde 1921. Mi abuelo afeitó a un ministro de la República. Mi padre, a un gobernador civil. Yo, al alcalde. Cada uno lo que le toca.'], ['secretos', '¿Le cuentan cosas los clientes?', 'Todas. Sé quién va a ganar las elecciones, quién engaña a quién y quién ha puesto el decreto de hoy. Pero un barbero no habla. Corta.']],
    si: 'Gracias, joven. Pásese un día. Navaja y toalla caliente. Como Dios manda.', no: 'Pues nada. Cerraré cuando cierre. Pero no hoy.', gift: { kind: 'postal', label: 'Foto en sepia de la Barbería Ugarte en 1921 (de Tomás)' },
  },
  {
    who: 'q-gemelas', name: 'Lorena Vidal Escrivá', voice: 'f', look: { skin: '#efc3a4', hair: '#2b2018', shirt: '#3c8a5a', hairStyle: 'long', face: 'oval', earrings: true, outfit: 'collar', brows: 'flat' },
    photo: { skin: '#efc3a4', hair: '#2b2018', shirt: '#3c8a5a', hairStyle: 'short', face: 'round', glasses: 'round', earrings: true },
    surname: 'Vidal Escrivá', given: 'Lorena', nat: 'ESP', born: '1990-07-07', place: ['Valdemora'], num: '48332190-L', valid: '2030-07-07', addr: 'C/ Rosal, 1, 1º', since: '2015-09-09',
    inc: { company: 'Supermercado del barrio', role: 'Cajera', amount: 760 },
    intro: ['Hola. Lorena. Bueno, en el DNI sale mi hermana. Somos gemelas. Casi idénticas. Ella con gafas y el pelo corto, pero casi.', 'Mi hermana ya cobró la ayuda la semana pasada. Con su DNI. Yo vengo con el suyo también, que el mío se lo comió el perro.'],
    q: [['foto', '¿La foto es suya?', 'Es de mi hermana. Pero somos iguales. Mire: si me pongo así, con la cara redonda… ¿Ve? Iguales. Bueno, más o menos.'], ['perro', '¿De verdad su perro se comió el DNI?', 'Se llama Toby. Se come todo lo plastificado. El carné de la biblioteca, dos tarjetas de crédito y el abono del autobús. Está fuerte como un toro.']],
    si: 'Gracias. Ahora mi hermana y yo vamos a celebrarlo. Con un DNI cada una, si me lo hacen.', no: 'Ya. Si es que no nos parecemos tanto. Nadie nos distingue menos los funcionarios.',
  },
  {
    who: 'q-apicultor', name: 'Anselmo Garrido Pons', voice: 'm', look: { skin: '#e3b796', hair: '#8f8a84', shirt: '#f4f1e6', hairStyle: 'short', face: 'round', age: 1, beard: 'full', outfit: 'patches', accessory: 'cap', accent: '#e0a21f', sunburn: true },
    surname: 'Garrido Pons', given: 'Anselmo', nat: 'ESP', born: '1966-05-20', place: ['Valdemora'], num: '30559112-A', valid: '2028-05-20', addr: 'Finca El Romeral, km 3', since: '1990-10-01',
    inc: { company: 'Miel El Romeral', kind: 'Rendimientos de actividad', role: 'Apicultor (40 colmenas)', amount: 590, footer: 'La miel china a 2 € el kilo le hace la competencia. Sus abejas cobran más.' },
    intro: ['Buenas. Anselmo. Apicultor. Tengo cuarenta colmenas. Bueno, treinta y ocho: dos se han ido a vivir al tejado del Ayuntamiento. Allí hay más flores, por lo visto.', 'Un concejal me pidió que quitara el enjambre. Le dije que las abejas tienen más derecho a estar allí que él. No me ha vuelto a saludar.'],
    q: [['abejas', '¿Le pican mucho?', 'Ya ni lo noto. Mi mujer dice que tengo la piel de cocodrilo. Me pican más los decretos.'], ['miel', '¿Vende bien la miel?', 'En el mercadillo, sí. En el supermercado venden la de fuera, que es más barata. No es miel, es jarabe con nostalgia.']],
    si: 'Gracias. Le traigo un tarro de miel de romero. De la de verdad, con abeja dentro, como certificado.', no: 'Vale. Me voy con las abejas. Ellas no hacen decretos, hacen miel.', gift: { kind: 'sol', label: 'Tarro pequeño de miel de romero (de Anselmo)' },
  },
  {
    who: 'q-cubano', name: 'Yoandri Pérez Valdés', voice: 'm', look: { skin: '#8a5a3c', hair: '#111', shirt: '#f4f1e6', hairStyle: 'short', face: 'oval', outfit: 'pijo', accent: '#2f5d7a', brows: 'smug', accessory: 'chain' }, accent: ['es-CU', 'es-US', 'es-419'],
    surname: 'Pérez Valdés', given: 'Yoandri', nat: 'CUB', born: '1987-10-10', place: ['Santiago de Cuba', 'Cuba'], num: 'Y-5590023-P', valid: '2028-10-10', addr: 'C/ Luna, 30, 2º', since: '2022-01-01',
    inc: { company: 'Academia de baile Sabor', role: 'Profesor de salsa', amount: 730, footer: 'Sus alumnas tienen una media de 68 años. Bailan mejor que muchos de veinte.' },
    intro: ['¡Buenas, mi hermano! Yoandri. Doy clases de salsa en la academia. Mis alumnas son las señoras del pueblo. Me tienen frito.', 'Doña Paquita, la del tercero, viene todos los martes. Baila mejor que yo. Pero no se lo digas.'],
    q: [['salsa', '¿Sus alumnas bailan bien?', '¡Mejor que en La Habana, mi hermano! Bueno, casi. Doña Remedios tiene ochenta y dos años y hace giros que yo no hago. Luego se toma una pastilla, pero los hace.'], ['cuba', '¿Echa de menos Cuba?', 'A mi madre y el mar. Lo demás… Aquí tengo agua caliente. Allá tenía música. Ojalá se pudiera tener las dos cosas.']],
    si: '¡Qué bueno, mi hermano! Venga el martes a clase. Le enseño un paso.', no: 'Tranquilo, mi hermano. La vida es un baile. A veces te pisan.', gift: { kind: 'foto', label: 'Foto del grupo de salsa de los martes (de Yoandri)' },
  },
  {
    who: 'q-bibliotecaria', name: 'Remedios Lafuente Oliva', voice: 'f', look: { skin: '#efc6a8', hair: '#5a4a3a', shirt: '#7a5a3a', hairStyle: 'bun', face: 'long', age: 1, glasses: 'square', outfit: 'cardigan', accent: '#dcd6c8', brows: 'flat' },
    surname: 'Lafuente Oliva', given: 'Remedios', nat: 'ESP', born: '1972-04-23', place: ['Valdemora'], num: '30663201-R', valid: '2029-04-23', addr: 'C/ Cervantes, 1, 2º', since: '1998-04-23',
    inc: { company: 'Biblioteca municipal (contrato temporal desde 2003)', role: 'Bibliotecaria', amount: 810, footer: 'Veintitrés años con contrato temporal. Récord del Ayuntamiento.' },
    intro: ['Buenos días. Remedios, la de la biblioteca. Silencio, por favor. Perdón, costumbre.', 'Llevo veintitrés años con contrato temporal. Cada año me renuevan en diciembre. Cada diciembre no duermo.'],
    q: [['biblioteca', '¿Quién va a la biblioteca?', 'Los jubilados a leer el periódico gratis, los chavales a por el wifi y un señor que viene cada día a leer el mismo libro. Va por la página 40. Hace tres años.'], ['libro', '¿Me recomienda un libro?', 'Para usted, «El proceso», de Kafka. Va de un señor y una administración que no entiende nadie. Le va a sonar.']],
    si: 'Gracias. Le reservo el Kafka. Tiene quince días. Sin multa, que soy yo.', no: 'Vale. Le pongo una multa de retraso. Es broma. O no.', gift: { kind: 'marcapaginas', label: 'Ficha de préstamo de «El proceso» (de Remedios)' },
  },
];

const A = (s: Spec): Applicant => ({ id: s.who, name: s.name, household: `h-${s.who}`, address: `c4-${s.who}`, voice: s.voice, look: s.look, accent: s.accent });

export const CAMEO4_ADDRESSES: Record<string, { id: string; label: string }> = Object.fromEntries(S.map((s) => [`c4-${s.who}`, { id: `c4-${s.who}`, label: s.addr }]));
export const CAMEO4_APPLICANTS: Record<string, Applicant> = Object.fromEntries(S.map((s) => [s.who, A(s)]));

export const CAMEO4_DOCS: DocDef[] = S.flatMap((s) => {
  const holder = `${s.given} ${s.surname}`;
  const out: DocDef[] = [
    idCard({ id: `${s.who}-id`, surname: s.surname, name: s.given, sex: s.voice === 'f' ? 'F' : 'M', nationality: s.nat, born: s.born, birthplace: bp(s.place[0], s.place[1]), number: s.num, validUntil: s.valid, address: s.addr, photo: s.photo, flaw: s.photo ? 'La foto del documento de identidad no es de la persona que tiene delante.' : undefined }),
    payslip({ id: `${s.who}-ing`, kind: s.inc.kind, company: s.inc.company, holder, dni: s.inc.dni ?? s.num, role: s.inc.role, amount: s.inc.amount, tipex: s.inc.tipex, footer: s.inc.footer }),
    padron({ id: `${s.who}-pad`, holder, dni: s.num, address: s.addr, since: s.since }),
  ];
  if (s.evict) out.push(eviction(`${s.who}-des`, holder, s.addr, s.evict));
  if (s.bribe) out.push(envelope(`${s.who}-sobre`, ...s.bribe));
  return out;
});

export const CAMEO4_APPOINTMENTS: Appointment[] = S.map((s) => ({
  id: `c-${s.who}`, day: 0, applicant: s.who,
  variants: [{
    when: { kind: 'always' }, mode: 'application', intro: s.intro,
    docs: [`${s.who}-id`, `${s.who}-ing`, `${s.who}-pad`, ...(s.evict ? [`${s.who}-des`] : []), ...(s.bribe ? [`${s.who}-sobre`] : [])],
    questions: s.q.map(([id, ask, answer]) => ({ id, ask, answer })),
    onStamp: { SI: s.si, NO: s.no, PROV: 'Gracias. Mañana le traigo lo que falta.' },
    gift: s.gift,
  }],
}));
