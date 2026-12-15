import { describe, expect, it } from 'vitest';
import { boardLogicDifficulty, ratePlayerLogic, ratePuzzle } from '../src/game/difficulty';
import { generateExtremePuzzle } from '../src/game/extreme-generator';
import type { Puzzle } from '../src/game/types';

const LABELS = ['Light', 'Steady', 'Deep', 'Tricky', 'Tough'];

describe('puzzle rating', () => {
  it('rates a gentle board in range and names the level', () => {
    const puzzle = generateExtremePuzzle({
      width: 7,
      height: 7,
      clueRatio: 0.55,
      difficulty: 'gentle',
      seed: 1234,
    });
    const rating = ratePuzzle(puzzle);
    expect(rating.level).toBeGreaterThanOrEqual(1);
    expect(rating.level).toBeLessThanOrEqual(5);
    expect(rating.label).toBe(LABELS[rating.level - 1]);
    expect(rating.solved).toBe(true);
  });

  it('gives a large sparse board a higher level than a small dense board', () => {
    const small = generateExtremePuzzle({
      width: 7,
      height: 7,
      clueRatio: 0.55,
      difficulty: 'gentle',
      seed: 55,
    });
    const large = generateExtremePuzzle({
      width: 22,
      height: 22,
      clueRatio: 0.4,
      difficulty: 'expert',
      seed: 55,
      timeBudgetMs: 4000,
    });
    expect(ratePuzzle(large).level).toBeGreaterThan(ratePuzzle(small).level);
  }, 20_000);

  it('gives the same result for the same puzzle', () => {
    const puzzle = generateExtremePuzzle({
      width: 12,
      height: 12,
      clueRatio: 0.36,
      difficulty: 'custom',
      seed: 909,
    });
    expect(ratePuzzle(puzzle)).toEqual(ratePuzzle(puzzle));
  });
});

function testBoard(
  width: number,
  height: number,
  clueRatio: number,
  tafLevel?: string,
): Puzzle {
  const total = width * height;
  const clues = new Array<number>(total).fill(-1);
  if (clueRatio === 0.5) {
    // A checker column pattern covers every square and has half clues.
    for (let index = 0; index < total; index += 1) {
      if ((index % width) % 2 === 0) clues[index] = 0;
    }
  } else {
    const shown = Math.round(total * clueRatio);
    for (let index = 0; index < shown; index += 1) clues[index] = 0;
  }
  return {
    width,
    height,
    clues,
    solution: new Array<number>(total).fill(0),
    seed: 1,
    difficulty: 'custom',
    clueRatio,
    generatedAt: 0,
    ...(tafLevel ? { tafLevel } : {}),
  };
}

const cleanRun = {
  timeMs: 10_000,
  timed: true,
  mistakes: 0,
  moves: 160,
  hintsUsed: 0,
  checksUsed: 0,
  tracked: true,
};

describe('player logic score', () => {
  it('sets board difficulty from size, clue density and Taf level', () => {
    expect(boardLogicDifficulty(testBoard(7, 7, 0.5))).toBe(1);
    expect(boardLogicDifficulty(testBoard(10, 16, 0.4))).toBe(3);
    expect(boardLogicDifficulty(testBoard(10, 16, 0.4, 'thoughtful'))).toBe(4);
    expect(boardLogicDifficulty(testBoard(10, 16, 0.4, 'extreme'))).toBe(6);
    expect(boardLogicDifficulty(testBoard(26, 26, 0.4))).toBe(7);
    expect(boardLogicDifficulty(testBoard(30, 30, 0.5))).toBe(8);
    const dense = testBoard(10, 10, 1);
    expect(boardLogicDifficulty(dense)).toBe(1);
  });

  it('rewards a fast, clean solve of a harder board and caps at 1 to 10', () => {
    const mid = testBoard(10, 16, 0.5);
    const clean = ratePlayerLogic(mid, cleanRun);
    expect(clean.score).toBe(6);

    const slowMessy = ratePlayerLogic(mid, {
      ...cleanRun,
      timeMs: 400_000,
      mistakes: 4,
      moves: 200,
      hintsUsed: 1,
      checksUsed: 2,
    });
    expect(slowMessy.score).toBeLessThan(clean.score);
    expect(slowMessy.score).toBeGreaterThanOrEqual(1);
    expect(slowMessy.score).toBeLessThanOrEqual(10);

    const master = testBoard(30, 30, 0.5);
    expect(
      ratePlayerLogic(master, { ...cleanRun, moves: 900, timeMs: 1_000 }).score,
    ).toBe(10);
  });

  it('lowers the score for wrong marks and hints, and ignores old untracked runs', () => {
    const board = testBoard(10, 16, 0.5);
    const clean = ratePlayerLogic(board, cleanRun);
    const oneWrong = ratePlayerLogic(board, {
      ...cleanRun,
      mistakes: 1,
      moves: 161,
    });
    expect(oneWrong.score).toBe(5);
    expect(oneWrong.mistakeAdjustment).toBe(0);
    expect(oneWrong.cleanBonus).toBe(0);

    const helped = ratePlayerLogic(board, { ...cleanRun, hintsUsed: 1 });
    expect(helped.score).toBeLessThan(clean.score);
    expect(helped.helpAdjustment).toBe(-1);

    const legacy = ratePlayerLogic(board, {
      ...cleanRun,
      mistakes: 50,
      moves: 900,
      tracked: false,
    });
    expect(legacy.mistakeAdjustment).toBe(0);
    expect(legacy.stepAdjustment).toBe(0);
    expect(legacy.cleanBonus).toBe(0);
    expect(legacy.score).toBe(ratePlayerLogic(board, { ...cleanRun, tracked: false }).score);
  });
});
