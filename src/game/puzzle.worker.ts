import { generateDailyPuzzle } from './daily-frozen';
import { BoardTookTooLong, generateTafBoard } from './premium';
import { isTafLevel } from './taf-levels';
import type { PuzzleRequest, WorkerReply } from './worker-protocol';

interface WorkerScope {
  onmessage: ((event: MessageEvent<PuzzleRequest>) => void) | null;
  postMessage: (message: WorkerReply) => void;
}

const scope = self as unknown as WorkerScope;

const TELL_EVERY_MS = 300;

scope.onmessage = (event: MessageEvent<PuzzleRequest>) => {
  const request = event.data;
  if (!request) return;

  try {
    if (request.type === 'daily') {
      scope.postMessage({ type: 'done', puzzle: generateDailyPuzzle(request.seed) });
      return;
    }

    // A seed replays one exact hex board. A level makes a fresh board, and says now and then how many it has tried.
    let told = performance.now();
    const puzzle = generateTafBoard({
      level: isTafLevel(request.level) ? request.level : 'thoughtful',
      seedText: request.seedText,
      width: request.width,
      height: request.height,
      timeBudgetMs: request.timeBudgetMs,
      onTry: (tries) => {
        const now = performance.now();
        if (now - told < TELL_EVERY_MS) return;
        told = now;
        scope.postMessage({ type: 'tries', tries });
      },
    });
    scope.postMessage({ type: 'done', puzzle });
  } catch (error) {
    if (error instanceof BoardTookTooLong) {
      scope.postMessage({ type: 'too-long' });
      return;
    }
    scope.postMessage({
      type: 'error',
      message: error instanceof Error ? error.message : 'Could not build a puzzle.',
    });
  }
};
