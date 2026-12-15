import { generateHexPuzzle } from './hex-generator';
import { generateTafBoard } from './premium';
import { isTafLevel } from './taf-levels';
import type { DifficultyId, GenerateProgress, Puzzle } from './types';

interface GenerateRequest {
  type: 'generate';
  width: number;
  height: number;
  clueRatio: number;
  difficulty: DifficultyId;
  seed: number;
}

interface TafRequest {
  type: 'taf';
  level?: string;
  seedText?: string;
  width?: number;
  height?: number;
  timeBudgetMs?: number;
}

type PuzzleRequest = GenerateRequest | TafRequest;

type WorkerReply =
  | { type: 'progress'; progress: GenerateProgress }
  | { type: 'done'; puzzle: Puzzle }
  | { type: 'error'; message: string };

interface WorkerScope {
  onmessage: ((event: MessageEvent<PuzzleRequest>) => void) | null;
  postMessage: (message: WorkerReply) => void;
}

const scope = self as unknown as WorkerScope;

scope.onmessage = (event: MessageEvent<PuzzleRequest>) => {
  const request = event.data;
  if (!request) return;

  try {
    if (request.type === 'taf') {
      // A seed replays one exact hex board. A level makes a fresh board.
      const board = generateTafBoard({
        level: isTafLevel(request.level) ? request.level : 'thoughtful',
        seedText: request.seedText,
        width: request.width,
        height: request.height,
        timeBudgetMs: request.timeBudgetMs,
      });
      scope.postMessage({ type: 'done', puzzle: board.puzzle });
      return;
    }

    if (request.type !== 'generate') return;
    const puzzle = generateHexPuzzle({
      width: request.width,
      height: request.height,
      clueRatio: request.clueRatio,
      difficulty: request.difficulty,
      seed: request.seed,
      onProgress: (progress: GenerateProgress) => {
        scope.postMessage({ type: 'progress', progress });
      },
    });
    scope.postMessage({ type: 'done', puzzle });
  } catch (error) {
    scope.postMessage({
      type: 'error',
      message: error instanceof Error ? error.message : 'Could not build a puzzle.',
    });
  }
};
