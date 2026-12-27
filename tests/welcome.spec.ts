import { seasonOfMonth } from '../src/seasons';
import AxeBuilder from '@axe-core/playwright';
import type { Locator } from '@playwright/test';
import { expect, test, type Page } from './fixtures';

// The rest of the suite skips the first visit, when How to play opens by itself. This file tests it.
test.use({ storageState: { cookies: [], origins: [] } });

async function openFirst(page: Page) {
  await page.goto('/');
  const help = page.locator('#help-dialog');
  await expect(help).toBeVisible({ timeout: 30_000 });
  return help;
}

type Box = { x: number; y: number; width: number; height: number };

const letsPlay = (page: Page) => page.locator('#help-dialog .dialog-actions [data-close="help-dialog"]').click();

async function expectNoAxeViolations(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, `${label}\n${JSON.stringify(results.violations, null, 2)}`).toEqual(
    [],
  );
}

test('the first open shows How to play, which has no axe issues and does not come back', async ({ page }) => {
  const help = await openFirst(page);
  await expect(page.locator('#help-title')).toHaveText('How to play');
  await expect(page.locator('#tour-button')).toBeVisible();
  await expectNoAxeViolations(page, 'first visit');
  await letsPlay(page);
  await expect(help).toBeHidden();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(help).toBeHidden();
});

test('the first board is Medium at Relaxing, in the colors that How to play showed', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#help-dialog')).toBeVisible({ timeout: 30_000 });
  const key = () => page.locator('.legend-swatch').evaluateAll((all) => all.map((each) => getComputedStyle(each).backgroundColor));
  const shown = await key();
  await expect(page.locator('.cell')).toHaveCount(8 * 13, { timeout: 30_000 });
  expect(await key()).toEqual(shown);
  await letsPlay(page);
  await page.mouse.move(0, 0);
  await expect.poll(() => page.locator('.cell').last().evaluate((cell) => getComputedStyle(cell).backgroundColor)).toBe(shown[0]);
  await expect(page.locator('#difficulty-label')).toHaveText(/Medium/);
});

test('a first game has the timer, Check, music and the season beside the standard music and animations', async ({ page }) => {
  await openFirst(page);
  await letsPlay(page);
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#check-button')).toBeVisible();
  // The first tap lets the music play.
  await expect
    .poll(() => page.locator('#music-audio').evaluate((audio) => (audio as HTMLAudioElement).paused), { timeout: 15_000 })
    .toBe(false);
  await page.locator('#settings-button').click();
  for (const id of ['high-scores', 'mistake-check', 'music', 'standard-too']) await expect(page.locator(`#${id}-toggle`)).toBeChecked();
  await expect(page.locator('#music-volume')).toHaveValue('50');
  await expect(page.locator('#sound-volume')).toHaveValue('100');
  const season = seasonOfMonth(new Date().getMonth());
  if (season) await expect(page.locator(`#season-${season}-toggle`)).toBeChecked();
  await expect(page.locator('#season-list [data-season]:checked:not([data-holiday])')).toHaveCount(season ? 1 : 0);
});

/** Page 1 has a button of its own: the cat wakes and leaps away, and page 2 comes. */
async function startTutorial(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Let’s get started!' }).click();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 2 of 6');
}

test('the tutorial fills the screen, goes through its pages, and gives How to play back', { tag: '@phone' }, async ({ page }) => {
  const help = await openFirst(page);
  const button = page.getByRole('button', { name: 'Quick Interactive Tutorial' });
  await button.click();
  const tutorial = page.locator('#tutorial-dialog');
  await expect(tutorial).toBeVisible();
  const [box, view] = [await tutorial.boundingBox(), page.viewportSize()!];
  expect(box).toEqual({ x: 0, y: 0, width: view.width, height: view.height });
  const [previous, again, next] = ['Previous', 'Show me again', 'Next'].map((name) => tutorial.getByRole('button', { name, exact: true })) as [Locator, Locator, Locator];
  // The first page says what the game is, beside a cat asleep. It has one button of its own and none at the bottom.
  const start = tutorial.getByRole('button', { name: 'Let’s get started!' });
  const cat = tutorial.getByRole('img', { name: 'A cat, fast asleep' });
  for (const width of [view.width, 320]) {
    await page.setViewportSize({ width, height: view.height });
    for (const part of [tutorial.getByText('Mowzer’s Mosaic is a puzzle game.'), tutorial.getByText('The goal is to solve all the puzzle ‘clues’'), cat, start]) {
      await expect(part).toBeInViewport({ ratio: 1 });
    }
  }
  await page.setViewportSize(view);
  for (const button of [previous, again, next]) await expect(button).toBeHidden();
  await expectNoAxeViolations(page, 'tutorial, page 1');
  // It wakes and leaps off at our right, and nothing scrolls after it. A second press changes nothing.
  await start.click();
  const awake = tutorial.locator('.tutorial-cat-awake');
  await expect(awake).toHaveCount(1);
  await start.click();
  await expect(awake).toHaveCount(1);
  await expect(page.locator('#tutorial-step')).toHaveText('Page 1 of 6');
  expect(await page.locator('#tutorial-stage').evaluate((stage) => {
    const leaper = stage.querySelector('.tutorial-cat-awake')!;
    const [leap] = leaper.getAnimations() as [Animation];
    leap.pause();
    leap.currentTime = Number(leap.effect!.getComputedTiming().endTime);
    return leaper.getBoundingClientRect().left >= stage.getBoundingClientRect().right && stage.scrollLeft === 0;
  })).toBe(true);
  await expect(page.locator('#tutorial-step')).toHaveText('Page 2 of 6');
  await expect(next).toBeFocused();
  // All three are in one row at the bottom, side by side, on a narrow phone too.
  for (const width of [view.width, 320]) {
    await page.setViewportSize({ width, height: view.height });
    const [left, middle, right] = await Promise.all([previous, again, next].map(async (each) => (await each.boundingBox())!)) as [Box, Box, Box];
    expect(left.y).toBeGreaterThan(view.height * 0.8);
    expect([middle.y, right.y]).toEqual([left.y, left.y]);
    expect(middle.x).toBeGreaterThan(left.x + left.width);
    expect(right.x).toBeGreaterThan(middle.x + middle.width);
  }
  await page.setViewportSize(view);
  // Back on the first page the cat is asleep again, and the keyboard is on its button.
  await previous.click();
  await expect(cat).toBeVisible();
  await expect(tutorial.locator('.tutorial-cat-awake')).toHaveCount(0);
  await expect(start).toBeFocused();
  await startTutorial(page);
  for (let at = 2; at <= 6; at += 1) {
    await expect(page.locator('#tutorial-step')).toHaveText(`Page ${at} of 6`);
    if (at < 6) await next.click();
  }
  // The Training Seed's board, all of it in view.
  const board = tutorial.locator('.tutorial-board');
  await expect(board.locator('.cell')).toHaveCount(36);
  await expect(board.locator('.cell').first()).toHaveText('4');
  await expect(board).toBeInViewport({ ratio: 1 });
  await expect(next).toBeDisabled();
  await expect(previous).toBeFocused();
  await expectNoAxeViolations(page, 'tutorial');
  await previous.click();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 5 of 6');
  await tutorial.getByRole('button', { name: 'Exit the tutorial' }).click();
  await expect(tutorial).toBeHidden();
  await expect(help).toBeVisible();
  await expect(button).toBeFocused();
  // It opens at its first page again.
  await button.click();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 1 of 6');
});

test('with motion reduced the first page of the tutorial goes on at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openFirst(page);
  await page.locator('#tutorial-button').click();
  await page.getByRole('button', { name: 'Let’s get started!' }).click();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 2 of 6', { timeout: 500 });
});

test('the back button goes to the page before in the tutorial, and leaves it from the first', { tag: '@phone' }, async ({ page }) => {
  const help = await openFirst(page);
  const tutorial = page.locator('#tutorial-dialog');
  const step = page.locator('#tutorial-step');
  const next = tutorial.getByRole('button', { name: 'Next', exact: true });
  await page.locator('#tutorial-button').click();
  await startTutorial(page);
  await next.click();
  await expect(step).toHaveText('Page 3 of 6');
  // How to play is still under it, and does not take the back button for itself.
  await expect(help).toHaveAttribute('closedby', 'none');
  await page.evaluate(() => history.back());
  await expect(step).toHaveText('Page 2 of 6');
  // Previous and Next are in step with it.
  await next.click();
  await tutorial.getByRole('button', { name: 'Previous', exact: true }).click();
  await expect(step).toHaveText('Page 2 of 6');
  await page.evaluate(() => history.back());
  await expect(step).toHaveText('Page 1 of 6');
  await expect(tutorial).toBeVisible();
  await page.evaluate(() => history.back());
  await expect(tutorial).toBeHidden();
  await expect(help).toBeVisible();
  await expect(help).not.toHaveAttribute('closedby');
  // Escape leaves from any page, closes only the tutorial, and leaves no page of it behind.
  await page.locator('#tutorial-button').click();
  await startTutorial(page);
  await page.keyboard.press('Escape');
  await expect(tutorial).toBeHidden();
  await expect(help).toBeVisible();
  await expect.poll(() => page.evaluate(() => history.state)).toBeNull();
});

test('page 2 of the tutorial shows a tile, taps it with the paw, and gives the player a turn', { tag: '@phone' }, async ({ page }) => {
  await openFirst(page);
  await page.locator('#tutorial-button').click();
  const tutorial = page.locator('#tutorial-dialog');
  const next = tutorial.getByRole('button', { name: 'Next', exact: true });
  const colored = await page.locator('#tutorial-next').evaluate((button) => getComputedStyle(button).backgroundColor);
  await startTutorial(page);
  await expect(next).not.toHaveCSS('background-color', colored);
  const [tile, word, turn] = ['.cell', '.tutorial-state', '.tutorial-turn'].map((name) => tutorial.locator(name)) as [Locator, Locator, Locator];
  await expect(word).toHaveText('Unknown');
  await expect(next).toHaveCSS('font-weight', '400');
  // The tile is in the middle, and does not answer before it is the player's turn.
  const [box, view] = [(await tile.boundingBox())!, page.viewportSize()!];
  expect(Math.abs(box.x + box.width / 2 - view.width / 2)).toBeLessThan(10);
  expect(Math.abs(box.y + box.height / 2 - view.height / 2)).toBeLessThan(view.height * 0.1);
  await tile.dispatchEvent('click');
  await expect(word).toHaveText('Unknown');
  // Line by line, then the paw.
  const lines = tutorial.locator('.tutorial-lines p');
  await expect(lines.nth(0)).toHaveClass(/is-shown/);
  await expect(lines.nth(2)).toHaveClass(/is-shown/);
  await expect(tutorial.locator('.hint-paw')).toBeAttached();
  await expect(tutorial.locator('.tutorial-burst')).toHaveText('tap!');
  for (const state of ['Filled', 'Clear', 'Unknown']) await expect(word).toHaveText(state);
  await expect(turn).toContainText('Your Turn');
  await expect(turn).toContainText('Tap the tile. Do it 3 times.');
  await expect(tutorial.locator('.hint-paw')).toHaveCount(0);
  await expect(turn).toHaveCSS('opacity', '1');
  await expectNoAxeViolations(page, 'tutorial, page 2');

  for (const state of ['Filled', 'Clear', 'Unknown']) {
    await expect(next).toHaveCSS('font-weight', '400');
    await tile.click();
    await expect(word).toHaveText(state);
  }
  await expect(next).toHaveCSS('font-weight', '700');
  // A check for each, and a big one for the set. Next takes its color.
  await expect(tutorial.locator('.tutorial-check.is-big')).toBeAttached();
  await expect(next).toHaveCSS('background-color', colored);
  await expect(tutorial.locator('.tutorial-check')).toHaveCount(0);
  // Once round again: the big check again.
  for (let time = 0; time < 3; time += 1) await tile.click();
  await expect(tutorial.locator('.tutorial-check.is-big')).toBeAttached();
  // Show me again brings only the cat: the words stay where they are. What was done stays done.
  await tutorial.getByRole('button', { name: 'Show me again' }).click();
  expect(await lines.evaluateAll((all) => all.map((line) => getComputedStyle(line).opacity))).toEqual(['1', '1', '1']);
  await expect(turn).toHaveText('');
  await expect(tutorial.locator('.hint-paw')).toBeAttached({ timeout: 2500 });
  await expect(next).toHaveCSS('font-weight', '700');
});

test('page 3 of the tutorial teaches touch and hold', { tag: '@phone' }, async ({ page, hasTouch }) => {
  await openFirst(page);
  await page.locator('#tutorial-button').click();
  const tutorial = page.locator('#tutorial-dialog');
  const next = tutorial.getByRole('button', { name: 'Next', exact: true });
  await startTutorial(page);
  await next.click();
  const [tile, word, turn] = ['.cell', '.tutorial-state', '.tutorial-turn'].map((name) => tutorial.locator(name)) as [Locator, Locator, Locator];
  await expect(word).toHaveText('Unknown');
  await expect(next).toHaveCSS('font-weight', '400');
  await expect(tutorial.locator('.tutorial-lines')).toHaveText('Touch and hold to jump to the next type.');
  await expect(tutorial.locator('.hint-paw')).toBeAttached();
  await expect(tutorial.locator('.tutorial-burst')).toHaveText('tap+hold!');
  for (const state of ['Clear', 'Filled', 'Unknown']) await expect(word).toHaveText(state);
  await expect(turn).toContainText('Your Turn');
  await expect(turn).toHaveCSS('opacity', '1');
  await expectNoAxeViolations(page, 'tutorial, page 3');
  // A tap does what it does in the game, and is not what this page asks.
  for (const state of ['Filled', 'Clear', 'Unknown']) {
    await tile.click();
    await expect(word).toHaveText(state);
  }
  await expect(tutorial.locator('.tutorial-check')).toHaveCount(0);
  for (const state of ['Clear', 'Filled', 'Unknown']) {
    await expect(next).toHaveCSS('font-weight', '400');
    if (hasTouch) {
      await tile.dispatchEvent('pointerdown', { pointerType: 'touch', button: 0 });
      await expect(word).toHaveText(state);
      await tile.dispatchEvent('pointerup', { pointerType: 'touch', button: 0 });
    } else {
      await tile.click({ button: 'right' });
      await expect(word).toHaveText(state);
    }
  }
  await expect(next).toHaveCSS('font-weight', '700');
  // The keyboard's hold.
  await tile.press('x');
  await expect(word).toHaveText('Clear');
});

for (const [at, hold, states] of [
  [4, false, ['Filled', 'Clear', 'Unknown']],
  [5, true, ['Clear', 'Filled', 'Unknown']],
] as const) {
  test(`page ${at} of the tutorial teaches the slide${hold ? ' after a hold' : ''}`, { tag: '@phone' }, async ({ page, hasTouch }) => {
    await openFirst(page);
    await page.locator('#tutorial-button').click();
    const tutorial = page.locator('#tutorial-dialog');
    const next = tutorial.getByRole('button', { name: 'Next', exact: true });
    await startTutorial(page);
    for (let step = 2; step < at; step += 1) await next.click();
    const [tiles, word, turn] = ['.cell', '.tutorial-state', '.tutorial-turn'].map((name) => tutorial.locator(name)) as [Locator, Locator, Locator];
    const all = async (state: string) => {
      for (let tile = 0; tile < 5; tile += 1) await expect(tiles.nth(tile)).toHaveAccessibleName(`Tile ${tile + 1}, ${state.toLowerCase()}`);
    };
    await expect(tiles).toHaveCount(5);
    await expect(tutorial.locator('.tutorial-lines')).toHaveText(`You can mark many tiles at once by “${hold ? 'touch-hold and slide' : 'touch-slide'}”!`);
    await expect(tutorial.locator('.hint-paw')).toBeAttached();
    await expect(tutorial.locator('.tutorial-burst')).toHaveText(hold ? 'tap+hold...slide!' : 'tap...slide!');
    for (const state of states) {
      await expect(word).toHaveText(state);
      await all(state);
    }
    await expect(turn).toContainText('Your Turn');
    await expect(turn).toHaveCSS('opacity', '1');
    await expectNoAxeViolations(page, `tutorial, page ${at}`);

    const boxes = await Promise.all([0, 4].map(async (tile) => (await tiles.nth(tile).boundingBox())!));
    const [from, to] = boxes.map(({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 })) as [{ x: number; y: number }, { x: number; y: number }];
    // Tapped one by one they are marked, as in the game, but that is no slide.
    // While they are mixed there is no word over them, and nothing moves.
    await tiles.first().click();
    await expect(word).toHaveText('');
    expect((await tiles.first().boundingBox())!.y).toBe(boxes[0]!.y);
    for (let tile = 1; tile < 5; tile += 1) await tiles.nth(tile).click();
    await expect(word).toHaveText('Filled');
    for (let time = 1; time < 3; time += 1) for (let tile = 0; tile < 5; tile += 1) await tiles.nth(tile).click();
    await all('Unknown');
    await expect(tutorial.locator('.tutorial-check')).toHaveCount(0);
    const middle = { x: (from.x + to.x) / 2, y: from.y };
    // As the cat does it: to the right, from the middle to both ends, and to the left. Any way counts.
    const ways = [[from, to], [middle, from, to], [to, from]] as const;
    for (const [nr, state] of states.entries()) {
      await expect(next).toHaveCSS('font-weight', '400');
      const [start, ...others] = ways[nr]!;
      const under = [0, 2, 4][nr]!;
      if (hasTouch) {
        const finger = (type: string, { x, y }: { x: number; y: number }) =>
          tiles.nth(under).dispatchEvent(type, { pointerType: 'touch', pointerId: 7, button: 0, clientX: x, clientY: y, bubbles: true });
        await finger('pointerdown', start);
        if (hold) await expect(tiles.nth(under)).toHaveAccessibleName(`Tile ${under + 1}, ${state.toLowerCase()}`);
        for (const other of others) await finger('pointermove', other);
        await finger('pointerup', others.at(-1)!);
      } else {
        const button = hold ? 'right' : 'left';
        await page.mouse.move(start.x, start.y);
        await page.mouse.down({ button });
        for (const { x, y } of others) await page.mouse.move(x, y, { steps: 6 });
        await page.mouse.up({ button });
      }
      await all(state);
    }
    await expect(next).toHaveCSS('font-weight', '700');
    // With the keys: the mark key held, and the arrows.
    await tiles.first().focus();
    await page.keyboard.down(hold ? 'x' : ' ');
    for (let tile = 1; tile < 5; tile += 1) await page.keyboard.press('ArrowRight');
    await page.keyboard.up(hold ? 'x' : ' ');
    await all(states[0]);
  });
}

test('the tour points at controls, moves on, and can be skipped', async ({ page }) => {
  await openFirst(page);
  await page.locator('#tour-button').click();
  await expect(page.locator('#help-dialog')).toBeHidden();
  const tour = page.locator('#tour');
  await expect(tour).toBeVisible();
  await expect(page.locator('#tour-title')).toHaveText('A quick tour');
  await expect(page.locator('#tour-step')).toHaveText(/Step 1 of \d+/);
  await expect(page.locator('#tour-arrow')).toBeHidden();
  await expect(page.locator('#tour-back')).toBeDisabled();
  await expectNoAxeViolations(page, 'tour');

  await page.locator('#tour-next').click();
  await expect(page.locator('#tour-title')).not.toHaveText('A quick tour');
  await expect(page.locator('#tour-step')).toHaveText(/Step 2 of \d+/);
  await expect(page.locator('#tour-spotlight')).toBeVisible();
  await expect(page.locator('#tour-arrow')).toBeVisible();
  await expect(page.locator('#tour-back')).toBeEnabled();
  const spot = await page.locator('#tour-spotlight').evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  });
  expect(spot.width).toBeGreaterThan(10);
  expect(spot.height).toBeGreaterThan(10);

  await page.locator('#tour-skip').click();
  await expect(tour).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('mosaic-plus-welcome-v1')))
    .toBe('seen');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });

  // How to play has it again.
  await page.locator('#help-button').click();
  await page.locator('#tour-button').click();
  await expect(tour).toBeVisible();
  await page.locator('#tour-skip').click();
  await expect(tour).toBeHidden();
});
