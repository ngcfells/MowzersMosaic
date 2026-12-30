import { makeBoardFromSeedText } from '../src/game/mosaic-maker';
import { seedTextFromNumber } from '../src/game/seeds';
import type { DifficultyId, Puzzle } from '../src/game/types';

/** A board for a test that needs any board: the same one for the same seed, with at least `clueRatio` of its clues showing. */
export function plainBoard(options: { width: number; height: number; clueRatio: number; difficulty: DifficultyId; seed: number }): Puzzle {
  const { width, height, clueRatio, difficulty, seed } = options;
  const minClues = Math.max(4, Math.round(width * height * clueRatio));
  const board = makeBoardFromSeedText(seedTextFromNumber(seed), { width, height, aggressive: true, minClues });
  return {
    width,
    height,
    clues: board.clues,
    solution: board.filled,
    seed,
    difficulty,
    clueRatio: board.clueCount / (width * height),
    targetClueRatio: clueRatio,
    generatedAt: Date.now(),
  };
}
