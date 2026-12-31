import { describe, expect, it } from 'vitest';
import { plainBoard } from './plain-board';
import {
  CELL_CLEAR,
  CELL_FILLED,
  CELL_UNKNOWN,
  GameState, desiredStateForTap,
} from '../src/game/state';
import type { Puzzle } from '../src/game/types';

describe('game state', () => {
  const puzzle = plainBoard({
    width: 7,
    height: 7,
    clueRatio: 0.55,
    difficulty: 'custom',
    seed: 2468,
  });

  it('knows the way back to just before the first mistake, and can take out the wrong marks alone (owner, 2026-12-31)', () => {
    const right = (index: number) => (puzzle.solution[index] === 1 ? CELL_FILLED : CELL_CLEAR);
    const wrong = (index: number) => (puzzle.solution[index] === 1 ? CELL_CLEAR : CELL_FILLED);
    const state = new GameState(puzzle);
    expect(state.wayBack()).toBeNull();
    // A mistake that is put right again is no part of it.
    state.setCell(0, wrong(0));
    state.setCell(0, right(0));
    state.setCell(1, right(1));
    // One stroke with two wrong tiles, a right one, and one more that is wrong.
    state.beginBatch();
    for (const index of [2, 3]) state.setCell(index, wrong(index));
    state.setCell(4, right(4));
    state.endBatch();
    state.setCell(5, right(5));
    state.setCell(6, wrong(6));
    expect(state.wrongTiles()).toEqual([2, 3, 6]);
    expect(state.wayBack()).toEqual({ steps: 3, first: [2, 3] });
    const before = state.cells.slice();

    expect(state.clearWrong()).toEqual([2, 3, 6]);
    expect(state.wrongTiles()).toEqual([]);
    for (const index of [0, 1, 4, 5]) expect(state.cellAt(index)).toBe(right(index));
    for (const index of [2, 3, 6]) expect(state.cellAt(index)).toBe(CELL_UNKNOWN);
    state.undo();
    expect(state.cells).toEqual(before);

    for (let step = 0; step < 3; step += 1) state.undo();
    expect(state.wrongTiles()).toEqual([]);
    expect(state.cells.map((cell, index) => (cell ? index : -1)).filter((index) => index >= 0)).toEqual([0, 1]);
    // A saved game whose moves do not go back far enough.
    expect(new GameState(puzzle, before).wayBack()).toBeNull();
  });

  it('cycles cells and supports undo and redo', () => {
    const state = new GameState(puzzle);
    expect(state.cellAt(0)).toBe(CELL_UNKNOWN);
    expect(state.setCell(0, desiredStateForTap(state.cellAt(0)))).toBe(true);
    expect(state.cellAt(0)).toBe(CELL_FILLED);
    expect(state.setCell(0, desiredStateForTap(state.cellAt(0)))).toBe(true);
    expect(state.cellAt(0)).toBe(CELL_CLEAR);
    expect(state.undo()).not.toBeNull();
    expect(state.cellAt(0)).toBe(CELL_FILLED);
    expect(state.redo()).not.toBeNull();
    expect(state.cellAt(0)).toBe(CELL_CLEAR);
  });

  it('undoes and redoes a multi-square stroke as one step', () => {
    const state = new GameState(puzzle);
    state.beginBatch();
    expect(state.setCell(0, CELL_FILLED)).toBe(true);
    expect(state.setCell(1, CELL_FILLED)).toBe(true);
    expect(state.setCell(2, CELL_FILLED)).toBe(true);
    expect(state.endBatch()).toBe(true);

    const undone = state.undo();
    expect(undone).toHaveLength(3);
    expect(state.cellAt(0)).toBe(CELL_UNKNOWN);
    expect(state.cellAt(1)).toBe(CELL_UNKNOWN);
    expect(state.cellAt(2)).toBe(CELL_UNKNOWN);
    expect(state.undo()).toBeNull();

    const redone = state.redo();
    expect(redone).toHaveLength(3);
    expect(state.cellAt(0)).toBe(CELL_FILLED);
    expect(state.cellAt(1)).toBe(CELL_FILLED);
    expect(state.cellAt(2)).toBe(CELL_FILLED);
  });

  it('completes the board and fills the unknown squares', () => {
    const state = new GameState(puzzle);
    for (let index = 0; index < state.size; index += 1) {
      state.setCell(index, puzzle.solution[index] === 1 ? CELL_FILLED : CELL_CLEAR);
    }
    expect(state.isComplete()).toBe(true);
    expect(state.fillUnknown()).toHaveLength(0);
  });

  it('does not complete while a clue has unknown neighbors', () => {
    const state = new GameState(puzzle);
    for (let index = 0; index < state.size; index += 1) {
      if (puzzle.solution[index] === 1) state.setCell(index, CELL_FILLED);
    }
    expect(state.isComplete()).toBe(false);

    const steps = state.history.length;
    const filled = state.fillUnknown();
    expect(filled.length).toBeGreaterThan(0);
    expect(state.cells.every((cell) => cell !== CELL_UNKNOWN)).toBe(true);
    expect(state.isComplete()).toBe(true);
    // The fill is one undo step, however many squares it sets.
    expect(state.history.length).toBe(steps + 1);
    expect(state.history.at(-1)).toHaveLength(filled.length);
  });

  function oneCluePuzzle(clue: number): Puzzle {
    return {
      width: 3,
      height: 3,
      clues: [-1, -1, -1, -1, clue, -1, -1, -1, -1],
      solution: Array.from({ length: 9 }, (_, index) => (index < clue ? 1 : 0)),
      seed: 1,
      difficulty: 'custom',
      clueRatio: 1 / 9,
      generatedAt: 0,
    };
  }

  it('keeps an exact clue unmarked until all its neighbors are identified', () => {
    const state = new GameState(oneCluePuzzle(1));
    state.setCell(0, CELL_FILLED);

    const partial = state.clueInfo(4);
    expect(partial).toMatchObject({ filled: 1, unknown: 8, status: 'open', active: false });
    expect(state.clueTotals()).toMatchObject({ met: 0, total: 1, warnings: 0 });

    for (let index = 0; index < state.size; index += 1) {
      if (index !== 0) state.setCell(index, CELL_CLEAR);
    }
    const complete = state.clueInfo(4);
    expect(complete).toMatchObject({ filled: 1, unknown: 0, status: 'met', active: true });
    expect(state.clueTotals()).toMatchObject({ met: 1, total: 1, warnings: 0 });
  });

  it('keeps a zero clue unmarked until all its neighbors are clear', () => {
    const state = new GameState(oneCluePuzzle(0));
    expect(state.clueInfo(4)).toMatchObject({ status: 'open', active: false });

    state.setCell(0, CELL_CLEAR);
    expect(state.clueInfo(4)).toMatchObject({ status: 'open', active: false });
    expect(state.clueTotals()).toMatchObject({ met: 0, total: 1, warnings: 0 });

    for (let index = 1; index < state.size; index += 1) {
      state.setCell(index, CELL_CLEAR);
    }
    expect(state.clueInfo(4)).toMatchObject({ status: 'met', active: true });
    expect(state.clueTotals()).toMatchObject({ met: 1, total: 1, warnings: 0 });
  });

  it('warns about too many filled squares before all neighbors are identified', () => {
    const state = new GameState(oneCluePuzzle(1));
    state.setCell(0, CELL_FILLED);
    state.setCell(1, CELL_FILLED);

    expect(state.clueInfo(4)).toMatchObject({
      filled: 2,
      unknown: 7,
      status: 'warning',
      active: true,
    });
    expect(state.clueTotals()).toMatchObject({ met: 0, total: 1, warnings: 1 });
  });

  it('warns when a fully identified clue has too few filled squares', () => {
    const state = new GameState(oneCluePuzzle(2));
    for (let index = 0; index < state.size; index += 1) {
      state.setCell(index, CELL_CLEAR);
    }

    expect(state.clueInfo(4)).toMatchObject({
      filled: 0,
      unknown: 0,
      status: 'warning',
      active: true,
    });
  });
});
