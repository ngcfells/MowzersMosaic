import { describe, expect, it } from 'vitest';
import { depthMixText, measureDepth } from '../src/game/depth';
import { buildNeighborhoods, countSolutions } from '../src/game/solver';
import {
  HEIGHT,
  TAF_CUSTOM_CLUES,
  TAF_PREMIUM_CLUES,
  WIDTH,
} from './fixtures/taf-boards';

function blank(width: number, height: number): number[] {
  return new Array<number>(width * height).fill(-1);
}

describe('step depth measure', () => {
  it('settles a board of one 0 clue in a single round', () => {
    const clues = blank(3, 3);
    clues[4] = 0;
    const report = measureDepth(clues, 3, 3);
    expect(report.bandCounts).toEqual([9, 0, 0, 0]);
    expect(report.bandPercent).toEqual([100, 0, 0, 0]);
    expect(report.rounds).toBe(1);
    expect(report.solvedByCounting).toBe(true);
  });

  it('counts a cell that waits for another area as depth 2', () => {
    // A 0 clue clears the top block, then the 4 clue in the 2x4 area below it
    // is countable, so its four cells are depth 2.
    const clues = blank(2, 4);
    clues[0] = 0;
    clues[2 * 2 + 1] = 4;
    const report = measureDepth(clues, 2, 4);
    expect(report.bandCounts).toEqual([4, 4, 0, 0]);
    expect(report.bandPercent).toEqual([50, 50, 0, 0]);
    expect(report.rounds).toBe(2);
    expect(report.solvedByCounting).toBe(true);
    expect(report.conflict).toBe(false);
  });

  it('reports cells that no plain count reaches as unsolved', () => {
    const clues = blank(3, 3);
    clues[4] = 4;
    const report = measureDepth(clues, 3, 3);
    expect(report.unsolved).toBe(9);
    expect(report.solvedByCounting).toBe(false);
    expect(report.rounds).toBe(1);
  });

  it('keeps 4 or more steps in one band', () => {
    const clues = blank(4, 4);
    clues[5] = 0;
    const report = measureDepth(clues, 4, 4);
    expect(Math.max(...report.depth)).toBeLessThanOrEqual(4);
  });

  it('gives the same answer for the same board', () => {
    const first = measureDepth(TAF_PREMIUM_CLUES, WIDTH, HEIGHT);
    const second = measureDepth(TAF_PREMIUM_CLUES, WIDTH, HEIGHT);
    expect(first.bandCounts).toEqual(second.bandCounts);
    expect(Array.from(first.depth)).toEqual(Array.from(second.depth));
  });

  it('measures her premium example: 7.5, 5, 4.4, 83.1', () => {
    const report = measureDepth(TAF_PREMIUM_CLUES, WIDTH, HEIGHT);
    expect(TAF_PREMIUM_CLUES.filter((clue) => clue >= 0)).toHaveLength(68);
    expect(report.bandPercent).toEqual([7.5, 5, 4.4, 83.1]);
    expect(report.rounds).toBe(35);
    expect(report.unsolved).toBe(0);
    expect(report.solvedByCounting).toBe(true);
    expect(depthMixText(report)).toBe('depth1 7.5% depth2 5% depth3 4.4% depth4+ 83.1%');
  });

  it('measures her custom board: 17.5, 6.9, 7.5, 68.1', () => {
    const report = measureDepth(TAF_CUSTOM_CLUES, WIDTH, HEIGHT);
    expect(TAF_CUSTOM_CLUES.filter((clue) => clue >= 0)).toHaveLength(57);
    expect(report.bandPercent).toEqual([17.5, 6.9, 7.5, 68.1]);
    expect(report.rounds).toBe(18);
    expect(report.solvedByCounting).toBe(true);
  });

  it('reads her boards as real boards with one solution', () => {
    const neighborhoods = buildNeighborhoods(WIDTH, HEIGHT);
    for (const clues of [TAF_PREMIUM_CLUES, TAF_CUSTOM_CLUES]) {
      const result = countSolutions(clues, WIDTH, HEIGHT, { limit: 2, neighborhoods });
      expect(result.timedOut).toBe(false);
      expect(result.count).toBe(1);
    }
  });
});
