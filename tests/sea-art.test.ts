import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { MOODS } from '../src/ui/moods';
import { SEA_ART, artWide } from '../src/ui/sea-art';

/** The other faces of the animals, laid over their own. */
const FACES = Object.values(MOODS).flatMap(({ src }) => src.match(/^sprites\/sea\/(.+)\.webp$/)?.[1] ?? []);
const folder = new URL('../public/sprites/sea/', import.meta.url);
const worker = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

/** Width and height of a WebP with an alpha channel, from its header. */
function sizeOf(name: string): [number, number] {
  const bytes = readFileSync(new URL(`${name}.webp`, folder));
  expect(bytes.toString('latin1', 12, 16)).toBe('VP8X');
  return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
}

describe('the painted sea life', () => {
  test('every picture a scene can name is in the folder, and nothing else is', () => {
    expect(readdirSync(folder).sort()).toEqual([...SEA_ART, ...FACES].map((name) => `${name}.webp`).sort());
  });

  test('every picture has the size the table gives it', () => {
    for (const name of SEA_ART) {
      const [wide, tall] = sizeOf(name);
      expect(artWide(name), name).toBeCloseTo(wide / tall, 6);
    }
  });

  test('every other face lies on a picture there is, and inside it', () => {
    for (const [name, { on, box: [left, top, width, height] }] of Object.entries(MOODS)) {
      expect(existsSync(new URL(`../../${on}`, folder)), name).toBe(true);
      expect(Math.min(left, top), name).toBeGreaterThanOrEqual(0);
      expect(Math.max(left + width, top + height), name).toBeLessThanOrEqual(1.0002);
    }
  });

  test('every picture is saved for offline play', () => {
    for (const name of [...SEA_ART, ...FACES]) expect(worker, name).toContain(`'sprites/sea/${name}.webp'`);
  });
});
