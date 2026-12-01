// Pantalla de ventanilla: garita con el solicitante, mesa con bandeja y
// papeles, libro de decretos y hoja del expediente donde se estampa el sello.
import { APPLICANTS, DAYS, DOCS } from '../data/cases';
import { ARTICLES, DECREES, DECREE_ORDER } from '../data/decrees';
import {
  appointmentById, ask, callNext, dayAppointments, evaluationContext, setMissingDoc, setVerdict,
  signatureFree, stamp, stampProblems, toggleArticle, variantOf, save, type GameState,
} from '../engine/state';
import { MISSING_DOC_TYPES, type Verdict } from '../engine/types';
import { closedHTML, DOC_ICON, esc, paperHTML, portraitSVG, queueFigureSVG, rich } from './paper';
import { QUEUE_CHATTER } from '../data/story';
import type { Look } from '../engine/types';
import { inkBurst, shake, typewrite } from './juice';
import { reducedMotion, sfx, voicePitch } from './sfx';
import { Tutorial, tutorialDone } from './tutorial';

const VERDICT_LABEL: Record<'application' | 'closing', Record<Verdict, string>> = {
  application: { SI: 'SÍ', NO: 'NO', PROV: 'SÍ PROVISIONAL' },
  closing: { SI: 'CERRAR (SÍ)', NO: 'REINTEGRO (NO)', PROV: 'PRORROGAR' },
};
const STAMP_TEXT: Record<'application' | 'closing', Record<Verdict, string>> = {
  application: { SI: 'CONCEDIDA', NO: 'DENEGADA', PROV: 'PROVISIONAL' },
  closing: { SI: 'CERRADO', NO: 'REINTEGRO', PROV: 'PRORROGADO' },
};

/** Ritmo de llegada de frases (s) y de papeles por la ranura (ms). */
const LINE_STAGGER = 0.7;
const FIRST_DOC_MS = 1600;
const NEXT_DOC_MS = 1700;
/** Gotitas de tinta alrededor del sello (siempre las mismas para cada expediente). */
function specks(seed: string): string {
  let h = 7;
  const r = () => ((h = (h * 31 + 17) % 9973) / 9973);
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return Array.from({ length: 9 }, () => {
    const a = r() * Math.PI * 2, d = 55 + r() * 45, s = 2 + r() * 5;
    return `<i class="speck" style="left:${(50 + Math.cos(a) * d).toFixed(0)}%;top:${(50 + Math.sin(a) * d * 1.2).toFixed(0)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px"></i>`;
  }).join('');
}

const INK: Record<Verdict, string> = { SI: '#2f6b3a', NO: '#b3261e', PROV: '#b9821a' };

export class DeskView {
  private bookTab: string;
  private bookScroll = 0;
  private stampFlash = false;
  /** Animaciones que solo deben verse una vez. */
  private shownAppt = '';
  private shownLines = 0;
  private seenDocs = new Set<string>();
  private justOpened = '';
  private wasLocked = true;
  private holding = false;
  private cursor: HTMLElement | null = null;
  private pointer = { x: 0, y: 0 };
  private talkTimer = 0;
  private tutorial: Tutorial | null = null;
  private deliverTimer = 0;
  private justArrived = '';
  /** Efectos de un solo dibujado. */
  private popVerdict = '';
  private justAttached = '';
  private flipBook = false;
  private leaving = false;
  private stampPoint = { x: 0, y: 0 };
  private cursorTilt = 0;
  /** Papeles que ya se han abierto alguna vez (los demás llevan «ABRIR»). */
  private read = new Set<string>();
  private chatterTimer = 0;

  constructor(private readonly root: HTMLElement, private readonly s: GameState, private readonly onDayEnd: () => void, private readonly onMenu: () => void) {
    this.bookTab = DAYS[s.day].decree;
    // al reanudar una partida, lo que ya estaba en pantalla no se vuelve a animar
    if (s.current) {
      this.shownAppt = s.current.appointment;
      this.shownLines = s.current.log.length;
      for (const id of [...s.current.docs, ...DAYS[s.day].deskDocs]) this.seenDocs.add(`${s.current.appointment}:${id}`);
      for (const [id, p] of Object.entries(s.current.open)) if (!p.folded) this.read.add(`${s.current.appointment}:${id}`);
    }
    root.addEventListener('click', (e) => this.onClick(e));
    root.addEventListener('change', (e) => this.onChange(e));
    root.addEventListener('dragstart', (e) => this.onDragStart(e));
    root.addEventListener('dragover', (e) => this.onDragOver(e));
    root.addEventListener('dragleave', (e) => (e.target as HTMLElement).closest?.('.dropzone')?.classList.remove('over'));
    root.addEventListener('drop', (e) => this.onDrop(e));
    root.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    root.addEventListener('pointermove', (e) => this.moveCursor(e));
    root.addEventListener('contextmenu', (e) => { if (this.holding) { e.preventDefault(); this.dropStamp(); } });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.holding && this.root.isConnected) this.dropStamp(); });
  }

  /** Arranca el tutorial (la primera vez, o desde el menú). */
  startTutorial(force = false): void {
    if (this.tutorial || (!force && tutorialDone())) return;
    this.tutorial = new Tutorial(this.root, () => (this.tutorial = null));
  }

  // ------------------------------------------------------------ render

  render(): void {
    const s = this.s;
    const book = this.root.querySelector('.book__page');
    if (book) this.bookScroll = book.scrollTop;
    const day = DAYS[s.day];
    const list = dayAppointments(s.day);
    const cur = s.current;
    const a = cur ? appointmentById(cur.appointment) : null;
    const v = variantOf(s);
    const applicant = a ? APPLICANTS[a.applicant] : null;
    const canNext = !cur || !!cur.stamped;
    const turn = cur ? s.queue + 1 : s.queue + (s.records.some((r) => r.day === s.day) ? 1 : 0);

    // ¿qué es nuevo desde el último dibujado?
    const entering = !!cur && cur.appointment !== this.shownAppt;
    if (entering) { this.shownAppt = cur!.appointment; this.shownLines = 0; }
    const firstNew = this.shownLines;
    const newSpoken = cur ? cur.log.slice(firstNew).filter((l) => l.who === 'p').length : 0;
    this.shownLines = cur?.log.length ?? 0;
    let lineK = 0;
    const baseDelay = entering ? 0.6 : 0;

    this.root.innerHTML = `
      <div class="flicker" aria-hidden="true"></div>
      <header class="topbar">
        <div class="brand">DECRETO DE MAÑANA</div>
        <div class="tb-item">Día ${s.day} · ${esc(day.dateLabel)}</div>
        <div class="tb-item">Vigente: <b>${esc(DECREES[day.decree].id.replace('D', 'Decreto '))}</b></div>
        <div class="tb-item ${signatureFree(s) ? '' : 'used'}" title="Una firma personal al día para los provisionales">✒ Firma personal: <b>${signatureFree(s) ? 'disponible' : 'gastada'}</b></div>
        <div class="tb-item">Cola: ${Math.min(turn, list.length)}/${list.length}</div>
        <button class="tb-btn" data-act="mute" type="button" title="Sonido (M)">${sfx.isMuted() ? '🔇' : '🔊'}</button>
        <button class="tb-btn" data-act="menu" type="button">Menú</button>
      </header>
      <main class="office ${this.holding ? 'holding' : ''}">
        ${this.queueHTML(entering)}
        <section class="counter">
          <div class="window">
            <div class="window__top">
              <div class="window__turn ${entering ? 'flash' : ''}">TURNO <b>${String(turn).padStart(2, '0')}</b></div>
              <div class="window__sign">VENTANILLA 4</div>
            </div>
            <div class="window__glass">
              ${applicant ? `<div class="person ${entering ? 'enter' : ''} ${cur?.stamped ? `mood-${cur.stamped}` : ''}" data-person>${portraitSVG(applicant)}</div>` : '<div class="window__empty">— Cerrado al público —<br><small>Pulse «Siguiente»</small></div>'}
              <div class="window__grille" aria-hidden="true"></div>
            </div>
            <div class="window__sill"><span class="window__slot" aria-hidden="true"><i>DOCUMENTOS ↓</i></span>${applicant ? `<span class="window__name">${esc(applicant.name)}</span>` : ''}</div>
          </div>
          <div class="dialog" role="log" aria-live="polite">
            ${cur
              ? cur.log.map((l, i) => {
                  const fresh = i >= firstNew;
                  const d = fresh ? baseDelay + lineK++ * LINE_STAGGER : 0;
                  return `<p class="say say--${l.who} ${fresh ? 'new' : ''}" style="${fresh ? `animation-delay:${d.toFixed(2)}s` : ''}">${esc(l.text)}</p>`;
                }).join('')
              : `<p class="say say--sys">${esc(day.morning[0])}</p>`}
          </div>
          <div class="questions">
            ${v && cur ? v.questions.map((q) => `<button type="button" class="q-btn ${cur.asked === q.id ? 'asked' : ''}" data-act="ask" data-id="${q.id}" ${cur.asked || cur.stamped ? 'disabled' : ''}>¿? ${esc(q.ask)}</button>`).join('') + `<small class="q-note">${cur.asked ? 'Ya ha hecho su pregunta.' : 'Solo una pregunta por expediente.'}</small>` : ''}
          </div>
          <button type="button" class="next-btn ${cur?.stamped ? 'pulse' : ''}" data-act="next" ${canNext ? '' : 'disabled'}>${s.queue + 1 >= list.length && cur?.stamped ? 'Cerrar ventanilla ▶' : 'Siguiente ▶'}</button>
        </section>

        <section class="desk" aria-label="Mesa">
          <div class="tray">
            <div class="tray__label">BANDEJA</div>
            ${cur ? this.delivered().map((id) => this.trayItem(id)).join('') : ''}
            ${cur && this.delivered().length < cur.docs.length ? '<span class="tray__wait">entregando papeles…</span>' : ''}
            ${day.deskDocs.length ? `<span class="tray__sep">mesa:</span>${day.deskDocs.map((id) => this.trayItem(id)).join('')}` : ''}
          </div>
          <div class="surface">
            ${Object.keys(cur?.open ?? {}).map((id) => this.docHTML(id)).join('')}
            ${!cur ? '<div class="surface__hint">Mesa vacía. Huele a café de máquina.</div>' : ''}
            ${cur && Object.entries(cur.open).some(([id, p]) => p.folded && !this.read.has(`${cur.appointment}:${id}`)) ? '<div class="surface__tip">👆 Haga clic en un papel para abrirlo · arrástrelo para moverlo</div>' : ''}
          </div>
        </section>

        <aside class="book" aria-label="Libro de decretos">
          <div class="book__tabs">
            ${DECREE_ORDER.filter((id) => DECREES[id].day <= s.day).map((id) => `<button type="button" class="book__tab ${this.bookTab === id ? 'on' : ''}" data-act="tab" data-id="${id}">${id}${id === day.decree ? ' ★' : ''}</button>`).join('')}
          </div>
          <div class="book__page ${this.flipBook ? 'flip' : ''}">${this.decreePage(this.bookTab)}</div>
        </aside>

        <section class="resolve">${this.resolvePanel()}</section>
      </main>
      ${this.holding ? '<div class="stamp-cursor" aria-hidden="true"><div class="stamp-cursor__handle"></div><div class="stamp-cursor__base"></div></div>' : ''}`;

    if (entering) { sfx.ding(); sfx.steps(4, 0.16); }
    this.justOpened = '';
    this.justArrived = '';
    this.popVerdict = '';
    this.justAttached = '';
    this.flipBook = false;
    this.scheduleDelivery();
    this.cursor = this.root.querySelector('.stamp-cursor');
    if (this.cursor) this.cursor.style.transform = `translate(${this.pointer.x - 32}px, ${this.pointer.y - 70}px)`;
    const page = this.root.querySelector('.book__page');
    if (page) page.scrollTop = this.bookScroll;
    const log = this.root.querySelector('.dialog');
    if (log) {
      log.scrollTop = log.scrollHeight;
      // las frases aparecen con retardo: seguir bajando mientras llegan
      if (lineK) setTimeout(() => log.isConnected && (log.scrollTop = log.scrollHeight), (baseDelay + lineK * LINE_STAGGER) * 1000 + 100);
      // frases nuevas: a máquina (usted) o murmuradas (la persona)
      const pitch = applicant ? voicePitch(applicant.id) : 200;
      log.querySelectorAll<HTMLElement>('.say.new').forEach((el) => {
        const delay = parseFloat(el.style.animationDelay || '0') * 1000;
        const who = el.classList.contains('say--p') ? 'p' : el.classList.contains('say--f') ? 'f' : 'sys';
        typewrite(el, delay, LINE_STAGGER * 1000 - 120, (i, ch) => {
          if (who === 'p' && i % 3 === 1 && /\p{L}/u.test(ch)) sfx.blip(pitch);
          else if (who === 'f' && i % 2 === 0 && ch !== ' ') sfx.type();
        });
      });
    }
    if (this.stampFlash) {
      this.stampFlash = false;
      this.root.querySelector('.stamp-mark')?.classList.add('slam');
      this.root.querySelector('.file')?.classList.add('thud');
      sfx.stamp();
      shake(this.root);
      inkBurst(this.stampPoint.x, this.stampPoint.y, INK[cur!.stamped!]);
      const p = this.root.querySelector('[data-person]');
      if (p) setTimeout(() => p.classList.add('react'), 220);
      if (cur!.stamped === 'SI') setTimeout(() => sfx.good(), 260);
    }
    // la boca se mueve mientras salen sus frases
    const person = this.root.querySelector<HTMLElement>('[data-person]');
    if (person && newSpoken) {
      clearTimeout(this.talkTimer);
      const start = (entering ? baseDelay : 0) * 1000;
      const dur = newSpoken * LINE_STAGGER * 1000 + 900;
      setTimeout(() => person.isConnected && person.classList.add('talking'), start);
      this.talkTimer = window.setTimeout(() => person.classList.remove('talking'), start + dur);
    }
    this.tutorial?.place();
    this.chatter();
  }

  private docHTML(id: string): string {
    const cur = this.s.current!;
    const p = cur.open[id];
    const a = appointmentById(cur.appointment);
    const owner = cur.docs.includes(id) ? APPLICANTS[a.applicant] : undefined;
    const anim = this.justArrived === id ? 'from-slot' : this.justOpened === id ? 'drop-in' : '';
    const unread = p.folded && !this.read.has(`${cur.appointment}:${id}`);
    return `<div class="doc ${p.folded ? 'doc--folded' : ''} ${unread ? 'unread' : ''} ${anim}" data-doc="${id}" style="left:${p.x}px;top:${p.y}px;z-index:${p.z}" title="${p.folded ? 'Clic para abrir · arrastre para mover' : 'Arrastre para mover'}">${p.folded ? '' : `<button type="button" class="doc__close" data-act="close-doc" data-id="${id}" aria-label="Doblar" title="Doblar">×</button>`}${p.folded ? closedHTML(DOCS[id], owner) : paperHTML(DOCS[id], owner)}</div>`;
  }

  /** Llega un papel: se añade a la bandeja y a la mesa sin redibujar la garita (no corta el diálogo). */
  private deliverInPlace(id: string): void {
    const cur = this.s.current!;
    const tray = this.root.querySelector('.tray');
    const surf = this.root.querySelector('.surface');
    const panel = this.root.querySelector('.resolve');
    if (!tray || !surf || !panel) return this.render();
    const wait = tray.querySelector('.tray__wait');
    const item = document.createRange().createContextualFragment(this.trayItem(id));
    const sep = tray.querySelector('.tray__sep');
    if (wait) wait.before(item); else if (sep) sep.before(item); else tray.append(item);
    if (wait && cur.delivered!.length >= cur.docs.length) wait.remove();
    this.justArrived = id;
    surf.querySelector('.surface__tip')?.remove();
    surf.insertAdjacentHTML('beforeend', this.docHTML(id));
    surf.insertAdjacentHTML('afterbegin', '<div class="surface__tip">👆 Haga clic en un papel para abrirlo · arrástrelo para moverlo</div>');
    this.justArrived = '';
    panel.innerHTML = this.resolvePanel();
    sfx.slide();
    this.flyFromSlot(surf.querySelector<HTMLElement>(`.doc[data-doc="${id}"]`)!);
    this.scheduleDelivery();
    this.tutorial?.place();
  }

  /** El papel sale por la ranura de la ventanilla y vuela hasta su sitio en la mesa. */
  private flyFromSlot(el: HTMLElement): void {
    const slot = this.root.querySelector<HTMLElement>('.window__slot');
    if (!slot || reducedMotion()) { el.classList.remove('from-slot'); return; }
    const s = slot.getBoundingClientRect(), t = el.getBoundingClientRect();
    const ghost = el.cloneNode(true) as HTMLElement;
    ghost.classList.remove('from-slot', 'unread');
    ghost.classList.add('flying');
    Object.assign(ghost.style, { left: `${t.left}px`, top: `${t.top}px`, zIndex: '7600' });
    document.body.append(ghost);
    slot.classList.remove('busy'); void slot.offsetWidth; slot.classList.add('busy');
    const dx = s.left + s.width / 2 - (t.left + t.width / 2), dy = s.top + s.height / 2 - (t.top + t.height / 2);
    const anim = ghost.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(0.3, 0.05)`, opacity: 0 },
      { transform: `translate(${dx}px, ${dy + 30}px) scale(0.5) rotate(-8deg)`, opacity: 1, offset: 0.2 },
      { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 50}px) scale(1.12) rotate(${8 + Math.random() * 10}deg)`, offset: 0.6 },
      { transform: 'none', opacity: 1 },
    ], { duration: 720, easing: 'cubic-bezier(0.3, 0.7, 0.4, 1)' });
    anim.onfinish = () => {
      ghost.remove();
      el.classList.remove('from-slot');
      el.classList.add('landed');
      sfx.tap();
    };
  }

  /** Pasillo con la gente que espera turno; los que faltan hoy van delante. */
  private queueHTML(entering: boolean): string {
    const s = this.s;
    const list = dayAppointments(s.day);
    const startedToday = !!s.current || s.records.some((r) => r.day === s.day);
    const ahead = list.slice(startedToday ? s.queue + 1 : 0);
    const extras = 6 - s.day; // la cola «baja»: el plan funciona
    const people: { look: Look; seed: string; name?: string }[] = ahead.map((a) => ({ look: APPLICANTS[a.applicant].look, seed: a.id, name: APPLICANTS[a.applicant].name }));
    const SK = ['#f0c7a6', '#c99a73', '#8a5a3c', '#e3b796', '#6b4430', '#d9a982'];
    const SH = ['#5a6b7a', '#7a4a4a', '#3c5a3c', '#8a7a5a', '#4a4a6a', '#9a6a3a'];
    const HS: Look['hairStyle'][] = ['short', 'long', 'bald', 'curly', 'bun', 'ponytail'];
    for (let i = 0; i < extras; i++) {
      const k = (i * 7 + s.day * 3) % 6;
      people.push({ seed: `x${s.day}-${i}`, look: { skin: SK[k], hair: ['#2a1d14', '#6a4a2a', '#bbb', '#111'][(i + s.day) % 4], shirt: SH[(k + i) % 6], hairStyle: HS[(k + 2 * i) % 6] } });
    }
    const leaving = entering && s.current ? `<div class="qfig qfig--in" style="--x:0">${queueFigureSVG(APPLICANTS[appointmentById(s.current.appointment).applicant].look, 'in')}</div>` : '';
    return `<section class="queue" aria-label="Cola">
      <div class="queue__wall"></div>
      <div class="queue__door"><span>VENT. 4</span></div>
      <div class="queue__sign">ESPERE SU TURNO · NO SE ADMITEN QUEJAS</div>
      <div class="queue__clock" aria-hidden="true"><i></i><b></b></div>
      ${leaving}
      ${people.map((p, i) => `<div class="qfig ${entering ? 'step' : ''}" style="--x:${i + 1};--d:${(i * 0.06).toFixed(2)}s;--bob:${(2.4 + (i % 3) * 0.5).toFixed(1)}s" ${p.name ? `title="${esc(p.name)}"` : ''}>${queueFigureSVG(p.look, p.seed)}</div>`).join('')}
      <div class="queue__count">${ahead.length} con cita · ${extras} sin cita</div>
    </section>`;
  }

  /** De vez en cuando alguien de la cola suelta un comentario. */
  private chatter(): void {
    if (this.chatterTimer) return;
    const tick = () => {
      this.chatterTimer = window.setTimeout(() => {
        this.chatterTimer = 0;
        if (!this.root.isConnected) return;
        const figs = [...this.root.querySelectorAll<HTMLElement>('.qfig:not(.qfig--in)')];
        const lines = QUEUE_CHATTER[this.s.day];
        if (figs.length && !this.root.querySelector('.qbubble')) {
          const f = figs[Math.floor(Math.random() * figs.length)];
          const b = document.createElement('div');
          b.className = 'qbubble';
          b.textContent = lines[Math.floor(Math.random() * lines.length)];
          f.append(b);
          sfx.blip(150 + Math.random() * 120);
          setTimeout(() => b.remove(), 4800);
        }
        tick();
      }, 5000 + Math.random() * 5000);
    };
    tick();
  }

  private trayItem(id: string): string {
    const d = DOCS[id];
    const p = this.s.current?.open[id];
    const key = `${this.s.current?.appointment ?? '-'}:${id}`;
    const fresh = !this.seenDocs.has(key);
    this.seenDocs.add(key);
    const unread = !!this.s.current?.docs.includes(id) && !this.read.has(key);
    return `<button type="button" class="tray__doc tray__doc--${d.type} ${p && !p.folded ? 'open' : ''} ${fresh ? 'arrive' : ''} ${unread ? 'unread' : ''}" data-act="open-doc" data-id="${id}" title="${esc(d.title)}">${DOC_ICON[d.type]} <span>${esc(d.title)}</span></button>`;
  }

  /** Papeles ya entregados (partidas antiguas: todos). */
  private delivered(): string[] {
    const cur = this.s.current;
    if (!cur) return [];
    return cur.delivered ?? cur.docs;
  }

  /** Programa la entrega del siguiente papel por la ranura. */
  private scheduleDelivery(): void {
    const cur = this.s.current;
    if (!cur || this.deliverTimer || !cur.delivered || cur.delivered.length >= cur.docs.length) return;
    const appt = cur.appointment;
    const wait = cur.delivered.length === 0 ? FIRST_DOC_MS : NEXT_DOC_MS;
    this.deliverTimer = window.setTimeout(() => {
      this.deliverTimer = 0;
      const c = this.s.current;
      if (!c || c.appointment !== appt || !c.delivered || !this.root.isConnected) return;
      const id = c.docs.find((d) => !c.delivered!.includes(d));
      if (!id) return;
      c.delivered.push(id);
      const surf = this.root.querySelector('.surface') as HTMLElement | null;
      const h = surf?.clientHeight ?? 420;
      const k = c.delivered.length - 1;
      // caen junto a la ranura (lado de la garita), un poco desordenados
      c.open[id] = { x: 14 + (k % 4) * 112 + Math.round(Math.random() * 20), y: Math.max(10, h - 230 - (k % 2) * 70 - Math.round(Math.random() * 20)), z: this.topZ() + 1, folded: true };
      save(this.s);
      this.deliverInPlace(id);
    }, wait);
  }

  private decreePage(id: string): string {
    const d = DECREES[id];
    const s = this.s;
    const cur = s.current;
    const ctxDecree = cur ? evaluationContext(s).decree : DAYS[s.day].decree;
    return `
      <h2 class="dec__title">${esc(d.title)}</h2>
      ${id === DAYS[s.day].decree ? '<div class="dec__badge">VIGENTE HOY</div>' : id === ctxDecree ? '<div class="dec__badge dec__badge--old">DECRETO DE LA FIRMA</div>' : '<div class="dec__badge dec__badge--old">HISTÓRICO</div>'}
      ${d.preamble ? `<p class="dec__pre">${esc(d.preamble)}</p>` : ''}
      ${d.circular ? `<p class="dec__circ">Circular: ${esc(d.circular)}</p>` : ''}
      ${d.articles.map((aid) => {
        const art = ARTICLES[aid];
        const on = cur?.attached.includes(aid);
        const changed = d.changed.includes(aid);
        return `<article class="art ${on ? 'attached' : ''} ${changed ? 'changed' : ''}" draggable="${cur && !cur.stamped ? 'true' : 'false'}" data-art="${aid}">
          <div class="art__head"><b>Art. ${art.num}.</b> ${esc(art.title)} ${changed ? '<span class="art__new">NUEVO HOY</span>' : ''}</div>
          <p class="art__text">${rich(art.text)}</p>
          ${cur && !cur.stamped ? `<button type="button" class="art__btn" data-act="attach" data-id="${aid}">${on ? '✓ Adjuntado (quitar)' : '📎 Adjuntar al expediente'}</button>` : ''}
        </article>`;
      }).join('')}`;
  }

  private resolvePanel(): string {
    const s = this.s;
    const cur = s.current;
    if (!cur) return '<div class="resolve__empty">Sin expediente. Llame al siguiente.</div>';
    const a = appointmentById(cur.appointment);
    const v = a.variants[cur.variant];
    const mode = v.mode;
    const ctx = evaluationContext(s);
    const labels = VERDICT_LABEL[mode];
    const problems = cur.stamped ? [] : stampProblems(s);
    const locked = problems.length > 0;
    const justUnlocked = !locked && this.wasLocked && !cur.stamped;
    if (justUnlocked) setTimeout(() => sfx.unlock(), 60);
    this.wasLocked = locked;
    if (locked && this.holding) this.holding = false;
    const sub = mode === 'closing' && ctx.prov
      ? `Cierre de pago provisional · firmado el día ${ctx.prov.day} con el ${ctx.decree.replace('D', 'Decreto ')} · pendiente: ${esc(MISSING_DOC_TYPES.find((m) => m.id === ctx.prov!.missingDoc)?.label ?? '')}`
      : 'Solicitud de ayuda al alquiler · 200 €';
    const mark = cur.stamped && cur.stampAt
      ? `<div class="stamp-mark stamp-mark--${cur.stamped}" style="left:${cur.stampAt.x}%;top:${cur.stampAt.y}%;--srot:${cur.stampAt.rot}deg">${STAMP_TEXT[mode][cur.stamped]}${specks(cur.appointment)}</div>`
      : cur.stamped ? `<div class="stamp-mark stamp-mark--${cur.stamped}" style="left:80%;top:50%;--srot:-12deg">${STAMP_TEXT[mode][cur.stamped]}</div>` : '';
    return `
      <div class="file ${this.holding ? 'file--target' : ''}" data-file>
        <div class="file__head">
          <div><b>EXPEDIENTE ${esc(a.id.toUpperCase())}</b> · ${esc(APPLICANTS[a.applicant].name)}</div>
          <div class="file__sub">${sub}</div>
        </div>
        <div class="file__grid">
          <div class="dropzone ${cur.stamped ? 'locked' : ''}" data-drop="articles">
            <div class="dz__label">Artículos citados <small>(arrastre desde el libro o pulse «Adjuntar»)</small></div>
            <div class="chips">${cur.attached.length ? cur.attached.map((id) => `<span class="chip ${this.justAttached === id ? 'pop' : ''}">Art. ${ARTICLES[id].num} · ${esc(ARTICLES[id].title)} <small>${DECREE_ORDER.find((d) => DECREES[d].articles.includes(id))}</small>${cur.stamped ? '' : `<button type="button" data-act="detach" data-id="${id}" aria-label="Quitar">×</button>`}</span>`).join('') : '<span class="chips__empty">— ninguno —</span>'}</div>
          </div>
          <div class="verdicts">
            ${(['SI', 'NO', 'PROV'] as Verdict[]).map((k) => `<button type="button" class="vbtn vbtn--${k} ${cur.verdict === k ? 'on' : ''} ${this.popVerdict === k ? 'pop' : ''}" data-act="verdict" data-id="${k}" ${cur.stamped ? 'disabled' : ''}>${labels[k]}</button>`).join('')}
            ${cur.verdict === 'PROV' && !cur.stamped ? `
              <label class="prov">Documento que falta
                <select data-act="missing">
                  <option value="">— elija —</option>
                  ${MISSING_DOC_TYPES.map((m) => `<option value="${m.id}" ${cur.missingDoc === m.id ? 'selected' : ''}>${m.label}</option>`).join('')}
                </select>
              </label>
              <div class="prov__sig ${signatureFree(s) ? '' : 'used'}">✒ ${signatureFree(s) ? 'Se gastará su única firma personal de hoy.' : 'Firma de hoy ya gastada.'}</div>` : ''}
          </div>
          <div class="stampbox">
            ${cur.stamped
              ? '<div class="stamp-stand"><div class="stamp-tool stamp-tool--rest"><div class="stamp-tool__handle"></div><div class="stamp-tool__base"></div></div></div><small class="stamp-hint">Sellado. Definitivo.</small>'
              : `<button type="button" class="stamp-stand ${locked ? 'locked' : 'ready'} ${justUnlocked ? 'unlocked-now' : ''} ${this.holding ? 'empty' : ''}" data-act="pick-stamp" ${locked ? 'disabled' : ''} aria-label="${locked ? 'Sello bloqueado' : this.holding ? 'Devolver el sello' : 'Coger el sello'}">
                   ${this.holding ? '' : '<div class="stamp-tool"><div class="stamp-tool__handle"></div><div class="stamp-tool__base"></div></div>'}
                   ${locked ? '<span class="stamp-lock">🔒</span>' : ''}
                 </button>
                 <small class="stamp-hint">${locked ? 'Sello bloqueado' : this.holding ? 'Haga clic en la hoja del expediente · Esc para soltar' : 'Pulse para coger el sello'}</small>
                 ${locked ? `<ul class="problems">${problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}`}
          </div>
        </div>
        ${mark}
      </div>`;
  }

  // ------------------------------------------------------------ sello

  private pickStamp(): void {
    if (!this.s.current || this.s.current.stamped || stampProblems(this.s).length) return;
    this.holding = !this.holding;
    if (this.holding) sfx.lift(); else sfx.tap();
  }

  private dropStamp(): void {
    this.holding = false;
    this.render();
  }

  private moveCursor(e: PointerEvent): void {
    const vx = e.clientX - this.pointer.x;
    this.pointer = { x: e.clientX, y: e.clientY };
    // el sello se balancea según la velocidad, como si pesara
    this.cursorTilt = this.cursorTilt * 0.7 + Math.max(-20, Math.min(20, vx * 0.9)) * 0.3;
    if (this.cursor) this.cursor.style.transform = `translate(${e.clientX - 32}px, ${e.clientY - 70}px) rotate(${this.cursorTilt.toFixed(1)}deg)`;
  }

  /** Estampar en la hoja: guarda dónde y con qué giro cayó el sello. */
  private stampAt(e: MouseEvent, file: HTMLElement): void {
    const cur = this.s.current;
    if (!cur) return;
    const r = file.getBoundingClientRect();
    this.stampPoint = { x: e.clientX, y: e.clientY };
    cur.stampAt = {
      x: Math.round(((e.clientX - r.left) / r.width) * 1000) / 10,
      y: Math.round(((e.clientY - r.top) / r.height) * 1000) / 10,
      rot: Math.round(Math.random() * 16 - 14),
    };
    this.holding = false;
    if (stamp(this.s)) {
      this.stampFlash = true;
      this.tutorial?.signal('stamped');
    } else cur.stampAt = undefined;
  }

  // ------------------------------------------------------------ eventos

  private onClick(e: MouseEvent): void {
    // con el sello en la mano, la hoja del expediente es la diana
    if (this.holding) {
      const file = (e.target as HTMLElement).closest<HTMLElement>('[data-file]');
      const onStand = (e.target as HTMLElement).closest('[data-act="pick-stamp"]');
      if (file && !onStand) {
        this.stampAt(e, file);
        this.render();
        return;
      }
    }
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (!t) {
      const doc = (e.target as HTMLElement).closest<HTMLElement>('.doc');
      if (doc) this.raise(doc.dataset.doc!);
      return;
    }
    const s = this.s, id = t.dataset.id!;
    switch (t.dataset.act) {
      case 'menu': sfx.click(); return this.onMenu();
      case 'mute': if (!sfx.toggleMute()) { sfx.click(); sfx.startHum(); } break;
      case 'next': return this.nextPerson();
      case 'ask': sfx.click(); ask(s, id); break;
      case 'tab': if (this.bookTab !== id) { sfx.flip(); this.flipBook = true; } this.bookTab = id; this.bookScroll = 0; break;
      case 'attach': {
        const on = !s.current?.attached.includes(id);
        toggleArticle(s, id);
        if (on) { sfx.clip(); this.justAttached = id; } else sfx.paper();
        break;
      }
      case 'detach': sfx.paper(); toggleArticle(s, id, false); break;
      case 'verdict': sfx.thunk(); if (s.current?.verdict !== id) this.popVerdict = id; setVerdict(s, s.current?.verdict === id ? undefined : (id as Verdict)); break;
      case 'open-doc': sfx.paper(); this.toggleDoc(id); break;
      case 'close-doc': sfx.paper(); if (s.current?.open[id]) { if (s.current.docs.includes(id)) s.current.open[id].folded = true; else delete s.current.open[id]; save(s); } break;
      case 'pick-stamp': this.pickStamp(); break;
      default: return;
    }
    this.render();
  }

  /** La persona se va por el pasillo y entra la siguiente. */
  private nextPerson(): void {
    if (this.leaving) return;
    this.holding = false;
    const go = () => {
      this.leaving = false;
      if (!callNext(this.s)) return this.onDayEnd();
      this.render();
      this.tutorial?.signal('called');
    };
    const person = this.root.querySelector<HTMLElement>('[data-person]');
    if (!person || !this.s.current || reducedMotion()) return go();
    this.leaving = true;
    sfx.click();
    sfx.steps(3, 0.14);
    person.classList.remove('enter', 'react');
    person.classList.add('leave');
    setTimeout(go, 430);
  }

  private onChange(e: Event): void {
    const t = e.target as HTMLElement;
    if (t.dataset.act === 'missing') {
      sfx.click();
      setMissingDoc(this.s, (t as HTMLSelectElement).value || undefined);
      this.render();
    }
  }

  private toggleDoc(id: string): void {
    const cur = this.s.current;
    if (!cur) return;
    const cur0 = cur.open[id];
    this.read.add(`${cur.appointment}:${id}`);
    if (cur0?.folded) { cur0.folded = false; cur0.z = this.topZ() + 1; this.fit(cur0); this.justOpened = id; }
    else if (cur0) { if (cur.docs.includes(id)) cur0.folded = true; else delete cur.open[id]; }
    else {
      const n = Object.keys(cur.open).length;
      const surf = this.root.querySelector('.surface') as HTMLElement;
      const w = surf?.clientWidth ?? 700, h = surf?.clientHeight ?? 500;
      cur.open[id] = { x: Math.max(8, Math.min(w - 430, 16 + (n % 4) * 100)), y: Math.max(8, Math.min(h - 300, 12 + (n % 3) * 60)), z: this.topZ() + 1 };
      this.justOpened = id;
    }
    save(this.s);
  }

  /** Un papel abierto ocupa más: se recoloca para que quepa en la mesa. */
  private fit(p: { x: number; y: number }): void {
    const surf = this.root.querySelector('.surface') as HTMLElement | null;
    if (!surf) return;
    p.x = Math.max(6, Math.min(p.x + 30, surf.clientWidth - 440));
    p.y = Math.max(6, Math.min(p.y - 140, surf.clientHeight - 380));
  }

  private topZ(): number {
    return Math.max(1, ...Object.values(this.s.current?.open ?? {}).map((p) => p.z));
  }

  private raise(id: string): void {
    const p = this.s.current?.open[id];
    if (!p) return;
    p.z = this.topZ() + 1;
    const el = this.root.querySelector<HTMLElement>(`.doc[data-doc="${id}"]`);
    if (el) el.style.zIndex = String(p.z);
    save(this.s);
  }

  /** Arrastrar papeles: se levantan, se inclinan según la velocidad y al soltarlos se asientan. */
  private onPointerDown(e: PointerEvent): void {
    if (this.holding) { this.cursor?.classList.add('press'); return; }
    const el = (e.target as HTMLElement).closest<HTMLElement>('.doc');
    if (!el || (e.target as HTMLElement).closest('button')) return;
    const id = el.dataset.doc!;
    const p = this.s.current?.open[id];
    if (!p) return;
    this.raise(id);
    const sx = e.clientX, sy = e.clientY, ox = p.x, oy = p.y;
    const surf = this.root.querySelector('.surface') as HTMLElement;
    let lastX = e.clientX, tilt = 0;
    el.setPointerCapture(e.pointerId);
    sfx.paper();
    el.classList.remove('drop-in');
    el.classList.add('dragging');
    const move = (ev: PointerEvent) => {
      p.x = Math.max(-200, Math.min(surf.clientWidth - 80, ox + ev.clientX - sx));
      p.y = Math.max(0, Math.min(surf.clientHeight - 40, oy + ev.clientY - sy));
      tilt = tilt * 0.75 + Math.max(-14, Math.min(14, (ev.clientX - lastX) * 0.9)) * 0.25;
      lastX = ev.clientX;
      el.style.left = `${p.x}px`;
      el.style.top = `${p.y}px`;
      el.style.setProperty('--tilt', `${tilt.toFixed(2)}deg`);
    };
    const up = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5 && p.folded) {
        p.folded = false;
        this.read.add(`${this.s.current!.appointment}:${id}`);
        sfx.paper();
        this.fit(p);
        this.justOpened = id;
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerup', up);
        save(this.s);
        this.render();
        return;
      }
      el.classList.remove('dragging');
      sfx.tap();
      el.style.setProperty('--tilt', '0deg'); // la transición con rebote lo asienta
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      save(this.s);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  }

  private onDragStart(e: DragEvent): void {
    const art = (e.target as HTMLElement).closest<HTMLElement>('.art');
    if (!art || !e.dataTransfer) return;
    e.dataTransfer.setData('text/x-article', art.dataset.art!);
    e.dataTransfer.effectAllowed = 'copy';
  }

  private onDragOver(e: DragEvent): void {
    const dz = (e.target as HTMLElement).closest('.dropzone');
    if (!dz || dz.classList.contains('locked') || !e.dataTransfer?.types.includes('text/x-article')) return;
    e.preventDefault();
    dz.classList.add('over');
  }

  private onDrop(e: DragEvent): void {
    const dz = (e.target as HTMLElement).closest('.dropzone');
    const id = e.dataTransfer?.getData('text/x-article');
    if (!dz || !id) return;
    e.preventDefault();
    if (!this.s.current?.attached.includes(id)) { sfx.clip(); this.justAttached = id; }
    toggleArticle(this.s, id, true);
    this.render();
  }
}
