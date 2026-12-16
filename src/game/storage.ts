import type { Bookmark, CellState, Move } from './state';
import type { DifficultyId, Puzzle } from './types';

interface SavedGame {
  version: 1;
  puzzle: Puzzle;
  cells: number[];
  savedAt: number;
  elapsedMs?: number;
  timerTracked?: boolean;
  scoreSaved?: boolean;
  hintsUsed?: number;
  checksUsed?: number;
  mistakes?: number;
  moves?: number;
  history?: Move[][];
  future?: Move[][];
  bookmark?: Bookmark | null;
}

/** Undo and redo steps and the bookmark, kept with the board so a reload keeps them. */
export interface SavedPlayHistory {
  history: Move[][];
  future: Move[][];
  bookmark: Bookmark | null;
}

/** The most undo steps kept in storage; older ones are dropped. */
export const MAX_SAVED_STEPS = 1000;

export interface SavedRunState {
  timerTracked: boolean;
  scoreSaved: boolean;
  hintsUsed?: number;
  checksUsed?: number;
  mistakes?: number;
  moves?: number;
}

function readCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(0, Math.round(value))
    : 0;
}

const GAME_KEY = 'mosaic-plus-game-v1';

function isDifficulty(value: unknown): value is DifficultyId {
  return (
    value === 'small' ||
    value === 'medium' ||
    value === 'large' ||
    value === 'extra-large' ||
    value === 'gentle' ||
    value === 'easy' ||
    value === 'hard' ||
    value === 'expert' ||
    value === 'master' ||
    value === 'custom'
  );
}

function isPuzzle(value: unknown): value is Puzzle {
  if (!value || typeof value !== 'object') return false;
  const puzzle = value as Partial<Puzzle>;
  if (
    typeof puzzle.width !== 'number' ||
    typeof puzzle.height !== 'number' ||
    !Number.isInteger(puzzle.width) ||
    !Number.isInteger(puzzle.height) ||
    puzzle.width < 5 ||
    puzzle.width > 30 ||
    puzzle.height < 5 ||
    puzzle.height > 30
  ) {
    return false;
  }

  const total = puzzle.width * puzzle.height;
  if (
    !Array.isArray(puzzle.clues) ||
    puzzle.clues.length !== total ||
    !Array.isArray(puzzle.solution) ||
    puzzle.solution.length !== total ||
    !isDifficulty(puzzle.difficulty) ||
    typeof puzzle.seed !== 'number' ||
    !Number.isFinite(puzzle.seed) ||
    typeof puzzle.clueRatio !== 'number' ||
    !Number.isFinite(puzzle.clueRatio) ||
    typeof puzzle.generatedAt !== 'number'
  ) {
    return false;
  }

  for (const clue of puzzle.clues) {
    if (!Number.isInteger(clue) || clue < -1 || clue > 9) return false;
  }
  for (const value of puzzle.solution) {
    if (value !== 0 && value !== 1) return false;
  }

  return true;
}

export function saveGame(
  puzzle: Puzzle,
  cells: CellState[],
  elapsedMs = 0,
  run: SavedRunState = { timerTracked: true, scoreSaved: false },
  play?: SavedPlayHistory,
): void {
  const saved: SavedGame = {
    version: 1,
    puzzle,
    cells: cells.slice(),
    savedAt: Date.now(),
    elapsedMs: Math.max(0, Math.round(Number.isFinite(elapsedMs) ? elapsedMs : 0)),
    timerTracked: run.timerTracked,
    scoreSaved: run.scoreSaved,
    hintsUsed: readCount(run.hintsUsed),
    checksUsed: readCount(run.checksUsed),
    mistakes: readCount(run.mistakes),
    moves: readCount(run.moves),
    ...(play
      ? {
          history: play.history.slice(-MAX_SAVED_STEPS),
          future: play.future.slice(-MAX_SAVED_STEPS),
          // Dropped old steps move the bookmark's depth down by the same count.
          bookmark: play.bookmark && {
            cells: play.bookmark.cells.slice(),
            depth: Math.max(
              0,
              play.bookmark.depth - Math.max(0, play.history.length - MAX_SAVED_STEPS),
            ),
          },
        }
      : {}),
  };
  try {
    localStorage.setItem(GAME_KEY, JSON.stringify(saved));
  } catch {
    // The game remains playable when storage is full or disabled.
  }
}

export function loadGame(): {
  puzzle: Puzzle;
  cells: CellState[];
  elapsedMs: number;
  timerTracked: boolean;
  scoreSaved: boolean;
  hintsUsed: number;
  checksUsed: number;
  mistakes: number;
  moves: number;
  statsTracked: boolean;
  play: SavedPlayHistory;
} | null {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedGame>;
    if (
      parsed.version !== 1 ||
      !isPuzzle(parsed.puzzle) ||
      !Array.isArray(parsed.cells) ||
      parsed.cells.length !== parsed.puzzle.width * parsed.puzzle.height
    ) {
      return null;
    }
    const cells: CellState[] = [];
    for (const value of parsed.cells) {
      if (value !== 0 && value !== 1 && value !== 2) return null;
      cells.push(value);
    }
    const elapsedMs =
      typeof parsed.elapsedMs === 'number' && Number.isFinite(parsed.elapsedMs)
        ? Math.max(0, Math.round(parsed.elapsedMs))
        : 0;
    const timerTracked =
      typeof parsed.timerTracked === 'boolean'
        ? parsed.timerTracked
        : !cells.some((value) => value !== 0);
    const scoreSaved = parsed.scoreSaved === true;
    const hintsUsed = readCount(parsed.hintsUsed);
    const checksUsed = readCount(parsed.checksUsed);
    const mistakes = readCount(parsed.mistakes);
    const moves = readCount(parsed.moves);
    const statsTracked =
      typeof parsed.hintsUsed === 'number' &&
      Number.isFinite(parsed.hintsUsed) &&
      typeof parsed.checksUsed === 'number' &&
      Number.isFinite(parsed.checksUsed) &&
      typeof parsed.mistakes === 'number' &&
      Number.isFinite(parsed.mistakes) &&
      typeof parsed.moves === 'number' &&
      Number.isFinite(parsed.moves);
    const size = cells.length;
    const play: SavedPlayHistory = {
      history: readSteps(parsed.history, size),
      future: readSteps(parsed.future, size),
      bookmark: readBookmark(parsed.bookmark, size),
    };
    return {
      puzzle: parsed.puzzle,
      cells,
      elapsedMs,
      timerTracked,
      scoreSaved,
      hintsUsed,
      checksUsed,
      mistakes,
      moves,
      statsTracked,
      play,
    };
  } catch {
    return null;
  }
}

function isCellState(value: unknown): value is CellState {
  return value === 0 || value === 1 || value === 2;
}

/** Saved undo steps, or none at all if any step is damaged. */
function readSteps(value: unknown, size: number): Move[][] {
  if (!Array.isArray(value)) return [];
  const steps: Move[][] = [];
  for (const step of value.slice(-MAX_SAVED_STEPS)) {
    if (!Array.isArray(step) || step.length === 0) return [];
    const moves: Move[] = [];
    for (const move of step) {
      const { index, from, to } = (move ?? {}) as Partial<Move>;
      if (
        typeof index !== 'number' ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= size ||
        !isCellState(from) ||
        !isCellState(to)
      ) {
        return [];
      }
      moves.push({ index, from, to });
    }
    steps.push(moves);
  }
  return steps;
}

function readBookmark(value: unknown, size: number): Bookmark | null {
  if (!value || typeof value !== 'object') return null;
  const { cells, depth } = value as Partial<Bookmark>;
  if (!Array.isArray(cells) || cells.length !== size || !cells.every(isCellState)) return null;
  if (typeof depth !== 'number' || !Number.isInteger(depth) || depth < 0) return null;
  return { cells: cells.slice(), depth };
}
