import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function openGame(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
}

async function expectNoAxeViolations(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, `${label}\n${JSON.stringify(results.violations, null, 2)}`).toEqual(
    [],
  );
}

async function solveGentle(page: Page): Promise<void> {
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved).not.toBeNull();
  const solution: number[] = saved.puzzle.solution;

  for (let index = 0; index < solution.length; index += 1) {
    const isOpen = await page
      .locator('#win-dialog')
      .evaluate((dialog) => (dialog as HTMLDialogElement).open);
    if (isOpen) break;
    const cell = page.locator(`.cell[data-index="${index}"]`);
    const target = solution[index] === 1 ? 'filled' : 'clear';
    for (let tries = 0; tries < 3; tries += 1) {
      const label = await cell.getAttribute('aria-label');
      if (label?.includes(`, ${target}`)) break;
      await cell.evaluate((element) => (element as HTMLElement).click());
    }
  }

  await expect(page.locator('#win-dialog')).toBeVisible({ timeout: 10_000 });
}

test('game screen has no WCAG A/AA axe issues', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('.cell')).toHaveCount(49);
  await expectNoAxeViolations(page, 'game');
});

test('settings, theme, difficulty and help have no WCAG A/AA axe issues', async ({ page }) => {
  await openGame(page);

  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await expectNoAxeViolations(page, 'settings');

  await page.locator('#customize-theme-button').click();
  await expect(page.locator('#theme-dialog')).toBeVisible();
  await expect(page.locator('.contrast-item')).toHaveCount(10);
  await expectNoAxeViolations(page, 'theme editor');
  await page.locator('[data-close="theme-dialog"]').click();
  await expect(page.locator('#theme-dialog')).toBeHidden();

  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#settings-dialog')).toBeHidden();

  await page.locator('#difficulty-button').click();
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  await expectNoAxeViolations(page, 'difficulty');
  await page.locator('[data-close="difficulty-dialog"]').click();

  await page.locator('#help-button').click();
  await expect(page.locator('#help-dialog')).toBeVisible();
  await expectNoAxeViolations(page, 'help');
  await page.locator('[data-close="help-dialog"]').first().click();
  await expect(page.locator('#help-dialog')).toBeHidden();

  await page.locator('#scores-button').click();
  await expect(page.locator('#scores-dialog')).toBeVisible();
  await expect(page.locator('#scores-empty')).toBeVisible();
  await expectNoAxeViolations(page, 'high scores');
  await page.locator('[data-close="scores-dialog"]').first().click();
  await expect(page.locator('#scores-dialog')).toBeHidden();
});

test('a new game starts without clue marks and zoom controls stay fixed', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('#status-text')).toContainText('0 of');
  await expect(page.locator('.cell-badge.met, .cell-badge.warning')).toHaveCount(0);
  await expect(page.locator('.cell.clue-met, .cell.clue-warning')).toHaveCount(0);

  const zoom = page.locator('.zoom-controls');
  const board = page.locator('#board-viewport');
  const zoomBefore = await zoom.boundingBox();
  const boardBefore = await board.boundingBox();
  expect(zoomBefore).not.toBeNull();
  expect(boardBefore).not.toBeNull();

  await page.locator('.cell[data-index="0"]').click();
  await expect(page.locator('#game-timer')).toBeVisible();
  await page.waitForTimeout(100);
  const zoomAfter = await zoom.boundingBox();
  const boardAfter = await board.boundingBox();
  expect(zoomAfter).not.toBeNull();
  expect(boardAfter).not.toBeNull();
  expect(Math.abs(zoomAfter!.y - zoomBefore!.y)).toBeLessThan(1);
  expect(Math.abs(boardAfter!.y - boardBefore!.y)).toBeLessThan(1);
});

test('feedback and win effect settings update help and the win celebration', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await page.locator('#clue-feedback').selectOption('fade');
  await page.locator('#win-effect').selectOption('stars');
  await expect(page.locator('html')).toHaveClass(/clue-fade/);
  await page.getByRole('button', { name: 'Done' }).click();

  await page.locator('#help-button').click();
  await expect(page.locator('#help-clue-feedback')).toHaveText(
    'Faded numbers and red warnings',
  );
  await expect(page.locator('#help-win-effect')).toHaveText('Shooting stars');
  await expectNoAxeViolations(page, 'help with selected preferences');
  await page.locator('[data-close="help-dialog"]').first().click();

  await solveGentle(page);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('.shooting-star')).toHaveCount(14);
  await expect(page.locator('.confetti-piece')).toHaveCount(0);
  await expectNoAxeViolations(page, 'win with faded clue numbers');
});

test('win dialog shows the full solved mosaic', async ({ page }) => {
  await openGame(page);
  await solveGentle(page);
  await expect(page.locator('#win-title')).toBeVisible();
  await expect(page.locator('.cell.is-unknown')).toHaveCount(0);
  await expect(page.locator('#win-time')).toContainText(/\d:\d{2}\.\d/);
  await expect(page.locator('#score-form')).toBeVisible();
  const board = await page.locator('#board').boundingBox();
  const sheet = await page.locator('#win-dialog').boundingBox();
  expect(board).not.toBeNull();
  expect(sheet).not.toBeNull();
  expect(sheet!.y).toBeGreaterThanOrEqual(board!.y + board!.height - 1);
  await expectNoAxeViolations(page, 'win');
});

test('speed score saves a name and stays on the device', async ({ page }) => {
  await openGame(page);
  await solveGentle(page);
  await expect(page.locator('#win-time')).toContainText(/\d:\d{2}\.\d/);
  await expect(page.locator('#score-form')).toBeVisible();

  await page.locator('#score-save-button').click();
  await expect(page.locator('#score-status')).toContainText('Enter a name');
  await expect(page.locator('#score-name')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#score-name').fill('Ada');
  await page.locator('#score-save-button').click();
  await expect(page.locator('#score-status')).toHaveText('Score saved on this device.');
  await expect(page.locator('#score-name')).toBeDisabled();
  const boardAfterSave = await page.locator('#board').boundingBox();
  const sheetAfterSave = await page.locator('#win-dialog').boundingBox();
  expect(boardAfterSave).not.toBeNull();
  expect(sheetAfterSave).not.toBeNull();
  expect(sheetAfterSave!.y).toBeGreaterThanOrEqual(
    boardAfterSave!.y + boardAfterSave!.height - 1,
  );

  await page.keyboard.press('Escape');
  await expect(page.locator('#win-dialog')).toBeHidden();
  await page.locator('#scores-button').click();
  await expect(page.locator('#scores-dialog')).toBeVisible();
  await expect(page.locator('#scores-content')).toContainText('Ada');
  await expect(page.locator('#scores-content')).toContainText('Gentle');
  await expectNoAxeViolations(page, 'saved high scores');
  await page.locator('[data-close="scores-dialog"]').first().click();

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#score-run-button')).toBeHidden();
  await page.locator('#scores-button').click();
  await expect(page.locator('#scores-dialog')).toBeVisible();
  await expect(page.locator('#scores-content')).toContainText('Ada');
});

test('a finished run can be scored after closing or reloading', async ({ page }) => {
  await openGame(page);
  await solveGentle(page);
  await expect(page.locator('#score-form')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.locator('#win-dialog')).toBeHidden();
  await expect(page.locator('#score-run-button')).toBeVisible();

  await page.locator('#score-run-button').click();
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#score-form')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#win-dialog')).toBeHidden();

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#status-text')).toContainText('Puzzle complete');
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#score-form')).toBeVisible();
  await page.locator('#score-name').fill('Grace');
  await page.locator('#score-save-button').click();
  await expect(page.locator('#score-status')).toHaveText('Score saved on this device.');
  await page.keyboard.press('Escape');
  await expect(page.locator('#win-dialog')).toBeHidden();
  await expect(page.locator('#score-run-button')).toBeHidden();

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#score-run-button')).toBeHidden();
  await page.locator('#scores-button').click();
  await expect(page.locator('#scores-content')).toContainText('Grace');
});

test('a save from before speed scoring stays untimed', async ({ page }) => {
  await openGame(page);
  const raw = await page.evaluate(() => localStorage.getItem('mosaic-plus-game-v1'));
  if (!raw) throw new Error('Missing saved game');
  const saved = JSON.parse(raw) as {
    elapsedMs?: number;
    timerTracked?: boolean;
    scoreSaved?: boolean;
    cells: number[];
    puzzle: { width: number; height: number; clues: number[]; solution: number[] };
  };
  delete saved.elapsedMs;
  delete saved.timerTracked;
  delete saved.scoreSaved;
  const width = saved.puzzle.width;
  let missing = saved.puzzle.solution.findIndex((value) => value === 1);
  for (let index = 0; index < saved.puzzle.solution.length; index += 1) {
    if (saved.puzzle.solution[index] !== 1) continue;
    const x = index % width;
    const y = Math.floor(index / width);
    let hasClue = false;
    for (let dy = -1; dy <= 1 && !hasClue; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= saved.puzzle.height) continue;
        if ((saved.puzzle.clues[ny * width + nx] ?? -1) >= 0) {
          hasClue = true;
          break;
        }
      }
    }
    if (hasClue) {
      missing = index;
      break;
    }
  }
  saved.cells = saved.puzzle.solution.map((value) => (value === 1 ? 1 : 2));
  saved.cells[missing] = 0;
  const legacy = JSON.stringify(saved);
  await page.addInitScript((value) => {
    localStorage.setItem('mosaic-plus-game-v1', value);
  }, legacy);

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#game-timer')).toBeHidden();
  await solveGentle(page);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#win-time')).toHaveText('—');
  await expect(page.locator('#score-form')).toBeHidden();
  await expect(page.locator('#score-run-button')).toBeHidden();
  await expect(page.locator('#win-score-note')).toContainText('before speed scoring');
  await page.keyboard.press('Escape');
  await expect(page.locator('#score-run-button')).toBeHidden();
  await page.locator('#scores-button').click();
  await expect(page.locator('#scores-empty')).toBeVisible();
});

test('keyboard play and save and resume work', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('#game-timer')).toBeHidden();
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

test('offline reload and a new puzzle work after the first visit', async ({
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
  await expect(page.locator('.cell')).toHaveCount(49);
  await context.setOffline(false);
});

test('PWA manifest, offline status and iPhone install help', async ({ page }) => {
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
  expect(manifest.start_url).toBe('/');
  expect(manifest.icons.some((icon) => icon.sizes === '192x192')).toBe(true);
  expect(manifest.icons.some((icon) => icon.sizes === '512x512')).toBe(true);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    'href',
    '/icon-180.png',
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
  await expect(page.locator('#install-help')).toContainText('Share');
  await expect(page.locator('#install-help')).toContainText('Add to Home Screen');
  await expect(page.locator('#install-button')).toBeHidden();
});

test('custom width and height make a rectangular board', async ({ page }) => {
  await openGame(page);
  await page.locator('#difficulty-button').click();
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  await expect(page.locator('#custom-width')).toHaveValue('12');
  await expect(page.locator('#custom-height')).toHaveValue('12');
  await expect(page.locator('#custom-clues')).toHaveValue('36');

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
  await expect(page.locator('#difficulty-note')).toContainText('12 × 8');
  await page.locator('#start-puzzle-button').click();

  await expect(page.locator('.cell')).toHaveCount(96, { timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
  await expect(page.locator('#difficulty-button')).toContainText('Custom · 12×8');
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
  await expect(page.locator('#difficulty-button')).toContainText('Custom · 12×8');
  await page.locator('#difficulty-button').click();
  await expect(page.locator('#custom-width')).toHaveValue('12');
  await expect(page.locator('#custom-height')).toHaveValue('8');
  await expect(page.locator('#custom-clues')).toHaveValue('36');
});

test('theme editor blocks and repairs low contrast', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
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

  await page.locator('#scores-button').click();
  await expect(page.locator('#scores-dialog')).toBeVisible();
  await expectNoPageOverflow('high scores');
  await page.locator('[data-close="scores-dialog"]').first().click();
  await expect(page.locator('#scores-dialog')).toBeHidden();

  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await expectNoPageOverflow('settings');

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

  await page.locator('#difficulty-button').click();
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  await expectNoPageOverflow('difficulty');
  await page.locator('[data-close="difficulty-dialog"]').click();

  await page.locator('#help-button').click();
  await expect(page.locator('#help-dialog')).toBeVisible();
  await expectNoPageOverflow('help');
  await page.locator('[data-close="help-dialog"]').first().click();

  await solveGentle(page);
  await expect(page.locator('#win-title')).toBeVisible();
  await expect(page.locator('.cell.is-unknown')).toHaveCount(0);
  const board = await page.locator('#board').boundingBox();
  const sheet = await page.locator('#win-dialog').boundingBox();
  expect(board).not.toBeNull();
  expect(sheet).not.toBeNull();
  expect(sheet!.y).toBeGreaterThanOrEqual(board!.y + board!.height - 1);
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

  await page.locator('#difficulty-button').click();
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  const customField = page.locator('#custom-difficulty-field');
  await customField.scrollIntoViewIfNeeded();
  await expect(customField).toBeVisible();
  await expect(page.locator('#custom-width')).toHaveValue('12');
  await expect(page.locator('#custom-height')).toHaveValue('12');
  await expect(page.locator('#custom-clues')).toHaveValue('36');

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
  await expect(page.locator('#difficulty-note')).toContainText('12 × 8');

  await page.locator('#start-puzzle-button').click();
  await expect(page.locator('.cell')).toHaveCount(96, { timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
  await expect(page.locator('#difficulty-button')).toContainText('Custom · 12×8');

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

test.describe('touch input', () => {
  test.use({ hasTouch: true });

  test('tap, controls, zoom and one-finger pan work', async ({ page }) => {
    await openGame(page);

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
    await expect(page.locator('#game-timer')).toBeVisible();

    await page.locator('.tool-button[data-tool="clear"]').tap();
    await expect(page.locator('.tool-button[data-tool="clear"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const second = page.locator('.cell[data-index="1"]');
    await second.tap();
    await expect(second).toHaveAttribute('aria-label', /clear/);

    await page.locator('#settings-button').tap();
    await expect(page.locator('#settings-dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Done' }).tap();
    await expect(page.locator('#settings-dialog')).toBeHidden();

    const zoomIn = page.locator('#zoom-in');
    for (let step = 0; step < 10; step += 1) await zoomIn.tap();
    await expect(zoomIn).toBeDisabled();
    await expect
      .poll(() =>
        page
          .locator('#board-viewport')
          .evaluate((viewport) => viewport.scrollWidth > viewport.clientWidth),
      )
      .toBe(true);

    const beforePan = await page
      .locator('.cell')
      .evaluateAll((cells) => cells.map((cell) => cell.dataset.state).join(''));
    const viewport = await page.locator('#board-viewport').boundingBox();
    expect(viewport).not.toBeNull();
    await page.locator('#board-viewport').evaluate((element) => {
      element.scrollLeft = 0;
    });

    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setTouchEmulationEnabled', {
      enabled: true,
      maxTouchPoints: 5,
    });
    const y = viewport!.y + viewport!.height / 2;
    const startX = viewport!.x + viewport!.width * 0.8;
    const endX = viewport!.x + viewport!.width * 0.2;
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: startX, y }],
    });
    for (let step = 1; step <= 6; step += 1) {
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: startX + ((endX - startX) * step) / 6, y }],
      });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await client.detach();

    await expect
      .poll(() =>
        page
          .locator('#board-viewport')
          .evaluate((element) => element.scrollLeft),
      )
      .toBeGreaterThan(0);
    const afterPan = await page
      .locator('.cell')
      .evaluateAll((cells) => cells.map((cell) => cell.dataset.state).join(''));
    expect(afterPan).toBe(beforePan);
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
  await solveGentle(page);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('.confetti-piece')).toHaveCount(0);
});
