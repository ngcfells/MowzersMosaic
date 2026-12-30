import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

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

test('a custom size that takes long says how far the search is, and names a size that works better', async ({ page }) => {
  // The first search never finds a board: it only counts, until the test ends its time.
  await page.addInitScript(() => {
    localStorage.setItem(
      'mosaic-plus-settings-v1',
      JSON.stringify({ difficulty: 'custom', level: 'insane', customWidth: 30, customHeight: 30 }),
    );
    const RealWorker = window.Worker;
    window.Worker = class extends RealWorker {
      override postMessage(message: { width?: number }): void {
        if (message.width !== 30) {
          super.postMessage(message);
          return;
        }
        const say = (data: unknown) => this.dispatchEvent(new MessageEvent('message', { data }));
        window.setTimeout(() => say({ type: 'tries', tries: 7 }), 200);
        Object.assign(window, { endSearch: () => say({ type: 'too-long' }) });
      }
    };
    localStorage.setItem('mosaic-plus-welcomed-v1', '1');
  });
  await page.goto('/');
  const screen = page.locator('#generating-overlay');
  await expect(screen).toContainText('Looking for an Insane board, 30 × 30.');
  const tries = page.locator('#generating-tries');
  await expect(tries).toHaveText(/^7 boards tried · 0:\d\d$/, { timeout: 10_000 });
  await expect(screen).toContainText('Still looking for an Insane board, 30 × 30. This can take up to');
  await expect(page.locator('#cancel-generation')).toHaveText('Cancel');
  const at = await tries.textContent();
  await expect(tries).not.toHaveText(at!);
  const width = page.viewportSize()!.width;
  if (process.env.STILLS) await page.screenshot({ path: `${process.env.STILLS}/search-${width}.png` });

  await page.evaluate(() => (window as unknown as { endSearch: () => void }).endSearch());
  await expect(screen).toContainText('Insane boards are rare at 30 × 30.');
  await expect(tries).toBeHidden();
  await expect(page.locator('#retry-generation')).toBeVisible();
  const other = page.locator('#other-size-generation');
  await expect(other).toBeFocused();
  const [, wide, tall] = /^Make (\d+) × (\d+)$/.exec((await other.textContent())!)!.map(Number) as [number, number, number];
  expect(wide * tall).toBeLessThan(900);
  const card = (await page.locator('.generating-card').boundingBox())!;
  expect(card.x).toBeGreaterThanOrEqual(0);
  expect(card.x + card.width).toBeLessThanOrEqual(width);
  for (const button of await page.locator('.generating-card button:visible').all()) {
    const box = (await button.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(card.x);
    expect(box.x + box.width).toBeLessThanOrEqual(card.x + card.width);
  }
  const audit = await new AxeBuilder({ page }).include('#generating-overlay').analyze();
  expect(audit.violations).toEqual([]);
  if (process.env.STILLS) await page.screenshot({ path: `${process.env.STILLS}/other-size-${width}.png` });

  await other.click();
  await expect(page.locator('.cell')).toHaveCount(wide * tall, { timeout: 60_000 });
  await expect(page.locator('#difficulty-label')).toContainText('Insane');
});
