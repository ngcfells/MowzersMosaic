import { expect, test, type Page } from '@playwright/test';
import { MUSIC_TRACKS } from '../src/audio/music';
import { openSettingsSection } from './helpers';

const MP3 = /^https:\/\/raw\.githubusercontent\.com\/ngcfells\/MowzersMosaic\/music-mp3\/music\/.+\.mp3$/;

async function openSound(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-welcome-v1', 'seen'));
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-sound-title');
}

test('a device that cannot play AAC gets the MP3 music, and the choice can be changed', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.canPlayType = (type) => (type.includes('mp4') ? '' : 'probably');
  });
  // Nothing leaves this machine: the tests do not depend on GitHub.
  await page.route('https://raw.githubusercontent.com/**', (route) => route.abort());
  await openSound(page);
  const toggle = page.locator('#music-mp3-toggle');
  const audio = page.locator('#music-audio');
  await expect(toggle).toBeChecked();
  await expect(audio).toHaveAttribute('src', MP3);

  await page.locator('#music-toggle').check();
  await expect(page.locator('#music-now-playing')).toContainText('needs an internet connection');

  await toggle.uncheck();
  const track = await page.locator('#music-track').inputValue();
  await expect(audio).toHaveAttribute('src', MUSIC_TRACKS.find(({ id }) => id === track)!.file);
  await expect(page.locator('a[href$="music-mp3.zip"]')).toBeVisible();
});

test('MP3 tracks that older versions saved are cleared away, and nothing else is', async ({ page }) => {
  await openSound(page);
  await page.evaluate(async () => {
    const cache = await caches.open('mosaic-plus-app');
    for (const path of ['music/shane-ivers-ding-dong.mp3', 'music/shane-ivers-ding-dong.m4a', 'sounds/cow-moo.mp3']) {
      await cache.put(path, new Response('saved'));
    }
  });
  await page.reload();
  const saved = (path: string) => page.evaluate(async (p) => Boolean(await caches.match(p)), path);
  await expect.poll(() => saved('music/shane-ivers-ding-dong.mp3')).toBe(false);
  expect(await saved('music/shane-ivers-ding-dong.m4a')).toBe(true);
  expect(await saved('sounds/cow-moo.mp3')).toBe(true);
});
