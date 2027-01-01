/** Efectos offline estéreo: Delay con feedback (ping-pong suave) y Reverb tipo Schroeder/Freeverb. */
export interface Stereo { left: Float32Array; right: Float32Array }

export interface DelayParams {
  enabled: boolean; timeMs: number; feedback: number; mix: number; /** Hz del filtro paso-bajo en el feedback */ toneHz: number; pingPong: boolean;
}
export interface ReverbParams { enabled: boolean; room: number; damping: number; mix: number; preDelayMs: number; }

export const DEFAULT_DELAY: DelayParams = { enabled: false, timeMs: 320, feedback: 0.35, mix: 0.25, toneHz: 5000, pingPong: true };
export const DEFAULT_REVERB: ReverbParams = { enabled: false, room: 0.6, damping: 0.5, mix: 0.2, preDelayMs: 20 };

export function tailSeconds(d: DelayParams, r: ReverbParams): number {
  let t = 0;
  if (d.enabled && d.mix > 0) {
    const fb = Math.min(0.95, d.feedback);
    const repeats = fb > 0.01 ? Math.min(40, Math.ceil(Math.log(0.001) / Math.log(fb))) : 1;
    t = Math.max(t, (d.timeMs / 1000) * (repeats + 1));
  }
  if (r.enabled && r.mix > 0) t = Math.max(t, 0.6 + r.room * 4.5 + r.preDelayMs / 1000);
  return Math.min(t, 12);
}

export function applyDelay(inp: Stereo, sr: number, p: DelayParams, outLen: number): Stereo {
  const L = new Float32Array(outLen), R = new Float32Array(outLen);
  const n = inp.left.length;
  for (let i = 0; i < n; i++) { L[i] = inp.left[i]; R[i] = inp.right[i]; }
  if (!p.enabled || p.mix <= 0) return { left: L, right: R };
  const d = Math.max(1, Math.round((p.timeMs / 1000) * sr));
  const fb = Math.min(0.95, Math.max(0, p.feedback));
  const lp = 1 - Math.exp((-2 * Math.PI * p.toneHz) / sr);
  const bufL = new Float32Array(d), bufR = new Float32Array(d);
  let sL = 0, sR = 0, idx = 0;
  const dryL = Float32Array.from(L), dryR = Float32Array.from(R);
  for (let i = 0; i < outLen; i++) {
    const eL = bufL[idx], eR = bufR[idx];
    const inL = (dryL[i] + dryR[i]) * 0.5;
    // ping-pong: el eco de un canal alimenta al otro
    const fL = p.pingPong ? eR : eL, fR = p.pingPong ? eL : eR;
    sL += lp * (fL * fb - sL); sR += lp * (fR * fb - sR);
    bufL[idx] = (p.pingPong ? inL : dryL[i]) + sL;
    bufR[idx] = (p.pingPong ? 0 : dryR[i]) + sR;
    idx = (idx + 1) % d;
    L[i] = dryL[i] + p.mix * eL;
    R[i] = dryR[i] + p.mix * eR;
  }
  return { left: L, right: R };
}

const COMB = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
const ALLPASS = [556, 441, 341, 225];
const SPREAD = 23;

class Comb {
  buf: Float32Array; i = 0; store = 0;
  constructor(len: number) { this.buf = new Float32Array(len); }
  process(x: number, fb: number, damp: number): number {
    const o = this.buf[this.i];
    this.store = o * (1 - damp) + this.store * damp;
    this.buf[this.i] = x + this.store * fb;
    if (++this.i >= this.buf.length) this.i = 0;
    return o;
  }
}
class Allpass {
  buf: Float32Array; i = 0;
  constructor(len: number) { this.buf = new Float32Array(len); }
  process(x: number): number {
    const b = this.buf[this.i];
    const o = -x + b;
    this.buf[this.i] = x + b * 0.5;
    if (++this.i >= this.buf.length) this.i = 0;
    return o;
  }
}

export function applyReverb(inp: Stereo, sr: number, p: ReverbParams): Stereo {
  const n = inp.left.length;
  if (!p.enabled || p.mix <= 0) return { left: Float32Array.from(inp.left), right: Float32Array.from(inp.right) };
  const k = sr / 44100;
  const mk = (extra: number) => ({
    combs: COMB.map((l) => new Comb(Math.round((l + extra) * k))),
    aps: ALLPASS.map((l) => new Allpass(Math.round((l + extra) * k))),
  });
  const a = mk(0), b = mk(SPREAD);
  const fb = 0.7 + 0.28 * Math.min(1, Math.max(0, p.room));
  const damp = 0.05 + 0.85 * Math.min(1, Math.max(0, p.damping));
  const pre = Math.round((p.preDelayMs / 1000) * sr);
  const L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const j = i - pre;
    const m = j >= 0 ? (inp.left[j] + inp.right[j]) * 0.5 * 0.015 : 0;
    let wl = 0, wr = 0;
    for (const c of a.combs) wl += c.process(m, fb, damp);
    for (const c of b.combs) wr += c.process(m, fb, damp);
    for (const ap of a.aps) wl = ap.process(wl);
    for (const ap of b.aps) wr = ap.process(wr);
    L[i] = inp.left[i] * (1 - p.mix * 0.5) + wl * p.mix * 3;
    R[i] = inp.right[i] * (1 - p.mix * 0.5) + wr * p.mix * 3;
  }
  return { left: L, right: R };
}
