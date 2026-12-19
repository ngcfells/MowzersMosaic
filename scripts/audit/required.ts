import { compareClues } from '../../src/game/overlaps';
import { CLEAR, FILLED, UNKNOWN, type Neighborhoods } from '../../src/game/solver';

/** The fewest overlaps that finish a board, over every order of solving it. */
export interface Required {
  /** Fewest gap overlaps (Tier 2), with touching ones free. No way of solving the board uses fewer. */
  gap: number;
  /** Fewest touching overlaps (Tier 1) among the solves that use that few gap overlaps. */
  touching: number;
  /** Fewest overlaps of both kinds together, when a gap overlap costs no more than a touching one. */
  any: number;
}

/**
 * Counting is always free: after each overlap every single-clue step is taken. Everything known is true, so knowing
 * more squares never hurts, and a state that knows less than another at the same cost can be dropped. The searches
 * are exact; null means one passed `limit` states and nothing is claimed.
 */
export function requiredOverlaps(
  clues: readonly number[],
  solution: readonly number[],
  width: number,
  neighborhoods: Neighborhoods,
  limit = 200_000,
): Required | null {
  const total = clues.length;
  const full = (1n << BigInt(total)) - 1n;
  const bit = Array.from({ length: total }, (_, index) => 1n << BigInt(index));
  const clueSquares = clues.flatMap((clue, index) => (clue >= 0 ? [index] : []));
  const pairs: Array<{ a: number; b: number; tier: 1 | 2 }> = [];
  clueSquares.forEach((a, index) => {
    for (const b of clueSquares.slice(index + 1)) {
      const apart = Math.max(Math.abs(Math.floor(a / width) - Math.floor(b / width)), Math.abs((a % width) - (b % width)));
      if (apart === 1 || apart === 2) pairs.push({ a, b, tier: apart });
    }
  });
  const truth = (square: number): number => (solution[square] === 1 ? FILLED : CLEAR);

  /** Take every single-clue step, and give the squares then known. */
  const count = (state: Int8Array): bigint => {
    for (let changed = true; changed; ) {
      changed = false;
      for (const clue of clueSquares) {
        let filled = 0;
        const open: number[] = [];
        for (const square of neighborhoods[clue] ?? []) {
          if (state[square] === FILLED) filled += 1;
          else if (state[square] === UNKNOWN) open.push(square);
        }
        const need = (clues[clue] ?? 0) - filled;
        if (open.length === 0 || (need !== 0 && need !== open.length)) continue;
        const value = need === 0 ? CLEAR : FILLED;
        for (const square of open) {
          if (truth(square) !== value) throw new Error('A counting step disagrees with the solution.');
          state[square] = value;
        }
        changed = true;
      }
    }
    let known = 0n;
    for (let square = 0; square < total; square += 1) if (state[square] !== UNKNOWN) known |= bit[square] ?? 0n;
    return known;
  };
  const stateOf = (known: bigint): Int8Array => {
    const state = new Int8Array(total).fill(UNKNOWN);
    for (let square = 0; square < total; square += 1) if (known & (bit[square] ?? 0n)) state[square] = truth(square);
    return state;
  };
  /** Everything one overlap of these tiers can lead to, without results that know less than another. */
  const after = (known: bigint, tiers: readonly number[]): bigint[] => {
    const state = stateOf(known);
    const results = new Set<bigint>();
    for (const { a, b, tier } of pairs) {
      if (!tiers.includes(tier)) continue;
      const step = compareClues(clues, neighborhoods, state, a, b, tier);
      if (!step) continue;
      const next = state.slice();
      for (const square of step.filled) next[square] = FILLED;
      for (const square of step.clear) next[square] = CLEAR;
      for (const square of [...step.filled, ...step.clear])
        if (truth(square) !== next[square]) throw new Error('An overlap step disagrees with the solution.');
      results.add(count(next));
    }
    return best([...results]);
  };
  const best = (states: bigint[]): bigint[] => {
    const size = (value: bigint): number => value.toString(2).replaceAll('0', '').length;
    const sorted = states.map((value) => ({ value, size: size(value) })).sort((x, y) => y.size - x.size);
    const kept: bigint[] = [];
    for (const { value } of sorted) if (!kept.some((other) => (value & other) === value)) kept.push(value);
    return kept;
  };
  let visited = 0;
  /** Fewest steps from any of these states to a finished board using `tiers`, or the states reached when stuck. */
  const search = (from: bigint[], tiers: readonly number[], settle: (known: bigint) => bigint): number | null => {
    let layer = best(from.map(settle));
    for (let steps = 0; ; steps += 1) {
      if (layer.includes(full)) return steps;
      const next = new Set<bigint>();
      for (const known of layer) for (const result of after(known, tiers)) next.add(settle(result));
      visited += next.size;
      if (next.size === 0 || visited > limit) return null;
      layer = best([...next]);
    }
  };
  const same = (known: bigint): bigint => known;
  /** Touching overlaps for free: their order does not matter, so take them until none is left. */
  const touchAll = (known: bigint): bigint => {
    for (let now = known; ; ) {
      const next = after(now, [1]);
      if (next.length === 0) return now;
      now = next.reduce((sum, value) => sum | value, now);
      now = count(stateOf(now));
    }
  };

  const start = count(new Int8Array(total).fill(UNKNOWN));
  const any = search([start], [1, 2], same);
  const gap = search([start], [2], touchAll);
  if (any === null || gap === null) return null;
  // Fewest touching overlaps with at most `gap` gap overlaps: layer by touching count, one front for each gap count.
  let fronts: bigint[][] = [[start], ...Array.from({ length: gap }, () => [])];
  for (let touching = 0; ; touching += 1) {
    for (let used = 0; used < gap; used += 1) {
      const reached = (fronts[used] ?? []).flatMap((known) => after(known, [2]));
      visited += reached.length;
      fronts[used + 1] = best([...(fronts[used + 1] ?? []), ...reached]);
    }
    if (fronts.some((front) => front.includes(full))) return { gap, touching, any };
    if (visited > limit) return null;
    const stepped = fronts.map((front) => best([...new Set(front.flatMap((known) => after(known, [1])))]));
    visited += stepped.reduce((sum, front) => sum + front.length, 0);
    if (stepped.every((front) => front.length === 0)) return null;
    fronts = stepped;
  }
}
