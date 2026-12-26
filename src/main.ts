import '@fontsource/almendra/latin-700.css';
import '@fontsource/berkshire-swash/latin-400.css';
import '@fontsource/uncial-antiqua/latin-400.css';
import './style.css';
import { choose, type Level } from './ai';
import { BACKS, backUrl } from './backs';
import { ENDING_MS, drop, macc } from './ending';
import { DEFAULT_RULES, DES, FANT, MATA, captures, card, cardId, finishHand, isSword, newMatch, play, rank, scoreHand, sideOf, startHand, suitIx, type Bonus, type Card, type Rules, type SideScore, type State } from './engine';
import { setSound, sfx, unlock } from './sound';
import { BUILT, check, keepFresh, renew, wasAtTable } from './update';
import { TABLES, tableById, tableUrl, type TableId } from './tables';

interface Settings { back: string; level: Level; rules: Rules; sound: boolean; table: TableId; fast: boolean }
interface Saved { s: State; opening: boolean; result: { sc: [SideScore, SideScore]; winner: number } | null; level: Level }
const load = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T; } catch { return null; } };
const store = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } };
const got = load<Partial<Settings>>('cicera:settings') ?? {};
const set: Settings = { back: 'stemma', level: 'hard', sound: true, table: 'lago', fast: false, ...got, rules: { ...DEFAULT_RULES, ...got.rules } };
const app = document.getElementById('app')!;
let game: Saved | null = load<Saved>('cicera:game');
let run = 0;            // changes whenever the table is left, so old animations stop
let screen: 'home' | 'table' = 'home';
const apply = () => {
  const tb = tableById(set.table), root = document.documentElement; set.table = root.dataset.table = tb.id;
  if (!BACKS.some(b => b.id === set.back)) set.back = BACKS[0]!.id; // a back that has since been replaced
  root.style.setProperty('--felt2', tb.edge); root.style.setProperty('--cloth', `url("${tableUrl(tb.id)}")`); root.style.setProperty('--back', `url("${backUrl(set.back)}")`);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', tb.edge);
  setSound(set.sound); store('cicera:settings', set);
};
const save = () => store('cicera:game', game);
const NAMES = ['You', 'Faustì', 'Catina', 'Giovita'], SIDES = ['Us', 'Them'];
const ASPECT = 400 / 832;
const RANKS = ['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'horse', 'king'], SUIT = ['coins', 'cups', 'swords', 'batons'];
const nameOf = (c: Card) => `${RANKS[rank(c) - 1]} of ${SUIT[suitIx(c)]}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const pts = (n: number) => `${n} point${n === 1 ? '' : 's'}`;

type Kid = Node | string | null | false;
function h(tag: string, props: Record<string, unknown> = {}, ...kids: Kid[]): HTMLElement {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'on') e.addEventListener('click', v as () => void);
    else if (k === 'class') e.className = String(v);
    else if (v !== undefined && v !== false) e.setAttribute(k, String(v));
  }
  for (const k of kids) if (k) e.append(k);
  return e;
}
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, set.fast ? ms * 0.5 : ms));
const img = (c: Card) => h('img', { src: `${import.meta.env.BASE_URL}cards/${cardId(c)}.webp`, alt: cap(nameOf(c)), draggable: 'false' });

// ───────── home ─────────
const PIP = 'M12 1L14.200 8.300L21 5.500L16.600 11.300L23 12L16.600 12.700L21 18.500L14.200 15.700L12 23L9.800 15.700L3 18.500L7.400 12.700L1 12L7.400 11.300L3 5.500L9.800 8.300Z';
const ICONS = {
  backs: '<rect x="3.5" y="6" width="9" height="15" rx="1.6" transform="rotate(-10 8 13)"/><rect x="11" y="4" width="9" height="15" rx="1.600" transform="rotate(8 15 12)" fill="var(--tile)"/>',
  options: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  rules: '<path d="M12 6.5C10 5 7 4.6 3.5 5v13c3.5-.4 6.500 0 8.500 1.500c2-1.500 5-1.900 8.500-1.500V5C17 4.600 14 5 12 6.500zM12 6.500v13"/>',
  credits: '<path d="M4 20c1-6 5-12 15-16c0 8-5 12-11 12M4 20l5-6"/>',
};
/** Inline drawing, only ever from the fixed strings in this file. */
function svg(box: string, inner: string, cls = ''): Element { const tp = document.createElement('template'); tp.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" class="${cls}" aria-hidden="true">${inner}</svg>`; return tp.content.firstElementChild!; }
function title(): HTMLElement {
  const word = (dy: number, attr: string) => `<text x="180" y="${82 + dy}" text-anchor="middle" ${attr}>CICERA</text>`;
  return h('h1', { class: 'mark', 'aria-label': 'Cicera' }, svg('0 0 360 168', `
    <defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="#fff3c9"/><stop offset=".6" stop-color="#e4b554"/><stop offset="1" stop-color="#b98327"/></linearGradient></defs>
    <g class="word">${word(6, 'fill="#04141c" opacity=".5"')}${word(2.5, 'fill="#8f1f1c"')}${word(0, 'fill="url(#gold)"')}</g>
    <g stroke="#5a1210" stroke-width="1.600" stroke-linejoin="round"><path d="M72 128L40 136L52 142L44 154L84 148zM288 128L320 136L308 142L316 154L276 148z" fill="#8f1f1c"/><path d="M64 116H296V145H64z" fill="#c8352c"/></g>
    <text class="motto" x="180" y="137" text-anchor="middle" fill="#fdf6e0">Leonessa d’Italia</text>`));
}
function home() {
  if (renew()) return;
  run++; screen = 'home'; app.replaceChildren();
  const fan = h('div', { class: 'fan' });
  ['b1', 'd2', 'c11', 's3', 'c1'].forEach((id, i) => { const e = img(card(id)); e.style.transform = `translateX(-50%) rotate(${(i - 2) * 14}deg)`; fan.append(e); });
  const live = game && game.s.phase !== 'gameOver';
  const start = () => { unlock(); game = { s: newMatch(set.rules, Math.random), opening: true, result: null, level: set.level }; save(); table(true); };
  app.append(h('div', { class: 'home' }, h('div', {}, title(), fan), h('div', {},
    seg<Level>('Computer players', [['Easy', 'easy'], ['Hard', 'hard']], set.level, v => { set.level = v; if (game) game.level = v; save(); }),
    live && plaque('Continue', `${game!.s.totals[0]} to ${game!.s.totals[1]}`, () => { unlock(); table(false); }),
    plaque('New game', '', start, !!live),
    h('nav', { class: 'tiles' }, tile('Card backs', ICONS.backs, backs), tile('Options', ICONS.options, options), tile('How to play', ICONS.rules, rules), tile('Credits', ICONS.credits, credits)))));
}
function plaque(text: string, note: string, on: () => void, quiet = false) {
  const pip = () => svg('0 0 24 24', `<path d="${PIP}" fill="currentColor"/>`, 'pip');
  const b = h('button', { class: `plaque${quiet ? ' quiet' : ''}`, on });
  b.append(pip(), h('span', {}, h('b', { class: 'serif' }, text), note ? h('small', {}, note) : null), pip()); return b;
}
const tile = (text: string, icon: string, on: () => void) => { const b = h('button', { on }); b.append(h('i', {}, svg('0 0 24 24', `<g fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${icon}</g>`)), text); return b; };
function seg<T>(label: string, opts: [string, T][], cur: T, pick: (v: T) => void) {
  const box = h('div', { class: 'seg', role: 'group', 'aria-label': label });
  opts.forEach(([text, v]) => box.append(h('button', { 'aria-pressed': v === cur, on: () => { pick(v); apply(); [...box.children].forEach((c, i) => c.setAttribute('aria-pressed', String(opts[i]![1] === v))); } }, text)));
  return box;
}

// ───────── sheets ─────────
function sheet(title: string, ...kids: Kid[]) {
  const e = h('section', { class: 'sheet', role: 'dialog', 'aria-label': title }, h('header', {}, h('h1', { class: 'serif' }, title), h('button', { class: 'done', on: () => { e.remove(); if (screen === 'home') home(); } }, 'Done')), ...kids);
  app.append(e); return e;
}
const H = (text: string) => h('h2', { class: 'serif' }, text);
const P = (text: string) => h('p', {}, text);
const UL = (...l: string[]) => h('ul', {}, ...l.map(x => h('li', {}, x)));
function picker(cls: string, label: string, items: { id: string; name: string; note: string }[], cur: () => string, choose: (id: string) => void, pic: (id: string) => Node) {
  const box = h('div', { class: `backs ${cls}`, role: 'group', 'aria-label': label });
  items.forEach(b => box.append(h('button', { 'aria-pressed': cur() === b.id, 'data-id': b.id, on: () => { choose(b.id); apply(); box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.id === b.id))); } }, pic(b.id), h('b', {}, b.name), h('small', {}, b.note))));
  return box;
}
function backs() {
  sheet('Card backs', P('Twelve, all from Brescia, from Roman Brixia to today.'),
    picker('grid', 'Card backs', BACKS, () => set.back, id => { set.back = id; }, id => { const i = h('img', { class: 'bkimg', src: backUrl(id), alt: '', draggable: 'false' }); i.style.aspectRatio = String(ASPECT); return i; }));
}
function toggle(label: string, note: string, cur: boolean, f: (v: boolean) => void) {
  const b = h('button', { class: 'row', role: 'switch', 'aria-checked': cur, on: () => { cur = !cur; b.setAttribute('aria-checked', String(cur)); f(cur); apply(); } }, h('span', {}, label, h('small', {}, note)), h('span', { class: 'sw' }));
  return b;
}
/** Which version this is, and a way to ask for a newer one. */
function version() {
  const says = h('small', { 'aria-live': 'polite' }, `This version: ${BUILT.toLocaleString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}`);
  const b = h('button', { class: 'row', on: async () => { says.textContent = 'Looking for a newer version'; const c = await check(); says.textContent = c === 'latest' ? 'You have the newest version.' : c === 'offline' ? 'Couldn\'t check. Are you online?' : 'Getting the new version. It opens by itself.'; } }, h('span', {}, 'Check for updates', says));
  return b;
}
function options() {
  sheet('Options', H('Table'), picker('cloths', 'Table', TABLES, () => set.table, id => { set.table = id as TableId; }, id => h('span', { class: 'cloth', style: `background-image:url("${tableUrl(id)}")` }, img(card('c11')), img(card('s2')))),
    H('Play'), toggle('Sound', 'Cards and bonus points', set.sound, v => { set.sound = v; unlock(); }), toggle('Faster play', 'Shorter pauses between turns', set.fast, v => { set.fast = v; }),
    H('House rules'), P('These apply from your next new game.'),
    h('p', { class: 'lab' }, 'Cards in hand'), seg('Cards in hand', [['All 12', false], ['6, then 6 more', true]], set.rules.six, v => { set.rules.six = v; }),
    h('p', { class: 'lab' }, 'Points to win'), seg('Points to win', [31, 51, 101].map(v => [String(v), v] as [string, number]), set.rules.target, v => { set.rules.target = v; }),
    H('Updates'), version());
}
const BONUS: Record<Bonus, { name: string; what: string; long: string }> = {
  scua: { name: 'Scùa', what: 'Clearing the table', long: 'One point each time a capture leaves the table empty. Picking up the leftovers at the end of the hand doesn\'t count.' },
  picada: { name: 'Picada', what: 'Taking the card just played', long: 'One point for taking the card that the player before you has just put down, with a card of the same rank.' },
  simili: { name: 'Simili', what: 'All of one suit', long: 'One point when the cards you take are all the same suit as the card you play.' },
  quadriglia: { name: 'Quadriglia', what: 'Three or more at once', long: 'One point for taking three or more cards from the table in one go.' },
};
const ORDER: Bonus[] = ['scua', 'picada', 'simili', 'quadriglia'];
const PRIZES: [Card, string][] = [[MATA, 'La Mata'], [DES, 'Dés Bèl'], [FANT, 'Fànt Cagnì']];
function rules() {
  sheet('How to play',
    P('Cicera is Brescia\'s own cousin of Scopa. You and Catina, across the table, play against Faustì and Giovita. The first side to 51 wins.'),
    H('Your turn'), P('Tap a card to lift it. The game names it and shows what it can take. Tap it again to play it, or use the buttons. Tap a card on the table to see its name.'),
    H('Taking cards'), P('Everyone gets 12 cards, and four go face up on the table. A card can take:'), UL('one card of the same rank', 'or several number cards that add up to it: a 9 takes a 2, a 3 and a 4'),
    P('The jack, horse and king have no number, so each takes only its own rank. You never have to take: you can always leave your card on the table.'),
    P('At the end of the hand, whoever took cards last gets what is left on the table.'),
    H('Points as you play'), h('ul', {}, ...ORDER.map(b => h('li', {}, h('b', {}, BONUS[b].name), `: ${BONUS[b].long.charAt(0).toLowerCase()}${BONUS[b].long.slice(1)}`))), P('One capture can earn several of these.'),
    H('Points at the end'), UL('Most cards, 27 or more: 2', 'Most swords, 7 or more: 1', 'Napula, the ace, 2 and 3 of swords: 3, and 1 more for each sword that follows without a gap', 'La Mata, the 2 of swords: 1', 'Dés Bèl, the 10 of coins: 1', 'Fànt Cagnì, the jack of cups with his little dog: 1'),
    P('If both sides pass 51 in the same hand, the higher score wins. If they are level, you play another hand.'));
}
function credits() {
  const links = (...l: [string, string][]) => h('p', { class: 'src' }, ...l.map(([text, u]) => h('a', { href: u, target: '_blank', rel: 'noopener' }, text)));
  sheet('Credits', H('Cards'), P('Bresciane cards by Dal Negro of Treviso, from the Italian-decks collection by mhamilt, listed there as GPL-3.0. Squared up and evened out for this game. The design belongs to its maker.'), links(['Italian-decks', 'https://github.com/mhamilt/Italian-decks']),
    H('Card backs, tables and sounds'), P('Made for this game and its sister, Cirulla. The cards and the shuffle were recorded at a real card table.'),
    H('Rules'), P('Based on the page at pagat.com, from a contribution by Virgilio Ferrari. Some Brescian card names come from Wikipedia.'), links(['pagat.com', 'https://www.pagat.com/fishing/cicera.html'], ['Wikipedia', 'https://en.wikipedia.org/wiki/Cicera']),
    H('Typefaces'), P('Uncial Antiqua, Berkshire Swash and Almendra, SIL Open Font License.'));
}

// ───────── table ─────────
let board: HTMLElement, scoreEl: HTMLElement, tags: HTMLElement[] = [], els: HTMLElement[] = [];
let busy = true, pick: { c: Card; opts: Card[][] } | null = null, panel: HTMLElement | null = null, peekEl: HTMLElement | null = null;
let hot = new Set<Card>(), floating: { c: Card; x: number; y: number; k: number } | null = null;
const BASE = 190; // every card is this tall, and is scaled into place

function table(fresh: boolean) {
  run++; screen = 'table'; app.replaceChildren(); pick = null; panel = peekEl = null; hot.clear(); floating = null;
  scoreEl = h('div', { class: 'score', 'aria-live': 'polite' });
  const icon = (d: string) => svg('0 0 24 24', `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`);
  const btn = (label: string, d: string, on: () => void) => { const b = h('button', { 'aria-label': label, on }), i = icon(d); i.setAttribute('width', '24'); b.append(i); return b; };
  board = h('div', { class: 'board' }); board.addEventListener('click', e => { if (e.target === board && pick) { closePanel(); layout(); } });
  board.style.setProperty('--h', `${BASE}px`); board.style.setProperty('--w', `${BASE * ASPECT}px`);
  app.append(h('div', { class: 'bar' }, btn('Back to menu', 'M15 5l-7 7 7 7', home), scoreEl, btn('How to play', 'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500v.01M12 3a9 9 0 1 0 .01 0', rules)), board);
  els = Array.from({ length: 52 }, (_, c) => { const e = h('div', { class: 'card', 'data-card': cardId(c), on: () => tap(c) }, h('div', { class: 'bk' }), img(c)); board.append(e); return e; });
  tags = NAMES.map(() => { const g = h('div', { class: 'tag' }); board.append(g); return g; });
  if (fresh || game!.opening) void dealIn(); else { layout(); if (game!.result) results(); else void loop(); }
}
interface Geo { W: number; H: number; hh: number; cols: number; rows: number; top: number; sh: number; bandY: number; handY: number; tx: number; tw: number; ty: number; th: number }
const GAP = 4;
function geo(): Geo {
  const W = board.clientWidth, H = board.clientHeight, n = Math.max(1, game!.s.hands[0]!.length);
  const rows = n > 6 ? 2 : 1, cols = Math.ceil(n / rows);
  const hh = Math.min((W - 14 - GAP * (Math.max(cols, 4) - 1)) / Math.max(cols, 4) / ASPECT, rows === 2 ? H * 0.187 : H * 0.235);
  const top = Math.min(H * 0.105, 78), sh = Math.min(H * 0.085, 60), handY = H - rows * hh - (rows - 1) * GAP - 10, bandY = handY - 62, side = sh * ASPECT + 14;
  return { W, H, hh, cols, rows, top, sh, bandY, handY, tx: side, tw: W - side * 2, ty: top + 34, th: bandY - top - 40 };
}
function tableSpots(g: Geo, n: number): { x: number; y: number; h: number }[] {
  if (!n) return [];
  const gap = 7; let b = { h: 0, cols: 1 };
  for (let cols = Math.min(n, 3); cols <= Math.max(3, Math.min(n, 9)); cols++) {
    const rows = Math.ceil(n / cols), ch = Math.min((g.th - gap * (rows - 1)) / rows, (g.tw - gap * (cols - 1)) / cols / ASPECT, g.H * 0.21);
    if (ch > b.h + 1) b = { h: ch, cols };
  }
  const rows = Math.ceil(n / b.cols), w = b.h * ASPECT, totalH = rows * b.h + (rows - 1) * gap;
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / b.cols), inRow = Math.min(b.cols, n - r * b.cols);
    return { x: g.tx + (g.tw - inRow * w - (inRow - 1) * gap) / 2 + (i % b.cols) * (w + gap), y: g.ty + (g.th - totalH) / 2 + r * (b.h + gap), h: b.h };
  });
}
const sorted = (l: Card[]) => l.slice().sort((a, b) => rank(a) - rank(b) || a - b);
/** Puts every card where the state says it is; the style sheet does the moving. */
function layout(delay?: (c: Card) => number) {
  if (screen !== 'table') return;
  const g = geo(), s = game!.s, a = ASPECT, mineNow = !busy && s.turn === 0 && s.phase === 'play'; unpeek();
  const put = (c: Card, x: number, y: number, ht: number, up: boolean, zi: number) => {
    const e = els[c]!; e.style.transitionDelay = delay ? `${delay(c)}ms` : '0ms';
    e.style.transform = `translate(${x}px,${y}px) scale(${ht / BASE})`; e.style.zIndex = String(zi);
    const mine = s.hands[0]!.includes(c), onTable = s.table.includes(c);
    e.classList.toggle('up', up); e.classList.toggle('hot', hot.has(c) || (!!pick && onTable && pick.opts.some(o => o.includes(c)))); e.classList.toggle('pick', pick?.c === c);
    e.classList.toggle('dim', !!pick && onTable && !pick.opts.some(o => o.includes(c)));
    e.classList.toggle('mine', mine); e.classList.toggle('wait', mine && !mineNow);
    if (mine) { e.setAttribute('role', 'button'); e.setAttribute('tabindex', '0'); e.setAttribute('aria-label', cap(nameOf(c))); } else { e.removeAttribute('role'); e.removeAttribute('tabindex'); e.removeAttribute('aria-label'); }
  };
  s.stock.forEach((c, i) => put(c, 12 + i * 0.25, 8 - i * 0.12, g.top, false, i));
  const spots = tableSpots(g, s.table.length); s.table.forEach((c, i) => { const p = spots[i]!; put(c, p.x, p.y, p.h, true, 28 + i); });
  const hand = sorted(s.hands[0]!), w = g.hh * a;
  hand.forEach((c, i) => {
    const r = Math.floor(i / g.cols), inRow = Math.min(g.cols, hand.length - r * g.cols), up = pick?.c === c, k = up ? (g.rows === 2 ? 1.12 : 1.04) : 1;
    put(c, Math.min(Math.max((g.W - inRow * w - (inRow - 1) * GAP) / 2 + (i % g.cols) * (w + GAP) - w * (k - 1) / 2, 2), g.W - w * k - 2), g.handY + r * (g.hh + GAP) - (!up ? 0 : g.rows === 2 && r === 0 ? 3 : g.hh * (k - 1)), g.hh * k, true, up ? 69 : 50 + i); // never over the buttons or the choice panel
  });
  const o = s.hands[2]!, ow = g.top * a, step = Math.min(ow * 0.72, (g.W - 2 * (ow + 34) - ow) / 11);
  o.forEach((c, i) => put(c, (g.W - ow - step * (o.length - 1)) / 2 + i * step, 8, g.top, false, 20 + i));
  const stackTop = [0, 0, 0, 0];
  for (const seat of [1, 3]) {
    const hd = s.hands[seat]!, st = Math.min(g.sh * 0.42, (g.th - g.sh - 24) / 11), tot = g.sh + st * Math.max(0, hd.length - 1), y0 = g.ty + 12 + (g.th - 12 - tot) / 2; stackTop[seat] = y0;
    hd.forEach((c, i) => put(c, seat === 1 ? g.W - g.sh * a - 6 : 6, y0 + i * st, g.sh, false, 20 + i));
  }
  const ph = [52, g.top], px = [g.W - 12 - 52 * a, g.W - 12 - g.top * a], py = [g.bandY + 5, 8];
  s.piles.forEach((p, side) => p.forEach((c, i) => put(c, px[side]! - Math.min(i, 26) * 0.25, py[side]! - Math.min(i, 26) * 0.2, ph[side]!, false, i)));
  if (floating) put(floating.c, floating.x, floating.y, floating.k, true, 75);
  const at: [number, number][] = [[g.W / 2, g.bandY + 21], [g.W, (stackTop[1] ?? 0) - 22], [g.W / 2, g.top + 11], [0, (stackTop[3] ?? 0) - 22]];
  tags.forEach((e, i) => {
    const on = s.turn === i && s.phase === 'play'; e.className = `tag${on ? ' on' : ''}`;
    const who = i === 0 && mineNow ? 'Your turn' : NAMES[i]!; e.textContent = s.dealer !== i ? who : i % 2 ? `${who}\ndeals` : `${who} ${i ? '(dealer)' : who === 'You' ? '(dealer)' : ''}`;
    const half = e.offsetWidth / 2 + 5; e.style.left = `${Math.min(Math.max(at[i]![0], half), g.W - half)}px`; e.style.top = `${at[i]![1] - (i % 2 && s.dealer === i ? 18 : 0)}px`; e.style.visibility = i === 0 && panel ? 'hidden' : '';
  });
  badge(0, px[0]! - 20, g.bandY + 22); badge(1, px[1]! + ow / 2, g.top + 12);
  if (panel?.classList.contains('act')) { panel.style.top = `${g.bandY + 5}px`; panel.style.width = `${px[0]! - 40}px`; }
  scoreEl.replaceChildren(...SIDES.map((n, i) => h('span', {}, n, h('b', {}, String(s.totals[i as 0 | 1])))), h('i', {}, `to ${s.rules.target}`));
}
const bonusSum = (s: State, side: 0 | 1) => ORDER.reduce((a, b) => a + s.bonus[side][b], 0);
function badge(side: 0 | 1, x: number, y: number) {
  let b = board.querySelector<HTMLElement>(`.tag.b${side}`), n = bonusSum(game!.s, side);
  if (!b) { b = h('div', { class: `tag b${side}` }); board.append(b); }
  b.replaceChildren(...(n ? [h('em', { title: 'Points won in play this hand' }, `+${n}`)] : [])); b.style.left = `${x}px`; b.style.top = `${y}px`;
}
/** The red ribbon for the big moments. It carries its own background, so it reads over the cards. */
let ribbons = 0;
const ribbon = (text: string) => { const id = `say${ribbons++}`; return svg('0 0 390 112', `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#df4a3b"/><stop offset="1" stop-color="#a92823"/></linearGradient></defs><path d="M4 40l58-10v62l-58 10l18-32zM386 40l-58-10v62l58 10l-18-32z" fill="#7d1a18" stroke="#e8bd5c" stroke-width="2"/><path d="M38 20q157-24 314 0l12 36l-12 34q-157-24-314 0l-12-34z" fill="url(#${id}g)" stroke="#f0c766" stroke-width="3.500" stroke-linejoin="round"/><path d="M46 28q149-22 298 0M46 80.500q149-22 298 0" fill="none" stroke="#f0c766" stroke-width="1.200"/><path id="${id}" d="M40 74q155-22 310 0" fill="none"/><text text-anchor="middle"${text.length > 9 ? ' style="font-size:44px"' : ''}><textPath href="#${id}" startOffset="50%">${text}</textPath></text>`); };
async function say(big: string[], small = '', ms = 1350) { const e = h('div', { class: 'say', role: 'status', 'aria-label': `${big.join(' ')} ${small}` }, ...big.map(ribbon) as unknown as Node[], small ? h('span', {}, small) : null); e.style.animationDuration = `${(set.fast ? ms * 0.5 : ms) + 100}ms`; board.append(e); await wait(ms); e.remove(); }

const STEP = 42;
async function dealCards(order: Card[]) { layout(c => Math.max(0, order.indexOf(c)) * STEP); sfx.deal(order.length, STEP / 1000); await wait(0); await new Promise(r => setTimeout(r, order.length * STEP + 450)); }
const dealOrder = (s: State) => [1, 2, 3, 4].flatMap(i => { const l = s.hands[(s.dealer + i) % 4]!; return (s.dealer + i) % 4 ? l : sorted(l); });
async function dealIn() {
  const me = run, s = game!.s, real = { hands: s.hands, table: s.table, stock: s.stock }; busy = true;
  // draws the full pack without leaving it in the game, so that a save at any moment holds the real deal
  Object.assign(s, { stock: [...s.stock, ...s.table, ...s.hands.flat()], table: [], hands: [[], [], [], []] }); layout(); Object.assign(s, real);
  await wait(400); if (me !== run) return;
  if (!set.fast && sfx.shuffle()) await wait(2250); if (me !== run) return;
  await dealCards([...dealOrder(s), ...s.table]); if (me !== run) return;
  game!.opening = false; save(); void loop();
}
/** Runs the computer's turns until it is yours. */
async function loop() {
  const me = run;
  for (;;) {
    const s = game!.s;
    if (s.phase !== 'play') return endHand();
    if (s.turn === 0) { busy = false; layout(); return; }
    busy = true; layout(); await wait(420); if (me !== run) return;
    const m = choose(s, game!.level, Math.random, set.fast ? 180 : 320); await wait(60); if (me !== run) return;
    await move(m.card, m.take); if (me !== run) return;
  }
}
/** What to call out for a capture: the points won on the spot, then any prize card. */
async function call(seat: number, bonus: Bonus[], cards: Card[]) {
  const prizes = PRIZES.filter(([c]) => cards.includes(c)), all = [...bonus.map(b => BONUS[b].name), ...prizes.map(p => p[1])]; if (!all.length) return;
  const what = [...bonus.map(b => BONUS[b].what.toLowerCase()), ...prizes.map(([c]) => `the ${nameOf(c)}`)], n = all.length;
  await say(all.map(x => `${x}!`), `${NAMES[seat]}: ${n > 1 ? pts(n) : `${what[0]}, 1 point`}`, 1350 + 350 * (n - 1));
}
async function move(c: Card, take: Card[]) {
  const me = run, s = game!.s, g = geo(); closePanel(); busy = true;
  const seat = s.turn;
  if (take.length) {
    const p = tableSpots(g, s.table.length)[s.table.indexOf(take[0]!)]!; floating = { c, x: Math.min(p.x + p.h * ASPECT * 0.3, g.W - p.h * ASPECT - 4), y: Math.min(p.y + p.h * 0.3, g.bandY - p.h * 0.7), k: p.h };
    hot = new Set([...take, c]); layout(); if (take.length === s.table.length) sfx.slap(); else sfx.card(); await wait(seat ? 1050 : 620); if (me !== run) return;
  }
  const r = play(s, c, take); floating = null; hot.clear(); save();
  // when this play also ends the hand or deals new cards, show that afterwards
  const { hands, stock, table: tbl, piles } = s;
  if (r.dealt) { s.stock = [...stock, ...hands.flat()]; s.hands = [[], [], [], []]; }
  if (r.swept.length) { const sd = sideOf(r.sweptTo); s.piles = [piles[0], piles[1]]; s.piles[sd] = piles[sd].filter(x => !r.swept.includes(x)); s.table = r.swept; }
  layout(); if (r.bonus.includes('scua')) sfx.scopa(); else if (r.bonus.length) { sfx.take(); sfx.chime(); } else if (take.length) sfx.take(); else sfx.card();
  Object.assign(s, { hands, stock, table: tbl, piles });
  if (take.length) await call(seat, r.bonus, [c, ...take]);
  if (!r.bonus.length) await wait(seat ? 460 : 340); if (me !== run) return;
  if (r.dealt) await dealCards(dealOrder(s));
  else if (r.swept.length) { layout(); sfx.take(); await wait(700); if (me === run) await call(r.sweptTo, [], r.swept); }
}
function unpeek() { peekEl?.remove(); peekEl = null; }
function closePanel() { panel?.remove(); panel = null; pick = null; }
async function go(c: Card, take: Card[]) { if (busy) return; const me = run; await move(c, take); if (me === run) void loop(); }
function tap(c: Card) {
  const s = game!.s; unlock();
  const mine = !busy && s.turn === 0 && s.phase === 'play';
  if (s.table.includes(c)) {
    const o = mine && pick ? pick.opts.filter(x => x.includes(c)) : [];
    if (o.length === 1) { void go(pick!.c, o[0]!); return; }
    unpeek(); const b = els[c]!.getBoundingClientRect(), q = board.getBoundingClientRect(); peekEl = h('div', { class: 'peek' }, cap(nameOf(c))); board.append(peekEl);
    const half = peekEl.offsetWidth / 2 + 4; peekEl.style.left = `${Math.min(Math.max(b.left - q.left + b.width / 2, half), q.width - half)}px`; peekEl.style.top = `${b.top - q.top - 3}px`; const me = peekEl; setTimeout(() => me.remove(), 1600); return;
  }
  if (!mine || !s.hands[0]!.includes(c)) return;
  if (pick?.c === c) { if (pick.opts.length < 2) void go(c, pick.opts[0] ?? []); return; }
  closePanel(); const opts = captures(s.table, c); pick = { c, opts };
  const sum = (o: Card[]) => o.map(x => RANKS[rank(x) - 1]).join(' + ');
  if (opts.length < 2) panel = h('div', { class: 'act', role: 'group', 'aria-label': cap(nameOf(c)) }, h('span', {}, cap(nameOf(c))), opts.length ? h('button', { 'data-act': 'leave', class: 'alt', on: () => void go(c, []) }, 'Leave it') : null, h('button', { 'data-act': 'play', on: () => void go(c, opts[0] ?? []) }, opts.length ? 'Take' : 'Lay it down'));
  else panel = h('div', { class: 'tray', role: 'dialog', 'aria-label': 'What to take' }, h('header', {}, h('span', {}, `Take what with the ${nameOf(c)}?`), h('button', { on: () => { closePanel(); layout(); } }, 'Cancel')),
    h('div', { class: 'opts' }, ...opts.map(o => h('button', { 'data-take': o.map(cardId).join('+'), on: () => void go(c, o) }, h('div', {}, ...o.map(img)), o.length === s.table.length ? 'Scùa!' : o.length === 1 ? 'Same rank' : sum(o))), h('button', { class: 'alt', 'data-act': 'leave', on: () => void go(c, []) }, 'Leave it')));
  board.append(panel); layout();
}
async function endHand() {
  const me = run, s = game!.s; busy = true; layout();
  const sc = scoreHand(s), winner = finishHand(s); game!.result = { sc, winner }; save(); await wait(500);
  if (winner >= 0 && me === run) await ending(winner === 0);
  if (me === run) results();
}
/** The whole game is over: this fills the screen, and only its own button leads on to the score card. */
function ending(win: boolean) {
  const s = game!.s, big = win ? 'Avete vinto!' : 'Avete perso!';
  return new Promise<void>(done => {
    const go = h('button', { class: 'go-on', disabled: '', on: () => { box.remove(); done(); } }, 'See the points') as HTMLButtonElement;
    const rib = h('div', { class: 'rib' }); rib.append(ribbon(big)); const pts = h('div', { class: 'pts' }, ...([0, 1] as const).map(i => h('span', {}, SIDES[i]!, h('b', {}, String(s.totals[i])))));
    const box = h('section', { class: `ending ${win ? 'win' : 'lose'}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': `${big} ${win ? 'You two win' : 'They win'}, ${s.totals[0]} to ${s.totals[1]}` });
    app.append(box); macc(box, win); box.append(rib, pts, go); drop(rib, pts, win);
    setTimeout(() => { go.disabled = false; go.focus({ preventScroll: true }); }, ENDING_MS);
  });
}
function results() {
  const s = game!.s, { sc: [a, b], winner } = game!.result!;
  const minis = (cs: Card[]) => (cs.length ? h('div', { class: 'minis' }, ...cs.map(img)) : h('span', {}, 'None'));
  const both = (f: (i: 0 | 1) => Kid) => ([0, 1] as const).map(i => h('div', { class: 'side' }, h('b', {}, SIDES[i]!), f(i)));
  const swords = [0, 1].map(i => s.piles[i as 0 | 1].filter(isSword).sort((x, y) => x - y));
  const row = (name: string, what: string, x: number, y: number, explain: () => Kid[], dx?: number, dy?: number) => {
    const td = (v: number, d?: number) => h('td', { class: `pt${v ? '' : ' zero'}` }, String(v), d === undefined ? null : h('small', {}, String(d)));
    return h('tr', { class: 'ex', on: () => explainer(name, what, explain()) }, h('td', {}, h('button', { 'aria-label': `${name}: explain` }, name), h('small', {}, what)), td(x, dx), td(y, dy));
  };
  const prize = (c: Card, name: string, text: string, x: number, y: number) => row(name, cap(`the ${nameOf(c)}`), x, y, () => [P(text), minis([c]), P(`Taken this hand by: ${x ? SIDES[0] : SIDES[1]}`)]);
  app.append(h('section', { class: 'sheet points', role: 'dialog', 'aria-label': 'Score card' }, h('header', {}, h('h1', { class: 'serif' }, winner < 0 ? `${['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'][s.handNo - 1] ?? 'Another'} hand` : winner === 0 ? 'You two win!' : 'They win')),
    h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, ''), ...SIDES.map(x => h('th', {}, x)))), h('tbody', {},
      ...ORDER.map(k => row(BONUS[k].name, BONUS[k].what, a[k], b[k], () => [P(BONUS[k].long)])),
      row('Carte', 'Most cards', a.cardsPt, b.cardsPt, () => [P('Two points for taking more than half the deck: 27 cards or more. At 26 each, nobody scores.'), ...both(i => h('span', {}, `${[a, b][i]!.cards} cards`))], a.cards, b.cards),
      row('Spade', 'Most swords', a.swordsPt, b.swordsPt, () => [P('One point for taking 7 or more of the 13 swords.'), ...both(i => minis(swords[i]!))], a.swords, b.swords),
      row('Napula', 'The run of swords', a.napula, b.napula, () => [P('Take the ace, 2 and 3 of swords for 3 points. Each next sword in the row adds 1 more, up to 13. A gap ends the run.'), ...both(i => { const n = [a, b][i]!.napula; return n ? minis(swords[i]!.slice(0, n)) : h('span', {}, 'No run'); })]),
      prize(MATA, 'La Mata', 'One point for the 2 of swords, on top of any napula.', a.mata, b.mata), prize(DES, 'Dés Bèl', 'One point for the "beautiful ten".', a.des, b.des), prize(FANT, 'Fànt Cagnì', 'One point for the jack with the little dog. He is also called San Rocc, after the saint who is always shown with one.', a.fant, b.fant),
      h('tr', { class: 'sum' }, h('td', {}, 'Total'), h('td', {}, String(a.total)), h('td', {}, String(b.total))))),
    h('div', { class: 'race' }, ...SIDES.flatMap((n, i) => { const t = s.totals[i as 0 | 1], bar = h('i'); bar.style.width = `${Math.min(100, t / s.rules.target * 100)}%`; return [h('div', {}, h('span', { style: 'all:unset' }, n), h('span', { style: 'all:unset' }, `${t} / ${s.rules.target}`)), h('span', { class: i ? 'them' : '' }, bar)]; })),
    h('button', { class: winner < 0 ? 'big' : 'big again', 'data-next': '1', on: () => {
      unlock(); game!.result = null;
      if (winner < 0) startHand(s, Math.random); else game = { s: newMatch(set.rules, Math.random), opening: true, result: null, level: set.level };
      game!.opening = true; save(); table(true);
    } }, winner < 0 ? 'Next hand' : 'Play again'), h('button', { class: 'big alt', on: home }, 'Menu')));
}
function explainer(name: string, what: string, body: Kid[]) {
  const back = document.activeElement as HTMLElement | null;
  const close = () => { veil.remove(); removeEventListener('keydown', esc); back?.focus?.({ preventScroll: true }); };
  const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') close(); };
  const ok = h('button', { class: 'big', on: close }, 'Got it');
  const veil = h('div', { class: 'veil' }, h('div', { class: 'excard', role: 'dialog', 'aria-modal': 'true', 'aria-label': name }, h('h2', { class: 'serif' }, name), h('p', { class: 'mean' }, what), ...body, ok));
  veil.addEventListener('click', ev => { if (ev.target === veil) close(); });
  addEventListener('keydown', esc); app.append(veil); ok.focus({ preventScroll: true });
}
addEventListener('resize', () => { if (screen === 'table') layout(); });
addEventListener('keydown', ev => { const el = ev.target as HTMLElement; if ((ev.key === 'Enter' || ev.key === ' ') && el.classList?.contains('card')) { ev.preventDefault(); tap(card(el.dataset.card!)); } });
if (location.hash === '#test') (window as unknown as { cicera: unknown }).cicera = { get game() { return game; }, set game(g) { game = g; }, table, set, home };
apply();
// a new version may take over on the title screen, or when checking in Options; at the table it waits until you leave or come back
keepFresh(() => screen === 'home' && !app.querySelector('.sheet:not([aria-label=Options])'), () => screen === 'table');
if (wasAtTable() && game) table(false); else home();
document.body.dataset.ready = '1';
