import { expect, test, type Page } from './fixtures';

/** A step of 8 s, which the quick timers of the tests make 2. */
async function open(page: Page, settings: Record<string, unknown> = {}): Promise<void> {
  await page.addInitScript((own) => {
    Object.assign(window, { mowzerRemindMs: 8000, mowzerNapMs: 3000 });
    const key = 'mosaic-plus-settings-v1';
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) ?? '{}'), ...own }));
  }, settings);
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
}

const layer = (page: Page) => page.locator('#cat-helper-layer > *');

test('a board left alone points at the Hint button, a little more each time, until the next key', { tag: '@phone' }, async ({ page }) => {
  await open(page);
  const next = { timeout: 12_000 };
  await expect(page.locator('.hint-remind-shine')).toBeVisible(next);
  await expect(page.locator('.hint-remind-cat[data-state="looks"]')).toBeVisible(next);
  await expect(page.locator('.hint-remind-cat[data-state="brings"]')).toBeVisible(next);
  await expect(page.locator('.hint-remind-mouse[data-state="dropped"]')).toBeVisible(next);
  // The mouse stays when the cat is gone, and stands inside the button.
  await expect(page.locator('.hint-remind-cat')).toHaveCount(0);
  await expect(page.locator('.hint-remind-mouse')).toHaveCount(1);
  await expect(page.locator('.hint-remind-mouse[data-state="running"]')).toBeVisible(next);
  await expect(page.locator('.hint-remind-mouse')).toHaveCount(0, next);
  const cat = page.locator('.hint-remind-cat');
  await expect(cat).toHaveAttribute('data-state', 'asleep', next);
  const [bed, button] = [(await cat.boundingBox())!, (await page.locator('#hint-button').boundingBox())!];
  expect(Math.abs(bed.y + bed.height - button.y)).toBeLessThan(8);
  expect(Math.abs(bed.x + bed.width / 2 - (button.x + button.width / 2))).toBeLessThan(2);
  await expect(cat).toHaveAttribute('data-state', 'dreaming', next);
  await expect(page.locator('.hint-remind-shine')).toHaveCount(1);
  // The cat that sleeps beside the board does not come as well.
  await expect(page.locator('.cat-nap')).toHaveCount(0);
  await page.keyboard.press('Shift');
  await expect(layer(page)).toHaveCount(0, { timeout: 1500 });
});

test('the Hint button with the mouse on it still gives a hint, and the mouse leaves', { tag: '@phone' }, async ({ page }) => {
  await open(page);
  await expect(page.locator('.hint-remind-mouse[data-state="dropped"]')).toBeVisible({ timeout: 20_000 });
  await page.locator('#hint-button').click();
  await expect(page.locator('.cell.paw-waits')).not.toHaveCount(0);
  await expect(page.locator('.hint-remind-mouse')).toHaveCount(0, { timeout: 1500 });
});

test('after a hint the shine goes over Close, More and Show me again in turn, until something is pressed', { tag: '@phone' }, async ({ page }) => {
  await open(page);
  // Which button each shine was over, in order.
  await page.evaluate(() => {
    new MutationObserver((changes) => {
      for (const { addedNodes, target } of changes) for (const node of addedNodes) {
        if (node instanceof HTMLElement && node.className === 'hint-remind-shine') document.body.dataset.shines = `${document.body.dataset.shines ?? ''}${(target as HTMLElement).id.split('-')[1]} `;
      }
    }).observe(document.querySelector('#hint-bar')!, { childList: true, subtree: true });
  });
  await page.locator('#hint-button').click();
  await expect(page.locator('.cell.paw-waits')).not.toHaveCount(0);
  await expect(page.locator('.hint-paw, .cell.paw-waits')).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator('body')).toHaveAttribute('data-shines', /^done more again done /, { timeout: 25_000 });
  // The hint again: no shine while the cat is there.
  await page.locator('#hint-again-button').click();
  await expect(page.locator('.hint-remind-shine')).toHaveCount(0);
  await page.locator('#hint-done-button').click();
  await expect(page.locator('#hint-bar')).toBeHidden();
  await expect(page.locator('#hint-bar .hint-remind-shine')).toHaveCount(0);
});

test('with hints off there is no reminder, and the cat sleeps beside the board as before', async ({ page }) => {
  await open(page, { hintsEnabled: false });
  await expect(page.locator('.cat-nap')).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(3000);
  await expect(page.locator('[class^="hint-remind"]')).toHaveCount(0);
});

test('with motion reduced nothing moves over the Hint button', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(5000);
  await expect(layer(page)).toHaveCount(0);
});
