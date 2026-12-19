import { measureDepth, type DepthReport } from './depth';
// The isolated Extreme generator is no longer called (see methodForLevel).
// import { generateExtremePuzzle } from './extreme-generator';
import { makeBoardFromSeedText, seedFromText } from './mosaic-maker';
import {
  LEVEL_RECIPES,
  makeOverlapBoard,
  OVERLAP_LEVELS,
  RECIPE_LEVELS,
  type OverlapLevel,
  type OverlapRecipe,
} from './overlaps';
import { buildNeighborhoods, countSolutions, type Neighborhoods } from './solver';
import {
  TAF_BOARD,
  TAF_LEVEL_NAMES,
  timeBudgetFor,
  type TafLevel,
} from './taf-levels';
import {
  formatSeed,
  nextSeedText,
  parseSeedText,
  randomSeedText,
  seedTextFromNumber,
} from './seeds';
import { clampBoardSize, presetIdForSize, type Puzzle } from './types';

/**
 * The levels. Relaxing and Thoughtful are counting boards, told apart by their
 * measured step mix, not by their clue count. Challenging and up are overlap
 * boards. All of them start from the hexadecimal Mosaic maker. User-facing level choices go through generateTafBoard below.
 */
export { TAF_LEVELS, TAF_LEVEL_NAMES, isTafLevel, type TafLevel } from './taf-levels';

/**
 * One level's band of one-step squares, as a percent of the board's cells.
 * The share is measured by depth.ts and adjusted for board size by
 * sizeAdjustedOneShare below.
 */
export interface LevelTarget {
  oneMin: number;
  oneMax: number;
}

/** The levels plain counting finishes. */
export type CountingLevel = Exclude<TafLevel, OverlapLevel>;

/**
 * The bands of the counting levels, as slices of the one-step share of the
 * hexadecimal Mosaic maker: the share of squares that fall to one clue alone.
 * On 10x16 boards it runs from 2.5% to 28.8%. Together the two bands hold
 * every counting board, so an old seed always has a name.
 */
export const LEVEL_TARGETS: Record<CountingLevel, LevelTarget> = {
  relaxing: { oneMin: 12.5, oneMax: 100 },
  thoughtful: { oneMin: 0, oneMax: 12.4 },
};

/**
 * What the search for a new Thoughtful board accepts: the harder part of its
 * band, so the board is clearly a step up from Relaxing.
 */
export const THOUGHTFUL_SEARCH: LevelTarget = { oneMin: 0, oneMax: 8 };

/** The smallest share a small board can have is brought down to this, on the 10x16 scale. */
const SMALL_BOARD_FLOOR = 4.4;

/**
 * The typical one-step share for a board of this size, in percent. Interior
 * zero clues give a flat share, and edge and corner clues add a share that
 * follows the perimeter. Fitted to counting boards from 5x5 to 30x30.
 */
function typicalOneShare(width: number, height: number): number {
  const total = width * height;
  return (285 + 53 * (width + height)) / total + 0.83;
}

const TAF_TYPICAL = typicalOneShare(TAF_BOARD.width, TAF_BOARD.height);

/**
 * Bring a board's one-step share onto the 10x16 scale, so the level bands mean
 * the same thing at every board size. A corner clue covers four cells, so a
 * small board has a smallest possible share of 400 / cells. That floor is
 * mapped well inside the Thoughtful band instead of leaving a small board
 * with no Thoughtful boards at all.
 */
function sizeAdjustedOneShare(report: DepthReport): number {
  const total = report.width * report.height;
  if (total <= 0) return 0;
  const floor = 400 / total;
  const scale = Math.min(
    TAF_TYPICAL / typicalOneShare(report.width, report.height),
    SMALL_BOARD_FLOOR / floor,
  );
  return Math.round((report.bandPercent[0] ?? 0) * scale * 10) / 10;
}

export interface MixCheck {
  fits: boolean;
  /** Why the mix was rejected, for reports and tests. */
  reason: string;
}

/** Does a measured mix sit inside a level's band? */
export function mixFitsLevel(report: DepthReport, target: LevelTarget): MixCheck {
  if (report.conflict) {
    return { fits: false, reason: 'the clues contradict each other' };
  }
  const one = sizeAdjustedOneShare(report);
  if (one < target.oneMin || one > target.oneMax) {
    return {
      fits: false,
      reason: `one-step share ${one}% outside ${target.oneMin}-${target.oneMax}%`,
    };
  }
  return { fits: true, reason: 'in band' };
}

/** The counting level whose band a mix sits in, or null when the clues contradict each other. */
export function levelForReport(report: DepthReport): CountingLevel | null {
  for (const level of ['relaxing', 'thoughtful'] as const) {
    if (mixFitsLevel(report, LEVEL_TARGETS[level]).fits) return level;
  }
  return null;
}

export {
  SEED_LENGTH,
  formatSeed,
  parseSeedText,
  nextSeedText,
  randomSeedText,
  type ParsedSeed,
} from './seeds';

export interface PremiumOptions {
  level: TafLevel;
  /** A 30 character seed, or text like "10x16#3a7f5c1d9b2e4f60a8c6d2e4f0b1c3". */
  seed?: number | string;
  width?: number;
  height?: number;
  /** How many seeds to try before the best board is returned. */
  maxAttempts?: number;
  /** Defaults to timeBudgetFor(width, height). */
  timeBudgetMs?: number;
}

export interface PremiumBoard {
  puzzle: Puzzle;
  level: TafLevel;
  seed: string;
  seedText: string;
  report: DepthReport;
  /** True when the mix is inside the level's band. */
  fits: boolean;
  /** The band the board's measured mix sits in, or null when it fits none. */
  measuredLevel: TafLevel | null;
  attempts: number;
  clueCount: number;
}

const MAX_ATTEMPTS = 200;

// The search budget lives in taf-levels.ts so the app can size its wait
// without loading the generator.
export { timeBudgetFor };

/** One board from one seed, with its measured mix. */
function boardFromSeed(
  seed: string,
  width: number,
  height: number,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): PremiumBoard | null {
  const board = makeBoardFromSeedText(seed, { width, height, aggressive: true }, neighborhoods);
  const report = measureDepth(board.clues, width, height, neighborhoods);
  // Plain counting already finishes every maker board, which proves it has one
  // answer; this check is a cheap guard that keeps that promise explicit.
  const unique = countSolutions(board.clues, width, height, { limit: 2, neighborhoods });
  if (unique.timedOut || unique.count !== 1) return null;
  const total = width * height;
  const puzzle: Puzzle = {
    width,
    height,
    clues: board.clues,
    solution: board.filled,
    seed: seedFromText(seed),
    // Named for its size: a 6x10 board is Small at any level.
    difficulty: presetIdForSize(width, height),
    clueRatio: board.clueCount / total,
    generatedAt: Date.now(),
  };
  const level = levelForReport(report);
  return {
    puzzle,
    level: level ?? 'thoughtful',
    measuredLevel: level,
    seed,
    seedText: formatSeed(width, height, seed),
    report,
    fits: level !== null,
    attempts: 1,
    clueCount: board.clueCount,
  };
}

/**
 * Make a hexadecimal board inside one measured band. Seeds are tried in order
 * until a board's mix is inside the band. Because each board is a plain function
 * of its seed, the seed that comes back rebuilds the same board. Player choices
 * go through generateTafBoard below.
 */
export function generatePremiumBoard(options: PremiumOptions): PremiumBoard {
  const width = clampBoardSize(options.width ?? 10);
  const height = clampBoardSize(options.height ?? 16);
  const given = typeof options.seed === 'string' ? parseSeedText(options.seed) : null;
  if (typeof options.seed === 'string' && given === null) {
    throw new Error(`Not a seed: ${options.seed}`);
  }
  // A number becomes seed text the same way the hexadecimal maker does it.
  let seed =
    given?.seed ??
    (typeof options.seed === 'number' ? seedTextFromNumber(options.seed) : randomSeedText());
  const target =
    options.level === 'relaxing'
      ? LEVEL_TARGETS.relaxing
      : options.level === 'thoughtful'
        ? THOUGHTFUL_SEARCH
        : HARDEST_COUNTING;
  const maxAttempts = Math.max(1, options.maxAttempts ?? MAX_ATTEMPTS);
  const budget = Math.max(
    400,
    typeof options.timeBudgetMs === 'number' && Number.isFinite(options.timeBudgetMs)
      ? options.timeBudgetMs
      : timeBudgetFor(width, height),
  );
  const startedAt = performance.now();
  const neighborhoods = buildNeighborhoods(width, height);
  let fallback: PremiumBoard | null = null;
  let fallbackDistance = Number.POSITIVE_INFINITY;

  // Challenging and up need overlaps: the overlap maker tries seeds until one gives a board the audit accepts.
  // Some small boards are rare, so this search is bounded by time, not by maxAttempts.
  if (isOverlapLevel(options.level)) {
    let trySeed = seed;
    for (let attempt = 1; attempt <= OVERLAP_MAX_ATTEMPTS; attempt += 1) {
      const board = overlapBoardFromSeed(trySeed, LEVEL_RECIPES[options.level], width, height, neighborhoods);
      if (board) return { ...board, attempts: attempt };
      trySeed = nextSeedText(trySeed);
      if (attempt > 8 && performance.now() - startedAt > budget) break;
    }
    // No overlap board in time: fall through to the band search below (a plain counting board, honestly named).
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    let board: PremiumBoard | null = null;
    try {
      board = boardFromSeed(seed, width, height, neighborhoods);
    } catch {
      // Some seeds make no counting board, mostly on very thin boards.
    }
    if (board) {
      // When no board fits in time, keep the one closest to the band.
      const distance = bandDistance(board.report, target);
      if (distance < fallbackDistance) {
        fallback = { ...board, attempts: attempt };
        fallbackDistance = distance;
      }
      // An overlap level that got here found no overlap board: a plain counting board never fits it.
      if (!isOverlapLevel(options.level) && mixFitsLevel(board.report, target).fits) {
        return { ...board, level: options.level, fits: true, attempts: attempt };
      }
    }
    seed = nextSeedText(seed);
    if (attempt > 8 && performance.now() - startedAt > budget) break;
  }

  if (!fallback) throw new Error('Could not make a premium board.');
  return { ...fallback, level: options.level, fits: false };
}

const OVERLAP_MAX_ATTEMPTS = 50_000;

/** What an overlap level falls back on when it runs out of time: the counting board with the fewest easy squares. */
const HARDEST_COUNTING: LevelTarget = { oneMin: 0, oneMax: 0 };

function isOverlapLevel(level: TafLevel): level is OverlapLevel {
  return (OVERLAP_LEVELS as readonly string[]).includes(level);
}

/** One overlap board from one seed, shaped like a band board. Null when the seed gives none for the recipe. */
function overlapBoardFromSeed(
  seed: string,
  recipe: OverlapRecipe,
  width: number,
  height: number,
  neighborhoods: Neighborhoods = buildNeighborhoods(width, height),
): PremiumBoard | null {
  let made;
  try {
    made = makeOverlapBoard(seed, recipe, width, height, neighborhoods);
  } catch {
    return null;
  }
  if (!made) return null;
  const report = measureDepth(made.clues, width, height, neighborhoods);
  const puzzle: Puzzle = {
    width,
    height,
    clues: made.clues,
    solution: made.filled,
    seed: seedFromText(seed),
    difficulty: presetIdForSize(width, height),
    clueRatio: made.clueCount / (width * height),
    generatedAt: Date.now(),
  };
  return {
    puzzle,
    level: RECIPE_LEVELS[recipe],
    measuredLevel: RECIPE_LEVELS[recipe],
    seed,
    seedText: formatSeed(width, height, seed, recipe),
    report,
    fits: true,
    attempts: 1,
    clueCount: made.clueCount,
  };
}

/**
 * How far a mix sits outside a level's band, in one-step percent points on
 * the 10x16 scale. Zero inside the band; a clue conflict is infinitely far.
 */
function bandDistance(report: DepthReport, target: LevelTarget): number {
  if (report.conflict) return Number.POSITIVE_INFINITY;
  const one = sizeAdjustedOneShare(report);
  if (one < target.oneMin) return target.oneMin - one;
  if (one > target.oneMax) return one - target.oneMax;
  return 0;
}

/**
 * The level name a board should show: the level it was made for when it fits,
 * else the level its measured mix really sits in, so a replay of its seed
 * shows the same name.
 */
function shownLevel(board: PremiumBoard): TafLevel {
  return board.fits ? board.level : (board.measuredLevel ?? board.level);
}

/**
 * Rebuild one exact board from its seed text, with no search. The level shown is
 * the one its recipe belongs to now, or the band its measured mix sits in.
 */
export function replayPremiumBoard(seedText: string): PremiumBoard {
  const parsed = parseSeedText(seedText);
  if (!parsed) throw new Error(`Not a seed: ${seedText}`);
  if (parsed.recipe) {
    const overlap = overlapBoardFromSeed(parsed.seed, parsed.recipe, parsed.width, parsed.height);
    if (!overlap) throw new Error(`Seed makes no ${parsed.recipe} overlap board: ${seedText}`);
    return overlap;
  }
  const board = boardFromSeed(parsed.seed, parsed.width, parsed.height);
  if (!board) throw new Error(`Seed made a board with more than one solution: ${seedText}`);
  return board;
}

export type GenerationMethod = 'hex' | 'extreme';

/**
 * Every level, Extreme included, now uses the hexadecimal Mosaic maker and
 * its measured band (owner's choice, 2026-12-15). The isolated Extreme
 * generator stays in extreme-generator.ts but is no longer called; the old
 * routing is kept below for reference.
 */
export function methodForLevel(_level: TafLevel): GenerationMethod {
  // return _level === 'extreme' ? 'extreme' : 'hex';
  return 'hex';
}

export interface TafBoardOptions {
  level: TafLevel;
  width?: number;
  height?: number;
  seedText?: string;
  timeBudgetMs?: number;
}

export interface TafBoardResult {
  puzzle: Puzzle;
  method: GenerationMethod;
}

/**
 * Make a board for one level with the hexadecimal Mosaic maker: seeds are
 * tried until the measured mix sits in the level's band. Every level, Extreme
 * included, gives a seed that replays the exact board.
 */
export function generateTafBoard(options: TafBoardOptions): TafBoardResult {
  if (options.seedText) {
    const board = replayPremiumBoard(options.seedText);
    return {
      puzzle: {
        ...board.puzzle,
        seedText: board.seedText,
        levelName: TAF_LEVEL_NAMES[board.level],
        tafLevel: board.level,
      },
      method: 'hex',
    };
  }

  const method = methodForLevel(options.level);
  // The isolated Extreme generator, no longer used (see methodForLevel):
  // if (method === 'extreme') {
  //   const width = clampBoardSize(options.width ?? TAF_BOARD.width);
  //   const height = clampBoardSize(options.height ?? TAF_BOARD.height);
  //   const requested = options.timeBudgetMs;
  //   const budget = Math.min(
  //     EXTREME_TIME_BUDGET_MS,
  //     typeof requested === 'number' && Number.isFinite(requested)
  //       ? Math.max(400, requested)
  //       : EXTREME_TIME_BUDGET_MS,
  //   );
  //   const puzzle = generateExtremePuzzle({
  //     width,
  //     height,
  //     clueRatio: 0.4,
  //     difficulty: 'custom',
  //     timeBudgetMs: budget,
  //   });
  //   return {
  //     puzzle: { ...puzzle, levelName: TAF_LEVEL_NAMES.extreme, tafLevel: 'extreme' },
  //     method,
  //   };
  // }

  const board = generatePremiumBoard({
    level: options.level,
    width: options.width ?? TAF_BOARD.width,
    height: options.height ?? TAF_BOARD.height,
    timeBudgetMs: options.timeBudgetMs,
  });
  // A board that missed its band in the time allowed is named for the band it
  // is really in, the same name a replay of its seed shows. It keeps the
  // requested level, so New puzzle stays in that level.
  return {
    puzzle: {
      ...board.puzzle,
      seedText: board.seedText,
      levelName: TAF_LEVEL_NAMES[shownLevel(board)],
      tafLevel: board.level,
    },
    method,
  };
}
