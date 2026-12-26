// The end of a whole game, with the two bell strikers of Piazza della Loggia: they ring the bell for a win. For a loss they crack it,
// the clock runs down and it starts to snow. Nothing can be tapped until it has played, so a quick tap meant for a card can't skip past it.
import { ASLEEP, AWAKE, BELL, BODY, CRACK, DIAL, FAR, HANDS, HEAD, NEAR, RAYS } from './bells';
import { sfx } from './sound';
export const ENDING_MS = 3000;
/** Seconds: the first stroke, then one every BEAT, from the left and the right in turn. */
const FIRST = 0.9, BEAT = 0.62, CRASH = 0.95;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function move(e: Element | null, frames: Keyframe[], delay: number, duration: number, easing = 'ease-out', more: KeyframeAnimationOptions = {}) {
  const still = calm(); if (!e || (still && more.iterations)) return;
  e.animate(frames, { delay: still ? 0 : delay * 1000, duration: still ? 1 : duration * 1000, easing, fill: 'both', ...more });
}
const turn = (...a: [number, number, string?][]): Keyframe[] => a.map(([deg, offset, easing]) => ({ transform: `rotate(${deg}deg)`, offset, ...(easing ? { easing } : {}) }));

const W = 390, H = 760;
/** Draws every frame while the picture is on screen, in the same 390 by 760 space as the drawing. */
function paint(box: HTMLElement, draw: (g: CanvasRenderingContext2D, t: number, dt: number) => void) {
  if (calm()) return;
  const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); if (!g) return;
  c.className = 'fill'; box.append(c); c.width = box.clientWidth * d; c.height = box.clientHeight * d;
  const k = Math.max(c.width / W, c.height / H); g.translate((c.width - W * k) / 2, (c.height - H * k) / 2); g.scale(k, k);
  const t0 = performance.now(); let last = t0;
  const next = (n: number) => { if (!c.isConnected) return; g.clearRect(-W, -H, W * 3, H * 3); draw(g, (n - t0) / 1000, Math.min(0.05, Math.max(0, (n - last) / 1000))); last = n; requestAnimationFrame(next); };
  requestAnimationFrame(next);
}
function party(box: HTMLElement) {
  const colours = ['#ffd86b', '#e8493a', '#fff6dc', '#3f86ea', '#36b6c4'], sparks: { x: number; y: number; vx: number; vy: number; life: number; c: string }[] = [];
  const bits = Array.from({ length: 90 }, (_, i) => ({ x: Math.random() * W, y: -20 - Math.random() * 700, v: 85 + Math.random() * 75, a: Math.random() * 6, s: 4 + Math.random() * 4, c: colours[i % 5]! }));
  const rings: { r: number; x: number }[] = []; let n = 0;
  paint(box, (g, t, dt) => {
    for (; t > FIRST + n * BEAT; n++) {
      const x = n % 2 ? 217 : 173; rings.push({ r: 34, x: 195 });
      for (let k = 0; k < 34; k++) { const a = Math.random() * 6.283, v = 70 + Math.random() * 190; sparks.push({ x, y: 301, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 1, c: colours[k % 3 === 0 ? 2 : 0]! }); }
    }
    for (let k = rings.length; k--;) { const r = rings[k]!; r.r += 190 * dt; const o = 1 - r.r / 260; if (o <= 0) { rings.splice(k, 1); continue; } g.strokeStyle = `rgba(255,224,140,${o * 0.6})`; g.lineWidth = 1 + 5 * o; g.beginPath(); g.arc(r.x, 320, r.r, 0, 6.283); g.stroke(); }
    g.lineCap = 'round';
    for (let k = sparks.length; k--;) {
      const s = sparks[k]!; s.vx *= 1 - 1.6 * dt; s.vy = s.vy * (1 - 1.6 * dt) + 160 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 1.1; if (s.life <= 0) { sparks.splice(k, 1); continue; }
      g.globalAlpha = Math.min(1, s.life * 1.8); g.strokeStyle = s.c; g.lineWidth = 3 * s.life + 0.5; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.06, s.y - s.vy * 0.06); g.stroke();
    }
    g.globalAlpha = 1;
    if (t > FIRST) for (const b of bits) { // little lozenges, like the ones on the cards
      b.y += b.v * dt; b.a += dt * 3; if (b.y > H + 20) { b.y = -20; b.x = Math.random() * W; }
      const x = b.x + Math.sin(b.a) * 14, w = b.s * Math.cos(b.a * 1.7); g.fillStyle = b.c; g.beginPath(); g.moveTo(x, b.y - b.s * 1.4); g.lineTo(x + w, b.y); g.lineTo(x, b.y + b.s * 1.4); g.lineTo(x - w, b.y); g.fill();
    }
  });
}
function snow(box: HTMLElement) {
  const chips = Array.from({ length: 16 }, () => ({ x: 184, y: 300, vx: (Math.random() - 0.65) * 190, vy: -Math.random() * 150, s: 2 + Math.random() * 3 }));
  const flakes = Array.from({ length: 130 }, () => { const s = Math.random(); return { x: Math.random() * W, y: Math.random() * H, v: 26 + s * 46, r: 1 + s * 2.4, a: Math.random() * 6 }; });
  paint(box, (g, t, dt) => {
    if (t > CRASH && t < CRASH + 2) { g.fillStyle = '#e3ac45'; for (const c of chips) { c.vy += 520 * dt; c.x += c.vx * dt; c.y += c.vy * dt; g.fillRect(c.x, c.y, c.s, c.s); } }
    g.fillStyle = `rgba(240,247,255,${0.9 * Math.max(0, Math.min(1, (t - 1.3) / 1.4))})`; g.beginPath();
    for (const f of flakes) { f.y += f.v * dt; f.a += dt; if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; } const x = f.x + Math.sin(f.a) * 9; g.moveTo(x + f.r, f.y); g.arc(x, f.y, f.r, 0, 6.283); }
    g.fill();
  });
}
function square(win: boolean) {
  const stars = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 137.5) % W}" cy="${(i * 71.3) % 440}" r="${0.7 + (i % 4) * 0.4}" fill="${win ? '#ffe7ac' : '#9fb0c8'}" opacity="${0.35 + (i % 5) * 0.12}"/>`).join('');
  const man = (cls: string, at: string) => `<g transform="${at}"><g class="man ${cls}"><g class="arm">${FAR}</g>${BODY}<g class="head">${HEAD}</g><g class="arm">${NEAR}</g></g></g>`;
  const beams = Array.from({ length: 14 }, (_, i) => `<path d="M0 0L-52-620H52z" transform="rotate(${i * 360 / 14})"/>`).join('');
  return `<svg class="fill" aria-hidden="true" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>
  <linearGradient id="end-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${win ? '#101a4a' : '#101722'}"/><stop offset=".62" stop-color="${win ? '#1c6f86' : '#3b4a5e'}"/></linearGradient>
  <linearGradient id="end-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${win ? '#b9382c' : '#57404a'}"/><stop offset="1" stop-color="${win ? '#7c1f1f' : '#30262f'}"/></linearGradient>
  <radialGradient id="end-glow"><stop offset="0" stop-color="#fff2bd" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd36a" stop-opacity=".5"/><stop offset="1" stop-color="#ffcb55" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#end-sky)"/>${stars}
  ${win ? `<g transform="translate(195 322)"><g class="beams" fill="#ffe28e" opacity=".2">${beams}</g><circle class="glow" r="190" fill="url(#end-glow)"/></g>` : ''}
  <g transform="translate(33 207) scale(1.35)"><rect x="-60" y="18" width="360" height="8" fill="#3a2016"/><rect x="-60" y="18" width="360" height="2.5" fill="#a8702a"/><g class="bell">${BELL}<g class="crack">${CRACK}</g></g>
    ${man('left', 'translate(58 0)')}${man('right', 'translate(182 0) scale(-1 1)')}</g>
  <rect y="457" width="${W}" height="310" fill="url(#end-wall)"/><g fill="none" stroke="#000" stroke-opacity=".13" stroke-width="2"><path d="M0 494H390M0 531H390M0 568H390M0 605H390M0 642H390M0 679H390M0 716H390"/></g>
  <rect y="446" width="${W}" height="11" fill="#e3ac45"/><rect y="446" width="${W}" height="3.5" fill="#f8dd96"/><rect y="457" width="${W}" height="4" fill="#7a4a1c"/>
  <g transform="translate(195 595) scale(1.17)"><circle r="114" fill="#000" opacity=".25" cy="5"/>${DIAL}<g class="hands">${HANDS}</g><g class="rays">${RAYS}</g><circle r="25" fill="#e3ac45"/><circle r="22" fill="#f8dd96"/><g class="awake">${AWAKE}</g><g class="asleep">${ASLEEP}</g></g>
  ${win ? '' : `<rect class="dusk" width="${W}" height="${H}" fill="#0d1a30" opacity=".34"/><g class="drift" fill="#eef5ff"><path d="M-5 447Q20 434 52 440T112 438Q150 446 195 440T290 438Q330 432 395 441V449H-5z"/><path d="M-5 232Q60 224 130 229T270 228T395 229V233H-5z"/><path d="M96 511Q130 470 195 463Q260 470 294 511Q250 479 195 476Q140 479 96 511z"/></g>`}</svg>`;
}
/** Sets the scene going in an empty box that is already on the page. The ribbon, score and button go in afterwards. */
export function macc(box: HTMLElement, win: boolean) {
  box.insertAdjacentHTML('beforeend', square(win)); const q = (s: string) => box.querySelector<SVGElement>(s), all = (s: string) => [...box.querySelectorAll<SVGElement>(s)];
  const at = (s: string, o: string) => all(s).forEach(e => { e.style.transformOrigin = o; });
  at('.arm', '2px 102px'); at('.head', '0px 94px'); at('.man', '0px 178px'); at('.bell', '120px 24px'); at('.clap', '120px 60px'); at('.hands,.rays,.beams', '0px 0px'); at('.drift', '0px 0px');
  const show = (s: string, on: boolean) => { const e = q(s); if (e) e.style.opacity = on ? '1' : '0'; };
  const back = -34, hit = 21, loop = { iterations: Infinity };
  if (win) {
    show('.crack', false); show('.asleep', false);
    for (const [i, side] of ['.left', '.right'].entries()) {
      const d = FIRST + i * BEAT - 0.4 * 2 * BEAT; // the hammer lands four tenths of the way through each swing
      for (const e of all(`${side} .arm`)) move(e, turn([back, 0, 'ease-in-out'], [back - 6, 0.2, 'cubic-bezier(.6,0,1,.6)'], [hit, 0.4, 'ease-out'], [6, 0.55, 'ease-in-out'], [back, 1]), d, 2 * BEAT, 'linear', loop);
      move(q(side), [{ transform: 'none' }, { transform: 'translateY(-5px)', offset: 0.24 }, { transform: 'none', offset: 0.4 }, { transform: 'none' }], d, 2 * BEAT, 'ease-in-out', loop);
    }
    move(q('.bell'), turn([-3, 0, 'ease-out'], [9, 0.26, 'ease-in-out'], [3, 0.5, 'ease-out'], [-9, 0.76, 'ease-in-out'], [-3, 1]), FIRST, 2 * BEAT, 'linear', { ...loop, fill: 'forwards' });
    move(q('.clap'), turn([0, 0], [-9, 0.3], [0, 0.5], [9, 0.8], [0, 1]), FIRST, 2 * BEAT, 'ease-in-out', { ...loop, fill: 'forwards' });
    move(q('.glow'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], FIRST, 0.45); move(q('.beams'), [{ opacity: 0 }, { opacity: 0.22 }], FIRST, 0.5); move(q('.beams'), turn([0, 0], [360, 1]), 0, 60, 'linear', loop);
    move(q('.rays'), turn([0, 0], [360, 1]), 0, 24, 'linear', loop); move(q('.hands'), turn([0, 0], [360, 1]), 0, 7, 'linear', loop);
    sfx.bells(Array.from({ length: 7 }, (_, i) => FIRST + i * BEAT)); party(box);
  } else {
    const swing = [[0, 0, 'ease-in-out'], [-38, 0.34, 'cubic-bezier(.6,0,1,.6)'], [hit, 0.44, 'ease-out'], [8, 0.52, 'ease-in-out'], [12, 0.62, 'cubic-bezier(.6,0,.9,.6)'], [126, 0.86, 'ease-out'], [117, 0.93], [122, 1]] as [number, number, string?][];
    const T = CRASH / 0.44; for (const e of all('.left .arm')) move(e, turn(...swing), 0, T, 'linear');
    for (const e of all('.right .arm')) move(e, turn([0, 0], [0, 0.3, 'cubic-bezier(.6,0,.9,.6)'], [126, 0.8, 'ease-out'], [117, 0.9], [122, 1]), 1.25, 1.1, 'linear');
    for (const [i, e] of all('.head').entries()) move(e, turn([0, 0], [24, 1]), 1.5 + i * 0.25, 0.7, 'ease-in-out');
    move(q('.crack'), [{ opacity: 0 }, { opacity: 1 }], CRASH, 0.05); move(q('.bell'), turn([0, 0], [10, 0.1], [-4, 0.24], [9, 0.4], [3, 0.6], [7, 0.8], [6, 1]), CRASH, 1.4, 'ease-in-out');
    move(q('.hands'), turn([-30, 0, 'cubic-bezier(.5,0,.8,.5)'], [184, 0.72, 'ease-out'], [174, 0.86], [180, 1]), CRASH + 0.2, 1.5, 'linear'); // it drops to half past six and stays there
    move(q('.awake'), [{ opacity: 1 }, { opacity: 0 }], 1.7, 0.25); move(q('.asleep'), [{ opacity: 0 }, { opacity: 1 }], 1.75, 0.25);
    move(q('.dusk'), [{ opacity: 0 }, { opacity: 0.34 }], CRASH, 1); move(q('.drift'), [{ opacity: 0 }, { opacity: 0.95 }], 1.8, 2.6);
    sfx.crack(CRASH); snow(box);
  }
}
export function drop(ribbon: Element, score: Element, win: boolean) {
  if (win) move(ribbon, [{ transform: 'scale(.1) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1.12) rotate(1deg)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], FIRST, 0.62);
  else move(ribbon, [{ transform: 'translateY(-70px) rotate(4deg)', opacity: 0 }, { transform: 'translateY(8px) rotate(-3deg)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-2deg)', opacity: 1 }], 1.8, 0.85, 'ease-in-out');
  move(score, [{ opacity: 0 }, { opacity: 1 }], win ? 1.4 : 2.3, 0.4);
}
