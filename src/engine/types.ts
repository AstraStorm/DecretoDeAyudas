// Tipos compartidos por datos, motor de reglas, estado y UI.

/** Día de juego: 1-5 son la campaña; del 6 en adelante, modo infinito. */
export type DayNum = number;
export type Verdict = 'SI' | 'NO' | 'PROV';

/** Cómo consta un dato: acreditado por documento, solo declarado de palabra, o ausente. */
export type Evidence = 'proven' | 'declared' | 'missing';

// ------------------------------------------------------------------ decretos

export type ArticleRule =
  /** Validez documental: hace falta un documento de identidad vigente y ningún papel puede estar alterado. */
  | { kind: 'validity' }
  /** Requisito de ingresos: ingreso mensual estrictamente menor que `below`. */
  | { kind: 'income'; below: number; /** Banda: además, ingresos de al menos `above`. */ above?: number }
  /** Edad (a la fecha del expediente, según el documento de identidad). */
  | { kind: 'age'; min?: number; max?: number }
  /** Hace falta acreditar un menor a cargo (libro de familia). */
  | { kind: 'minorRequired' }
  /** Solo rentas del trabajo: pensiones y subsidios no cuentan. */
  | { kind: 'workersOnly' }
  /** Solo pueden cobrar las nacionalidades listadas (código del documento: ESP, MAR…). */
  | { kind: 'nationality'; allow: string[] }
  /** Solo los nacidos en `countries` (o en el municipio, si `local`), salvo que acrediten `orPadronMonths` de padrón. */
  | { kind: 'bornIn'; countries?: string[]; local?: boolean; orPadronMonths?: number }
  /**
   * Padrón: meses completos mínimos. `minForeign` si nació fuera de España;
   * `byCountry` fija el mínimo según el país de nacimiento (0 = exento).
   */
  | { kind: 'padron'; min: number; minForeign?: number; byCountry?: Record<string, number> }
  /** Urgencia: pago provisional si solo falta acreditar el padrón y lo declarado cumple. */
  | { kind: 'urgency'; requires: 'eviction'; pending: 'padron' }
  /** Modificador: con menor a cargo acreditado, el mínimo de padrón baja a `min`. */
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

export interface Birthplace {
  place: string;
  /** País de nacimiento en castellano («España», «Marruecos»…). */
  country: string;
  foreign: boolean;
  /** Nacido en el propio municipio (Valdemora). */
  local?: boolean;
}

/** Hechos que un documento aporta al expediente. */
export interface DocFacts {
  income?: number;
  /** Fecha de alta en el padrón (AAAA-MM-DD). */
  padronSince?: string;
  birthplace?: Birthplace;
  eviction?: boolean;
  minor?: boolean;
  /** El documento acredita que el domicilio es un alojamiento municipal. */
  municipalHousing?: string;
  address?: string;
  /** Número de documento de la persona que figura en el papel (para cruzar datos). */
  dni?: string;
  /** Es un documento de identidad (DNI o tarjeta de residencia). */
  identity?: boolean;
  /** Código de nacionalidad (solo en documentos de identidad). */
  nationality?: string;
  /** Fecha de nacimiento (AAAA-MM-DD, solo en documentos de identidad). */
  born?: string;
  /** Los ingresos son una pensión o un subsidio, no un sueldo. */
  pension?: boolean;
  /** Fecha de caducidad del documento de identidad (AAAA-MM-DD). */
  validUntil?: string;
  /** Falsificación visible en el papel; el texto es lo que dirá la auditoría. */
  flaw?: string;
  /** Sobre con dinero que acompaña a los papeles. */
  bribe?: { amount: number; fake: boolean };
}

export type DocType =
  | 'dni' | 'nomina' | 'padron' | 'resguardo' | 'desahucio' | 'ficha' | 'familia' | 'carta' | 'aviso'
  | 'registro' | 'listado' | 'nota' | 'mojado' | 'sobre' | 'multa' | 'resolucion' | 'busca' | 'pasaporte' | 'carnet';

export interface DocDef {
  id: string;
  /** Tipo de papel (para estilo y para elegir «documento que falta»). */
  type: DocType;
  title: string;
  /** Líneas visibles: [etiqueta, valor]. */
  lines: [string, string][];
  /** Pie de documento (sellos, garabatos). */
  footer?: string;
  facts?: DocFacts;
  /** Aspecto de la foto (DNI): si no es el del titular, la foto es de otra persona. */
  photo?: Look;
  /** Detalles visuales de la falsificación para el dibujo del papel. */
  tell?: 'tipex' | 'sinsello' | 'foto';
  /** Cartel de busca y captura: caras, nombres y delitos. */
  faces?: { name: string; look: Look; crime: string }[];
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
  /** Marca de la historia que se activa al hacer esta pregunta. */
  flag?: string;
}

/** Condición sobre lo que pasó en visitas anteriores del mismo solicitante. */
export type HistoryCondition =
  | { kind: 'always' }
  | { kind: 'provisionalPending' }
  | { kind: 'lastVerdict'; verdict: Verdict }
  | { kind: 'neverPaid' };

/** Regalo que deja la persona si se le concede la ayuda (se cuelga en la pared). */
export interface Gift {
  kind: 'gato' | 'casa' | 'sol' | 'flores' | 'corazon' | 'postal' | 'estampita' | 'marcapaginas' | 'iman' | 'comedor' | 'foto' | 'chapa' | 'chapa-politica' | 'skin' | 'ficha';
  label: string;
}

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
  gift?: Gift;
  /** Marcas de la historia según cómo se resuelva (SÍ, NO…). */
  flagOnStamp?: Partial<Record<Verdict, string>>;
  /** Historia personal que cuenta si se le escucha (cuesta minutos de reloj). */
  story?: string[];
  /** Pista visible de que algo le pasa (antes de escucharle). */
  storyHint?: string;
}

/** Aspecto del retrato: lo básico más rasgos, ropa y accesorios opcionales. */
export interface Look {
  skin: string;
  hair: string;
  shirt: string;
  hairStyle: 'short' | 'long' | 'bald' | 'bun' | 'curly' | 'ponytail' | 'quiff' | 'perm' | 'wrap' | 'dreads' | 'slick';
  face?: 'oval' | 'round' | 'long' | 'square';
  /** 0 joven · 1 mediana edad · 2 mayor (arrugas). */
  age?: 0 | 1 | 2;
  eyes?: string;
  brows?: 'flat' | 'smug' | 'worried';
  browColor?: string;
  tired?: boolean;
  beard?: 'full' | 'stubble' | 'mustache';
  glasses?: 'round' | 'square' | 'sun';
  earrings?: boolean;
  outfit?: 'tee' | 'collar' | 'tie' | 'hoodie' | 'vest' | 'apron' | 'cardigan' | 'scrubs' | 'polo' | 'chandal' | 'pijo' | 'patches';
  accessory?: 'cap' | 'headphones' | 'phone' | 'pearls' | 'pin' | 'chain';
  /** Aros grandes. */
  hoops?: boolean;
  /** Quemado por el sol (guiri). */
  sunburn?: boolean;
  /** Rasgos sueltos: pecas, lunar, cicatriz, piercing en la nariz, tatuaje en el cuello. */
  freckles?: boolean;
  mole?: boolean;
  scar?: boolean;
  nosering?: boolean;
  tattoo?: boolean;
  /** Gorro de lana. */
  beanie?: boolean;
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
  /** Voz: femenina o masculina (para la síntesis de voz). */
  voice?: 'f' | 'm';
  /** Generado al azar (modo infinito y relleno de la cola). */
  generated?: boolean;
  /** Idiomas de voz preferidos para el acento (la voz de ese idioma lee el castellano). */
  accent?: string[];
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

/** Suceso del Gobierno que explica el decreto del día (portada del periódico). */
export interface GovEvent {
  paper: string;
  headline: string;
  sub: string;
  small: string[];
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
  event: GovEvent;
  memo: string[];
  homeLine: string;
  chatter: string[];
}
