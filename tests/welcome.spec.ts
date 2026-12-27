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

test('the tutorial fills the screen, goes through its pages, and gives How to play back', { tag: '@phone' }, async ({ page }) => {
  const help = await openFirst(page);
  const button = page.getByRole('button', { name: 'Quick Interactive Tutorial' });
  await button.click();
  const tutorial = page.locator('#tutorial-dialog');
  await expect(tutorial).toBeVisible();
  const [box, view] = [await tutorial.boundingBox(), page.viewportSize()!];
  expect(box).toEqual({ x: 0, y: 0, width: view.width, height: view.height });
  const [previous, again, next] = ['Previous', 'Show me again', 'Next'].map((name) => tutorial.getByRole('button', { name, exact: true })) as [Locator, Locator, Locator];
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
  // The first page says what the goal is and how to win. Nothing moves on it, so there is nothing to show again.
  for (const name of ['The goal', 'How to win']) await expect(tutorial.getByRole('heading', { name })).toBeInViewport();
  await expect(previous).toBeDisabled();
  await expect(again).toBeDisabled();
  await expectNoAxeViolations(page, 'tutorial, page 1');
  for (let at = 1; at <= 5; at += 1) {
    await expect(page.locator('#tutorial-step')).toHaveText(`Page ${at} of 5`);
    if (at < 5) await next.click();
  }
  await expect(next).toBeDisabled();
  await expect(previous).toBeFocused();
  await expectNoAxeViolations(page, 'tutorial');
  await previous.click();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 4 of 5');
  await tutorial.getByRole('button', { name: 'Exit the tutorial' }).click();
  await expect(tutorial).toBeHidden();
  await expect(help).toBeVisible();
  await expect(button).toBeFocused();
  // It opens at its first page again.
  await button.click();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 1 of 5');
});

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
