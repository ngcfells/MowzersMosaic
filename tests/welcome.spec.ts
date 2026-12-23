import { seasonOfMonth } from '../src/seasons';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// The rest of the suite skips the first-visit welcome. This file tests it.
test.use({ storageState: { cookies: [], origins: [] } });

async function openWelcome(page: Page) {
  await page.goto('/');
  const welcome = page.locator('#welcome-dialog');
  await expect(welcome).toBeVisible({ timeout: 30_000 });
  return welcome;
}

async function expectNoAxeViolations(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, `${label}\n${JSON.stringify(results.violations, null, 2)}`).toEqual(
    [],
  );
}

test('the first open shows the welcome choices and has no axe issues', async ({ page }) => {
  const welcome = await openWelcome(page);
  await expect(page.locator('#welcome-title')).toHaveText(/Mosaic/);
  await expect(page.locator('#welcome-start')).toBeVisible();
  await expect(page.locator('#welcome-daily')).toHaveText('Daily puzzle');
  await expect(page.locator('#welcome-help')).toHaveText('How to play');
  await expect(page.locator('#welcome-tour')).toContainText('Take the tour');
  await expect(page.locator('#welcome-settings')).toBeVisible();
  await expectNoAxeViolations(page, 'welcome');
  await expect(welcome).toBeVisible();
});

test('the tour points at controls, moves on, and can be skipped', async ({ page }) => {
  await openWelcome(page);
  await page.locator('#welcome-tour').click();
  await expect(page.locator('#welcome-dialog')).toBeHidden();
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
});

test('How to play opens from the welcome screen and does not return on reload', async ({
  page,
}) => {
  const welcome = await openWelcome(page);
  await page.locator('#welcome-help').click();
  await expect(welcome).toBeHidden();
  await expect(page.locator('#help-dialog')).toBeVisible();
  await page.locator('#help-dialog .dialog-actions [data-close="help-dialog"]').click();
  await expect(page.locator('#help-dialog')).toBeHidden();

  await page.reload();
  await expect(page.locator('#welcome-dialog')).toHaveCount(1);
  await expect(page.locator('#welcome-dialog')).toBeHidden();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
});

test('Settings opens from the welcome screen', async ({ page }) => {
  const welcome = await openWelcome(page);
  await page.locator('#welcome-settings').click();
  await expect(welcome).toBeHidden();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await expect(page.locator('#settings-title')).toHaveText('Settings');
  // A new player starts with the season of the day.
  const season = seasonOfMonth(new Date().getMonth());
  if (season) await expect(page.locator(`#season-${season}-toggle`)).toBeChecked();
  await expect(page.locator('#season-list [data-season]:checked:not([data-holiday])')).toHaveCount(season ? 1 : 0);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#settings-dialog')).toBeHidden();
});

test('Daily puzzle starts the same dated board from the welcome screen', async ({ page }) => {
  await openWelcome(page);
  await page.locator('#welcome-daily').click();
  await expect(page.locator('#welcome-dialog')).toBeHidden();
  await expect(page.locator('#difficulty-label')).toHaveText('Daily · 10×16', {
    timeout: 30_000,
  });
  await expect(page.locator('.cell')).toHaveCount(160);
  const daily = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    return raw ? JSON.parse(raw).puzzle.daily : null;
  });
  expect(daily).toBeTruthy();
});

test('How to play can show the tour again, and New puzzle closes the welcome', async ({
  page,
}) => {
  const welcome = await openWelcome(page);
  await page.locator('#welcome-start').click();
  await expect(welcome).toBeHidden();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();

  await page.locator('#help-button').click();
  await expect(page.locator('#help-dialog')).toBeVisible();
  await page.locator('#tour-button').click();
  await expect(page.locator('#help-dialog')).toBeHidden();
  await expect(page.locator('#tour')).toBeVisible();
  await page.locator('#tour-skip').click();
  await expect(page.locator('#tour')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#win-dialog')).toBeHidden();
});
