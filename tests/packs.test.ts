import { describe, expect, it, vi } from 'vitest';
import { measureDepth } from '../src/game/depth';
import { countToFinish } from '../src/game/mosaic-maker';
import {
  PUZZLE_PACKS,
  buildPackPuzzle,
  findPack,
  nextUnsolved,
  pictureBoard,
  pictureNumber,
  type PuzzlePack,
} from '../src/game/packs';
import fall from '../src/seasons/fall/season-fall';
import moving from '../src/seasons/ramadan/season-ramadan';
import spring from '../src/seasons/spring-2027/season-spring-2027';
import summer from '../src/seasons/summer/season-summer';
import winter from '../src/seasons/winter-2026/season-winter-2026';
import { isRelaxing } from '../src/game/premium';
import {
  clearPackProgress,
  countPackComplete,
  isPictureComplete,
  markPictureComplete,
} from '../src/game/pack-progress';

/** The everyday packs and those of the seasons (which packs show when is in season-load.test.ts). */
const ALL_PACKS: readonly PuzzlePack[] = [...PUZZLE_PACKS, ...winter.packs, ...spring.packs, ...summer.packs, ...fall.packs, ...moving.packs];

const WIDTH = 10;
const HEIGHT = 16;
const CELLS = WIDTH * HEIGHT;

describe('puzzle packs', () => {
  it('has packs of one to thirteen pictures each, with unique ids', () => {
    expect(PUZZLE_PACKS.length).toBeGreaterThanOrEqual(1);
    for (const pack of ALL_PACKS) {
      expect(pack.pictures.length).toBeGreaterThanOrEqual(1);
      expect(pack.pictures.length).toBeLessThanOrEqual(13);
      expect(pack.name.length).toBeGreaterThan(0);
      expect(pack.blurb.length).toBeGreaterThan(0);
    }
    expect(new Set(ALL_PACKS.map((pack) => pack.id)).size).toBe(ALL_PACKS.length);
  });

  it('keeps every pack and every picture different across the whole set', () => {
    const packNames = ALL_PACKS.map((pack) => pack.name.toLowerCase());
    const blurbs = ALL_PACKS.map((pack) => pack.blurb.toLowerCase());
    expect(new Set(packNames).size).toBe(ALL_PACKS.length);
    expect(new Set(blurbs).size).toBe(ALL_PACKS.length);
    const pictures = ALL_PACKS.flatMap((pack) =>
      pack.pictures.map((picture) => ({ pack: pack.id, ...picture })),
    );
    expect(new Set(pictures.map((picture) => picture.id)).size).toBe(pictures.length);
    expect(new Set(pictures.map((picture) => picture.name.toLowerCase())).size).toBe(pictures.length);
    expect(new Set(pictures.map((picture) => picture.rows.join('/'))).size).toBe(pictures.length);
  });

  it('has the Cats pack last in the menu, with its twelve pictures in order', () => {
    const cats = findPack('cats');
    expect(cats?.name).toBe('Cats');
    expect(cats?.pictures.map((picture) => picture.name)).toEqual([
      'Paw print',
      'Cat face',
      'Ball of yarn',
      'Sitting cat',
      'Fish bone',
      'Cat loaf',
      'Clockwork mouse',
      'Cat in a box',
      'Scratching post',
      'Sleeping cat',
      'Walking cat',
      'Fishbowl',
    ]);
    expect(PUZZLE_PACKS.at(-1)?.id).toBe('cats');
    expect(PUZZLE_PACKS).toHaveLength(11);
  });

  it('matches finished pictures by pack and picture', () => {
    expect(isPictureComplete('nature', 'tree', [])).toBe(false);
    expect(isPictureComplete('nature', 'tree', ['nature/tree'])).toBe(true);
    const weather = findPack('weather')!;
    const [first, second] = weather.pictures;
    expect(countPackComplete(weather, [`weather/${first!.id}`, `food/${second!.id}`])).toBe(1);
    // The thermometer was replaced and the kite moved to Sports: solved long ago, they count for nothing here.
    expect(countPackComplete(weather, ['weather/thermometer', 'weather/kite', `weather/${second!.id}`])).toBe(1);
    expect(() => markPictureComplete('space', 'rocket')).not.toThrow();
  });

  it('Play pack again forgets one pack only', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    });
    try {
      markPictureComplete('nature', 'tree');
      markPictureComplete('nature', 'fox');
      markPictureComplete('food', 'apple');
      clearPackProgress('nature');
      expect(countPackComplete(findPack('nature')!)).toBe(0);
      expect(countPackComplete(findPack('food')!)).toBe(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

// One block per pack, so a drawer can run `npx vitest run tests/packs.test.ts -t nature`.
for (const pack of ALL_PACKS) {
  describe(`pack ${pack.id}`, () => {
    it(`${pack.id}: its blurb names no picture`, () => {
      const blurb = pack.blurb.toLowerCase();
      for (const picture of pack.pictures) {
        const word = new RegExp(`\\b${picture.name.toLowerCase()}s?\\b`);
        expect(word.test(blurb), `${pack.id} blurb names ${picture.name}`).toBe(false);
      }
    });

    for (const picture of pack.pictures) {
      const key = `${pack.id}/${picture.id}`;
      it(`${pack.id}: ${picture.id} is ten wide and sixteen tall, between a quarter and two thirds filled`, () => {
        expect(picture.rows, key).toHaveLength(HEIGHT);
        for (const row of picture.rows) expect(row, key).toMatch(/^[.#]{10}$/);
        const filled = picture.rows.join('').split('').filter((cell) => cell === '#').length;
        expect(filled, `${key} filled`).toBeGreaterThanOrEqual(Math.round(CELLS * 0.25));
        expect(filled, `${key} filled`).toBeLessThanOrEqual(Math.round(CELLS * 0.65));
      });

      it(`${pack.id}: ${picture.id} makes a Relaxing board that counting finishes`, () => {
        const board = pictureBoard(pack.id, picture);
        expect(board, `${key}: counting cannot finish it, or no Relaxing board`).not.toBeNull();
        if (!board) return;
        const width = picture.rows[0]?.length ?? WIDTH;
        const height = picture.rows.length;
        expect(countToFinish(board.clues, width, height).solved, key).toBe(true);
        expect(isRelaxing(measureDepth(board.clues, width, height)), key).toBe(true);
        expect(pictureBoard(pack.id, picture)?.clues, `${key} same each time`).toEqual(board.clues);
      });
    }
  });
}

describe('the next picture in a pack', () => {
  const pack: PuzzlePack = {
    id: 'test',
    name: 'Test',
    blurb: 'Only for tests.',
    pictures: Array.from({ length: 10 }, (_, index) => ({ id: `p${index + 1}`, name: `P${index + 1}`, rows: [] })),
  };
  const done = (...numbers: number[]) => numbers.map((n) => `test/p${n}`);

  it('numbers pictures from one and knows none for an unknown id', () => {
    expect(pictureNumber(pack, 'p1')).toBe(1);
    expect(pictureNumber(pack, 'p10')).toBe(10);
    expect(pictureNumber(pack, 'rocket')).toBeNull();
  });

  it('skips solved pictures and wraps past the end', () => {
    expect(nextUnsolved(pack, 'p3', done(4))?.id).toBe('p5');
    expect(nextUnsolved(pack, 'p10', done())?.id).toBe('p1');
    expect(nextUnsolved(pack, 'p9', done(10, 1))?.id).toBe('p2');
  });

  it('starts from the beginning with no id or an unknown one', () => {
    expect(nextUnsolved(pack, undefined, done(1))?.id).toBe('p2');
    expect(nextUnsolved(pack, 'rocket', done())?.id).toBe('p1');
  });

  it('has nothing next when all ten are solved', () => {
    expect(nextUnsolved(pack, 'p4', done(1, 2, 3, 4, 5, 6, 7, 8, 9, 10))).toBeNull();
  });
});

describe('a pack board', () => {
  it('has the picture as its answer and hides some clues', () => {
    const pack = findPack('nature');
    const picture = pack?.pictures[0];
    expect(picture).toBeDefined();
    if (!pack || !picture) return;
    const puzzle = buildPackPuzzle(pack, picture);
    expect(puzzle.width).toBe(WIDTH);
    expect(puzzle.height).toBe(HEIGHT);
    expect(puzzle.pack).toBe('nature');
    expect(puzzle.picture).toBe(picture.id);
    expect(puzzle.solution).toEqual(
      picture.rows.flatMap((row) => [...row].map((cell) => (cell === '#' ? 1 : 0))),
    );
    const shown = puzzle.clues.filter((clue) => clue >= 0).length;
    expect(shown).toBeLessThan(CELLS);
    expect(buildPackPuzzle(pack, picture).seed).toBe(puzzle.seed);
  });
});
