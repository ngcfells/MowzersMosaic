import { EVERYDAY_TRACK_IDS, holidayTrackIds, MUSIC_TRACKS } from '../src/audio/music';
import { SEASONS } from '../src/seasons';
import AxeBuilder from '@axe-core/playwright';
import { DEVELOPER_HASH } from '../src/ui/developer-view';
import { backButton } from './back-button';
import { expect, test, type Page } from './fixtures';
import { choosePlay, choosePack, clickMenuItem, clickSolution, expectMenuItem, listedTracks, openAllSettingsSections, openMenu, openPuzzleSize, openSettingsSection, pinCat, pinShuffle, pinWin } from './helpers';
import { TOUR } from '../src/ui/animation-tour';

/** Winter's holidays as Settings lists them: Winter itself is the first, and its colors show when the season goes on. */
const WINTER = SEASONS.find(({ id }) => id === 'winter-2026')!.holidays;
const NOT_CHRISTMAS = WINTER.map(({ id }) => id).filter((id) => id !== 'christmas');

async function openGame(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
}

interface SavedPuzzle {
  width: number;
  height: number;
  seed: number;
  clues: number[];
  solution: number[];
  daily?: string;
}

async function readPuzzle(page: Page): Promise<SavedPuzzle> {
  const puzzle = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    return raw ? JSON.parse(raw).puzzle : null;
  });
  expect(puzzle).not.toBeNull();
  return puzzle as SavedPuzzle;
}

/**
 * Solves the board in play. A pack picture plays its reveal before the win sheet opens, so the wait for the sheet is
 * longer there; `waitForSheet: false` returns as soon as the board is won, for tests that look at the reveal itself.
 */
async function solveBoard(page: Page, { waitForSheet = true } = {}): Promise<void> {
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(saved).not.toBeNull();
  const solution: number[] = saved.puzzle.solution;
  await clickSolution(page, solution);
  if (!waitForSheet) return;
  await expect(page.locator('#win-dialog')).toBeVisible({ timeout: saved.puzzle.pack ? 25_000 : 10_000 });
}

test('settings sections start folded and open again', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  const sections = page.locator('#settings-dialog details');
  // Eight sections, Change color palette inside the colors, and Select Tracks and Music format inside Music and sound.
  await expect(sections).toHaveCount(11);
  for (const section of await sections.all()) {
    await expect(section).not.toHaveAttribute('open', /.*/);
  }
  await expect(page.locator('#hint-toggle')).toBeHidden();
  const play = page.locator('#settings-dialog summary', { hasText: 'Play' });
  await play.click();
  await expect(page.locator('#hint-toggle')).toBeVisible();
  await play.click();
  await expect(page.locator('#hint-toggle')).toBeHidden();

  await expect(page.locator('#pattern-toggle')).toBeHidden();
  const accessibility = page.locator('#settings-dialog summary', { hasText: 'Accessibility' });
  await accessibility.click();
  await expect(page.locator('#pattern-toggle')).toBeVisible();
  await expect(page.locator('#tile-marks-toggle')).toBeVisible();
  await expect(page.locator('#clue-feedback')).toBeVisible();
});

test('Play Again fades to the exact same board, with no new-puzzle animation', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'paws');
  await page.getByRole('button', { name: 'Done' }).click();
  const before = await readPuzzle(page);
  await solveBoard(page);
  const shuffled = await page.evaluateHandle(() => {
    const seen = { any: false };
    new MutationObserver(() => {
      if (document.querySelector('.is-shuffling')) seen.any = true;
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
    return seen;
  });
  await page.locator('#play-again-button').click();
  await expect(page.locator('#board')).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
  expect((await shuffled.jsonValue()).any).toBe(false);
  const after = await readPuzzle(page);
  expect(after.width).toBe(before.width);
  expect(after.height).toBe(before.height);
  expect(after.seed).toBe(before.seed);
  expect(after.clues).toEqual(before.clues);
  expect(after.solution).toEqual(before.solution);
  await expect(page.locator('.cell.is-unknown')).toHaveCount(before.width * before.height);
  await expect(page.locator('#win-dialog')).toBeHidden();
});

test('a win plays under the menu bar and over the buttons, until a tap or a key', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  const layer = page.locator('#win-dialog > #celebration-layer');
  const playing = page.locator('#win-dialog > #celebration-layer.is-playing');
  const win = async () => {
    await solveBoard(page);
    await expect(playing).toHaveCount(1);
    await expect.poll(() => layer.evaluate((element) => element.childElementCount)).toBeGreaterThan(0);
  };
  await win();
  const places = await page.evaluate(() => {
    const z = (id: string) => Number(getComputedStyle(document.querySelector(id)!).zIndex);
    return {
      bar: document.getElementById('app-header')!.getBoundingClientRect().bottom,
      top: document.getElementById('celebration-layer')!.getBoundingClientRect().top,
      over: z('#celebration-layer') > Math.max(z('.win-content'), z('.win-collapse')),
    };
  });
  expect(Math.abs(places.top - places.bar)).toBeLessThanOrEqual(1);
  expect(places.over).toBe(true);
  // The menu bar works meanwhile and ends nothing.
  await page.waitForTimeout(1000);
  await page.locator('#menu-button').click();
  await expect(playing).toHaveCount(1);
  await page.locator('#menu-button').click();
  // A tap beside the buttons puts it away, and the sheet stays.
  await page.locator('#win-title').click();
  await expect(playing).toHaveCount(0);
  await expect.poll(() => layer.evaluate((element) => element.childElementCount)).toBe(0);
  await expect(page.locator('#win-dialog')).toBeVisible();

  // One press on a button is enough: it stops the win and does its work.
  await page.locator('#win-new-game-button').click();
  await expect(page.locator('#win-dialog')).toBeHidden();
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });
  await win();
  await page.waitForTimeout(1000);
  await page.locator('#win-new-game-button').click();
  await expect(page.locator('#win-dialog')).toBeHidden();
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });

  // A key does the same, so that the focus is in sight.
  await win();
  await page.waitForTimeout(1000);
  await page.keyboard.press('Tab');
  await expect(playing).toHaveCount(0);
  await expect(page.locator('#win-dialog')).toBeVisible();
});

test('New puzzle pressed during its animation says that the next board is coming', { tag: ['@phone', '@realtime'] }, async ({ page }) => {
  await openGame(page);
  const button = page.locator('#new-puzzle-button');
  const notice = page.locator('#busy-dialog');
  const loose = page.locator('#paw-shuffle-layer');
  // A double click is no question.
  await button.dblclick();
  await expect(loose).toBeVisible({ timeout: 20_000 });
  await expect(notice).toBeHidden();
  await page.waitForTimeout(900);
  await button.click({ force: true });
  await expect(notice).toBeVisible();
  await expect(notice).toContainText('Your next puzzle is coming');
  const box = (await notice.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  // It goes by itself with the board there, and the button works again.
  await expect(notice).toBeHidden({ timeout: 20_000 });
  await expect(button).toBeEnabled();
  await expect(loose).toBeHidden();
  // Closed by hand, it does not come back unasked.
  await button.click();
  await expect(loose).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(900);
  // In one go: the notice also goes by itself when the board is there, and a short animation can be over before a second trip.
  const [came, stayed] = await page.evaluate(() => {
    const dialog = document.getElementById('busy-dialog') as HTMLDialogElement;
    document.getElementById('new-puzzle-button')!.click();
    const open = dialog.open;
    document.getElementById('busy-ok')!.click();
    return [open, dialog.open];
  });
  expect(came).toBe(true);
  expect(stayed).toBe(false);
  await expect(notice).toBeHidden();
  await expect(button).toBeEnabled({ timeout: 20_000 });
});

test('an animation that breaks does not keep the next board away', async ({ page }) => {
  await openGame(page);
  const seed = () => page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).puzzle.seed);
  const before = await seed();
  await page.evaluate(() => {
    const layer = document.getElementById('paw-shuffle-layer')!;
    layer.append = () => { throw new Error('broken'); };
    layer.setAttribute = () => { throw new Error('broken'); };
    Object.defineProperty(layer, 'dataset', { get: () => { throw new Error('broken'); } });
  });
  await page.locator('#new-puzzle-button').click();
  await expect.poll(seed, { timeout: 20_000 }).not.toBe(before);
  await expect(page.locator('#new-puzzle-button')).toBeEnabled();
  await page.locator('.cell').nth(12).click();
  await expect(page.locator('.cell').nth(12)).toHaveAttribute('aria-label', /filled|clear/);
});

test('the win sheet keeps its buttons in two columns', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.locator('#high-scores-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();
  await solveBoard(page);

  await expect(page.locator('#win-dialog')).not.toContainText('Every clue is met');
  const name = page.locator('#score-name');
  await expect(name).toHaveAttribute('placeholder', 'Name or handle');
  await expect(page.locator('#score-form label')).toHaveCount(0);
  await expect(page.getByRole('textbox', { name: 'Name or handle' })).toBeVisible();

  const box = async (id: string) => (await page.locator(id).boundingBox())!;
  const time = await box('#win-time');
  const again = await box('#play-again-button');
  const input = await box('#score-name');
  const save = await box('#score-save-button');
  const choose = await box('#win-choose-layout-button');
  const next = await box('#win-new-game-button');
  // Right: Play Again over Save score over New puzzle. Left: the time, the name, Choose puzzle.
  for (const button of [save, next]) expect(Math.abs(button.x - again.x)).toBeLessThan(2);
  // The name box stands inside its outline.
  expect(Math.abs(choose.x - input.x)).toBeLessThan(4);
  // The name and its button are one control, with no gap.
  expect(Math.abs(input.x + input.width - save.x)).toBeLessThan(1);
  expect(time.x + time.width).toBeLessThanOrEqual(again.x);
  expect(again.y + again.height).toBeLessThanOrEqual(save.y);
  expect(save.y + save.height).toBeLessThanOrEqual(next.y);
  expect(Math.abs(input.y - save.y)).toBeLessThan(3);
  expect(Math.abs(choose.y - next.y)).toBeLessThan(3);
  expect(choose.x + choose.width).toBeLessThanOrEqual(next.x);
});

test('a finished puzzle keeps its win sheet until another puzzle starts', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  await solveBoard(page);
  const sheet = page.locator('#win-dialog');
  const inPlay = page.locator('.toolbar');
  const stays = async () => {
    await page.waitForTimeout(500);
    await expect(sheet).toBeVisible();
    await expect(inPlay).toBeHidden();
  };
  await stays();

  // A tap on the board, beside it or on the top bar, and Escape, change nothing: open or folded.
  const tapAround = async () => {
    await page.locator('.cell[data-index="4"]').click();
    await stays();
    await page.mouse.click(6, 120);
    await stays();
    await page.locator('.brand-tagline, .brand-name').first().hover();
    await page.keyboard.press('Escape');
    await stays();
  };
  await tapAround();
  await page.locator('#win-collapse').click();
  await tapAround();
  await expect(sheet).toHaveClass(/is-collapsed/);
  await page.locator('#win-collapse').click();
  await expect(sheet).not.toHaveClass(/is-collapsed/);

  // Looking at another way on and turning back leaves it there.
  await page.locator('#win-choose-layout-button').click();
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#difficulty-dialog')).toBeHidden();
  await stays();
  // The top bar still works.
  await clickMenuItem(page, 'packs-button');
  await expect(page.locator('#packs-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await stays();

  // After a reload too, and a new puzzle ends it.
  await page.reload();
  await expect(sheet).toBeVisible({ timeout: 30_000 });
  await stays();
  await page.locator('#win-new-game-button').click();
  await expect(sheet).toBeHidden();
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });
  await expect(inPlay).toBeVisible();
});

test('after a win the animation plays on the board as it is drawn, not as the win sheet had it', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  // The board is smaller while the win sheet is open. A scene with loose tiles, and the cat arms, which knock their own.
  for (const [kind, loose, button] of [
    ['perch', '.scene-tile', '#win-new-game-button'],
    ['paws', '.paw-falling-tile', '#win-new-game-button'],
  ] as const) {
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-play-title');
    await choosePlay(page, 'shuffle', kind);
    // The times and the name box make a tall sheet.
    await page.locator('#high-scores-toggle').check();
    await page.getByRole('button', { name: 'Done' }).click();
    await solveBoard(page);
    await page.waitForTimeout(400);
    const small = (await page.locator('.cell').first().boundingBox())!.width;
    await page.locator(button).click();
    const tile = page.locator(`#paw-shuffle-layer ${loose}`).first();
    await expect(tile).toBeAttached({ timeout: 15_000 });
    await page.waitForTimeout(150);
    const sizes = await page.evaluate((selector) => ({
      board: document.querySelector<HTMLElement>('.cell')!.offsetWidth,
      loose: [...document.querySelectorAll<HTMLElement>(`#paw-shuffle-layer ${selector}`)].map((each) => each.offsetWidth),
    }), loose);
    // The win sheet has gone and the board has grown back, or this proves nothing.
    expect(sizes.board).toBeGreaterThan(small + 1);
    for (const size of sizes.loose) expect(Math.abs(size - sizes.board)).toBeLessThanOrEqual(1);
    await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 20_000 });
    await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 20_000 });
  }
});

test('New puzzle on the win sheet starts a new board of the same size with the new-puzzle animation', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'paws');
  await page.getByRole('button', { name: 'Done' }).click();
  const before = await readPuzzle(page);
  await solveBoard(page);
  // New puzzle is the highlighted button on every win sheet (owner, 2026-12-21).
  await expect(page.locator('#win-new-game-button')).toHaveClass(/primary/);
  await expect(page.locator('#play-again-button')).toHaveClass(/secondary/);
  await expect(page.locator('#play-again-button')).not.toHaveClass(/primary/);
  await expect(page.locator('#win-new-game-button')).toHaveText('New puzzle');
  await page.locator('#win-new-game-button').click();
  await expect(page.locator('#paw-shuffle-layer')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#board')).toHaveClass(/is-shuffling/);
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 15_000 });
  const after = await readPuzzle(page);
  expect(after.width).toBe(before.width);
  expect(after.height).toBe(before.height);
  expect(after.seed).not.toBe(before.seed);
  await expect(page.locator('.cell')).toHaveCount(before.width * before.height);
});

test('completing the daily marks the calendar and offers three next steps', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'paws');
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#daily-header-button')).toHaveAttribute(
    'aria-label',
    'Daily mosaic',
  );
  await page.locator('#daily-header-button').click();
  await expect(page.locator('#difficulty-label')).toHaveText('Daily · 10×16', {
    timeout: 60_000,
  });
  const before = await readPuzzle(page);
  expect(before.daily).toBeTruthy();
  await solveBoard(page);

  const calendar = page.locator('#daily-header-button');
  await expect(calendar).toHaveClass(/is-complete/);
  await expect(calendar).toHaveAttribute('aria-label', 'Daily mosaic complete');
  const calendarStyle = await calendar.evaluate((element) => ({
    check: getComputedStyle(element, '::after').content,
    iconOpacity: getComputedStyle(element.querySelector('.icon-slot')!).opacity,
  }));
  expect(calendarStyle.check).toContain('✓');
  expect(Number(calendarStyle.iconOpacity)).toBeLessThan(1);

  await expect(page.locator('#play-again-button')).toHaveText('Play daily again');
  await expect(page.locator('#win-new-game-button')).toHaveText('New puzzle');
  await expect(page.locator('#win-new-game-button')).toHaveClass(/primary/);
  await expect(page.locator('#play-again-button')).toHaveClass(/secondary/);
  await expect(page.locator('#win-choose-layout-button')).toBeVisible();
  await expect(page.locator('#win-choose-layout-button')).toHaveText('Choose puzzle');

  await page.locator('#win-new-game-button').click();
  await expect(page.locator('#paw-shuffle-layer')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 15_000 });
  const after = await readPuzzle(page);
  expect(after.seed).not.toBe(before.seed);
  expect(after.daily).toBeUndefined();
  await expect(page.locator('#difficulty-label')).not.toContainText('Daily');
  await expect(calendar).toHaveClass(/is-complete/);

  // The finished daily can be played again, once the player says so.
  const confirm = page.locator('#confirm-dialog');
  await calendar.click();
  await expect(confirm).toContainText('Play the daily again?');
  await page.locator('#confirm-cancel').click();
  await expect(confirm).toBeHidden();
  expect((await readPuzzle(page)).seed).toBe(after.seed);
  await page.locator('.cell[data-index="0"]').click();
  await calendar.click();
  await expect(confirm).toContainText('Your current progress will be lost');
  await page.locator('#confirm-ok').click();
  await expect(page.locator('#paw-shuffle-layer')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 15_000 });
  const again = await readPuzzle(page);
  expect(again.seed).toBe(before.seed);
  expect(again.daily).toBe(before.daily);
  await expect(page.locator('.cell.is-unknown')).toHaveCount(160);
});

test.describe('the daily follows the player’s own midnight', () => {
  test.use({ timezoneId: 'America/New_York' });

  test('a daily finished in the evening is not done the next morning, page left open', async ({
    page,
  }) => {
    // 21:00 in New York is already the next day in UTC.
    await page.clock.install({ time: new Date('2026-12-14T21:00:00-05:00') });
    await page.addInitScript(() => {
      localStorage.setItem('mosaic-plus-daily-complete-v1', '2026-12-14');
    });
    await openGame(page);
    const calendar = page.locator('#daily-header-button');
    await expect(calendar).toHaveClass(/is-complete/);
    await expect(page.locator('#daily-date')).toHaveText('14 December 2026');
    // The check mark of Choose puzzle goes with the calendar's (owner, 2026-12-26).
    expect(await page.locator('#daily-done').getAttribute('hidden')).toBeNull();

    // The page stays open overnight; the check mark and date move on by themselves.
    await page.clock.fastForward('11:00:00');
    await expect(calendar).not.toHaveClass(/is-complete/);
    await expect(calendar).toHaveAttribute('aria-label', 'Daily mosaic');
    await expect(page.locator('#daily-date')).toHaveText('15 December 2026');
    expect(await page.locator('#daily-done').getAttribute('hidden')).not.toBeNull();
  });
});

/** Opens the words of a hint: behind More when one clue settles it, at once when clues are compared. */
async function openHintWords(page: Page): Promise<void> {
  await page.locator('#hint-button').click();
  const more = page.locator('#hint-more-button');
  if (await more.isVisible()) await more.click();
  await expect(page.locator('#hint-panel')).toBeVisible();
}

/** Presses Hint, and Close when the cat has marked the tiles. */
async function takeHint(page: Page): Promise<void> {
  await page.locator('#hint-button').click();
  const show = page.locator('#hint-show-button');
  if (await show.isVisible()) {
    await show.click();
    return;
  }
  await expect(page.locator('#undo-button')).toBeEnabled();
  await page.locator('#hint-done-button').click();
}

const markedTiles = (page: Page) => page.locator('#board > .board-row').locator('.cell.is-filled, .cell.is-clear');

test('the back button of a phone is Undo while there is something to undo', { tag: '@phone' }, async ({ page }) => {
  const { back, watching } = await backButton(page);
  await openGame(page);
  const marked = markedTiles(page);
  const undo = page.locator('#undo-button');
  const length = await page.evaluate(() => history.length);
  // Nothing to undo: the back button is the browser's own, and leaves the game.
  expect(await watching()).toBe(0);
  // It closes a hint, whose marks stay, and then takes them back as one step.
  await page.locator('#hint-button').click();
  await expect(marked).not.toHaveCount(0);
  await back();
  await expect(page.locator('#hint-bar')).toBeHidden();
  await expect(marked).not.toHaveCount(0);
  await back();
  await expect(marked).toHaveCount(0);
  expect(await watching()).toBe(0);
  for (const index of [0, 1, 2]) await page.locator(`#board .cell[data-index="${index}"]`).click();
  await expect(marked).toHaveCount(3);
  expect(await watching()).toBe(1);
  await back();
  await expect(marked).toHaveCount(2);
  // Under a dialog no watcher waits, and when it is gone there is one again.
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  expect(await watching()).toBe(0);
  await page.locator('#settings-dialog').getByRole('button', { name: 'Done' }).click();
  await expect.poll(watching).toBe(1);
  // What is open over the board closes first, and nothing is undone by that.
  await page.locator('#menu-button').click();
  await expect(page.locator('#app-menu')).toBeVisible();
  await back();
  await expect(page.locator('#app-menu')).toBeHidden();
  await expect(marked).toHaveCount(2);
  // One press, one step, down to the empty board.
  await back();
  await expect(marked).toHaveCount(1);
  await back();
  await expect(marked).toHaveCount(0);
  await expect(undo).toBeDisabled();
  expect(await watching()).toBe(0);
  // Redo brings something to undo.
  await page.locator('#redo-button').click();
  await expect(marked).toHaveCount(1);
  expect(await watching()).toBe(1);
  expect(await page.evaluate(() => history.length)).toBe(length);
});

test('Escape undoes nothing, though a browser takes it for the back button', async ({ page }) => {
  await openGame(page);
  await page.locator('#board .cell').first().click();
  for (let press = 0; press < 2; press += 1) await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  await expect(markedTiles(page)).toHaveCount(1);
});

test('a simple hint is shown on the board as in the tutorial, and nothing moves', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  const places = () => page.evaluate(() => ['#board', '.toolbar', '#new-puzzle-button', '#undo-button'].map((id) => {
    const { left, top, width, height } = document.querySelector(id)!.getBoundingClientRect();
    return [left, top, width, height].map(Math.round);
  }));
  const before = await places();
  const [hint, bar, fade, marked] = [page.locator('#hint-button'), page.locator('#hint-bar'), page.locator('#board .is-faded'), markedTiles(page)];
  // The cat is quick on the clock of the tests: its visit is recorded, or a busy computer looks when it has gone.
  await page.evaluate(() => {
    const seen: string[] = [];
    const steps = { paw: '.hint-paw', clue: '.cell.paw-clue.hint-lit', area: '.hint-fade', marks: '.cell.paw-waits' };
    new MutationObserver(() => {
      for (const [name, look] of Object.entries(steps)) if (!seen.includes(name) && document.querySelector(look)) seen.push(name);
      document.body.dataset.hintSteps = seen.join(' ');
    }).observe(document.querySelector('.app') ?? document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  await hint.click();
  await expect(bar.getByRole('button')).toHaveText(['Show me again', 'More...', 'Close']);
  await expect(page.locator('#hint-panel')).toBeHidden();
  await expect(page.locator('#game-timer')).toBeHidden();
  expect(await places()).toEqual(before);
  // One clue glows, and once the paw has pointed at it, all but its area is under the fade.
  const lit = page.locator('#board > .board-row .cell.hint-lit');
  await expect(page.locator('.hint-fade')).toHaveCount(1);
  await expect(page.locator('.cell.paw-clue')).toHaveCount(0);
  await expect(lit).toHaveCount(1);
  await expect(lit.locator('.cell-clue')).toHaveCSS('color', 'rgb(255, 227, 110)');
  const clear = await page.locator('#board > .board-row .cell:not(.is-faded)').evaluateAll((cells) => cells.map((cell) => Number((cell as HTMLElement).dataset.index)));
  await expect(page.locator('.hint-fade')).toHaveCSS('filter', /grayscale\(1\) blur/);
  const { width } = await readPuzzle(page);
  const clue = Number(await lit.getAttribute('data-index'));
  const height = (await page.locator('#board > .board-row .cell').count()) / width;
  const area = Array.from({ length: width * height }, (_, index) => index).filter((index) => Math.abs((index % width) - (clue % width)) <= 1 && Math.abs(Math.floor(index / width) - Math.floor(clue / width)) <= 1);
  expect(clear).toEqual(area);

  // The cat marks them, and what it did stays in view.
  // Look at this clue; the paw leaves and its area stands out; then the tiles (owner, 2026-12-28).
  await expect(page.locator('body')).toHaveAttribute('data-hint-steps', 'paw clue area marks');
  await expect(page.locator('.hint-paw, .cell.paw-waits')).toHaveCount(0, { timeout: 20_000 });
  const count = await marked.count();
  expect(count).toBeGreaterThan(0);
  await expect(bar).toBeVisible();
  // Close is the highlighted button, and those that are not of the hint are gray (owner, 2026-12-28).
  await expect(page.locator('#hint-done-button')).toHaveClass(/primary/);
  for (const other of ['#new-puzzle-button', '.history-group']) await expect(page.locator(other)).toHaveCSS('filter', /grayscale\(1\) blur/);
  // Gray on purpose, so their contrast is not looked at: with the keyboard on one it is clear again.
  await page.locator('#new-puzzle-button').focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(page.locator('#new-puzzle-button')).toHaveCSS('filter', 'none');
  await page.locator('#hint-again-button').focus();
  const results = await new AxeBuilder({ page }).exclude('.toolbar > :not(.hint-bar)').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);

  // Again: the tiles wait for the paw once more. A press in the area ends the cat, and marks nothing.
  await page.evaluate(() => document.querySelector('.hint-fade')!.classList.add('was-there'));
  await page.locator('#hint-again-button').click();
  await expect(page.locator('.cell.paw-waits')).toHaveCount(count);
  // From the start: the board fades anew (owner, 2026-12-28).
  await expect(page.locator('.hint-fade')).toHaveCount(1);
  await expect(page.locator('.hint-fade.was-there')).toHaveCount(0);
  await lit.click();
  await expect(page.locator('.hint-paw, .cell.paw-waits')).toHaveCount(0);
  await expect(bar).toBeVisible();
  await expect(marked).toHaveCount(count);

  // More: the words, with the tiles unknown as the words say. Close puts the marks back, and still as one Undo.
  await page.locator('#hint-more-button').click();
  await expect(bar).toBeHidden();
  await expect(page.locator('#hint-panel')).toBeVisible();
  await expect(page.locator('.cell.hint-target')).toHaveCount(count);
  await expect(marked).toHaveCount(0);
  await expect(fade.first()).toBeAttached();
  await page.locator('#hint-close-button').click();
  await expect(marked).toHaveCount(count);
  await expect(fade).toHaveCount(0);
  await expect(page.locator('#new-puzzle-button')).toHaveCSS('filter', 'none');
  expect(await places()).toEqual(before);
  await page.locator('#undo-button').click();
  await expect(marked).toHaveCount(0);
  await expect(page.locator('#undo-button')).toBeDisabled();
});

test('a simple hint ends with a press outside the area, Escape or any other button', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  const [hint, bar, marked] = [page.locator('#hint-button'), page.locator('#hint-bar'), markedTiles(page)];
  // On a faded tile: that tile is not marked.
  await hint.click();
  await expect(marked).not.toHaveCount(0);
  const count = await marked.count();
  await page.locator('#board .is-faded').last().click();
  await expect(bar).toBeHidden();
  await expect(page.locator('.hint-fade, .is-faded, .hint-lit, .hint-paw, .paw-waits')).toHaveCount(0);
  await expect(marked).toHaveCount(count);
  await expect(hint).toBeVisible();
  // Undo does what it says, too: it takes back all of the hint.
  await hint.click();
  await expect(marked).not.toHaveCount(count);
  await page.locator('#undo-button').click();
  await expect(bar).toBeHidden();
  await expect(marked).toHaveCount(count);
  // Before the cat has set off nothing is marked.
  await hint.click();
  await page.keyboard.press('Escape');
  await expect(bar).toBeHidden();
  await expect(hint).toBeFocused();
  await page.waitForTimeout(1000);
  await expect(marked).toHaveCount(count);
  // While the paw points at the clue, before anything is faded, a tile outside its area ends it too.
  await hint.click();
  const lit = page.locator('#board > .board-row .cell.hint-lit');
  const clue = Number(await lit.getAttribute('data-index'));
  const { width } = await readPuzzle(page);
  await page.locator(`#board > .board-row .cell[data-index="${clue % width < width / 2 ? width - 1 : 0}"]`).click();
  await expect(bar).toBeHidden();
  await expect(page.locator('.hint-fade, .hint-lit, .paw-clue, .hint-paw')).toHaveCount(0);
  // Another window opens over the board as it is.
  await hint.click();
  await page.locator('#settings-button').click();
  await expect(bar).toBeHidden();
  await expect(page.locator('#settings-dialog')).toBeVisible();
});

test('the words of a hint explain a step and mark it, as often as you like', async ({ page }) => {
  await openGame(page);
  await openHintWords(page);
  await expect(page.locator('#hint-title')).not.toHaveText('Hint');
  await expect(page.locator('.cell.hint-clue')).toHaveCount(1);
  // Every square the clue settles is marked, and Show me does them all.
  const targets = page.locator('.cell.hint-target');
  const indexes = await targets.evaluateAll((cells) =>
    cells.map((cell) => (cell as HTMLElement).dataset.index),
  );
  expect(indexes.length).toBeGreaterThan(1);
  for (const index of indexes) {
    await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveClass(/is-unknown/);
  }

  // No time is kept by default, so a hint costs nothing and says so.
  await expect(page.locator('#hint-cost')).toBeHidden();
  await expect(page.locator('#hint-left')).toHaveText('');
  await page.locator('#hint-show-button').click();
  for (const index of indexes) {
    await expect(page.locator(`.cell[data-index="${index}"]`)).not.toHaveClass(/is-unknown/);
  }
  // One Undo takes the whole hint back.
  await page.locator('#undo-button').click();
  for (const index of indexes) {
    await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveClass(/is-unknown/);
  }

  for (let used = 0; used < 6; used += 1) await takeHint(page);
  await expect(page.locator('#hint-button')).toBeEnabled();
});

test('Show me: the paw taps the clues, and each square changes as it comes down on it', { tag: ['@phone', '@realtime'] }, async ({ page }) => {
  await openGame(page);
  await openHintWords(page);
  const indexes = await page.locator('.cell.hint-target').evaluateAll((cells) => cells.map((cell) => Number((cell as HTMLElement).dataset.index)));
  const clue = await page.locator('.cell.hint-clue').first().getAttribute('data-index');
  // Its number is bigger than the others, whatever the theme makes of the border.
  await expect.poll(() => page.evaluate(() => {
    const high = (cell: Element) => cell.querySelector('.cell-clue')!.getBoundingClientRect().height;
    return high(document.querySelector('.cell.hint-clue')!) / high([...document.querySelectorAll('.cell:not(.hint-clue)')].find((cell) => cell.querySelector('.cell-clue')?.textContent)!);
  })).toBeGreaterThan(1.25);
  await page.evaluate(() => {
    const seen: string[] = [];
    (window as unknown as { pawLog: string[] }).pawLog = seen;
    new MutationObserver((changes) => {
      for (const { target, oldValue } of changes) {
        const cell = target as HTMLElement;
        for (const name of ['paw-clue', 'paw-tapped']) {
          const line = `${name} ${cell.dataset.index}`;
          if (cell.classList.contains(name) && !oldValue?.includes(name) && !seen.includes(line)) seen.push(line);
        }
      }
    }).observe(document.getElementById('board')!, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  });
  await page.locator('#hint-show-button').click();
  // The marks are there at once; only their look waits for the paw.
  for (const index of indexes) await expect(page.locator(`.cell[data-index="${index}"]`)).not.toHaveClass(/is-unknown/);
  await expect(page.locator('.hint-paw')).toHaveCount(1);
  await expect(page.locator('.cell.paw-waits, .cell.paw-tapped, .cell.paw-clue')).toHaveCount(0, { timeout: 15_000 });
  await expect(page.locator('.hint-paw')).toHaveCount(0);
  const log = await page.evaluate(() => (window as unknown as { pawLog: string[] }).pawLog);
  expect(log[0]).toBe(`paw-clue ${clue}`);
  expect(log.filter((line) => line.startsWith('paw-tapped')).map((line) => Number(line.split(' ')[1])).sort((a, b) => a - b)).toEqual([...indexes].sort((a, b) => a - b));

  // A press ends it at once, with every mark in view.
  await openHintWords(page);
  await page.locator('#hint-show-button').click();
  await expect(page.locator('.cell.paw-waits').first()).toBeAttached();
  await page.keyboard.press('Shift');
  await expect(page.locator('.cell.paw-waits')).toHaveCount(0, { timeout: 300 });
  await expect(page.locator('.hint-paw')).toHaveCount(0, { timeout: 300 });
});

test('a hint that finishes the board shows all of it before the win', { tag: ['@phone', '@realtime'] }, async ({ page }) => {
  await openGame(page);
  // Everything but the squares around one clue, by hand.
  await page.evaluate(() => {
    const { puzzle } = JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!) as { puzzle: SavedPuzzle & { clues: number[] } };
    const { width, height, solution, clues } = puzzle;
    const near = (index: number) => solution.map((_, other) => other).filter((other) => Math.abs((other % width) - (index % width)) <= 1 && Math.abs(Math.floor(other / width) - Math.floor(index / width)) <= 1);
    const open = clues.findIndex((clue, index) => clue > 2 && index % width > 0 && index % width < width - 1 && index > width && index < width * (height - 1));
    const left = new Set(near(open));
    solution.forEach((square, index) => {
      if (left.has(index)) return;
      const cell = document.querySelector<HTMLElement>(`.cell[data-index="${index}"]`)!;
      for (let tries = 0; tries < 3 && !cell.getAttribute('aria-label')!.includes(square ? ', filled' : ', clear'); tries += 1) cell.click();
    });
  });
  const sheet = page.locator('#win-dialog');
  const complete = () => page.evaluate(() => {
    const { puzzle, cells } = JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!) as { puzzle: SavedPuzzle & { clues: number[] }; cells: number[] };
    const { width, clues } = puzzle;
    // A clue is met when it has its filled squares and none around it is unknown.
    return clues.every((clue, index) => {
      if (clue < 0) return true;
      const near = cells.filter((_, other) => Math.abs((other % width) - (index % width)) <= 1 && Math.abs(Math.floor(other / width) - Math.floor(index / width)) <= 1);
      return !near.includes(0) && near.filter((state) => state === 1).length === clue;
    });
  });
  let last = false;
  for (let tries = 0; tries < 9 && !last; tries += 1) {
    await expect(page.locator('.hint-paw, .cell.paw-waits')).toHaveCount(0, { timeout: 15_000 });
    if (tries > 0) await page.locator('#hint-done-button').click();
    await page.locator('#hint-button').click();
    // The paw has been at the clue, and sets off to mark.
    await expect(page.locator('.cell.paw-waits')).not.toHaveCount(0);
    last = await complete();
  }
  expect(last).toBe(true);
  // The paw is at work, and the win waits for it.
  await expect(page.locator('.hint-paw')).toHaveCount(1);
  await expect(sheet).toBeHidden();
  await expect(page.locator('#celebration-layer > *')).toHaveCount(0);
  await expect(page.locator('#hint-button')).toBeDisabled();
  await expect(page.locator('.cell.paw-waits, .cell.paw-tapped, .cell.paw-clue')).toHaveCount(0, { timeout: 15_000 });
  await expect(sheet).toBeHidden();
  await expect(sheet).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#win-title')).toHaveText('Puzzle complete');
});

test('in a timed game each new hint adds a minute, through a reload and into the score', async ({
  page,
}) => {
  const seconds = async () => {
    const [minutes, rest] = (await page.locator('#game-timer-value').innerText()).split(':');
    return Number(minutes) * 60 + Number(rest);
  };
  const hintsUsed = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).hintsUsed);

  await openGame(page);
  // A hint taken before high scores are on still counts once a time is kept.
  await takeHint(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.locator('#high-scores-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#hint-cost')).toBeVisible();
  await expect(page.locator('#hint-cost')).toHaveText('+1 min');
  const start = await seconds();
  expect(start).toBeGreaterThanOrEqual(60);
  expect(start).toBeLessThan(120);

  await openHintWords(page);
  await expect(page.locator('#hint-left')).toContainText('adds 1 minute');
  expect(await hintsUsed()).toBe(2);
  expect(await seconds()).toBeGreaterThanOrEqual(120);
  expect(await seconds()).toBeLessThan(180);

  // Pressing Hint again offers a different hint, which is a new hint (owner, 2026-12-21).
  const firstTitle = await page.locator('#hint-title').innerText();
  await page.locator('#hint-close-button').click();
  await openHintWords(page);
  await expect(page.locator('#hint-title')).not.toHaveText(firstTitle);
  expect(await hintsUsed()).toBe(3);
  expect(await seconds()).toBeGreaterThanOrEqual(180);
  expect(await seconds()).toBeLessThan(240);
  await page.locator('#hint-show-button').click();

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#game-timer')).toBeVisible();
  expect(await seconds()).toBeGreaterThanOrEqual(180);
  expect(await seconds()).toBeLessThan(240);

  await solveBoard(page);
  await expect(page.locator('#win-time')).toHaveText(/^3:/);
  // The help used shows under the time; there is no Logic score (owner, 2026-12-21).
  await expect(page.locator('#win-help')).toHaveText('Hints: 3 · Checks: 0');
  await expect(page.locator('#win-detail')).not.toContainText('Logic');
  await page.locator('#score-name').fill('Ada');
  await page.locator('#score-save-button').click();
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem('mosaic-plus-scores-v1')!)[0].timeMs,
  );
  expect(saved).toBeGreaterThanOrEqual(180_000);
  expect(saved).toBeLessThan(240_000);
});

test('a hint puts a wrong mark right first, and leads on after that', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('mosaic-plus-welcome-v1') === null) {
      localStorage.setItem('mosaic-plus-welcome-v1', 'seen');
    }
    if (localStorage.getItem('mosaic-plus-game-v1') !== null) return;
    const clues = [
      3, -1, 1, -1, 1,
      -1, 3, -1, -1, 1,
      2, -1, 3, 2, -1,
      3, -1, -1, -1, -1,
      -1, -1, -1, 3, 1,
    ];
    const solution = [
      1, 1, 0, 0, 1,
      1, 0, 0, 0, 0,
      0, 0, 0, 0, 0,
      0, 1, 1, 1, 0,
      1, 1, 1, 0, 0,
    ];
    const cells = new Array<number>(25).fill(0);
    // A wrong mark in the first block leaves no valid step.
    cells[0] = 1;
    cells[1] = 1;
    cells[5] = 1;
    cells[6] = 1;
    localStorage.setItem(
      'mosaic-plus-game-v1',
      JSON.stringify({
        version: 1,
        puzzle: {
          width: 5,
          height: 5,
          clues,
          solution,
          seed: 3,
          difficulty: 'custom',
          clueRatio: 11 / 25,
          generatedAt: 0,
        },
        cells,
        savedAt: Date.now(),
        elapsedMs: 0,
        scoreSaved: false,
      }),
    );
  });
  await page.goto('/');
  await expect(page.locator('.cell')).toHaveCount(25, { timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
  const before = await readPuzzle(page);
  const hintButton = page.locator('#hint-button');
  await expect(hintButton).toBeEnabled();

  await hintButton.click();
  await expect(page.locator('#hint-panel')).toBeVisible();
  await expect(page.locator('#hint-title')).toHaveText('Row 2, column 2 is wrong');
  await expect(page.locator('#hint-text')).toContainText('That tile is filled, but that tile should be clear.');
  await expect(page.locator('.cell.is-mistake')).toHaveAttribute('data-index', '6');
  await expect(page.locator('.cell.hint-target')).toHaveCount(0);
  const after = await readPuzzle(page);
  expect(after.seed).toBe(before.seed);
  expect(after.clues).toEqual(before.clues);
  await expect(hintButton).toBeEnabled();

  // Closed, the red goes with it.
  await page.locator('#hint-close-button').click();
  await expect(page.locator('.cell.is-mistake')).toHaveCount(0);

  // A second wrong mark that breaks no clue yet. Show me puts right one after the other; only then does a hint lead on.
  await page.locator('.cell[data-index="24"]').focus();
  await page.keyboard.press('f');
  for (const [index, name] of [[6, 'Row 2, column 2'], [24, 'Row 5, column 5']] as const) {
    await hintButton.click();
    await expect(page.locator('#hint-title')).toHaveText(`${name} is wrong`);
    await page.locator('#hint-show-button').click();
    await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveAttribute('aria-label', /, clear/);
    await expect(page.locator('.cell.is-mistake')).toHaveCount(0);
  }
  await openHintWords(page);
  await expect(page.locator('#hint-title')).not.toContainText('is wrong');
  await expect(page.locator('.cell.hint-target').first()).toBeVisible();
});

test('a hint uses a what-if step when no block alone proves a square', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('mosaic-plus-welcome-v1') === null) {
      localStorage.setItem('mosaic-plus-welcome-v1', 'seen');
    }
    if (localStorage.getItem('mosaic-plus-game-v1') !== null) return;
    const clues = [
      3, -1, 1, -1, 1,
      -1, 3, -1, -1, 1,
      2, -1, 3, 2, -1,
      3, -1, -1, -1, -1,
      -1, -1, -1, 3, 1,
    ];
    const solution = [
      1, 1, 0, 0, 1,
      1, 0, 0, 0, 0,
      0, 0, 0, 0, 0,
      0, 1, 1, 1, 0,
      1, 1, 1, 0, 0,
    ];
    localStorage.setItem(
      'mosaic-plus-game-v1',
      JSON.stringify({
        version: 1,
        puzzle: {
          width: 5,
          height: 5,
          clues,
          solution,
          seed: 3,
          difficulty: 'custom',
          clueRatio: 11 / 25,
          generatedAt: 0,
        },
        cells: new Array<number>(25).fill(0),
        savedAt: Date.now(),
        elapsedMs: 0,
        scoreSaved: false,
      }),
    );
  });
  await page.goto('/');
  await expect(page.locator('.cell')).toHaveCount(25, { timeout: 30_000 });
  const before = await readPuzzle(page);
  const hintButton = page.locator('#hint-button');
  await expect(hintButton).toBeEnabled();

  await hintButton.click();
  await expect(page.locator('#hint-panel')).toBeVisible();
  // No block alone proves a square. Comparing two neighbouring clues does, and that hint comes before a what-if.
  await expect(page.locator('#hint-title')).toHaveText(/together/);
  await expect(page.locator('#hint-text')).toContainText('Compare');
  await expect(page.locator('.cell.hint-clue')).toHaveCount(2);
  await expect(page.locator('#hint-show-button')).toBeVisible();
  const after = await readPuzzle(page);
  expect(after.seed).toBe(before.seed);
  expect(after.clues).toEqual(before.clues);
});

test('a long hint takes no more than half of the room, and scrolls', { tag: ['@phone', '@iphone'] }, async ({ page }) => {
  await openGame(page);
  await openHintWords(page);
  const measure = () =>
    page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const copy = document.querySelector<HTMLElement>('#hint-copy')!;
      return {
        hint: box('#hint-panel').height,
        board: box('.game-card').height,
        buttons: box('#hint-close-button').bottom <= box('#hint-panel').bottom && box('#hint-close-button').height > 20,
        words: copy.clientHeight,
        scrolls: copy.scrollHeight > copy.clientHeight + 1,
        more: copy.classList.contains('has-more'),
        reach: copy.tabIndex,
        bar: box('.toolbar').bottom <= window.innerHeight,
      };
    });
  // A short one takes only what it needs.
  const short = await measure();
  expect(short.hint).toBeLessThanOrEqual(short.board);
  // Safari once gave the words no height at all, and only the buttons were left.
  expect(short.words).toBeGreaterThan(40);
  expect(short.scrolls).toBe(false);
  // A long one stops at half, keeps its buttons in sight and scrolls.
  await page.setViewportSize({ width: 360, height: 640 });
  await page.locator('#hint-text').evaluate((text) => {
    text.textContent = 'Compare row 7, column 2 (clue ‘6’) with row 7, column 4 (clue ‘4’). They have one tile between them. '.repeat(6);
  });
  await page.locator('#hint-copy').evaluate((copy) => copy.dispatchEvent(new Event('scroll')));
  await page.waitForTimeout(200);
  const long = await measure();
  expect(long.words).toBeGreaterThan(40);
  expect(long.scrolls).toBe(true);
  expect(long.more).toBe(true);
  expect(long.reach).toBe(0);
  expect(long.buttons).toBe(true);
  expect(long.bar).toBe(true);
  expect(long.hint).toBeLessThanOrEqual(long.board);
  await page.locator('#hint-copy').evaluate((copy) => copy.scrollTo(0, 9999));
  // The scroll event comes with the next frame, which a busy machine draws late.
  await expect.poll(async () => (await measure()).more).toBe(false);
});

test('a hint keeps its square above the explanation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    if (localStorage.getItem('mosaic-plus-welcome-v1') === null) {
      localStorage.setItem('mosaic-plus-welcome-v1', 'seen');
    }
    if (localStorage.getItem('mosaic-plus-game-v1') !== null) return;
    const width = 10;
    const height = 16;
    const total = width * height;
    const clues = new Array<number>(total).fill(-1);
    clues[12 * width + 4] = 0;
    localStorage.setItem(
      'mosaic-plus-game-v1',
      JSON.stringify({
        version: 1,
        puzzle: {
          width,
          height,
          clues,
          solution: new Array<number>(total).fill(0),
          seed: 1,
          difficulty: 'custom',
          clueRatio: 1 / total,
          generatedAt: 0,
        },
        cells: new Array<number>(total).fill(0),
        savedAt: Date.now(),
        elapsedMs: 0,
        scoreSaved: false,
      }),
    );
  });
  await page.goto('/');
  await expect(page.locator('.cell')).toHaveCount(160, { timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();

  await openHintWords(page);
  await expect(page.locator('#hint-title')).toHaveText('Row 13, column 5 has a clue of ‘0’');
  await expect(page.locator('#hint-text')).toContainText('A clue of ‘0’ means that no tile around the clue is filled');
  // The only hint there is, shown again: the same one, and free.
  await page.locator('#hint-close-button').click();
  await openHintWords(page);
  await expect(page.locator('#hint-title')).toHaveText('Row 13, column 5 has a clue of ‘0’');
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).hintsUsed),
  ).toBe(1);
  // The 0 settles its whole block, its own square included.
  const targets = page.locator('.cell.hint-target');
  await expect(targets).toHaveCount(9);
  await expect(targets.first()).toHaveAttribute('data-index', '113');

  const placed = await targets.evaluateAll((elements) => {
    const cells = elements.map((element) => element.getBoundingClientRect());
    const board = document.querySelector('#board-viewport')!.getBoundingClientRect();
    const hint = document.querySelector('#hint-panel')!.getBoundingClientRect();
    return {
      inBoard: cells.every((cell) => cell.top >= board.top && cell.bottom <= board.bottom),
      aboveHint: cells.every((cell) => cell.bottom <= hint.top),
      inWindow: cells.every((cell) => cell.top >= 0 && cell.bottom <= window.innerHeight),
      scrollTop: (document.querySelector('#board-viewport') as HTMLElement).scrollTop,
    };
  });
  expect(placed.inBoard).toBe(true);
  expect(placed.aboveHint).toBe(true);
  expect(placed.inWindow).toBe(true);
});

test('shift and arrow selects a block and one undo removes it', async ({ page }) => {
  await openGame(page);
  await page.locator('.cell[data-index="0"]').focus();
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Shift+ArrowDown');
  await expect(page.locator('.cell.is-selected')).toHaveCount(4);
  await expect(page.locator('#live-region')).toContainText('4 tiles selected');

  await page.keyboard.press('f');
  for (const index of [0, 1, 10, 11]) {
    await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveClass(/is-filled/);
  }
  await expect(page.locator('.cell.is-selected')).toHaveCount(0);

  await page.keyboard.press('Control+z');
  for (const index of [0, 1, 10, 11]) {
    await expect(page.locator(`.cell[data-index="${index}"]`)).toHaveClass(/is-unknown/);
  }
});

test('the tour has every button on a finished board, and gives the screen back as it was', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  // Everything that can hide a button: the win sheet, Hint and Check switched off, the top bar hidden.
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.locator('#hint-toggle').uncheck();
  await page.locator('#mistake-check-toggle').uncheck();
  await page.locator('#high-scores-toggle').uncheck();
  await page.getByRole('button', { name: 'Done' }).click();
  await solveBoard(page);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await page.locator('#help-button').click();
  await page.locator('#tour-button').click();
  const seen: string[] = [];
  for (;;) {
    seen.push((await page.locator('#tour-title').textContent())!);
    if (seen.length > 1) await expect(page.locator('#tour-spotlight')).toBeVisible();
    // In bold, as the button does more than on and off (owner, 2026-12-29).
    if (seen.at(-1) === 'Music') await expect(page.locator('#tour strong', { hasText: 'Press and hold for next track.' })).toBeVisible();
    await expect(page.locator('#win-dialog')).toBeHidden();
    if ((await page.locator('#tour-next').textContent()) === 'Finish') break;
    await page.locator('#tour-next').click();
  }
  // The top bar first, then the board, then what is under it (owner, 2026-12-28).
  expect(seen.filter((title) => title !== 'Size and difficulty')).toEqual([
    'A quick tour', 'Game icon and title', 'Music', 'Daily mosaic', 'Game Information', 'Settings', 'Menu', 'Puzzle board', 'Hint', 'Check', 'About this puzzle', 'Timer', 'Undo/Redo and Bookmark', 'New puzzle',
  ]);
  await page.locator('#tour-next').click();
  await expect(page.locator('#tour')).toBeHidden();
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('.toolbar')).toBeHidden();
  for (const id of ['hint-button', 'check-button', 'game-timer']) await expect(page.locator(`#${id}`)).toHaveAttribute('hidden', /.*/);

  // With the top bar hidden: there for the tour, and hidden again after it.
  await page.evaluate(() => document.querySelector<HTMLElement>('#collapse-header-button')!.click());
  await expect(page.locator('#app-header')).toBeHidden();
  await page.evaluate(() => document.querySelector<HTMLElement>('#tour-button')!.click());
  await expect(page.locator('#app-header')).toBeVisible();
  await page.locator('#tour-close').click();
  await expect(page.locator('#app-header')).toBeHidden();
  await expect(page.locator('#expand-header-button')).toBeFocused();
});

test('mistake help points to the first wrong square', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.locator('#mistake-check-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#check-button')).toBeVisible();

  const wrongIndex = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    const saved = raw ? JSON.parse(raw) : null;
    return (saved?.puzzle.solution as number[]).findIndex((value) => value === 0);
  });
  expect(wrongIndex).toBeGreaterThanOrEqual(0);
  await page.locator(`.cell[data-index="${wrongIndex}"]`).focus();
  await page.keyboard.press('f');
  await page.locator('#check-button').click();
  await expect(page.locator('.cell.is-mistake')).toHaveCount(1);
  await expect(page.locator('#check-status')).toContainText('should be clear');
  await expect(page.locator('#check-button')).toHaveAttribute('aria-expanded', 'true');

  await page.locator('#check-status').click();
  await expect(page.locator('#check-status')).toBeHidden();
  await expect(page.locator('.cell.is-mistake')).toHaveCount(0);
  await expect(page.locator('#check-button')).toHaveAttribute('aria-expanded', 'false');

  await page.locator('#check-button').click();
  await expect(page.locator('#check-status')).toBeVisible();
  await expect(page.locator('.cell.is-mistake')).toHaveCount(1);
  await page.locator('#check-button').click();
  await expect(page.locator('#check-status')).toBeHidden();
  await expect(page.locator('.cell.is-mistake')).toHaveCount(0);
  await expect(page.locator('#check-button')).toHaveAttribute('aria-expanded', 'false');
});

test('Show me beside a wrong mark puts it right with the paw, as one undo', { tag: ['@phone', '@iphone'] }, async ({ page }) => {
  await openGame(page);
  const show = page.locator('#check-show-button');
  // A square that should be clear, filled.
  const [first] = await page.evaluate(() => {
    const { solution } = JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).puzzle as { solution: number[] };
    return solution.flatMap((value, index) => (value === 0 ? [index] : [])).slice(0, 1);
  });
  const cell = (index: number) => page.locator(`.cell[data-index="${index}"]`);
  await cell(first!).focus();
  await page.keyboard.press('f');
  if (!(await page.locator('#check-button').isVisible())) {
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-play-title');
    await page.locator('#mistake-check-toggle').check();
    await page.getByRole('button', { name: 'Done' }).click();
  }
  await page.locator('#check-button').click();
  await expect(page.locator('#check-message')).toContainText('should be clear');
  await expect(show).toBeVisible();
  // Words, button and bottom bar all have their room.
  const room = await page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    return {
      inside: box('#check-show-button').right <= box('#check-status').right && box('#check-message').right <= box('#check-show-button').left,
      words: box('#check-message').height,
      bar: box('.toolbar').bottom <= window.innerHeight,
      page: document.documentElement.scrollWidth <= window.innerWidth,
    };
  });
  expect(room).toMatchObject({ inside: true, bar: true, page: true });
  expect(room.words).toBeGreaterThan(15);

  await show.click();
  await expect(page.locator('#check-status')).toBeHidden();
  // It goes on looking wrong until the paw is on it.
  await expect(page.locator('.hint-paw')).toBeVisible();
  await expect(cell(first!)).toHaveClass(/is-clear/);
  await expect(page.locator('.hint-paw')).toHaveCount(0);
  await expect(page.locator('.cell.is-mistake, .cell.hint-clue, .cell.paw-clue')).toHaveCount(0);

  await page.locator('#undo-button').click();
  await expect(cell(first!)).toHaveClass(/is-filled/);

  // No Show me where nothing is wrong.
  await page.locator('#undo-button').click();
  await page.locator('#check-button').click();
  await expect(page.locator('#check-message')).toContainText('No marks to check yet');
  await expect(show).toBeHidden();
});

for (const way of ['Roll back', 'Fix tiles here'] as const) test(`several wrong tiles all flash, and ${way} sees to them`, { tag: ['@phone', '@iphone'] }, async ({ page }) => {
  await openGame(page);
  const { solution } = await readPuzzle(page);
  const cell = (index: number) => page.locator(`.cell[data-index="${index}"]`);
  const mark = async (index: number, right: boolean) => {
    await cell(index).focus();
    await page.keyboard.press((solution[index] === 1) === right ? 'f' : 'c');
  };
  const look = (index: number) => (solution[index] === 1 ? /is-filled/ : /is-clear/);
  // Two right, a mistake, one more right, another mistake.
  await mark(0, true);
  await mark(1, true);
  await mark(2, false);
  await mark(3, true);
  await mark(4, false);
  if (!(await page.locator('#check-button').isVisible())) {
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-play-title');
    await page.locator('#mistake-check-toggle').check();
    await page.getByRole('button', { name: 'Done' }).click();
  }
  await page.locator('#check-button').click();
  await expect(page.locator('#check-message')).toContainText('Oops! There are several problems here.');
  await expect(page.locator('#check-show-button')).toBeHidden();
  const wrong = page.locator('.cell.is-mistake');
  await expect(wrong).toHaveCount(2);
  for (const index of [2, 4]) await expect(cell(index)).toHaveClass(/is-one-of-many/);
  const room = await page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    return { inside: box('#check-ways').right <= box('#check-status').right && box('#check-message').right <= box('#check-ways').left, bar: box('.toolbar').bottom <= window.innerHeight, page: document.documentElement.scrollWidth <= window.innerWidth };
  });
  expect(room).toEqual({ inside: true, bar: true, page: true });

  await page.getByRole('button', { name: way, exact: true }).click();
  await expect(page.locator('#check-status')).toBeHidden();
  await expect(wrong).toHaveCount(0);
  await expect(page.locator(way === 'Roll back' ? '.hint-paw' : '.big-paw')).toBeVisible();
  // The board waits for the cat.
  await expect(page.locator('#undo-button')).toBeDisabled();
  await expect(page.locator('#undo-button')).toBeEnabled({ timeout: 10_000 });
  await expect(page.locator('.hint-paw, .big-paw')).toHaveCount(0);
  for (const index of [0, 1]) await expect(cell(index)).toHaveClass(look(index));
  for (const index of [2, 4]) await expect(cell(index)).toHaveClass(/is-unknown/);
  if (way === 'Roll back') {
    await expect(cell(3)).toHaveClass(/is-unknown/);
    // Where the first mistake was is red for a moment.
    await expect(page.locator('.cell.was-mistake')).toHaveCount(1);
    await expect(cell(2)).toHaveClass(/was-mistake/);
    await expect(page.locator('.cell.was-mistake')).toHaveCount(0);
    await expect(page.locator('#redo-button')).toBeEnabled();
  } else {
    await expect(cell(3)).toHaveClass(look(3));
    // One undo has them all back.
    await page.locator('#undo-button').click();
    for (const index of [2, 4]) await expect(cell(index)).not.toHaveClass(/is-unknown/);
  }
});

test('a press ends Roll back and Fix tiles here at once, with all of it done and no tile marked', async ({ page }) => {
  await openGame(page);
  const { solution } = await readPuzzle(page);
  const cell = (index: number) => page.locator(`.cell[data-index="${index}"]`);
  if (!(await page.locator('#check-button').isVisible())) {
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-play-title');
    await page.locator('#mistake-check-toggle').check();
    await page.getByRole('button', { name: 'Done' }).click();
  }
  for (const id of ['check-back-button', 'check-fix-button']) {
    for (let index = 0; index < 8; index += 1) {
      await cell(index).focus();
      await page.keyboard.press(solution[index] === 1 ? 'c' : 'f');
    }
    await page.locator('#check-button').click();
    await page.locator(`#${id}`).click();
    await expect(page.locator('.hint-paw, .big-paw')).toBeVisible();
    await cell(20).click();
    await expect(page.locator('.hint-paw, .big-paw')).toHaveCount(0);
    await expect(page.locator('.cell.is-filled, .cell.is-clear')).toHaveCount(0);
  }
});

test('a wrong last mark put right by Show me wins the board', async ({ page }) => {
  await openGame(page);
  const solution = await page.evaluate(
    () => (JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).puzzle as { solution: number[] }).solution,
  );
  // Everything right but one square, which is the other way round.
  await page.evaluate(() => {
    const key = 'mosaic-plus-game-v1';
    const saved = JSON.parse(localStorage.getItem(key)!);
    saved.cells = (saved.puzzle.solution as number[]).map((value) => (value === 1 ? 1 : 2));
    const last = (saved.puzzle.clues as number[]).findIndex((clue) => clue >= 0);
    saved.cells[last] = saved.cells[last] === 1 ? 2 : 1;
    sessionStorage.setItem('almost', JSON.stringify(saved));
  });
  await page.addInitScript(() => {
    const almost = sessionStorage.getItem('almost');
    if (almost) localStorage.setItem('mosaic-plus-game-v1', almost);
  });
  await page.reload();
  await expect(page.locator('.cell')).toHaveCount(solution.length, { timeout: 30_000 });
  if (!(await page.locator('#check-button').isVisible())) {
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-play-title');
    await page.locator('#mistake-check-toggle').check();
    await page.getByRole('button', { name: 'Done' }).click();
  }
  await page.locator('#check-button').click();
  await expect(page.locator('#check-message')).toContainText('shows why');
  await page.locator('#check-show-button').click();
  await expect(page.locator('#win-dialog')).toBeVisible({ timeout: 20_000 });
});

test('the animation menu has one Seasonal, which plays the holidays checked under themes and changes nothing else', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  await expect(page.locator('#shuffle-effect optgroup')).toHaveCount(0);
  await expect(page.locator('#shuffle-effect option[value="season"]')).toHaveText('Seasonal');
  // A win is always random (owner, 2027-01-01).
  await expect(page.locator('#win-effect')).toHaveCount(0);
  await page.locator('#season-winter-2026-toggle').click();
  for (const id of NOT_CHRISTMAS) await page.locator(`#holiday-${id}-toggle`).click();
  await page.locator('#shuffle-effect').selectOption('season');
  await choosePlay(page, 'win', 'stamp');
  // The music and the everyday animations stay as they were.
  await expect(page.locator('#standard-too-toggle')).toBeChecked();
  await expect(page.locator('#shuffle-effect')).toBeEnabled();
  await page.locator('#settings-dialog [data-close]').first().click();
  // A roll that brings an everyday animation with any other choice.
  await page.evaluate(() => { Math.random = () => 0.6; });
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#paw-shuffle-layer .sleigh').first()).toBeAttached({ timeout: 15_000 });
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  await expect(page.locator('#shuffle-effect')).toHaveValue('season');
});

test('daily mosaic opens a dated 10 by 16 board', async ({ page }) => {
  await openGame(page);
  await openPuzzleSize(page);
  await expect(page.locator('#daily-date')).not.toBeEmpty();
  // The daily is a choice like the others: nothing starts before Start puzzle (owner, 2026-12-25).
  const dailyChoice = page.locator('#daily-choice');
  const before = await readPuzzle(page);
  await expect(dailyChoice).not.toBeChecked();
  await expect(page.locator('#daily-card')).toHaveClass(/is-set-aside/);
  await page.locator('#daily-card').click();
  await expect(dailyChoice).toBeChecked();
  await expect(page.locator('#daily-card')).not.toHaveClass(/is-set-aside/);
  await expect(page.locator('#size-field')).toHaveClass(/is-set-aside/);
  await expect(page.locator('#level-field')).toHaveClass(/is-set-aside/);
  await expect(page.locator('#difficulty-dialog input[type="radio"]:checked')).toHaveCount(1);
  await expect(page.locator('#difficulty-note')).toHaveText('Daily mosaic: a 10 × 16 board.');
  // A difficulty takes the pick back, with the size it had.
  await page.locator('[data-taf-level="thoughtful"]').click();
  await expect(dailyChoice).not.toBeChecked();
  await expect(page.locator('#daily-card')).toHaveClass(/is-set-aside/);
  await expect(page.locator('#size-field')).not.toHaveClass(/is-set-aside/);
  await expect(page.locator('[data-difficulty="large"]')).toBeChecked();
  await page.locator('#daily-card').click();
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  expect((await readPuzzle(page)).seed).toBe(before.seed);
  await page.locator('#start-puzzle-button').click();
  await expect(page.locator('#difficulty-dialog')).toBeHidden();
  await expect(page.locator('#difficulty-label')).toHaveText('Daily · 10×16', {
    timeout: 60_000,
  });
  await expect(page.locator('.cell')).toHaveCount(160);
  const daily = await readPuzzle(page);
  expect(daily.daily).toBeTruthy();
  // New puzzle leaves daily mode, back to the board before it (10 by 16 here), no daily label.
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#difficulty-label')).not.toContainText('Daily', { timeout: 30_000 });
  await expect(page.locator('.cell')).toHaveCount(160);
  await openPuzzleSize(page);
  await expect(dailyChoice).not.toBeChecked();
  await page.locator('#daily-card').click();
  await page.locator('#start-puzzle-button').click();
  await expect(page.locator('#difficulty-label')).toHaveText('Daily · 10×16', { timeout: 60_000 });
  const dailyAgain = await readPuzzle(page);
  expect(dailyAgain.seed).toBe(daily.seed);
  expect(dailyAgain.clues).toEqual(daily.clues);
  expect(dailyAgain.solution).toEqual(daily.solution);
  await page.locator('.cell[data-index="0"]').click();
  await openPuzzleSize(page);
  await expect(dailyChoice).toBeChecked();
  await page.locator('#start-puzzle-button').click();
  await expect(page.locator('#confirm-dialog')).toBeVisible();
  await page.locator('#confirm-cancel').click();
});

test('New puzzle after the daily, also from its win sheet, uses the size and level in the settings', async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page);
  await openPuzzleSize(page);
  await page.locator('[data-difficulty="small"]').click();
  await page.locator('[data-taf-level="thoughtful"]').click();
  await page.locator('#start-puzzle-button').click();
  const label = page.locator('#difficulty-label');
  await expect(label).toHaveText('Small · Thoughtful', { timeout: 30_000 });
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });

  // Opening the daily twice must not change the saved size and level.
  for (let time = 0; time < 2; time += 1) {
    await page.locator('#daily-header-button').click();
    await expect(label).toHaveText('Daily · 10×16', { timeout: 60_000 });
    await expect(page.locator('#level-tag')).toHaveText('Daily');
    await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });
  }
  // The app may be closed and opened again in between.
  await page.reload();
  await expect(label).toHaveText('Daily · 10×16');
  await page.locator('#new-puzzle-button').click();
  await expect(label).toHaveText('Small · Thoughtful', { timeout: 30_000 });
  await expect(page.locator('.cell')).toHaveCount(60);
  await expect(page.locator('#level-tag')).toHaveText('Thoughtful');
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });

  // New puzzle on the daily's win sheet does the same.
  await page.locator('#daily-header-button').click();
  await expect(label).toHaveText('Daily · 10×16', { timeout: 60_000 });
  await solveBoard(page);
  await page.locator('#win-new-game-button').click();
  await expect(label).toHaveText('Small · Thoughtful', { timeout: 30_000 });
  await expect(page.locator('.cell')).toHaveCount(60);
  await expect(page.locator('#level-tag')).toHaveText('Thoughtful');
});

test('a board an older version made with no level does not come back after the daily', async ({ page }) => {
  await openGame(page);
  await openPuzzleSize(page);
  await page.locator('[data-difficulty="small"]').click();
  await page.locator('[data-taf-level="thoughtful"]').click();
  await page.locator('#start-puzzle-button').click();
  const label = page.locator('#difficulty-label');
  await expect(label).toHaveText('Small · Thoughtful', { timeout: 30_000 });
  await page.locator('#daily-header-button').click();
  await expect(label).toHaveText('Daily · 10×16', { timeout: 60_000 });
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });

  // The older version made a board of the daily's size with no level: the saved daily without its name.
  await page.addInitScript(() => {
    if (sessionStorage.getItem('old-board')) return;
    sessionStorage.setItem('old-board', '1');
    const saved = JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!);
    delete saved.puzzle.daily;
    localStorage.setItem('mosaic-plus-game-v1', JSON.stringify(saved));
  });
  await page.reload();
  await expect(label).toContainText('clues');
  await page.locator('#daily-header-button').click();
  await expect(label).toHaveText('Daily · 10×16', { timeout: 60_000 });
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });
  await page.locator('#new-puzzle-button').click();
  await expect(label).toHaveText('Small · Thoughtful', { timeout: 30_000 });
  await expect(page.locator('#level-tag')).toHaveText('Thoughtful');
});

test('what opens the puzzle menu says Choose puzzle, and what starts a board says New puzzle', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('#difficulty-title')).toHaveText('Choose puzzle');
  await expect(page.locator('#menu-puzzle-button')).toHaveText('Choose puzzle');
  await expect(page.locator('#settings-puzzle-button')).toHaveText('Choose puzzle');
  await expect(page.locator('#difficulty-button')).toContainText('Choose puzzle');
  await expect(page.locator('#new-puzzle-button')).toHaveText('New puzzle');
  // Only the puzzle menu itself says Start puzzle.
  await expect(page.locator('#start-puzzle-button')).toHaveText('Start puzzle');
  await page.locator('.cell[data-index="0"]').click();
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#confirm-ok')).toHaveText('New puzzle');
});

test('the first board is a random 10 by 16 hexadecimal board', async ({ page }) => {
  await openGame(page);
  const puzzle = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    return raw ? JSON.parse(raw).puzzle : null;
  });
  expect(puzzle).not.toBeNull();
  expect(puzzle.width).toBe(10);
  expect(puzzle.height).toBe(16);
  expect(puzzle.difficulty).toBe('large');
  const filled = (puzzle.solution as number[]).filter((value) => value === 1).length;
  expect(filled / 160).toBeGreaterThanOrEqual(0.3);
  expect(filled / 160).toBeLessThanOrEqual(0.7);
  // A level board is placed by its step mix, not by a clue share.
  expect(puzzle.tafLevel).toBe('relaxing');
  expect(puzzle.seedText).toMatch(/^10x16#[0-9a-f]{30}$/);
});

test('the bookmark icon starts as the ribbon and can change to a star or flag', async ({
  page,
}) => {
  await openGame(page);
  const icon = page.locator('#bookmark-button .bookmark-icon svg');
  await expect(icon).toHaveCount(1);
  await expect(icon).toBeVisible();
  await expect(icon).toHaveAttribute('viewBox', '0 0 24 24');

  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  const select = page.locator('#bookmark-icon');
  await expect(select).toHaveValue('bookmark');
  await expect(
    page.locator('#bookmark-icon option[value="bookmark"]'),
    'the ribbon option is named Ribbon',
  ).toHaveText('Ribbon');
  await select.selectOption('star');
  await expect(select).toHaveValue('star');
  await select.selectOption('flag');
  await expect(icon).toHaveAttribute('viewBox', '0 0 512 512');
  await expect(icon.locator('> path')).toHaveAttribute('fill', 'currentColor');
  await select.selectOption('bookmark');
  await expect(select).toHaveValue('bookmark');
  await expect(icon).toHaveAttribute('viewBox', '0 0 24 24');
  await expect(icon.locator('> path')).toHaveAttribute('fill', 'currentColor');
});

test('the bookmark is as tall as the Undo and Redo buttons, whichever picture it has', async ({ page }) => {
  await openGame(page);
  const bounds = (selector: string) =>
    page.locator(selector).evaluate((element) => {
      const { top, bottom, left, right } = element.getBoundingClientRect();
      return { top, bottom, left, right };
    });
  for (const picture of ['bookmark', 'star', 'flag']) {
    await page.locator('#bookmark-icon').evaluate((select: HTMLSelectElement, value) => {
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }, picture);
    const undo = await bounds('#undo-button');
    const redo = await bounds('#redo-button');
    const shape = await bounds('#bookmark-button .bookmark-icon svg > path');
    expect(Math.abs(shape.top - undo.top), `${picture} top`).toBeLessThan(1.5);
    expect(Math.abs(shape.bottom - undo.bottom), `${picture} bottom`).toBeLessThan(1.5);
    expect(shape.left, `${picture} clear of Undo`).toBeGreaterThan(undo.right);
    expect(shape.right, `${picture} clear of Redo`).toBeLessThan(redo.left);
  }
});

test('every way of pressing the bookmark asks to start over or set it, and to go to it once it is set', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  const button = page.locator('#bookmark-button');
  const dialog = page.locator('#bookmark-dialog');
  await expect(button).toHaveAttribute('data-position', 'none');
  await page.locator('.cell[data-index="1"]').click();
  await expect(button).toHaveAttribute('data-position', 'none');
  await button.click();
  await expect(dialog.getByRole('button')).toHaveText(['Start Over', 'Set Bookmark', 'Cancel']);
  await dialog.getByRole('button', { name: 'Set Bookmark' }).click();
  await expect(button).toHaveAttribute('data-position', 'at');
  await button.click();
  await expect(page.locator('#bookmark-go')).toBeDisabled();
  await dialog.getByRole('button', { name: 'Cancel' }).click();

  await page.locator('.cell[data-index="0"]').click();
  await expect(button).toHaveAttribute('data-position', 'past');
  const presses: Array<() => Promise<void>> = [
    () => button.click(),
    () => button.click({ button: 'right' }),
    async () => {
      const box = (await button.boundingBox())!;
      await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
    },
    async () => {
      await page.locator('.cell[data-index="0"]').focus();
      await page.keyboard.press('b');
    },
    async () => {
      await button.dispatchEvent('pointerdown', { pointerType: 'touch' });
      await page.waitForTimeout(700);
    },
  ];
  for (const [index, press] of presses.entries()) {
    await press();
    await expect(dialog, `press ${index}`).toBeVisible();
    await expect(dialog.getByRole('button')).toHaveText(['Start Over', 'Go to Bookmark', 'Set New Bookmark', 'Cancel']);
    await expect(page.locator('#bookmark-go')).toBeEnabled();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await expect(button).toHaveAttribute('data-position', 'past');
  }

  await button.click();
  await page.locator('#bookmark-go').click();
  await expect(button).toHaveAttribute('data-position', 'at');
  await expect(page.locator('.cell.is-unknown')).toHaveCount(159);

  // Start Over: the same board, empty, with no bookmark and nothing to undo.
  const clues = () => page.locator('.cell .cell-clue').allTextContents();
  const before = await clues();
  await button.click();
  await dialog.getByRole('button', { name: 'Start Over' }).click();
  await expect(dialog).toBeHidden();
  const sure = page.locator('#confirm-dialog');
  await expect(sure).toContainText('Are you sure?');
  await sure.getByRole('button', { name: 'Keep playing' }).click();
  await expect(page.locator('.cell.is-unknown')).toHaveCount(159);
  await button.click();
  await dialog.getByRole('button', { name: 'Start Over' }).click();
  await sure.getByRole('button', { name: 'Start Over' }).click();
  await expect(page.locator('.cell.is-unknown')).toHaveCount(160);
  await expect(button).toHaveAttribute('data-position', 'none');
  await expect(page.locator('#undo-button')).toBeDisabled();
  expect(await clues()).toEqual(before);
});

test('the bookmark turns gray when Undo goes back before it', async ({
  page,
}) => {
  await openGame(page);
  const button = page.locator('#bookmark-button');
  const iconColor = () =>
    page
      .locator('#bookmark-button .bookmark-icon')
      .evaluate((icon) => {
        // Either rgb(r, g, b) in 0-255 or color(srgb r g b) in 0-1: give 0-255.
        const color = getComputedStyle(icon).color;
        const parts = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        return color.startsWith('color(') ? parts.map((part) => part * 255) : parts;
      });
  await page.locator('.cell[data-index="0"]').click();
  await page.locator('.cell[data-index="1"]').click();
  await button.click();
  await page.locator('#bookmark-set').click();
  await expect(button).toHaveAttribute('data-position', 'at');

  await page.locator('#undo-button').click();
  await expect(button).toHaveAttribute('data-position', 'before');
  await page.waitForTimeout(300);
  const [red, green, blue] = await iconColor();
  expect(Math.max(red!, green!, blue!) - Math.min(red!, green!, blue!)).toBeLessThan(40);

  await page.locator('#redo-button').click();
  await expect(button).toHaveAttribute('data-position', 'at');
});

for (const [season, holiday, place, rolls, caption] of [
  ['fall', 'fall', 2, 6, 'gust of wind'],
  ['spring-2027', 'hanami', 2, 3, 'Blossom is drifting'],
] as const) {
  // What takes turns with the holiday's own two: first the winds of its own, the leaves and the petals (owner, 2027-01-02).
  test(`the leaf gust plays with ${holiday} alone`, async ({ page }) => {
    await openGame(page);
    await page.evaluate(([id, on, off]) => {
      const key = 'mosaic-plus-settings-v1';
      const saved = JSON.parse(localStorage.getItem(key) ?? '{}');
      localStorage.setItem(key, JSON.stringify({ ...saved, seasons: [{ id, on: [on], off }], standardToo: false, shuffleEffect: 'random', sceneCaptions: true }));
    }, [season, holiday, SEASONS.find(({ id }) => id === season)!.holidays.map(({ id }) => id).filter((id) => id !== holiday)] as const);
    await page.reload();
    await expect(page.locator('.cell').first()).toBeVisible();
    await expect.poll(() => page.evaluate((id) => performance.getEntriesByType('resource').some(({ name }) => name.includes(`season-${id}-`) && name.endsWith('.js')), season), { timeout: 15_000 }).toBe(true);
    await page.waitForTimeout(500);
    await page.evaluate((roll) => {
      const real = Math.random;
      Math.random = () => roll;
      const layer = document.querySelector('#paw-shuffle-layer')!;
      new MutationObserver((_, watcher) => { if (layer.hasAttribute('data-variant')) { watcher.disconnect(); Math.random = real; } }).observe(layer, { attributes: true });
    }, (place + 0.5) / rolls);
    await page.locator('#new-puzzle-button').click();
    const layer = page.locator('#paw-shuffle-layer');
    await expect(layer).toBeVisible({ timeout: 15_000 });
    expect(await layer.locator('.gust-leaf').count()).toBeGreaterThanOrEqual(8);
    await expect(layer.locator('.gust-streak')).toHaveCount(3);
    await expect(page.locator('#scene-caption')).toContainText(caption);
    await expect(layer).toBeHidden({ timeout: 10_000 });
  });
}

test('the rubber stamp lands on the win', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await choosePlay(page, 'win', 'stamp');
  await page.getByRole('button', { name: 'Done' }).click();

  await pinWin(page, 'stamp', 'solved');
  await solveBoard(page);
  await expect(page.locator('.stamp-mark')).toHaveCount(1);
  await expect(page.locator('.stamp-mark .stamp-word')).toHaveText('Solved');
  // It stays up to be read, and fades only after that.
  const stamp = await page.locator('.stamp-mark').evaluate((mark) => {
    const [press] = mark.getAnimations();
    press!.pause();
    press!.currentTime = 4200;
    const style = getComputedStyle(mark);
    return { opacity: Number(style.opacity), color: style.color, background: style.backgroundColor };
  });
  expect(stamp.opacity).toBe(1);
  // Ink for the rings and the letters, and the board shows through the rest.
  expect(stamp.color).not.toBe('rgb(255, 255, 255)');
  expect(stamp.background).toBe('rgba(0, 0, 0, 0)');
});

test('the fish tank swims fish and bubbles across the board', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'fish');
  // The scene is described only with Describe animations on.
  await openSettingsSection(page, 'settings-access-title');
  await page.locator('#scene-captions-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();

  await pinShuffle(page, 'fish', 'staggered');
  await page.locator('#new-puzzle-button').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toBeVisible({ timeout: 15_000 });
  expect(await layer.locator('.tank-fish').count()).toBeGreaterThanOrEqual(4);
  expect(await layer.locator('.tank-bubble').count()).toBeGreaterThanOrEqual(8);
  await expect(page.locator('#scene-caption')).toContainText('Fish are swimming');
  await expect(layer).toBeHidden({ timeout: 15_000 });
});

test('the crabs eat the numbers and a wave ends the new-puzzle scene', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'crab');
  // The scene is described only with Describe animations on.
  await openSettingsSection(page, 'settings-access-title');
  await page.locator('#scene-captions-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();

  const layer = page.locator('#paw-shuffle-layer');
  // The crabs may happen on tiles without a number only: then another round.
  test.setTimeout(150_000);
  for (let round = 0; round < 7; round += 1) {
    await expect(layer).toBeHidden({ timeout: 20_000 });
    await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 20_000 });
    // No variant comes twice in a row, so another one goes between two tries with the pair.
    const between = round % 2 === 1;
    if (between) await pinShuffle(page, 'crab', 'grumpy', 'pair');
    else await pinShuffle(page, 'crab', 'pair', round > 0 ? 'grumpy' : undefined);
    await page.locator('#new-puzzle-button').click();
    await expect(layer).toBeVisible({ timeout: 15_000 });
    if (!between && (await layer.locator('.crab-crumb').count()) > 0) break;
  }
  await expect(layer).toBeVisible({ timeout: 15_000 });
  await expect(layer.locator('.crab.is-grumpy img:not(.mood-face img)')).toHaveCount(1);
  await expect(layer.locator('.crab.is-pearl img:not(.mood-face img)')).toHaveCount(1);
  await expect(page.locator('#scene-caption')).toContainText('crab');
  expect(await layer.locator('.crab-crumb').count()).toBeGreaterThanOrEqual(1);
  expect(await layer.locator('.crab-discard').count()).toBeGreaterThanOrEqual(1);
  await expect(layer.locator('.crab-wave')).toHaveCount(1);
  await expect(layer).toBeHidden({ timeout: 15_000 });
});

test('the robot arm drives in, picks up tiles and stacks a neat pile', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'robot');
  // The scene is described only with Describe animations on.
  await openSettingsSection(page, 'settings-access-title');
  await page.locator('#scene-captions-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();

  await pinShuffle(page, 'robot', 'stack');
  await page.locator('#new-puzzle-button').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toBeVisible({ timeout: 15_000 });
  await expect(layer.locator('.robot-rig')).toHaveCount(1);
  await expect(layer.locator('.robot-base-svg')).toHaveCount(1);
  await expect(layer.locator('.robot-upper')).toHaveCount(1);
  await expect(layer.locator('.robot-fore')).toHaveCount(1);
  await expect(layer.locator('.robot-jaw')).toHaveCount(2);
  await expect(layer.locator('.robot-picked-tile')).toHaveCount(3);
  await expect(page.locator('#scene-caption')).toContainText('neat pile');
  await expect(layer).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('.robot-rig')).toHaveCount(0);
  await expect(page.locator('.robot-picked-tile')).toHaveCount(0);
  await expect(page.locator('.cell')).toHaveCount(160);
});

test('a saved choice of the picture reveal plays something else on an ordinary board', async ({ page }) => {
  await openGame(page);
  // A setting saved by an older version is passed over.
  await page.evaluate(() => {
    const key = 'mosaic-plus-settings-v1';
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}');
    localStorage.setItem(key, JSON.stringify({ ...saved, winEffect: 'reveal', seasons: [] }));
  });
  await openGame(page);
  await solveBoard(page);
  await expect(page.locator('#celebration-layer')).not.toHaveAttribute('data-effect', 'reveal');
  await expect(page.locator('.reveal-print')).toHaveCount(0);
});

test('a pack win plays the picture reveal three times as long, then opens the win sheet', { tag: '@realtime' }, async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page);
  const rates = () =>
    page.locator('#celebration-layer').evaluate((layer) =>
      Array.from(new Set(layer.getAnimations({ subtree: true }).map((animation) => animation.playbackRate.toFixed(3)))),
    );

  // A pack picture: the reveal, whatever the setting says, at one third of the speed, so three times as long.
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'win', 'confetti');
  await page.getByRole('button', { name: 'Done' }).click();
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await choosePack(page, 'nature');
  await page.locator('#pack-next').click();
  await expect(page.locator('#level-tag')).toHaveText('Nature · 1', { timeout: 15_000 });
  await pinWin(page, 'reveal', 'develop');
  await solveBoard(page, { waitForSheet: false });
  await expect(page.locator('#celebration-layer')).toHaveAttribute('data-effect', 'reveal');
  await expect(page.locator('.reveal-print')).toBeVisible();
  await expect(page.locator('.reveal-name')).not.toBeEmpty();
  await expect.poll(rates).toEqual(['0.333']);
  // The win sheet waits for the reveal to finish.
  await page.waitForTimeout(3000);
  await expect(page.locator('#win-dialog')).not.toHaveAttribute('open');
  await expect(page.locator('#win-dialog')).toHaveAttribute('open', '', { timeout: 20_000 });
  await expect(page.locator('.reveal-print')).toHaveCount(0);
  await expect(page.locator('#win-dialog #celebration-layer')).toHaveCount(1);
});

test('rising balloons float past the board at a win', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'win', 'balloons');
  await page.getByRole('button', { name: 'Done' }).click();

  await pinWin(page, 'balloons', 'bunch');
  await solveBoard(page);
  expect(await page.locator('.balloon').count()).toBeGreaterThanOrEqual(10);
  await expect(page.locator('.balloon .balloon-skin').first()).toHaveCount(1);
  await expect(page.locator('.balloon .balloon-string').first()).toHaveCount(1);
  // A pinned win has no cat on the sheet.
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#celebration-layer .sheet-cat')).toHaveCount(0);
});

test('a cat pinned with window.mowzerCat comes to the balloons, and is gone by the end', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'win', 'balloons');
  await page.getByRole('button', { name: 'Done' }).click();

  await pinWin(page, 'balloons', 'big-and-small');
  await pinCat(page, { temper: 'wild', coat: 3, breaks: true });
  await solveBoard(page);
  await expect(page.locator('#win-dialog')).toBeVisible();
  // One cat, drawn in each of its poses, on the top edge of the win sheet.
  await expect(page.locator('#celebration-layer .sheet-cat.is-side')).toHaveCount(1);
  // It leaves nothing behind.
  await expect(page.locator('#celebration-layer .sheet-cat')).toHaveCount(0, { timeout: 15000 });
});

test('window.mowzerCat with parade brings the parade of coats to a win that finishes no pack', async ({ page }) => {
  await openGame(page);
  // No visiting cat, only the parade.
  await pinCat(page, { comes: false, parade: true });
  await solveBoard(page);
  await expect(page.locator('#win-dialog')).toBeVisible();
  await expect(page.locator('#celebration-layer .parade-cat.is-side')).toHaveCount(9);
  await expect(page.locator('#celebration-layer .sheet-cat:not(.parade-cat)')).toHaveCount(0);
});

test('the stats page is always in the menu and shows the streak calendar', async ({ page }) => {
  await openGame(page);
  await clickMenuItem(page, 'stats-button');
  await expect(page.locator('#stats-dialog')).toBeVisible();
  await expect(page.locator('#stats-summary .stats-tile')).toHaveCount(4);
  await expect(page.locator('#stats-calendar .streak-day')).toHaveCount(35);
  await expect(page.locator('#stats-calendar .streak-day.is-today')).toHaveCount(1);
  await page.locator('#stats-dialog [data-close="stats-dialog"]').last().click();

  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-extras-title');
  await expect(page.locator('#stats-toggle')).toHaveCount(0);
});

test('clue colours are no longer offered', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('html')).not.toHaveClass(/clue-colors/);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-access-title');
  await expect(page.locator('#clue-colors-toggle')).toHaveCount(0);
});

test('the timer shows while playing exactly when High scores are on', async ({ page }) => {
  await openGame(page);
  await page.locator('.cell[data-index="0"]').click();
  await expect(page.locator('#game-timer')).toBeHidden();

  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await expect(page.locator('#hide-timer-toggle')).toHaveCount(0);
  await page.locator('#high-scores-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#game-timer')).toBeVisible();

  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.locator('#high-scores-toggle').uncheck();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#game-timer')).toBeHidden();
});

test('puzzle packs hide their pictures, play in order and reveal each one when solved', async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page);
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await expect(page.locator('#packs-dialog')).toBeVisible();
  // The tests start with the holiday theme off: only the everyday packs show.
  await expect(page.locator('#pack-list [data-pack]')).toHaveCount(11);
  await expect(page.locator('#pack-list [data-pack="christmas"]')).toHaveCount(0);
  await choosePack(page, 'nature');
  await expect(page.locator('#pack-title')).toHaveText('Nature');
  const tiles = page.locator('#pack-pictures .pack-picture');
  await expect(tiles).toHaveCount(12);

  // Nothing names or draws a picture before it is solved: not the text, not the labels.
  const names: string[] = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('#pack-pictures [data-picture]'), (tile) => tile.dataset.picture ?? ''),
  );
  const shown = await page.locator('#pack-pictures').evaluate((element) =>
    [element.textContent ?? '', ...Array.from(element.querySelectorAll('[aria-label]'), (e) => e.getAttribute('aria-label') ?? '')].join(' ').toLowerCase(),
  );
  for (const id of names) expect(shown).not.toContain(id.replace(/-/g, ' '));
  await expect(page.locator('#pack-pictures .pack-mark-tile')).toHaveCount(0);
  await expect(tiles.first()).toHaveAttribute('aria-label', 'Puzzle 1, not solved. Start it.');

  await expect(page.locator('#pack-next')).toHaveText('Play puzzle 1');
  await page.locator('#pack-next').click();
  await expect(page.locator('.cell')).toHaveCount(160, { timeout: 15_000 });
  await expect(page.locator('#level-tag')).toHaveText('Nature · 1');
  await expect(page.locator('#new-puzzle-button')).toHaveText('Next puzzle');

  await solveBoard(page);
  await expect(page.locator('#win-detail')).toContainText('It was a');
  await expect(page.locator('#win-new-game-button')).toHaveText('Next puzzle');
  await page.locator('#win-new-game-button').click();
  await expect(page.locator('#level-tag')).toHaveText('Nature · 2', { timeout: 15_000 });

  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await choosePack(page, 'nature');
  await expect(tiles.first()).toHaveAttribute('data-solved', 'true');
  await expect(tiles.first().locator('.pack-mark-tile').first()).toBeAttached();
  await expect(page.locator('#pack-progress')).toHaveText('1 of 12 solved.');
  await expect(page.locator('#pack-next')).toHaveText('Play puzzle 2');
});

test('the menu: Restart first, gray until a board is partly played, Share above Credits, Hide top bar with a box', async ({ page }) => {
  await openGame(page);
  await page.locator('#menu-button').click();
  await expect(page.locator('#restart-puzzle-button')).toBeVisible();
  await expect(page.locator('#restart-puzzle-button')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('#app-menu #tour-button')).toHaveCount(0);
  const order = await page.locator('#app-menu .menu-item').evaluateAll((items) => items.map((item) => item.id));
  expect(order.indexOf('share-button')).toBe(order.indexOf('credits-button') - 1);
  await expect(page.locator('#collapse-header-button .menu-check')).toBeVisible();
  await expect(page.locator('#collapse-header-button')).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Escape');

  await takeHint(page);
  await page.locator('#menu-button').click();
  await expect(page.locator('#restart-puzzle-button')).toHaveAttribute('aria-disabled', 'false');
  const first = await page.locator('#app-menu .menu-item:not([hidden])').first().getAttribute('id');
  expect(first).toBe('restart-puzzle-button');
});

test('the packs of the season show first while it is on', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  await page.locator('#season-winter-2026-toggle').click();
  await page.keyboard.press('Escape');
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await expect(page.locator('#pack-list [data-pack]')).toHaveCount(11 + WINTER.length);
  await expect(page.locator('#pack-list [data-pack]').first()).toHaveAttribute('data-pack', 'winter');
  await expect(page.locator('#pack-title')).toHaveText('Winter');
  // The season's title must not look like a second Winter pack.
  await expect(page.locator('#pack-list .pack-heading')).toHaveText(['Winter holidays', 'All-year packs']);

  // On a phone the packs are a drop-down in the same groups, with nothing to scroll sideways.
  await page.setViewportSize({ width: 375, height: 812 });
  const select = page.getByLabel('Pack', { exact: true });
  await expect(select).toBeVisible();
  await expect(page.locator('#pack-list')).toBeHidden();
  expect(await select.locator('optgroup').evaluateAll((groups) => groups.map((group) => (group as HTMLOptGroupElement).label))).toEqual([
    'Winter holidays',
    'All-year packs',
  ]);
  await expect(select.locator('option')).toHaveCount(11 + WINTER.length);
  await expect(select).toHaveValue('winter');
  await select.selectOption('lucia');
  await expect(page.locator('#pack-title')).toHaveText('Saint Lucia’s Day');
  await expect(page.locator('#pack-pictures .pack-picture')).toHaveCount(8);
  // Back on a wide screen the list shows the same pack.
  await page.setViewportSize({ width: 1280, height: 960 });
  await expect(page.locator('#pack-list [data-pack="lucia"]')).toHaveAttribute('aria-pressed', 'true');
});

test('a Christmas pack win plays the picture reveal slowly, then the holiday win at normal speed', async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page);
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  await page.locator('#season-winter-2026-toggle').click();
  await page.keyboard.press('Escape');
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await choosePack(page, 'christmas');
  await page.locator('#pack-next').click();
  await expect(page.locator('#level-tag')).toHaveText('Christmas · 1', { timeout: 15_000 });
  const rates = () =>
    page.locator('#celebration-layer').evaluate((layer) =>
      Array.from(new Set(layer.getAnimations({ subtree: true }).map((animation) => animation.playbackRate.toFixed(3)))),
    );
  await pinWin(page, 'reveal', 'develop');
  await solveBoard(page, { waitForSheet: false });
  // First the reveal alone, slowly, with the win sheet shut.
  await expect(page.locator('#celebration-layer')).toHaveAttribute('data-effect', 'reveal');
  await expect(page.locator('#celebration-layer .reveal-print')).toHaveCount(1);
  await expect.poll(rates).toEqual(['0.333']);
  expect(await page.locator('#celebration-layer .sleigh').count()).toBe(0);
  await expect(page.locator('#win-dialog')).not.toHaveAttribute('open');
  await pinWin(page, 'holiday', 'there-and-back');
  // Then the holiday win at full speed, and the sheet.
  await expect(page.locator('#celebration-layer')).toHaveAttribute('data-effect', 'holiday', { timeout: 20_000 });
  await expect(page.locator('#win-dialog')).toHaveAttribute('open', '');
  await expect(page.locator('#celebration-layer .reveal-print')).toHaveCount(0);
  expect(await page.locator('#celebration-layer .sleigh').count()).toBeGreaterThan(0);
  expect(await rates()).toEqual(['1.000']);
});

test('the last unsolved picture in a pack turns Next puzzle back into New puzzle', async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page);
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await choosePack(page, 'nature');
  const ids: string[] = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('#pack-pictures [data-picture]'), (tile) => tile.dataset.picture ?? ''),
  );
  // Eleven of Nature solved already: only its first picture is left.
  await page.evaluate((rest) => {
    localStorage.setItem('mosaic-plus-pack-progress-v2', JSON.stringify(rest.map((id) => `nature/${id}`)));
  }, ids.slice(1));
  await choosePack(page, 'nature');
  await choosePack(page, 'nature');
  await expect(page.locator('#pack-progress')).toHaveText('11 of 12 solved.');
  await page.locator('#pack-next').click();
  await expect(page.locator('#level-tag')).toHaveText('Nature · 1', { timeout: 15_000 });
  await expect(page.locator('#new-puzzle-button')).toHaveText('Next puzzle');

  await solveBoard(page);
  await expect(page.locator('#win-new-game-button')).toHaveText('New puzzle');
  // The finished pack: its notice and the ways on, beside the usual buttons.
  await expect(page.locator('#win-dialog')).toHaveAttribute('open', '', { timeout: 20_000 });
  await expect(page.locator('#win-pack-done')).toHaveText('Nature pack complete!');
  // And the parade: a cat in each of the nine coats, on the sheet's layer.
  await expect(page.locator('#celebration-layer .parade-cat.is-side')).toHaveCount(9);
  await expect(page.locator('#win-other-pack-button')).toBeVisible();
  await expect(page.locator('#win-pack-again-button')).toBeVisible();
  await expect(page.locator('#win-choose-layout-button')).toBeVisible();
  await expect(page.locator('#play-again-button')).toBeVisible();

  // Select another pack opens the packs.
  await page.locator('#win-other-pack-button').click();
  await expect(page.locator('#packs-dialog')).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');

  // Play pack again starts Nature over from puzzle 1, with nothing solved.
  await expect(page.locator('#win-dialog')).toBeVisible();
  await page.locator('#win-pack-again-button').click();
  // The solved picture was Nature 1 too: wait for the new board, not only the label.
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });
  await expect(page.locator('#level-tag')).toHaveText('Nature · 1', { timeout: 15_000 });
  await expect(page.locator('#new-puzzle-button')).toHaveText('Next puzzle');
  expect(await page.evaluate(() => localStorage.getItem('mosaic-plus-pack-progress-v2'))).toBe('[]');
});

test('New puzzle after a finished pack asks what to play next before a regular game', async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page);
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await choosePack(page, 'nature');
  const ids: string[] = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('#pack-pictures [data-picture]'), (tile) => tile.dataset.picture ?? ''),
  );
  await page.evaluate((rest) => {
    localStorage.setItem('mosaic-plus-pack-progress-v2', JSON.stringify(rest.map((id) => `nature/${id}`)));
  }, ids.slice(1));
  await choosePack(page, 'nature');
  await choosePack(page, 'nature');
  await page.locator('#pack-next').click();
  await expect(page.locator('#level-tag')).toHaveText('Nature · 1', { timeout: 15_000 });
  await solveBoard(page);
  await expect(page.locator('#win-dialog')).toHaveAttribute('open', '', { timeout: 20_000 });

  // New puzzle on the win sheet asks first, and Not now leaves the finished board in place.
  const question = page.locator('#pack-done-dialog');
  await page.locator('#win-new-game-button').click();
  await expect(question).toHaveAttribute('open', '');
  await expect(page.locator('#pack-done-title')).toHaveText('Nature pack complete!');
  await expect(page.locator('#pack-done-other')).toBeFocused();
  // A cat sits beside the buttons, clear of them, looks about, and is gone with the window.
  const cat = page.locator('#pack-done-cat .waiting-cat');
  await expect(cat).toHaveAttribute('data-act', 'next');
  const sitter = (await cat.locator('.waiting-sitter').boundingBox())!;
  expect(sitter.height).toBeGreaterThan(60);
  for (const id of ['other', 'regular']) expect((await page.locator(`#pack-done-${id}`).boundingBox())!.x).toBeGreaterThan(sitter.x + sitter.width);
  expect((await page.locator('#pack-done-choose').boundingBox())!.y).toBeGreaterThanOrEqual(sitter.y + sitter.height - 1);
  await page.locator('#pack-done-cancel').click();
  await expect(question).not.toHaveAttribute('open', /.*/);
  await expect(cat).toHaveCount(0);
  await expect(page.locator('#level-tag')).toHaveText('Nature · 1');

  // Another pack opens the packs.
  await page.locator('#win-new-game-button').click();
  await expect(question).toHaveAttribute('open', '');
  await page.locator('#pack-done-other').click();
  await expect(page.locator('#packs-dialog')).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');

  // Choose puzzle opens the size and level picker.
  await page.locator('#win-new-game-button').click();
  await page.locator('#pack-done-choose').click();
  await expect(page.locator('#difficulty-dialog')).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');

  // Regular puzzle goes on to an ordinary board.
  await page.locator('#win-new-game-button').click();
  await page.locator('#pack-done-regular').click();
  await expect(page.locator('#level-tag')).not.toContainText('Nature', { timeout: 30_000 });
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });
  await expect(question).not.toHaveAttribute('open', /.*/);
});

test('an unfinished pack shows no pack notice on the win sheet', async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page);
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await choosePack(page, 'nature');
  await page.locator('#pack-next').click();
  await expect(page.locator('#level-tag')).toHaveText('Nature · 1', { timeout: 15_000 });
  await solveBoard(page);
  await expect(page.locator('#win-dialog')).toHaveAttribute('open', '', { timeout: 20_000 });
  await expect(page.locator('#win-pack-done')).toBeHidden();
  await expect(page.locator('#celebration-layer .parade-cat')).toHaveCount(0);
  await expect(page.locator('#win-other-pack-button')).toBeHidden();
  await expect(page.locator('#win-pack-again-button')).toBeHidden();
  await expect(page.locator('#win-choose-layout-button')).toBeVisible();
});

test('the puzzle menu pairs any size with any level and remembers both', async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page);
  await expect(page.locator('#difficulty-label')).toHaveText('Large · Relaxing');
  await openPuzzleSize(page);
  const size = (id: string) => page.locator(`[data-difficulty="${id}"]`);
  const level = (id: string) => page.locator(`[data-taf-level="${id}"]`);
  const width = page.locator('#custom-width');
  const height = page.locator('#custom-height');

  await expect(size('large')).toBeChecked();
  await expect(level('relaxing')).toBeChecked();
  await expect(page.locator('#custom-difficulty-field')).toBeHidden();
  for (const id of ['small', 'medium', 'large', 'extra-large', 'custom']) {
    await expect(size(id)).toBeVisible();
  }

  // Both choices and Start fit on one screen, so it is plain both are needed.
  for (const locator of [size('custom'), level('extreme'), page.locator('#start-puzzle-button')]) {
    await expect(locator).toBeInViewport({ ratio: 1 });
  }
  // Size and Difficulty are radio groups, with the help above each.
  await expect(page.locator('#size-help')).toBeVisible();
  await expect(page.locator('#taf-level-help')).toBeVisible();
  await expect(page.locator('#difficulty-note')).toContainText('Large · Relaxing');
  // Small at Extreme: the summary follows the size picked.
  await size('small').click();
  await expect(page.locator('#difficulty-note')).toContainText('Small · Relaxing: a 6 × 10 board');
  await level('extreme').click();
  await expect(level('extreme')).toBeChecked();
  await expect(level('relaxing')).not.toBeChecked();
  await expect(page.locator('#difficulty-note')).toContainText('Small · Extreme');
  await page.locator('#start-puzzle-button').click();
  await expect(page.locator('.cell')).toHaveCount(60, { timeout: 30_000 });
  await expect(page.locator('#difficulty-label')).toHaveText('Small · Extreme');

  // New puzzle keeps the size and level.
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });
  await expect(page.locator('#difficulty-label')).toHaveText('Small · Extreme');

  await page.reload();
  await expect(page.locator('.cell')).toHaveCount(60, { timeout: 30_000 });
  await openPuzzleSize(page);
  await expect(size('small')).toBeChecked();
  await expect(level('extreme')).toBeChecked();

  // A custom size takes a level too.
  await size('custom').click();
  await expect(page.locator('#custom-difficulty-field')).toBeVisible();
  await width.evaluate((input) => {
    const element = input as HTMLInputElement;
    element.value = '12';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await height.evaluate((input) => {
    const element = input as HTMLInputElement;
    element.value = '8';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('#difficulty-note')).toContainText('Custom 12×8 · Extreme');
  await page.locator('#start-puzzle-button').click();
  await expect(page.locator('.cell')).toHaveCount(96, { timeout: 30_000 });
  await expect(page.locator('#difficulty-label')).toHaveText('Custom 12×8 · Extreme');

  // The dialog opens on that size, and the level is the only choice of how hard it is.
  await openPuzzleSize(page);
  await expect(size('custom')).toBeChecked();
  await expect(width).toHaveValue('12');
  await expect(height).toHaveValue('8');
  await expect(level('extreme')).toBeChecked();
  await expect(page.locator('#custom-difficulty-field input')).toHaveCount(2);
});

test('from the Home Screen of an iPhone the page starts a little below the clock, under a solid strip', { tag: '@iphone' }, async ({ page }) => {
  await openGame(page);
  const strip = page.locator('.top-strip');
  const header = page.locator('#app-header');
  // In a browser tab nothing changes.
  await expect(strip).toBeHidden();
  expect((await header.boundingBox())!.y).toBeLessThan(12);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { get: () => true });
    Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 });
  });
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: Math.min(width, 393), height: 852 });
  await openGame(page);
  // What WebKit looks for: a solid box at the top edge, over the whole width, more than 10 px tall.
  const box = (await strip.boundingBox())!;
  expect(box).toMatchObject({ x: 0, y: 0, width: Math.min(width, 393) });
  expect(box.height).toBeGreaterThanOrEqual(12);
  await expect(strip).toHaveCSS('position', 'fixed');
  expect(await strip.evaluate((element) => getComputedStyle(element).backgroundColor === getComputedStyle(document.body).backgroundColor)).toBe(true);
  const { y } = (await header.boundingBox())!;
  expect(y).toBeGreaterThanOrEqual(22);
  // And no more than that: the board needs the room.
  expect(y).toBeLessThanOrEqual(30);
  // The page is still one screen tall, with the buttons on it.
  await expect(page.locator('#new-puzzle-button')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(0);
  await page.setViewportSize({ width, height });
});

test('the level name has room for its last letter, which leans', { tag: '@iphone' }, async ({ page }) => {
  await openGame(page);
  await page.locator('#daily-header-button').click();
  const tag = page.locator('#level-tag');
  await expect(tag).toHaveText('Daily', { timeout: 60_000 });
  expect(await tag.evaluate((element) => parseFloat(getComputedStyle(element).paddingRight) / parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(0.2);
  await expect(page.locator('#status-text')).toHaveCSS('display', 'block');
});

test('Settings keeps the size and difficulty of the player while a daily is in play', async ({ page }) => {
  await openGame(page);
  const own = await page.locator('#difficulty-label').textContent();
  await page.locator('#daily-header-button').click();
  await expect(page.locator('#difficulty-label')).toHaveText('Daily · 10×16', { timeout: 60_000 });
  await expect(page.locator('#settings-puzzle-label')).toHaveText(own!);
});

test('Choose puzzle opens on the daily while a daily is in play', async ({ page }) => {
  await openGame(page);
  await page.locator('#daily-header-button').click();
  await expect(page.locator('#difficulty-label')).toHaveText('Daily · 10×16', {
    timeout: 60_000,
  });
  await openPuzzleSize(page);
  await expect(page.locator('#daily-choice')).toBeChecked();
  const card = page.locator('#daily-card');
  expect(await card.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeLessThanOrEqual(0);
  await expect(page.locator('#difficulty-dialog input[type="radio"]:checked')).toHaveCount(1);
});

test('on a phone the name takes two lines and every icon stays beside it', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.brand-name')).toHaveText('Mowzer’s Mosaic');
  for (const rem of ['100%', '150%', '200%']) {
    await page.evaluate((size) => (document.documentElement.style.fontSize = size), rem);
    for (const width of [320, 360, 375, 390, 412, 430]) {
      await page.setViewportSize({ width, height: 780 });
      const at = await page.evaluate(() => {
        const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const name = box('.brand-name');
        const second = box('.brand-second');
        const icons = box('.header-actions');
        return {
          stacked: second.top > name.top + 8,
          nameRight: name.right,
          iconsLeft: icons.left,
          iconsRight: icons.right,
          header: box('.app-header').height,
        };
      });
      const where = `${width}px at ${rem}`;
      expect(at.stacked, where).toBe(true);
      expect(at.nameRight, where).toBeLessThanOrEqual(at.iconsLeft);
      expect(at.iconsRight, where).toBeLessThanOrEqual(width);
      expect(at.header, where).toBeLessThanOrEqual(48);
    }
  }
});

test('the app icon stands in the top corner', async ({ page }) => {
  await openGame(page);
  const icons = page.locator('.brand-mark img');
  await expect(icons).toHaveCount(1);
  for (const icon of await icons.all()) {
    await expect(icon).toHaveAttribute('src', /icon\.svg/);
    expect(await icon.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return img.naturalWidth;
    })).toBeGreaterThan(0);
  }
  // The same drawing as the tab icon.
  const tab = await page.locator('link[rel="icon"]').getAttribute('href');
  expect(tab).toContain((await icons.first().getAttribute("src"))!);
});

test('header icon faces match the brand tile and the calendar opens the daily board', async ({ page }) => {
  await openGame(page);
  const mark = await page.locator('.brand-button .brand-mark').boundingBox();
  expect(mark).not.toBeNull();
  const faceSizes = await page.locator('.header-actions .icon-button').evaluateAll((buttons) =>
    buttons.map((button) => {
      const box = button.getBoundingClientRect();
      return { music: button.id === 'music-header-button', width: box.width - 8, height: box.height - 8 };
    }),
  );
  expect(faceSizes).toHaveLength(5);
  for (const size of faceSizes) {
    // The music note has the triangle for the next song beside it.
    expect(size.width).toBeCloseTo(mark!.width + (size.music ? 8 : 0), 0);
    expect(size.height).toBeCloseTo(mark!.height, 0);
  }

  await page.locator('#daily-header-button').click();
  await expect(page.locator('#difficulty-label')).toHaveText('Daily · 10×16', {
    timeout: 60_000,
  });
  await expect(page.locator('.cell')).toHaveCount(160);
});

test('Share shows the board seed, and a pasted seed opens that same board', async ({ page }) => {
  test.setTimeout(90_000);
  await openGame(page);
  const savedBoard = () =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      const puzzle = raw ? JSON.parse(raw).puzzle : null;
      return { clues: puzzle ? (puzzle.clues as number[]).join(',') : '', seed: (puzzle?.seedText as string) ?? '' };
    });
  const first = await savedBoard();
  expect(first.seed).not.toBe('');
  await clickMenuItem(page, 'share-button');
  await expect(page.locator('#share-seed')).toHaveValue(first.seed);
  await expect(page.locator('#share-link-field')).toBeHidden();
  await page.locator('[data-close="share-dialog"]').last().click();

  // Another board, then the first one back from its seed.
  await page.locator('#new-puzzle-button').click();
  await expect.poll(async () => (await savedBoard()).seed, { timeout: 30_000 }).not.toBe(first.seed);
  await clickMenuItem(page, 'share-button');
  await page.locator('#share-paste').fill('not a seed');
  await page.locator('#share-paste-open').click();
  await expect(page.locator('#share-paste-status')).toContainText('not right');
  await page.locator('#share-paste').fill(first.seed);
  await page.locator('#share-paste-open').click();
  await expect(page.locator('#share-dialog')).toBeHidden();
  await expect.poll(async () => (await savedBoard()).clues, { timeout: 30_000 }).toBe(first.clues);
});

test('share link carries the exact board', async ({ page }) => {
  await openGame(page);
  const before = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    return raw ? (JSON.parse(raw).puzzle.clues as number[]).join(',') : '';
  });
  await clickMenuItem(page, 'share-button');
  await expect(page.locator('#share-dialog')).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  const link = await page.locator('#share-link').inputValue();
  expect(link).toContain('?p=');
  await page.locator('[data-close="share-dialog"]').last().click();
  await expect(page.locator('#share-dialog')).toBeHidden();

  await page.goto(link);
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  const after = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    return raw ? (JSON.parse(raw).puzzle.clues as number[]).join(',') : '';
  });
  expect(after).toBe(before);
});

test('Restart this puzzle before the first mark says that nothing is started, with a cat that waits', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  const seed = () => page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1') ?? '{}').puzzle?.seed as number);
  const before = await seed();
  const note = page.locator('#not-started-dialog');
  await openMenu(page);
  // Gray is no bar to a finger; Playwright would wait for it.
  await page.locator('#restart-puzzle-button').click({ force: true });
  await expect(note).toHaveAttribute('open', '');
  await expect(page.locator('#app-menu')).toBeHidden();
  await expect(note).toContainText('You haven’t started this puzzle.');
  await expect(page.locator('#not-started-ok')).toBeFocused();
  const cat = note.locator('.waiting-cat');
  await expect(cat).toHaveAttribute('data-act', /./);
  // All of the cat is over the words.
  const [sitter, title, body] = [(await cat.locator('.waiting-sitter').boundingBox())!, (await note.locator('h2').boundingBox())!, (await note.boundingBox())!];
  expect(sitter.y).toBeGreaterThanOrEqual(body.y);
  expect(sitter.y + sitter.height).toBeLessThanOrEqual(title.y + 1);
  const { violations } = await new AxeBuilder({ page }).include('#not-started-dialog').analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);
  await page.locator('#not-started-ok').click();
  await expect(note).not.toHaveAttribute('open', /.*/);
  await expect(cat).toHaveCount(0);
  expect(await seed()).toBe(before);
});

test('Restart this puzzle starts the same board over after asking', async ({ page }) => {
  test.setTimeout(90_000);
  const saved = () =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      const game = raw ? JSON.parse(raw) : null;
      return {
        clues: game ? (game.puzzle.clues as number[]).join(',') : '',
        marked: game ? (game.cells as number[]).filter((cell) => cell !== 0).length : 0,
      };
    });

  await openGame(page);
  const before = await saved();
  // Let the hint place its own mark: clicked squares may be wrong on a random
  // board, and then the hint asks to check marks instead of spending one.
  await takeHint(page);
  await expect.poll(async () => (await saved()).marked).toBeGreaterThan(0);

  // Keep playing leaves the board as it was.
  await clickMenuItem(page, 'restart-puzzle-button');
  await expect(page.locator('#confirm-dialog')).toContainText('Restart this puzzle?');
  await page.locator('#confirm-cancel').click();
  expect((await saved()).marked).toBeGreaterThan(0);

  // Restart clears every mark, gives the hints back and keeps the same clues. The board only fades: no new-puzzle animation.
  await page.evaluate(() => {
    const board = document.querySelector<HTMLElement>('#board')!;
    const layer = document.querySelector<HTMLElement>('#paw-shuffle-layer')!;
    const seen = { lowest: 1, animated: false };
    (window as unknown as { seen: typeof seen }).seen = seen;
    const look = () => {
      seen.lowest = Math.min(seen.lowest, Number(getComputedStyle(board).opacity));
      if (!layer.hidden || board.matches('.is-shuffling, .is-settling')) seen.animated = true;
      requestAnimationFrame(look);
    };
    look();
  });
  await clickMenuItem(page, 'restart-puzzle-button');
  await page.locator('#confirm-ok').click();
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });
  await expect.poll(async () => (await saved()).marked).toBe(0);
  expect((await saved()).clues).toBe(before.clues);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).hintsUsed),
  ).toBe(0);
  await expect(page.locator('.cell[aria-label*="filled"]')).toHaveCount(0);
  await expect(page.locator('#board')).toHaveCSS('opacity', '1');
  const seen = await page.evaluate(() => (window as unknown as { seen: { lowest: number; animated: boolean } }).seen);
  expect(seen.animated).toBe(false);
  expect(seen.lowest).toBeLessThan(0.5);
});

test('another puzzle asked for while the board fades is not left unseen', async ({ page }) => {
  await openGame(page);
  await page.locator('.cell').first().click();
  await clickMenuItem(page, 'restart-puzzle-button');
  await page.locator('#confirm-ok').click();
  await page.locator('#new-puzzle-button').dispatchEvent('click');
  await expect(page.locator('#new-puzzle-button')).not.toHaveAttribute('aria-disabled', 'true', { timeout: 30_000 });
  await expect(page.locator('#board')).toHaveCSS('opacity', '1');
  await expect(page.locator('#board')).toHaveAttribute('aria-busy', 'false');
});

test('a shared link asks before replacing a board in progress', async ({ page }) => {
  test.setTimeout(90_000);
  const savedClues = () =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      return raw ? (JSON.parse(raw).puzzle.clues as number[]).join(',') : '';
    });
  const markedCount = () =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      return raw ? (JSON.parse(raw).cells as number[]).filter((cell) => cell !== 0).length : 0;
    });

  await openGame(page);
  const shared = await savedClues();
  await clickMenuItem(page, 'share-button');
  const link = await page.locator('#share-link').inputValue();
  await page.locator('[data-close="share-dialog"]').last().click();

  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden({ timeout: 30_000 });
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 30_000 });
  const own = await savedClues();
  expect(own).not.toBe(shared);
  await page.locator('.cell').first().click();
  await expect.poll(markedCount).toBeGreaterThan(0);

  await page.goto(link);
  await expect(page.locator('#confirm-dialog')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#confirm-dialog')).toContainText('Open the shared puzzle?');
  await page.locator('#confirm-cancel').click();
  await expect(page.locator('#confirm-dialog')).toBeHidden();
  expect(await savedClues()).toBe(own);
  expect(await markedCount()).toBeGreaterThan(0);

  await page.goto(link);
  await expect(page.locator('#confirm-dialog')).toBeVisible({ timeout: 30_000 });
  await page.locator('#confirm-ok').click();
  await expect.poll(savedClues).toBe(shared);
  expect(await markedCount()).toBe(0);
});

test('all optional extras can be turned off and on in Settings', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await openSettingsSection(page, 'settings-computer-title');
  await openSettingsSection(page, 'settings-extras-title');
  const playOnly = ['hint-toggle', 'tips-toggle'];
  for (const id of playOnly) {
    const row = page.locator(`#${id}`).locator('xpath=ancestor::details');
    await expect(row.locator('#settings-play-title')).toHaveCount(1);
  }
  const extrasOnly = ['share-toggle', 'gallery-toggle'];
  for (const id of extrasOnly) {
    const row = page.locator(`#${id}`).locator('xpath=ancestor::details');
    await expect(row.locator('#settings-extras-title')).toHaveCount(1);
  }
  const toggles = [
    'hint-toggle',
    'tips-toggle',
    'share-toggle',
    'gallery-toggle',
    'keyboard-select-toggle',
  ];
  for (const id of toggles) {
    await expect(page.locator(`#${id}`)).toBeChecked();
    await page.locator(`#${id}`).uncheck();
  }
  await page.getByRole('button', { name: 'Done' }).click();

  await expect(page.locator('#hint-button')).toBeHidden();
  // The daily mosaic has no switch: it is always there (owner, 2026-12-25).
  await expect(page.locator('#daily-toggle')).toHaveCount(0);
  await expect(page.locator('#daily-header-button')).toBeVisible();
  await expectMenuItem(page.locator('#share-button'), false);
  await expectMenuItem(page.locator('#gallery-button'), false);
  await openPuzzleSize(page);
  await expect(page.locator('#daily-card')).toBeVisible();
  await page.locator('[data-close="difficulty-dialog"]').click();

  await page.locator('.cell[data-index="0"]').focus();
  await page.keyboard.press('Shift+ArrowRight');
  await expect(page.locator('.cell.is-selected')).toHaveCount(0);

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  for (const id of toggles) await expect(page.locator(`#${id}`)).not.toBeChecked();
  for (const id of toggles) await page.locator(`#${id}`).check();
  await page.getByRole('button', { name: 'Done' }).click();

  await expect(page.locator('#hint-button')).toBeVisible();
  await expect(page.locator('#daily-header-button')).toBeVisible();
  await expectMenuItem(page.locator('#share-button'), true);
  await expectMenuItem(page.locator('#gallery-button'), true);
  await openPuzzleSize(page);
  await expect(page.locator('#daily-card')).toBeVisible();
});

test('the new puzzle animation can be turned off', async ({ page }) => {
  await openGame(page);
  const readSeed = () =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      return raw ? (JSON.parse(raw).puzzle.seed as number) : 0;
    });

  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.locator('#shuffle-effect').selectOption('none');
  await page.getByRole('button', { name: 'Done' }).click();
  const seedBeforeNone = await readSeed();
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#paw-shuffle-layer')).toBeHidden();
  await expect(page.locator('#generating-overlay')).toBeHidden({ timeout: 20_000 });
  await expect.poll(readSeed).not.toBe(seedBeforeNone);
});

test('random new puzzle animation plays a visual effect', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.locator('#shuffle-effect').selectOption('random');
  await page.getByRole('button', { name: 'Done' }).click();

  await page.locator('#new-puzzle-button').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toBeVisible({ timeout: 15_000 });
  expect(await layer.locator('.paw-falling-tile, .scene-tile, .board-game-piece').count()).toBeGreaterThanOrEqual(2);
  await expect(layer).toBeHidden({ timeout: 20_000 });
  await expect(page.locator('.cell')).toHaveCount(160);
});

test('a new-puzzle animation is not described unless Describe animations is on', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'fish');
  await openSettingsSection(page, 'settings-access-title');
  await expect(page.locator('#scene-captions-toggle')).not.toBeChecked();
  await page.getByRole('button', { name: 'Done' }).click();

  await page.locator('#new-puzzle-button').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#scene-caption')).toBeHidden();
  await expect(page.locator('#status-text')).not.toContainText('Fish');
  await expect(layer).toBeHidden({ timeout: 15_000 });
});

test('flying saucers beam tiles up, and with a cow, it goes too', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'ufo');
  // The scene is described only with Describe animations on.
  await openSettingsSection(page, 'settings-access-title');
  await page.locator('#scene-captions-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();
  // The draws stay low until the saucer is named, so the cow comes along.
  await pinShuffle(page, 'ufo', 'calm');

  await page.locator('#new-puzzle-button').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toBeVisible({ timeout: 15_000 });
  await expect(layer.locator('.ufo')).toHaveCount(1);
  await expect(layer.locator('.ufo-cow')).toHaveCount(1);
  expect(await layer.locator('.scene-tile').count()).toBeGreaterThanOrEqual(2);
  await expect(page.locator('#scene-caption')).toContainText('a cow');
  await expect(layer).toBeHidden({ timeout: 10_000 });
  await expect(page.locator('.ufo')).toHaveCount(0);
  await expect(page.locator('.cell')).toHaveCount(160);
  await expect(page.locator('.cell.is-knocked')).toHaveCount(0);
});

test('mech battle wrecks the board and smoke clears to the new one', async ({ page }) => {
  await openGame(page);
  const readSeed = () =>
    page.evaluate(() => {
      const raw = localStorage.getItem('mosaic-plus-game-v1');
      return raw ? (JSON.parse(raw).puzzle.seed as number) : 0;
    });
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'mechs');
  await page.getByRole('button', { name: 'Done' }).click();
  const seedBefore = await readSeed();

  // At the quick rate the smoke is gone in 0.4 s, and two looks of `expect` are 0.5 s apart: note it as it comes.
  await page.evaluate(() => {
    new MutationObserver((_, observer) => {
      if (!document.querySelector('.smoke-screen')) return;
      document.documentElement.dataset.smokeSeen = 'yes';
      observer.disconnect();
    }).observe(document.body, { childList: true, subtree: true });
  });
  await pinShuffle(page, 'mechs', 'duel');
  await page.locator('#new-puzzle-button').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toBeVisible({ timeout: 15_000 });
  await expect(layer.locator('.mech')).toHaveCount(2);
  expect(await layer.locator('.scene-tile').count()).toBeGreaterThanOrEqual(8);
  await expect(layer.locator('.smoke-puff').first()).toBeAttached();

  // The fight ends under the smoke; the new board is in place while it thins out.
  await expect(page.locator('html')).toHaveAttribute('data-smoke-seen', 'yes', { timeout: 10_000 });
  await expect(layer).toBeHidden();
  await expect.poll(readSeed).not.toBe(seedBefore);
  await expect(page.locator('.smoke-screen')).toHaveCount(0, { timeout: 5_000 });
  await expect(page.locator('.cell')).toHaveCount(160);
  await expect(page.locator('.cell.is-knocked')).toHaveCount(0);
});

test('a finished mosaic appears in the gallery at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await openGame(page);
  await solveBoard(page);
  await clickMenuItem(page, 'gallery-button');
  await expect(page.locator('#gallery-dialog')).toBeVisible();
  await expect(page.locator('.gallery-item')).toHaveCount(1);
  // The limit is said on a phone too, where the windows leave their subtitles out.
  await expect(page.locator('#gallery-description')).toBeVisible();
  await expect(page.locator('#gallery-description')).toContainText('last 24 finished boards, newest first');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test('the player chooses how many finished mosaics to keep', async ({ page }) => {
  await page.addInitScript(() => {
    const thumbnail = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    const saved = Array.from({ length: 50 }, (_, index) => ({
      id: `old-${index}`, label: `Board ${index}`, difficulty: 'small', width: 6, height: 10, clueCount: 25, timeMs: 1000, completedAt: 1000 + index, thumbnail,
    }));
    localStorage.setItem('mosaic-plus-gallery-v1', JSON.stringify(saved));
    const settings = JSON.parse(localStorage.getItem('mosaic-plus-settings-v1') ?? '{}');
    localStorage.setItem('mosaic-plus-settings-v1', JSON.stringify({ ...settings, galleryLimit: 50 }));
  });
  await openGame(page);
  const items = page.locator('.gallery-item');
  const keep = async (count: string) => {
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-extras-title');
    await page.getByLabel('Finished mosaics to keep').selectOption(count);
    await page.getByRole('button', { name: 'Done' }).click();
  };
  const open = () => clickMenuItem(page, 'gallery-button');
  await open();
  await expect(items).toHaveCount(50);
  await expect(items.first()).toContainText('Board 49');
  await expect(page.locator('#gallery-description')).toContainText('last 50 finished boards');
  await page.keyboard.press('Escape');
  // Fewer shows fewer, and nothing is lost before the next win.
  await keep('24');
  await open();
  await expect(items).toHaveCount(24);
  await page.keyboard.press('Escape');
  await keep('50');
  await solveBoard(page);
  await open();
  await expect(items).toHaveCount(50);
  await expect(items.first()).not.toContainText('Board');
  await expect(items.last()).toContainText('Board 1');
  // The pictures of the older version have moved to the database, which has room for all.
  expect(await page.evaluate(() => localStorage.getItem('mosaic-plus-gallery-v1'))).toBeNull();
});

test('the screen is kept on while playing and can be allowed to turn off', async ({ page }) => {
  // A stand-in wake lock that records what the app asks for.
  await page.addInitScript(() => {
    const log: string[] = [];
    (window as unknown as { wakeLog: string[] }).wakeLog = log;
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: {
        async request(type: string) {
          log.push(`request:${type}`);
          const listeners: Array<() => void> = [];
          const sentinel = {
            released: false,
            async release() {
              sentinel.released = true;
              log.push('release');
              listeners.forEach((listener) => listener());
            },
            addEventListener(_type: string, listener: () => void) {
              listeners.push(listener);
            },
          };
          return sentinel;
        },
      },
    });
  });
  await openGame(page);
  const wakeLog = () => page.evaluate(() => (window as unknown as { wakeLog: string[] }).wakeLog);
  await expect.poll(wakeLog).toContain('request:screen');

  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  const toggle = page.locator('#screen-on-toggle');
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await expect.poll(wakeLog).toContain('release');
  await page.getByRole('button', { name: 'Done' }).click();

  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('.cell').first().click();
  await page.waitForTimeout(200);
  expect(await wakeLog()).not.toContain('request:screen');
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await expect(toggle).not.toBeChecked();
});

test('Play holds the play controls, and Accessibility starts closed', async ({
  page,
}) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  const play = page.locator('details').filter({ has: page.locator('#settings-play-title') });
  const access = page.locator('details').filter({ has: page.locator('#settings-access-title') });

  await expect(play).not.toHaveAttribute('open', /.*/);
  await expect(access).not.toHaveAttribute('open', /.*/);
  await expect(page.locator('#motion-toggle')).toBeHidden();
  await page.locator('#settings-play-title').click();
  await expect(play).toHaveAttribute('open', /.*/);
  for (const id of [
    'shuffle-effect',
    'screen-on-toggle',
    'hint-toggle',
  ]) {
    await expect(play.locator(`#${id}`)).toBeVisible();
    await expect(access.locator(`#${id}`)).toHaveCount(0);
  }
  await expect(page.locator('#motion-toggle')).toBeHidden();

  await page.locator('#settings-access-title').click();
  await expect(access).toHaveAttribute('open', /.*/);
  await expect(page.locator('#motion-toggle')).toBeVisible();
});

test('Developer View asks for its code, then shows every pack picture and gives the icon to the animations', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  const icon = page.locator('#about-button');
  const toggle = page.locator('#developer-toggle');
  const code = page.locator('#developer-code');
  const status = page.locator('#developer-status');
  const openUpdates = async () => {
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-app-title');
  };
  const openNature = async () => {
    await clickMenuItem(page, 'packs-button');
    await choosePack(page, 'nature');
  };
  const hidden = page.locator('#pack-pictures .pack-mark-blank');
  await expect(icon).not.toHaveAttribute('aria-label', 'Next animation');
  await openNature();
  await expect(hidden).toHaveCount(12);
  await page.keyboard.press('Escape');

  // Under Check for updates. The box stays clear until the code is right.
  await openUpdates();
  const update = (await page.locator('#update-button').boundingBox())!;
  expect((await toggle.boundingBox())!.y).toBeGreaterThan(update.y + update.height);
  // Quiet, at the right edge, but the row is still big enough to tap (WCAG 2.2 asks 24 px).
  const row = (await page.locator('.developer-row').boundingBox())!;
  const section = (await page.locator('.developer-view').boundingBox())!;
  expect(Math.abs(row.x + row.width - (section.x + section.width))).toBeLessThan(2);
  expect(row.height).toBeGreaterThanOrEqual(24);
  await toggle.click();
  await expect(code).toBeFocused();
  await expect(toggle).not.toBeChecked();
  await code.fill('1234');
  // Only hashes show, never the code (owner, 2026-12-25).
  await expect(code).toHaveAttribute('type', 'password');
  await expect(code).toHaveCSS('color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('#developer-hashes')).toHaveText('####');
  await code.press('Enter');
  await expect(status).toHaveText('That code is not right.');
  await expect(toggle).not.toBeChecked();
  const results = await new AxeBuilder({ page }).include('.developer-view').analyze();
  expect(results.violations).toEqual([]);
  // The real code is written nowhere in this repo: here the scrambling gives the right result for any code.
  await page.evaluate((hash) => {
    crypto.subtle.deriveBits = async () => Uint8Array.from(hash.match(/../g)!, (pair) => parseInt(pair, 16)).buffer;
  }, DEVELOPER_HASH);
  await code.fill('4321');
  await page.getByRole('button', { name: 'Turn on' }).click();
  await expect(toggle).toBeChecked();
  await expect(code).toBeHidden();
  await expect(status).toHaveText('Developer View is on.');
  await page.getByRole('button', { name: 'Done' }).click();

  // Every picture shows, and none of them counts as solved. It is still on after a reload.
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await openNature();
  await expect(hidden).toHaveCount(0);
  await expect(page.locator('#pack-pictures .pack-picture')).toHaveCount(12);
  await expect(page.locator('#pack-pictures [data-solved="true"]')).toHaveCount(0);
  await expect(page.locator('#pack-pictures')).toContainText('Pine tree');
  await expect(page.locator('#pack-progress')).toHaveText('0 of 12 solved.');
  // No name in any pack breaks inside a word.
  const broken = await page.evaluate(() => {
    const names: string[] = [];
    for (const pack of document.querySelectorAll<HTMLElement>('#pack-list [data-pack]')) {
      pack.click();
      for (const name of document.querySelectorAll<HTMLElement>('#pack-pictures .pack-name')) {
        name.style.overflowWrap = 'normal';
        if (name.scrollWidth > name.clientWidth) names.push(name.textContent ?? '');
      }
    }
    return names;
  });
  expect(broken).toEqual([]);
  await page.keyboard.press('Escape');
  await icon.click();
  await expect(page.locator('.animation-tour-title')).toBeVisible();
  await expect(page.locator('#about-dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Close the animation tour' }).click();

  // Off again, with no code: the icon opens About and the pictures hide.
  await openUpdates();
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await expect(code).toBeHidden();
  await page.getByRole('button', { name: 'Done' }).click();
  await openNature();
  await expect(hidden).toHaveCount(12);
  await page.keyboard.press('Escape');
  await icon.click();
  await expect(page.locator('#about-dialog')).toBeVisible();
});

test('the animation tour numbers every animation and leaves the board alone', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // The tour is part of Developer View.
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-developer-view-v1', 'true'));
  await openGame(page);
  await page.locator('.cell[data-index="3"]').click();
  const before = await readPuzzle(page);
  const marks = await page.locator('.cell').evaluateAll((cells) => cells.map((cell) => cell.getAttribute('aria-label')));
  const icon = page.locator('#about-button');
  const title = page.locator('.animation-tour-title');
  const layer = page.locator('#paw-shuffle-layer');
  await icon.click();
  await expect(title).toContainText('#1 Cat arms');
  await expect(layer).toHaveAttribute('data-variant', 'pair');
  await icon.click();
  await expect(title).toContainText('#2 Cat arms');
  await expect(layer).toHaveAttribute('data-variant', 'ambush');
  await expect(layer).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('.cell.is-knocked')).toHaveCount(0);

  // Back past the first is the last one, a win, on a layer of its own.
  const back = page.getByRole('button', { name: 'Previous animation' });
  await back.click();
  await back.click();
  await expect(title).toContainText(`#${TOUR.length} `);
  // Animations go last in the order they were added. Back past those of the holidays are the first two: the paw-print
  // stamp, and before it the sneaky paw.
  const stamp = TOUR.findIndex((stop) => stop.variant === 'paw-print');
  await page.getByLabel('All animations').selectOption(String(stamp + 1));
  await back.click();
  await expect(title).toContainText('paw print');
  const preview = page.locator('.celebration-layer.is-preview');
  await expect(preview).toHaveAttribute('data-variant', 'paw-print');
  await expect(preview.locator('.stamp-mark .stamp-word')).toHaveText('Solved');
  await expect(preview.locator('.paw-print')).toHaveCount(1);
  await back.click();
  await expect(title).toContainText('sneak');
  await back.click();
  await expect(title).toContainText('Christmas sleigh and snow');
  await expect(page.locator('.celebration-layer.is-preview')).toHaveCount(1);
  await page.getByRole('button', { name: 'Close the animation tour' }).click();
  await expect(page.locator('.celebration-layer.is-preview')).toHaveCount(0);
  await expect(title).toBeHidden();

  expect((await readPuzzle(page)).seed).toBe(before.seed);
  expect(
    await page.locator('.cell').evaluateAll((cells) => cells.map((cell) => cell.getAttribute('aria-label'))),
  ).toEqual(marks);
  expect(errors).toEqual([]);
});

test('About and Credits wish Happy Holidays only in the holiday season', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-24T12:00:00-05:00'));
  await openGame(page);
  for (const [day, shown] of [['2026-12-24', true], ['2027-01-02', false], ['2027-07-04', false], ['2027-11-25', true]] as const) {
    // The date is read at each opening, so a game left open follows the calendar.
    await page.clock.setFixedTime(new Date(`${day}T12:00:00-05:00`));
    await page.locator('#about-button').click();
    const about = page.locator('#about-dialog');
    await expect(about.locator('.about-signature')).toBeVisible();
    await expect(about.locator('.about-greeting'), day).toBeVisible({ visible: shown });
    await about.getByRole('button', { name: 'Close' }).click();
    await clickMenuItem(page, 'credits-button');
    const credits = page.locator('#credits-dialog');
    await expect(credits.locator('.about-signature')).toBeVisible();
    await expect(credits.locator('.about-greeting'), day).toBeVisible({ visible: shown });
    await credits.getByRole('button', { name: 'Close', exact: true }).click();
  }
});

test('the tile icon opens About, with a note, Exit game, Credits and Close', async ({ page }) => {
  await openGame(page);
  const about = page.locator('#about-button');
  await about.click();
  const dialog = page.locator('#about-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Simon Tatham');
  // The makers of the puzzle stand in Credits, once (owner, 2026-12-30).
  await expect(dialog).not.toContainText('Didi Kohen');
  await expect(dialog).toContainText('Who is Mowzer?');
  await expect(dialog.getByRole('link', { name: '@MountainMowzer' })).toHaveAttribute('href', 'https://www.instagram.com/mountainmowzer/');
  await expect(dialog.getByRole('link', { name: 'MountainMowzer.com' })).toHaveAttribute('href', 'https://mountainmowzer.com/');
  await expect(dialog).toContainText('Chris Fells, 12/2026');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);

  // The credits open over it, and closing them leads back.
  await dialog.getByRole('button', { name: 'Credits' }).click();
  const credits = page.locator('#credits-dialog');
  for (const name of ['Didi Kohen', 'Michal Shomer', 'Fill-a-Pix']) await expect(credits).toContainText(name);
  await expect(credits.locator('.about-note')).not.toContainText('Didi Kohen');
  await expect(credits).toBeVisible();
  await credits.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(credits).toBeHidden();
  await expect(dialog).toBeVisible();

  // Close returns to the icon.
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
  await expect(about).toBeFocused();

  // Exit game closes the window, with no page in between.
  await page.evaluate(() => {
    window.close = () => document.body.setAttribute('data-closed', '');
  });
  await about.click();
  await dialog.getByRole('button', { name: 'Exit game' }).click();
  await expect(page.locator('body[data-closed]')).toBeAttached();
  // A tab that the browser keeps open leaves the game, which is saved.
  await expect(page).toHaveURL('about:blank');
  await openGame(page);
});

test('the name opens About, and neither it nor the skip link adds a page to the history, so that Exit game can close the window', async ({ page }) => {
  await openGame(page);
  const before = await page.evaluate(() => history.length);
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => document.activeElement?.closest('#board') !== null)).toBe(true);
  await page.evaluate(() => document.body.setAttribute('data-old', ''));
  await page.locator('.brand-copy').click();
  const about = page.locator('#about-dialog');
  await expect(about).toBeVisible();
  await about.getByRole('button', { name: 'Close' }).click();
  await expect(about).toBeHidden();
  // The same page as before: the name never loads the game again.
  await expect(page.locator('body[data-old]')).toBeAttached();
  expect(await page.evaluate(() => history.length)).toBe(before);
});

test('the holiday theme adds colors and animations together', async ({
  page,
}) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  const toggle = page.locator('#season-winter-2026-toggle');
  const tracks = page.locator('.music-choice:not([hidden])');
  await expect(toggle).not.toBeChecked();
  await expect(tracks).toHaveCount(EVERYDAY_TRACK_IDS.length);

  await toggle.click();
  await expect(toggle).toBeChecked();
  // Beside the everyday music and animations, until the box for those is cleared.
  const ofWinter = holidayTrackIds(WINTER.map(({ id }) => id)).length;
  await expect(tracks).toHaveCount(EVERYDAY_TRACK_IDS.length + ofWinter);
  const standardToo = page.locator('#standard-too-toggle');
  await expect(standardToo).toBeChecked();
  await standardToo.click();
  await expect(tracks).toHaveCount(holidayTrackIds(WINTER.map(({ id }) => id)).length || EVERYDAY_TRACK_IDS.length);
  await expect(page.locator('#shuffle-effect')).toHaveValue('season');
  await expect(page.locator('#shuffle-effect')).toBeDisabled();
  await expect(page.locator('#holiday-theme-note')).toBeVisible();
  await expect(page.locator('#preset-strip .preset-button').first()).toBeEnabled();
  const holidayPage = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--page').trim(),
  );
  expect(holidayPage).toBe('#e9f1f8');
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem('mosaic-plus-settings-v1') ?? '{}').seasons,
  );
  expect(saved).toEqual([{ id: 'winter-2026', on: [...WINTER.slice(1).map(({ id }) => id), 'winter'], off: [] }]);

  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await expect(tracks).toHaveCount(EVERYDAY_TRACK_IDS.length);
  await expect(page.locator('#shuffle-effect')).toBeEnabled();
  await expect(page.locator('#preset-strip .preset-button').first()).toBeEnabled();

  // Credits list every track, the holiday ones too.
  await page.getByRole('button', { name: 'Done' }).click();
  await clickMenuItem(page, 'credits-button');
  await expect(page.locator('#credits-dialog')).toContainText(MUSIC_TRACKS.at(-1)!.title);
});

test('with the holiday theme, standard animations play too unless the box is cleared', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  const standardToo = page.locator('#standard-too-toggle');
  // Over the seasons, and always there, so that no switch moves when a season comes on.
  await expect(standardToo).toBeDisabled();
  await expect(standardToo).toBeChecked();
  const place = await page.locator('#season-winter-2026-toggle').boundingBox();
  expect((await standardToo.boundingBox())!.y).toBeLessThan(place!.y);
  await choosePlay(page, 'shuffle', 'perch');
  await choosePlay(page, 'win', 'stamp');
  await page.locator('#season-winter-2026-toggle').click();
  for (const id of NOT_CHRISTMAS) await page.locator(`#holiday-${id}-toggle`).click();
  await expect(standardToo).toBeEnabled();
  // Both: the player's own choices stay, beside the holiday look.
  await expect(standardToo).toBeChecked();
  await expect(page.locator('#shuffle-effect')).toBeEnabled();
  await expect(page.locator('#shuffle-effect')).toHaveValue('cats');
  await expect(page.locator('html')).toHaveClass(/holiday-theme/);
  await page.getByRole('button', { name: 'Done' }).click();

  const play = async (roll: number) => {
    await page.evaluate((value) => { Math.random = () => value; }, roll);
    await page.locator('#new-puzzle-button').click();
    const layer = page.locator('#paw-shuffle-layer');
    await expect(layer).toBeVisible({ timeout: 20_000 });
    const sleighs = await layer.locator('.sleigh').count();
    await expect(layer).toBeHidden({ timeout: 20_000 });
    await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 20_000 });
    return sleighs;
  };
  expect(await play(0.1)).toBe(2);
  expect(await play(0.6)).toBe(0);
  // Only the theme: always the sleigh, and remembered after a reload.
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  await standardToo.click();
  await expect(page.locator('#shuffle-effect')).toBeDisabled();
  await page.getByRole('button', { name: 'Done' }).click();
  expect(await play(0.6)).toBe(2);
  await page.reload();
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  await expect(standardToo).not.toBeChecked();
});

test('the colors of the seasons take turns with the player\u2019s own', { tag: '@phone' }, async ({ page }) => {
  const christmas = WINTER.find(({ id }) => id === 'christmas')!.theme.page;
  await openGame(page);
  const settings = async () => {
    await page.locator('#settings-button').click();
    await openAllSettingsSections(page);
  };
  const done = () => page.getByRole('button', { name: 'Done' }).click();
  const pageColor = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--page').trim());
  const newPuzzle = async () => {
    await page.locator('#new-puzzle-button').click();
    await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 20_000 });
  };
  const night = page.locator('#preset-strip [data-preset="night"]');
  await settings();
  await page.locator('#shuffle-effect').selectOption('none');
  await night.click();
  await done();
  // With no season on the choice stays.
  await newPuzzle();
  expect(await pageColor()).toBe('#0b1220');
  await settings();
  await page.locator('#season-winter-2026-toggle').click();
  for (const id of NOT_CHRISTMAS) await page.locator(`#holiday-${id}-toggle`).click();
  expect(await pageColor()).toBe(christmas);
  // The player's own colors are still theirs to choose, and marked.
  await expect(night).toBeEnabled();
  await expect(night).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#customize-theme-button')).toBeEnabled();
  await done();
  await newPuzzle();
  await expect.poll(pageColor).toBe('#0b1220');
  // The same board keeps its colors after a reload.
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  expect(await pageColor()).toBe('#0b1220');
  // And when it starts over.
  await page.locator('.cell').first().click();
  await expect(page.locator('.cell.is-unknown')).toHaveCount(159);
  await clickMenuItem(page, 'restart-puzzle-button');
  await page.locator('#confirm-ok').click();
  await expect(page.locator('.cell.is-unknown')).toHaveCount(160);
  expect(await pageColor()).toBe('#0b1220');
  await newPuzzle();
  await expect.poll(pageColor).toBe(christmas);
  // Another choice shows at once, and the season stays on.
  await settings();
  await page.locator('#preset-strip [data-preset="garden"]').click();
  expect(await pageColor()).toBe('#eef3e8');
  await expect(page.locator('#season-winter-2026-toggle')).toBeChecked();
  // Only the season's things: the player's own colors keep their turn (owner, 2026-12-29).
  await page.locator('#standard-too-toggle').click();
  expect(await pageColor()).toBe('#eef3e8');
  await done();
  await newPuzzle();
  expect(await pageColor()).toBe(christmas);
});

test('Random everything! goes over every choice, and gives them back', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  const settings = async () => {
    await page.locator('#settings-button').click();
    await openAllSettingsSections(page);
  };
  const done = () => page.getByRole('button', { name: 'Done' }).click();
  const pageColor = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--page').trim());
  // Some holidays share a page color; no two themes share all of these.
  const colors = () => page.evaluate(() => ['--page', '--board', '--filled', '--clear', '--accent'].map((name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()).join(' '));
  await settings();
  await choosePlay(page, 'shuffle', 'perch');
  await choosePlay(page, 'win', 'stamp');
  await page.locator('#music-each-toggle').uncheck();
  await page.locator('#preset-strip [data-preset="garden"]').click();
  const all = page.locator('#random-all-toggle');
  await expect(all).not.toBeChecked();
  await all.click();
  // The rest of the section closes.
  for (const id of ['season-list', 'standard-too-toggle', 'preset-strip', 'customize-theme-button', 'music-track-choices']) await expect(page.locator(`#${id}`)).toBeHidden();
  await expect(page.locator('#shuffle-effect')).toBeDisabled();
  await expect(page.locator('#shuffle-effect')).toHaveValue('random');
  for (const id of ['music-each-toggle', 'music-all-toggle']) {
    await expect(page.locator(`#${id}`)).toBeChecked();
    await expect(page.locator(`#${id}`)).toBeDisabled();
  }
  expect(await listedTracks(page)).toEqual(MUSIC_TRACKS.map(({ id }) => id));
  expect(await pageColor()).not.toBe('#eef3e8');
  await done();
  let last = await colors();
  for (let turn = 0; turn < 3; turn += 1) {
    await page.locator('#new-puzzle-button').click();
    await expect(page.locator('#new-puzzle-button')).not.toHaveAttribute('aria-disabled', 'true', { timeout: 25_000 });
    await expect.poll(colors, { timeout: 25_000 }).not.toBe(last);
    last = await colors();
  }
  // It is remembered, and everything is as it was once it is off.
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  expect(await colors()).toBe(last);
  await settings();
  await all.click();
  expect(await pageColor()).toBe('#eef3e8');
  await expect(page.locator('#shuffle-effect')).toHaveValue('cats');
  for (const id of ['music-each-toggle', 'music-all-toggle']) {
    await expect(page.locator(`#${id}`)).not.toBeChecked();
    await expect(page.locator(`#${id}`)).toBeEnabled();
  }
  await expect(page.locator('#season-list')).toBeVisible();
});

test('a holiday sleigh drops presents on the board through the snow', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.locator('#shuffle-effect').selectOption('season');
  await choosePlay(page, 'win', 'season');
  // Christmas alone, so its animation is the one that plays.
  await openSettingsSection(page, 'settings-theme-title');
  await page.locator('#season-winter-2026-toggle').click();
  for (const id of NOT_CHRISTMAS) await page.locator(`#holiday-${id}-toggle`).click();
  // The scene is described only with Describe animations on.
  await openSettingsSection(page, 'settings-access-title');
  await page.locator('#scene-captions-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();

  await pinShuffle(page, 'sleigh', 'there-and-back');
  await page.locator('#new-puzzle-button').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toBeVisible({ timeout: 15_000 });
  await expect(layer.locator('.sleigh')).toHaveCount(2);
  expect(await layer.locator('.present').count()).toBeGreaterThanOrEqual(4);
  expect(await layer.locator('.snowflake').count()).toBeGreaterThanOrEqual(20);
  expect(await layer.locator('.scene-tile').count()).toBeGreaterThanOrEqual(4);
  await expect(page.locator('#scene-caption')).toContainText('sleigh');
  await expect(layer).toBeHidden({ timeout: 10_000 });
  await expect(page.locator('.cell')).toHaveCount(160);
  await expect(page.locator('.cell.is-knocked')).toHaveCount(0);
});

test('under the sea for the holidays: presents on the board and a coral tree for the win', { tag: '@phone' }, async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await page.locator('#shuffle-effect').selectOption('season');
  await choosePlay(page, 'win', 'season');
  // Christmas alone, so its animation is the one that plays.
  await openSettingsSection(page, 'settings-theme-title');
  await page.locator('#season-winter-2026-toggle').click();
  for (const id of NOT_CHRISTMAS) await page.locator(`#holiday-${id}-toggle`).click();
  await page.getByRole('button', { name: 'Done' }).click();

  await pinShuffle(page, 'sleigh', 'reef-sleigh');
  await page.locator('#new-puzzle-button').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toHaveAttribute('data-variant', 'reef-sleigh', { timeout: 15_000 });
  await expect(layer.locator('.reef-folk')).toHaveCount(3);
  await expect(layer.locator('.reef-hat')).toHaveCount(3);
  expect(await layer.locator('.reef-present').count()).toBeGreaterThanOrEqual(4);
  expect(await layer.locator('.reef-snow').count()).toBeGreaterThanOrEqual(20);
  await expect(layer).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('.cell.is-knocked')).toHaveCount(0);

  await pinWin(page, 'holiday', 'reef-tree');
  await solveBoard(page);
  const win = page.locator('#celebration-layer');
  await expect(win).toHaveAttribute('data-variant', 'reef-tree');
  await expect(win.locator('.reef-tree')).toHaveCount(1);
  await expect(win.locator('.reef-folk')).toHaveCount(3);
  await expect(win.locator('.reef-starfish')).toHaveCount(1);
  // The tree is a rock of Christmas tree worms, each in its own tube hole, all of it on screen.
  const worms = await win.locator('.reef-tree .worm-hole > .worm').count();
  expect(worms).toBeGreaterThanOrEqual(9);
  expect(worms).toBeLessThanOrEqual(16);
  const rock = await win.locator('.reef-tree').evaluate((tree) => {
    const { left, width } = (tree as HTMLElement).style;
    return { left: parseFloat(left), right: parseFloat(left) + parseFloat(width) };
  });
  expect(rock.left).toBeGreaterThanOrEqual(0);
  expect(rock.right).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(errors).toEqual([]);
});

test('saucers can bring tanks, and a landing saucer lets its alien out', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'ufo');
  // The scene is described only with Describe animations on.
  await openSettingsSection(page, 'settings-access-title');
  await page.locator('#scene-captions-toggle').check();
  await page.getByRole('button', { name: 'Done' }).click();
  const layer = page.locator('#paw-shuffle-layer');

  for (const [check, last] of [
    ['tanks', undefined],
    ['landing', 'tanks'],
  ] as const) {
    await pinShuffle(page, 'ufo', check, last);
    await page.locator('#new-puzzle-button').click();
    await expect(layer).toBeVisible({ timeout: 15_000 });
    if (check === 'tanks') {
      await expect(layer.locator('.ufo-tank')).toHaveCount(2);
      expect(await layer.locator('.ufo-shell').count()).toBeGreaterThanOrEqual(3);
      await expect(page.locator('#scene-caption')).toContainText('Tanks');
    } else {
      await expect(layer.locator('.ufo-walker')).toHaveCount(1);
      await expect(page.locator('#scene-caption')).toContainText('landing');
      // The landing saucer always has an alien aboard; the others may or may not.
      await expect(layer.locator('.ufo-alien').first()).toBeAttached();
      const walkerMs = await layer.locator('.ufo-walker').evaluate((element) => {
        const animation = element.getAnimations()[0];
        return animation?.effect ? Number(animation.effect.getTiming().duration) : 0;
      });
      expect(walkerMs).toBeGreaterThanOrEqual(1600);
    }
    await expect(layer).toBeHidden({ timeout: 10_000 });
    await expect(page.locator('.cell.is-knocked')).toHaveCount(0);
  }
});

test('the calendar, Start puzzle and a replayed seed all play the new-puzzle animation', async ({
  page,
}) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'paws');
  await page.getByRole('button', { name: 'Done' }).click();
  const layer = page.locator('#paw-shuffle-layer');
  const first = await page.evaluate(
    () => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).puzzle.seedText as string,
  );

  await page.locator('#daily-header-button').click();
  await expect(layer).toBeVisible({ timeout: 15_000 });
  await expect(layer).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('#difficulty-label')).toHaveText('Daily · 10×16');

  // It opens on the daily while that is in play: a size takes the choice back.
  await openPuzzleSize(page);
  await expect(page.locator('#daily-choice')).toBeChecked();
  await page.locator('#size-field .choice-option').first().click();
  await expect(page.locator('#daily-choice')).not.toBeChecked();
  await page.locator('#start-puzzle-button').click();
  await expect(page.locator('#difficulty-dialog')).toBeHidden();
  await expect(layer).toBeVisible({ timeout: 15_000 });
  await expect(layer).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('#difficulty-label')).not.toContainText('Daily');

  await openPuzzleSize(page);
  await page.locator('#taf-seed-field > summary').click();
  await page.locator('#taf-seed').fill(first);
  await page.locator('#taf-seed-start').click();
  await expect(layer).toBeVisible({ timeout: 15_000 });
  await expect(layer).toBeHidden({ timeout: 15_000 });
  const replayed = await page.evaluate(
    () => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).puzzle.seedText as string,
  );
  expect(replayed).toBe(first);
});

test('mice laugh out of the clues when a game is left unfinished', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openGame(page);
  await page.evaluate(() => {
    (window as { mowzerMice?: number }).mowzerMice = 1;
  });
  await page.locator('.cell[data-index="0"]').click();
  await page.locator('#new-puzzle-button').click();
  await page.locator('#confirm-ok').click();
  const layer = page.locator('#paw-shuffle-layer');
  await expect(layer).toHaveAttribute('data-variant', 'snicker', { timeout: 15_000 });
  expect(await layer.locator('.snicker-mouse').count()).toBeGreaterThanOrEqual(4);
  await expect(layer).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('.scene-actor')).toHaveCount(0);
  await expect(page.locator('.cell.is-knocked')).toHaveCount(0);

  // A finished-with board, or a fresh one, never gets the mice.
  await page.locator('#new-puzzle-button').click();
  await expect(layer).toBeVisible({ timeout: 15_000 });
  await expect(layer).not.toHaveAttribute('data-variant', 'snicker');
  expect(errors).toEqual([]);
});

const NEW_SCENES = [
  { kind: 'ufo', variant: 'goats', actor: '.ufo', caption: 'goat' },
  { kind: 'hippos', variant: 'four', actor: '.hippo', caption: 'hungry cats' },
  { kind: 'hotair', variant: 'lift-off', actor: '.hot-air', caption: 'balloon' },
  { kind: 'biplanes', variant: 'banner', actor: '.biplane', caption: 'biplane' },
  { kind: 'helicopters', variant: 'airlift', actor: '.helicopter', caption: 'elicopter' },
  { kind: 'battle', variant: 'everyone', actor: '.battle-tank', caption: 'fighting' },
  { kind: 'battle', variant: 'tanks-and-mechs', actor: '.battle-mech', caption: 'tanks' },
  { kind: 'roomba', variant: 'swap', actor: '.cat-vacuum', caption: 'swap rides' },
  { kind: 'perch', variant: 'kitten', actor: '.perch-cat', caption: 'kitten' },
  { kind: 'toys', variant: 'mouse', actor: '.toy-mouse', caption: 'wind-up mouse' },
  { kind: 'toys', variant: 'laser', actor: '.toy-laser', caption: 'laser dot' },
  { kind: 'toys', variant: 'ball', actor: '.toy-ball', caption: 'jingle ball' },
  { kind: 'reef', variant: 'all-three', actor: '.reef-folk', caption: 'Under the sea' },
  { kind: 'joust', variant: 'unseated', actor: '.is-on-capybara', caption: 'capybaras' },
  { kind: 'joust', variant: 'salute', actor: '.crowd-cat', caption: 'crowd of cats' },
  { kind: 'joust', variant: 'vacuum-salute', actor: '.is-on-vacuum', caption: 'crowd of cats' },
  { kind: 'parlor', variant: 'tails-and-ladders', actor: '.parlor-pawn', caption: 'very long tails' },
  { kind: 'parlor', variant: 'nine-lives', actor: '.parlor-car', caption: 'nine lives' },
  { kind: 'parlor', variant: 'sunny-spots', actor: '.parlor-token', caption: 'spots in the sun' },
  { kind: 'parlor', variant: 'pop-and-hop', actor: '.parlor-dome', caption: 'pops the dome' },
  { kind: 'parlor', variant: 'four-in-a-row', actor: '.parlor-disc', caption: 'four in a row' },
  { kind: 'parlor', variant: 'tumble-tower', actor: '.parlor-block', caption: 'out of a tower' },
  { kind: 'parlor', variant: 'dominoes', actor: '.parlor-domino', caption: 'dominoes' },
  { kind: 'joust', variant: 'vacuum-tourney', actor: '.is-on-vacuum', caption: 'robot vacuums' },
] as const;

test('the brush of the vacuum turns as it comes, stands still while the knight salutes, and turns as it goes', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'joust');
  await page.getByRole('button', { name: 'Done' }).click();
  await pinShuffle(page, 'joust', 'vacuum-salute');
  await page.locator('#new-puzzle-button').click();
  const brush = page.locator('.vacuum-brush');
  await expect(brush).toHaveCount(1, { timeout: 15_000 });
  const turns = await brush.evaluate((element) => {
    const run = element.getAnimations();
    const at = (time: number) => {
      for (const one of run) {
        one.pause();
        one.currentTime = time;
      }
      return parseFloat(getComputedStyle(element).rotate);
    };
    return [1500, 1630, 4200, 4900, 6500, 6630].map(at);
  });
  const [comes, on, stands, still, goes, away] = turns as [number, number, number, number, number, number];
  expect(on - comes).toBeGreaterThan(45);
  expect(still).toBe(stands);
  expect(away - goes).toBeGreaterThan(45);
});

for (const variant of ['marbles', 'kitties'] as const) {
  test(`what the hungry cats eat is gone while they still play (${variant})`, async ({ page }) => {
    await openGame(page);
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-play-title');
    await choosePlay(page, 'shuffle', 'hippos');
    await page.getByRole('button', { name: 'Done' }).click();
    await pinShuffle(page, 'hippos', variant as never);
    await page.locator('#new-puzzle-button').click();
    const food = page.locator('.hippo-marble, .clockwork-mouse');
    await expect(food).toHaveCount(15, { timeout: 15_000 });
    // As it runs, not held: a dozen are eaten one by one, and three get away once the cats are done.
    const left = () => food.evaluateAll((all) => (all.length ? all.filter((one) => one.getBoundingClientRect().width > 1).length : 99));
    await expect.poll(left, { timeout: 5000, intervals: [100] }).toBeLessThan(10);
    await expect.poll(left, { timeout: 5000, intervals: [50] }).toBe(3);
  });
}

for (const scene of NEW_SCENES) {
  test(`the ${scene.kind} scene (${scene.variant}) plays and leaves a clean board`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await openGame(page);
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-play-title');
    await choosePlay(page, 'shuffle', scene.kind);
    await openSettingsSection(page, 'settings-access-title');
    await page.locator('#scene-captions-toggle').check();
    await page.getByRole('button', { name: 'Done' }).click();
    const before = await readPuzzle(page);

    await pinShuffle(page, scene.kind, scene.variant as never);
    await page.locator('#new-puzzle-button').click();
    const layer = page.locator('#paw-shuffle-layer');
    await expect(layer).toHaveAttribute('data-variant', scene.variant, { timeout: 15_000 });
    expect(await layer.locator(scene.actor).count()).toBeGreaterThanOrEqual(1);
    await expect(page.locator('#scene-caption')).toContainText(scene.caption);

    await expect(layer).toBeHidden({ timeout: 15_000 });
    await expect(page.locator('.scene-actor')).toHaveCount(0);
    await expect(page.locator('.cell')).toHaveCount(160);
    await expect(page.locator('.cell.is-knocked')).toHaveCount(0);
    expect((await readPuzzle(page)).seed).not.toBe(before.seed);
    expect(errors).toEqual([]);
  });
}

for (const win of [
  { effect: 'saucers', variant: 'waltz', actor: '.dance-ufo' },
  { effect: 'airshow', variant: 'banner', actor: '.biplane' },
  { effect: 'balloons', variant: 'hot-air', actor: '.hot-air' },
  { effect: 'reef', variant: 'pearl-snail', actor: '.reef-folk' },
] as const) {
  test(`the ${win.effect} win (${win.variant}) flies over the win sheet`, async ({ page }) => {
    await openGame(page);
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-play-title');
    await choosePlay(page, 'win', win.effect);
    await page.getByRole('button', { name: 'Done' }).click();
    await pinWin(page, win.effect, win.variant as never);
    await solveBoard(page);
    const layer = page.locator('#celebration-layer');
    await expect(layer).toHaveAttribute('data-variant', win.variant);
    expect(await layer.locator(win.actor).count()).toBeGreaterThanOrEqual(1);
    await expect(page.locator('#play-again-button')).toBeVisible();
  });
}

test('the level and clue count open the details of this puzzle', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('#level-tag')).toBeVisible();
  const level = (await page.locator('#level-tag').textContent())!.trim();
  await expect(page.locator('#level-tag *')).toHaveCount(0);
  await page.locator('.cell[data-index="0"]').click();
  const puzzle = await readPuzzle(page);
  const clues = puzzle.clues.filter((clue) => clue >= 0).length;
  await page.locator('#board-info-button').click();
  const list = page.locator('#board-info-list');
  await expect(list).toBeVisible();
  await expect(list).toContainText(`${puzzle.width} × ${puzzle.height}`);
  await expect(list).toContainText(level);
  await expect(list).toContainText(`of ${clues} (`);
  await expect(list).toContainText('1 of 160 (0%)');
  await page.locator('[data-close="board-info-dialog"]').click();
  await expect(page.locator('#board-info-dialog')).toBeHidden();
  await expect(page.locator('#board-info-button')).toBeFocused();
});

test('a check in a timed game adds one minute, once for the same marks', async ({ page }) => {
  await page.addInitScript(() => {
    const saved = JSON.parse(localStorage.getItem('mosaic-plus-settings-v1') ?? '{}');
    localStorage.setItem(
      'mosaic-plus-settings-v1',
      JSON.stringify({ ...saved, mistakeCheck: true, highScores: true }),
    );
  });
  await openGame(page);
  const check = page.locator('#check-button');
  await expect(page.locator('#check-cost')).toBeVisible();
  await expect(page.locator('#check-cost')).toHaveText('+1 min');
  const hintBox = (await page.locator('#hint-button').boundingBox())!;
  const checkBox = (await check.boundingBox())!;
  expect(Math.abs(hintBox.width - checkBox.width)).toBeLessThan(1);
  expect(Math.abs(hintBox.height - checkBox.height)).toBeLessThan(1);

  // Nothing marked yet: nothing to check, and no charge.
  await check.click();
  await expect(page.locator('#check-message')).toHaveText('No marks to check yet.');
  await check.click();
  await expect(page.locator('#game-timer-value')).toHaveText(/^0:/);

  const wrong = (await readPuzzle(page)).solution.findIndex((value) => value === 0);
  await page.locator(`.cell[data-index="${wrong}"]`).focus();
  await page.keyboard.press('f');
  await check.click();
  await expect(page.locator('#game-timer-value')).toHaveText(/^1:/);
  const marked = page.locator('.cell.is-mistake');
  await expect(marked).toHaveCount(1);
  await expect(marked).toBeInViewport();
  await check.click();
  await check.click();
  await expect(marked).toHaveCount(1);
  await expect(page.locator('#game-timer-value')).toHaveText(/^1:/);
});

test('Play in Settings begins with what is used most', async ({ page }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-play-title');
  // The owner's order, 2026-12-23; Tips since 2026-12-30.
  const ids = await page.locator('.settings-section:has(#settings-play-title) :is(#settings-puzzle-button, select, input)').evaluateAll((list) => list.map(({ id }) => id));
  expect(ids).toEqual([
    'settings-puzzle-button', 'high-scores-toggle', 'hint-toggle', 'mistake-check-toggle', 'tips-toggle', 'screen-on-toggle',
    'bookmark-icon', 'shuffle-effect',
  ]);
});

test('what needs a mouse or keys has a section of its own in Settings, on a computer only', { tag: '@phone' }, async ({ page, isMobile }) => {
  await openGame(page);
  await page.locator('#settings-button').click();
  const section = page.locator('#settings-computer');
  await expect(section.locator('input')).toHaveCount(1);
  await expect(page.locator('#tap-action')).toHaveCount(0);
  if (isMobile) {
    await expect(section).toBeHidden();
    return;
  }
  await openSettingsSection(page, 'settings-computer-title');
  await expect(section.locator('#keyboard-select-toggle')).toBeVisible();
});

test('the giant flag of Pride keeps its width while its waves run', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  await page.evaluate((stop) => {
    localStorage.setItem('mosaic-plus-developer-view-v1', 'true');
    localStorage.setItem('mosaic-plus-animation-tour', String(stop));
  }, TOUR.findIndex(({ kind, variant }) => kind === 'pride-march' && variant === 'giant-flag'));
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible();
  await page.locator('#about-button').click();
  await expect(page.locator('.pride-billow svg')).toBeAttached({ timeout: 15_000 });
  // The picture in the flag must reach past both of its ends at every moment of a wave, or the flag's front jumps.
  const gaps = await page.evaluate(() => {
    const flag = document.querySelector('.pride-billow')!;
    const picture = flag.querySelector('svg')!;
    for (const animation of document.getAnimations()) animation.pause();
    return Array.from({ length: 23 }, (_, step) => {
      for (const animation of picture.getAnimations()) animation.currentTime = 1500 + step * 50;
      const [box, inside] = [flag.getBoundingClientRect(), picture.getBoundingClientRect()];
      return Math.max(inside.left - box.left, box.right - inside.right);
    });
  });
  expect(Math.max(...gaps)).toBeLessThan(1);
});

test('a locked color palette stays through new puzzles and themes, and a color choice takes its place', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  const colors = () => page.evaluate(() => ['--page', '--board', '--filled', '--clear'].map((name) => document.documentElement.style.getPropertyValue(name)).join());
  const lock = page.locator('#color-lock-toggle');
  const settings = async () => {
    await page.locator('#settings-button').click();
    await openSettingsSection(page, 'settings-theme-title');
  };
  await settings();
  await expect(lock).not.toBeChecked();
  const before = await colors();
  const follow = page.locator('#color-follow-toggle');
  await expect(follow).toBeChecked();
  await lock.check();
  // One of the two, always.
  await expect(follow).not.toBeChecked();
  await follow.check();
  await expect(lock).not.toBeChecked();
  await expect(page.locator('#color-lock-help')).toBeHidden();
  await follow.uncheck();
  await expect(lock).toBeChecked();
  await expect(page.locator('#color-lock-help')).toHaveText('Locked: Tabby colors.');
  await page.locator('#season-fall-toggle').check();
  expect(await colors()).toBe(before);
  await page.getByRole('button', { name: 'Done' }).click();
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#board')).toHaveAttribute('aria-busy', 'false', { timeout: 30_000 });
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  expect(await colors()).toBe(before);
  await settings();
  await expect(lock).toBeChecked();
  // The palettes are folded away under their own title (owner, 2026-12-30).
  await expect(page.locator('#preset-strip')).toBeHidden();
  await openSettingsSection(page, 'settings-palette-title');
  await page.locator('#preset-strip [data-preset="night"]').click();
  const night = await colors();
  expect(night).not.toBe(before);
  await expect(page.locator('#color-lock-help')).toContainText('Locked: Night colors.');
  // Unlocked, the colors stay until the next puzzle.
  await lock.uncheck();
  expect(await colors()).toBe(night);
  await expect(follow).toBeChecked();
  // Random everything! goes over both and grays them out. A touch on either turns it off, and both are as they were.
  const all = page.locator('#random-all-toggle');
  for (const [marked, clear] of [[lock, follow], [follow, lock]] as const) {
    await marked.check();
    for (const touched of ['color-lock-toggle', 'color-follow-toggle']) {
      await all.click();
      for (const box of [lock, follow]) await expect(box).toHaveAttribute('aria-disabled', 'true');
      await expect(page.locator('#color-lock-help')).toBeHidden();
      // Playwright waits for a control that is marked as disabled; a finger does not.
      await page.locator(`label[for="${touched}"] span`).click({ force: true });
      await expect(all).not.toBeChecked();
      await expect(marked).toBeChecked();
      await expect(clear).not.toBeChecked();
      for (const box of [lock, follow]) await expect(box).toHaveAttribute('aria-disabled', 'false');
      if (marked === lock) expect(await colors()).toBe(night);
    }
  }
});

test('the color key in How to Play has the colors of the board', { tag: '@phone' }, async ({ page }) => {
  await openGame(page);
  await page.locator('.cell[data-index="0"]').click();
  await page.locator('.cell[data-index="1"]').click({ button: 'right' });
  const of = (selector: string) => page.locator(selector).first().evaluate((element) => getComputedStyle(element).backgroundColor);
  await expect(page.locator('.cell.is-filled')).toHaveCount(1);
  await expect(page.locator('.cell.is-clear')).toHaveCount(1);
  await page.waitForTimeout(300);
  await page.mouse.move(0, 0);
  const board = [await of('.cell:not(.is-filled):not(.is-clear)'), await of('.cell.is-filled'), await of('.cell.is-clear')];
  await page.locator('#help-button').click();
  await page.locator('#rules-button').click();
  await expect(page.locator('#rules-dialog')).toBeVisible();
  expect([await of('.legend-unknown'), await of('.legend-filled'), await of('.legend-clear')]).toEqual(board);
});

test('the daily and a pack picture share a seed that opens them', async ({ page }) => {
  test.setTimeout(90_000);
  await openGame(page);
  const clues = () => page.evaluate(() => (JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).puzzle.clues as number[]).join());
  const shared = async () => {
    await clickMenuItem(page, 'share-button');
    await expect(page.locator('#share-link-field')).toBeHidden();
    return page.locator('#share-seed').inputValue();
  };
  const paste = async (seed: string) => {
    await page.locator('#share-paste').fill(seed);
    await page.locator('#share-paste-open').click();
  };
  const start = await clues();
  await page.locator('#daily-header-button').click();
  await expect.poll(clues, { timeout: 30_000 }).not.toBe(start);
  const daily = await clues();
  const seed = await shared();
  expect(seed).toMatch(/^daily#\d{4}-\d\d-\d\d$/);
  await paste('daily#2099-01-01');
  await expect(page.locator('#share-paste-status')).toContainText('opens on 1 January 2099');
  // A picture of a holiday that is not checked.
  await paste('christmas#2');
  await expect(page.locator('#difficulty-label')).toContainText('Christmas', { timeout: 30_000 });
  expect(await shared()).toBe('christmas#2');
  await paste('christmas#99');
  await expect(page.locator('#share-paste-status')).toContainText('not right');
  await paste(seed);
  await expect.poll(clues, { timeout: 30_000 }).toBe(daily);
});
