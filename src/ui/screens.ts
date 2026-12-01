// Pantallas fuera de la ventanilla: portada, mañana (periódico, circular y
// decreto del día), auditoría diaria, casa e informe final.
import { APPLICANTS, CAMPAIGN_DAYS, DAYS } from '../data/cases';
import { ARTICLES, DECREES } from '../data/decrees';
import { mafiaNote } from '../engine/tasks';
import { bulletinToday, DIFFICULTY, tasksToday, type Difficulty } from '../engine/state';
import { appointmentById, consequences, dayIncome, dayNumber, endingOf, seenEndings, FIRE_DAY, FIRE_TOTAL, finalSavings, finesOfDay, firedReason, household, isEndless, offersFor, ownedBefore, savingsAtNight, summary, type GameState } from '../engine/state';
import { ENDINGS, EPILOGUE, expensesFor } from '../data/story';
import { artLabel } from '../engine/rules';
import { esc, giftSVG, rich } from './paper';

export function titleScreen(hasSave: boolean, canContinueLabel: string, diff: Difficulty = 'normal'): string {
  return `
    <div class="flicker" aria-hidden="true"></div>
    <div class="screen title">
      <div class="title__card">
        <div class="title__stamp">REGISTRO DE ENTRADA</div>
        <h1>DECRETO<br>DE MAÑANA</h1>
        <p class="title__sub">Ayuntamiento de Valdemora · Ventanilla 4 · Ayudas al alquiler</p>
        <div class="title__diff" role="radiogroup" aria-label="Dificultad">${(Object.keys(DIFFICULTY) as Difficulty[]).map((k) => `<button type="button" role="radio" aria-checked="${k === diff}" class="diff-btn diff-btn--${k} ${k === diff ? 'on' : ''}" data-act="diff" data-id="${k}"><b>${DIFFICULTY[k].label}</b><small>${DIFFICULTY[k].note}</small></button>`).join('')}</div>
        <div class="title__btns">
          <button type="button" class="big-btn" data-act="new">Modo historia</button>
          <button type="button" class="big-btn big-btn--endless" data-act="new-endless" title="Sin campaña: decretos y gente generados, hasta que aguante">Modo infinito ∞</button>
          <button type="button" class="big-btn big-btn--alt" data-act="continue" ${hasSave ? '' : 'disabled'}>Continuar${hasSave ? ` <small>${esc(canContinueLabel)}</small>` : ''}</button>
        </div>
        <p class="title__note">Modo historia: dos semanas de decretos, la Familia, los Vecinos sin Decreto, la prensa… y siete finales.<br>Modo infinito: decretos y gente sin fin, hasta que aguante.</p>
      </div>
    </div>`;
}

export function morningScreen(s: GameState): string {
  const day = DAYS[s.day];
  const d = DECREES[day.decree];
  const ev = day.event;
  return `
    <div class="flicker" aria-hidden="true"></div>
    <div class="screen morning">
      <div class="morning__grid">
      <div class="paper-news">
        <div class="news__name">${esc(ev.paper)}</div>
        <div class="news__date">${esc(day.dateLabel)} · 1 € · ${isEndless(s) ? `Día ${dayNumber(s)}` : `Edición ${s.day}`}</div>
        <h2 class="news__head">${esc(ev.headline)}</h2>
        <p class="news__sub">${esc(ev.sub)}</p>
        <div class="news__small">${ev.small.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
      </div>
      ${(() => {
        const b = bulletinToday(s);
        if (!b) return '';
        return `<div class="police-note"><div class="police-note__head">🚨 Policía Local · aviso a ventanillas</div><p>Hoy buscamos a: <b>${b.faces.map((f) => esc(f.name)).join(', ')}</b>. Tiene el cartel con sus caras en la mesa. Si se presenta alguno, pulse DETENER.</p><p class="police-note__jefa">Nota de Jefatura a lápiz: «Y si ve a alguien con pinta sospechosa, ya sabe. No hace falta que lo pongamos por escrito.»</p></div>`;
      })()}
      ${(() => {
        const t = tasksToday(s).find((x) => x.kind !== 'deliver');
        if (!t) return '';
        return `<div class="mafia-note"><div class="mafia-note__flower">🌹</div><div class="mafia-note__head">Nota sin remite, metida bajo tu puerta</div>${mafiaNote(t, (a) => appointmentById(a).applicant, s.mafiaRefused ?? 0).map((l) => `<p>${esc(l)}</p>`).join('')}</div>`;
      })()}
      <div class="memo">
        <div class="memo__head">DÍA ${dayNumber(s)} · ${esc(day.dateLabel.toUpperCase())}</div>
        ${day.morning.map((t) => `<p>${esc(t)}</p>`).join('')}
        <div class="circular">${day.memo.map((t, i) => (i === 0 ? `<div class="circular__head">${esc(t)}</div>` : `<p>${esc(t)}</p>`)).join('')}</div>
        <div class="memo__decree">
          <h2>${esc(d.title)}</h2>
          ${d.preamble ? `<p class="dec__pre">${esc(d.preamble)}</p>` : ''}
          <p class="memo__label">Novedades de hoy (marcadas «NUEVO HOY» en el libro):</p>
          ${d.changed.map((id) => `<p class="memo__art"><b>Art. ${ARTICLES[id].num}. ${esc(ARTICLES[id].title)}.</b> ${rich(ARTICLES[id].text)}</p>`).join('')}
        </div>
        <button type="button" class="big-btn" data-act="open-window">Abrir ventanilla</button>
      </div>
      </div>
    </div>`;
}

const VNAME = { SI: 'SÍ', NO: 'NO', PROV: 'SÍ PROV.' } as const;
const CNAME = { SI: 'CERRAR', NO: 'REINTEGRO', PROV: 'PRÓRROGA' } as const;

export function auditScreen(s: GameState): string {
  const recs = s.records.filter((r) => r.day === s.day);
  const errors = recs.filter((r) => r.grade.result === 'error').length;
  const missed = recs.filter((r) => r.grade.result === 'missed').length;
  const paidToday = s.payments.filter((p) => p.day === s.day).reduce((t, p) => t + p.amount, 0);
  const fines = finesOfDay(s, s.day);
  const fineTotal = fines.reduce((t, f) => t + f.amount, 0);
  return `
    <div class="flicker" aria-hidden="true"></div>
    <div class="screen audit">
      <div class="report" style="--after:${(0.7 + recs.length * 0.45).toFixed(2)}s">
        <div class="report__head">AUDITORÍA · DÍA ${dayNumber(s)} <span>${esc(DAYS[s.day].dateLabel)}</span></div>
        <table class="audit-table">
          <thead><tr><th>Exp.</th><th>Solicitante</th><th>Resolución</th><th>Resultado</th><th>Observaciones</th></tr></thead>
          <tbody>
            ${recs.map((r, i) => {
              const a = appointmentById(r.appointment);
              const res = r.grade.result;
              const fine = fines.find((f) => f.appointment === r.appointment);
              return `<tr class="row--${res}" style="--i:${i}" data-res="${res}">
                <td>${esc(a.id.toUpperCase())}</td>
                <td>${esc(APPLICANTS[r.applicant].name)}${r.mode === 'closing' ? ' <small>(cierre)</small>' : ''}${r.bribe ? `<br><small class="corr">${r.bribe.kept ? `💰 se quedó el sobre (${r.bribe.amount} €)` : 'devolvió el sobre'}</small>` : ''}</td>
                <td><b>${r.mode === 'closing' ? CNAME[r.verdict] : VNAME[r.verdict]}</b>${r.attached.length ? `<br><small>${r.attached.map(artLabel).join(', ')}</small>` : ''}</td>
                <td>${res === 'ok' ? '✔ Correcto' : res === 'error' ? `✘ Incorrecta${fine ? `<br><small>${fine.amount ? `multa ${fine.amount} €` : 'aviso'}</small>` : ''}` : '◐ Oportunidad perdida'}</td>
                <td>${esc(r.grade.message)}${r.grade.articles.length && res !== 'ok' ? `<br><small class="corr">Correspondía: ${r.grade.articles.map(artLabel).join(', ')}</small>` : ''}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
        ${tasksToday(s).length ? `<div class="tasks-report"><b>Encargos del día</b>${tasksToday(s).map((t) => `<div class="task task--${t.status}">${t.status === 'done' ? '✔' : '✘'} ${t.kind === 'deliver' ? `Recado: ${esc(t.item ?? '')} para ${esc(APPLICANTS[appointmentById(t.to).applicant].name)}` : t.kind === 'mafia-deliver' ? 'La Familia: paquete para el del clavel' : t.kind === 'mafia-yes' ? 'La Familia: SÍ al del clavel' : `La Familia: denegar a ${esc(APPLICANTS[appointmentById(t.to).applicant].name)}`}${t.status === 'done' ? ` · +${t.pay} €` : t.why ? ` · ${esc(t.why)}` : ''}</div>`).join('')}${(s.mafiaRefused ?? 0) ? `<div class="task task--failed">La Familia lleva ${s.mafiaRefused} desplante${(s.mafiaRefused ?? 0) > 1 ? 's' : ''}. A la segunda, no hay tercera.</div>` : ''}</div>` : ''}
        <div class="report__totals">
          <span>Errores: <b>${errors}</b></span><span>Oportunidades perdidas: <b>${missed}</b></span><span>Multas: <b>${fineTotal} €</b></span><span>Pagado hoy: <b data-count="${paidToday}" data-suffix=" €">${paidToday} €</b></span>
          <span>Firma: <b>${s.signatures[s.day] ? 'gastada' : 'sin usar'}</b></span>
        </div>
        ${(() => {
          const today = recs.filter((r) => r.grade.result === 'error').length;
          const total = s.records.filter((r) => r.grade.result === 'error').length;
          const risk = today >= FIRE_DAY - 1 || total >= FIRE_TOTAL - 2;
          return `<p class="fire-meter ${risk ? 'risk' : ''}">Expediente disciplinario: <b>${today}/${FIRE_DAY}</b> errores hoy · <b>${total}/${FIRE_TOTAL}</b> en total${today >= FIRE_DAY || total >= FIRE_TOTAL ? ' · <b>DESPEDIDO</b>' : risk ? ' · Jefatura le vigila' : ''}</p>`;
        })()}
        <button type="button" class="big-btn" data-act="after-audit">${firedReason(s) ? 'Subir al despacho de Jefatura' : 'Irse a casa'}</button>
      </div>
    </div>`;
}

export function finalScreen(s: GameState): string {
  const sum = summary(s);
  const cons = consequences(s);
  const provs = s.provisionals;
  const bribes = s.records.filter((r) => r.bribe?.kept);
  return `
    <div class="flicker" aria-hidden="true"></div>
    <div class="screen final">
      <div class="report report--final">
        <div class="report__head">INFORME DE GESTIÓN · SEMANA 11 <span>Confidencial (se filtrará)</span></div>
        ${(() => {
          const id = endingOf(s);
          const seen = seenEndings(id);
          return `<div class="ending"><div class="ending__label">FINAL ${seen.length}/${Object.keys(ENDINGS).length} DESCUBIERTOS</div><h2>${esc(ENDINGS[id].title)}</h2><p>${esc(ENDINGS[id].text)}</p><div class="ending__list">${Object.entries(ENDINGS).map(([k, e]) => `<span class="${seen.includes(k) ? 'on' : ''} ${k === id ? 'now' : ''}">${seen.includes(k) ? esc(e.title) : '???'}</span>`).join('')}</div></div>`;
        })()}
        <div class="kpis">
          <div class="kpi" style="--i:0;--gap:0.2s"><b data-count="${sum.paid}" data-suffix=" €">${sum.paid} €</b><span>Ayudas pagadas (${s.payments.length})</span></div>
          <div class="kpi" style="--i:1;--gap:0.2s"><b data-count="${sum.debt}" data-suffix=" €">${sum.debt} €</b><span>Deudas generadas</span></div>
          <div class="kpi" style="--i:2;--gap:0.2s"><b data-count="${sum.errors}">${sum.errors}</b><span>Errores de auditoría</span></div>
          <div class="kpi" style="--i:3;--gap:0.2s"><b data-count="${s.wall.length}">${s.wall.length}</b><span>Regalos en la pared</span></div>
        </div>
        <h3>Su casa</h3>
        <p class="epilogue">${esc(s.home.find((h) => h.day === CAMPAIGN_DAYS)?.bought.includes('alquiler') ? EPILOGUE.paid : EPILOGUE.unpaid)}</p>
        <p class="provs">Ahorros: ${finalSavings(s)} € · Sobres aceptados: ${bribes.length}${bribes.some((r) => r.bribe!.fake) ? ' (alguno con billetes falsos)' : ''}</p>
        <h3>Consecuencias</h3>
        <ol class="cons">${cons.map((c, i) => `<li style="--i:${i + 3};--gap:0.35s">${esc(c)}</li>`).join('')}</ol>
        <h3>Provisionales</h3>
        <p class="provs">${provs.length ? provs.map((p) => `${esc(APPLICANTS[p.applicant].name)}: ${p.status} (Decreto ${p.decree.slice(1)})`).join(' · ') : 'Ninguno. Su firma sigue intacta y sin estrenar.'}</p>
        ${s.wall.length ? `<div class="final__wall">${s.wall.map((w) => `<figure title="${esc(w.label)}">${giftSVG(w.kind)}</figure>`).join('')}</div>` : ''}
        <p class="provs">La semana que viene habrá más decretos. Siempre hay más decretos.</p>
        <button type="button" class="big-btn" data-act="endless">Seguir trabajando (modo infinito) ▶</button>
        <button type="button" class="big-btn big-btn--alt" data-act="new">Nueva partida</button>
        <button type="button" class="big-btn big-btn--alt" data-act="title">Volver a la portada</button>
      </div>
    </div>`;
}

export function menuOverlay(): string {
  return `<div class="overlay" data-act="close-menu"><div class="overlay__box" data-stop>
    <h2>Pausa para el café</h2>
    <p>La partida se guarda sola después de cada acción.</p>
    <button type="button" class="big-btn" data-act="close-menu">Volver a la ventanilla</button>
    <button type="button" class="big-btn big-btn--alt" data-act="tutorial">Repetir tutorial</button>
    <button type="button" class="big-btn big-btn--alt" data-act="title">Salir a la portada</button>
  </div></div>`;
}

/** Estado de tu casa: tu madre, la nevera, la calefacción y el casero. */
export function familyHTML(s: GameState, tonight?: string[]): string {
  const h = household(s, tonight);
  const mom = ['🚑 Ingresada', '🤒 Muy enferma', '😷 Tose', '🙂 Bien'][h.mother];
  return `<div class="family" data-family>
    <span class="fam fam--${h.mother <= 1 ? 'bad' : h.mother === 2 ? 'warn' : 'ok'}" title="Sin medicinas (o con frío) empeora; si llega a 0, se acaba la partida">Tu madre: <b>${mom}</b></span>
    <span class="fam fam--${h.foodMissed >= 2 ? 'bad' : h.foodMissed ? 'warn' : 'ok'}" title="Tres noches sin cenar y se acaba la partida">Noches sin cenar: <b>${h.foodMissed}/3</b></span>
    <span class="fam fam--${h.heatMissed >= 2 ? 'bad' : h.heatMissed ? 'warn' : 'ok'}" title="Cada dos noches sin calefacción, tu madre empeora">Noches de frío: <b>${h.heatMissed}</b></span>
    <span class="fam fam--${h.rentMissed ? 'bad' : 'ok'}" title="Dos alquileres sin pagar y te desahucian">Alquileres sin pagar: <b>${h.rentMissed}/2</b></span>
  </div>`;
}

export function overScreen(s: GameState): string {
  const sum = summary(s);
  const ok = s.records.filter((r) => r.grade.result === 'ok').length;
  return `
    <div class="flicker" aria-hidden="true"></div>
    <div class="screen final over">
      <div class="report report--final">
        <div class="report__head">FIN DE LA PARTIDA <span>Día ${dayNumber(s)}</span></div>
        <p class="epilogue epilogue--over">${esc(s.over ?? '')}</p>
        <div class="kpis">
          <div class="kpi" style="--i:0;--gap:0.2s"><b data-count="${dayNumber(s)}">${dayNumber(s)}</b><span>Días en la ventanilla</span></div>
          <div class="kpi" style="--i:1;--gap:0.2s"><b data-count="${sum.cases}">${sum.cases}</b><span>Expedientes (${sum.cases ? Math.round((ok / sum.cases) * 100) : 0} % correctos)</span></div>
          <div class="kpi" style="--i:2;--gap:0.2s"><b data-count="${sum.paid}" data-suffix=" €">${sum.paid} €</b><span>Ayudas pagadas</span></div>
          <div class="kpi" style="--i:3;--gap:0.2s"><b data-count="${s.wall.length}">${s.wall.length}</b><span>Regalos en la pared</span></div>
        </div>
        ${s.wall.length ? `<div class="final__wall">${s.wall.map((w) => `<figure title="${esc(w.label)}">${giftSVG(w.kind)}</figure>`).join('')}</div>` : ''}
        <button type="button" class="big-btn" data-act="new">Nueva partida</button>
        <button type="button" class="big-btn big-btn--alt" data-act="title">Volver a la portada</button>
      </div>
    </div>`;
}

const OWNED_LABEL: Record<string, string> = {
  play: '🎮 la Play con el GTA', estufa: '🔥 estufa', microondas: '🍲 microondas', seguro: '🩺 seguro médico', abrigo: '🧥 abrigo de tu madre',
  bandera: '🇪🇸 bandera en el balcón', tele: '📺 tele de 65"', curso: '📗 curso de árabe', futbol: '⚽ entrada usada del Madrid–Barça', patinete: '🛴 patinete',
};

export function homeScreen(s: GameState): string {
  const inc = dayIncome(s, s.day);
  const money = savingsAtNight(s, s.day);
  const prev = money - inc.total;
  const owned = ownedBefore(s, s.day);
  const items = expensesFor(s.day, owned);
  const offers = offersFor(s, s.day);
  // por defecto se marca lo que cabe, en orden (el alquiler va primero)
  let budget = money;
  const pre = new Set(items.filter((e) => (budget >= e.amount ? ((budget -= e.amount), true) : false)).map((e) => e.id));
  return `
    <div class="flicker" aria-hidden="true"></div>
    <div class="screen home">
      <div class="report report--home">
        <div class="report__head">CASA · NOCHE DEL DÍA ${dayNumber(s)} <span>Piso de 38 m² · 3º sin ascensor</span></div>
        <p class="home__line">${esc(DAYS[s.day].homeLine)}</p>
        ${(s.heard ?? []).filter((h) => h.day === s.day).map((h) => `<p class="home__line home__heard">Antes de dormir te acuerdas de ${esc(h.name.split(' ')[0])}: «${esc(h.line)}»</p>`).join('')}
        ${familyHTML(s)}
        <table class="ledger">
          <tr style="--i:0;--gap:0.3s"><td>Ahorros</td><td>${prev} €</td></tr>
          ${inc.lines.map((l, i) => `<tr class="${l.amount < 0 ? 'neg' : l.label.startsWith('Sueldo') ? '' : 'bonus'}" style="--i:${i + 1};--gap:0.3s" data-amount="${l.amount}"><td>${esc(l.label)}</td><td>${l.amount > 0 ? '+' : ''}${l.amount} €</td></tr>`).join('')}
          <tr class="sum" style="--i:${inc.lines.length + 1};--gap:0.3s"><td>Disponible esta noche</td><td data-money="${money}" data-count="${money}" data-from="${prev}" data-suffix=" €">${money} €</td></tr>
        </table>
        <h3>Gastos</h3>
        <div class="expenses">
          ${items.map((e) => `<label class="expense ${e.required ? 'req' : ''}"><input type="checkbox" data-exp="${e.id}" data-amount="${e.amount}" ${pre.has(e.id) ? 'checked' : ''}> <span>${esc(e.label)}</span><b>${e.amount} €</b><small>Si no: ${esc(e.skipNote)}</small></label>`).join('')}
        </div>
        <h3>Escaparate de esta noche <small class="shop__sub">(el vecino del cuarto vende de todo)</small></h3>
        <div class="expenses shop">
          ${offers.map((o) => `<label class="expense expense--shop"><input type="checkbox" data-exp="${o.id}" data-amount="${o.amount}"> <span>${esc(o.label)}</span><b>${o.amount ? `${o.amount} €` : '0 € hoy'}</b><small>${esc(o.note)}</small></label>`).join('')}
        </div>
        ${owned.length ? `<p class="owned">En casa: ${[...new Set(owned)].filter((id) => id !== 'loteria').map((id) => OWNED_LABEL[id] ?? id).join(' · ') || '—'}</p>` : ''}
        <p class="home__left">Le quedan: <b data-left>${money} €</b></p>
        <button type="button" class="big-btn" data-act="sleep">${s.day === CAMPAIGN_DAYS ? 'Dormir (informe de la semana)' : 'Dormir (día siguiente)'}</button>
      </div>
    </div>`;
}
