/** Audio de la promo, generado 100 % con el DSP de VOCALWAR (sin samples ni servicios externos).
 *  Música sintética en La menor + la MISMA melodía desafinada (antes) y corregida con AutoTune (después). */
import { writeFileSync } from 'node:fs';
import { synthVoice, renderVocal, DEFAULT_SETTINGS, DEFAULT_REVERB, encodeWav, detectPitch, planCorrection, hzToMidi } from '@vocalwar/dsp';

const SR = 44100, BPM = 100, BEAT = 60 / BPM, BAR = BEAT * 4, TOTAL = BAR * 11; // 26.4 s
const N = Math.ceil(TOTAL * SR), L = new Float32Array(N), R = new Float32Array(N);
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const add = (t: number, s: Float32Array, g = 1, pan = 0) => {
  const i0 = Math.round(t * SR);
  for (let i = 0; i < s.length && i0 + i < N; i++) { L[i0 + i] += s[i] * g * (1 - Math.max(0, pan)); R[i0 + i] += s[i] * g * (1 + Math.min(0, pan)); }
};
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

const kick = (() => { const n = Math.round(0.35 * SR), o = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = 45 + 110 * Math.exp(-t * 28); ph += (2 * Math.PI * f) / SR; o[i] = Math.sin(ph) * Math.exp(-t * 9); } return o; })();
const hat = (() => { const n = Math.round(0.06 * SR), o = new Float32Array(n); let p = 0;
  for (let i = 0; i < n; i++) { const x = rnd(); o[i] = (x - p) * Math.exp(-(i / SR) * 70) * 0.5; p = x; } return o; })();
const snare = (() => { const n = Math.round(0.2 * SR), o = new Float32Array(n); let p = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, x = rnd(); o[i] = ((x - p * 0.6) * 0.6 + Math.sin(2 * Math.PI * 190 * t) * 0.5) * Math.exp(-t * 20); p = x; } return o; })();
const tone = (m: number, dur: number, type: 'bass' | 'pad') => {
  const n = Math.round(dur * SR), o = new Float32Array(n), f = hz(m); let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, env = type === 'bass' ? Math.min(1, t * 200) * Math.exp(-t * 3.5) : Math.min(1, t * 6) * Math.min(1, (dur - t) * 6);
    const saw = 2 * ((f * t) % 1) - 1, sine = Math.sin(2 * Math.PI * f * t);
    const v = type === 'bass' ? sine * 0.8 + saw * 0.35 : (saw * 0.5 + Math.sin(2 * Math.PI * f * 1.004 * t) * 0.5);
    lp += (type === 'bass' ? 0.08 : 0.04) * (v - lp); o[i] = (type === 'bass' ? v * 0.5 + lp * 0.5 : lp) * env;
  } return o;
};
// Progresión Am - F - C - G (un compás cada una)
const chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], roots = [33, 29, 36, 31];
for (let bar = 0; bar < 11; bar++) {
  const t0 = bar * BAR, c = chords[bar % 4], r = roots[bar % 4];
  for (const m of c) add(t0, tone(m + 12, BAR, 'pad'), 0.07, (m % 3 - 1) * 0.4);
  if (bar >= 1) for (let k = 0; k < 8; k++) add(t0 + k * BEAT / 2, tone(r + (k % 4 === 3 ? 12 : 0), BEAT / 2, 'bass'), 0.5);
  for (let b = 0; b < 4; b++) {
    if (bar >= 1) add(t0 + b * BEAT, kick, 0.9);
    if (bar >= 3 && (b === 1 || b === 3)) add(t0 + b * BEAT, snare, 0.45);
  }
  if (bar >= 2) for (let k = 0; k < 8; k++) add(t0 + k * BEAT / 2, hat, k % 2 ? 0.4 : 0.22, k % 2 ? 0.3 : -0.3);
}
// Voz de demostración: la misma melodía, desafinada (+35, -30, +30, -35 cents) en La menor
const melody = [57, 60, 64, 62].map((m, i) => ({ midi: m, cents: [35, -30, 30, -35][i], seconds: 1.05 }));
const voice = synthVoice(melody, SR, 0.08);
const verb = { ...DEFAULT_REVERB, enabled: true, mix: 0.22, room: 0.55 };
const dry = renderVocal(voice, SR, { ...DEFAULT_SETTINGS, autotuneEnabled: false, reverb: verb });
const wet = renderVocal(voice, SR, { ...DEFAULT_SETTINGS, autotuneEnabled: true, autotune: { key: 9, scale: 'minor', retuneMs: 8, humanize: 0.15, formantSemitones: 0, amount: 1 }, reverb: verb });
const T_DRY = BAR * 2, T_WET = BAR * 4;
const duck = (t: number) => (t > T_DRY - 0.1 && t < T_WET + BAR ? 0.55 : 1);
for (let i = 0; i < N; i++) { const g = duck(i / SR); L[i] *= g; R[i] *= g; }
const putVoice = (t: number, v: { left: Float32Array; right: Float32Array }) => { const i0 = Math.round(t * SR); for (let i = 0; i < v.left.length && i0 + i < N; i++) { L[i0 + i] += v.left[i] * 1.1; R[i0 + i] += v.right[i] * 1.1; } };
putVoice(T_DRY, dry); putVoice(T_WET, wet);
// fundidos y normalización (-1.5 dBFS)
let pk = 0; for (let i = 0; i < N; i++) { const f = Math.min(1, i / (0.4 * SR), (N - i) / (1.2 * SR)); L[i] *= f; R[i] *= f; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
const g = 0.84 / pk; for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * g * 1.2) / 1.2 * 1.18; R[i] = Math.tanh(R[i] * g * 1.2) / 1.2 * 1.18; }
writeFileSync('assets/promo-audio.wav', encodeWav([L, R], SR, 16));

// Curvas de pitch REALES (detectadas y corregidas por el motor) para dibujarlas en el vídeo
const tr = detectPitch(voice, SR), plan = planCorrection(tr, { key: 9, scale: 'minor', retuneMs: 8, humanize: 0.15, formantSemitones: 0, amount: 1 });
const r2 = (a: Float32Array) => Array.from(a, (v) => (Number.isNaN(v) ? null : Math.round(v * 100) / 100));
writeFileSync('assets/pitch.json', JSON.stringify({ hopSec: tr.hop / SR, seconds: voice.length / SR, input: r2(plan.inputMidi), output: r2(plan.outputMidi), target: r2(plan.targetMidi), tDry: T_DRY, tWet: T_WET, total: TOTAL }));
const off = (a: Float32Array) => { const d = Array.from(a).filter((v) => !Number.isNaN(v)).map((v) => Math.abs((v - Math.round(v)) * 100)); return d.reduce((s, x) => s + x, 0) / d.length; };
console.log(`audio ${TOTAL.toFixed(1)} s · desafinación media antes ${off(plan.inputMidi).toFixed(1)}¢ → después ${off(plan.outputMidi).toFixed(1)}¢`);
