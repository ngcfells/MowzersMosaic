import AxeBuilder from '@axe-core/playwright';
import { backButton } from './back-button';
import { expect, test, type Page } from './fixtures';

/** What the cat does in a test, and after how long. */
async function open(page: Page, own: { wait?: number; act?: string; mirrored?: boolean } = {}): Promise<void> {
  await page.addInitScript((pause) => {
    Object.assign(window, { mowzerPause: pause });
    // The timer shows with High scores on.
    const key = 'mosaic-plus-settings-v1';
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) ?? '{}'), highScores: true }));
  }, own);
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
}

const timer = (page: Page) => page.locator('#game-timer');
const pause = (page: Page) => page.locator('#pause-dialog');
const marks = (page: Page) => page.locator('.cell').evaluateAll((cells) => cells.map((cell) => cell.className).join());

test('a press on the time stops the clock, and a cat naps in place of the puzzle until the next press', { tag: ['@phone', '@realtime'] }, async ({ page }) => {
  await open(page);
  await page.locator('.cell').first().click();
  await expect(page.locator('#game-timer-value')).toHaveText('0:01', { timeout: 5000 });
  const before = await marks(page);
  await timer(page).click();
  await expect(pause(page)).toBeVisible();
  await expect(page.locator('#board')).toHaveCSS('opacity', '0');
  await expect(page.locator('.pause-cat')).toBeInViewport({ ratio: 1 });
  // All but the time is gray.
  const others = page.locator('.header-actions, .brand, .help-group, .history-group, .status-left, #new-puzzle-button');
  await expect(others).toHaveCount(6);
  for (const one of await others.all()) await expect(one).toHaveCSS('filter', 'grayscale(1)');
  for (const one of ['.toolbar', '.play-status', '#game-timer']) {
    await expect(page.locator(one)).toHaveCSS('filter', 'none');
    await expect(page.locator(one)).toHaveCSS('opacity', '1');
  }
  // The cat is as wide as on page 1 of the tutorial, and lies where the puzzle was.
  const [cat, board, view] = [(await page.locator('.pause-cat').boundingBox())!, (await page.locator('#board-viewport').boundingBox())!, page.viewportSize()!];
  expect(cat.width).toBeCloseTo(Math.min(view.width * 0.69, 276, view.height * 0.52), 0);
  expect(cat.y).toBeGreaterThan(board.y);
  expect(cat.y + cat.height).toBeLessThan(board.y + board.height);
  const shown = await page.locator('#game-timer-value').textContent();
  await page.waitForTimeout(2300);
  await expect(page.locator('#game-timer-value')).toHaveText(shown!);
  // A press where a tile was goes on with the puzzle, and marks nothing.
  await page.mouse.click(board.x + board.width / 2, board.y + board.height / 2);
  await expect(pause(page)).toBeHidden();
  await expect(page.locator('#board')).toHaveCSS('opacity', '1');
  for (const one of await others.all()) await expect(one).toHaveCSS('filter', 'none');
  await expect(page.locator('.pause-cat')).toHaveCount(0);
  expect(await marks(page)).toBe(before);
  await expect(page.locator('#game-timer-value')).not.toHaveText(shown!, { timeout: 3000 });
});

test('the pause ends with the back button, Escape, and a press on the time, and it takes no undo', { tag: '@phone' }, async ({ page }) => {
  const { watching } = await backButton(page);
  await open(page);
  await page.locator('.cell').first().click();
  await expect.poll(watching).toBe(1);
  // From the keyboard too.
  await timer(page).focus();
  await page.keyboard.press('Enter');
  await expect(pause(page)).toBeVisible();
  // The browser has the back button for the dialog: ours waits.
  await expect.poll(watching).toBe(0);
  await page.keyboard.press('Escape');
  await expect(pause(page)).toBeHidden();
  await expect(page.locator('#undo-button')).toBeEnabled();
  await timer(page).click();
  await expect(pause(page)).toBeVisible();
  await page.waitForTimeout(600);
  const at = (await timer(page).boundingBox())!;
  await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
  await expect(pause(page)).toBeHidden();
});

test('the tour has one line in italics about the pause, under the text on the timer', { tag: '@phone' }, async ({ page }) => {
  await open(page);
  await page.evaluate(() => document.querySelector<HTMLElement>('#tour-button')!.click());
  const aside = page.locator('#tour-text em');
  const title = page.locator('#tour-title');
  for (let step = 0; step < 14 && (await title.textContent()) !== 'Timer'; step += 1) {
    await expect(aside).toHaveCount(0);
    await page.locator('#tour-next').click();
  }
  await expect(aside).toHaveText('Press to activate Paws Pause');
  await expect(aside).toHaveCSS('font-style', 'italic');
  const [own, around] = await aside.evaluate((line) => [line, line.parentElement!].map((one) => `${getComputedStyle(one).fontSize} ${getComputedStyle(one).fontWeight}`));
  expect(own).toBe(around);
  await page.locator('#tour-next').click();
  await expect(aside).toHaveCount(0);
});

test('the napping cat does each of its things, and sleeps on', { tag: '@phone' }, async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', ({ message }) => errors.push(message));
  await open(page, { wait: 60 });
  await timer(page).click();
  const cat = page.locator('.pause-cat');
  const seen = new Set<string>();
  await expect.poll(async () => {
    const act = await cat.getAttribute('data-act');
    if (act) seen.add(act);
    return seen.size;
  }, { timeout: 60_000, intervals: [100] }).toBe(16);
  await page.locator('#pause-continue').click();
  await expect(cat).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the cat gets up, turns round and lies down the other way, each time', { tag: '@phone' }, async ({ page }) => {
  await open(page, { wait: 700, act: 'about', mirrored: false });
  await timer(page).click();
  const cat = page.locator('.pause-cat');
  // Where its head lies, from the middle of the cat: under 0 is left.
  const side = () => cat.evaluate((all) => {
    const [head, box] = [all.querySelector('.nap-head')!.getBoundingClientRect(), all.getBoundingClientRect()];
    return Math.sign(head.left + head.width / 2 - box.left - box.width / 2);
  });
  expect(await side()).toBe(-1);
  await expect(cat).toHaveAttribute('data-act', 'about');
  await expect(cat).toHaveAttribute('data-act', '', { timeout: 6000 });
  expect(await side()).toBe(1);
  await expect(cat).toHaveAttribute('data-act', 'about');
  await expect(cat).toHaveAttribute('data-act', '', { timeout: 6000 });
  expect(await side()).toBe(-1);
});

for (const act of ['ball', 'mouse', 'stroll']) {
  test(`what comes and goes in the mirrored pause is out of sight at both ends: ${act}`, async ({ page }) => {
    await open(page, { wait: 300, act, mirrored: true });
    await timer(page).click();
    await expect(page.locator('.pause-cat')).toHaveAttribute('data-act', act);
    const seen = await page.evaluate((what) => {
      const thing = document.querySelector(what === 'stroll' ? '.pause-walker' : `.pause-${what}`)!;
      const room = document.querySelector('#pause-continue')!.getBoundingClientRect();
      // The move from place to place, by hand: at its start and end for a toy, in the middle for the cat that is away.
      const move = thing.getAnimations().find((one) => (one.effect as KeyframeEffect).getKeyframes().some((frame) => 'transform' in frame))!;
      const total = Number(move.effect!.getTiming().duration);
      move.pause();
      return (what === 'stroll' ? [0.5] : [0, 1]).map((at) => {
        move.currentTime = at * (total - 1);
        const box = thing.getBoundingClientRect();
        return box.right <= room.left + 1 || box.left >= room.right - 1;
      });
    }, act);
    expect(seen).not.toContain(false);
  });
}

test('with motion reduced the cat only sleeps, and the pause has no accessibility faults', { tag: '@phone' }, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, { wait: 50 });
  await timer(page).click();
  await expect(page.locator('.pause-cat')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator('.pause-cat')).toHaveAttribute('data-act', '');
  await expect(page.getByRole('button', { name: 'Continue the puzzle' })).toBeFocused();
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations).toEqual([]);
});

test('in Developer View the animation tour plays what the pause cat does, by the cat that is picked', { tag: ['@phone'] }, async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-developer-view-v1', 'true'));
  await open(page);
  const before = await marks(page);
  await page.locator('#about-button').click();
  const title = page.locator('.animation-tour-title');
  const cat = page.locator('.pause-cat');
  await page.getByLabel('Paws Pause animations').selectOption({ label: 'Plays with its ribbon' });
  await expect(title).toContainText('Plays with its ribbon');
  await expect(cat).toHaveAttribute('data-act', 'ribbon', { timeout: 5000 });
  await expect(page.locator('#board')).toHaveCSS('opacity', '0');
  await expect(page.getByLabel('All animations')).toHaveValue('');
  // Another cat does the same thing, and the buttons go on from there.
  await page.getByLabel('The cat of Paws Pause').selectOption({ label: 'Maine Coon' });
  await expect(cat).toHaveCount(1);
  await expect(cat).toHaveAttribute('data-act', 'ribbon', { timeout: 5000 });
  expect(await cat.innerHTML()).toContain('#a98a62');
  await page.getByLabel('Forward one animation').click();
  await expect(title).toContainText('Shows its tongue');
  await expect(cat).toHaveAttribute('data-act', 'blep', { timeout: 5000 });
  // A number ends it, and so does the cross; the board is as it was.
  await page.getByLabel('Go to animation number').fill('3');
  await page.getByLabel('Go to animation number').press('Enter');
  await expect(title).toContainText('#3 ');
  await expect(cat).toHaveCount(0);
  await expect(pause(page)).toBeHidden();
  await page.getByLabel('Paws Pause animations').selectOption({ label: 'All in turn' });
  await expect(cat).toHaveCount(1);
  await page.getByLabel('Close the animation tour').click();
  await expect(cat).toHaveCount(0);
  await expect(page.locator('#board')).toHaveCSS('opacity', '1');
  expect(await marks(page)).toBe(before);
  // The player's own pause is as ever.
  await timer(page).click();
  await expect(pause(page)).toBeVisible();
  expect(await pause(page).evaluate((dialog) => dialog.matches(':modal'))).toBe(true);
});
