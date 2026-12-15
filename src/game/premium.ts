import { measureDepth, type DepthReport } from './depth';
import { makeMosaicBoard, makeSeed } from './sgt-mosaic';
import { buildNeighborhoods, countSolutions } from './solver';
import { clampBoardSize, type Puzzle } from './types';

/**
 * The four levels T. Fells uses: Relaxing, Thoughtful, Challenging and Extreme.
 * A board is placed in a level by its measured step mix, not by its clue count.
 * The boards themselves come from the Mosaic maker in sgt-mosaic.ts, which is
 * the maker inside her app, so any seed here also works in her app.
 */
export const TAF_LEVELS = ['relaxing', 'thoughtful', 'challenging', 'extreme'] as const;
export type TafLevel = (typeof TAF_LEVELS)[number];

export const TAF_LEVEL_NAMES: Record<TafLevel, string> = {
  relaxing: 'Relaxing',
  thoughtful: 'Thoughtful',
  challenging: 'Challenging',
  extreme: 'Extreme',
};

/**
 * One level's mix, as a percent of the board's cells, using the measurement in
 * depth.ts. Depth 1 is one clue count, depth 2 is a count in one area that
 * settles a cell in another, and so on.
 */
export interface LevelTarget {
  oneMin: number;
  oneMax: number;
  twoMin: number;
  twoMax: number;
  threeMin: number;
  threeMax: number;
  fourMin: number;
  fourMax: number;
}

/**
 * Real 10x16 boards from her app score between about 4 and 32 percent at depth
 * 1, so the levels are four slices of that range. The depth 1 share decides the
 * level; the other three bands only keep a board from wandering off.
 */
export const LEVEL_TARGETS: Record<TafLevel, LevelTarget> = {
  relaxing: { oneMin: 20, oneMax: 100, twoMin: 0, twoMax: 40, threeMin: 0, threeMax: 25, fourMin: 0, fourMax: 76 },
  thoughtful: { oneMin: 15, oneMax: 19.9, twoMin: 0, twoMax: 40, threeMin: 0, threeMax: 25, fourMin: 0, fourMax: 85 },
  challenging: { oneMin: 10, oneMax: 14.9, twoMin: 0, twoMax: 40, threeMin: 0, threeMax: 25, fourMin: 0, fourMax: 90 },
  extreme: { oneMin: 0, oneMax: 9.9, twoMin: 0, twoMax: 40, threeMin: 0, threeMax: 25, fourMin: 0, fourMax: 100 },
};

export interface MixCheck {
  fits: boolean;
  /** Why the mix was rejected, for reports and tests. */
  reason: string;
}

/** Does a measured mix sit inside a level's band? */
export function mixFitsLevel(report: DepthReport, target: LevelTarget): MixCheck {
  if (!report.solvedByCounting) {
    return { fits: false, reason: 'plain counting does not finish the board' };
  }
  const [one, two, three, four] = report.bandPercent;
  const between = (value: number, min: number, max: number) => value >= min && value <= max;
  if (!between(one, target.oneMin, target.oneMax)) {
    return { fits: false, reason: `depth 1 ${one}% outside ${target.oneMin}-${target.oneMax}%` };
  }
  if (!between(two, target.twoMin, target.twoMax)) {
    return { fits: false, reason: `depth 2 ${two}% outside ${target.twoMin}-${target.twoMax}%` };
  }
  if (!between(three, target.threeMin, target.threeMax)) {
    return { fits: false, reason: `depth 3 ${three}% outside ${target.threeMin}-${target.threeMax}%` };
  }
  if (!between(four, target.fourMin, target.fourMax)) {
    return { fits: false, reason: `depth 4+ ${four}% outside ${target.fourMin}-${target.fourMax}%` };
  }
  return { fits: true, reason: 'in band' };
}

/** The level whose band a mix sits in, or null when it fits none. */
export function levelForReport(report: DepthReport): TafLevel | null {
  for (const level of TAF_LEVELS) {
    if (mixFitsLevel(report, LEVEL_TARGETS[level]).fits) return level;
  }
  return null;
}

/**
 * Seeds use the same text as her app: "10x16#618184324877093", a size and a 15
 * digit number. The number alone is enough to rebuild the board, in this app
 * and in hers.
 */
export const SEED_DIGITS = 15;

export function formatSeed(width: number, height: number, seed: string): string {
  return `${width}x${height}#${seed}`;
}

export interface ParsedSeed {
  width: number;
  height: number;
  seed: string;
}

/** Read "10x16#618184324877093". A bare number means a 10x16 board. */
export function parseSeedText(text: string): ParsedSeed | null {
  const trimmed = text.trim();
  const match = /^(\d{1,2})x(\d{1,2})#(\d{1,15})$/.exec(trimmed);
  if (match) {
    return { width: Number(match[1]), height: Number(match[2]), seed: match[3] ?? '' };
  }
  if (/^\d{1,15}$/.test(trimmed)) {
    return { width: 10, height: 16, seed: trimmed };
  }
  return null;
}

/** The next 15 digit seed, always starting with 1 to 9 like the app's. */
export function nextSeedText(seed: string): string {
  const value = Number(seed) + 1;
  if (!Number.isFinite(value) || value >= 1e15) return '100000000000000';
  return String(value);
}

/** A fresh 15 digit seed, made the way her app makes one. */
export function randomSeedText(): string {
  return makeSeed(Math.random);
}

export interface PremiumOptions {
  level: TafLevel;
  /** A 15 digit seed, or text like "10x16#618184324877093". */
  seed?: number | string;
  width?: number;
  height?: number;
  /** How many seeds to try before the best board is returned. */
  maxAttempts?: number;
  timeBudgetMs?: number;
}

export interface PremiumBoard {
  puzzle: Puzzle;
  level: TafLevel;
  seed: string;
  seedText: string;
  /** The app's Game ID for this board. */
  gameId: string;
  report: DepthReport;
  /** True when the mix is inside the level's band. */
  fits: boolean;
  attempts: number;
  clueCount: number;
}

const MAX_ATTEMPTS = 200;

/** One board from one seed, with its measured mix. */
function boardFromSeed(seed: string, width: number, height: number): PremiumBoard | null {
  const params = { width, height, aggressive: true };
  const board = makeMosaicBoard(params, seed);
  const report = measureDepth(board.clues, width, height);
  const neighborhoods = buildNeighborhoods(width, height);
  const unique = countSolutions(board.clues, width, height, { limit: 2, neighborhoods });
  if (unique.timedOut || unique.count !== 1) return null;
  const total = width * height;
  const puzzle: Puzzle = {
    width,
    height,
    clues: board.clues,
    solution: board.image,
    seed: Number(seed),
    difficulty: 'custom',
    clueRatio: board.clues.filter((clue) => clue >= 0).length / total,
    generatedAt: Date.now(),
  };
  return {
    puzzle,
    level: levelForReport(report) ?? 'extreme',
    seed,
    seedText: formatSeed(width, height, seed),
    gameId: `${width}x${height}:${board.desc}`,
    report,
    fits: false,
    attempts: 1,
    clueCount: puzzle.clues.filter((clue) => clue >= 0).length,
  };
}

/**
 * Make a 10x16 board for one level. Seeds are tried in order until a board's
 * mix is inside the level's band. Because each board is a plain function of its
 * seed, the seed that comes back rebuilds the same board.
 */
export function generatePremiumBoard(options: PremiumOptions): PremiumBoard {
  const width = clampBoardSize(options.width ?? 10);
  const height = clampBoardSize(options.height ?? 16);
  const parsed = typeof options.seed === 'string' ? parseSeedText(options.seed) : null;
  let seed = parsed?.seed ?? String(options.seed ?? randomSeedText()).padStart(SEED_DIGITS, '1');
  const target = LEVEL_TARGETS[options.level];
  const maxAttempts = Math.max(1, options.maxAttempts ?? MAX_ATTEMPTS);
  const budget = Math.max(400, options.timeBudgetMs ?? 4000);
  const startedAt = performance.now();
  let fallback: PremiumBoard | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const board = boardFromSeed(seed, width, height);
    if (board) {
      if (fallback === null) fallback = board;
      const check = mixFitsLevel(board.report, target);
      if (check.fits) {
        return { ...board, level: options.level, fits: true, attempts: attempt };
      }
      if (fallback === board) fallback = { ...board, attempts: attempt };
    }
    seed = nextSeedText(seed);
    if (attempt > 8 && performance.now() - startedAt > budget) break;
  }

  if (!fallback) throw new Error('Could not make a premium board.');
  return { ...fallback, level: options.level, fits: false };
}

/**
 * Rebuild one exact board from its seed text, with no search. The level shown is
 * the one its measured mix sits in.
 */
export function replayPremiumBoard(seedText: string): PremiumBoard {
  const parsed = parseSeedText(seedText);
  if (!parsed) throw new Error(`Not a seed: ${seedText}`);
  const board = boardFromSeed(parsed.seed, parsed.width, parsed.height);
  if (!board) throw new Error(`Seed made a board with more than one solution: ${seedText}`);
  const level = levelForReport(board.report);
  return {
    ...board,
    level: level ?? 'extreme',
    fits: level !== null,
  };
}
