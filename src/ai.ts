// The computer players. They only ever use what a person in that seat could see: their own cards, the table and what has been taken.
import { type Card, type State, DES, FANT, MATA, bonuses, captures, clone, isSword, play, rank, scoreHand, sideOf, suitIx } from './engine';
export interface Move { card: Card; take: Card[] }
export type Level = 'easy' | 'hard';

/** What a card is roughly worth to the side that takes it. */
const WORTH = Array.from({ length: 52 }, (_, c) => 0.08 + (isSword(c) ? 0.15 + (rank(c) <= 3 ? 0.75 : Math.max(0, 0.45 - (rank(c) - 4) * 0.06)) : 0) + (c === MATA || c === DES || c === FANT ? 1 : 0));

export const moves = (s: State): Move[] => s.hands[s.turn]!.flatMap(c => [...captures(s.table, c).map(take => ({ card: c, take })), { card: c, take: [] }]);

/** How many cards of each rank this seat has not seen yet. */
function unseen(s: State): number[] {
  const n = Array<number>(14).fill(4);
  for (const l of [s.hands[s.turn]!, s.table, s.piles[0], s.piles[1]]) for (const c of l) n[rank(c)]!--;
  return n;
}
/** Quick judgement of one move: what it wins, less what it hands to the next player, who is always an opponent. */
export function quick(s: State, m: Move, un = unseen(s)): number {
  const left = m.take.length ? s.table.filter(c => !m.take.includes(c)) : [...s.table, m.card];
  let v = 0;
  if (m.take.length) { v = WORTH[m.card]! + bonuses(s, m.card, m.take).length; for (const c of m.take) v += WORTH[c]!; }
  // a player holds about a third of the unseen cards, so this is the chance that the next one has the rank
  const has = (r: number) => 1 - Math.pow(0.67, un[r]!);
  if (!m.take.length) v -= has(rank(m.card)); // picada
  let sum = 0, courts = 0, sameSuit = 0;
  for (const c of left) { const r = rank(c); if (r > 10) courts++; else sum += r; v -= WORTH[c]! * 0.45 * (r > 10 ? has(r) : 0.6 + 0.4 * has(r)); if (r < 10 && left.some(x => x !== c && suitIx(x) === suitIx(c) && rank(x) + r <= 10)) sameSuit++; }
  if (left.length === 1) v -= has(rank(left[0]!)); else if (left.length && !courts && sum <= 10) v -= has(sum); // scua
  return v - sameSuit * 0.04;
}
function best(s: State, rng: () => number, noise: number): Move {
  const un = unseen(s); let b: Move | undefined, bv = -1e9;
  for (const m of moves(s)) { const v = quick(s, m, un) + rng() * noise; if (v > bv) { bv = v; b = m; } }
  return b!;
}
/** Deals the cards this seat can't see at random among the other hands and the stock. */
export function guessHidden(s: State, rng: () => number): State {
  const g = clone(s), pool = g.stock.slice(); g.hands.forEach((h, i) => { if (i !== s.turn) pool.push(...h); });
  pool.sort((a, b) => a - b); // so that nothing about the real hands can leak into the guess
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j]!, pool[i]!]; }
  g.hands = g.hands.map((h, i) => (i !== s.turn ? pool.splice(0, h.length) : h)); g.stock = pool;
  return g;
}
/** Hard tries its best few moves by playing the hand out on guessed cards, for as long as `ms` allows or `max` guesses. */
export function choose(s: State, level: Level, rng: () => number = Math.random, ms = 350, max = 60): Move {
  if (level === 'easy') return best(s, rng, 1.6);
  const un = unseen(s), all = moves(s).map(m => ({ m, q: quick(s, m, un), t: 0 })).sort((a, b) => b.q - a.q).slice(0, 7);
  if (all.length === 1) return all[0]!.m;
  const side = sideOf(s.turn), end = performance.now() + ms; let n = 0;
  while (n < max && (n < 3 || performance.now() < end)) {
    const g = guessHidden(s, rng); n++;
    for (const a of all) {
      const r = clone(g); play(r, a.m.card, a.m.take);
      while (r.phase === 'play') { const b = best(r, rng, 0.05); play(r, b.card, b.take); }
      const sc = scoreHand(r); a.t += sc[side].total - sc[1 - side as 0 | 1].total;
    }
  }
  // few guesses say little, so the quick judgement counts for more until there are many
  const w = n / (n + 25), val = (a: typeof all[0]) => w * a.t / n + (1 - w) * a.q;
  return all.reduce((a, b) => (val(b) > val(a) ? b : a)).m;
}
