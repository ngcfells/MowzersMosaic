import { makeBoardFromSeedText, seedWords } from './mosaic-maker';
import { neededOverlaps, type NeededOverlaps } from './needed';
import { carefulOverlaps } from './careful';
import { typicalOverlaps, type TypicalOverlaps } from './typical';
import { sfc32, shuffle, type Random } from './random';
import { buildNeighborhoods, CLEAR, FILLED, UNKNOWN, type Neighborhoods } from './solver';

/**
 * Overlap boards: boards that plain one-clue counting cannot finish, but a person can, by comparing two
 * neighbouring clues.
 *
 * - A Tier 1 overlap compares two clues whose centres are next to each other (distance 1).
 * - A Tier 2 overlap compares two clues with one square between them (distance 2).
 *
 * Two clues A and B, with the squares they share still unknown: if A still needs k more filled squares than B,
 * and A has exactly k unknown squares of its own (that B does not touch), then all of A's own squares are filled
 * and all of B's own squares are clear. The same holds with A and B swapped. Every step is sound, so a board that
 * these steps finish has exactly one answer.
 *
 * `auditBoard` is the Human Mimic audit (three scan habits, Simple, Tier 1 and Tier 2 actions). `makeOverlapBoard`
 * builds a board for one recipe from a seed: it starts from the maker's smallest counting board and hides more
 * clues while the overlap steps still finish it. The Daily never uses any of this.
 */

/**
 * How an overlap board is made. A recipe never changes, because a seed names its recipe and must rebuild the same
 * board for good. Which level a recipe belongs to can change (see LEVEL_RECIPES).
 *
 * - light: 1 to 3 Tier 1 overlaps in every cycle, no Tier 2.
 * - steady: more Tier 1 overlaps, or a few with one or two Tier 2 (the audit's Challenging rank).
 * - heavy: many overlaps (the audit's Extreme rank).
 * - gap: 1 to 2 Tier 2 overlaps in every cycle.
 *
 * The newer recipes go by the fewest overlaps the board can be finished with (see NEEDED_RANGES).
 */
export type AuditRecipe = 'light' | 'steady' | 'heavy' | 'gap';
export type NeededRecipe = 'near' | 'chain' | 'bridge' | 'span';
/** Benchmark 3's recipes: graded by ordinary players (typical.ts), not by the cleverest solve. */
export type TypicalRecipe = 'ease' | 'climb' | 'stride' | 'summit';
/** Benchmark 4's recipes: the same players and ranges, 15 in 16 within the ceiling and half at the floor (careful.ts). */
export type CarefulRecipe = 'glide' | 'hike' | 'jolt' | 'knot';
export type OverlapRecipe = AuditRecipe | NeededRecipe | TypicalRecipe | CarefulRecipe;

/**
 * The overlaps three players in four finish a board of each benchmark 3 recipe within: touching from `low` to `high`,
 * and exactly `gap` gap overlaps.
 */
export const TYPICAL_RANGES: Record<TypicalRecipe, { low: number; high: number; gap: number }> = {
  ease: { low: 1, high: 2, gap: 0 },
  climb: { low: 3, high: 4, gap: 0 },
  stride: { low: 3, high: 6, gap: 1 },
  summit: { low: 3, high: 10, gap: 2 },
};

/**
 * Benchmark 4's ranges, the same numbers as benchmark 3's: 15 players in 16 finish within `high` touching and `gap` gap
 * overlaps, and at least half need `low` touching and `gap` gap overlaps.
 */
export const CAREFUL_RANGES: Record<CarefulRecipe, { low: number; high: number; gap: number }> = {
  glide: { low: 1, high: 2, gap: 0 },
  hike: { low: 3, high: 4, gap: 0 },
  jolt: { low: 3, high: 6, gap: 1 },
  knot: { low: 3, high: 10, gap: 2 },
};

/** The overlaps a board of each newer recipe needs: touching from `low` to `high`, and exactly `gap` gap overlaps. */
export const NEEDED_RANGES: Record<NeededRecipe, { low: number; high: number; gap: number }> = {
  near: { low: 1, high: 2, gap: 0 },
  chain: { low: 3, high: 4, gap: 0 },
  bridge: { low: 3, high: 6, gap: 1 },
  span: { low: 3, high: 10, gap: 2 },
};

/**
 * Boards with fewer squares than Small (6x10) seldom have room for gap overlaps and three touching ones as well, so
 * there the recipes with a gap take any number of touching overlaps up to `high`.
 */
const ROOM_FOR_BOTH = 60;

/** The fewest touching overlaps a board of this recipe and size must need. */
export function fewestTouching(recipe: NeededRecipe, width: number, height: number): number {
  const { low, gap } = NEEDED_RANGES[recipe];
  return gap > 0 && width * height < ROOM_FOR_BOTH ? 0 : low;
}

export type OverlapLevel = 'thoughtful' | 'challenging' | 'extreme' | 'insane';
export const OVERLAP_LEVELS: readonly OverlapLevel[] = ['thoughtful', 'challenging', 'extreme', 'insane'];

/**
 * The recipe each level uses (benchmark 4, 2026-12-21). Benchmark 3 used ease, climb, stride and summit; benchmark 2
 * near, chain, bridge and span.
 */
export const LEVEL_RECIPES: Record<OverlapLevel, OverlapRecipe> = {
  thoughtful: 'glide',
  challenging: 'hike',
  extreme: 'jolt',
  insane: 'knot',
};

/** The level a recipe's boards are named for, for boards rebuilt from a seed. */
export const RECIPE_LEVELS: Record<OverlapRecipe, OverlapLevel> = {
  light: 'thoughtful',
  steady: 'challenging',
  heavy: 'extreme',
  gap: 'insane',
  near: 'thoughtful',
  chain: 'challenging',
  bridge: 'extreme',
  span: 'insane',
  ease: 'thoughtful',
  climb: 'challenging',
  stride: 'extreme',
  summit: 'insane',
  glide: 'thoughtful',
  hike: 'challenging',
  jolt: 'extreme',
  knot: 'insane',
};

/** The audit's own rank names. They come from its spec and are not the levels players see. */
export type AuditRank = 'Relaxing' | 'Thoughtful' | 'Challenging' | 'Extreme';

/** How many clues the frontier scan looks at before it looks for overlaps (the owner set 12; the spec said 8). */
export const FRONTIER_CAP = 12;

export interface CycleResult {
  solved: boolean;
  resolved: number;
  simple: number;
  t1: number;
  t2: number;
}

export interface BoardAudit {
  cycles: { A: CycleResult; B: CycleResult; C: CycleResult };
  sum: { simple: number; t1: number; t2: number };
  anyStall: boolean;
  rank: AuditRank;
}

type Order = 'TLBR' | 'BRTL' | 'MID';

function buildRanks(width: number, height: number): Record<Order, Int32Array> {
  const total = width * height;
  const make = (key: (row: number, column: number) => number[]): Int32Array => {
    const cells = Array.from({ length: total }, (_, index) => index);
    cells.sort((a, b) => {
      const ka = key(Math.floor(a / width), a % width);
      const kb = key(Math.floor(b / width), b % width);
      for (let n = 0; n < ka.length; n += 1) {
        const d = (ka[n] ?? 0) - (kb[n] ?? 0);
        if (d !== 0) return d;
      }
      return 0;
    });
    const rank = new Int32Array(total);
    cells.forEach((cell, position) => {
      rank[cell] = position;
    });
    return rank;
  };
  const middle = (height - 1) / 2;
  return {
    TLBR: make((r, c) => [r, c]),
    BRTL: make((r, c) => [-r, -c]),
    MID: make((r, c) => [Math.abs(r - middle), r, c]),
  };
}

const CYCLE_ORDERS: Record<'A' | 'B' | 'C', Order[]> = {
  A: ['TLBR', 'BRTL'],
  B: ['BRTL', 'TLBR'],
  C: ['TLBR', 'BRTL', 'MID'],
};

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

/* ------------------------------------------------------------------------------------------------ */
/* The audit                                                                                          */
/* ------------------------------------------------------------------------------------------------ */

function runCycle(
  clues: readonly number[],
  solution: readonly number[],
  width: number,
  height: number,
  which: 'A' | 'B' | 'C',
  neighborhoods: Neighborhoods,
  ranks: Record<Order, Int32Array>,
): CycleResult {
  const total = width * height;
  const state = new Int8Array(total).fill(UNKNOWN);
  const clueCells: number[] = [];
  for (let i = 0; i < total; i += 1) if ((clues[i] ?? -1) >= 0) clueCells.push(i);
  const orders = CYCLE_ORDERS[which];
  let orderIndex = 0;
  const rank = (): Int32Array => ranks[orders[orderIndex % orders.length] as Order];
  const result: CycleResult = { solved: false, resolved: 0, simple: 0, t1: 0, t2: 0 };
  const pending = new Set<number>();

  const open = (c: number): number[] => (neighborhoods[c] ?? []).filter((x) => state[x] === UNKNOWN);
  const filledAround = (c: number): number => (neighborhoods[c] ?? []).filter((x) => state[x] === FILLED).length;

  const set = (cells: number[], value: 0 | 1): void => {
    for (const cell of cells) {
      if (state[cell] !== UNKNOWN) continue;
      if ((solution[cell] === 1 ? 1 : 0) !== value) throw new Error('Overlap step disagrees with the solution.');
      state[cell] = value;
      result.resolved += 1;
      for (const near of neighborhoods[cell] ?? []) if ((clues[near] ?? -1) >= 0) pending.add(near);
    }
  };

  const simpleOf = (c: number): { cells: number[]; value: 0 | 1 } | null => {
    const unknown = open(c);
    if (unknown.length === 0) return null;
    const need = (clues[c] ?? 0) - filledAround(c);
    if (need === 0) return { cells: unknown, value: 0 };
    if (need === unknown.length) return { cells: unknown, value: 1 };
    return null;
  };

  const byRank = (list: number[]): number[] => {
    const r = rank();
    return list.slice().sort((a, b) => (r[a] ?? 0) - (r[b] ?? 0));
  };
  const activeClues = (): number[] => clueCells.filter((c) => open(c).length > 0);
  const frontier = (): number[] =>
    byRank(activeClues().filter((c) => (neighborhoods[c] ?? []).some((x) => state[x] !== UNKNOWN)));

  const ripple = (): void => {
    for (;;) {
      const candidates = byRank([...pending]);
      pending.clear();
      let acted = false;
      for (let i = 0; i < candidates.length; i += 1) {
        const c = candidates[i] as number;
        const s = simpleOf(c);
        if (!s) continue;
        for (let j = i + 1; j < candidates.length; j += 1) pending.add(candidates[j] as number);
        set(s.cells, s.value);
        result.simple += 1;
        acted = true;
        break;
      }
      if (!acted) return;
    }
  };

  const overlap = (fr: number[], tier: 1 | 2): boolean => {
    for (let i = 0; i < fr.length; i += 1) {
      for (let j = i + 1; j < fr.length; j += 1) {
        const a = fr[i] as number;
        const b = fr[j] as number;
        if (chebyshev(a, b, width) !== tier) continue;
        const step = compareClues(clues, neighborhoods, state, a, b, tier);
        if (!step) continue;
        set(step.filled, 1);
        set(step.clear, 0);
        return true;
      }
    }
    return false;
  };

  for (const c of byRank(clueCells)) {
    if ((neighborhoods[c] ?? []).some((x) => state[x] !== UNKNOWN)) continue;
    const s = simpleOf(c);
    if (!s) continue;
    set(s.cells, s.value);
    result.simple += 1;
    ripple();
  }

  while (result.resolved < total) {
    const fr = frontier();
    let did = false;
    for (const c of fr.slice(0, FRONTIER_CAP)) {
      const s = simpleOf(c);
      if (!s) continue;
      set(s.cells, s.value);
      result.simple += 1;
      did = true;
      break;
    }
    if (did) {
      ripple();
      continue;
    }
    if (overlap(fr, 1)) {
      result.t1 += 1;
      ripple();
      continue;
    }
    if (overlap(fr, 2)) {
      result.t2 += 1;
      ripple();
      continue;
    }
    orderIndex += 1;
    for (const c of byRank(activeClues())) {
      const s = simpleOf(c);
      if (!s) continue;
      set(s.cells, s.value);
      result.simple += 1;
      did = true;
      break;
    }
    if (!did) break;
    ripple();
  }
  result.solved = result.resolved === total;
  return result;
}

/** Rank from the three-cycle sums (an average of 0.3 is a sum of 1, and so on). */
export function rankFromSums(t1: number, t2: number, anyStall: boolean): AuditRank {
  if (anyStall || t1 >= 17 || t2 >= 5) return 'Extreme';
  if (t1 === 0 && t2 === 0) return 'Relaxing';
  if (t1 <= 10 && t2 <= 1) return 'Thoughtful';
  return 'Challenging';
}

export function auditBoard(
  clues: readonly number[],
  solution: readonly number[],
  width: number,
  height: number,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): BoardAudit {
  const ranks = buildRanks(width, height);
  const A = runCycle(clues, solution, width, height, 'A', neighborhoods, ranks);
  const B = runCycle(clues, solution, width, height, 'B', neighborhoods, ranks);
  const C = runCycle(clues, solution, width, height, 'C', neighborhoods, ranks);
  const sum = { simple: A.simple + B.simple + C.simple, t1: A.t1 + B.t1 + C.t1, t2: A.t2 + B.t2 + C.t2 };
  const anyStall = !(A.solved && B.solved && C.solved);
  return { cycles: { A, B, C }, sum, anyStall, rank: rankFromSums(sum.t1, sum.t2, anyStall) };
}

/* ------------------------------------------------------------------------------------------------ */
/* The maker                                                                                          */
/* ------------------------------------------------------------------------------------------------ */

interface Closure {
  solved: boolean;
  t1: number;
  t2: number;
  simpleOnly: boolean;
}

/**
 * Finish a board with Simple steps, then Tier 1, then Tier 2, repeating. Stops early when a tier's budget runs
 * out. The solution is only used to catch a wrong step.
 */
function closure(
  clues: readonly number[],
  solution: readonly number[],
  width: number,
  height: number,
  neighborhoods: Neighborhoods,
  cap1: number,
  cap2: number,
): Closure {
  const total = width * height;
  const state = new Int8Array(total).fill(UNKNOWN);
  let resolved = 0;
  let t1 = 0;
  let t2 = 0;
  const put = (cells: number[], value: 0 | 1): void => {
    for (const cell of cells) {
      if (state[cell] !== UNKNOWN) continue;
      if ((solution[cell] === 1 ? 1 : 0) !== value) throw new Error('Overlap step disagrees with the solution.');
      state[cell] = value === 1 ? FILLED : CLEAR;
      resolved += 1;
    }
  };
  const clueCells: number[] = [];
  for (let i = 0; i < total; i += 1) if ((clues[i] ?? -1) >= 0) clueCells.push(i);
  const simple = (): void => {
    let changed = true;
    while (changed) {
      changed = false;
      for (const c of clueCells) {
        const area = neighborhoods[c] ?? [];
        let filled = 0;
        const unknown: number[] = [];
        for (const x of area) {
          if (state[x] === FILLED) filled += 1;
          else if (state[x] === UNKNOWN) unknown.push(x);
        }
        if (unknown.length === 0) continue;
        const need = (clues[c] ?? 0) - filled;
        if (need === 0) {
          put(unknown, 0);
          changed = true;
        } else if (need === unknown.length) {
          put(unknown, 1);
          changed = true;
        }
      }
    }
  };
  const tryOverlap = (frontier: number[], tier: 1 | 2): boolean => {
    for (let i = 0; i < frontier.length; i += 1) {
      for (let j = i + 1; j < frontier.length; j += 1) {
        const a = frontier[i] as number;
        const b = frontier[j] as number;
        if (chebyshev(a, b, width) !== tier) continue;
        const step = compareClues(clues, neighborhoods, state, a, b, tier);
        if (!step) continue;
        put(step.filled, 1);
        put(step.clear, 0);
        return true;
      }
    }
    return false;
  };
  simple();
  const simpleOnly = resolved === total;
  while (resolved < total) {
    const frontier = clueCells.filter((c) => {
      const area = neighborhoods[c] ?? [];
      return area.some((x) => state[x] === UNKNOWN) && area.some((x) => state[x] !== UNKNOWN);
    });
    if (tryOverlap(frontier, 1)) {
      t1 += 1;
      if (t1 > cap1) return { solved: false, t1, t2, simpleOnly: false };
    } else if (tryOverlap(frontier, 2)) {
      t2 += 1;
      if (t2 > cap2) return { solved: false, t1, t2, simpleOnly: false };
    } else break;
    simple();
  }
  return { solved: resolved === total, t1, t2, simpleOnly };
}

interface Plan {
  tgt1: number;
  cap1: number;
  tgt2: number;
  cap2: number;
}

const between = (random: Random, low: number, high: number): number =>
  low + Math.floor(random() * (high - low + 1));

/** Overlap budgets drawn for one board of a recipe. */
function planFor(recipe: AuditRecipe, random: Random): Plan {
  const second = random() < 0.5;
  switch (recipe) {
    case 'light': {
      const t = between(random, 1, 3);
      return { tgt1: t, cap1: t, tgt2: 0, cap2: 0 };
    }
    case 'steady': {
      if (!second) {
        const t = between(random, 4, 6);
        return { tgt1: t, cap1: t, tgt2: 0, cap2: 0 };
      }
      const t2 = between(random, 1, 2);
      return { tgt1: 0, cap1: 5, tgt2: t2, cap2: t2 };
    }
    case 'heavy': {
      if (!second) {
        const t = between(random, 7, 13);
        return { tgt1: t, cap1: t, tgt2: 0, cap2: 0 };
      }
      const t2 = between(random, 3, 5);
      return { tgt1: 0, cap1: 8, tgt2: t2, cap2: t2 };
    }
    case 'gap': {
      const t2 = between(random, 1, 2);
      return { tgt1: 0, cap1: 8, tgt2: t2, cap2: t2 };
    }
  }
}

/** Does the audit accept this board for this recipe? Returns why not, or null when it fits. */
export function auditMisses(recipe: AuditRecipe, audit: BoardAudit): string | null {
  if (audit.anyStall) return 'the audit stalled';
  const cycles = [audit.cycles.A, audit.cycles.B, audit.cycles.C];
  switch (recipe) {
    case 'light':
      return cycles.every((c) => c.t1 >= 1 && c.t1 <= 3 && c.t2 === 0) ? null : 'a cycle is outside 1 to 3 Tier 1 overlaps';
    case 'steady':
      return audit.rank === 'Challenging' ? null : `the audit ranks it ${audit.rank}`;
    case 'heavy':
      return audit.rank === 'Extreme' ? null : `the audit ranks it ${audit.rank}`;
    case 'gap':
      return cycles.every((c) => c.t2 >= 1 && c.t2 <= 2) ? null : 'a cycle is outside 1 to 2 Tier 2 overlaps';
  }
}

export interface OverlapBoard {
  width: number;
  height: number;
  clues: number[];
  filled: number[];
  clueCount: number;
}

/**
 * A board for one of the newer recipes: hide clues in a shuffled order while the board stays inside the recipe's
 * range, until it needs the most touching overlaps the range allows or no clue is left to try. The gap overlaps come
 * first, because a board that has used up its touching overlaps seldom has room for one.
 */
function makeNeededBoard(
  seedText: string,
  recipe: NeededRecipe,
  width: number,
  height: number,
  neighborhoods: Neighborhoods,
): OverlapBoard | null {
  const { high, gap } = NEEDED_RANGES[recipe];
  const base = makeBoardFromSeedText(seedText, { width, height, aggressive: true }, neighborhoods);
  const [a, b, c, d] = seedWords(seedText);
  const random = sfc32(a ^ 0x2f6b3a91, b, c, d);
  const clues = base.clues.slice();
  let needed: NeededOverlaps = { gap: 0, touching: 0 };
  const hide = (index: number, wanted: (now: NeededOverlaps) => boolean): void => {
    const old = clues[index] as number;
    clues[index] = -1;
    const now = neededOverlaps(clues, base.filled, width, neighborhoods, { gap, touching: high });
    if (now && wanted(now)) needed = now;
    else clues[index] = old;
  };
  const order = shuffle(clues.flatMap((clue, at) => (clue >= 0 ? [at] : [])), random);
  for (const index of order) {
    if (needed.gap === gap) break;
    hide(index, (now) => now.gap > needed.gap);
  }
  for (const index of order) {
    if (needed.gap === gap && needed.touching === high) break;
    if ((clues[index] as number) >= 0) hide(index, () => true);
  }
  if (needed.gap !== gap || needed.touching < fewestTouching(recipe, width, height)) return null;
  return { width, height, clues, filled: base.filled, clueCount: clues.filter((clue) => clue >= 0).length };
}

const isNeededRecipe = (recipe: OverlapRecipe): recipe is NeededRecipe => recipe in NEEDED_RANGES;
const isTypicalRecipe = (recipe: OverlapRecipe): recipe is TypicalRecipe => recipe in TYPICAL_RANGES;
const isCarefulRecipe = (recipe: OverlapRecipe): recipe is CarefulRecipe => recipe in CAREFUL_RANGES;

/** The fewest touching overlaps a benchmark 3 board must take three players in four. Small boards as fewestTouching. */
export function fewestTypicalTouching(recipe: TypicalRecipe, width: number, height: number): number {
  const { low, gap } = TYPICAL_RANGES[recipe];
  return gap > 0 && width * height < ROOM_FOR_BOTH ? 0 : low;
}

/**
 * A board for one of benchmark 3's recipes, built like makeNeededBoard but measured by ordinary players: hide clues
 * in a shuffled order while three players in four stay inside the recipe's range; the gap overlaps come first.
 */
function makeTypicalBoard(
  seedText: string,
  recipe: TypicalRecipe,
  width: number,
  height: number,
  neighborhoods: Neighborhoods,
): OverlapBoard | null {
  const { high, gap } = TYPICAL_RANGES[recipe];
  const base = makeBoardFromSeedText(seedText, { width, height, aggressive: true }, neighborhoods);
  const [a, b, c, d] = seedWords(seedText);
  const random = sfc32(a ^ 0x7c3e9d15, b, c, d);
  const clues = base.clues.slice();
  let typical: TypicalOverlaps = { touching: 0, gap: 0 };
  const hide = (index: number, wanted: (now: TypicalOverlaps) => boolean): void => {
    const old = clues[index] as number;
    clues[index] = -1;
    const now = typicalOverlaps(clues, width, neighborhoods, { touching: high, gap });
    if (now && wanted(now)) typical = now;
    else clues[index] = old;
  };
  const order = shuffle(clues.flatMap((clue, at) => (clue >= 0 ? [at] : [])), random);
  for (const index of order) {
    if (typical.gap === gap) break;
    hide(index, (now) => now.gap > typical.gap);
  }
  for (const index of order) {
    if (typical.gap === gap && typical.touching === high) break;
    if ((clues[index] as number) >= 0) hide(index, (now) => now.gap === gap || gap === 0);
  }
  if (typical.gap !== gap || typical.touching < fewestTypicalTouching(recipe, width, height)) return null;
  return { width, height, clues, filled: base.filled, clueCount: clues.filter((clue) => clue >= 0).length };
}

/** The fewest touching overlaps a benchmark 4 board must take. Small boards as fewestTouching. */
export function fewestCarefulTouching(recipe: CarefulRecipe, width: number, height: number): number {
  const { low, gap } = CAREFUL_RANGES[recipe];
  return gap > 0 && width * height < ROOM_FOR_BOTH ? 0 : low;
}

/**
 * A board for one of benchmark 4's recipes (docs/difficulty-benchmark-4.md). Hide clues in a shuffled order while 15
 * players in 16 stay inside the recipe's ceiling, the gap overlaps first. It keeps hiding after the ceiling is reached,
 * so most players get the chance to reach the floor, and refuses the board unless at least half of them need the
 * fewest touching overlaps and the recipe's gap overlaps.
 */
function makeCarefulBoard(
  seedText: string,
  recipe: CarefulRecipe,
  width: number,
  height: number,
  neighborhoods: Neighborhoods,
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

/**
 * Build one overlap board for a recipe from a seed text, or return null when this seed does not give one. The
 * result depends only on the seed, the recipe and the size, so a replay gives the same board.
 */
export function makeOverlapBoard(
  seedText: string,
  recipe: OverlapRecipe,
  width: number,
  height: number,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): OverlapBoard | null {
  if (isNeededRecipe(recipe)) return makeNeededBoard(seedText, recipe, width, height, neighborhoods);
  if (isTypicalRecipe(recipe)) return makeTypicalBoard(seedText, recipe, width, height, neighborhoods);
  if (isCarefulRecipe(recipe)) return makeCarefulBoard(seedText, recipe, width, height, neighborhoods);
  const base = makeBoardFromSeedText(seedText, { width, height, aggressive: true }, neighborhoods);
  const solution = base.filled;
  const [a, b, c, d] = seedWords(seedText);
  // A separate random stream for the extra hiding, so the maker's own stream is untouched.
  const random = sfc32(a ^ 0x5bd1e995, b, c, d);
  const plan = planFor(recipe, random);
  const clues = base.clues.slice();
  const visibleClues = (): number[] => clues.map((v, index) => (v >= 0 ? index : -1)).filter((index) => index >= 0);

  try {
    if (recipe === 'gap') {
      let current: Closure = { solved: true, t1: 0, t2: 0, simpleOnly: true };
      for (let round = 0; round < 60 && current.t2 < plan.tgt2; round += 1) {
        let best: { index: number; closure: Closure } | null = null;
        let neutral: { index: number; closure: Closure } | null = null;
        for (const index of shuffle(visibleClues(), random)) {
          const old = clues[index] as number;
          clues[index] = -1;
          const result = closure(clues, solution, width, height, neighborhoods, plan.cap1, plan.cap2);
          clues[index] = old;
          if (!result.solved) continue;
          if (
            result.t2 > current.t2 &&
            (!best || result.t2 > best.closure.t2 || (result.t2 === best.closure.t2 && result.t1 < best.closure.t1))
          ) {
            best = { index, closure: result };
          } else if (result.t2 === current.t2 && !neutral) {
            neutral = { index, closure: result };
          }
        }
        const pick = best ?? neutral;
        if (!pick) break;
        clues[pick.index] = -1;
        current = pick.closure;
      }
      if (current.t2 === 0) return null;
    } else {
      let reached = 0;
      for (const index of shuffle(visibleClues(), random)) {
        const old = clues[index] as number;
        clues[index] = -1;
        const result = closure(clues, solution, width, height, neighborhoods, plan.cap1, plan.cap2);
        if (result.solved) {
          reached = result.t1 + result.t2;
          if (result.t1 >= plan.tgt1 && result.t2 >= plan.tgt2 && (plan.tgt1 > 0 || plan.tgt2 > 0)) break;
        } else {
          clues[index] = old;
        }
      }
      if (reached === 0) return null;
    }
    // The closure already proves the answer is unique and finishable. The audit is the gate for the recipe.
    const audit = auditBoard(clues, solution, width, height, neighborhoods);
    if (auditMisses(recipe, audit)) return null;
    return {
      width,
      height,
      clues,
      filled: solution,
      clueCount: clues.filter((v) => v >= 0).length,
    };
  } catch {
    // A step that disagrees with the solution would be a bug; never hand such a board out.
    return null;
  }
}
