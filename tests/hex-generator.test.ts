import { describe, expect, it } from 'vitest';
import { generateHexPuzzle } from '../src/game/hex-generator';
import { countToFinish } from '../src/game/mosaic-maker';
import { generatePremiumBoard, generateTafBoard, methodForLevel } from '../src/game/premium';
import { dailySeed } from '../src/game/share';
import {
  buildNeighborhoods,
  clueValuesFromSolution,
  countSolutions,
  isLogicallySolvable,
} from '../src/game/solver';
import type { Puzzle } from '../src/game/types';

function checkHexPuzzle(puzzle: Puzzle): void {
  const total = puzzle.width * puzzle.height;
  expect(puzzle.clues).toHaveLength(total);
  expect(puzzle.solution).toHaveLength(total);
  const expected = clueValuesFromSolution(puzzle.solution, puzzle.width, puzzle.height);
  for (let index = 0; index < total; index += 1) {
    const clue = puzzle.clues[index];
    expect(clue === -1 || clue === expected[index]).toBe(true);
  }
  const neighborhoods = buildNeighborhoods(puzzle.width, puzzle.height);
  const unique = countSolutions(puzzle.clues, puzzle.width, puzzle.height, {
    limit: 2,
    neighborhoods,
  });
  expect(unique.timedOut).toBe(false);
  expect(unique.count).toBe(1);
  expect(isLogicallySolvable(puzzle.clues, puzzle.width, puzzle.height, neighborhoods)).toBe(
    true,
  );
  // Plain counting alone must finish every hex board.
  expect(countToFinish(puzzle.clues, puzzle.width, puzzle.height, neighborhoods).solved).toBe(
    true,
  );
}

describe('hexadecimal generator', () => {
  it('makes a unique plain-counting board at any board size', () => {
    for (const item of [
      { width: 7, height: 7, clueRatio: 0.4 },
      { width: 10, height: 16, clueRatio: 0.4 },
      { width: 12, height: 8, clueRatio: 0.5 },
      { width: 18, height: 18, clueRatio: 0.65 },
      { width: 26, height: 26, clueRatio: 0.4 },
    ]) {
      const puzzle = generateHexPuzzle({
        ...item,
        difficulty: 'custom',
        seed: 20261215,
      });
      checkHexPuzzle(puzzle);
      const visible = puzzle.clues.filter((clue) => clue >= 0).length;
      expect(visible / (item.width * item.height)).toBeGreaterThanOrEqual(item.clueRatio - 0.01);
    }
  }, 60_000);

  it('repeats the same board from the same numeric seed', () => {
    const options = {
      width: 10,
      height: 16,
      clueRatio: 0.4,
      difficulty: 'custom' as const,
      seed: 4242,
    };
    const first = generateHexPuzzle(options);
    const second = generateHexPuzzle(options);
    expect(first.clues).toEqual(second.clues);
    expect(first.solution).toEqual(second.solution);
  });

  it('builds the daily board from the UTC date with the hexadecimal method', () => {
    const options = {
      width: 10,
      height: 16,
      clueRatio: 0.4,
      difficulty: 'large' as const,
    };
    const first = generateHexPuzzle({
      ...options,
      seed: dailySeed(new Date('2026-12-15T00:01:00Z')),
    });
    const laterSameDay = generateHexPuzzle({
      ...options,
      seed: dailySeed(new Date('2026-12-15T23:58:00Z')),
    });
    const nextDay = generateHexPuzzle({
      ...options,
      seed: dailySeed(new Date('2026-12-16T00:01:00Z')),
    });
    checkHexPuzzle(first);
    expect(laterSameDay.clues).toEqual(first.clues);
    expect(laterSameDay.solution).toEqual(first.solution);
    expect(laterSameDay.seed).toBe(first.seed);
    expect(nextDay.clues).not.toEqual(first.clues);
  });

  it('makes every level, Extreme included, with the hexadecimal maker', () => {
    for (const level of ['relaxing', 'thoughtful', 'challenging', 'extreme'] as const) {
      expect(methodForLevel(level)).toBe('hex');
    }

    for (const [width, height] of [
      [10, 16],
      [18, 18],
    ] as const) {
      const extreme = generateTafBoard({
        level: 'extreme',
        width,
        height,
        timeBudgetMs: 2600,
      });
      expect(extreme.method).toBe('hex');
      expect(extreme.puzzle.tafLevel).toBe('extreme');
      // The Taf board the app opens (10x16) lands in the Extreme band. A
      // larger board that runs out of time is named for the band it is in.
      if (width === 10) expect(extreme.puzzle.levelName).toBe('Extreme');
      expect(extreme.puzzle.seedText).toMatch(new RegExp(`^${width}x${height}#[0-9a-f]{30}$`));
      expect(extreme.puzzle.width).toBe(width);
      expect(extreme.puzzle.height).toBe(height);
      const neighborhoods = buildNeighborhoods(width, height);
      const unique = countSolutions(extreme.puzzle.clues, width, height, {
        limit: 2,
        neighborhoods,
      });
      expect(unique.timedOut).toBe(false);
      expect(unique.count).toBe(1);
      expect(isLogicallySolvable(extreme.puzzle.clues, width, height, neighborhoods)).toBe(
        true,
      );
    }

    const thoughtful = generateTafBoard({
      level: 'thoughtful',
      width: 10,
      height: 16,
      timeBudgetMs: 8000,
    });
    expect(thoughtful.method).toBe('hex');
    expect(thoughtful.puzzle.tafLevel).toBe('thoughtful');
    expect(thoughtful.puzzle.seedText).toMatch(/^10x16#[0-9a-f]{30}$/);
    expect(thoughtful.puzzle.clueRatio).toBeGreaterThan(0.2);
  }, 60_000);

  it('makes Extreme boards harder than Challenging, each with one answer that counting reaches', () => {
    const seeds = [11, 2026, 31337, 424242, 900001];
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
    const oneStep = { challenging: [] as number[], extreme: [] as number[] };
    for (const level of ['challenging', 'extreme'] as const) {
      for (const seed of seeds) {
        const board = generatePremiumBoard({ level, seed, timeBudgetMs: 2500 });
        const { clues, width, height } = board.puzzle;
        expect(board.fits, `${level} ${seed}`).toBe(true);
        expect(countSolutions(clues, width, height, { limit: 2 }).count).toBe(1);
        expect(countToFinish(clues, width, height).solved).toBe(true);
        oneStep[level].push(board.report.bandPercent[0]);
      }
    }
    // Fewer squares fall to one clue alone on every Extreme board than on the
    // easiest Challenging board, and so on average too.
    expect(Math.max(...oneStep.extreme)).toBeLessThan(Math.min(...oneStep.challenging));
    expect(mean(oneStep.extreme)).toBeLessThan(mean(oneStep.challenging));
  }, 60_000);
});
