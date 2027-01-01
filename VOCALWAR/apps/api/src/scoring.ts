import { decodeWav, detectPitch, hzToMidi, nearestScaleNote, scaleMask, ScaleName } from '@vocalwar/dsp';

export interface Score { score: number; voicedSeconds: number; meanCentsOff: number }

/** Puntuación de afinación 0-100 de una toma WAV: qué tan cerca está cada instante de la nota de la escala más próxima.
 *  Se puntúa la toma tal cual se sube: en competición se debe subir la toma SIN AutoTune. */
export function scoreWav(wav: Uint8Array, key: number, scale: ScaleName): Score {
  const { channels, sampleRate } = decodeWav(wav);
  const mono = new Float32Array(channels[0].length);
  for (const c of channels) for (let i = 0; i < mono.length; i++) mono[i] += c[i] / channels.length;
  const t = detectPitch(mono, sampleRate);
  const mask = scaleMask(key, scale);
  let sum = 0, n = 0, abs = 0;
  for (const f of t.f0) {
    if (f <= 0) continue;
    const m = hzToMidi(f);
    const dev = Math.abs(m - nearestScaleNote(m, mask)) * 100;
    sum += Math.max(0, 1 - dev / 50); abs += dev; n++;
  }
  const voicedSeconds = (n * t.hop) / sampleRate;
  if (voicedSeconds < 1) return { score: 0, voicedSeconds, meanCentsOff: 0 };
  return { score: Math.round((sum / n) * 10000) / 100, voicedSeconds, meanCentsOff: abs / n };
}
