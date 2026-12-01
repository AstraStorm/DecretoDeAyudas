// Tipos compartidos por datos, motor de reglas, estado y UI.

export type DayNum = 1 | 2 | 3;
export type Verdict = 'SI' | 'NO' | 'PROV';

/** Cómo consta un dato: acreditado por documento, solo declarado de palabra, o ausente. */
export type Evidence = 'proven' | 'declared' | 'missing';

// ------------------------------------------------------------------ decretos

export type ArticleRule =
  /** Requisito de ingresos: ingreso mensual estrictamente menor que `below`. */
  | { kind: 'income'; below: number }
  /** Requisito de padrón: meses completos mínimos; `minForeign` si nació fuera del país. */
  | { kind: 'padron'; min: number; minForeign?: number }
  /** Urgencia: pago provisional si solo falta acreditar el padrón y lo declarado cumple. */
  | { kind: 'urgency'; requires: 'eviction'; pending: 'padron' }
  /** Modificador: con menor a cargo acreditado, el mínimo de padrón vuelve a `min`. */
  | { kind: 'minorRelief'; min: number }
  /** Suspensión por domicilio con `threshold` o más hogares en el registro del día. */
  | { kind: 'addressSuspension'; threshold: number }
  /** Exención de la suspensión para alojamientos del listado municipal. */
  | { kind: 'municipalExemption' };

export interface Article {
  /** Identificador estable (no cambia aunque cambie el texto o el número). */
  id: string;
  num: string;
  title: string;
  text: string;
  rule: ArticleRule;
}

export interface Decree {
  id: string;
  day: DayNum;
  title: string;
  /** Artículos vigentes, en orden. */
  articles: string[];
  /** Artículos nuevos o modificados respecto al decreto anterior (se subrayan). */
  changed: string[];
  circular?: string;
  /** Nota sobre lo que sigue vigente. */
  preamble?: string;
}

// ------------------------------------------------------------------ documentos

/** Hechos que un documento aporta al expediente. */
export interface DocFacts {
  income?: number;
  /** Fecha de alta en el padrón (AAAA-MM-DD). */
  padronSince?: string;
  birthplace?: { place: string; foreign: boolean };
  eviction?: boolean;
  minor?: boolean;
  /** El documento acredita que el domicilio es un alojamiento municipal. */
  municipalHousing?: string;
  address?: string;
  dni?: string;
}

export interface DocDef {
  id: string;
  /** Tipo de papel (para estilo y para elegir «documento que falta»). */
  type: 'dni' | 'nomina' | 'padron' | 'resguardo' | 'desahucio' | 'ficha' | 'familia' | 'carta' | 'aviso' | 'registro' | 'listado' | 'nota' | 'mojado';
  title: string;
  /** Líneas visibles: [etiqueta, valor]. Admite {hoy} en los valores. */
  lines: [string, string][];
  /** Pie de documento (sellos, garabatos). */
  footer?: string;
  facts?: DocFacts;
}

/** Tipos de documento que se pueden marcar como «pendiente» en un provisional. */
export const MISSING_DOC_TYPES: { id: string; label: string }[] = [
  { id: 'padron', label: 'Certificado de empadronamiento' },
  { id: 'nomina', label: 'Justificante de ingresos' },
  { id: 'desahucio', label: 'Aviso de desahucio' },
  { id: 'dni', label: 'Documento de identidad' },
];

// ------------------------------------------------------------------ citas

/** Lo que el solicitante dice de palabra (no acredita nada). */
export interface Declaration {
  padronMonths?: number;
}

export interface Question {
  id: string;
  ask: string;
  answer: string;
  /** Documentos que entrega al responder. */
  gives?: string[];
  declares?: Declaration;
}

/** Condición sobre lo que pasó en visitas anteriores del mismo solicitante. */
export type HistoryCondition =
  | { kind: 'always' }
  | { kind: 'provisionalPending' }
  | { kind: 'lastVerdict'; verdict: Verdict }
  | { kind: 'neverPaid' };

export interface CaseVariant {
  when: HistoryCondition;
  /** 'application' = solicitud nueva; 'closing' = cierre de un provisional pendiente. */
  mode: 'application' | 'closing';
  intro: string[];
  docs: string[];
  /** Hechos declarados desde el principio. */
  declares?: Declaration;
  questions: Question[];
  /** Frases al sellar según el resultado. */
  onStamp?: Partial<Record<Verdict, string>>;
}

/** Aspecto del retrato: lo básico más rasgos, ropa y accesorios opcionales. */
export interface Look {
  skin: string;
  hair: string;
  shirt: string;
  hairStyle: 'short' | 'long' | 'bald' | 'bun' | 'curly' | 'ponytail' | 'quiff' | 'perm' | 'wrap';
  face?: 'oval' | 'round' | 'long' | 'square';
  /** 0 joven · 1 mediana edad · 2 mayor (arrugas). */
  age?: 0 | 1 | 2;
  eyes?: string;
  brows?: 'flat' | 'smug' | 'worried';
  browColor?: string;
  tired?: boolean;
  beard?: 'full' | 'stubble' | 'mustache';
  glasses?: 'round' | 'square';
  earrings?: boolean;
  outfit?: 'tee' | 'collar' | 'tie' | 'hoodie' | 'vest' | 'apron' | 'cardigan' | 'scrubs';
  accessory?: 'cap' | 'headphones' | 'phone' | 'pearls' | 'pin';
  /** Color del pañuelo (wrap), gorra o prenda interior. */
  accent?: string;
}

export interface Applicant {
  id: string;
  name: string;
  /** Hogar (para el registro de domicilios). */
  household: string;
  address: string;
  look: Look;
}

export interface Appointment {
  id: string;
  day: DayNum;
  applicant: string;
  /** Variantes por historial; se usa la primera cuya condición se cumple. */
  variants: CaseVariant[];
}

export interface AddressInfo {
  id: string;
  label: string;
}

export interface DaySetup {
  day: DayNum;
  date: string;
  dateLabel: string;
  decree: string;
  /** Documentos que hay sobre la mesa todo el día (notas, registros, listados). */
  deskDocs: string[];
  /** Registro de solicitudes por domicilio del día (fijo durante el turno): dirección → hogares. */
  addressRegistry?: Record<string, string[]>;
  morning: string[];
}
