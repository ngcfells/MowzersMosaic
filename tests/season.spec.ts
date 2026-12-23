import { expect, test, type Page } from '@playwright/test';
import { openAllSettingsSections } from './helpers';

/** A season is a piece of its own (src/seasons): fetched when it is on, and kept for offline play. */
const PIECE = /assets\/season-winter-2026-[\w-]+\.js$/;

async function openGame(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
}

async function turnWinterOn(page: Page): Promise<void> {
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  await page.locator('#season-winter-2026-toggle').click();
  await page.keyboard.press('Escape');
}

async function openChristmasPicture(page: Page): Promise<void> {
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await page.locator('#pack-list [data-pack="christmas"]').click();
  await page.locator('#pack-next').click();
  await expect(page.locator('#level-tag')).toHaveText('Christmas · 1', { timeout: 15_000 });
}

test('a season is fetched only when it is on', async ({ page }) => {
  const pieces: string[] = [];
  page.on('request', (request) => {
    if (PIECE.test(request.url())) pieces.push(request.url());
  });
  await openGame(page);
  expect(pieces).toEqual([]);
  await turnWinterOn(page);
  await expect.poll(() => pieces.length).toBe(1);
});

test('a season works offline once it was fetched, and a saved picture of it opens by name', async ({ page, context }) => {
  await openGame(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await turnWinterOn(page);
  await expect
    .poll(() => page.evaluate(async () => (await (await caches.open('mosaic-plus-app')).keys()).map(({ url }) => url).filter((url) => /season-winter-2026-.*\.(js|css)$/.test(url)).length), { timeout: 15_000 })
    .toBe(2);
  await openChristmasPicture(page);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#level-tag')).toHaveText('Christmas · 1', { timeout: 15_000 });
  await context.setOffline(false);
});

test('an update keeps a saved season', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await turnWinterOn(page);
  const saved = () =>
    page.evaluate(async () => (await (await caches.open('mosaic-plus-app')).keys()).map(({ url }) => url).filter((url) => /season-winter-2026-/.test(url)).sort());
  await expect.poll(async () => (await saved()).length, { timeout: 15_000 }).toBe(2);
  // An old version of the piece stands for the one the update replaces.
  const names = await page.evaluate(async () => {
    const cache = await caches.open('mosaic-plus-app');
    const names = (await cache.keys()).map(({ url }) => url).filter((url) => /season-winter-2026-/.test(url)).sort();
    for (const url of names) await cache.delete(url);
    const old = names.find((name) => name.endsWith('.js'))!.replace(/-[\w-]{8}\.js$/, '-0ldP1ece.js');
    await cache.put(old, new Response('old'));
    const channel = new MessageChannel();
    const done = new Promise((resolve) => { channel.port1.onmessage = (event) => resolve(event.data); });
    (await navigator.serviceWorker.ready).active!.postMessage({ type: 'UPDATE' }, [channel.port2]);
    await done;
    return names;
  });
  expect(await saved()).toEqual(names);
});

test('without its piece the game plays on, and a saved picture of the season still opens', async ({ page, context }) => {
  await openGame(page);
  await turnWinterOn(page);
  await openChristmasPicture(page);
  await context.route(PIECE, (route) => route.abort());
  await page.evaluate(async () => {
    for (const registration of await navigator.serviceWorker.getRegistrations()) await registration.unregister();
    for (const key of await caches.keys()) await caches.delete(key);
  });
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#new-puzzle-button')).toBeEnabled();
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await expect(page.locator('#pack-list [data-pack="christmas"]')).toHaveCount(0);
  await page.locator('#pack-list [data-pack="nature"]').click();
  await page.locator('#pack-next').click();
  await expect(page.locator('#level-tag')).toHaveText('Nature · 1', { timeout: 20_000 });
});
