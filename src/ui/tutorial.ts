// Tutorial: Paco, el veterano de la ventanilla 3 (cerrada «por reorganización»),
// le enseña el oficio con la primera persona de verdad del día. No explica los
// botones: va diciendo qué mirar y espera a que el jugador lo haga.
import { ARTICLES, DECREES } from '../data/decrees';
import { DAYS } from '../data/cases';
import { canCallNext, solve, variantOf, type GameState } from '../engine/state';
import type { Applicant } from '../engine/types';
import { esc, portraitSVG } from './paper';

const KEY = 'decreto-de-manana.tutorial.v2';

/** Lo que ha hecho el jugador hasta ahora (lo va apuntando la ventanilla). */
interface Ctx {
  s: GameState;
  opened: Set<string>;
  pages: Set<string>;
  inspected: Set<string>;
}

interface Step {
  target: string | null;
  text: (c: Ctx) => string;
  /** El paso se da por hecho cuando esto se cumple (sin botón). */
  done?: (c: Ctx) => boolean;
  button?: string;
}

const art = (id: string) => `artículo ${ARTICLES[id].num} (${ARTICLES[id].title.toLowerCase()})`;
const list = (ids: string[]) => ids.map(art).join(' y ');

/** El artículo que manda hoy: el nuevo que no es de validez ni de ingresos. */
function keyArticle(s: GameState): string {
  const d = DECREES[DAYS[s.day].decree];
  return d.changed.find((id) => !['validity', 'income'].includes(ARTICLES[id].rule.kind)) ?? d.articles[d.articles.length - 1];
}

const PACO: Applicant = {
  id: 'paco', name: 'Paco', household: '', address: '',
  look: { skin: '#e8b896', hair: '#b8b2aa', shirt: '#5a6b5a', hairStyle: 'bald', face: 'round', age: 2, beard: 'mustache', glasses: 'square', outfit: 'cardigan', accent: '#e8e0cc', brows: 'flat', tired: true },
};

const STEPS: Step[] = [
  {
    target: null, button: 'Vale, Paco',
    text: () => 'Hola, soy Paco. Treinta años en la ventanilla 3, hasta que la cerraron «por reorganización». Me jubilo el viernes y me han pedido que te enseñe. Con uno de verdad, que se aprende mejor. Tranquilo: mientras hablemos, el reloj no corre.',
  },
  {
    target: '.next-btn',
    text: () => 'Venga, llama al primero de la cola.',
    done: (c) => !!c.s.current,
  },
  {
    target: '.window',
    text: () => 'Escúchale, pero no te fíes de lo que diga: aquí mandan los papeles. Te los va a pasar por la ranura. Espera a que caigan todos.',
    done: (c) => !!c.s.current?.delivered && c.s.current.delivered.length >= c.s.current.docs.length,
  },
  {
    target: '.surface',
    text: () => 'Ahí los tienes, doblados en la mesa. Empieza siempre por la identidad: abre su DNI (o su tarjeta de residencia, si es de fuera).',
    done: (c) => c.opened.has('dni'),
  },
  {
    target: '.book',
    text: (c) => `Ahora lo importante: el decreto de hoy. Cada mañana cambia y lo que valía ayer hoy no vale. Busca en el libro el artículo que lleva «NUEVO HOY» y que manda hoy: el ${art(keyArticle(c.s))}. Ve a su página.`,
    done: (c) => c.pages.has(keyArticle(c.s)),
  },
  {
    target: '.surface',
    text: (c) => {
      const rule = ARTICLES[keyArticle(c.s)].rule;
      const what = rule.kind === 'nationality' ? 'la NACIONALIDAD de su documento (ESP es español; MAR, ECU… no)'
        : rule.kind === 'bornIn' ? 'el LUGAR DE NACIMIENTO, en el reverso del documento'
        : 'la fecha de alta del PADRÓN';
      return `Compara el papel con el artículo: mira ${what}. Luego abre lo que gana (nómina o pensión) y comprueba si está por debajo del límite del artículo 2.`;
    },
    done: (c) => c.opened.has('nomina'),
  },
  {
    target: '.surface',
    text: () => 'Y ahora el truco que me ha salvado treinta años: la gente miente. Pulsa 🔍 (o la barra espaciadora), toca la foto del DNI y luego su cara en la ventanilla. Si no es la misma persona, es un NO por el artículo 1, y punto.',
    done: (c) => c.inspected.has('photo+photo'),
  },
  {
    target: '.resolve',
    text: (c) => {
      const p = solve(c.s);
      if (!p) return 'Decide.';
      const q = p.question ? variantOf(c.s)?.questions.find((x) => x.id === p.question) : undefined;
      const ask = q ? `Antes, hazle una pregunta (solo tienes una): «${q.ask}». ` : '';
      return p.verdict === 'SI'
        ? `${ask}Todo cuadra: este es un SÍ. Pero un SÍ hay que justificarlo: adjunta desde el libro lo que cumple, el ${list(p.articles)}, y pulsa SÍ. (Pulsa 🔍 otra vez si quieres salir de la lupa.)`
        : p.verdict === 'NO'
          ? `${ask}Aquí algo no cuadra: es un NO. Adjunta el artículo que no cumple, el ${list(p.articles)}, y pulsa NO. Un NO sin artículo no vale.`
          : `${ask}Este es de urgencia: SÍ PROVISIONAL con el ${list(p.articles)}, y marca que falta el padrón. Gasta tu firma del día.`;
    },
    done: (c) => {
      const cur = c.s.current, p = solve(c.s);
      return !!cur && !!p && cur.verdict === p.verdict && p.articles.every((a) => cur.attached.includes(a));
    },
  },
  {
    target: '.stampbox',
    text: () => 'Ahora coge el sello y dale fuerte en la hoja del expediente. Lo sellado, sellado está: no hay vuelta atrás.',
    done: (c) => !!c.s.current?.stamped,
  },
  {
    target: '.counter',
    text: () => 'Al sellar, la impresora te da la resolución. Ahora devuélvele sus papeles y la resolución: arrástralos a la ventanilla, uno a uno (o «Devolverle todo»). Hasta que no se los devuelvas, no puedes llamar al siguiente.',
    done: (c) => !!c.s.current?.stamped && canCallNext(c.s),
  },
  {
    target: '.printer', button: 'A trabajar',
    text: () => 'Así todos: papeles contra decreto y lo que no cuadre, con la lupa. Si te equivocas, esa impresora te escupe una multa, y con muchos errores te echan. Jefatura te paga una prima por cada NO, más si es de fuera: tú verás. Hasta las 14:00 no para la cola. Yo me voy, que me jubilo.',
  },
];

export function tutorialDone(): boolean {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

function markDone(): void {
  try { localStorage.setItem(KEY, '1'); } catch { /* sin almacenamiento */ }
}

export class Tutorial {
  private i = 0;
  private layer = document.createElement('div');
  private onResize = () => this.place();
  private ctx: Ctx;
  private shownStep = -1;

  constructor(private readonly scope: HTMLElement, s: GameState, private readonly onEnd: () => void) {
    this.ctx = { s, opened: new Set(), pages: new Set(), inspected: new Set() };
    // si ya hay alguien en la ventanilla (tutorial repetido desde el menú), se empieza por él
    if (s.current) this.i = 1;
    this.layer.className = 'tut';
    document.body.append(this.layer);
    this.layer.addEventListener('click', (e) => {
      const act = (e.target as HTMLElement).closest<HTMLElement>('[data-tut]')?.dataset.tut;
      if (act === 'next') this.next();
      if (act === 'skip') this.end();
    });
    window.addEventListener('resize', this.onResize);
    this.place();
  }

  /** La ventanilla avisa de lo que hace el jugador: 'opened' (tipo de papel), 'page' (artículo), 'inspect' (par comparado)… */
  signal(kind: string, data?: string): void {
    if (kind === 'opened' && data) this.ctx.opened.add(data);
    if (kind === 'page' && data) this.ctx.pages.add(data);
    if (kind === 'inspect' && data) this.ctx.inspected.add(data);
    this.place();
  }

  /** Recolocar (y comprobar si el paso ya está hecho) tras cada redibujado. */
  place(): void {
    let step = STEPS[this.i];
    while (step?.done?.(this.ctx)) { this.i++; step = STEPS[this.i]; }
    if (!step) return this.end();
    const el = step.target ? this.scope.querySelector<HTMLElement>(step.target) : null;
    const r = el?.getBoundingClientRect();
    const pad = 6;
    const spot = r ? `<div class="tut__spot" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px"></div>` : '<div class="tut__spot tut__spot--none"></div>';
    // Paco habla desde una esquina que no tape la zona señalada
    const W = 380;
    const left = !r || r.left + r.width / 2 > window.innerWidth / 2 ? 16 : window.innerWidth - W - 16;
    const top = !r ? window.innerHeight / 2 - 120 : r.top > window.innerHeight / 2 ? 60 : window.innerHeight - 250;
    const fresh = this.shownStep !== this.i;
    this.shownStep = this.i;
    this.layer.innerHTML = `
      ${step.done ? '' : '<div class="tut__block"></div>'}
      ${spot}
      <div class="tut__box tut__box--paco ${fresh ? 'fresh' : ''}" style="left:${left}px;top:${top}px;width:${W}px">
        <div class="tut__face">${portraitSVG(PACO)}</div>
        <div class="tut__talk">
          <div class="tut__who">Paco <small>· ventanilla 3 (q.e.p.d.)</small><span class="tut__step">${this.i + 1}/${STEPS.length}</span></div>
          <p>${esc(step.text(this.ctx))}</p>
          <div class="tut__btns">
            <button type="button" class="tut__skip" data-tut="skip">Ya sé, Paco (saltar)</button>
            ${step.done ? '<span class="tut__wait">Hazlo tú ↖</span>' : `<button type="button" class="tut__next" data-tut="next">${esc(step.button ?? 'Sigue')}</button>`}
          </div>
        </div>
      </div>`;
    // que el bocadillo quepa siempre entero en pantalla (antes el último se salía por abajo)
    const box = this.layer.querySelector<HTMLElement>('.tut__box');
    if (box) {
      const h = box.offsetHeight;
      const y = Math.max(12, Math.min(top, window.innerHeight - h - 12));
      box.style.top = `${y}px`;
    }
  }

  private next(): void {
    this.i++;
    if (this.i >= STEPS.length) return this.end();
    this.place();
  }

  end(): void {
    markDone();
    window.removeEventListener('resize', this.onResize);
    this.layer.remove();
    this.onEnd();
  }
}
