// Pantalla de ventanilla: garita con el solicitante, mesa con bandeja y
// papeles, libro de decretos y hoja del expediente donde se estampa el sello.
import { APPLICANTS, DAYS, DOCS } from '../data/cases';
import { ARTICLES, DECREES, DECREE_ORDER } from '../data/decrees';
import {
  appointmentById, ask, bribeOf, dayNumber, eventsToday, hasEvent, setReason, bulletinId, bulletinToday, callNext, canCallNext, clockLabel, currentAssessment, detain, drawer, giveBack, giveItem, listen, ownedBefore, resolutionId, returnables, tasksToday, dayAppointments, evaluationContext, finesOfDay, isEndless, setBribe, setMissingDoc, setVerdict, tick, timeUp,
  signatureFree, DIFFICULTY, difficultyOf, stamp, stampProblems, toggleArticle, variantOf, save, markDoc, type DocMark, type GameState,
} from '../engine/state';
import { artLabel } from '../engine/rules';
import { ECONOMY } from '../data/story';
import { MISSING_DOC_TYPES, type Verdict } from '../engine/types';
import { closedHTML, DOC_ICON, esc, giftSVG, lookKey, paperHTML, portraitSVG, queueFigureSVG, rich } from './paper';
import type { Look } from '../engine/types';
import type { Task } from '../engine/tasks';
import { voices } from './voice';
import { music } from './music';
import { chatterLine, FIGHTS } from '../data/chatter';
import { pickMicro, type Micro } from '../data/happenings';
import type { Applicant } from '../engine/types';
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

const pick = <T>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];

/** Clavel rojo en la solapa: la contraseña de la Familia. */
const CLAVEL = `<svg class="clavel" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 22 L20 38" stroke="#2f6b3a" stroke-width="3"/><path d="M20 30 Q12 26 10 30 Q14 34 20 32" fill="#3c7a3c"/>${[0, 60, 120, 180, 240, 300].map((r) => `<ellipse cx="20" cy="12" rx="5" ry="8" fill="#c8102e" transform="rotate(${r} 20 16)"/>`).join('')}<circle cx="20" cy="16" r="5" fill="#8b0a1e"/></svg>`;

/** ¿Hay frases nuevas de la persona desde la última vez? (entonces vuelve a hablar) */
const newSpokenLines = (cur: { log: { who: string }[] } | undefined, shown: number) => !!cur && cur.log.slice(shown).some((l) => l.who === 'p');

/** Dibujo de cada objeto que le dan para otra persona. */
function itemSVG(t: Task): string {
  const it = t.item ?? '';
  const body =
    t.kind === 'mafia-deliver' ? '<rect x="6" y="14" width="58" height="40" rx="2" fill="#a0784a" stroke="#6a4a2a" stroke-width="2"/><rect x="6" y="30" width="58" height="8" fill="#c9a26a"/><rect x="31" y="14" width="8" height="40" fill="#c9a26a"/><circle cx="56" cy="22" r="5" fill="#8b0a1e"/>'
    : /medicinas/.test(it) ? '<path d="M14 20 L56 20 L60 58 L10 58Z" fill="#f4f4f0" stroke="#999" stroke-width="2"/><path d="M24 20 Q35 4 46 20" fill="none" stroke="#999" stroke-width="2.4"/><rect x="31" y="30" width="8" height="20" fill="#2f8f4a"/><rect x="25" y="36" width="20" height="8" fill="#2f8f4a"/>'
    : /llaves/.test(it) ? '<circle cx="24" cy="30" r="11" fill="none" stroke="#c9a227" stroke-width="5"/><path d="M34 32 L60 32 M52 32 L52 40 M58 32 L58 38" stroke="#c9a227" stroke-width="5"/><circle cx="16" cy="48" r="7" fill="#2f4a8a"/>'
    : /táper/.test(it) ? '<rect x="8" y="24" width="54" height="30" rx="6" fill="rgba(240,240,235,0.85)" stroke="#aaa" stroke-width="2"/><rect x="6" y="18" width="58" height="9" rx="3" fill="#3a7ac8"/><ellipse cx="35" cy="42" rx="20" ry="8" fill="#8a5a2a"/>'
    : /fotos|carta/.test(it) ? '<rect x="6" y="16" width="58" height="38" fill="#f4ecd8" stroke="#bba67a" stroke-width="2"/><path d="M6 16 L35 38 L64 16" fill="none" stroke="#bba67a" stroke-width="2"/>'
    : /móvil/.test(it) ? '<rect x="22" y="6" width="26" height="52" rx="5" fill="#1d1d1f"/><rect x="25" y="11" width="20" height="40" fill="#4a6a8a"/><path d="M27 14 L41 40 M35 12 L30 30" stroke="#fff" stroke-width="1.2"/>'
    : /rosco/.test(it) ? '<ellipse cx="35" cy="34" rx="28" ry="18" fill="#d9a05a"/><ellipse cx="35" cy="34" rx="12" ry="7" fill="#f4ecd8"/><circle cx="22" cy="28" r="3" fill="#c8102e"/><circle cx="46" cy="30" r="3" fill="#2f8f4a"/><circle cx="40" cy="44" r="3" fill="#e0a000"/>'
    : '<rect x="10" y="22" width="40" height="24" rx="4" fill="#f4f4f0" stroke="#999" stroke-width="2"/><path d="M50 34 Q60 34 62 48" stroke="#333" stroke-width="3" fill="none"/>';
  return `<svg viewBox="0 0 70 62" class="item__svg" aria-hidden="true">${body}</svg>`;
}

/** Agentes de la Policía Local (para la detención en la ventanilla). */
const COP_LOOK: Look = { skin: '#e3b796', hair: '#2a1d14', shirt: '#1d2a44', hairStyle: 'short', accessory: 'cap', accent: '#18233f', outfit: 'collar', brows: 'flat', face: 'square', beard: 'stubble' };
const COPS: Applicant[] = [
  { id: 'cop-1', name: 'Agente', household: '', address: '', look: COP_LOOK, voice: 'm' },
  { id: 'cop-2', name: 'Agente', household: '', address: '', look: { ...COP_LOOK, skin: '#c99a73', hair: '#111', hairStyle: 'bun', beard: undefined, face: 'oval', earrings: true }, voice: 'f' },
];
const COP_FIG: Look = { skin: '#e3b796', hair: '#111', shirt: '#1d2a44', hairStyle: 'short', accessory: 'cap', accent: '#18233f' };

/** Preguntas de interrogatorio: piden explicaciones por un papel raro. */
const INTERROGATE = new Set(['papel', 'tipex']);

/** Huecos libres de la pared del fondo (en %), alrededor de la cabeza de la persona. */
const WALL_SPOTS: [number, number][] = [[3, 5], [76, 22], [22, 3], [57, 3], [2, 38], [80, 50], [38, 1], [4, 66], [82, 74]];
/** Compras del escaparate que acaban colgadas en la pared. */
const DECOR: Record<string, { kind: string; label: string }> = {
  bandera: { kind: 'bandera', label: 'Bandera de España (la del balcón no cabía, se ha traído otra)' },
  futbol: { kind: 'futbol', label: 'Bufanda del Madrid–Barça' },
  curso: { kind: 'diploma', label: 'Diploma de árabe online, nivel A1' },
  loteria: { kind: 'decimo', label: 'Décimo de lotería (no ha tocado)' },
  play: { kind: 'poster', label: 'Póster del GTA VI' },
};

const INK: Record<Verdict, string> = { SI: '#2f6b3a', NO: '#b3261e', PROV: '#b9821a' };
const MARK_INK: Record<DocMark, string> = { FALSO: '#b3261e', VALIDO: '#1f5f8b' };

/** Marca del sello: aro con el nombre de la oficina, palabra grande y fecha, con tinta desigual. */
function stampMark(word: string, color: string, date: string, seed: string): string {
  const f = `ink-${seed.replace(/\W/g, '')}`;
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return `<svg viewBox="0 0 240 150" class="stamp-svg" aria-hidden="true">
    <defs>
      <filter id="${f}" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${h}" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.55" result="m"/>
        <feComposite in="SourceGraphic" in2="m" operator="in"/>
      </filter>
      <path id="${f}-arc" d="M30 75 A90 60 0 0 1 210 75"/>
      <path id="${f}-arc2" d="M38 82 A82 52 0 0 0 202 82"/>
    </defs>
    <g filter="url(#${f})" fill="${color}" stroke="${color}">
      <ellipse cx="120" cy="75" rx="112" ry="70" fill="none" stroke-width="5"/>
      <ellipse cx="120" cy="75" rx="100" ry="58" fill="none" stroke-width="1.6"/>
      <text font-family="Courier New, monospace" font-weight="700" font-size="11" letter-spacing="2" stroke="none"><textPath href="#${f}-arc" startOffset="50%" text-anchor="middle">AYUNTAMIENTO DE VALDEMORA</textPath></text>
      <text font-family="Courier New, monospace" font-weight="700" font-size="10" letter-spacing="2" stroke="none"><textPath href="#${f}-arc2" startOffset="50%" text-anchor="middle">VENTANILLA 4 · AYUDAS</textPath></text>
      <rect x="22" y="56" width="196" height="40" fill="none" stroke-width="3.5"/>
      <text x="120" y="86" text-anchor="middle" font-family="Courier New, monospace" font-weight="900" font-size="${word.length > 9 ? 25 : 30}" letter-spacing="2" stroke="none">${word}</text>
      <text x="120" y="112" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="11" stroke="none">${date}</text>
    </g>
  </svg>`;
}

export class DeskView {
  private bookTab: string;
  private bookPage = 0;
  private flipDir: 'next' | 'prev' = 'next';
  /** Multa recién impresa (para animar la impresora). */
  private printing = new Set<string>();
  /** La hoja del expediente nuevo sale de la impresora. */
  private printFile = false;
  /** Se ha cortado a la persona: lo que tenía pendiente de decir ya no suena. */
  private hushed = false;
  /** Regalo nuevo para la pared (vuela desde la persona). */
  private newGift = false;
  /** Modo inspección: se eligen dos datos para compararlos. */
  private inspecting = false;
  private picked: HTMLElement | null = null;
  private stampFlash = false;
  private freshMark: string | null = null;
  private freshExtra = false;
  private waitTimer = 0;
  /** Quien cruza el pasillo: sobrevive a los redibujados sin volver a empezar a andar. */
  private walker: { el: HTMLElement; t0: number } | null = null;
  /** Animaciones que solo deben verse una vez. */
  private shownAppt = '';
  private shownLines = 0;
  private seenDocs = new Set<string>();
  private justOpened = '';
  private wasLocked = true;
  private holding = false;
  /** Sellito de papeles en la mano: FALSO o VÁLIDO. */
  private docStamp: DocMark | null = null;
  private cursor: HTMLElement | null = null;
  private pointer = { x: 0, y: 0 };
  private talkTimer = 0;
  private tutorial: Tutorial | null = null;
  private deliverTimer = 0;
  private justArrived = '';
  /** Efectos de un solo dibujado. */
  private popVerdict = '';
  private flipBook = false;
  private leaving = false;
  private stampPoint = { x: 0, y: 0 };
  private cursorTilt = 0;
  /** Papeles que ya se han abierto alguna vez (los demás llevan «ABRIR»). */
  private read = new Set<string>();
  private chatterTimer = 0;
  /** Detención: 'drop' mientras caen las rejas y entra la Policía; luego la celda vacía. */
  private jailPhase: '' | 'drop' = '';
  /** Tras una detención, las rejas suben al entrar la siguiente persona. */
  private liftJail = false;
  /** Cosas que hace la persona en la ventanilla (móvil, lloros…). */
  private microTimer = 0;
  /** Beso en el cristal (se queda hasta que entra la siguiente persona). */
  private kissAt: { x: number; y: number } | null = null;

  constructor(private readonly root: HTMLElement, private readonly s: GameState, private readonly onDayEnd: () => void, private readonly onMenu: () => void) {
    this.bookTab = DAYS[s.day].decree;
    // al reanudar, lo que ya estaba en la mesa no vuelve a entrar por la ranura
    for (const t of drawer(s)) this.knownItems.add(t.id);
    if (s.current?.stamped) { this.ensureFineDoc(); this.ensureResolutionDoc(); }
    // al reanudar una partida, lo que ya estaba en pantalla no se vuelve a animar
    if (s.current) {
      this.shownAppt = s.current.appointment;
      this.shownLines = s.current.log.length;
      for (const id of [...s.current.docs, ...DAYS[s.day].deskDocs]) this.seenDocs.add(`${s.current.appointment}:${id}`);
      for (const [id, p] of Object.entries(s.current.open)) if (!p.folded) this.read.add(`${s.current.appointment}:${id}`);
    }
    // el reloj corre más o menos deprisa según la dificultad
    const clock = () => {
      if (!this.root.isConnected) return;
      window.setTimeout(clock, DIFFICULTY[difficultyOf(this.s)].ms);
      if (this.s.phase !== 'desk' || this.tutorial || document.querySelector('.overlay')) return;
      const closed = tick(this.s, 1);
      this.paintClock();
      // sucesos del día a su hora
      for (const ev of eventsToday(this.s)) if (!ev.done && ev.at && (this.s.clock ?? 0) >= ev.at) { ev.done = true; save(this.s); this.runEvent(ev.kind); }
      if ((this.s.clock ?? 0) % 10 === 0) save(this.s);
      if (closed) this.closingTime();
    };
    window.setTimeout(clock, DIFFICULTY[difficultyOf(s)].ms);
    // gente que pasa por el pasillo de vez en cuando
    const stroll = () => {
      if (!this.root.isConnected) return;
      if (this.s.phase === 'desk' && !this.tutorial && !document.querySelector('.overlay') && !document.hidden) this.passerby();
      window.setTimeout(stroll, 22000 + Math.random() * 30000);
    };
    window.setTimeout(stroll, 9000 + Math.random() * 8000);
    root.addEventListener('click', (e) => this.onClick(e));
    root.addEventListener('change', (e) => this.onChange(e));
    root.addEventListener('dragstart', (e) => this.onDragStart(e));
    root.addEventListener('dragover', (e) => this.onDragOver(e));
    root.addEventListener('dragleave', (e) => (e.target as HTMLElement).closest?.('.dropzone')?.classList.remove('over'));
    root.addEventListener('drop', (e) => this.onDrop(e));
    root.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    root.addEventListener('pointermove', (e) => this.moveCursor(e));
    root.addEventListener('contextmenu', (e) => {
      if (this.docStamp) { e.preventDefault(); this.docStamp = null; this.render(); }
      else if (this.holding) { e.preventDefault(); this.dropStamp(); }
    });
    window.addEventListener('keydown', (e) => {
      if (!this.root.isConnected) return;
      if (e.key === 'Escape' && this.docStamp) { this.docStamp = null; this.render(); }
      else if (e.key === 'Escape' && this.holding) this.dropStamp();
      else if (e.key === 'Escape' && this.inspecting) this.toggleInspect();
      if (e.code === 'Space' && !(e.target as HTMLElement).matches('input, select, textarea, button') && this.s.current) { e.preventDefault(); this.toggleInspect(); }
    });
  }

  /** Gancho de pruebas. */
  debugEvent(kind: string): void { this.runEvent(kind); }
  debugMicro(): void { const c = this.s.current; if (c) this.playMicro(pickMicro(APPLICANTS[appointmentById(c.appointment).applicant], Math.random)); }

  /** Arranca el tutorial (la primera vez, o desde el menú). */
  startTutorial(force = false): void {
    if (this.tutorial || (!force && tutorialDone())) return;
    this.tutorial = new Tutorial(this.root, this.s, () => (this.tutorial = null));
  }

  // ------------------------------------------------------------ render

  render(): void {
    const s = this.s;
    const day = DAYS[s.day];
    const cur = s.current;
    const a = cur ? appointmentById(cur.appointment) : null;
    const applicant = a ? APPLICANTS[a.applicant] : null;
    const canNext = canCallNext(s);
    const pending = returnables(s);
    const turn = cur ? s.queue + 1 : s.queue + (s.records.some((r) => r.day === s.day) ? 1 : 0);

    // ¿qué es nuevo desde el último dibujado?
    const entering = !!cur && cur.appointment !== this.shownAppt;
    if (entering) { this.shownAppt = cur!.appointment; this.shownLines = 0; this.printFile = !reducedMotion(); }
    if (newSpokenLines(cur, this.shownLines)) this.hushed = false;
    const firstNew = this.shownLines;
    const newSpoken = cur ? cur.log.slice(firstNew).filter((l) => l.who === 'p').length : 0;
    this.shownLines = cur?.log.length ?? 0;
    let lineK = 0;
    const baseDelay = entering ? 1.4 : 0;

    this.root.innerHTML = `
      <div class="flicker" aria-hidden="true"></div>
      <header class="topbar">
        <div class="brand">DECRETO DE MAÑANA</div>
        <div class="tb-item">${isEndless(s) ? '<b class="tb-endless">∞</b> ' : ''}Día ${dayNumber(s)} · ${esc(day.dateLabel)}</div>
        <div class="tb-item">Vigente: <b>${esc(DECREES[day.decree].id.replace('D', 'Decreto '))}</b></div>
        <div class="tb-item tb-diff tb-diff--${difficultyOf(s)}" title="${DIFFICULTY[difficultyOf(s)].note}">${DIFFICULTY[difficultyOf(s)].label}</div>
        <div class="tb-item ${signatureFree(s) ? '' : 'used'}" title="Una firma personal al día para los provisionales">✒ Firma personal: <b>${signatureFree(s) ? 'disponible' : 'gastada'}</b></div>
        <div class="tb-item tb-clock ${timeUp(s) ? 'closed' : (s.clock ?? 0) > 240 ? 'late' : ''}" title="La ventanilla cierra a las 14:00">🕘 <b data-clock>${clockLabel(s)}</b>${timeUp(s) ? ' · CERRADO' : ''}</div>
        <div class="tb-item">Atendidos: <b>${s.records.filter((r) => r.day === s.day).length}</b></div>
        ${hasEvent(s, 'vigilancia') ? '<div class="tb-item tb-event" title="Hoy cada multa cuenta doble">👁 Jefatura vigila</div>' : ''}
        ${hasEvent(s, 'huelga') ? '<div class="tb-item tb-event" title="Hoy no llega gente sin cita: cuando se acabe la cola, se cierra">🚌 Huelga de autobuses</div>' : ''}
        <button class="tb-btn" data-act="voices" type="button" title="Voces (V)" ${voices.available() ? '' : 'disabled'}>${voices.isOn() ? '🗣' : '🤐'}</button>
        <button class="tb-btn ${music.isOn() ? '' : 'off'}" data-act="music" type="button" title="Música (N)">🎵</button>
        <button class="tb-btn" data-act="mute" type="button" title="Sonido (M)">${sfx.isMuted() ? '🔇' : '🔊'}</button>
        <button class="tb-btn" data-act="menu" type="button">Menú</button>
      </header>
      <main class="office ${this.holding || this.docStamp ? 'holding' : ''} ${this.inspecting ? 'inspecting' : ''}">
        ${this.queueHTML(entering)}
        <section class="counter">
          <div class="window ${pending.length ? 'return-target' : ''}" data-window>
            ${pending.length ? `<div class="return-hint">↩ Arrastre aquí sus papeles para devolvérselos (${pending.length})</div>` : ''}
            <div class="window__top">
              <div class="window__turn ${entering ? 'flash' : ''}">TURNO <b>${String(turn).padStart(2, '0')}</b></div>
              <div class="window__sign">VENTANILLA 4</div>
            </div>
            <div class="window__glass ${eventsToday(s).some((e) => e.kind === 'manifestacion' && e.done) ? 'cracked' : ''}">
              ${this.backWallHTML()}
              ${applicant && !(cur?.detained && this.jailPhase !== 'drop') ? `<div class="person ${entering ? 'enter' : ''} ${cur?.stamped ? `mood-${cur.stamped}` : ''} ${cur?.detained ? 'caged' : ''} ${this.docStamp === 'FALSO' ? 'nervous' : ''}" data-person data-k="photo" data-v="${esc(lookKey(applicant.look))}">${portraitSVG(applicant)}${this.isMafiaContact() ? CLAVEL : ''}</div>` : cur?.detained ? '' : '<div class="window__empty">— Cerrado al público —<br><small>Pulse «Siguiente»</small></div>'}
              ${cur?.detained ? this.jailHTML() : ''}
              ${this.kissAt ? `<i class="kiss kiss--stay" style="left:${this.kissAt.x}%;top:${this.kissAt.y}%">💋</i>` : ''}
              ${this.liftJail ? `<div class="jail jail--lift"><div class="jail__bars">${'<i></i>'.repeat(11)}</div></div>` : ''}
              <div class="window__grille" aria-hidden="true"></div>
            </div>
            <div class="window__sill"><span class="window__slot" aria-hidden="true"><i>DOCUMENTOS ↓</i></span>${applicant ? `<span class="window__name">${esc(applicant.name)}</span>` : ''}</div>
          </div>
          <div class="dialog" role="log" aria-live="polite">
            ${cur
              ? cur.log.map((l, i) => {
                  const fresh = i >= firstNew;
                  const d = fresh ? baseDelay + lineK++ * LINE_STAGGER : 0;
                  return `<p class="say say--${l.who} ${fresh ? 'new' : ''}" style="${fresh ? `animation-delay:${d.toFixed(2)}s` : ''}" data-text="${esc(l.text)}">${esc(l.text)}</p>`;
                }).join('')
              : `<p class="say say--sys">${esc(day.morning[0])}</p>`}
          </div>
          <div class="questions">${this.questionsHTML()}</div>
          ${pending.length ? `<button type="button" class="return-all" data-act="return-all">↩ Devolverle todo (${pending.length} papel${pending.length > 1 ? 'es' : ''})</button>` : ''}
          <button type="button" class="next-btn ${canNext && cur?.stamped ? 'pulse' : ''}" data-act="next" ${canNext ? '' : 'disabled'}>${pending.length ? 'Devuelva antes sus papeles' : timeUp(s) ? 'Cerrar ventanilla ▶' : 'Siguiente ▶'}</button>
          ${timeUp(s) && !cur?.stamped && cur ? '<div class="closing-note">Son las 14:00: termine con esta persona y cierre.</div>' : ''}
        </section>

        <section class="desk" aria-label="Mesa">
          <div class="tray">
            <div class="tray__label">BANDEJA</div>
            <span class="calendar" data-k="date" data-v="${day.date}" title="Fecha de hoy">📅 ${day.date.split('-').reverse().join('/')}</span>
            ${cur ? this.delivered().map((id) => this.trayItem(id)).join('') : ''}
            ${cur && this.delivered().length < cur.docs.length ? '<span class="tray__wait">entregando papeles…</span>' : ''}
            ${(() => {
              const m = tasksToday(s).find((t) => t.kind !== 'deliver' && t.status !== 'done' && t.status !== 'failed');
              if (!m) return '';
              const who = APPLICANTS[appointmentById(m.to).applicant].name;
              return `<span class="mafia-chip" title="Nota de la Familia">🌹 ${m.kind === 'mafia-yes' ? 'SÍ al del clavel' : m.kind === 'mafia-no' ? `Denegar a ${esc(who)}` : 'Paquete → el del clavel'}</span>`;
            })()}
            ${(() => {
              const desk = [...day.deskDocs, ...(bulletinToday(s) ? [bulletinId(s.day)] : [])].filter((id) => DOCS[id]);
              return desk.length ? `<span class="tray__sep">mesa:</span>${desk.map((id) => this.trayItem(id)).join('')}` : '';
            })()}
          </div>
          ${this.printerHTML()}
          ${cur ? `<button type="button" class="inspect-btn ${this.inspecting ? 'on' : ''}" data-act="inspect" title="Comparar datos de los papeles (barra espaciadora)">🔍 ${this.inspecting ? 'Inspeccionando… (Esc)' : 'Inspeccionar'}</button>` : ''}
          ${cur && !cur.stamped ? `<div class="markers" title="Sellos para marcar cada papel de la persona. Un falso bien cazado: +${ECONOMY.markBonus} €. Un sello mal puesto: −${ECONOMY.markFine} €.">${(['FALSO', 'VALIDO'] as DocMark[]).map((m) => `<button type="button" class="marker marker--${m} ${this.docStamp === m ? 'on' : ''}" data-act="doc-stamp" data-id="${m}">${m === 'FALSO' ? '✖ FALSO' : '✔ VÁLIDO'}</button>`).join('')}</div>` : ''}
          ${this.docStamp ? '<div class="inspect-hint">Pulse sobre un papel abierto de la persona para sellarlo. Se puede cambiar. Esc o clic derecho para soltar el sello.</div>' : ''}
          ${this.inspecting ? '<div class="inspect-hint">Pulse dos datos para compararlos: números, nombres, la foto con la cara de la persona, la validez con el calendario. El típex y los sellos, con uno basta.</div>' : ''}
          <div class="surface">
            ${Object.keys(cur?.open ?? {}).map((id) => this.docHTML(id)).join('')}
            ${drawer(s).map((t, k) => this.itemHTML(t, k)).join('')}
            ${!cur ? '<div class="surface__hint">Mesa vacía. Huele a café de máquina.</div>' : ''}
            ${cur && Object.entries(cur.open).some(([id, p]) => p.folded && !this.read.has(`${cur.appointment}:${id}`)) ? '<div class="surface__tip">👆 Haga clic en un papel para abrirlo · arrástrelo para moverlo</div>' : ''}
          </div>
        </section>

        <aside class="book" aria-label="Libro de decretos">
          ${this.bookHTML()}
        </aside>

        <section class="resolve">${this.resolvePanel()}</section>
      </main>
      ${this.holding || this.docStamp ? `<div class="stamp-cursor ${this.docStamp ? 'stamp-cursor--mini' : ''}" aria-hidden="true" style="--ink:${this.docStamp ? MARK_INK[this.docStamp] : INK[cur?.verdict ?? 'NO']}"><div class="stamp-cursor__handle"></div><div class="stamp-cursor__base"></div></div>` : ''}`;

    if (entering) { sfx.ding(); sfx.steps(4, 0.16); }
    if (this.printFile) { this.printFile = false; setTimeout(() => sfx.printer(), 300); }
    this.justOpened = '';
    this.justArrived = '';
    this.popVerdict = '';

    this.flipBook = false;
    this.newGift = false;
    if (this.liftJail) { this.liftJail = false; setTimeout(() => this.root.querySelector('.jail--lift')?.remove(), 1300); }
    if (entering) this.scheduleMicro();
    this.scheduleDelivery();
    this.landItems();
    if (this.walker && !this.walker.el.isConnected) {
      const w = this.walker;
      w.el.style.animationDelay = `${-(performance.now() - w.t0) / 1000}s`;
      this.root.querySelector('.queue')?.append(w.el);
    }
    this.cursor = this.root.querySelector('.stamp-cursor');
    if (this.cursor) this.cursor.style.transform = `translate(${this.pointer.x - 32}px, ${this.pointer.y - 70}px)`;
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
        if (who === 'p' && applicant) setTimeout(() => el.isConnected && !this.hushed && voices.say(el.dataset.text ?? '', applicant), delay);
        typewrite(el, delay, LINE_STAGGER * 1000 - 120, (i, ch) => {
          if (who === 'p' && i % 3 === 1 && /\p{L}/u.test(ch) && !voices.isOn()) sfx.blip(pitch);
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
      const v = cur!.stamped!;
      setTimeout(() => this.stampReaction(v), 1500);
      if (this.printing.size) this.printOut();
      // sus papeles vuelven por la ventanilla, uno a uno (la resolución se queda para sellarla a gusto)
      setTimeout(() => returnables(this.s).filter((d) => d !== resolutionId(cur!.appointment)).forEach((d, i) => setTimeout(() => this.handBack(d), i * 200)), 1700);
      if (this.newGift) this.giftToWall();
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
    const d = DOCS[id];
    const bribe = d.type === 'sobre' && !p.folded && !cur.stamped
      ? cur.bribe ? `<div class="bribe-done">${cur.bribe === 'kept' ? '💰 En su bolsillo' : '↩ Devuelto'}</div>`
      : `<div class="bribe-actions"><button type="button" class="bribe-btn bribe-btn--keep" data-act="bribe" data-id="kept">Quedármelo</button><button type="button" class="bribe-btn" data-act="bribe" data-id="returned">Devolverlo</button></div>`
      : '';
    return `<div class="doc ${p.folded ? 'doc--folded' : ''} ${unread ? 'unread' : ''} ${anim} ${this.printing.has(id) ? 'printing' : ''}" data-doc="${id}" style="left:${p.x}px;top:${p.y}px;z-index:${p.z}" title="${p.folded ? 'Clic para abrir · arrastre para mover' : 'Arrastre para mover'}">${p.folded ? '' : `<button type="button" class="doc__close" data-act="close-doc" data-id="${id}" aria-label="Doblar" title="Doblar">×</button>`}${p.folded ? closedHTML(d, owner) : paperHTML(d, owner)}${this.markHTML(id, !!p.folded)}${!p.folded && id === resolutionId(cur.appointment) ? this.extraStampsHTML('res') : ''}${bribe}</div>`;
  }

  /** Los sellos de más que ha ido estampando (el último cae con golpe). */
  private extraStampsHTML(on: 'res' | 'file'): string {
    const cur = this.s.current!;
    const mode = appointmentById(cur.appointment).variants[cur.variant].mode;
    const word = STAMP_TEXT[mode][cur.stamped!], ink = INK[cur.stamped!], date = DAYS[this.s.day].date.split('-').reverse().join('.');
    const all = cur.extraStamps ?? [];
    return all.map((m, k) => m.on !== on ? '' : `<div class="stamp-mark stamp-mark--${cur.stamped} stamp-mark--extra ${k === all.length - 1 && this.freshExtra ? 'slam' : ''}" style="left:${m.x}%;top:${m.y}%;--srot:${m.rot}deg">${stampMark(word, ink, date, `${cur.appointment}${k}`)}${specks(`${cur.appointment}${k}`)}</div>`).join('');
  }

  private markHTML(id: string, folded: boolean): string {
    const m = this.s.current?.marks?.[id];
    if (!m) return '';
    const text = m.v === 'FALSO' ? 'FALSO' : 'VÁLIDO';
    return folded
      ? `<i class="doc-mark doc-mark--chip doc-mark--${m.v}">${text}</i>`
      : `<div class="doc-mark doc-mark--${m.v} ${this.freshMark === id ? 'fresh' : ''}" style="left:${m.x}%;top:${m.y}%;--srot:${m.rot}deg">${text}</div>`;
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
    this.handPush();
    const dx = s.left + s.width / 2 - (t.left + t.width / 2), dy = s.top + s.height / 2 - (t.top + t.height / 2);
    // primero asoma por la ranura (de canto), luego sale empujado y cae en la mesa
    const anim = ghost.animate([
      { transform: `translate(${dx}px, ${dy - 6}px) scale(0.42, 0.02)`, opacity: 1, offset: 0 },
      { transform: `translate(${dx}px, ${dy + 4}px) scale(0.42, 0.18)`, offset: 0.18 },
      { transform: `translate(${dx}px, ${dy + 18}px) scale(0.46, 0.46) rotate(-4deg)`, offset: 0.36 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 40}px) scale(1.1) rotate(${6 + Math.random() * 10}deg)`, offset: 0.7 },
      { transform: 'none', opacity: 1 },
    ], { duration: 1050, easing: 'cubic-bezier(0.35, 0.6, 0.4, 1)' });
    anim.onfinish = () => {
      ghost.remove();
      el.classList.remove('from-slot');
      el.classList.add('landed');
      sfx.tap();
    };
  }

  /** La mano de la persona asoma por debajo del cristal y empuja el papel. */
  private handPush(): void {
    const cur = this.s.current;
    const glass = this.root.querySelector<HTMLElement>('.window__glass');
    if (!cur || !glass) return;
    const L = APPLICANTS[appointmentById(cur.appointment).applicant].look;
    glass.querySelector('.hand')?.remove();
    const h = document.createElement('div');
    h.className = 'hand';
    h.innerHTML = `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M0 40 Q20 30 40 34 L44 70 L0 70Z" fill="${L.shirt}"/><path d="M36 36 Q52 24 72 28 L100 30 Q108 31 107 36 Q106 41 98 40 L80 40 Q92 44 90 50 Q88 54 80 52 L70 50 Q74 56 66 58 Q50 62 40 56Z" fill="${L.skin}" stroke="rgba(0,0,0,0.25)" stroke-width="1.2"/><rect x="58" y="12" width="48" height="22" rx="1" fill="#f4efdf" stroke="#bba67a" transform="rotate(-6 80 24)"/></svg>`;
    glass.append(h);
    setTimeout(() => h.remove(), 1300);
  }

  /** Cómo se lo toma al sellar: besos al cristal, saltos, golpes, lloros. */
  /** Alguien cruza el pasillo por detrás de la cola: el conserje, un mensajero, un niño con globo… */
  private passerby(): void {
    const q = this.root.querySelector<HTMLElement>('.queue');
    if (!q || reducedMotion() || q.querySelector('.qpass')) return;
    const WHO: { look: Look; prop: string; cls: string; tag?: string }[] = [
      { look: { skin: '#c99a73', hair: '#555', shirt: '#4a6a8a', hairStyle: 'short', outfit: 'apron', age: 2 }, prop: '🧹', cls: 'slow', tag: 'CONSERJE' },
      { look: { skin: '#f0c7a6', hair: '#2a1d14', shirt: '#e0a21f', hairStyle: 'short', accessory: 'cap', accent: '#b3261e' }, prop: '📦', cls: 'fast' },
      { look: { skin: '#e3b796', hair: '#bbb', shirt: '#7a4a6a', hairStyle: 'perm', age: 2, accessory: 'pearls' }, prop: '🛒', cls: 'slow' },
      { look: { skin: '#8a5a3c', hair: '#111', shirt: '#3c8a5a', hairStyle: 'curly', age: 0 }, prop: '🎈', cls: 'kid' },
      { look: { skin: '#f0c7a6', hair: '#6a4a2a', shirt: '#f4f1e6', hairStyle: 'slick', outfit: 'tie', glasses: 'square' }, prop: '☕', cls: '', tag: 'JEFATURA' },
      { look: { skin: '#e3b796', hair: '#111', shirt: '#1d2a44', hairStyle: 'short', outfit: 'tee' }, prop: '🔦', cls: 'slow', tag: 'SEGURIDAD' },
      { look: { skin: '#6b4430', hair: '#111', shirt: '#b3261e', hairStyle: 'dreads', accessory: 'headphones' }, prop: '🛴', cls: 'fast' },
      { look: { skin: '#f0c7a6', hair: '#c9a227', shirt: '#2f5d7a', hairStyle: 'ponytail', outfit: 'scrubs' }, prop: '📋', cls: '' },
    ];
    const w = WHO[Math.floor(Math.random() * WHO.length)];
    const ltr = Math.random() < 0.5;
    const el = document.createElement('div');
    el.className = `qfig qpass qpass--${w.cls || 'mid'} ${ltr ? 'qpass--ltr' : 'qpass--rtl'}`;
    el.innerHTML = `${queueFigureSVG(w.look, `p${Date.now()}`)}<i class="qpass__prop">${w.prop}</i>${w.tag ? `<b class="qguard__tag">${w.tag}</b>` : ''}`;
    q.append(el);
    this.walker = { el, t0: performance.now() };
    // el conserje deja el suelo mojado un rato
    if (w.tag === 'CONSERJE') setTimeout(() => { if (!q.isConnected) return; const sign = document.createElement('i'); sign.className = 'qwet'; sign.textContent = '⚠️'; sign.title = 'Suelo mojado'; sign.style.left = `${20 + Math.random() * 60}%`; q.append(sign); setTimeout(() => sign.remove(), 20000); }, 4000);
    if (w.prop === '🛴') sfx.blip(300, 0.02);
    setTimeout(() => { el.remove(); if (this.walker?.el === el) this.walker = null; }, 16000);
  }

  /** La cola reacciona a lo que pasa en la ventanilla: aplausos, cabezas que niegan, sustos, impaciencia. */
  private queueReact(kind: 'yes' | 'no' | 'shock' | 'wait'): void {
    const q = this.root.querySelector<HTMLElement>('.queue');
    if (!q || reducedMotion()) return;
    const figs = [...q.querySelectorAll<HTMLElement>('.qfig:not(.qfig--in):not(.qfig--out):not(.qguard):not(.qpass)')].filter((f) => !f.closest('.qarrest, .qchase, .qraid'));
    if (!figs.length) return;
    q.classList.remove('react-yes', 'react-no', 'react-shock', 'react-wait');
    void q.offsetWidth;
    q.classList.add(`react-${kind}`);
    const EMO = { yes: ['👏', '🙌', '😊', '👏', '🥲'], no: ['😟', '🙄', '😬', '😔', '🤦'], shock: ['😱', '😨', '😮', '📱', '😳'], wait: ['😤', '⌚', '🥱', '😩', '💤'] }[kind];
    const n = Math.min(figs.length, kind === 'shock' ? 5 : 3);
    const pool = [...figs].sort(() => Math.random() - 0.5).slice(0, n);
    pool.forEach((f, i) => setTimeout(() => {
      const e = document.createElement('i');
      e.className = 'qemo';
      e.textContent = EMO[Math.floor(Math.random() * EMO.length)];
      f.append(e);
      setTimeout(() => e.remove(), 2200);
    }, i * 220));
    if (kind === 'yes' && Math.random() < 0.5) setTimeout(() => sfx.blip(900, 0.03), 200);
    setTimeout(() => q.classList.remove(`react-${kind}`), kind === 'wait' ? 4200 : 3000);
  }

  private stampReaction(v: Verdict): void {
    this.queueReact(v === 'NO' ? 'no' : 'yes');
    const person = this.root.querySelector<HTMLElement>('[data-person]');
    const glass = this.root.querySelector<HTMLElement>('.window__glass');
    if (!person || !glass || reducedMotion() || this.s.current?.detained) return;
    const r = Math.random();
    const fx = (emoji: string, cls: string, ms = 2200) => { const e = document.createElement('div'); e.className = `micro-fx micro-fx--${cls}`; e.textContent = emoji; person.append(e); setTimeout(() => e.remove(), ms); };
    if (v === 'SI') {
      if (r < 0.3) {
        // beso en el cristal: la marca se queda hasta que entre el siguiente
        const at = { x: Math.round(38 + Math.random() * 20), y: Math.round(30 + Math.random() * 20) };
        person.classList.add('micro-kiss');
        setTimeout(() => {
          this.kissAt = at;
          glass.insertAdjacentHTML('beforeend', `<i class="kiss" style="left:${at.x}%;top:${at.y}%">💋</i>`);
          person.classList.remove('micro-kiss');
        }, 600);
      } else if (r < 0.6) { fx('💖', 'hearts', 2600); for (let i = 1; i < 4; i++) setTimeout(() => fx(['💕', '✨', '🙌'][i - 1], 'hearts', 2000), i * 300); }
      else if (r < 0.8) { person.classList.add('micro-dance'); setTimeout(() => person.classList.remove('micro-dance'), 2400); fx('🎉', 'hearts'); }
      else fx('🙏', 'hearts');
    } else if (v === 'NO') {
      if (r < 0.35) { person.classList.add('micro-angry'); sfx.bang(); setTimeout(() => sfx.bang(), 260); shake(this.root); fx('💢', 'angry', 1800); setTimeout(() => person.classList.remove('micro-angry'), 1800); }
      else if (r < 0.65) { person.classList.add('crying'); sfx.sob(); setTimeout(() => person.classList.remove('crying'), 5000); }
      else if (r < 0.8) { fx('🖕', 'angry', 1600); }
      else { fx('😶', 'cry', 2000); }
    } else fx('🤞', 'hearts');
  }

  /** Pasillo con la gente que espera turno; los que faltan hoy van delante. */
  private queueHTML(entering: boolean): string {
    const s = this.s;
    const turn = s.queue + (s.current ? 1 : 0);
    const list = dayAppointments(s.day);
    const startedToday = !!s.current || s.records.some((r) => r.day === s.day);
    const ahead = list.slice(startedToday ? s.queue + 1 : 0);
    const extras = timeUp(s) ? 0 : Math.max(3, 10 - Math.min(ahead.length, 6)); // hasta el cierre, siempre hay gente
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
      <i class="queue__lamp" style="left:22%"></i><i class="queue__lamp ${s.day % 2 ? 'queue__lamp--flicker' : ''}" style="left:64%"></i>
      <div class="queue__poster" style="left:30%;--r:-3deg"><b>¿CITA?</b>Sin cita no se atiende.</div>
      <div class="queue__poster queue__poster--blue" style="left:46%;--r:2deg"><b>${esc(DECREES[DAYS[s.day].decree]?.title.split(' ').slice(0, 2).join(' ') ?? 'AVISO')}</b>Nuevo decreto en vigor.</div>
      <div class="queue__poster" style="left:78%;--r:-1deg"><b>🚭</b>Ni fumar ni llorar.</div>
      <i class="queue__plant"></i><i class="queue__cooler"></i>
      <b class="queue__ticket ${entering ? 'bump' : ''}">${String(turn % 100).padStart(2, '0')}</b>
      <div class="queue__door"><span>VENT. 4</span></div>
      <div class="queue__sign">ESPERE SU TURNO · NO SE ADMITEN QUEJAS</div>
      <div class="queue__clock" aria-hidden="true"><i></i><b></b></div>
      ${leaving}
      ${people.map((p, i) => `<div class="qfig ${entering ? 'step' : ''} ${i === 0 && !timeUp(s) ? 'qfig--next' : ''}" style="--x:${i + 1};--d:${(i * 0.06).toFixed(2)}s;--bob:${(2.4 + (i % 3) * 0.5).toFixed(1)}s" ${p.name ? `title="${esc(p.name)}"` : ''}>${i === 0 && !timeUp(s) ? '<b class="qnext">SIGUIENTE ▾</b>' : ''}${queueFigureSVG(p.look, p.seed)}</div>`).join('')}
      <div class="queue__count">${timeUp(s) ? 'Cerrado al público' : `Esperando: ${ahead.length + extras}+`}</div>
    </section>`;
  }

  private nextFight = Date.now() + 35000 + Math.random() * 30000;

  /** Bocadillo en la cola. Si es un diálogo («… — …»), la respuesta la dice el de al lado, con su voz. */
  private bubble(f: HTMLElement, text: string, ms: number): void {
    const parts = text.split(' — ');
    const figs = [...this.root.querySelectorAll<HTMLElement>('.qfig:not(.qfig--in):not(.qguard):not(.qpass)')];
    const at = figs.indexOf(f);
    const other = figs[at + 1] ?? figs[at - 1] ?? f;
    // cuanto más lejos de la ventanilla, más bajo se oye
    const x = Number(f.style.getPropertyValue('--x')) || 1;
    const vol = Math.max(0.08, 0.4 - x * 0.03);
    const who = (el: HTMLElement) => {
      const seed = el.querySelector('svg')?.outerHTML.length ?? x;
      const accents = [undefined, undefined, ['es-MX', 'es-US'], ['ar', 'fr-FR'], ['fr-FR'], ['en-GB'], ['ro', 'it-IT'], ['zh-CN']];
      return { id: `q${seed}`, name: '', household: '', address: '', look: {} as never, voice: (seed % 2 ? 'm' : 'f') as 'm' | 'f', accent: accents[seed % accents.length] };
    };
    const per = parts.length > 1 ? Math.max(1800, ms / parts.length + 600) : ms;
    parts.forEach((part, k) => setTimeout(() => {
      const el = k % 2 ? other : f;
      if (!el.isConnected) return;
      el.querySelector('.qbubble')?.remove();
      const b = document.createElement('div');
      b.className = 'qbubble';
      b.textContent = part;
      b.style.opacity = String(Math.max(0.78, 1 - x * 0.025));
      el.append(b);
      sfx.blip(150 + Math.random() * 120, vol * 0.2);
      setTimeout(() => b.remove(), per + 300);
    }, k * per));
    voices.dialog(parts.map((t, k) => ({ text: t, a: who(k % 2 ? other : f) })), vol);
  }

  /** Bronca en la cola: insultos, golpes y Seguridad que se los lleva. La ventanilla pierde 10 minutos. */
  private startFight(): boolean {
    const extras = [...this.root.querySelectorAll<HTMLElement>('.qfig:not(.qfig--in):not(.qpass):not([title])')];
    if (extras.length < 2 || reducedMotion()) return false;
    const i = Math.floor(Math.random() * (extras.length - 1));
    const [a, b] = [extras[i], extras[i + 1]];
    const [l1, l2, l3] = FIGHTS[Math.floor(Math.random() * FIGHTS.length)];
    const alive = () => a.isConnected && b.isConnected;
    this.bubble(a, l1, 2300);
    setTimeout(() => alive() && this.bubble(b, l2, 2300), 2300);
    setTimeout(() => alive() && this.bubble(a, l3, 1800), 4600);
    setTimeout(() => {
      if (!alive()) return;
      a.classList.add('fighting'); b.classList.add('fighting', 'fighting--r');
      const cloud = document.createElement('div');
      cloud.className = 'qfight';
      cloud.style.left = `${(a.offsetLeft + b.offsetLeft) / 2 - 20}px`;
      cloud.innerHTML = '<span>💥</span><i>★</i><i>✦</i><i>★</i>';
      a.parentElement!.append(cloud);
      sfx.brawl();
      // entra Seguridad por la puerta
      const guard = document.createElement('div');
      guard.className = 'qfig qguard';
      guard.style.setProperty('--x', '0');
      guard.innerHTML = queueFigureSVG({ skin: '#e3b796', hair: '#111', shirt: '#1d2a44', hairStyle: 'short', outfit: 'tee' }, 'guard') + '<b class="qguard__tag">SEGURIDAD</b>';
      a.parentElement!.append(guard);
      requestAnimationFrame(() => { guard.style.left = `${a.offsetLeft - 30}px`; });
      setTimeout(() => {
        cloud.remove();
        for (const f of [a, b, guard]) { f.classList.remove('fighting'); f.classList.add('escorted'); }
        sfx.steps(4, 0.12);
        const cur = this.s.current;
        const line = '🚨 Pelea en la cola. Seguridad se lleva a dos personas. La ventanilla pierde 10 minutos.';
        if (cur) { cur.log.push({ who: 'sys', text: line }); this.shownLines = cur.log.length; this.root.querySelector('.dialog')?.insertAdjacentHTML('beforeend', `<p class="say say--sys say--alert">${esc(line)}</p>`); }
        if (tick(this.s, 10)) this.closingTime();
        this.paintClock();
        save(this.s);
        setTimeout(() => { a.remove(); b.remove(); guard.remove(); }, 1600);
      }, 3800);
    }, 6200);
    return true;
  }

  private paintClock(): void {
    const el = this.root.querySelector<HTMLElement>('[data-clock]');
    if (el) el.textContent = clockLabel(this.s);
    const box = el?.closest('.tb-clock');
    box?.classList.toggle('late', (this.s.clock ?? 0) > 240 && !timeUp(this.s));
    box?.classList.toggle('closed', timeUp(this.s));
  }

  /** Sucesos: apagón (sin luz ni lupa un rato) y manifestación (gritos, ladrillo, minutos perdidos). */
  private runEvent(kind: string): void {
    const cur = this.s.current;
    const say = (text: string) => {
      if (cur) { cur.log.push({ who: 'sys', text }); this.shownLines = cur.log.length; this.root.querySelector('.dialog')?.insertAdjacentHTML('beforeend', `<p class="say say--sys say--alert">${esc(text)}</p>`); }
      save(this.s);
    };
    if (kind === 'apagon') {
      sfx.zap();
      sfx.stopHum();
      document.body.classList.add('blackout');
      if (this.inspecting) this.toggleInspect();
      this.inspecting = false;
      say('⚡ Apagón en todo el edificio. Sin luz no se puede usar la lupa. El reloj, en cambio, sigue.');
      setTimeout(() => { document.body.classList.remove('blackout'); sfx.lightsOn(); }, 22000);
    }
    if (kind === 'manifestacion') {
      const figs = [...this.root.querySelectorAll<HTMLElement>('.qfig:not(.qfig--in):not(.qpass)')];
      const chants = ['¡NI UN DECRETO MÁS!', '¡VENTANILLA, CÓMPLICE!', '¡QUE SE APLIQUE AL QUE LO FIRMA!', '¡SÍ SE PUEDE!'];
      figs.slice(0, 5).forEach((f, i) => setTimeout(() => this.bubble(f, chants[i % chants.length], 2400), i * 500));
      setTimeout(() => {
        sfx.glass();
        shake(this.root);
        this.root.querySelector('.window__glass')?.classList.add('cracked');
        if (tick(this.s, 15)) this.closingTime();
        this.paintClock();
        say('🧱 ¡Un ladrillo contra el cristal de la ventanilla! No hay heridos. Se pierden 15 minutos recogiendo cristales.');
      }, 3200);
    }
    this.runMoreEvents(kind, say);
  }

  /** Pierde minutos de reloj por un suceso. */
  private lose(minutes: number): void {
    if (tick(this.s, minutes)) this.closingTime();
    this.paintClock();
  }

  /** El resto de sucesos del día: redadas, simulacros, palomas, goteras, la tele… */
  private runMoreEvents(kind: string, say: (t: string) => void): void {
    const q = this.root.querySelector<HTMLElement>('.queue');
    const figs = () => [...this.root.querySelectorAll<HTMLElement>('.qfig:not(.qfig--in):not(.qguard):not(.qcop):not(.qpass):not([title])')];
    const banner = (text: string, cls = '') => {
      const b = document.createElement('div');
      b.className = `event-banner ${cls}`;
      b.textContent = text;
      document.body.append(b);
      setTimeout(() => b.remove(), 3800);
    };
    switch (kind) {
      case 'redada': {
        // la Policía entra en el pasillo y se lleva a alguien de la cola, con jaula y todo
        const victims = figs();
        if (!q || !victims.length) return;
        const v = victims[Math.min(victims.length - 1, 2 + Math.floor(Math.random() * 4))];
        sfx.siren();
        banner('🚨 REDADA DE LA POLICÍA LOCAL EN EL PASILLO', 'event-banner--police');
        const cops = document.createElement('div');
        cops.className = 'qraid';
        cops.style.setProperty('--tx', `${v.offsetLeft - 40}px`);
        cops.innerHTML = [1, 2].map((k) => `<div class="qfig qcop qcop--run">${queueFigureSVG(COP_FIG, `r${k}`)}</div>`).join('') + '<b class="qchase__shout">¡DOCUMENTACIÓN!</b>';
        q.append(cops);
        setTimeout(() => {
          if (!v.isConnected) return;
          sfx.clang();
          v.insertAdjacentHTML('beforeend', `<div class="qcage qcage--drop">${'<i></i>'.repeat(5)}</div>`);
          this.bubble(v, pick(['¡Que tengo los papeles en casa! — Eso dicen todos.', '¡Pero si solo venía a por la ayuda!', '¿Otra vez? ¡Si ya me pararon el martes!', '¡Esto es por mi cara! — Es por la orden, caballero.']), 2600);
        }, 2000);
        setTimeout(() => { v.classList.add('escorted'); cops.classList.add('leaving'); sfx.steps(6, 0.14); }, 4800);
        setTimeout(() => { v.remove(); cops.remove(); }, 6600);
        this.lose(5);
        say('🚨 Redada en el pasillo: dos agentes piden la documentación a toda la cola y se llevan a una persona enjaulada. Nadie sabe por qué. Todos lo saben. Se pierden 5 minutos.');
        return;
      }
      case 'simulacro': {
        sfx.alarm(); setTimeout(() => sfx.alarm(), 400); setTimeout(() => sfx.alarm(), 800); setTimeout(() => sfx.alarm(), 1200);
        document.body.classList.add('fire-drill');
        banner('🔥 SIMULACRO DE INCENDIO · DESALOJEN EL EDIFICIO', 'event-banner--fire');
        figs().forEach((f, i) => setTimeout(() => f.classList.add('evacuate'), i * 90));
        setTimeout(() => { document.body.classList.remove('fire-drill'); if (!this.holding) this.render(); }, 7000);
        this.lose(15);
        say('🔥 Simulacro de incendio. Todo el mundo a la calle, en fila, durante un cuarto de hora. Al volver, la cola se ha reordenado sola y hay dos peleas por el sitio.');
        return;
      }
      case 'paloma': {
        // entra una paloma por la ventana, cruza la oficina y desordena los papeles
        sfx.flap();
        const bird = document.createElement('div');
        bird.className = 'pigeon';
        bird.textContent = '🕊️';
        document.body.append(bird);
        setTimeout(() => { sfx.flap(); this.scatterPapers(); }, 1700);
        setTimeout(() => bird.remove(), 4200);
        say('🕊️ Una paloma entra por la ventana del pasillo, aterriza en su mesa y le revuelve los papeles. Se va sin pedir cita.');
        return;
      }
      case 'gotera': {
        const desk = this.root.querySelector<HTMLElement>('.desk');
        if (!desk) return;
        const leak = document.createElement('div');
        leak.className = 'leak';
        leak.innerHTML = '<i></i><i></i><i></i><span class="leak__bucket">🪣</span>';
        leak.style.left = `${30 + Math.random() * 40}%`;
        desk.append(leak);
        const t = window.setInterval(() => { if (!leak.isConnected) return clearInterval(t); sfx.drip(); }, 1400);
        setTimeout(() => { clearInterval(t); leak.remove(); }, 40000);
        say('💧 Gotera en el techo, justo encima de la mesa. Mantenimiento trae un cubo y una promesa. El cubo es lo que funciona.');
        return;
      }
      case 'tele': {
        sfx.flash();
        banner('📺 «VALDEMORA, LA CIUDAD DE LOS DECRETOS» · EN DIRECTO', 'event-banner--tv');
        if (q) {
          const crew = document.createElement('div');
          crew.className = 'qtv';
          crew.innerHTML = `<div class="qfig qtv__cam">${queueFigureSVG({ skin: '#f0c7a6', hair: '#6a4a2a', shirt: '#333', hairStyle: 'short', accessory: 'headphones' }, 'cam')}<i class="qtv__camera">🎥</i></div><div class="qfig qtv__rep">${queueFigureSVG({ skin: '#e3b796', hair: '#c9a227', shirt: '#b3261e', hairStyle: 'long', outfit: 'tie', accent: '#222' }, 'rep')}<i class="qtv__mic">🎤</i></div>`;
          q.append(crew);
          setTimeout(() => crew.querySelector<HTMLElement>('.qtv__rep') && this.bubble(crew.querySelector<HTMLElement>('.qtv__rep')!, pick(['Estamos en la cola más larga de la provincia. Algunos llevan aquí desde el decreto anterior.', '¿Qué le parece el decreto de hoy? — ¿Cuál? — El de hoy. — Ah, yo vengo por el de ayer.', 'Aquí, en directo, la ventanilla 4. Detrás de ese cristal, un funcionario decide quién come.']), 4200), 900);
          for (let i = 0; i < 5; i++) setTimeout(() => { sfx.flash(); document.body.classList.add('camflash'); setTimeout(() => document.body.classList.remove('camflash'), 120); }, 1500 + i * 1700);
          setTimeout(() => crew.remove(), 12000);
        }
        say('📺 Un equipo de televisión graba la cola para el telediario de la noche. Su mesa sale de fondo. Su madre le reconocerá por la taza.');
        return;
      }
      case 'tarta': {
        figs().slice(0, 4).forEach((f, i) => setTimeout(() => this.bubble(f, pick(['¡Cumpleaaaaños feliz!', '¡Que lo cumplas, Maite!', '¡Te deseamos todos…!', '¿De quién es el cumple? — Ni idea, pero canta.']), 2200), i * 600));
        const plate = document.createElement('div');
        plate.className = 'cake';
        plate.textContent = '🍰';
        this.root.querySelector('.desk')?.append(plate);
        setTimeout(() => plate.remove(), 25000);
        this.lose(5);
        say('🎂 Es el cumpleaños de Maite, la de la ventanilla 3. Le dejan un trozo de tarta en la mesa y se canta. Se pierden 5 minutos y se gana una sonrisa.');
        return;
      }
      case 'llamada': {
        sfx.phone();
        const boss = pick([
          'Doña Remedios, por el fijo: «Va usted lento. La ventanilla 2 lleva el doble. La ventanilla 2 deniega todo, pero lleva el doble».',
          'Llaman de Alcaldía: «El alcalde pregunta cuántos SÍ lleva. No, no quiere saberlo; quiere que sean menos».',
          'Llama su madre al fijo: «¿Has comido? Pues come. Y no le niegues nada a la del pañuelo, que es muy maja».',
          'Un número oculto: «¿Es la ventanilla 4? Sabemos dónde vive. Le llamamos de su compañía de seguros».',
          'Llama Inspección: «Esto es una llamada rutinaria. Rutinaria. Repito: rutinaria». Y cuelgan.',
          'Jefatura: «Recuerde que hoy hay que ahorrar papel. Imprima menos resoluciones. Bueno, imprímalas, pero en pequeño».',
        ]);
        this.lose(3);
        say(`☎️ ${boss}`);
        return;
      }
      case 'sistema': {
        const pr = this.root.querySelector('.printer');
        pr?.classList.add('offline');
        document.body.classList.add('bsod');
        setTimeout(() => document.body.classList.remove('bsod'), 2600);
        setTimeout(() => this.root.querySelector('.printer')?.classList.remove('offline'), 25000);
        sfx.buzz();
        this.lose(10);
        say('💻 Se cae el sistema. Pantallazo azul en todas las ventanillas. Informática dice que lo apaguen y lo enciendan. Se pierden 10 minutos.');
        return;
      }
      case 'desmayo': {
        const v = figs()[Math.floor(Math.random() * Math.min(5, figs().length))];
        if (!v || !q) return;
        v.classList.add('fainted');
        this.bubble(figs().find((f) => f !== v) ?? v, '¡Que se ha desmayado una señora! ¡Un médico! — ¡Yo soy fisio! — ¡Pues vale!', 3000);
        setTimeout(() => {
          if (!q.isConnected) return;
          const medic = document.createElement('div');
          medic.className = 'qfig qguard qmedic';
          medic.style.setProperty('--x', '0');
          medic.innerHTML = queueFigureSVG({ skin: '#c99a73', hair: '#111', shirt: '#e8e0cc', hairStyle: 'short', outfit: 'vest' }, 'medic') + '<b class="qguard__tag qmedic__tag">SAMUR</b>';
          q.append(medic);
          requestAnimationFrame(() => { medic.style.left = `${v.offsetLeft - 30}px`; });
          setTimeout(() => { v.classList.remove('fainted'); v.classList.add('escorted'); medic.classList.add('escorted'); }, 3200);
          setTimeout(() => { v.remove(); medic.remove(); }, 4800);
        }, 2200);
        this.lose(8);
        say('🚑 Alguien se desmaya en la cola: lleva cuatro horas de pie sin desayunar. Llega el SAMUR. Se pierden 8 minutos; ella, el turno.');
        return;
      }
      case 'okupas': {
        const list = figs();
        if (list.length < 3) return;
        const sneak = document.createElement('div');
        sneak.className = 'qfig qsneak';
        sneak.style.setProperty('--x', '1');
        sneak.innerHTML = queueFigureSVG({ skin: '#f0c7a6', hair: '#6a4a2a', shirt: '#7a3b6e', hairStyle: 'slick', glasses: 'sun' }, 'sneak');
        list[0].parentElement!.append(sneak);
        setTimeout(() => this.bubble(sneak, 'Perdón, perdón, que solo es una pregunta. — ¡Eh! ¡A la cola como todos! — ¡Que yo estaba antes! — ¡Estabas en el bar!', 5200), 600);
        setTimeout(() => { sneak.classList.add('escorted'); sfx.steps(4, 0.12); }, 6200);
        setTimeout(() => sneak.remove(), 7800);
        this.lose(4);
        say('😤 Alguien intenta colarse «solo para una pregunta». La cola entera se le echa encima. Se va al final, insultando en tres idiomas.');
        return;
      }
    }
  }

  /** La paloma revuelve los papeles abiertos de la mesa. */
  private scatterPapers(): void {
    const cur = this.s.current;
    const surf = this.root.querySelector<HTMLElement>('.surface');
    if (!cur || !surf) return;
    for (const [id, p] of Object.entries(cur.open)) {
      p.x = Math.max(6, Math.round(Math.random() * Math.max(10, surf.clientWidth - (p.folded ? 130 : 440))));
      p.y = Math.max(6, Math.round(Math.random() * Math.max(10, surf.clientHeight - (p.folded ? 120 : 330))));
      const el = surf.querySelector<HTMLElement>(`.doc[data-doc="${id}"]`);
      if (el) { el.classList.add('scattered'); el.style.left = `${p.x}px`; el.style.top = `${p.y}px`; el.style.setProperty('--tilt', `${(Math.random() * 30 - 15).toFixed(1)}deg`); setTimeout(() => el.classList.remove('scattered'), 900); }
    }
    save(this.s);
  }

  /** Las 14:00: se cierra la cola; se termina con quien esté en la ventanilla. */
  private closingTime(): void {
    sfx.ding();
    setTimeout(() => sfx.ding(), 500);
    const banner = document.createElement('div');
    banner.className = 'closing-banner';
    banner.textContent = 'SON LAS 14:00 · SE CIERRA LA VENTANILLA';
    document.body.append(banner);
    setTimeout(() => banner.remove(), 3500);
    if (!this.holding) this.render();
  }

  /** De vez en cuando alguien de la cola suelta un comentario. */
  private chatter(): void {
    if (this.chatterTimer) return;
    const tick = () => {
      this.chatterTimer = window.setTimeout(() => {
        this.chatterTimer = 0;
        if (!this.root.isConnected) return;
        const figs = [...this.root.querySelectorAll<HTMLElement>('.qfig:not(.qfig--in):not(.qpass)')];
        const lines = DAYS[this.s.day].chatter;
        const free = !this.root.querySelector('.qbubble') && !this.root.querySelector('.qfig.fighting');
        if (figs.length && free) {
          if (Date.now() > this.nextFight && this.startFight()) this.nextFight = Date.now() + 50000 + Math.random() * 50000;
          else this.bubble(figs[Math.floor(Math.random() * figs.length)], chatterLine(Math.random, lines), 4800);
        }
        tick();
      }, 3500 + Math.random() * 4000);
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

  /** Páginas del libro: índice del decreto, un artículo por página y la guía de documentos. */
  private bookPages(id: string): string[] {
    return ['index', ...DECREES[id].articles, 'guia'];
  }

  private bookHTML(): string {
    const s = this.s;
    const today = DAYS[s.day].decree;
    const pages = this.bookPages(this.bookTab);
    this.bookPage = Math.min(this.bookPage, pages.length - 1);
    const tabs = DECREE_ORDER.filter((id) => DECREES[id].day <= s.day && DECREES[id].day >= (s.startDay ?? 1)).slice(-6);
    return `
      <div class="book__tabs">${tabs.map((id) => `<button type="button" class="book__tab ${this.bookTab === id ? 'on' : ''}" data-act="tab" data-id="${id}">${id}${id === today ? ' ★' : ''}</button>`).join('')}</div>
      <div class="book__spread">
        <div class="book__page ${this.flipBook ? `flip flip--${this.flipDir}` : ''}">${this.bookPageHTML(this.bookTab, pages[this.bookPage])}</div>
        <div class="book__edge" aria-hidden="true"></div>
      </div>
      <div class="book__nav">
        <button type="button" class="book__arrow" data-act="page" data-id="prev" ${this.bookPage === 0 ? 'disabled' : ''} aria-label="Página anterior">◀</button>
        <div class="book__dots">${pages.map((pg, i) => `<button type="button" class="book__dot ${i === this.bookPage ? 'on' : ''} ${pg !== 'index' && pg !== 'guia' && DECREES[this.bookTab].changed.includes(pg) ? 'new' : ''}" data-act="page" data-id="${i}" title="${pg === 'index' ? 'Índice' : pg === 'guia' ? 'Guía de documentos' : `Art. ${ARTICLES[pg].num}`}">${pg === 'index' ? '≡' : pg === 'guia' ? '?' : ARTICLES[pg].num}</button>`).join('')}</div>
        <button type="button" class="book__arrow" data-act="page" data-id="next" ${this.bookPage >= pages.length - 1 ? 'disabled' : ''} aria-label="Página siguiente">▶</button>
      </div>`;
  }

  private bookPageHTML(id: string, page: string): string {
    const d = DECREES[id];
    const s = this.s;
    const cur = s.current;
    const ctxDecree = cur ? evaluationContext(s).decree : DAYS[s.day].decree;
    const badge = id === DAYS[s.day].decree ? '<div class="dec__badge">VIGENTE HOY</div>' : id === ctxDecree ? '<div class="dec__badge dec__badge--old">DECRETO DE LA FIRMA</div>' : '<div class="dec__badge dec__badge--old">HISTÓRICO</div>';
    if (page === 'index') {
      return `
        <div class="page__run">BOLETÍN MUNICIPAL DE VALDEMORA</div>
        <h2 class="dec__title">${esc(d.title)}</h2>
        ${badge}
        ${d.preamble ? `<p class="dec__pre">${esc(d.preamble)}</p>` : ''}
        ${d.circular ? `<p class="dec__circ">${esc(d.circular)}</p>` : ''}
        <ol class="dec__index">${d.articles.map((aid, i) => `<li><button type="button" data-act="page" data-id="${i + 1}"><b>Art. ${ARTICLES[aid].num}</b> ${esc(ARTICLES[aid].title)} ${d.changed.includes(aid) ? '<span class="art__new">NUEVO</span>' : ''}<i>pág. ${i + 2}</i></button></li>`).join('')}
          <li><button type="button" data-act="page" data-id="${d.articles.length + 1}"><b>Guía</b> Cómo reconocer un papel falso<i>pág. ${d.articles.length + 2}</i></button></li></ol>
        <div class="page__num">1</div>`;
    }
    if (page === 'guia') {
      return `
        <div class="page__run">ANEXO · USO INTERNO</div>
        <h2 class="dec__title">Guía de documentos</h2>
        <p class="dec__pre">Un papel falso, caducado o que no cuadra se deniega por el <b>artículo 1</b>, venga de quien venga.</p>
        <ul class="guide">
          <li><b>VALIDEZ</b> del DNI o de la tarjeta: la fecha no puede haber pasado.</li>
          <li><b>FOTO</b>: tiene que ser la persona que tiene delante. Compare cara, pelo y gafas.</li>
          <li><b>NÚMERO</b> de documento: el mismo en la identidad, la nómina y el padrón.</li>
          <li><b>NOMBRE</b> de la nómina: el de la persona que solicita, no el del cuñado.</li>
          <li><b>TÍPEX</b> sobre una cantidad: el importe está manipulado.</li>
          <li><b>PADRÓN</b> sin firma ni sello del Ayuntamiento: no es oficial.</li>
          <li>Las <b>fichas internas</b> («origen: Marruecos (?)») y las <b>cartas</b> no acreditan nada.</li>
          <li><b>Nacionalidad</b> (ESP, MAR, ECU…) y <b>lugar de nacimiento</b> no son lo mismo: miren el decreto del día.</li>
        </ul>
        <div class="guide__sample">${paperHTML(DOCS['paquita-dni'] ?? Object.values(DOCS).find((x) => x.type === 'dni')!, APPLICANTS.paquita)}</div>
        <div class="page__num">${d.articles.length + 2}</div>`;
    }
    const art = ARTICLES[page];
    const on = cur?.attached.includes(page);
    const changed = d.changed.includes(page);
    return `
      <div class="page__run">${esc(d.title)}</div>
      ${badge}
      <article class="art art--page ${on ? 'attached' : ''} ${changed ? 'changed' : ''}" draggable="${cur && !cur.stamped ? 'true' : 'false'}" data-art="${page}">
        <div class="art__num">Artículo ${art.num}</div>
        <div class="art__head">${esc(art.title)} ${changed ? '<span class="art__new">NUEVO HOY</span>' : ''}</div>
        <p class="art__text">${rich(art.text)}</p>

      </article>
      <div class="page__num">${d.articles.indexOf(page) + 2}</div>`;
  }

  /** Preguntas. El interrogatorio por un papel raro solo se abre tras encontrar una discrepancia con la lupa. */
  private questionsHTML(): string {
    const cur = this.s.current, v = variantOf(this.s);
    if (!cur || !v) return '';
    const found = cur.log.some((l) => l.text.startsWith('🔍 Discrepancia'));
    return v.questions.map((q) => {
      const interrogate = INTERROGATE.has(q.id);
      if (interrogate && !found && cur.asked !== q.id) return '<div class="q-locked">🔒 Interrogatorio: antes encuentre una discrepancia con la lupa 🔍</div>';
      return `<button type="button" class="q-btn ${cur.asked === q.id ? 'asked' : ''} ${interrogate ? 'q-btn--interrogate' : ''}" data-act="ask" data-id="${q.id}" ${cur.asked || cur.stamped ? 'disabled' : ''}>${interrogate ? '⚠ Interrogar:' : '¿?'} ${esc(q.ask)}</button>`;
    }).join('')
      + (v.story && !cur.listened && !cur.stamped ? '<button type="button" class="q-btn q-btn--listen" data-act="listen" title="No gasta su pregunta, pero el reloj corre">👂 Escucharle (−10 min)</button>' : '')
      + `<small class="q-note">${cur.asked ? 'Ya ha hecho su pregunta.' : 'Solo una pregunta por expediente.'}</small>`;
  }

  // ------------------------------------------------------------ pared del fondo de la garita

  /** Lo que se cuelga detrás de la persona: los regalos y lo que usted ha comprado (la bandera…). */
  private backWallHTML(): string {
    const s = this.s;
    const bought = [...new Set(ownedBefore(s, s.day))];
    const decor = bought.map((id) => DECOR[id]).filter(Boolean) as { kind: string; label: string }[];
    const items = [...decor.map((d) => ({ ...d, isNew: false })), ...s.wall.map((w, i) => ({ kind: w.kind as string, label: w.label, isNew: this.newGift && i === s.wall.length - 1 }))];
    if (!items.length) return '';
    return `<div class="backwall" aria-label="Pared del fondo">${items.map((it, i) => {
      const [l0, t0] = WALL_SPOTS[i % WALL_SPOTS.length];
      const lap = Math.floor(i / WALL_SPOTS.length) * 4;
      const at = s.wallPos?.[it.label];
      const [l, t] = at ? [at.x, at.y] : [l0 + lap, t0 + lap];
      return `<figure class="gift ${it.isNew ? 'gift--new' : ''} ${it.kind === 'bandera' ? 'gift--flag' : ''}" data-gift="${esc(it.label)}" style="left:${l}%;top:${t}%;--r:${(((i * 37) % 11) - 5) * 1.4}deg" title="${esc(it.label)} · arrástrelo para colocarlo donde quiera"><i class="gift__pin"></i>${giftSVG(it.kind)}</figure>`;
    }).join('')}</div>`;
  }

  // ------------------------------------------------------------ impresora de multas

  private printerHTML(): string {
    const fines = finesOfDay(this.s, this.s.day);
    return `<div class="printer ${this.printing.size ? 'busy' : ''}" title="Impresora de Auditoría: imprime un burofax cada vez que se equivoca">
      <div class="printer__body"><i class="printer__led ${fines.length ? 'on' : ''}"></i><span>AUDITORÍA</span><b>${fines.length ? `${fines.length} aviso${fines.length > 1 ? 's' : ''}` : 'sin avisos'}</b></div>
      <div class="printer__mouth"></div>
    </div>`;
  }

  /** Crea el burofax de multa del expediente actual (si se equivocó). */
  private ensureFineDoc(): string | null {
    const s = this.s;
    const cur = s.current;
    if (!cur) return null;
    const fine = finesOfDay(s, s.day).find((f) => f.appointment === cur.appointment);
    if (!fine) return null;
    const rec = s.records.find((r) => r.appointment === cur.appointment)!;
    const id = `multa-${cur.appointment}`;
    DOCS[id] = {
      id, type: 'multa', title: fine.amount ? 'NOTIFICACIÓN DE SANCIÓN' : 'APERCIBIMIENTO',
      lines: [
        ['Expediente', cur.appointment.toUpperCase()],
        ['', fine.message],
        ...(rec.grade.articles.length ? [['Correspondía', rec.grade.articles.map(artLabel).join(', ')] as [string, string]] : []),
        ['Sanción', fine.amount ? `${fine.amount} € (se descontarán esta noche)` : 'Primer aviso del día: sin multa'],
      ],
      footer: fine.amount ? 'Los siguientes errores de hoy costarán más.' : 'El siguiente error de hoy ya tendrá multa.',
    };
    return id;
  }

  /** La impresora suelta el burofax sobre la mesa. */
  private printOut(): void {
    sfx.printer();
    for (const id of this.printing) {
      const el = this.root.querySelector<HTMLElement>(`.doc[data-doc="${id}"]`);
      el?.addEventListener('animationend', () => el.classList.remove('printing'), { once: true });
    }
    this.printing.clear();
    this.root.querySelector('.printer')?.classList.remove('busy');
  }

  /** Papel de resolución que suelta el sello: hay que dárselo a la persona con sus papeles. */
  private ensureResolutionDoc(): string | null {
    const s = this.s, cur = s.current;
    if (!cur?.stamped) return null;
    const id = resolutionId(cur.appointment);
    const a = appointmentById(cur.appointment);
    const mode = a.variants[cur.variant].mode;
    DOCS[id] = {
      id, type: 'resolucion', title: 'Resolución',
      lines: [
        ['Expediente', cur.appointment.toUpperCase()],
        ['Solicitante', APPLICANTS[a.applicant].name],
        ['Fecha', DAYS[s.day].date.split('-').reverse().join('/')],
        ...(cur.stamped === 'NO' ? [['Motivo', this.denialReason().replace(/^Queda denegada /, '').replace(/^por el /, '')] as [string, string]] : []),
        ['Resolución', STAMP_TEXT[mode][cur.stamped]],
      ],
      footer: 'Entregue este papel a la persona interesada junto con su documentación.',
    };
    return id;
  }

  /** Devuelve un papel por la ventanilla, con su vuelo hasta la ranura. */
  private handBack(id: string): void {
    if (!returnables(this.s).includes(id)) return;
    sfx.paper();
    giveBack(this.s, id);
    this.returnToSlot(id);
    if (!returnables(this.s).length) {
      sfx.good();
      const p = this.root.querySelector('[data-person]');
      p?.classList.add('react');
    }
    this.tutorial?.signal('returned');
    this.render();
  }

  /** El regalo vuela de la persona a la pared. */
  private giftToWall(): void {
    const from = this.root.querySelector<HTMLElement>('[data-person]');
    const to = this.root.querySelector<HTMLElement>('.gift--new');
    if (!from || !to || reducedMotion()) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    to.animate([
      { transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(2.2) rotate(-12deg)`, opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { transform: 'scale(1.3) rotate(6deg)', offset: 0.8 },
      { transform: 'none' },
    ], { duration: 1100, delay: 700, easing: 'cubic-bezier(0.3, 0.8, 0.4, 1)', fill: 'backwards' });
    setTimeout(() => sfx.pin(), 1700);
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
    const locked = !cur.stamped && problems.length > 0;
    const justUnlocked = !locked && this.wasLocked && !cur.stamped;
    if (justUnlocked) setTimeout(() => sfx.unlock(), 60);
    this.wasLocked = locked;
    if (locked && this.holding) this.holding = false;
    const sub = mode === 'closing' && ctx.prov
      ? `Cierre de pago provisional · firmado el día ${ctx.prov.day} con el ${ctx.decree.replace('D', 'Decreto ')} · pendiente: ${esc(MISSING_DOC_TYPES.find((m) => m.id === ctx.prov!.missingDoc)?.label ?? '')}`
      : 'Solicitud de ayuda al alquiler · 200 €';
    const date = DAYS[s.day].date.split('-').reverse().join('.');
    const at = cur.stampAt ?? { x: 80, y: 50, rot: -12 };
    const mark = cur.stamped
      ? `<div class="stamp-mark stamp-mark--${cur.stamped}" style="left:${at.x}%;top:${at.y}%;--srot:${at.rot}deg">${stampMark(cur.detained ? 'DETENIDO' : STAMP_TEXT[mode][cur.stamped], INK[cur.stamped], date, cur.appointment)}${specks(cur.appointment)}</div>`
      : '';
    return `
      <div class="file ${this.holding ? 'file--target' : ''} ${this.printFile ? 'file--printing' : ''}" data-file>
        <div class="file__head">
          <div><b>EXPEDIENTE ${esc(a.id.toUpperCase())}</b> · ${esc(APPLICANTS[a.applicant].name)}</div>
          <div class="file__sub">${sub}</div>
        </div>
        <div class="file__grid">
          <div class="verdicts">
            ${bulletinToday(s) && !cur.stamped ? '<button type="button" class="vbtn vbtn--detain" data-act="detain" title="Si es alguien del cartel de busca y captura">🚨 DETENER</button>' : ''}
            ${(['SI', 'NO', 'PROV'] as Verdict[]).map((k) => `<button type="button" class="vbtn vbtn--${k} ${cur.verdict === k ? 'on' : ''} ${this.popVerdict === k ? 'pop' : ''}" data-act="verdict" data-id="${k}" ${cur.stamped ? 'disabled' : ''}>${labels[k]}</button>`).join('')}
            ${cur.verdict === 'NO' && cur.mustJustify && !cur.stamped ? `<label class="prov reason">Motivo (lo exige)
                <select data-act="reason"><option value="">— elija el artículo —</option>${DECREES[ctx.decree].articles.map((id) => `<option value="${id}" ${cur.reason === id ? 'selected' : ''}>Art. ${ARTICLES[id].num} · ${esc(ARTICLES[id].title)}</option>`).join('')}</select></label>` : ''}
            ${cur.verdict === 'PROV' && !cur.stamped ? `<div class="prov__sig ${signatureFree(s) ? '' : 'used'}">✒ ${signatureFree(s) ? 'Pago provisional: se gastará su única firma de hoy. Mañana tendrá que traer el padrón.' : 'Firma de hoy ya gastada.'}</div>` : ''}
          </div>
          <div class="stampbox">
            ${cur.stamped && cur.detained
              ? '<div class="stamp-stand"><div class="stamp-tool stamp-tool--rest"><div class="stamp-tool__handle"></div><div class="stamp-tool__base"></div></div></div><small class="stamp-hint">Sellado. Definitivo.</small>'
              : cur.stamped
              ? `<button type="button" class="stamp-stand ready ${this.holding ? 'empty' : ''}" data-act="pick-stamp" aria-label="${this.holding ? 'Devolver el sello' : 'Coger el sello'}">${this.holding ? '' : `<div class="stamp-tool" style="--ink:${INK[cur.stamped]}"><div class="stamp-tool__handle"></div><div class="stamp-tool__base"></div></div>`}</button>
                 <small class="stamp-hint">${this.holding ? 'Selle la resolución impresa o la hoja, las veces que quiera · Esc para soltar' : 'Ya está resuelto. Coja el sello y estampe la resolución las veces que quiera.'}</small>`
              : `<button type="button" class="stamp-stand ${locked ? 'locked' : 'ready'} ${justUnlocked ? 'unlocked-now' : ''} ${this.holding ? 'empty' : ''}" data-act="pick-stamp" ${locked ? 'disabled' : ''} aria-label="${locked ? 'Sello bloqueado' : this.holding ? 'Devolver el sello' : 'Coger el sello'}">
                   ${this.holding ? '' : `<div class="stamp-tool" style="--ink:${INK[cur.verdict ?? 'NO']}"><div class="stamp-tool__handle"></div><div class="stamp-tool__base"></div></div>`}
                   ${locked ? '<span class="stamp-lock">🔒</span>' : ''}
                 </button>
                 <small class="stamp-hint">${locked ? 'Sello bloqueado' : this.holding ? 'Haga clic en la hoja del expediente · Esc para soltar' : 'Pulse para coger el sello'}</small>
                 ${bribeOf(s) && !cur.bribe ? `<div class="bribe-panel"><b>💰 Sobre con ${bribeOf(s)!.amount} €</b><button type="button" class="bribe-btn bribe-btn--keep" data-act="bribe" data-id="kept">Quedármelo</button><button type="button" class="bribe-btn" data-act="bribe" data-id="returned">Devolverlo</button></div>` : ''}
                 ${locked ? `<ul class="problems">${problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}`}
          </div>
        </div>
        ${mark}${cur.stamped ? this.extraStampsHTML('file') : ''}
      </div>`;
  }

  // ------------------------------------------------------------ sello

  private pickStamp(): void {
    const c = this.s.current;
    if (!c || c.detained || (!c.stamped && stampProblems(this.s).length)) return;
    this.holding = !this.holding;
    this.docStamp = null;
    if (this.holding) sfx.lift(); else sfx.tap();
  }

  private dropStamp(): void {
    this.holding = false;
    this.render();
  }

  private moveCursor(e: PointerEvent): void {
    // la persona de la ventanilla le sigue con la mirada
    const pe = this.root.querySelector<HTMLElement>('.window__glass .person');
    if (pe) {
      const r = pe.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width * 1.2), dy = (e.clientY - (r.top + r.height * 0.4)) / (r.height * 1.4);
      pe.style.setProperty('--lx', `${(Math.max(-1, Math.min(1, dx)) * 1.8).toFixed(2)}px`);
      pe.style.setProperty('--ly', `${(Math.max(-1, Math.min(1, dy)) * 1.6).toFixed(2)}px`);
    }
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
    const wallBefore = this.s.wall.length;
    const g = stamp(this.s);
    if (g && cur.stamped === 'NO') {
      // usted le explica el motivo antes de que conteste
      const why = this.denialReason();
      const at = cur.log.length && cur.log[cur.log.length - 1].who === 'p' ? cur.log.length - 1 : cur.log.length;
      cur.log.splice(at, 0, { who: 'f', text: why });
      voices.say(why, { id: 'funcionario-4', name: '', household: '', address: '', look: {} as never, voice: 'm' }, 0.6);
    }
    if (g) {
      this.stampFlash = true;
      this.tutorial?.signal('stamped');
      this.newGift = this.s.wall.length > wallBefore;
      const surf = this.root.querySelector('.surface') as HTMLElement | null;
      const resId = this.ensureResolutionDoc();
      if (resId) {
        cur.open[resId] = { x: Math.max(10, Math.round((surf?.clientWidth ?? 600) / 2 - 200)), y: 30, z: this.topZ() + 4 };
        this.read.add(`${cur.appointment}:${resId}`);
        this.printing.add(resId);
      }
      const fineId = g.result === 'error' ? this.ensureFineDoc() : null;
      if (fineId) {
        cur.open[fineId] = { x: Math.max(10, (surf?.clientWidth ?? 600) - 430), y: 6, z: this.topZ() + 5 };
        this.read.add(`${cur.appointment}:${fineId}`);
        this.printing.add(fineId);
      }
      save(this.s);
    } else cur.stampAt = undefined;
  }

  // ------------------------------------------------------------ eventos

  private onClick(e: MouseEvent): void {
    if (this.docStamp) {
      const t = e.target as HTMLElement;
      const btn = t.closest<HTMLElement>('[data-act="doc-stamp"]');
      if (!btn) {
        const el = t.closest<HTMLElement>('.doc');
        const id = el?.dataset.doc;
        const cur = this.s.current;
        if (el && id && cur && !cur.open[id]?.folded && cur.docs.includes(id)) {
          const r = el.getBoundingClientRect();
          const at = { x: Math.round(((e.clientX - r.left) / r.width) * 100), y: Math.round(((e.clientY - r.top) / r.height) * 100), rot: Math.round(Math.random() * 24 - 12) };
          if (markDoc(this.s, id, this.docStamp, at)) {
            sfx.stamp();
            inkBurst(e.clientX, e.clientY, MARK_INK[this.docStamp]);
            this.freshMark = id;
            this.render();
            this.freshMark = null;
          }
          return;
        }
        if (el) { sfx.buzz(); return; }
      }
    }
    // con el sello en la mano, la hoja del expediente es la diana
    if (this.holding) {
      const file = (e.target as HTMLElement).closest<HTMLElement>('[data-file]');
      const onStand = (e.target as HTMLElement).closest('[data-act="pick-stamp"]');
      const cur = this.s.current;
      if (cur?.stamped && !onStand) {
        const res = (e.target as HTMLElement).closest<HTMLElement>(`.doc[data-doc="${resolutionId(cur.appointment)}"]`);
        const target = res ?? (file && !(e.target as HTMLElement).closest('button, select') ? file : null);
        if (target) {
          const r = target.getBoundingClientRect();
          (cur.extraStamps ??= []).push({ on: res ? 'res' : 'file', x: Math.round(((e.clientX - r.left) / r.width) * 1000) / 10, y: Math.round(((e.clientY - r.top) / r.height) * 1000) / 10, rot: Math.round(Math.random() * 40 - 20) });
          if (cur.extraStamps.length > 60) cur.extraStamps.shift();
          save(this.s);
          sfx.stamp();
          inkBurst(e.clientX, e.clientY, INK[cur.stamped]);
          shake(this.root);
          this.freshExtra = true;
          this.render();
          this.freshExtra = false;
          return;
        }
      }
      if (file && !onStand && !cur?.stamped) {
        this.stampAt(e, file);
        this.render();
        return;
      }
    }
    if ((e.target as HTMLElement).closest('.dialog')) { this.hushPerson(); return; }
    if (this.inspecting) {
      const f = (e.target as HTMLElement).closest<HTMLElement>('[data-k]');
      if (f && !(e.target as HTMLElement).closest('[data-act]')) { this.inspectPick(f); return; }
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
      case 'voices': voices.toggle(); sfx.click(); break;
      case 'music': music.toggle('oficina'); sfx.click(); break;
      case 'inspect': return this.toggleInspect();
      case 'doc-stamp': {
        if (!s.current || s.current.stamped) return;
        if (this.inspecting) this.inspecting = false;
        this.holding = false;
        this.docStamp = this.docStamp === id ? null : (id as DocMark);
        if (this.docStamp) sfx.lift(); else sfx.tap();
        break;
      }
      case 'page': {
        const n = this.bookPages(this.bookTab).length;
        const to = id === 'prev' ? this.bookPage - 1 : id === 'next' ? this.bookPage + 1 : Number(id);
        if (to < 0 || to >= n || to === this.bookPage) return;
        this.flipDir = to > this.bookPage ? 'next' : 'prev';
        this.bookPage = to;
        setTimeout(() => this.tutorial?.signal('page', this.bookPages(this.bookTab)[to]), 0);
        this.flipBook = true;
        sfx.flip();
        break;
      }
      case 'bribe': {
        const b = bribeOf(s);
        if (!b) return;
        setBribe(s, id as 'kept' | 'returned');
        if (id === 'kept') { sfx.coin(); this.pocket(b.id); } else { sfx.paper(); this.returnToSlot(b.id); }
        break;
      }
      case 'next': return this.nextPerson();
      case 'detain': {
        if (this.holding) return;
        this.hushPerson();
        const g = detain(s);
        if (!g) return;
        sfx.alarm();
        setTimeout(() => sfx.alarm(), 300);
        sfx.siren();
        this.queueReact('shock');
        setTimeout(() => sfx.clang(), 380);
        sfx.steps(6, 0.12);
        this.inspecting = false;
        this.jailPhase = 'drop';
        clearTimeout(this.microTimer);
        this.render();
        const appt = s.current!.appointment;
        const look = APPLICANTS[appointmentById(appt).applicant].look;
        // los agentes le esposan y se lo llevan por el pasillo
        setTimeout(() => {
          if (s.current?.appointment !== appt) return;
          this.root.querySelector('[data-person]')?.classList.add('taken');
          this.root.querySelectorAll('.cop').forEach((c) => c.classList.add('taken'));
          sfx.steps(6, 0.14);
          this.walkArrested(look);
        }, 2700);
        setTimeout(() => { this.jailPhase = ''; if (s.current?.appointment === appt && !this.holding) this.render(); }, 3700);
        return;
      }
      case 'give-item': {
        if (giveItem(s, id)) { sfx.slide(); setTimeout(() => sfx.good(), 300); }
        else {
          sfx.buzz();
          s.current?.log.push({ who: 'sys', text: s.current ? 'Eso no es para esta persona. Guárdelo para quien corresponda.' : 'No hay nadie en la ventanilla.' });
        }
        break;
      }
      case 'return-all': {
        const ids = returnables(s);
        ids.forEach((d, i) => setTimeout(() => this.handBack(d), i * 160));
        return;
      }
      case 'listen': {
        this.hushPerson();
        if (!listen(s)) return;
        if (tick(s, 10)) this.closingTime();
        sfx.click();
        this.render();
        const p = this.root.querySelector<HTMLElement>('[data-person]');
        p?.classList.add('crying');
        setTimeout(() => sfx.sob(), 2500);
        setTimeout(() => p?.classList.remove('crying'), 5 * LINE_STAGGER * 1000 + 9000);
        return;
      }
      // al preguntar, deja lo que estaba contando y contesta a eso
      case 'ask': sfx.click(); this.hushPerson(); ask(s, id); break;
      case 'tab': if (this.bookTab !== id) { sfx.flip(); this.flipBook = true; this.flipDir = 'next'; } this.bookTab = id; this.bookPage = 0; break;
      case 'attach': {
        const on = !s.current?.attached.includes(id);
        toggleArticle(s, id);
        if (on) sfx.clip(); else sfx.paper();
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

  // ------------------------------------------------------------ inspección

  private toggleInspect(): void {
    if (!this.s.current || this.holding) return;
    if (document.body.classList.contains('blackout')) { sfx.buzz(); return; } // a oscuras no se ve nada
    this.inspecting = !this.inspecting;
    this.picked = null;
    sfx.click();
    this.render();
  }

  /** Elige un dato; con el segundo se comparan. El típex y los sellos se ven con uno solo. */
  private inspectPick(f: HTMLElement): void {
    const k = f.dataset.k!, v = f.dataset.v ?? '';
    if (k === 'amount' || k === 'seal') {
      const bad = v === 'tipex' ? 'Importe corregido con típex: la cantidad está manipulada.' : v === 'none' ? 'Certificado sin firma ni sello del Ayuntamiento: no es oficial.' : v === 'wet' ? 'Papel ilegible: no acredita nada.' : '';
      return this.inspectResult([f], bad || (k === 'amount' ? 'Importe sin correcciones.' : 'Firma y sello en regla.'), !!bad);
    }
    if (!this.picked || this.picked === f || !this.picked.isConnected) {
      this.picked?.classList.remove('fld--sel');
      this.picked = f;
      f.classList.add('fld--sel');
      sfx.tick();
      return;
    }
    const a = this.picked, ka = a.dataset.k!, va = a.dataset.v ?? '';
    a.classList.remove('fld--sel');
    this.picked = null;
    const pair = [ka, k].sort().join('+');
    setTimeout(() => this.tutorial?.signal('inspect', pair), 0);
    const norm = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-zñ0-9 ]/g, ' ').split(/\s+/).filter(Boolean).sort().join(' ');
    const dmy = (iso: string) => iso.split('-').reverse().join('/');
    let msg: string, bad = false;
    if (pair === 'num+num') { bad = va.replace(/\W/g, '') !== v.replace(/\W/g, ''); msg = bad ? 'El número de documento no coincide.' : 'Los números coinciden.'; }
    else if (pair === 'name+name') { bad = norm(va) !== norm(v); msg = bad ? 'Los nombres no coinciden.' : 'Los nombres coinciden.'; }
    else if (pair === 'photo+photo') { bad = va !== v; msg = bad ? 'La foto no es de esta persona.' : 'La foto coincide con la persona.'; }
    else if (pair === 'date+valid') {
      const valid = ka === 'valid' ? va : v, today = ka === 'date' ? va : v;
      bad = valid < today;
      msg = bad ? `Documento caducado: validez ${dmy(valid)}, hoy es ${dmy(today)}.` : `Documento vigente hasta ${dmy(valid)}.`;
    } else msg = 'Esos dos datos no se pueden comparar. Elija dos del mismo tipo (o la validez con el calendario).';
    this.inspectResult([a, f], msg, bad, pair === 'date+valid' || pair.split('+')[0] === pair.split('+')[1]);
  }

  private inspectResult(els: HTMLElement[], msg: string, bad: boolean, comparable = true): void {
    const cls = !comparable ? 'fld--na' : bad ? 'fld--bad' : 'fld--ok';
    for (const el of els) { el.classList.remove('fld--ok', 'fld--bad', 'fld--na'); void el.offsetWidth; el.classList.add(cls); }
    // línea entre los dos datos y etiqueta con el resultado
    const r = els.map((el) => el.getBoundingClientRect());
    const c = r.map((b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 }));
    if (c.length === 2) {
      const line = document.createElement('div');
      line.className = `insp-line ${cls}`;
      const len = Math.hypot(c[1].x - c[0].x, c[1].y - c[0].y);
      Object.assign(line.style, { left: `${c[0].x}px`, top: `${c[0].y}px`, width: `${len}px`, transform: `rotate(${Math.atan2(c[1].y - c[0].y, c[1].x - c[0].x)}rad)` });
      document.body.append(line);
      setTimeout(() => line.remove(), 2600);
    }
    const tag = document.createElement('div');
    tag.className = `insp-tag ${cls}`;
    tag.textContent = `${bad ? '⚠ DISCREPANCIA · ' : comparable ? '✓ ' : ''}${msg}`;
    const mx = c.reduce((t, p) => t + p.x, 0) / c.length, my = Math.min(...r.map((b) => b.top));
    Object.assign(tag.style, { left: `${mx}px`, top: `${Math.max(50, my - 12)}px` });
    document.body.append(tag);
    setTimeout(() => tag.remove(), bad ? 3600 : 2200);
    if (bad) {
      sfx.alarm();
      const cur = this.s.current!;
      const line = `🔍 Discrepancia: ${msg}`;
      if (!cur.log.some((l) => l.text === line)) {
        cur.log.push({ who: 'sys', text: line });
        save(this.s);
        const log = this.root.querySelector('.dialog');
        log?.insertAdjacentHTML('beforeend', `<p class="say say--sys say--alert">${esc(line)}</p>`);
        this.shownLines = cur.log.length;
        if (log) log.scrollTop = log.scrollHeight;
      }
      // se abre el interrogatorio (si lo hay) y se ilumina
      const qs = this.root.querySelector('.questions');
      if (qs) qs.innerHTML = this.questionsHTML();
      this.root.querySelector('.q-btn--interrogate:not(:disabled)')?.classList.add('q-hint');
    } else sfx.tick();
  }

  /** Objetos que le han dado para otra persona: están en la mesa hasta que se los entregue. */
  private knownItems = new Set<string>();

  private itemHTML(t: Task, k: number): string {
    const p = this.s.itemPos?.[t.id];
    const fresh = !this.knownItems.has(t.id);
    const to = t.kind === 'deliver' ? `Para ${APPLICANTS[appointmentById(t.to).applicant].name.split(' ')[0]}` : 'Para el del clavel';
    const pos = p ? `left:${p.x}px;top:${p.y}px` : `right:${14 + (k % 2) * 120}px;top:${70 + Math.floor(k / 2) * 130}px`;
    return `<div class="doc item ${t.kind === 'deliver' ? '' : 'item--mafia'} ${fresh ? 'from-slot' : ''}" data-item="${t.id}" style="${pos};z-index:${40 + k}" title="Arrástrelo a la ventanilla cuando llegue esa persona (o haga clic)">
      ${itemSVG(t)}<span class="item__tag">${esc(to)}</span></div>`;
  }

  /** El objeto llega por la ranura la primera vez que se ve. */
  private landItems(): void {
    for (const el of this.root.querySelectorAll<HTMLElement>('.doc.item.from-slot')) {
      this.knownItems.add(el.dataset.item!);
      this.flyFromSlot(el);
    }
  }

  /** Intenta dárselo a quien está en la ventanilla. */
  private deliverItem(id: string, el: HTMLElement): boolean {
    if (!giveItem(this.s, id)) {
      sfx.buzz();
      const cur = this.s.current;
      const line = cur ? 'Eso no es para esta persona. Guárdelo para quien corresponda.' : 'No hay nadie en la ventanilla.';
      cur?.log.push({ who: 'sys', text: line });
      el.classList.add('shake-no');
      setTimeout(() => this.render(), 450);
      return false;
    }
    // vuela por la ranura
    const slot = this.root.querySelector<HTMLElement>('.window__slot');
    if (slot && !reducedMotion()) {
      const ghost = el.cloneNode(true) as HTMLElement;
      const r = el.getBoundingClientRect(), t = slot.getBoundingClientRect();
      ghost.classList.add('flying');
      Object.assign(ghost.style, { left: `${r.left}px`, top: `${r.top}px`, right: 'auto' });
      document.body.append(ghost);
      ghost.animate([{ transform: 'none' }, { transform: `translate(${t.left + t.width / 2 - r.left - r.width / 2}px, ${t.top - r.top - r.height / 2}px) scale(0.3, 0.05)`, opacity: 0.6 }], { duration: 650, easing: 'cubic-bezier(0.5, 0, 0.7, 0.4)' }).onfinish = () => ghost.remove();
    }
    sfx.slide();
    setTimeout(() => sfx.good(), 300);
    delete this.s.itemPos?.[id];
    save(this.s);
    this.render();
    return true;
  }

  /** Arrastrar un objeto por la mesa; soltarlo en la ventanilla es entregarlo. */
  private dragItem(e: PointerEvent, el: HTMLElement): void {
    const id = el.dataset.item!;
    const surf = this.root.querySelector('.surface') as HTMLElement;
    const sr = surf.getBoundingClientRect(), er = el.getBoundingClientRect();
    const ox = er.left - sr.left, oy = er.top - sr.top, sx = e.clientX, sy = e.clientY;
    const win = this.root.querySelector<HTMLElement>('[data-window]');
    const overWindow = (ev: PointerEvent) => { const r = win?.getBoundingClientRect(); return !!r && ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; };
    el.setPointerCapture(e.pointerId);
    el.classList.add('dragging');
    this.root.classList.add('handing');
    sfx.paper();
    let x = ox, y = oy;
    const move = (ev: PointerEvent) => {
      x = Math.max(-900, Math.min(surf.clientWidth - 60, ox + ev.clientX - sx));
      y = Math.max(0, Math.min(surf.clientHeight - 60, oy + ev.clientY - sy));
      Object.assign(el.style, { left: `${x}px`, top: `${y}px`, right: 'auto' });
      win?.classList.toggle('return-over', overWindow(ev));
    };
    const up = (ev: PointerEvent) => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.classList.remove('dragging');
      this.root.classList.remove('handing');
      win?.classList.remove('return-over');
      const clicked = Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5;
      if (clicked || overWindow(ev)) { this.deliverItem(id, el); return; }
      (this.s.itemPos ??= {})[id] = { x: Math.max(6, x), y };
      sfx.tap();
      save(this.s);
      this.render();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  }

  /** Recolocar lo que cuelga en la ventanilla (regalos, bandera, póster…). Se guarda dónde lo deja. */
  private dragGift(e: PointerEvent, el: HTMLElement): void {
    const wall = el.closest<HTMLElement>('.backwall');
    if (!wall) return;
    e.preventDefault();
    const r = wall.getBoundingClientRect();
    const label = el.dataset.gift!;
    const sx = e.clientX, sy = e.clientY;
    const ox = parseFloat(el.style.left) || 0, oy = parseFloat(el.style.top) || 0;
    let x = ox, y = oy, moved = false;
    el.setPointerCapture(e.pointerId);
    el.classList.add('gift--drag');
    sfx.lift();
    const move = (ev: PointerEvent) => {
      moved = moved || Math.hypot(ev.clientX - sx, ev.clientY - sy) > 3;
      x = Math.max(-2, Math.min(90, ox + ((ev.clientX - sx) / r.width) * 100));
      y = Math.max(-2, Math.min(86, oy + ((ev.clientY - sy) / r.height) * 100));
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.classList.remove('gift--drag');
      if (!moved) return;
      (this.s.wallPos ??= {})[label] = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
      sfx.pin();
      save(this.s);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  }

  /** Corta lo que esté diciendo la persona: voz, máquina de escribir y boca. */
  private hushPerson(): void {
    voices.stop();
    clearTimeout(this.talkTimer);
    this.root.querySelector('[data-person]')?.classList.remove('talking');
    this.root.querySelectorAll<HTMLElement>('.say[data-text]').forEach((el) => {
      if (el.querySelector('.tw-ghost') || !el.textContent) el.textContent = el.dataset.text ?? '';
      el.classList.remove('new');
      el.style.animationDelay = '';
    });
    this.hushed = true;
  }

  /** ¿Es el recomendado de la Familia (el del clavel)? */
  private isMafiaContact(): boolean {
    const cur = this.s.current;
    return !!cur && tasksToday(this.s).some((t) => t.to === cur.appointment && (t.kind === 'mafia-yes' || t.kind === 'mafia-deliver') && t.status !== 'failed');
  }

  /** Motivo de la denegación: el artículo que no cumple, qué falla y la discrepancia, si la encontró. */
  private denialReason(): string {
    const a = currentAssessment(this.s);
    const cur = this.s.current!;
    // si le ha exigido el motivo, se cita el que usted ha elegido
    const req = (cur.reason ? a?.requirements.find((r) => r.articleId === cur.reason) : undefined) ?? a?.requirements.find((r) => r.status !== 'met');
    const found = cur.log.find((l) => l.text.startsWith('🔍 Discrepancia'))?.text.replace('🔍 Discrepancia: ', '');
    const art = req ? `artículo ${ARTICLES[req.articleId].num} (${ARTICLES[req.articleId].title.toLowerCase()})` : a?.suspended ? 'artículo de domicilios saturados' : '';
    return `Queda denegada${art ? ` por el ${art}` : ''}${req ? `: ${req.detail.replace(/\.$/, '')}` : ''}.${found ? ` Además: ${found}` : ''}`;
  }

  /** Usted llama al siguiente por el altavoz; el primero de la cola contesta. */
  private shout(): void {
    if (timeUp(this.s)) return;
    const grille = this.root.querySelector<HTMLElement>('.window__grille');
    if (grille) {
      // fuera de la ventanilla, para que no se borre al redibujar
      const r = grille.getBoundingClientRect();
      const b = document.createElement('div');
      b.className = 'call-bubble';
      b.textContent = '¡SIGUIENTE!';
      Object.assign(b.style, { left: `${r.right - 150}px`, top: `${r.bottom + 10}px` });
      document.body.append(b);
      setTimeout(() => b.remove(), 1500);
    }
    sfx.ding();
    voices.say('¡Siguiente!', { id: 'funcionario-4', name: '', household: '', address: '', look: {} as never, voice: 'm' }, 0.7);
    const nx = this.root.querySelector<HTMLElement>('.qfig--next');
    if (nx) setTimeout(() => nx.isConnected && this.bubble(nx, pick(['¡Voy!', '¡Ya voy, ya voy!', '¡Por fin, coño!', '¡Me toca!', '¡Allá voy!']), 1300), 450);
  }

  /** El sobre desaparece hacia abajo (al bolsillo). */
  private pocket(id: string): void {
    const el = this.root.querySelector<HTMLElement>(`.doc[data-doc="${id}"]`);
    const cur = this.s.current!;
    if (el && !reducedMotion()) {
      const ghost = el.cloneNode(true) as HTMLElement;
      ghost.querySelector('.bribe-actions')?.remove();
      const r = el.getBoundingClientRect();
      ghost.classList.add('flying');
      Object.assign(ghost.style, { left: `${r.left}px`, top: `${r.top}px` });
      document.body.append(ghost);
      ghost.animate([{ transform: 'none' }, { transform: `translate(0, ${window.innerHeight - r.top}px) scale(0.4) rotate(30deg)`, opacity: 0.2 }], { duration: 600, easing: 'ease-in' }).onfinish = () => ghost.remove();
    }
    delete cur.open[id];
    save(this.s);
  }

  /** El sobre vuelve por la ranura a su dueño. */
  private returnToSlot(id: string): void {
    const el = this.root.querySelector<HTMLElement>(`.doc[data-doc="${id}"]`);
    const slot = this.root.querySelector<HTMLElement>('.window__slot');
    const cur = this.s.current!;
    if (el && slot && !reducedMotion()) {
      const ghost = el.cloneNode(true) as HTMLElement;
      ghost.querySelector('.bribe-actions')?.remove();
      const r = el.getBoundingClientRect(), t = slot.getBoundingClientRect();
      ghost.classList.add('flying');
      Object.assign(ghost.style, { left: `${r.left}px`, top: `${r.top}px` });
      document.body.append(ghost);
      ghost.animate([{ transform: 'none' }, { transform: `translate(${t.left + t.width / 2 - r.left - r.width / 2}px, ${t.top - r.top - r.height / 2}px) scale(0.3, 0.05)`, opacity: 0.6 }], { duration: 650, easing: 'cubic-bezier(0.5, 0, 0.7, 0.4)' }).onfinish = () => ghost.remove();
    }
    delete cur.open[id];
    save(this.s);
  }

  /** La persona se va por el pasillo y entra la siguiente. */
  private nextPerson(): void {
    if (this.leaving || !canCallNext(this.s)) return;
    this.holding = false;
    this.docStamp = null;
    // el que se va se calla ya: nada de seguir hablando mientras entra el otro
    this.hushPerson();
    // quien se va: su cara y cómo le ha ido (para verle marcharse por el pasillo)
    const prev = this.s.current?.stamped && !this.s.current.detained ? { look: APPLICANTS[appointmentById(this.s.current.appointment).applicant].look, verdict: this.s.current.stamped } : null;
    const fled = !!prev && !!bulletinToday(this.s)?.faces.some((f) => f.appt === this.s.current!.appointment);
    if (this.s.current?.detained) this.liftJail = true;
    this.kissAt = null;
    this.jailPhase = '';
    clearTimeout(this.microTimer);
    const go = () => {
      this.leaving = false;
      if (!callNext(this.s)) return this.onDayEnd();
      this.render();
      if (prev && !reducedMotion()) { if (fled) this.policeChase(prev.look); else this.walkAway(prev.look, prev.verdict); }
      this.tutorial?.signal('called');
    };
    this.shout();
    const person = this.root.querySelector<HTMLElement>('[data-person]');
    if (!person || !this.s.current || reducedMotion()) return go();
    this.leaving = true;
    this.inspecting = false;
    this.picked = null;
    voices.stop();
    sfx.click();
    sfx.steps(5, 0.17);
    person.classList.remove('enter', 'react');
    person.classList.add('leave');
    setTimeout(go, 950);
  }

  /** Rejas de la ventanilla: caen al detener a alguien y entran dos agentes. */
  private jailHTML(): string {
    const drop = this.jailPhase === 'drop';
    const cops = drop ? COPS.map((c, i) => `<div class="cop cop--${i ? 'r' : 'l'}">${portraitSVG(c)}<b class="cop__tag">POLICÍA LOCAL</b></div>`).join('') : '';
    return `<div class="jail ${drop ? 'jail--drop' : ''}">${cops}<div class="jail__bars">${'<i></i>'.repeat(11)}</div><div class="jail__rail"></div><div class="jail__sign">🚨 DETENIDO · A DISPOSICIÓN POLICIAL</div>${drop ? '<div class="jail__cuffs">⛓️</div>' : ''}</div>`;
  }

  /** Por el pasillo: la persona detenida, esposada entre dos agentes y con su jaula. */
  private walkArrested(look: Look): void {
    const q = this.root.querySelector<HTMLElement>('.queue');
    if (!q || reducedMotion()) return;
    const group = document.createElement('div');
    group.className = 'qarrest';
    const cop = (k: string) => `<div class="qfig qcop">${queueFigureSVG(COP_FIG, k)}</div>`;
    group.innerHTML = `${cop('c1')}<div class="qfig qcuffed"><i class="qcuffs">⛓️</i>${queueFigureSVG(look, 'arr')}<div class="qcage">${'<i></i>'.repeat(5)}</div></div>${cop('c2')}<b class="qarrest__tag">🚨 DETENIDO</b>`;
    q.append(group);
    group.addEventListener('animationend', (e) => { if (e.target === group) group.remove(); });
    // la cola mira y comenta
    const figs = [...q.querySelectorAll<HTMLElement>('.qfig:not(.qcop):not(.qcuffed):not(.qfig--in):not(.qpass)')];
    if (figs.length) setTimeout(() => {
      const f = figs[Math.floor(Math.random() * Math.min(4, figs.length))];
      if (f.isConnected) this.bubble(f, pick(['¡Hala! ¡Esposado!', 'Yo sabía que ese tenía cara de algo.', '¿Y por qué se lo llevan? — Por algo será. — Eso dicen siempre.', '¡Grábalo, grábalo!', 'Pobre hombre… o lo que sea.', 'Uno menos en la cola. — Qué bruto eres.']), 2600);
    }, 900);
  }

  /** Se le ha escapado un buscado: la Policía le persigue por el pasillo y le cae una jaula encima. */
  private policeChase(look: Look): void {
    const q = this.root.querySelector<HTMLElement>('.queue');
    if (!q) return;
    this.queueReact('shock');
    sfx.siren();
    const run = document.createElement('div');
    run.className = 'qchase';
    const cop = (k: string) => `<div class="qfig qcop qcop--run">${queueFigureSVG(COP_FIG, k)}</div>`;
    run.innerHTML = `<div class="qfig qflee">${queueFigureSVG(look, 'flee')}<div class="qcage qcage--drop">${'<i></i>'.repeat(5)}</div></div>${cop('p1')}${cop('p2')}<b class="qchase__shout">¡ALTO, POLICÍA!</b>`;
    q.append(run);
    setTimeout(() => sfx.clang(), 2300);
    setTimeout(() => run.remove(), 6500);
    const cur = this.s.current;
    const line = '🚨 Entra la Policía Local a la carrera: el del cartel de busca y captura se le ha escapado a usted, pero no a ellos. Le cae la jaula en mitad del pasillo.';
    if (cur) {
      cur.log.push({ who: 'sys', text: line });
      this.shownLines = cur.log.length;
      save(this.s);
      setTimeout(() => { const log = this.root.querySelector('.dialog'); log?.insertAdjacentHTML('beforeend', `<p class="say say--sys say--alert">${esc(line)}</p>`); if (log) log.scrollTop = log.scrollHeight; }, 2400);
    }
  }

  /** De vez en cuando la persona hace algo mientras usted mira sus papeles. */
  private scheduleMicro(): void {
    clearTimeout(this.microTimer);
    clearTimeout(this.waitTimer);
    const cur = this.s.current;
    if (cur && !cur.stamped) {
      // si tarda mucho con alguien, la cola se impacienta (y vuelve a impacientarse)
      const a0 = cur.appointment;
      const nag = (ms: number) => { this.waitTimer = window.setTimeout(() => { const c = this.s.current; if (!c || c.appointment !== a0 || c.stamped) return; if (!this.tutorial && !document.querySelector('.overlay')) this.queueReact('wait'); nag(40000); }, ms); };
      nag(55000);
    }
    if (!cur || cur.stamped || reducedMotion() || Math.random() > 0.6) return;
    const appt = cur.appointment;
    this.microTimer = window.setTimeout(() => {
      const c = this.s.current;
      if (!c || c.appointment !== appt || c.stamped || this.holding || this.tutorial || document.querySelector('.overlay')) return;
      this.playMicro(pickMicro(APPLICANTS[appointmentById(appt).applicant], Math.random));
    }, 8000 + Math.random() * 12000);
  }

  /** Representa una de esas cosas: animación de la persona, sonido y una línea en el diálogo. */
  private playMicro(m: Micro): void {
    const cur = this.s.current;
    const person = this.root.querySelector<HTMLElement>('[data-person]');
    if (!cur || !person) return;
    const applicant = APPLICANTS[appointmentById(cur.appointment).applicant];
    person.classList.add(`micro-${m.anim}`);
    if (m.emoji) {
      const fx = document.createElement('div');
      fx.className = `micro-fx micro-fx--${m.anim}`;
      fx.textContent = m.emoji;
      person.append(fx);
      setTimeout(() => fx.remove(), m.ms);
    }
    if (m.sound === 'ring') sfx.ring();
    else if (m.sound === 'bang') { sfx.bang(); shake(this.root); }
    else if (m.sound === 'sob') sfx.sob();
    else if (m.sound === 'flap') sfx.flap();
    setTimeout(() => person.classList.remove(`micro-${m.anim}`), m.ms);
    const lines: { who: 'p' | 'sys'; text: string }[] = [];
    if (m.sys) lines.push({ who: 'sys', text: m.sys });
    for (const t of m.say ?? []) lines.push({ who: 'p', text: t });
    if (m.minutes && tick(this.s, m.minutes)) this.closingTime();
    this.paintClock();
    cur.log.push(...lines);
    this.shownLines = cur.log.length;
    save(this.s);
    const log = this.root.querySelector('.dialog');
    lines.forEach((l, i) => setTimeout(() => {
      if (!log?.isConnected) return;
      log.insertAdjacentHTML('beforeend', `<p class="say say--${l.who} ${l.who === 'sys' ? 'say--micro' : ''}">${esc(l.text)}</p>`);
      log.scrollTop = log.scrollHeight;
      if (l.who === 'p') { voices.say(l.text, applicant); person.classList.add('talking'); setTimeout(() => person.classList.remove('talking'), 1800); }
    }, i * 900));
  }

  /** El que ya ha terminado sale por la puerta y se aleja por el pasillo, con su resolución en la mano. */
  private walkAway(look: Look, verdict: Verdict): void {
    const q = this.root.querySelector<HTMLElement>('.queue');
    if (!q) return;
    const f = document.createElement('div');
    f.className = `qfig qfig--out qfig--out-${verdict}`;
    f.style.setProperty('--x', '0');
    f.innerHTML = `<b class="qout__tag">${verdict === 'NO' ? '✘' : '✔'}</b><i class="qout__paper"></i>${queueFigureSVG(look, 'out')}`;
    q.append(f);
    setTimeout(() => sfx.steps(6, 0.3), 200);
    f.addEventListener('animationend', (e) => { if (e.target === f) f.remove(); });
  }

  private onChange(e: Event): void {
    const t = e.target as HTMLElement;
    if (t.dataset.act === 'reason') {
      sfx.click();
      setReason(this.s, (t as HTMLSelectElement).value || undefined);
      this.render();
      return;
    }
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
    if (DOCS[id]) setTimeout(() => this.tutorial?.signal('opened', DOCS[id].type), 0);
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
    if (this.holding || this.docStamp) { this.cursor?.classList.add('press'); return; }
    if (this.inspecting && (e.target as HTMLElement).closest('[data-k]')) return;
    const item = (e.target as HTMLElement).closest<HTMLElement>('.doc.item');
    if (item) return this.dragItem(e, item);
    const gift = (e.target as HTMLElement).closest<HTMLElement>('.backwall .gift');
    if (gift) return this.dragGift(e, gift);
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
    const giving = returnables(this.s).includes(id);
    if (giving) this.root.classList.add('handing');
    const win = this.root.querySelector<HTMLElement>('[data-window]');
    const overWindow = (ev: PointerEvent) => {
      const r = win?.getBoundingClientRect();
      return !!r && ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
    };
    const move = (ev: PointerEvent) => {
      if (giving) win?.classList.toggle('return-over', overWindow(ev));
      p.x = Math.max(giving ? -900 : -200, Math.min(surf.clientWidth - 80, ox + ev.clientX - sx));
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
        setTimeout(() => this.tutorial?.signal('opened', DOCS[id].type), 0);
        this.fit(p);
        this.justOpened = id;
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerup', up);
        save(this.s);
        this.render();
        return;
      }
      el.classList.remove('dragging');
      this.root.classList.remove('handing');
      win?.classList.remove('return-over');
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      if (giving && overWindow(ev)) return this.handBack(id);
      if (p.x < 0) p.x = 6; // si no se soltó en la ventanilla, vuelve a la mesa
      el.style.left = `${p.x}px`;
      sfx.tap();
      el.style.setProperty('--tilt', '0deg'); // la transición con rebote lo asienta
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
    if (!this.s.current?.attached.includes(id)) sfx.clip();
    toggleArticle(this.s, id, true);
    this.render();
  }
}
