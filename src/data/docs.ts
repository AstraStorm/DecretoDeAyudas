// Constructores de documentos: los usan los personajes fijos (cases.ts) y el
// generador de gente (gen.ts). Cada papel lleva las líneas que se ven y los
// hechos que acredita; si está falsificado, `flaw` y una pista visible (`tell`).
import type { Birthplace, DocDef, Look } from '../engine/types';

export const MUNICIPIO = 'Valdemora';

/** Código de nacionalidad que figura en la tarjeta. */
export const NAT_CODE: Record<string, string> = {
  'España': 'ESP', Marruecos: 'MAR', Rumanía: 'ROU', Ecuador: 'ECU', Colombia: 'COL', Senegal: 'SEN', China: 'CHN',
  Ucrania: 'UKR', Venezuela: 'VEN', 'Pakistán': 'PAK', 'Perú': 'PER', Argelia: 'DZA', Bolivia: 'BOL', Nigeria: 'NGA',
};

export const bp = (place: string, country = 'España'): Birthplace => ({
  place, country, foreign: country !== 'España', local: place === MUNICIPIO,
});

const dmy = (iso: string) => iso.split('-').reverse().join('/');
export const euros = (n: number) => `${n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' } as unknown as Intl.NumberFormatOptions)} €`;

export interface IdSpec {
  id: string;
  surname: string;
  name: string;
  sex: 'M' | 'F';
  /** Código de nacionalidad (ESP = DNI; cualquier otro = tarjeta de residencia). */
  nationality: string;
  born: string;
  birthplace: Birthplace;
  number: string;
  validUntil: string;
  address: string;
  /** Foto de otra persona (falsificación). */
  photo?: Look;
  flaw?: string;
  copy?: boolean;
}

export function idCard(o: IdSpec): DocDef {
  const dni = o.nationality === 'ESP';
  return {
    id: o.id, type: 'dni', title: o.copy ? 'Fotocopia de DNI' : dni ? 'DNI' : 'NIE · Tarjeta de residencia',
    lines: [
      ['Apellidos', o.surname.toUpperCase()], ['Nombre', o.name.toUpperCase()], ['Sexo', o.sex], ['Nacionalidad', o.nationality],
      ['Nacimiento', dmy(o.born)], ['Lugar de nacimiento', o.birthplace.place.toUpperCase() + (o.birthplace.foreign ? ` (${o.birthplace.country.toUpperCase()})` : '')],
      [dni ? 'DNI' : 'NIE', o.number], ['Validez', o.validUntil >= '2090' ? 'PERMANENTE' : dmy(o.validUntil)], ['Domicilio', o.address],
    ],
    facts: o.copy ? undefined : { identity: true, born: o.born, nationality: o.nationality, dni: o.number.replace(/\W/g, ''), birthplace: o.birthplace, validUntil: o.validUntil, flaw: o.flaw },
    photo: o.photo,
    tell: o.photo ? 'foto' : undefined,
  };
}

/** Pasaporte: vale como documento de identidad (lleva también el número personal). */
export function passport(o: IdSpec & { passNo: string }): DocDef {
  const d = idCard(o);
  return {
    ...d, type: 'pasaporte', title: o.nationality === 'ESP' ? 'Pasaporte · Reino de España' : `Pasaporte · ${o.birthplace.country}`,
    lines: [['Pasaporte', o.passNo], ...d.lines.filter(([k]) => k !== 'Domicilio').map(([k, v]) => (k === 'DNI' || k === 'NIE' ? ['Nº personal', v] as [string, string] : [k, v] as [string, string]))],
  };
}

/** Carnet de conducir: tiene foto y número, pero NO es documento de identidad para este trámite. */
export function license(o: IdSpec): DocDef {
  const d = idCard(o);
  return {
    id: o.id, type: 'carnet', title: 'Permiso de conducción',
    lines: [['Apellidos', o.surname.toUpperCase()], ['Nombre', o.name.toUpperCase()], ['Nacimiento', d.lines.find(([k]) => k === 'Nacimiento')![1]], ['DNI/NIE', o.number], ['Validez', d.lines.find(([k]) => k === 'Validez')![1]], ['Clase', 'B']],
    facts: { dni: o.number.replace(/\W/g, '') },
    photo: o.photo,
  };
}

export interface PaySpec {
  id: string;
  company: string;
  kind?: string;
  holder: string;
  dni?: string;
  role?: string;
  period?: string;
  amount: number;
  /** Importe original tapado con típex (falsificación de ingresos). */
  tipex?: number;
  flaw?: string;
  footer?: string;
}

export function payslip(o: PaySpec): DocDef {
  const lines: [string, string][] = [['Titular', o.holder]];
  if (o.dni) lines.push(['DNI/NIE', o.dni]);
  if (o.role) lines.push(['Puesto', o.role]);
  lines.push(['Periodo', o.period ?? 'Febrero 2026']);
  lines.push([/pensi|subsidio/i.test(o.kind ?? '') ? 'Importe mensual' : 'Líquido a percibir', euros(o.amount)]);
  return {
    id: o.id, type: 'nomina', title: `${o.kind ?? 'Nómina'} · ${o.company}`, lines, footer: o.footer,
    facts: { income: o.amount, pension: /pensi|subsidio/i.test(o.kind ?? '') || undefined, dni: o.dni?.replace(/\W/g, ''), flaw: o.tipex ? 'Importe de ingresos corregido con típex.' : o.flaw },
    tell: o.tipex ? 'tipex' : undefined,
  };
}

export interface PadronSpec {
  id: string;
  holder: string;
  dni?: string;
  address: string;
  since: string;
  noSeal?: boolean;
  flaw?: string;
  footer?: string;
  title?: string;
}

export function padron(o: PadronSpec): DocDef {
  const lines: [string, string][] = [['Persona', o.holder]];
  if (o.dni) lines.push(['DNI/NIE', o.dni]);
  lines.push(['Domicilio', o.address], ['Alta en el padrón', dmy(o.since)]);
  return {
    id: o.id, type: 'padron', title: o.title ?? 'Certificado de empadronamiento', lines, footer: o.footer,
    facts: { padronSince: o.since, dni: o.dni?.replace(/\W/g, ''), flaw: o.noSeal ? 'Certificado de padrón sin sello ni firma: no es oficial.' : o.flaw },
    tell: o.noSeal ? 'sinsello' : undefined,
  };
}

export function eviction(id: string, holder: string, address: string, when: string, burofax = false): DocDef {
  return burofax
    ? { id, type: 'desahucio', title: 'Burofax · Requerimiento de desalojo', lines: [['Destinatario/a', holder], ['Inmueble', address], ['Plazo', when]], facts: { eviction: true } }
    : { id, type: 'desahucio', title: 'Juzgado de 1ª Instancia nº 3 · Aviso de lanzamiento', lines: [['Demandado/a', holder], ['Inmueble', address], ['Fecha prevista', when]], footer: 'Se ruega puntualidad.', facts: { eviction: true } };
}

export function familyBook(id: string, child: string, born: string, parent: string, address: string, footer?: string): DocDef {
  return {
    id, type: 'familia', title: 'Libro de familia · Hoja de inscripción',
    lines: [['Hijo/a', child], ['Nacimiento', dmy(born)], ['Progenitor/a', parent], ['Convivencia', `Acreditada (${address})`]],
    footer, facts: { minor: true },
  };
}

/** Sobre con dinero: un soborno. Si `fake`, los billetes son falsos (le timan a usted). */
export function envelope(id: string, amount: number, fake: boolean, note: string): DocDef {
  return { id, type: 'sobre', title: 'Sobre cerrado', lines: [['Nota', note], ['Contenido', `${amount} € en billetes`]], facts: { bribe: { amount, fake } } };
}
