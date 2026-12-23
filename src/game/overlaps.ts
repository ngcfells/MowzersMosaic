import { carefulOverlaps } from './careful';
import { makeBoardFromSeedText, seedWords } from './mosaic-maker';
import { sfc32, shuffle } from './random';
import { buildNeighborhoods, FILLED, UNKNOWN, type Neighborhoods } from './solver';
import type { TypicalOverlaps } from './typical';

/**
 * Overlap boards: boards that plain one-clue counting cannot finish, but a person can, by comparing two
 * neighbouring clues.
 *
 * - A touching overlap compares two clues whose centres are next to each other (distance 1).
 * - A gap overlap compares two clues with one square between them (distance 2).
 *
 * Two clues A and B, with the squares they share still unknown: if A still needs k more filled squares than B,
 * and A has exactly k unknown squares of its own (that B does not touch), then all of A's own squares are filled
 * and all of B's own squares are clear. The same holds with A and B swapped. Every step is sound, so a board that
 * these steps finish has exactly one answer.
 *
 * `makeOverlapBoard` builds a board for one recipe from a seed: it starts from the maker's smallest counting board and
 * hides more clues while ordinary players can still finish it. The Daily never uses any of this.
 */

export type OverlapLevel = 'thoughtful' | 'challenging' | 'extreme' | 'insane';
export const OVERLAP_LEVELS: readonly OverlapLevel[] = ['thoughtful', 'challenging', 'extreme', 'insane'];

/**
 * How an overlap board is made. A seed names its recipe, so a recipe never changes: a new rule gets a new recipe.
 * These are difficulty benchmark 4's (docs/difficulty-benchmark-4.md).
 */
export type OverlapRecipe = 'glide' | 'hike' | 'jolt' | 'knot';

/**
 * What a board of each recipe takes: 15 players in 16 finish within `high` touching and `gap` gap overlaps, and at
 * least half need `low` touching and `gap` gap overlaps (careful.ts).
 */
export const CAREFUL_RANGES: Record<OverlapRecipe, { low: number; high: number; gap: number }> = {
  glide: { low: 1, high: 2, gap: 0 },
  hike: { low: 3, high: 4, gap: 0 },
  jolt: { low: 3, high: 6, gap: 1 },
  knot: { low: 3, high: 10, gap: 2 },
};

export const LEVEL_RECIPES: Record<OverlapLevel, OverlapRecipe> = {
  thoughtful: 'glide',
  challenging: 'hike',
  extreme: 'jolt',
  insane: 'knot',
};

/** The level a recipe's boards are named for, for boards rebuilt from a seed. */
export const RECIPE_LEVELS: Record<OverlapRecipe, OverlapLevel> = {
  glide: 'thoughtful',
  hike: 'challenging',
  jolt: 'extreme',
  knot: 'insane',
};

/**
 * Boards with fewer squares than Small (6x10) seldom have room for gap overlaps and three touching ones as well, so
 * there the recipes with a gap take any number of touching overlaps up to `high`.
 */
const ROOM_FOR_BOTH = 60;

function chebyshev(a: number, b: number, width: number): number {
  return Math.max(
    Math.abs(Math.floor(a / width) - Math.floor(b / width)),
    Math.abs((a % width) - (b % width)),
  );
}

export interface OverlapStep {
  /** The two clues compared, as square numbers (a is the one with the own squares to fill). */
  clueA: number;
  clueB: number;
  /** 1 for neighbouring clues, 2 for clues one square apart. */
  tier: 1 | 2;
  /** Squares the comparison proves filled and clear, in board order. */
  filled: number[];
  clear: number[];
  /** The unknown squares both clues touch. */
  shared: number[];
  /** How many more filled squares clue A needs than clue B. */
  difference: number;
}

/**
 * The comparison of one pair of clues, or null when it proves nothing. `state` holds UNKNOWN, CLEAR or FILLED
 * for every square.
 */
export function compareClues(
  clues: readonly number[],
  neighborhoods: Neighborhoods,
  state: Int8Array,
  a: number,
  b: number,
  tier: 1 | 2,
): OverlapStep | null {
  const areaA = neighborhoods[a] ?? [];
  const areaB = neighborhoods[b] ?? [];
  const openA = areaA.filter((x) => state[x] === UNKNOWN);
  const openB = areaB.filter((x) => state[x] === UNKNOWN);
  const inB = new Set(openB);
  const inA = new Set(openA);
  const shared = openA.filter((x) => inB.has(x));
  if (shared.length === 0) return null;
  const ownA = openA.filter((x) => !inB.has(x));
  const ownB = openB.filter((x) => !inA.has(x));
  if (ownA.length + ownB.length === 0) return null;
  const filledA = areaA.filter((x) => state[x] === FILLED).length;
  const filledB = areaB.filter((x) => state[x] === FILLED).length;
  const difference = (clues[a] ?? 0) - filledA - ((clues[b] ?? 0) - filledB);
  const sorted = (cells: number[]): number[] => cells.slice().sort((x, y) => x - y);
  if (difference === ownA.length) {
    return { clueA: a, clueB: b, tier, filled: sorted(ownA), clear: sorted(ownB), shared: sorted(shared), difference };
  }
  if (-difference === ownB.length) {
    return { clueA: b, clueB: a, tier, filled: sorted(ownB), clear: sorted(ownA), shared: sorted(shared), difference: -difference };
  }
  return null;
}

/**
 * The first overlap a person could use on the current marks: Tier 1 pairs first, then Tier 2, scanning the
 * board in reading order. Used by hints. Squares marked wrongly can make it return a false step, so callers
 * check the marks first.
 */
export function findOverlapStep(
  clues: readonly number[],
  width: number,
  height: number,
  state: Int8Array,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): OverlapStep | null {
  const total = width * height;
  const active: number[] = [];
  for (let index = 0; index < total; index += 1) {
    if ((clues[index] ?? -1) < 0) continue;
    if ((neighborhoods[index] ?? []).some((x) => state[x] === UNKNOWN)) active.push(index);
  }
  for (const tier of [1, 2] as const) {
    for (let i = 0; i < active.length; i += 1) {
      for (let j = i + 1; j < active.length; j += 1) {
        const a = active[i] as number;
        const b = active[j] as number;
        if (chebyshev(a, b, width) !== tier) continue;
        const step = compareClues(clues, neighborhoods, state, a, b, tier);
        if (step) return step;
      }
    }
  }
  return null;
}

export interface OverlapBoard {
  width: number;
  height: number;
  clues: number[];
  filled: number[];
  clueCount: number;
}

/** The fewest touching overlaps at least half the players must need, at this size. */
export function fewestCarefulTouching(recipe: OverlapRecipe, width: number, height: number): number {
  const { low, gap } = CAREFUL_RANGES[recipe];
  return gap > 0 && width * height < ROOM_FOR_BOTH ? 0 : low;
}

/**
 * Build one overlap board for a recipe from a seed text, or return null when this seed does not give one. The result
 * depends only on the seed, the recipe and the size, so a replay gives the same board.
 *
 * Clues are hidden in a shuffled order while 15 players in 16 stay inside the recipe's ceiling, the gap overlaps first.
 * It keeps hiding after the ceiling is reached, so most players get the chance to reach the floor, and refuses the
 * board unless at least half of them need the fewest touching overlaps and the recipe's gap overlaps.
 */
export function makeOverlapBoard(
  seedText: string,
  recipe: OverlapRecipe,
  width: number,
  height: number,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): OverlapBoard | null {
  const { high, gap } = CAREFUL_RANGES[recipe];
  const fewest = fewestCarefulTouching(recipe, width, height);
  const base = makeBoardFromSeedText(seedText, { width, height, aggressive: true }, neighborhoods);
  const [a, b, c, d] = seedWords(seedText);
  const random = sfc32(a ^ 0x7c3e9d15, b, c, d);
  const clues = base.clues.slice();
  let ceiling: TypicalOverlaps = { touching: 0, gap: 0 };
  let floor: TypicalOverlaps = { touching: 0, gap: 0 };
  const hide = (index: number, wanted: (now: TypicalOverlaps) => boolean): void => {
    const old = clues[index] as number;
    clues[index] = -1;
    const now = carefulOverlaps(clues, width, neighborhoods, { touching: high, gap });
    if (now && wanted(now.ceiling)) {
      ceiling = now.ceiling;
      floor = now.floor;
    } else clues[index] = old;
  };
  const order = shuffle(clues.flatMap((clue, at) => (clue >= 0 ? [at] : [])), random);
  for (const index of order) {
    if (ceiling.gap === gap) break;
    hide(index, (now) => now.gap > ceiling.gap);
  }
  for (const index of order) {
    if ((clues[index] as number) >= 0) hide(index, (now) => now.gap === gap || gap === 0);
  }
  if (ceiling.gap !== gap || ceiling.touching < fewest) return null;
  if (floor.touching < fewest || floor.gap < gap) return null;
  return { width, height, clues, filled: base.filled, clueCount: clues.filter((clue) => clue >= 0).length };
}
