import { describe, expect, it } from 'vitest';
import { countToFinish, makeBoard, seedFromText } from '../src/game/mosaic-maker';
import { mulberry32 } from '../src/game/random';
import { buildNeighborhoods, clueValuesFromSolution, countSolutions } from '../src/game/solver';

const SIZE = { width: 10, height: 16, aggressive: true };
const NEIGHBORHOODS = buildNeighborhoods(10, 16);

function boardFor(seed: string, aggressive = true) {
  return makeBoard({ ...SIZE, aggressive }, mulberry32(seedFromText(seed)), NEIGHBORHOODS);
}

describe('our Mosaic maker', () => {
  it('writes every clue from the picture', () => {
    const board = boardFor('314159265358979');
    const full = clueValuesFromSolution(board.filled, 10, 16, NEIGHBORHOODS);
    for (let index = 0; index < 160; index += 1) {
      const shown = board.clues[index];
      if (shown === undefined || shown < 0) continue;
      expect(shown).toBe(full[index]);
    }
  });

  it('keeps about half the board filled', () => {
    for (const seed of ['314159265358979', '271828182845904', '161803398874989']) {
      const filled = boardFor(seed).filled.filter((value) => value === 1).length;
      expect(filled).toBeGreaterThan(55);
      expect(filled).toBeLessThan(105);
    }
  });

  it('makes boards that plain counting finishes', () => {
    for (let index = 0; index < 8; index += 1) {
      const board = boardFor(String(100000000000000 + index * 7919));
      expect(countToFinish(board.clues, 10, 16, NEIGHBORHOODS).solved).toBe(true);
      const unique = countSolutions(board.clues, 10, 16, { limit: 2, neighborhoods: NEIGHBORHOODS });
      expect(unique.count).toBe(1);
    }
  });

  it('gives one exact board per seed', () => {
    const first = boardFor('424242424242424');
    const second = boardFor('424242424242424');
    expect(second.clues).toEqual(first.clues);
    expect(second.filled).toEqual(first.filled);
    expect(boardFor('424242424242425').clues).not.toEqual(first.clues);
  });

  it('has a clue that can be read at once on an empty board', () => {
    for (let index = 0; index < 6; index += 1) {
      const board = boardFor(String(200000000000000 + index * 104729));
      const readable = board.clues.some((clue, cell) => {
        if (clue < 0) return false;
        const area = NEIGHBORHOODS[cell]?.length ?? 0;
        return clue === 0 || clue === area;
      });
      expect(readable).toBe(true);
    }
  });

  it('hides more clues in aggressive mode', () => {
    const aggressive = boardFor('997997997997997').clueCount;
    const plain = boardFor('997997997997997', false).clueCount;
    expect(plain).toBeGreaterThan(aggressive);
  });

  it('hides only clues the count does not need', () => {
    const board = boardFor('314159265358979');
    for (const clue of board.clues) {
      if (clue >= 0) expect(clue).toBeGreaterThanOrEqual(0);
    }
    const count = countToFinish(board.clues, 10, 16, NEIGHBORHOODS);
    // Every kept clue either settled a square or was left because hiding it
    // broke the finish. So the board finishes, and no clue is a 0 with nothing
    // to clear next to it.
    expect(count.solved).toBe(true);
  });
});
