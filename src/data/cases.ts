// Solicitantes, documentos, días y citas de la demo. Aquí no hay respuestas
// correctas: el motor (src/engine/rules.ts) las deduce de los hechos que
// aportan los documentos y del decreto vigente.
import type { AddressInfo, Applicant, Appointment, DaySetup, DocDef } from '../engine/types';

export const ADDRESSES: Record<string, AddressInfo> = {
  'c-sauce-7': { id: 'c-sauce-7', label: 'C/ del Sauce, 7, 3º B' },
  'c-alfareros-22': { id: 'c-alfareros-22', label: 'C/ Alfareros, 22, bajo' },
  'c-hornos-5': { id: 'c-hornos-5', label: 'C/ Hornos, 5, 1º' },
  'pz-concordia-2': { id: 'pz-concordia-2', label: 'Pza. Concordia, 2, 4º A' },
  'c-mayor-31': { id: 'c-mayor-31', label: 'C/ Mayor, 31, ático' },
  'c-tinte-9': { id: 'c-tinte-9', label: 'C/ del Tinte, 9, 2º' },
  'c-esperanza-14': { id: 'c-esperanza-14', label: 'C/ Esperanza, 14 (Albergue La Esperanza)' },
  'av-progreso-3': { id: 'av-progreso-3', label: 'Av. del Progreso, 3' },
  'c-olmo-1': { id: 'c-olmo-1', label: 'C/ Olmo, 1' },
  'c-iglesia-2': { id: 'c-iglesia-2', label: 'C/ de la Iglesia, 2, 1º (de toda la vida)' },
  'c-rosal-4': { id: 'c-rosal-4', label: 'C/ Rosal, 4, 2º D' },
  'c-luna-8': { id: 'c-luna-8', label: 'C/ Luna, 8, 5º (casa de su madre)' },
};

export const APPLICANTS: Record<string, Applicant> = {
  nora: { id: 'nora', name: 'Nora Villacís Andrade', household: 'h-villacis', address: 'c-sauce-7', look: { skin: '#c99a73', hair: '#1d1612', shirt: '#7b4a6b', hairStyle: 'long', face: 'oval', tired: true, brows: 'worried', earrings: true, outfit: 'collar' } },
  samir: { id: 'samir', name: 'Samir El Idrissi', household: 'h-elidrissi', address: 'c-alfareros-22', look: { skin: '#b5835e', hair: '#16110e', shirt: '#3c4148', hairStyle: 'short', face: 'long', beard: 'stubble', outfit: 'vest', accessory: 'headphones' } },
  paquita: { id: 'paquita', name: 'Francisca «Paquita» Robles Moya', household: 'h-robles', address: 'c-iglesia-2', look: { skin: '#efc6a8', hair: '#c9c4cf', shirt: '#6a3d5c', hairStyle: 'perm', face: 'round', age: 2, brows: 'smug', browColor: '#8c8478', glasses: 'round', earrings: true, outfit: 'cardigan', accent: '#f0e6d6', accessory: 'pearls' } },
  rodrigo: { id: 'rodrigo', name: 'Rodrigo Pellicer Mas', household: 'h-pellicer', address: 'c-hornos-5', look: { skin: '#e3b796', hair: '#5a4a3a', shirt: '#8a8a4a', hairStyle: 'bald', face: 'square', age: 1, brows: 'smug', beard: 'mustache', outfit: 'collar' } },
  ines: { id: 'ines', name: 'Inés Calvo Prieto', household: 'h-calvo', address: 'pz-concordia-2', look: { skin: '#eac2a3', hair: '#8b5a2b', shirt: '#4d7a55', hairStyle: 'bun', glasses: 'round', eyes: '#4b6b3a', outfit: 'cardigan', accent: '#f4efe2' } },
  lucia: { id: 'lucia', name: 'Lucía Herrán Gil', household: 'h-herran', address: 'c-mayor-31', look: { skin: '#e6b897', hair: '#a8432a', shirt: '#5f8fb0', hairStyle: 'curly', tired: true, brows: 'worried', eyes: '#3d6a7a', outfit: 'scrubs' } },
  ivan: { id: 'ivan', name: 'Iván Saornil Ruiz', household: 'h-saornil', address: 'c-tinte-9', look: { skin: '#dcae8c', hair: '#2b2b2b', shirt: '#444c66', hairStyle: 'short', face: 'round', beard: 'stubble', outfit: 'hoodie', accessory: 'headphones' } },
  fatima: { id: 'fatima', name: 'Fátima Benali Ortiz', household: 'h-benali', address: 'c-rosal-4', look: { skin: '#c8956c', hair: '#21150f', shirt: '#d9822b', hairStyle: 'ponytail', face: 'oval', earrings: true, eyes: '#4a2f1c', outfit: 'apron' } },
  dario: { id: 'dario', name: 'Darío Fuentes Roca', household: 'h-fuentes', address: 'c-luna-8', look: { skin: '#f0c7a6', hair: '#c8a15a', shirt: '#1f1f24', hairStyle: 'quiff', face: 'long', brows: 'smug', eyes: '#5f86a8', outfit: 'hoodie', accessory: 'phone' } },
  awa: { id: 'awa', name: 'Awa Ndiaye Sarr', household: 'h-ndiaye', address: 'c-esperanza-14', look: { skin: '#6b4430', hair: '#0f0b09', shirt: '#2f6b5a', hairStyle: 'wrap', accent: '#d8a21f', face: 'long', earrings: true, outfit: 'apron' } },
  mateo: { id: 'mateo', name: 'Mateo Garrido Leal', household: 'h-garrido', address: 'av-progreso-3', look: { skin: '#d9a982', hair: '#3b2a1c', shirt: '#4a5a6e', hairStyle: 'curly', face: 'square', beard: 'full', outfit: 'tee' } },
  ortega: { id: 'ortega', name: 'Ramón Ortega Vidal', household: 'h-ortega', address: 'av-progreso-3', look: { skin: '#e8b48f', hair: '#8f8a84', shirt: '#2c4a3a', hairStyle: 'short', face: 'square', age: 2, brows: 'smug', beard: 'mustache', outfit: 'collar', accessory: 'pin' } },
  presidente: { id: 'presidente', name: 'Ernesto Bellido Sanz', household: 'h-bellido', address: 'av-progreso-3', look: { skin: '#efc3a4', hair: '#cfcfcf', shirt: '#26324a', hairStyle: 'bald', face: 'round', age: 2, brows: 'smug', browColor: '#9a9a9a', glasses: 'square', beard: 'mustache', outfit: 'tie', accent: '#8b1e1e', accessory: 'pin' } },
};

// Fechas de juego: martes 3, miércoles 4 y jueves 5 de marzo de 2026.
export const DAYS: Record<number, DaySetup> = {
  1: {
    day: 1,
    date: '2026-03-03',
    dateLabel: 'Martes, 3 de marzo',
    decree: 'D01',
    deskDocs: ['nota-asoc-1'],
    morning: [
      'Primer día en la ventanilla 4. La 3 lleva cerrada desde 2019 «por reorganización».',
      'Tiene un sello, un libro de decretos, una firma personal al día y un fluorescente que parpadea en morse.',
    ],
  },
  2: {
    day: 2,
    date: '2026-03-04',
    dateLabel: 'Miércoles, 4 de marzo',
    decree: 'D02',
    deskDocs: ['nota-asoc-2'],
    morning: ['Ha llegado el Decreto 02. Huele a fotocopiadora caliente.', 'Alguien ha dejado un post-it en su silla: «¿Ya ha leído lo de los doce meses?».'],
  },
  3: {
    day: 3,
    date: '2026-03-05',
    dateLabel: 'Jueves, 5 de marzo',
    decree: 'D03',
    deskDocs: ['registro-dia3', 'listado-municipal'],
    addressRegistry: {
      'c-esperanza-14': ['h-ndiaye', 'h-camara', 'h-ruiz-ortiz'],
      'av-progreso-3': ['h-garrido', 'h-bellido', 'h-ortega'],
      'c-mayor-31': ['h-herran'],
      'c-olmo-1': ['h-prats', 'h-lozano'],
    },
    morning: ['Hoy entra en vigor el Plan Antifraude Vecinal.', 'Le han dado un registro de domicilios del día. Le han dicho que no lo pierda. Le han dicho que es el único.'],
  },
};

export const DOCS: Record<string, DocDef> = {
  // ---------------------------------------------------------------- mesa
  'nota-asoc-1': {
    id: 'nota-asoc-1', type: 'nota', title: 'Nota · Asociación Vecinal «El Progreso»',
    lines: [['', 'Estimado/a funcionario/a:'], ['', 'Felicidades por su primer día. Recuerde: cada euro que no da es un euro que no se defrauda.'], ['', 'Atentamente, E. Bellido, Presidente.']],
    footer: 'Plan Antifraude Vecinal · Fase 1',
  },
  'nota-asoc-2': {
    id: 'nota-asoc-2', type: 'nota', title: 'Nota · Asociación Vecinal «El Progreso»',
    lines: [['', 'Ayer la cola bajó un 12 %. ¡El plan funciona!'], ['', 'Mañana entra en vigor la fase 2. Pasaré a saludar personalmente.'], ['', 'E. Bellido, Presidente (y vecino ejemplar).']],
    footer: 'P.D.: No hace falta que me dé las gracias. Pero puede.',
  },
  'registro-dia3': {
    id: 'registro-dia3', type: 'registro', title: 'Registro de solicitudes por domicilio · 05/03',
    lines: [
      ['C/ Esperanza, 14', '3 hogares'],
      ['Av. del Progreso, 3', '3 hogares'],
      ['C/ Olmo, 1', '2 hogares'],
      ['C/ Mayor, 31', '1 hogar'],
      ['Resto de domicilios', '1 hogar'],
    ],
    footer: 'Recuento cerrado a las 08:00. Válido para todo el turno.',
  },
  'listado-municipal': {
    id: 'listado-municipal', type: 'listado', title: 'Listado municipal de alojamientos · 2026',
    lines: [['Alojamiento', 'Dirección'], ['Albergue La Esperanza', 'C/ Esperanza, 14'], ['Residencia Los Tilos', 'C/ Tilos, 40'], ['Viviendas puente', 'C/ Alcázar, 2']],
    footer: 'Concejalía de Servicios Sociales · Sello en tinta morada',
    facts: { municipalHousing: 'c-esperanza-14' },
  },

  // ---------------------------------------------------------------- Nora
  'nora-nie': {
    id: 'nora-nie', type: 'dni', title: 'NIE · Tarjeta de residencia',
    lines: [['Titular', 'VILLACÍS ANDRADE, NORA'], ['NIE', 'X-4127783-L'], ['Nacimiento', 'Quito (Ecuador), 12/05/1988'], ['Domicilio', 'C/ del Sauce, 7, 3º B']],
    facts: { birthplace: { place: 'Quito (Ecuador)', foreign: true }, dni: 'X4127783L', address: 'c-sauce-7' },
  },
  'nora-nomina': {
    id: 'nora-nomina', type: 'nomina', title: 'Nómina · Limpiezas Brillo Total S.L.',
    lines: [['Trabajadora', 'Nora Villacís Andrade'], ['Periodo', 'Febrero 2026'], ['Jornada', 'Parcial (25 h)'], ['Líquido a percibir', '740,00 €']],
    facts: { income: 740 },
  },
  'nora-desahucio': {
    id: 'nora-desahucio', type: 'desahucio', title: 'Juzgado de 1ª Instancia nº 3 · Aviso de lanzamiento',
    lines: [['Demandada', 'Nora Villacís Andrade'], ['Inmueble', 'C/ del Sauce, 7, 3º B'], ['Fecha prevista', '12/03/2026, 10:00 h']],
    footer: 'Se ruega puntualidad.',
    facts: { eviction: true },
  },
  'nora-resguardo': {
    id: 'nora-resguardo', type: 'resguardo', title: 'Resguardo · Solicitud de certificado de padrón',
    lines: [['Solicitante', 'Nora Villacís Andrade'], ['Fecha de solicitud', '02/03/2026'], ['Entrega estimada', '04/03/2026']],
    footer: 'Este resguardo NO acredita empadronamiento.',
  },
  'nora-padron': {
    id: 'nora-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Nora Villacís Andrade'], ['Domicilio', 'C/ del Sauce, 7, 3º B'], ['Alta en el padrón', '01/06/2025']],
    footer: 'Expedido el 04/03/2026',
    facts: { padronSince: '2025-06-01' },
  },

  // ---------------------------------------------------------------- Samir
  'samir-nie': {
    id: 'samir-nie', type: 'dni', title: 'NIE · Tarjeta de residencia',
    lines: [['Titular', 'EL IDRISSI, SAMIR'], ['NIE', 'Y-2290114-M'], ['Domicilio', 'C/ Alfareros, 22, bajo']],
    facts: { dni: 'Y2290114M', address: 'c-alfareros-22' },
  },
  'samir-ficha': {
    id: 'samir-ficha', type: 'ficha', title: 'Ficha del solicitante · Exp. 2026/0412',
    lines: [['Nombre', 'Samir El Idrissi'], ['Lugar de nacimiento', 'Casablanca (Marruecos)'], ['Teléfono', '6** *** 018'], ['Observaciones', '—']],
    facts: { birthplace: { place: 'Casablanca (Marruecos)', foreign: true } },
  },
  'samir-nomina': {
    id: 'samir-nomina', type: 'nomina', title: 'Certificado de ingresos · Plataforma de reparto',
    lines: [['Repartidor', 'Samir El Idrissi'], ['Mes', 'Febrero 2026'], ['Pedidos', '612'], ['Ingresos netos', '780,00 €']],
    facts: { income: 780 },
  },
  'samir-padron': {
    id: 'samir-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Samir El Idrissi'], ['Domicilio', 'C/ Alfareros, 22, bajo'], ['Alta en el padrón', '01/07/2025']],
    footer: 'Expedido el 27/02/2026',
    facts: { padronSince: '2025-07-01' },
  },
  'samir-familia': {
    id: 'samir-familia', type: 'familia', title: 'Libro de familia · Hoja de inscripción',
    lines: [['Hija', 'Yasmina El Idrissi'], ['Nacimiento', '14/09/2020'], ['Progenitor', 'Samir El Idrissi'], ['Convivencia', 'Acreditada (C/ Alfareros, 22)']],
    footer: 'Dibujo de un gato en el margen. No es oficial.',
    facts: { minor: true },
  },

  // ---------------------------------------------------------------- Paquita
  'paquita-dni': {
    id: 'paquita-dni', type: 'dni', title: 'DNI',
    lines: [['Apellidos', 'ROBLES MOYA'], ['Nombre', 'FRANCISCA'], ['DNI', '00734521-K'], ['Nacimiento', 'aquí, 14/02/1952'], ['Domicilio', 'C/ de la Iglesia, 2, 1º']],
    facts: { birthplace: { place: 'el municipio', foreign: false }, dni: '00734521K', address: 'c-iglesia-2' },
  },
  'paquita-pension': {
    id: 'paquita-pension', type: 'nomina', title: 'Certificado de pensión · Viudedad',
    lines: [['Pensionista', 'Francisca Robles Moya'], ['Periodo', 'Febrero 2026'], ['Importe mensual', '610,00 €']],
    footer: 'Escrito a lápiz: «y lo que me da mi sobrino de Alemania (no cuenta, es familia)».',
    facts: { income: 610 },
  },
  'paquita-padron': {
    id: 'paquita-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Francisca Robles Moya'], ['Domicilio', 'C/ de la Iglesia, 2, 1º'], ['Alta en el padrón', '01/05/1975']],
    footer: 'Huele a colonia de lavanda.',
    facts: { padronSince: '1975-05-01' },
  },

  // ---------------------------------------------------------------- Rodrigo
  'rodrigo-dni': {
    id: 'rodrigo-dni', type: 'dni', title: 'DNI',
    lines: [['Apellidos', 'PELLICER MAS'], ['Nombre', 'RODRIGO'], ['DNI', '29384756-T'], ['Nacimiento', 'Zaragoza, 03/11/1979']],
    facts: { birthplace: { place: 'Zaragoza', foreign: false }, dni: '29384756T', address: 'c-hornos-5' },
  },
  'rodrigo-nomina': {
    id: 'rodrigo-nomina', type: 'nomina', title: 'Nómina · Almacenes Pellicer (sin relación)',
    lines: [['Trabajador', 'Rodrigo Pellicer Mas'], ['Periodo', 'Febrero 2026'], ['Líquido a percibir', '900,00 €']],
    footer: 'Alguien ha intentado borrar un cero con típex. Sin éxito.',
    facts: { income: 900 },
  },
  'rodrigo-padron': {
    id: 'rodrigo-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Rodrigo Pellicer Mas'], ['Domicilio', 'C/ Hornos, 5, 1º'], ['Alta en el padrón', '15/04/2014']],
    facts: { padronSince: '2014-04-15' },
  },

  // ---------------------------------------------------------------- Inés
  'ines-dni': {
    id: 'ines-dni', type: 'dni', title: 'DNI',
    lines: [['Apellidos', 'CALVO PRIETO'], ['Nombre', 'INÉS'], ['DNI', '71922045-B'], ['Nacimiento', 'Soria, 21/02/1994']],
    facts: { birthplace: { place: 'Soria', foreign: false }, dni: '71922045B', address: 'pz-concordia-2' },
  },
  'ines-nomina': {
    id: 'ines-nomina', type: 'nomina', title: 'Nómina · Biblioteca Municipal (interina)',
    lines: [['Trabajadora', 'Inés Calvo Prieto'], ['Periodo', 'Febrero 2026'], ['Líquido a percibir', '810,00 €']],
    facts: { income: 810 },
  },
  'ines-padron': {
    id: 'ines-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Inés Calvo Prieto'], ['Domicilio', 'Pza. Concordia, 2, 4º A'], ['Alta en el padrón', '09/01/2023']],
    facts: { padronSince: '2023-01-09' },
  },
  'ines-aviso': {
    id: 'ines-aviso', type: 'aviso', title: '⚠ AVISO DEL SISTEMA',
    lines: [['Coincidencia', '2 expedientes · CALVO PRIETO, INÉS'], ['Acción sugerida', 'Revisar posible duplicidad'], ['Gravedad', 'Amarillo pálido']],
    footer: 'Generado automáticamente. Nadie lo ha leído.',
  },
  'ines-prima': {
    id: 'ines-prima', type: 'dni', title: 'Fotocopia de DNI (otro expediente)',
    lines: [['Apellidos', 'CALVO PRIETO'], ['Nombre', 'INÉS'], ['DNI', '71988310-W'], ['Nacimiento', 'Almazán, 02/07/1991']],
    footer: 'DNI distinto. Misma cara de cansancio.',
  },

  // ---------------------------------------------------------------- Lucía
  'lucia-dni': {
    id: 'lucia-dni', type: 'dni', title: 'DNI',
    lines: [['Apellidos', 'HERRÁN GIL'], ['Nombre', 'LUCÍA'], ['DNI', '12409876-R'], ['Nacimiento', 'Valladolid, 30/08/1990']],
    facts: { birthplace: { place: 'Valladolid', foreign: false }, dni: '12409876R', address: 'c-mayor-31' },
  },
  'lucia-nomina': {
    id: 'lucia-nomina', type: 'nomina', title: 'Nómina · Residencia Los Tilos',
    lines: [['Trabajadora', 'Lucía Herrán Gil'], ['Puesto', 'Auxiliar de noche'], ['Líquido a percibir', '690,00 €']],
    facts: { income: 690 },
  },
  'lucia-desahucio': {
    id: 'lucia-desahucio', type: 'desahucio', title: 'Burofax · Requerimiento de desalojo',
    lines: [['Destinataria', 'Lucía Herrán Gil'], ['Inmueble', 'C/ Mayor, 31, ático'], ['Plazo', '10 días naturales']],
    facts: { eviction: true },
  },
  'lucia-mojado': {
    id: 'lucia-mojado', type: 'mojado', title: 'Certificado de empadr~~~',
    lines: [['Pers~~', 'L~cía H~~~~n'], ['Alta en el p~~~~', '0~/0~/20~~']],
    footer: 'Ilegible. Huele a autobús en día de lluvia.',
  },
  'lucia-resguardo': {
    id: 'lucia-resguardo', type: 'resguardo', title: 'Resguardo · Solicitud de certificado de padrón',
    lines: [['Solicitante', 'Lucía Herrán Gil'], ['Fecha de solicitud', '04/03/2026'], ['Estado', 'Oficina cerrada por inventario']],
    footer: 'Este resguardo NO acredita empadronamiento.',
  },
  'lucia-padron': {
    id: 'lucia-padron', type: 'padron', title: 'Certificado de empadronamiento (plastificado)',
    lines: [['Persona', 'Lucía Herrán Gil'], ['Domicilio', 'C/ Mayor, 31, ático'], ['Alta en el padrón', '01/08/2025']],
    footer: 'Viene con fotocopia. Y con la fotocopia de la fotocopia.',
    facts: { padronSince: '2025-08-01' },
  },

  // ---------------------------------------------------------------- Fátima
  'fatima-dni': {
    id: 'fatima-dni', type: 'dni', title: 'DNI',
    lines: [['Apellidos', 'BENALI ORTIZ'], ['Nombre', 'FÁTIMA'], ['DNI', '45298816-N'], ['Nacimiento', 'Melilla, 19/04/1992'], ['Domicilio', 'C/ Rosal, 4, 2º D']],
    facts: { birthplace: { place: 'Melilla', foreign: false }, dni: '45298816N', address: 'c-rosal-4' },
  },
  'fatima-ficha': {
    id: 'fatima-ficha', type: 'ficha', title: 'Ficha del solicitante · Exp. 2026/0587',
    lines: [['Nombre', 'Fatima Benali'], ['Lugar de nacimiento', 'Marruecos (?)'], ['Idioma', 'Habla muy bien el español (!)'], ['Observaciones', 'Revisar arraigo']],
    footer: 'Rellenada en la ventanilla 2 «a ojo». Nadie le preguntó nada.',
  },
  'fatima-nomina': {
    id: 'fatima-nomina', type: 'nomina', title: 'Nómina · Comedor escolar CEIP Los Almendros',
    lines: [['Trabajadora', 'Fátima Benali Ortiz'], ['Puesto', 'Monitora de comedor'], ['Periodo', 'Febrero 2026'], ['Líquido a percibir', '720,00 €']],
    facts: { income: 720 },
  },
  'fatima-padron': {
    id: 'fatima-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Fátima Benali Ortiz'], ['Domicilio', 'C/ Rosal, 4, 2º D'], ['Alta en el padrón', '15/06/2025'], ['Procedencia', 'Granada']],
    facts: { padronSince: '2025-06-15' },
  },

  // ---------------------------------------------------------------- Darío
  'dario-dni': {
    id: 'dario-dni', type: 'dni', title: 'DNI',
    lines: [['Apellidos', 'FUENTES ROCA'], ['Nombre', 'DARÍO'], ['DNI', '53771209-Q'], ['Nacimiento', 'aquí, 02/08/2001'], ['Domicilio', 'C/ Luna, 8, 5º']],
    facts: { birthplace: { place: 'el municipio', foreign: false }, dni: '53771209Q', address: 'c-luna-8' },
  },
  'dario-ingresos': {
    id: 'dario-ingresos', type: 'nomina', title: 'Certificado de ingresos · Plataforma de vídeo',
    lines: [['Creador', 'Darío Fuentes Roca (@DarioDiceVerdades)'], ['Periodo', 'Febrero 2026'], ['Suscriptores', '48.200'], ['Ingresos netos', '1.140,00 €']],
    footer: 'Concepto más rentable: «Cazando paguiteros (parte 7)».',
    facts: { income: 1140 },
  },
  'dario-padron': {
    id: 'dario-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Darío Fuentes Roca'], ['Domicilio', 'C/ Luna, 8, 5º'], ['Alta en el padrón', '02/08/2001']],
    footer: 'Empadronado en casa de su madre desde que nació. Sigue allí.',
    facts: { padronSince: '2001-08-02' },
  },

  // ---------------------------------------------------------------- Iván
  'ivan-dni': {
    id: 'ivan-dni', type: 'dni', title: 'DNI',
    lines: [['Apellidos', 'SAORNIL RUIZ'], ['Nombre', 'IVÁN'], ['DNI', '04587123-H'], ['Nacimiento', 'Cuenca, 17/06/1996']],
    facts: { birthplace: { place: 'Cuenca', foreign: false }, dni: '04587123H', address: 'c-tinte-9' },
  },
  'ivan-nomina': {
    id: 'ivan-nomina', type: 'nomina', title: 'Nómina · Call center Atiéndete S.A.',
    lines: [['Trabajador', 'Iván Saornil Ruiz'], ['Periodo', 'Febrero 2026'], ['Líquido a percibir', '820,00 €']],
    facts: { income: 820 },
  },
  'ivan-padron': {
    id: 'ivan-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Iván Saornil Ruiz'], ['Domicilio', 'C/ del Tinte, 9, 2º'], ['Alta en el padrón', '06/09/2025']],
    footer: 'Alguien ha dibujado un calendario a boli en el reverso.',
    facts: { padronSince: '2025-09-06' },
  },

  // ---------------------------------------------------------------- Awa
  'awa-nie': {
    id: 'awa-nie', type: 'dni', title: 'NIE · Tarjeta de residencia',
    lines: [['Titular', 'NDIAYE SARR, AWA'], ['NIE', 'Z-1048862-D'], ['Nacimiento', 'Dakar (Senegal), 08/01/1985'], ['Domicilio', 'C/ Esperanza, 14']],
    facts: { birthplace: { place: 'Dakar (Senegal)', foreign: true }, dni: 'Z1048862D', address: 'c-esperanza-14' },
  },
  'awa-nomina': {
    id: 'awa-nomina', type: 'nomina', title: 'Nómina · Cocina central del hospital',
    lines: [['Trabajadora', 'Awa Ndiaye Sarr'], ['Periodo', 'Febrero 2026'], ['Líquido a percibir', '690,00 €']],
    facts: { income: 690 },
  },
  'awa-padron': {
    id: 'awa-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Awa Ndiaye Sarr'], ['Domicilio', 'C/ Esperanza, 14'], ['Alta en el padrón', '10/12/2024']],
    facts: { padronSince: '2024-12-10' },
  },

  // ---------------------------------------------------------------- Mateo
  'mateo-dni': {
    id: 'mateo-dni', type: 'dni', title: 'DNI',
    lines: [['Apellidos', 'GARRIDO LEAL'], ['Nombre', 'MATEO'], ['DNI', '45110932-S'], ['Nacimiento', 'Badalona, 11/10/1987'], ['Domicilio', 'Av. del Progreso, 3']],
    facts: { birthplace: { place: 'Badalona', foreign: false }, dni: '45110932S', address: 'av-progreso-3' },
  },
  'mateo-nomina': {
    id: 'mateo-nomina', type: 'nomina', title: 'Nómina · Talleres Garrido (su tío)',
    lines: [['Trabajador', 'Mateo Garrido Leal'], ['Periodo', 'Febrero 2026'], ['Líquido a percibir', '840,00 €']],
    facts: { income: 840 },
  },
  'mateo-padron': {
    id: 'mateo-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Mateo Garrido Leal'], ['Domicilio', 'Av. del Progreso, 3'], ['Alta en el padrón', '02/05/2021']],
    facts: { padronSince: '2021-05-02' },
  },

  // ---------------------------------------------------------------- Ortega
  'ortega-dni': {
    id: 'ortega-dni', type: 'dni', title: 'DNI',
    lines: [['Apellidos', 'ORTEGA VIDAL'], ['Nombre', 'RAMÓN'], ['DNI', '00988712-C'], ['Nacimiento', 'aquí, 30/09/1956'], ['Domicilio', 'Av. del Progreso, 3']],
    facts: { birthplace: { place: 'el municipio', foreign: false }, dni: '00988712C', address: 'av-progreso-3' },
  },
  'ortega-subsidio': {
    id: 'ortega-subsidio', type: 'nomina', title: 'Certificado · Subsidio para mayores de 52 años',
    lines: [['Beneficiario', 'Ramón Ortega Vidal'], ['Periodo', 'Febrero 2026'], ['Importe mensual', '560,00 €']],
    footer: 'Un «subsidio», no una «paguita». Él insiste en la diferencia.',
    facts: { income: 560 },
  },
  'ortega-padron': {
    id: 'ortega-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Ramón Ortega Vidal'], ['Domicilio', 'Av. del Progreso, 3'], ['Alta en el padrón', '11/03/1999']],
    facts: { padronSince: '1999-03-11' },
  },
  'ortega-folleto': {
    id: 'ortega-folleto', type: 'carta', title: 'FOLLETO · Plan Antifraude Vecinal',
    lines: [
      ['', '¿TRES HOGARES EN UNA DIRECCIÓN? ¡FRAUDE SEGURO!'],
      ['', 'Si en su portal hay más buzones que apellidos de aquí, avise a la Asociación. Su barrio se lo agradecerá.'],
      ['Firma', 'Diseño y reparto: Ramón Ortega Vidal, socio nº 7'],
    ],
    footer: 'Dibujo de un buzón con cara de sospechoso. En el dorso, su propia dirección.',
  },

  // ---------------------------------------------------------------- Presidente
  'pres-dni': {
    id: 'pres-dni', type: 'dni', title: 'DNI',
    lines: [['Apellidos', 'BELLIDO SANZ'], ['Nombre', 'ERNESTO'], ['DNI', '00912345-A'], ['Nacimiento', 'aquí mismo, 1958'], ['Domicilio', 'Av. del Progreso, 3']],
    facts: { birthplace: { place: 'el municipio', foreign: false }, dni: '00912345A', address: 'av-progreso-3' },
  },
  'pres-pension': {
    id: 'pres-pension', type: 'nomina', title: 'Certificado de pensión',
    lines: [['Pensionista', 'Ernesto Bellido Sanz'], ['Importe mensual', '880,00 €']],
    footer: 'Subrayado a rotulador: «¡ojo, menos de 900!».',
    facts: { income: 880 },
  },
  'pres-padron': {
    id: 'pres-padron', type: 'padron', title: 'Certificado de empadronamiento',
    lines: [['Persona', 'Ernesto Bellido Sanz'], ['Domicilio', 'Av. del Progreso, 3'], ['Alta en el padrón', '01/01/1987']],
    facts: { padronSince: '1987-01-01' },
  },
  'pres-carta': {
    id: 'pres-carta', type: 'carta', title: 'CERTIFICADO MUNICIPAL (carta de recomendación)',
    lines: [
      ['', 'A quien corresponda:'],
      ['', 'Certifico que D. Ernesto Bellido Sanz es un vecino ejemplar, y que su domicilio es tan municipal como el que más.'],
      ['Firma', 'Ernesto Bellido Sanz, Presidente de la Asociación Vecinal'],
    ],
    footer: 'Membrete de la asociación. No es un documento del Ayuntamiento ni del listado municipal.',
  },
};

// ------------------------------------------------------------------ citas

export const APPOINTMENTS: Appointment[] = [
  // ============================== DÍA 1
  {
    id: 'd1-nora', day: 1, applicant: 'nora',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Buenos días. Vengo por la ayuda del alquiler. Me echan el día 12.', 'En la cola un señor me ha dicho que «a los de fuera nos lo dan todo». Le he dicho que a mí me iban a dar un desahucio, que si lo quería.', 'Le traigo todo lo que tengo. El certificado del padrón lo he pedido, pero aún no me lo dan: le traigo el resguardo.'],
      docs: ['nora-nie', 'nora-nomina', 'nora-desahucio', 'nora-resguardo'],
      questions: [
        { id: 'fecha', ask: '¿Desde cuándo está empadronada?', answer: 'Desde el 1 de junio del año pasado. Nueve meses. Lo pone el certificado… que aún no tengo. Pero lo pondrá.', declares: { padronMonths: 9 } },
        { id: 'porque', ask: '¿Por qué no trae el certificado?', answer: 'Lo pedí ayer. Me lo dan mañana. El desahucio es la semana que viene. Estoy compitiendo con dos administraciones a la vez.' },
      ],
      onStamp: { PROV: 'Gracias. Mañana le traigo el papel. Si no lo traigo, es que me ha pasado algo. O que no hay papel.', NO: 'Ya. Bueno. Ya volveré. Si sigo teniendo dirección a la que volver.', SI: '¿Ya está? ¿Así de fácil? Me da miedo preguntar por qué.' },
    }],
  },
  {
    id: 'd1-samir', day: 1, applicant: 'samir',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Hola. Ayuda de alquiler. Traigo nómina, padrón y la tarjeta. La ficha me la hicieron en la otra ventanilla.', 'Ahí abajo me han preguntado si venía a por «la paguita». Les he dicho que sí, la del alquiler, y que si querían les explicaba el artículo 2.', 'Reparto comida en bici. Si tardo mucho, me descuentan.'],
      docs: ['samir-nie', 'samir-ficha', 'samir-nomina', 'samir-padron'],
      questions: [
        { id: 'cargo', ask: '¿Tiene a alguien a su cargo?', answer: 'Mi hija, Yasmina. Cinco años. Aquí está la hoja del libro de familia. Lo del gato lo dibujó ella.', gives: ['samir-familia'] },
        { id: 'trabajo', ask: '¿Cómo son sus ingresos?', answer: 'Por pedido. Este mes he llevado 612 comidas. Ninguna era para mí.' },
      ],
      onStamp: { SI: 'Gracias. De verdad. Me voy, que me están pitando.', NO: 'Vale. ¿Puede decirme qué artículo era? Para leerlo en un semáforo.' },
    }],
  },
  {
    id: 'd1-paquita', day: 1, applicant: 'paquita',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Buenos días, hija, o hijo, que con esa ventanilla no se ve. Yo vengo por lo mío, que para eso he cotizado cuarenta años. Bueno, mi marido. Yo cotizaba en casa.', 'Y que conste que yo no soy racista, ¿eh? Tengo una asistenta ecuatoriana y la trato como de la familia: tampoco le pago las horas extra.', 'Al de la bici de antes mírele bien los papeles, que esos se los prestan entre ellos. Lo dijeron en la radio. No sé qué radio.'],
      docs: ['paquita-dni', 'paquita-pension', 'paquita-padron'],
      questions: [
        { id: 'sobrino', ask: '¿Tiene familia que la ayude?', answer: 'Mi sobrino, que se fue a Alemania a trabajar. Pero eso no es emigrar, ¿eh? Él fue con estudios. Bueno, con la ESO. Pero con ganas, que es lo que les falta a otros.' },
        { id: 'asistenta', ask: '¿Cómo se llama su asistenta?', answer: 'Nora, creo. O Norma. Una chica limpísima, de las buenas, de las que no piden nada. Bueno, esta mañana la he visto en la cola. Qué disgusto me he llevado.' },
      ],
      onStamp: { SI: 'Gracias, hija. ¿Ve como cuando se hacen las cosas bien, salen bien? Para los de aquí, se entiende.', NO: '¿A mí? ¿A una de aquí de toda la vida? Pues ya me dirá usted a quién se lo dan. Bueno, ya me lo imagino.' },
    }],
  },
  {
    id: 'd1-rodrigo', day: 1, applicant: 'rodrigo',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Le voy a ser sincero, que es lo único que me queda gratis: gano 900 justos.', 'Y que conste que yo soy de aquí de toda la vida, no como otros que llegan, ponen un locutorio y se lo llevan todo sin trabajar. Que el locutorio lo atiende el primo, que también cobra.', 'Si puedes redondear mi sueldo hacia abajo, te firmo un 10 en la encuesta.'],
      docs: ['rodrigo-dni', 'rodrigo-nomina', 'rodrigo-padron'],
      questions: [
        { id: 'otros', ask: '¿Tiene algún otro ingreso o gasto que acreditar?', answer: 'Gastos todos. Ingresos, esos 900. Ni uno más, ni, por desgracia, uno menos.' },
        { id: 'redondeo', ask: '¿Sabe que el decreto dice «inferiores a 900»?', answer: '¿Y 900 no es un poco inferior a 900,01? Piénselo. Tiene toda la mañana.' },
      ],
      onStamp: { NO: 'Un euro. Por un euro. Seguro que al de Casablanca de antes se lo ha dado. ¿No me lo puede decir? Ya. Protección de datos para ellos, claro.', SI: 'Sabía que usted era de los buenos. Le pongo el 10. Y una carita.' },
    }],
  },
  {
    id: 'd1-ines', day: 1, applicant: 'ines',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Hola, buenos días. Lo traigo todo en regla. Soy bibliotecaria: los papeles ordenados son lo mío.', 'Ah, el ordenador de abajo me ha dicho que «amarillo pálido». Si me llamara Fátima, ¿sería rojo?'],
      docs: ['ines-dni', 'ines-nomina', 'ines-padron', 'ines-aviso'],
      questions: [
        { id: 'duplicado', ask: '¿Tiene otro expediente abierto?', answer: 'Será el de mi prima. Se llama igual que yo: Inés Calvo Prieto. Nuestras madres no se hablaban. Le traigo la fotocopia de su DNI, lo llevo siempre por esto.', gives: ['ines-prima'] },
        { id: 'trabajo', ask: '¿Su contrato es estable?', answer: 'Interina. Desde 2019. Interinamente estable.' },
      ],
      onStamp: { SI: 'Gracias. Si alguna vez necesita un libro, sin prisa para devolverlo.', NO: '¿Por el aviso amarillo? Pues lo apunto en mi lista de colores que me han quitado algo.' },
    }],
  },

  // ============================== DÍA 2
  {
    id: 'd2-nora', day: 2, applicant: 'nora',
    variants: [
      {
        when: { kind: 'provisionalPending' }, mode: 'closing',
        intro: ['Le traigo el certificado, como le prometí. Me ha costado un día libre y una discusión con una máquina de turnos.', 'Con los 200 € pagué el atraso de febrero. Solo vengo a cerrar lo de ayer.'],
        docs: ['nora-nie', 'nora-padron'],
        questions: [
          { id: 'piso', ask: '¿Sigue en el piso?', answer: 'De momento. Me han aplazado el lanzamiento una semana. Dicen que eso es una buena noticia.' },
          { id: 'decreto', ask: '¿Sabe que hoy hay un decreto nuevo?', answer: 'Ayer usted firmó con el de ayer. Yo de decretos no sé, pero de firmas sí: una firma es una firma.' },
        ],
        onStamp: { SI: 'Entonces… ¿ya está? ¿Cerrado? Voy a enmarcar el certificado.', NO: '¿Reintegro? ¿Tengo que devolver dinero que ya no tengo? Explíquemelo despacio, que lo tengo que repetir en casa.', PROV: 'Otra firma más. Ya colecciono.' },
      },
      {
        when: { kind: 'lastVerdict', verdict: 'SI' }, mode: 'application',
        intro: ['Ayer me la dieron, gracias. El señor de la otra ventanilla dice que es mensual, así que vengo por la de marzo.', 'Esta vez traigo el certificado de verdad.'],
        docs: ['nora-nie', 'nora-nomina', 'nora-desahucio', 'nora-padron'],
        questions: [
          { id: 'cargo', ask: '¿Tiene menores a cargo?', answer: 'No. Bueno, mi sobrina viene los domingos. Eso no cuenta, ¿verdad? Ya me lo imaginaba.' },
          { id: 'decreto', ask: '¿Ha leído el decreto de hoy?', answer: '¿Hay uno nuevo? ¿Cada día hay uno? ¿Y quién los lee?' },
        ],
        onStamp: { NO: 'Ayer valía y hoy no. Yo soy la misma. Será el país el que ha cambiado de sitio.', SI: 'Muchas gracias. Ya no sé si me lo merezco o si he tenido suerte.' },
      },
      {
        when: { kind: 'always' }, mode: 'application',
        intro: ['Ayer me dijo que no. Hoy lo traigo todo. Todo. El certificado, recién sacado.', 'Nueve meses empadronada. Lo pone aquí, con sello y todo.'],
        docs: ['nora-nie', 'nora-nomina', 'nora-desahucio', 'nora-padron'],
        questions: [
          { id: 'cargo', ask: '¿Tiene menores a cargo?', answer: 'No. Ya no. Mi hijo se volvió a Quito con su padre cuando empezó lo del piso.' },
          { id: 'decreto', ask: '¿Ha leído el decreto de hoy?', answer: '¿Hay uno nuevo? ¿Ayer me faltaba un papel y hoy me sobra un país?' },
        ],
        onStamp: { NO: 'Ayer me faltaban papeles. Hoy me sobra haber nacido. Mañana, ¿qué?', SI: 'Gracias. No me lo esperaba. Ya no me espero nada.' },
      },
    ],
  },
  {
    id: 'd2-samir', day: 2, applicant: 'samir',
    variants: [
      {
        when: { kind: 'lastVerdict', verdict: 'SI' }, mode: 'application',
        intro: ['Hola otra vez. El pago de ayer ya está en el casero. Hoy vengo por el pago de emergencia: es otro trámite, lo dice la web.', 'La web no dice mucho más.'],
        docs: ['samir-nie', 'samir-ficha', 'samir-nomina', 'samir-padron'],
        questions: [
          { id: 'cargo', ask: '¿Tiene a alguien a su cargo?', answer: 'Mi hija Yasmina. Le traigo el libro de familia otra vez. Ayer no me lo pidió nadie, pero hoy lo llevo por si el decreto la echa de menos.', gives: ['samir-familia'] },
          { id: 'ayer', ask: '¿Ha cambiado algo desde ayer?', answer: 'Yo no. Su libro sí, por lo que veo. Lo tiene más gordo.' },
        ],
        onStamp: { SI: 'Gracias. Esta vez le aviso a Yasmina de que ha servido para algo.', NO: '¿Doce meses? Ayer eran seis. ¿Mañana cuántos? Para ir ahorrando meses.' },
      },
      {
        when: { kind: 'always' }, mode: 'application',
        intro: ['Ayer me dijo que no. He dormido poco y he leído mucho. Vengo por el pago de emergencia.', 'Traigo lo mismo que ayer, por si hoy los papeles caen mejor.'],
        docs: ['samir-nie', 'samir-ficha', 'samir-nomina', 'samir-padron'],
        questions: [
          { id: 'cargo', ask: '¿Tiene a alguien a su cargo?', answer: 'Mi hija Yasmina, cinco años. Aquí la tiene, en el libro de familia.', gives: ['samir-familia'] },
          { id: 'ayer', ask: '¿Por qué vuelve hoy?', answer: 'Porque hoy es otro día. En esta oficina eso significa algo.' },
        ],
        onStamp: { SI: 'Hoy sí. Me alegro de que el decreto haya cambiado de humor.', NO: 'Dos días, dos noes. Si mañana vuelvo y me dice que no, ¿me hacen descuento?' },
      },
    ],
  },
  {
    id: 'd2-lucia', day: 2, applicant: 'lucia',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Perdone el estado del papel. Ha llovido dentro del autobús. Sí, dentro.', 'La señora de delante me ha dicho que con esta cara de aquí me lo dan seguro. No sé si era un cumplido o una denuncia.', 'Me han mandado un burofax: diez días para irme. El certificado de padrón… era esto.'],
      docs: ['lucia-dni', 'lucia-nomina', 'lucia-desahucio', 'lucia-mojado'],
      questions: [
        { id: 'fecha', ask: '¿Desde cuándo está empadronada?', answer: 'Desde el 1 de agosto. Siete meses. El certificado lo decía, antes de convertirse en eso.', declares: { padronMonths: 7 } },
        { id: 'otro', ask: '¿Puede pedir otro certificado?', answer: 'Mañana. Si mañana sigo teniendo dirección para que me lo manden.' },
      ],
      onStamp: { PROV: 'Gracias. Mañana se lo traigo, aunque tenga que llevarlo dentro de una bolsa de congelar.', NO: 'Entendido. Me lo ha denegado un charco.', SI: 'Gracias. No sé muy bien qué ha visto en ese papel, pero gracias.' },
    }],
  },
  {
    id: 'd2-fatima', day: 2, applicant: 'fatima',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Buenas. Antes de que mire nada: nací en Melilla. Sí, eso es España. Sí, desde bastante antes que su abuelo.', 'En la ventanilla 2 me han rellenado la ficha sin preguntarme. Me han puesto «Marruecos», con interrogación. El continente lo han acertado, eso sí.', 'Soy monitora de comedor. Ciento veinte niños. Ninguno me ha pedido todavía el pasaporte.'],
      docs: ['fatima-dni', 'fatima-ficha', 'fatima-nomina', 'fatima-padron'],
      questions: [
        { id: 'ficha', ask: '¿Por qué su ficha dice «Marruecos»?', answer: 'Porque me llamo Fátima. El señor de la 2 dice que «se nota». Le he preguntado qué se nota. No me ha contestado: me ha dado un número.' },
        { id: 'fecha', ask: '¿Desde cuándo vive aquí?', answer: 'Desde junio. Antes, en Granada, que tampoco es el extranjero, aunque allí también me lo preguntaban. Lo pone el certificado: procedencia Granada.' },
      ],
      onStamp: { SI: 'Gracias. Por mirar el DNI y no la cara. Parece poco, pero hoy es usted el primero.', NO: '¿Doce meses? ¿Por haber nacido en Melilla? Pues tendré que nacer otra vez, un poco más arriba.' },
    }],
  },
  {
    id: 'd2-dario', day: 2, applicant: 'dario',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['¡Holaaa, familia! Perdone, es que estoy en directo. Salude, que hay tres mil personas viéndole.', 'El directo se llama «Cazando paguiteros». Le enseño a mi comunidad cómo los de fuera se lo llevan crudo. De momento solo he grabado a gente con nóminas. Muy aburrido. Lo voy a tener que editar.', 'Y ya que estoy, pido la ayuda yo también. Para el contenido. Si me la dan, demuestro que es un coladero; si no, que me discriminan. Gano siempre.'],
      docs: ['dario-dni', 'dario-ingresos', 'dario-padron'],
      questions: [
        { id: 'ingresos', ask: '¿Cuáles son sus ingresos?', answer: 'Con la monetización, mil y pico. Pero eso no es un sueldo, es pasión. ¿La pasión computa? Chat, preguntadle si la pasión computa.' },
        { id: 'grabar', ask: '¿Puede dejar de grabar?', answer: 'Poder, puedo. Tranqui, a usted le pixelo la cara. A los solicitantes no: es lo que engancha.' },
      ],
      onStamp: { NO: '¡Chat, me lo han denegado! ¡A mí, que soy de aquí! … ¿Cómo que por ingresos? Eso no da visitas. Lo titulo «Me discriminan por español» y listo.', SI: '¡Chat, aprobado! Os lo dije: es un coladero. Bueno, no, el sistema funciona. Depende del vídeo.' },
    }],
  },
  {
    id: 'd2-ivan', day: 2, applicant: 'ivan',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Me faltan dos días. Dos. Para los seis meses de padrón.', 'En el bar dicen que si te llamas Mohamed te lo dan sin papeles. ¿Me lo cambio? Iván Mohamed. Suena bien.', '¿Y si pone que hoy es jueves? Total, mañana lo van a cambiar todo.'],
      docs: ['ivan-dni', 'ivan-nomina', 'ivan-padron'],
      questions: [
        { id: 'desahucio', ask: '¿Tiene aviso de desahucio?', answer: 'Todavía no. ¿Lo necesito? Puedo conseguir uno. Mi casero está deseando.' },
        { id: 'cargo', ask: '¿Tiene a alguien a su cargo?', answer: 'Un gato. Muy dependiente. Emocionalmente, sobre todo.' },
      ],
      onStamp: { NO: '¿Que a los de fuera ahora les piden doce meses? Pues sí que les dan todo… todo el tiempo de espera del mundo. Vuelvo el viernes, con el gato.', SI: 'Hala. Pues ya es jueves. Gracias por la flexibilidad espacio-temporal.' },
    }],
  },

  // ============================== DÍA 3
  {
    id: 'd3-awa', day: 3, applicant: 'awa',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Vivo en el albergue de la calle Esperanza. Somos tres familias en la misma dirección, cada una en su cuarto.', 'En información me han hablado muy despacio y muy alto. Le entendía perfectamente. Es que no me gustaba lo que decía.', 'Y un solo baño. Eso no lo pregunta nadie.'],
      docs: ['awa-nie', 'awa-nomina', 'awa-padron'],
      questions: [
        { id: 'municipal', ask: '¿El albergue es municipal?', answer: 'Es del Ayuntamiento. Lo ponía en la puerta, hasta que se cayó el cartel. Seguro que está en algún listado suyo.' },
        { id: 'vecinas', ask: '¿Las otras familias también han pedido la ayuda?', answer: 'Sí. ¿Eso es malo? En el albergue todo se pide en grupo. Hasta el turno de la lavadora.' },
      ],
      onStamp: { SI: 'Gracias. Se lo diré a las otras dos familias. Bueno, a una: la otra está en la cola.', NO: '¿Porque vivimos juntas? Si nos separamos, ¿nos la dan? ¿Nos da usted otro albergue?' },
    }],
  },
  {
    id: 'd3-mateo', day: 3, applicant: 'mateo',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Mi edificio se dividió en tres viviendas hace años. El catastro no se enteró. Compartimos número y buzón.', 'Lo gracioso es que el plan antifraude lo hicieron pensando en «los pisos patera de los extranjeros». Y ha caído mi buzón: Garrido, Bellido y Ortega. Muy exóticos.', 'Todo lo demás lo traigo en regla.'],
      docs: ['mateo-dni', 'mateo-nomina', 'mateo-padron'],
      questions: [
        { id: 'quien', ask: '¿Quién más vive en su dirección?', answer: 'Dos familias más. Una es la del señor de la asociación vecinal, el del plan antifraude. Compartir buzón no es delito, ¿no? Que tres hogares tengan la misma dirección no demuestra que nadie haya hecho trampas.' },
        { id: 'municipal', ask: '¿Su vivienda es municipal?', answer: 'Ojalá. Es de un fondo de inversión con nombre de flor.' },
      ],
      onStamp: { NO: 'Así que tres familias en una dirección son sospechosas. ¿Y tres familias en la calle qué son, eficiencia?', SI: 'Gracias. Que conste que no he hecho trampas. Solo tengo vecinos.' },
    }],
  },
  {
    id: 'd3-lucia', day: 3, applicant: 'lucia',
    variants: [
      {
        when: { kind: 'provisionalPending' }, mode: 'closing',
        intro: ['No he podido traer el certificado. La oficina del padrón cerró ayer por inventario.', 'Inventario de qué, pregunté. No me lo dijeron. Le traigo el resguardo de la nueva solicitud.'],
        docs: ['lucia-dni', 'lucia-resguardo'],
        questions: [
          { id: 'cuando', ask: '¿Cuándo tendrá el certificado?', answer: 'El lunes, dicen. Si el lunes existe todavía en este decreto.' },
          { id: 'piso', ask: '¿Sigue en el piso?', answer: 'Sí, gracias al pago. Me quedan siete días de burofax. Los cuento hacia atrás, como en Nochevieja.' },
        ],
        onStamp: { PROV: 'Gracias. Una prórroga. Es lo más parecido a un abrazo que me han dado este mes.', NO: 'Doscientos euros de deuda. Vale. Los apunto debajo de los otros.', SI: '¿Cerrado? ¿Sin certificado? Bueno, no seré yo quien le corrija.' },
      },
      {
        when: { kind: 'always' }, mode: 'application',
        intro: ['Ayer no me dio nada. Hoy traigo el certificado: seco, plastificado y con fotocopia.', 'Que no se diga que no aprendo.'],
        docs: ['lucia-dni', 'lucia-nomina', 'lucia-desahucio', 'lucia-padron'],
        questions: [
          { id: 'fecha', ask: '¿Desde cuándo está empadronada?', answer: 'Desde el 1 de agosto. Lo pone ahí, ahora sí, con letras que se leen.', declares: { padronMonths: 7 } },
          { id: 'piso', ask: '¿Sigue en el piso?', answer: 'Me quedan siete días. Ayer eran ocho. Las matemáticas aquí sí funcionan.' },
        ],
        onStamp: { SI: 'Gracias. Me la llevo plastificada también, por si acaso.', NO: 'Ni mojado ni seco. Ya sé que el problema no era el papel.' },
      },
    ],
  },
  {
    id: 'd3-ortega', day: 3, applicant: 'ortega',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Ramón Ortega, socio número 7 de la Asociación Vecinal. Voluntario del Plan Antifraude: los folletos los he repartido yo, portal por portal.', 'Lo de los domicilios es para los pisos patera, ¿eh? Donde viven veinte, cocinan raro y cobran veinte veces. Ya sabe usted de quién hablo. No me haga decirlo, que luego todo es racismo.', 'Yo vivo en la Avenida del Progreso, 3. Gente de bien. Le traigo hasta el folleto, para que vea que soy de los que ayudan.'],
      docs: ['ortega-dni', 'ortega-subsidio', 'ortega-padron', 'ortega-folleto'],
      questions: [
        { id: 'quien', ask: '¿Quién más vive en su dirección?', answer: 'Mateo, el del taller, y el presidente. Compartimos buzón, pero eso es convivencia, no hacinamiento. La diferencia se nota en los apellidos.' },
        { id: 'folleto', ask: '¿Ha leído el dorso de su folleto?', answer: '¿El dorso? Ahí puse mi dirección, para que los vecinos supieran dónde avisar… Un momento. ¿Por qué me mira así?' },
      ],
      onStamp: { NO: '¿Suspendido? ¿Por tres hogares? ¡Pero si el folleto era para los otros! Voy a hablar con el presidente. Vive en mi buzón.', SI: 'Lo sabía. El plan es para quien es. Muy bien hecho, así se hace patria.' },
    }],
  },
  {
    id: 'd3-presidente', day: 3, applicant: 'presidente',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['¡Buenos días! Ernesto Bellido, presidente de la Asociación Vecinal. El del plan antifraude: ¿ha visto qué limpia está la cola?', 'Mi plan es sencillo: donde viven muchos, algo raro pasa. Y donde viven muchos con apellidos que no sé pronunciar, más raro todavía. Lo mío es distinto: lo mío es tradición.', 'Vengo a dar ejemplo. Le traigo una carta de recomendación que vale como certificado municipal. Se lo digo yo, que la he escrito.'],
      docs: ['pres-dni', 'pres-pension', 'pres-padron', 'pres-carta'],
      questions: [
        { id: 'firma', ask: '¿Quién firma la carta?', answer: 'Yo. Como presidente, como vecino y como redactor. Tres firmas en una: eso es eficiencia.' },
        { id: 'listado', ask: '¿Su domicilio figura en el listado municipal?', answer: 'En ese listado, no. En el mío, en primera posición. ¿Le sirve el mío?' },
      ],
      onStamp: { NO: '¿Artículo cinco? ¿A MÍ? ¡Pero si el artículo cinco era para los otros! Esto es un ataque a la vecindad de toda la vida.', SI: 'Sabía que entendería el espíritu del plan. El espíritu, no la letra: la letra es para los demás.' },
    }],
  },
];
