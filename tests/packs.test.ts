import { describe, expect, it } from 'vitest';
import {
  PUZZLE_PACKS,
  buildPackPuzzle,
  findPack,
  findPicture,
} from '../src/game/packs';
import {
  countPackComplete,
  isPictureComplete,
  markPictureComplete,
} from '../src/game/pack-progress';

describe('puzzle packs', () => {
  it('has ten packs of ten pictures', () => {
    expect(PUZZLE_PACKS).toHaveLength(10);
    for (const pack of PUZZLE_PACKS) {
      expect(pack.pictures).toHaveLength(10);
      expect(pack.name.length).toBeGreaterThan(0);
      expect(pack.blurb.length).toBeGreaterThan(0);
    }
    expect(new Set(PUZZLE_PACKS.map((pack) => pack.id)).size).toBe(10);
  });

  it('draws every picture as ten rows of ten clear or filled squares', () => {
    for (const pack of PUZZLE_PACKS) {
      expect(new Set(pack.pictures.map((picture) => picture.id)).size).toBe(10);
      for (const picture of pack.pictures) {
        expect(picture.rows, `${pack.id}/${picture.id}`).toHaveLength(10);
        for (const row of picture.rows) {
          expect(row, `${pack.id}/${picture.id}`).toMatch(/^[.#]{10}$/);
        }
        const filled = picture.rows.join('').split('').filter((cell) => cell === '#').length;
        expect(filled, `${pack.id}/${picture.id}`).toBeGreaterThanOrEqual(20);
        expect(filled, `${pack.id}/${picture.id}`).toBeLessThanOrEqual(80);
      }
    }
  });

  it('keeps every pack and every picture different across the whole set', () => {
    const packNames = PUZZLE_PACKS.map((pack) => pack.name.toLowerCase());
    const blurbs = PUZZLE_PACKS.map((pack) => pack.blurb.toLowerCase());
    expect(new Set(packNames).size).toBe(10);
    expect(new Set(blurbs).size).toBe(10);
    const pictures = PUZZLE_PACKS.flatMap((pack) =>
      pack.pictures.map((picture) => ({ pack: pack.id, ...picture })),
    );
    expect(new Set(pictures.map((picture) => picture.id)).size).toBe(100);
    expect(new Set(pictures.map((picture) => picture.name.toLowerCase())).size).toBe(100);
    expect(new Set(pictures.map((picture) => picture.rows.join('/'))).size).toBe(100);
  });

  it('builds a board whose solution is the picture', () => {
    const pack = findPack('nature');
    expect(pack).toBeDefined();
    const picture = pack ? findPicture(pack, 'tree') : undefined;
    expect(picture).toBeDefined();
    if (!pack || !picture) return;
    const puzzle = buildPackPuzzle(pack, picture);
    expect(puzzle.width).toBe(10);
    expect(puzzle.height).toBe(10);
    expect(puzzle.pack).toBe('nature');
    expect(puzzle.picture).toBe('tree');
    expect(puzzle.pictureName).toBe('Tree');
    expect(puzzle.solution).toEqual(
      picture.rows.flatMap((row) => [...row].map((cell) => (cell === '#' ? 1 : 0))),
    );
    expect(puzzle.clues.filter((clue) => clue >= 0)).toHaveLength(100);
    for (const clue of puzzle.clues) expect(clue).toBeGreaterThanOrEqual(0);
    expect(buildPackPuzzle(pack, picture).seed).toBe(puzzle.seed);
  });

  it('matches finished pictures by pack and picture', () => {
    expect(isPictureComplete('nature', 'tree', [])).toBe(false);
    expect(isPictureComplete('nature', 'tree', ['nature/tree'])).toBe(true);
    expect(countPackComplete('nature', ['nature/tree', 'space/rocket'])).toBe(1);
    expect(() => markPictureComplete('space', 'rocket')).not.toThrow();
  });
});
