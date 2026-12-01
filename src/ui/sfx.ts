// Sonido sintetizado con WebAudio (sin ficheros): sello, papeles, voces
// murmuradas, timbre de turno, monedas y el zumbido del fluorescente.
const KEY = 'decreto-de-manana.sound.v1';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let hum: { stop: () => void } | null = null;
let muted = (() => { try { return localStorage.getItem(KEY) === 'off'; } catch { return false; } })();

function ac(): AudioContext | null {
  if (muted) return null;
  if (!ctx) {
    try { ctx = new AudioContext(); } catch { return null; }
    const comp = ctx.createDynamicsCompressor();
    comp.connect(ctx.destination);
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(comp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function env(g: GainNode, t: number, peak: number, attack: number, dur: number): void {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; gain?: number; to?: number; delay?: number; attack?: number } = {}): void {
  const c = ac();
  if (!c || !master) return;
  const t = c.currentTime + (opts.delay ?? 0);
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = opts.type ?? 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
  env(g, t, opts.gain ?? 0.2, opts.attack ?? 0.005, dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(dur: number, opts: { filter?: BiquadFilterType; freq?: number; to?: number; q?: number; gain?: number; delay?: number; attack?: number } = {}): void {
  const c = ac();
  if (!c || !master || !noiseBuf) return;
  const t = c.currentTime + (opts.delay ?? 0);
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = c.createBiquadFilter();
  f.type = opts.filter ?? 'bandpass';
  f.frequency.setValueAtTime(opts.freq ?? 2000, t);
  if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
  f.Q.value = opts.q ?? 0.8;
  const g = c.createGain();
  env(g, t, opts.gain ?? 0.3, opts.attack ?? 0.004, dur);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.05);
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Contexto y salida de audio (para la música). Null si está silenciado o no hay audio. */
export function audioOut(): { ctx: AudioContext; out: GainNode } | null {
  const c = ac();
  return c && master ? { ctx: c, out: master } : null;
}

export const sfx = {
  /** Golpe del sello: madera, tinta y mesa. */
  stamp(): void {
    tone(110, 0.22, { to: 42, gain: 0.9, type: 'sine' });
    noise(0.12, { filter: 'lowpass', freq: 1100, gain: 0.8 });
    noise(0.03, { filter: 'highpass', freq: 3500, gain: 0.35 });
    noise(0.25, { filter: 'bandpass', freq: 300, q: 2, gain: 0.25, delay: 0.02 });
  },
  /** Coger el sello del soporte. */
  lift(): void {
    tone(320, 0.07, { to: 520, type: 'triangle', gain: 0.12 });
    noise(0.05, { filter: 'highpass', freq: 2500, gain: 0.12 });
  },
  /** Papel que se mueve o se despliega. */
  paper(): void {
    noise(rnd(0.12, 0.2), { filter: 'bandpass', freq: rnd(1800, 3200), to: rnd(900, 1400), q: 0.6, gain: 0.22, attack: 0.02 });
  },
  /** Papel que cae en la mesa. */
  tap(): void {
    noise(0.06, { filter: 'lowpass', freq: 700, gain: 0.25 });
  },
  /** Papel que entra por la ranura. */
  slide(): void {
    noise(0.38, { filter: 'bandpass', freq: 700, to: 3200, q: 0.9, gain: 0.3, attack: 0.05 });
    noise(0.06, { filter: 'lowpass', freq: 600, gain: 0.3, delay: 0.38 });
  },
  click(): void {
    tone(1700, 0.025, { type: 'square', gain: 0.05 });
    noise(0.02, { filter: 'highpass', freq: 4000, gain: 0.1 });
  },
  /** Botón gordo de resolución. */
  thunk(): void {
    tone(220, 0.08, { to: 140, type: 'triangle', gain: 0.25 });
    noise(0.04, { filter: 'lowpass', freq: 1500, gain: 0.2 });
  },
  /** Clip: adjuntar un artículo. */
  clip(): void {
    tone(2600, 0.04, { to: 1900, type: 'triangle', gain: 0.12 });
    tone(3400, 0.03, { type: 'triangle', gain: 0.08, delay: 0.05 });
  },
  /** Pasar página del libro. */
  flip(): void {
    noise(0.22, { filter: 'bandpass', freq: 4000, to: 1200, q: 0.5, gain: 0.2, attack: 0.03 });
  },
  /** Voz murmurada: una sílaba. */
  blip(pitch: number, gain = 0.07): void {
    tone(pitch * rnd(0.88, 1.15), 0.055, { type: 'triangle', gain, attack: 0.008 });
  },
  /** Máquina de escribir (lo que dice usted). */
  type(): void {
    noise(0.018, { filter: 'highpass', freq: rnd(2500, 4500), gain: 0.09 });
  },
  /** Timbre del turno. */
  ding(): void {
    tone(1318, 1.1, { gain: 0.16 });
    tone(988, 1.4, { gain: 0.14, delay: 0.16 });
  },
  /** Pasos por el pasillo. */
  steps(n = 4, gap = 0.17): void {
    for (let i = 0; i < n; i++) noise(0.07, { filter: 'lowpass', freq: 380, gain: 0.32 - i * 0.04, delay: i * gap });
  },
  /** El sello se desbloquea. */
  unlock(): void {
    tone(660, 0.06, { type: 'square', gain: 0.07 });
    tone(990, 0.12, { type: 'square', gain: 0.07, delay: 0.07 });
    noise(0.04, { filter: 'highpass', freq: 3000, gain: 0.15, delay: 0.07 });
  },
  coin(): void {
    tone(988, 0.08, { type: 'square', gain: 0.07 });
    tone(1319, 0.3, { type: 'square', gain: 0.07, delay: 0.07 });
  },
  /** Dinero que se va. */
  loss(): void {
    tone(330, 0.18, { to: 200, type: 'triangle', gain: 0.12 });
  },
  buzz(): void {
    tone(98, 0.32, { type: 'sawtooth', gain: 0.12 });
    tone(104, 0.32, { type: 'sawtooth', gain: 0.1 });
  },
  good(): void {
    [523, 659, 784].forEach((f, i) => tone(f, 0.18, { type: 'triangle', gain: 0.1, delay: i * 0.07 }));
  },
  /** Chasquido del fluorescente al apagarse un instante. */
  zap(): void {
    tone(100, 0.25, { type: 'sine', gain: 0.05, attack: 0.02 });
    tone(200, 0.2, { type: 'sine', gain: 0.02, attack: 0.02 });
  },
  /** Impresora matricial escupiendo un burofax. */
  printer(): void {
    for (let i = 0; i < 14; i++) noise(0.035, { filter: 'bandpass', freq: 2200 + (i % 3) * 400, q: 3, gain: 0.16, delay: i * 0.075 });
    noise(0.25, { filter: 'bandpass', freq: 900, to: 2600, q: 0.8, gain: 0.18, delay: 1.1 });
  },
  /** Chincheta clavando un dibujo en la pared. */
  pin(): void {
    tone(1900, 0.03, { type: 'triangle', gain: 0.1 });
    noise(0.04, { filter: 'lowpass', freq: 900, gain: 0.2, delay: 0.02 });
  },
  /** Discrepancia encontrada: doble pitido de alarma. */
  alarm(): void {
    tone(880, 0.09, { type: 'square', gain: 0.07 });
    tone(660, 0.14, { type: 'square', gain: 0.07, delay: 0.11 });
  },
  /** Tortas en la cola. */
  brawl(): void {
    for (let i = 0; i < 9; i++) {
      noise(0.07, { filter: 'lowpass', freq: 500 + Math.random() * 500, gain: 0.35, delay: i * 0.33 + Math.random() * 0.1 });
      if (i % 3 === 0) tone(160 + Math.random() * 80, 0.1, { type: 'square', gain: 0.05, to: 90, delay: i * 0.33 });
    }
  },
  /** Rejas de hierro que caen de golpe. */
  clang(): void {
    noise(0.35, { filter: 'bandpass', freq: 1400, to: 600, q: 2, gain: 0.45 });
    [220, 331, 467, 612].forEach((f, i) => tone(f, 0.9, { type: 'triangle', gain: 0.06, delay: i * 0.01 }));
    noise(0.12, { filter: 'lowpass', freq: 300, gain: 0.6, delay: 0.02 });
  },
  /** Sirena de la Policía a lo lejos. */
  siren(): void {
    for (let i = 0; i < 4; i++) tone(700, 0.35, { type: 'sawtooth', gain: 0.03, to: 980, delay: i * 0.7 }), tone(980, 0.35, { type: 'sawtooth', gain: 0.03, to: 700, delay: i * 0.7 + 0.35 });
  },
  /** Móvil sonando (politono). */
  ring(): void {
    for (let i = 0; i < 6; i++) tone([1318, 1568, 1760, 1568][i % 4], 0.1, { type: 'square', gain: 0.035, delay: i * 0.13 });
  },
  /** Teléfono fijo de la mesa. */
  phone(): void {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 10; i++) tone(i % 2 ? 440 : 480, 0.04, { type: 'square', gain: 0.04, delay: k * 0.9 + i * 0.045 });
  },
  /** Aleteo de paloma. */
  flap(): void {
    for (let i = 0; i < 8; i++) noise(0.05, { filter: 'bandpass', freq: 900 + Math.random() * 400, gain: 0.25, delay: i * 0.09 });
  },
  /** Gota que cae. */
  drip(): void {
    tone(1200, 0.08, { type: 'sine', gain: 0.08, to: 2400 });
  },
  /** Flash de cámara. */
  flash(): void {
    tone(3000, 0.05, { type: 'sine', gain: 0.03, to: 6000 });
    noise(0.05, { filter: 'highpass', freq: 4000, gain: 0.15, delay: 0.05 });
  },
  /** Sollozo (muy bajito). */
  sob(): void {
    for (let i = 0; i < 3; i++) noise(0.18, { filter: 'bandpass', freq: 500 + i * 60, gain: 0.08, delay: i * 0.3, attack: 0.05 });
  },
  /** Golpe contra el cristal. */
  bang(): void {
    noise(0.12, { filter: 'lowpass', freq: 600, gain: 0.55 });
    tone(140, 0.15, { type: 'sine', gain: 0.12, to: 70 });
  },
  /** Cristal que se raja (ladrillo). */
  glass(): void {
    noise(0.5, { filter: 'highpass', freq: 2500, gain: 0.5 });
    for (let i = 0; i < 8; i++) tone(2000 + Math.random() * 3000, 0.08, { type: 'triangle', gain: 0.05, delay: 0.05 + i * 0.04 });
    noise(0.15, { filter: 'lowpass', freq: 400, gain: 0.5 });
  },
  tick(): void {
    tone(2200, 0.012, { type: 'square', gain: 0.03 });
  },
  /** Fluorescentes encendiéndose. */
  lightsOn(): void {
    [0, 0.12, 0.2, 0.5].forEach((d) => { noise(0.04, { filter: 'highpass', freq: 5000, gain: 0.2, delay: d }); tone(100, 0.05, { type: 'square', gain: 0.05, delay: d }); });
    this.startHum();
  },
  /** Zumbido continuo de la oficina, casi inaudible. */
  startHum(): void {
    const c = ac();
    if (!c || !master || hum) return;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.018, c.currentTime + 1.5);
    const oscs = [100, 200, 300].map((f, i) => {
      const o = c.createOscillator();
      o.frequency.value = f;
      const og = c.createGain();
      og.gain.value = [1, 0.35, 0.15][i];
      o.connect(og).connect(g);
      o.start();
      return o;
    });
    g.connect(master);
    hum = { stop: () => { g.gain.linearRampToValueAtTime(0, c.currentTime + 0.3); oscs.forEach((o) => o.stop(c.currentTime + 0.35)); } };
  },
  stopHum(): void {
    hum?.stop();
    hum = null;
  },
  isMuted: () => muted,
  toggleMute(): boolean {
    muted = !muted;
    try { localStorage.setItem(KEY, muted ? 'off' : 'on'); } catch { /* sin almacenamiento */ }
    if (muted) { hum?.stop(); hum = null; }
    return muted;
  },
};

/** Tono de voz estable por persona. */
export function voicePitch(id: string): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return 170 + (h % 9) * 28;
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
