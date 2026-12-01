import './style.css';
import './juice.css';
import './queue.css';
import './v2.css';
import './v3.css';
import './v4.css';
import { DAYS } from './data/cases';
import { clearSave, evaluationContext, finishAudit, finishHome, load, newGame, nextDay, save, solve, startDay, type Difficulty, type GameState } from './engine/state';
import { DECREES } from './data/decrees';
import { voices } from './ui/voice';
import { music, type Mood } from './ui/music';
import { DeskView } from './ui/desk';
import { countUp } from './ui/juice';
import { sfx } from './ui/sfx';
import { auditScreen, familyHTML, finalScreen, homeScreen, menuOverlay, morningScreen, overScreen, titleScreen } from './ui/screens';

const app = document.getElementById('app')!;
let state: GameState | null = load();
let armedNew = false;
let view: DeskView | null = null;
/** Se acaba de pulsar «Abrir ventanilla»: los fluorescentes se encienden. */
let lightsOn = false;
/** Sonidos programados de la pantalla actual (se cancelan al cambiar). */
let timers: number[] = [];
const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

function continueLabel(s: GameState | null): string {
  if (!s) return '';
  if (s.phase === 'final') return '(informe final)';
  if (s.phase === 'over') return '(partida terminada)';
  return `(día ${s.day} · ${DAYS[s.day].dateLabel.split(',')[0].toLowerCase()})`;
}

/** Qué música toca en cada pantalla. */
const moodOf = (s: GameState | null): Mood => (!s ? 'calle' : s.phase === 'desk' ? 'oficina' : s.phase === 'home' ? 'casa' : 'calle');

function show(): void {
  if (!state) return showTitle();
  const s = state;
  music.play(moodOf(s));
  paintMute();
  timers.forEach(clearTimeout);
  timers = [];
  if (s.phase !== 'desk') { sfx.stopHum(); voices.stop(); }
  if (s.phase === 'morning') {
    app.innerHTML = morningScreen(s);
    sfx.paper();
    later(550, () => sfx.slide());
  } else if (s.phase === 'desk') {
    app.innerHTML = '';
    const host = document.createElement('div');
    host.className = `desk-screen ${lightsOn ? 'opening' : ''}`;
    app.append(host);
    if (lightsOn) sfx.lightsOn(); else sfx.startHum();
    lightsOn = false;
    view = new DeskView(host, s, () => show(), () => openMenu());
    view.render();
    view.startTutorial();
  } else if (s.phase === 'audit') {
    app.innerHTML = auditScreen(s);
    playAudit();
  } else if (s.phase === 'home') {
    app.innerHTML = homeScreen(s);
    updateHome();
    playHome();
  } else if (s.phase === 'over') {
    app.innerHTML = overScreen(s);
    sfx.buzz();
  } else {
    app.innerHTML = finalScreen(s);
    app.querySelectorAll<HTMLElement>('.kpi b[data-count]').forEach((el, i) => countUp(el, Number(el.dataset.count), { delay: 650 + i * 200, suffix: el.dataset.suffix, tick: true }));
    later(500, () => sfx.stamp());
  }
}

/** Auditoría: cada fila cae con su veredicto (y su sonido). */
function playAudit(): void {
  const rows = [...app.querySelectorAll<HTMLElement>('.audit-table tbody tr')];
  rows.forEach((r, i) => later(620 + i * 450, () => {
    sfx.thunk();
    const res = r.dataset.res;
    if (res === 'ok') sfx.tick();
    else if (res === 'error') sfx.buzz();
    else sfx.loss();
  }));
  const after = 700 + rows.length * 450;
  const paid = app.querySelector<HTMLElement>('.report__totals [data-count]');
  if (paid) countUp(paid, Number(paid.dataset.count), { delay: after, suffix: paid.dataset.suffix, tick: true });
  later(after, () => sfx.stamp());
}

/** Casa: el libro de cuentas se rellena; ingresos suenan a moneda, gastos a pérdida. */
function playHome(): void {
  app.querySelectorAll<HTMLElement>('.ledger tr[data-amount]').forEach((r, i) => later(500 + (i + 1) * 300, () => (Number(r.dataset.amount) < 0 ? sfx.loss() : sfx.coin())));
  const total = app.querySelector<HTMLElement>('.ledger [data-count]');
  if (total) {
    const n = app.querySelectorAll('.ledger tr').length - 1;
    countUp(total, Number(total.dataset.count), { from: Number(total.dataset.from), delay: 500 + n * 300, suffix: ' €', tick: true });
  }
}

function showTitle(): void {
  sfx.stopHum();
  music.play('calle');
  app.innerHTML = titleScreen(!!load(), continueLabel(load()), diffPref());
}

function openMenu(): void {
  const div = document.createElement('div');
  div.innerHTML = menuOverlay();
  app.append(div.firstElementChild!);
}

const DIFF_KEY = 'decreto-de-manana.difficulty';
function diffPref(): Difficulty {
  try { const v = localStorage.getItem(DIFF_KEY); if (v === 'facil' || v === 'normal' || v === 'dificil') return v; } catch { /* nada */ }
  return 'normal';
}

app.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
  if (!t) return;
  if (t.closest('.desk-screen')) return; // la ventanilla gestiona sus propios clics
  if (t.matches('button')) sfx.thunk();
  switch (t.dataset.act) {
    case 'diff': {
      try { localStorage.setItem(DIFF_KEY, t.dataset.id!); } catch { /* sin almacenamiento: se queda en normal */ }
      return showTitle();
    }
    case 'new':
    case 'new-endless': {
      // si hay partida guardada, pedir un segundo clic en vez de un diálogo del navegador
      const saved = load();
      if (saved && saved.phase !== 'final' && saved.phase !== 'over' && !armedNew) {
        armedNew = true;
        const label = t.textContent;
        t.textContent = 'Pulse otra vez: se borrará la partida actual';
        setTimeout(() => { armedNew = false; if (t.isConnected) t.textContent = label; }, 3500);
        return;
      }
      armedNew = false;
      clearSave();
      state = newGame(undefined, t.dataset.act === 'new-endless', diffPref());
      save(state);
      return show();
    }
    case 'continue':
      state = load();
      return show();
    case 'open-window':
      lightsOn = true;
      startDay(state!);
      return show();
    case 'endless':
      nextDay(state!);
      return show();
    case 'after-audit':
      finishAudit(state!);
      return show();
    case 'title':
      state = null;
      return showTitle();
    case 'sleep': {
      const bought = [...app.querySelectorAll<HTMLInputElement>('[data-exp]:checked')].map((i) => i.dataset.exp!);
      if (finishHome(state!, bought)) show();
      return;
    }
    case 'tutorial':
      document.querySelector('.overlay')?.remove();
      view?.startTutorial(true);
      return;
    case 'close-menu':
      if ((e.target as HTMLElement).closest('.overlay__box') && !t.classList.contains('big-btn')) return;
      document.querySelector('.overlay')?.remove();
      return;
  }
});

/** Casa: recalcula lo que queda al marcar o desmarcar gastos. */
function updateHome(): void {
  const total = Number(app.querySelector<HTMLElement>('[data-money]')?.dataset.money ?? 0);
  const boxes = [...app.querySelectorAll<HTMLInputElement>('[data-exp]')];
  const used = boxes.filter((b) => b.checked).reduce((t, b) => t + Number(b.dataset.amount), 0);
  const left = total - used;
  const out = app.querySelector<HTMLElement>('[data-left]');
  if (out) {
    const before = parseInt(out.textContent ?? '', 10);
    out.textContent = `${left} €`;
    out.classList.toggle('neg', left < 0);
    if (!Number.isNaN(before) && before !== left) { out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); }
  }
  // la casa se ve como quedaría si dejas de comprar algo
  const fam = app.querySelector('[data-family]');
  if (fam && state) fam.outerHTML = familyHTML(state, boxes.filter((b) => b.checked).map((b) => b.dataset.exp!));
  const btn = app.querySelector<HTMLButtonElement>('[data-act=sleep]');
  if (btn) btn.disabled = left < 0;
}
app.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  if (!t.matches('[data-exp]')) return;
  if (t.checked) sfx.loss(); else sfx.coin();
  updateHome();
});

// botón de sonido, siempre a mano (tecla M)
const muteBtn = document.createElement('button');
muteBtn.type = 'button';
muteBtn.className = 'mute-btn';
function paintMute(): void {
  const b = document.querySelector<HTMLButtonElement>('.mute-btn');
  if (b) { b.textContent = sfx.isMuted() ? '🔇' : '🔊'; b.title = sfx.isMuted() ? 'Activar sonido (M)' : 'Silenciar (M)'; }
  const tb = document.querySelector<HTMLButtonElement>('.tb-btn[data-act=mute]');
  if (tb) tb.textContent = sfx.isMuted() ? '🔇' : '🔊';
  const mb = document.querySelector<HTMLButtonElement>('.music-btn');
  if (mb) { mb.textContent = '🎵'; mb.classList.toggle('off', !music.isOn()); }
  const tm = document.querySelector<HTMLButtonElement>('.tb-btn[data-act=music]');
  if (tm) tm.classList.toggle('off', !music.isOn());
}
const toggleMute = () => {
  const off = sfx.toggleMute();
  paintMute();
  if (!off) { sfx.click(); if (state?.phase === 'desk') sfx.startHum(); music.play(moodOf(state)); } else music.stop();
};
muteBtn.addEventListener('click', toggleMute);
window.addEventListener('keydown', (e) => {
  if ((e.target as HTMLElement).matches('input, select, textarea')) return;
  if (e.key === 'm' || e.key === 'M') toggleMute();
  if (e.key === 'n' || e.key === 'N') { music.toggle(moodOf(state)); paintMute(); }
  if ((e.key === 'v' || e.key === 'V') && voices.available()) { voices.toggle(); paintMute(); document.querySelector<HTMLButtonElement>('.tb-btn[data-act=voices]')?.replaceChildren(voices.isOn() ? '🗣' : '🤐'); }
});
// botón de música (tecla N)
const musicBtn = document.createElement('button');
musicBtn.type = 'button';
musicBtn.className = 'mute-btn music-btn';
musicBtn.title = 'Música (N)';
musicBtn.addEventListener('click', () => { music.toggle(moodOf(state)); paintMute(); });
document.body.append(musicBtn);
// el navegador no deja sonar nada hasta el primer clic: entonces arranca la música
window.addEventListener('pointerdown', () => music.play(moodOf(state)), { once: true });
paintMute();
document.body.append(muteBtn);

// el fluorescente: se ve en el techo y de vez en cuando se apaga, con chasquido
const lamp = document.createElement('div');
lamp.className = 'lamp';
lamp.setAttribute('aria-hidden', 'true');
lamp.innerHTML = '<i class="lamp__chain lamp__chain--l"></i><i class="lamp__chain lamp__chain--r"></i><div class="lamp__cone"></div><div class="lamp__housing"></div><div class="lamp__tube"></div><i class="lamp__fly"></i>';
document.body.append(lamp);
// motas de polvo en el haz de luz
const motes = document.createElement('div');
motes.className = 'motes';
motes.setAttribute('aria-hidden', 'true');
motes.innerHTML = Array.from({ length: 26 }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 40).toFixed(1)}%;--s:${(2 + Math.random() * 3).toFixed(1)}px;--t:${(10 + Math.random() * 12).toFixed(1)}s;--d:${(-Math.random() * 20).toFixed(1)}s;--dx:${(Math.random() * 80 - 40).toFixed(0)}px"></i>`).join('');
document.body.append(motes);
// parpadeos cortos y suaves, muy de vez en cuando (antes molestaban)
const FLICKERS: [string, number][][] = [
  [['dim', 90], ['', 0]],
  [['dim', 70], ['', 90], ['dim', 60], ['', 0]],
];
function flicker(): void {
  const seq = FLICKERS[Math.floor(Math.random() * FLICKERS.length)];
  let t = 0;
  for (const [cls, ms] of seq) {
    const first = t === 0;
    setTimeout(() => {
      document.body.classList.remove('dark', 'dim');
      if (cls) document.body.classList.add(cls);
      if (cls && first) sfx.zap();
    }, t);
    t += ms;
  }
}
(function loop() {
  setTimeout(() => { if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) flicker(); loop(); }, 70000 + Math.random() * 80000);
})();

// arranque: siempre en la portada (Nueva partida / Continuar)
state = null;
showTitle();

// gancho de pruebas
Object.assign(window, {
  decreto: {
    get state() { return state; },
    /** Pruebas: lanzar un suceso o una cosa de la persona en la ventanilla. */
    event: (kind: string) => (view as DeskView | null)?.debugEvent(kind),
    micro: () => (view as DeskView | null)?.debugMicro(),
    load,
    /** Cómo resolver el expediente actual y en qué página del libro está cada artículo. */
    plan() {
      if (!state?.current) return null;
      const sol = solve(state);
      const decree = evaluationContext(state).decree;
      return sol && { ...sol, decree, articles: sol.articles.map((id) => ({ id, decree, page: DECREES[decree].articles.indexOf(id) + 1 })) };
    },
  },
});
