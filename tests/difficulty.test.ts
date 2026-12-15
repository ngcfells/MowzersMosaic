import { describe, expect, it } from 'vitest';
import { ratePuzzle } from '../src/game/difficulty';
import { generateExtremePuzzle } from '../src/game/extreme-generator';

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
