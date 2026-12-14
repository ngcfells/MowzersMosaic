import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { MUSIC_TRACKS } from '../src/audio/music';

const root = process.cwd();

async function text(file: string): Promise<string> {
  return readFile(path.join(root, file), 'utf8');
}

describe('project licensing', () => {
  it('ships the CC BY-SA 4.0 license and copyright notice', async () => {
    const license = await text('LICENSE');
    expect(license).toContain('Attribution-ShareAlike 4.0 International');
    expect(license).toContain('Creative Commons Corporation');
    expect(await text('public/LICENSE.txt')).toBe(license);

    const notice = await text('NOTICE');
    expect(notice).toContain('Chris Fells');
    expect(notice).toContain('Attribution-ShareAlike 4.0 International');
    expect(notice).toContain('THIRD_PARTY_NOTICES.md');
    expect(await text('public/NOTICE.txt')).toContain('Chris Fells');

    const publicNotices = await text('public/THIRD_PARTY_NOTICES.txt');
    expect(publicNotices).toContain('Trevor Truran');
    expect(publicNotices).toContain('Shane Ivers');
    expect(publicNotices).toContain('[LICENSE](/LICENSE.txt)');
    expect(publicNotices).toContain(
      'The bookmark ribbon (`src/assets/icons/bookmark.svg`) is original artwork for',
    );
    expect(publicNotices).toContain('| `src/assets/icons/flag.svg` | Flying flag | Lorc |');
    expect(publicNotices).toContain('spurioustransients');
    expect(publicNotices).toContain('CC0 1.0');

    const serviceWorker = await text('public/sw.js');
    for (const file of [
      'LICENSE.txt',
      'NOTICE.txt',
      'THIRD_PARTY_NOTICES.txt',
      'music/CC-BY-4.0.txt',
      'music/CREDITS.txt',
      'sounds/CC0-1.0.txt',
      'sounds/CREDITS.txt',
    ]) {
      expect(serviceWorker, file).toContain(file);
    }
    // Music is saved when it plays, so the worker needs the folder rule and
    // not a hard-coded list of tracks.
    expect(serviceWorker).toContain('url.pathname.startsWith(MUSIC_PATH)');
    for (const track of MUSIC_TRACKS) {
      expect(publicNotices, track.title).toContain(track.title);
    }
  });

  it('credits Fill-a-Pix and every third-party asset', async () => {
    const notices = await text('THIRD_PARTY_NOTICES.md');
    for (const name of [
      'Trevor Truran',
      'Conceptis Ltd.',
      'Shane Ivers',
      'silvermansound.com',
      'CC BY 4.0',
      'Delapouite',
      'Lorc',
      'Skoll',
      'sbed',
      'SIL Open Font License 1.1',
      'spurioustransients',
      'CC0 1.0',
    ]) {
      expect(notices, name).toContain(name);
    }

    const musicLicense = await text('public/music/CC-BY-4.0.txt');
    expect(musicLicense).toContain('Attribution 4.0 International');

    const musicCredits = await text('public/music/CREDITS.txt');
    expect(musicCredits).toContain('Shane Ivers');
    expect(musicCredits).toContain('CC BY 4.0');

    const soundCredits = await text('public/sounds/CREDITS.txt');
    expect(soundCredits).toContain('spurioustransients');
    expect(soundCredits).toContain('CC0 1.0');
    const soundLicense = await text('public/sounds/CC0-1.0.txt');
    expect(soundLicense).toContain('CC0 1.0 Universal');

    const html = await text('index.html');
    expect(html).toContain('Trevor Truran');
    expect(html).toContain('Conceptis Ltd.');
    expect(html).toContain('Creative Commons Attribution-ShareAlike 4.0');

    const readme = await text('README.md');
    expect(readme).toContain('Trevor Truran');
    expect(readme).toContain('CC BY-SA 4.0');
  });

  it('ships every licensed music file and the recorded cow moo', async () => {
    for (const track of MUSIC_TRACKS) {
      const file = path.join(root, 'public', track.file.replace(/^\//, ''));
      const info = await stat(file);
      expect(info.size, track.file).toBeGreaterThan(100_000);
    }
    const moo = await stat(path.join(root, 'public/sounds/cow-moo.mp3'));
    expect(moo.size).toBeGreaterThan(10_000);
  });
});
