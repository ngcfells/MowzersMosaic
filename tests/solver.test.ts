import { describe, expect, it } from 'vitest';
import {
  allCluesSatisfied,
  buildNeighborhoods,
  clueValuesFromSolution,
  countSolutions,
  isLogicallySolvable,
} from '../src/game/solver';

function filledBoard(size: number): number[] {
  return new Array<number>(size * size).fill(1);
}

function clearBoard(size: number): number[] {
  return new Array<number>(size * size).fill(0);
}

describe('solver', () => {
  it('counts a fully filled board as one solution', () => {
    const size = 5;
    const solution = filledBoard(size);
    const clues = clueValuesFromSolution(solution, size, size);
    expect(clues[2 * size + 2]).toBe(9);
    expect(clues[0]).toBe(4);
    expect(clues[2]).toBe(6);

    const result = countSolutions(clues, size, size);
    expect(result.timedOut).toBe(false);
    expect(result.count).toBe(1);
    expect(isLogicallySolvable(clues, size, size)).toBe(true);
  });

  it('counts a fully clear board as one solution', () => {
    const size = 5;
    const solution = clearBoard(size);
    const clues = clueValuesFromSolution(solution, size, size);
    expect(clues.every((clue) => clue === 0)).toBe(true);

    const result = countSolutions(clues, size, size);
    expect(result.timedOut).toBe(false);
    expect(result.count).toBe(1);
    expect(isLogicallySolvable(clues, size, size)).toBe(true);
  });

  it('finds more than one solution when every clue is removed', () => {
    const size = 4;
    const clues = new Array<number>(size * size).fill(-1);
    const result = countSolutions(clues, size, size, { limit: 2 });
    expect(result.timedOut).toBe(false);
    expect(result.count).toBe(2);
  });

  it('checks all clues against a candidate board', () => {
    const size = 5;
    const solution = filledBoard(size);
    const clues = clueValuesFromSolution(solution, size, size);
    const neighborhoods = buildNeighborhoods(size, size);
    const domains = Int8Array.from(solution);
    expect(allCluesSatisfied(clues, domains, neighborhoods)).toBe(true);
    domains[0] = 0;
    expect(allCluesSatisfied(clues, domains, neighborhoods)).toBe(false);
  });

  it('does not accept a contradiction as solvable', () => {
    const size = 3;
    const clues = new Array<number>(size * size).fill(0);
    clues[4] = 9;
    expect(isLogicallySolvable(clues, size, size)).toBe(false);
    const result = countSolutions(clues, size, size);
    expect(result.count).toBe(0);
  });
});
