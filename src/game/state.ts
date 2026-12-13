import { buildNeighborhoods, type Neighborhoods } from './solver';
import type { Puzzle } from './types';

export type CellState = 0 | 1 | 2;
export type ClueStatus = 'none' | 'open' | 'met' | 'warning';
export type TapAction = 'cycle' | 'fill' | 'clear' | 'erase';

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

export function desiredStateForTap(current: CellState, action: TapAction): CellState {
  switch (action) {
    case 'fill':
      return CELL_FILLED;
    case 'clear':
      return CELL_CLEAR;
    case 'erase':
      return CELL_UNKNOWN;
    case 'cycle':
    default:
      return ((current + 1) % 3) as CellState;
  }
}

export class GameState {
  readonly puzzle: Puzzle;
  readonly neighborhoods: Neighborhoods;
  cells: CellState[];
  history: Move[] = [];
  future: Move[] = [];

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
      this.history.push({ index, from: current, to: next });
      this.future = [];
    }
    return true;
  }

  tap(index: number, action: TapAction): boolean {
    const current = this.cellAt(index);
    const next = desiredStateForTap(current, action);
    return this.setCell(index, next);
  }

  undo(): Move | null {
    const move = this.history.pop();
    if (!move) return null;
    this.cells[move.index] = move.from;
    this.future.push(move);
    return move;
  }

  redo(): Move | null {
    const move = this.future.pop();
    if (!move) return null;
    this.cells[move.index] = move.to;
    this.history.push(move);
    return move;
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

    let status: ClueStatus = 'open';
    if (filled > clue || filled + unknown < clue) status = 'warning';
    else if (filled === clue) status = 'met';
    return { clue, filled, unknown, total, status, active: filled > 0 || unknown < total };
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

  /** Fill unknown squares from the stored solution. Used at the win. */
  fillUnknown(): number[] {
    const changed: number[] = [];
    for (let index = 0; index < this.cells.length; index += 1) {
      if (this.cells[index] !== CELL_UNKNOWN) continue;
      const solved = this.puzzle.solution[index] === 1 ? CELL_FILLED : CELL_CLEAR;
      this.setCell(index, solved, true);
      changed.push(index);
    }
    return changed;
  }

  cellsAsText(): string {
    return this.cells.join('');
  }
}
