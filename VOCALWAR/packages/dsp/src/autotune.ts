import { detectPitch, PitchTrack } from './pitch';
import { hzToMidi, nearestScaleNote, scaleMask, ScaleName } from './scales';

export interface AutotuneParams {
  /** Tónica 0..11 (0 = C). */
  key: number;
  scale: ScaleName;
  /** Tiempo de retune en ms: 0 = corrección instantánea (efecto "robot"), ~400 = muy natural. */
  retuneMs: number;
  /** 0..1. 0 = se elimina la variación natural (vibrato plano); 1 = se conserva íntegra. */
  humanize: number;
  /** Desplazamiento de formantes en semitonos (-12..12), sin cambiar el tono. */
  formantSemitones: number;
  /** 0..1 profundidad de la corrección. */
  amount: number;
  /** Frecuencia de referencia de La4. */
  a4?: number;
}

export const DEFAULT_AUTOTUNE: AutotuneParams = {
  key: 0, scale: 'major', retuneMs: 30, humanize: 0.25, formantSemitones: 0, amount: 1, a4: 440,
};

export interface AutotuneAnalysis {
  hop: number;
  sampleRate: number;
  /** MIDI (flotante) detectado por frame; NaN si no hay voz. */
  inputMidi: Float32Array;
  /** MIDI objetivo (nota de la escala) por frame; NaN si no hay voz. */
  targetMidi: Float32Array;
  /** MIDI resultante tras la corrección por frame; NaN si no hay voz. */
  outputMidi: Float32Array;
}

export interface AutotuneResult { output: Float32Array; analysis: AutotuneAnalysis }

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Suavizado paso-bajo de fase cero (adelante + atrás) sobre una serie. */
function zeroPhaseLowpass(v: Float32Array, alpha: number): Float32Array {
  const out = new Float32Array(v.length);
  let y = v[0];
  for (let i = 0; i < v.length; i++) { y += alpha * (v[i] - y); out[i] = y; }
  y = out[out.length - 1];
  for (let i = v.length - 1; i >= 0; i--) { y += alpha * (out[i] - y); out[i] = y; }
  return out;
}

/**
 * Calcula, por frame, el pitch de salida. Este es el corazón del AutoTune:
 *  1. Cada frame vocal se mapea a la nota de la escala más cercana (con histéresis).
 *  2. El pitch de salida persigue esa nota con una constante de tiempo = Retune Speed.
 *  3. Humanize reinyecta la variación natural rápida (vibrato, expresión).
 */
export function planCorrection(track: PitchTrack, p: AutotuneParams): Omit<AutotuneAnalysis, 'hop' | 'sampleRate'> {
  const n = track.f0.length;
  const a4 = p.a4 ?? 440;
  const mask = scaleMask(p.key, p.scale);
  const inputMidi = new Float32Array(n).fill(NaN);
  const targetMidi = new Float32Array(n).fill(NaN);
  const outputMidi = new Float32Array(n).fill(NaN);
  const hopSec = track.hop / track.sampleRate;
  const alpha = p.retuneMs <= 0.5 ? 1 : 1 - Math.exp(-(hopSec * 1000) / p.retuneMs);
  const slowAlpha = 1 - Math.exp(-hopSec / 0.12); // centro de pitch ≈ 120 ms

  let i = 0;
  while (i < n) {
    if (track.f0[i] <= 0) { i++; continue; }
    let j = i;
    while (j < n && track.f0[j] > 0) j++;
    const len = j - i;
    const m = new Float32Array(len);
    for (let k = 0; k < len; k++) m[k] = hzToMidi(track.f0[i + k], a4);
    const center = zeroPhaseLowpass(m, slowAlpha);
    let out = m[0];
    let note = nearestScaleNote(center[0], mask);
    for (let k = 0; k < len; k++) {
      // Histéresis: solo cambiamos de nota si la nueva es claramente más cercana.
      const cand = nearestScaleNote(center[k], mask);
      if (cand !== note && Math.abs(center[k] - note) > Math.abs(center[k] - cand) + 0.2) note = cand;
      out += alpha * (note - out);
      const natural = m[k] - center[k]; // variación rápida (vibrato, ataque)
      const full = out + p.humanize * natural;
      const o = m[k] + p.amount * (full - m[k]);
      inputMidi[i + k] = m[k];
      targetMidi[i + k] = note;
      outputMidi[i + k] = o;
    }
    i = j;
  }
  return { inputMidi, targetMidi, outputMidi };
}

/**
 * Motor de pitch/formant: TD-PSOLA síncrono con el periodo (sin marcas de epoch explícitas).
 *  - El tono de salida lo fija el espaciado de síntesis Ts = T/ratio, con ratio variable en el tiempo.
 *  - Cada grano conserva el espectro original => los formantes no se desplazan al cambiar el tono.
 *  - El formante se desplaza leyendo cada grano a velocidad `formantRatio` (remuestreo del grano).
 */
export function psolaRender(
  x: Float32Array, sampleRate: number, track: PitchTrack,
  ratioPerFrame: Float32Array, formantSemitones: number,
): Float32Array {
  const N = x.length;
  const y = new Float64Array(N + 8192);
  const w = new Float64Array(N + 8192);
  const hop = track.hop;
  const fr = Math.pow(2, formantSemitones / 12);
  const defaultT = Math.round(0.010 * sampleRate);
  const nFrames = track.f0.length;

  const read = (pos: number): number => {
    const i0 = Math.floor(pos);
    if (i0 < 0 || i0 + 1 >= N) return i0 >= 0 && i0 < N ? x[i0] : 0;
    const f = pos - i0;
    return x[i0] * (1 - f) + x[i0 + 1] * f;
  };

  let ts = 0, ta = 0, prevVoiced = false;
  while (ts < N) {
    const fpos = ts / hop;
    const fi = Math.min(nFrames - 1, Math.round(fpos));
    const voiced = track.f0[fi] > 0;
    let T: number, ratio: number;
    if (voiced) {
      // Interpolamos el periodo y el ratio entre frames vecinos voiced.
      const f0a = Math.floor(fpos), f0b = Math.min(nFrames - 1, f0a + 1), t = fpos - f0a;
      const fa = track.f0[f0a] > 0 ? track.f0[f0a] : track.f0[fi];
      const fb = track.f0[f0b] > 0 ? track.f0[f0b] : track.f0[fi];
      T = sampleRate / (fa * (1 - t) + fb * t);
      const ra = track.f0[f0a] > 0 ? ratioPerFrame[f0a] : ratioPerFrame[fi];
      const rb = track.f0[f0b] > 0 ? ratioPerFrame[f0b] : ratioPerFrame[fi];
      ratio = clamp(ra * (1 - t) + rb * t, 0.5, 2);
    } else { T = defaultT; ratio = 1; }

    if (!voiced) ta = ts;
    else if (!prevVoiced) {
      // Al iniciar un tramo sonoro, alineamos con el pico local más cercano.
      let best = Math.round(ts), bv = -Infinity;
      const r = Math.floor(T / 2);
      for (let k = -r; k <= r; k++) { const idx = Math.round(ts) + k; if (idx >= 0 && idx < N && x[idx] > bv) { bv = x[idx]; best = idx; } }
      ta = best;
    }
    prevVoiced = voiced;

    const Ts = T / ratio;
    const H = Math.max(2, Math.ceil(Math.max(T, Ts)));
    const c = Math.round(ts);
    for (let n = -H; n <= H; n++) {
      const o = c + n;
      if (o < 0 || o >= y.length) continue;
      const win = 0.5 * (1 + Math.cos((Math.PI * n) / H));
      y[o] += win * read(ta + n * fr);
      w[o] += win;
    }
    ts += Ts;
    if (voiced) { while (ta + T * 0.5 <= ts) ta += T; }
  }
  const out = new Float32Array(N);
  for (let i = 0; i < N; i++) out[i] = w[i] > 1e-3 ? y[i] / w[i] : x[i];
  return out;
}

/** AutoTune completo: detecta pitch, planifica corrección y la aplica. */
export function autotune(input: Float32Array, sampleRate: number, params: AutotuneParams, track?: PitchTrack): AutotuneResult {
  const tr = track ?? detectPitch(input, sampleRate);
  const plan = planCorrection(tr, params);
  const ratios = new Float32Array(tr.f0.length).fill(1);
  for (let i = 0; i < ratios.length; i++) {
    if (!Number.isNaN(plan.inputMidi[i])) ratios[i] = Math.pow(2, (plan.outputMidi[i] - plan.inputMidi[i]) / 12);
  }
  const output = psolaRender(input, sampleRate, tr, ratios, params.formantSemitones);
  return { output, analysis: { hop: tr.hop, sampleRate, ...plan } };
}

/** Estimación de tonalidad de una toma: histograma de pitch classes ponderado por duración. */
export function pitchClassHistogram(track: PitchTrack, a4 = 440): number[] {
  const h = new Array<number>(12).fill(0);
  for (let i = 0; i < track.f0.length; i++) {
    if (track.f0[i] <= 0) continue;
    const m = Math.round(hzToMidi(track.f0[i], a4));
    h[((m % 12) + 12) % 12] += track.confidence[i] || 1;
  }
  return h;
}
