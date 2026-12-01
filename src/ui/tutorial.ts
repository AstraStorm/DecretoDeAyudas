// Tutorial guiado la primera vez que se abre la ventanilla. Ilumina una zona
// de la pantalla, explica qué hace y espera a que el jugador pulse «Siguiente»
// (o a que haga la acción pedida).
import { esc } from './paper';

const KEY = 'decreto-de-manana.tutorial.v1';

export type TutorialSignal = 'called' | 'stamped';

interface Step {
  target: string | null;
  title: string;
  text: string;
  /** Si existe, el paso avanza al ocurrir esa acción (sin botón «Siguiente»). */
  wait?: TutorialSignal;
  button?: string;
}

const STEPS: Step[] = [
  { target: null, title: 'Ventanilla 4', text: 'Hoy decide quién cobra 200 € de ayuda al alquiler. Cada mañana el Gobierno cambia las reglas: hoy solo cobran los españoles. Le enseñamos lo básico en un minuto.', button: 'Empezar' },
  { target: '.next-btn', title: 'Llamar a la cola', text: 'Pulse «Siguiente» para llamar a la primera persona de la cola del pasillo.', wait: 'called' },
  { target: '.window', title: 'La garita', text: 'Aquí tiene a la persona. Habla (puede apagar las voces con 🗣 o la tecla V) y le pasa los papeles por la ranura.' },
  { target: '.desk', title: 'Los papeles', text: 'Caen en la mesa: los que brillan con «ABRIR» aún no los ha mirado. Ábralos con un clic y arrástrelos para compararlos. Hoy basta con dos: identidad e ingresos.' },
  { target: '.questions', title: 'Una sola pregunta', text: 'Puede hacer UNA pregunta por expediente. A veces trae un documento nuevo; a veces, solo una excusa.' },
  { target: '.book', title: 'El libro de decretos', text: 'Pase páginas con las flechas o los números: un artículo por página. Pulse «Adjuntar» (o arrastre el artículo) para citarlo. La última página es la guía para cazar papeles falsos.' },
  { target: '.verdicts', title: 'La resolución', text: 'SÍ: cite los requisitos que se cumplen. NO: al menos un motivo válido. SÍ PROVISIONAL (días con desahucios): artículo de urgencia, documento que falta y su única firma del día.' },
  { target: '.stampbox', title: 'El sello', text: 'Se desbloquea cuando el expediente está completo. Cójalo y estámpelo en la hoja. Si alguien le deja un sobre con dinero, antes tendrá que quedárselo o devolverlo.' },
  { target: '.printer', title: 'La impresora de Auditoría', text: 'Si se equivoca, imprime un burofax al momento. El primero del día es un aviso; los siguientes son multas que le quitan de su sueldo. Por la noche, en casa, verá si le llega para su alquiler.', button: 'A trabajar' },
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

  constructor(private readonly scope: HTMLElement, private readonly onEnd: () => void) {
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

  /** Avisa de una acción del jugador; avanza si el paso actual la esperaba. */
  signal(sig: TutorialSignal): void {
    if (STEPS[this.i]?.wait === sig) this.next();
  }

  /** Recolocar tras cada redibujado de la ventanilla. */
  place(): void {
    const step = STEPS[this.i];
    if (!step) return this.end();
    const el = step.target ? this.scope.querySelector<HTMLElement>(step.target) : null;
    const r = el?.getBoundingClientRect();
    const pad = 6;
    const spot = r ? `<div class="tut__spot" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px"></div>` : '<div class="tut__spot tut__spot--none"></div>';
    // bocadillo a la derecha o a la izquierda de la zona, dentro de la pantalla
    const W = 340;
    let left = window.innerWidth / 2 - W / 2, top = window.innerHeight / 2 - 110;
    if (r) {
      left = r.left + r.width / 2 < window.innerWidth / 2 ? r.right + 18 : r.left - W - 18;
      if (left < 12 || left + W > window.innerWidth - 12) left = Math.min(window.innerWidth - W - 12, Math.max(12, r.left));
      top = Math.min(window.innerHeight - 230, Math.max(12, r.top));
      if (left === Math.max(12, r.left) && r.height > window.innerHeight * 0.5) top = Math.max(12, r.top + 40);
    }
    this.layer.innerHTML = `
      ${step.wait ? '' : '<div class="tut__block"></div>'}
      ${spot}
      <div class="tut__box" style="left:${left}px;top:${top}px;width:${W}px">
        <div class="tut__step">${this.i + 1}/${STEPS.length}</div>
        <h3>${esc(step.title)}</h3>
        <p>${esc(step.text)}</p>
        <div class="tut__btns">
          <button type="button" class="tut__skip" data-tut="skip">Saltar tutorial</button>
          ${step.wait ? '<span class="tut__wait">Hágalo ahora ↖</span>' : `<button type="button" class="tut__next" data-tut="next">${esc(step.button ?? 'Siguiente')}</button>`}
        </div>
      </div>`;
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
