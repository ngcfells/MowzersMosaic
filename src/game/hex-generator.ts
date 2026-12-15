import { makeBoardFromSeedText, seedFromText } from './mosaic-maker';
import { randomSeedText, nextSeedText } from './seeds';
import {
  clampBoardSize,
  clampCluePercent,
  type DifficultyId,
  type GenerateProgress,
  type Puzzle,
} from './types';

/**
 * The hexadecimal Mosaic method, used for every choice except Extreme. A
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

/** Turn a 32-bit numeric seed into a stable 30-character hex seed. */
function seedTextFromNumber(seed: number): string {
  const short = (seed >>> 0).toString(16).padStart(8, '0');
  return nextSeedText(short);
}

export function generateHexPuzzle(options: HexGenerateOptions): Puzzle {
  const width = clampBoardSize(options.width);
  const height = clampBoardSize(options.height);
  const total = width * height;
  const clueRatio = clampCluePercent(options.clueRatio * 100) / 100;
  const targetClues = Math.max(4, Math.round(total * clueRatio));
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
    generatedAt: Date.now(),
  };
}
