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

describe('logical step measure', () => {
  it('counts a 0 clue as one step that clears its whole area', () => {
    const clues = blank(3, 3);
    clues[4] = 0;
    const report = measureDepth(clues, 3, 3);
    expect(report.bandCounts).toEqual([9, 0, 0, 0]);
    expect(report.bandPercent).toEqual([100, 0, 0, 0]);
    expect(report.actions).toBe(1);
    expect(report.solved).toBe(true);
  });

  it('adds the cells a clue rests on to its steps', () => {
    // The 0 clears the top of a 2x4 board (four squares at 1 step). The 4 below
    // it rests on the two cleared squares above it, so it costs 1 + 1 + 1 = 3.
    const clues = blank(2, 4);
    clues[0] = 0;
    clues[2 * 2 + 1] = 4;
    const report = measureDepth(clues, 2, 4);
    expect(report.bandCounts).toEqual([4, 0, 4, 0]);
    expect(report.bandPercent).toEqual([50, 0, 50, 0]);
    expect(report.actions).toBe(2);
    expect(report.solved).toBe(true);
    expect(Array.from(report.depth)).toEqual([1, 1, 1, 1, 3, 3, 3, 3]);
  });

  it('leaves a board that plain counting cannot start open', () => {
    // Her two 3s example needs two clues together. Plain counting alone never
    // starts it, so all nine squares stay open in the 4+ band.
    const clues = blank(3, 3);
    clues[3] = 3;
    clues[4] = 3;
    const report = measureDepth(clues, 3, 3);
    expect(report.unsolved).toBe(9);
    expect(report.solved).toBe(false);
    expect(report.bandPercent).toEqual([0, 0, 0, 100]);
  });

  it('leaves a board with too little information open', () => {
    const clues = blank(3, 3);
    clues[4] = 4;
    const report = measureDepth(clues, 3, 3);
    expect(report.unsolved).toBe(9);
    expect(report.solved).toBe(false);
    expect(report.actions).toBe(0);
  });

  it('gives the same answer for the same board', () => {
    const first = measureDepth(TAF_PREMIUM_CLUES, WIDTH, HEIGHT);
    const second = measureDepth(TAF_PREMIUM_CLUES, WIDTH, HEIGHT);
    expect(first.bandCounts).toEqual(second.bandCounts);
    expect(Array.from(first.depth)).toEqual(Array.from(second.depth));
  });

  it('measures her premium example: 7.5, 5, 1.3, 86.3', () => {
    const report = measureDepth(TAF_PREMIUM_CLUES, WIDTH, HEIGHT);
    expect(TAF_PREMIUM_CLUES.filter((clue) => clue >= 0)).toHaveLength(68);
    expect(report.bandPercent).toEqual([7.5, 5,1.3, 86.3]);
    expect(report.actions).toBe(68);
    expect(report.unsolved).toBe(0);
    expect(report.solved).toBe(true);
    expect(depthMixText(report)).toBe('steps1 7.5% steps2 5% steps3 1.3% steps4+ 86.3%');
  });

  it('measures her custom board: 17.5, 0, 2.5, 80', () => {
    const report = measureDepth(TAF_CUSTOM_CLUES, WIDTH, HEIGHT);
    expect(TAF_CUSTOM_CLUES.filter((clue) => clue >= 0)).toHaveLength(57);
    expect(report.bandPercent).toEqual([17.5, 0, 2.5, 80]);
    expect(report.actions).toBe(57);
    expect(report.unsolved).toBe(0);
    expect(report.solved).toBe(true);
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
