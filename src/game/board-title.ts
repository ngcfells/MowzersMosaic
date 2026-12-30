import { TAF_LEVEL_NAMES, isTafLevel } from './taf-levels';
import { difficultyName, type DifficultyId } from './types';

/**
 * The words the puzzle menu uses, so every other place names a board the same
 * way: a Size (Small, Medium, Large, Extra large, Custom) and a Difficulty
 * (Relaxing, Thoughtful, Challenging, Extreme, Insane).
 */
export interface BoardNaming {
  difficulty: DifficultyId;
  width: number;
  height: number;
  /** The difficulty picked in the menu (stored as the Taf level). */
  tafLevel?: unknown;
  /** The clue share, shown for a board from before 2026-12-30 that has no difficulty (its clue amount was set by hand). */
  clueRatio?: number;
  /** The clue share that was asked for; named in place of clueRatio when known. */
  targetClueRatio?: number;
}

/** The Size as the menu names it: "Small", or "Custom 12×8" for a custom board. */
export function sizeTitle(board: Pick<BoardNaming, 'difficulty' | 'width' | 'height'>): string {
  const name = difficultyName(board.difficulty, board.width, board.height);
  return name === 'Custom' ? `Custom ${board.width}×${board.height}` : name;
}

/** The Difficulty as the menu names it, or the clue share when it has none. */
export function difficultyTitle(
  board: Pick<BoardNaming, 'tafLevel' | 'clueRatio' | 'targetClueRatio'>,
): string | null {
  if (isTafLevel(board.tafLevel)) return TAF_LEVEL_NAMES[board.tafLevel];
  const ratio = board.targetClueRatio ?? board.clueRatio;
  if (typeof ratio === 'number' && Number.isFinite(ratio)) {
    return `${Math.round(ratio * 100)}% clues`;
  }
  return null;
}

/** "Small · Extreme", "Custom 12×8 · Relaxing" or "Custom 12×8 · 45% clues". */
export function boardTitle(board: BoardNaming): string {
  const size = sizeTitle(board);
  const difficulty = difficultyTitle(board);
  return difficulty ? `${size} · ${difficulty}` : size;
}
