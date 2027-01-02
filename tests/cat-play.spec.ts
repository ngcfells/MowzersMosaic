/** The cat plays a finished board over; the clock waits under a window; only the board takes a pinch. */
import { expect, test, type Page } from './fixtures';
import { clickSolution } from './helpers';

async function openGame(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
}

const states = (page: Page) =>
  page.locator('.cell').evaluateAll((cells) => cells.map((cell) => (cell as HTMLElement).dataset.state![0]).join(''));

const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!));

test('from See the mosaic the cat replays the moves of the player, or solves the board itself', async ({ page }) => {
  await openGame(page);
  // One square is marked, undone and marked again: the replay has all three.
  const { puzzle } = await saved(page);
  await page.waitForTimeout(500);
  await page.locator('.cell').first().click();
  await page.keyboard.press('Control+z');
  await expect(page.locator('.cell.is-unknown')).toHaveCount(puzzle.solution.length);
  await page.waitForTimeout(500);
  await clickSolution(page, puzzle.solution);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#win-replay-button')).toBeHidden();
  await page.locator('#win-collapse').click();

  const done = await states(page);
  expect(done).not.toContain('u');
  const board = await page.locator('#board').boundingBox();
  const { trail } = await saved(page);
  const total = trail.flat().length;
  expect(total).toBeGreaterThanOrEqual(puzzle.solution.length + 2);

  const progress = page.locator('#win-watch-progress');
  await page.locator('#win-replay-button').click();
  await expect(progress).toContainText(`of ${total}`);
  // The player's own moves are the paw's, from either side.
  await expect(page.locator('.cat-play-paw')).toHaveCount(2);
  await expect(page.locator('.cat-play-cat')).toHaveCount(0);
  await expect.poll(() => states(page).then((now) => now.replaceAll('u', '').length)).toBeGreaterThan(3);
  expect(await states(page)).toContain('u');
  // The buttons change in place: the board keeps its size.
  expect(await page.locator('#board').boundingBox()).toEqual(board);
  // Only the look changes: the finished board stays the game.
  expect((await saved(page)).cells).not.toContain(0);
  await page.locator('#win-watch-stop').click();
  expect(await states(page)).toBe(done);
  await expect(page.locator('.cat-play')).toHaveCount(0);

  await page.locator('#win-cat-solve-button').click();
  await expect(progress).toContainText(`of ${puzzle.solution.length}`);
  // The cat's own game is played by whole cats, one or two, and a square changes where one lands.
  await expect(page.locator('.cat-play-paw')).toHaveCount(0);
  expect([1, 2]).toContain(await page.locator('.cat-play-cat').count());
  await expect(page.locator('.cat-play-cat.is-leaping').first()).toBeVisible();
  await expect(page.locator('.cell.paw-clue').first()).toBeVisible();
  await expect.poll(() => states(page).then((now) => now.replaceAll('u', '').length)).toBeGreaterThan(3);
  // Back to the report: the cat is gone and the mosaic is whole.
  await page.locator('#win-collapse').click();
  await expect(page.locator('.cat-play')).toHaveCount(0);
  await expect(page.locator('.win-content')).toBeVisible();
  expect(await states(page)).toBe(done);

  // A reload keeps the moves.
  await page.reload();
  await page.locator('#win-collapse').click();
  await expect(page.locator('#win-replay-button')).toBeVisible();
});

test('the clock stands still while Settings is open', async ({ page }) => {
  await openGame(page);
  const readMs = () => page.evaluate(() => {
    window.dispatchEvent(new Event('pagehide'));
    return JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).elapsedMs as number;
  });
  await page.locator('.cell').first().click();
  await page.waitForTimeout(400);
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  const open = await readMs();
  expect(open).toBeGreaterThan(300);
  await page.waitForTimeout(700);
  expect(await readMs()).toBe(open);
  await page.keyboard.press('Escape');
  await expect(page.locator('#settings-dialog')).toBeHidden();
  await page.waitForTimeout(300);
  expect(await readMs()).toBeGreaterThan(open + 200);
});

test('two fingers zoom the board and never the page', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a touch screen');
  await openGame(page);
  const client = await page.context().newCDPSession(page);
  const pinch = async (selector: string) => {
    const box = (await page.locator(selector).boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const at = (apart: number) => [{ x: x - apart, y, id: 1 }, { x: x + apart, y, id: 2 }];
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(20) });
    for (const apart of [40, 70, 100, 130]) await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(apart) });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const scale = () => page.evaluate(() => window.visualViewport!.scale);
  const width = () => page.locator('.cell').first().evaluate((cell) => cell.getBoundingClientRect().width);
  const before = await width();
  // Beside the board a pinch zooms the board too (owner, 2026-12-31).
  for (const place of ['#app-header', '#undo-button']) {
    await pinch(place);
    await expect.poll(width).toBeGreaterThan(before * 1.3);
    expect(await scale()).toBeCloseTo(1, 2);
    await page.evaluate(() => document.getElementById('zoom-reset')!.click());
    await expect.poll(width).toBeCloseTo(before, 0);
  }
  await pinch('#board-viewport');
  await expect.poll(width).toBeGreaterThan(before * 1.3);
  expect(await scale()).toBeCloseTo(1, 2);
  await page.locator('#menu-button').click();
  await page.locator('#app-menu').waitFor();
  await pinch('#app-menu');
  expect(await scale()).toBeCloseTo(1, 2);
  await page.keyboard.press('Escape');
  await page.locator('#settings-button').click();
  await pinch('#settings-dialog');
  expect(await scale()).toBeCloseTo(1, 2);
});

test('a pinch on a trackpad zooms the board and never the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a computer');
  await openGame(page);
  const width = () => page.locator('.cell').first().evaluate((cell) => cell.getBoundingClientRect().width);
  const before = await width();
  const pinch = (selector: string, held: boolean) =>
    page.locator(selector).evaluate((element, key) => {
      if (key) element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Control', ctrlKey: true, bubbles: true }));
      const wheel = new WheelEvent('wheel', { deltaY: -40, ctrlKey: true, bubbles: true, cancelable: true });
      element.dispatchEvent(wheel);
      if (key) element.dispatchEvent(new KeyboardEvent('keyup', { key: 'Control', bubbles: true }));
      return wheel.defaultPrevented;
    }, held);
  // With the key held it is the browser's own zoom, which must stay for those who need it.
  expect(await pinch('#app-header', true)).toBe(false);
  expect(await width()).toBeCloseTo(before, 0);
  expect(await pinch('#app-header', false)).toBe(true);
  await expect.poll(width).toBeGreaterThan(before * 1.3);
  const zoomed = await width();
  await page.locator('#settings-button').click();
  expect(await pinch('#settings-dialog', false)).toBe(true);
  expect(await width()).toBeCloseTo(zoomed, 0);
});

test('a thumb that rests beside the board makes no pinch, and no pair of fingers zooms the page', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a touch screen');
  await openGame(page);
  const client = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: { x: number; y: number; id: number }[]) =>
    client.send('Input.dispatchTouchEvent', { type, touchPoints });
  const width = () => page.locator('.cell').first().evaluate((cell) => cell.getBoundingClientRect().width);
  const scale = () => page.evaluate(() => window.visualViewport!.scale);
  const before = await width();
  const box = (await page.locator('#app-header').boundingBox())!;
  const board = (await page.locator('#board').boundingBox())!;
  // In its corner: in its middle is the music button, which does something when it is held.
  const thumb = { x: box.x + 3, y: box.y + 3, id: 1 };
  const finger = (y: number) => ({ x: board.x + board.width / 2, y: board.y + y, id: 2 });
  await touch('touchStart', [thumb]);
  await page.waitForTimeout(600);
  await touch('touchStart', [thumb, finger(20)]);
  for (const y of [60, 100, 140]) await touch('touchMove', [thumb, finger(y)]);
  await touch('touchEnd', []);
  expect(await width()).toBeCloseTo(before, 0);
  // From the top of the screen to the bottom, wherever the two fingers land.
  const size = page.viewportSize()!;
  for (let y = 15; y < size.height - 10; y += 60) {
    const at = (apart: number) => [{ x: size.width / 2 - apart, y, id: 1 }, { x: size.width / 2 + apart, y, id: 2 }];
    await touch('touchStart', at(20));
    for (const apart of [50, 90, 130]) await touch('touchMove', at(apart));
    await touch('touchEnd', []);
    expect(await scale(), `at ${y}`).toBeCloseTo(1, 2);
  }
  await expect.poll(width).toBeGreaterThan(before * 1.3);
});

test('in Developer View the tour goes to a typed number, or to one picked from the list', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-developer-view-v1', 'true'));
  await openGame(page);
  await page.locator('#about-button').click();
  const title = page.locator('.animation-tour-title');
  await expect(title).toContainText('#1 ');
  const field = page.getByLabel('Go to animation number');
  await field.fill('9999');
  await field.press('Enter');
  await expect(title).toContainText('Type a number from 1 to');
  await field.fill('3');
  await field.press('Enter');
  await expect(title).toContainText('#3 ');
  const list = page.getByLabel('All animations');
  await expect(list).toHaveValue('2');
  await list.selectOption('4');
  await expect(title).toContainText('#5 ');
  // The daily specials have a list of their own, and the buttons go day by day from there (owner, 2026-12-31).
  const days = page.getByLabel('Daily animations');
  await days.selectOption({ label: "12/31 · New Year's Eve" });
  await expect(title).toContainText('Daily 12/31');
  await expect(title).toHaveText(/^Daily 12.31New Year/, { timeout: 20_000 });
  await page.getByLabel('Previous animation').click();
  await expect(title).toContainText('Daily 12/30');
  await page.getByLabel('Previous animation').click();
  await expect(title).toContainText('Daily 12/29');
  await page.getByLabel('Forward one animation').click();
  await expect(title).toContainText('Daily 12/30');
  await expect(days).toHaveValue('12-30');
  // All of it is on the screen, on a phone too.
  const box = (await page.locator('.animation-tour').boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.getByLabel('Close the animation tour').click();
  await expect(page.locator('.animation-tour')).toBeHidden();
});
