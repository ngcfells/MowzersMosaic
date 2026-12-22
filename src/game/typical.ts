import { fnv1a } from './hash';
import { mulberry32 } from './random';
import type { Neighborhoods } from './solver';

/**
 * Difficulty benchmark 3 (owner, 2026-12-20): a board is graded by how ordinary players get on, not by the cleverest
 * solve. Each simulated player takes every step one clue gives. When no clue gives one, they compare two clues and use
 * any comparison that works, touching pairs before pairs one square apart, without looking for the best one. Their
 * choices come from a stream seeded by the board itself, so a board always measures the same.
 *
 * The count of a board is what three players in four finish within, for touching and for gap overlaps apart.
 */
export interface TypicalOverlaps {
  touching: number;
  gap: number;
}

/** How many players try each board. */
export const PLAYERS = 16;
/** The share of players a board's count covers: three in four. */
export const PLAYER_SHARE = 0.75;

const UNKNOWN = -1;
const CLEAR = 0;
const FILLED = 1;

export interface Pair {
  a: number;
  b: number;
  gap: boolean;
}

/** Touching pairs (next to each other) and gap pairs (one square between) of shown clues. */
export function cluePairs(clues: readonly number[], width: number): Pair[] {
  const shown: number[] = [];
  for (let index = 0; index < clues.length; index += 1) if ((clues[index] ?? -1) >= 0) shown.push(index);
  const pairs: Pair[] = [];
  for (let i = 0; i < shown.length; i += 1) {
    for (let j = i + 1; j < shown.length; j += 1) {
      const a = shown[i] as number;
      const b = shown[j] as number;
      const apart = Math.max(Math.abs(Math.floor(a / width) - Math.floor(b / width)), Math.abs((a % width) - (b % width)));
      if (apart === 1 || apart === 2) pairs.push({ a, b, gap: apart === 2 });
    }
  }
  return pairs;
}

/**
 * What one comparison proves: the squares only one clue touches, all filled or all clear. Null when it proves nothing.
 * The same rule as compareClues in overlaps.ts, written for speed.
 */
function compare(
  clues: readonly number[],
  neighborhoods: Neighborhoods,
  state: Int8Array,
  pair: Pair,
): { filled: number[]; clear: number[] } | null {
  const areaA = neighborhoods[pair.a] ?? [];
  const areaB = neighborhoods[pair.b] ?? [];
  const ownA: number[] = [];
  const ownB: number[] = [];
  let shared = 0;
  let filledA = 0;
  let filledB = 0;
  for (const x of areaA) {
    if (state[x] === FILLED) filledA += 1;
    else if (state[x] === UNKNOWN) {
      if (areaB.includes(x)) shared += 1;
      else ownA.push(x);
    }
  }
  for (const x of areaB) {
    if (state[x] === FILLED) filledB += 1;
    else if (state[x] === UNKNOWN && !areaA.includes(x)) ownB.push(x);
  }
  if (shared === 0 || ownA.length + ownB.length === 0) return null;
  const difference = (clues[pair.a] ?? 0) - filledA - ((clues[pair.b] ?? 0) - filledB);
  if (difference === ownA.length) return { filled: ownA, clear: ownB };
  if (-difference === ownB.length) return { filled: ownB, clear: ownA };
  return null;
}

/** Every step one clue gives, until none is left. The order does not change where a player gets stuck. */
function countOut(clues: readonly number[], neighborhoods: Neighborhoods, state: Int8Array, shown: readonly number[]): void {
  for (let moved = true; moved; ) {
    moved = false;
    for (const clue of shown) {
      const area = neighborhoods[clue] ?? [];
      let open = 0;
      let filled = 0;
      for (const x of area) {
        if (state[x] === UNKNOWN) open += 1;
        else if (state[x] === FILLED) filled += 1;
      }
      if (open === 0) continue;
      const need = (clues[clue] ?? 0) - filled;
      if (need !== 0 && need !== open) continue;
      const value = need === 0 ? CLEAR : FILLED;
      for (const x of area) if (state[x] === UNKNOWN) state[x] = value;
      moved = true;
    }
  }
}

/** One player's solve: the overlaps of each kind used, or null when they get stuck (overlaps cannot finish it). */
export function playOnce(
  clues: readonly number[],
  neighborhoods: Neighborhoods,
  pairs: readonly Pair[],
  random: () => number,
): TypicalOverlaps | null {
  const total = clues.length;
  const state = new Int8Array(total).fill(UNKNOWN);
  const shown: number[] = [];
  for (let index = 0; index < total; index += 1) if ((clues[index] ?? -1) >= 0) shown.push(index);
  let touching = 0;
  let gap = 0;
  for (;;) {
    countOut(clues, neighborhoods, state, shown);
    if (!state.includes(UNKNOWN)) return { touching, gap };
    // Touching pairs are looked at first; a gap pair only when no touching pair works.
    let found: Array<{ filled: number[]; clear: number[] }> = [];
    for (const wantGap of [false, true]) {
      for (const pair of pairs) {
        if (pair.gap !== wantGap) continue;
        const step = compare(clues, neighborhoods, state, pair);
        if (step) found.push(step);
      }
      if (found.length > 0) {
        if (wantGap) gap += 1;
        else touching += 1;
        break;
      }
    }
    if (found.length === 0) return null;
    const step = found[Math.floor(random() * found.length)] as { filled: number[]; clear: number[] };
    for (const x of step.filled) state[x] = FILLED;
    for (const x of step.clear) state[x] = CLEAR;
    found = [];
  }
}

/** The value `share` of the players stay within, from a list of counts. */
export function within(counts: number[], share: number): number {
  const sorted = counts.slice().sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(share * sorted.length) - 1)] ?? 0;
}

/**
 * The overlaps three players in four finish within, or null when overlaps cannot finish the board. Stops early and
 * returns null once more than `most` is certain (a quarter of the players already over it), to keep the maker fast.
 */
export function typicalOverlaps(
  clues: readonly number[],
  width: number,
  neighborhoods: Neighborhoods,
  most: TypicalOverlaps = { touching: Infinity, gap: Infinity },
  players = PLAYERS,
): TypicalOverlaps | null {
  const pairs = cluePairs(clues, width);
  const random = mulberry32(fnv1a(clues.map((clue) => (clue < 0 ? '.' : String(clue))).join('')));
  const touching: number[] = [];
  const gap: number[] = [];
  const allowedOver = players - Math.ceil(PLAYER_SHARE * players);
  let over = 0;
  for (let player = 0; player < players; player += 1) {
    const result = playOnce(clues, neighborhoods, pairs, random);
    if (!result) return null;
    touching.push(result.touching);
    gap.push(result.gap);
    if (result.touching > most.touching || result.gap > most.gap) {
      over += 1;
      if (over > allowedOver) return null;
    }
  }
  return { touching: within(touching, PLAYER_SHARE), gap: within(gap, PLAYER_SHARE) };
}
