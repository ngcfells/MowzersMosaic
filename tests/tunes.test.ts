import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { TUNES, beatOf, isTune, tune, tuneFile, type TuneName } from '../src/audio/tunes';

const root = path.resolve(import.meta.dirname, '..');
const names = Object.keys(TUNES) as TuneName[];

async function sources(folder: string): Promise<string[]> {
  const entries = await readdir(folder, { withFileTypes: true, recursive: true });
  return Promise.all(entries.filter((entry) => entry.isFile() && entry.name.endsWith('.ts') && entry.name !== 'tunes.ts').map((entry) => readFile(path.join(entry.parentPath, entry.name), 'utf8')));
}

describe('the tunes of the animations', () => {
  it('begin a little ahead of their first beat, which falls where the scene asks', () => {
    expect(tune('jig', 700)).toEqual({ at: 680, voice: 'jig', rate: 1, level: 0.8 });
    expect(tune('jig', 0).at).toBe(0);
    expect(isTune('jig')).toBe(true);
    expect(isTune('purr')).toBe(false);
    expect(isTune('toString')).toBe(false);
    expect(beatOf('jig')).toBe(TUNES.jig.beat);
  });

  it('are all there, as long as they say, with our license in the file', async () => {
    const files = await readdir(path.join(root, 'public/music/scenes'));
    expect(files.sort()).toEqual(names.map((name) => `${name}.mp3`).sort());
    for (const name of names) {
      const file = path.join(root, 'public', tuneFile(name));
      // 112 kbit in a second: 14 bytes in a millisecond, and the tags.
      const { size } = await stat(file);
      expect(size / 14, name).toBeGreaterThan(TUNES[name].ms);
      expect(size / 14, name).toBeLessThan(TUNES[name].ms + 400);
      expect((await readFile(file)).includes('CC BY-NC-SA 4.0'), name).toBe(true);
    }
  });

  it('each play in a scene', async () => {
    const code = (await Promise.all(['src/seasons', 'src/daily', 'src/ui'].map((folder) => sources(path.join(root, folder))))).flat().join('\n');
    for (const name of names) expect(code, name).toMatch(new RegExp(`tune\\('${name}',`));
  });
});
