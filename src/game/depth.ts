import { UNKNOWN, buildNeighborhoods, type Neighborhoods } from './solver';

/**
 * Depth of a cell is the length of the chain of plain clue counts that proves
 * it. One round of counting is depth 1: a single clue's number fills its
 * remaining spaces or clears them. A cell that needs one deduction elsewhere
 * before its own clue can be counted is depth 2, and so on. Depth 4 and up is
 * reported as one band, because the player treats everything past three steps
 * as "a long think".
 */
export type DepthBand = 1 | 2 | 3 | 4;

export const DEPTH_BANDS: readonly DepthBand[] = [1, 2, 3, 4];

export interface DepthReport {
  width: number;
  height: number;
  cells: number;
  /** Cells proved in each band. Index 0 is depth 1, index 3 is "4 or more". */
  bandCounts: [number, number, number, number];
  /** Share of all cells in each band, as a percent with one decimal. */
  bandPercent: [number, number, number, number];
  /** Cells that plain counting never proved. */
  unsolved: number;
  /** Rounds of counting needed to finish, or the round the board stopped at. */
  rounds: number;
  /** True when plain counting proved every cell. */
  solvedByCounting: boolean;
  /** True when two clues forced different values for one cell. */
  conflict: boolean;
  /** Per cell: the band it was proved in, or 0 when it never was. */
  depth: Int8Array;
}

/**
 * Solve a board with one rule only: a clue whose filled count already equals
 * its number clears every other space in its 3x3 area, and a clue whose filled
 * count plus unknown count equals its number fills every unknown space in that
 * area. Each round applies every rule that earlier rounds made ready, so a
 * cell's depth is the shortest chain of counts that proves it. The simplest
 * deduction always comes first, and no what-if reasoning is used.
 */
export function measureDepth(
  clues: number[],
  width: number,
  height: number,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): DepthReport {
  const total = width * height;
  const domains = new Int8Array(total).fill(UNKNOWN);
  const depth = new Int8Array(total);
  const filled = new Int16Array(clues.length);
  const unknown = new Int16Array(clues.length);
  const cellClues: number[][] = Array.from({ length: total }, () => []);
  const active: number[] = [];

  for (let index = 0; index < clues.length && index < total; index += 1) {
    const clue = clues[index];
    if (clue === undefined || clue < 0) continue;
    active.push(index);
    unknown[index] = neighborhoods[index]?.length ?? 0;
    for (const cell of neighborhoods[index] ?? []) cellClues[cell]?.push(index);
  }

  let remaining = total;
  let round = 0;
  let conflict = false;
  const bandCounts: [number, number, number, number] = [0, 0, 0, 0];

  while (remaining > 0 && round < total) {
    round += 1;
    const forced = new Map<number, 0 | 1>();

    for (const clueIndex of active) {
      const clue = clues[clueIndex];
      if (clue === undefined || clue < 0) continue;
      const unknownCount = unknown[clueIndex] ?? 0;
      if (unknownCount === 0) continue;
      const filledCount = filled[clueIndex] ?? 0;
      if (filledCount === clue) {
        for (const cell of neighborhoods[clueIndex] ?? []) {
          if (domains[cell] !== UNKNOWN) continue;
          if (forced.get(cell) === 1) conflict = true;
          forced.set(cell, 0);
        }
      } else if (filledCount + unknownCount === clue) {
        for (const cell of neighborhoods[clueIndex] ?? []) {
          if (domains[cell] !== UNKNOWN) continue;
          if (forced.get(cell) === 0) conflict = true;
          forced.set(cell, 1);
        }
      }
    }

    if (forced.size === 0) break;

    const band = (round > 4 ? 4 : round) as DepthBand;
    const changed: number[] = [];
    for (const [cell, value] of forced) {
      if (domains[cell] !== UNKNOWN) continue;
      domains[cell] = value;
      depth[cell] = band;
      remaining -= 1;
      changed.push(cell);
    }

    if (changed.length === 0) break;

    for (const cell of changed) {
      const value = domains[cell];
      for (const clueIndex of cellClues[cell] ?? []) {
        unknown[clueIndex] = (unknown[clueIndex] ?? 0) - 1;
        if (value === 1) filled[clueIndex] = (filled[clueIndex] ?? 0) + 1;
      }
    }

    const bandIndex = band - 1;
    bandCounts[bandIndex] = (bandCounts[bandIndex] ?? 0) + changed.length;
  }

  return {
    width,
    height,
    cells: total,
    bandCounts,
    bandPercent: percentOf(bandCounts, total),
    unsolved: remaining,
    rounds: round,
    solvedByCounting: remaining === 0 && !conflict,
    conflict,
    depth,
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
  const unsolved = report.unsolved > 0 ? ` unsolved ${report.unsolved}` : '';
  return `depth1 ${one}% depth2 ${two}% depth3 ${three}% depth4+ ${four}%${unsolved}`;
}
