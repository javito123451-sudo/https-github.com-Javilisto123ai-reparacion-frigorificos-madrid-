// Reglas de puntuación de la ruleta. SOLO se ejecutan en el servidor.
export const RANKS = [
  { name: "Becario", min: 0 },
  { name: "Cámara", min: 150 },
  { name: "Guionista", min: 350 },
  { name: "Director", min: 700 },
  { name: "Productor", min: 1200 },
] as const;

export function rankFor(points: number) {
  let idx = 0;
  RANKS.forEach((r, i) => { if (points >= r.min) idx = i; });
  const next = RANKS[idx + 1] ?? null;
  return { name: RANKS[idx].name, index: idx, next: next ? { name: next.name, missing: next.min - points } : null };
}

export interface ScoreInput { correct: boolean; streakBefore: number; seconds: number; double: boolean }
export interface ScoreResult { base: number; chain: number; speed: number; multiplier: number; total: number; streakAfter: number }

export const FAST_SECONDS = 15;

export function scoreAnswer(i: ScoreInput): ScoreResult {
  if (!i.correct) return { base: 0, chain: 0, speed: 0, multiplier: 1, total: 0, streakAfter: 0 };
  const base = 20;
  const chain = Math.min(25, 5 * Math.max(0, i.streakBefore));
  const speed = i.seconds < FAST_SECONDS ? 10 : 0;
  const multiplier = i.double ? 2 : 1;
  return { base, chain, speed, multiplier, total: (base + chain + speed) * multiplier, streakAfter: i.streakBefore + 1 };
}

export const CARD_EVERY = 5;
export const CARD_COUNT = 6;
/** Número de cartas que corresponden a un total de aciertos. */
export function cardsEarned(correctTotal: number) {
  return Math.min(CARD_COUNT, Math.floor(correctTotal / CARD_EVERY));
}
