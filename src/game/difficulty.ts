import { buildNeighborhoods } from './solver';
import { isTafLevel } from './taf-levels';
import type { Puzzle } from './types';

export interface PlayerLogicRun {
  timeMs: number;
  timed: boolean;
  mistakes: number;
  moves: number;
  hintsUsed: number;
  checksUsed: number;
  /** False for old saved boards that did not record play statistics. */
  tracked: boolean;
}

export interface PlayerLogicScore {
  score: number;
  boardDifficulty: number;
  timeAdjustment: number;
  mistakeAdjustment: number;
  stepAdjustment: number;
  helpAdjustment: number;
  cleanBonus: number;
}

const TAF_LEVEL_BONUS: Record<string, number> = {
  relaxing: 0,
  thoughtful: 1,
  challenging: 2,
  extreme: 3,
  insane: 4,
};

/** A 1 to 8 starting difficulty for the board itself. */
export function boardLogicDifficulty(puzzle: Puzzle): number {
  const total = puzzle.width * puzzle.height;
  const clueCount = puzzle.clues.filter((clue) => clue >= 0).length;
  const density = total > 0 ? clueCount / total : 1;
  let base =
    total <= 49
      ? 1
      : total <= 100
        ? 2
        : total <= 180
          ? 3
          : total <= 280
            ? 4
            : total <= 420
              ? 5
              : total <= 600
                ? 6
                : total <= 800
                  ? 7
                  : 8;
  if (density < 0.3) base += 1;
  else if (density > 0.65) base -= 1;
  if (isTafLevel(puzzle.tafLevel)) base += TAF_LEVEL_BONUS[puzzle.tafLevel] ?? 0;
  return Math.min(8, Math.max(1, base));
}

/** Count the squares a player must mark for every clue to be met. */
function neededMarks(puzzle: Puzzle): number {
  const total = puzzle.width * puzzle.height;
  const neighborhoods = buildNeighborhoods(puzzle.width, puzzle.height);
  const covered = new Uint8Array(total);
  for (let index = 0; index < total; index += 1) {
    if ((puzzle.clues[index] ?? -1) < 0) continue;
    for (const cell of neighborhoods[index] ?? []) covered[cell] = 1;
  }
  let count = 0;
  for (const value of covered) count += value;
  return count;
}

/**
 * Score the player from 1 to 10 after a win. The board sets the starting
 * difficulty; time, mistakes, extra marks, hints and checks move it up or down.
 * A fast, clean solve of an easy board scores lower than the same solve of a
 * large or Extreme board.
 */
export function ratePlayerLogic(puzzle: Puzzle, run: PlayerLogicRun): PlayerLogicScore {
  const total = Math.max(1, puzzle.width * puzzle.height);
  const boardDifficulty = boardLogicDifficulty(puzzle);

  let timeAdjustment = 0;
  if (run.timed && Number.isFinite(run.timeMs) && run.timeMs > 0) {
    const parMs = total * (0.5 + 0.1 * boardDifficulty) * 1000;
    const ratio = run.timeMs / parMs;
    if (ratio <= 0.67) timeAdjustment = 2;
    else if (ratio <= 1) timeAdjustment = 1;
    else if (ratio <= 1.5) timeAdjustment = 0;
    else if (ratio <= 2) timeAdjustment = -1;
    else timeAdjustment = -2;
  }

  let mistakeAdjustment = 0;
  let stepAdjustment = 0;
  let helpAdjustment = 0;
  let cleanBonus = 0;

  if (run.tracked) {
    const mistakes = Math.max(0, Math.round(run.mistakes));
    const mistakesPer100 = (mistakes * 100) / total;
    if (mistakesPer100 > 3) mistakeAdjustment = -2;
    else if (mistakesPer100 > 1) mistakeAdjustment = -1;

    const needed = Math.max(1, neededMarks(puzzle));
    const extra = Math.max(0, Math.round(run.moves) - needed);
    const extraShare = extra / needed;
    if (extraShare > 0.2) stepAdjustment = -2;
    else if (extraShare > 0.05) stepAdjustment = -1;

    const help = Math.max(0, Math.round(run.hintsUsed)) + Math.max(0, Math.round(run.checksUsed));
    if (help >= 3) helpAdjustment = -2;
    else if (help > 0) helpAdjustment = -1;

    if (mistakes === 0 && help === 0 && extra === 0) cleanBonus = 1;
  }

  const score = Math.min(
    10,
    Math.max(
      1,
      Math.round(
        boardDifficulty +
          timeAdjustment +
          mistakeAdjustment +
          stepAdjustment +
          helpAdjustment +
          cleanBonus,
      ),
    ),
  );
  return {
    score,
    boardDifficulty,
    timeAdjustment,
    mistakeAdjustment,
    stepAdjustment,
    helpAdjustment,
    cleanBonus,
  };
}
