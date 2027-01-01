import { describe, it, expect } from 'vitest';
import { bracketSize, roundsFor, feedsInto, firstRound, decide } from '../src/bracket';

describe('cuadro de eliminación directa (lógica pura)', () => {
  it('tamaño y rondas', () => { expect([2, 3, 4, 5, 8, 9, 16].map(bracketSize)).toEqual([2, 4, 4, 8, 8, 16, 16]); expect([2, 3, 5, 8, 16].map(roundsFor)).toEqual([1, 2, 3, 3, 4]); });
  it('los ganadores avanzan al hueco correcto', () => {
    expect(feedsInto(1, 0)).toEqual({ round: 2, slot: 0, side: 'a' }); expect(feedsInto(1, 1)).toEqual({ round: 2, slot: 0, side: 'b' });
    expect(feedsInto(1, 5)).toEqual({ round: 2, slot: 2, side: 'b' });
  });
  it('reparte byes sin dos byes en el mismo partido y sin perder ni repetir jugadores', () => {
    for (let n = 2; n <= 16; n++) {
      const pl = Array.from({ length: n }, (_, i) => i + 1), fr = firstRound(pl);
      expect(fr.length).toBe(bracketSize(n) / 2);
      expect(fr.every(([a]) => a !== null)).toBe(true);
      const all = fr.flatMap(([a, b]) => (b === null ? [a] : [a, b])).sort((x, y) => x - y);
      expect(all).toEqual(pl);
    }
  });
  it('decide: mayor puntuación; empate -> el primero en enviar; sin envíos -> cabeza de serie', () => {
    const d = (o: any) => decide({ scoreA: null, scoreB: null, subA: null, subB: null, ...o });
    expect(d({ scoreA: 80, scoreB: 90 })).toBe('b'); expect(d({ scoreA: 90, scoreB: 80 })).toBe('a');
    expect(d({ scoreA: 90, scoreB: 90, subA: new Date(2), subB: new Date(1) })).toBe('b');
    expect(d({ scoreB: 10 })).toBe('b'); expect(d({})).toBe('a');
  });
});
