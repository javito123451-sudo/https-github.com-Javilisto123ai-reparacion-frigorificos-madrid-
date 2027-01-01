/** Lógica pura del cuadro de eliminación directa (sin base de datos, fácil de probar). */
export const bracketSize = (players: number) => { let n = 2; while (n < players) n *= 2; return n; };
export const roundsFor = (players: number) => Math.log2(bracketSize(players));
/** Partido de la siguiente ronda al que avanza el ganador y en qué hueco (a|b). */
export const feedsInto = (round: number, slot: number) => ({ round: round + 1, slot: Math.floor(slot / 2), side: slot % 2 === 0 ? 'a' as const : 'b' as const });

/** Reparte jugadores (ya barajados) en la ronda 1. Los byes (null) quedan al final de cada pareja para que nunca haya dos juntos. */
export function firstRound(players: number[]): Array<[number, number | null]> {
  const n = bracketSize(players.length), pairs = n / 2, out: Array<[number, number | null]> = [];
  const byes = n - players.length;
  // los primeros `byes` partidos reciben un jugador con bye; el resto, dos jugadores
  let i = 0;
  for (let s = 0; s < pairs; s++) {
    if (s < byes) out.push([players[i++], null]);
    else { out.push([players[i], players[i + 1]]); i += 2; }
  }
  return out;
}

/** Decide el ganador de un partido. Mayor puntuación; empate -> quien envió antes; sin envíos -> el de mejor cabeza de serie (a). */
export function decide(m: { scoreA: number | null; scoreB: number | null; subA: Date | null; subB: Date | null }): 'a' | 'b' {
  if (m.scoreA !== null && m.scoreB === null) return 'a';
  if (m.scoreB !== null && m.scoreA === null) return 'b';
  if (m.scoreA === null && m.scoreB === null) return 'a';
  if (m.scoreA! !== m.scoreB!) return m.scoreA! > m.scoreB! ? 'a' : 'b';
  return (m.subA?.getTime() ?? 0) <= (m.subB?.getTime() ?? 0) ? 'a' : 'b';
}
