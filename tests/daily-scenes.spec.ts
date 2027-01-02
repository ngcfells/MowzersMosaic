/** The daily specials (src/daily): each built day plays, on a phone and on a computer, and a real daily gets its own. */
import { readdirSync } from 'node:fs';
import { specialOf, winWords } from '../src/daily';
import { expect, test, type Page } from './fixtures';
import { clickSolution } from './helpers';

const PIECES = readdirSync('src/daily', { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
const daysIn = (piece: string) => readdirSync(`src/daily/${piece}`).filter((name) => !name.startsWith('season-')).map((name) => name.slice(0, -3));

/** The next date that has this day, by its key: MM-DD, or the name of a day that moves. */
function dateOf(key: string): Date {
  for (let day = new Date(); ; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) {
    if (specialOf(day).key === key) return day;
    if (day.getFullYear() > 2040) throw new Error(`${key} never comes`);
  }
}

/** Animations end when `__finish` says so, not after the seconds they take: a year of them would take an hour. */
async function holdTimers(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const real = window.setTimeout.bind(window);
    const held: (() => void)[] = [];
    const hooks = window as unknown as { __hold: boolean; __finish: () => void };
    window.setTimeout = ((run: (...args: unknown[]) => void, delay = 0, ...rest: unknown[]) => {
      if (!hooks.__hold || delay < 600 || delay > 7000) return real(run, delay, ...rest);
      held.push(() => run(...rest));
      return 0;
    }) as typeof window.setTimeout;
    hooks.__finish = () => {
      for (const run of held.splice(0)) run();
    };
  });
}

for (const piece of PIECES) {
  const days = daysIn(piece);
  for (let from = 0; from < days.length; from += 8) {
    const some = days.slice(from, from + 8);
    test(`daily specials play: ${some[0]} to ${some.at(-1)}`, async ({ page }) => {
      const wrong: string[] = [];
      page.on('pageerror', (error) => wrong.push(error.message));
      page.on('console', (message) => {
        // The browser only warns about a place that is no number, and the thing then stands in the corner.
        if (message.type() === 'error' || message.text().includes('Invalid keyframe')) wrong.push(message.text());
      });
      await holdTimers(page);
      await page.addInitScript(() => localStorage.setItem('mosaic-plus-developer-view-v1', 'true'));
      await page.goto('/');
      await expect(page.locator('.cell').first()).toBeVisible({ timeout: 60_000 });
      await expect(page.locator('#board')).toHaveAttribute('aria-busy', 'false');
      await page.locator('#about-button').click();
      const field = page.locator('.animation-tour form input');
      const layer = page.locator('#paw-shuffle-layer');
      await page.evaluate(() => {
        (window as unknown as { __hold: boolean }).__hold = true;
      });
      const width = page.viewportSize()!.width;
      for (const day of some) {
        const date = dateOf(day);
        await field.fill(/^\d/.test(day) ? day.replace('-', '/') : `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`);
        await field.press('Enter');
        await expect(layer, day).toHaveAttribute('data-variant', `daily-${day}`);
        // Every square of the board is part of it, and the day is named within the page.
        const pieces = await layer.evaluate((element) => ({ tiles: element.querySelectorAll('.daily-tile .cell, .daily-tile > .is-in-block').length, cells: document.querySelectorAll('#board .cell').length }));
        expect(pieces.tiles, day).toBeGreaterThanOrEqual(pieces.cells);
        const card = (await layer.locator('.daily-name').boundingBox())!;
        expect(card.x, day).toBeGreaterThanOrEqual(0);
        expect(card.x + card.width, day).toBeLessThanOrEqual(width);

        const win = page.locator('.celebration-layer.is-preview');
        await expect(async () => {
          await page.evaluate(() => (window as unknown as { __finish: () => void }).__finish());
          await expect(win.locator('.season-scene')).toBeAttached({ timeout: 100 });
        }).toPass({ intervals: [20], timeout: 10_000 });
        await expect(win, day).toHaveAttribute('data-variant', `daily-${day}`);
        const special = specialOf(date);
        const words = win.locator('.season-words.is-daily strong');
        if (winWords(special)) await expect(words, day).toHaveText(winWords(special));
        else await expect(words, day).toHaveCount(0);
      }
      expect(wrong).toEqual([]);
    });
  }
}

const NOON = new Date('2027-01-03T12:00:00');

async function startDaily(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 60_000 });
  await page.locator('#daily-header-button').click();
}

const saved = (page: Page) =>
  page.evaluate(() => {
    for (const value of Object.values(localStorage)) {
      try {
        const game = JSON.parse(value as string) as { puzzle?: { daily?: string; solution: number[] } };
        if (game.puzzle?.solution) return game.puzzle;
      } catch {
        // Not the game.
      }
    }
    return null;
  });

test.describe('a daily', () => {
  test('has its day’s own animations, and says what day it is', async ({ page }) => {
    await page.clock.setFixedTime(NOON);
    await startDaily(page);
    const layer = page.locator('#paw-shuffle-layer');
    await expect(layer).toHaveAttribute('data-variant', 'daily-01-03', { timeout: 30_000 });
    await expect(layer.locator('.daily-name')).toContainText('Today is');
    await expect(layer.locator('.daily-name')).toContainText('Festival of Sleep Day');
    await expect(layer).toBeHidden({ timeout: 15_000 });
    await expect.poll(async () => (await saved(page))?.daily).toBe('3 January 2027');

    // Won after midnight, it still is the day it was made for.
    await page.clock.setFixedTime(new Date('2027-01-04T00:20:00'));
    await clickSolution(page, (await saved(page))!.solution);
    await expect(page.locator('#celebration-layer')).toHaveAttribute('data-variant', 'daily-01-03');
    await expect(page.locator('#win-description')).toContainText('Festival of Sleep Day');
    await expect(page.locator('#celebration-layer .season-words.is-daily')).toBeAttached({ timeout: 15_000 });
  });

  test('gets an everyday animation, and its name, when its scenes cannot be had', async ({ page }) => {
    await page.route(/season-daily-/, (route) => route.abort());
    await page.clock.setFixedTime(NOON);
    await startDaily(page);
    const layer = page.locator('#paw-shuffle-layer');
    await expect(layer.locator('.daily-name')).toContainText('Festival of Sleep Day', { timeout: 30_000 });
    await expect(layer).not.toHaveAttribute('data-variant', /^daily/);
    await expect(layer).toBeHidden({ timeout: 20_000 });
    await expect.poll(async () => (await saved(page))?.daily).toBe('3 January 2027');
  });

  test('has them on its own day only, but for Developer View (owner, 2027-01-02)', async ({ page }) => {
    await page.clock.setFixedTime(NOON);
    await startDaily(page);
    await expect.poll(async () => (await saved(page))?.daily, { timeout: 30_000 }).toBe('3 January 2027');
    // Opened again on another day, its win is one like any other, and no day is named.
    await page.clock.setFixedTime(new Date('2027-01-05T12:00:00'));
    await page.reload();
    await expect(page.locator('.cell').first()).toBeVisible({ timeout: 60_000 });
    await clickSolution(page, (await saved(page))!.solution);
    await expect(page.locator('#win-dialog')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#celebration-layer')).toHaveAttribute('data-variant', /.+/);
    await expect(page.locator('#celebration-layer')).not.toHaveAttribute('data-variant', /^daily/);
    await expect(page.locator('#win-description')).not.toContainText('Festival of Sleep Day');
  });

  test('is the only board with a special, also with Random everything! on', async ({ page }) => {
    await page.clock.setFixedTime(NOON);
    await page.goto('/');
    await expect(page.locator('.cell').first()).toBeVisible({ timeout: 60_000 });
    await page.evaluate(() => {
      const box = document.querySelector<HTMLInputElement>('#random-all-toggle')!;
      if (!box.checked) box.click();
    });
    await page.locator('#new-puzzle-button').click();
    const layer = page.locator('#paw-shuffle-layer');
    await expect(layer).toHaveAttribute('data-variant', /.+/, { timeout: 30_000 });
    await expect(layer).not.toHaveAttribute('data-variant', /^daily/);
    await expect(layer.locator('.daily-name')).toHaveCount(0);
  });
});

test('a daily has its own animations offline too', { tag: '@offline' }, async ({ page, context }) => {
  await page.clock.setFixedTime(NOON);
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 60_000 });
  const kept = () => page.evaluate(async () => (await (await caches.open('mosaic-plus-app')).keys()).filter(({ url }) => /season-daily-01.*\.js$/.test(url)).length);
  await expect.poll(kept, { timeout: 20_000 }).toBe(1);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#daily-header-button').click();
  await expect(page.locator('#paw-shuffle-layer')).toHaveAttribute('data-variant', 'daily-01-03', { timeout: 30_000 });
});

test('the longest name of a day fits the smallest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.clock.setFixedTime(new Date('2027-03-03T12:00:00'));
  await page.route(/season-daily-/, (route) => route.abort());
  await startDaily(page);
  const card = page.locator('.daily-name');
  await expect(card).toContainText('What If Cats and Dogs Had Opposable Thumbs Day', { timeout: 30_000 });
  const fits = await card.evaluate((element) => ({ left: element.getBoundingClientRect().left, right: element.getBoundingClientRect().right, over: element.scrollWidth - element.clientWidth }));
  expect(fits.left).toBeGreaterThanOrEqual(0);
  expect(fits.right).toBeLessThanOrEqual(320);
  expect(fits.over).toBeLessThanOrEqual(0);
});
