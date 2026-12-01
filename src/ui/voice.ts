// Voces de la gente con la síntesis de voz del navegador (en español si la hay).
// Cada persona tiene su tono y velocidad; se puede apagar (tecla V).
import type { Applicant } from '../engine/types';
import { voicePitch } from './sfx';

const KEY = 'decreto-de-manana.voices.v1';
let enabled = (() => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } })();
const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
/** Está hablando alguien de la cola (se le puede cortar). */
let ambientOn = false;

const FEMALE = /helena|laura|elvira|sabina|monica|mónica|paulina|lucia|lucía|dalia|elena|conchita|female|mujer|ximena|triana|irene|abril|esperanza|zira|hazel|susan|hortense|julie|denise|huihui|yaoyao|xiaoxiao|hoda|salma|zariyah|irina|ekaterina|svetlana|heera|kalpana|andreea|alina|polina|elsa|aria|libby|sonia|maisie/i;
const MALE = /pablo|raul|raúl|alvaro|álvaro|jorge|diego|enrique|male|hombre|dario|darío|arnau|gonzalo|tomas|tomás|david|mark|george|ryan|thomas|paul|henri|claude|kangkang|yunyang|naayf|hamed|pavel|dmitry|ostap|ravi|prabhat|andrei|emil|guy|alfie/i;

function spanishVoices(): SpeechSynthesisVoice[] {
  const all = synth?.getVoices() ?? [];
  const es = all.filter((v) => v.lang.toLowerCase().startsWith('es'));
  // primero las de España, luego el resto del español
  return [...es.filter((v) => /es-es/i.test(v.lang)), ...es.filter((v) => !/es-es/i.test(v.lang))];
}

/** Voz con acento: la de su idioma leyendo en castellano (si el sistema la tiene). */
function accentVoice(a: Applicant): SpeechSynthesisVoice | undefined {
  const all = synth?.getVoices() ?? [];
  const want = a.voice === 'm' ? MALE : FEMALE;
  for (const pref of a.accent ?? []) {
    const vs = all.filter((v) => v.lang.toLowerCase().startsWith(pref.toLowerCase()));
    if (vs.length) return vs.find((v) => want.test(v.name)) ?? vs[voicePitch(a.id) % vs.length];
  }
  return undefined;
}

function voiceFor(a: Applicant): SpeechSynthesisVoice | undefined {
  const acc = accentVoice(a);
  if (acc) return acc;
  const vs = spanishVoices();
  if (!vs.length) return undefined;
  const want = a.voice === 'm' ? MALE : FEMALE;
  const matching = vs.filter((v) => want.test(v.name));
  const pool = matching.length ? matching : vs;
  return pool[voicePitch(a.id) % pool.length];
}

export const voices = {
  available: () => !!synth,
  isOn: () => enabled && !!synth,
  toggle(): boolean {
    enabled = !enabled;
    try { localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch { /* sin almacenamiento */ }
    if (!enabled) synth?.cancel();
    return enabled;
  },
  /** Dice una frase con la voz de la persona (se encola tras las anteriores). `volume` 0–1. */
  say(text: string, a: Applicant, volume = 0.55, ambient = false): void {
    if (!enabled || !synth) return;
    // lo de la ventanilla manda: si está hablando alguien de la cola, se le corta
    if (!ambient && ambientOn) { synth.cancel(); ambientOn = false; }
    const u = new SpeechSynthesisUtterance(text.replace(/[«»]/g, ''));
    u.lang = 'es-ES';
    const v = voiceFor(a);
    if (v) { u.voice = v; u.lang = v.lang; }
    const p = voicePitch(a.id);
    // tono 0.75–1.35 según la persona; las voces masculinas un poco más graves
    u.pitch = Math.min(1.6, Math.max(0.6, (p - 170) / 230 + (a.voice === 'm' ? 0.7 : 0.95)));
    u.rate = 1.02 + ((p % 5) - 2) * 0.04;
    u.volume = volume;
    if (ambient) { ambientOn = true; u.onend = u.onerror = () => { ambientOn = false; }; }
    synth.speak(u);
  },
  stop(): void { synth?.cancel(); },
  /** Diálogo de la cola: cada frase con su voz, una detrás de otra (solo si no habla nadie). */
  dialog(lines: { text: string; a: Applicant }[], volume: number): void {
    if (!enabled || !synth || synth.speaking || synth.pending) return;
    for (const l of lines) this.say(l.text, l.a, volume, true);
  },
  /** Murmullo de la cola: solo si nadie está hablando en la ventanilla; más bajo cuanto más lejos. */
  ambient(text: string, a: Applicant, volume: number): void {
    if (!enabled || !synth || synth.speaking || synth.pending) return;
    this.say(text, a, volume, true);
  },
};

// algunos navegadores cargan las voces tarde
synth?.addEventListener?.('voiceschanged', () => undefined);
