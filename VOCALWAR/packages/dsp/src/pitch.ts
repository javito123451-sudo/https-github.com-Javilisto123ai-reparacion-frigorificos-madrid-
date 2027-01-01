import { fft, nextPow2 } from './fft';

export interface PitchTrack {
  sampleRate: number;
  hop: number;
  /** Hz por frame; 0 = sin voz (no tonal). El frame i está centrado en la muestra i*hop. */
  f0: Float32Array;
  /** Confianza 0..1 (1 - CMND). */
  confidence: Float32Array;
}

export interface PitchOptions {
  fMin?: number; fMax?: number; threshold?: number; hopMs?: number; silenceDb?: number;
}

/**
 * Detector de pitch YIN (de Cheveigné & Kawahara, 2002) con diferencia calculada por FFT.
 * Incluye interpolación parabólica, puerta de silencio y filtro de mediana anti-octava.
 */
export function detectPitch(x: Float32Array, sampleRate: number, opts: PitchOptions = {}): PitchTrack {
  const fMin = opts.fMin ?? 70, fMax = opts.fMax ?? 1100;
  const threshold = opts.threshold ?? 0.15;
  const silence = Math.pow(10, (opts.silenceDb ?? -48) / 20);
  const hop = Math.max(64, Math.round(((opts.hopMs ?? 5) / 1000) * sampleRate));
  const W = Math.round(0.025 * sampleRate);
  const tauMax = Math.floor(sampleRate / fMin);
  const tauMin = Math.max(2, Math.floor(sampleRate / fMax));
  const L = W + tauMax + 1;
  const N = nextPow2(L + W);
  const frames = Math.floor(x.length / hop) + 1;
  const f0 = new Float32Array(frames), confidence = new Float32Array(frames);

  const ar = new Float64Array(N), ai = new Float64Array(N), br = new Float64Array(N), bi = new Float64Array(N);
  const csum = new Float64Array(L + 1);
  const cmnd = new Float64Array(tauMax + 2);

  for (let fi = 0; fi < frames; fi++) {
    const start = fi * hop - (W >> 1);
    ar.fill(0); ai.fill(0); br.fill(0); bi.fill(0);
    let e1 = 0, rms = 0;
    for (let j = 0; j < L; j++) {
      const idx = start + j;
      const v = idx >= 0 && idx < x.length ? x[idx] : 0;
      br[j] = v;
      csum[j + 1] = csum[j] + v * v;
      if (j < W) { ar[j] = v; e1 += v * v; }
    }
    rms = Math.sqrt(e1 / W);
    if (rms < silence) continue;
    fft(ar, ai); fft(br, bi);
    // r = IFFT(conj(A) * B)
    for (let k = 0; k < N; k++) {
      const re = ar[k] * br[k] + ai[k] * bi[k];
      const im = ar[k] * bi[k] - ai[k] * br[k];
      ar[k] = re; ai[k] = im;
    }
    fft(ar, ai, true);
    // d(tau) + CMND
    let running = 0;
    cmnd[0] = 1;
    for (let tau = 1; tau <= tauMax; tau++) {
      const e2 = csum[W + tau] - csum[tau];
      const d = Math.max(0, e1 + e2 - 2 * ar[tau]);
      running += d;
      cmnd[tau] = running > 0 ? (d * tau) / running : 1;
    }
    // primer mínimo local bajo el umbral
    let tau = -1;
    for (let t = tauMin; t < tauMax; t++) {
      if (cmnd[t] < threshold) {
        while (t + 1 < tauMax && cmnd[t + 1] < cmnd[t]) t++;
        tau = t; break;
      }
    }
    if (tau < 0) continue; // sin voz
    // Corrección de octava: si el doble del periodo tiene una dip claramente más profunda,
    // el periodo real es el doble (p. ej. un formante que refuerza el 2.º armónico).
    for (let pass = 0; pass < 2; pass++) {
      const t2 = tau * 2;
      if (t2 + 2 >= tauMax) break;
      let m = t2 - 2;
      for (let q = t2 - 2; q <= t2 + 2; q++) if (cmnd[q] < cmnd[m]) m = q;
      if (cmnd[m] < cmnd[tau] - 0.05) tau = m; else break;
    }
    // interpolación parabólica
    const a = cmnd[tau - 1], b = cmnd[tau], c = cmnd[tau + 1];
    const den = a - 2 * b + c;
    const shift = Math.abs(den) > 1e-12 ? (0.5 * (a - c)) / den : 0;
    const period = tau + Math.max(-1, Math.min(1, shift));
    f0[fi] = sampleRate / period;
    confidence[fi] = Math.max(0, Math.min(1, 1 - b));
  }
  medianFilterVoiced(f0, 5);
  removeShortRuns(f0, 3);
  return { sampleRate, hop, f0, confidence };
}

function medianFilterVoiced(f0: Float32Array, size: number): void {
  const half = size >> 1, out = new Float32Array(f0.length);
  const buf: number[] = [];
  for (let i = 0; i < f0.length; i++) {
    if (f0[i] === 0) { out[i] = 0; continue; }
    buf.length = 0;
    for (let k = -half; k <= half; k++) { const v = f0[i + k]; if (v > 0) buf.push(v); }
    buf.sort((p, q) => p - q);
    out[i] = buf[buf.length >> 1];
  }
  f0.set(out);
}

function removeShortRuns(f0: Float32Array, minLen: number): void {
  let i = 0;
  while (i < f0.length) {
    if (f0[i] > 0) {
      let j = i;
      while (j < f0.length && f0[j] > 0) j++;
      if (j - i < minLen) for (let k = i; k < j; k++) f0[k] = 0;
      i = j;
    } else i++;
  }
}
