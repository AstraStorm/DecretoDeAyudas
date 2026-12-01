// Voces de la gente con la síntesis de voz del navegador (en español si la hay).
// Cada persona tiene su tono y velocidad; se puede apagar (tecla V).
import type { Applicant } from '../engine/types';
import { voicePitch } from './sfx';

const KEY = 'decreto-de-manana.voices.v1';
let enabled = (() => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } })();
const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
/** Está hablando alguien de la cola (se le puede cortar). */
let ambientOn = false;
/** Ritmo y volumen generales (las voces del sistema son lentas y altas de serie). */
const rateScale = 1;
const volumeScale = 0.8;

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

/** Número estable por persona (más disperso que el tono de los pitidos). */
function hash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function voiceFor(a: Applicant): SpeechSynthesisVoice | undefined {
  const acc = accentVoice(a);
  if (acc) return acc;
  const vs = spanishVoices();
  if (!vs.length) return undefined;
  // todas las voces en español del sistema (de España, México, EE. UU.…), del sexo que toca si las hay
  const want = a.voice === 'm' ? MALE : FEMALE;
  const other = a.voice === 'm' ? FEMALE : MALE;
  const matching = vs.filter((v) => want.test(v.name));
  const neutral = vs.filter((v) => !want.test(v.name) && !other.test(v.name));
  const pool = matching.length ? [...matching, ...neutral] : vs;
  return pool[hash(a.id) % pool.length];
}

const QUEUE_TTS = false;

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
    // cada persona, su tono y su prisa: graves y agudas bien separadas, y todas hablan con ritmo
    const h = hash(a.id);
    const tone = ((h >>> 8) % 1000) / 1000;
    u.pitch = a.voice === 'm' ? 0.55 + tone * 0.6 : 0.9 + tone * 0.75;
    u.rate = Math.min(1.75, (1.22 + (((h >>> 18) % 1000) / 1000) * 0.33) * rateScale);
    u.volume = volume * volumeScale;
    if (ambient) { ambientOn = true; u.onend = u.onerror = () => { ambientOn = false; }; }
    synth.speak(u);
  },
  stop(): void { synth?.cancel(); },
  /** Diálogo de la cola: cada frase con su voz, una detrás de otra (solo si no habla nadie). */
  dialog(lines: { text: string; a: Applicant }[], volume: number): void {
    // la cola ya no habla con voz sintética: solo murmura (pitidos); se oía todo el rato
    if (!QUEUE_TTS || !enabled || !synth || synth.speaking || synth.pending) return;
    for (const l of lines) this.say(l.text, l.a, volume, true);
  },
  /** Murmullo de la cola: solo si nadie está hablando en la ventanilla; más bajo cuanto más lejos. */
  ambient(text: string, a: Applicant, volume: number): void {
    if (!QUEUE_TTS || !enabled || !synth || synth.speaking || synth.pending) return;
    this.say(text, a, volume, true);
  },
};

// algunos navegadores cargan las voces tarde
synth?.addEventListener?.('voiceschanged', () => undefined);
