// Efectos de impacto: salpicaduras de tinta, sacudidas, contadores que suben
// y texto que se escribe solo.
import { reducedMotion, sfx } from './sfx';

/** Gotas de tinta y polvo saliendo del punto donde cae el sello. */
export function inkBurst(x: number, y: number, color: string): void {
  if (reducedMotion()) return;
  const host = document.createElement('div');
  host.className = 'burst';
  host.style.left = `${x}px`;
  host.style.top = `${y}px`;
  host.style.setProperty('--ink', color);
  let html = '<i class="burst__ring"></i>';
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2 + Math.random() * 0.4;
    const d = 50 + Math.random() * 110;
    const s = 4 + Math.random() * 9;
    html += `<i class="burst__drop" style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d * 0.7).toFixed(0)}px;--s:${s.toFixed(1)}px;animation-delay:${(Math.random() * 0.04).toFixed(3)}s"></i>`;
  }
  for (let i = 0; i < 10; i++) {
    html += `<i class="burst__dust" style="--dx:${(Math.random() * 160 - 80).toFixed(0)}px;--dy:${(-20 - Math.random() * 50).toFixed(0)}px"></i>`;
  }
  host.innerHTML = html;
  document.body.append(host);
  setTimeout(() => host.remove(), 900);
}

/** Sacude un elemento (impacto). */
export function shake(el: Element | null, cls = 'shake'): void {
  if (!el || reducedMotion()) return;
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}

/** Sube un número de 0 (o `from`) a `to`. */
export function countUp(el: HTMLElement, to: number, opts: { from?: number; ms?: number; delay?: number; suffix?: string; tick?: boolean } = {}): void {
  const from = opts.from ?? 0, ms = opts.ms ?? 700, suffix = opts.suffix ?? '';
  if (reducedMotion()) { el.textContent = `${to}${suffix}`; return; }
  el.textContent = `${from}${suffix}`;
  setTimeout(() => {
    const t0 = performance.now();
    let last = from;
    const step = (now: number) => {
      if (!el.isConnected) return;
      const k = Math.min(1, (now - t0) / ms);
      const v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (v !== last && opts.tick) sfx.tick();
      last = v;
      el.textContent = `${v}${suffix}`;
      if (k < 1) requestAnimationFrame(step);
      else { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    };
    requestAnimationFrame(step);
  }, opts.delay ?? 0);
}

/** Escribe el texto del elemento letra a letra; `onChar` suena por sílabas. */
export function typewrite(el: HTMLElement, delayMs: number, durMs: number, onChar?: (i: number, ch: string) => void): void {
  const text = el.textContent ?? '';
  if (reducedMotion() || !text) return;
  el.textContent = '';
  const ghost = document.createElement('span');
  ghost.className = 'tw-ghost';
  ghost.textContent = text; // reserva el hueco para que el diálogo no salte
  el.append(ghost);
  const shown = document.createTextNode('');
  el.prepend(shown);
  const per = Math.max(6, Math.min(32, durMs / text.length));
  setTimeout(() => {
    let i = 0;
    const id = setInterval(() => {
      // si se ha cortado (texto completo puesto a mano), se deja de escribir y de sonar
      if (!el.isConnected || !ghost.isConnected) return clearInterval(id);
      i++;
      shown.data = text.slice(0, i);
      ghost.textContent = text.slice(i);
      onChar?.(i, text[i - 1]);
      if (i >= text.length) { clearInterval(id); ghost.remove(); }
    }, per);
  }, delayMs);
}
