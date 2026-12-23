import { expect, test, type Page } from '@playwright/test';
import { MUSIC_TRACKS } from '../src/audio/music';
import { openSettingsSection } from './helpers';

const WEB = 'https://raw.githubusercontent.com/ngcfells/MowzersMosaic/';

async function openSound(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-welcome-v1', 'seen'));
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-sound-title');
}

/** `unplayable` is a part of the types this device cannot play. Nothing leaves this machine: the tests do not depend on GitHub. */
async function openOn(page: Page, unplayable: string): Promise<void> {
  await page.addInitScript((part) => {
    HTMLMediaElement.prototype.canPlayType = (type) => (type.includes(part) ? '' : 'probably');
  }, unplayable);
  await page.route('https://raw.githubusercontent.com/**', (route) => route.abort());
  await openSound(page);
}

test('a device that cannot play Opus gets the AAC music, and the choice can be changed', async ({ page }) => {
  await openOn(page, 'opus');
  const format = page.locator('#music-format');
  const audio = page.locator('#music-audio');
  const track = MUSIC_TRACKS[0]!;
  await page.locator('#music-track').selectOption(track.id);
  await expect(format).toHaveValue('aac');
  expect(track.aacUrl).toBe(`${WEB}music-aac/music/${track.file.slice(6).replace('-opus', '')}`);
  await expect(audio).toHaveAttribute('src', track.aacUrl);

  await page.locator('#music-toggle').check();
  await expect(page.locator('#music-now-playing')).toContainText('The AAC music needs an internet connection');

  await format.selectOption('mp3');
  await expect(audio).toHaveAttribute('src', track.mp3Url);
  await format.selectOption('opus');
  await expect(audio).toHaveAttribute('src', track.file);
  for (const branch of ['music-aac', 'music-mp3', 'music-mp3-seasons']) await expect(page.locator(`a[href$="/${branch}.zip"]`)).toBeVisible();
});

test('a device that can play neither Opus nor AAC gets the MP3 music', async ({ page }) => {
  await openOn(page, 'mp4');
  await expect(page.locator('#music-format')).toHaveValue('mp3');
  await expect(page.locator('#music-audio')).toHaveAttribute('src', /music-mp3(-seasons)?\/music\/.+\.mp3$/);
});

test('the chosen format is kept', async ({ page }) => {
  await page.route('https://raw.githubusercontent.com/**', (route) => route.abort());
  await openSound(page);
  const format = page.locator('#music-format');
  await expect(format).toHaveValue('opus');
  await expect(page.locator('#music-audio')).toHaveAttribute('src', /^music\/.+-opus\.m4a$/);
  await format.selectOption('aac');
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(format).toHaveValue('aac');
});
