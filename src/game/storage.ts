import { readJson, writeJson } from './local-store';
import type { Bookmark, CellState, Move } from './state';
import { cleanText } from './text';
import { isBoardSide, isDifficultyId, type Puzzle } from './types';

interface SavedGame {
  version: 1;
  puzzle: Puzzle;
  cells: number[];
  savedAt: number;
  elapsedMs?: number;
  scoreSaved?: boolean;
  hintsUsed?: number;
  checksUsed?: number;
  mistakes?: number;
  moves?: number;
  history?: Move[][];
  future?: Move[][];
  bookmark?: Bookmark | null;
  trail?: number[][];
}

/** Undo and redo steps and the bookmark, kept with the board so a reload keeps them. */
export interface SavedPlayHistory {
  history: Move[][];
  future: Move[][];
  bookmark: Bookmark | null;
  /** Everything that happened, undos too. Missing from boards saved before 2026-12-25. */
  trail?: Move[][];
}

/** The most undo steps kept in storage; older ones are dropped. */
export const MAX_SAVED_STEPS = 1000;
/** The most steps kept for the cat to play back. */
export const MAX_SAVED_TRAIL = 3000;

export interface SavedRunState {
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

/** The words a saved board may carry. They come from a backup file too, so anything but a short plain text is dropped. */
const PUZZLE_WORDS = ['daily', 'pack', 'picture', 'pictureName', 'seedText', 'levelName', 'tafLevel'] as const;
const MAX_WORDS_LENGTH = 80;

function cleanPuzzleWords(puzzle: Puzzle): void {
  for (const field of PUZZLE_WORDS) {
    const words = cleanText(puzzle[field], MAX_WORDS_LENGTH);
    if (words) puzzle[field] = words;
    else delete puzzle[field];
  }
}

function isPuzzle(value: unknown): value is Puzzle {
  if (!value || typeof value !== 'object') return false;
  const puzzle = value as Partial<Puzzle>;
  if (!isBoardSide(puzzle.width) || !isBoardSide(puzzle.height)) return false;

  const total = puzzle.width * puzzle.height;
  if (
    !Array.isArray(puzzle.clues) ||
    puzzle.clues.length !== total ||
    !Array.isArray(puzzle.solution) ||
    puzzle.solution.length !== total ||
    !isDifficultyId(puzzle.difficulty) ||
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
  run: SavedRunState = { scoreSaved: false },
  play?: SavedPlayHistory,
): void {
  const saved: SavedGame = {
    version: 1,
    puzzle,
    cells: cells.slice(),
    savedAt: Date.now(),
    elapsedMs: Math.max(0, Math.round(Number.isFinite(elapsedMs) ? elapsedMs : 0)),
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
          ...(play.trail ? { trail: packTrail(play.trail) } : {}),
        }
      : {}),
  };
  // The game remains playable when storage is full or disabled.
  writeJson(GAME_KEY, saved);
}

export function loadGame(): {
  puzzle: Puzzle;
  cells: CellState[];
  elapsedMs: number;
  scoreSaved: boolean;
  hintsUsed: number;
  checksUsed: number;
  mistakes: number;
  moves: number;
  play: SavedPlayHistory;
} | null {
  try {
    const stored = readJson(GAME_KEY);
    if (!stored || typeof stored !== 'object') return null;
    const parsed = stored as Partial<SavedGame>;
    if (
      parsed.version !== 1 ||
      !isPuzzle(parsed.puzzle) ||
      !Array.isArray(parsed.cells) ||
      parsed.cells.length !== parsed.puzzle.width * parsed.puzzle.height
    ) {
      return null;
    }
    cleanPuzzleWords(parsed.puzzle);
    const cells: CellState[] = [];
    for (const value of parsed.cells) {
      if (value !== 0 && value !== 1 && value !== 2) return null;
      cells.push(value);
    }
    const elapsedMs =
      typeof parsed.elapsedMs === 'number' && Number.isFinite(parsed.elapsedMs)
        ? Math.max(0, Math.round(parsed.elapsedMs))
        : 0;
    const scoreSaved = parsed.scoreSaved === true;
    const hintsUsed = readCount(parsed.hintsUsed);
    const checksUsed = readCount(parsed.checksUsed);
    const mistakes = readCount(parsed.mistakes);
    const moves = readCount(parsed.moves);
    const size = cells.length;
    const play: SavedPlayHistory = {
      history: readSteps(parsed.history, size),
      future: readSteps(parsed.future, size),
      bookmark: readBookmark(parsed.bookmark, size),
    };
    const trail = readTrail(parsed.trail, size);
    if (trail) play.trail = trail;
    return {
      puzzle: parsed.puzzle,
      cells,
      elapsedMs,
      scoreSaved,
      hintsUsed,
      checksUsed,
      mistakes,
      moves,
      play,
    };
  } catch {
    return null;
  }
}

function isCellState(value: unknown): value is CellState {
  return value === 0 || value === 1 || value === 2;
}

/** One number for each move, because it is saved with every one of them. */
function packTrail(trail: readonly Move[][]): number[][] {
  return trail.slice(-MAX_SAVED_TRAIL).map((step) => step.map(({ index, from, to }) => index * 9 + from * 3 + to));
}

function readTrail(value: unknown, size: number): Move[][] | null {
  if (!Array.isArray(value)) return null;
  const trail: Move[][] = [];
  for (const step of value.slice(-MAX_SAVED_TRAIL)) {
    if (!Array.isArray(step) || !step.every((move) => Number.isInteger(move) && move >= 0 && move < size * 9)) return null;
    trail.push(
      (step as number[]).map((move) => ({
        index: Math.floor(move / 9),
        from: (Math.floor(move / 3) % 3) as CellState,
        to: (move % 3) as CellState,
      })),
    );
  }
  return trail;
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
  // Earlier versions put a bookmark on every empty board by themselves: the player has set none.
  if (depth === 0 && cells.every((cell) => cell === 0)) return null;
  return { cells: cells.slice(), depth };
}
