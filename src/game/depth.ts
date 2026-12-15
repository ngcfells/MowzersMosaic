import { UNKNOWN, buildNeighborhoods, type Neighborhoods } from './solver';

/**
 * Taf Fells' step count, as she explains it:
 *
 * - One step: "if this, then that." A single clue settles squares. A 0 clears
 *   its area. A clue whose filled squares already equal its number clears the
 *   rest of its area. A clue whose filled plus unknown squares equal its number
 *   fills that area.
 * - Two steps: "if this AND this, then that." One clue says nothing on its own,
 *   a second clue says nothing on its own, and together they settle a square.
 *   Her example: a 3 at the left edge over six squares, and a 3 one square in
 *   that covers those six and three more. Together they clear the three more.
 * - Three steps: three clues that only settle a square when taken together.
 *
 * The board is worked one action at a time. At each action the simplest
 * deduction is taken: one clue if any one clue settles something, else two
 * clues, else three. Then the board is looked at again. A square's depth is the
 * number of clues in the action that settled it. Squares no action of one, two
 * or three clues settles are counted as 4 or more.
 */

export type DepthBand = 1 | 2 | 3 | 4;

/** One action may take three clues. Any action that needs more counts as 4+. */
export const MAX_PREMISES = 3;

export interface DepthReport {
  width: number;
  height: number;
  cells: number;
  /** Squares settled in each band. Index 0 is depth 1, index 3 is "4 or more". */
  bandCounts: [number, number, number, number];
  /** Share of all squares in each band, as a percent with one decimal. */
  bandPercent: [number, number, number, number];
  /** Squares left open after every action of one, two and three clues. */
  unsolved: number;
  /** Actions taken to finish, or the count when the board stalled. */
  actions: number;
  /** True when every square was settled by an action of at most three clues. */
  solved: boolean;
  /** True when the clues contradicted each other while measuring. */
  conflict: boolean;
  /** Per square: 1, 2, 3 or 4 ("4 or more"), or 0 when never settled. */
  depth: Int8Array;
}

/** A clue and what it still says about the unknown squares in its area. */
interface Premise {
  clue: number;
  cells: number[];
  target: number;
}

interface Forced {
  cell: number;
  value: 0 | 1;
}

interface StepResult {
  forced: Forced[];
  /** True when the clues in this action cannot all be true at once. */
  conflict: boolean;
}

/** Read every clue against the squares settled so far. */
function readPremises(
  clues: number[],
  width: number,
  height: number,
  known: Int8Array,
  neighborhoods: Neighborhoods,
): { premises: Premise[]; conflict: boolean } {
  const premises: Premise[] = [];
  let conflict = false;
  const total = width * height;
  for (let clue = 0; clue < clues.length && clue < total; clue += 1) {
    const value = clues[clue];
    if (value === undefined || value < 0) continue;
    const cells: number[] = [];
    let filled = 0;
    for (const cell of neighborhoods[clue] ?? []) {
      const state = known[cell];
      if (state === UNKNOWN) cells.push(cell);
      else if (state === 1) filled += 1;
    }
    if (cells.length === 0) {
      if (filled !== value) conflict = true;
      continue;
    }
    const target = value - filled;
    if (target < 0 || target > cells.length) {
      conflict = true;
      continue;
    }
    premises.push({ clue, cells, target });
  }
  return { premises, conflict };
}

/**
 * Which unknown squares a set of one, two or three clues settles when taken
 * together, and to what. A square is settled when every way of filling the
 * unknown squares that agrees with all of these clues gives it the same value.
 *
 * The ways are counted with a small table over the clues' remaining counts,
 * one unknown square at a time. A square is settled clear when no way fills it,
 * and settled filled when every way fills it.
 */
function forcedByFewClues(premises: Premise[]): StepResult {
  const k = premises.length;
  const cells: number[] = [];
  const masks: number[] = [];
  const at = new Map<number, number>();
  for (let p = 0; p < k; p += 1) {
    for (const cell of premises[p]?.cells ?? []) {
      let index = at.get(cell);
      if (index === undefined) {
        index = cells.length;
        at.set(cell, index);
        cells.push(cell);
        masks.push(0);
      }
      masks[index] = (masks[index] ?? 0) | (1 << p);
    }
  }

  const dims = premises.map((premise) => premise.target + 1);
  const stride: number[] = [];
  let states = 1;
  for (const dim of dims) {
    stride.push(states);
    states *= dim;
  }

  // add[mask][state] is the next state when one square covered by these clues
  // is filled, or -1 when that would go past a clue's number.
  const add: Int32Array[] = [];
  for (let mask = 0; mask < 1 << k; mask += 1) {
    const table = new Int32Array(states).fill(-1);
    for (let state = 0; state < states; state += 1) {
      let next = state;
      let ok = true;
      for (let p = 0; p < k; p += 1) {
        if ((mask & (1 << p)) === 0) continue;
        const digit = Math.floor(state / (stride[p] ?? 1)) % (dims[p] ?? 1);
        if (digit + 1 >= (dims[p] ?? 1)) {
          ok = false;
          break;
        }
        next += stride[p] ?? 0;
      }
      table[state] = ok ? next : -1;
    }
    add.push(table);
  }

  const n = cells.length;
  const forward: Float64Array[] = [new Float64Array(states)];
  forward[0]![0] = 1;
  for (let index = 0; index < n; index += 1) {
    const previous = forward[index]!;
    const next = new Float64Array(previous);
    const table = add[masks[index] ?? 0]!;
    for (let state = 0; state < states; state += 1) {
      const ways = previous[state] ?? 0;
      if (ways === 0) continue;
      const moved = table[state] ?? -1;
      if (moved >= 0) next[moved] = (next[moved] ?? 0) + ways;
    }
    forward.push(next);
  }

  const suffix: Float64Array[] = new Array<Float64Array>(n + 1);
  suffix[n] = new Float64Array(states);
  suffix[n]![0] = 1;
  for (let index = n - 1; index >= 0; index -= 1) {
    const after = suffix[index + 1]!;
    const current = new Float64Array(after);
    const table = add[masks[index] ?? 0]!;
    for (let state = 0; state < states; state += 1) {
      const ways = after[state] ?? 0;
      if (ways === 0) continue;
      const moved = table[state] ?? -1;
      if (moved >= 0) current[moved] = (current[moved] ?? 0) + ways;
    }
    suffix[index] = current;
  }

  const target = states - 1;
  const total = forward[n]![target] ?? 0;
  if (total === 0) return { forced: [], conflict: true };

  const forced: Forced[] = [];
  for (let index = 0; index < n; index += 1) {
    const before = forward[index]!;
    const after = suffix[index + 1]!;
    const table = add[masks[index] ?? 0]!;
    let waysFilled = 0;
    for (let state = 0; state < states; state += 1) {
      const ways = before[state] ?? 0;
      if (ways === 0) continue;
      const moved = table[state] ?? -1;
      if (moved < 0) continue;
      waysFilled += ways * (after[target - moved] ?? 0);
    }
    if (waysFilled === 0) forced.push({ cell: cells[index] ?? 0, value: 0 });
    else if (waysFilled === total) forced.push({ cell: cells[index] ?? 0, value: 1 });
  }
  return { forced, conflict: false };
}

/** Two clues that share an unknown square, in clue order. */
function clueNeighbours(premises: Premise[]): number[][] {
  const count = premises.length;
  const sharing = new Int8Array(count * count);
  const holders = new Map<number, number[]>();
  for (let index = 0; index < count; index += 1) {
    for (const cell of premises[index]?.cells ?? []) {
      const list = holders.get(cell);
      if (list) list.push(index);
      else holders.set(cell, [index]);
    }
  }
  for (const list of holders.values()) {
    for (let a = 0; a < list.length; a += 1) {
      for (let b = a + 1; b < list.length; b += 1) {
        const first = list[a] ?? 0;
        const second = list[b] ?? 0;
        sharing[first * count + second] = 1;
        sharing[second * count + first] = 1;
      }
    }
  }
  const neighbours: number[][] = [];
  for (let index = 0; index < count; index += 1) {
    const list: number[] = [];
    for (let other = 0; other < count; other += 1) {
      if (sharing[index * count + other] === 1) list.push(other);
    }
    neighbours.push(list);
  }
  return neighbours;
}

/** First pair of clues that settles something together, in clue order. */
function findPair(premises: Premise[]): StepResult | null {
  const count = premises.length;
  const neighbours = clueNeighbours(premises);
  for (let first = 0; first < count; first += 1) {
    for (const second of neighbours[first] ?? []) {
      if (second <= first) continue;
      const result = forcedByFewClues([premises[first]!, premises[second]!]);
      if (result.conflict) return result;
      if (result.forced.length > 0) return result;
    }
  }
  return null;
}

/** First triple of linked clues that settles something together, in clue order. */
function findTriple(premises: Premise[]): StepResult | null {
  const count = premises.length;
  const neighbours = clueNeighbours(premises);
  const linked = (a: number, b: number) => (neighbours[a] ?? []).includes(b);
  for (let first = 0; first < count; first += 1) {
    for (const second of neighbours[first] ?? []) {
      if (second <= first) continue;
      const candidates = new Set<number>();
      for (const other of neighbours[first] ?? []) if (other > second) candidates.add(other);
      for (const other of neighbours[second] ?? []) if (other > second) candidates.add(other);
      for (const third of Array.from(candidates).sort((a, b) => a - b)) {
        if (!linked(second, third) && !linked(first, third)) continue;
        const result = forcedByFewClues([
          premises[first]!,
          premises[second]!,
          premises[third]!,
        ]);
        if (result.conflict) return result;
        if (result.forced.length > 0) return result;
      }
    }
  }
  return null;
}

export function measureDepth(
  clues: number[],
  width: number,
  height: number,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): DepthReport {
  const total = width * height;
  const known = new Int8Array(total).fill(UNKNOWN);
  const depth = new Int8Array(total);
  const bandCounts: [number, number, number, number] = [0, 0, 0, 0];
  let remaining = total;
  let actions = 0;
  let conflict = false;

  while (remaining > 0) {
    const read = readPremises(clues, width, height, known, neighborhoods);
    if (read.conflict) {
      conflict = true;
      break;
    }

    let result: StepResult | null = null;
    let band: DepthBand = 1;

    // One clue first, always.
    for (const premise of read.premises) {
      if (premise.target === 0 || premise.target === premise.cells.length) {
        const value: 0 | 1 = premise.target === 0 ? 0 : 1;
        result = {
          forced: premise.cells.map((cell) => ({ cell, value })),
          conflict: false,
        };
        break;
      }
    }
    if (!result) {
      result = findPair(read.premises);
      if (result) band = 2;
    }
    if (!result) {
      result = findTriple(read.premises);
      if (result) band = 3;
    }
    if (!result) break;
    if (result.conflict) {
      conflict = true;
      break;
    }

    let settled = 0;
    for (const { cell, value } of result.forced) {
      if (known[cell] !== UNKNOWN) continue;
      known[cell] = value;
      depth[cell] = band;
      remaining -= 1;
      settled += 1;
    }
    if (settled === 0) break;
    bandCounts[band - 1] = (bandCounts[band - 1] ?? 0) + settled;
    actions += 1;
  }

  // Every square still open after actions of up to three clues counts as
  // "4 or more", and is also reported on its own as still open.
  for (let cell = 0; cell < total; cell += 1) {
    if (known[cell] === UNKNOWN) {
      depth[cell] = 4;
      bandCounts[3] += 1;
    }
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
  const open = report.unsolved > 0 ? ` open ${report.unsolved}` : '';
  return `depth1 ${one}% depth2 ${two}% depth3 ${three}% depth4+ ${four}%${open}`;
}
