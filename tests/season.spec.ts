import { expect, test, type Page } from '@playwright/test';
import { MUSIC_TRACKS } from '../src/audio/music';
import { openAllSettingsSections, pinWin } from './helpers';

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

async function addSpring(page: Page): Promise<void> {
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  await page.locator('#season-spring-2027-add').click();
  await expect(page.locator('#season-spring-2027-toggle')).toBeChecked({ timeout: 15_000 });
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

const HOLIDAYS = [
  ['winter', 'Winter', '#e9f1f8', '.snow-cat'],
  ['christmas', 'Christmas', '#f7f1e3', '.sleigh, .reef-water'],
  ['hanukkah', 'Hanukkah', '#eef2fc', '.dreidel'],
  ['kwanzaa', 'Kwanzaa', '#faf0d9', '.drummer'],
  ['yule', 'Yule', '#f3ead2', '.yule-roll'],
] as const;
for (const [kept, name, color, actor] of HOLIDAYS) {
  const others = HOLIDAYS.map(([id]) => id).filter((id) => id !== kept);
  test(`with only ${name} checked, nothing of the other holidays is met`, { tag: '@phone' }, async ({ page }) => {
    test.setTimeout(90_000);
    await openGame(page);
    const settings = async () => {
      await page.locator('#settings-button').click();
      await openAllSettingsSections(page);
    };
    await settings();
    await page.locator('#music-toggle').check();
    await page.locator('#season-winter-2026-toggle').click();
    await page.locator('#standard-too-toggle').uncheck();
    // A track of the holiday about to go is on.
    const own = (id: string) => MUSIC_TRACKS.filter((track) => track.holiday === id);
    const [last] = own(others.at(-1)!);
    await page.locator('#music-track').selectOption(last!.id);
    await expect(page.locator('#music-audio')).toHaveAttribute('src', last!.file);
    for (const id of others) await page.locator(`#holiday-${id}-toggle`).uncheck();
    // The music moves on at once, and only this holiday's is offered.
    await expect.poll(async () => own(kept).map(({ file }) => file).includes((await page.locator('#music-audio').getAttribute('src')) ?? '')).toBe(true);
    expect(await page.locator('#music-track option').evaluateAll((list) => list.map((each) => (each as HTMLOptionElement).value))).toEqual(own(kept).map(({ id }) => id));
    await expect(page.locator('.music-choice:visible')).toHaveCount(own(kept).length);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--page').trim())).toBe(color);
    await expect(page.locator('#holiday-theme-note')).toContainText(`${name} colors are on`);
    await page.getByRole('button', { name: 'Done' }).click();

    await page.locator('#menu-button').click();
    await page.locator('#packs-button').click();
    await expect(page.locator(`#pack-list [data-pack="${kept}"]`)).toHaveCount(1);
    for (const id of others) await expect(page.locator(`#pack-list [data-pack="${id}"]`)).toHaveCount(0);
    await page.keyboard.press('Escape');

    for (let turn = 0; turn < 2; turn += 1) {
      await page.locator('#new-puzzle-button').click();
      const layer = page.locator('#paw-shuffle-layer');
      await expect(layer.locator(actor).first()).toBeAttached({ timeout: 20_000 });
      await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 20_000 });
    }

    // It is remembered, and the last box unchecked turns the season off.
    await page.reload();
    await settings();
    await expect(page.locator(`#holiday-${kept}-toggle`)).toBeChecked();
    for (const id of others) await expect(page.locator(`#holiday-${id}-toggle`)).not.toBeChecked();
    await page.locator(`#holiday-${kept}-toggle`).uncheck();
    await expect(page.locator('#season-winter-2026-toggle')).not.toBeChecked();
    await expect(page.locator('#season-winter-2026-holidays')).toBeHidden();
  });
}

const QUIET_WINS = [
  ['kwanzaa', 'Kwanzaa', 'seven-candles', 7, ['Umoja', 'Kujichagulia', 'Ujima', 'Ujamaa', 'Nia', 'Kuumba', 'Imani', 'Happy Kwanzaa!']],
  // The helper candle has a flame of its own.
  ['hanukkah', 'Hanukkah', 'menorah', 9, ['Happy Hanukkah!']],
  // Lanterns, whose flames are part of them.
  ['ramadan', 'Ramadan and Eid', 'new-moon', 0, ['Ramadan Mubarak!']],
  ['valentine', 'Valentine’s Day', 'roses', 0, ['Happy Valentine’s Day!']],
] as const;
for (const [id, name, variant, flames, words] of QUIET_WINS) test(`a ${name} picture is won with its own lights`, async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page);
  await (id === 'ramadan' || id === 'valentine' ? addSpring(page) : turnWinterOn(page));
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await page.locator(`#pack-list [data-pack="${id}"]`).click();
  await page.locator('#pack-next').click();
  await expect(page.locator('#level-tag')).toHaveText(`${name} · 1`, { timeout: 15_000 });
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 20_000 });
  const solution: number[] = await page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).puzzle.solution);
  await pinWin(page, 'reveal', 'develop');
  for (const [index, square] of solution.entries()) {
    if (await page.locator('.celebration-layer.is-loose').count()) break;
    const cell = page.locator(`.cell[data-index="${index}"]`);
    for (let tries = 0; tries < 3; tries += 1) {
      if ((await cell.getAttribute('aria-label'))?.includes(square === 1 ? ', filled' : ', clear')) break;
      await cell.evaluate((element) => (element as HTMLElement).click());
    }
  }
  const layer = page.locator('#celebration-layer');
  await expect(layer).toHaveAttribute('data-effect', 'reveal');
  await pinWin(page, id, variant);
  await expect(layer).toHaveAttribute('data-variant', variant, { timeout: 25_000 });
  await expect(layer.locator('.season-flame')).toHaveCount(flames);
  await expect(layer.locator('.season-words strong')).toHaveText([...words]);
  await expect(layer.locator('.sheet-cat, .drummer, .dreidel-kitten, .eid-cat')).toHaveCount(0);
  if (id === 'ramadan') await expect(layer.locator('.lantern-stand')).not.toHaveCount(0);
  if (id === 'valentine') await expect(layer.locator('.rose')).not.toHaveCount(0);
});

/** An add-on season: an Add button first, a switch from then on. */
const SPRING = /assets\/season-spring-2027-[\w-]+\.js$/;

async function openThemes(page: Page): Promise<void> {
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
}

test('Add downloads a season once, turns it on, and it plays offline', { tag: '@phone' }, async ({ page, context }) => {
  test.setTimeout(90_000);
  const pieces: string[] = [];
  page.on('request', (request) => {
    if (SPRING.test(request.url())) pieces.push(request.url());
  });
  await openGame(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await openThemes(page);
  await expect(page.locator('#season-spring-2027-row')).toBeHidden();
  await expect(page.locator('#season-spring-2027-holidays')).toBeHidden();
  await expect(page.locator('#season-spring-2027-add-help')).toHaveText('Ramadan and Eid, Valentine’s Day, Presidents’ Day, St. Patrick’s Day, Easter. Free.');
  expect(pieces).toEqual([]);
  await page.locator('#season-spring-2027-add').click();
  const toggle = page.locator('#season-spring-2027-toggle');
  await expect(toggle).toBeChecked({ timeout: 15_000 });
  await expect(toggle).toBeFocused();
  await expect(page.locator('#season-spring-2027-add-row')).toBeHidden();
  for (const id of ['ramadan', 'valentine', 'presidents', 'patrick', 'easter']) await expect(page.locator(`#holiday-${id}-toggle`)).toBeChecked();
  await expect(page.locator('#win-effect option[value="season"]')).toHaveText('Spring 2027');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--page').trim())).toBe('#e6f1ec');
  expect(pieces).toHaveLength(1);

  await page.locator('#standard-too-toggle').uncheck();
  await expect(page.locator('#music-choice-there-is-romance')).toBeVisible();
  await expect(page.locator('#music-choice-le-croissant')).toBeHidden();
  // With only Ramadan and Eid, which has no track of its own, the standard music is still offered.
  for (const id of ['valentine', 'presidents', 'patrick', 'easter']) await page.locator(`#holiday-${id}-toggle`).uncheck();
  await expect(page.locator('#season-spring-2027-music')).toBeHidden();
  await expect(page.locator('#music-choice-le-croissant')).toBeVisible();

  // Off is not gone: the switch stays, also after a restart without a connection.
  await toggle.uncheck();
  await expect(page.locator('#season-spring-2027-row')).toBeVisible();
  await expect
    .poll(() => page.evaluate(async () => (await (await caches.open('mosaic-plus-app')).keys()).filter(({ url }) => /season-spring-2027-.*\.(js|css)$/.test(url)).length), { timeout: 15_000 })
    .toBe(2);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await openThemes(page);
  await expect(page.locator('#season-spring-2027-add-row')).toBeHidden();
  await toggle.check();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  for (const id of ['ramadan', 'valentine', 'presidents', 'patrick', 'easter']) await expect(page.locator(`#pack-list [data-pack="${id}"]`)).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#paw-shuffle-layer').locator('.lantern, .cupid, .river-boat, .gold-pot, .rolling-egg').first()).toBeAttached({ timeout: 20_000 });
  await context.setOffline(false);
});

test('Add says so when a season cannot be downloaded, and works on the next try', async ({ page, context }) => {
  await openGame(page);
  await context.route(SPRING, (route) => route.abort());
  await openThemes(page);
  const add = page.locator('#season-spring-2027-add');
  await add.click();
  await expect(page.locator('#season-spring-2027-add-help')).toContainText('could not be downloaded');
  await expect(add).toHaveText('Add');
  await expect(add).toBeFocused();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-settings-v1') ?? '{}').addedSeasons ?? [])).toEqual([]);
  await context.unroute(SPRING);
  await add.click();
  await expect(page.locator('#season-spring-2027-toggle')).toBeChecked({ timeout: 15_000 });
});
