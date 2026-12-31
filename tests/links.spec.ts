import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';

/** The names of places in the texts are links to them, and look as any other name does (owner, 2026-12-30). */

const seed = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1') ?? '{}').puzzle?.seed as number);

async function openGame(page: Page, tip?: string): Promise<void> {
  await page.addInitScript((id) => {
    if (id) Object.assign(window, { mowzerTip: id });
    localStorage.setItem('mosaic-plus-tips-v1', '{"wait":1,"seen":[]}');
  }, tip);
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
}

async function openTip(page: Page, tip: string): Promise<void> {
  await openGame(page, tip);
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#tip-dialog')).toBeVisible({ timeout: 30_000 });
}

const link = (page: Page, where: string, name: string) => page.locator(where).getByRole('link', { name, exact: true }).first();

test('a name in a tip leads to its part of Settings, and back to the tip and the puzzle that waits', { tag: '@phone' }, async ({ page }) => {
  await openTip(page, 'tracks');
  const before = await seed(page);
  const select = link(page, '#tip-where', 'Select Tracks');
  // The look of any other name.
  expect(await select.evaluate((name) => [getComputedStyle(name).textDecorationLine, getComputedStyle(name).color === getComputedStyle(name.parentElement!).color, getComputedStyle(name).fontStyle])).toEqual(['none', true, 'italic']);
  await select.click();
  await expect(page.locator('#music-track-list')).toBeVisible();
  await expect(page.locator('#music-track-choices > summary')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(page.locator('#settings-dialog')).toBeHidden();
  await expect(page.locator('#tip-dialog')).toBeVisible();
  // With the keyboard too.
  await expect(select).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('.tip-actions .primary').click();
  await expect.poll(() => seed(page), { timeout: 30_000 }).not.toBe(before);
});

for (const [tip, name, page_] of [['stats', 'Your stats', '#stats-dialog'], ['packs', 'Puzzle packs', '#packs-dialog'], ['gallery', 'Your mosaics', '#gallery-dialog']] as const) {
  test(`${name} in a tip opens that page`, async ({ page }) => {
    await openTip(page, tip);
    await link(page, '#tip-where', name).click();
    await expect(page.locator(page_)).toBeVisible();
  });
}

test('a puzzle that is chosen from a tip takes the place of the one that waited', { tag: '@phone' }, async ({ page }) => {
  await openTip(page, 'levels');
  await link(page, '#tip-text', 'Choose puzzle').click();
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  await page.evaluate(() => Object.assign(window, { mowzerTip: 'nine' }));
  await page.locator('#start-puzzle-button').click();
  // Its own tip comes, and stays until it is closed.
  await expect(page.locator('#tip-dialog[data-tip="nine"]')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#difficulty-dialog')).toBeHidden();
  const board = () => page.locator('.cell').evaluateAll((cells) => cells.map((cell) => cell.textContent).join('|'));
  const before = await board();
  await page.waitForTimeout(400);
  await expect(page.locator('#tip-dialog')).toBeVisible();
  expect(await board()).toBe(before);
  await page.locator('.tip-actions .primary').click();
  await expect.poll(board, { timeout: 30_000 }).not.toBe(before);
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 30_000 });
});

test('every link in Game Information leads somewhere, and closing that comes back', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  await page.locator('#help-button').click();
  await page.locator('#help-more > summary').click();
  const links = page.locator('#help-dialog .help-body').getByRole('link');
  const count = await links.count();
  expect(count).toBeGreaterThan(25);
  const names = new Set<string>();
  for (let index = 0; index < count; index += 1) {
    const one = links.nth(index);
    const name = (await one.textContent())!.replace(/\s+/g, ' ');
    if (names.has(name)) continue;
    names.add(name);
    await one.click();
    const opened = page.locator('dialog:modal:not(#help-dialog)');
    await expect(opened, name).toHaveCount(1);
    await expect(opened.locator(':focus'), name).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(opened, name).toHaveCount(0);
    await expect(page.locator('#help-dialog')).toBeVisible();
  }
  for (const name of ['Settings', 'Choose puzzle', 'Text size', 'Check for updates', 'Share this puzzle', 'Replay a seed', 'Computer/desktop']) expect(names).toContain(name);
  const { violations } = await new AxeBuilder({ page }).include('#help-dialog').analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([]);
});

test('a link to a page that is open underneath leads back to it', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'only a computer has that part of Settings');
  await openGame(page);
  await page.locator('#settings-button').click();
  await page.locator('#settings-computer > summary').click();
  await link(page, '#settings-computer', 'How to Play').click();
  await expect(page.locator('#rules-dialog')).toBeVisible();
  await page.locator('#help-computer > summary').click();
  await link(page, '#rules-dialog', 'Keyboard block select').click();
  await expect(page.locator('#rules-dialog')).toBeHidden();
  await expect(page.locator('#keyboard-select-toggle')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog:modal')).toHaveCount(0);
});

test('the names in the tour lead to Settings, and the tour goes on after', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    const name = 'mosaic-plus-settings-v1';
    localStorage.setItem(name, JSON.stringify({ ...JSON.parse(localStorage.getItem(name) ?? '{}'), highScores: true }));
  });
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#help-button').click();
  await page.locator('#tour-button').click();
  while ((await page.locator('#tour-title').textContent()) !== 'Timer') await page.locator('#tour-next').click();
  await link(page, '#tour-text', 'High scores').click();
  await expect(page.locator('#high-scores-toggle')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#settings-dialog')).toBeHidden();
  await expect(page.locator('#tour')).toBeVisible();
  await page.locator('#tour-next').click();
  await expect(page.locator('#tour-title')).not.toHaveText('Timer');
});
