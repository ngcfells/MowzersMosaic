import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { requiredOverlaps } from '../scripts/audit/required';
import { CEILING_SHARE, FLOOR_SHARE, carefulOverlaps } from '../src/game/careful';
import {
  CAREFUL_RANGES,
  LEVEL_RECIPES,
  NEEDED_RANGES,
  TYPICAL_RANGES,
  fewestCarefulTouching,
  fewestTouching,
  fewestTypicalTouching,
} from '../src/game/overlaps';
import { LEVEL_TARGETS, TAF_LEVELS, generatePremiumBoard, replayPremiumBoard } from '../src/game/premium';
import { seedTextFromNumber } from '../src/game/seeds';
import { buildNeighborhoods } from '../src/game/solver';
import { PLAYERS, PLAYER_SHARE, typicalOverlaps } from '../src/game/typical';

/**
 * The owner's difficulty benchmark 4 (2026-12-21, docs/difficulty-benchmark-4.md). If one of these fails, the levels no
 * longer make the benchmark boards. Do not update the files to make it pass unless the owner has set a new benchmark.
 * The boards of benchmarks 1 to 3 must also keep opening from their seeds, because players have them.
 */
const readBoards = (file: string) => {
  const [, ...lines] = readFileSync(new URL(`../docs/${file}`, import.meta.url), 'utf8').trim().split(/\r?\n/);
  return lines.map((line) => {
    const parts = line.split(',');
    const [touching, gap, any] = parts.slice(10, 13).map(Number);
    // Benchmark 3 adds what three players in four finish within, before the board.
    const typical = parts.length >= 16 ? { touching: Number(parts[13]), gap: Number(parts[14]) } : null;
    // Benchmark 4 adds what 15 players in 16 and half the players finish within.
    const careful =
      parts.length >= 20
        ? {
            ceiling: { touching: Number(parts[15]), gap: Number(parts[16]) },
            floor: { touching: Number(parts[17]), gap: Number(parts[18]) },
          }
        : null;
    return { level: parts[0]!, start: Number(parts[1]), seed: parts[2]!, needed: { touching, gap, any }, typical, careful, board: parts.at(-1)! };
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
    // Benchmark 3's recipes never change either.
    expect(TYPICAL_RANGES).toEqual({
      ease: { low: 1, high: 2, gap: 0 },
      climb: { low: 3, high: 4, gap: 0 },
      stride: { low: 3, high: 6, gap: 1 },
      summit: { low: 3, high: 10, gap: 2 },
    });
    expect([PLAYERS, PLAYER_SHARE]).toEqual([16, 0.75]);
    expect([fewestTypicalTouching('summit', 6, 10), fewestTypicalTouching('summit', 6, 9), fewestTypicalTouching('climb', 6, 6)]).toEqual([3, 0, 3]);
    // Benchmark 2's recipes never change: players have their seeds.
    expect(NEEDED_RANGES).toEqual({
      near: { low: 1, high: 2, gap: 0 },
      chain: { low: 3, high: 4, gap: 0 },
      bridge: { low: 3, high: 6, gap: 1 },
      span: { low: 3, high: 10, gap: 2 },
    });
    expect([fewestTouching('span', 6, 10), fewestTouching('span', 6, 9), fewestTouching('chain', 6, 6)]).toEqual([3, 0, 3]);
    expect(LEVEL_TARGETS.relaxing).toEqual({ oneMin: 12.5, oneMax: 100 });
  });

  for (const [number, boards] of [
    [1, readBoards('difficulty-benchmark-small.csv')],
    [2, readBoards('difficulty-benchmark-2-small.csv')],
    [3, readBoards('difficulty-benchmark-3-small.csv')],
    [4, rows],
  ] as const) {
    it(`rebuilds all 500 boards of benchmark ${number} from their seeds, needing the same overlaps`, () => {
      const neighborhoods = buildNeighborhoods(6, 10);
      expect(boards).toHaveLength(500);
      for (const { level, seed, board, needed, typical, careful } of boards) {
        const replay = replayPremiumBoard(seed);
        const { clues, solution } = replay.puzzle;
        expect(replay.level, seed).toBe(level);
        expect(text(clues), seed).toBe(board);
        expect(requiredOverlaps(clues, solution, 6, neighborhoods), seed).toEqual(needed);
        if (typical) expect(typicalOverlaps(clues, 6, neighborhoods), seed).toEqual(typical);
        if (careful) expect(carefulOverlaps(clues, 6, neighborhoods), seed).toEqual(careful);
      }
    }, 180_000);
  }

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
