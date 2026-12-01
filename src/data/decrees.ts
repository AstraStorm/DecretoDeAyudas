// Decretos de la campaña. Para cambiar una regla, edita el `rule` del artículo;
// para añadir un decreto, crea un artículo con id nuevo y lístalo en `articles`.
// El modo infinito añade decretos y artículos generados (src/data/gen.ts).
import type { Article, Decree } from '../engine/types';

export const ARTICLES: Record<string, Article> = {
  'art-validez': {
    id: 'art-validez', num: '1', title: 'Validez de los documentos',
    text: 'Es obligatorio un **documento de identidad vigente**: **DNI, tarjeta de residencia (NIE) o pasaporte**. El **carnet de conducir no sirve**. Cualquier papel **caducado, corregido a mano o con datos que no coinciden** con la identidad obliga a **denegar**.',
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

// ------------------------------------------------------------------ segunda semana (historia)
Object.assign(ARTICLES, {
  'art-ingresos-850': {
    id: 'art-ingresos-850', num: '2', title: 'Umbral de ingresos (austeridad)',
    text: 'Por **austeridad**, la ayuda es para quien acredite ingresos **inferiores a 850 €**. La ayuda sigue siendo de 200 €; la austeridad es para usted.',
    rule: { kind: 'income', below: 850 },
  },
  'art-ingresos-700': {
    id: 'art-ingresos-700', num: '2', title: 'Umbral de ingresos (en extinción)',
    text: 'Solo para quien acredite ingresos **inferiores a 700 €**. «Para los que de verdad lo necesitan», dice el preámbulo. Los que de verdad lo necesitan ganan 720.',
    rule: { kind: 'income', below: 700 },
  },
  'art-padron-v9': {
    id: 'art-padron-v9', num: '3', title: 'Empadronamiento (endurecido)',
    text: '**Doce meses** de padrón como regla general y **veinticuatro** si la persona **nació fuera de España**.',
    rule: { kind: 'padron', min: 12, minForeign: 24 },
  },
  'art-espana': {
    id: 'art-espana', num: '3', title: 'Nacidos en España',
    text: 'Solo cobran los **nacidos en España** o quienes acrediten **cinco años (60 meses) de padrón**. Tener DNI **no basta**: «español es quien nace aquí», según el ministro, que nació en Andorra.',
    rule: { kind: 'bornIn', countries: ['España'], orPadronMonths: 60 },
  },
});

export const DECREES: Record<string, Decree> = {
  D06: {
    id: 'D06', day: 6, title: 'Decreto 06 · Austeridad',
    articles: ['art-validez', 'art-ingresos-850', 'art-padron-v1', 'art-menor', 'art-urgencia'],
    changed: ['art-ingresos-850'],
    preamble: 'Tras los disturbios del fin de semana, el alcalde decreta «austeridad». Su sueldo no está incluido.',
    circular: '«Ahora 850. Si alguien gana 849, desconfíe.»',
  },
  D07: {
    id: 'D07', day: 7, title: 'Decreto 07 · Censo de Lealtad',
    articles: ['art-validez', 'art-ingresos-850', 'art-nacional', 'art-padron-v1', 'art-menor'],
    changed: ['art-nacional'],
    preamble: 'A una semana de las elecciones municipales, vuelve la Prioridad Nacional «con otro nombre y la misma letra».',
    circular: '«Bruselas tarda una semana en enterarse. Aproveche.»',
  },
  D08: {
    id: 'D08', day: 8, title: 'Decreto 08 · Visita del Ministro',
    articles: ['art-validez', 'art-ingresos-850', 'art-espana', 'art-domicilio', 'art-municipal'],
    changed: ['art-espana', 'art-domicilio'],
    preamble: 'El Ministro visita Valdemora para una foto. Hasta que se vaya, «español es quien nace aquí».',
    circular: '«Hoy hay inspección sorpresa. Sorpresa para usted: a nosotros ya nos han avisado.»',
  },
  D09: {
    id: 'D09', day: 9, title: 'Decreto 09 · Ayuda en Extinción',
    articles: ['art-validez', 'art-ingresos-700', 'art-padron-v9', 'art-menor', 'art-urgencia'],
    changed: ['art-ingresos-700', 'art-padron-v9'],
    preamble: 'La partida presupuestaria se agota. Se mantiene la ayuda «para que no se diga».',
    circular: '«Cuantos menos SÍ, más dura la partida. Haga cuentas.»',
  },
  D10: {
    id: 'D10', day: 10, title: 'Decreto 10 · El Último Decreto',
    articles: ['art-validez', 'art-ingresos-700', 'art-nacional', 'art-arraigo'],
    changed: ['art-nacional', 'art-arraigo'],
    preamble: 'Día de elecciones. El alcalde firma su último decreto «por si acaso». Mañana, quien gane, firmará otro.',
    circular: '«Hoy no hay que dar ninguna ayuda. Pero si la da, que sea a un votante.»',
  },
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

export const DECREE_ORDER: string[] = ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09', 'D10'];
