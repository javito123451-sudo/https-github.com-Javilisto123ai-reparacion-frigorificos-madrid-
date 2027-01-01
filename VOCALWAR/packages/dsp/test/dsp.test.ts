import { describe, it, expect } from 'vitest';
import {
  detectPitch, synthVoice, autotune, DEFAULT_AUTOTUNE, hzToMidi, midiToHz, scaleMask, nearestScaleNote,
  estimateKey, pitchClassHistogram, renderVocal, DEFAULT_SETTINGS, encodeWav, decodeWav, applyDelay, applyReverb,
  DEFAULT_DELAY, DEFAULT_REVERB, fft, AutotuneParams,
} from '../src';

const SR = 44100;
const cents = (hz: number, ref: number) => 1200 * Math.log2(hz / ref);
const medianHz = (f0: Float32Array, a = 0, b = f0.length) => {
  const v = Array.from(f0.slice(a, b)).filter((x) => x > 0).sort((p, q) => p - q);
  return v[v.length >> 1];
};
const tune = (o: Partial<AutotuneParams> = {}): AutotuneParams => ({ ...DEFAULT_AUTOTUNE, scale: 'chromatic', retuneMs: 0, humanize: 0, ...o });
const sine = (f: number, s: number) => Float32Array.from({ length: Math.round(s * SR) }, (_, i) => 0.5 * Math.sin((2 * Math.PI * f * i) / SR));

describe('FFT', () => {
  it('impulso -> espectro plano; ida y vuelta', () => {
    const re = new Float64Array(8), im = new Float64Array(8); re[0] = 1;
    fft(re, im); expect(Array.from(re).every((v) => Math.abs(v - 1) < 1e-12)).toBe(true);
    fft(re, im, true); expect(re[0]).toBeCloseTo(1); expect(re[3]).toBeCloseTo(0);
  });
});

describe('Detección de pitch (YIN)', () => {
  for (const f of [82.41, 110, 220, 440, 880]) {
    it(`seno ${f} Hz dentro de ±3 cents`, () => {
      const t = detectPitch(sine(f, 0.6), SR);
      expect(Math.abs(cents(medianHz(t.f0), f))).toBeLessThan(3);
    });
  }
  it('voz sintética A3 detectada', () => {
    const t = detectPitch(synthVoice([{ midi: 57, seconds: 1 }], SR), SR);
    expect(Math.abs(cents(medianHz(t.f0), 220))).toBeLessThan(5);
  });
  it('ruido blanco y silencio = sin voz', () => {
    const noise = Float32Array.from({ length: SR }, () => (Math.random() * 2 - 1) * 0.3);
    const t = detectPitch(noise, SR);
    expect(Array.from(t.f0).filter((v) => v > 0).length / t.f0.length).toBeLessThan(0.1);
    expect(Array.from(detectPitch(new Float32Array(SR), SR).f0).every((v) => v === 0)).toBe(true);
  });
});

describe('Escalas', () => {
  it('nota más cercana respeta la escala', () => {
    const cMaj = scaleMask(0, 'major');
    expect(nearestScaleNote(61.2, cMaj)).toBe(62); // C#4 +20c -> D4 (C#4 no está en Do mayor)
    expect(nearestScaleNote(60.4, cMaj)).toBe(60);
    expect(nearestScaleNote(66.4, scaleMask(0, 'chromatic'))).toBe(66);
  });
  it('estima la tonalidad de una melodía en La menor', () => {
    const notes = [57, 60, 64, 62, 60, 59, 57, 59, 60, 64, 57].map((m) => ({ midi: m, seconds: 0.4 }));
    const k = estimateKey(pitchClassHistogram(detectPitch(synthVoice(notes, SR), SR)));
    expect(k.root === 9 && k.scale === 'minor' || k.root === 0 && k.scale === 'major').toBe(true); // relativa
  });
});

describe('AutoTune real (no es un simple cambio de tono)', () => {
  it('corrige una nota desafinada +30 cents hasta la afinación exacta', () => {
    const v = synthVoice([{ midi: 57, cents: 30, seconds: 1.5 }], SR);
    const out = autotune(v, SR, tune()).output;
    const t = detectPitch(out, SR);
    expect(Math.abs(cents(medianHz(t.f0, 40, t.f0.length - 40), 220))).toBeLessThan(6);
  });
  it('NO altera una voz ya afinada (un pitch-shift sí lo haría)', () => {
    const v = synthVoice([{ midi: 57, seconds: 1.5 }], SR);
    const t = detectPitch(autotune(v, SR, tune()).output, SR);
    expect(Math.abs(cents(medianHz(t.f0), 220))).toBeLessThan(6);
  });
  it('corrige cada nota con un desplazamiento DISTINTO (+30, -25, +12 cents)', () => {
    const notes = [{ midi: 57, cents: 30 }, { midi: 60, cents: -25 }, { midi: 64, cents: 12 }].map((n) => ({ ...n, seconds: 1 }));
    const v = synthVoice(notes, SR, 0.05);
    const t = detectPitch(autotune(v, SR, tune()).output, SR);
    const seg = (s: number) => medianHz(t.f0, Math.round(((s + 0.25) * SR) / t.hop), Math.round(((s + 0.85) * SR) / t.hop));
    expect(Math.abs(cents(seg(0), midiToHz(57)))).toBeLessThan(8);
    expect(Math.abs(cents(seg(1.05), midiToHz(60)))).toBeLessThan(8);
    expect(Math.abs(cents(seg(2.1), midiToHz(64)))).toBeLessThan(8);
  });
  it('ajusta a la tonalidad elegida: C#4 +20c en Do mayor -> D4', () => {
    const v = synthVoice([{ midi: 61, cents: 20, seconds: 1.5 }], SR);
    const t = detectPitch(autotune(v, SR, tune({ scale: 'major', key: 0 })).output, SR);
    expect(Math.abs(cents(medianHz(t.f0, 40, t.f0.length - 40), midiToHz(62)))).toBeLessThan(8);
  });
  it('Retune Speed: rápido clava la nota, lento tarda en llegar', () => {
    const v = synthVoice([{ midi: 57, cents: 40, seconds: 2 }], SR);
    const err = (p: AutotuneParams, secs: number) => {
      const t = detectPitch(autotune(v, SR, p).output, SR);
      const a = Math.round((secs * SR) / t.hop);
      return Math.abs(cents(medianHz(t.f0, a, a + 10), 220));
    };
    expect(err(tune({ retuneMs: 0 }), 0.3)).toBeLessThan(8);
    expect(err(tune({ retuneMs: 400 }), 0.3)).toBeGreaterThan(12);
    expect(err(tune({ retuneMs: 400 }), 1.8)).toBeLessThan(8);
  });
  it('Humanize: 0 aplana el vibrato, 1 lo conserva', () => {
    const v = synthVoice([{ midi: 57, seconds: 2.5, vibratoCents: 35, vibratoHz: 5.5 }], SR);
    const std = (h: number) => {
      const t = detectPitch(autotune(v, SR, tune({ humanize: h })).output, SR);
      const c = Array.from(t.f0.slice(60, t.f0.length - 60)).filter((x) => x > 0).map((f) => cents(f, 220));
      const m = c.reduce((a, b) => a + b, 0) / c.length;
      return Math.sqrt(c.reduce((a, b) => a + (b - m) ** 2, 0) / c.length);
    };
    const flat = std(0), natural = std(1);
    expect(flat).toBeLessThan(10);
    expect(natural).toBeGreaterThan(15);
    expect(natural).toBeGreaterThan(flat * 2);
  });
  it('Formant desplaza el timbre sin cambiar el tono', () => {
    const v = synthVoice([{ midi: 57, seconds: 1.5 }], SR);
    const centroid = (x: Float32Array) => {
      const n = 8192, re = new Float64Array(n), im = new Float64Array(n);
      for (let i = 0; i < n; i++) re[i] = (x[20000 + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
      fft(re, im);
      let num = 0, den = 0;
      for (let k = 1; k < n / 2; k++) { const m = Math.hypot(re[k], im[k]); num += m * k; den += m; }
      return (num / den) * (SR / n);
    };
    const base = autotune(v, SR, tune()).output;
    const up = autotune(v, SR, tune({ formantSemitones: 4 })).output;
    const down = autotune(v, SR, tune({ formantSemitones: -4 })).output;
    expect(centroid(up)).toBeGreaterThan(centroid(base) * 1.08);
    expect(centroid(down)).toBeLessThan(centroid(base) * 0.93);
    expect(Math.abs(cents(medianHz(detectPitch(up, SR).f0), 220))).toBeLessThan(10);
    expect(Math.abs(cents(medianHz(detectPitch(down, SR).f0), 220))).toBeLessThan(10);
  });
  it('conserva la duración y la energía y no produce NaN', () => {
    const v = synthVoice([{ midi: 60, cents: 25, seconds: 1 }, { midi: 64, cents: -20, seconds: 1 }], SR, 0.2);
    const o = autotune(v, SR, tune({ retuneMs: 20, humanize: 0.3 })).output;
    expect(o.length).toBe(v.length);
    expect(o.every(Number.isFinite)).toBe(true);
    const rms = (x: Float32Array) => Math.sqrt(x.reduce((s, a) => s + a * a, 0) / x.length);
    expect(rms(o) / rms(v)).toBeGreaterThan(0.7);
    expect(rms(o) / rms(v)).toBeLessThan(1.4);
  });
  it('amount=0 deja el pitch intacto', () => {
    const v = synthVoice([{ midi: 57, cents: 30, seconds: 1.2 }], SR);
    const t = detectPitch(autotune(v, SR, tune({ amount: 0 })).output, SR);
    expect(Math.abs(cents(medianHz(t.f0), 220) - 30)).toBeLessThan(6);
  });
});

describe('Efectos', () => {
  const imp = (n: number) => { const a = new Float32Array(n); a[0] = 1; return { left: a, right: Float32Array.from(a) }; };
  it('delay: eco en el tiempo configurado y mix=0 es transparente', () => {
    const d = applyDelay(imp(SR), SR, { ...DEFAULT_DELAY, enabled: true, timeMs: 100, feedback: 0.5, mix: 0.8, pingPong: false, toneHz: 20000 }, SR);
    const at = Math.round(0.1 * SR);
    const peakNear = Math.max(...Array.from(d.left.slice(at - 3, at + 4)).map(Math.abs));
    expect(peakNear).toBeGreaterThan(0.3);
    expect(applyDelay(imp(1000), SR, { ...DEFAULT_DELAY, enabled: true, mix: 0 }, 1000).left[500]).toBe(0);
  });
  it('reverb: genera cola decreciente y es estable', () => {
    const r = applyReverb(imp(SR * 3), SR, { ...DEFAULT_REVERB, enabled: true, mix: 0.5, room: 0.8 });
    const e = (a: number, b: number) => r.left.slice(a, b).reduce((s, v) => s + v * v, 0);
    expect(e(SR * 0.1, SR * 0.6)).toBeGreaterThan(0);
    expect(e(SR * 0.1, SR * 0.6)).toBeGreaterThan(e(SR * 2, SR * 2.5));
    expect(r.left.every(Number.isFinite)).toBe(true);
  });
});

describe('Cadena completa y exportación WAV', () => {
  it('render con efectos: alarga la cola, no satura y WAV hace ida y vuelta', () => {
    const v = synthVoice([{ midi: 57, cents: 30, seconds: 1 }], SR);
    const r = renderVocal(v, SR, { ...DEFAULT_SETTINGS, autotune: tune(), reverb: { ...DEFAULT_REVERB, enabled: true, mix: 0.4 }, delay: { ...DEFAULT_DELAY, enabled: true } });
    expect(r.left.length).toBeGreaterThan(v.length);
    expect(r.peak).toBeLessThanOrEqual(0.98 + 1e-6);
    const wav = encodeWav([r.left, r.right], SR, 16);
    const back = decodeWav(wav);
    expect(back.sampleRate).toBe(SR);
    expect(back.channels.length).toBe(2);
    expect(back.channels[0].length).toBe(r.left.length);
    expect(Math.abs(back.channels[0][20000] - r.left[20000])).toBeLessThan(1e-3);
  });
});

import { mixTracks } from '../src';
describe('Mezcla con pista de fondo', () => {
  it('suma con ganancia, alarga a la pista más larga y no satura', () => {
    const v = { left: new Float32Array(100).fill(0.5), right: new Float32Array(100).fill(0.5) };
    const m = mixTracks(v, [new Float32Array(200).fill(0.2)], 0.5);
    expect(m.left.length).toBe(200);
    expect(m.left[10]).toBeCloseTo(0.6); expect(m.left[150]).toBeCloseTo(0.1);
    const loud = mixTracks(v, [new Float32Array(100).fill(1)], 1);
    expect(Math.max(...loud.left)).toBeLessThanOrEqual(0.98 + 1e-6);
  });
});
