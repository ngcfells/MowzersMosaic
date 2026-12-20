import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('a board that takes too long says so, and Try again makes one', async ({ page }) => {
  // Until `boardsInTime` is set, the puzzle worker answers as it does when its time runs out.
  await page.addInitScript(() => {
    const RealWorker = window.Worker;
    window.Worker = class extends RealWorker {
      override postMessage(message: unknown): void {
        if ((window as { boardsInTime?: boolean }).boardsInTime) super.postMessage(message);
        else this.dispatchEvent(new MessageEvent('message', { data: { type: 'too-long' } }));
      }
    };
  });
  await page.goto('/');
  const screen = page.locator('#generating-overlay');
  await expect(screen).toBeVisible();
  await expect(screen).toContainText('The board took too long to load');
  await expect(screen).toContainText('Please try again.');
  await expect(page.locator('.cell')).toHaveCount(0);
  const retry = page.locator('#retry-generation');
  await expect(retry).toBeFocused();
  const card = await page.locator('.generating-card').boundingBox();
  const width = page.viewportSize()!.width;
  expect(card!.x).toBeGreaterThanOrEqual(0);
  expect(card!.x + card!.width).toBeLessThanOrEqual(width);
  const audit = await new AxeBuilder({ page }).include('#generating-overlay').analyze();
  expect(audit.violations).toEqual([]);
  if (process.env.STILLS) await page.screenshot({ path: `${process.env.STILLS}/too-long-${width}.png` });

  await page.evaluate(() => {
    (window as { boardsInTime?: boolean }).boardsInTime = true;
  });
  await retry.click();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(screen).toBeHidden();
});
