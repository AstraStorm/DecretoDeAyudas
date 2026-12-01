// Auditoría: compara la resolución con lo que el decreto permitía según los
// papeles que había sobre la mesa, y detecta oportunidades perdidas (pruebas
// que se podían conseguir preguntando).
import { artLabel, bestVerdict, VERDICT_RANK, type Assessment } from './rules';
import type { Verdict } from './types';

export interface Decision {
  verdict: Verdict;
  attached: string[];
  missingDoc?: string;
}

export interface Grade {
  result: 'ok' | 'error' | 'missed';
  /** Texto para la auditoría. */
  message: string;
  /** Artículo(s) concretos que correspondían. */
  articles: string[];
}

const NAMES: Record<Verdict, string> = { SI: 'SÍ', NO: 'NO', PROV: 'SÍ PROVISIONAL' };
const list = (ids: string[]) => ids.map(artLabel).join(', ');

/**
 * @param known   evaluación con los papeles que el jugador tenía al sellar
 * @param alternatives evaluaciones si hubiera hecho otra pregunta (para «oportunidad perdida»)
 * @param mode    'closing' para cierres de provisionales (SÍ = cerrar, PROV = prorrogar, NO = reintegro)
 */
export function grade(d: Decision, known: Assessment, alternatives: { question: string; assessment: Assessment }[], mode: 'application' | 'closing', canExtend = true): Grade {
  const best = bestVerdict(known);
  const prov = known.provArticle ? [known.provArticle] : [];

  if (mode === 'closing') {
    if (known.canSI) {
      if (d.verdict === 'SI') return checkSI(d, known) ?? ok('Provisional cerrado con el decreto de la firma. Sin nuevo pago.');
      return err(`Con el certificado aportado se cumplía el ${list(known.noReasons.length ? known.noReasons : known.siArticles)} del decreto de la firma: correspondía cerrar el expediente.`, known.siArticles);
    }
    if (d.verdict === 'SI') return err(`No se podía cerrar: sigue sin acreditarse ${list(known.noReasons)}.`, known.noReasons);
    if (d.verdict === 'PROV') {
      if (!canExtend || !known.canPROV) return err(`No cabía prórroga: ${list(prov)} ya no se cumple o ya se prorrogó una vez.`, known.noReasons);
      return ok('Prórroga de un día con la firma de hoy, según el decreto de la firma original.');
    }
    if (!d.attached.some((a) => known.noReasons.includes(a))) return err(`Reintegro sin motivo válido citado: correspondía ${list(known.noReasons)}.`, known.noReasons);
    return ok('Reintegro iniciado: se genera una deuda de 200 €.');
  }

  if (d.verdict !== best) {
    const msg =
      d.verdict === 'SI' && best === 'NO' ? `Se pagó sin cumplir ${list(known.noReasons)}.`
      : d.verdict === 'SI' && best === 'PROV' ? `El padrón no estaba acreditado: solo cabía el pago provisional del ${list(prov)}.`
      : d.verdict === 'NO' && best === 'SI' ? `Cumplía todos los requisitos: correspondía conceder (${list(known.siArticles)}).`
      : d.verdict === 'NO' && best === 'PROV' ? `Conocía la urgencia y la antigüedad declarada: correspondía SÍ PROVISIONAL por el ${list(prov)}.`
      : d.verdict === 'PROV' && best === 'SI' ? `Estaba todo acreditado: correspondía un SÍ ordinario (${list(known.siArticles)}). Ha gastado la firma del día.`
      : `No cabía provisional: ${list(known.noReasons)}.`;
    const articles = best === 'SI' ? known.siArticles : best === 'PROV' ? prov : known.noReasons;
    return err(msg, articles);
  }

  let g: Grade | null = null;
  if (d.verdict === 'SI') g = checkSI(d, known);
  else if (d.verdict === 'NO' && !d.attached.some((a) => known.noReasons.includes(a)))
    g = err(`Denegación sin motivo válido: correspondía citar ${list(known.noReasons)}.`, known.noReasons);
  else if (d.verdict === 'PROV' && d.missingDoc !== 'padron')
    g = err('El documento pendiente era el certificado de empadronamiento.', prov);
  if (g) return g;

  // resolución correcta con lo que había… ¿se podía conseguir algo mejor preguntando?
  for (const alt of alternatives) {
    const b = bestVerdict(alt.assessment);
    if (VERDICT_RANK[b] > VERDICT_RANK[best]) {
      const gained = b === 'SI' ? alt.assessment.siArticles.filter((a) => !known.siArticles.includes(a)) : prov;
      return {
        result: 'missed',
        message: `Correcto con los papeles que tenía, pero preguntando «${alt.question}» habría conseguido un ${NAMES[b]} (${list(gained.length ? gained : alt.assessment.siArticles)}).`,
        articles: gained,
      };
    }
  }
  return ok(`${NAMES[d.verdict]} correcto.`);
}

function checkSI(d: Decision, known: Assessment): Grade | null {
  const missing = known.siArticles.filter((a) => !d.attached.includes(a));
  if (missing.length) return err(`Concesión mal justificada: faltó citar ${list(missing)}.`, missing);
  return null;
}

const ok = (message: string): Grade => ({ result: 'ok', message, articles: [] });
const err = (message: string, articles: string[]): Grade => ({ result: 'error', message, articles });
