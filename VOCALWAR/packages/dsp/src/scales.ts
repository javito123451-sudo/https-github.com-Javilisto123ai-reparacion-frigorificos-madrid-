export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

/** Intervalos (semitonos desde la tónica) de cada escala. */
export const SCALES = {
  chromatic: { label: 'Cromática (todas las notas)', steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  major: { label: 'Mayor', steps: [0, 2, 4, 5, 7, 9, 11] },
  minor: { label: 'Menor natural', steps: [0, 2, 3, 5, 7, 8, 10] },
  harmonicMinor: { label: 'Menor armónica', steps: [0, 2, 3, 5, 7, 8, 11] },
  majorPentatonic: { label: 'Pentatónica mayor', steps: [0, 2, 4, 7, 9] },
  minorPentatonic: { label: 'Pentatónica menor', steps: [0, 3, 5, 7, 10] },
  blues: { label: 'Blues', steps: [0, 3, 5, 6, 7, 10] },
  dorian: { label: 'Dórica', steps: [0, 2, 3, 5, 7, 9, 10] },
  mixolydian: { label: 'Mixolidia', steps: [0, 2, 4, 5, 7, 9, 10] },
} as const;
export type ScaleName = keyof typeof SCALES;

export function hzToMidi(hz: number, a4 = 440): number {
  return 69 + 12 * Math.log2(hz / a4);
}
export function midiToHz(m: number, a4 = 440): number {
  return a4 * Math.pow(2, (m - 69) / 12);
}
export function midiName(m: number): string {
  const r = Math.round(m);
  return NOTE_NAMES[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1);
}

/** Máscara de 12 pitch classes permitidas para tónica `root` (0=C) y escala. */
export function scaleMask(root: number, scale: ScaleName): boolean[] {
  const mask = new Array<boolean>(12).fill(false);
  for (const s of SCALES[scale].steps) mask[(root + s) % 12] = true;
  return mask;
}

/** Nota MIDI entera permitida más cercana a `midi` (flotante). */
export function nearestScaleNote(midi: number, mask: boolean[]): number {
  const base = Math.round(midi);
  let best = base, bestD = Infinity;
  for (let d = -7; d <= 7; d++) {
    const n = base + d;
    if (!mask[((n % 12) + 12) % 12]) continue;
    const dist = Math.abs(midi - n);
    if (dist < bestD) { bestD = dist; best = n; }
  }
  return best;
}

// Perfiles de tonalidad de Krumhansl-Kessler
const KK_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const KK_MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function corr(a: number[], b: number[]): number {
  const n = a.length;
  const ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return num / Math.sqrt(da * db || 1);
}

/** Estima la tonalidad a partir de un histograma de pitch classes (duración de cada nota). */
export function estimateKey(pitchClassHistogram: number[]): { root: number; scale: 'major' | 'minor'; score: number } {
  let best = { root: 0, scale: 'major' as 'major' | 'minor', score: -Infinity };
  for (let r = 0; r < 12; r++) {
    const rot = (p: number[]) => p.map((_, i) => p[(i + r) % 12]);
    // rotar el histograma para que la tónica candidata quede en el índice 0
    const h = rot(pitchClassHistogram);
    for (const [name, prof] of [['major', KK_MAJOR], ['minor', KK_MINOR]] as const) {
      const sc = corr(h, prof);
      if (sc > best.score) best = { root: r, scale: name, score: sc };
    }
  }
  return best;
}
