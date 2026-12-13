import { expect, test, type Page } from '@playwright/test';
import { MUSIC_TRACKS } from '../src/audio/music';

async function openMusicSettings(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
}

test('music settings show six tracks, save choices and protect the last track', async ({
  page,
}) => {
  await openMusicSettings(page);
  await expect(page.locator('.music-choice')).toHaveCount(6);
  await expect(page.locator('#music-track option')).toHaveCount(6);
  await expect(page.locator('#music-track')).toHaveValue('moonlight-drive');
  await expect(page.locator('#music-toggle')).not.toBeChecked();
  await expect(page.locator('#music-mode')).toHaveValue('shuffle');
  for (const track of MUSIC_TRACKS) {
    await expect(page.locator(`#music-choice-${track.id}`)).toBeChecked();
  }

  for (const track of MUSIC_TRACKS) {
    if (track.id === 'cute' || track.id === 'new-frontier') continue;
    await page.locator(`#music-choice-${track.id}`).uncheck();
  }
  await page.locator('#music-track').selectOption('cute');
  await page.locator('#music-mode').selectOption('loop');
  await page.locator('#music-volume').evaluate((element) => {
    const input = element as HTMLInputElement;
    input.value = '55';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });

  await page.locator('#music-choice-new-frontier').uncheck();
  await page.locator('#music-choice-cute').click();
  await expect(page.locator('#music-choice-cute')).toBeChecked();
  await expect(page.locator('#live-region')).toHaveText('Keep at least one track checked.');
  await expect(page.locator('#music-track option')).toHaveCount(1);
  await page.locator('#music-choice-new-frontier').check();
  await page.locator('#music-track').selectOption('cute');

  await page.getByRole('button', { name: 'Done' }).click();
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();

  await expect(page.locator('#music-choice-cute')).toBeChecked();
  await expect(page.locator('#music-choice-new-frontier')).toBeChecked();
  await expect(page.locator('#music-choice-jazzy-frenchy')).not.toBeChecked();
  await expect(page.locator('#music-track')).toHaveValue('cute');
  await expect(page.locator('#music-mode')).toHaveValue('loop');
  await expect(page.locator('#music-volume')).toHaveValue('55');
  await expect(page.locator('#music-volume-output')).toHaveText('55%');
  await expect(page.locator('#music-toggle')).not.toBeChecked();
});

test('play random uses only checked tracks and starts real audio', async ({ page }) => {
  await openMusicSettings(page);
  for (const track of MUSIC_TRACKS) {
    if (track.id === 'cute' || track.id === 'new-frontier') continue;
    await page.locator(`#music-choice-${track.id}`).uncheck();
  }

  await page.locator('#music-random-button').click();
  await expect(page.locator('#music-toggle')).toBeChecked();
  const selected = await page.locator('#music-track').inputValue();
  expect(['cute', 'new-frontier']).toContain(selected);
  const expectedFile =
    selected === 'cute' ? '/music/bensound-cute.mp3' : '/music/bensound-newfrontier.mp3';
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
  expect(['cute', 'new-frontier']).toContain(nextTrack);
  const nextFile =
    nextTrack === 'cute' ? '/music/bensound-cute.mp3' : '/music/bensound-newfrontier.mp3';
  await expect(page.locator('#music-audio')).toHaveAttribute('src', nextFile);

  await page.locator('#music-toggle').uncheck();
  await expect(page.locator('#music-now-playing')).toHaveText('Music is off.');
});

test('all six tracks are part of the app download and work offline', async ({ page, context }) => {
  await openMusicSettings(page);
  await page.evaluate(async () => {
    if ('serviceWorker' in navigator) await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, {
    timeout: 10_000,
  });

  const cachedStatuses = await page.evaluate(async (files) => {
    const cache = await caches.open('mosaic-plus-v4');
    return Promise.all(
      files.map(async (file) => (await cache.match(file))?.status ?? 0),
    );
  }, MUSIC_TRACKS.map((track) => track.file));
  expect(cachedStatuses).toEqual([200, 200, 200, 200, 200, 200]);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await expect(page.locator('#settings-dialog')).toBeVisible();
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

  const range = await page.evaluate(async () => {
    const response = await fetch('/music/bensound-moonlightdrive.mp3', {
      headers: { Range: 'bytes=0-99' },
    });
    return {
      status: response.status,
      contentRange: response.headers.get('Content-Range'),
      bytes: (await response.arrayBuffer()).byteLength,
    };
  });
  expect(range.status).toBe(206);
  expect(range.contentRange).toMatch(/^bytes 0-99\//);
  expect(range.bytes).toBe(100);
  await context.setOffline(false);
});

test('credits, artists, licenses and local music files are present', async ({ page, request }) => {
  await openMusicSettings(page);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#settings-dialog')).toBeHidden();
  await page.locator('#credits-button').click();
  await expect(page.locator('#credits-dialog')).toBeVisible();
  await expect(page.locator('#music-credit-list li')).toHaveCount(6);

  for (const track of MUSIC_TRACKS) {
    const item = page.locator('#music-credit-list li').filter({ hasText: track.title });
    await expect(item).toContainText(track.artist);
    await expect(item).toContainText(track.licenseCode);
    await expect(item).toContainText(track.creditLine);
    const response = await request.get(track.file);
    expect(response.status(), track.file).toBe(200);
    expect(response.headers()['content-type'], track.file).toContain('audio');
  }
});
