import { fnv1a } from './hash';
import { mulberry32 } from './random';
import type { Neighborhoods } from './solver';
import { PLAYERS, playOnce, type TypicalOverlaps } from './typical';

/**
 * Difficulty benchmark 4 (owner, 2026-12-21, docs/difficulty-benchmark-4.md). The same 16 simulated ordinary players as
 * benchmark 3 (typical.ts, unchanged: its boards must rebuild), graded more strictly at both ends:
 *
 * - **Ceiling:** 15 players in 16 finish within the level's most overlaps (benchmark 3: 12 in 16), so few players meet
 *   a board harder than its level.
 * - **Floor:** at least half the players need the level's fewest overlaps, so few meet one easier than its level.
 *
 * The players' choices come from a stream seeded by the board itself, as in benchmark 3, so a board always measures the
 * same. Never change these numbers or this file: seeds of benchmark 4's recipes must keep rebuilding the same boards.
 */

/** The share of players the ceiling covers: 15 in 16. */
export const CEILING_SHARE = 15 / 16;
/** The share of players the floor speaks for: at least half need the level's fewest overlaps. */
export const FLOOR_SHARE = 0.5;

export interface CarefulOverlaps {
  /** What 15 players in 16 finish within, touching and gap apart. */
  ceiling: TypicalOverlaps;
  /** What half the players finish within: at least half need this many or more. */
  floor: TypicalOverlaps;
}

interface Pair {
  a: number;
  b: number;
  gap: boolean;
}

/** Touching pairs (next to each other) and gap pairs (one square between) of shown clues, as in typical.ts. */
function cluePairs(clues: readonly number[], width: number): Pair[] {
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

/** The count `share` of the players stay within, from a list of counts. */
function within(counts: number[], share: number): number {
  const sorted = counts.slice().sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(share * sorted.length) - 1)] ?? 0;
}

/**
 * How the 16 players get on with a board: what 15 in 16 finish within, and what half finish within. Null when overlaps
 * cannot finish the board, or (stopping early) when more than one player in 16 needs more than `most`.
 */
export function carefulOverlaps(
  clues: readonly number[],
  width: number,
  neighborhoods: Neighborhoods,
  most: TypicalOverlaps = { touching: Infinity, gap: Infinity },
): CarefulOverlaps | null {
  const pairs = cluePairs(clues, width);
  const random = mulberry32(fnv1a(clues.map((clue) => (clue < 0 ? '.' : String(clue))).join('')));
  const touching: number[] = [];
  const gap: number[] = [];
  const allowedOver = PLAYERS - Math.ceil(CEILING_SHARE * PLAYERS);
  let over = 0;
  for (let player = 0; player < PLAYERS; player += 1) {
    const result = playOnce(clues, neighborhoods, pairs, random);
    if (!result) return null;
    touching.push(result.touching);
    gap.push(result.gap);
    if (result.touching > most.touching || result.gap > most.gap) {
      over += 1;
      if (over > allowedOver) return null;
    }
  }
  return {
    ceiling: { touching: within(touching, CEILING_SHARE), gap: within(gap, CEILING_SHARE) },
    floor: { touching: within(touching, FLOOR_SHARE), gap: within(gap, FLOOR_SHARE) },
  };
}
