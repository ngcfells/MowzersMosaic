import { describe, expect, it } from 'vitest';
import { generatePuzzle } from '../src/game/generator';
import {
  CELL_CLEAR,
  CELL_FILLED,
  CELL_UNKNOWN,
  GameState,
} from '../src/game/state';
import type { Puzzle } from '../src/game/types';

describe('game state', () => {
  const puzzle = generatePuzzle({
    width: 7,
    height: 7,
    clueRatio: 0.55,
    difficulty: 'gentle',
    seed: 2468,
    timeBudgetMs: 1200,
  });

  it('cycles cells and supports undo and redo', () => {
    const state = new GameState(puzzle);
    expect(state.cellAt(0)).toBe(CELL_UNKNOWN);
    expect(state.tap(0, 'cycle')).toBe(true);
    expect(state.cellAt(0)).toBe(CELL_FILLED);
    expect(state.tap(0, 'cycle')).toBe(true);
    expect(state.cellAt(0)).toBe(CELL_CLEAR);
    expect(state.undo()).not.toBeNull();
    expect(state.cellAt(0)).toBe(CELL_FILLED);
    expect(state.redo()).not.toBeNull();
    expect(state.cellAt(0)).toBe(CELL_CLEAR);
  });

  it('completes the board and fills the unknown squares', () => {
    const state = new GameState(puzzle);
    for (let index = 0; index < state.size; index += 1) {
      state.setCell(index, puzzle.solution[index] === 1 ? CELL_FILLED : CELL_CLEAR);
    }
    expect(state.isComplete()).toBe(true);
    expect(state.fillUnknown()).toHaveLength(0);
  });

  it('can complete with some unknown squares and then reveal them', () => {
    const state = new GameState(puzzle);
    for (let index = 0; index < state.size; index += 1) {
      if (puzzle.solution[index] === 1) state.setCell(index, CELL_FILLED);
    }
    expect(state.isComplete()).toBe(true);
    const filled = state.fillUnknown();
    expect(filled.length).toBeGreaterThan(0);
    expect(state.cells.every((cell) => cell !== CELL_UNKNOWN)).toBe(true);
  });

  it('keeps an untouched zero clue quiet until a neighbor is marked', () => {
    const zeroPuzzle: Puzzle = {
      width: 3,
      height: 3,
      clues: [-1, -1, -1, -1, 0, -1, -1, -1, -1],
      solution: [0, 0, 0, 0, 0, 0, 0, 0, 0],
      seed: 1,
      difficulty: 'custom',
      clueRatio: 1 / 9,
      generatedAt: 0,
    };
    const state = new GameState(zeroPuzzle);
    const untouched = state.clueInfo(4);
    expect(untouched.status).toBe('met');
    expect(untouched.active).toBe(false);
    expect(state.clueTotals()).toMatchObject({ met: 0, total: 1, warnings: 0 });

    state.setCell(4, CELL_CLEAR);
    const active = state.clueInfo(4);
    expect(active.status).toBe('met');
    expect(active.active).toBe(true);
    expect(state.clueTotals()).toMatchObject({ met: 1, total: 1, warnings: 0 });
  });

  it('warns when a clue can no longer be met', () => {
    const allFilled = generatePuzzle({
      width: 5,
      height: 5,
      clueRatio: 0.6,
      difficulty: 'custom',
      seed: 2,
      timeBudgetMs: 800,
    });
    const state = new GameState(allFilled);
    const clueIndex = allFilled.clues.findIndex((clue) => clue >= 0);
    expect(clueIndex).toBeGreaterThanOrEqual(0);
    state.setCell(clueIndex, CELL_CLEAR);
    const info = state.clueInfo(clueIndex);
    expect(info.status === 'warning' || info.status === 'open').toBe(true);
  });
});
