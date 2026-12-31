import { FIRST_TIME_AT_EACH_OPENING } from '../src/game/first-time';
import { DEVELOPER_HASH } from '../src/ui/developer-view';
import { expect, test, type Page } from './fixtures';

test.use({ storageState: { cookies: [], origins: [] } });

/** What the device has saved, and what a new page has of it. */
const SAVED = { 'mosaic-plus-welcome-v1': 'seen', 'mosaic-plus-handle-v1': 'Tester' };

async function open(page: Page, installed: '' | 'app' | 'iPhone'): Promise<void> {
  await page.addInitScript(([saved, app]) => {
    if (!localStorage.getItem('mosaic-plus-handle-v1')) for (const [key, value] of Object.entries(saved)) localStorage.setItem(key, value);
    if (app === 'iPhone') Object.defineProperty(navigator, 'standalone', { value: true });
    if (app !== 'app') return;
    const real = window.matchMedia.bind(window);
    window.matchMedia = (query: string) => (query === '(display-mode: standalone)' ? { ...real('all'), matches: true, addEventListener: () => undefined, removeEventListener: () => undefined } as MediaQueryList : real(query));
  }, [SAVED, installed] as const);
  await page.goto('/');
  await expect(page.locator('#board .cell').first()).toBeAttached({ timeout: 30_000 });
}

const saves = (page: Page) => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((key) => key !== 'mosaic-plus-version').sort().map((key) => [key, localStorage.getItem(key)])));

for (const kind of ['app', 'iPhone'] as const) test(`while testing, the installed game (${kind}) opens as on its first time, every time, and leaves the saves of the device alone`, { tag: '@phone' }, async ({ page }) => {
  test.skip(!FIRST_TIME_AT_EACH_OPENING, 'The testing mode is off.');
  await open(page, kind);
  const first = page.locator('#first-dialog');
  await expect(first).toBeVisible();
  const before = await saves(page);
  expect(before).toEqual(SAVED);
  // Something to remember, for a page that would.
  await page.locator('#first-next').click();
  await page.locator('#tutorial-close').click();
  await expect(page.locator('#tutorial-step')).toHaveText('Page 7 of 7');
  await page.locator('#tutorial-close').click();
  await expect(page.locator('#first-dialog, #tutorial-dialog').filter({ visible: true })).toHaveCount(0);
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((dialog) => (dialog as HTMLDialogElement).close()));
  await page.locator('#hint-button').click();
  await expect(page.locator('#undo-button')).toBeEnabled();
  expect(await saves(page)).toEqual(before);
  await page.reload();
  await expect(first).toBeVisible();
  await expect(page.locator('#first-next')).toBeVisible();
  await expect(page.locator('#undo-button')).toBeDisabled();
  expect(await saves(page)).toEqual(before);
});

for (const kind of ['app', 'iPhone'] as const) test(`with Developer View on, the installed game (${kind}) remembers, and opens with no first page or tutorial`, { tag: '@phone' }, async ({ page }) => {
  // A device that never left the tutorial, and one that has the switch from an earlier version.
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-developer-view-v1', 'true'));
  await page.addInitScript(() => localStorage.removeItem('mosaic-plus-welcome-v1'));
  await open(page, kind);
  const windows = page.locator('#first-dialog, #tutorial-dialog').filter({ visible: true });
  for (let opening = 0; opening < 2; opening += 1) {
    await expect(page.locator('#developer-toggle')).toBeChecked();
    await page.waitForTimeout(700);
    await expect(windows).toHaveCount(0);
    if (opening === 0) {
      await page.locator('#hint-button').click();
      await expect(page.locator('#undo-button')).toBeEnabled();
      await page.locator('#hint-done-button').click();
      await expect.poll(async () => Object.keys(await saves(page))).toContain('mosaic-plus-game-v1');
      await page.reload();
    }
  }
  // The game went on where it was.
  await expect(page.locator('#undo-button')).toBeEnabled({ timeout: 30_000 });
});

test('Developer View switched on in the installed game is still on at the next opening', { tag: '@phone' }, async ({ page }) => {
  test.skip(!FIRST_TIME_AT_EACH_OPENING, 'The testing mode is off.');
  // Any code is right here: the hash that the page works out is made the one it looks for.
  await page.addInitScript((hash) => {
    const bytes = new Uint8Array(hash.match(/../g)!.map((pair) => Number.parseInt(pair, 16)));
    crypto.subtle.deriveBits = () => Promise.resolve(bytes.buffer);
  }, DEVELOPER_HASH);
  await open(page, 'app');
  await expect(page.locator('#first-dialog')).toBeVisible();
  await page.evaluate(() => {
    const toggle = document.querySelector<HTMLInputElement>('#developer-toggle')!;
    toggle.click();
    document.querySelector<HTMLInputElement>('#developer-code')!.value = '0000';
    document.querySelector<HTMLFormElement>('#developer-form')!.requestSubmit();
  });
  await expect(page.locator('#developer-toggle')).toBeChecked();
  await page.reload();
  await expect(page.locator('#board .cell').first()).toBeAttached({ timeout: 30_000 });
  await expect(page.locator('#developer-toggle')).toBeChecked();
  await page.waitForTimeout(700);
  await expect(page.locator('#first-dialog, #tutorial-dialog').filter({ visible: true })).toHaveCount(0);
  // Off again: the testing mode is back at the next opening.
  await page.evaluate(() => document.querySelector<HTMLInputElement>('#developer-toggle')!.click());
  await page.reload();
  await expect(page.locator('#first-dialog')).toBeVisible({ timeout: 30_000 });
});

test('the website in a browser remembers as ever', async ({ page }) => {
  await open(page, '');
  await expect(page.locator('#first-dialog')).toBeHidden();
  await page.locator('#hint-button').click();
  await expect(page.locator('#undo-button')).toBeEnabled();
  await page.locator('#hint-done-button').click();
  await expect.poll(async () => Object.keys(await saves(page))).toContain('mosaic-plus-game-v1');
  await page.reload();
  await expect(page.locator('#undo-button')).toBeEnabled({ timeout: 30_000 });
  await expect(page.locator('#first-dialog')).toBeHidden();
});
