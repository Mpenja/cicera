// The rules of Cicera (pagat.com/fishing/cicera.html). No drawing here: every function takes a state and changes it.
/** A card is a number 0-51: suit index * 13 + (rank - 1). Suits: coins, cups, swords, batons. Rank 11 jack, 12 horse, 13 king. */
export type Card = number;
export type Bonus = 'scua' | 'picada' | 'simili' | 'quadriglia';
export const SUITS = 'dcsb';
export const rank = (c: Card) => (c % 13) + 1;
export const suitIx = (c: Card) => Math.floor(c / 13);
export const isSword = (c: Card) => c >= 26 && c < 39;
export const cardId = (c: Card) => `${SUITS[suitIx(c)]}${rank(c)}`;
export const card = (id: string): Card => SUITS.indexOf(id[0]!) * 13 + Number(id.slice(1)) - 1;
export const MATA = card('s2'), DES = card('d10'), FANT = card('c11');

export interface Rules { target: number; /** six cards at a time, dealt twice, instead of all twelve */ six: boolean }
export const DEFAULT_RULES: Rules = { target: 51, six: false };
export type Tally = Record<Bonus, number>;
const none = (): Tally => ({ scua: 0, picada: 0, simili: 0, quadriglia: 0 });
export interface State {
  rules: Rules; dealer: number; turn: number;
  stock: Card[]; hands: Card[][]; table: Card[];
  piles: [Card[], Card[]];     // one per side: you and seat 2, seats 1 and 3
  bonus: [Tally, Tally];
  /** The card the last player laid on the table, or -1 if they took something. */
  laid: Card;
  lastTaker: number;           // seat, or -1
  totals: [number, number]; handNo: number;
  phase: 'play' | 'handOver' | 'gameOver';
}
export const sideOf = (seat: number) => (seat % 2) as 0 | 1;
export const nextSeat = (seat: number) => (seat + 1) % 4; // seat 1 sits on your right: play runs anticlockwise

/** Every set of table cards that `c` may take: one card of its rank, or numeral cards that add up to it. Biggest first. */
export function captures(table: Card[], c: Card): Card[][] {
  const v = rank(c), out: Card[][] = [];
  for (const t of table) if (rank(t) === v) out.push([t]);
  if (v <= 10) {
    const low = table.filter(t => rank(t) < v).sort((a, b) => rank(a) - rank(b));
    const walk = (i: number, left: number, got: Card[]) => {
      if (!left) { out.push(got); return; }
      for (; i < low.length && rank(low[i]!) <= left; i++) walk(i + 1, left - rank(low[i]!), [...got, low[i]!]);
    };
    walk(0, v, []);
  }
  return out.sort((a, b) => b.length - a.length);
}
/** The points a capture earns on the spot, apart from the rule on the last card, which allows them all. */
export function bonuses(s: Pick<State, 'table' | 'laid'>, c: Card, take: Card[]): Bonus[] {
  if (!take.length) return [];
  const out: Bonus[] = [];
  if (take.length === s.table.length) out.push('scua');
  if (take.length === 1 && take[0] === s.laid && rank(take[0]!) === rank(c)) out.push('picada');
  if (take.every(t => suitIx(t) === suitIx(c))) out.push('simili');
  if (take.length >= 3) out.push('quadriglia');
  return out;
}

export function newMatch(rules: Rules, rng: () => number, dealer = Math.floor(rng() * 4)): State {
  const s: State = { rules: { ...rules }, dealer, turn: 0, stock: [], hands: [], table: [], piles: [[], []], bonus: [none(), none()], laid: -1, lastTaker: -1, totals: [0, 0], handNo: 0, phase: 'play' };
  startHand(s, rng);
  return s;
}
export function startHand(s: State, rng: () => number) {
  const d = Array.from({ length: 52 }, (_, i) => i);
  for (let i = 51; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [d[i], d[j]] = [d[j]!, d[i]!]; }
  s.handNo++; s.piles = [[], []]; s.bonus = [none(), none()]; s.laid = -1; s.lastTaker = -1; s.phase = 'play'; s.stock = d;
  dealHands(s); s.table = s.stock.splice(0, 4);
}
function dealHands(s: State) {
  s.hands = [[], [], [], []];
  for (let i = 1; i <= 4; i++) s.hands[(s.dealer + i) % 4] = s.stock.splice(0, s.rules.six ? 6 : 12);
  s.turn = nextSeat(s.dealer);
}

export interface Played { seat: number; card: Card; taken: Card[]; bonus: Bonus[]; lastCard: boolean; swept: Card[]; sweptTo: number; dealt: boolean }
/** Plays a card for the seat whose turn it is. `take` is one of captures(), or empty to leave the card on the table. */
export function play(s: State, c: Card, take: Card[] = []): Played {
  const seat = s.turn, side = sideOf(seat), hand = s.hands[seat]!;
  if (s.phase !== 'play' || !hand.includes(c)) throw new Error('not your card');
  const legal = !take.length || (new Set(take).size === take.length && take.every(t => s.table.includes(t))
    && ((take.length === 1 && rank(take[0]!) === rank(c)) || (rank(c) <= 10 && take.every(t => rank(t) <= 10) && take.reduce((a, t) => a + rank(t), 0) === rank(c))));
  if (!legal) throw new Error('illegal capture');
  const bonus = bonuses(s, c, take);
  hand.splice(hand.indexOf(c), 1);
  if (take.length) { s.table = s.table.filter(t => !take.includes(t)); s.piles[side].push(...take, c); s.lastTaker = seat; s.laid = -1; for (const b of bonus) s.bonus[side][b]++; }
  else { s.table.push(c); s.laid = c; }
  const empty = !hand.length && s.hands.every(h => !h.length);
  const r: Played = { seat, card: c, taken: take, bonus, lastCard: empty && !s.stock.length, swept: [], sweptTo: -1, dealt: false };
  s.turn = nextSeat(seat);
  if (r.lastCard) {
    if (s.table.length && s.lastTaker >= 0) { r.swept = s.table; r.sweptTo = s.lastTaker; s.piles[sideOf(s.lastTaker)].push(...s.table); s.table = []; }
    s.phase = 'handOver';
  } else if (empty) { dealHands(s); r.dealt = true; }
  return r;
}

export function napula(pile: Card[]): number { let k = 0; while (k < 13 && pile.includes(26 + k)) k++; return k >= 3 ? k : 0; }
export interface SideScore extends Tally { cards: number; cardsPt: number; swords: number; swordsPt: number; napula: number; mata: number; des: number; fant: number; total: number }
export function scoreHand(s: State): [SideScore, SideScore] {
  const one = (p: 0 | 1): SideScore => {
    const m = s.piles[p], sw = m.filter(isSword).length, b = s.bonus[p];
    const r = { ...b, cards: m.length, cardsPt: m.length > 26 ? 2 : 0, swords: sw, swordsPt: sw > 6 ? 1 : 0, napula: napula(m), mata: +m.includes(MATA), des: +m.includes(DES), fant: +m.includes(FANT), total: 0 };
    r.total = b.scua + b.picada + b.simili + b.quadriglia + r.cardsPt + r.swordsPt + r.napula + r.mata + r.des + r.fant;
    return r;
  };
  return [one(0), one(1)];
}
/** Adds the hand to the match. Returns the winning side, or -1 when another hand is needed. */
export function finishHand(s: State): number {
  const sc = scoreHand(s);
  s.totals[0] += sc[0].total; s.totals[1] += sc[1].total; s.dealer = nextSeat(s.dealer);
  const w = Math.max(...s.totals) >= s.rules.target && s.totals[0] !== s.totals[1] ? (s.totals[0] > s.totals[1] ? 0 : 1) : -1;
  s.phase = w >= 0 ? 'gameOver' : 'handOver';
  return w;
}
export const clone = (s: State): State => ({ ...s, stock: s.stock.slice(), hands: s.hands.map(h => h.slice()), table: s.table.slice(), piles: [s.piles[0].slice(), s.piles[1].slice()], bonus: [{ ...s.bonus[0] }, { ...s.bonus[1] }], totals: [s.totals[0], s.totals[1]] });
