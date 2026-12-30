import { expect, test, type Page } from './fixtures';
import { MUSIC_TRACKS } from '../src/audio/music';
import { openSettingsSection } from './helpers';

const WEB = 'https://raw.githubusercontent.com/ngcfells/MowzersMosaic/';

async function openSound(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-welcome-v1', 'seen'));
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  await openSettingsSection(page, 'settings-sound-title');
  await openSettingsSection(page, 'settings-format-title');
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
  await expect(format).toHaveValue('aac');
  expect(track.aacUrl).toBe(`${WEB}music-aac/music/${track.file.slice(6).replace('-opus', '')}`);
  await expect(audio).toHaveAttribute('src', track.aacUrl);

  await page.locator('#settings-music-button').click();
  await expect(page.locator('#music-now-playing')).toContainText('The AAC music needs an internet connection');

  await format.selectOption('mp3');
  await expect(audio).toHaveAttribute('src', track.mp3Url);
  await format.selectOption('opus');
  await expect(audio).toHaveAttribute('src', track.file);
});

test('a device that can play neither Opus nor AAC gets the MP3 music', async ({ page }) => {
  await openOn(page, 'mp4');
  await expect(page.locator('#music-format')).toHaveValue('mp3');
  await expect(page.locator('#music-audio')).toHaveAttribute('src', /music-mp3-seasons\/music\/.+\.mp3$/);
});

test('the music format is folded at the end of Music and sound', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-welcome-v1', 'seen'));
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await page.locator('#settings-button').click();
  const titles = await page.locator('.settings-section > summary').allTextContents();
  const names = titles.map((title) => title.trim());
  expect(names).toContain('Music and sound');
  expect(names).not.toContain('Music format');
  await openSettingsSection(page, 'settings-sound-title');
  await expect(page.locator('#music-now-playing')).toBeVisible();
  await expect(page.locator('#music-format')).toBeHidden();
  await expect(page.locator('#settings-sound-title').locator('xpath=ancestor::details[1]').locator(':scope > :last-child')).toContainText('Music format');
  await openSettingsSection(page, 'settings-format-title');
  await expect(page.getByRole('combobox', { name: 'Music format' })).toBeVisible();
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
