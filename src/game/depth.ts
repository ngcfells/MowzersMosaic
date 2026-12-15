import { buildNeighborhoods, type Neighborhoods } from './solver';

/**
 * Taf Fells' logical steps, as agreed:
 *
 * - One clue that works alone is 1 step: "if this, then that".
 * - "This AND this" costs both sides: a clue whose deduction rests on cells
 *   settled earlier adds the steps of every cell it rests on, plus 1 for the
 *   clue itself. A chain of three single-clue actions is 3 steps.
 * - An OR is the cheaper side that works. A square's steps are the fewest
 *   logical steps needed to settle it, taken one action at a time.
 *
 * Plain counting gives two ways a clue can act:
 *
 * - Clear: the clue's filled neighbours already equal its number, so every
 *   still-open cell in its area is clear. It rests on those filled cells.
 * - Fill: the clue's filled and open cells together equal its number, so every
 *   open cell in its area is filled. It rests on every settled cell in its
 *   area, because the open count depends on all of them.
 *
 * The steps of each square are found in increasing order of cost, so the first
 * cost a square receives is its smallest. Steps of 4 or more are reported as
 * one band, "4+".
 */

export type DepthBand = 1 | 2 | 3 | 4;

export const MAX_STEP_COST = 4;

export interface DepthReport {
  width: number;
  height: number;
  cells: number;
  /** Squares settled at each cost. Index 0 is 1 step, index 3 is "4 or more". */
  bandCounts: [number, number, number, number];
  /** Share of all squares in each band, as a percent with one decimal. */
  bandPercent: [number, number, number, number];
  /** Squares plain counting never settled. They count in the 4+ band too. */
  unsolved: number;
  /** Clue actions that settled at least one square. */
  actions: number;
  /** True when every square was settled by plain counting. */
  solved: boolean;
  /** True when two clues forced different values for one square. */
  conflict: boolean;
  /** Per square: 1, 2, 3 or 4 ("4 or more"), or 0 when never settled. */
  depth: Int8Array;
}

const cap = (value: number): number => (value > MAX_STEP_COST ? MAX_STEP_COST : value);

export function measureDepth(
  clues: number[],
  width: number,
  height: number,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): DepthReport {
  const total = width * height;
  const given = new Int8Array(total).fill(-1);
  for (let index = 0; index < total; index += 1) given[index] = clues[index] ?? -1;

  const finalValue = new Int8Array(total).fill(-1); // -1 open, 0 clear, 1 filled
  const finalCost = new Int8Array(total);
  const tentativeCost = new Int8Array(total).fill(MAX_STEP_COST + 1);
  const tentativeValue = new Int8Array(total).fill(-1);
  const buckets: number[][] = Array.from({ length: MAX_STEP_COST + 1 }, () => []);

  const offer = (cell: number, cost: number, value: 0 | 1): void => {
    if (finalValue[cell] !== -1) return;
    if (cost < (tentativeCost[cell] ?? 0)) {
      tentativeCost[cell] = cost;
      tentativeValue[cell] = value;
      buckets[cost]?.push(cell);
    }
  };

  // Per clue: counts of settled area cells, the capped cost sums it rests on,
  // and whether each rule has already fired.
  const filledCount = new Int16Array(total);
  const clearedCount = new Int16Array(total);
  const sumFilled = new Int8Array(total);
  const sumKnown = new Int8Array(total);
  const areaSize = new Int16Array(total);
  const clearFired = new Uint8Array(total);
  const fillFired = new Uint8Array(total);
  const cellClues: number[][] = Array.from({ length: total }, () => []);
  const activeClues: number[] = [];

  for (let index = 0; index < total; index += 1) {
    if ((given[index] ?? -1) < 0) continue;
    const area = neighborhoods[index] ?? [];
    areaSize[index] = area.length;
    activeClues.push(index);
    for (const cell of area) cellClues[cell]?.push(index);
  }

  const checkClue = (index: number): number => {
    const n = given[index] ?? 0;
    const area = neighborhoods[index] ?? [];
    const filled = filledCount[index] ?? 0;
    const cleared = clearedCount[index] ?? 0;
    const size = areaSize[index] ?? 0;
    const unknown = size - filled - cleared;
    if (unknown <= 0) return 0;

    if (clearFired[index] === 0 && filled === n) {
      clearFired[index] = 1;
      const cost = cap(1 + (sumFilled[index] ?? 0));
      for (const cell of area) offer(cell, cost, 0);
      return 1;
    }
    if (fillFired[index] === 0 && size - cleared === n) {
      fillFired[index] = 1;
      const cost = cap(1 + (sumKnown[index] ?? 0));
      for (const cell of area) offer(cell, cost, 1);
      return 1;
    }
    return 0;
  };

  let conflict = false;
  let actions = 0;
  let remaining = total;

  const settle = (cell: number, value: 0 | 1, cost: number): void => {
    finalValue[cell] = value;
    finalCost[cell] = cost;
    remaining -= 1;
    for (const index of cellClues[cell] ?? []) {
      sumKnown[index] = cap((sumKnown[index] ?? 0) + cost);
      if (value === 1) {
        filledCount[index] = (filledCount[index] ?? 0) + 1;
        sumFilled[index] = cap((sumFilled[index] ?? 0) + cost);
      } else {
        clearedCount[index] = (clearedCount[index] ?? 0) + 1;
      }
    }
  };

  // Actions that can fire on the empty board: a 0, or a clue equal to its area.
  for (const index of activeClues) actions += checkClue(index);

  for (let cost = 1; cost <= MAX_STEP_COST && remaining > 0; cost += 1) {
    const bucket = buckets[cost] ?? [];
    let cursor = 0;
    while (cursor < bucket.length && remaining > 0) {
      const cell = bucket[cursor] ?? 0;
      cursor += 1;
      if (finalValue[cell] !== -1) continue;
      if (tentativeCost[cell] !== cost) continue;
      const value = tentativeValue[cell] === 1 ? 1 : 0;
      settle(cell, value, cost);
      for (const index of cellClues[cell] ?? []) actions += checkClue(index);
    }
  }

  // A clue that asks for more filled cells than its area can hold means the
  // board contradicts itself.
  for (const index of activeClues) {
    const n = given[index] ?? 0;
    if (n < 0 || n > (areaSize[index] ?? 0)) conflict = true;
  }

  const bandCounts: [number, number, number, number] = [0, 0, 0, 0];
  for (let index = 0; index < total; index += 1) {
    if ((finalValue[index] ?? -1) === -1) {
      bandCounts[3] += 1;
      continue;
    }
    const band = Math.min(finalCost[index] ?? 1, 4);
    bandCounts[band - 1] = (bandCounts[band - 1] ?? 0) + 1;
  }

  return {
    width,
    height,
    cells: total,
    bandCounts,
    bandPercent: percentOf(bandCounts, total),
    unsolved: remaining,
    actions,
    solved: remaining === 0 && !conflict,
    conflict,
    depth: finalCost,
  };
}

function percentOf(
  counts: [number, number, number, number],
  total: number,
): [number, number, number, number] {
  const share = (count: number) =>
    total > 0 ? Math.round((count / total) * 1000) / 10 : 0;
  return [share(counts[0]), share(counts[1]), share(counts[2]), share(counts[3])];
}

/** Readable one-line form of the mix, for reports and logs. */
export function depthMixText(report: DepthReport): string {
  const [one, two, three, four] = report.bandPercent;
  const open = report.unsolved > 0 ? ` open ${report.unsolved}` : '';
  return `steps1 ${one}% steps2 ${two}% steps3 ${three}% steps4+ ${four}%${open}`;
}
