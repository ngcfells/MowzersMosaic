import { buildNeighborhoods, type Neighborhoods } from './solver';
import type { Puzzle } from './types';

export type CellState = 0 | 1 | 2;
export type ClueStatus = 'none' | 'open' | 'met' | 'warning';
export type BookmarkPosition = 'none' | 'at' | 'past' | 'before';

export interface Bookmark {
  cells: CellState[];
  /** How many undo steps deep the board was when the bookmark was set. */
  depth: number;
}

export interface Move {
  index: number;
  from: CellState;
  to: CellState;
}

export interface ClueInfo {
  clue: number;
  filled: number;
  unknown: number;
  total: number;
  status: ClueStatus;
  active: boolean;
}

export const CELL_UNKNOWN: CellState = 0;
export const CELL_FILLED: CellState = 1;
export const CELL_CLEAR: CellState = 2;

export function stateName(state: CellState): string {
  if (state === CELL_FILLED) return 'filled';
  if (state === CELL_CLEAR) return 'clear';
  return 'unknown';
}

/** Met when all of its area is marked and fits, a warning when it cannot be met any more. */
export function clueStatus(clue: number, filled: number, unknown: number): ClueStatus {
  if (filled > clue) return 'warning';
  if (unknown > 0) return 'open';
  return filled === clue ? 'met' : 'warning';
}

/** What a tap does: unknown -> filled -> clear -> unknown. */
export function desiredStateForTap(current: CellState): CellState {
  return ((current + 1) % 3) as CellState;
}

/** What a press and hold does, the tap's steps backwards: unknown -> clear -> filled -> unknown. */
export function desiredStateForHold(current: CellState): CellState {
  return ((current + 2) % 3) as CellState;
}

export class GameState {
  readonly puzzle: Puzzle;
  readonly neighborhoods: Neighborhoods;
  cells: CellState[];
  history: Move[][] = [];
  future: Move[][] = [];
  /** Everything that happened, undos and redos too, in order: what the cat plays back. */
  trail: Move[][] = [];
  /** None until the player sets one. */
  bookmark: Bookmark | null = null;
  private batch: Move[] | null = null;

  constructor(puzzle: Puzzle, cells?: number[]) {
    this.puzzle = puzzle;
    this.neighborhoods = buildNeighborhoods(puzzle.width, puzzle.height);
    this.cells = new Array<CellState>(puzzle.width * puzzle.height).fill(CELL_UNKNOWN);
    if (cells && cells.length === this.cells.length) {
      for (let index = 0; index < cells.length; index += 1) {
        const value = cells[index];
        if (value === 0 || value === 1 || value === 2) {
          this.cells[index] = value;
        }
      }
    }
  }

  get size(): number {
    return this.cells.length;
  }

  hasProgress(): boolean {
    return this.history.length > 0 || this.cells.some((value) => value !== CELL_UNKNOWN);
  }

  canUndo(): boolean {
    return this.history.length > 0;
  }

  canRedo(): boolean {
    return this.future.length > 0;
  }

  cellAt(index: number): CellState {
    return this.cells[index] ?? CELL_UNKNOWN;
  }

  setCell(index: number, next: CellState, record = true): boolean {
    if (index < 0 || index >= this.cells.length) return false;
    const current = this.cellAt(index);
    if (current === next) return false;

    this.cells[index] = next;
    if (record) {
      const move: Move = { index, from: current, to: next };
      if (this.batch) this.batch.push(move);
      else {
        this.history.push([move]);
        this.trail.push([move]);
        this.future = [];
      }
    }
    return true;
  }

  /** Start one undo step that can hold a whole drag stroke. */
  beginBatch(): void {
    if (this.batch) this.endBatch();
    this.batch = [];
  }

  /** Close the drag stroke. Returns true when at least one square changed. */
  endBatch(): boolean {
    const batch = this.batch;
    this.batch = null;
    if (!batch || batch.length === 0) return false;
    this.history.push(batch);
    this.trail.push(batch);
    this.future = [];
    return true;
  }

  undo(): Move[] | null {
    const moves = this.history.pop();
    if (!moves || moves.length === 0) return null;
    for (let index = moves.length - 1; index >= 0; index -= 1) {
      const move = moves[index];
      if (move) this.cells[move.index] = move.from;
    }
    this.future.push(moves);
    this.trail.push(moves.map(({ index, from, to }) => ({ index, from: to, to: from })).reverse());
    return moves;
  }

  /** Takes the last move back as if it had never been made: nothing to redo, and no trace in the game's own trail. */
  takeBack(): Move[] {
    const moves = this.history.pop() ?? [];
    for (const { index, from } of [...moves].reverse()) this.cells[index] = from;
    if (moves.length) this.trail.pop();
    return moves;
  }

  redo(): Move[] | null {
    const moves = this.future.pop();
    if (!moves || moves.length === 0) return null;
    for (const move of moves) this.cells[move.index] = move.to;
    this.history.push(moves);
    this.trail.push(moves);
    return moves;
  }

  /** Whether a tile has the wrong mark. An unknown tile is not wrong. */
  isWrong(index: number, cells: readonly CellState[] = this.cells): boolean {
    const state = cells[index] ?? CELL_UNKNOWN;
    return state !== CELL_UNKNOWN && state !== (this.puzzle.solution[index] === 1 ? CELL_FILLED : CELL_CLEAR);
  }

  /** Every tile with a wrong mark. */
  wrongTiles(cells: readonly CellState[] = this.cells): number[] {
    return cells.flatMap((_, index) => (this.isWrong(index, cells) ? [index] : []));
  }

  /**
   * The way back to just before the first mistake: how many undos until no tile is wrong, and the tiles that the first wrong move got
   * wrong. A mistake that was put right long ago is not in it. Null when nothing is wrong, or the moves do not go back that far.
   */
  wayBack(): { steps: number; first: number[] } | null {
    const cells = this.cells.slice();
    let first = this.wrongTiles(cells);
    if (first.length === 0) return null;
    for (let steps = 1; steps <= this.history.length; steps += 1) {
      for (const { index, from } of [...this.history[this.history.length - steps]!].reverse()) cells[index] = from;
      const wrong = this.wrongTiles(cells);
      if (wrong.length === 0) return { steps, first };
      first = wrong;
    }
    return null;
  }

  /** Makes every wrong tile unknown again, as one undo step. The right ones stay, also those that were right by chance. */
  clearWrong(): number[] {
    const wrong = this.wrongTiles();
    this.beginBatch();
    for (const index of wrong) this.setCell(index, CELL_UNKNOWN);
    this.endBatch();
    return wrong;
  }

  /** Save this board as the bookmark, replacing any earlier one. */
  setBookmark(): void {
    this.bookmark = { cells: this.cells.slice(), depth: this.history.length };
  }

  /**
   * Where play is against the bookmark: on it, past it (more moves since it was
   * set, or a different line of play), or before it (undone back behind it).
   */
  bookmarkPosition(): BookmarkPosition {
    const mark = this.bookmark;
    if (!mark) return 'none';
    if (mark.cells.every((value, index) => this.cells[index] === value)) return 'at';
    return this.history.length < mark.depth ? 'before' : 'past';
  }

  /**
   * Put the bookmarked board back as one undo step, so Undo returns to where
   * play was. Returns the squares that changed.
   */
  restoreBookmark(): number[] {
    const mark = this.bookmark;
    if (!mark) return [];
    const moves: Move[] = [];
    for (let index = 0; index < this.cells.length; index += 1) {
      const from = this.cellAt(index);
      const to = mark.cells[index] ?? CELL_UNKNOWN;
      if (from === to) continue;
      this.cells[index] = to;
      moves.push({ index, from, to });
    }
    if (moves.length === 0) return [];
    if (this.batch) this.endBatch();
    this.history.push(moves);
    this.trail.push(moves);
    this.future = [];
    // The depth stays as set: the board now matches, so it reads "on the
    // bookmark", and undoing the restore reads "past" again, as it should.
    return moves.map((move) => move.index);
  }

  clueInfo(index: number): ClueInfo {
    const clue = this.puzzle.clues[index] ?? -1;
    if (clue < 0) {
      return {
        clue: -1,
        filled: 0,
        unknown: 0,
        total: 0,
        status: 'none',
        active: false,
      };
    }
    let filled = 0;
    let unknown = 0;
    let total = 0;
    for (const neighbor of this.neighborhoods[index] ?? []) {
      total += 1;
      const value = this.cellAt(neighbor);
      if (value === CELL_FILLED) filled += 1;
      else if (value === CELL_UNKNOWN) unknown += 1;
    }

    const status = clueStatus(clue, filled, unknown);
    return {
      clue,
      filled,
      unknown,
      total,
      status,
      active: status === 'met' || status === 'warning',
    };
  }

  clueTotals(): { met: number; total: number; warnings: number } {
    let met = 0;
    let total = 0;
    let warnings = 0;
    for (let index = 0; index < this.puzzle.clues.length; index += 1) {
      const clue = this.puzzle.clues[index];
      if (clue === undefined || clue < 0) continue;
      total += 1;
      const info = this.clueInfo(index);
      if (!info.active) continue;
      if (info.status === 'met') met += 1;
      if (info.status === 'warning') warnings += 1;
    }
    return { met, total, warnings };
  }

  isComplete(): boolean {
    for (let index = 0; index < this.puzzle.clues.length; index += 1) {
      const clue = this.puzzle.clues[index];
      if (clue === undefined || clue < 0) continue;
      if (this.clueInfo(index).status !== 'met') return false;
    }
    return true;
  }

  /** Fill unknown squares from the stored solution, as one undo step. Used at the win. */
  fillUnknown(): number[] {
    const changed: number[] = [];
    this.beginBatch();
    for (let index = 0; index < this.cells.length; index += 1) {
      if (this.cells[index] !== CELL_UNKNOWN) continue;
      const solved = this.puzzle.solution[index] === 1 ? CELL_FILLED : CELL_CLEAR;
      this.setCell(index, solved, true);
      changed.push(index);
    }
    this.endBatch();
    return changed;
  }

}
