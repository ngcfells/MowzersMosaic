import type { DifficultyId, GenerateProgress, Puzzle } from './types';

/** Make a board of a size and clue share (the hexadecimal maker). */
export interface GenerateRequest {
  type: 'generate';
  width: number;
  height: number;
  clueRatio: number;
  difficulty: DifficultyId;
  seed: number;
}

/** Make a Taf level board, or replay one exact board from its seed text. */
export interface TafRequest {
  type: 'taf';
  level?: string;
  seedText?: string;
  width?: number;
  height?: number;
  timeBudgetMs?: number;
}

/** Make the daily mosaic. It has its own locked maker (daily-frozen.ts). */
export interface DailyRequest {
  type: 'daily';
  seed: number;
}

export type PuzzleRequest = GenerateRequest | TafRequest | DailyRequest;

export type WorkerReply =
  | { type: 'progress'; progress: GenerateProgress }
  | { type: 'done'; puzzle: Puzzle }
  /** No board of the level turned up in the time allowed. */
  | { type: 'too-long' }
  | { type: 'error'; message: string };

/** Start the puzzle worker, or return null where workers cannot start. */
export function startPuzzleWorker(): Worker | null {
  try {
    return new Worker(new URL('./puzzle.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    return null;
  }
}
