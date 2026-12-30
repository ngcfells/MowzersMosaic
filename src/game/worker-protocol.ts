import type { Puzzle } from './types';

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

export type PuzzleRequest = TafRequest | DailyRequest;

export type WorkerReply =
  /** How many boards were made so far that were not right for the level. */
  | { type: 'tries'; tries: number }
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
