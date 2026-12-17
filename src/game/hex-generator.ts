import { makeBoardFromSeedText, seedFromText } from './mosaic-maker';
import { randomSeedText, seedTextFromNumber } from './seeds';
import {
  clampBoardSize,
  targetClueCount,
  type DifficultyId,
  type GenerateProgress,
  type Puzzle,
} from './types';

/**
 * The hexadecimal Mosaic method, for plain boards (not the daily, which has
 * its own locked copy in daily-frozen.ts). A
 * 30-character hex seed drives the Mosaic maker, and clues are hidden until the
 * board is near the requested clue amount while plain counting still finishes it.
 */
export interface HexGenerateOptions {
  width: number;
  height: number;
  clueRatio: number;
  difficulty: DifficultyId;
  seed?: number;
  onProgress?: (progress: GenerateProgress) => void;
}

export function generateHexPuzzle(options: HexGenerateOptions): Puzzle {
  const width = clampBoardSize(options.width);
  const height = clampBoardSize(options.height);
  const total = width * height;
  const targetClues = targetClueCount(total, options.clueRatio);
  const seedText =
    options.seed !== undefined ? seedTextFromNumber(options.seed) : randomSeedText();
  const notify = (progress: GenerateProgress) => options.onProgress?.(progress);

  notify({
    phase: 'solution',
    clueCount: 0,
    targetClues,
    attempts: 0,
    percent: 4,
  });

  const board = makeBoardFromSeedText(seedText, {
    width,
    height,
    aggressive: true,
    minClues: targetClues,
  });

  notify({
    phase: 'done',
    clueCount: board.clueCount,
    targetClues,
    attempts: 1,
    percent: 100,
  });

  return {
    width,
    height,
    clues: board.clues,
    solution: board.filled,
    seed: options.seed ?? seedFromText(seedText),
    difficulty: options.difficulty,
    clueRatio: board.clueCount / total,
    targetClueRatio: options.clueRatio,
    generatedAt: Date.now(),
  };
}
