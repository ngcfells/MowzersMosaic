import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CEILING_SHARE, FLOOR_SHARE, carefulOverlaps } from '../src/game/careful';
import { CAREFUL_RANGES, LEVEL_RECIPES, fewestCarefulTouching } from '../src/game/overlaps';
import { TAF_LEVELS, generatePremiumBoard, replayPremiumBoard } from '../src/game/premium';
import { seedTextFromNumber } from '../src/game/seeds';
import { buildNeighborhoods } from '../src/game/solver';
import { PLAYERS } from '../src/game/typical';

/**
 * The owner's difficulty benchmark 4 (2026-12-21, docs/difficulty-benchmark-4.md). If one of these fails, the levels no
 * longer make the benchmark boards. Do not update the files to make it pass unless the owner has set a new benchmark.
 */
const readBoards = (file: string) => {
  const [head, ...lines] = readFileSync(new URL(`../docs/${file}`, import.meta.url), 'utf8').trim().split(/\r?\n/);
  const names = head!.split(',');
  return lines.map((line) => {
    const parts = line.split(',');
    const at = (name: string) => parts[names.indexOf(name)]!;
    return {
      level: at('level'),
      start: Number(at('start')),
      seed: at('seed'),
      careful: {
        ceiling: { touching: Number(at('ceiling_touching')), gap: Number(at('ceiling_gap')) },
        floor: { touching: Number(at('floor_touching')), gap: Number(at('floor_gap')) },
      },
      board: at('board'),
    };
  });
};
const rows = readBoards('difficulty-benchmark-4-small.csv');
const text = (clues: number[]) => clues.map((clue) => (clue < 0 ? '.' : clue)).join('');

describe('the difficulty benchmark', () => {
  it('keeps the rule of every level', () => {
    expect(LEVEL_RECIPES).toEqual({ thoughtful: 'glide', challenging: 'hike', extreme: 'jolt', insane: 'knot' });
    expect(CAREFUL_RANGES).toEqual({
      glide: { low: 1, high: 2, gap: 0 },
      hike: { low: 3, high: 4, gap: 0 },
      jolt: { low: 3, high: 6, gap: 1 },
      knot: { low: 3, high: 10, gap: 2 },
    });
    expect([CEILING_SHARE, FLOOR_SHARE]).toEqual([15 / 16, 0.5]);
    expect([fewestCarefulTouching('knot', 6, 10), fewestCarefulTouching('knot', 6, 9), fewestCarefulTouching('hike', 6, 6)]).toEqual([3, 0, 3]);
    expect(PLAYERS).toBe(16);
  });

  it('rebuilds all 500 boards from their seeds, needing the same overlaps', () => {
    const neighborhoods = buildNeighborhoods(6, 10);
    expect(rows).toHaveLength(500);
    for (const { level, seed, board, careful } of rows) {
      const replay = replayPremiumBoard(seed);
      const { clues } = replay.puzzle;
      expect(replay.level, seed).toBe(level);
      expect(text(clues), seed).toBe(board);
      expect(carefulOverlaps(clues, 6, neighborhoods), seed).toEqual(careful);
    }
  }, 180_000);

  for (const level of TAF_LEVELS) {
    it(`still picks the same ${level} boards`, () => {
      const sample = rows.filter((row) => row.level === level).slice(0, 10);
      expect(sample).toHaveLength(10);
      for (const { start, seed } of sample) {
        const made = generatePremiumBoard({ level, width: 6, height: 10, seed: seedTextFromNumber(start), timeBudgetMs: 60_000 });
        expect(made.seedText).toBe(seed);
        expect(made.level).toBe(level);
      }
    }, 120_000);
  }
});
