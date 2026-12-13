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
  onProgress?: (progress: GenerateProgress) => void;
}

const MAX_SOLUTION_ATTEMPTS = 40;

/**
 * Build a blocky mosaic from a small random grid. Large flat shapes give the
 * clue remover room to work, and the finished board looks like a mosaic.
 */
function makeSolution(width: number, height: number, random: Random): number[] | null {
  const minSide = Math.min(width, height);
  const blocks = Math.min(7, Math.max(3, Math.round(minSide / 3.5)));
  const symmetric = random() < 0.5;
  const low: number[] = [];

  for (let y = 0; y < blocks; y += 1) {
    for (let x = 0; x < blocks; x += 1) {
      if (symmetric && x >= Math.ceil(blocks / 2)) {
        const mirrorX = blocks - 1 - x;
        low.push(low[y * blocks + mirrorX] ?? 0);
      } else {
        low.push(random() < 0.5 ? 1 : 0);
      }
    }
  }

  const solution: number[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const blockX = Math.min(blocks - 1, Math.floor((x / width) * blocks));
      const blockY = Math.min(blocks - 1, Math.floor((y / height) * blocks));
      solution.push(low[blockY * blocks + blockX] ?? 0);
    }
  }

  let filled = 0;
  for (const value of solution) filled += value;
  const filledRatio = filled / (width * height);
  if (filledRatio < 0.24 || filledRatio > 0.76) return null;
  return solution;
}

function restoreForLogic(
  clues: number[],
  allClues: number[],
  removed: number[],
  width: number,
  height: number,
  neighborhoods: ReturnType<typeof buildNeighborhoods>,
): number {
  if (isLogicallySolvable(clues, width, height, neighborhoods, performance.now() + 1600)) {
    return 0;
  }
  if (removed.length === 0) return 0;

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
      performance.now() + 1200,
    );
  };

  let low = 1;
  let high = removed.length;
  if (!tryRestore(high)) return removed.length;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (tryRestore(middle)) high = middle;
    else low = middle + 1;
  }

  for (let index = removed.length - low; index < removed.length; index += 1) {
    const removedIndex = removed[index];
    if (removedIndex === undefined) continue;
    const original = allClues[removedIndex];
    if (original !== undefined) clues[removedIndex] = original;
  }
  return low;
}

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
 * Make a puzzle from scratch. The full clue set is checked first, then clues
 * are removed only when the board keeps exactly one solution. The final board
 * must also be solvable with simple counting, so the player never has to guess.
 */
export function generatePuzzle(options: GenerateOptions): Puzzle {
  const width = clampBoardSize(options.width);
  const height = clampBoardSize(options.height);
  const total = width * height;
  const seed = options.seed ?? randomSeed();
  const random = mulberry32(seed);
  const neighborhoods = buildNeighborhoods(width, height);
  const targetRatio = clampCluePercent(options.clueRatio * 100) / 100;
  const timeBudget = Math.max(400, options.timeBudgetMs ?? 2500);
  const startedAt = performance.now();
  const deadline = startedAt + timeBudget;
  const notify = (progress: GenerateProgress) => options.onProgress?.(progress);

  let allClues: number[] | null = null;
  let finalSolution: number[] | null = null;
  let initialClueCount = 0;

  for (let attempt = 0; attempt < MAX_SOLUTION_ATTEMPTS; attempt += 1) {
    const candidate = makeSolution(width, height, random);
    if (!candidate) continue;

    const clues = clueValuesFromSolution(candidate, width, height, neighborhoods);
    const unique = countSolutions(clues, width, height, {
      limit: 2,
      neighborhoods,
      deadline: performance.now() + 2200,
    });
    if (unique.timedOut || unique.count !== 1) continue;
    if (!isLogicallySolvable(clues, width, height, neighborhoods, performance.now() + 800)) {
      continue;
    }
    allClues = clues;
    finalSolution = candidate;
    initialClueCount = clues.length;
    break;
  }

  if (!allClues || !finalSolution) {
    throw new Error('Could not make a puzzle. Try a smaller board.');
  }

  const clues = allClues.slice();
  let clueCount = initialClueCount;
  const targetClues = Math.max(
    4,
    Math.round(total * Math.min(0.65, Math.max(0.15, targetRatio))),
  );
  const order = shuffle(
    Array.from({ length: total }, (_, index) => index),
    random,
  );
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
    if (performance.now() >= deadline) break;

    attempts += 1;
    const oldClue = clues[index];
    if (oldClue === undefined || oldClue < 0) continue;

    clues[index] = -1;
    const result = countSolutions(clues, width, height, {
      limit: 2,
      neighborhoods,
      deadline,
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

  clueCount += restoreForLogic(clues, allClues, removed, width, height, neighborhoods);

  let finalCheck = countSolutions(clues, width, height, {
    limit: 2,
    neighborhoods,
    deadline: performance.now() + 2200,
  });

  if (finalCheck.timedOut || finalCheck.count !== 1) {
    for (let index = 0; index < clues.length; index += 1) {
      const original = allClues[index];
      if (original !== undefined) clues[index] = original;
    }
    clueCount = initialClueCount;
    finalCheck = countSolutions(clues, width, height, {
      limit: 2,
      neighborhoods,
      deadline: performance.now() + 2200,
    });
    if (finalCheck.timedOut || finalCheck.count !== 1) {
      throw new Error('Could not confirm a single solution. Try a smaller board.');
    }
  }

  if (!isLogicallySolvable(clues, width, height, neighborhoods)) {
    throw new Error('Could not make a puzzle without guessing. Try a smaller board.');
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
    generatedAt: Date.now(),
  };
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
