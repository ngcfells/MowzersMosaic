import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from './fixtures';

const KEY = 'mosaic-plus-tips-v1';

async function open(page: Page, wait: number, settings: Record<string, unknown> = {}): Promise<void> {
  await page.addInitScript(([key, own, first]) => {
    if (!sessionStorage.getItem('begun')) localStorage.setItem(key, JSON.stringify({ wait: first, seen: [] }));
    sessionStorage.setItem('begun', '1');
    const name = 'mosaic-plus-settings-v1';
    localStorage.setItem(name, JSON.stringify({ ...JSON.parse(localStorage.getItem(name) ?? '{}'), ...own }));
  }, [KEY, settings, wait] as const);
  await page.goto('/');
  await ready(page);
}

async function ready(page: Page): Promise<void> {
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
}

const tip = (page: Page) => page.locator('#tip-dialog');
const seed = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1') ?? '{}').puzzle?.seed as number);

for (const close of ['x', 'button', 'Escape']) {
  test(`a tip comes before the animation of a new puzzle, and the puzzle comes when it is closed: ${close}`, { tag: '@phone' }, async ({ page }) => {
    await open(page, 1, { lockedColors: 'tabby' });
    const board = () => page.locator('.cell').evaluateAll((cells) => cells.map((cell) => cell.textContent).join('|'));
    const before = await board();
    await page.locator('#new-puzzle-button').click();
    await expect(tip(page)).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#tip-text')).toHaveText(/take turns with the Seasonal themes\?$/);
    await expect(page.locator('#tip-stage .tip-prop').first()).toBeAttached();
    // Nothing of the new puzzle moves under it.
    await expect(page.locator('#paw-shuffle-layer')).toBeHidden();
    expect(await board()).toBe(before);
    // The X is at the top left; Close and the small line are at the bottom.
    const [whole, cross, button, note] = await page.evaluate(() =>
      ['#tip-dialog', '#tip-dialog .close-button', '.tip-actions .primary', '.tip-note'].map((selector) => {
        const { left, top, bottom } = document.querySelector(selector)!.getBoundingClientRect();
        return { left, top, bottom };
      }),
    );
    expect(cross!.left - whole!.left).toBeLessThan(40);
    expect(cross!.top - whole!.top).toBeLessThan(40);
    expect(note!.top).toBeGreaterThanOrEqual(button!.bottom);
    expect(note!.bottom).toBeLessThanOrEqual(whole!.bottom);
    if (close === 'x') await page.locator('#tip-dialog .close-button').click();
    else if (close === 'button') await page.locator('.tip-actions .primary').click();
    else await page.keyboard.press('Escape');
    await expect(tip(page)).toBeHidden();
    await expect.poll(board, { timeout: 30_000 }).not.toBe(before);
    await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 30_000 });
  });
}

test('the tip window passes the accessibility check', { tag: '@phone' }, async ({ page }) => {
  await open(page, 1);
  await page.locator('#new-puzzle-button').click();
  await expect(tip(page)).toBeVisible({ timeout: 30_000 });
  const { violations } = await new AxeBuilder({ page }).include('#tip-dialog').analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([]);
});

test('no tip comes when Tips is off', async ({ page }) => {
  await open(page, 1, { tipsEnabled: false });
  const before = await seed(page);
  await page.locator('#new-puzzle-button').click();
  await expect.poll(() => seed(page), { timeout: 30_000 }).not.toBe(before);
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 30_000 });
  await expect(tip(page)).toBeHidden();
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).wait, KEY)).toBe(1);
});

test('the game opens on the new puzzle when it was closed under a tip', async ({ page }) => {
  await open(page, 1);
  const before = await seed(page);
  await page.locator('#new-puzzle-button').click();
  await expect(tip(page)).toBeVisible({ timeout: 30_000 });
  await page.reload();
  await ready(page);
  await expect(tip(page)).toBeHidden();
  expect(await seed(page)).not.toBe(before);
});

for (const [id, smacks] of [['again', 2], ['bookmark', 4], ['replay', 2], ['solve', 2], ['sound', 2], ['hint', 1]] as const) {
  test(`what takes two presses in the game takes two smacks in its tip: ${id}`, async ({ page }) => {
    await page.addInitScript((name) => Object.assign(window, { mowzerTip: name }), id);
    await open(page, 1);
    await page.locator('#new-puzzle-button').click();
    await expect(tip(page)).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#tip-stage .tip-star')).toHaveCount(smacks);
    if (id !== 'again') return;
    // The board is as it was until both buttons were smacked.
    const filled = (at: number) =>
      page.evaluate((ms) => {
        const stage = document.querySelector('#tip-stage')!;
        for (const animation of stage.getAnimations({ subtree: true })) {
          animation.pause();
          animation.currentTime = ms;
        }
        return [...stage.querySelectorAll<HTMLElement>('.tip-tile > i')].filter((paint) => paint.style.background && getComputedStyle(paint).opacity === '1').length;
      }, at);
    const last = await page.evaluate(() => Math.max(...[...document.querySelectorAll('#tip-stage .tip-star')].map((star) => star.getAnimations()[0]!.effect!.getTiming().delay!)));
    expect(await filled(last)).toBe(6);
    expect(await filled(last + 2000)).toBe(0);
  });
}

test('the cat holds its paw on the music button, and the next track plays', async ({ page }) => {
  await page.addInitScript(() => Object.assign(window, { mowzerTip: 'music' }));
  await open(page, 1);
  await page.locator('#new-puzzle-button').click();
  await expect(tip(page)).toBeVisible({ timeout: 30_000 });
  const stage = page.locator('#tip-stage');
  // A ring fills in place of the star of a smack.
  await expect(stage.locator('.tip-ring')).toHaveCount(1);
  await expect(stage.locator('.tip-star')).toHaveCount(0);
  await expect(stage.locator('.tip-word')).toHaveText(['Brass Bounce', 'Ice Castle']);
});

test('a tip with motion reduced is a still picture', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 1);
  await page.locator('#new-puzzle-button').click();
  await expect(tip(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.tip-scene.is-still .tip-prop').first()).toBeAttached();
  const running = () => page.evaluate(() => document.querySelector('#tip-stage')!.getAnimations({ subtree: true }).filter((one) => one.playState === 'running').length);
  await expect.poll(running).toBe(0);
});

test('the first tip asks how the colors should go, with the boxes of Settings', { tag: '@phone' }, async ({ page }) => {
  await open(page, 1, { randomAll: false, lockedColors: 'tabby' });
  const settings = () => page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-settings-v1')!) as { lockedColors: string; rotatedTo: string });
  await page.locator('#new-puzzle-button').click();
  await expect(tip(page)).toBeVisible({ timeout: 30_000 });
  const [lock, follow] = [page.locator('#tip-lock-toggle'), page.locator('#tip-follow-toggle')];
  await expect(lock).toBeChecked();
  await expect(follow).not.toBeChecked();
  await follow.click();
  await expect(lock).not.toBeChecked();
  await expect(follow).toBeChecked();
  expect((await settings()).lockedColors).toBe('');
  await lock.click();
  await expect(follow).not.toBeChecked();
  expect((await settings()).lockedColors).toBe('tabby');
  await follow.click();
  await page.locator('.tip-actions .primary').click();
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await expect(page.locator('#color-follow-toggle')).toBeChecked();
  await expect(page.locator('#color-lock-toggle')).not.toBeChecked();
});

test('the first tip has Random everything! too, which grays the two boxes over it as in Settings', { tag: '@phone' }, async ({ page }) => {
  await open(page, 1, { randomAll: false, lockedColors: 'tabby' });
  await page.setViewportSize({ width: 360, height: 640 });
  await page.locator('#new-puzzle-button').click();
  await expect(tip(page)).toBeVisible({ timeout: 30_000 });
  const [lock, follow, all] = ['lock', 'follow', 'random'].map((name) => page.locator(`#tip-${name}-toggle`)) as [Locator, Locator, Locator];
  await expect(all).not.toBeChecked();
  await all.click();
  await expect(all).toBeChecked();
  for (const box of [lock, follow]) await expect(box).toHaveAttribute('aria-disabled', 'true');
  const { violations } = await new AxeBuilder({ page }).include('#tip-dialog').analyze();
  expect(violations).toEqual([]);
  // A touch on either turns it off, and both are as they were. Playwright waits for a box that is marked as disabled; a finger does not.
  await page.locator('label[for="tip-follow-toggle"] span').click({ force: true });
  await expect(all).not.toBeChecked();
  await expect(lock).toBeChecked();
  await expect(follow).not.toBeChecked();
  await all.click();
  await page.locator('.tip-actions .primary').click();
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await expect(page.locator('#random-all-toggle')).toBeChecked();
});

test('Next tip, at the lower left, loads another one, and all of them come before one comes back', { tag: '@phone' }, async ({ page }) => {
  await open(page, 1);
  const before = await seed(page);
  await page.locator('#new-puzzle-button').click();
  await expect(tip(page)).toBeVisible({ timeout: 30_000 });
  const next = page.locator('#tip-next');
  await expect(next).toHaveText('Next tip >');
  const [link, close, whole] = [(await next.boundingBox())!, (await page.locator('.tip-actions .primary').boundingBox())!, (await tip(page).boundingBox())!];
  expect(link.x - whole.x).toBeLessThan(40);
  // Close is at the right, well away from it (owner, 2026-12-30).
  expect(close.x - link.x - link.width).toBeGreaterThan(30);
  expect(whole.x + whole.width - close.x - close.width).toBeLessThan(40);
  const seen = [await tip(page).getAttribute('data-tip')];
  for (let more = 0; more < 12; more += 1) {
    await next.click();
    seen.push(await tip(page).getAttribute('data-tip'));
    await expect(page.locator('#tip-stage .tip-prop').first()).toBeAttached();
  }
  expect(new Set(seen).size).toBe(13);
  // Still one new puzzle, which comes at the end.
  await page.locator('.tip-actions .primary').click();
  await expect(tip(page)).toBeHidden();
  await expect.poll(() => seed(page), { timeout: 30_000 }).not.toBe(before);
});

test('the small line becomes a box that turns the tips off, once every tip has been there twice', { tag: '@phone' }, async ({ page }) => {
  await open(page, 1, { lockedColors: 'tabby', randomAll: false });
  const [line, label, box] = ['#tip-note', '#tips-box', '#tip-tips-toggle'].map((id) => page.locator(id)) as [Locator, Locator, Locator];
  await page.locator('#new-puzzle-button').click();
  await expect(tip(page)).toBeVisible({ timeout: 30_000 });
  await expect(line).toBeVisible();
  await expect(label).toBeHidden();
  // As if every tip had been there twice: the next one has the box.
  await page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key)!);
    for (const id of Object.keys(state.times)) state.times[id] = 2;
    localStorage.setItem(key, JSON.stringify(state));
  }, KEY);
  const before = await line.evaluate((one) => getComputedStyle(one).fontSize);
  await page.locator('#tip-next').click();
  await expect(label).toBeVisible();
  await expect(line).toBeHidden();
  await expect(box).toBeChecked();
  expect(await label.evaluate((one) => getComputedStyle(one).fontSize)).toBe(before);
  expect((await label.boundingBox())!.height).toBeGreaterThanOrEqual(24);
  // Plain: no frame or ground of its own, and the box stands before the words.
  expect(await label.evaluate((one) => [getComputedStyle(one).borderTopWidth, getComputedStyle(one, '::before').content])).toEqual(['0px', 'none']);
  expect((await box.boundingBox())!.width).toBe(16);
  const { violations } = await new AxeBuilder({ page }).include('#tip-dialog').analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([]);
  // Off and on again while the tip is there; the tip stays.
  await label.click();
  await expect(box).not.toBeChecked();
  await label.click();
  await expect(box).toBeChecked();
  await label.click();
  await page.locator('.tip-actions .primary').click();
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 30_000 });
  const old = await seed(page);
  await page.locator('#new-puzzle-button').click();
  await expect.poll(() => seed(page), { timeout: 30_000 }).not.toBe(old);
  await expect(tip(page)).toBeHidden();
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await expect(page.locator('#tips-toggle')).not.toBeChecked();
});

test('the boxes for the colors are with that tip alone', async ({ page }) => {
  await page.addInitScript(() => Object.assign(window, { mowzerTip: 'nine' }));
  await open(page, 1);
  await page.locator('#new-puzzle-button').click();
  await expect(tip(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#tip-colors')).toBeHidden();
});

test('on a phone on its side the whole tip is in view', { tag: '@phone' }, async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.addInitScript(() => Object.assign(window, { mowzerTip: 'music' }));
  await open(page, 1);
  await page.locator('#new-puzzle-button').click();
  await expect(tip(page)).toBeVisible({ timeout: 30_000 });
  const hidden = await page.locator('.tip-body').evaluate((body) => body.scrollHeight - body.clientHeight);
  expect(hidden).toBeLessThanOrEqual(1);
});
