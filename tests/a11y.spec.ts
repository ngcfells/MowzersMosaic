import { SEASONS } from '../src/seasons';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';
import { choosePlay, clickMenuItem, clickSolution, expectMenuItem, openAllSettingsSections, openPuzzleSize, openSettingsSection, pinShuffle, pinWin } from './helpers';

async function openGame(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
}

async function expectNoAxeViolations(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .setLegacyMode(true)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, `${label}\n${JSON.stringify(results.violations, null, 2)}`).toEqual(
    [],
  );
}

/**
 * For a theme: only its colors differ from the theme before, and names, roles and sizes have their full check elsewhere.
 * The squares of a board all look alike, so its first two rows stand for the rest.
 */
async function expectContrast(page: Page, label: string): Promise<void> {
  // The colors of a theme fade in: read them once they are there.
  await page.evaluate(() =>
    Promise.allSettled(document.getAnimations().filter((one) => one instanceof CSSTransition).map((one) => one.finished)),
  );
  // Legacy mode only leaves out frames, of which the game has none, and the extra page opened to put them together.
  const results = await new AxeBuilder({ page })
    .setLegacyMode(true)
    .withRules(['color-contrast'])
    .exclude('.board-row:nth-child(n+3)')
    .analyze();
  expect(results.passes, `${label}: colors were compared`).not.toEqual([]);
  expect(results.violations, `${label}\n${JSON.stringify(results.violations, null, 2)}`).toEqual([]);
}

async function solveBoard(page: Page): Promise<void> {
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved).not.toBeNull();
  const solution: number[] = saved.puzzle.solution;
  // A real tap just before ignores the next click for a moment (the click that follows
  // the tap); let that pass so the scripted clicks below all count.
  await page.waitForTimeout(500);

  await clickSolution(page, solution);

  await expect(page.locator('#win-dialog')).toBeVisible({ timeout: 10_000 });
}

async function enableHighScores(page: Page): Promise<void> {
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  const toggle = page.locator('#high-scores-toggle');
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  await page.getByRole('button', { name: 'Done' }).click();
  await expectMenuItem(page.locator('#scores-button'), true);
}

test('game screen has no WCAG A/AA axe issues', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('.cell')).toHaveCount(160);
  await expectNoAxeViolations(page, 'game');
});

test('settings, theme, difficulty and help have no WCAG A/AA axe issues', async ({ page }) => {
  await openGame(page);

  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await openAllSettingsSections(page);
  await expectNoAxeViolations(page, 'settings with all sections open');
  const touchScreen = await page.evaluate(() => navigator.maxTouchPoints > 0);
  if (touchScreen) {
    await expect(page.locator('#zoom-buttons-row')).toBeVisible();
  } else {
    await expect(page.locator('#zoom-buttons-row')).toBeHidden();
  }
  await expect(page.locator('#high-scores-toggle')).not.toBeChecked();
  await page.locator('#high-scores-toggle').check();

  await page.locator('#customize-theme-button').click();
  await expect(page.locator('#theme-dialog')).toBeVisible();
  await expect(page.locator('.contrast-item')).toHaveCount(19);
  await expectNoAxeViolations(page, 'theme editor');
  await page.locator('[data-close="theme-dialog"]').click();
  await expect(page.locator('#theme-dialog')).toBeHidden();

  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#settings-dialog')).toBeHidden();

  await openPuzzleSize(page);
  await expectNoAxeViolations(page, 'difficulty');
  await page.locator('[data-close="difficulty-dialog"]').click();

  await page.locator('#help-button').click();
  await expect(page.locator('#help-dialog')).toBeVisible();
  await expectNoAxeViolations(page, 'help');
  await page.locator('[data-close="help-dialog"]').first().click();
  await expect(page.locator('#help-dialog')).toBeHidden();

  await page.locator('#board-info-button').click();
  await expect(page.locator('#board-info-dialog')).toBeVisible();
  await expectNoAxeViolations(page, 'this puzzle');
  await page.locator('[data-close="board-info-dialog"]').click();

  await clickMenuItem(page, 'credits-button');
  await expect(page.locator('#credits-dialog')).toBeVisible();
  await expectNoAxeViolations(page, 'credits');
  await page.locator('#credits-dialog [data-close="credits-dialog"]').first().click();
  await expect(page.locator('#credits-dialog')).toBeHidden();

  await clickMenuItem(page, 'scores-button');
  await expect(page.locator('#scores-dialog')).toBeVisible();
  await expect(page.locator('#scores-empty')).toBeVisible();
  await expectNoAxeViolations(page, 'high scores');
  await page.locator('[data-close="scores-dialog"]').first().click();
  await expect(page.locator('#scores-dialog')).toBeHidden();
});

test('a new game starts without clue marks and board tools stay fixed', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('#status-text')).toContainText('0 of');
  await expect(page.locator('#status-text')).toContainText('clues');
  await expect(page.locator('#status-text .sr-only').first()).toHaveText(' met');
  await expect(page.locator('.cell-badge.met, .cell-badge.warning')).toHaveCount(0);
  await expect(page.locator('.cell.clue-met, .cell.clue-warning')).toHaveCount(0);

  const touchScreen = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const zoom = page.locator('.zoom-controls');
  if (touchScreen) {
    // Touch screens pinch to zoom: the zoom row gives its room to the board.
    await expect(page.locator('#board-tools')).toBeHidden();
  } else {
    await expect(zoom).toBeVisible();
    await expect(page.locator('#board-zoom-label')).toHaveText('Board zoom');
  }

  const tools = page.locator('.toolbar');
  const board = page.locator('#board-viewport');
  const toolsBefore = await tools.boundingBox();
  const boardBefore = await board.boundingBox();
  expect(toolsBefore).not.toBeNull();
  expect(boardBefore).not.toBeNull();

  await page.locator('.cell[data-index="0"]').click();
  await expect(page.locator('#game-timer')).toBeHidden();
  await page.waitForTimeout(100);
  const toolsAfter = await tools.boundingBox();
  const boardAfter = await board.boundingBox();
  expect(toolsAfter).not.toBeNull();
  expect(boardAfter).not.toBeNull();
  expect(Math.abs(toolsAfter!.y - toolsBefore!.y)).toBeLessThan(1);
  expect(Math.abs(boardAfter!.y - boardBefore!.y)).toBeLessThan(1);
});

test('tile marks are off by default and can be turned on', async ({ page }) => {
  await openGame(page);
  const first = page.locator('.cell[data-index="0"]');
  await first.click();
  await expect(first).toHaveClass(/is-filled/);
  await expect(first.locator('.cell-state')).toBeHidden();

  await page.locator('#settings-button').click();
  await page.locator('#settings-access-title').click();
  const toggle = page.locator('#tile-marks-toggle');
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  await page.getByRole('button', { name: 'Done' }).click();

  await expect(page.locator('html')).toHaveClass(/tile-marks/);
  await expect(first.locator('.cell-state')).toBeVisible();
  await expect(first.locator('.cell-state')).toHaveText('•');

  const second = page.locator('.cell[data-index="1"]');
  await second.click();
  await second.click();
  await expect(second).toHaveClass(/is-clear/);
  await expect(second.locator('.cell-state')).toHaveText('×');

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('html')).toHaveClass(/tile-marks/);
  await expect(first.locator('.cell-state')).toBeVisible();
});

test('mouse drag marks a row and one undo removes the stroke', async ({ page }) => {
  await openGame(page);
  const indices = [0, 1, 2, 3, 4];
  const start = await page.locator('.cell[data-index="0"]').boundingBox();
  const end = await page.locator('.cell[data-index="4"]').boundingBox();
  expect(start).not.toBeNull();
  expect(end).not.toBeNull();

  await page.mouse.move(start!.x + start!.width / 2, start!.y + start!.height / 2);
  await page.mouse.down();
  await page.mouse.move(end!.x + end!.width / 2, end!.y + end!.height / 2, {
    steps: 12,
  });
  await page.mouse.up();

  for (const index of indices) {
    await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveClass(/is-filled/);
  }

  await page.locator('#undo-button').click();
  for (const index of indices) {
    await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveClass(/is-unknown/);
  }
  await expect(page.locator('#undo-button')).toBeDisabled();
  await expect(page.locator('#redo-button')).toBeEnabled();

  await page.locator('#redo-button').click();
  for (const index of indices) {
    await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveClass(/is-filled/);
  }
});

test('quick fixes and quick undo do not count as mistakes or extra moves', async ({ page }) => {
  await openGame(page);
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    const data = raw ? JSON.parse(raw) : null;
    return {
      solution: data.puzzle.solution as number[],
      width: data.puzzle.width as number,
      height: data.puzzle.height as number,
    };
  });
  const readStats = () =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      const data = raw ? JSON.parse(raw) : null;
      return { moves: data.moves as number, mistakes: data.mistakes as number };
    });

  const clearIndex = saved.solution.findIndex((value) => value === 0);
  expect(clearIndex).toBeGreaterThanOrEqual(0);
  const cell = page.locator(`.cell[data-index="${clearIndex}"]`);

  // One tap marks this clear square as filled: a wrong mark. The next tap fixes it.
  await cell.click();
  expect(await readStats()).toEqual({ moves: 1, mistakes: 1 });
  await cell.click();
  expect(await readStats()).toEqual({ moves: 0, mistakes: 0 });

  // A drag over a row, undone right away, gives back all its marks.
  const modifiedRow = Math.floor(clearIndex / saved.width);
  let row = 0;
  for (let r = 0; r < saved.height; r += 1) {
    if (r === modifiedRow) continue;
    const rowCells = saved.solution.slice(r * saved.width, (r + 1) * saved.width);
    if (rowCells.includes(0)) {
      row = r;
      break;
    }
  }
  if (row === modifiedRow) row = modifiedRow === 0 ? 1 : 0;
  const startIndex = row * saved.width;
  const endIndex = startIndex + Math.min(4, saved.width - 1);
  const count = endIndex - startIndex + 1;
  const wrongCount = saved.solution
    .slice(startIndex, endIndex + 1)
    .filter((value) => value === 0).length;
  const start = await page.locator(`.cell[data-index="${startIndex}"]`).boundingBox();
  const end = await page.locator(`.cell[data-index="${endIndex}"]`).boundingBox();
  expect(start).not.toBeNull();
  expect(end).not.toBeNull();
  await page.mouse.move(start!.x + start!.width / 2, start!.y + start!.height / 2);
  await page.mouse.down();
  await page.mouse.move(end!.x + end!.width / 2, end!.y + end!.height / 2, { steps: 6 });
  await page.mouse.up();
  expect(await readStats()).toEqual({ moves: count, mistakes: wrongCount });
  await page.locator('#undo-button').click();
  expect(await readStats()).toEqual({ moves: 0, mistakes: 0 });
});

test('a mistake left for more than 3 seconds still counts', async ({ page }) => {
  await openGame(page);
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    const data = raw ? JSON.parse(raw) : null;
    return { solution: data.puzzle.solution as number[] };
  });
  const readStats = () =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      const data = raw ? JSON.parse(raw) : null;
      return { moves: data.moves as number, mistakes: data.mistakes as number };
    });
  const clearIndex = saved.solution.findIndex((value) => value === 0);
  const cell = page.locator(`.cell[data-index="${clearIndex}"]`);
  await cell.click();
  await page.waitForTimeout(3500);
  await cell.click();
  expect(await readStats()).toEqual({ moves: 2, mistakes: 1 });
});

test('a hold and a slide sound as each tile changes, not when the finger is lifted (TAF, 2027-01-02)', async ({ page }) => {
  await page.addInitScript(() => {
    const made = Object.assign(window, { tones: [] as number[] }).tones;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      made.push(this.frequency.value);
      start.call(this, when);
    };
  });
  await openGame(page);
  const tones = () => page.evaluate(() => (window as unknown as { tones: number[] }).tones.length);
  const middle = async (index: number) => {
    const box = (await page.locator(`.cell[data-index="${index}"]`).boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };
  await page.mouse.move(...(await middle(0)));
  const before = await tones();
  // The right button is the hold: a clear mark at once, with its three tones.
  await page.mouse.down({ button: 'right' });
  await expect.poll(tones).toBe(before + 3);
  for (const index of [1, 2, 3]) {
    await page.waitForTimeout(60);
    await page.mouse.move(...(await middle(index)));
    await expect.poll(tones).toBe(before + 3 * (index + 1));
  }
  await page.mouse.up({ button: 'right' });
  await expect(page.locator('#undo-button')).toBeEnabled();
  await page.waitForTimeout(150);
  expect(await tones()).toBe(before + 12);
});

test('mouse drag gives every square the mark the first square just got', async ({ page }) => {
  await openGame(page);
  const origin = page.locator('.cell[data-index="0"]');
  await origin.click();
  await expect(origin).toHaveClass(/is-filled/);

  const start = await origin.boundingBox();
  const end = await page.locator('.cell[data-index="4"]').boundingBox();
  expect(start).not.toBeNull();
  expect(end).not.toBeNull();
  await page.mouse.move(start!.x + start!.width / 2, start!.y + start!.height / 2);
  await page.mouse.down();
  await page.mouse.move(end!.x + end!.width / 2, end!.y + end!.height / 2, {
    steps: 12,
  });
  await page.mouse.up();

  // Pressing the filled square turns it clear, and the drag carries clear along.
  for (const index of [0, 1, 2, 3, 4]) {
    await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveClass(/is-clear/);
  }
});

test('New puzzle sends paws from a random side and reveals the next board', { tag: '@realtime' }, async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'paws');
  await page.getByRole('button', { name: 'Done' }).click();
  const readSeed = async (): Promise<number> =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      return raw ? (JSON.parse(raw).puzzle.seed as number) : 0;
    });
  const seedBefore = await readSeed();
  await page.locator('.cell[data-index="0"]').click();

  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#confirm-dialog')).toBeVisible();
  await pinShuffle(page, 'paws', 'pair');
  await page.locator('#confirm-ok').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toBeVisible({ timeout: 10_000 });
  expect(await readSeed()).toBe(seedBefore);
  await expect(page.locator('#board')).toHaveClass(/is-shuffling/);
  await expect(page.locator('.cell[data-index="0"]')).toBeFocused();
  await expect(layer.locator('.cat-arm')).toHaveCount(2);
  await expect(layer.locator('.paw-falling-tile')).toHaveCount(2);
  const direction = await layer.getAttribute('data-direction');
  expect(direction).toMatch(/^(left|right|top|bottom)$/);

  await expect(layer).toBeHidden({ timeout: 10_000 });
  await expect(page.locator('#board')).not.toHaveClass(/is-shuffling/);
  await expect(layer.locator('.cat-arm')).toHaveCount(0);
  await expect.poll(readSeed).not.toBe(seedBefore);
  await expect(page.locator('.cell')).toHaveCount(160);
  await expect(page.locator('#generating-overlay')).toBeHidden();
});

test('New puzzle skips the paw shuffle when motion is reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGame(page);
  const readSeed = async (): Promise<number> =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      return raw ? (JSON.parse(raw).puzzle.seed as number) : 0;
    });
  const seedBefore = await readSeed();

  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden();
  await expect(page.locator('.cat-arm')).toHaveCount(0);
  await expect.poll(readSeed).not.toBe(seedBefore);
  await expect(page.locator('.cell')).toHaveCount(160);
  await expect(page.locator('#generating-overlay')).toBeHidden();
});

test('large boards bat whole rows instead of every cell', async ({ page }) => {
  await openGame(page);
  await openPuzzleSize(page);
  await page.locator('[data-difficulty="custom"]').click();
  await page.locator('#custom-width').evaluate((input) => {
    const element = input as HTMLInputElement;
    element.value = '18';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('#custom-height').evaluate((input) => {
    const element = input as HTMLInputElement;
    element.value = '18';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('#start-puzzle-button').click();
  await expect(page.locator('.cell')).toHaveCount(324, { timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden({ timeout: 30_000 });

  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'paws');
  await page.getByRole('button', { name: 'Done' }).click();
  await pinShuffle(page, 'paws', 'pair');
  await page.locator('#new-puzzle-button').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#board')).toHaveClass(/is-shuffling-large/);
  await expect(page.locator('.board-row')).toHaveCount(18);
  await expect(page.locator('.board-row[style*="--shuffle-delay"]')).toHaveCount(18);
  await expect(page.locator('.cell[style*="--shuffle-delay"]')).toHaveCount(0);
  await expect(layer.locator('.cat-arm')).toHaveCount(2);

  await expect(layer).toBeHidden({ timeout: 10_000 });
  await expect(page.locator('#board')).not.toHaveClass(/is-shuffling-large/);
  await expect(page.locator('.cell')).toHaveCount(324);
});

test('a reload during the paw shuffle keeps the prepared puzzle', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'paws');
  await page.getByRole('button', { name: 'Done' }).click();
  const readSeed = async (): Promise<number> =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      return raw ? (JSON.parse(raw).puzzle.seed as number) : 0;
    });
  const seedBefore = await readSeed();
  await page.locator('.cell[data-index="0"]').click();
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#confirm-dialog')).toBeVisible();
  await page.locator('#confirm-ok').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toBeVisible({ timeout: 10_000 });

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
  await expect.poll(readSeed).not.toBe(seedBefore);
  await expect(layer).toBeHidden();
  await expect(page.locator('.cell')).toHaveCount(160);
});

test('a win is always a random effect', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    Math.random = () => 0;
  });
  await solveBoard(page);
  await expect(page.locator('#win-dialog')).toBeVisible();
  expect(await page.locator('.confetti-piece').count()).toBeGreaterThanOrEqual(40);
  await expect(page.locator('.shooting-star')).toHaveCount(0);
});

test('the clue feedback setting updates help and the board, and the stars fall at a win', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await openSettingsSection(page, 'settings-access-title');
  await page.locator('#clue-feedback').selectOption('fade');
  await choosePlay(page, 'win', 'stars');
  await expect(page.locator('html')).toHaveClass(/clue-fade/);
  await page.getByRole('button', { name: 'Done' }).click();

  await page.locator('#help-button').click();
  await expect(page.locator('#help-clue-step')).toContainText('number fades');
  await expectNoAxeViolations(page, 'help with selected preferences');
  await page.locator('[data-close="help-dialog"]').first().click();

  await pinWin(page, 'stars', 'shower');
  await solveBoard(page);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect.poll(() => page.locator('.shooting-star').count()).toBeGreaterThanOrEqual(20);
  await expect(page.locator('.confetti-piece')).toHaveCount(0);

  await expect(page.locator('.cell.clue-met').first()).toBeVisible();
  const fadedClear = page.locator('.cell.clue-met.is-clear .cell-clue').first();
  await expect(fadedClear).toBeVisible();
  await expect(fadedClear).toHaveCSS('font-weight', '400');
  const expectedColor = await page.evaluate(() => {
    const value = getComputedStyle(document.documentElement)
      .getPropertyValue('--clue-met-clear')
      .trim();
    const probe = document.createElement('span');
    probe.style.color = value;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  await expect
    .poll(() => fadedClear.evaluate((element) => getComputedStyle(element).color))
    .toBe(expectedColor);
  await expectNoAxeViolations(page, 'solved game with faded clue numbers');
});

test('green and blue theme presets have no WCAG A/AA axe issues', async ({ page }) => {
  await openGame(page);
  for (const id of ['meadow', 'green-t', 'pine', 'nord', 'fjord', 'tide', 'reef']) {
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-theme-title');
    await openSettingsSection(page, 'settings-palette-title');
    await page.locator(`#preset-strip [data-preset="${id}"]`).click();
    await expect(page.locator(`#preset-strip [data-preset="${id}"]`)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByRole('button', { name: 'Done' }).click();
    await expectContrast(page, `${id} theme`);
  }
});

test('the cat-coat theme presets have no WCAG A/AA axe issues', async ({ page }) => {
  await openGame(page);
  for (const id of ['tabby', 'tuxedo', 'calico', 'siamese']) {
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-theme-title');
    await openSettingsSection(page, 'settings-palette-title');
    await page.locator(`#preset-strip [data-preset="${id}"]`).click();
    await expect(page.locator(`#preset-strip [data-preset="${id}"]`)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByRole('button', { name: 'Done' }).click();
    await expectContrast(page, `${id} theme`);
  }
});

test('the holiday theme has no WCAG A/AA axe issues', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-theme-title');
  await page.locator('#season-winter-2026-toggle').check();
  await expect(page.locator('#standard-too-toggle')).toBeEnabled();
  await expectNoAxeViolations(page, 'settings with the holiday theme');
  await page.getByRole('button', { name: 'Done' }).click();
  await expectNoAxeViolations(page, 'game with the holiday theme');
});

// The colors of every holiday: the one checked last shows.
for (const season of SEASONS) test(`the colors of ${season.name} have no WCAG A/AA axe issues`, async ({ page }) => {
  // May the Fourth is in the list on other days only in Developer View.
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-developer-view-v1', 'true'));
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-theme-title');
  const toggle = page.locator(`#season-${season.id}-toggle`);
  await toggle.click();
  await expect(toggle).toBeChecked({ timeout: 15_000 });
  await expectContrast(page, `settings with ${season.name}`);
  await page.getByRole('button', { name: 'Done' }).click();
  const colors = new Set<string>();
  for (const { id } of season.holidays) {
    if (season.holidays.length > 1) {
      // Off and on again, in one trip: the holiday checked last shows its colors.
      await page.evaluate(async (toggle) => {
        for (const button of ['#settings-button', toggle, toggle, '#settings-dialog [data-close="settings-dialog"]']) {
          document.querySelector<HTMLElement>(button)!.click();
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }, `#holiday-${id}-toggle`);
      await expect(page.locator('#settings-dialog')).toBeHidden();
      colors.add(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--page').trim() + getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()));
    }
    await expectContrast(page, `game with ${id}`);
  }
  if (season.holidays.length > 1) expect(colors.size, 'every holiday showed its own colors').toBe(season.holidays.length);
});

test('status changes do not move the board at 320px with 200 percent text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await openGame(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
    document.documentElement.dataset.textSize = '200';
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);

  const positions = () =>
    page.evaluate(() => {
      const top = (selector: string) => {
        const rect = document.querySelector(selector)?.getBoundingClientRect();
        return rect ? rect.top + window.scrollY : 0;
      };
      return {
        tools: top('.toolbar'),
        board: top('#board-viewport'),
        width: document.documentElement.scrollWidth,
        viewport: window.innerWidth,
      };
    });

  const before = await positions();
  await page.evaluate(() => {
    const cells = Array.from(document.querySelectorAll<HTMLElement>('.cell'));
    const target =
      cells.find((cell) => /clue 0(?:,|$)/.test(cell.getAttribute('aria-label') ?? '')) ??
      cells[0];
    target?.click();
  });
  await page.waitForTimeout(100);
  const after = await positions();

  expect(Math.abs(after.tools - before.tools)).toBeLessThan(1);
  expect(Math.abs(after.board - before.board)).toBeLessThan(1);
  expect(after.width).toBeLessThanOrEqual(after.viewport + 1);
});

test('a clue shows no mark until its whole 3 × 3 area is identified', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await page.locator('#settings-access-title').click();
  await page.locator('#clue-feedback').selectOption('marks');
  await page.getByRole('button', { name: 'Done' }).click();
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    return raw ? JSON.parse(raw) : null;
  });
  const width: number = saved.puzzle.width;
  const height: number = saved.puzzle.height;
  const target = await page.locator('.cell').evaluateAll(
    (cells, size): { index: number; clue: number; neighbors: number[] } | null => {
      for (const cell of cells) {
        const match = (cell.getAttribute('aria-label') ?? '').match(/, clue (\d)/);
        if (!match) continue;
        const index = Number((cell as HTMLElement).dataset.index);
        const x = index % size.width;
        const y = Math.floor(index / size.width);
        const neighbors: number[] = [];
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= size.width || ny >= size.height) continue;
            neighbors.push(ny * size.width + nx);
          }
        }
        const clue = Number(match[1]);
        if (clue < neighbors.length) return { index, clue, neighbors };
      }
      return null;
    },
    { width, height },
  );
  if (!target) throw new Error('No clue with an unknown neighbor was found');

  const setState = async (index: number, state: 'filled' | 'clear'): Promise<void> => {
    const cell = page.locator(`.cell[data-index="${index}"]`);
    for (let tries = 0; tries < 3; tries += 1) {
      const label = await cell.getAttribute('aria-label');
      if (label?.includes(`, ${state}`)) return;
      await cell.click();
    }
    throw new Error(`Could not set cell ${index} to ${state}`);
  };

  const clueCell = page.locator(`.cell[data-index="${target.index}"]`);
  for (const index of target.neighbors.slice(0, target.clue)) {
    await setState(index, 'filled');
  }
  await expect(clueCell).not.toHaveClass(/clue-met/);
  await expect(clueCell).not.toHaveClass(/clue-warning/);
  await expect(clueCell.locator('.cell-badge')).toHaveText('');
  await expect(clueCell).toHaveAttribute('aria-label', /waiting for \d+ unknown tile/);

  for (const index of target.neighbors.slice(target.clue)) {
    await setState(index, 'clear');
  }
  await expect(clueCell).toHaveClass(/clue-met/);
  await expect(clueCell.locator('.cell-badge')).toHaveText('✓');
  await expect(clueCell).toHaveAttribute('aria-label', /, met$/);
});

test('win dialog shows the full solved mosaic', async ({ page }) => {
  await openGame(page);
  await enableHighScores(page);
  await solveBoard(page);
  await expect(page.locator('#win-title')).toBeVisible();
  await expect(page.locator('.cell.is-unknown')).toHaveCount(0);
  await expect(page.locator('#win-detail')).not.toContainText('Logic');
  await expect(page.locator('#win-help')).toHaveText('Hints: 0 · Checks: 0');
  await expect(page.locator('#win-time')).toContainText(/\d:\d{2}\.\d/);
  await expect(page.locator('#score-form')).toBeVisible();
  // The win effect is random. Let it finish: axe would read the rubber stamp's decorative
  // ink, half faded, as text with too little contrast.
  await page.locator('#celebration-layer').evaluate(async (layer) => {
    const running = layer
      .getAnimations({ subtree: true })
      .filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime));
    await Promise.allSettled(running.map((animation) => animation.finished));
  });
  await expectNoAxeViolations(page, 'win');

  // A 10 by 16 board is taller than the space above the sheet. The sheet's own control
  // folds it away, so the whole mosaic can be seen.
  await page.locator('#win-collapse').click();
  await expect(page.locator('#win-dialog')).toHaveClass(/is-collapsed/);
  await expect(page.locator('.win-content')).toBeHidden();
  const board = await page.locator('#board').boundingBox();
  const sheet = await page.locator('#win-dialog').boundingBox();
  expect(board).not.toBeNull();
  expect(sheet).not.toBeNull();
  expect(sheet!.y).toBeGreaterThanOrEqual(board!.y + board!.height - 1);
});

test('speed score saves a name and stays on the device', async ({ page }) => {
  await openGame(page);
  await enableHighScores(page);
  await solveBoard(page);
  await expect(page.locator('#win-time')).toContainText(/\d:\d{2}\.\d/);
  await expect(page.locator('#score-form')).toBeVisible();

  await page.locator('#score-save-button').click();
  await expect(page.locator('#score-status')).toContainText('Enter a name');
  await expect(page.locator('#score-name')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#score-name').fill('Ada');
  // The words take the place of the name and its button, and nothing below them moves.
  const places = () => page.evaluate(() => ['.score-form-row', '#play-again-button', '#win-new-game-button', '#win-dialog'].map((id) => {
    const { top, height } = document.querySelector(id)!.getBoundingClientRect();
    return [Math.round(top), Math.round(height)];
  }));
  const before = await places();
  await page.locator('#score-save-button').click();
  await expect(page.locator('#score-saved')).toBeVisible();
  await expect(page.locator('#score-saved')).toHaveText('Score saved on this device.');
  await expect(page.locator('#score-name')).toBeHidden();
  await expect(page.locator('#score-save-button')).toBeHidden();
  expect(await places()).toEqual(before);

  await clickMenuItem(page, 'scores-button');
  await expect(page.locator('#scores-dialog')).toBeVisible();
  await expect(page.locator('#scores-content')).toContainText('Ada');
  await expect(page.locator('#scores-content')).toContainText('Large');
  await expectNoAxeViolations(page, 'saved high scores');
  await page.locator('[data-close="scores-dialog"]').first().click();

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await clickMenuItem(page, 'scores-button');
  await expect(page.locator('#scores-dialog')).toBeVisible();
  await expect(page.locator('#scores-content')).toContainText('Ada');
});

test('the board does not move when the timer or a longer status appears', async ({ page }) => {
  await openGame(page);
  // One synchronous pass per header state: the app's timer tick cannot change
  // anything between showing a control and measuring the board.
  const moves = await page.evaluate(() => {
    const daily = document.querySelector('#daily-header-button') as HTMLElement;
    const timer = document.querySelector('#game-timer') as HTMLElement;
    const status = document.querySelector('#status-text') as HTMLElement;
    const board = document.querySelector('#board-viewport') as HTMLElement;
    const cell = document.querySelector('.cell[data-index="0"]') as HTMLElement;
    const place = () => {
      const a = board.getBoundingClientRect();
      const b = cell.getBoundingClientRect();
      return [a.x, a.y, a.width, a.height, b.x, b.y, b.width, b.height]
        .map((value) => Math.round(value))
        .join(',');
    };
    const saved = {
      daily: daily.hidden,
      timer: timer.hidden,
      status: status.textContent,
    };
    // The longest status a usual board shows, with warnings.
    const shortStatus = '0 of 64';
    const longStatus = '450 of 600 clues · 120 to fix';
    const found: string[] = [];
    for (const dailyShown of [true, false]) {
      for (const highScores of [false, true]) {
        daily.hidden = !dailyShown;
        timer.hidden = true;
        status.textContent = shortStatus;
        const base = place();
        const states: Array<[boolean, string]> = [[false, longStatus]];
        if (highScores) {
          for (const text of [shortStatus, longStatus]) {
            states.push([true, text]);
          }
        }
        for (const [showTimer, text] of states) {
          timer.hidden = !showTimer;
          status.textContent = text;
          const now = place();
          if (now !== base) {
            found.push(
              `daily=${dailyShown} timer=${showTimer} status="${text}": ${base} -> ${now}`,
            );
          }
        }
      }
    }
    daily.hidden = saved.daily;
    timer.hidden = saved.timer;
    status.textContent = saved.status;
    return found;
  });
  expect(moves).toEqual([]);
});

test('high scores controls start hidden before the app loads', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expectMenuItem(page.locator('#scores-button'), false);
  await expect(page.locator('#game-timer')).toBeHidden();
  await expect(page.locator('#high-scores-toggle')).not.toBeChecked();
  await context.close();
});

test('high scores are off by default and keep saved scores when turned on', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    localStorage.setItem(
      'mosaic-plus-scores-v1',
      JSON.stringify([
        {
          id: 'kept-score',
          name: 'Ada',
          timeMs: 12_345,
          createdAt: 1,
          difficulty: 'custom',
          width: 7,
          height: 7,
          clueCount: 27,
        },
      ]),
    );
  });
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expectMenuItem(page.locator('#scores-button'), false);
  await expect(page.locator('#game-timer')).toBeHidden();

  await page.locator('.cell[data-index="0"]').click();
  await expect(page.locator('#game-timer')).toBeHidden();
  await solveBoard(page);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#win-score-panel')).toBeHidden();
  await expect(page.locator('#score-form')).toBeHidden();

  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  const toggle = page.locator('#high-scores-toggle');
  await expect(toggle).not.toBeChecked();
  await expectNoAxeViolations(page, 'settings with high scores off');
  await toggle.check();
  await page.getByRole('button', { name: 'Done' }).click();
  await expectMenuItem(page.locator('#scores-button'), true);
  await expect(page.locator('#game-timer')).toBeHidden();
  await expect(page.locator('#win-score-panel')).toBeVisible();
  await expect(page.locator('#score-form')).toBeVisible();

  await clickMenuItem(page, 'scores-button');
  await expect(page.locator('#scores-dialog')).toBeVisible();
  await expect(page.locator('#scores-content')).toContainText('Ada');
  await expectNoAxeViolations(page, 'high scores after turning them on');
  await page.locator('[data-close="scores-dialog"]').first().click();

  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.locator('#high-scores-toggle').uncheck();
  await page.getByRole('button', { name: 'Done' }).click();
  await expectMenuItem(page.locator('#scores-button'), false);
  await expect(page.locator('#game-timer')).toBeHidden();

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expectMenuItem(page.locator('#scores-button'), false);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await expect(page.locator('#high-scores-toggle')).not.toBeChecked();
  await page.locator('#high-scores-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();
  await expectMenuItem(page.locator('#scores-button'), true);

  await clickMenuItem(page, 'scores-button');
  await expect(page.locator('#scores-dialog')).toBeVisible();
  await expect(page.locator('#scores-content')).toContainText('Ada');
  await expectNoAxeViolations(page, 'restored high scores');
});

test('a finished run can be scored after a reload', async ({ page }) => {
  await openGame(page);
  await enableHighScores(page);
  await solveBoard(page);
  await expect(page.locator('#score-form')).toBeVisible();

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#status-text')).toContainText('Puzzle complete');
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#score-form')).toBeVisible();
  await page.locator('#score-name').fill('Grace');
  await page.locator('#score-save-button').click();
  await expect(page.locator('#score-saved')).toBeVisible();

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#score-name')).toBeHidden();
  await expect(page.locator('#score-saved')).toBeVisible();
  await clickMenuItem(page, 'scores-button');
  await expect(page.locator('#scores-content')).toContainText('Grace');
});

test('keyboard play and save and resume work', async ({ page }) => {
  await openGame(page);
  await enableHighScores(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.getByRole('button', { name: 'Done' }).click();
  // The clock shows with the board and waits at 0:00 for the first move.
  await expect(page.locator('#game-timer')).toBeVisible();
  await page.waitForTimeout(1100);
  await expect(page.locator('#game-timer-value')).toHaveText('0:00');
  const first = page.locator('.cell[data-index="0"]');
  await first.focus();
  const before = await first.getAttribute('aria-label');

  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.locator('#game-timer')).toBeVisible();
  const after = await page.locator('.cell[data-index="1"]').getAttribute('aria-label');
  expect(after).not.toBe(before);
  expect(after).toContain('filled');

  await page.keyboard.press('Control+z');
  await expect(page.locator('.cell[data-index="1"]')).toHaveAttribute(
    'aria-label',
    /unknown/,
  );

  await page.locator('.cell[data-index="0"]').focus();
  await page.keyboard.press('f');
  await expect(page.locator('.cell[data-index="0"]')).toHaveAttribute(
    'aria-label',
    /filled/,
  );
  await page.waitForTimeout(1100);

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.cell[data-index="0"]')).toHaveAttribute(
    'aria-label',
    /filled/,
  );
  await expect(page.locator('#game-timer')).toBeVisible();
});

test('offline reload and a new puzzle work after the first visit', { tag: '@offline' }, async ({
  page,
  context,
}) => {
  await openGame(page);
  await page.evaluate(async () => {
    if ('serviceWorker' in navigator) await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, {
    timeout: 10_000,
  });

  const readSeed = () =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      return raw ? (JSON.parse(raw).puzzle.seed as number) : null;
    });
  const firstSeed = await readSeed();

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });

  await page.locator('#new-puzzle-button').click();
  await expect
    .poll(async () => (await readSeed()) !== firstSeed, { timeout: 20_000 })
    .toBe(true);
  await expect(page.locator('.cell')).toHaveCount(160);
  await context.setOffline(false);
});

test('PWA manifest, offline status and iPhone install help', { tag: '@offline' }, async ({ page }) => {
  await openGame(page);
  const manifest = await page.evaluate(async () => {
    const response = await fetch('/manifest.webmanifest');
    return (await response.json()) as {
      display: string;
      start_url: string;
      icons: { sizes: string }[];
    };
  });
  expect(manifest.display).toBe('standalone');
  expect(manifest.start_url).toBe('./');
  expect(manifest.icons.some((icon) => icon.sizes === '192x192')).toBe(true);
  expect(manifest.icons.some((icon) => icon.sizes === '512x512')).toBe(true);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    'href',
    /^\.\/icon-180\.png\?v=[0-9a-f]{8}$/,
  );
  await expect(page.locator('meta[name="apple-mobile-web-app-capable"]')).toHaveAttribute(
    'content',
    'yes',
  );

  await page.evaluate(async () => {
    if ('serviceWorker' in navigator) await navigator.serviceWorker.ready;
  });
  const client = await page.context().newCDPSession(page);
  const installability = (await client.send('Page.getInstallabilityErrors')) as {
    installabilityErrors: { errorId: string }[];
  };
  expect(installability.installabilityErrors).toEqual([]);
  await client.detach();

  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-app-title');
  await expect(page.locator('#install-status')).toHaveText('Saved for offline play.');
  await expect(page.locator('#install-help')).toContainText(/install|home screen/i);
  await expect(page.locator('#install-help')).toContainText('Add to Dock');

  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgent', {
      get: () =>
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    });
    Object.defineProperty(navigator, 'platform', { get: () => 'iPhone' });
    Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 });
  });
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-app-title');
  await expect(page.locator('#install-help')).toContainText('Share');
  await expect(page.locator('#install-help')).toContainText('Add to Home Screen');
  await expect(page.locator('#install-button')).toBeHidden();
});

test('custom width and height make a rectangular board', async ({ page }) => {
  await openGame(page);
  await openPuzzleSize(page);
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  await expect(page.locator('[data-difficulty="custom"]')).not.toBeChecked();
  await expect(page.locator('#custom-difficulty-field')).toBeHidden();
  await expect(page.locator('#custom-width')).toHaveValue('10');
  await expect(page.locator('#custom-height')).toHaveValue('16');

  await page.locator('[data-difficulty="custom"]').click();
  await expect(page.locator('#custom-difficulty-field')).toBeVisible();
  // The custom options show only while Custom is the picked size.
  await page.locator('[data-difficulty="small"]').click();
  await expect(page.locator('#custom-difficulty-field')).toBeHidden();
  await page.locator('[data-difficulty="custom"]').click();
  await expect(page.locator('#custom-difficulty-field')).toBeVisible();
  await page.locator('#custom-width').evaluate((input) => {
    const element = input as HTMLInputElement;
    element.value = '12';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('#custom-height').evaluate((input) => {
    const element = input as HTMLInputElement;
    element.value = '8';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });

  await expect(page.locator('#custom-width-output')).toHaveText('12');
  await expect(page.locator('#custom-height-output')).toHaveText('8');
  await expect(page.locator('#difficulty-note')).toContainText('Custom 12×8');
  await page.locator('#start-puzzle-button').click();

  await expect(page.locator('.cell')).toHaveCount(96, { timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
  // The new board ripples in; measure it once it lies still.
  await expect(page.locator('#board')).not.toHaveClass(/is-settling/);
  await expect(page.locator('#difficulty-button')).toContainText('Custom 12×8 · Relaxing');
  await expect(page.locator('#board')).toHaveAttribute(
    'aria-label',
    /12 columns by 8 rows/,
  );

  await page.locator('.cell[data-index="0"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.cell[data-index="1"]')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.cell[data-index="13"]')).toBeFocused();

  await page.reload();
  await expect(page.locator('.cell')).toHaveCount(96, { timeout: 30_000 });
  await expect(page.locator('#difficulty-button')).toContainText('Custom 12×8 · Relaxing');
  await openPuzzleSize(page);
  await expect(page.locator('[data-difficulty="custom"]')).toBeChecked();
  await expect(page.locator('#custom-width')).toHaveValue('12');
  await expect(page.locator('#custom-height')).toHaveValue('8');
});

test('theme editor blocks and repairs low contrast', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-theme-title');
  await openSettingsSection(page, 'settings-palette-title');
  await page.locator('#customize-theme-button').click();
  await expect(page.locator('#theme-dialog')).toBeVisible();

  const pageColor = page.locator('#theme-page');
  await pageColor.evaluate((input) => {
    const element = input as HTMLInputElement;
    element.value = '#808080';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });

  await expect(page.locator('#theme-error')).toContainText('attention');
  await expect(page.locator('#theme-save-button')).toBeDisabled();
  await expect(page.locator('.contrast-badge.fail').first()).toContainText('Not clear');

  await page.locator('#theme-autofix-button').click();
  await expect(page.locator('#theme-save-button')).toBeEnabled();
  await page.locator('#theme-save-button').click();
  await expect(page.locator('#theme-dialog')).toBeHidden();
  await expect(page.locator('#settings-dialog')).toBeVisible();
});

test('text reflows at 320px with 200 percent text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await openGame(page);
  await enableHighScores(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });

  const expectNoPageOverflow = async (label: string): Promise<void> => {
    const overflow = await page.evaluate(() => ({
      body: document.body.scrollWidth,
      document: document.documentElement.scrollWidth,
      width: window.innerWidth,
    }));
    expect(overflow.document, `${label} document`).toBeLessThanOrEqual(overflow.width + 1);
    expect(overflow.body, `${label} body`).toBeLessThanOrEqual(overflow.width + 1);
  };
  await expectNoPageOverflow('game');

  await clickMenuItem(page, 'scores-button');
  await expect(page.locator('#scores-dialog')).toBeVisible();
  await expectNoPageOverflow('high scores');
  await page.locator('[data-close="scores-dialog"]').first().click();
  await expect(page.locator('#scores-dialog')).toBeHidden();

  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await expectNoPageOverflow('settings');

  await openSettingsSection(page, 'settings-theme-title');
  await openSettingsSection(page, 'settings-palette-title');
  await page.locator('#customize-theme-button').click();
  await expect(page.locator('#theme-dialog')).toBeVisible();
  const themeBody = page.locator('#theme-dialog .theme-body');
  const themeSizes = await themeBody.evaluate((element) => ({
    clientHeight: element.clientHeight,
    scrollHeight: element.scrollHeight,
  }));
  expect(themeSizes.clientHeight).toBeGreaterThan(200);
  expect(themeSizes.scrollHeight).toBeGreaterThan(themeSizes.clientHeight);
  await page.locator('#theme-save-button').scrollIntoViewIfNeeded();
  await expect(page.locator('#theme-save-button')).toBeVisible();
  await expectNoPageOverflow('theme');
  await page.locator('[data-close="theme-dialog"]').click();
  await expect(page.locator('#theme-dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#settings-dialog')).toBeHidden();

  await openPuzzleSize(page);
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  await expectNoPageOverflow('difficulty');
  await page.locator('[data-close="difficulty-dialog"]').click();

  await page.locator('#help-button').click();
  await expect(page.locator('#help-dialog')).toBeVisible();
  await expectNoPageOverflow('help');
  await page.locator('[data-close="help-dialog"]').first().click();

  await solveBoard(page);
  await expect(page.locator('#win-title')).toBeVisible();
  await expect(page.locator('.cell.is-unknown')).toHaveCount(0);
  await page.locator('#play-again-button').scrollIntoViewIfNeeded();
  await expect(page.locator('#play-again-button')).toBeVisible();
  await page.locator('#play-again-button').scrollIntoViewIfNeeded();
  await expect(page.locator('#play-again-button')).toBeVisible();
  await expectNoPageOverflow('win');
});

test('custom grid starts at 320px with 200 percent text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await openGame(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });

  await openPuzzleSize(page);
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  await page.locator('[data-difficulty="custom"]').click();
  const customField = page.locator('#custom-difficulty-field');
  await customField.scrollIntoViewIfNeeded();
  await expect(customField).toBeVisible();
  // A border breaks around a legend, but an inset shadow or outline runs through its text.
  const framedLegends = await page.locator('#difficulty-dialog').evaluate((dialog) =>
    [...dialog.querySelectorAll('fieldset')]
      .filter((field) => field.querySelector(':scope > legend') && field.offsetParent !== null)
      .filter((field) => {
        const style = getComputedStyle(field);
        return style.boxShadow.includes('inset') || style.outlineStyle !== 'none';
      })
      .map((field) => field.id || field.className),
  );
  expect(framedLegends).toEqual([]);
  await expect(page.locator('#difficulty-note')).toBeInViewport();
  await expect(page.locator('#custom-width')).toHaveValue('10');
  await expect(page.locator('#custom-height')).toHaveValue('16');

  await page.locator('#custom-width').evaluate((input) => {
    const element = input as HTMLInputElement;
    element.value = '12';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('#custom-height').evaluate((input) => {
    const element = input as HTMLInputElement;
    element.value = '8';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('#difficulty-note')).toContainText('Custom 12×8');

  await page.locator('#start-puzzle-button').click();
  await expect(page.locator('.cell')).toHaveCount(96, { timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
  // The new board ripples in; measure it once it lies still.
  await expect(page.locator('#board')).not.toHaveClass(/is-settling/);
  await expect(page.locator('#difficulty-button')).toContainText('Custom 12×8 · Relaxing');

  const layout = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    width: window.innerWidth,
    cell: document.querySelector('.cell')?.getBoundingClientRect().width ?? 0,
  }));
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.width + 1);
  expect(layout.bodyWidth).toBeLessThanOrEqual(layout.width + 1);
  expect(layout.cell).toBeGreaterThanOrEqual(24);
});

test('More information in Game Information is folded, and holds the backup and the install notes', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  await page.locator('#help-button').click();
  const more = page.locator('#help-more');
  await expect(more.locator('summary')).toHaveText('More information');
  await expect(more.locator('h4').first()).toBeHidden();
  await more.locator('summary').click();
  await expect(more.locator('h4')).toHaveText(['Keep your game safe', 'Install or play offline']);
  await expect(more.locator('p').first()).toBeInViewport();
  await more.locator('summary').click();
  await expect(more.locator('h4').first()).toBeHidden();
});

test('the help for a computer is last in How to Play, folded, and shows its text when it opens', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  await page.locator('#help-button').click();
  await page.locator('#rules-button').click();
  const help = page.locator('#help-computer');
  expect(await help.evaluate((element) => element.nextElementSibling)).toBeNull();
  await expect(help.locator('summary')).toHaveText('Computer/desktop');
  await expect(help.locator('.shortcut-list')).toBeHidden();
  await help.locator('summary').click();
  await expect(help.locator('h4').first()).toHaveText('Mouse and trackpad');
  await expect(help.locator('p').first()).toBeInViewport();
  await expect(help.locator('.shortcut-list')).toBeVisible();
  await help.locator('summary').click();
  await expect(help.locator('.shortcut-list')).toBeHidden();
});

test.describe('touch input', () => {
  test.use({ hasTouch: true });

  test('tap, second tap, two-way pinch zoom and two-finger pan work', async ({ page }) => {
    await openGame(page);
    await openPuzzleSize(page);
    await page.locator('[data-difficulty="custom"]').click();
  await page.locator('#custom-width').evaluate((input) => {
      const element = input as HTMLInputElement;
      element.value = '16';
      element.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.locator('#custom-height').evaluate((input) => {
      const element = input as HTMLInputElement;
      element.value = '16';
      element.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.locator('#start-puzzle-button').tap();
    await expect(page.locator('.cell')).toHaveCount(256, { timeout: 30_000 });
    await expect(page.locator('#generating-overlay')).toBeHidden({ timeout: 30_000 });
    // The new board ripples in; measure it once it lies still.
    await expect(page.locator('#board')).not.toHaveClass(/is-settling/);

    const zoomControls = page.locator('.zoom-controls');
    await expect(zoomControls).toBeHidden();
    await expect(page.locator('#board-tools')).toBeHidden();

    const undersized = await page.locator('button').evaluateAll((buttons) =>
      buttons
        .filter(
          (button): button is HTMLElement =>
            button instanceof HTMLElement && button.offsetParent !== null,
        )
        .map((button) => {
          const rect = button.getBoundingClientRect();
          return { name: button.textContent?.trim(), width: rect.width, height: rect.height };
        })
        .filter(({ width, height }) => Math.min(width, height) < 44),
    );
    expect(undersized).toEqual([]);
    const undersizedCells = await page.locator('.cell').evaluateAll((cells) =>
      cells
        .map((cell) => {
          const rect = cell.getBoundingClientRect();
          return { width: rect.width, height: rect.height };
        })
        .filter(({ width, height }) => Math.min(width, height) < 24),
    );
    expect(undersizedCells).toEqual([]);

    const first = page.locator('.cell[data-index="0"]');
    await first.tap();
    await expect(first).toHaveAttribute('aria-label', /filled/);

    // A quick tap fills; a second quick tap on the filled square clears it.
    const second = page.locator('.cell[data-index="1"]');
    await second.tap();
    await expect(second).toHaveAttribute('aria-label', /filled/);
    await page.waitForTimeout(400);
    await second.tap();
    await expect(second).toHaveAttribute('aria-label', /clear/);

    await page.locator('#settings-button').tap();
    await expect(page.locator('#settings-dialog')).toBeVisible();
    await page.locator('#settings-access-title').tap();
    await expect(page.locator('#zoom-buttons-row')).toBeVisible();
    await expect(page.locator('#zoom-buttons-toggle')).not.toBeChecked();
    await page.getByRole('button', { name: 'Done' }).tap();
    await expect(page.locator('#settings-dialog')).toBeHidden();

    const statesBeforePinch = await page
      .locator('.cell')
      .evaluateAll((cells) => cells.map((cell) => cell.dataset.state).join(''));
    const cellWidthBefore = await first.evaluate((cell) => cell.getBoundingClientRect().width);
    const cellSizeBefore = await page
      .locator('#board')
      .evaluate((board) =>
        Number.parseFloat(getComputedStyle(board).getPropertyValue('--cell')),
      );
    const viewport = await page.locator('#board-viewport').boundingBox();
    expect(viewport).not.toBeNull();
    const focalX = viewport!.x + viewport!.width * 0.38;
    const focalY = viewport!.y + viewport!.height * 0.46;
    const boardFractionAt = (x: number, y: number) =>
      page.evaluate(
        ({ x: pointX, y: pointY }: { x: number; y: number }) => {
          const board = document.querySelector('#board');
          if (!board) return { x: 0, y: 0 };
          const rect = board.getBoundingClientRect();
          return {
            x: (pointX - rect.left) / rect.width,
            y: (pointY - rect.top) / rect.height,
          };
        },
        { x, y },
      );
    const fractionBefore = await boardFractionAt(focalX, focalY);

    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setTouchEmulationEnabled', {
      enabled: true,
      maxTouchPoints: 5,
    });
    const pinchPoints = (gap: number) => [
      { x: focalX - gap, y: focalY, id: 1, radiusX: 8, radiusY: 8, force: 1 },
      { x: focalX + gap, y: focalY, id: 2, radiusX: 8, radiusY: 8, force: 1 },
    ];
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: pinchPoints(28),
    });
    for (let step = 1; step <= 8; step += 1) {
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: pinchPoints(28 + (68 * step) / 8),
      });
    }

    await expect
      .poll(() =>
        first.evaluate((cell) => cell.getBoundingClientRect().width),
      )
      .toBeGreaterThan(cellWidthBefore * 1.5);
    await page.waitForTimeout(100);
    const fractionAfterSpread = await boardFractionAt(focalX, focalY);
    expect(Math.abs(fractionAfterSpread.x - fractionBefore.x)).toBeLessThan(0.03);
    expect(Math.abs(fractionAfterSpread.y - fractionBefore.y)).toBeLessThan(0.03);
    const scaleAfterSpread = await page.evaluate(
      () => window.visualViewport?.scale ?? 1,
    );
    expect(scaleAfterSpread).toBeCloseTo(1, 2);
    const statesAfterSpread = await page
      .locator('.cell')
      .evaluateAll((cells) => cells.map((cell) => cell.dataset.state).join(''));
    expect(statesAfterSpread).toBe(statesBeforePinch);
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(zoomControls).toBeHidden();
    await expect
      .poll(() =>
        page
          .locator('#board-viewport')
          .evaluate((viewport) => viewport.scrollWidth > viewport.clientWidth),
      )
      .toBe(true);

    await page.locator('#board-viewport').evaluate((element) => {
      element.scrollLeft = 0;
    });
    // One finger marks squares, so panning takes two fingers sliding together.
    const startX = viewport!.x + viewport!.width * 0.8;
    const endX = viewport!.x + viewport!.width * 0.2;
    const panPoints = (x: number) => [
      { x: x - 28, y: focalY, id: 1, radiusX: 8, radiusY: 8, force: 1 },
      { x: x + 28, y: focalY, id: 2, radiusX: 8, radiusY: 8, force: 1 },
    ];
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: panPoints(startX),
    });
    for (let step = 1; step <= 6; step += 1) {
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: panPoints(startX + ((endX - startX) * step) / 6),
      });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect
      .poll(() =>
        page
          .locator('#board-viewport')
          .evaluate((element) => element.scrollLeft),
      )
      .toBeGreaterThan(0);
    const statesAfterPan = await page
      .locator('.cell')
      .evaluateAll((cells) => cells.map((cell) => cell.dataset.state).join(''));
    expect(statesAfterPan).toBe(statesBeforePinch);

    await page.waitForTimeout(100);
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: pinchPoints(96),
    });
    for (let step = 1; step <= 8; step += 1) {
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: pinchPoints(96 - (68 * step) / 8),
      });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await client.detach();

    await expect
      .poll(() => first.evaluate((cell) => cell.getBoundingClientRect().width))
      .toBeLessThan(cellWidthBefore + 1);
    const cellSizeAfter = await page
      .locator('#board')
      .evaluate((board) =>
        Number.parseFloat(getComputedStyle(board).getPropertyValue('--cell')),
      );
    expect(cellSizeAfter).toBe(cellSizeBefore);
    const scaleAfterReturn = await page.evaluate(
      () => window.visualViewport?.scale ?? 1,
    );
    expect(scaleAfterReturn).toBeCloseTo(1, 2);

    await page.waitForTimeout(500);
    const fifth = page.locator('.cell[data-index="5"]');
    await expect(fifth).toHaveAttribute('aria-label', /unknown/);
    await fifth.tap();
    await expect(fifth).toHaveAttribute('aria-label', /filled/);
  });

  test('long press then drag marks several squares without scrolling', async ({ page }) => {
    await openGame(page);
    await openPuzzleSize(page);
    await page.locator('[data-difficulty="custom"]').click();
  await page.locator('#custom-width').evaluate((input) => {
      const element = input as HTMLInputElement;
      element.value = '16';
      element.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.locator('#custom-height').evaluate((input) => {
      const element = input as HTMLInputElement;
      element.value = '16';
      element.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.locator('#start-puzzle-button').tap();
    await expect(page.locator('.cell')).toHaveCount(256, { timeout: 30_000 });
    await expect(page.locator('#generating-overlay')).toBeHidden({ timeout: 30_000 });
    // The new board ripples in; measure it once it lies still.
    await expect(page.locator('#board')).not.toHaveClass(/is-settling/);

    const startCell = page.locator('.cell[data-index="8"]');
    const endCell = page.locator('.cell[data-index="4"]');
    const start = await startCell.boundingBox();
    const end = await endCell.boundingBox();
    expect(start).not.toBeNull();
    expect(end).not.toBeNull();
    const startX = start!.x + start!.width / 2;
    const startY = start!.y + start!.height / 2;
    const endX = end!.x + end!.width / 2;

    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setTouchEmulationEnabled', {
      enabled: true,
      maxTouchPoints: 5,
    });
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: startX, y: startY, radiusX: 8, radiusY: 8, force: 1 }],
    });
    await page.waitForTimeout(480);
    await expect(startCell).toHaveClass(/is-multi-origin/);
    for (let step = 1; step <= 8; step += 1) {
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [
          {
            x: startX + ((endX - startX) * step) / 8,
            y: startY,
            radiusX: 8,
            radiusY: 8,
            force: 1,
          },
        ],
      });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await client.detach();

    // Press and hold turns an unknown square clear, and the drag carries clear along.
    for (const index of [4, 5, 6, 7, 8]) {
      await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveClass(/is-clear/);
    }
    await expect(startCell).not.toHaveClass(/is-multi-origin/);
    await expect
      .poll(() =>
        page.locator('#board-viewport').evaluate((viewport) => viewport.scrollLeft),
      )
      .toBe(0);
    expect(await page.evaluate(() => window.visualViewport?.scale ?? 1)).toBeCloseTo(1, 2);

    await page.locator('#undo-button').tap();
    for (const index of [4, 5, 6, 7, 8]) {
      await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveClass(/is-unknown/);
    }
  });

  test('a second touch cancels a pending long press', async ({ page }) => {
    await openGame(page);
    // Let the page settle: on a busy run the second touch could otherwise arrive
    // after the 380 ms hold had already fired.
    await page.waitForTimeout(800);
    const origin = page.locator('.cell[data-index="16"]');
    const start = await origin.boundingBox();
    const status = await page.locator('#status-text').boundingBox();
    expect(start).not.toBeNull();
    expect(status).not.toBeNull();
    const startX = start!.x + start!.width / 2;
    const startY = start!.y + start!.height / 2;

    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setTouchEmulationEnabled', {
      enabled: true,
      maxTouchPoints: 5,
    });
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: startX, y: startY, radiusX: 8, radiusY: 8, force: 1 }],
    });
    await page.waitForTimeout(50);
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [
        { x: startX, y: startY, radiusX: 8, radiusY: 8, force: 1 },
        {
          x: status!.x + status!.width / 2,
          y: status!.y + status!.height / 2,
          radiusX: 8,
          radiusY: 8,
          force: 1,
        },
      ],
    });
    await page.waitForTimeout(450);
    await expect(origin).toHaveClass(/is-unknown/);
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await client.detach();
  });

  test('touch screens can show or hide the zoom buttons', async ({ page }) => {
    await openGame(page);
    const controls = page.locator('.zoom-controls');
    await expect(controls).toBeHidden();
    await expect(page.locator('#board-tools')).toBeHidden();

    await page.locator('#settings-button').tap();
    await page.locator('#settings-access-title').tap();
    await expect(page.locator('#zoom-buttons-row')).toBeVisible();
    const toggle = page.locator('#zoom-buttons-toggle');
    await expect(toggle).not.toBeChecked();
    await toggle.check();
    await page.getByRole('button', { name: 'Done' }).tap();
    await expect(controls).toBeVisible();
    await expect(page.locator('#board-zoom-label')).toHaveText('Board zoom');

    const first = page.locator('.cell[data-index="0"]');
    const widthBefore = await first.evaluate((cell) => cell.getBoundingClientRect().width);
    await page.locator('#zoom-in').tap();
    await expect
      .poll(() => first.evaluate((cell) => cell.getBoundingClientRect().width))
      .toBeGreaterThan(widthBefore);

    await page.reload();
    await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#generating-overlay')).toBeHidden();
    await expect(controls).toBeVisible();
    await expect(page.locator('#board-zoom-label')).toHaveText('Board zoom');

    await page.locator('#settings-button').tap();
    await page.locator('#settings-access-title').tap();
    await expect(toggle).toBeChecked();
    await toggle.uncheck();
    await page.getByRole('button', { name: 'Done' }).tap();
    await expect(controls).toBeHidden();
    await expect(page.locator('#board-tools')).toBeHidden();
  });

  test('dialogs stay inside a notched phone screen', async ({ page }) => {
    await openGame(page);
    const client = await page.context().newCDPSession(page);

    await page.setViewportSize({ width: 375, height: 812 });
    await client.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { top: 62, right: 0, bottom: 34, left: 0 },
    });
    await page.locator('#help-button').tap();
    await expect(page.locator('#help-dialog')).toBeVisible();
    await expect(page.locator('#help-description')).toContainText('never be forced to guess.');
    await expect(page.locator('#help-description')).toBeVisible();
    const portrait = await page.locator('#help-dialog').boundingBox();
    expect(portrait).not.toBeNull();
    expect(portrait!.y).toBeGreaterThanOrEqual(62);
    expect(portrait!.y + portrait!.height).toBeLessThanOrEqual(778);
    await page.locator('[data-close="help-dialog"]').first().tap();
    await expect(page.locator('#help-dialog')).toBeHidden();

    await page.setViewportSize({ width: 874, height: 402 });
    await client.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { top: 0, right: 0, bottom: 21, left: 62 },
    });
    await page.locator('#help-button').tap();
    await expect(page.locator('#help-dialog')).toBeVisible();
    const landscape = await page.locator('#help-dialog').boundingBox();
    expect(landscape).not.toBeNull();
    expect(landscape!.x).toBeGreaterThanOrEqual(62);
    expect(landscape!.x + landscape!.width).toBeLessThanOrEqual(874);
    expect(landscape!.y).toBeGreaterThanOrEqual(0);
    expect(landscape!.y + landscape!.height).toBeLessThanOrEqual(381);
    await client.detach();
  });
});

test('reduced motion hides confetti and still completes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGame(page);
  await solveBoard(page);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('.confetti-piece')).toHaveCount(0);
});
