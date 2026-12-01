// Musiquita de fondo sintetizada (sin ficheros): hilo musical de oficina en la
// ventanilla, algo más tranquilo por la mañana y triste por la noche en casa.
// Se programa por adelantado con el reloj de WebAudio (no tartamudea).
import { audioOut } from './sfx';

const KEY = 'decreto-de-manana.music.v1';
let wanted = (() => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } })();

export type Mood = 'oficina' | 'calle' | 'casa';

interface Song { bpm: number; chords: number[][]; bass: number[]; lead: number[]; wave: OscillatorType; swing: number }

// notas MIDI; cada acorde dura un compás de 4 tiempos
const SONGS: Record<Mood, Song> = {
  // muzak de ascensor de funcionario, con su punto de bossa triste
  oficina: { bpm: 96, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]], bass: [45, 41, 36, 43], lead: [69, 72, 74, 76, 79, 81], wave: 'triangle', swing: 0.12 },
  calle: { bpm: 80, chords: [[50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 55, 58], [53, 57, 60, 64]], bass: [38, 43, 36, 41], lead: [62, 65, 67, 69, 72], wave: 'sine', swing: 0.08 },
  casa: { bpm: 64, chords: [[57, 60, 64], [52, 55, 59], [53, 57, 60], [52, 56, 59]], bass: [45, 40, 41, 40], lead: [64, 67, 69, 71, 72], wave: 'sine', swing: 0 },
};

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

let timer = 0;
let mood: Mood | null = null;
let bus: GainNode | null = null;
let nextTime = 0;
let step = 0;

function note(ctx: AudioContext, out: AudioNode, midi: number, t: number, dur: number, gain: number, wave: OscillatorType, cutoff = 2400): void {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = cutoff;
  o.type = wave;
  o.frequency.setValueAtTime(hz(midi), t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** Programa los próximos compases (corchea a corchea). */
function schedule(): void {
  const a = audioOut();
  if (!a || !mood || !bus) return;
  const { ctx } = a;
  const song = SONGS[mood];
  const eighth = 60 / song.bpm / 2;
  while (nextTime < ctx.currentTime + 0.4) {
    const bar = Math.floor(step / 8) % song.chords.length;
    const k = step % 8;
    const chord = song.chords[bar];
    const t = nextTime + (k % 2 ? song.swing * eighth : 0);
    // bajo en el 1 y el 3
    if (k === 0 || k === 4) note(ctx, bus, song.bass[bar] + (k === 4 && mood === 'oficina' ? 7 : 0), t, eighth * 3.6, 0.32, 'sine', 600);
    // arpegio suave
    if (mood !== 'casa' || k % 2 === 0) note(ctx, bus, chord[(k * (mood === 'casa' ? 1 : 3)) % chord.length] + 12, t, eighth * 1.6, 0.09, song.wave, 1800);
    // acorde de colchón al empezar el compás
    if (k === 0) for (const n of chord) note(ctx, bus, n, t, eighth * 7.5, 0.035, 'sine', 900);
    // melodía a ratos, pentatónica, más rara cuanto más avanza la canción
    if ((k === 2 || k === 5 || k === 7) && Math.random() < (mood === 'casa' ? 0.35 : 0.45)) {
      note(ctx, bus, song.lead[Math.floor(Math.random() * song.lead.length)], t, eighth * (mood === 'casa' ? 3 : 1.8), 0.07, mood === 'oficina' ? 'square' : 'triangle', 1400);
    }
    // escobilla de batería en la oficina
    if (mood === 'oficina' && k % 2 === 1) hat(ctx, bus, t);
    nextTime += eighth;
    step++;
  }
}

function hat(ctx: AudioContext, out: AudioNode, t: number): void {
  const len = Math.floor(ctx.sampleRate * 0.05);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = 7000;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  src.connect(f).connect(g).connect(out);
  src.start(t);
}

export const music = {
  isOn: () => wanted,
  /** Pone la canción de cada pantalla (si la música está activada y hay audio). */
  play(m: Mood): void {
    if (!wanted) return;
    const a = audioOut();
    if (!a) return;
    if (mood === m && timer) return;
    this.stop();
    mood = m;
    bus = a.ctx.createGain();
    bus.gain.setValueAtTime(0.0001, a.ctx.currentTime);
    bus.gain.exponentialRampToValueAtTime(0.55, a.ctx.currentTime + 2);
    bus.connect(a.out);
    nextTime = a.ctx.currentTime + 0.1;
    step = 0;
    timer = window.setInterval(schedule, 120);
  },
  stop(): void {
    clearInterval(timer);
    timer = 0;
    const a = audioOut();
    if (bus && a) {
      const b = bus;
      b.gain.cancelScheduledValues(a.ctx.currentTime);
      b.gain.setValueAtTime(b.gain.value, a.ctx.currentTime);
      b.gain.linearRampToValueAtTime(0, a.ctx.currentTime + 0.6);
      setTimeout(() => b.disconnect(), 800);
    }
    bus = null;
    mood = null;
  },
  toggle(current: Mood): boolean {
    wanted = !wanted;
    try { localStorage.setItem(KEY, wanted ? 'on' : 'off'); } catch { /* sin almacenamiento */ }
    if (wanted) this.play(current); else this.stop();
    return wanted;
  },
};
