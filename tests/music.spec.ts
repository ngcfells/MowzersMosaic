import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';
import { choosePlay, clickMenuItem, clickSolution, currentTrack, listedTracks, openSelectTracks, openSettingsSection } from './helpers';
import { EVERYDAY_TRACK_IDS, holidayTrackIds, MUSIC_TRACKS } from '../src/audio/music';

async function expectNoAxeViolations(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, `${label}\n${JSON.stringify(results.violations, null, 2)}`).toEqual(
    [],
  );
}

async function openMusicSettings(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await openSettingsSection(page, 'settings-theme-title');
  await openSettingsSection(page, 'settings-sound-title');
}

test('each press of the header music button is the next step: music off, all sound off, all on', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  const button = page.locator('#music-header-button');
  const icon = button.locator('.icon-slot');

  await expect(button).toHaveAttribute('aria-label', 'Music');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(button).toHaveAttribute('title', 'Turn music on. Press and hold for sound menu.');
  const slash = await icon.evaluate(
    (element) => getComputedStyle(element, '::after').transform,
  );
  expect(slash).not.toBe('none');

  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(button).toHaveAttribute('title', 'Turn music off. Press and hold for next track.');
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
  const words = page.locator('.sound-words');
  const sound = () => page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-settings-v1')!).sound);
  await expect(button).toHaveAttribute('title', 'Turn all sound off. Press and hold for sound menu.');
  await expect(icon).toHaveAttribute('data-icon', 'music');
  expect(await sound()).toBe(true);

  await button.click();
  await expect(page.locator('#live-region')).toHaveText('All sound off.');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(button).toHaveAttribute('title', 'Turn music and sound on. Press and hold for sound menu.');
  await expect(icon).toHaveAttribute('data-icon', 'sound');
  expect(await sound()).toBe(false);
  // It is so at the next opening too.
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(icon).toHaveAttribute('data-icon', 'sound');

  await button.click();
  await expect(page.locator('#live-region')).toContainText('Music and sound on.');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(icon).toHaveAttribute('data-icon', 'music');
  expect(await sound()).toBe(true);
  // The words go by themselves.
  await expect(words).toHaveCount(0);
});

test('press and hold while no music plays opens the sound menu', { tag: '@phone' }, async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  const button = page.locator('#music-header-button');
  const controls = page.locator('#sound-dialog');
  const [music, sound] = [controls.getByRole('switch', { name: 'Music' }), controls.getByRole('switch', { name: 'Sound effects' })];
  await button.click({ delay: 900 });
  // The press that opened it neither closes it nor counts as a press.
  await expect(controls).toBeVisible();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(music).not.toBeChecked();
  await expect(sound).toBeChecked();
  await expectNoAxeViolations(page, 'sound menu');
  await sound.click();
  await expect(button.locator('.icon-slot')).toHaveAttribute('data-icon', 'sound');
  await controls.getByRole('button', { name: 'Done' }).click();
  await expect(controls).toBeHidden();
  // The player turned the sound effects off: the button leaves them so.
  await button.click();
  await expect(page.locator('#live-region')).toContainText('Music on.');
  await button.click();
  await expect(page.locator('#live-region')).toHaveText('All sound off.');
  // With a key, and with all sound off too.
  await button.press('Enter', { delay: 900 });
  await expect(controls).toBeVisible();
  await expect(sound).not.toBeChecked();
  await sound.click();
  await music.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  // The last button leads to all of it.
  await expect(controls.locator('button').last()).toHaveText('All sound settings');
  await controls.getByRole('button', { name: 'All sound settings' }).click();
  await expect(controls).toBeHidden();
  await expect(page.locator('#sound-volume')).toBeVisible();
  await expect(page.locator('#settings-sound-title')).toBeInViewport();
  await expect(page.locator('#sound-toggle')).toBeChecked();
  // From the button in Settings it leads back there.
  await page.locator('#settings-music-button').click();
  await page.locator('#settings-music-button').click({ delay: 900 });
  await expect(controls).toBeVisible();
  await controls.getByRole('button', { name: 'All sound settings' }).click();
  await expect(controls).toBeHidden();
  await expect(page.locator('#settings-dialog')).toBeVisible();
});

test('music settings show every track, save choices and protect the last track', async ({ page }) => {
  await openMusicSettings(page);
  // The list is folded up until it is wanted (owner, 2026-12-29).
  await expect(page.locator('#music-track-choices > summary')).toHaveText('Select Tracks');
  await expect(page.locator('.music-choice:visible')).toHaveCount(0);
  await openSelectTracks(page);
  await expect(page.locator('.music-choice:visible')).toHaveCount(EVERYDAY_TRACK_IDS.length);
  expect(await currentTrack(page)).toBe('main-title');
  await expect(page.locator('#settings-music-button')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('checkbox', { name: 'Start new music for each puzzle' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Play all available music, including other seasons and themes' })).not.toBeChecked();
  for (const track of MUSIC_TRACKS) await expect(page.locator(`#music-choice-${track.id}`)).toBeChecked();

  await page.locator('#music-each-toggle').uncheck();
  await page.locator('#music-volume').evaluate((element) => {
    const input = element as HTMLInputElement;
    input.value = '55';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  // The one that is on goes, and another takes its place; the last one stays.
  for (const id of EVERYDAY_TRACK_IDS) if (id !== 'alternate-title') await page.locator(`#music-choice-${id}`).uncheck();
  expect(await currentTrack(page)).toBe('alternate-title');
  await page.locator('#music-choice-alternate-title').click();
  await expect(page.locator('#music-choice-alternate-title')).toBeChecked();
  await expect(page.locator('#live-region')).toHaveText('Keep at least one track checked.');

  await page.getByRole('button', { name: 'Done' }).click();
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
  await openSelectTracks(page);

  await expect(page.locator('#music-choice-alternate-title')).toBeChecked();
  await expect(page.locator('#music-choice-main-title')).not.toBeChecked();
  expect(await currentTrack(page)).toBe('alternate-title');
  await expect(page.locator('#music-each-toggle')).not.toBeChecked();
  await expect(page.locator('#music-volume')).toHaveValue('55');
  await expect(page.locator('#music-volume-output')).toHaveText('55%');
  await expect(page.locator('#settings-music-button')).toHaveAttribute('aria-pressed', 'false');
});

test('press and hold on the music note goes to another song, and a short press still turns the music off', { tag: '@phone' }, async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  const button = page.locator('#music-header-button');
  const track = () => currentTrack(page);
  // The title music waits there and loops (owner, 2026-12-29).
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(await track()).toBe('main-title');
  await expect(page.locator('#music-audio')).toHaveJSProperty('loop', true);
  for (let hold = 0; hold < 3; hold += 1) {
    const before = await track();
    await button.click({ delay: 900 });
    await expect.poll(track).not.toBe(before);
    expect(EVERYDAY_TRACK_IDS).toContain(await track());
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.locator('#music-audio').evaluate((audio) => (audio as HTMLAudioElement).paused), { timeout: 15_000 }).toBe(false);
  }
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  // From the keyboard as ever: all sound off, and all on.
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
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
  await button.click();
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

test('Music and sound in Settings starts with the music button of the first page', { tag: '@phone' }, async ({ page }) => {
  await openMusicSettings(page);
  // What plays stands directly under the heading (owner, 2026-12-30).
  await expect(page.locator('details:has(> summary #settings-sound-title) > summary + *')).toHaveAttribute('id', 'music-now-playing');
  const block = page.locator('.settings-music');
  await expect(block).toHaveText(/^\s*Music and sound On \/ Off\s*Press and hold for sound menu\.\s*\(More music options below\.\)\s*$/);
  const button = page.locator('#settings-music-button');
  const [words, note] = [(await block.locator('.first-music-words').boundingBox())!, (await button.boundingBox())!];
  expect(note.x).toBeGreaterThanOrEqual(words.x + words.width);
  expect(await page.locator('#settings-dialog').evaluate((dialog) => dialog.scrollWidth - dialog.clientWidth)).toBeLessThanOrEqual(0);
  expect((await page.locator('#settings-music-hold').boundingBox())!.height, 'one line').toBeLessThan(24);
  // It is the same switch as the note in the top bar.
  await button.click();
  for (const id of ['settings-music-button', 'music-header-button']) await expect(page.locator(`#${id}`)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#music-now-playing')).toContainText('Now playing: Mowzer’s Mosaic · ', { timeout: 15_000 });
  // Held, it goes to another track, and the line says so.
  await expect(page.locator('#settings-music-hold')).toHaveText('Press and hold for next track.');
  await button.click({ delay: 900 });
  await expect.poll(() => currentTrack(page)).not.toBe('main-title');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await button.click();
  for (const id of ['settings-music-button', 'music-header-button']) await expect(page.locator(`#${id}`)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#music-now-playing')).toHaveText('Music is off.');
  // Once more: all sound is off, the switch for the sound effects too, and the next press has all of it back.
  await expect(page.locator('#sound-toggle')).toBeChecked();
  await button.click();
  await expect(page.locator('#sound-toggle')).not.toBeChecked();
  await expect(page.locator('#music-now-playing')).toHaveText('All sound is off.');
  await button.click();
  await expect(page.locator('#sound-toggle')).toBeChecked();
});

test('a season brings its title music, which plays beside the standard tracks or alone', async ({ page }) => {
  await openMusicSettings(page);
  await page.locator('#settings-music-button').click();
  const audio = page.locator('#music-audio');
  const offered = async (ids: string[]) => {
    await expect.poll(() => listedTracks(page)).toEqual(ids);
    await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).paused), { timeout: 15_000 }).toBe(false);
  };
  const file = (id: string) => MUSIC_TRACKS.find((track) => track.id === id)!.file;
  await offered(EVERYDAY_TRACK_IDS);
  await expect(audio).toHaveAttribute('src', file('main-title'));
  // The season just switched on is heard at once.
  const winter = holidayTrackIds(['christmas']);
  await page.locator('#season-winter-2026-toggle').check();
  await offered([...EVERYDAY_TRACK_IDS, ...winter]);
  expect(winter.map(file)).toContain(await audio.getAttribute('src'));
  await page.locator('#standard-too-toggle').uncheck();
  await offered(winter);
  await page.locator('#season-winter-2026-toggle').uncheck();
  await offered(EVERYDAY_TRACK_IDS);
});

test('a season without music of its own leaves the title music on, and it plays on through the switch', async ({ page }) => {
  await openMusicSettings(page);
  await page.locator('#settings-music-button').click();
  const audio = page.locator('#music-audio');
  const playing = async () => {
    await expect(audio).toHaveAttribute('src', MUSIC_TRACKS[0]!.file);
    await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).paused), { timeout: 15_000 }).toBe(false);
    expect(await listedTracks(page)).toEqual(EVERYDAY_TRACK_IDS);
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
  expect(await currentTrack(page)).toBe('main-title');
  await expect(page.locator('#music-each-toggle')).toBeChecked();
  await page.locator('#settings-music-button').click();
  await expect(page.locator('#music-now-playing')).toContainText('Now playing: Mowzer’s Mosaic · ', { timeout: 15_000 });
});

test('each puzzle starts new music, unless the player wants the same to play on', async ({ page }) => {
  await openMusicSettings(page);
  const done = () => page.getByRole('button', { name: 'Done' }).click();
  const newPuzzle = async () => {
    await page.locator('#new-puzzle-button').click();
    await expect(page.locator('#new-puzzle-button')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#new-puzzle-button')).not.toHaveAttribute('aria-disabled', 'true', { timeout: 25_000 });
  };
  // With the music off the title music waits for the player.
  await done();
  await newPuzzle();
  expect(await currentTrack(page)).toBe('main-title');
  await page.locator('#music-header-button').click();
  await newPuzzle();
  await expect.poll(() => currentTrack(page)).not.toBe('main-title');
  expect(EVERYDAY_TRACK_IDS).toContain(await currentTrack(page));
  await expect.poll(() => page.locator('#music-audio').evaluate((audio) => (audio as HTMLAudioElement).paused), { timeout: 15_000 }).toBe(false);
  await page.locator('#settings-button').click();
  await page.locator('#music-each-toggle').uncheck();
  await done();
  const kept = await currentTrack(page);
  await newPuzzle();
  expect(await currentTrack(page)).toBe(kept);
});

test('the music stops for the animation of a new puzzle and for a win, and fades in with the next puzzle', { tag: '@phone' }, async ({ page }) => {
  await openMusicSettings(page);
  await openSettingsSection(page, 'settings-play-title');
  await choosePlay(page, 'shuffle', 'perch');
  await choosePlay(page, 'win', 'stamp');
  await page.getByRole('button', { name: 'Done' }).click();
  const audio = page.locator('#music-audio');
  const paused = () => audio.evaluate((element) => (element as HTMLAudioElement).paused);
  const volume = () => audio.evaluate((element) => (element as HTMLAudioElement).volume);
  await page.locator('#music-header-button').click();
  await expect.poll(paused, { timeout: 15_000 }).toBe(false);
  const full = await volume();
  await page.locator('#new-puzzle-button').click();
  // Caught in the frame: quiet while the animation plays, and then low with the new board.
  await page.waitForFunction(() => document.querySelector('#board')!.classList.contains('is-shuffling') && document.querySelector<HTMLAudioElement>('#music-audio')!.paused, null, { timeout: 25_000 });
  const low = await page.waitForFunction((most) => {
    const music = document.querySelector<HTMLAudioElement>('#music-audio')!;
    return !music.paused && music.volume < most * 0.9 && !document.querySelector('#board')!.classList.contains('is-shuffling') ? 'low' : '';
  }, full, { timeout: 25_000 });
  expect(await low.jsonValue()).toBe('low');
  await expect.poll(volume, { timeout: 15_000 }).toBeCloseTo(full, 2);
  const second = await currentTrack(page);
  expect(second).not.toBe('main-title');
  // The win: quiet, also on its sheet, until the board is played again.
  await clickSolution(page, await page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!).puzzle.solution));
  await expect(page.locator('#win-dialog')).toBeVisible({ timeout: 25_000 });
  await expect.poll(paused).toBe(true);
  await expect(page.locator('#music-header-button')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#win-dialog').getByRole('button', { name: 'Play Again' }).click();
  await expect.poll(paused, { timeout: 25_000 }).toBe(false);
  await expect.poll(() => currentTrack(page)).not.toBe(second);
  // Opened again, the game has its title music.
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  expect(await currentTrack(page)).toBe('main-title');
});

test('all available music brings every season to the list, and one the player does not like stays out', async ({ page }) => {
  await openMusicSettings(page);
  await openSelectTracks(page);
  expect(await listedTracks(page)).toEqual(EVERYDAY_TRACK_IDS);
  await page.locator('#music-all-toggle').check();
  expect(await listedTracks(page)).toEqual(MUSIC_TRACKS.map(({ id }) => id));
  await page.locator('#music-choice-winter-title').uncheck();
  // Only a track of a season is left checked: it plays, and with the box cleared the everyday ones are back.
  for (const { id } of MUSIC_TRACKS) if (id !== 'fall-title') await page.locator(`#music-choice-${id}`).uncheck();
  await expect.poll(() => currentTrack(page)).toBe('fall-title');
  await page.locator('#music-all-toggle').uncheck();
  expect(await listedTracks(page)).toEqual(EVERYDAY_TRACK_IDS);
  for (const id of EVERYDAY_TRACK_IDS) await expect(page.locator(`#music-choice-${id}`)).toBeChecked();
  expect(EVERYDAY_TRACK_IDS).toContain(await currentTrack(page));
  await page.locator('#music-all-toggle').check();
  await expect(page.locator('#music-choice-winter-title')).not.toBeChecked();
});

test('the music starts real audio, and a key held on the button plays another checked track', async ({ page }) => {
  await openMusicSettings(page);
  const file = (id: string) => MUSIC_TRACKS.find((track) => track.id === id)!.file;

  // The button Play random is gone: press and hold does the same (owner, 2026-12-30), with a key too.
  await expect(page.getByRole('button', { name: 'Play random' })).toHaveCount(0);
  const button = page.locator('#settings-music-button');
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  const first = await currentTrack(page);
  await button.press('Space', { delay: 900 });
  await expect.poll(() => currentTrack(page)).not.toBe(first);
  await expect(page.locator('#settings-music-button')).toHaveAttribute('aria-pressed', 'true');
  const selected = await currentTrack(page);
  expect(EVERYDAY_TRACK_IDS).toContain(selected);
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
  await page.locator('#settings-music-button').click();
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

  await page.locator('#settings-music-button').click();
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

  const track = await currentTrack(page);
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
  await expect(page.locator('#credits-dialog')).toContainText('CC BY-NC-SA 4.0');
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
    page.locator('#credits-dialog a[href="https://creativecommons.org/licenses/by-nc-sa/4.0/"]').first(),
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
