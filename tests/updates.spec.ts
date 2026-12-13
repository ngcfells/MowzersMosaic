import { expect, test, type Page } from '@playwright/test';

async function openSettings(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
}

test('check for updates says when this is the latest version', async ({ page }) => {
  await openSettings(page);
  const status = page.locator('#update-status');
  await expect(status).toContainText('You have version');
  await page.locator('#update-button').click();
  await expect(status).toContainText('You have the latest version');
  await expect(page.locator('#update-button')).toBeEnabled();
});

test.describe('with a newer version on the site', () => {
  // Without a worker the update is a plain reload, which this test can watch.
  test.use({ serviceWorkers: 'block' });

  test('check for updates pulls it down and keeps the puzzle', async ({ page }) => {
    await openSettings(page);
    const clues = await page.locator('.cell').allTextContents();

    await page.route('**/version.json*', (route) =>
      route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ version: 'fffffff', builtAt: '2030-01-01T00:00:00Z' }),
      }),
    );
    const reloaded = page.waitForEvent('load');
    await page.locator('#update-button').click();
    // Without a worker there is nothing to download first, so the page reloads at once.
    await reloaded;

    await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
    expect(await page.locator('.cell').allTextContents()).toEqual(clues);
  });

  test('check for updates explains when the site cannot be reached', async ({ page }) => {
    await openSettings(page);
    await page.route('**/version.json*', (route) => route.abort());
    await page.locator('#update-button').click();
    await expect(page.locator('#update-status')).toContainText('Could not reach the update site');
    await expect(page.locator('#update-button')).toBeEnabled();
  });
});
