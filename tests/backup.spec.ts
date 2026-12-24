import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { clickMenuItem, openSettingsSection } from './helpers';

const THUMBNAIL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const mosaics = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: `old-${index}`, label: `Board ${index}`, difficulty: 'small', width: 6, height: 10, clueCount: 25, timeMs: 1000, completedAt: 1000 + index, thumbnail: THUMBNAIL,
  }));
const file = (parts: object = {}) => ({
  name: 'backup.json',
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify({
    app: 'mowzers-mosaic', format: 1, savedAt: new Date('2026-12-20T12:00:00').getTime(),
    saved: { 'mosaic-plus-settings-v1': JSON.stringify({ seasons: [], galleryLimit: 0, textSize: 115 }), 'mosaic-plus-welcome-v1': 'seen', 'mosaic-plus-daily-days-v1': '["2026-12-19","2026-12-20"]' },
    mosaics: mosaics(130),
    ...parts,
  })),
});

async function openBackup(page: Page): Promise<void> {
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-backup-title');
}

test('a backup goes to another device and brings the whole game along', async ({ page, browser }) => {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible();
  // A mark on the board, to know it again.
  await page.locator('.cell[data-index="3"]').click();
  await openBackup(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Back up my game' }).click()]);
  expect(download.suggestedFilename()).toMatch(/^mowzers-mosaic-backup-\d{4}-\d{2}-\d{2}\.json$/);
  await expect(page.locator('#backup-status')).toContainText('is in your downloads, with 0 finished mosaics');
  const text = await readFile(await download.path(), 'utf8');
  const label = await page.locator('.cell[data-index="3"]').getAttribute('aria-label');
  const seed = JSON.parse(JSON.parse(text).saved['mosaic-plus-game-v1']).puzzle.seed;

  const context = await browser.newContext({ storageState: 'tests/storage-state.json', baseURL: 'http://127.0.0.1:4173' });
  const other = await context.newPage();
  await other.goto('/');
  await expect(other.locator('.cell').first()).toBeVisible();
  await openBackup(other);
  await other.locator('#restore-file').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await expect(other.locator('#confirm-dialog')).toContainText('takes the place of everything');
  await Promise.all([other.waitForEvent('load'), other.getByRole('button', { name: 'Restore', exact: true }).click()]);
  await expect(other.locator('.cell[data-index="3"]')).toHaveAttribute('aria-label', label!);
  // The board the other device had did not come back over it.
  expect(await other.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).puzzle.seed)).toBe(seed);
  await context.close();
});

test('a restored gallery of all mosaics shows a page at a time, newest first', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible();
  await openBackup(page);
  await page.locator('#restore-file').setInputFiles(file());
  await expect(page.locator('#confirm-dialog')).toContainText('from 20 December 2026, with 130 finished mosaics');
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Restore', exact: true }).click()]);
  await expect(page.locator('.cell').first()).toBeVisible();
  await clickMenuItem(page, 'gallery-button');
  const items = page.locator('.gallery-item');
  await expect(items).toHaveCount(60);
  await expect(items.first()).toContainText('Board 129');
  await page.getByRole('button', { name: 'Show 60 older' }).click();
  await expect(items).toHaveCount(120);
  await expect(items.nth(60)).toBeFocused();
  await page.getByRole('button', { name: 'Show 10 older' }).click();
  await expect(items).toHaveCount(130);
  await expect(items.last()).toContainText('Board 0');
  await expect(page.locator('#gallery-more')).toBeHidden();
  await page.keyboard.press('Escape');
  await clickMenuItem(page, 'stats-button');
  await expect(page.locator('.stats-tile').first()).toHaveText('130saved mosaics');
  await page.keyboard.press('Escape');

  // Clearing empties the database too, after a reload as well.
  await clickMenuItem(page, 'gallery-button');
  await page.locator('#gallery-clear').click();
  await page.locator('#confirm-ok').click();
  await expect(page.locator('#gallery-empty')).toBeVisible();
  await page.reload();
  await clickMenuItem(page, 'gallery-button');
  await expect(page.locator('#gallery-empty')).toBeVisible();
  await expect(items).toHaveCount(0);
});

test('a wrong file or a Cancel changes nothing', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible();
  const before = await page.evaluate(() => localStorage.getItem('mosaic-plus-settings-v1'));
  await openBackup(page);
  const status = page.locator('#backup-status');
  await page.locator('#restore-file').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await expect(status).toContainText('not a backup');
  await page.locator('#restore-file').setInputFiles(file({ format: 2 }));
  await expect(status).toContainText('newer version');
  await page.locator('#restore-file').setInputFiles(file());
  await page.locator('#confirm-cancel').click();
  await expect(page.locator('#confirm-dialog')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('mosaic-plus-settings-v1'))).toBe(before);
});

test('without a database the last mosaics stay in the local store, as before', async ({ page }) => {
  await page.addInitScript((saved) => {
    Object.defineProperty(window, 'indexedDB', { value: { open: () => { throw new Error('blocked'); } } });
    localStorage.setItem('mosaic-plus-gallery-v1', JSON.stringify(saved));
  }, mosaics(5));
  await page.goto('/');
  await clickMenuItem(page, 'gallery-button');
  await expect(page.locator('.gallery-item')).toHaveCount(5);
  await expect(page.locator('.gallery-item').first()).toContainText('Board 4');
});
