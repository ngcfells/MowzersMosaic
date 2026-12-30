import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { VOICE_FILES } from '../src/audio/engine';
import { MUSIC_TRACKS } from '../src/audio/music';

const root = process.cwd();

async function text(file: string): Promise<string> {
  return readFile(path.join(root, file), 'utf8');
}

describe('project licensing', () => {
  it('ships the CC BY-NC-SA 4.0 license and copyright notice', async () => {
    const license = await text('LICENSE');
    expect(license).toContain('Attribution-NonCommercial-ShareAlike 4.0 International');
    expect(license).toContain('Creative Commons Corporation');
    expect(await text('public/LICENSE.txt')).toBe(license);

    const notice = await text('NOTICE');
    expect(notice).toContain('Chris Fells');
    expect(notice).toContain('Attribution-NonCommercial-ShareAlike 4.0 International');
    expect(notice).toContain('THIRD_PARTY_NOTICES.md');
    expect(await text('public/NOTICE.txt')).toContain('Chris Fells');

    const publicNotices = await text('public/THIRD_PARTY_NOTICES.txt');
    expect(publicNotices).toContain('Trevor Truran');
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
    // The game ships the same notices, with its own links to the two licenses.
    const shipped = (await text('public/THIRD_PARTY_NOTICES.txt')).replace('(/LICENSE.txt)', '(LICENSE)').replace('(/NOTICE.txt)', '(NOTICE)');
    expect(shipped.replaceAll('\r', '')).toBe(notices.replaceAll('\r', ''));
    for (const name of [
      'Trevor Truran',
      'Conceptis Ltd.',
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

    // The music is the game's own (owner, 2026-12-29).
    const musicCredits = await text('public/music/CREDITS.txt');
    expect(musicCredits).toContain('CC BY-NC-SA 4.0');
    // Who uses the music credits the game with a link (owner, 2026-12-29).
    expect(musicCredits).toContain('credit Mowzer’s Mosaic and link to https://mountainmowzer.com');
    for (const { file } of MUSIC_TRACKS) expect((await readFile(path.join(root, 'public', file))).includes('credit Mowzer’s Mosaic and link to https://mountainmowzer.com'), file).toBe(true);
    for (const { title } of MUSIC_TRACKS) expect(musicCredits).toContain(title);
    for (const file of [musicCredits, notices, await text('index.html'), await text('public/sounds/CREDITS.txt')]) {
      for (const name of ['Shane Ivers', 'Kevin MacLeod', 'Patrick de Arteaga']) expect(file).not.toContain(name);
    }

    const soundCredits = await text('public/sounds/CREDITS.txt');
    for (const name of ['spurioustransients', 'stephan', 'Wiehern.ogg', 'Bruno Auzet', 'Sunset Editorial', 'craigsmith', 'olehenriksen', 'alizardguy', 'steffcaffrey', 'MBPL', 'Sadiquecat', 'jsbarrett', 'dreamstobecome', 'Breviceps', 'fthgurdy', 'CatPhony']) {
      expect(soundCredits, name).toContain(name);
      expect(notices, name).toContain(name);
    }
    expect(soundCredits).toContain('CC0 1.0');
    const soundLicense = await text('public/sounds/CC0-1.0.txt');
    expect(soundLicense).toContain('CC0 1.0 Universal');

    const html = await text('index.html');
    expect(html).toContain('Trevor Truran');
    expect(html).toContain('Conceptis Ltd.');
    expect(html).toContain('Creative Commons Attribution-NonCommercial-ShareAlike 4.0');

    // The license changed on 2026-12-30 (owner): nothing that ships may still name the old one.
    for (const file of ['index.html', 'README.md', 'NOTICE', 'public/NOTICE.txt', 'THIRD_PARTY_NOTICES.md', 'public/music/CREDITS.txt', 'package.json', 'src/audio/music.ts', 'LICENSE']) {
      expect(await text(file), file).not.toMatch(/CC[ -]BY-SA|licenses\/by-sa|Attribution-ShareAlike/);
      if (!['package.json', 'src/audio/music.ts', 'LICENSE'].includes(file)) expect((await text(file)).replace(/<[^>]*>/g, '').replace(/\s+/g, ' '), file).toMatch(/For commercial use, contact us through (https:\/\/)?mountainmowzer\.com/);
    }
    for (const { file } of MUSIC_TRACKS) {
      const bytes = await readFile(path.join(root, 'public', file));
      expect(bytes.includes('CC BY-NC-SA 4.0'), file).toBe(true);
      expect(bytes.includes('CC BY-SA 4.0'), file).toBe(false);
    }

    const readme = await text('README.md');
    expect(readme).toContain('Trevor Truran');
    expect(readme).toContain('CC BY-NC-SA 4.0');
  });

  it('ships every licensed music file and every recorded sound, and saves the sounds offline', async () => {
    for (const track of MUSIC_TRACKS) {
      const file = path.join(root, 'public', track.file.replace(/^\//, ''));
      const info = await stat(file);
      expect(info.size, track.file).toBeGreaterThan(100_000);
    }
    const serviceWorker = await text('public/sw.js');
    const credits = await text('public/sounds/CREDITS.txt');
    for (const file of Object.values(VOICE_FILES)) {
      const info = await stat(path.join(root, 'public', file));
      expect(info.size, file).toBeGreaterThan(3_000);
      expect(serviceWorker, file).toContain(`'${file}'`);
      expect(credits, file).toContain(file.replace('sounds/', ''));
    }
  });
});
