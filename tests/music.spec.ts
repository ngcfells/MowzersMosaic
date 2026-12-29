import { expect, test, type Page } from './fixtures';
import { clickMenuItem, openSettingsSection } from './helpers';
import { EVERYDAY_TRACK_IDS, MUSIC_TRACKS } from '../src/audio/music';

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
  await expect(button).toHaveAttribute('title', 'Turn music off. Press and hold to change music.');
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

test('music settings show every track, save choices and protect the last track', async ({ page }) => {
  await openMusicSettings(page);
  await expect(page.locator('.music-choice:visible')).toHaveCount(EVERYDAY_TRACK_IDS.length);
  await expect(page.locator('#music-track option')).toHaveCount(EVERYDAY_TRACK_IDS.length);
  await expect(page.locator('#music-track')).toHaveValue('main-title');
  await expect(page.locator('#music-toggle')).not.toBeChecked();
  await expect(page.locator('#music-mode')).toHaveValue('loop');
  for (const track of MUSIC_TRACKS) await expect(page.locator(`#music-choice-${track.id}`)).toBeChecked();

  await page.locator('#music-mode').selectOption('shuffle');
  await page.locator('#music-volume').evaluate((element) => {
    const input = element as HTMLInputElement;
    input.value = '55';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  // The one that is on goes, and another takes its place; the last one stays.
  for (const id of EVERYDAY_TRACK_IDS) if (id !== 'alternate-title') await page.locator(`#music-choice-${id}`).uncheck();
  await expect(page.locator('#music-track')).toHaveValue('alternate-title');
  await expect(page.locator('#music-track option')).toHaveCount(1);
  await page.locator('#music-choice-alternate-title').click();
  await expect(page.locator('#music-choice-alternate-title')).toBeChecked();
  await expect(page.locator('#live-region')).toHaveText('Keep at least one track checked.');

  await page.getByRole('button', { name: 'Done' }).click();
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await openSettingsSection(page, 'settings-sound-title');

  await expect(page.locator('#music-choice-alternate-title')).toBeChecked();
  await expect(page.locator('#music-choice-main-title')).not.toBeChecked();
  await expect(page.locator('#music-track')).toHaveValue('alternate-title');
  await expect(page.locator('#music-mode')).toHaveValue('shuffle');
  await expect(page.locator('#music-volume')).toHaveValue('55');
  await expect(page.locator('#music-volume-output')).toHaveText('55%');
  await expect(page.locator('#music-toggle')).not.toBeChecked();
});

test('press and hold on the music note goes to the next song, and a short press still turns the music off', { tag: '@phone' }, async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  const button = page.locator('#music-header-button');
  const track = () => page.locator('#music-track').inputValue();
  // With the music off a long press is a press. The title music loops, and its alternate is next (owner, 2026-12-29).
  await button.click({ delay: 900 });
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(await track()).toBe('main-title');
  await expect(page.locator('#music-audio')).toHaveJSProperty('loop', true);
  for (let hold = 0; hold < 3; hold += 1) {
    const before = await track();
    await button.click({ delay: 900 });
    await expect.poll(track).not.toBe(before);
    if (hold === 0) expect(await track()).toBe('alternate-title');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.locator('#music-audio').evaluate((audio) => (audio as HTMLAudioElement).paused), { timeout: 15_000 }).toBe(false);
  }
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  // From the keyboard as ever.
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
});

test('the music button lights up when a hold has changed the song, and fades back', { tag: '@phone' }, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  const button = page.locator('#music-header-button');
  const lit = () => button.evaluate((element) => element.getAnimations().filter(({ id }) => id === 'song-changed').length);
  const colors = () => button.evaluate((element) => {
    const { backgroundColor, color } = getComputedStyle(element);
    return [backgroundColor, color];
  });
  // Turning it on is no other song.
  await button.click({ delay: 900 });
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(await lit()).toBe(0);
  await page.locator('#board').hover();
  const plain = await colors();
  await button.hover();
  await page.mouse.down();
  // Caught in the frame it shows, and held still: animations run fast in a test.
  await page.waitForFunction(() => {
    const [shown] = document.getElementById('music-header-button')!.getAnimations().filter(({ id }) => id === 'song-changed');
    if (!shown) return false;
    shown.pause();
    shown.currentTime = 100;
    return true;
  });
  await page.mouse.up();
  const [accent, ink] = await page.evaluate(() => {
    const probe = document.createElement('i');
    probe.style.cssText = 'background:var(--accent);color:var(--button-ink)';
    document.body.append(probe);
    const { backgroundColor, color } = getComputedStyle(probe);
    probe.remove();
    return [backgroundColor, color];
  });
  expect(await colors()).toEqual([accent, ink]);
  await button.evaluate((element) => element.getAnimations().forEach((each) => each.finish()));
  await page.locator('#board').hover();
  await expect.poll(lit).toBe(0);
  await expect.poll(colors).toEqual(plain);
});

test('a season brings its title music, which plays beside the standard tracks or alone', async ({ page }) => {
  await openMusicSettings(page);
  await page.locator('#music-toggle').check();
  const audio = page.locator('#music-audio');
  const offered = async (ids: string[]) => {
    await expect.poll(() => page.locator('#music-track option').evaluateAll((list) => list.map((each) => (each as HTMLOptionElement).value))).toEqual(ids);
    await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).paused), { timeout: 15_000 }).toBe(false);
  };
  const file = (id: string) => MUSIC_TRACKS.find((track) => track.id === id)!.file;
  await offered(EVERYDAY_TRACK_IDS);
  await expect(audio).toHaveAttribute('src', file('main-title'));
  await expect(page.locator('#season-winter-2026-music')).toBeHidden();
  // The season just switched on is heard at once.
  await page.locator('#season-winter-2026-toggle').check();
  await offered([...EVERYDAY_TRACK_IDS, 'winter-alternate-title']);
  await expect(audio).toHaveAttribute('src', file('winter-alternate-title'));
  await expect(page.locator('#season-winter-2026-music')).toBeVisible();
  await page.locator('#standard-too-toggle').uncheck();
  await offered(['winter-alternate-title']);
  await expect(page.locator('#standard-music')).toBeHidden();
  await page.locator('#season-winter-2026-toggle').uncheck();
  await offered(EVERYDAY_TRACK_IDS);
});

test('a season without music of its own leaves the title music on, and it plays on through the switch', async ({ page }) => {
  await openMusicSettings(page);
  await page.locator('#music-toggle').check();
  const audio = page.locator('#music-audio');
  const playing = async () => {
    await expect(audio).toHaveAttribute('src', MUSIC_TRACKS[0]!.file);
    await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).paused), { timeout: 15_000 }).toBe(false);
    await expect(page.locator('#music-track option')).toHaveCount(EVERYDAY_TRACK_IDS.length);
    await expect(page.locator('#standard-music')).toBeVisible();
    await expect(page.locator('#season-ramadan-music')).toBeHidden();
  };
  await playing();
  await page.locator('#season-ramadan-toggle').check();
  await playing();
  await page.locator('#standard-too-toggle').uncheck();
  await playing();
});

test('someone who had the music from before gets the title music', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-settings-v1', JSON.stringify({ seasons: [], music: false, musicMode: 'shuffle', musicTrack: 'galway', musicTracks: ['galway', 'le-croissant'], tracksMet: ['galway', 'le-croissant'] })));
  await openMusicSettings(page);
  await expect(page.locator('#music-track')).toHaveValue('main-title');
  await expect(page.locator('#music-mode')).toHaveValue('shuffle');
  await page.locator('#music-toggle').check();
  await expect(page.locator('#music-now-playing')).toContainText('Now playing: Main Title', { timeout: 15_000 });
});

test('play random uses only checked tracks and starts real audio', async ({ page }) => {
  await openMusicSettings(page);
  const file = (id: string) => MUSIC_TRACKS.find((track) => track.id === id)!.file;

  await page.locator('#music-random-button').click();
  await expect(page.locator('#music-toggle')).toBeChecked();
  const selected = await page.locator('#music-track').inputValue();
  await expect(page.locator('#music-audio')).toHaveAttribute('src', file(selected));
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

  await expect(page.locator('#music-audio')).toHaveJSProperty('loop', true);
  await page.locator('#music-mode').selectOption('shuffle');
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
  await expect(page.locator('#music-audio')).toHaveAttribute('src', file(nextTrack));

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
    const item = page.locator('#music-credit-list li').filter({ hasText: `Music: ${track.title}, made` });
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
    page.locator('#credits-dialog a[href="https://creativecommons.org/licenses/by-sa/4.0/"]').first(),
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
