import { describe, expect, it } from 'vitest';
import { generatePuzzle } from '../src/game/generator';
import { randomSeed } from '../src/game/random';
import {
  buildNeighborhoods,
  clueValuesFromSolution,
  countSolutions,
  isLogicallySolvable,
} from '../src/game/solver';

function checkPuzzle(puzzle: ReturnType<typeof generatePuzzle>): void {
  const total = puzzle.width * puzzle.height;
  expect(puzzle.clues).toHaveLength(total);
  expect(puzzle.solution).toHaveLength(total);
  expect(puzzle.solution.every((value) => value === 0 || value === 1)).toBe(true);
  const filledRatio = puzzle.solution.filter((value) => value === 1).length / total;
  expect(filledRatio).toBeGreaterThanOrEqual(0.24);
  expect(filledRatio).toBeLessThanOrEqual(0.76);

  const expectedClues = clueValuesFromSolution(
    puzzle.solution,
    puzzle.width,
    puzzle.height,
  );
  for (let index = 0; index < total; index += 1) {
    const clue = puzzle.clues[index];
    expect(clue === -1 || clue === expectedClues[index]).toBe(true);
  }

  const neighborhoods = buildNeighborhoods(puzzle.width, puzzle.height);
  const result = countSolutions(puzzle.clues, puzzle.width, puzzle.height, {
    limit: 2,
    neighborhoods,
  });
  expect(result.timedOut).toBe(false);
  expect(result.count).toBe(1);
  expect(isLogicallySolvable(puzzle.clues, puzzle.width, puzzle.height, neighborhoods)).toBe(
    true,
  );
}

function largestRegion(grid: number[], width: number, height: number): number {
  const seen = new Uint8Array(grid.length);
  let largest = 0;
  for (let start = 0; start < grid.length; start += 1) {
    if (seen[start]) continue;
    const value = grid[start];
    const stack = [start];
    seen[start] = 1;
    let size = 0;
    while (stack.length > 0) {
      const index = stack.pop();
      if (index === undefined) continue;
      size += 1;
      const x = index % width;
      const y = Math.floor(index / width);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        const next = ny * width + nx;
        if (!seen[next] && grid[next] === value) {
          seen[next] = 1;
          stack.push(next);
        }
      }
    }
    if (size > largest) largest = size;
  }
  return largest;
}

function transitions(grid: number[], width: number, height: number): number {
  let different = 0;
  let pairs = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (x + 1 < width) {
        pairs += 1;
        if (grid[y * width + x] !== grid[y * width + x + 1]) different += 1;
      }
      if (y + 1 < height) {
        pairs += 1;
        if (grid[y * width + x] !== grid[(y + 1) * width + x]) different += 1;
      }
    }
  }
  return different / pairs;
}

describe('puzzle generator', () => {
  it('makes a unique, logical gentle puzzle', () => {
    const puzzle = generatePuzzle({
      width: 7,
      height: 7,
      clueRatio: 0.55,
      difficulty: 'gentle',
      seed: 1234,
      timeBudgetMs: 1200,
    });
    checkPuzzle(puzzle);
    expect(puzzle.clues.some((clue) => clue >= 0)).toBe(true);
    expect(puzzle.clueRatio).toBeGreaterThan(0.05);
    expect(puzzle.clueRatio).toBeLessThanOrEqual(1);
  });

  it('makes a unique, logical easy puzzle', () => {
    const puzzle = generatePuzzle({
      width: 10,
      height: 10,
      clueRatio: 0.45,
      difficulty: 'easy',
      seed: 98765,
      timeBudgetMs: 1500,
    });
    checkPuzzle(puzzle);
  });

  it('makes a unique, logical 12 by 8 rectangle', () => {
    const puzzle = generatePuzzle({
      width: 12,
      height: 8,
      clueRatio: 0.38,
      difficulty: 'custom',
      seed: 246810,
      timeBudgetMs: 1600,
    });
    expect(puzzle.width).toBe(12);
    expect(puzzle.height).toBe(8);
    checkPuzzle(puzzle);
  });

  it('makes a wide 30 by 5 puzzle', () => {
    const puzzle = generatePuzzle({
      width: 30,
      height: 5,
      clueRatio: 0.4,
      difficulty: 'custom',
      seed: 112358,
      timeBudgetMs: 1800,
    });
    expect(puzzle.width).toBe(30);
    expect(puzzle.height).toBe(5);
    checkPuzzle(puzzle);
  });

  it('makes a tall 5 by 30 puzzle', () => {
    const puzzle = generatePuzzle({
      width: 5,
      height: 30,
      clueRatio: 0.4,
      difficulty: 'custom',
      seed: 271828,
      timeBudgetMs: 1800,
    });
    expect(puzzle.width).toBe(5);
    expect(puzzle.height).toBe(30);
    checkPuzzle(puzzle);
  });

  it('keeps 0 and 9 clues rarer than the other values', () => {
    const counts = new Array<number>(10).fill(0);
    let totalClues = 0;
    for (let seed = 997; seed <= 11964; seed += 997) {
      const puzzle = generatePuzzle({
        width: 10,
        height: 10,
        clueRatio: 0.45,
        difficulty: 'easy',
        seed,
        timeBudgetMs: 1200,
      });
      checkPuzzle(puzzle);
      for (const clue of puzzle.clues) {
        if (clue < 0) continue;
        counts[clue] = (counts[clue] ?? 0) + 1;
        totalClues += 1;
      }
    }

    expect(counts[0], '0 clues should appear').toBeGreaterThan(0);
    expect(counts[9], '9 clues should appear').toBeGreaterThan(0);
    for (let value = 1; value <= 8; value += 1) {
      expect(counts[0], `0 should be rarer than ${value}`).toBeLessThan(counts[value]!);
      expect(counts[9], `9 should be rarer than ${value}`).toBeLessThan(counts[value]!);
    }
  });

  it('keeps large-board clue counts near their targets', () => {
    const cases = [
      { width: 22, height: 22, clueRatio: 0.25, timeBudgetMs: 3000 },
      { width: 26, height: 26, clueRatio: 0.21, timeBudgetMs: 3800 },
    ];
    for (const item of cases) {
      const puzzle = generatePuzzle({
        ...item,
        difficulty: 'custom',
        seed: 12345,
      });
      checkPuzzle(puzzle);
      const visible = puzzle.clues.filter((clue) => clue >= 0).length;
      const target = Math.round(puzzle.width * puzzle.height * item.clueRatio);
      expect(visible).toBeGreaterThanOrEqual(Math.floor(target * 0.9));
      expect(visible).toBeLessThanOrEqual(Math.ceil(target * 1.15));
    }
  });

  it('keeps the solution inside a requested filled range', () => {
    for (const seed of [3, 11, 29]) {
      const puzzle = generatePuzzle({
        width: 10,
        height: 16,
        clueRatio: 0.4,
        difficulty: 'custom',
        seed,
        deterministic: true,
        minFilledRatio: 0.35,
        maxFilledRatio: 0.5,
      });
      const filled = puzzle.solution.filter((value) => value === 1).length / 160;
      expect(filled).toBeGreaterThanOrEqual(0.35);
      expect(filled).toBeLessThanOrEqual(0.5);
      expect(puzzle.minFilledRatio).toBe(0.35);
      expect(puzzle.maxFilledRatio).toBe(0.5);
      checkPuzzle(puzzle);
    }
  });

  it('keeps a 10 by 16 board speckled with rare 0 and 9 clues', () => {
    for (const seed of [1, 3, 4]) {
      const puzzle = generatePuzzle({
        width: 10,
        height: 16,
        clueRatio: 0.4,
        difficulty: 'custom',
        seed,
        timeBudgetMs: 2500,
        minFilledRatio: 0.35,
        maxFilledRatio: 0.5,
      });
      checkPuzzle(puzzle);
      const visible = puzzle.clues.filter((clue) => clue >= 0);
      const extremes = visible.filter((clue) => clue === 0 || clue === 9).length;
      expect(extremes).toBeGreaterThanOrEqual(1);
      expect(extremes).toBeLessThanOrEqual(4);
      expect(largestRegion(puzzle.solution, 10, 16)).toBeLessThanOrEqual(64);
      expect(transitions(puzzle.solution, 10, 16)).toBeGreaterThan(0.26);
    }
  });

  it('draws many different seeds for new boards', () => {
    const seeds = new Set<number>();
    for (let index = 0; index < 500; index += 1) seeds.add(randomSeed());
    expect(seeds.size).toBeGreaterThan(495);
    for (const seed of seeds) {
      expect(Number.isInteger(seed)).toBe(true);
      expect(seed).toBeGreaterThanOrEqual(0);
      expect(seed).toBeLessThanOrEqual(0xffffffff);
    }
  });

  it('chooses a fresh seed when the caller gives none', () => {
    const options = {
      width: 7,
      height: 7,
      clueRatio: 0.55,
      difficulty: 'gentle' as const,
      timeBudgetMs: 1200,
    };
    const first = generatePuzzle(options);
    const second = generatePuzzle(options);
    expect(first.seed).not.toBe(second.seed);
  });

  it('makes different long boards from different seeds', () => {
    const options = {
      width: 30,
      height: 5,
      clueRatio: 0.4,
      difficulty: 'custom' as const,
      timeBudgetMs: 1800,
    };
    const first = generatePuzzle({ ...options, seed: 12 });
    const second = generatePuzzle({ ...options, seed: 34 });
    const differing = first.solution.filter(
      (value, index) => value !== second.solution[index],
    ).length;
    expect(differing).toBeGreaterThan(20);
  });

  it('repeats a deterministic puzzle for the same seed and budget', () => {
    const options = {
      width: 12,
      height: 12,
      clueRatio: 0.38,
      difficulty: 'custom' as const,
      seed: 4242,
      deterministic: true,
    };
    const first = generatePuzzle({ ...options, timeBudgetMs: 400 });
    const second = generatePuzzle({ ...options, timeBudgetMs: 4000 });
    expect(first.clues).toEqual(second.clues);
    expect(first.solution).toEqual(second.solution);
    checkPuzzle(first);
  });

  it('makes a tiny 5 by 5 puzzle', () => {
    const puzzle = generatePuzzle({
      width: 5,
      height: 5,
      clueRatio: 0.5,
      difficulty: 'custom',
      seed: 77,
      timeBudgetMs: 800,
    });
    expect(puzzle.width).toBe(5);
    expect(puzzle.height).toBe(5);
    checkPuzzle(puzzle);
  });

  it('makes a 30 by 30 master-size puzzle', () => {
    const puzzle = generatePuzzle({
      width: 30,
      height: 30,
      clueRatio: 0.4,
      difficulty: 'custom',
      seed: 987654,
      timeBudgetMs: 2500,
    });
    expect(puzzle.width).toBe(30);
    expect(puzzle.height).toBe(30);
    checkPuzzle(puzzle);
  });
});
