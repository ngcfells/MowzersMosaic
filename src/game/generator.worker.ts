import { generatePuzzle, type GenerateProgress } from './generator';
import type { DifficultyId, Puzzle } from './types';

interface GenerateRequest {
  type: 'generate';
  width: number;
  height: number;
  clueRatio: number;
  difficulty: DifficultyId;
  seed: number;
  timeBudgetMs: number;
  deterministic?: boolean;
  minFilledRatio?: number;
  maxFilledRatio?: number;
}

type WorkerReply =
  | { type: 'progress'; progress: GenerateProgress }
  | { type: 'done'; puzzle: Puzzle }
  | { type: 'error'; message: string };

interface WorkerScope {
  onmessage: ((event: MessageEvent<GenerateRequest>) => void) | null;
  postMessage: (message: WorkerReply) => void;
}

const scope = self as unknown as WorkerScope;

scope.onmessage = (event: MessageEvent<GenerateRequest>) => {
  const request = event.data;
  if (!request || request.type !== 'generate') return;

  try {
    const puzzle = generatePuzzle({
      width: request.width,
      height: request.height,
      clueRatio: request.clueRatio,
      difficulty: request.difficulty,
      seed: request.seed,
      timeBudgetMs: request.timeBudgetMs,
      deterministic: request.deterministic === true,
      minFilledRatio: request.minFilledRatio,
      maxFilledRatio: request.maxFilledRatio,
      onProgress: (progress) => {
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
