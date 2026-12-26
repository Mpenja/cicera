import { expect, test, type Page } from '@playwright/test';
const shot = (p: Page, n: string) => p.screenshot({ path: `test-results/${n}.png` });
/** Plays a whole hand by tapping, the way a person would. */
async function playHand(p: Page, name: string) {
  let turns = 0, tray = false, act = false, say = false;
  for (let i = 0; i < 6000; i++) {
    if (await p.locator('.sheet').count()) return turns;
    if (!say && await p.locator('.say').count()) { await p.waitForTimeout(350); if (await p.locator('.say').count()) { say = true; await shot(p, `${name}-say`); } }
    if (await p.locator('.tray').count()) { if (!tray) { tray = true; await p.waitForTimeout(450); await shot(p, `${name}-tray`); } await p.locator('.opts button').first().click(); turns++; continue; }
    if (await p.locator('.act').count()) { if (!act && await p.locator('[data-act=leave]').count()) { act = true; await p.waitForTimeout(450); await shot(p, `${name}-act`); } await p.locator('[data-act=play]').click(); turns++; continue; }
    const c = p.locator('.card.mine:not(.wait)'), n = await c.count();
    if (n) {
      if (n === 12 || n === 7 || n === 5) { await p.waitForTimeout(450); await shot(p, `${name}-hand${n}`); }
      // nothing in the hand may be off the screen or too small to tap
      for (const b of await c.evaluateAll(l => l.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.bottom, r.width]; }))) { const v = p.viewportSize()!; expect(b[0]).toBeGreaterThanOrEqual(0); expect(b[1]).toBeLessThanOrEqual(v.width); expect(b[2]).toBeLessThanOrEqual(v.height); expect(b[3]).toBeGreaterThan(38); }
      await c.nth(i % n).click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(60);
      // whatever is offered must really be on top, not under the lifted card
      for (const ok of await p.locator('.act button, .opts button:first-child, .tray header button').evaluateAll(async l => { await new Promise(r => setTimeout(r, 480)); return l.filter(e => e.isConnected).map(e => { const r = e.getBoundingClientRect(); return [[.1, .5], [.9, .5], [.5, .1], [.5, .9]].every(([a, b]) => e.contains(document.elementFromPoint(r.left + r.width * a!, r.top + r.height * b!))); }); })) expect(ok).toBe(true);
    }
    await p.waitForTimeout(60);
  }
  throw new Error('hand never ended');
}
for (const [name, width, height] of [['iphone', 393, 852], ['safari', 390, 664], ['small', 360, 600]] as const) test(`a whole hand on ${name}`, async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(String(e))); page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  await page.setViewportSize({ width, height }); await page.goto('/'); await page.waitForTimeout(600); await shot(page, `${name}-home`);
  for (const s of ['Card backs', 'Options', 'How to play', 'Credits']) { await page.getByRole('button', { name: s }).click(); await page.waitForTimeout(400); await shot(page, `${name}-${s.replace(/ /g, '')}`); expect(await page.evaluate(() => document.querySelector('.sheet')!.scrollWidth <= innerWidth)).toBe(true); if (s === 'Options') await page.getByRole('switch', { name: /Faster/ }).click(); await page.getByRole('button', { name: 'Done' }).click(); }
  await page.getByRole('button', { name: 'New game' }).click();
  expect(await playHand(page, name)).toBe(12); await page.waitForTimeout(300); await shot(page, `${name}-score`);
  for (const b of await page.locator('.ex button').all()) { await b.click(); await expect(page.locator('.excard')).toBeVisible(); if (await b.textContent() === 'Spade') { await page.waitForTimeout(250); await shot(page, `${name}-explain`); } await page.getByRole('button', { name: 'Got it' }).click(); }
  await page.locator('[data-next]').click(); await page.waitForSelector('.card.mine:not(.wait)', { timeout: 60_000 });
  // closed in the middle of a hand, it carries on where it was
  const before = await page.evaluate(() => localStorage.getItem('cicera:game')); await page.reload(); await page.getByRole('button', { name: /Continue/ }).click(); await page.waitForSelector('.card.mine:not(.wait)');
  expect(await page.evaluate(() => localStorage.getItem('cicera:game'))).toBe(before); expect(errors).toEqual([]);
});
test('six at a time, 12 backs, and a crowded table', async ({ page }) => {
  await page.goto('/#test'); await page.getByRole('button', { name: 'Card backs' }).click(); await expect(page.locator('[data-id]')).toHaveCount(12); await page.locator('[data-id=mosaico]').click(); await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Options' }).click(); await page.getByRole('button', { name: '6, then 6 more' }).click(); await page.getByRole('switch', { name: /Faster/ }).click(); await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'New game' }).click(); await page.waitForSelector('.card.mine:not(.wait)', { timeout: 60_000 }); await expect(page.locator('.card.mine')).toHaveCount(6); await page.waitForTimeout(500); await shot(page, 'six');
  expect(await playHand(page, 'six')).toBe(12);
  await page.evaluate(() => { const c = (window as any).cicera, s = c.game.s; s.phase = 'play'; s.turn = 0; s.stock = []; s.bonus.forEach((b: any) => b.scua = 2); s.table = [0, 1, 2, 3, 13, 14, 15, 16, 26, 27, 28, 29, 39, 40, 41, 42, 10, 24]; s.hands = [[9, 8, 4, 5, 6, 7, 22, 21], [11, 12], [23, 25], [30, 31]]; s.piles = [[], []]; c.game.result = null; c.table(false); });
  await page.waitForTimeout(700); await shot(page, 'crowded'); await page.locator('[data-card=d10]').click(); await page.waitForTimeout(400); await shot(page, 'crowded-tray');
});
test('works offline', async ({ page, context }) => {
  await page.goto('/'); await page.evaluate(async () => { await navigator.serviceWorker.ready; }); await context.setOffline(true); await page.reload(); await page.getByRole('button', { name: 'New game' }).click(); await page.waitForSelector('.card.mine:not(.wait)', { timeout: 60_000 });
  expect(await page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('.card img')].filter(i => i.naturalWidth > 0).length)).toBe(52);
});
test('a saved back that no longer exists falls back to the first', async ({ page }) => {
  await page.goto('/'); await page.evaluate(() => localStorage.setItem('cicera:settings', JSON.stringify({ back: 'corsa' }))); await page.reload();
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--back'))).toContain('stemma'); await page.getByRole('button', { name: 'Card backs' }).click(); await expect(page.locator('[data-id=stemma]')).toHaveAttribute('aria-pressed', 'true'); await page.waitForTimeout(500); await page.screenshot({ path: 'test-results/backs-page.png', fullPage: true });
});
for (const [name, win, width, height] of [['win', true, 393, 852], ['lose', false, 393, 852], ['win-small', true, 360, 600], ['lose-small', false, 360, 600]] as const) test(`the end of a game: ${name}`, async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(String(e)));
  await page.setViewportSize({ width, height }); await page.goto('/#test'); await page.getByRole('button', { name: 'New game' }).click(); await page.waitForSelector('.card.mine:not(.wait)', { timeout: 60_000 });
  // one card left to play, with a score that ends the game
  await page.evaluate(win => {
    const c = (window as any).cicera, s = c.game.s, rest = [...Array(52).keys()].filter(x => x !== 50 && x !== 24); c.home();
    s.dealer = 3; s.turn = 0; s.laid = -1; s.table = [24]; s.hands = [[50], [], [], []]; s.stock = []; s.piles = win ? [rest, []] : [[], rest]; s.totals = win ? [44, 30] : [30, 44]; s.lastTaker = win ? 0 : 1; s.phase = 'play'; c.table(false);
  }, win);
  await page.waitForTimeout(600); await page.locator('.card.mine').first().click(); const play = page.locator('[data-act=play]'); await play.click();
  const end = page.locator('.ending'); await expect(end).toBeVisible({ timeout: 12_000 });
  for (let i = 0; i < 6; i++) { await page.mouse.click(width / 2, height * (0.1 + i * 0.16)); await page.waitForTimeout(80); } // hasty taps
  await expect(end).toBeVisible(); await expect(page.locator('.points')).toHaveCount(0); await expect(end).toHaveAttribute('aria-label', win ? /^Avete vinto!/ : /^Avete perso!/);
  for (const k of [1, 2, 3]) { await page.waitForTimeout(k === 1 ? 350 : 1050); await shot(page, `end-${name}-${k}`); }
  await page.waitForTimeout(1500); await shot(page, `end-${name}-4`); await page.getByRole('button', { name: 'See the points' }).click(); await expect(end).toHaveCount(0); await page.waitForTimeout(300); await shot(page, `end-${name}-card`);
  await page.getByRole('button', { name: 'Play again' }).click(); await expect(page.locator('.points')).toHaveCount(0); expect(errors).toEqual([]);
});
test('a double tap plays the card and never zooms, but two fingers still can', async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true })).newPage(); await page.goto('http://localhost:4173/#test');
  await page.getByRole('button', { name: 'New game' }).tap(); await page.waitForSelector('.card.mine:not(.wait)', { timeout: 60_000 });
  const other = () => page.evaluate(() => [...document.querySelectorAll('html, body, body *')].filter(e => getComputedStyle(e).touchAction !== 'manipulation').map(e => e.className || e.tagName));
  expect(await other()).toEqual([]); expect(await page.locator('meta[name=viewport]').getAttribute('content')).not.toMatch(/user-scalable|maximum-scale/);
  // a card with nothing to take, tapped twice in quick succession
  await page.evaluate(() => { const c = (window as any).cicera, s = c.game.s; const all = s.hands.flat().concat(s.table); s.table = [12]; const rest = all.filter((x: number) => x !== 12); s.hands = [0, 1, 2, 3].map(i => rest.slice(i * 12, i * 12 + 12)); if (!s.hands[0].includes(0)) { const i = s.hands.findIndex((h: number[]) => h.includes(0)); s.hands[i][s.hands[i].indexOf(0)] = s.hands[0][0]; s.hands[0][0] = 0; } s.turn = 0; s.laid = -1; c.table(false); });
  await page.waitForTimeout(600); const b = (await page.locator('[data-card=d1]').boundingBox())!, x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.touchscreen.tap(x, y); await page.waitForTimeout(110); await page.touchscreen.tap(x, y); await expect(page.locator('.card.mine')).toHaveCount(11);
  expect(await page.evaluate(() => visualViewport!.scale)).toBe(1);
});
test('sound comes back after leaving the app', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as any, R = window.AudioContext; w.made = []; w.AudioContext = class extends R { played = 0; constructor() { super(); w.made.push(this); } createBufferSource() { this.played++; return super.createBufferSource(); } };
    let v = 'visible'; Object.defineProperty(document, 'visibilityState', { get: () => v }); w.vis = (x: string) => { v = x; document.dispatchEvent(new Event('visibilitychange')); };
  });
  await page.goto('/#test'); await page.getByRole('button', { name: 'New game' }).tap(); await page.waitForSelector('.card.mine:not(.wait)', { timeout: 60_000 });
  await page.evaluate(() => { (window as any).vis('hidden'); (window as any).vis('visible'); });
  await page.locator('.card.mine').first().tap(); await page.locator('[data-act=play],[data-take]').first().tap(); await page.waitForTimeout(900);
  const [old, now] = await page.evaluate(() => (window as any).made.map((c: any) => [c.state, c.played])); expect(old[0]).toBe('closed'); expect(now[0]).toBe('running'); expect(now[1]).toBeGreaterThan(0);
});
test('asking for updates straight after the very first start gives the right answer', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Options' }).click(); const b = page.locator('.row', { hasText: 'Check for updates' }); await b.click(); await expect(b).not.toContainText(/This version|Looking/, { timeout: 10_000 }); await expect(b).toContainText('You have the newest version.');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; }); await page.waitForTimeout(800);
  await page.route('**/sw.js', r => new Promise(f => setTimeout(() => f(r.continue()), 700))); await page.reload(); await page.getByRole('button', { name: 'Options' }).click(); await b.click(); await expect(b).toContainText('You have the newest version.', { timeout: 10_000 });
});
