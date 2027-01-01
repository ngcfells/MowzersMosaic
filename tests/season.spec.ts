import { expect, test, type Page } from './fixtures';
import { EVERYDAY_TRACK_IDS, holidayTrackIds } from '../src/audio/music';
import { TOUR } from '../src/ui/animation-tour';
import { SEASONS, seasonOfPack, type SeasonId } from '../src/seasons';
import { SHUFFLE_VARIANTS } from '../src/ui/variants';
import { choosePack, clickSolution, currentTrack, listedTracks, openAllSettingsSections, pinShuffle, pinWin } from './helpers';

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

async function turnOn(page: Page, id: SeasonId): Promise<void> {
  if (id === 'winter-2026') return turnWinterOn(page);
  await page.locator('#settings-button').click();
  await openAllSettingsSections(page);
  await page.locator(`#season-${id}-toggle`).click();
  await expect(page.locator(`#season-${id}-toggle`)).toBeChecked({ timeout: 15_000 });
  await page.keyboard.press('Escape');
}

async function openChristmasPicture(page: Page): Promise<void> {
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await choosePack(page, 'christmas');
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

test('a season works offline once it was fetched, and a saved picture of it opens by name', { tag: '@offline' }, async ({ page, context }) => {
  await openGame(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await turnWinterOn(page);
  await expect
    .poll(() => page.evaluate(async () => (await (await caches.open('mosaic-plus-app')).keys()).map(({ url }) => url).filter((url) => /season-winter-2026-.*\.(js|css)$/.test(url)).length), { timeout: 15_000 })
    .toBe(2);
  // What all seasons share is a file of its own, and kept too.
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('mosaic-plus-app')).keys()).filter(({ url }) => /season-kit-.*\.js$/.test(url)).length)).toBeGreaterThan(0);
  // Nothing that a saved script imports is missing, whatever the build has called it.
  const missing = () =>
    page.evaluate(async () => {
      const cache = await caches.open('mosaic-plus-app');
      const gone: string[] = [];
      for (const { url } of await cache.keys()) {
        if (!/\/assets\/.*\.js$/.test(url)) continue;
        const script = await (await cache.match(url))!.text();
        for (const [, name] of script.matchAll(/(?:from|import)\s*["'](\.\/[A-Za-z0-9_.-]+\.js)["']/g)) if (!(await cache.match(new URL(name!, url).href))) gone.push(`${url} needs ${name}`);
      }
      return gone;
    });
  // Every season is kept a few seconds after the start.
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('mosaic-plus-app')).keys()).filter(({ url }) => /\/season-(?!kit|daily).*\.js$/.test(url)).length), { timeout: 20_000 }).toBe(SEASONS.length);
  await expect.poll(missing).toEqual([]);
  await openChristmasPicture(page);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#level-tag')).toHaveText('Christmas · 1', { timeout: 15_000 });
  await context.setOffline(false);
});

test('an update keeps a saved season', { tag: '@offline' }, async ({ page }) => {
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

test('without its piece the game plays on, and a saved picture of the season still opens', { tag: '@offline' }, async ({ page, context }) => {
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
  await choosePack(page, 'nature');
  await page.locator('#pack-next').click();
  await expect(page.locator('#level-tag')).toHaveText('Nature · 1', { timeout: 20_000 });
});

const HOLIDAYS = [
  ['boxing-day', 'Boxing Day', '#f8f0e2', '.boxing-cracker, .boxing-sled'],
  ['tres-reyes', 'Día de los Tres Reyes', '#f5effb', '.tres-camel, .tres-star'],
  ['winter', 'Winter', '#e9f1f8', '.snow-cat'],
  ['christmas', 'Christmas', '#f7f1e3', '.sleigh, .reef-water'],
  ['hanukkah', 'Hanukkah', '#eef2fc', '.dreidel'],
  ['kwanzaa', 'Kwanzaa', '#faf0d9', '.drummer'],
  ['yule', 'Yule', '#f3ead2', '.yule-roll'],
  ['festivus', 'Festivus', '#e9eef0', '.long-pole, .warm-low'],
  ['chinese-new-year', 'Chinese New Year', '#fdf0e2', '.lion, .cracker-string'],
  ['new-year', 'New Year’s', '#f8f1df', '.party-popper, .party-line'],
  ['setsubun', 'Setsubun', '#fbf2e2', '.ogre-cat, .setsubun-bean'],
  ['lucia', 'Saint Lucia’s Day', '#f4f3ee', '.lucia-row, .lucia-wand'],
  ['lantern-festival', 'Lantern Festival', '#fdf1e0', '.lift-lantern, .riddle-lantern'],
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
    await page.locator('#settings-music-button').click();
    await page.locator('#season-winter-2026-toggle').click();
    await page.locator('#standard-too-toggle').uncheck();
    // In one trip, a click for each; the last box of the test is unchecked by hand.
    await page.evaluate(async (ids) => {
      for (const id of ids) {
        document.getElementById(`holiday-${id}-toggle`)!.click();
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }, others);
    for (const id of others) await expect(page.locator(`#holiday-${id}-toggle`)).not.toBeChecked();
    // Only this holiday's music and the title music of its season are offered; with neither, the standard tracks are.
    const own = holidayTrackIds([kept]);
    const offered = own.length > 0 ? own : EVERYDAY_TRACK_IDS;
    await expect.poll(() => listedTracks(page)).toEqual(offered);
    expect(offered).toContain(await currentTrack(page));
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

// The holidays of a faith greet nobody with words (owner, 2026-12-23), and neither do the seven candles (2026-12-24).
test('a game left open into the next season goes on to it with the next puzzle, and an opening does so at once', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-02-28T12:00:00'));
  await openGame(page);
  await turnWinterOn(page);
  const seasons = () => page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-settings-v1') ?? 'null')?.seasons.map(({ id }: { id: string }) => id));
  await page.clock.setFixedTime(new Date('2027-03-01T08:00:00'));
  await page.locator('#new-puzzle-button').click();
  await expect.poll(seasons, { timeout: 30_000 }).toEqual(['spring-2027']);
  await page.clock.setFixedTime(new Date('2027-06-01T08:00:00'));
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await expect(page.locator('#season-summer-toggle')).toBeChecked();
  await expect(page.locator('#season-spring-2027-toggle')).not.toBeChecked();
});

const QUIET_WINS = [
  ['kwanzaa', 'Kwanzaa', 'seven-candles', 7, []],
  // The helper candle has a flame of its own.
  ['hanukkah', 'Hanukkah', 'menorah', 9, []],
  // Lanterns, whose flames are part of them.
  ['ramadan', 'Ramadan and Eid', 'new-moon', 0, []],
  ['valentine', 'Valentine’s Day', 'roses', 0, ['Happy Valentine’s Day!']],
] as const;
for (const [id, name, variant, flames, words] of QUIET_WINS) test(`a ${name} picture is won with its own lights`, async ({ page }) => {
  test.setTimeout(120_000);
  await openGame(page);
  await turnOn(page, seasonOfPack(id)!);
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await choosePack(page, id);
  await page.locator('#pack-next').click();
  await expect(page.locator('#level-tag')).toHaveText(`${name} · 1`, { timeout: 15_000 });
  await expect(page.locator('#new-puzzle-button')).toBeEnabled({ timeout: 20_000 });
  const solution: number[] = await page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).puzzle.solution);
  await pinWin(page, 'reveal', 'develop');
  await clickSolution(page, solution);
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

test('every season has its switch from the start, and one never on before plays offline', { tag: ['@phone', '@offline'] }, async ({ page, context }) => {
  test.setTimeout(90_000);
  await openGame(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await openThemes(page);
  for (const { id } of SEASONS) await expect(page.locator(`#season-${id}-toggle`)).toBeVisible();
  await expect(page.locator('#season-list button')).toHaveCount(0);
  await expect(page.locator('#season-spring-2027-holidays')).toBeHidden();
  await expect(page.locator('#season-spring-2027-help')).toBeHidden();
  await page.keyboard.press('Escape');
  // All of them are kept, a script and a style sheet each, with nothing switched on.
  await expect
    .poll(() => page.evaluate(async () => (await (await caches.open('mosaic-plus-app')).keys()).filter(({ url }) => /season-(?!kit|daily).*\.(js|css)$/.test(url)).length), { timeout: 20_000 })
    .toBe(SEASONS.length * 2);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await openThemes(page);
  const toggle = page.locator('#season-spring-2027-toggle');
  await toggle.check();
  await expect(toggle).toBeFocused();
  for (const id of ['valentine', 'presidents', 'patrick', 'easter']) await expect(page.locator(`#holiday-${id}-toggle`)).toBeChecked();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--page').trim())).toBe('#fcebee');
  await page.locator('#standard-too-toggle').uncheck();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  for (const id of ['valentine', 'presidents', 'patrick', 'easter']) await expect(page.locator(`#pack-list [data-pack="${id}"]`)).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.locator('#new-puzzle-button').click();
  // Any of the season's animations, whichever comes up.
  const variants = SEASONS.find(({ id }) => id === 'spring-2027')!.holidays.flatMap(({ shuffle }) => [...SHUFFLE_VARIANTS[shuffle]]);
  await expect(page.locator('#paw-shuffle-layer')).toHaveAttribute('data-variant', new RegExp(`^(${variants.join('|')})$`), { timeout: 20_000 });
  await context.setOffline(false);
});

test('a season that cannot be downloaded says so in its row, and asks for an update when that is why', async ({ page, context }) => {
  await context.route(SPRING, (route) => route.abort());
  let version = '';
  await context.route('**/version.json*', async (route) => (version ? route.fulfill({ json: { version, builtAt: '2030-01-01T00:00:00.000Z' } }) : route.abort()));
  await openGame(page);
  await openThemes(page);
  const toggle = page.locator('#season-spring-2027-toggle');
  const help = page.locator('#season-spring-2027-help');
  await toggle.check();
  await expect(help).toContainText('could not be downloaded');
  await toggle.uncheck();
  await expect(help).toBeHidden();
  version = 'newer01';
  await toggle.check();
  await expect(help).toContainText('needs the newest version of the game');
  await toggle.uncheck();
  await context.unroute(SPRING);
  await toggle.check();
  await expect(help).toBeHidden();
});

test('the packs of a season that comes late join the open list', async ({ page, context }) => {
  let arrive = () => {};
  const held = new Promise<void>((resolve) => (arrive = resolve));
  await context.route(SPRING, async (route) => {
    await held;
    await route.continue();
  });
  await openGame(page);
  await openThemes(page);
  await page.locator('#season-spring-2027-toggle').click();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.locator('#menu-button').click();
  await page.locator('#packs-button').click();
  await expect(page.locator('#pack-list [data-pack="nature"]')).toHaveCount(1);
  await expect(page.locator('#pack-list [data-pack="easter"]')).toHaveCount(0);
  arrive();
  await expect(page.locator('#pack-list [data-pack="easter"]')).toHaveCount(1);
  await expect(page.locator('#pack-select option[value="easter"]')).toHaveCount(1);
});

test('the animation tour gets past a season that cannot be fetched, and plays one that comes late', async ({ page, context }) => {
  let blocked = true;
  await context.route(SPRING, async (route) => (blocked ? route.abort() : route.continue()));
  await page.addInitScript((place) => {
    localStorage.setItem('mosaic-plus-developer-view-v1', 'true');
    if (!localStorage.getItem('mosaic-plus-animation-tour')) localStorage.setItem('mosaic-plus-animation-tour', String(place));
  }, TOUR.findIndex(({ kind }) => kind === 'cupid') + 1);
  await openGame(page);
  const title = page.locator('.animation-tour-title');
  const back = page.getByRole('button', { name: 'Previous animation' });
  const number = async () => Number(/#(\d+)/.exec(await title.innerText())![1]);
  await page.getByRole('button', { name: 'Next animation' }).click();
  await expect(title).toContainText('could not be downloaded');
  const first = await number();
  for (let step = 0; step < 3; step += 1) await back.click();
  expect(await number()).toBe(first - 3);
  // Now it can be had: the stop waits for it and then plays by itself.
  blocked = false;
  for (let step = 0; step < 3; step += 1) await page.getByRole('button', { name: 'Next animation' }).click();
  await expect(title).toContainText('new puzzle');
  await expect(page.locator('#paw-shuffle-layer .cupid').first()).toBeAttached({ timeout: 15_000 });
});

test('the holidays of no season have a row of their own, last in the list, and leave the standard music on', async ({ page }) => {
  await openGame(page);
  await openThemes(page);
  const rows = await page.locator('#season-list > .switch-row:visible .switch-title').allTextContents();
  expect(rows).toHaveLength(SEASONS.length);
  expect(rows.at(-1)).toBe('Non Season-Specific Holidays');
  await expect(page.locator('#season-ramadan-help')).toBeHidden();
  const toggle = page.locator('#season-ramadan-toggle');
  await toggle.click();
  await expect(toggle).toBeChecked({ timeout: 15_000 });
  for (const id of ['ramadan', 'eid-al-adha', 'galungan', 'friday-13', 'birthday']) await expect(page.locator(`#holiday-${id}-toggle`)).toBeChecked();
  await expect(page.locator('#holiday-theme-note')).toContainText('Ramadan and Eid colors are on');
  await page.locator('#standard-too-toggle').uncheck();
  await expect(page.locator('#music-choice-main-title')).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('#paw-shuffle-layer').locator('.lantern, .adha-star, .adha-neighbors, .penjor, .procession, .black-cat, .horseshoe, .birthday-gift, .cake-parade').first()).toBeAttached({ timeout: 20_000 });
});

test('May the Fourth shows on May 4 and 5 alone, or in Developer View', { tag: '@phone' }, async ({ page }) => {
  const row = page.locator('#holiday-fourth-toggle');
  const pack = page.locator('#pack-list [data-pack="fourth"]');
  const color = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--page').trim());
  const look = async (shown: boolean) => {
    await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
    await openThemes(page);
    await expect(page.locator('#holiday-cinco-toggle')).toBeVisible();
    await expect(row).toBeVisible({ visible: shown });
    await page.getByRole('button', { name: 'Done' }).click();
    await page.locator('#menu-button').click();
    await page.locator('#packs-button').click();
    await expect(page.locator('#pack-list [data-pack="cinco"]')).toHaveCount(1);
    await expect(pack).toHaveCount(shown ? 1 : 0);
    await page.keyboard.press('Escape');
  };
  await page.clock.setFixedTime(new Date('2027-05-04T12:00:00'));
  await openGame(page);
  await page.evaluate(() => {
    const settings = JSON.parse(localStorage.getItem('mosaic-plus-settings-v1') ?? '{}');
    localStorage.setItem('mosaic-plus-settings-v1', JSON.stringify({ ...settings, seasonOfDay: 'spring-2027', seasons: [{ id: 'spring-2027', on: ['cinco', 'fourth'], off: [] }] }));
  });
  await page.reload();
  await look(true);
  const own = await color();
  await page.clock.setFixedTime(new Date('2027-05-06T12:00:00'));
  await page.reload();
  await look(false);
  expect(await color()).not.toBe(own);
  await page.evaluate(() => localStorage.setItem('mosaic-plus-developer-view-v1', 'true'));
  await page.reload();
  await look(true);
});

test('the Easter bunny has its egg in front of it all the way', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    const on = ['easter'];
    const off = ['valentine', 'mardi-gras', 'presidents', 'holi', 'patrick', 'nowruz', 'hanami', 'april', 'passover', 'songkran', 'earth-day', 'fourth', 'cinco', 'mothers', 'vesak', 'memorial'];
    const settings = JSON.parse(localStorage.getItem('mosaic-plus-settings-v1') ?? '{}');
    localStorage.setItem('mosaic-plus-settings-v1', JSON.stringify({ ...settings, standardToo: false, seasons: [{ id: 'spring-2027', on, off }] }));
  });
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  await pinShuffle(page, 'eggs', 'bunny-hop');
  await page.locator('#new-puzzle-button').click();
  await expect(page.locator('.egg-bunny').first()).toBeAttached({ timeout: 20_000 });
  // Each crossing at a third and at two thirds of its way.
  const gaps = await page.evaluate(() => {
    const layer = document.getElementById('paw-shuffle-layer')!;
    const all = layer.getAnimations({ subtree: true });
    for (const animation of all) animation.pause();
    const bunnies = [...layer.querySelectorAll('.egg-bunny')];
    const eggs = [...layer.querySelectorAll('.rolling-egg')];
    return [1300, 2500, 3700, 4900, 6000, 7200].flatMap((time) => {
      for (const animation of all) animation.currentTime = time;
      const middle = (element: Element) => {
        const box = element.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2, wide: box.width };
      };
      return bunnies.map((bunny, index) => ({ time, bunny: middle(bunny), egg: middle(eggs[index]!), seen: Number(getComputedStyle(bunny).opacity) })).filter(({ seen }) => seen > 0.5);
    });
  });
  expect(gaps.length).toBeGreaterThan(4);
  for (const { bunny, egg } of gaps) {
    expect(Math.abs(egg.x - bunny.x)).toBeLessThan(bunny.wide * 1.2);
    expect(Math.abs(egg.y - bunny.y)).toBeLessThan(bunny.wide * 0.6);
  }
});

test('who had Ramadan and Eid checked in Spring still has it', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('moved')) return;
    localStorage.setItem('moved', '1');
    localStorage.setItem('mosaic-plus-settings-v1', JSON.stringify({ seasons: [{ id: 'spring-2027', on: ['valentine', 'ramadan'], off: ['presidents', 'patrick', 'easter'] }], addedSeasons: ['spring-2027'] }));
  });
  await openGame(page);
  await openThemes(page);
  await expect(page.locator('#season-ramadan-toggle')).toBeChecked();
  await expect(page.locator('#holiday-valentine-toggle')).toBeChecked();
  await expect(page.locator('#season-winter-2026-row')).toBeVisible();
  await page.locator('#season-ramadan-toggle').uncheck();
  await page.reload();
  await openThemes(page);
  await expect(page.locator('#season-ramadan-toggle')).not.toBeChecked();
  await expect(page.locator('#season-ramadan-row')).toBeVisible();
});
