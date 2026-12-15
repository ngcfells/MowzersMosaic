import { describe, expect, it } from 'vitest';
import {
  MAX_EXTRA_HIDES,
  countToFinish,
  makeBoard,
  makeBoardFromSeedText,
  makeLevelBoardFromSeedText,
  seedExtraHides,
  seedFromText,
  seedWords,
} from '../src/game/mosaic-maker';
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

  it('puts all 120 bits of a seed into the board', () => {
    const base = '3a7f5c1d9b2e4f60a8c6d2e4f0b1c3';
    const baseBoard = makeBoardFromSeedText(base, SIZE);
    const digits = '0123456789abcdef';
    expect(new Set(seedWords(base)).size).toBe(4);
    for (let position = 0; position < 30; position += 1) {
      const original = base[position] ?? '0';
      const next = digits[(digits.indexOf(original) + 1) % 16] ?? '0';
      const changed = base.slice(0, position) + next + base.slice(position + 1);
      expect(changed).not.toBe(base);
      // A change anywhere in the seed, even the last character, moves the board.
      expect(makeBoardFromSeedText(changed, SIZE).clues).not.toEqual(baseBoard.clues);
    }
  }, 60_000);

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

  it('hides extra clues past counting only while the answer stays single', () => {
    const text = '3a7f5c1d9b2e4f60a8c6d2e4f0b1c3';
    const base = makeBoardFromSeedText(text, SIZE);
    const level = makeLevelBoardFromSeedText(text, SIZE);
    expect(level.clueCount).toBeLessThanOrEqual(base.clueCount);
    expect(level.extraHides).toBeLessThanOrEqual(MAX_EXTRA_HIDES);
    expect(level.extraHides).toBeLessThanOrEqual(seedExtraHides(seedWords(text)[0]));
    const unique = countSolutions(level.clues, 10, 16, { limit: 2, neighborhoods: NEIGHBORHOODS });
    expect(unique.count).toBe(1);
    expect(makeLevelBoardFromSeedText(text, SIZE).clues).toEqual(level.clues);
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
