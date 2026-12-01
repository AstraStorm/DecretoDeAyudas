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
  { target: null, title: 'Ventanilla 4', text: 'Hoy decide quién cobra 200 € de ayuda al alquiler. El reglamento cambia cada mañana; usted, no. Le enseñamos lo básico en un minuto.', button: 'Empezar' },
  { target: '.next-btn', title: 'Llamar a la cola', text: 'Pulse «Siguiente» para llamar a la primera persona.', wait: 'called' },
  { target: '.window', title: 'La garita', text: 'Aquí tiene a la persona solicitante. Lo que dice aparece debajo, en el diálogo.' },
  { target: '.tray', title: 'La bandeja', text: 'Sus papeles van llegando a la bandeja. Púlselos para abrirlos en la mesa y arrástrelos para ordenarlos. Mire fechas, ingresos, lugar de nacimiento y dirección.' },
  { target: '.questions', title: 'Una sola pregunta', text: 'Puede hacer UNA pregunta por expediente. A veces la respuesta trae un documento nuevo; a veces, solo su versión de los hechos.' },
  { target: '.book', title: 'El libro de decretos', text: 'Lo importante de cada artículo va en negrita y lo nuevo del día lleva la etiqueta NUEVO HOY. Las pestañas abren decretos anteriores. Pulse «Adjuntar» (o arrastre el artículo) para citarlo.' },
  { target: '.verdicts', title: 'La resolución', text: 'SÍ: cite los requisitos que se cumplen. NO: al menos un motivo válido. SÍ PROVISIONAL: artículo de urgencia, documento que falta y su única firma personal del día.' },
  { target: '.stampbox', title: 'El sello', text: 'Está bloqueado hasta que el expediente esté completo. Cuando se desbloquee, cójalo con un clic y estámpelo sobre la hoja del expediente. Es definitivo.' },
  { target: '.topbar', title: 'Y al final del día…', text: 'Arriba tiene el decreto vigente, su firma del día y la cola. Al cerrar, la auditoría le dirá qué artículo correspondía. Jefatura le paga una prima por cada NO bien fundamentado (más si la persona nació fuera). Por la noche, en casa, verá si le llega para su propio alquiler.', button: 'A trabajar' },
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
