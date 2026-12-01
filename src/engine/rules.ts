// Motor de reglas: reúne los hechos de un expediente (documentos + lo que el
// solicitante declara) y los evalúa contra un decreto. No conoce casos
// concretos: todo sale de src/data (o del generador de gente).
import { ARTICLES, DECREES, DECREE_ORDER } from '../data/decrees';
import { DOCS } from '../data/cases';
import type { Article, ArticleRule, Birthplace, Declaration, Decree, Evidence, Verdict } from './types';

export interface CaseFacts {
  income: { status: Evidence; value?: number; pension?: boolean };
  /** Fecha de nacimiento según la identidad. */
  born?: string;
  /** Fecha del expediente (para calcular la edad). */
  refDate: string;
  padron: { status: Evidence; months?: number; since?: string };
  birthplace?: Birthplace;
  /** Hay documento de identidad entre los papeles. */
  identity: boolean;
  nationality?: string;
  /** Falsificaciones, caducidades y datos que no cuadran. */
  flaws: string[];
  eviction: boolean;
  minor: boolean;
  address: string;
  /** Domicilios acreditados como alojamiento municipal por algún documento a la vista. */
  municipal: string[];
}

/** Meses completos entre dos fechas AAAA-MM-DD. */
export function fullMonths(since: string, today: string): number {
  const [y1, m1, d1] = since.split('-').map(Number);
  const [y2, m2, d2] = today.split('-').map(Number);
  let months = (y2 - y1) * 12 + (m2 - m1);
  if (d2 < d1) months -= 1;
  return Math.max(0, months);
}

const fmtDate = (iso: string) => iso.split('-').reverse().join('/');

/** Hechos a partir de los documentos que el jugador tiene delante y lo declarado. */
export function collectFacts(docIds: string[], declared: Declaration, address: string, refDate: string): CaseFacts {
  const f: CaseFacts = { income: { status: 'missing' }, padron: { status: 'missing' }, identity: false, flaws: [], eviction: false, minor: false, address, municipal: [], refDate };
  let idNumber: string | undefined;
  const numbers: string[] = [];
  for (const id of docIds) {
    const d = DOCS[id]?.facts;
    if (!d) continue;
    if (d.income !== undefined) f.income = { status: 'proven', value: d.income, pension: d.pension };
    if (d.padronSince) f.padron = { status: 'proven', since: d.padronSince, months: fullMonths(d.padronSince, refDate) };
    if (d.birthplace) f.birthplace = d.birthplace;
    if (d.eviction) f.eviction = true;
    if (d.minor) f.minor = true;
    if (d.municipalHousing) f.municipal.push(d.municipalHousing);
    if (d.flaw) f.flaws.push(d.flaw);
    if (d.identity) {
      f.identity = true;
      if (d.nationality) f.nationality = d.nationality;
      if (d.born) f.born = d.born;
      if (d.dni) idNumber = d.dni;
      if (d.validUntil && d.validUntil < refDate) f.flaws.push(`Documento de identidad caducado el ${fmtDate(d.validUntil)}.`);
    } else if (d.dni) numbers.push(d.dni);
  }
  if (idNumber && numbers.some((n) => n !== idNumber)) f.flaws.push('El número de documento de un papel no coincide con el de su identidad.');
  if (f.padron.status === 'missing' && declared.padronMonths !== undefined) f.padron = { status: 'declared', months: declared.padronMonths };
  return f;
}

export type ReqStatus = 'met' | 'fail' | 'missing';

export interface Requirement {
  articleId: string;
  status: ReqStatus;
  /** Explicación corta para la auditoría y el expediente. */
  detail: string;
}

export interface Assessment {
  decreeId: string;
  requirements: Requirement[];
  padronMin?: number;
  /** Artículos que justifican un SÍ (si procede). */
  siArticles: string[];
  canSI: boolean;
  /** Pago provisional posible (artículo de urgencia). */
  canPROV: boolean;
  provArticle?: string;
  /** Artículos que fundamentan válidamente un NO. */
  noReasons: string[];
  suspended: boolean;
  exemptBy?: string;
}

function find(decree: Decree, kind: ArticleRule['kind']): Article | undefined {
  return decree.articles.map((id) => ARTICLES[id]).find((a) => a.rule.kind === kind);
}

/** Recuento de hogares distintos por domicilio en el registro del día. */
export type Registry = Record<string, string[]> | undefined;

export function assess(facts: CaseFacts, decreeId: string, registry: Registry): Assessment {
  const decree = DECREES[decreeId];
  const reqs: Requirement[] = [];
  const si: string[] = [];

  // validez: no se cita para conceder, pero un papel falso obliga a denegar
  const val = find(decree, 'validity');
  if (val) {
    const status: ReqStatus = !facts.identity ? 'missing' : facts.flaws.length ? 'fail' : 'met';
    reqs.push({ articleId: val.id, status, detail: status === 'missing' ? 'Sin documento de identidad' : status === 'fail' ? facts.flaws[0] : 'Documentación en regla' });
  }

  const inc = find(decree, 'income');
  if (inc && inc.rule.kind === 'income') {
    const r = inc.rule;
    const v = facts.income.value!;
    const status: ReqStatus = facts.income.status !== 'proven' ? 'missing' : v < r.below && (r.above === undefined || v >= r.above) ? 'met' : 'fail';
    reqs.push({ articleId: inc.id, status, detail: status === 'missing' ? 'Ingresos sin acreditar' : `Ingresos ${v} € (límite: ${r.above !== undefined ? `entre ${r.above} y ` : 'menos de '}${r.below} €)` });
    si.push(inc.id);
  }

  const work = find(decree, 'workersOnly');
  if (work) {
    const status: ReqStatus = facts.income.status !== 'proven' ? 'missing' : facts.income.pension ? 'fail' : 'met';
    reqs.push({ articleId: work.id, status, detail: status === 'missing' ? 'Ingresos sin acreditar' : facts.income.pension ? 'Sus ingresos son una pensión o un subsidio, no un sueldo' : 'Ingresos por trabajo' });
    si.push(work.id);
  }

  const age = find(decree, 'age');
  if (age && age.rule.kind === 'age') {
    const r = age.rule;
    const years = facts.born ? Math.floor(fullMonths(facts.born, facts.refDate) / 12) : undefined;
    const status: ReqStatus = years === undefined ? 'missing' : (r.min === undefined || years >= r.min) && (r.max === undefined || years <= r.max) ? 'met' : 'fail';
    const range = r.min !== undefined && r.max !== undefined ? `de ${r.min} a ${r.max}` : r.min !== undefined ? `${r.min} o más` : `${r.max} como mucho`;
    reqs.push({ articleId: age.id, status, detail: years === undefined ? 'Edad sin acreditar' : `Tiene ${years} años (edad exigida: ${range})` });
    si.push(age.id);
  }

  const kid = find(decree, 'minorRequired');
  if (kid) {
    reqs.push({ articleId: kid.id, status: facts.minor ? 'met' : 'missing', detail: facts.minor ? 'Menor a cargo acreditado' : 'Sin menor a cargo acreditado' });
    si.push(kid.id);
  }

  const nat = find(decree, 'nationality');
  if (nat && nat.rule.kind === 'nationality') {
    const status: ReqStatus = !facts.nationality ? 'missing' : nat.rule.allow.includes(facts.nationality) ? 'met' : 'fail';
    reqs.push({ articleId: nat.id, status, detail: status === 'missing' ? 'Nacionalidad sin acreditar' : `Nacionalidad ${facts.nationality} (admitidas: ${nat.rule.allow.join(', ')})` });
    si.push(nat.id);
  }

  const born = find(decree, 'bornIn');
  if (born && born.rule.kind === 'bornIn') {
    const r = born.rule;
    const b = facts.birthplace;
    const byBirth = !!b && ((r.local && b.local) || (r.countries?.includes(b.country) ?? false));
    const byPadron = r.orPadronMonths !== undefined && facts.padron.status === 'proven' && facts.padron.months! >= r.orPadronMonths;
    const status: ReqStatus = byBirth || byPadron ? 'met' : !b ? 'missing' : 'fail';
    reqs.push({ articleId: born.id, status, detail: !b ? 'Lugar de nacimiento sin acreditar' : `Nacido/a en ${b.place}${r.orPadronMonths ? ` · padrón ${facts.padron.months ?? '¿?'} meses (o ${r.orPadronMonths})` : ''}` });
    si.push(born.id);
  }

  let padronMin: number | undefined;
  const pad = find(decree, 'padron');
  if (pad && pad.rule.kind === 'padron') {
    const r = pad.rule;
    const b = facts.birthplace;
    let min = r.min;
    if (b?.foreign && r.minForeign !== undefined) min = r.minForeign;
    if (b && r.byCountry && r.byCountry[b.country] !== undefined) min = r.byCountry[b.country];
    const relief = find(decree, 'minorRelief');
    let usedRelief = false;
    if (relief && relief.rule.kind === 'minorRelief' && facts.minor && min > relief.rule.min) {
      min = relief.rule.min;
      usedRelief = true;
    }
    padronMin = min;
    const p = facts.padron;
    const status: ReqStatus = min === 0 ? 'met' : p.status !== 'proven' ? 'missing' : p.months! >= min ? 'met' : 'fail';
    const detail =
      min === 0 ? `Exento de padrón (nacido/a en ${b?.country})`
      : p.status === 'proven' ? `Padrón acreditado: ${p.months} meses (mínimo ${min})`
      : p.status === 'declared' ? `Padrón sin acreditar; declara ${p.months} meses (mínimo ${min})`
      : `Padrón sin acreditar (mínimo ${min} meses)`;
    reqs.push({ articleId: pad.id, status, detail });
    si.push(pad.id);
    if (usedRelief && relief) si.push(relief.id);
  }

  let suspended = false;
  let exemptBy: string | undefined;
  const susp = find(decree, 'addressSuspension');
  if (susp && susp.rule.kind === 'addressSuspension' && registry) {
    const homes = new Set(registry[facts.address] ?? []).size;
    if (homes >= susp.rule.threshold) {
      const ex = find(decree, 'municipalExemption');
      if (ex && facts.municipal.includes(facts.address)) {
        exemptBy = ex.id;
        si.push(ex.id);
      } else suspended = true;
    }
  }

  const allMet = reqs.every((r) => r.status === 'met');
  const canSI = allMet && !suspended;

  // urgencia: solo falta acreditar el padrón y lo declarado cumple el mínimo
  let canPROV = false;
  const urg = find(decree, 'urgency');
  if (urg && facts.eviction && !suspended && pad) {
    const others = reqs.filter((r) => r.articleId !== pad.id);
    const padReq = reqs.find((r) => r.articleId === pad.id);
    canPROV = others.every((r) => r.status === 'met') && padReq?.status === 'missing' && facts.padron.status === 'declared' && facts.padron.months! >= (padronMin ?? 0);
  }

  const noReasons = reqs.filter((r) => r.status !== 'met').map((r) => r.articleId);
  if (suspended && susp) noReasons.push(susp.id);

  return { decreeId, requirements: reqs, padronMin, siArticles: si, canSI, canPROV, provArticle: urg?.id, noReasons, suspended, exemptBy };
}

export const VERDICT_RANK: Record<Verdict, number> = { NO: 0, PROV: 1, SI: 2 };

export function bestVerdict(a: Assessment): Verdict {
  return a.canSI ? 'SI' : a.canPROV ? 'PROV' : 'NO';
}

/** «Art. 2 (Decreto 02)» con el decreto más antiguo en que aparece esa redacción. */
export function artLabel(id: string): string {
  const a = ARTICLES[id];
  const d = DECREE_ORDER.find((k) => DECREES[k].articles.includes(id));
  return `Art. ${a.num}${d ? ` (${d.replace('D', 'Decreto ')})` : ''}`;
}
