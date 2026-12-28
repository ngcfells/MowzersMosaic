import { expect, test, type Page } from './fixtures';
import { clickMenuItem, openSettingsSection } from './helpers';
import {
  EVERYDAY_TRACK_IDS,
  holidayTrackIds,
  MUSIC_TRACKS,
} from '../src/audio/music';
import { SEASONS } from '../src/seasons';

/** What there is to play while Winter is on: its own tracks and the standard ones. */
const WINTER_TRACK_IDS = holidayTrackIds(SEASONS.find(({ id }) => id === 'winter-2026')!.holidays.map(({ id }) => id));
const WITH_WINTER = MUSIC_TRACKS.filter(({ id }) => EVERYDAY_TRACK_IDS.includes(id) || WINTER_TRACK_IDS.includes(id));

async function openMusicSettings(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await openSettingsSection(page, 'settings-theme-title');
  await openSettingsSection(page, 'settings-sound-title');
}

test('the header music button turns music on and off and shows a slash when off', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  const button = page.locator('#music-header-button');
  const icon = button.locator('.icon-slot');

  await expect(button).toHaveAttribute('aria-label', 'Music');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(button).toHaveAttribute('title', 'Turn music on');
  const slash = await icon.evaluate(
    (element) => getComputedStyle(element, '::after').transform,
  );
  expect(slash).not.toBe('none');

  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(button).toHaveAttribute('title', 'Turn music off (press and hold for next song)');
  await expect
    .poll(() => icon.evaluate((element) => getComputedStyle(element, '::after').transform))
    .toBe('none');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const raw = localStorage.getItem('mosaic-plus-settings-v1');
        return raw ? JSON.parse(raw).music : null;
      }),
    )
    .toBe(true);
  await expect
    .poll(
      () =>
        page
          .locator('#music-audio')
          .evaluate((element) => (element as HTMLAudioElement).currentTime),
      { timeout: 15_000 },
    )
    .toBeGreaterThan(0);

  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(icon).toHaveCSS('position', 'relative');
  await expect
    .poll(() =>
      page
        .locator('#music-audio')
        .evaluate((element) => (element as HTMLAudioElement).paused),
    )
    .toBe(true);
});

test('music settings show every track of what is on, save choices and protect the last track', async ({
  page,
}) => {
  await openMusicSettings(page);
  await page.locator('#season-winter-2026-toggle').check();
  await expect(page.locator('.music-choice:visible')).toHaveCount(WITH_WINTER.length);
  await expect(page.locator('#music-track option')).toHaveCount(WITH_WINTER.length);
  const defaultTrack = await page.locator('#music-track').inputValue();
  expect(WITH_WINTER.map((track) => track.id)).toContain(defaultTrack);
  await expect(page.locator('#music-toggle')).not.toBeChecked();
  await expect(page.locator('#music-mode')).toHaveValue('shuffle');
  for (const track of WITH_WINTER) {
    await expect(page.locator(`#music-choice-${track.id}`)).toBeChecked();
  }

  for (const track of WITH_WINTER) {
    if (track.id === 'streetlight-serenade' || track.id === 'happy-clappy-ukulele') continue;
    await page.locator(`#music-choice-${track.id}`).uncheck();
  }
  await page.locator('#music-track').selectOption('streetlight-serenade');
  await page.locator('#music-mode').selectOption('loop');
  await page.locator('#music-volume').evaluate((element) => {
    const input = element as HTMLInputElement;
    input.value = '55';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });

  await page.locator('#music-choice-happy-clappy-ukulele').uncheck();
  await page.locator('#music-choice-streetlight-serenade').click();
  await expect(page.locator('#music-choice-streetlight-serenade')).toBeChecked();
  await expect(page.locator('#live-region')).toHaveText('Keep at least one track checked.');
  await expect(page.locator('#music-track option')).toHaveCount(1);
  await page.locator('#music-choice-happy-clappy-ukulele').check();
  await page.locator('#music-track').selectOption('streetlight-serenade');

  await page.getByRole('button', { name: 'Done' }).click();
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await openSettingsSection(page, 'settings-sound-title');

  await expect(page.locator('#music-choice-streetlight-serenade')).toBeChecked();
  await expect(page.locator('#music-choice-happy-clappy-ukulele')).toBeChecked();
  await expect(page.locator('#music-choice-le-croissant')).not.toBeChecked();
  await expect(page.locator('#music-track')).toHaveValue('streetlight-serenade');
  await expect(page.locator('#music-mode')).toHaveValue('loop');
  await expect(page.locator('#music-volume')).toHaveValue('55');
  await expect(page.locator('#music-volume-output')).toHaveText('55%');
  await expect(page.locator('#music-toggle')).not.toBeChecked();
});

test('press and hold on the music note goes to the next song, and a short press still turns the music off', { tag: '@phone' }, async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  const button = page.locator('#music-header-button');
  const track = () => page.locator('#music-track').inputValue();
  // With the music off a long press is a press.
  await button.click({ delay: 900 });
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  for (let hold = 0; hold < 3; hold += 1) {
    const before = await track();
    await button.click({ delay: 900 });
    await expect.poll(track).not.toBe(before);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.locator('#music-audio').evaluate((audio) => (audio as HTMLAudioElement).paused), { timeout: 15_000 }).toBe(false);
  }
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  // From the keyboard as ever.
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
});

test('holiday music needs the holiday theme, and plays beside the standard tracks unless told otherwise', async ({ page }) => {
  await openMusicSettings(page);
  const holiday = page.locator('#season-winter-2026-toggle');
  const standardToo = page.locator('#standard-too-toggle');
  const ids = () =>
    page.locator('#music-track option').evaluateAll((options) => options.map((each) => (each as HTMLOptionElement).value));
  const choices = () =>
    page.locator('.music-choice:visible input').evaluateAll((inputs) => inputs.map((each) => (each as HTMLInputElement).value));
  const playing = async (allowed: string[]) => {
    expect(await ids()).toEqual(allowed);
    expect(await choices()).toEqual(allowed);
    const files = WITH_WINTER.filter((each) => allowed.includes(each.id)).map((each) => each.file);
    expect(files).toContain(await page.locator('#music-audio').getAttribute('src'));
  };

  // Theme off: everyday music only, and no box about the theme.
  await page.locator('#music-toggle').check();
  await expect(holiday).not.toBeChecked();
  await expect(standardToo).toBeDisabled();
  await expect(page.locator('#standard-music legend')).toHaveText('Standard Music');
  await expect(page.locator('#season-winter-2026-music')).toBeHidden();
  await playing(EVERYDAY_TRACK_IDS);

  // Theme on: both, starting with a holiday track.
  await holiday.check();
  await expect(standardToo).toBeEnabled();
  await expect(standardToo).toBeChecked();
  await expect(page.locator('#standard-music')).toBeVisible();
  await expect(page.locator('#season-winter-2026-music')).toBeVisible();
  await playing(WITH_WINTER.map((each) => each.id));
  // An everyday track that one of these holidays has for its own as well counts too.
  const holidayFiles = WITH_WINTER.filter((each) => WINTER_TRACK_IDS.includes(each.id)).map((each) => each.file);
  const started = await page.locator('#music-audio').getAttribute('src');
  expect(holidayFiles).toContain(started);

  // Only the theme: holiday music alone, and the track that was on carries on.
  await standardToo.uncheck();
  await expect(page.locator('#standard-music')).toBeVisible();
  await playing(WINTER_TRACK_IDS);
  expect(await page.locator('#music-audio').getAttribute('src')).toBe(started);
  await standardToo.check();
  await playing(WITH_WINTER.map((each) => each.id));

  // Theme off again: no holiday music.
  await holiday.uncheck();
  await expect(standardToo).toBeDisabled();
  await expect(page.locator('#standard-music legend')).toHaveText('Standard Music');
  await expect(page.locator('#season-winter-2026-music')).toBeHidden();
  await playing(EVERYDAY_TRACK_IDS);
});

test('play random uses only checked tracks and starts real audio', async ({ page }) => {
  await openMusicSettings(page);
  for (const id of EVERYDAY_TRACK_IDS) {
    if (id === 'le-croissant' || id === 'streetlight-serenade') continue;
    await page.locator(`#music-choice-${id}`).uncheck();
  }

  await page.locator('#music-random-button').click();
  await expect(page.locator('#music-toggle')).toBeChecked();
  const selected = await page.locator('#music-track').inputValue();
  expect(['le-croissant', 'streetlight-serenade']).toContain(selected);
  const expectedFile =
    selected === 'le-croissant'
      ? 'music/shane-ivers-le-croissant-opus.m4a'
      : 'music/shane-ivers-streetlight-serenade-opus.m4a';
  await expect(page.locator('#music-audio')).toHaveAttribute('src', expectedFile);
  await expect(page.locator('#music-now-playing')).toContainText('Now playing');
  await expect
    .poll(
      () =>
        page
          .locator('#music-audio')
          .evaluate((element) => (element as HTMLAudioElement).currentTime),
      { timeout: 15_000 },
    )
    .toBeGreaterThan(0);

  await page.locator('#music-mode').selectOption('loop');
  await expect
    .poll(() =>
      page.locator('#music-audio').evaluate((element) => (element as HTMLAudioElement).loop),
    )
    .toBe(true);
  await page.locator('#music-mode').selectOption('shuffle');
  await expect
    .poll(() =>
      page.locator('#music-audio').evaluate((element) => (element as HTMLAudioElement).loop),
    )
    .toBe(false);

  const firstTrack = await page.locator('#music-track').inputValue();
  await page.locator('#music-audio').evaluate((element) => {
    element.dispatchEvent(new Event('ended'));
  });
  await expect(page.locator('#music-track')).not.toHaveValue(firstTrack);
  const nextTrack = await page.locator('#music-track').inputValue();
  expect(['le-croissant', 'streetlight-serenade']).toContain(nextTrack);
  const nextFile =
    nextTrack === 'le-croissant'
      ? 'music/shane-ivers-le-croissant-opus.m4a'
      : 'music/shane-ivers-streetlight-serenade-opus.m4a';
  await expect(page.locator('#music-audio')).toHaveAttribute('src', nextFile);

  await page.locator('#music-toggle').uncheck();
  await expect(page.locator('#music-now-playing')).toHaveText('Music is off.');
});

test('a track is saved when it plays and works offline', { tag: '@offline' }, async ({ page, context }) => {
  await openMusicSettings(page);
  await page.evaluate(async () => {
    if ('serviceWorker' in navigator) await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, {
    timeout: 10_000,
  });

  const before = await page.evaluate(async (files) => {
    return Promise.all(files.map(async (file) => (await caches.match(file, { ignoreSearch: true }))?.status ?? 0));
  }, MUSIC_TRACKS.map((track) => track.file));
  expect(before).toEqual(MUSIC_TRACKS.map(() => 0));

  await page.locator('#music-toggle').check();
  await expect(page.locator('#music-now-playing')).toContainText('Now playing');
  await expect
    .poll(
      () =>
        page
          .locator('#music-audio')
          .evaluate((element) => (element as HTMLAudioElement).currentTime),
      { timeout: 15_000 },
    )
    .toBeGreaterThan(0);

  const track = await page.locator('#music-track').inputValue();
  const file = MUSIC_TRACKS.find((candidate) => candidate.id === track)?.file ?? '';
  expect(file).not.toBe('');
  await expect
    .poll(
      () =>
        page.evaluate(async (path) => (await caches.match(path, { ignoreSearch: true }))?.status ?? 0, file),
      { timeout: 10_000 },
    )
    .toBe(200);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await openSettingsSection(page, 'settings-sound-title');
  await expect(page.locator('#music-now-playing')).toContainText('Now playing');
  await expect
    .poll(
      () =>
        page
          .locator('#music-audio')
          .evaluate((element) => (element as HTMLAudioElement).currentTime),
      { timeout: 15_000 },
    )
    .toBeGreaterThan(0);

  const range = await page.evaluate(async (path) => {
    const response = await fetch(path, { headers: { Range: 'bytes=0-99' } });
    return {
      status: response.status,
      contentRange: response.headers.get('Content-Range'),
      bytes: (await response.arrayBuffer()).byteLength,
    };
  }, file);
  expect(range.status).toBe(206);
  expect(range.contentRange).toMatch(/^bytes 0-99\//);
  expect(range.bytes).toBe(100);
  await context.setOffline(false);
});

test('credits, artists, licenses and local music files are present', async ({ page, request }) => {
  await openMusicSettings(page);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#settings-dialog')).toBeHidden();
  await clickMenuItem(page, 'credits-button');
  await expect(page.locator('#credits-dialog')).toBeVisible();
  await expect(page.locator('#music-credit-list li')).toHaveCount(MUSIC_TRACKS.length);

  for (const track of MUSIC_TRACKS) {
    const item = page.locator('#music-credit-list li').filter({ hasText: track.title });
    await expect(item).toContainText(track.artist);
    await expect(item).toContainText(track.creditLine);
    await expect(item.locator(`a[href="${track.sourceUrl}"]`)).toBeVisible();
    await expect(item.locator(`a[href="${track.licenseUrl}"]`)).toBeVisible();
    const response = await request.get(track.file);
    expect(response.status(), track.file).toBe(200);
    expect(response.headers()['content-type'], track.file).toContain('audio');
  }

  await expect(page.locator('#credits-dialog')).toContainText('Trevor Truran');
  await expect(page.locator('#credits-dialog')).toContainText('Conceptis Ltd.');
  await expect(page.locator('#credits-dialog')).toContainText('CC BY-SA 4.0');
  await expect(page.locator('#credits-dialog')).toContainText('Chris Fells');
  // Credits open with the same note as About.
  await expect(page.locator('#credits-dialog .credits-body > section').first()).toContainText(
    'My wife really liked Mosaic',
  );
  const headings = await page.locator('#credits-dialog .credits-body h3').allTextContents();
  expect(headings.slice(0, 5)).toEqual([
    'About Mowzer’s Mosaic',
    'Made for',
    'Game',
    'License',
    'Inspiration',
  ]);
  await expect(
    page.locator('#credits-dialog a[href="https://creativecommons.org/licenses/by-sa/4.0/"]'),
  ).toBeVisible();
  await expect(page.locator('#credits-dialog a[href="./LICENSE.txt"]')).toBeVisible();
  await expect(page.locator('#credits-dialog a[href="./NOTICE.txt"]')).toBeVisible();
  await expect(
    page.locator('#credits-dialog a[href="./THIRD_PARTY_NOTICES.txt"]'),
  ).toBeVisible();
  for (const file of ['/LICENSE.txt', '/NOTICE.txt', '/THIRD_PARTY_NOTICES.txt']) {
    const response = await request.get(file);
    expect(response.status(), file).toBe(200);
  }
});
