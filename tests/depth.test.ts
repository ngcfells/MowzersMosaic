import { describe, expect, it } from 'vitest';
import { depthMixText, measureDepth } from '../src/game/depth';
import { makeLevelBoardFromSeedText } from '../src/game/mosaic-maker';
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

describe("Taf's step measure", () => {
  it('counts a 0 clue as one step that clears its whole area', () => {
    const clues = blank(3, 3);
    clues[4] = 0;
    const report = measureDepth(clues, 3, 3);
    expect(report.bandCounts).toEqual([9, 0, 0, 0]);
    expect(report.bandPercent).toEqual([100, 0, 0, 0]);
    expect(report.actions).toBe(1);
    expect(report.solved).toBe(true);
  });

  it('counts her two 3s as one action of two steps', () => {
    // Her example: a 3 at the left edge covers six squares, and a 3 one square
    // to its right covers those six and three more. Neither clue says anything
    // alone; together they clear the three squares on the right.
    const clues = blank(3, 3);
    clues[3] = 3; // row 1, column 0
    clues[4] = 3; // row 1, column 1
    const report = measureDepth(clues, 3, 3);
    expect(report.bandCounts).toEqual([0, 3, 0, 6]);
    expect(report.bandPercent).toEqual([0, 33.3, 0, 66.7]);
    expect(report.actions).toBe(1);
    expect(report.unsolved).toBe(6);
    expect(report.solved).toBe(false);
    // Row 1, column 2 and the two squares below it are settled, depth 2.
    for (const cell of [2, 5, 8]) expect(report.depth[cell]).toBe(2);
    // The six squares the two 3s share are left open.
    expect(report.unsolved).toBe(6);
    for (const cell of [0, 1, 3, 4, 6, 7]) expect(report.depth[cell]).toBe(4);
    expect(depthMixText(report)).toBe('depth1 0% depth2 33.3% depth3 0% depth4+ 66.7% open 6');
  });

  it('keeps a chain of single clues at depth 1', () => {
    // A 0 clears the top of a 2x4 board, then a 4 finishes the board. Each
    // action uses one clue, so both actions are one step.
    const clues = blank(2, 4);
    clues[0] = 0;
    clues[2 * 2 + 1] = 4;
    const report = measureDepth(clues, 2, 4);
    expect(report.bandCounts).toEqual([8, 0, 0, 0]);
    expect(report.actions).toBe(2);
    expect(report.solved).toBe(true);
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

  it("measures her premium example as all one step, because her app's maker only keeps counting boards", () => {
    const report = measureDepth(TAF_PREMIUM_CLUES, WIDTH, HEIGHT);
    expect(TAF_PREMIUM_CLUES.filter((clue) => clue >= 0)).toHaveLength(68);
    expect(report.bandCounts).toEqual([160, 0, 0, 0]);
    expect(report.bandPercent).toEqual([100, 0, 0, 0]);
    expect(report.actions).toBe(68);
    expect(report.unsolved).toBe(0);
    expect(report.solved).toBe(true);
    expect(depthMixText(report)).toBe('depth1 100% depth2 0% depth3 0% depth4+ 0%');
  });

  it('measures her custom board as all one step too', () => {
    const report = measureDepth(TAF_CUSTOM_CLUES, WIDTH, HEIGHT);
    expect(TAF_CUSTOM_CLUES.filter((clue) => clue >= 0)).toHaveLength(57);
    expect(report.bandCounts).toEqual([160, 0, 0, 0]);
    expect(report.actions).toBe(57);
    expect(report.solved).toBe(true);
  });

  it('finds three-clue actions when two clues are not enough', () => {
    const board = makeLevelBoardFromSeedText('21a345859e87f49354051462695f34', {
      width: 10,
      height: 16,
      aggressive: true,
    });
    const report = measureDepth(board.clues, 10, 16);
    expect(report.bandPercent).toEqual([69.4, 23.1, 7.5, 0]);
    expect(report.solved).toBe(true);
    expect(report.actions).toBe(65);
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
