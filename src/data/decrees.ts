// Decretos de la demo. Para cambiar una regla, edita el `rule` del artículo;
// para añadir un decreto, crea un artículo con id nuevo y lístalo en `articles`.
import type { Article, Decree } from '../engine/types';

export const ARTICLES: Record<string, Article> = {
  'art-ingresos': {
    id: 'art-ingresos',
    num: '1',
    title: 'Umbral de ingresos',
    text: 'Se concede una ayuda de **200 €** a la persona solicitante cuyos ingresos mensuales sean **inferiores a 900 €**.',
    rule: { kind: 'income', below: 900 },
  },
  'art-padron-v1': {
    id: 'art-padron-v1',
    num: '2',
    title: 'Empadronamiento',
    text: 'La persona solicitante deberá **acreditar seis meses completos** de empadronamiento en el municipio.',
    rule: { kind: 'padron', min: 6 },
  },
  'art-urgencia': {
    id: 'art-urgencia',
    num: '3',
    title: 'Urgencia por desahucio',
    text:
      'Con **aviso de desahucio**, podrá abonarse la ayuda de forma **provisional** si el **único requisito pendiente es acreditar el padrón**. ' +
      'El certificado deberá aportarse **al día siguiente**. Este artículo suple la falta del documento cuando la **antigüedad declarada cumple el mínimo**. ' +
      'Una **fecha acreditada inferior al mínimo** sigue siendo insuficiente.',
    rule: { kind: 'urgency', requires: 'eviction', pending: 'padron' },
  },
  'art-padron-v2': {
    id: 'art-padron-v2',
    num: '2',
    title: 'Empadronamiento (actualizado)',
    text: 'Se exigen **seis meses** de empadronamiento como regla general y **doce meses si la persona titular nació fuera del país**.',
    rule: { kind: 'padron', min: 6, minForeign: 12 },
  },
  'art-menor': {
    id: 'art-menor',
    num: '4',
    title: 'Menores a cargo',
    text: 'Si la persona solicitante **acredita un menor a su cargo**, el mínimo de empadronamiento **vuelve a ser de seis meses**.',
    rule: { kind: 'minorRelief', min: 6 },
  },
  'art-domicilio': {
    id: 'art-domicilio',
    num: '5',
    title: 'Domicilios saturados',
    text:
      'Si **tres o más solicitudes de hogares distintos** comparten domicilio en el **registro del día**, se **suspenden los pagos** a esa dirección. ' +
      'El recuento se consulta antes de sellar y **queda fijo durante todo el turno**.',
    rule: { kind: 'addressSuspension', threshold: 3 },
  },
  'art-municipal': {
    id: 'art-municipal',
    num: '6',
    title: 'Alojamientos municipales',
    text: 'Los alojamientos que figuren en el **listado municipal de alojamientos** están **exentos del artículo 5**.',
    rule: { kind: 'municipalExemption' },
  },
};

export const DECREES: Record<string, Decree> = {
  D01: {
    id: 'D01',
    day: 1,
    title: 'Decreto 01 · Ayudas extraordinarias al alquiler',
    articles: ['art-ingresos', 'art-padron-v1', 'art-urgencia'],
    changed: ['art-ingresos', 'art-padron-v1', 'art-urgencia'],
    preamble: 'Entrada en vigor: hoy. Derogado: lo de ayer, sea lo que fuere.',
  },
  D02: {
    id: 'D02',
    day: 2,
    title: 'Decreto 02 · Modificación del Decreto 01',
    articles: ['art-ingresos', 'art-padron-v2', 'art-urgencia', 'art-menor'],
    changed: ['art-padron-v2', 'art-menor'],
    preamble: 'Siguen vigentes los artículos 1 y 3 del Decreto 01.',
    circular: '«Para simplificar el trámite, hemos añadido una excepción a la excepción.»',
  },
  D03: {
    id: 'D03',
    day: 3,
    title: 'Decreto 03 · Plan Antifraude Vecinal',
    articles: ['art-ingresos', 'art-padron-v2', 'art-urgencia', 'art-menor', 'art-domicilio', 'art-municipal'],
    changed: ['art-domicilio', 'art-municipal'],
    preamble: 'Siguen vigentes las reglas del Decreto 02.',
    circular: '«El registro de domicilios del día está en su bandeja. No lo pierda: es el único.»',
  },
};

export const DECREE_ORDER = ['D01', 'D02', 'D03'];
