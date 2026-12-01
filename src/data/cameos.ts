// Los colegas: cuatro personajes fijos que aparecen cada partida en un día al
// azar de la campaña (lo decide la semilla). El motor los juzga igual que a
// todo el mundo: según el decreto del día, cobran o no.
import type { Applicant, Appointment, DocDef } from '../engine/types';
import { bp, envelope, idCard, padron, payslip } from './docs';

export const CAMEO_APPLICANTS: Record<string, Applicant> = {
  edgar: {
    id: 'edgar', name: 'Edgar Folla Simarro', household: 'h-folla', address: 'c-bar-paco', voice: 'm',
    look: { skin: '#e8b48f', hair: '#3b2a1c', shirt: '#5a2a2a', hairStyle: 'curly', face: 'round', tired: true, beard: 'stubble', brows: 'worried', outfit: 'hoodie', sunburn: true },
  },
  felipe: {
    id: 'felipe', name: 'Felipe Augusto Firatel Ribas', household: 'h-firatel', address: 'av-constitucion-1', voice: 'm', accent: ['pt-BR', 'pt'],
    look: { skin: '#c99a73', hair: '#1d1612', shirt: '#26324a', hairStyle: 'slick', face: 'square', brows: 'smug', outfit: 'tie', accent: '#2f8f4a', accessory: 'pin', beard: 'stubble' },
  },
  andreu: {
    id: 'andreu', name: 'Andreu Planella Calderó', household: 'h-planella', address: 'c-pou-6', voice: 'm',
    look: { skin: '#f0c7a6', hair: '#5a4a3a', shirt: '#2a2a3a', hairStyle: 'short', face: 'long', tired: true, brows: 'worried', outfit: 'hoodie', accessory: 'headphones', glasses: 'square' },
  },
  alejandro: {
    id: 'alejandro', name: 'Alejandro Moyano Sainthuile', household: 'h-moyano', address: 'c-nueva-13', voice: 'm',
    look: { skin: '#eac2a3', hair: '#2b2018', shirt: '#2f5d7a', hairStyle: 'quiff', face: 'oval', tired: true, eyes: '#4b6b3a', outfit: 'hoodie', accessory: 'headphones' },
  },
};

export const CAMEO_ADDRESSES = {
  'c-bar-paco': { id: 'c-bar-paco', label: 'C/ Real, 40, 1º (encima del Bar Paco)' },
  'av-constitucion-1': { id: 'av-constitucion-1', label: 'Av. de la Constitución, 1, ático' },
  'c-pou-6': { id: 'c-pou-6', label: 'C/ del Pozo, 6, 3º 2ª' },
  'c-nueva-13': { id: 'c-nueva-13', label: 'C/ Nueva, 13, 2º B' },
};

export const CAMEO_DOCS: DocDef[] = [
  // ---------------------------------------------------------------- Edgar: borracho vividor
  idCard({ id: 'edgar-dni', surname: 'Folla Simarro', name: 'Edgar', sex: 'M', nationality: 'ESP', born: '1996-07-14', birthplace: bp('Valdemora'), number: '48120933-P', validUntil: '2029-07-14', address: 'C/ Real, 40, 1º' }),
  payslip({ id: 'edgar-paro', kind: 'Prestación por desempleo', company: 'SEPE', holder: 'Edgar Folla Simarro', dni: '48120933-P', amount: 520, footer: 'Huele a cerveza. Hay un cerco de vaso justo encima del importe.' }),
  padron({ id: 'edgar-padron', holder: 'Edgar Folla Simarro', dni: '48120933-P', address: 'C/ Real, 40, 1º (encima del Bar Paco)', since: '2019-02-11', footer: 'Dirección de contacto alternativa: «el Bar Paco, la barra del fondo».' }),

  // ---------------------------------------------------------------- Felipe: brasileño de origen, español, político
  idCard({ id: 'felipe-dni', surname: 'Firatel Ribas', name: 'Felipe Augusto', sex: 'M', nationality: 'ESP', born: '1987-03-22', birthplace: bp('São Paulo', 'Brasil'), number: '51009387-F', validUntil: '2031-03-22', address: 'Av. de la Constitución, 1, ático' }),
  payslip({ id: 'felipe-nomina', company: 'Ayuntamiento de Valdemora', holder: 'Felipe Augusto Firatel Ribas', dni: '51009387-F', role: 'Concejal liberado (dietas aparte)', amount: 2140, footer: 'Las dietas no vienen en la nómina. «Son gastos de representación», escrito a boli.' }),
  padron({ id: 'felipe-padron', holder: 'Felipe Augusto Firatel Ribas', dni: '51009387-F', address: 'Av. de la Constitución, 1, ático', since: '2011-09-01' }),
  {
    id: 'felipe-carta', type: 'carta', title: 'CARTA DEL CONCEJAL (a sí mismo)',
    lines: [['', 'Estimado funcionario:'], ['', 'Como concejal, quiero demostrar que esta ayuda la puede pedir cualquiera. Incluso yo. Sobre todo yo.'], ['Firma', 'Felipe Augusto Firatel Ribas, Concejal de Transparencia']],
    footer: 'Membrete del partido. No acredita nada, pero tiene un logo muy bonito.',
  },

  // ---------------------------------------------------------------- Andreu: ludópata de las cajas del Counter
  idCard({ id: 'andreu-dni', surname: 'Planella Calderó', name: 'Andreu', sex: 'M', nationality: 'ESP', born: '1999-11-02', birthplace: bp('Girona'), number: '41277650-L', validUntil: '2030-11-02', address: 'C/ del Pozo, 6, 3º 2ª' }),
  payslip({ id: 'andreu-skins', kind: 'Certificado de ingresos', company: 'Venta de skins (mercado de Steam)', holder: 'Andreu Planella Calderó', dni: '41277650-L', role: 'Inversor en cajas del Counter', amount: 610, footer: 'Ingresos de febrero. En enero: -1.300 €. «Estaba en racha mala», a lápiz.' }),
  padron({ id: 'andreu-padron', holder: 'Andreu Planella Calderó', dni: '41277650-L', address: 'C/ del Pozo, 6, 3º 2ª', since: '2024-10-15' }),
  envelope('andreu-sobre', 50, true, '«Una navaja Karambit Fade del Counter, en papel. Vale 900 € en el mercado. Te juro que es buena.»'),

  // ---------------------------------------------------------------- Alejandro: madre belga, videojuegos y tragaperras
  idCard({ id: 'alejandro-dni', surname: 'Moyano Sainthuile', name: 'Alejandro', sex: 'M', nationality: 'ESP', born: '2002-05-09', birthplace: bp('Valdemora'), number: '47732108-S', validUntil: '2031-05-09', address: 'C/ Nueva, 13, 2º B' }),
  payslip({ id: 'alejandro-nomina', company: 'Tienda de videojuegos Level Up', holder: 'Alejandro Moyano Sainthuile', dni: '47732108-S', role: 'Dependiente (media jornada)', amount: 690, footer: 'Le pagan una parte en tarjetas regalo. Las ha gastado todas en la tienda.' }),
  padron({ id: 'alejandro-padron', holder: 'Alejandro Moyano Sainthuile', dni: '47732108-S', address: 'C/ Nueva, 13, 2º B', since: '2023-06-01' }),
  {
    id: 'alejandro-tique', type: 'resguardo', title: 'Tique · Máquina tragaperras «Bar El Casino»',
    lines: [['Máquina', 'Cleopatra Gold'], ['Jugado', '150,00 €'], ['Premio', '0,00 €'], ['Estado', '«Ya le toca»']],
    footer: 'Al dorso, a boli: «mañana la reviento».',
  },
];

/** Las citas; el día lo pone la semilla al empezar la partida (ver gen.ts). */
export const CAMEO_APPOINTMENTS: Appointment[] = [
  {
    id: 'c-edgar', day: 0, applicant: 'edgar',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Buenaaas… ¡hip! Perdone, es que vengo del bar. Bueno, vengo siempre del bar. Vivo encima.', 'Vengo por lo del alquiler, que el Paco ya no me fía y el casero tampoco. Son primos, los dos igual de rácanos.'],
      docs: ['edgar-dni', 'edgar-paro', 'edgar-padron'],
      questions: [
        { id: 'trabajo', ask: '¿Ha buscado trabajo?', answer: 'Buscar, busco. Lo que pasa es que el trabajo no me encuentra a mí. ¡Hip! Ayer estuve de camarero tres horas. En el otro lado de la barra, eso sí.' },
        { id: 'ayuda', ask: '¿En qué se gastaría la ayuda?', answer: 'En el alquiler, hombre, por quién me toma. Y si sobra algo… una ronda para los de la cola, que se lo merecen. ¡Hip!' },
      ],
      onStamp: { SI: '¡Esto hay que celebrarlo! ¿Se viene al Paco? Invito yo. Bueno, invita usted, técnicamente.', NO: 'Pues nada. Me voy a ahogar las penas. Abajo, en el Paco. Si me necesita, ya sabe dónde estoy. Siempre.' },
      gift: { kind: 'chapa', label: 'Chapa de cerveza del Bar Paco (de Edgar)' },
    }],
  },
  {
    id: 'c-felipe', day: 0, applicant: 'felipe',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Bom dia, meu amigo. Felipe Augusto Firatel Ribas, concejal de Transparencia. Nací en São Paulo, pero soy más español que el jamón: tengo DNI, escaño y hasta un tío en la Guardia Civil.', 'Vengo a pedir la ayuda para dar ejemplo. Si la pido yo, la puede pedir cualquiera. Y si me la dan, mejor ejemplo todavía.'],
      docs: ['felipe-dni', 'felipe-nomina', 'felipe-padron', 'felipe-carta'],
      questions: [
        { id: 'dietas', ask: '¿Y las dietas?', answer: 'Las dietas no son ingresos, son… dietas. Como su nombre indica, para comer. Yo como mucho, pero por el pueblo. Obrigado por preguntar.' },
        { id: 'voto', ask: '¿A quién vota usted?', answer: 'A mí mismo, como todo buen político. Y en las generales, al que me ponga en la lista. Es la democracia, meu amigo: unos votan y otros salimos.' },
      ],
      onStamp: { SI: 'Perfeito. Mañana lo anuncio en rueda de prensa: «el sistema funciona». Y le pongo en la foto, si quiere.', NO: '¿A mí? ¿Al concejal? Esto lo llevo al pleno. Y al periódico. Y a mi tío, el de la Guardia Civil.' },
      gift: { kind: 'chapa-politica', label: 'Chapa «Vota Felipe» (de Felipe Augusto)' },
    }],
  },
  {
    id: 'c-andreu', day: 0, applicant: 'andreu',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Bon dia. Andreu Planella. Mire, nen, le voy a ser sincero: lo he invertido todo en cajas del Counter.', 'Me tocó una AWP Asiimov y la vendí para abrir más cajas. Ahora tengo una pegatina de un pollo. Vale tres céntimos. Pero sentimentalmente, mucho más.'],
      docs: ['andreu-dni', 'andreu-skins', 'andreu-padron', 'andreu-sobre'],
      questions: [
        { id: 'enero', ask: '¿Qué pasó en enero?', answer: 'Racha mala, home. Abrí doscientas cajas seguidas. La doscientas una era la buena, lo sé. Pero me quedé sin saldo. Collons.' },
        { id: 'sobre', ask: '¿Qué es este sobre?', answer: 'Una Karambit Fade, en código. Bueno, una foto de una Karambit Fade. Bueno, la tenía un amigo. Vale mucho, de verdad.' },
      ],
      onStamp: { SI: '¡Visca! Con esto abro… digo, pago el alquiler. Pago el alquiler. Y si sobra, una cajita. Una.', NO: 'Vale, vale. Pues me voy a casa a abrir una caja, a ver si cambia la suerte. Collons.' },
      gift: { kind: 'skin', label: 'Pegatina de un pollo del Counter (de Andreu)' },
    }],
  },
  {
    id: 'c-alejandro', day: 0, applicant: 'alejandro',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Hola. Alejandro Moyano Sainthuile. Sain-tui-le. Mi madre es belga; mi padre, de aquí. Por eso como gofres con chorizo, une fois.', 'Trabajo en una tienda de videojuegos y por las tardes juego. Y por las noches, la tragaperras del Casino, que la Cleopatra ya me debe una.'],
      docs: ['alejandro-dni', 'alejandro-nomina', 'alejandro-padron', 'alejandro-tique'],
      questions: [
        { id: 'tragaperras', ask: '¿Cuánto se ha jugado este mes?', answer: 'Jugado no, invertido. Ciento cincuenta. Pero la máquina ya está caliente, se nota por las lucecitas. La próxima es mía, seguro.' },
        { id: 'belga', ask: '¿Su madre es belga?', answer: 'De Lieja. Dice que en Bélgica estas cosas son más fáciles: allí la ventanilla tiene patatas fritas. Aquí tiene usted. Que también está bien, eh.' },
      ],
      onStamp: { SI: 'GG, gracias. Esto va al alquiler. Bueno, el 90 %. El 10 % a la Cleopatra, que está a punto.', NO: 'F. Pues nada, a farmear horas en la tienda. Y luego a la Cleopatra, que hoy sí.' },
      gift: { kind: 'ficha', label: 'Ficha de la tragaperras «Cleopatra» (de Alejandro)' },
    }],
  },
];
