import { generatePremiumBoard, replayPremiumBoard, type PremiumBoard } from './premium';
import { TAF_LEVEL_NAMES, isTafLevel } from './taf-levels';
import type { Puzzle } from './types';

interface TafRequest {
  type: 'taf';
  level?: string;
  seedText?: string;
}

type TafReply = { type: 'done'; puzzle: Puzzle } | { type: 'error'; message: string };

interface WorkerScope {
  onmessage: ((event: MessageEvent<TafRequest>) => void) | null;
  postMessage: (message: TafReply) => void;
}

const scope = self as unknown as WorkerScope;

/** The board carries its level name and its seed, so the screen can show both. */
function toPuzzle(board: PremiumBoard): Puzzle {
  return {
    ...board.puzzle,
    seedText: board.seedText,
    levelName: TAF_LEVEL_NAMES[board.level],
    tafLevel: board.level,
  };
}

scope.onmessage = (event: MessageEvent<TafRequest>) => {
  const request = event.data;
  if (!request || request.type !== 'taf') return;
  try {
    // A seed replays one exact board. A level searches for a new one.
    const board = request.seedText
      ? replayPremiumBoard(request.seedText)
      : generatePremiumBoard({
          level: isTafLevel(request.level) ? request.level : 'thoughtful',
          timeBudgetMs: 12_000,
        });
    scope.postMessage({ type: 'done', puzzle: toPuzzle(board) });
  } catch (error) {
    scope.postMessage({
      type: 'error',
      message: error instanceof Error ? error.message : 'Could not build a Taf board.',
    });
  }
};
