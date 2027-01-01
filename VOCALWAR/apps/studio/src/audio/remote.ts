import { api } from '../api';
/** Reproductor de tomas remotas: descarga con sesión, cachea el blob y garantiza un único audio sonando. */
const cache = new Map<number, string>();
let current: { audio: HTMLAudioElement; stop: () => void } | null = null;

export async function playTake(takeId: number, onEnd: () => void): Promise<() => void> {
  current?.stop();
  let url = cache.get(takeId);
  if (!url) { url = URL.createObjectURL(await api.blob(`/api/takes/${takeId}/audio`)); cache.set(takeId, url); }
  const audio = new Audio(url);
  const stop = () => { audio.pause(); audio.onended = null; if (current?.audio === audio) current = null; onEnd(); };
  audio.onended = stop;
  current = { audio, stop };
  await audio.play();
  return stop;
}
export const stopAll = () => current?.stop();
