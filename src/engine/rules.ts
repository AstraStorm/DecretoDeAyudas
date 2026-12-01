// Motor de reglas: reúne los hechos de un expediente (documentos + lo que el
// solicitante declara) y los evalúa contra un decreto. No conoce casos
// concretos: todo sale de src/data.
import { ARTICLES, DECREES, DECREE_ORDER } from '../data/decrees';
import { DOCS } from '../data/cases';
import type { Article, ArticleRule, Declaration, Decree, Evidence, Verdict } from './types';

export interface CaseFacts {
  income: { status: Evidence; value?: number };
  padron: { status: Evidence; months?: number; since?: string };
  birthplace?: { place: string; foreign: boolean };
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

/** Hechos a partir de los documentos que el jugador tiene delante y lo declarado. */
export function collectFacts(docIds: string[], declared: Declaration, address: string, refDate: string): CaseFacts {
  const f: CaseFacts = { income: { status: 'missing' }, padron: { status: 'missing' }, eviction: false, minor: false, address, municipal: [] };
  for (const id of docIds) {
    const d = DOCS[id]?.facts;
    if (!d) continue;
    if (d.income !== undefined) f.income = { status: 'proven', value: d.income };
    if (d.padronSince) f.padron = { status: 'proven', since: d.padronSince, months: fullMonths(d.padronSince, refDate) };
    if (d.birthplace) f.birthplace = d.birthplace;
    if (d.eviction) f.eviction = true;
    if (d.minor) f.minor = true;
    if (d.municipalHousing) f.municipal.push(d.municipalHousing);
  }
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

  const inc = find(decree, 'income');
  if (inc && inc.rule.kind === 'income') {
    const r = inc.rule;
    const status: ReqStatus = facts.income.status !== 'proven' ? 'missing' : facts.income.value! < r.below ? 'met' : 'fail';
    reqs.push({ articleId: inc.id, status, detail: status === 'missing' ? 'Ingresos sin acreditar' : `Ingresos ${facts.income.value} € (límite: menos de ${r.below} €)` });
    si.push(inc.id);
  }

  let padronMin: number | undefined;
  const pad = find(decree, 'padron');
  if (pad && pad.rule.kind === 'padron') {
    let min = pad.rule.min;
    const foreignRule = pad.rule.minForeign !== undefined && facts.birthplace?.foreign;
    if (foreignRule) min = pad.rule.minForeign!;
    const relief = find(decree, 'minorRelief');
    let usedRelief = false;
    if (foreignRule && relief && relief.rule.kind === 'minorRelief' && facts.minor) {
      min = relief.rule.min;
      usedRelief = true;
    }
    padronMin = min;
    const p = facts.padron;
    const status: ReqStatus = p.status !== 'proven' ? 'missing' : p.months! >= min ? 'met' : 'fail';
    const detail =
      p.status === 'proven' ? `Padrón acreditado: ${p.months} meses (mínimo ${min})`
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
  if (urg && facts.eviction && !suspended) {
    const others = reqs.filter((r) => r.articleId !== pad?.id);
    const padReq = reqs.find((r) => r.articleId === pad?.id);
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

/** «Art. 2 · D02» con el decreto más antiguo en que aparece esa redacción. */
export function artLabel(id: string): string {
  const a = ARTICLES[id];
  const d = DECREE_ORDER.find((k) => DECREES[k].articles.includes(id));
  return `Art. ${a.num}${d ? ` (${d.replace('D', 'Decreto ')})` : ''}`;
}
