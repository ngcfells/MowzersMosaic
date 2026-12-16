import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import {
  CLEAR,
  FILLED,
  UNKNOWN,
  buildNeighborhoods,
  clueValuesFromSolution,
  countSolutions,
  findForcedStep,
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

  it('accepts only boards the hint can walk through', () => {
    const random = mulberry32(20261215);
    let accepted = 0;
    let rejected = 0;
    for (let trial = 0; trial < 160; trial += 1) {
      const width = 6;
      const height = 7;
      const total = width * height;
      const neighborhoods = buildNeighborhoods(width, height);
      const solution = Array.from({ length: total }, () => (random() < 0.45 ? 1 : 0));
      const clues = clueValuesFromSolution(solution, width, height, neighborhoods).map((clue) =>
        random() < (trial % 2 === 0 ? 0.9 : 0.45) ? clue : -1,
      );

      // Walk the board one hint step at a time.
      const domains = new Int8Array(total).fill(UNKNOWN);
      for (let step = 0; step < total; step += 1) {
        const forced = findForcedStep(clues, width, height, domains, neighborhoods);
        if (!forced) break;
        domains[forced.cell] = forced.value;
      }
      const watched = new Set<number>();
      clues.forEach((clue, index) => {
        if (clue >= 0) for (const cell of neighborhoods[index] ?? []) watched.add(cell);
      });
      const walked = [...watched].every((cell) => domains[cell] !== UNKNOWN);

      // The generator's check is the stricter of the two: whatever it
      // accepts, the hint finishes. (The hint may finish more.)
      const solvable = isLogicallySolvable(clues, width, height, neighborhoods);
      if (solvable) expect(walked, `trial ${trial}`).toBe(true);
      if (solvable) accepted += 1;
      else rejected += 1;
    }
    // The sample covers both outcomes.
    expect(accepted).toBeGreaterThan(0);
    expect(rejected).toBeGreaterThan(0);
  });

  it('finds a square that a met clue proves clear', () => {
    const size = 3;
    const clues = new Array<number>(size * size).fill(-1);
    clues[4] = 0;
    const domains = new Int8Array(size * size).fill(UNKNOWN);
    const step = findForcedStep(clues, size, size, domains);
    expect(step).toEqual({ clueIndex: 4, cell: 0, value: CLEAR, kind: 'met' });
  });

  it('finds a square that a saturated clue proves filled', () => {
    const size = 3;
    const clues = new Array<number>(size * size).fill(-1);
    clues[4] = 9;
    const domains = new Int8Array(size * size).fill(UNKNOWN);
    const step = findForcedStep(clues, size, size, domains);
    expect(step).toEqual({ clueIndex: 4, cell: 0, value: FILLED, kind: 'saturated' });
  });

  it('falls back to a failed-literal step when counting stalls', () => {
    const size = 5;
    const clues = [
      3, -1, 1, -1, 1,
      -1, 3, -1, -1, 1,
      2, -1, 3, 2, -1,
      3, -1, -1, -1, -1,
      -1, -1, -1, 3, 1,
    ];
    const domains = new Int8Array(size * size).fill(UNKNOWN);
    const step = findForcedStep(clues, size, size, domains);
    expect(step).not.toBeNull();
    expect(step?.kind).toBe('trial');
    expect(step?.clueIndex).toBe(-1);
    expect(step?.value === CLEAR || step?.value === FILLED).toBe(true);
    expect(step?.reason?.clueIndex).toBeGreaterThanOrEqual(0);
    expect(step?.reason?.assumed).not.toBe(step?.value);
  });

  it('returns no step when the marks cannot be completed', () => {
    const size = 5;
    const clues = new Array<number>(size * size).fill(-1);
    clues[0] = 1;
    clues[1] = 5;
    const domains = new Int8Array(size * size).fill(UNKNOWN);
    expect(findForcedStep(clues, size, size, domains)).toBeNull();
  });

  it('returns no step when nothing is forced', () => {
    const size = 3;
    const clues = new Array<number>(size * size).fill(-1);
    clues[4] = 5;
    const domains = new Int8Array(size * size).fill(UNKNOWN);
    expect(findForcedStep(clues, size, size, domains)).toBeNull();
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
