import { captures, card, clone, finishHand, newMatch, play, scoreHand, startHand, type State } from '../src/engine';
const C = (s: string) => s.split(' ').filter(Boolean).map(card);
const seeded = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** A state with these hands (seat 0 first) and this table; seat 0 to play, seat 3 the dealer. */
function at(table: string, ...hands: string[]): State { const s = newMatch({ target: 51, six: false }, seeded(1), 3); s.table = C(table); s.hands = [0, 1, 2, 3].map(i => C(hands[i] ?? 'b13 b12')); return s; }
const sets = (t: string, c: string) => captures(C(t), card(c)).map(x => x.slice().sort((a, b) => a - b).join()).sort();
const as = (...l: string[]) => l.map(x => C(x).sort((a, b) => a - b).join()).sort();

describe('deal', () => {
  test('12 each, 4 on the table, first turn to the dealer\'s right', () => { const s = newMatch({ target: 51, six: false }, seeded(5), 2); expect(s.hands.map(h => h.length)).toEqual([12, 12, 12, 12]); expect(s.table).toHaveLength(4); expect(s.stock).toHaveLength(0); expect(s.turn).toBe(3); expect(new Set([...s.hands.flat(), ...s.table]).size).toBe(52); });
  test('six at a time leaves 24, dealt when hands run out', () => { const s = newMatch({ target: 51, six: true }, seeded(5), 2); expect(s.hands.map(h => h.length)).toEqual([6, 6, 6, 6]); expect(s.stock).toHaveLength(24); let r; for (let i = 0; i < 24; i++) r = play(s, s.hands[s.turn]![0]!); expect(r!.dealt).toBe(true); expect(s.phase).toBe('play'); expect(s.hands.map(h => h.length)).toEqual([6, 6, 6, 6]); expect(s.turn).toBe(3); });
});
describe('captures', () => {
  test('same rank or a sum, one or the other', () => expect(sets('d7 c3 s4 b2', 'b7')).toEqual(as('d7', 'c3 s4')));
  test('a match does not rule out a sum, and equal cards are separate choices', () => expect(sets('d5 c5 s3 b2', 'b5')).toEqual(as('d5', 'c5', 's3 b2')));
  test('courts take only their own rank', () => { expect(sets('d11 c12 s13 d10 c1', 'b11')).toEqual(as('d11')); expect(sets('d5 c6', 'b11')).toEqual([]); });
  test('courts never count in a sum', () => expect(sets('d11 c1', 'b10')).toEqual([]));
  test('ten can take four cards', () => expect(sets('d1 c2 s3 b4', 'b10')).toEqual(as('d1 c2 s3 b4')));
  test('sixteen cards on the table is quick', () => { const t0 = performance.now(); captures(C('d1 c1 s1 b1 d2 c2 s2 b2 d3 c3 s3 b3 d4 c4 s4 b4'), card('b10')); expect(performance.now() - t0).toBeLessThan(50); });
});
describe('play', () => {
  test('taking is never forced', () => { const s = at('d7', 'b7 b13'); const r = play(s, card('b7')); expect(r.taken).toEqual([]); expect(s.table).toEqual(C('d7 b7')); });
  test('an impossible capture is refused', () => { expect(() => play(at('d7 c3', 'b7 b13'), card('b7'), C('c3'))).toThrow(); expect(() => play(at('d7', 'b7'), card('b6'))).toThrow(); });
  test('scua: the table is cleared', () => { const s = at('d3 c4', 'b7 b13'); expect(play(s, card('b7'), C('d3 c4')).bonus).toEqual(['scua']); expect(s.bonus[0].scua).toBe(1); });
  test('picada: the card just laid, by the same rank', () => { const s = at('c9', 'd5 b13', 's5 b12'); play(s, card('d5')); expect(play(s, card('s5'), C('d5')).bonus).toEqual(['picada']); expect(s.bonus[1].picada).toBe(1); });
  test('picada with a court', () => { const s = at('c9', 'd12 b13', 's12 b11'); play(s, card('d12')); expect(play(s, card('s12'), C('d12')).bonus).toEqual(['picada']); });
  test('no picada in a sum, for another equal card, or after a capture', () => {
    let s = at('c2 c9', 'd5 b13', 's7 b12'); play(s, card('d5')); expect(play(s, card('s7'), C('c2 d5')).bonus).toEqual([]);
    s = at('c5 c9', 'd5 b13', 's5 b12'); play(s, card('d5')); expect(play(s, card('s5'), C('c5')).bonus).toEqual([]);
    s = at('c5 c9 b5', 'd5 b13', 's5 b12'); play(s, card('d5'), C('c5')); expect(play(s, card('s5'), C('b5')).bonus).toEqual([]);
  });
  test('scua and picada together on a bare table', () => { const s = at('', 'd5 b13', 's5 b12'); play(s, card('d5')); expect(play(s, card('s5'), C('d5')).bonus).toEqual(['scua', 'picada']); });
  test('simili and quadriglia, as in the 9 of coins example', () => { const s = at('d2 d3 d4 c13', 'd9 b13'); expect(play(s, card('d9'), C('d2 d3 d4')).bonus).toEqual(['simili', 'quadriglia']); });
  test('two of the suit is simili but no quadriglia; three mixed is quadriglia only', () => { expect(play(at('d2 d3 c13', 'd5 b13'), card('d5'), C('d2 d3')).bonus).toEqual(['simili']); expect(play(at('d2 c3 d4 c13', 'd9 b13'), card('d9'), C('d2 c3 d4')).bonus).toEqual(['quadriglia']); });
  test('last card: leftovers go to the last taker with no scua', () => { const s = at('c9 d13', 'b2'); s.hands = [C('b2'), [], [], []]; s.lastTaker = 1; const r = play(s, card('b2')); expect(r).toMatchObject({ lastCard: true, bonus: [], sweptTo: 1 }); expect(s.piles[1]).toHaveLength(3); expect(s.bonus[1].scua).toBe(0); expect(s.phase).toBe('handOver'); });
  test('last card that really clears the table is a scua', () => { const s = at('c9', 'b9'); s.hands = [C('b9'), [], [], []]; expect(play(s, card('b9'), C('c9')).bonus).toContain('scua'); });
});
describe('score', () => {
  const score = (a: string, b = '') => { const s = at(''); s.piles = [C(a), C(b)]; return scoreHand(s)[0]; };
  test('napula counts to the end of the run', () => { expect(score('s1 s2 s3 s4 s5 s6 s8').napula).toBe(6); expect(score('s1 s2 s3').napula).toBe(3); expect(score('s1 s2 s4 s5').napula).toBe(0); expect(score('s1 s2 s3 s4 s5 s6 s7 s8 s9 s10 s11 s12 s13').napula).toBe(13); });
  test('single cards', () => expect(score('s2 d10 c11')).toMatchObject({ mata: 1, des: 1, fant: 1, napula: 0, total: 3 }));
  test('cards are worth 2 from 27, nothing at 26 each; swords 1 from 7', () => { const all = Array.from({ length: 52 }, (_, i) => i), s = at(''); s.piles = [all.slice(0, 27), all.slice(27)]; expect(scoreHand(s).map(x => x.cardsPt)).toEqual([2, 0]); s.piles = [all.slice(0, 26), all.slice(26)]; expect(scoreHand(s).map(x => x.cardsPt)).toEqual([0, 0]); expect(scoreHand(s).map(x => x.swordsPt)).toEqual([0, 1]); });
  test('the higher total wins past the target; a tie plays on', () => { const s = at(''); s.piles = [C('s2'), C('d10 c11')]; s.totals = [51, 50]; expect(finishHand(s)).toBe(-1); expect(s.totals).toEqual([52, 52]); startHand(s, seeded(2)); expect(s.dealer).toBe(0); s.piles = [C('s2'), []]; s.phase = 'handOver'; expect(finishHand(s)).toBe(0); });
});
test('400 random hands: every card ends in a pile and points add up', () => {
  const rng = seeded(99);
  for (let k = 0; k < 400; k++) {
    const s = newMatch({ target: 51, six: k % 2 === 1 }, rng); let n = 0;
    while (s.phase === 'play') { const h = s.hands[s.turn]!, c = h[Math.floor(rng() * h.length)]!, o = captures(s.table, c); const before = clone(s); play(s, c, o.length && rng() < .8 ? o[Math.floor(rng() * o.length)]! : []); expect(before.hands[before.turn]).toContain(c); n++; }
    expect(n).toBe(48); expect(new Set(s.piles.flat()).size).toBe(52);
    const sc = scoreHand(s); expect(sc[0].mata + sc[1].mata).toBe(1); expect(sc[0].swordsPt + sc[1].swordsPt).toBe(1);
  }
});
