import { choose, guessHidden, moves } from '../src/ai';
import { card, finishHand, newMatch, play, scoreHand, startHand, type State } from '../src/engine';
const seeded = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = { target: 51, six: false };
test('guessing keeps this seat\'s cards and every hand size', () => { const s = newMatch(R, seeded(3), 0), g = guessHidden(s, seeded(4)); expect(g.hands[1]).toEqual(s.hands[1]); expect(g.hands.map(h => h.length)).toEqual([12, 12, 12, 12]); expect(new Set([...g.hands.flat(), ...g.table]).size).toBe(52); expect(g.hands[2]).not.toEqual(s.hands[2]); });
test('the choice does not depend on hidden cards', () => {
  for (let k = 0; k < 12; k++) { const s = newMatch(R, seeded(k), k % 4), x: State = guessHidden(s, seeded(77)); expect(x.hands).not.toEqual(s.hands); expect(choose(x, 'hard', seeded(5), 1e9, 8)).toEqual(choose(s, 'hard', seeded(5), 1e9, 8)); }
});
test('takes an easy scua with the ten of coins', () => { const s = newMatch(R, seeded(1), 3); s.table = [card('d10')]; s.hands = [['b10', 'b13'], ['s4', 'c6'], ['d2', 'b8'], ['c1', 'd7']].map(h => h.map(card)); expect(choose(s, 'hard', seeded(2), 1e9, 10)).toEqual({ card: card('b10'), take: [card('d10')] }); });
test('hard beats easy', () => {
  const rng = seeded(21); let d = 0, t = 0, n = 0, pts = 0;
  for (let k = 0; k < 40; k++) { const s = newMatch(R, rng, k % 4); while (s.phase === 'play') { const a = performance.now(), hard = s.turn % 2 === 0, m = choose(s, hard ? 'hard' : 'easy', rng, 1e9, 20); if (hard) { t += performance.now() - a; n++; } play(s, m.card, m.take); } const sc = scoreHand(s); d += sc[0].total - sc[1].total; pts += sc[0].total + sc[1].total; }
  console.log('hard minus easy per hand', d / 40, 'ms per hard move (20 guesses)', t / n, 'points per hand', pts / 40); expect(d / 40).toBeGreaterThan(1);
}, 120_000);
test('a whole match ends', () => { const rng = seeded(4), s = newMatch(R, rng); let w = -1, h = 0; while (w < 0) { while (s.phase === 'play') { const m = choose(s, 'easy', rng); play(s, m.card, m.take); } w = finishHand(s); if (w < 0) startHand(s, rng); expect(++h).toBeLessThan(40); } expect(s.phase).toBe('gameOver'); expect(s.totals[w]).toBeGreaterThanOrEqual(51); });
