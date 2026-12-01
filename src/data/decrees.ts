// Decretos de la campaña. Para cambiar una regla, edita el `rule` del artículo;
// para añadir un decreto, crea un artículo con id nuevo y lístalo en `articles`.
// El modo infinito añade decretos y artículos generados (src/data/gen.ts).
import type { Article, Decree } from '../engine/types';

export const ARTICLES: Record<string, Article> = {
  'art-validez': {
    id: 'art-validez', num: '1', title: 'Validez de los documentos',
    text: 'Es obligatorio un **documento de identidad vigente** (DNI o tarjeta de residencia). Cualquier papel **caducado, corregido a mano o con datos que no coinciden** con la identidad obliga a **denegar**.',
    rule: { kind: 'validity' },
  },
  'art-ingresos': {
    id: 'art-ingresos', num: '2', title: 'Umbral de ingresos',
    text: 'Se concede una ayuda de **200 €** a quien acredite ingresos mensuales **inferiores a 900 €**.',
    rule: { kind: 'income', below: 900 },
  },
  'art-nacional': {
    id: 'art-nacional', num: '3', title: 'Prioridad nacional',
    text: 'Solo pueden cobrar las personas de **nacionalidad española** (con **DNI**). Las tarjetas de residencia (NIE) **no dan derecho** a la ayuda. Lo que diga una ficha interna no acredita nada: **manda el documento de identidad**.',
    rule: { kind: 'nationality', allow: ['ESP'] },
  },
  'art-padron-v1': {
    id: 'art-padron-v1', num: '3', title: 'Empadronamiento',
    text: 'Se exigen **seis meses completos** de padrón como regla general y **doce meses si la persona nació fuera de España**.',
    rule: { kind: 'padron', min: 6, minForeign: 12 },
  },
  'art-menor': {
    id: 'art-menor', num: '4', title: 'Menores a cargo',
    text: 'Si la persona solicitante **acredita un menor a su cargo** (libro de familia), el mínimo de padrón **baja a seis meses**.',
    rule: { kind: 'minorRelief', min: 6 },
  },
  'art-padron-v3': {
    id: 'art-padron-v3', num: '3', title: 'Empadronamiento (Convenio Mediterráneo)',
    text: 'Seis meses de padrón como regla general y **doce si nació fuera**. Por el Convenio Mediterráneo, las personas **nacidas en Marruecos quedan exentas** del padrón. Por **reciprocidad**, las **nacidas en España** deben acreditar **doce meses**.',
    rule: { kind: 'padron', min: 6, minForeign: 12, byCountry: { Marruecos: 0, 'España': 12 } },
  },
  'art-urgencia': {
    id: 'art-urgencia', num: '5', title: 'Urgencia por desahucio',
    text:
      'Con **aviso de desahucio**, podrá abonarse la ayuda de forma **provisional** si el **único requisito pendiente es acreditar el padrón**. ' +
      'El certificado deberá aportarse **al día siguiente**. Suple la falta del documento cuando la **antigüedad declarada cumple el mínimo**. ' +
      'Una **fecha acreditada inferior al mínimo** sigue siendo insuficiente.',
    rule: { kind: 'urgency', requires: 'eviction', pending: 'padron' },
  },
  'art-arraigo': {
    id: 'art-arraigo', num: '3', title: 'Arraigo de sangre',
    text: 'Solo pueden cobrar las personas **nacidas en Valdemora** o que acrediten **diez años (120 meses) de padrón** en el municipio. Haber nacido en otra parte de España **no cuenta**: aquí se es de aquí o no se es.',
    rule: { kind: 'bornIn', local: true, orPadronMonths: 120 },
  },
  'art-domicilio': {
    id: 'art-domicilio', num: '6', title: 'Domicilios saturados',
    text:
      'Si **tres o más solicitudes de hogares distintos** comparten domicilio en el **registro del día**, se **suspenden los pagos** a esa dirección. ' +
      'El recuento se consulta antes de sellar y **queda fijo durante todo el turno**.',
    rule: { kind: 'addressSuspension', threshold: 3 },
  },
  'art-municipal': {
    id: 'art-municipal', num: '7', title: 'Alojamientos municipales',
    text: 'Los alojamientos que figuren en el **listado municipal de alojamientos** están **exentos del artículo 6**.',
    rule: { kind: 'municipalExemption' },
  },
};

export const DECREES: Record<string, Decree> = {
  D01: {
    id: 'D01', day: 1,
    title: 'Decreto 01 · Prioridad Nacional',
    articles: ['art-validez', 'art-ingresos', 'art-nacional'],
    changed: ['art-validez', 'art-ingresos', 'art-nacional'],
    preamble: 'Primer decreto del nuevo gobierno municipal. «Los de aquí, primero.»',
    circular: 'Hoy solo hace falta mirar dos papeles: identidad e ingresos.',
  },
  D02: {
    id: 'D02', day: 2,
    title: 'Decreto 02 · Corrección por Bruselas',
    articles: ['art-validez', 'art-ingresos', 'art-padron-v1', 'art-menor'],
    changed: ['art-padron-v1', 'art-menor'],
    preamble: 'Queda sin efecto el artículo 3 del Decreto 01 por orden europea. Se sustituye por algo «equivalente pero legal».',
    circular: '«Si no se puede discriminar por pasaporte, se discrimina por calendario.»',
  },
  D03: {
    id: 'D03', day: 3,
    title: 'Decreto 03 · Convenio Mediterráneo',
    articles: ['art-validez', 'art-ingresos', 'art-padron-v3', 'art-menor', 'art-urgencia'],
    changed: ['art-padron-v3', 'art-urgencia'],
    preamble: 'Firmado anoche entre el Ministerio y el Reino de Marruecos. El Ayuntamiento se ha enterado por la radio.',
    circular: '«Lo firma Madrid, lo aplica usted y lo paga quien esté en la cola.»',
  },
  D04: {
    id: 'D04', day: 4,
    title: 'Decreto 04 · Arraigo de Sangre',
    articles: ['art-validez', 'art-ingresos', 'art-arraigo'],
    changed: ['art-arraigo'],
    preamble: 'Tras las elecciones de ayer. Se suspende el Convenio Mediterráneo «hasta nueva patera».',
    circular: '«Si nació en el hospital comarcal, consulte con Jefatura: aún estamos votando si cuenta.»',
  },
  D05: {
    id: 'D05', day: 5,
    title: 'Decreto 05 · Plan Antifraude Vecinal',
    articles: ['art-validez', 'art-ingresos', 'art-padron-v1', 'art-menor', 'art-urgencia', 'art-domicilio', 'art-municipal'],
    changed: ['art-padron-v1', 'art-domicilio', 'art-municipal'],
    preamble: 'El Constitucional suspende el Arraigo de Sangre. Vuelve el padrón del Decreto 02, y llega el plan de la Asociación Vecinal.',
    circular: '«El registro de domicilios del día está en su mesa. No lo pierda: es el único.»',
  },
};

export const DECREE_ORDER: string[] = ['D01', 'D02', 'D03', 'D04', 'D05'];
