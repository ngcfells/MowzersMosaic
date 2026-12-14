import { mulberry32, randomSeed, shuffle, type Random } from './random';
import {
  buildNeighborhoods,
  clueValuesFromSolution,
  countSolutions,
  isLogicallySolvable,
} from './solver';
import {
  clampBoardSize,
  clampCluePercent,
  type DifficultyId,
  type Puzzle,
} from './types';

export interface GenerateProgress {
  phase: 'solution' | 'removing' | 'checking' | 'done';
  clueCount: number;
  targetClues: number;
  attempts: number;
  percent: number;
}

export interface GenerateOptions {
  width: number;
  height: number;
  clueRatio: number;
  difficulty: DifficultyId;
  seed?: number;
  timeBudgetMs?: number;
  /** Bound work by node counts instead of a clock, so a seed always repeats. */
  deterministic?: boolean;
  /** Keep the solution filled ratio between these values. Default 0.35 to 0.45. */
  minFilledRatio?: number;
  maxFilledRatio?: number;
  onProgress?: (progress: GenerateProgress) => void;
}

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

const MAX_SOLUTION_ATTEMPTS = 40;

/** The size of the largest 4-connected group of one colour. */
function largestSameRegion(grid: number[], width: number, height: number): number {
  const seen = new Uint8Array(grid.length);
  let largest = 0;
  for (let start = 0; start < grid.length; start += 1) {
    if (seen[start]) continue;
    const value = grid[start];
    const stack = [start];
    seen[start] = 1;
    let size = 0;
    while (stack.length > 0) {
      const index = stack.pop();
      if (index === undefined) continue;
      size += 1;
      const x = index % width;
      const y = Math.floor(index / width);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        const next = ny * width + nx;
        if (!seen[next] && grid[next] === value) {
          seen[next] = 1;
          stack.push(next);
        }
      }
    }
    if (size > largest) largest = size;
  }
  return largest;
}

/** A speckled mosaic: one cell at a time, kept near the target filled ratio. */
function makeSpeckledSolution(
  width: number,
  height: number,
  random: Random,
  minFilledRatio = 0.35,
  maxFilledRatio = 0.45,
): number[] | null {
  const total = width * height;
  const targetFilled = (minFilledRatio + maxFilledRatio) / 2;
  const grid: number[] = [];
  for (let index = 0; index < total; index += 1) {
    grid.push(random() < targetFilled ? 1 : 0);
  }

  let filled = 0;
  for (const value of grid) filled += value;
  const filledRatio = filled / total;
  if (filledRatio < minFilledRatio || filledRatio > maxFilledRatio) return null;
  return grid;
}

function restoreForLogic(
  clues: number[],
  allClues: number[],
  removed: number[],
  width: number,
  height: number,
  neighborhoods: ReturnType<typeof buildNeighborhoods>,
  deterministic = false,
): number[] {
  const firstDeadline = deterministic ? Number.POSITIVE_INFINITY : performance.now() + 1600;
  if (isLogicallySolvable(clues, width, height, neighborhoods, firstDeadline)) {
    return [];
  }
  if (removed.length === 0) return [];

  const tryRestore = (count: number): boolean => {
    const test = clues.slice();
    for (let index = removed.length - count; index < removed.length; index += 1) {
      const removedIndex = removed[index];
      if (removedIndex === undefined) continue;
      const original = allClues[removedIndex];
      if (original !== undefined) test[removedIndex] = original;
    }
    return isLogicallySolvable(
      test,
      width,
      height,
      neighborhoods,
      deterministic ? Number.POSITIVE_INFINITY : performance.now() + 1200,
    );
  };

  let low = 1;
  let high = removed.length;
  if (!tryRestore(high)) low = high;
  else {
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (tryRestore(middle)) high = middle;
      else low = middle + 1;
    }
  }

  const restored: number[] = [];
  for (let index = removed.length - low; index < removed.length; index += 1) {
    const removedIndex = removed[index];
    if (removedIndex === undefined) continue;
    const original = allClues[removedIndex];
    if (original !== undefined) {
      clues[removedIndex] = original;
      restored.push(removedIndex);
    }
  }
  return restored;
}

/**
 * Prefer to hide 0 and 9 clues, but keep a small random sample of each. A
 * board made from flat blocks has many of these extreme clues, and they are
 * less interesting than the mixed values. Protecting a few keeps them
 * present without letting them crowd out 1 to 8.
 */
function progressPercent(
  clueCount: number,
  targetClues: number,
  total: number,
  phase: GenerateProgress['phase'],
): number {
  if (phase === 'solution') return 4;
  if (phase === 'done') return 100;
  if (phase === 'checking') return 96;
  const span = Math.max(1, total - targetClues);
  const removed = Math.max(0, total - clueCount);
  return Math.min(95, Math.max(8, Math.round(8 + (removed / span) * 84)));
}

/**
 * Make one complete puzzle. The full clue set is checked first, then clues
 * are removed only when the board keeps exactly one solution. The final board
 * must also be solvable with simple counting, so the player never has to guess.
 */
function generateAttempt(options: GenerateOptions): Puzzle {
  const width = clampBoardSize(options.width);
  const height = clampBoardSize(options.height);
  const total = width * height;
  const seed = options.seed ?? randomSeed();
  const random = mulberry32(seed);
  const neighborhoods = buildNeighborhoods(width, height);
  const timeBudget = Math.max(400, options.timeBudgetMs ?? 2500);
  const startedAt = performance.now();
  const deterministic = options.deterministic === true;
  const minFilledRatio = clampUnit(options.minFilledRatio ?? 0.35);
  const maxFilledRatio = Math.max(minFilledRatio, clampUnit(options.maxFilledRatio ?? 0.45));
  const deadline = deterministic ? Number.POSITIVE_INFINITY : startedAt + timeBudget;
  const nodeBudget = (factor: number) => (deterministic ? total * factor : undefined);
  const notify = (progress: GenerateProgress) => options.onProgress?.(progress);

  let allClues: number[] | null = null;
  let finalSolution: number[] | null = null;
  let initialClueCount = 0;
  let fallbackClues: number[] | null = null;
  let fallbackSolution: number[] | null = null;
  const regionCap = Math.max(
    12,
    Math.floor(total * 0.25),
    Math.floor(Math.max(width, height) * 1.5),
  );

  for (let attempt = 0; attempt < MAX_SOLUTION_ATTEMPTS; attempt += 1) {
    const candidate = makeSpeckledSolution(
      width,
      height,
      random,
      minFilledRatio,
      maxFilledRatio,
    );
    if (!candidate) continue;
    const tooLarge = largestSameRegion(candidate, width, height) > regionCap;
    // Keep one valid board even when a narrow shape cannot meet the region cap.
    if (tooLarge && fallbackClues) continue;

    const clues = clueValuesFromSolution(candidate, width, height, neighborhoods);
    const unique = countSolutions(clues, width, height, {
      limit: 2,
      neighborhoods,
      deadline: deterministic ? Number.POSITIVE_INFINITY : performance.now() + 2200,
      maxNodes: nodeBudget(200),
    });
    if (unique.timedOut || unique.count !== 1) continue;
    if (
      !isLogicallySolvable(
        clues,
        width,
        height,
        neighborhoods,
        deterministic ? Number.POSITIVE_INFINITY : performance.now() + 800,
      )
    ) {
      continue;
    }
    if (tooLarge) {
      fallbackClues = clues;
      fallbackSolution = candidate;
      continue;
    }
    allClues = clues;
    finalSolution = candidate;
    initialClueCount = clues.length;
    break;
  }

  if (!allClues || !finalSolution) {
    allClues = fallbackClues;
    finalSolution = fallbackSolution;
    if (allClues) initialClueCount = allClues.length;
  }
  if (!allClues || !finalSolution) {
    throw new Error('Could not make a puzzle. Try a smaller board.');
  }

  const clues = allClues.slice();
  let clueCount = initialClueCount;
  const targetClues = targetClueCount(total, options.clueRatio);
  const order = shuffle(
    Array.from({ length: total }, (_, index) => index),
    random,
  );
  // Try to hide 0 and 9 clues first, but keep one of each so they still
  // appear now and then.
  const keepExtreme = new Set<number>();
  const extremeRank = (index: number) => {
    const clue = allClues?.[index] ?? -1;
    return clue === 0 || clue === 9 ? 0 : 1;
  };
  order.sort((a, b) => extremeRank(a) - extremeRank(b));
  for (const value of [0, 9]) {
    const matches: number[] = [];
    for (let index = 0; index < allClues.length; index += 1) {
      if (allClues[index] === value) matches.push(index);
    }
    if (matches.length > 0) {
      keepExtreme.add(matches[Math.floor(random() * matches.length)] ?? matches[0]!);
    }
  }
  const removed: number[] = [];
  let attempts = 0;
  let lastProgress = 0;

  notify({
    phase: 'removing',
    clueCount,
    targetClues,
    attempts,
    percent: progressPercent(clueCount, targetClues, total, 'removing'),
  });

  for (const index of order) {
    if (clueCount <= targetClues) break;
    if (!deterministic && performance.now() >= deadline) break;

    attempts += 1;
    if (keepExtreme.has(index)) continue;
    const oldClue = clues[index];
    if (oldClue === undefined || oldClue < 0) continue;

    clues[index] = -1;
    const result = countSolutions(clues, width, height, {
      limit: 2,
      neighborhoods,
      deadline,
      maxNodes: nodeBudget(120),
    });

    if (!result.timedOut && result.count === 1) {
      removed.push(index);
      clueCount -= 1;
    } else {
      clues[index] = oldClue;
    }

    const now = performance.now();
    if (attempts % 5 === 0 || now - lastProgress > 70) {
      lastProgress = now;
      notify({
        phase: 'removing',
        clueCount,
        targetClues,
        attempts,
        percent: progressPercent(clueCount, targetClues, total, 'removing'),
      });
    }
  }

  notify({
    phase: 'checking',
    clueCount,
    targetClues,
    attempts,
    percent: progressPercent(clueCount, targetClues, total, 'checking'),
  });

  const restored = restoreForLogic(
    clues,
    allClues,
    removed,
    width,
    height,
    neighborhoods,
    deterministic,
  );
  clueCount += restored.length;

  // Restoring for logic can add more clues than the player should see. Remove
  // each restored clue again when the board stays unique and logic still solves it.
  const pruneOrder = shuffle(
    Array.from({ length: total }, (_, index) => index),
    random,
  );
  for (const index of pruneOrder) {
    if (clueCount <= targetClues) break;
    const oldClue = clues[index];
    if (oldClue === undefined || oldClue < 0 || keepExtreme.has(index)) continue;
    clues[index] = -1;
    const unique = countSolutions(clues, width, height, {
      limit: 2,
      neighborhoods,
      deadline: deterministic ? Number.POSITIVE_INFINITY : performance.now() + 400,
      maxNodes: nodeBudget(120),
    });
    if (
      !unique.timedOut &&
      unique.count === 1 &&
      isLogicallySolvable(
        clues,
        width,
        height,
        neighborhoods,
        deterministic ? Number.POSITIVE_INFINITY : performance.now() + 400,
      )
    ) {
      clueCount -= 1;
    } else {
      clues[index] = oldClue;
    }
  }

  let finalCheck = countSolutions(clues, width, height, {
    limit: 2,
    neighborhoods,
    deadline: deterministic ? Number.POSITIVE_INFINITY : performance.now() + 2200,
    maxNodes: nodeBudget(200),
  });

  const confirmedLogical = isLogicallySolvable(clues, width, height, neighborhoods);
  if (!confirmedLogical || (!finalCheck.timedOut && finalCheck.count !== 1)) {
    for (let index = 0; index < clues.length; index += 1) {
      const original = allClues[index];
      if (original !== undefined) clues[index] = original;
    }
    clueCount = initialClueCount;
    finalCheck = countSolutions(clues, width, height, {
      limit: 2,
      neighborhoods,
      deadline: deterministic ? Number.POSITIVE_INFINITY : performance.now() + 2200,
      maxNodes: nodeBudget(200),
    });
    if (finalCheck.timedOut || finalCheck.count !== 1) {
      throw new Error('Could not confirm a single solution. Try a smaller board.');
    }
    if (!isLogicallySolvable(clues, width, height, neighborhoods)) {
      throw new Error('Could not make a puzzle without guessing. Try a smaller board.');
    }
  }

  notify({
    phase: 'done',
    clueCount,
    targetClues,
    attempts,
    percent: 100,
  });

  return {
    width,
    height,
    clues,
    solution: finalSolution,
    seed,
    difficulty: options.difficulty,
    clueRatio: clueCount / total,
    ...(options.minFilledRatio !== undefined
      ? { minFilledRatio: options.minFilledRatio }
      : {}),
    ...(options.maxFilledRatio !== undefined
      ? { maxFilledRatio: options.maxFilledRatio }
      : {}),
    generatedAt: Date.now(),
  };
}

interface ClueStats {
  visible: number;
  zeros: number;
  nines: number;
}

function clueStats(clues: number[]): ClueStats {
  let visible = 0;
  let zeros = 0;
  let nines = 0;
  for (const clue of clues) {
    if (clue < 0) continue;
    visible += 1;
    if (clue === 0) zeros += 1;
    else if (clue === 9) nines += 1;
  }
  return { visible, zeros, nines };
}

function targetClueCount(total: number, clueRatio: number): number {
  const targetRatio = clampCluePercent(clueRatio * 100) / 100;
  return Math.max(
    4,
    Math.round(total * Math.min(0.65, Math.max(0.15, targetRatio))),
  );
}

function clueMixScore(stats: ClueStats, targetClues: number): number {
  if (stats.visible === 0) return Number.POSITIVE_INFINITY;
  const overshoot = Math.max(0, stats.visible - targetClues) / Math.max(1, targetClues);
  const extremeShare = (stats.zeros + stats.nines) / stats.visible;
  const missing = (stats.zeros === 0 ? 0.15 : 0) + (stats.nines === 0 ? 0.15 : 0);
  return overshoot * 2 + extremeShare * 2 + missing;
}

/**
 * Try a few complete puzzles and keep the best mix. A board with fewer 0 and
 * 9 clues is preferred, but a large clue-count overshoot costs more, so the
 * chosen puzzle stays close to its difficulty.
 */
export function generatePuzzle(options: GenerateOptions): Puzzle {
  const width = clampBoardSize(options.width);
  const height = clampBoardSize(options.height);
  const total = width * height;
  const baseSeed = options.seed ?? randomSeed();
  const budget = Math.max(400, options.timeBudgetMs ?? 2500);
  const count = total <= 400 ? 3 : 2;
  const perAttempt = Math.max(400, Math.floor(budget / count));
  const deterministic = options.deterministic === true;
  const targetClues = targetClueCount(total, options.clueRatio);
  const seedRandom = mulberry32(baseSeed ^ 0x9e3779b9);
  const startedAt = performance.now();
  let best: Puzzle | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < count; attempt += 1) {
    const attemptSeed =
      attempt === 0
        ? baseSeed
        : Math.floor(seedRandom() * 0x100000000) >>> 0;
    const basePercent = 3 + (attempt / count) * 94;
    const span = 94 / count;
    try {
      const puzzle = generateAttempt({
        ...options,
        seed: attemptSeed,
        timeBudgetMs: perAttempt,
        onProgress: options.onProgress
          ? (progress) =>
              options.onProgress?.({
                ...progress,
                percent: Math.round(basePercent + (progress.percent / 100) * span),
              })
          : undefined,
      });
      const stats = clueStats(puzzle.clues);
      const score = clueMixScore(stats, targetClues);
      if (score < bestScore) {
        best = puzzle;
        bestScore = score;
      }
      if (
        stats.visible <= targetClues * 1.05 &&
        (stats.zeros + stats.nines) / Math.max(1, stats.visible) <= 0.28 &&
        stats.zeros > 0 &&
        stats.nines > 0
      ) {
        break;
      }
    } catch (error) {
      lastError = error;
    }
    if (best && !deterministic && performance.now() - startedAt >= budget) break;
  }

  if (!best) {
    if (lastError instanceof Error) throw lastError;
    throw new Error('Could not make a puzzle. Try a smaller board.');
  }
  best.seed = baseSeed;
  return best;
}

export function generatePuzzleFromSeed(
  width: number,
  height: number,
  clueRatio: number,
  difficulty: DifficultyId,
  seed: number,
  timeBudgetMs = 2500,
): Puzzle {
  return generatePuzzle({
    width,
    height,
    clueRatio,
    difficulty,
    seed,
    timeBudgetMs,
  });
}
