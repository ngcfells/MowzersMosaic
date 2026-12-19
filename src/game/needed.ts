import type { Neighborhoods } from './solver';

/**
 * The fewest overlaps a board needs, over every order of solving it. Steps that use one clue alone are free.
 * `gap` is the fewest gap overlaps (clues with one square between them) with touching ones free, and `touching` is
 * the fewest touching overlaps among the solves that use that few gap overlaps.
 */
export interface NeededOverlaps {
  gap: number;
  touching: number;
}

/** A part of the board no clue links to the rest, with its squares numbered from 0. */
interface Region {
  size: number;
  clues: number[][];
  cluesAt: number[][];
  /** Pairs of clues by kind: the squares both touch, and those only one of them touches. */
  touching: Pair[];
  gap: Pair[];
  truth: Uint8Array;
}

interface Pair {
  shared: number[];
  ownA: number[];
  ownB: number[];
}

/** The squares known so far, one bit each. Everything known is true. */
type Known = Int32Array;

const has = (known: Known, square: number): boolean => (((known[square >> 5] ?? 0) >>> (square & 31)) & 1) === 1;
const add = (known: Known, square: number): void => {
  known[square >> 5] = (known[square >> 5] ?? 0) | (1 << (square & 31));
};
const sizeOf = (known: Known): number => {
  let size = 0;
  for (let word of known) for (; word !== 0; word &= word - 1) size += 1;
  return size;
};
const within = (inner: Known, outer: Known): boolean => inner.every((word, index) => (word & ~(outer[index] ?? 0)) === 0);

/** The one answer every unknown square of the list has, -1 when they differ, or 2 when none is unknown. */
function onlyAnswer(squares: readonly number[], region: Region, known: Known): number {
  let answer = 2;
  for (const square of squares) {
    if (has(known, square)) continue;
    const value = region.truth[square] ?? 0;
    if (answer === 2) answer = value;
    else if (answer !== value) return -1;
  }
  return answer;
}

/**
 * Mark these squares known, then take every step that uses one clue alone: its unknown squares all have the same
 * answer. Only clues that touch a square that just became known can have a new step.
 */
function learn(region: Region, known: Known, squares: readonly number[]): Known {
  const waiting: number[] = [];
  const mark = (list: readonly number[]): void => {
    for (const square of list) {
      if (has(known, square)) continue;
      add(known, square);
      waiting.push(...(region.cluesAt[square] ?? []));
    }
  };
  mark(squares);
  for (let clue = waiting.pop(); clue !== undefined; clue = waiting.pop()) {
    const touched = region.clues[clue] ?? [];
    const answer = onlyAnswer(touched, region, known);
    if (answer === 0 || answer === 1) mark(touched);
  }
  return known;
}

/** For every square, the clues that touch it. */
function cluesBySquare(size: number, clues: readonly number[][]): number[][] {
  const at: number[][] = Array.from({ length: size }, () => []);
  clues.forEach((squares, clue) => {
    for (const square of squares) at[square]?.push(clue);
  });
  return at;
}

/** The same rule as compareClues: one clue's own squares are all filled and the other's are all clear. */
function proves(pair: Pair, region: Region, known: Known): boolean {
  const a = onlyAnswer(pair.ownA, region, known);
  const b = onlyAnswer(pair.ownB, region, known);
  if (a === -1 || b === -1 || a === b) return false;
  return pair.shared.some((square) => !has(known, square));
}

/** Knowing more never costs more, so a state that knows less than another can be dropped. */
function best(states: Known[]): Known[] {
  const kept: Known[] = [];
  const sorted = states.map((known) => ({ known, size: sizeOf(known) })).sort((x, y) => y.size - x.size);
  for (const { known } of sorted) if (!kept.some((other) => within(known, other))) kept.push(known);
  return kept;
}

/** Thrown when a search grows past its limit. The limit counts states, not time, so a seed always gives one result. */
class TooBig extends Error {}

class Search {
  private visited = 0;
  constructor(private readonly limit: number) {}

  /** Every state one overlap of this kind leads to. */
  private after(region: Region, states: readonly Known[], pairs: readonly Pair[]): Known[] {
    const results: Known[] = [];
    for (const known of states) {
      for (const pair of pairs) {
        if (!proves(pair, region, known)) continue;
        results.push(learn(region, known.slice(), [...pair.ownA, ...pair.ownB]));
        this.visited += 1;
        if (this.visited > this.limit) throw new TooBig();
      }
    }
    return best(results);
  }

  /** Touching overlaps for free: their order does not matter, so take them until none is left. */
  private touchAll(region: Region, known: Known): Known {
    const now = known.slice();
    for (let changed = true; changed; ) {
      changed = false;
      for (const pair of region.touching) {
        if (!proves(pair, region, now)) continue;
        learn(region, now, [...pair.ownA, ...pair.ownB]);
        changed = true;
      }
    }
    return now;
  }

  /** Fewest gap overlaps for the region, or null when it needs more than `most`. */
  gap(region: Region, most: number): number | null {
    let layer = [this.touchAll(region, new Int32Array((region.size + 31) >> 5))];
    for (let steps = 0; layer.length > 0; steps += 1) {
      if (layer.some((known) => sizeOf(known) === region.size)) return steps;
      if (steps === most) return null;
      layer = best(this.after(region, layer, region.gap).map((known) => this.touchAll(region, known)));
    }
    return null;
  }

  /** Fewest touching overlaps for the region with this many gap overlaps, or null when it needs more than `most`. */
  touching(region: Region, gap: number, most: number): number | null {
    // One front for each number of gap overlaps used, moved on by one touching overlap at a time.
    let fronts: Known[][] = Array.from({ length: gap + 1 }, () => []);
    fronts[0] = [new Int32Array((region.size + 31) >> 5)];
    for (let steps = 0; ; steps += 1) {
      for (let used = 0; used < gap; used += 1)
        fronts[used + 1] = best([...(fronts[used + 1] ?? []), ...this.after(region, fronts[used] ?? [], region.gap)]);
      if (fronts.some((front) => front.some((known) => sizeOf(known) === region.size))) return steps;
      if (steps === most) return null;
      fronts = fronts.map((front) => this.after(region, front, region.touching));
      if (fronts.every((front) => front.length === 0)) return null;
    }
  }
}

/** What counting alone leaves open, split into regions that share no clue. */
function openRegions(
  clues: readonly number[],
  solution: readonly number[],
  width: number,
  neighborhoods: Neighborhoods,
): Region[] {
  const total = clues.length;
  const shown = clues.flatMap((clue, index) => (clue >= 0 ? [index] : []));
  const areas = shown.map((clue) => [...(neighborhoods[clue] ?? [])]);
  const whole: Region = {
    size: total,
    clues: areas,
    cluesAt: cluesBySquare(total, areas),
    touching: [],
    gap: [],
    truth: Uint8Array.from(solution),
  };
  const known: Known = new Int32Array((total + 31) >> 5);
  for (const area of areas) {
    const answer = onlyAnswer(area, whole, known);
    if (answer === 0 || answer === 1) learn(whole, known, area);
  }
  const open = shown.flatMap((clue) => {
    const squares = (neighborhoods[clue] ?? []).filter((square) => !has(known, square));
    return squares.length > 0 ? [{ clue, squares }] : [];
  });

  const parent = Array.from({ length: total }, (_, index) => index);
  const find = (square: number): number => {
    let root = square;
    while (parent[root] !== root) root = parent[root] ?? root;
    parent[square] = root;
    return root;
  };
  for (const { squares } of open) for (const square of squares) parent[find(square)] = find(squares[0] ?? square);

  const members = new Map<number, number[]>();
  for (let square = 0; square < total; square += 1) {
    if (has(known, square)) continue;
    const root = find(square);
    members.set(root, [...(members.get(root) ?? []), square]);
  }
  return [...members].map(([root, squares]) => {
    const local = new Map(squares.map((square, index) => [square, index]));
    const here = open
      .filter((entry) => find(entry.squares[0] ?? 0) === root)
      .map((entry) => ({ clue: entry.clue, squares: entry.squares.map((square) => local.get(square) ?? 0) }));
    const areasHere = here.map((entry) => entry.squares);
    const region: Region = {
      size: squares.length,
      clues: areasHere,
      cluesAt: cluesBySquare(squares.length, areasHere),
      touching: [],
      gap: [],
      truth: Uint8Array.from(squares, (square) => solution[square] ?? 0),
    };
    here.forEach((a, index) => {
      for (const b of here.slice(index + 1)) {
        const apart = Math.max(
          Math.abs(Math.floor(a.clue / width) - Math.floor(b.clue / width)),
          Math.abs((a.clue % width) - (b.clue % width)),
        );
        if (apart > 2) continue;
        const shared = a.squares.filter((square) => b.squares.includes(square));
        if (shared.length === 0) continue;
        (apart === 1 ? region.touching : region.gap).push({
          shared,
          ownA: a.squares.filter((square) => !shared.includes(square)),
          ownB: b.squares.filter((square) => !shared.includes(square)),
        });
      }
    });
    return region;
  });
}

const SEARCH_LIMIT = 2_000;

/**
 * The fewest overlaps that finish a board, or null when it needs more than `most` allows, cannot be finished with
 * overlaps, or is too big to search.
 */
export function neededOverlaps(
  clues: readonly number[],
  solution: readonly number[],
  width: number,
  neighborhoods: Neighborhoods,
  most: NeededOverlaps,
): NeededOverlaps | null {
  const regions = openRegions(clues, solution, width, neighborhoods);
  const search = new Search(SEARCH_LIMIT);
  try {
    // Regions share no clue, so the fewest for the board is the sum of the fewest for each region.
    let gap = 0;
    const gaps: number[] = [];
    for (const region of regions) {
      const here = search.gap(region, most.gap - gap);
      if (here === null) return null;
      gaps.push(here);
      gap += here;
    }
    let touching = 0;
    for (const [index, region] of regions.entries()) {
      const here = search.touching(region, gaps[index] ?? 0, most.touching - touching);
      if (here === null) return null;
      touching += here;
    }
    return { gap, touching };
  } catch (error) {
    if (error instanceof TooBig) return null;
    throw error;
  }
}
