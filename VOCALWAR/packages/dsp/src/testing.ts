/** Generador de voz sintética (fuente glotal + formantes de /a/) para pruebas y demos. */
export interface VoiceNote { midi: number; cents?: number; seconds: number; vibratoCents?: number; vibratoHz?: number }

export function synthVoice(notes: VoiceNote[], sr: number, gapSeconds = 0): Float32Array {
  const total = notes.reduce((s, n) => s + n.seconds + gapSeconds, 0);
  const out = new Float32Array(Math.ceil(total * sr));
  let pos = 0, phase = 0, t = 0;
  // resonadores de formante /a/ (biquad paso-banda)
  const formants: [number, number, number][] = [[700, 90, 1], [1220, 110, 0.5], [2600, 160, 0.25]];
  const st = formants.map(() => ({ x1: 0, x2: 0, y1: 0, y2: 0 }));
  const coef = formants.map(([f, bw]) => {
    const r = Math.exp((-Math.PI * bw) / sr), th = (2 * Math.PI * f) / sr;
    return { a1: -2 * r * Math.cos(th), a2: r * r, g: 1 - r };
  });
  for (const note of notes) {
    const n = Math.round(note.seconds * sr);
    for (let i = 0; i < n; i++, t += 1 / sr) {
      const vib = note.vibratoCents ? note.vibratoCents * Math.sin(2 * Math.PI * (note.vibratoHz ?? 5.5) * t) : 0;
      const midi = note.midi + ((note.cents ?? 0) + vib) / 100;
      const f0 = 440 * Math.pow(2, (midi - 69) / 12);
      const dphi = f0 / sr;
      phase += dphi; if (phase >= 1) phase -= 1;
      // diente de sierra con PolyBLEP, derivada glotal aproximada
      let saw = 2 * phase - 1;
      if (phase < dphi) { const x = phase / dphi; saw -= x + x - x * x - 1; }
      else if (phase > 1 - dphi) { const x = (phase - 1) / dphi; saw -= x * x + x + x + 1; }
      let y = 0;
      for (let k = 0; k < formants.length; k++) {
        const c = coef[k], s = st[k];
        const o = c.g * (saw - s.x2) - c.a1 * s.y1 - c.a2 * s.y2;
        s.x2 = s.x1; s.x1 = saw; s.y2 = s.y1; s.y1 = o;
        y += o * formants[k][2];
      }
      // envolvente de ataque/release para evitar clicks
      const env = Math.min(1, i / (0.02 * sr), (n - i) / (0.03 * sr));
      out[pos + i] = y * env;
    }
    pos += n + Math.round(gapSeconds * sr);
    t += gapSeconds;
  }
  // normalizar a ~ -6 dBFS
  let pk = 0; for (let i = 0; i < out.length; i++) pk = Math.max(pk, Math.abs(out[i]));
  for (let i = 0; i < out.length; i++) out[i] *= 0.5 / (pk || 1);
  return out;
}
