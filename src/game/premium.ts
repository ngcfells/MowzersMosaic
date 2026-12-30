import { measureDepth, type DepthReport } from './depth';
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

/** The levels. User-facing level choices go through generateTafBoard below. */
export { TAF_LEVELS, TAF_LEVEL_NAMES, isTafLevel, type TafLevel } from './taf-levels';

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

/** The least share of a Relaxing board's squares that one clue alone settles, in percent of a 10x16 board. */
const RELAXING_SHARE = 12.5;
/** A corner clue covers four squares, so a small board always has a share. The scale never lifts that above this. */
const CORNER_SHARE = 4.4;

/** A board's one-step share on the 10x16 scale, so Relaxing means the same thing at every size. */
function sizeAdjustedOneShare(report: DepthReport): number {
  const total = report.width * report.height;
  if (total <= 0) return 0;
  const scale = Math.min(TAF_TYPICAL / typicalOneShare(report.width, report.height), CORNER_SHARE / (400 / total));
  return Math.round((report.bandPercent[0] ?? 0) * scale * 10) / 10;
}

/** Is a counting board easy enough for Relaxing? */
export function isRelaxing(report: DepthReport): boolean {
  return !report.conflict && sizeAdjustedOneShare(report) >= RELAXING_SHARE;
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
  /** How many seeds to try before the search gives up (Relaxing only; the other levels go by time). */
  maxAttempts?: number;
  /** Defaults to timeBudgetFor(width, height). */
  timeBudgetMs?: number;
  /** Told after every seed that gave no board of the level. */
  onTry?: (tries: number) => void;
}

export interface PremiumBoard {
  puzzle: Puzzle;
  level: TafLevel;
  seed: string;
  seedText: string;
  report: DepthReport;
  /** True when the board is right for its level. */
  fits: boolean;
  attempts: number;
  clueCount: number;
}

const MAX_ATTEMPTS = 200;

/** No board of the level turned up in the time allowed. The player is asked to try again, never given another level. */
export class BoardTookTooLong extends Error {
  constructor() {
    super('The board took too long to load.');
    this.name = 'BoardTookTooLong';
  }
}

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
  return {
    puzzle,
    level: 'relaxing',
    seed,
    seedText: formatSeed(width, height, seed),
    report,
    fits: isRelaxing(report),
    attempts: 1,
    clueCount: board.clueCount,
  };
}

/**
 * Make a board of one level. Seeds are tried in order until one gives a board
 * that is right for it. Because each board is a plain function
 * of its seed, the seed that comes back rebuilds the same board. Throws
 * BoardTookTooLong when no board fits in time. Player choices go through
 * generateTafBoard below.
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
  const maxAttempts = Math.max(1, options.maxAttempts ?? MAX_ATTEMPTS);
  const budget = Math.max(
    400,
    typeof options.timeBudgetMs === 'number' && Number.isFinite(options.timeBudgetMs)
      ? options.timeBudgetMs
      : timeBudgetFor(width, height),
  );
  const startedAt = performance.now();
  const neighborhoods = buildNeighborhoods(width, height);

  // Thoughtful and up need overlaps: the overlap maker tries seeds until one gives a board that fits.
  // Small Extreme is the rarest (about 1 seed in 33), so this search is bounded by time, not by maxAttempts.
  if (isOverlapLevel(options.level)) {
    let trySeed = seed;
    for (let attempt = 1; attempt <= OVERLAP_MAX_ATTEMPTS; attempt += 1) {
      const board = overlapBoardFromSeed(trySeed, LEVEL_RECIPES[options.level], width, height, neighborhoods);
      if (board) return { ...board, attempts: attempt };
      options.onTry?.(attempt);
      trySeed = nextSeedText(trySeed);
      if (attempt > 8 && performance.now() - startedAt > budget) break;
    }
    throw new BoardTookTooLong();
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    let board: PremiumBoard | null = null;
    try {
      board = boardFromSeed(seed, width, height, neighborhoods);
    } catch {
      // Some seeds make no counting board, mostly on very thin boards.
    }
    if (board?.fits) return { ...board, attempts: attempt };
    options.onTry?.(attempt);
    seed = nextSeedText(seed);
    if (attempt > 8 && performance.now() - startedAt > budget) break;
  }

  throw new BoardTookTooLong();
}

const OVERLAP_MAX_ATTEMPTS = 50_000;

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
    seed,
    seedText: formatSeed(width, height, seed, recipe),
    report,
    fits: true,
    attempts: 1,
    clueCount: made.clueCount,
  };
}

/** Rebuild one exact board from its seed text, with no search. Its recipe names its level; without one it is Relaxing. */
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

export interface TafBoardOptions {
  level: TafLevel;
  width?: number;
  height?: number;
  seedText?: string;
  timeBudgetMs?: number;
  onTry?: (tries: number) => void;
}

/**
 * Make a board for one level with the hexadecimal Mosaic maker: seeds are tried until one gives a
 * board of the level. A seed text replays its exact board.
 */
export function generateTafBoard(options: TafBoardOptions): Puzzle {
  const board = options.seedText
    ? replayPremiumBoard(options.seedText)
    : generatePremiumBoard({
        level: options.level,
        width: options.width ?? TAF_BOARD.width,
        height: options.height ?? TAF_BOARD.height,
        timeBudgetMs: options.timeBudgetMs,
        onTry: options.onTry,
      });
  return {
    ...board.puzzle,
    seedText: board.seedText,
    levelName: TAF_LEVEL_NAMES[board.level],
    tafLevel: board.level,
  };
}
