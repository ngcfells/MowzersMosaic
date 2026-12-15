import { measureDepth, type DepthReport } from './depth';
import { mulberry32, randomSeed, shuffle, type Random } from './random';
import { buildNeighborhoods, clueValuesFromSolution, type Neighborhoods } from './solver';
import { clampBoardSize, type Puzzle } from './types';

/**
 * The four levels T. Fells uses: Relaxing, Thoughtful, Challenging and Extreme.
 * A board is placed in a level by its measured step mix, not by its clue count.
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
 * One level's mix, as a percent of the board's cells, using the plain-counting
 * measurement in depth.ts. Depth 1 is one clue count, depth 2 is a count in one
 * area that settles a cell in another, and so on.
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
 * Her level words turned into numbers. Each level takes a different part of the
 * depth 1 share, so a board fits one level only: Relaxing is mostly one step,
 * Extreme has many 3 and 4 step cells.
 */
export const LEVEL_TARGETS: Record<TafLevel, LevelTarget> = {
  relaxing: { oneMin: 72, oneMax: 100, twoMin: 0, twoMax: 23, threeMin: 0, threeMax: 7, fourMin: 0, fourMax: 4 },
  thoughtful: { oneMin: 56, oneMax: 71, twoMin: 0, twoMax: 28, threeMin: 0, threeMax: 12, fourMin: 0, fourMax: 14 },
  challenging: { oneMin: 40, oneMax: 55, twoMin: 0, twoMax: 27, threeMin: 2, threeMax: 16, fourMin: 4, fourMax: 47 },
  extreme: { oneMin: 0, oneMax: 40, twoMin: 0, twoMax: 32, threeMin: 2, threeMax: 20, fourMin: 24, fourMax: 70 },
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

/** Distance from a band, in percent points. Smaller is better. */
export function scoreMix(report: DepthReport, target: LevelTarget): number {
  if (!report.solvedByCounting) return 1000 + report.unsolved;
  const [one, two, three, four] = report.bandPercent;
  const gap = (value: number, min: number, max: number) =>
    value < min ? min - value : value > max ? value - max : 0;
  return (
    gap(one, target.oneMin, target.oneMax) +
    gap(two, target.twoMin, target.twoMax) +
    gap(three, target.threeMin, target.threeMax) +
    gap(four, target.fourMin, target.fourMax)
  );
}

/**
 * Seeds use the same text as the Mosaic app: "10x16#618184324877093", a size
 * and a 15 digit number. A seed made here starts with the level number (1
 * relaxing, 2 thoughtful, 3 challenging, 4 extreme), so one number replays one
 * exact board with no other setting.
 */
export const SEED_DIGITS = 15;

const LEVEL_DIGIT: Record<TafLevel, number> = {
  relaxing: 1,
  thoughtful: 2,
  challenging: 3,
  extreme: 4,
};

export function formatSeed(width: number, height: number, seed: number): string {
  return `${width}x${height}#${Math.trunc(seed)}`;
}

export interface ParsedSeed {
  width: number;
  height: number;
  seed: number;
}

/** Read "10x16#618184324877093". A bare number means a 10x16 board. */
export function parseSeedText(text: string): ParsedSeed | null {
  const trimmed = text.trim();
  const match = /^(\d{1,2})x(\d{1,2})#(\d{1,15})$/.exec(trimmed);
  if (match) {
    const width = Number(match[1]);
    const height = Number(match[2]);
    const seed = Number(match[3]);
    if (!Number.isSafeInteger(seed) || width < 1 || height < 1) return null;
    return { width, height, seed };
  }
  if (/^\d{1,15}$/.test(trimmed)) {
    const seed = Number(trimmed);
    return Number.isSafeInteger(seed) ? { width: 10, height: 16, seed } : null;
  }
  return null;
}

/** The level a seed made here carries in its first digit, or null. */
export function levelFromSeed(seed: number): TafLevel | null {
  const text = String(Math.trunc(seed));
  if (text.length !== SEED_DIGITS) return null;
  const digit = Number(text[0]);
  for (const level of TAF_LEVELS) {
    if (digit === LEVEL_DIGIT[level]) return level;
  }
  return null;
}

/** A fresh 15 digit seed for a level. */
export function randomLevelSeed(level: TafLevel): number {
  const source = randomSeed();
  const tail = ((Math.imul(source, 0x2c1b3c6d) >>> 0) % 10 ** (SEED_DIGITS - 1));
  return LEVEL_DIGIT[level] * 10 ** (SEED_DIGITS - 1) + tail;
}

/** Mix a 15 digit seed into a 32 bit number. The same text always matches. */
export function seedNumber(seed: number): number {
  const text = String(Math.trunc(seed));
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193);
    hash ^= hash >>> 15;
  }
  return hash >>> 0;
}

/**
 * Blocks, like the ones in her boards: smooth a random field, then cut it at
 * the quantile that gives the wanted share of filled cells. The radius sets the
 * block size, so every board keeps her mosaic look and her 47 percent fill.
 */
function blockSolution(
  width: number,
  height: number,
  random: Random,
  radius: number,
  fill: number,
): number[] {
  const total = width * height;
  const field = Array.from({ length: total }, () => random());
  const smoothed = field.map((_, index) => {
    const x = index % width;
    const y = Math.floor(index / width);
    let sum = 0;
    let count = 0;
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        sum += field[ny * width + nx] ?? 0;
        count += 1;
      }
    }
    // A small jitter breaks ties between equal smoothed values.
    return sum / count + random() * 1e-6;
  });
  const sorted = smoothed.slice().sort((left, right) => left - right);
  const cut = sorted[Math.max(0, Math.min(total - 1, Math.floor((1 - fill) * total)))] ?? 0.5;
  return smoothed.map((value) => (value >= cut ? 1 : 0));
}

interface Fitted {
  clues: number[];
  report: DepthReport;
  visible: number;
  score: number;
}

/**
 * Hide clues in a random order and keep the board whose mix is closest to the
 * level's band. A clue is hidden only while plain counting still finishes the
 * board, so the board never needs a guess and its solution stays the only one.
 * The search stops at the first board inside the band.
 */
function fitClues(
  allClues: number[],
  width: number,
  height: number,
  random: Random,
  target: LevelTarget,
  minClueRatio: number,
  neighborhoods: Neighborhoods,
): Fitted {
  const total = width * height;
  const clues = allClues.slice();
  const floor = Math.max(8, Math.round(total * minClueRatio));
  // A board with a number in every cell is not a Mosaic board. Keep at most
  // 68 percent of the cells as clues, so the board always shows a real mosaic.
  // The easiest level needs the most clues: see the note in the report.
  const cap = Math.max(12, Math.round(total * 0.68));
  let visible = total;
  let best: Fitted | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const index of shuffle(Array.from({ length: total }, (_, i) => i), random)) {
    if (visible <= floor) break;
    const old = clues[index];
    if (old === undefined || old < 0) continue;
    clues[index] = -1;
    const next = measureDepth(clues, width, height, neighborhoods);
    if (!next.solvedByCounting) {
      clues[index] = old;
      continue;
    }
    visible -= 1;
    if (visible > cap) continue;
    const score = scoreMix(next, target);
    // Equal scores keep the newer board, which has fewer clues: a sparser
    // board is easier to read and closer to her app's boards.
    if (score <= bestScore) {
      bestScore = score;
      best = { clues: clues.slice(), report: next, visible, score };
    }
  }

  if (best) return best;
  return {
    clues: clues.slice(),
    report: measureDepth(clues, width, height, neighborhoods),
    visible,
    score: 500 + scoreMix(measureDepth(clues, width, height, neighborhoods), target),
  };
}

/** How much the board is shaped and how many clues it keeps, per level. */
interface LevelShape {
  radius: number;
  clueRatio: number;
}

export const LEVEL_SHAPES: Record<TafLevel, LevelShape> = {
  relaxing: { radius: 3, clueRatio: 0.62 },
  thoughtful: { radius: 3, clueRatio: 0.46 },
  challenging: { radius: 2, clueRatio: 0.42 },
  extreme: { radius: 1, clueRatio: 0.36 },
};

export interface PremiumOptions {
  level: TafLevel;
  /** A 15 digit seed, or text like "10x16#618184324877093". */
  seed?: number | string;
  width?: number;
  height?: number;
  /** How many boards to try before the best one is returned. */
  maxAttempts?: number;
  timeBudgetMs?: number;
}

export interface PremiumBoard {
  puzzle: Puzzle;
  level: TafLevel;
  seed: number;
  seedText: string;
  report: DepthReport;
  /** True when the mix is inside the level's band. */
  fits: boolean;
  attempts: number;
  clueCount: number;
  radius: number;
}

const MAX_ATTEMPTS = 24;
const FILLED_RATIO = 0.47;

/**
 * Make a 10x16 board for one level. Each try makes a new block solution and a
 * new clue set, and the mix is measured; a board is kept only when its mix is
 * in the level's band. When no try fits, the closest board comes back with
 * `fits: false`, so a slow device still gets a playable board.
 */
export function generatePremiumBoard(options: PremiumOptions): PremiumBoard {
  const parsed = typeof options.seed === 'string' ? parseSeedText(options.seed) : null;
  const seedValue =
    parsed?.seed ??
    (typeof options.seed === 'number' ? options.seed : randomLevelSeed(options.level));
  const width = clampBoardSize(parsed?.width ?? options.width ?? 10);
  const height = clampBoardSize(parsed?.height ?? options.height ?? 16);
  const total = width * height;
  const neighborhoods = buildNeighborhoods(width, height);
  const random = mulberry32(seedNumber(seedValue));
  const target = LEVEL_TARGETS[options.level];
  const shape = LEVEL_SHAPES[options.level];
  const maxAttempts = Math.max(1, options.maxAttempts ?? MAX_ATTEMPTS);
  const budget = Math.max(400, options.timeBudgetMs ?? 8000);
  const startedAt = performance.now();

  let best: PremiumBoard | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    // Widen the blocks and tighten the clues a little on later tries.
    const radius = Math.max(0, Math.min(4, shape.radius + (attempt % 3) - 1));
    const clueRatio = Math.max(0.2, Math.min(0.8, shape.clueRatio + ((attempt % 4) - 1.5) * 0.03));
    const solution = blockSolution(width, height, random, radius, FILLED_RATIO);
    const allClues = clueValuesFromSolution(solution, width, height, neighborhoods);
    const fitted = fitClues(allClues, width, height, random, target, clueRatio, neighborhoods);
    const board: PremiumBoard = {
      puzzle: {
        width,
        height,
        clues: fitted.clues,
        solution,
        seed: seedValue,
        difficulty: 'custom',
        clueRatio: fitted.visible / total,
        generatedAt: Date.now(),
      },
      level: options.level,
      seed: seedValue,
      seedText: formatSeed(width, height, seedValue),
      report: fitted.report,
      fits: fitted.score === 0,
      attempts: attempt + 1,
      clueCount: fitted.visible,
      radius,
    };
    if (board.fits) return board;
    const score = scoreMix(fitted.report, target);
    if (score < bestScore) {
      best = board;
      bestScore = score;
    }
    if (performance.now() - startedAt > budget) break;
  }

  if (!best) throw new Error('Could not make a premium board.');
  return best;
}

/**
 * Replay a board from its seed text alone. Seeds made here carry the level in
 * the first digit. A seed from the Mosaic app has no level, so it falls back to
 * Challenging, the level T. Fells gives her premium example.
 */
export function generatePremiumBoardFromSeed(seedText: string, level?: TafLevel): PremiumBoard {
  const parsed = parseSeedText(seedText);
  if (!parsed) throw new Error(`Not a seed: ${seedText}`);
  return generatePremiumBoard({
    level: level ?? levelFromSeed(parsed.seed) ?? 'challenging',
    seed: parsed.seed,
    width: parsed.width,
    height: parsed.height,
  });
}
