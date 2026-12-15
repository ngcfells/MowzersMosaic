import { describe, expect, it } from 'vitest';
import { generateHexPuzzle } from '../src/game/hex-generator';
import { countToFinish } from '../src/game/mosaic-maker';
import { generateTafBoard, methodForLevel } from '../src/game/premium';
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

  it('uses the Extreme method only when Extreme is selected, at any board size', () => {
    expect(methodForLevel('relaxing')).toBe('hex');
    expect(methodForLevel('thoughtful')).toBe('hex');
    expect(methodForLevel('challenging')).toBe('hex');
    expect(methodForLevel('extreme')).toBe('extreme');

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
      expect(extreme.method).toBe('extreme');
      expect(extreme.puzzle.tafLevel).toBe('extreme');
      expect(extreme.puzzle.levelName).toBe('Extreme');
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
});
