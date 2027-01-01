import { autotune, AutotuneAnalysis, AutotuneParams, DEFAULT_AUTOTUNE } from './autotune';
import { applyDelay, applyReverb, DEFAULT_DELAY, DEFAULT_REVERB, DelayParams, ReverbParams, tailSeconds } from './effects';
import { detectPitch, PitchTrack } from './pitch';

export interface VocalSettings {
  autotuneEnabled: boolean;
  autotune: AutotuneParams;
  delay: DelayParams;
  reverb: ReverbParams;
  /** Volumen de salida en dB (tras limitar). */
  gainDb: number;
}
export const DEFAULT_SETTINGS: VocalSettings = {
  autotuneEnabled: true, autotune: DEFAULT_AUTOTUNE, delay: DEFAULT_DELAY, reverb: DEFAULT_REVERB, gainDb: 0,
};

export interface RenderResult { left: Float32Array; right: Float32Array; sampleRate: number; analysis: AutotuneAnalysis | null; peak: number }

/** Limitador/normalizador suave: evita clipping digital en la exportación. */
function limit(ch: Float32Array[], gain: number): number {
  let peak = 0;
  for (const c of ch) for (let i = 0; i < c.length; i++) { c[i] *= gain; peak = Math.max(peak, Math.abs(c[i])); }
  if (peak > 0.98) { const g = 0.98 / peak; for (const c of ch) for (let i = 0; i < c.length; i++) c[i] *= g; peak = 0.98; }
  return peak;
}

/** Cadena completa: AutoTune -> Delay -> Reverb -> limitador. Entrada mono. */
export function renderVocal(input: Float32Array, sampleRate: number, s: VocalSettings, track?: PitchTrack): RenderResult {
  let dry = input, analysis: AutotuneAnalysis | null = null;
  if (s.autotuneEnabled) {
    const r = autotune(input, sampleRate, s.autotune, track ?? detectPitch(input, sampleRate));
    dry = r.output; analysis = r.analysis;
  }
  const tail = Math.ceil(tailSeconds(s.delay, s.reverb) * sampleRate);
  const len = dry.length + tail;
  const padded = new Float32Array(len); padded.set(dry);
  const afterDelay = applyDelay({ left: padded, right: Float32Array.from(padded) }, sampleRate, s.delay, len);
  const wet = applyReverb(afterDelay, sampleRate, s.reverb);
  const peak = limit([wet.left, wet.right], Math.pow(10, s.gainDb / 20));
  return { left: wet.left, right: wet.right, sampleRate, analysis, peak };
}

/** Mezcla voz procesada (estéreo) con una pista de fondo. `offsetSamples` retrasa la pista respecto a la voz (≥0). */
export function mixTracks(vocal: { left: Float32Array; right: Float32Array }, backing: Float32Array[], backingGain: number): { left: Float32Array; right: Float32Array } {
  const len = Math.max(vocal.left.length, backing[0]?.length ?? 0);
  const L = new Float32Array(len), R = new Float32Array(len);
  L.set(vocal.left); R.set(vocal.right);
  const bl = backing[0], br = backing[1] ?? backing[0];
  if (bl) for (let i = 0; i < bl.length; i++) { L[i] += bl[i] * backingGain; R[i] += br[i] * backingGain; }
  let peak = 0; for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  if (peak > 0.98) { const g = 0.98 / peak; for (let i = 0; i < len; i++) { L[i] *= g; R[i] *= g; } }
  return { left: L, right: R };
}
