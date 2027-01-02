import { TIP_AT_EVERY_PUZZLE } from '../src/ui/tips';
import { EVERYDAY_TRACK_IDS, findMusicTrack } from '../src/audio/music';
import { seasonOfMonth } from '../src/seasons';
import { TRAINING_BOARDS } from '../src/ui/tutorial-seeds';
import { LESSONS, gameOf, nextStep, rightState, strokesOf } from '../src/ui/tutorial-steps';
import { DIFFICULTY_PRESETS } from '../src/game/types';
import AxeBuilder from '@axe-core/playwright';
import type { Locator } from '@playwright/test';
import { backButton } from './back-button';
import { expect, test, type Page } from './fixtures';
import { currentTrack } from './helpers';

// The rest of the suite skips the first visit, when the tutorial opens by itself. This file tests it.
// `data-page` numbers every screen of the tutorial. The player sees fewer: the lessons after the first count as one page.
test.use({ storageState: { cookies: [], origins: [] } });

/** The very first page: music and colors, and then the tutorial. */
async function passFirstPage(page: Page) {
  await expect(page.locator('#first-dialog')).toBeVisible({ timeout: 30_000 });
  await page.locator('#first-next').click();
  await expect(page.locator('#first-dialog')).toBeHidden();
}

/** The X goes to the last page, and from there to the board (owner, 2026-12-28). */
async function exitTutorial(page: Page) {
  const close = page.locator('#tutorial-close');
  await close.click();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 7 of 7');
  await close.click();
  await expect(page.locator('#tutorial-dialog')).toBeHidden();
  // It is noted a moment after the dialog is gone.
  await expect.poll(() => page.evaluate(() => localStorage.getItem('mosaic-plus-welcome-v1'))).toBe('seen');
}

async function openGame(page: Page) {
  await page.goto('/');
  await passFirstPage(page);
  const tutorial = page.locator('#tutorial-dialog');
  await expect(tutorial).toBeVisible({ timeout: 30_000 });
  await exitTutorial(page);
  await expect(tutorial).toBeHidden();
  await expect.poll(() => page.evaluate(() => history.state)).toBeNull();
}

/** With Game Information open. */
async function openFirst(page: Page) {
  await openGame(page);
  const help = page.locator('#help-dialog');
  await page.locator('#help-button').click();
  await expect(help).toBeVisible();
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

test('the first open starts the tutorial, which does not come back by itself', { tag: '@phone' }, async ({ page }) => {
  await page.goto('/');
  await passFirstPage(page);
  const tutorial = page.locator('#tutorial-dialog');
  await expect(tutorial).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#tutorial-step')).toHaveText('Page 1 of 7');
  await expect(page.locator('#help-dialog')).toBeHidden();
  await exitTutorial(page);
  await expect(tutorial).toBeHidden();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(tutorial).toBeHidden();
  await expect(page.locator('#first-dialog')).toBeHidden();
});

test('the first page comes again at each opening until the tutorial was left', { tag: '@phone' }, async ({ page }) => {
  const first = page.locator('#first-dialog');
  const step = page.locator('#tutorial-step');
  await page.goto('/');
  await expect(first).toBeVisible({ timeout: 30_000 });
  await page.locator('#first-dialog .preset-button').nth(1).click();
  // Closed on the first page.
  await page.reload();
  await expect(first).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#first-dialog .preset-button').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await passFirstPage(page);
  await startTutorial(page);
  await expect(step).toHaveAttribute('data-page', '2');
  // Closed in the middle of the tutorial.
  await page.reload();
  await expect(first).toBeVisible({ timeout: 30_000 });
  await passFirstPage(page);
  await expect(step).toHaveAttribute('data-page', '1');
  await exitTutorial(page);
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('the very first page has the music and the colors, and only Next leads on', { tag: '@phone' }, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  const first = page.locator('#first-dialog');
  await expect(first).toBeVisible({ timeout: 30_000 });
  await expect(first.locator('h2')).toHaveText('Welcome to Mowzer’s Mosaic');
  await expect(first.locator('p').last()).toHaveText('You can change these settings and more in the settings menu.');
  await expect(first.locator('[data-close]')).toHaveCount(0);
  await expectNoAxeViolations(page, 'first page');
  await expect(first.locator('[data-preset="contrast"]')).toHaveText('Contrast');
  await expect(first.getByRole('button', { name: 'High Contrast' })).toHaveCount(1);
  await expect(page.locator('#preset-strip [data-preset="contrast"]')).toHaveText('High Contrast');
  // Every palette of Settings is there, all in view, in no more than two thirds of the page.
  const presets = first.locator('[data-preset]');
  await expect(presets).toHaveCount(await page.locator('#preset-strip [data-preset]').count());
  // The last with text a little larger, as the owner's phone has it.
  for (const { text, ...size } of [{ width: 320, height: 568, text: 16 }, { width: 360, height: 640, text: 16 }, { width: 312, height: 600, text: 17 }]) {
    await page.setViewportSize(size);
    await page.evaluate((px) => document.documentElement.style.setProperty('font-size', `${px}px`), text);
    await expect(presets.first()).toBeInViewport({ ratio: 1 });
    await expect(presets.last()).toBeInViewport({ ratio: 1 });
    // Each name on one line, and the buttons no higher than that takes (owner, 2027-01-02).
    const lines = await presets.locator('.preset-name').evaluateAll((names) => names.map((name) => name.getBoundingClientRect().height / parseFloat(getComputedStyle(name).fontSize)));
    expect(Math.max(...lines)).toBeLessThan(1.5);
    expect((await presets.first().boundingBox())!.height).toBeLessThanOrEqual(42);
    for (const box of await first.locator('label.first-choice').all()) {
      await expect(box).toBeInViewport({ ratio: 1 });
      expect((await box.boundingBox())!.height).toBeGreaterThanOrEqual(24);
      // No colors of its own, which would look like one more palette (owner, 2027-01-02).
      await expect(box.locator('.preset-swatches')).toHaveCount(0);
    }
    // The icon is to the left of the welcome (owner, 2026-12-30).
    const [icon, title] = [(await first.locator('.first-icon').boundingBox())!, (await first.locator('h2').boundingBox())!];
    expect(icon.x + icon.width).toBeLessThan(title.x);
    expect(Math.abs(icon.y + icon.height / 2 - (title.y + title.height / 2))).toBeLessThan(3);
    // And the last line under them, with nothing to scroll.
    await expect(first.locator('p').last()).toBeInViewport({ ratio: 1 });
    expect(await first.locator('.dialog-body').evaluate((body) => body.scrollHeight - body.clientHeight)).toBeLessThanOrEqual(0);
    expect((await page.locator('#first-presets').boundingBox())!.height).toBeLessThanOrEqual((size.height * 2) / 3);
  }

  for (let press = 0; press < 3; press += 1) await page.keyboard.press('Escape');
  await page.mouse.click(2, 2);
  await expect(first).toBeVisible();
  await expect(page.locator('#tutorial-dialog')).toBeHidden();

  // Music is off at first. The switch and the colors are those of Settings.
  // One button, to the right of three lines; the second says what a hold does now (owner, 2027-01-02); the note is struck through while it is off (owner, 2026-12-29).
  const music = first.getByRole('button', { name: 'Music' });
  await expect(music).toHaveCount(1);
  await expect(first.locator('.first-music')).toHaveText(/^\s*Music and sound On \/ Off\s*Press and hold for sound menu\.\s*\(More music options available in settings\.\)\s*$/);
  await expect(page.locator('#first-music-hold')).toHaveCSS('font-weight', '700');
  const [words, note] = [(await first.locator('.first-music-words').boundingBox())!, (await music.boundingBox())!];
  expect(note.x).toBeGreaterThanOrEqual(words.x + words.width);
  const state = async (on: boolean) => {
    await expect(music).toHaveAttribute('aria-pressed', String(on));
    expect(await music.locator('.icon-slot').evaluate((icon) => getComputedStyle(icon, '::after').content !== 'none')).toBe(!on);
  };
  await state(false);
  await music.click();
  await state(true);
  await expectNoAxeViolations(page, 'first page with music on');
  await expect(page.locator('#first-music-hold')).toHaveText('Press and hold for next track.');
  await music.click();
  await state(false);
  // Without music a hold has the sound menu, and all settings come over this page.
  await music.click({ delay: 900 });
  await expect(page.locator('#sound-dialog')).toBeVisible();
  await page.getByRole('button', { name: 'All sound settings' }).click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await page.locator('#settings-dialog').getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#settings-dialog')).toBeHidden();
  await expect(first).toBeVisible();
  // All palettes are as high as the highest.
  const heights = await presets.evaluateAll((all) => all.map((each) => Math.round(each.getBoundingClientRect().height)));
  expect(new Set(heights).size, heights.join()).toBe(1);
  await first.locator('[data-preset="ocean"]').click();
  await expect(first.locator('[data-preset="ocean"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(first.locator('[data-preset][aria-pressed="true"]')).toHaveCount(1);

  await page.locator('#first-next').click();
  await expect(first).toBeHidden();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 1 of 7');
  await exitTutorial(page);
  await page.locator('#settings-button').click();
  await expect(page.locator('#preset-strip [data-preset="ocean"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#settings-music-button')).toHaveAttribute('aria-pressed', 'false');
  // The palette is locked, so no season takes its place on the next boards.
  await expect(page.locator('#color-lock-toggle')).toBeChecked();
  await expect(page.locator('#color-lock-help')).toContainText('Locked: Ocean colors.');
});

test('the first page can have the chosen palette take turns with the season, and the first tip then offers a lock', { tag: '@phone' }, async ({ page }) => {
  await page.goto('/');
  const first = page.locator('#first-dialog');
  await expect(first).toBeVisible({ timeout: 30_000 });
  const follow = first.getByRole('checkbox', { name: 'Use my pick plus seasonal palettes' });
  const pressed = first.locator('[data-preset][aria-pressed="true"]');
  await expect(follow).not.toBeChecked();
  await expect(follow).toHaveAccessibleDescription('(Palette changes when you open a new puzzle.)');
  await expect(pressed).toHaveText('Tabby');
  const colors = () => page.evaluate(() => {
    const { lockedColors, rotatedTo, themePreset } = JSON.parse(localStorage.getItem('mosaic-plus-settings-v1') ?? '{}');
    return [lockedColors, rotatedTo, themePreset];
  });
  // The pick stays marked, and can change with the box on or off.
  await first.locator('[data-preset="ocean"]').click();
  expect(await colors()).toEqual(['ocean', 'ocean', 'ocean']);
  await follow.click();
  await expect(follow).toBeChecked();
  await expect(pressed).toHaveText('Ocean');
  expect(await colors()).toEqual(['', 'ocean', 'ocean']);
  await first.locator('[data-preset="garden"]').click();
  await expect(follow).toBeChecked();
  await expect(pressed).toHaveText('Garden');
  expect(await colors()).toEqual(['', 'garden', 'garden']);
  await follow.click();
  expect(await colors()).toEqual(['garden', 'garden', 'garden']);
  await follow.click();
  await expectNoAxeViolations(page, 'first page with seasonal palettes');
  await page.locator('#first-next').click();
  await exitTutorial(page);
  // The next puzzle wears the season.
  await page.evaluate(() => localStorage.removeItem('mosaic-plus-tips-v1'));
  await page.locator('#new-puzzle-button').click();
  const tip = page.locator('#tip-dialog');
  if (TIP_AT_EVERY_PUZZLE) {
    await expect(tip).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#tip-text')).toHaveText('Your color palette takes turns with the Seasonal themes. Would you like to lock it instead?');
    await expect(page.locator('#tip-follow-toggle')).toBeChecked();
    await expect(page.locator('#tip-lock-toggle')).not.toBeChecked();
    await page.keyboard.press('Escape');
  }
  await expect.poll(async () => (await colors())[1], { timeout: 30_000 }).not.toBe('garden');
  expect((await colors())[0]).toBe('');
});

test('the first page has Random everything! too, over the palettes and the seasons', { tag: '@phone' }, async ({ page }) => {
  await page.goto('/');
  const first = page.locator('#first-dialog');
  await expect(first).toBeVisible({ timeout: 30_000 });
  const [follow, random] = [page.locator('#first-follow'), first.getByRole('checkbox', { name: 'Random everything!' })];
  const pressed = first.locator('[data-preset][aria-pressed="true"]');
  const saved = () => page.evaluate(() => {
    const { lockedColors, rotatedTo, randomAll } = JSON.parse(localStorage.getItem('mosaic-plus-settings-v1') ?? '{}');
    return [randomAll, lockedColors, rotatedTo];
  });
  await first.locator('[data-preset="ocean"]').click();
  await random.click();
  await expect(random).toBeChecked();
  await expect(pressed).toHaveCount(0);
  await expect(follow).toHaveAttribute('aria-disabled', 'true');
  expect((await saved())[0]).toBe(true);
  await expectNoAxeViolations(page, 'first page with Random everything!');
  // Off in each way: the box itself, the one that is grayed out, and a palette.
  await random.click();
  await expect(pressed).toHaveText('Ocean');
  expect(await saved()).toEqual([false, 'ocean', 'ocean']);
  await random.click();
  await page.locator('label[for="first-follow"] strong').click({ force: true });
  await expect(random).not.toBeChecked();
  await expect(follow).not.toBeChecked();
  expect(await saved()).toEqual([false, 'ocean', 'ocean']);
  await random.click();
  await first.locator('[data-preset="garden"]').click();
  await expect(random).not.toBeChecked();
  await expect(pressed).toHaveText('Garden');
  expect(await saved()).toEqual([false, 'garden', 'garden']);
  // It goes on into the game.
  await random.click();
  await page.locator('#first-next').click();
  await exitTutorial(page);
  await page.locator('#settings-button').click();
  await expect(page.locator('#random-all-toggle')).toBeChecked();
});

test('Game Information has no axe issues', async ({ page }) => {
  await openFirst(page);
  await expect(page.locator('#help-title')).toHaveText('Game Information');
  await expect(page.locator('#tour-button')).toBeVisible();
  await expectNoAxeViolations(page, 'Game Information');
  // The buttons are over the part that scrolls, always in view (owner, 2026-12-27): the tutorial, the same as text (owner, 2026-12-30), the tour.
  await page.setViewportSize({ width: 320, height: 568 });
  await page.locator('#help-dialog .help-body').evaluate((body) => body.scrollTo(0, body.scrollHeight));
  let last: Box | undefined;
  for (const id of ['tutorial-button', 'rules-button', 'tour-button']) {
    await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: 1 });
    const box = (await page.locator(`#${id}`).boundingBox())!;
    if (last) {
      expect(box.y).toBeGreaterThanOrEqual(last.y + last.height);
      expect(box.y - last.y - last.height).toBeLessThan(16);
    }
    last = box;
  }
});

test('How to Play (Text version) lies over Game Information, and gives it back', { tag: '@phone' }, async ({ page }) => {
  const help = await openFirst(page);
  await page.getByRole('button', { name: 'How to Play (Text version)' }).click();
  const rules = page.locator('#rules-dialog');
  await expect(rules).toBeVisible();
  await expect(rules.locator('h2, h3')).toHaveText(['How to Play', 'The goal', 'Marking tiles', 'Computer/desktop']);
  await expectNoAxeViolations(page, 'How to Play');
  await rules.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(rules).toBeHidden();
  await expect(help).toBeVisible();
  await expect(page.locator('#rules-button')).toBeFocused();
});

test('the music stops while the tutorial is open, and goes on after it', async ({ page }) => {
  await openGame(page);
  const paused = () => page.locator('#music-audio').evaluate((audio) => (audio as HTMLAudioElement).paused);
  await page.locator('#music-header-button').click();
  await expect.poll(paused, { timeout: 15_000 }).toBe(false);
  await page.locator('#help-button').click();
  await page.locator('#tutorial-button').click();
  await startTutorial(page);
  expect(await paused()).toBe(true);
  await exitTutorial(page);
  await expect.poll(paused).toBe(false);
});

test('music turned on on the first page plays on in the tutorial, but not when Game Information opens it', { tag: '@phone' }, async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#first-dialog')).toBeVisible({ timeout: 30_000 });
  const paused = () => page.locator('#music-audio').evaluate((audio) => (audio as HTMLAudioElement).paused);
  // Of the standard music only: the player has chosen no season yet (owner, 2026-12-28).
  const track = () => currentTrack(page);
  const standard = async () => {
    expect(EVERYDAY_TRACK_IDS).toContain(await track());
    expect(await page.locator('#music-audio').getAttribute('src')).toBe(findMusicTrack(await track())!.file);
  };
  await page.locator('#first-music-button').click();
  await expect.poll(paused, { timeout: 15_000 }).toBe(false);
  await standard();
  expect(await track()).toBe('main-title');
  await expect(page.locator('#music-audio')).toHaveJSProperty('loop', true);
  // Press and hold goes to the next song, and the music stays on; the press that ends it does not turn it off.
  await expect(page.locator('#first-music-hold')).toHaveText('Press and hold for next track.');
  await page.locator('#first-music-button').click({ delay: 900 });
  await expect.poll(track).not.toBe('main-title');
  await expect(page.locator('#first-music-button')).toHaveAttribute('aria-pressed', 'true');
  await standard();
  await expect.poll(paused, { timeout: 15_000 }).toBe(false);
  // One track follows another, and still none of a season.
  for (let next = 0; next < 6; next += 1) {
    const before = await track();
    await page.locator('#first-music-button').click({ delay: 900 });
    await expect.poll(track).not.toBe(before);
    await standard();
  }
  await page.locator('#first-next').click();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 1 of 7');
  expect(await paused()).toBe(false);
  await standard();
  await page.locator('.tutorial-start').click();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '2');
  expect(await paused()).toBe(false);
  await exitTutorial(page);
  expect(await paused()).toBe(false);
  await page.locator('#help-button').click();
  await page.locator('#tutorial-button').click();
  await expect(page.locator('#tutorial-dialog')).toBeVisible();
  expect(await paused()).toBe(true);
});

test('the first board is Small at Relaxing, in the colors that Game Information showed', async ({ page }) => {
  await openFirst(page);
  const key = () => page.locator('.legend-swatch').evaluateAll((all) => all.map((each) => getComputedStyle(each).backgroundColor));
  const shown = await key();
  await expect(page.locator('.cell')).toHaveCount(6 * 10, { timeout: 30_000 });
  expect(await key()).toEqual(shown);
  await letsPlay(page);
  await page.mouse.move(0, 0);
  await expect.poll(() => page.locator('.cell').last().evaluate((cell) => getComputedStyle(cell).backgroundColor)).toBe(shown[0]);
  await expect(page.locator('#difficulty-label')).toHaveText(/Small/);
});

test('a first game has the timer, Check, no music, and the season beside the standard music and animations', async ({ page }) => {
  await openFirst(page);
  await letsPlay(page);
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#check-button')).toBeVisible();
  await page.locator('#settings-button').click();
  for (const id of ['high-scores', 'mistake-check', 'standard-too']) await expect(page.locator(`#${id}-toggle`)).toBeChecked();
  await expect(page.locator('#settings-music-button')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#music-volume')).toHaveValue('50');
  await expect(page.locator('#sound-volume')).toHaveValue('100');
  const season = seasonOfMonth(new Date().getMonth());
  if (season) await expect(page.locator(`#season-${season}-toggle`)).toBeChecked();
  await expect(page.locator('#season-list [data-season]:checked:not([data-holiday])')).toHaveCount(season ? 1 : 0);
});

interface Done {
  /** What there was when the task of the page was done: its number, and Next, the words and the big check mark. */
  step: string;
  weight: string;
  color: string;
  words: string;
  check: boolean;
}

/**
 * Writes down each time that a page is done. The next page comes a second after it, a quarter of that here, so looking for it
 * could be too late. `again`: presses Show me again there and then, that often.
 */
async function recordDone(page: Page, again = 0): Promise<() => Promise<Done[]>> {
  const done = await page.locator('#tutorial-next').evaluateHandle((next, times) => {
    const seen: Done[] = [];
    let left = times;
    new MutationObserver(() => {
      if (!next.classList.contains('is-done')) return;
      const stage = document.querySelector('#tutorial-stage')!;
      const { fontWeight, backgroundColor } = getComputedStyle(next);
      seen.push({
        step: document.querySelector<HTMLElement>('#tutorial-step')!.dataset.page!,
        weight: fontWeight,
        color: backgroundColor,
        words: [...stage.querySelectorAll('.tutorial-turn')].at(-1)!.textContent!,
        check: Boolean(stage.querySelector('.tutorial-check.is-big')),
      });
      if (left > 0) document.querySelector<HTMLElement>('#tutorial-again')!.click();
      left -= 1;
    }).observe(next, { attributeFilter: ['class'] });
    return seen;
  }, again);
  return () => done.evaluate((seen) => seen);
}

/** Page 1 has a button of its own: the cat wakes and leaps away, and page 2 comes. */
async function startTutorial(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Let’s get started!' }).click();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '2');
}

test('the tutorial fills the screen, goes through its pages, and gives Game Information back', { tag: '@phone' }, async ({ page }) => {
  const help = await openFirst(page);
  const button = page.getByRole('button', { name: 'How to Play Quick Interactive Tutorial' });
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
    for (const part of [page.locator('#tutorial-stage').getByText('Mowzer’s Mosaic is a puzzle game.'), page.locator('#tutorial-stage').getByText('The goal is to solve all the puzzle ‘clues’'), cat, start]) {
      await expect(part).toBeInViewport({ ratio: 1 });
    }
  }
  await page.setViewportSize(view);
  for (const button of [previous, again, next]) await expect(button).toBeHidden();
  await expectNoAxeViolations(page, 'tutorial, page 1');
  // It wakes and leaps off at our right, and nothing scrolls after it. A second press changes nothing.
  // All of it in one go: on a busy machine the next page is there before a second press of the mouse is.
  const leap = await start.evaluate((button: HTMLElement) => {
    button.focus();
    button.click();
    button.click();
    const stage = document.querySelector('#tutorial-stage')!;
    const cats = [...stage.querySelectorAll('.tutorial-cat-awake')];
    const step = document.querySelector<HTMLElement>('#tutorial-step')!.dataset.page;
    const [leap] = cats[0]!.getAnimations() as [Animation];
    leap.pause();
    leap.currentTime = Number(leap.effect!.getComputedTiming().endTime);
    const gone = cats[0]!.getBoundingClientRect().left >= stage.getBoundingClientRect().right;
    return { cats: cats.length, step, gone, scrolled: stage.scrollLeft };
  });
  expect(leap).toEqual({ cats: 1, step: '1', gone: true, scrolled: 0 });
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '2');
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
  for (let at = 2; at <= 17; at += 1) {
    await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', String(at));
    // The rest of the board counts as one page (owner, 2026-12-27).
    await expect(page.locator('#tutorial-step')).toHaveText(`Page ${Math.min(at, 6)} of 7`);
    if (at < 17) await next.click();
  }
  // The Training Seed's board, all of it in view.
  const board = tutorial.locator('.tutorial-board');
  await expect(board.locator('.cell')).toHaveCount(36);
  await expect(board.locator('.cell').first()).toHaveText('4');
  await expect(board).toBeInViewport({ ratio: 1 });
  await expect(next).toBeFocused();
  await expectNoAxeViolations(page, 'tutorial');
  await previous.click();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '16');
  // The X goes to the last page, Previous from there to the one before, and the X of the last page to the board, not to Game Information.
  await tutorial.getByRole('button', { name: 'Skip to the last page of the tutorial' }).click();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 7 of 7');
  await expect(tutorial.locator('.tutorial-ways')).toBeVisible();
  await tutorial.getByRole('button', { name: 'Exit the tutorial' }).click();
  await expect(tutorial).toBeHidden();
  await expect(help).toBeHidden();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  // It opens at its first page again.
  await page.locator('#help-button').click();
  await button.click();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '1');
});

test('with motion reduced the first page of the tutorial goes on at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openFirst(page);
  await page.locator('#tutorial-button').click();
  await page.getByRole('button', { name: 'Let’s get started!' }).click();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '2', { timeout: 500 });
});

test('the back button of a browser that tells of it goes to the page before, and nothing goes into the history', { tag: '@phone' }, async ({ page }) => {
  const { back, watching } = await backButton(page);
  const help = await openFirst(page);
  const tutorial = page.locator('#tutorial-dialog');
  const step = page.locator('#tutorial-step');
  const next = tutorial.getByRole('button', { name: 'Next', exact: true });
  // An installed game closes its own window only while its history is this short.
  const length = await page.evaluate(() => history.length);
  await page.locator('#tutorial-button').click();
  await startTutorial(page);
  await next.click();
  await expect(step).toHaveAttribute('data-page', '3');
  await back();
  await expect(step).toHaveAttribute('data-page', '2');
  await next.click();
  await tutorial.getByRole('button', { name: 'Previous', exact: true }).click();
  await expect(step).toHaveAttribute('data-page', '2');
  await back();
  await expect(step).toHaveAttribute('data-page', '1');
  await back();
  await expect(tutorial).toBeHidden();
  await expect(help).toBeVisible();
  // Escape leaves from any page, and no watcher stays behind.
  await page.locator('#tutorial-button').click();
  await startTutorial(page);
  await page.keyboard.press('Escape');
  await expect(tutorial).toBeHidden();
  await expect(help).toBeVisible();
  // The dialog says that it has closed a moment after it is gone.
  await expect.poll(watching).toBe(0);
  expect(await page.evaluate(() => history.length)).toBe(length);
});

test('the X of any page but the last goes to the last one, also in another tutorial puzzle, and the back button leads on from there', { tag: '@phone' }, async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(window, 'CloseWatcher'));
  await openFirst(page);
  const close = page.locator('#tutorial-close');
  const step = page.locator('#tutorial-step');
  await page.locator('#tutorial-button').click();
  await startTutorial(page);
  await close.click();
  await expect(step).toHaveAttribute('data-page', '18');
  await page.evaluate(() => history.back());
  await expect(step).toHaveAttribute('data-page', '17');
  await close.click();
  await page.getByRole('button', { name: 'Play another tutorial puzzle' }).click();
  await expect(step).toHaveText('Another tutorial puzzle');
  await close.click();
  await expect(step).toHaveAttribute('data-page', '18');
  await close.click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => history.state)).toBeNull();
  // A quick two presses do not skip the last page.
  await page.locator('#help-button').click();
  await page.locator('#tutorial-button').click();
  await close.dblclick();
  await expect(step).toHaveAttribute('data-page', '18');
  await expect(page.locator('#tutorial-dialog')).toBeVisible();
});

for (const kind of ['with', 'without'] as const) test(`the back button leads from page 1 of the tutorial to the very first page, ${kind} a CloseWatcher`, { tag: '@phone' }, async ({ page }) => {
  const watcher = kind === 'with' ? await backButton(page) : undefined;
  if (!watcher) await page.addInitScript(() => Reflect.deleteProperty(window, 'CloseWatcher'));
  const back = () => watcher?.back() ?? page.evaluate(() => history.back());
  await page.goto('/');
  const first = page.locator('#first-dialog');
  const tutorial = page.locator('#tutorial-dialog');
  const step = page.locator('#tutorial-step');
  await expect(first).toBeVisible({ timeout: 30_000 });
  await page.locator('#first-music-button').click();
  await page.locator('#first-dialog .preset-button').nth(1).click();
  // Twice, for the way back must not wear out.
  for (let round = 0; round < 2; round += 1) {
    await page.locator('#first-next').click();
    await expect(step).toHaveAttribute('data-page', '1');
    await expect(first).toBeHidden();
    await startTutorial(page);
    await back();
    await expect(step).toHaveAttribute('data-page', '1');
    await back();
    await expect(tutorial).toBeHidden();
    await expect(first).toBeVisible();
    // It stays, and what was chosen stays too.
    await page.waitForTimeout(300);
    await expect(first).toBeVisible();
    await expect(page.locator('#first-music-button')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#first-dialog .preset-button').nth(1)).toHaveAttribute('aria-pressed', 'true');
  }
  // And from there on as ever.
  await passFirstPage(page);
  await exitTutorial(page);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('without that the back button goes to the page before in the tutorial, and leaves it from the first', { tag: '@phone' }, async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(window, 'CloseWatcher'));
  const help = await openFirst(page);
  const tutorial = page.locator('#tutorial-dialog');
  const step = page.locator('#tutorial-step');
  const next = tutorial.getByRole('button', { name: 'Next', exact: true });
  await page.locator('#tutorial-button').click();
  await startTutorial(page);
  await next.click();
  await expect(step).toHaveAttribute('data-page', '3');
  // Game Information is still under it, and does not take the back button for itself.
  await expect(help).toHaveAttribute('closedby', 'none');
  await page.evaluate(() => history.back());
  await expect(step).toHaveAttribute('data-page', '2');
  // Previous and Next are in step with it.
  await next.click();
  await tutorial.getByRole('button', { name: 'Previous', exact: true }).click();
  await expect(step).toHaveAttribute('data-page', '2');
  await page.evaluate(() => history.back());
  await expect(step).toHaveAttribute('data-page', '1');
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

/** The parts of one half of a tutorial page. */
function half(page: Page, name: string) {
  const box = page.locator('#tutorial-dialog').getByRole('group', { name, exact: true, includeHidden: true });
  return { box, tiles: box.locator('.cell'), word: box.locator('.tutorial-state'), lines: box.locator('.tutorial-lines'), turn: box.locator('.tutorial-turn'), praise: box.locator('.tutorial-praise') };
}
type Half = ReturnType<typeof half>;

interface Shown {
  /** The words over the tiles, one after the other, and those of the bursts. */
  words: string[];
  bursts: string[];
  /** A burst was over the tiles or the words, too far from the tiles, or partly out of view. */
  covered: boolean;
}

/** Writes down what the cat does in one half. It is quick: looking now and then would miss some of it. Call it before the cat comes. */
async function record({ box }: Half): Promise<() => Promise<Shown>> {
  const shown = await box.evaluateHandle((part) => {
    const seen: Shown = { words: [], bursts: [], covered: false };
    const word = part.querySelector('.tutorial-state')!;
    new MutationObserver(() => {
      // The half begins with Unknown, which is not the cat's.
      if (word.textContent && (seen.words.length || word.textContent !== 'Unknown')) seen.words.push(word.textContent);
    }).observe(word, { childList: true });
    const [tiles, lines, stage] = [part.querySelector('.tutorial-tile')!, part.querySelector('.tutorial-lines')!, part.closest('#tutorial-stage')!];
    new MutationObserver((changes) => {
      for (const node of changes.flatMap(({ addedNodes }) => [...addedNodes])) {
        if (!(node instanceof HTMLElement) || !node.matches('.tutorial-burst')) continue;
        seen.bursts.push(node.textContent!);
        // Its place without its turn and its pop. The points of the burst may touch, the middle may not.
        const [left, top, right, bottom] = [node.offsetLeft, node.offsetTop, node.offsetLeft + node.offsetWidth, node.offsetTop + node.offsetHeight];
        const over = (other: Element) => {
          const rect = other.getBoundingClientRect();
          return left + 4 < rect.right && right - 4 > rect.left && top + 4 < rect.bottom && bottom - 4 > rect.top;
        };
        const view = stage.getBoundingClientRect();
        // It is there for the paw: beside the tile, or right over the row.
        const row = tiles.getBoundingClientRect();
        const near = Math.abs(bottom - row.top) < 8 || (Math.abs(right - row.left) < 8 && top < row.bottom && bottom > row.top);
        if (!near || over(tiles) || over(lines) || (word.textContent && over(word)) || left < view.left || right > view.right || bottom > view.bottom) seen.covered = true;
      }
    }).observe(part.parentElement!, { childList: true, subtree: true });
    return seen;
  });
  return () => shown.evaluate((seen) => seen);
}

/** A press and hold: a finger that stays, or the right button. */
async function holdTile({ tiles, word }: Half, state: string, hasTouch: boolean): Promise<void> {
  const tile = tiles.first();
  if (!hasTouch) await tile.click({ button: 'right' });
  else await tile.dispatchEvent('pointerdown', { pointerType: 'touch', button: 0 });
  await expect(word).toHaveText(state);
  if (hasTouch) await tile.dispatchEvent('pointerup', { pointerType: 'touch', button: 0 });
}

/** The last hold of a page: the page may be gone before one could look at the tile. */
async function finishHold({ tiles }: Half, hasTouch: boolean): Promise<void> {
  const tile = tiles.first();
  if (!hasTouch) {
    await tile.click({ button: 'right' });
    return;
  }
  await tile.evaluate(async (cell) => {
    const event = (type: string) => cell.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', button: 0, bubbles: true }));
    event('pointerdown');
    await new Promise((go) => setTimeout(go, 590));
    event('pointerup');
  });
}

const GO_ROUND = { tap: ['Filled', 'Clear', 'Unknown'], hold: ['Clear', 'Filled', 'Unknown'] } as const;

test('page 2 of the tutorial teaches the touch, and then the touch-hold under it', { tag: '@phone' }, async ({ page, hasTouch }) => {
  test.slow();
  await openFirst(page);
  await page.locator('#tutorial-button').click();
  const tutorial = page.locator('#tutorial-dialog');
  const next = tutorial.getByRole('button', { name: 'Next', exact: true });
  const colored = await page.locator('#tutorial-next').evaluate((button) => getComputedStyle(button).backgroundColor);
  await startTutorial(page);
  const [tap, hold] = [half(page, 'Touch'), half(page, 'Touch-hold')];
  await expect(next).not.toHaveCSS('background-color', colored);
  await expect(next).toHaveCSS('font-weight', '400');
  await expect(tap.word).toHaveText('Unknown');
  await expect(hold.box).toBeHidden();
  const tapShown = await record(tap);
  // The words come under it, line by line, and then the paw.
  const lines = tap.lines.locator('p');
  await expect(lines.nth(0)).toHaveClass(/is-shown/);
  await expect(lines.nth(1)).toHaveText('This tile is “unknown” right now.');
  await expect(lines.nth(2)).toHaveClass(/is-shown/);
  const [tile, words] = [(await tap.tiles.boundingBox())!, (await tap.lines.boundingBox())!];
  expect(words.y).toBeGreaterThan(tile.y + tile.height);
  await expect(tutorial.locator('.hint-paw')).toBeAttached();
  await expect(tap.turn).toContainText('Your Turn', { timeout: 15_000 });
  expect(await tapShown()).toEqual({ words: [...GO_ROUND.tap], bursts: ['touch!', 'touch!', 'touch!'], covered: false });
  await expect(tap.turn).toContainText('Touch the tile. Do it 3 times.');
  await expect(tutorial.locator('.hint-paw')).toHaveCount(0);
  await expect(tap.turn).toHaveCSS('opacity', '1');
  await expect(tap.lines).toHaveCSS('opacity', '0');
  await expectNoAxeViolations(page, 'tutorial, page 2');
  for (const state of GO_ROUND.tap) {
    await expect(hold.box).toBeHidden();
    await tap.tiles.click();
    await expect(tap.word).toHaveText(state);
  }
  await expect(tutorial.locator('.tutorial-check.is-big')).toBeAttached();
  await expect(tap.turn).toHaveText('Touch the tile.');

  const holdShown = await record(hold);
  // The lower half comes, all of it in view with the upper one, and nothing in the upper one has moved.
  await expect(hold.box).toBeVisible();
  await expect(next).toHaveCSS('font-weight', '400');
  await expect(hold.lines).toHaveText('Touch-hold to reverse order.');
  expect((await tap.tiles.boundingBox())!).toEqual(tile);
  for (const part of [tap.tiles, tap.turn, hold.tiles, hold.lines]) await expect(part).toBeInViewport({ ratio: 1 });
  // The upper tile still answers while the cat shows the lower one, and that does not send the cat away.
  await tap.tiles.click();
  await expect(tap.word).toHaveText('Filled');
  await expect(hold.turn).toContainText('Touch-hold the tile. Do it 3 times.', { timeout: 20_000 });
  expect(await holdShown()).toEqual({ words: [...GO_ROUND.hold], bursts: ['touch-hold!', 'touch-hold!', 'touch-hold!'], covered: false });
  await expect(tap.word).toHaveText('Filled');
  await expect(hold.turn).toHaveCSS('opacity', '1');
  await expectNoAxeViolations(page, 'tutorial, page 2, both halves');
  // A tap does what it does in the game, and is not what this half asks.
  await expect(tutorial.locator('.tutorial-check')).toHaveCount(0);
  for (const state of GO_ROUND.tap) {
    await hold.tiles.click();
    await expect(hold.word).toHaveText(state);
  }
  await expect(tutorial.locator('.tutorial-check')).toHaveCount(0);
  await tap.tiles.click();
  await expect(tap.word).toHaveText('Clear');
  const done = await recordDone(page);
  // By the keyboard too.
  await hold.tiles.press('x');
  await expect(hold.word).toHaveText('Clear');
  await holdTile(hold, 'Filled', hasTouch);
  await expect(next).toHaveCSS('font-weight', '400');
  await finishHold(hold, hasTouch);
  // The next page comes by itself.
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '3');
  expect(await done()).toEqual([{ step: '2', weight: '700', color: expect.any(String), words: 'Touch-hold the tile.', check: true }]);
  // Back again nothing on it is done yet, and it stays.
  await tutorial.getByRole('button', { name: 'Previous', exact: true }).click();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '2');
  await expect(next).toHaveCSS('font-weight', '400');
  await expect(half(page, 'Touch-hold').box).toBeHidden();
  await expect(half(page, 'Touch').turn).toContainText('Your Turn', { timeout: 15_000 });
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '2');
});

test('a press while the cat shows sends it away, and counts as the player’s', { tag: '@phone' }, async ({ page, hasTouch }) => {
  test.slow();
  await openFirst(page);
  await page.locator('#tutorial-button').click();
  const tutorial = page.locator('#tutorial-dialog');
  const step = page.locator('#tutorial-step');
  await startTutorial(page);
  const nothingShows = async () => {
    expect(await tutorial.locator('.hint-paw, .tutorial-burst').count()).toBe(0);
  };
  // On a tile, before the cat is there: one of three.
  const [tap, hold] = [half(page, 'Touch'), half(page, 'Touch-hold')];
  await tap.tiles.click();
  await expect(tap.word).toHaveText('Filled');
  await expect(tap.turn).toContainText('Your Turn');
  await tap.tiles.click();
  await tap.tiles.click();
  await expect(tap.praise).toHaveText('Well done!');
  // Beside the tile, when the paw is on it.
  await expect(hold.box).toBeVisible();
  await tutorial.locator('.hint-paw').waitFor({ state: 'attached', timeout: 15_000 });
  await hold.lines.dispatchEvent('pointerdown', { pointerType: 'touch', button: 0 });
  await nothingShows();
  await expect(hold.word).toHaveText('Unknown');
  await expect(hold.turn).toContainText('Your Turn');
  // The cat does not come back.
  await page.waitForTimeout(1200);
  await nothingShows();
  await expect(hold.word).toHaveText('Unknown');
  for (const state of GO_ROUND.hold.slice(0, 2)) await holdTile(hold, state, hasTouch);
  await finishHold(hold, hasTouch);
  await expect(step).toHaveAttribute('data-page', '3');
  // The buttons around the page are no such press.
  await page.locator('#tutorial-step').click();
  await expect(half(page, 'Touch+slide').turn).toContainText('Your Turn');
  await page.locator('#tutorial-again').click();
  await expect(half(page, 'Touch+slide').turn).toHaveText('');
  await expect(tutorial.locator('.hint-paw')).toBeAttached({ timeout: 2500 });
  // On the board: the first tile of the area, in the middle of the slide of the cat.
  await page.locator('#tutorial-next').click();
  await expect(step).toHaveAttribute('data-page', '4');
  await page.locator('#tutorial-next').click();
  await expect(step).toHaveAttribute('data-page', '5');
  const tiles = tutorial.locator('.tutorial-board button');
  const filled = tutorial.locator('.tutorial-board button.is-filled');
  await page.waitForFunction(() => document.querySelectorAll('.tutorial-board button.is-filled').length >= 3, undefined, { timeout: 20_000 });
  await tiles.nth(8).click();
  await nothingShows();
  await expect(filled).toHaveCount(1);
  await expect(tiles.nth(8)).toHaveClass(/is-filled/);
  await expect(tutorial.locator('.tutorial-turn')).toContainText('Your Turn');
});

test('Show me again brings the cat to the half that is played, and to both when they are done', { tag: '@phone' }, async ({ page, hasTouch }) => {
  test.slow();
  await openFirst(page);
  await page.locator('#tutorial-button').click();
  const tutorial = page.locator('#tutorial-dialog');
  const again = tutorial.getByRole('button', { name: 'Show me again' });
  await startTutorial(page);
  const [tap, hold] = [half(page, 'Touch'), half(page, 'Touch-hold')];
  // In the first half: the words are there at once, and only the cat comes.
  await again.click();
  expect(await tap.lines.locator('p').evaluateAll((all) => all.every((line) => line.classList.contains('is-shown')))).toBe(true);
  await expect(tutorial.locator('.hint-paw')).toBeAttached({ timeout: 2500 });
  await expect(hold.box).toBeHidden();
  await expect(tap.turn).toContainText('Your Turn', { timeout: 15_000 });
  for (let time = 0; time < 3; time += 1) await tap.tiles.click();
  // In the second one the first stays as it is.
  await expect(hold.box).toBeVisible();
  await tap.tiles.click();
  await again.click();
  await expect(tap.word).toHaveText('Filled');
  await expect(hold.turn).toContainText('Your Turn', { timeout: 15_000 });
  await expect(tap.word).toHaveText('Filled');
  const done = await recordDone(page, 1);
  for (const state of GO_ROUND.hold.slice(0, 2)) await holdTile(hold, state, hasTouch);
  // Both are done, and it is pressed before the next page comes: the one, and then the other, and the page stays.
  await finishHold(hold, hasTouch);
  await expect(tap.turn).toHaveText('');
  await expect(tap.word).toHaveText('Unknown');
  await expect(hold.turn).toHaveText('Touch-hold the tile.');
  await expect(tap.turn).toContainText('Your Turn', { timeout: 15_000 });
  await expect(hold.turn).toHaveText('');
  await expect(hold.turn).toContainText('Your Turn', { timeout: 15_000 });
  await expect(tutorial.locator('#tutorial-next')).toHaveCSS('font-weight', '700');
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '2');
  expect(await done()).toHaveLength(1);
  // Done anew, it goes on.
  for (const state of GO_ROUND.hold) {
    if (state === 'Unknown') await finishHold(hold, hasTouch);
    else await holdTile(hold, state, hasTouch);
  }
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '2');
  for (let time = 0; time < 3; time += 1) await tap.tiles.click();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '3');
});

test('page 3 of the tutorial teaches the slide, and then the slide after a hold', { tag: '@phone' }, async ({ page, hasTouch }) => {
  test.slow();
  await openFirst(page);
  await page.locator('#tutorial-button').click();
  const tutorial = page.locator('#tutorial-dialog');
  const next = tutorial.getByRole('button', { name: 'Next', exact: true });
  await startTutorial(page);
  await next.click();
  const [slide, hold] = [half(page, 'Touch+slide'), half(page, 'Touch-hold... slide')];
  let shownNext: Awaited<ReturnType<typeof record>> | undefined;
  for (const [part, isHold, states] of [[slide, false, GO_ROUND.tap], [hold, true, GO_ROUND.hold]] as const) {
    const { box, tiles, word, lines, turn } = part;
    const all = async (state: string) => {
      for (let tile = 0; tile < 5; tile += 1) await expect(tiles.nth(tile)).toHaveAccessibleName(`Tile ${tile + 1}, ${state.toLowerCase()}`);
    };
    const shown = shownNext ?? (await record(part));
    await expect(box).toBeVisible();
    await expect(tiles).toHaveCount(5);
    await expect(lines).toHaveText(`You can mark many tiles at once by “${isHold ? 'touch-hold... slide' : 'touch+slide'}”!`);
    await expect(turn).toContainText('Your Turn', { timeout: 25_000 });
    expect(await shown()).toEqual({ words: [...states], bursts: Array(3).fill(isHold ? 'touch-hold... slide!' : 'touch+slide!'), covered: false });
    await expect(turn).toHaveCSS('opacity', '1');
    await expectNoAxeViolations(page, `tutorial, page 3, ${isHold ? 'lower' : 'upper'} half`);

    const boxes = await Promise.all([0, 4].map(async (tile) => (await tiles.nth(tile).boundingBox())!));
    const [from, to] = boxes.map(({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 })) as [{ x: number; y: number }, { x: number; y: number }];
    // Tapped one by one they are marked, as in the game, but that is no slide.
    // While they are mixed there is no word over them, and nothing moves.
    await expect(tutorial.locator('.tutorial-check')).toHaveCount(0);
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
    const keys = async () => {
      // The mark key held, and the arrows.
      await tiles.first().focus();
      await page.keyboard.down(isHold ? 'x' : ' ');
      for (let tile = 1; tile < 5; tile += 1) await page.keyboard.press('ArrowRight');
      await page.keyboard.up(isHold ? 'x' : ' ');
      await all(states[0]);
    };
    const done = await recordDone(page);
    await expect(turn).not.toContainText('times');
    // The lower half begins soon after the first slide.
    if (!isHold) shownNext = await record(hold);
    // One is enough (TAF, 2027-01-02): the upper half stays there to play with, and after the one of the lower half the page is gone.
    for (const [nr, state] of states.slice(0, isHold ? 1 : 3).entries()) {
      await expect(next).toHaveCSS('font-weight', '400');
      const [start, ...others] = ways[nr]!;
      const under = [0, 2, 4][nr]!;
      if (hasTouch) {
        const finger = (type: string, { x, y }: { x: number; y: number }) =>
          tiles.nth(under).dispatchEvent(type, { pointerType: 'touch', pointerId: 7, button: 0, clientX: x, clientY: y, bubbles: true });
        await finger('pointerdown', start);
        if (isHold) await expect(tiles.nth(under)).toHaveAccessibleName(`Tile ${under + 1}, ${state.toLowerCase()}`);
        for (const other of others) await finger('pointermove', other);
        await finger('pointerup', others.at(-1)!);
      } else {
        const button = isHold ? 'right' : 'left';
        await page.mouse.move(start.x, start.y);
        await page.mouse.down({ button });
        for (const { x, y } of others) await page.mouse.move(x, y, { steps: 6 });
        await page.mouse.up({ button });
      }
      if (!isHold) await all(state);
      if (!isHold && nr === 0) await expect(turn).toHaveText('Touch any tile, then slide to all the others.');
    }
    if (isHold) {
      await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '4');
      expect(await done()).toMatchObject([{ step: '3', weight: '700', check: true }]);
    } else await keys();
  }
});

test('both halves of the tile pages fit a small phone', async ({ page }) => {
  test.slow();
  await openFirst(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#tutorial-button').click();
  await startTutorial(page);
  for (const names of [['Touch', 'Touch-hold'], ['Touch+slide', 'Touch-hold... slide']] as const) {
    const [upper, lower] = names.map((name) => half(page, name)) as [Half, Half];
    // As it looks when both are there, with all of their words.
    await lower.box.evaluate((box) => box.classList.add('is-begun'));
    for (const [width, height] of [[320, 568], [360, 640]] as const) {
      await page.setViewportSize({ width, height });
      for (const { tiles, lines } of [upper, lower]) {
        await expect(tiles.first()).toBeInViewport({ ratio: 1 });
        await expect(tiles.last()).toBeInViewport({ ratio: 1 });
        await expect(lines).toBeInViewport({ ratio: 1 });
      }
      expect(await page.locator('#tutorial-stage').evaluate((stage) => stage.scrollHeight - stage.clientHeight)).toBeLessThanOrEqual(1);
    }
    await page.setViewportSize({ width: 360, height: 640 });
    await page.locator('#tutorial-next').click();
  }
});

/** Opens the tutorial at this page. */
async function tutorialPage(page: Page, at: number): Promise<Locator> {
  await openFirst(page);
  await page.locator('#tutorial-button').click();
  await startTutorial(page);
  const next = page.locator('#tutorial-next');
  for (let here = 2; here < at; here += 1) await next.click();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', String(at));
  return page.locator('#tutorial-dialog');
}

test('page 4 of the tutorial tells what clues are, one text after another, and then goes on to the 9', { tag: ['@phone', '@realtime'] }, async ({ page }) => {
  test.slow();
  const tutorial = await tutorialPage(page, 4);
  const board = tutorial.locator('.tutorial-board');
  const texts = tutorial.locator('.tutorial-lines p.is-shown');
  await expect(texts).toHaveText(['These numbers are ‘clues’. They tell you how many tiles in their area should be ‘filled’.']);
  const first = Date.now();
  await expect(texts).toHaveCSS('opacity', '1');
  // All of the numbers come and go, and slowly.
  const flashes = await board.locator('.cell-clue').evaluateAll((clues) => clues.filter((clue) => clue.textContent).map((clue) => clue.getAnimations({ subtree: true }).map(({ effect }) => Number(effect!.getComputedTiming().duration))));
  expect(flashes).toHaveLength(13);
  for (const flash of flashes) expect(Math.min(...flash)).toBeGreaterThan(2000);
  // Only the number glows: a spot or a ring behind it looks as if clues get circled later (owner, 2026-12-27).
  const looks = await board.locator('.cell-clue').first().evaluate((clue) => {
    for (const flash of clue.getAnimations()) {
      flash.pause();
      flash.currentTime = 1100;
    }
    const look = { color: getComputedStyle(clue).color, halo: getComputedStyle(clue).textShadow, spot: getComputedStyle(clue, '::before').content };
    for (const flash of clue.getAnimations()) flash.play();
    return look;
  });
  expect(looks).toEqual({ color: 'rgb(255, 227, 110)', halo: expect.stringContaining('rgb(255, 216, 77)'), spot: 'none' });
  await expect(board.locator('.cell').first()).toHaveCSS('filter', 'none');
  const place = (await board.boundingBox())!;

  // In time to read it: the next text under it. Nothing flashes, and only the 9 and the tiles around it are plain to see.
  await expect(texts).toHaveCount(2, { timeout: 12_000 });
  const second = Date.now();
  expect(second - first).toBeGreaterThan(4000);
  await expect(texts.last()).toHaveText('Their area includes the surrounding tiles and the tile the clue is on.');
  expect((await board.boundingBox())!).toEqual(place);
  await expect(board.locator('.cell').first()).toHaveCSS('filter', /grayscale\(1\) blur/);
  await expect(board.locator('.is-area').first()).toHaveCSS('filter', 'none');
  expect(await board.locator('.cell-clue').evaluateAll((clues) => clues.flatMap((clue) => clue.getAnimations({ subtree: true })).length)).toBe(0);
  await expect(page.locator('#tutorial-says')).toHaveText('Their area includes the surrounding tiles and the tile the clue is on.');
  // When that can have been read too, with more time than the first had, the next page comes by itself (owner, 2026-12-28). The lesson of the 9 has a page
  // of its own (owner, 2026-12-28), with the board in the same place.
  const step = page.locator('#tutorial-step');
  const next = page.locator('#tutorial-next');
  await expect(next).toHaveClass(/is-waiting/);
  await expect(step).toHaveAttribute('data-page', '5', { timeout: 12_000 });
  expect(Date.now() - second).toBeGreaterThan(7000);
  await expect(texts).toHaveText(['This clue is ‘9’. That means all 9 of the tiles in its area must be ‘filled’.']);
  expect((await board.boundingBox())!).toEqual(place);
  await expect(tutorial.locator('.hint-paw')).toHaveCount(0);

  // Who presses while clues are explained gets the next text at once, and after the last one the next page. No tile is marked by that.
  await page.locator('#tutorial-previous').click();
  await expect(step).toHaveText('Page 4 of 7');
  await expect(texts).toHaveCount(1);
  await expect(board.locator('button')).toHaveCount(0);
  const tile = board.locator('.cell').first();
  await tile.click();
  await expect(texts).toHaveCount(2);
  // Show me again tells it from the start.
  await page.locator('#tutorial-again').click();
  await expect(texts).toHaveCount(1);
  await expect(board).toHaveClass(/is-flashing/);
  await tile.click();
  await expect(texts).toHaveCount(2);
  await tile.click();
  await expect(step).toHaveAttribute('data-page', '5');
  await expect(board.locator('.is-filled, .is-clear')).toHaveCount(0);
});

test('pages 2 and 3 have a note for who does it the other half’s way twice, until it is done right', { tag: '@phone' }, async ({ page, hasTouch }) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await tutorialPage(page, 2);
  for (const [name, right, wrong, tip] of [
    ['Touch', ' ', 'x', 'Try lifting your finger a little more quickly.'],
    ['Touch-hold', 'x', ' ', 'Keep your finger on the tile until the color changes.'],
    ['Touch+slide', ' ', 'x', 'Try moving a little more quickly from touch to slide.'],
    ['Touch-hold... slide', 'x', ' ', 'Pause a moment after touch to change the color before you slide.'],
  ] as const) {
    const { tiles, turn, box } = half(page, name);
    await expect(turn).toContainText('Your Turn', { timeout: 25_000 });
    const note = turn.locator('.tutorial-tip');
    const slide = async (key: string) => {
      await tiles.first().focus();
      await page.keyboard.down(key);
      for (let tile = 1; tile < (await tiles.count()); tile += 1) await page.keyboard.press('ArrowRight');
      await page.keyboard.up(key);
    };
    await slide(wrong);
    await expect(note).toHaveCount(0);
    await slide(wrong);
    await expect(note).toHaveText(tip);
    await expect(note).toBeInViewport({ ratio: 1 });
    // On a small phone too it is all there to read. (The scroll bar of a computer takes room that a phone has.)
    const view = page.viewportSize()!;
    for (const [width, height] of hasTouch ? ([[320, 568], [360, 640]] as const) : []) {
      await page.setViewportSize({ width, height });
      await expect(note).toBeInViewport({ ratio: 1 });
      expect(await box.evaluate((part) => part.querySelector('.tutorial-tip')!.getBoundingClientRect().bottom - part.getBoundingClientRect().bottom)).toBeLessThanOrEqual(1);
    }
    await page.setViewportSize(view);
    await expectNoAxeViolations(page, `tutorial, ${name}, with its note`);
    // It does not come twice, and goes with the first right one.
    await slide(wrong);
    await expect(note).toHaveCount(1);
    await slide(right);
    await expect(note).toHaveCount(0);
    // A slide is done with one.
    if ((await tiles.count()) > 1) continue;
    await slide(right);
    await slide(right);
  }
});

for (const { at, clue, tiles: count, across, words, state, already } of [
  { at: 5, clue: '9', tiles: 9, across: 3, words: 'This clue is ‘9’. That means all 9 of the tiles in its area must be ‘filled’.', state: 'filled', already: 0 },
  { at: 6, clue: '0', tiles: 4, across: 2, words: 'The 4 ‘unknown’ tiles must be ‘clear’.', state: 'clear', already: 0 },
  { at: 7, clue: '4', tiles: 4, across: 2, words: 'This clue is ‘4’ and is in a corner, so there are only 4 tiles in its area.', state: 'filled', already: 0 },
  { at: 8, clue: '6', tiles: 6, across: 3, words: 'This clue is ‘6’ and is on an edge, so there are only 6 tiles in its area.', state: 'filled', already: 1 },
  { at: 9, clue: '6', tiles: 6, across: 3, words: 'Here is another ‘6’ on the edge.', state: 'filled', already: 5 },
] as const) {
  // With one tile left the cat is too quick to be seen when the timers run fast.
  test(`page ${at} of the tutorial does the area of the ${clue}`, { tag: already === 5 ? ['@phone', '@realtime'] : '@phone' }, async ({ page, hasTouch }) => {
    test.slow();
    const tutorial = await tutorialPage(page, at);
    const board = tutorial.locator('.tutorial-board');
    const tiles = board.locator('button');
    // Looked for in every frame: for one tile the paw is soon gone.
    const pawComes = () => page.waitForFunction(() => document.querySelector('#tutorial-dialog .hint-paw'), undefined, { timeout: 10_000 });
    const turn = tutorial.locator('.tutorial-turn');
    const is = board.locator(`button.is-${state}`);
    await expect(board.locator('.is-the-clue')).toHaveText(clue);
    await expect(tiles).toHaveCount(count);
    await expect(is).toHaveCount(already);
    await expect(tutorial.locator('.tutorial-lines')).toContainText(words);
    // The cat does all of it, and then the tiles are as they were.
    // In every frame: `expect` looks twice a second, and the area is done for no longer than that when the timers run fast.
    await pawComes();
    await page.waitForFunction(([name, all]) => document.querySelectorAll(`.tutorial-board button.is-${name}`).length === all, [state, count] as const, { timeout: 20_000 });
    await expect(turn).toContainText('Your Turn', { timeout: 10_000 });
    await expect(is).toHaveCount(already);
    await expect(tutorial.locator('.tutorial-check')).toHaveCount(0);
    await expect(turn).toHaveCSS('opacity', '1');
    await expectNoAxeViolations(page, `tutorial, page ${at}`);

    // Along every row of the area in one stroke. It begins on a tile that is not done, or it would turn the others too.
    const middles = await tiles.evaluateAll((all) => all.map((tile) => {
      const { left, top, width, height } = tile.getBoundingClientRect();
      return { x: left + width / 2, y: top + height / 2 };
    }));
    const order = middles.map((_, index) => index).sort((one, other) => Math.floor(one / across) - Math.floor(other / across) || (Math.floor(one / across) % 2 ? other - one : one - other));
    // With the keys the arrows go down and stay in the area.
    await tiles.first().press('ArrowDown');
    await expect(tiles.nth(across)).toBeFocused();
    await tiles.nth(across).press('ArrowLeft');
    await expect(tiles.nth(across)).toBeFocused();
    const done = await recordDone(page);
    const todo = await tiles.evaluateAll((all, name) => all.map((tile) => !tile.classList.contains(name)), `is-${state}`);
    const start = order.findIndex((index) => todo[index]);
    const way = order.slice(start);
    const hold = state === 'clear';
    if (hasTouch) {
      const finger = (type: string, { x, y }: { x: number; y: number }) => tiles.nth(way[0]!).dispatchEvent(type, { pointerType: 'touch', pointerId: 7, button: 0, clientX: x, clientY: y, bubbles: true });
      await finger('pointerdown', middles[way[0]!]!);
      if (hold) await expect(is).toHaveCount(1);
      for (const index of way) await finger('pointermove', middles[index]!);
      await finger('pointerup', middles[way.at(-1)!]!);
    } else {
      const button = hold ? 'right' : 'left';
      await page.mouse.move(middles[way[0]!]!.x, middles[way[0]!]!.y);
      await page.mouse.down({ button });
      for (const index of way) await page.mouse.move(middles[index]!.x, middles[index]!.y, { steps: 3 });
      await page.mouse.up({ button });
    }
    await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', String(at + 1));
    expect(await done()).toMatchObject([{ step: String(at), weight: '700', words: 'Well done!', check: true }]);
  });
}

/** Marks a tile of the board with the keys: from unknown, Space fills it and X clears it. */
const markTile = (tutorial: Locator, square: number, state: number) => tutorial.locator(`button[data-square="${square}"]`).press(state === 1 ? ' ' : 'x');

test('the last lessons solve the board, the win animation plays over it, and then there is a choice of what to do next', { tag: '@phone' }, async ({ page }) => {
  test.slow();
  const tutorial = await tutorialPage(page, 10);
  const step = page.locator('#tutorial-step');
  const words = tutorial.locator('.tutorial-lines');
  const solved = page.waitForFunction(() => {
    const layer = document.querySelector('.celebration-layer.is-over-dialog');
    if (!layer?.childElementCount) return false;
    // Over the tutorial, and not under it.
    return { shown: layer.matches(':popover-open'), says: document.querySelector('.tutorial-turn')!.textContent, focused: document.querySelector('.tutorial-board')!.classList.contains('is-focused') };
  }, undefined, { timeout: 90_000 });
  for (const [nr, lesson] of LESSONS.entries()) {
    const at = nr + 5;
    if (at < 10) continue;
    await expect(step).toHaveAttribute('data-page', String(at));
    await expect(tutorial.locator('.is-the-clue')).toHaveAttribute('data-square', String(lesson.clue));
    // The same gold on an unknown, a filled and a clear tile (owner, 2026-12-27).
    await expect(tutorial.locator('.is-the-clue .cell-clue')).toHaveCSS('color', 'rgb(255, 227, 110)');
    await expect(words).toContainText(lesson.lines[0]!);
    // A press sends the cat away.
    await words.click();
    await expect(tutorial.locator('.tutorial-turn')).toContainText(lesson.ask);
    for (const square of lesson.cells) await markTile(tutorial, square, lesson.state);
  }
  expect(await (await solved).jsonValue()).toEqual({ shown: true, says: 'You solved it!', focused: false });
  // It ends by itself, and a second later the last page comes.
  await expect(step).toHaveAttribute('data-page', '18', { timeout: 30_000 });
  await expect(page.locator('.celebration-layer.is-over-dialog')).toHaveCount(0);
  await expect(tutorial.locator('.tutorial-ways button')).toHaveText([
    'Tour the puzzle screen and options', 'Play another tutorial puzzle', 'Get started with a puzzle', 'Choose puzzle size and difficulty', 'More about Mowzer’s Mosaic', 'Credits',
  ]);
  await expect(tutorial.locator('.tutorial-ways .primary')).toHaveText(['Tour the puzzle screen and options']);
  await expectNoAxeViolations(page, 'tutorial, last page');
});

test('the last page of the tutorial leads to the tour, a puzzle, the sizes, About and Credits', { tag: '@phone' }, async ({ page }) => {
  test.slow();
  const tutorial = await tutorialPage(page, 18);
  const help = page.locator('#help-dialog');
  const way = (name: string) => tutorial.getByRole('button', { name, exact: true });
  for (const [width, height] of [[320, 568], [360, 640]] as const) {
    await page.setViewportSize({ width, height });
    for (const button of await tutorial.locator('.tutorial-ways button').all()) await expect(button).toBeInViewport({ ratio: 1 });
  }
  // These two come over it, and it is there again after them.
  for (const [name, dialog] of [['More about Mowzer’s Mosaic', '#about-dialog'], ['Credits', '#credits-dialog']] as const) {
    await way(name).click();
    await expect(page.locator(dialog)).toBeVisible();
    await page.locator(`${dialog} [data-close]`).first().click();
    await expect(page.locator(dialog)).toBeHidden();
    await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '18');
    await expect(way(name)).toBeVisible();
  }
  const open = async () => {
    await page.locator('#help-button').click();
    await page.locator('#tutorial-button').click();
    await startTutorial(page);
    for (let at = 2; at < 18; at += 1) await page.locator('#tutorial-next').click();
  };
  // The others leave the tutorial and Game Information.
  await way('Tour the puzzle screen and options').click();
  await expect(page.locator('#tour-title')).toHaveText('A quick tour');
  for (const dialog of [tutorial, help]) await expect(dialog).toBeHidden();
  // The tour leads back to this page, left early or gone through to its end (TAF, 2027-01-02).
  await page.locator('#tour-close').click();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '18');
  await way('Tour the puzzle screen and options').click();
  const tourNext = page.locator('#tour-next');
  while ((await tourNext.textContent()) !== 'Finish') await tourNext.click();
  await tourNext.click();
  await expect(page.locator('#tour')).toBeHidden();
  await expect(tutorial).toBeVisible();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '18');
  await expect(help).toBeHidden();
  await way('Choose puzzle size and difficulty').click();
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
  await page.locator('#difficulty-dialog [data-close]').first().click();
  await expect(page.locator('#difficulty-dialog')).toBeHidden();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '18');
  await page.evaluate(() => {
    const seen = Object.assign(window, { shuffled: false, boards: 0 });
    new MutationObserver((changes) => {
      if (document.querySelector('.is-shuffling')) seen.shuffled = true;
      if (changes.some(({ type, target }) => type === 'childList' && (target as Element).id === 'board')) seen.boards += 1;
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  });
  await way('Get started with a puzzle').click();
  for (const dialog of [tutorial, help]) await expect(dialog).toBeHidden();
  // A small Relaxing board comes, with no animation before it.
  const small = DIFFICULTY_PRESETS.find(({ id }) => id === 'small')!;
  const cells = page.locator('#board .cell');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => (window as unknown as { boards: number }).boards), { timeout: 30_000 }).toBeGreaterThan(0);
  await expect(cells).toHaveCount(small.width * small.height);
  await expect(page.getByText('Relaxing', { exact: true }).filter({ visible: true }).first()).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { shuffled?: boolean }).shuffled ?? false)).toBe(false);
  // A board that is partly played is asked about first.
  await cells.first().click();
  const marked = page.locator('#board .is-filled, #board .is-clear');
  await expect(marked).toHaveCount(1);
  const confirm = page.locator('#confirm-dialog');
  await open();
  await way('Get started with a puzzle').click();
  await expect(confirm).toContainText('Start a new puzzle?');
  await confirm.getByRole('button', { name: 'Keep playing' }).click();
  await expect(confirm).toBeHidden();
  await expect(marked).toHaveCount(1);
  await open();
  await way('Get started with a puzzle').click();
  await confirm.getByRole('button', { name: 'New puzzle' }).click();
  await expect(marked).toHaveCount(0, { timeout: 30_000 });
  await expect(cells).toHaveCount(small.width * small.height);
});

test('the back button returns to the last page of the tutorial from the tour, a puzzle and the sizes', { tag: '@phone' }, async ({ page }) => {
  test.slow();
  const { back, watching } = await backButton(page);
  const tutorial = await tutorialPage(page, 18);
  const step = page.locator('#tutorial-step');
  const way = (name: string) => tutorial.getByRole('button', { name, exact: true }).click();
  const returns = async () => {
    await back();
    await expect(tutorial).toBeVisible();
    await expect(step).toHaveAttribute('data-page', '18');
  };
  const tour = page.locator('#tour');
  await way('Tour the puzzle screen and options');
  await expect(tutorial).toBeHidden();
  await page.locator('#tour-next').click();
  await returns();
  await expect(tour).toBeHidden();
  await way('Tour the puzzle screen and options');
  await expect(tour).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tour).toBeHidden();
  await expect(tutorial).toBeVisible();
  await expect(step).toHaveAttribute('data-page', '18');
  // From the puzzle, which is still there as it was.
  await way('Get started with a puzzle');
  await expect(tutorial).toBeHidden();
  await expect(page.locator('#board')).toHaveAttribute('aria-busy', 'false', { timeout: 30_000 });
  await page.locator('#board .cell').first().click();
  const marked = page.locator('#board .is-filled, #board .is-clear');
  await expect(marked).toHaveCount(1);
  // Undo comes first (owner, 2026-12-28), and with nothing left to undo it leads to the tutorial.
  await back();
  await expect(marked).toHaveCount(0);
  await expect(tutorial).toBeHidden();
  await returns();
  // Asked about the board in play, Keep playing goes to it.
  const markUnder = () => page.locator('#redo-button').evaluate((redo) => (redo as HTMLElement).click());
  await markUnder();
  await expect(marked).toHaveCount(1);
  await way('Get started with a puzzle');
  await page.locator('#confirm-cancel').click();
  await expect(tutorial).toBeHidden();
  await expect(marked).toHaveCount(1);
  await back();
  await expect(marked).toHaveCount(0);
  await returns();
  await markUnder();
  // A puzzle of another size leaves the tutorial, and the back button leads back.
  await way('Choose puzzle size and difficulty');
  await page.locator('#start-puzzle-button').click();
  await page.locator('#confirm-ok').click();
  await expect(tutorial).toBeHidden();
  // While a tip comes before every new puzzle, the browser closes it as any dialog, and the puzzle comes.
  if (TIP_AT_EVERY_PUZZLE) {
    await expect(page.locator('#tip-dialog')).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press('Escape');
    await expect(page.locator('#tip-dialog')).toBeHidden();
    await expect(tutorial).toBeHidden();
  }
  await expect(marked).toHaveCount(0, { timeout: 30_000 });
  await returns();
  // From there it is Previous again. When the player leaves the tutorial, the back button is the browser's own.
  await back();
  await expect(step).toHaveAttribute('data-page', '17');
  await page.keyboard.press('Escape');
  await expect(tutorial).toBeHidden();
  await expect.poll(watching).toBe(0);
});

test('in another tutorial puzzle the cat helps at the pace the first one ended with, later with each move, and from where the player is', { tag: ['@phone', '@realtime'] }, async ({ page }) => {
  test.slow();
  const tutorial = await tutorialPage(page, 18);
  await tutorial.getByRole('button', { name: 'Play another tutorial puzzle' }).click();
  const step = page.locator('#tutorial-step');
  await expect(step).toHaveText('Another tutorial puzzle');
  const began = Date.now();
  const clues = await tutorial.locator('.tutorial-board .cell').evaluateAll((cells) => cells.map((cell) => cell.textContent || '.').join(''));
  const board = TRAINING_BOARDS.find((each) => each.clues.replaceAll(' ', '') === clues)!;
  const game = gameOf(board);
  const mark = async (square: number, state = rightState(game, square)) => {
    await markTile(tutorial, square, state);
    game.setCell(square, state);
  };
  const [lines, turn, clue] = [tutorial.locator('.tutorial-lines'), tutorial.locator('.tutorial-turn'), tutorial.locator('.is-the-clue')];
  // Nothing is marked: after three seconds the cat shows the first step.
  await expect(clue).toHaveAttribute('data-square', String(nextStep(game)!.clue), { timeout: 10_000 });
  const waited = Date.now() - began;
  expect(waited).toBeGreaterThan(2500);
  expect(waited).toBeLessThan(5500);
  await expect(lines).toHaveText(nextStep(game)!.lines[0]!);
  await page.waitForFunction(() => document.querySelector('#tutorial-dialog .hint-paw'), undefined, { timeout: 20_000 });
  await lines.click();
  await expect(turn).toContainText(nextStep(game)!.ask);
  await expect(tutorial.locator('.tutorial-board').locator('.is-filled, .is-clear')).toHaveCount(0);
  for (const square of nextStep(game)!.cells) await mark(square);
  await expect(turn).toContainText('Well done!');
  await expect(clue).toHaveCount(0);
  // The player goes on alone for one step, so the cat comes with the one after that.
  for (const square of nextStep(game)!.cells) await mark(square);
  await expect(clue).toHaveAttribute('data-square', String(nextStep(game)!.clue), { timeout: 10_000 });
  await lines.click();
  await expect(turn).toContainText(nextStep(game)!.ask);
  for (const square of nextStep(game)!.cells) await mark(square);
  await expect(turn).toContainText('Well done!');
  for (let square = 0; square < 36 && !game.isComplete(); square += 1) if (!game.cells[square]) await mark(square);
  await expect(turn).toContainText('You solved it!');
  // A press ends the win, and the choice comes back.
  await page.waitForFunction(() => document.querySelector('.celebration-layer.is-over-dialog')?.childElementCount, undefined, { timeout: 10_000 });
  await lines.click();
  await expect(page.locator('.celebration-layer.is-over-dialog')).toHaveCount(0);
  await expect(step).toHaveAttribute('data-page', '18', { timeout: 5000 });
  // Another one. Previous takes back one move at a time, and leaves it when there is none.
  await tutorial.getByRole('button', { name: 'Play another tutorial puzzle' }).click();
  await expect(step).toHaveText('Another tutorial puzzle');
  expect(await tutorial.locator('.tutorial-board .cell').evaluateAll((cells) => cells.map((cell) => cell.textContent || '.').join(''))).not.toBe(clues);
  const previous = page.locator('#tutorial-previous');
  const marked = tutorial.locator('.tutorial-board').locator('.is-filled, .is-clear');
  const other = await practiceGame(tutorial);
  await markTile(tutorial, 0, rightState(other, 0));
  // A slide is one move. Three tiles in a row that are the same in the solution: nothing is wrong, so no "Oops!".
  const start = Array.from({ length: 36 }, (_, square) => square).find((square) => square > 0 && square % 6 < 4 && rightState(other, square) === rightState(other, square + 1) && rightState(other, square) === rightState(other, square + 2))!;
  const button = rightState(other, start) === 1 ? 'left' : 'right';
  const [from, to] = await Promise.all([start, start + 2].map(async (square) => (await tutorial.locator(`button[data-square="${square}"]`).boundingBox())!));
  await page.mouse.move(from!.x + from!.width / 2, from!.y + from!.height / 2);
  await page.mouse.down({ button });
  await page.mouse.move(to!.x + to!.width / 2, to!.y + to!.height / 2, { steps: 12 });
  await page.mouse.up({ button });
  await expect(marked).toHaveCount(4);
  await previous.click();
  await expect(marked).toHaveCount(1);
  await expect(turn).toContainText('Do you see the next move?');
  // Also while the cat helps.
  await expect(clue).toHaveCount(1, { timeout: 10_000 });
  await previous.click();
  await expect(marked).toHaveCount(0);
  await expect(clue).toHaveCount(0);
  await expect(step).toHaveText('Another tutorial puzzle');
  await previous.click();
  await expect(step).toHaveAttribute('data-page', '18');
  await expect(step).toHaveText('Page 7 of 7');
  // In the place of Next, Exit puzzle leaves it at once, whatever is marked.
  await tutorial.getByRole('button', { name: 'Play another tutorial puzzle' }).click();
  await markTile(tutorial, 0, 1);
  const exit = tutorial.getByRole('button', { name: 'Exit puzzle' });
  await expect(tutorial.getByRole('button', { name: 'Next', exact: true })).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(exit).toBeInViewport({ ratio: 1 });
  expect((await exit.boundingBox())!.y).toBe((await previous.boundingBox())!.y);
  await exit.click();
  await expect(step).toHaveAttribute('data-page', '18');
});

/** The practice board that is on the page, as a game of its own. */
const practiceGame = async (tutorial: Locator) => {
  const clues = await tutorial.locator('.tutorial-board .cell').evaluateAll((cells) => cells.map((cell) => cell.textContent || '.').join(''));
  return gameOf(TRAINING_BOARDS.find((each) => each.clues.replaceAll(' ', '') === clues)!);
};

test('in another tutorial puzzle the tiles that turn gray are locked, and what stays wrong for three seconds is undone by the cat', { tag: ['@phone', '@realtime'] }, async ({ page }) => {
  test.slow();
  const tutorial = await tutorialPage(page, 18);
  await tutorial.getByRole('button', { name: 'Play another tutorial puzzle' }).click();
  await expect(page.locator('#tutorial-step')).toHaveText('Another tutorial puzzle');
  const game = await practiceGame(tutorial);
  const wrongFor = (square: number) => (rightState(game, square) === 1 ? 2 : 1);
  const marked = tutorial.locator('.tutorial-board').locator('.is-filled, .is-clear');
  const [turn, oops, burst] = [tutorial.locator('.tutorial-turn'), tutorial.locator('.tutorial-oops'), tutorial.locator('.tutorial-burst.is-oops')];
  const tile = (square: number) => tutorial.locator(`button[data-square="${square}"]`);
  const step = nextStep(game)!;
  const free = step.cells[0]!;

  // Put right in time: no "Oops!". A touch makes a filled tile clear, and a hold makes a clear one filled.
  await markTile(tutorial, free, wrongFor(free));
  await tile(free).press(wrongFor(free) === 1 ? ' ' : 'x');
  game.setCell(free, rightState(game, free));
  await page.waitForTimeout(3500);
  await expect(oops).toBeHidden();
  await expect(marked).toHaveCount(1);

  // Right, then two wrong ones: the cat takes back both, and the right one stays.
  const [one, two] = Array.from({ length: 36 }, (_, square) => square).filter((square) => square !== free) as [number, number];
  const began = Date.now();
  await markTile(tutorial, one, wrongFor(one));
  await markTile(tutorial, two, wrongFor(two));
  await expect(marked).toHaveCount(3);
  await expect(burst).toHaveText('Oops!', { timeout: 6000 });
  // The word is in the middle of its star, and all of it (owner, 2026-12-30).
  const [star, word] = await burst.evaluate((all) => ['polygon', 'span'].map((part) => {
    const { left, top, width, height } = all.querySelector(part)!.getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2, width };
  })) as [Box, Box];
  expect(Math.abs(star.x - word.x)).toBeLessThan(5);
  expect(Math.abs(star.y - word.y)).toBeLessThan(5);
  expect(star.width).toBeGreaterThan(word.width * 1.4);
  expect(Date.now() - began).toBeGreaterThan(2800);
  await expect(oops).toBeVisible();
  await expect(oops).toBeInViewport({ ratio: 1 });
  await expect(oops.locator('button')).toHaveCount(3);
  expect(await oops.locator('button').evaluateAll((all) => all.map((each) => (each as HTMLButtonElement).disabled))).toEqual([false, true, true]);
  await expect(tutorial.locator('.hint-paw')).toHaveCount(1);
  // The board takes no marks meanwhile, and a press does not send the cat away.
  await tile(20).press(' ');
  await tutorial.locator('.tutorial-title, #tutorial-stage').first().click({ position: { x: 4, y: 4 } });
  await expect(oops).toBeVisible();
  await expect(marked).toHaveCount(1, { timeout: 8000 });
  await expect(oops).toBeHidden({ timeout: 6000 });
  await expect(burst).toHaveCount(0);
  await expect(turn).toContainText('Do you see the next move?');
  await expect(tile(free)).toHaveClass(rightState(game, free) === 1 ? /is-filled/ : /is-clear/);

  // A clue lights up: outside its area nothing can be marked, by a key, a touch, or a slide that begins or ends there.
  const next = nextStep(game)!;
  await expect(tutorial.locator('.is-the-clue')).toHaveAttribute('data-square', String(next.clue), { timeout: 12_000 });
  const locked = tutorial.locator('.tutorial-board button[aria-disabled="true"]');
  const gray = Number(await locked.first().getAttribute('data-square'));
  expect(await locked.count()).toBe(36 - (await tutorial.locator('.tutorial-board .is-area').count()));
  await tile(gray).press(' ');
  await tile(gray).dispatchEvent('click');
  await expect(marked).toHaveCount(1);
  await tutorial.locator('.tutorial-words').click();
  await expect(turn).toContainText(next.ask);
  const middle = async (square: number) => {
    const box = (await tile(square).boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };
  await page.mouse.move(...(await middle(gray)));
  await page.mouse.down();
  await page.mouse.move(...(await middle(next.cells[0]!)), { steps: 10 });
  await page.mouse.up();
  await expect(marked).toHaveCount(1);

  // Wrong in the area: undone, and the same step is asked for again.
  await markTile(tutorial, next.cells[0]!, wrongFor(next.cells[0]!));
  await expect(burst).toBeVisible({ timeout: 6000 });
  await expect(oops).toBeHidden({ timeout: 10_000 });
  await expect(marked).toHaveCount(1);
  await expect(turn).toContainText(next.ask);
  await expect(tutorial.locator('.is-the-clue')).toHaveAttribute('data-square', String(next.clue));
  for (const square of next.cells) await markTile(tutorial, square, next.state);
  await expect(turn).toContainText('Well done!');
  await expect(locked).toHaveCount(0);
});

test('in another tutorial puzzle a move that is under way as the clue lights up counts, and the page goes on', { tag: '@phone' }, async ({ page }) => {
  const tutorial = await tutorialPage(page, 18);
  await tutorial.getByRole('button', { name: 'Play another tutorial puzzle' }).click();
  await expect(page.locator('#tutorial-step')).toHaveText('Another tutorial puzzle');
  const clues = await tutorial.locator('.tutorial-board .cell').evaluateAll((cells) => cells.map((cell) => cell.textContent || '.').join(''));
  const game = gameOf(TRAINING_BOARDS.find((each) => each.clues.replaceAll(' ', '') === clues)!);
  // Up to a step that is done with one touch or slide.
  let step = nextStep(game)!;
  while (strokesOf(step, game.cells).length > 1) {
    for (const square of step.cells) {
      await markTile(tutorial, square, step.state);
      game.setCell(square, step.state);
    }
    step = nextStep(game)!;
  }
  const way = strokesOf(step, game.cells)[0]!;
  // The finger is down before the clue lights up, and is a touch or a hold only after that. The test says when it has held long enough.
  await page.evaluate(() => {
    const set = window.setTimeout;
    window.setTimeout = ((run: () => void, ms?: number, ...rest: unknown[]) => {
      if (ms !== 380) return set(run, ms, ...rest);
      (window as unknown as { held: () => void }).held = run;
      return 0;
    }) as typeof window.setTimeout;
  });
  const finger = (type: string, square: number) => tutorial.locator(`button[data-square="${square}"]`).evaluate((tile, name) => {
    const { left, top, width, height } = tile.getBoundingClientRect();
    tile.dispatchEvent(new PointerEvent(name, { pointerId: 7, pointerType: 'touch', clientX: left + width / 2, clientY: top + height / 2, bubbles: true }));
  }, type);
  await finger('pointerdown', way[0]!);
  await expect(tutorial.locator('.is-the-clue')).toHaveAttribute('data-square', String(step.clue), { timeout: 10_000 });
  if (step.state === 2) await page.evaluate(() => (window as unknown as { held: () => void }).held());
  for (const square of way.slice(1)) await finger('pointermove', square);
  await finger('pointerup', way.at(-1)!);
  for (const square of step.cells) await expect(tutorial.locator(`button[data-square="${square}"]`)).toHaveClass(step.state === 1 ? /is-filled/ : /is-clear/);
  await expect(tutorial.locator('.tutorial-turn')).toContainText('Well done!');
  await expect(tutorial.locator('.is-the-clue')).toHaveCount(0);
  // As in the game, each clue turns gray when its area is done (owner, 2026-12-28).
  const met = () => tutorial.locator('.tutorial-board .cell.clue-met').evaluateAll((cells) => cells.map((cell) => Number((cell as HTMLElement).dataset.square)));
  const done = () => game.puzzle.clues.flatMap((_, square) => (game.clueInfo(square).status === 'met' ? [square] : []));
  for (const square of step.cells) game.setCell(square, step.state);
  expect(done()).toContain(step.clue);
  expect(await met()).toEqual(done());
  const clue = tutorial.locator(`button[data-square="${step.clue}"]`);
  await expect(clue).toHaveAttribute('aria-label', /, met$/);
  await expect(clue.locator('.cell-clue')).toHaveCSS('font-weight', '400');
  // The next clue comes as ever.
  await expect(tutorial.locator('.is-the-clue')).toHaveAttribute('data-square', String(nextStep(game)!.clue), { timeout: 10_000 });
  // And one turns red when a tile in its area is wrong.
  const after = nextStep(game)!;
  await tutorial.locator('.tutorial-lines').click();
  // Only with no unknown tile left in its area, or with too many filled ones.
  for (const square of after.cells.slice(1)) await markTile(tutorial, square, after.state);
  await markTile(tutorial, after.cells[0]!, after.state === 1 ? 2 : 1);
  const lit = tutorial.locator(`button[data-square="${after.clue}"]`);
  await expect(lit).toHaveClass(/clue-warning/);
  await expect(lit).toHaveAttribute('aria-label', /, cannot be met$/);
});

test('any mix of touches, slides and corrections does an area of the tutorial', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const tutorial = await tutorialPage(page, 5);
  const tiles = tutorial.locator('.tutorial-board button');
  const turn = tutorial.locator('.tutorial-turn');
  await expect(turn).toContainText('Your Turn', { timeout: 20_000 });
  // The middle first, then one by one, one of them wrong, and a slide up the right side.
  for (const index of [4, 0, 7, 3, 1]) await tiles.nth(index).click();
  await tiles.nth(6).press('x');
  await expect(tiles.nth(6)).toHaveClass(/is-clear/);
  const spots = await tiles.evaluateAll((all) => all.map((tile) => {
    const { left, top, width, height } = tile.getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2 };
  }));
  await page.mouse.move(spots[8]!.x, spots[8]!.y);
  await page.mouse.down();
  await page.mouse.move(spots[2]!.x, spots[2]!.y, { steps: 4 });
  await page.mouse.up();
  await expect(tutorial.locator('.tutorial-board button.is-filled')).toHaveCount(8);
  await expect(turn).toContainText('Your Turn');
  // As in the game: a touch takes the wrong mark off, and the next one fills.
  await tiles.nth(6).click();
  await tiles.nth(6).click();
  await expect(page.locator('#tutorial-step')).toHaveAttribute('data-page', '6');
});

test('the board and its words fit a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const tutorial = await tutorialPage(page, 4);
  for (let at = 4; at <= 17; at += 1) {
    await expect(tutorial.locator('.tutorial-board')).toBeInViewport({ ratio: 1 });
    await expect(tutorial.locator('.tutorial-lines')).toBeInViewport({ ratio: 1 });
    expect(await page.locator('#tutorial-stage').evaluate((stage) => stage.scrollHeight - stage.clientHeight)).toBeLessThanOrEqual(1);
    if (at < 17) await page.locator('#tutorial-next').click();
  }
});

test('the tour points at controls, moves on, and has an X to leave it', async ({ page }) => {
  await openFirst(page);
  await page.locator('#tour-button').click();
  await expect(page.locator('#help-dialog')).toBeHidden();
  const tour = page.locator('#tour');
  await expect(tour).toBeVisible();
  await expect(page.locator('#tour-title')).toHaveText('A quick tour');
  await expect(page.locator('#tour-step')).toHaveText(/Step 1 of \d+/);
  await expect(page.locator('#tour-arrow')).toBeHidden();
  await expect(page.locator('#tour-back')).toBeDisabled();
  // An X in the corner leaves it, and no Skip (owner, 2026-12-28).
  await expect(tour.getByRole('button')).toHaveCount(3);
  const [card, close] = await Promise.all(['#tour-card', '#tour-close'].map(async (id) => (await page.locator(id).boundingBox())!));
  expect(close!.width).toBeGreaterThanOrEqual(44);
  expect(card!.x + card!.width - close!.x - close!.width).toBeLessThan(20);
  expect(close!.y - card!.y).toBeLessThan(20);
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

  await page.locator('#tour-close').click();
  await expect(tour).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('mosaic-plus-welcome-v1')))
    .toBe('seen');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });

  // Game Information has it again.
  await page.locator('#help-button').click();
  await page.locator('#tour-button').click();
  await expect(tour).toBeVisible();
  await page.locator('#tour-close').click();
  await expect(tour).toBeHidden();
});
