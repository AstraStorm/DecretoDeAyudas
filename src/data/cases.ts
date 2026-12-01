// Campaña: solicitantes, documentos, días y citas. Aquí no hay respuestas
// correctas: el motor (src/engine/rules.ts) las deduce de los hechos que
// aportan los documentos y del decreto vigente. El generador (gen.ts) añade
// gente al azar en cada día y crea los días del modo infinito.
import type { AddressInfo, Applicant, Appointment, DaySetup, DocDef } from '../engine/types';
import { bp, envelope, eviction, familyBook, idCard, padron, payslip } from './docs';
import { CAMEO_ADDRESSES, CAMEO_APPLICANTS, CAMEO_APPOINTMENTS, CAMEO_DOCS } from './cameos';
import { CAMEO2_ADDRESSES, CAMEO2_APPLICANTS, CAMEO2_APPOINTMENTS, CAMEO2_DOCS } from './cameos2';
import { CAMEO3_ADDRESSES, CAMEO3_APPLICANTS, CAMEO3_APPOINTMENTS, CAMEO3_DOCS } from './cameos3';
import { CAMEO4_ADDRESSES, CAMEO4_APPLICANTS, CAMEO4_APPOINTMENTS, CAMEO4_DOCS } from './cameos4';
import { STORY2_ADDRESSES, STORY2_APPLICANTS, STORY2_APPOINTMENTS, STORY2_DAYS, STORY2_DOCS } from './story2';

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
  'c-iglesia-2': { id: 'c-iglesia-2', label: 'C/ de la Iglesia, 2, 1º' },
  'c-rosal-4': { id: 'c-rosal-4', label: 'C/ Rosal, 4, 2º D' },
  'c-luna-8': { id: 'c-luna-8', label: 'C/ Luna, 8, 5º' },
  'c-puerto-11': { id: 'c-puerto-11', label: 'C/ del Puerto, 11, 3º izq.' },
};
const A = (id: string) => ADDRESSES[id].label;

export const APPLICANTS: Record<string, Applicant> = {
  nora: { id: 'nora', name: 'Nora Villacís Andrade', household: 'h-villacis', address: 'c-sauce-7', voice: 'f', accent: ['es-EC', 'es-MX', 'es-US', 'es-419'], look: { skin: '#c99a73', hair: '#1d1612', shirt: '#7b4a6b', hairStyle: 'long', face: 'oval', tired: true, brows: 'worried', earrings: true, outfit: 'collar' } },
  samir: { id: 'samir', name: 'Samir El Idrissi', household: 'h-elidrissi', address: 'c-alfareros-22', voice: 'm', accent: ['ar', 'fr-FR'], look: { skin: '#b5835e', hair: '#16110e', shirt: '#3c4148', hairStyle: 'short', face: 'long', beard: 'stubble', outfit: 'vest', accessory: 'headphones' } },
  paquita: { id: 'paquita', name: 'Francisca «Paquita» Robles Moya', household: 'h-robles', address: 'c-iglesia-2', voice: 'f', look: { skin: '#efc6a8', hair: '#c9c4cf', shirt: '#6a3d5c', hairStyle: 'perm', face: 'round', age: 2, brows: 'smug', browColor: '#8c8478', glasses: 'round', earrings: true, outfit: 'cardigan', accent: '#f0e6d6', accessory: 'pearls' } },
  rodrigo: { id: 'rodrigo', name: 'Rodrigo Pellicer Mas', household: 'h-pellicer', address: 'c-hornos-5', voice: 'm', look: { skin: '#e3b796', hair: '#5a4a3a', shirt: '#8a8a4a', hairStyle: 'bald', face: 'square', age: 1, brows: 'smug', beard: 'mustache', outfit: 'collar' } },
  ines: { id: 'ines', name: 'Inés Calvo Prieto', household: 'h-calvo', address: 'pz-concordia-2', voice: 'f', look: { skin: '#eac2a3', hair: '#8b5a2b', shirt: '#4d7a55', hairStyle: 'bun', glasses: 'round', eyes: '#4b6b3a', outfit: 'cardigan', accent: '#f4efe2' } },
  lucia: { id: 'lucia', name: 'Lucía Herrán Gil', household: 'h-herran', address: 'c-mayor-31', voice: 'f', look: { skin: '#e6b897', hair: '#a8432a', shirt: '#5f8fb0', hairStyle: 'curly', tired: true, brows: 'worried', eyes: '#3d6a7a', outfit: 'scrubs' } },
  ivan: { id: 'ivan', name: 'Iván Saornil Ruiz', household: 'h-saornil', address: 'c-tinte-9', voice: 'm', look: { skin: '#dcae8c', hair: '#2b2b2b', shirt: '#444c66', hairStyle: 'short', face: 'round', beard: 'stubble', outfit: 'hoodie', accessory: 'headphones' } },
  fatima: { id: 'fatima', name: 'Fátima Benali Ortiz', household: 'h-benali', address: 'c-rosal-4', voice: 'f', look: { skin: '#c8956c', hair: '#21150f', shirt: '#d9822b', hairStyle: 'ponytail', face: 'oval', earrings: true, eyes: '#4a2f1c', outfit: 'apron' } },
  dario: { id: 'dario', name: 'Darío Fuentes Roca', household: 'h-fuentes', address: 'c-luna-8', voice: 'm', look: { skin: '#f0c7a6', hair: '#c8a15a', shirt: '#1f1f24', hairStyle: 'quiff', face: 'long', brows: 'smug', eyes: '#5f86a8', outfit: 'hoodie', accessory: 'phone' } },
  karima: { id: 'karima', name: 'Karima Benjelloun', household: 'h-benjelloun', address: 'c-puerto-11', voice: 'f', accent: ['ar', 'fr-FR'], look: { skin: '#b98a63', hair: '#1a120d', shirt: '#2f6f8f', hairStyle: 'wrap', accent: '#7a3b6e', face: 'oval', tired: true, outfit: 'apron' } },
  awa: { id: 'awa', name: 'Awa Ndiaye Sarr', household: 'h-ndiaye', address: 'c-esperanza-14', voice: 'f', accent: ['fr-FR', 'fr'], look: { skin: '#6b4430', hair: '#0f0b09', shirt: '#2f6b5a', hairStyle: 'wrap', accent: '#d8a21f', face: 'long', earrings: true, outfit: 'apron' } },
  mateo: { id: 'mateo', name: 'Mateo Garrido Leal', household: 'h-garrido', address: 'av-progreso-3', voice: 'm', look: { skin: '#d9a982', hair: '#3b2a1c', shirt: '#4a5a6e', hairStyle: 'curly', face: 'square', beard: 'full', outfit: 'tee' } },
  ortega: { id: 'ortega', name: 'Ramón Ortega Vidal', household: 'h-ortega', address: 'av-progreso-3', voice: 'm', look: { skin: '#e8b48f', hair: '#8f8a84', shirt: '#2c4a3a', hairStyle: 'short', face: 'square', age: 2, brows: 'smug', beard: 'mustache', outfit: 'collar', accessory: 'pin' } },
  presidente: { id: 'presidente', name: 'Ernesto Bellido Sanz', household: 'h-bellido', address: 'av-progreso-3', voice: 'm', look: { skin: '#efc3a4', hair: '#cfcfcf', shirt: '#26324a', hairStyle: 'bald', face: 'round', age: 2, brows: 'smug', browColor: '#9a9a9a', glasses: 'square', beard: 'mustache', outfit: 'tie', accent: '#8b1e1e', accessory: 'pin' } },
};

const list = (docs: DocDef[]): Record<string, DocDef> => Object.fromEntries(docs.map((d) => [d.id, d]));

export const DOCS: Record<string, DocDef> = list([
  // ---------------------------------------------------------------- mesa
  { id: 'nota-asoc-1', type: 'nota', title: 'Nota · Asociación Vecinal «El Progreso»', lines: [['', 'Felicidades por su primer día. Recuerde: cada euro que no da es un euro que no se defrauda.'], ['', 'E. Bellido, Presidente.']], footer: 'Plan Antifraude Vecinal · Fase 1' },
  { id: 'nota-jefa-3', type: 'nota', title: 'Nota · Doña Remedios', lines: [['', 'Los de Marruecos hoy pasan sin padrón. No ponga esa cara: lo ha firmado un ministro.'], ['', 'Y los de aquí, doce meses. Tampoco ponga esa otra cara.']] },
  {
    id: 'registro-dia5', type: 'registro', title: 'Registro de solicitudes por domicilio · 06/03',
    lines: [['C/ Esperanza, 14', '3 hogares'], ['Av. del Progreso, 3', '3 hogares'], ['C/ Olmo, 1', '2 hogares'], ['Resto de domicilios', '1 hogar']],
    footer: 'Recuento cerrado a las 08:00. Válido para todo el turno.',
  },
  {
    id: 'listado-municipal', type: 'listado', title: 'Listado municipal de alojamientos · 2026',
    lines: [['Alojamiento', 'Dirección'], ['Albergue La Esperanza', 'C/ Esperanza, 14'], ['Residencia Los Tilos', 'C/ Tilos, 40'], ['Viviendas puente', 'C/ Alcázar, 2']],
    footer: 'Concejalía de Servicios Sociales · Sello en tinta morada',
    facts: { municipalHousing: 'c-esperanza-14' },
  },

  // ---------------------------------------------------------------- Paquita
  idCard({ id: 'paquita-dni', surname: 'Robles Moya', name: 'Francisca', sex: 'F', nationality: 'ESP', born: '1952-02-14', birthplace: bp('Valdemora'), number: '00734521-K', validUntil: '2099-01-01', address: A('c-iglesia-2') }),
  payslip({ id: 'paquita-pension', kind: 'Certificado de pensión', company: 'Viudedad · Seguridad Social', holder: 'Francisca Robles Moya', amount: 610, footer: 'A lápiz: «y lo que me manda mi sobrino de Alemania (no cuenta, es familia)».' }),

  // ---------------------------------------------------------------- Samir
  idCard({ id: 'samir-nie', surname: 'El Idrissi', name: 'Samir', sex: 'M', nationality: 'MAR', born: '1989-11-02', birthplace: bp('Casablanca', 'Marruecos'), number: 'Y-2290114-M', validUntil: '2027-10-01', address: A('c-alfareros-22') }),
  payslip({ id: 'samir-nomina', kind: 'Certificado de ingresos', company: 'Plataforma de reparto', holder: 'Samir El Idrissi', dni: 'Y-2290114-M', role: 'Repartidor (612 pedidos)', amount: 780 }),
  padron({ id: 'samir-padron', holder: 'Samir El Idrissi', dni: 'Y-2290114-M', address: A('c-alfareros-22'), since: '2025-07-01' }),
  familyBook('samir-familia', 'Yasmina El Idrissi', '2020-09-14', 'Samir El Idrissi', 'C/ Alfareros, 22', 'Dibujo de un gato en el margen. No es oficial.'),

  // ---------------------------------------------------------------- Fátima
  idCard({ id: 'fatima-dni', surname: 'Benali Ortiz', name: 'Fátima', sex: 'F', nationality: 'ESP', born: '1992-04-19', birthplace: bp('Melilla'), number: '45298816-N', validUntil: '2031-04-19', address: A('c-rosal-4') }),
  {
    id: 'fatima-ficha', type: 'ficha', title: 'Ficha del solicitante · Exp. 2026/0587',
    lines: [['Nombre', 'Fatima Benali'], ['Origen', 'Marruecos (?)'], ['Idioma', 'Habla muy bien el español (!)'], ['Observaciones', 'Revisar arraigo']],
    footer: 'Rellenada en la ventanilla 2 «a ojo». Nadie le preguntó nada.',
  },
  payslip({ id: 'fatima-nomina', company: 'Comedor escolar CEIP Los Almendros', holder: 'Fátima Benali Ortiz', dni: '45298816-N', role: 'Monitora de comedor', amount: 720 }),
  padron({ id: 'fatima-padron', holder: 'Fátima Benali Ortiz', dni: '45298816-N', address: A('c-rosal-4'), since: '2025-06-15', footer: 'Procedencia: Granada.' }),

  // ---------------------------------------------------------------- Rodrigo
  idCard({ id: 'rodrigo-dni', surname: 'Pellicer Mas', name: 'Rodrigo', sex: 'M', nationality: 'ESP', born: '1979-11-03', birthplace: bp('Zaragoza'), number: '29384756-T', validUntil: '2029-11-03', address: A('c-hornos-5') }),
  payslip({ id: 'rodrigo-nomina', company: 'Almacenes Pellicer (sin relación)', holder: 'Rodrigo Pellicer Mas', dni: '29384756-T', amount: 900, footer: 'Alguien ha intentado borrar un cero con el dedo. Sin éxito.' }),
  payslip({ id: 'rodrigo-nomina-erte', company: 'Almacenes Pellicer (en ERTE)', holder: 'Rodrigo Pellicer Mas', dni: '29384756-T', amount: 860, footer: 'Le han bajado el sueldo. Él culpa al Convenio Mediterráneo.' }),
  padron({ id: 'rodrigo-padron', holder: 'Rodrigo Pellicer Mas', dni: '29384756-T', address: A('c-hornos-5'), since: '2014-04-15' }),

  // ---------------------------------------------------------------- Nora
  idCard({ id: 'nora-nie', surname: 'Villacís Andrade', name: 'Nora', sex: 'F', nationality: 'ECU', born: '1988-05-12', birthplace: bp('Quito', 'Ecuador'), number: 'X-4127783-L', validUntil: '2028-02-01', address: A('c-sauce-7') }),
  payslip({ id: 'nora-nomina', company: 'Limpiezas Brillo Total S.L.', holder: 'Nora Villacís Andrade', dni: 'X-4127783-L', role: 'Limpiadora (25 h)', amount: 740 }),
  eviction('nora-desahucio', 'Nora Villacís Andrade', A('c-sauce-7'), '12/03/2026, 10:00 h'),
  padron({ id: 'nora-padron', holder: 'Nora Villacís Andrade', dni: 'X-4127783-L', address: A('c-sauce-7'), since: '2025-06-01' }),

  // ---------------------------------------------------------------- Iván
  idCard({ id: 'ivan-dni', surname: 'Saornil Ruiz', name: 'Iván', sex: 'M', nationality: 'ESP', born: '1996-06-17', birthplace: bp('Cuenca'), number: '04587123-H', validUntil: '2030-06-17', address: A('c-tinte-9') }),
  payslip({ id: 'ivan-nomina', company: 'Call center Atiéndete S.A.', holder: 'Iván Saornil Ruiz', dni: '04587123-H', amount: 820 }),
  padron({ id: 'ivan-padron', holder: 'Iván Saornil Ruiz', dni: '04587123-H', address: A('c-tinte-9'), since: '2025-09-06', footer: 'Alguien ha dibujado un calendario a boli en el reverso.' }),

  // ---------------------------------------------------------------- Darío
  idCard({ id: 'dario-dni', surname: 'Fuentes Roca', name: 'Darío', sex: 'M', nationality: 'ESP', born: '2001-08-02', birthplace: bp('Valdemora'), number: '53771209-Q', validUntil: '2030-08-02', address: A('c-luna-8') }),
  payslip({ id: 'dario-tipex', kind: 'Certificado de ingresos', company: 'Plataforma de vídeo', holder: 'Darío Fuentes Roca', dni: '53771209-Q', role: 'Creador (@DarioDiceVerdades)', amount: 840, tipex: 1140, footer: 'Huele a típex recién puesto.' }),
  payslip({ id: 'dario-ingresos', kind: 'Certificado de ingresos', company: 'Plataforma de vídeo', holder: 'Darío Fuentes Roca', dni: '53771209-Q', role: 'Creador (@DarioDiceVerdades)', amount: 1140, footer: 'Vídeo más visto: «Cazando paguiteros (parte 7)».' }),
  padron({ id: 'dario-padron', holder: 'Darío Fuentes Roca', dni: '53771209-Q', address: A('c-luna-8'), since: '2001-08-02', footer: 'Empadronado en casa de su madre desde que nació. Sigue allí.' }),
  envelope('dario-sobre', 100, true, '«Colaboración pagada. Usted no ha visto nada. Yo sí: lo grabo todo.»'),

  // ---------------------------------------------------------------- Inés
  idCard({ id: 'ines-dni', surname: 'Calvo Prieto', name: 'Inés', sex: 'F', nationality: 'ESP', born: '1994-02-21', birthplace: bp('Soria'), number: '71922045-B', validUntil: '2029-02-21', address: A('pz-concordia-2') }),
  payslip({ id: 'ines-nomina', company: 'Biblioteca Municipal (interina)', holder: 'Inés Calvo Prieto', dni: '71922045-B', amount: 810 }),
  padron({ id: 'ines-padron', holder: 'Inés Calvo Prieto', dni: '71922045-B', address: A('pz-concordia-2'), since: '2023-01-09' }),
  {
    id: 'ines-aviso', type: 'aviso', title: '⚠ AVISO DEL SISTEMA',
    lines: [['Coincidencia', '2 expedientes · CALVO PRIETO, INÉS'], ['Acción sugerida', 'Revisar posible duplicidad'], ['Gravedad', 'Amarillo pálido']],
    footer: 'Generado automáticamente. Nadie lo ha leído.',
  },
  idCard({ id: 'ines-prima', surname: 'Calvo Prieto', name: 'Inés', sex: 'F', nationality: 'ESP', born: '1991-07-02', birthplace: bp('Almazán'), number: '71988310-W', validUntil: '2028-07-02', address: 'C/ Real, 3 (Almazán)', copy: true }),

  // ---------------------------------------------------------------- Karima
  idCard({ id: 'karima-nie', surname: 'Benjelloun', name: 'Karima', sex: 'F', nationality: 'MAR', born: '1984-03-30', birthplace: bp('Tánger', 'Marruecos'), number: 'Y-5518230-F', validUntil: '2029-03-30', address: A('c-puerto-11') }),
  payslip({ id: 'karima-nomina', company: 'Hotel Costa Dorada', holder: 'Karima Benjelloun', dni: 'Y-5518230-F', role: 'Camarera de pisos', amount: 650 }),
  padron({ id: 'karima-padron', holder: 'Karima Benjelloun', dni: 'Y-5518230-F', address: A('c-puerto-11'), since: '2026-01-10', footer: 'Antes vivía en el piso de una compañera. Once años de alquileres sin contrato.' }),

  // ---------------------------------------------------------------- Lucía
  idCard({ id: 'lucia-dni', surname: 'Herrán Gil', name: 'Lucía', sex: 'F', nationality: 'ESP', born: '1990-08-30', birthplace: bp('Valladolid'), number: '12409876-R', validUntil: '2030-08-30', address: A('c-mayor-31') }),
  payslip({ id: 'lucia-nomina', company: 'Residencia Los Tilos', holder: 'Lucía Herrán Gil', dni: '12409876-R', role: 'Auxiliar de noche', amount: 690 }),
  eviction('lucia-desahucio', 'Lucía Herrán Gil', A('c-mayor-31'), '10 días naturales', true),
  { id: 'lucia-mojado', type: 'mojado', title: 'Certificado de empadr~~~', lines: [['Pers~~', 'L~cía H~~~~n'], ['Alta en el p~~~~', '~~/0~/20~~']], footer: 'Ilegible. Huele a autobús en día de lluvia.' },
  padron({ id: 'lucia-padron', title: 'Certificado de empadronamiento (plastificado)', holder: 'Lucía Herrán Gil', dni: '12409876-R', address: A('c-mayor-31'), since: '2025-01-20', footer: 'Viene con fotocopia. Y con la fotocopia de la fotocopia.' }),

  // ---------------------------------------------------------------- Ortega
  idCard({ id: 'ortega-dni', surname: 'Ortega Vidal', name: 'Ramón', sex: 'M', nationality: 'ESP', born: '1956-09-30', birthplace: bp('Valdemora'), number: '00988712-C', validUntil: '2099-01-01', address: A('av-progreso-3') }),
  payslip({ id: 'ortega-subsidio', kind: 'Subsidio para mayores de 52', company: 'SEPE', holder: 'Ramón Ortega Vidal', dni: '00988712-C', amount: 560, footer: 'Un «subsidio», no una «paguita». Él insiste en la diferencia.' }),

  // ---------------------------------------------------------------- Mateo
  idCard({ id: 'mateo-dni', surname: 'Garrido Leal', name: 'Mateo', sex: 'M', nationality: 'ESP', born: '1987-10-11', birthplace: bp('Badalona'), number: '45110932-S', validUntil: '2031-10-11', address: A('av-progreso-3') }),
  payslip({ id: 'mateo-nomina', company: 'Talleres Garrido (su tío)', holder: 'Mateo Garrido Leal', dni: '45110932-S', amount: 840 }),
  padron({ id: 'mateo-padron', holder: 'Mateo Garrido Leal', dni: '45110932-S', address: A('av-progreso-3'), since: '2021-05-02' }),

  // ---------------------------------------------------------------- Awa
  idCard({ id: 'awa-nie', surname: 'Ndiaye Sarr', name: 'Awa', sex: 'F', nationality: 'SEN', born: '1985-01-08', birthplace: bp('Dakar', 'Senegal'), number: 'Z-1048862-D', validUntil: '2028-01-08', address: A('c-esperanza-14') }),
  payslip({ id: 'awa-nomina', company: 'Cocina central del hospital', holder: 'Awa Ndiaye Sarr', dni: 'Z-1048862-D', amount: 690 }),
  padron({ id: 'awa-padron', holder: 'Awa Ndiaye Sarr', dni: 'Z-1048862-D', address: A('c-esperanza-14'), since: '2024-12-10' }),

  // ---------------------------------------------------------------- Presidente
  idCard({ id: 'pres-dni', surname: 'Bellido Sanz', name: 'Ernesto', sex: 'M', nationality: 'ESP', born: '1958-01-20', birthplace: bp('Valdemora'), number: '00912345-A', validUntil: '2099-01-01', address: A('av-progreso-3') }),
  payslip({ id: 'pres-pension', kind: 'Certificado de pensión', company: 'Jubilación · Seguridad Social', holder: 'Ernesto Bellido Sanz', dni: '00912345-A', amount: 880, footer: 'Subrayado a rotulador: «¡ojo, menos de 900!».' }),
  padron({ id: 'pres-padron', holder: 'Ernesto Bellido Sanz', dni: '00912345-A', address: A('av-progreso-3'), since: '1987-01-01' }),
  {
    id: 'pres-carta', type: 'carta', title: 'CERTIFICADO MUNICIPAL (carta de recomendación)',
    lines: [['', 'A quien corresponda:'], ['', 'Certifico que D. Ernesto Bellido Sanz es un vecino ejemplar, y que su domicilio es tan municipal como el que más.'], ['Firma', 'Ernesto Bellido Sanz, Presidente de la Asociación Vecinal']],
    footer: 'Membrete de la asociación. No es del Ayuntamiento ni figura en el listado municipal.',
  },
]);

// ------------------------------------------------------------------ días

export const DAYS: Record<number, DaySetup> = {
  1: {
    day: 1, date: '2026-03-02', dateLabel: 'Lunes, 2 de marzo', decree: 'D01', deskDocs: ['nota-asoc-1'],
    morning: ['Primer día en la ventanilla 4. La 3 lleva cerrada desde 2019 «por reorganización».', 'Hoy es fácil: mire el documento de identidad y los ingresos. Nada más. De momento.'],
    event: {
      paper: 'LA GACETA DEL BARRIO',
      headline: 'GANA «LOS DE SIEMPRE»: PRIORIDAD NACIONAL EN LAS AYUDAS',
      sub: 'El nuevo alcalde promete que «ni un euro más para quien no tenga DNI». Su primer decreto entra en vigor esta mañana.',
      small: ['Encuesta: el 64 % cree que los extranjeros cobran más ayudas. El 0 % ha visto los datos.', 'Sube el alquiler un 11 %. Los expertos culpan al clima.'],
    },
    memo: [
      'JEFATURA DE SECCIÓN · CIRCULAR INTERNA 1/2026',
      'Bienvenido/a. Hoy solo cobran los que tienen DNI. Las tarjetas de residencia, a la papelera. Si alguien le dice que lleva diez años pagando impuestos, apúntelo: el dato no cambia nada, pero queda bonito.',
      'Se activa la Prima Antifraude: cada denegación suma a su nómina. Si además la persona nació fuera, suma más («Complemento de Integración Preferente»). Cada error que detecte Auditoría le llegará por la impresora. El primero es un aviso. Los demás, no.',
      'Doña Remedios, Jefa de Sección.',
    ],
    homeLine: 'Tu madre pregunta qué tal el trabajo. Le dices que bien, que hoy has ayudado a mucha gente. Técnicamente has atendido a mucha gente.',
    chatter: [
      'A los de fuera se lo dan todo, oiga. — Hoy no les dan nada. — Pues algo les darán.',
      'Yo vengo a ver si me toca. Como la lotería, pero con fotocopias.',
      'Ese de la bici seguro que no paga impuestos. — Es repartidor, paga hasta el aire.',
      'Antes esto era un barrio decente. — ¿Cuándo? — Antes.',
      'No soy racista, pero… — Ya empezamos.',
      'Huele a comida rara. — Es mi bocadillo de chorizo. — Ah, entonces no.',
      '¡Mira el perroflauta con el perro! — El perro tiene más papeles que tú, facha de mierda.',
      'Joder con la cola, ni que regalaran jamón. — Regalan doscientos euros, que es medio jamón.',
      'A la gitana del tercero seguro que se lo dan. — Es española, como usted. — Ya, pero de otra manera.',
      '¡Que se vuelvan a su país los moros! — Señora, el que está delante es de Zaragoza. — Pues que se vuelva a Zaragoza.',
      'Hoy no les dan nada a los negratas, ¿eh? — Le está oyendo un señor de Dakar que tiene dos carreras. — ¿Y qué hace aquí? — Cola. Como usted.',
    ],
  },
  2: {
    day: 2, date: '2026-03-03', dateLabel: 'Martes, 3 de marzo', decree: 'D02', deskDocs: [],
    morning: ['Ha llegado el Decreto 02. Huele a fotocopiadora caliente.', 'Hoy también hay que mirar el padrón. Y ojo: alguien intentará colarle un papel arreglado.'],
    event: {
      paper: 'LA GACETA DEL BARRIO',
      headline: 'BRUSELAS TUMBA LA «PRIORIDAD NACIONAL» EN 24 HORAS',
      sub: 'El alcalde responde con «un criterio equivalente pero legal»: los nacidos fuera necesitarán el doble de padrón. «Es integración, no discriminación», explica.',
      small: ['Un repartidor marroquí, denegado ayer, «lleva diez años pagando impuestos». La Gaceta lo califica de «polémico».', 'Detenido un youtuber por grabar en la cola. Sale a la hora: «más contenido».'],
    },
    memo: [
      'JEFATURA DE SECCIÓN · CIRCULAR INTERNA 2/2026',
      'Ayer la cola bajó un 18 %. Arriba están muy contentos. Abajo, en la cola, menos, pero abajo siempre se quejan.',
      'Doce meses de padrón para los nacidos fuera. Si alguien dice que es discriminatorio, recuérdele que está escrito, y lo escrito no discrimina: solo distingue.',
      'Ojo con los papeles retocados: típex, números que no coinciden, fotos raras. Un papel falso es un NO por el artículo 1, venga de donde venga. Sobre todo si viene de fuera, dice el concejal. Usted ignore al concejal.',
    ],
    homeLine: 'En la tele, el alcalde dice que Bruselas «no conoce el barrio». Tu madre dice que ella tampoco lo conoce ya.',
    chatter: [
      '¿Doce meses para los de fuera? Me parece poco. — Usted nació en Albacete. — Por eso.',
      'Hay uno grabando. Sonría, que es para un vídeo de los de fuera.',
      '¿Y tú de dónde eres? — De Melilla. — Ya, pero de dónde de verdad.',
      'La cola ha bajado. Algo habrán hecho los de la cola.',
      'Esa del pañuelo seguro que tiene cinco hijos. — Tiene uno y es médico.',
      'Todo esto es culpa de los rojos. — Gobierna tu partido. — Pues de los rojos de mi partido.',
      'Oye, pijo, ¿tú también vienes a por la ayuda? — Es para practicar la humildad, tío.',
      'Los rumanos vienen a robar. — Soy rumano, soy fontanero y le arreglé la caldera el jueves. — Ah, Costel. Tú no, hombre.',
      'A los sudacas ahora doce meses, ¡bien hecho! — Yo soy de Valladolid. — Usted tiene cara de sudaca. — Usted tiene cara de no haber leído el decreto.',
    ],
  },
  3: {
    day: 3, date: '2026-03-04', dateLabel: 'Miércoles, 4 de marzo', decree: 'D03', deskDocs: ['nota-jefa-3'],
    morning: ['El Ministerio ha firmado anoche el Convenio Mediterráneo. El Ayuntamiento lo ha leído esta mañana en el periódico. Usted, ahora.', 'Hoy hay urgencias por desahucio: puede pagar en provisional con su firma personal (solo una al día).'],
    event: {
      paper: 'LA GACETA DEL BARRIO',
      headline: '¿MARRUECOS PRIMERO? EL CONVENIO QUE INDIGNA AL BARRIO',
      sub: 'A cambio de control fronterizo, los nacidos en Marruecos quedan exentos del padrón. «Por reciprocidad», los nacidos en España necesitarán doce meses. El alcalde convoca una concentración contra su propio partido.',
      small: ['Rodrigo P., vecino: «Esto es el gran reemplazo». Rodrigo P. lleva tres días en la cola.', 'La Asociación Vecinal presenta su Plan Antifraude: «donde viven muchos, algo raro pasa».'],
    },
    memo: [
      'JEFATURA DE SECCIÓN · CIRCULAR INTERNA 3/2026',
      'Los nacidos en Marruecos pasan sin padrón. Los nacidos en España, doce meses. Los demás nacidos fuera, doce también. Nadie en Jefatura entiende por qué, pero lo hemos plastificado.',
      'Desahucios: SÍ PROVISIONAL con el artículo de urgencia y su firma. Si al día siguiente no traen el certificado, reintegro.',
      'P.D.: Si se presenta alguien de Tánger, sea amable. Si se presenta alguien de Zaragoza enfadado, sea amable igual: ya grita él por los dos.',
    ],
    homeLine: 'Hay una concentración bajo tu ventana: «Primero los de aquí». Tu madre, que nació en Badajoz, pregunta si ella es «de aquí».',
    chatter: [
      '¡A los moros sin padrón y a mí doce meses! — Señora, usted lleva cuarenta años empadronada. — ¡Por principio!',
      'Ahora me hago marroquí. — No se puede. — Pues que me lo expliquen en árabe.',
      'Me cago en la puta Moncloa y en el puto convenio. — Señor, que hay niños. — Pues que aprendan.',
      'Esa ha pasado en dos minutos. — Porque traía todo. — Ya, ya. Todo.',
      'El de Tánger trabaja en el puerto desde 2009. — Eso dicen todos. — Eso dice su contrato.',
      'Los chinos ni piden, porque lo tienen todo. — Mi madre cose en un sótano doce horas. — Pues eso, lo tienen todo.',
      'El moro de delante pasa sin padrón y yo, que soy de aquí, doce meses. — Usted lleva cuarenta años empadronado. — ¡Es la intención lo que cuenta!',
    ],
  },
  4: {
    day: 4, date: '2026-03-05', dateLabel: 'Jueves, 5 de marzo', decree: 'D04', deskDocs: [],
    morning: ['Ayer hubo elecciones autonómicas anticipadas. Ha ganado «lo nuestro primero».', 'Decreto 04: solo cobran los nacidos en Valdemora o con diez años de padrón. Nacer en Zaragoza, hoy, es nacer fuera.'],
    event: {
      paper: 'LA GACETA DEL BARRIO',
      headline: 'ARRAIGO DE SANGRE: «AQUÍ SE ES DE AQUÍ O NO SE ES»',
      sub: 'El nuevo consejero suspende el Convenio Mediterráneo «hasta nueva patera» y limita las ayudas a los nacidos en el municipio. Los vecinos de Badalona, Melilla y Valladolid descubren que son extranjeros.',
      small: ['Un hombre nacido en el hospital comarcal (a 4 km) recurre: «me trajeron en ambulancia, no en patera».', 'El presidente vecinal, nacido en Valdemora en 1958, celebra el decreto «con humildad».'],
    },
    memo: [
      'JEFATURA DE SECCIÓN · CIRCULAR INTERNA 4/2026',
      'Hoy manda el lugar de nacimiento del DNI. Si pone Valdemora, adelante. Si pone otra cosa, que acredite diez años de padrón.',
      'Los provisionales de ayer se cierran con el decreto de ayer, aunque hoy sea otro. El que firma, firma con su decreto.',
      'P.D.: Doña Remedios nació en Cáceres. Esto no es asunto de nadie.',
    ],
    homeLine: 'Tu madre nació en Badajoz. Hoy, según el Decreto 04, sería extranjera en su propio piso. Lo dices en voz alta; no te hace gracia ni a ti.',
    chatter: [
      'Yo nací en Valdemora. — Enhorabuena. — Gracias, me costó mucho.',
      'El guiri del bar lleva veinte años aquí y nadie le pide nada. — Es que es inglés. — ¿Y? — Pues que es inglés, joder.',
      'Mi hija nació en Madrid porque aquí no había paritorio. ¿Ahora es de fuera? — Hoy sí.',
      'Ayer los moros, hoy los de Badalona. Mañana nos tocará a los rubios.',
      'Los gitanos son de aquí desde el siglo XV. — Ya, pero de otro aquí.',
      'Ayer los moros, hoy los catalanes de Badalona, mañana el panchito del bar. Al final cobro yo solo. — Usted nació en Cáceres. — Calle, calle.',
      'Que vuelva cada uno a su pueblo. — El mío lo cerraron en 1970. — Pues al de al lado.',
    ],
  },
  5: {
    day: 5, date: '2026-03-06', dateLabel: 'Viernes, 6 de marzo', decree: 'D05', deskDocs: ['registro-dia5', 'listado-municipal'],
    addressRegistry: {
      'c-esperanza-14': ['h-ndiaye', 'h-camara', 'h-ruiz-ortiz'],
      'av-progreso-3': ['h-garrido', 'h-bellido', 'h-ortega'],
      'c-olmo-1': ['h-prats', 'h-lozano'],
    },
    morning: ['El Constitucional ha suspendido el Arraigo de Sangre. Vuelve el padrón del Decreto 02.', 'Y entra en vigor el Plan Antifraude Vecinal: mire el registro de domicilios que tiene en la mesa. Hoy le van a ofrecer dinero. Usted verá.'],
    event: {
      paper: 'LA GACETA DEL BARRIO',
      headline: 'PLAN ANTIFRAUDE VECINAL: «DEMASIADOS APELLIDOS EN UN BUZÓN»',
      sub: 'El Constitucional tumba el Arraigo de Sangre. El Ayuntamiento contraataca con el plan de la Asociación Vecinal: los domicilios con tres o más solicitudes quedan bajo sospecha.',
      small: ['Un albergue municipal, investigado por albergar.', 'Funcionarios municipales piden ayudas al alquiler. «Paradójico», dice un portavoz que también la ha pedido.'],
    },
    memo: [
      'JEFATURA DE SECCIÓN · CIRCULAR INTERNA 5/2026',
      'La Asociación nos ha hecho llegar una lista de domicilios «a vigilar». No está ordenada alfabéticamente: está ordenada por apellidos difíciles.',
      'Un domicilio con muchos hogares no demuestra fraude. Pero queda muy bien en las estadísticas.',
      'Si alguien le da un sobre, recuerde que Inspección existe. Y que los billetes falsos también.',
    ],
    homeLine: 'En el buzón hay una carta del casero. Pide el alquiler atrasado. Sugiere, muy amablemente, que si no puedes pagar «hay ayudas para eso».',
    chatter: [
      'Tres buzones en un portal… eso es mafia. — Es mi portal. — Ah. Pues mafia buena.',
      'El presidente dice que barramos el barrio. ¿Con qué escoba?',
      'He denunciado a mi vecino, por si acaso. Era mi hermano.',
      'En el albergue viven como sardinas. — Porque el Ayuntamiento los metió ahí. — Pues eso.',
      'Dicen que el plan antifraude ha pillado al del plan antifraude.',
      'En el albergue viven todos los negros juntos. — Los metió ahí el Ayuntamiento. — Pues que los separe. — Eso quiere decir otro albergue. — Pues que no.',
    ],
  },
};

// ------------------------------------------------------------------ citas

export const APPOINTMENTS: Appointment[] = [
  // ============================== DÍA 1 · Prioridad nacional (solo identidad e ingresos)
  {
    id: 'd1-paquita', day: 1, applicant: 'paquita',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Buenos días, hija, o hijo, que con ese cristal no se ve. Vengo por lo mío, que para eso he cotizado cuarenta años. Bueno, mi marido. Yo cotizaba en casa.', 'Que conste que yo no soy racista, ¿eh? Tengo una asistenta panchita y la trato como de la familia: tampoco le pago las horas extra.'],
      docs: ['paquita-dni', 'paquita-pension'],
      questions: [
        { id: 'sobrino', ask: '¿Tiene familia que la ayude?', answer: 'Mi sobrino, que se fue a Alemania a trabajar. Pero eso no es emigrar, ¿eh? Él fue con estudios. Bueno, con la ESO. Pero con ganas, que es lo que les falta a otros.' },
        { id: 'asistenta', ask: '¿Cómo se llama su asistenta?', answer: 'Nora, creo. O Norma. Limpísima, de las buenas, de las que no piden nada. Bueno, esta mañana la he visto en la cola. Qué disgusto.' },
      ],
      onStamp: { SI: 'Gracias, hija. Tome, una estampita de la Virgen del Puerto, que le traerá suerte. A los de aquí, se entiende.', NO: '¿A mí? ¿A una de aquí de toda la vida? Pues ya me dirá a quién se lo dan. Bueno, ya me lo imagino.' },
      gift: { kind: 'estampita', label: 'Estampita de la Virgen del Puerto (de Paquita)' },
    }],
  },
  {
    id: 'd1-samir', day: 1, applicant: 'samir',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Hola. Ayuda del alquiler. Traigo la tarjeta y lo que gano.', 'Abajo me han preguntado si venía a por «la paguita». Les he dicho que sí, la del alquiler, la que pago con mis impuestos desde 2015.'],
      docs: ['samir-nie', 'samir-nomina'],
      questions: [
        { id: 'impuestos', ask: '¿Cuánto tiempo lleva trabajando aquí?', answer: 'Once años. He repartido comida a medio Ayuntamiento. Al concejal le llevo sushi los jueves. Siempre deja propina: cero.' },
        { id: 'nacionalidad', ask: '¿Ha pedido la nacionalidad?', answer: 'En 2021. Me dieron cita para 2027. Si quiere le enseño el papel. No sirve de nada, pero es muy bonito.' },
      ],
      onStamp: { SI: 'Gracias. De verdad. Me voy, que me están pitando.', NO: 'Ya. Por la tarjeta. ¿Puede decirme qué artículo era? Para leerlo en un semáforo.' },
    }],
  },
  {
    id: 'd1-fatima', day: 1, applicant: 'fatima',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Buenas. Antes de que mire nada: nací en Melilla. Sí, eso es España. Sí, desde bastante antes que su abuelo.', 'En la ventanilla 2 me han rellenado una ficha sin preguntarme: «Marruecos (?)», con interrogación. El continente lo han acertado, eso sí.'],
      docs: ['fatima-dni', 'fatima-ficha', 'fatima-nomina'],
      questions: [
        { id: 'ficha', ask: '¿Por qué su ficha dice «Marruecos»?', answer: 'Porque me llamo Fátima. El señor de la 2 dice que «se nota». Le he preguntado qué se nota. No me ha contestado: me ha dado un número.' },
        { id: 'trabajo', ask: '¿A qué se dedica?', answer: 'Monitora de comedor. Ciento veinte niños. Ninguno me ha pedido todavía el pasaporte.' },
      ],
      onStamp: { SI: 'Gracias. Por mirar el DNI y no la cara. Tome, los niños del comedor le han hecho un dibujo a la «señora del sello». Bueno, a quien me la diera.', NO: '¿Por la ficha? ¿Por una interrogación? Pues ya tengo algo en común con su decreto.' },
      gift: { kind: 'comedor', label: 'Dibujo de los niños del comedor (de Fátima)' },
    }],
  },
  {
    id: 'd1-rodrigo', day: 1, applicant: 'rodrigo',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Le voy a ser sincero, que es lo único que me queda gratis: gano 900 justos.', 'Y yo soy de aquí de toda la vida, no como los moros, que llegan, ponen un locutorio y viven del cuento. Mírele bien la tarjeta al moro de la bici.'],
      docs: ['rodrigo-dni', 'rodrigo-nomina'],
      questions: [
        { id: 'redondeo', ask: '¿Sabe que el decreto dice «inferiores a 900»?', answer: '¿Y 900 no es un poco inferior a 900,01? Piénselo. Tiene toda la mañana.' },
        { id: 'otros', ask: '¿Tiene otros ingresos?', answer: 'Ni uno más. Ni, por desgracia, uno menos.' },
      ],
      onStamp: { NO: 'Un euro. Por un euro. Seguro que al de la bici… ah, que a ese tampoco. Bueno. Pues algo le darán por detrás.', SI: 'Sabía que usted era de los buenos. De los de aquí.' },
    }],
  },
  {
    id: 'd1-nora', day: 1, applicant: 'nora',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Buenos días. Me echan del piso el día 12. Trabajo limpiando casas: una de ellas es la de la señora que acaba de salir.', 'En la cola un señor me ha dicho que «a los de fuera nos lo dan todo». Le he dicho que a mí me iban a dar un desahucio, que si lo quería.'],
      docs: ['nora-nie', 'nora-nomina'],
      questions: [
        { id: 'anos', ask: '¿Cuánto tiempo lleva en España?', answer: 'Doce años. Mi hijo nació aquí. Bueno, ahora vive en Quito con su padre: allí al menos tiene casa.' },
        { id: 'paquita', ask: '¿Conoce a la señora de antes?', answer: 'Doña Paquita. Le limpio los martes. Me paga en negro y me trata «como de la familia». Ya ve qué familia.' },
      ],
      onStamp: { NO: 'Ya. Por la tarjeta. Doce años y sigo siendo «la tarjeta».', SI: '¿Ya está? Me da miedo preguntar por qué.' },
    }],
  },

  // ============================== DÍA 2 · Corrección por Bruselas (padrón, menores, papeles falsos)
  {
    id: 'd2-samir', day: 2, applicant: 'samir',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Hola otra vez. Ayer me dijeron que no por la tarjeta. Hoy dicen que la tarjeta ya da igual. Ahora es el calendario.', 'Traigo el padrón. Ocho meses. Ya sé, ya sé: los de fuera, doce.'],
      docs: ['samir-nie', 'samir-nomina', 'samir-padron'],
      questions: [
        { id: 'cargo', ask: '¿Tiene a alguien a su cargo?', answer: 'Mi hija Yasmina, cinco años. Aquí está la hoja del libro de familia. Lo del gato lo dibujó ella.', gives: ['samir-familia'] },
        { id: 'ayer', ask: '¿Ha cambiado algo desde ayer?', answer: 'Yo no. Su libro sí, por lo que veo. Lo tiene más gordo.' },
      ],
      onStamp: { SI: 'Gracias. Yasmina le manda esto. Dice que es un gato. Yo creo que es usted.', NO: 'Ayer por la tarjeta, hoy por los meses. ¿Mañana por qué? Para ir preparándolo.' },
      gift: { kind: 'gato', label: 'Dibujo de un gato (de Yasmina, 5 años)' },
    }],
  },
  {
    id: 'd2-ines', day: 2, applicant: 'ines',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Hola. Lo traigo todo en regla. Soy bibliotecaria: los papeles ordenados son lo mío.', 'El ordenador de abajo me ha sacado un aviso «amarillo pálido». Si me llamara Fátima, ¿sería rojo?'],
      docs: ['ines-dni', 'ines-nomina', 'ines-padron', 'ines-aviso'],
      questions: [
        { id: 'duplicado', ask: '¿Tiene otro expediente abierto?', answer: 'Será el de mi prima. Se llama igual que yo. Nuestras madres no se hablaban. Le traigo la fotocopia de su DNI: lo llevo siempre por esto.', gives: ['ines-prima'] },
        { id: 'trabajo', ask: '¿Su contrato es estable?', answer: 'Interina. Desde 2019. Interinamente estable.' },
      ],
      onStamp: { SI: 'Gracias. Tome un marcapáginas de la biblioteca. Si alguna vez necesita un libro, sin prisa.', NO: '¿Por el aviso amarillo? Lo apunto en mi lista de colores que me han quitado algo.' },
      gift: { kind: 'marcapaginas', label: 'Marcapáginas de la Biblioteca Municipal (de Inés)' },
    }],
  },
  {
    id: 'd2-dario', day: 2, applicant: 'dario',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['¡Holaaa, familia! Perdone, estoy en directo: hay tres mil personas viéndole. El directo se llama «Cazando paguiteros»: moros, menas y lo que caiga.', 'Les enseño a mi comunidad cómo los de fuera se lo llevan crudo. Y ya que estoy, pido la ayuda yo también. Para el contenido. Todo en regla, ¿eh? Mírelo bien.'],
      docs: ['dario-dni', 'dario-tipex', 'dario-padron'],
      questions: [
        { id: 'tipex', ask: '¿Por qué está corregido el importe?', answer: 'Eso es… la impresora. Imprime blanco a veces. Chat, decidle que la impresora imprime blanco.' },
        { id: 'grabar', ask: '¿Puede dejar de grabar?', answer: 'Poder, puedo. Tranqui, a usted le pixelo la cara. A los solicitantes no: es lo que engancha.' },
      ],
      onStamp: { NO: '¡Chat, me lo han denegado! ¡A mí, que soy de aquí! … ¿Cómo que por el típex? Eso no da visitas. Lo titulo «Me discriminan por español».', SI: '¡Chat, aprobado con típex! Os lo dije: es un coladero.' },
    }],
  },
  {
    id: 'd2-ivan', day: 2, applicant: 'ivan',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Me faltan tres días. Tres. Para los seis meses de padrón.', 'En el bar dicen que si te llamas Mohamed te lo dan sin papeles. ¿Me lo cambio? Iván Mohamed. Suena bien.'],
      docs: ['ivan-dni', 'ivan-nomina', 'ivan-padron'],
      questions: [
        { id: 'cargo', ask: '¿Tiene a alguien a su cargo?', answer: 'Un gato. Muy dependiente. Emocionalmente, sobre todo.' },
        { id: 'fecha', ask: '¿Por qué se empadronó tan tarde?', answer: 'Porque el casero no quería. Decía que si me empadronaba «luego vienen todos». Todos, ¿quiénes? Vivo solo con un gato.' },
      ],
      onStamp: { NO: 'Tres días. Pues vuelvo el viernes. Con el gato y con un calendario.', SI: 'Hala. Gracias por la flexibilidad espacio-temporal.' },
    }],
  },

  // ============================== DÍA 3 · Convenio Mediterráneo (Marruecos exento, españoles 12 meses, urgencias)
  {
    id: 'd3-karima', day: 3, applicant: 'karima',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Buenos días. Dicen en la radio que hoy a los nacidos en Marruecos no nos piden el padrón. Yo me empadroné en enero: antes vivía en casa de una compañera, sin contrato. Once años así.', 'En la cola me han dicho «ahora sí que os lo dan todo». Llevo once años limpiando sus hoteles. Todo, todo, no me han dado.'],
      docs: ['karima-nie', 'karima-nomina', 'karima-padron'],
      questions: [
        { id: 'convenio', ask: '¿Sabe por qué la eximen del padrón?', answer: 'Por un acuerdo de fronteras. A mí me pagan por estar aquí a cambio de que no venga nadie más. No sé si darle las gracias al ministro o pedirle perdón a mi prima.' },
        { id: 'trabajo', ask: '¿Dónde trabaja?', answer: 'Hotel Costa Dorada. Camarera de pisos. Dieciocho habitaciones por turno. Si alguna vez se aloja allí, la cama la hice yo.' },
      ],
      onStamp: { SI: 'Gracias. Tome, son de la floristería de mi cuñado. No es un soborno: está mustio.', NO: 'Hoy ni siendo de Tánger. Ya no sé de dónde hay que ser.' },
      gift: { kind: 'flores', label: 'Ramito mustio (de Karima)' },
    }],
  },
  {
    id: 'd3-rodrigo', day: 3, applicant: 'rodrigo',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['¿Ha visto el periódico? ¡A los moros sin padrón y a los españoles doce meses! Esto es el gran reemplazo. Me lo ha explicado un vídeo.', 'Me han metido en un ERTE. Ahora gano 860. Y llevo doce años empadronado, que conste. Doce. Más que ellos.'],
      docs: ['rodrigo-dni', 'rodrigo-nomina-erte', 'rodrigo-padron'],
      questions: [
        { id: 'erte', ask: '¿Por qué está en ERTE?', answer: 'Mi jefe dice que por la crisis. Yo digo que por el Convenio. Mi jefe dice que eso no tiene nada que ver. Mi jefe es un rojo.' },
        { id: 'karima', ask: '¿Conoce a la señora que ha pasado antes?', answer: 'No, pero la conozco. Ya me entiende. Esos vienen a quitarnos… ¿Cómo que lleva once años? Bueno, pues a quitarnos once años.' },
      ],
      onStamp: { SI: '¿Me lo da? ¿A mí? … Pues que conste que me parece fatal igual. Tome, una foto mía firmada, para que se acuerde de un español de verdad.', NO: '¡Lo sabía! Ahora el racismo es contra nosotros.' },
      gift: { kind: 'foto', label: 'Foto firmada de Rodrigo (no se la ha pedido)' },
    }],
  },
  {
    id: 'd3-lucia', day: 3, applicant: 'lucia',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Perdone el estado del papel. Ha llovido dentro del autobús. Sí, dentro.', 'Me han mandado un burofax: diez días para irme. El certificado de padrón… era esto.'],
      docs: ['lucia-dni', 'lucia-nomina', 'lucia-desahucio', 'lucia-mojado'],
      questions: [
        { id: 'fecha', ask: '¿Desde cuándo está empadronada?', answer: 'Desde el 20 de enero del año pasado. Trece meses. El certificado lo decía, antes de convertirse en eso.', declares: { padronMonths: 13 } },
        { id: 'otro', ask: '¿Puede pedir otro certificado?', answer: 'Mañana. Si mañana sigo teniendo dirección para que me lo manden.' },
      ],
      onStamp: { PROV: 'Gracias. Mañana se lo traigo, aunque tenga que traerlo dentro de una bolsa de congelar.', NO: 'Entendido. Me lo ha denegado un charco.', SI: 'Gracias. No sé muy bien qué ha visto en ese papel, pero gracias.' },
    }],
  },
  {
    id: 'd3-nora', day: 3, applicant: 'nora',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Vuelvo. Ya no piden DNI, ahora piden meses. Traigo el padrón, el desahucio, todo.', 'Al de Tánger se lo dan sin padrón. A mí, que soy de Quito, doce meses. ¿Y si digo que soy de Tánger? No, no se ría, que lo he pensado.'],
      docs: ['nora-nie', 'nora-nomina', 'nora-desahucio', 'nora-padron'],
      questions: [
        { id: 'cargo', ask: '¿Tiene menores a cargo?', answer: 'Ya no. Mi hijo se volvió a Quito con su padre cuando empezó lo del piso. Ahí tiene a alguien a mi cargo: el desahucio.' },
        { id: 'meses', ask: '¿Cuánto lleva empadronada?', answer: 'Nueve meses. Antes vivía en un piso donde el casero no empadronaba «a extranjeros». Lo dijo así, en el anuncio.' },
      ],
      onStamp: { NO: 'Ayer por la tarjeta, hoy por los meses. El día 12 ya no tendré dirección para que me denieguen nada.', SI: 'Gracias. No me lo esperaba. Ya no me espero nada.' },
    }],
  },

  // ============================== DÍA 4 · Arraigo de sangre
  {
    id: 'd4-lucia', day: 4, applicant: 'lucia',
    variants: [
      {
        when: { kind: 'provisionalPending' }, mode: 'closing',
        intro: ['Le traigo el certificado, plastificado y con fotocopia. Ayer usted firmó, hoy cumplo yo.', 'He visto que hoy solo valen los de Valdemora. Yo soy de Valladolid. Espero que lo de ayer siga valiendo ayer.'],
        docs: ['lucia-dni', 'lucia-padron'],
        questions: [
          { id: 'piso', ask: '¿Sigue en el piso?', answer: 'Sí, gracias al pago. Me quedan nueve días de burofax. Los cuento hacia atrás, como en Nochevieja.' },
          { id: 'decreto', ask: '¿Sabe que hoy hay otro decreto?', answer: 'Usted firmó con el de ayer. Yo de decretos no sé, pero de firmas sí: una firma es una firma.' },
        ],
        onStamp: { SI: '¿Cerrado? ¿Del todo? Tome, un imán de la nevera. Es lo único que no se va a llevar el casero.', NO: 'Doscientos euros de deuda. Los apunto debajo de los otros.', PROV: 'Otra firma. Ya colecciono.' },
        gift: { kind: 'iman', label: 'Imán de nevera «Valladolid» (de Lucía)' },
      },
      {
        when: { kind: 'always' }, mode: 'application',
        intro: ['Vuelvo con el certificado bueno. Trece meses.', 'Me dicen que hoy, además, hay que ser de Valdemora. Yo soy de Valladolid. Tiene «Val», ¿eso cuenta?'],
        docs: ['lucia-dni', 'lucia-nomina', 'lucia-desahucio', 'lucia-padron'],
        questions: [
          { id: 'piso', ask: '¿Sigue en el piso?', answer: 'Me quedan nueve días. Ayer eran diez. Las matemáticas aquí sí funcionan.' },
          { id: 'origen', ask: '¿Dónde nació?', answer: 'Valladolid. A dos horas. Por lo visto, hoy eso es el extranjero.' },
        ],
        onStamp: { SI: 'Gracias. Me la llevo plastificada también.', NO: 'Ni mojado ni seco. Ya sé que el problema no era el papel.' },
      },
    ],
  },
  {
    id: 'd4-fatima', day: 4, applicant: 'fatima',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Vuelvo por la de marzo. El lunes me la dieron por tener DNI. Hoy dicen que no basta con ser española: hay que ser de aquí.', 'Ayer era de fuera por mi nombre. Hoy, por mi ciudad. Mañana, por mi peinado.'],
      docs: ['fatima-dni', 'fatima-nomina', 'fatima-padron'],
      questions: [
        { id: 'melilla', ask: '¿Cuánto lleva en Valdemora?', answer: 'Desde junio. Ocho meses. Para el decreto de hoy necesitaría diez años. O volver a nacer, un poco más arriba.' },
        { id: 'comedor', ask: '¿Los niños del comedor son de aquí?', answer: 'Ciento veinte. Treinta nacidos en el hospital comarcal. Según su decreto, la mitad de mi comedor es extranjera. Les he dicho que hoy no hay postre para los de fuera, a ver si se ríen. No se han reído.' },
      ],
      onStamp: { NO: 'Lo sabía. Por lo menos hoy no me lo deniegan por moro: me lo deniegan por melillense.', SI: '¿Seguro? Pues no se lo diga a nadie.' },
    }],
  },
  {
    id: 'd4-ortega', day: 4, applicant: 'ortega',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['¡Por fin un decreto con sentido común! Ramón Ortega, nacido aquí, en la calle Real, en la cama de mi madre. Socio número 7 de la Asociación Vecinal.', 'Los de los pisos patera: moros, negros, sudacas… Veinte en un piso, cocinando raro y cobrando veinte veces. Y no me llame racista, que tengo un amigo panchito. Bueno, conocido.'],
      docs: ['ortega-dni', 'ortega-subsidio'],
      questions: [
        { id: 'folletos', ask: '¿Qué hace en la Asociación?', answer: 'Reparto los folletos del Plan Antifraude. «¿Tres hogares en una dirección? ¡Fraude seguro!». Con dibujito. Lo diseñé yo.' },
        { id: 'buzon', ask: '¿Con quién comparte buzón?', answer: 'Con Mateo, el del taller, y con el presidente. Pero eso es convivencia, no hacinamiento. La diferencia se nota en los apellidos.' },
      ],
      onStamp: { SI: 'Así se hace patria. Mañana entra el plan antifraude: verá qué limpio queda el barrio.', NO: '¿A mí? ¿Con este DNI? Esto es cosa de Bruselas.' },
    }],
  },
  {
    id: 'd4-mateo', day: 4, applicant: 'mateo',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Nací en Badalona. Me trajeron aquí con dos años. Llevo treinta y siete viviendo aquí, pero el padrón solo me consta desde 2021, porque el edificio no existía para el catastro.', 'O sea, que hoy soy extranjero en mi propio taller.'],
      docs: ['mateo-dni', 'mateo-nomina', 'mateo-padron'],
      questions: [
        { id: 'catastro', ask: '¿Por qué solo consta desde 2021?', answer: 'El edificio se dividió en tres viviendas y el catastro no se enteró hasta 2021. Compartimos número y buzón con el presidente y con Ortega.' },
        { id: 'badalona', ask: '¿Volvería a Badalona?', answer: 'Allí me llaman «el de Valdemora». Aquí, «el de Badalona». En algún sitio debe de haber un pueblo para los de ningún sitio.' },
      ],
      onStamp: { NO: 'Treinta y siete años. Mañana vuelvo; a lo mejor mañana nací en otro sitio.', SI: 'Gracias. No se lo diga al consejero.' },
    }],
  },

  // ============================== DÍA 5 · Plan antifraude vecinal (domicilios, municipal, sobornos)
  {
    id: 'd5-awa', day: 5, applicant: 'awa',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Vivo en el albergue de la calle Esperanza. Somos tres familias en la misma dirección, cada una en su cuarto. Y un solo baño. Eso no lo pregunta nadie.', 'En información me han hablado muy despacio y muy alto. Les entendía perfectamente. Es que no me gustaba lo que decían.'],
      docs: ['awa-nie', 'awa-nomina', 'awa-padron'],
      questions: [
        { id: 'municipal', ask: '¿El albergue es municipal?', answer: 'Es del Ayuntamiento. Lo ponía en la puerta, hasta que se cayó el cartel. Seguro que está en algún listado suyo.' },
        { id: 'vecinas', ask: '¿Las otras familias han pedido la ayuda?', answer: 'Sí. En el albergue todo se pide en grupo. Hasta el turno de la lavadora.' },
      ],
      onStamp: { SI: 'Gracias. Tome, una postal de Dakar. Mi madre dice que la cuelgue donde dé el sol. Aquí no da, pero bueno.', NO: '¿Porque vivimos juntas? Si nos separamos, ¿nos la dan? ¿Nos da usted otro albergue?' },
      gift: { kind: 'postal', label: 'Postal de Dakar (de Awa)' },
    }],
  },
  {
    id: 'd5-dario', day: 5, applicant: 'dario',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['¡Familia, segunda parte! Hoy vengo limpio: certificado original, sin típex. Mil ciento cuarenta, sí. Pero es que la pasión no computa.', 'Y le dejo un sobrecito, por las molestias. No lo abra delante de la cámara. Bueno, sí, ábralo: es contenido.'],
      docs: ['dario-dni', 'dario-ingresos', 'dario-padron', 'dario-sobre'],
      questions: [
        { id: 'sobre', ask: '¿Qué hay en el sobre?', answer: 'Cien euros. Colaboración pagada. Si me la da, usted gana cien y yo gano un vídeo. Win-win. Bueno, win-win-win: el chat también gana.' },
        { id: 'ingresos', ask: '¿Por qué pide la ayuda si gana 1.140?', answer: 'Para demostrar que se la dan a cualquiera. Si me la da, demuestro eso. Si no, demuestro que me discriminan. Gano siempre.' },
      ],
      onStamp: { NO: '¡Chat, ni con sobre! … Ya, ya, el artículo 2. Me lo leo en directo.', SI: '¡Chat, aprobado con sobre! Este sistema está podrido. Lo digo yo, que lo he podrido.' },
    }],
  },
  {
    id: 'd5-mateo', day: 5, applicant: 'mateo',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['Hoy ya no hace falta haber nacido aquí: vuelve lo de los seis meses. Lo tengo de sobra.', 'Pero me han dicho que ahora el problema es el buzón. Garrido, Bellido y Ortega. Muy exóticos.'],
      docs: ['mateo-dni', 'mateo-nomina', 'mateo-padron'],
      questions: [
        { id: 'quien', ask: '¿Quién más vive en su dirección?', answer: 'El presidente de la Asociación y Ortega, el de los folletos. El plan lo hicieron pensando en «los pisos patera de los extranjeros». Y ha caído nuestro buzón.' },
        { id: 'municipal', ask: '¿Su vivienda es municipal?', answer: 'Ojalá. Es de un fondo de inversión con nombre de flor.' },
      ],
      onStamp: { NO: 'Ayer por haber nacido en Badalona. Hoy por tener vecinos. Mañana, por existir.', SI: 'Gracias. Que conste que no he hecho trampas. Solo tengo vecinos.' },
    }],
  },
  {
    id: 'd5-presidente', day: 5, applicant: 'presidente',
    variants: [{
      when: { kind: 'always' }, mode: 'application',
      intro: ['¡Buenos días! Ernesto Bellido, presidente de la Asociación Vecinal. El del plan antifraude: ¿ha visto qué limpia está la cola?', 'Donde viven muchos, algo raro pasa. Y donde viven muchos moros, más. Lo mío es distinto: lo mío es tradición. Le traigo una carta que vale como certificado municipal. Lo digo yo, que la he escrito.'],
      docs: ['pres-dni', 'pres-pension', 'pres-padron', 'pres-carta'],
      questions: [
        { id: 'firma', ask: '¿Quién firma la carta?', answer: 'Yo. Como presidente, como vecino y como redactor. Tres firmas en una: eso es eficiencia.' },
        { id: 'listado', ask: '¿Su domicilio figura en el listado municipal?', answer: 'En ese listado, no. En el mío, en primera posición. ¿Le sirve el mío?' },
      ],
      onStamp: { NO: '¿Artículo seis? ¿A MÍ? ¡Si el artículo seis era para los otros! Esto es un ataque a la vecindad de toda la vida.', SI: 'Sabía que entendería el espíritu del plan. El espíritu, no la letra: la letra es para los demás.' },
    }],
  },
];

/** Cuántas personas sin guion (generadas) se suman a la cola de cada día de campaña. */
export const EXTRA_PEOPLE: Record<number, number> = { 1: 1, 2: 2, 3: 2, 4: 2, 5: 2, 6: 3, 7: 3, 8: 2, 9: 2, 10: 3 };
export const CAMPAIGN_DAYS = 10;

// los colegas: cuatro personajes que salen en un día al azar de cada partida (ver cameos.ts y gen.ts)
Object.assign(ADDRESSES, CAMEO_ADDRESSES);
Object.assign(APPLICANTS, CAMEO_APPLICANTS);
for (const d of CAMEO_DOCS) DOCS[d.id] = d;
APPOINTMENTS.push(...CAMEO_APPOINTMENTS);
Object.assign(ADDRESSES, CAMEO2_ADDRESSES);
Object.assign(APPLICANTS, CAMEO2_APPLICANTS);
for (const d of CAMEO2_DOCS) DOCS[d.id] = d;
APPOINTMENTS.push(...CAMEO2_APPOINTMENTS);
Object.assign(ADDRESSES, CAMEO3_ADDRESSES);
Object.assign(APPLICANTS, CAMEO3_APPLICANTS);
for (const d of CAMEO3_DOCS) DOCS[d.id] = d;
APPOINTMENTS.push(...CAMEO3_APPOINTMENTS);
Object.assign(ADDRESSES, CAMEO4_ADDRESSES);
Object.assign(APPLICANTS, CAMEO4_APPLICANTS);
for (const d of CAMEO4_DOCS) DOCS[d.id] = d;
APPOINTMENTS.push(...CAMEO4_APPOINTMENTS);
// segunda semana del modo historia (días 6-10)
Object.assign(ADDRESSES, STORY2_ADDRESSES);
Object.assign(APPLICANTS, STORY2_APPLICANTS);
for (const d of STORY2_DOCS) DOCS[d.id] = d;
Object.assign(DAYS, STORY2_DAYS);
APPOINTMENTS.push(...STORY2_APPOINTMENTS);
