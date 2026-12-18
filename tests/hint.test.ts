import { describe, expect, it, vi } from 'vitest';
import {
  CELL_CLEAR,
  CELL_FILLED,
  CELL_UNKNOWN,
  GameState,
} from '../src/game/state';
import { findNextHint } from '../src/game/hint';
import type { Puzzle } from '../src/game/types';

function puzzle(
  width: number,
  height: number,
  clues: number[],
  solution: number[],
): Puzzle {
  return {
    width,
    height,
    clues,
    solution,
    seed: 1,
    difficulty: 'custom',
    clueRatio: clues.filter((clue) => clue >= 0).length / (width * height),
    generatedAt: 0,
  };
}

function emptyClues(size: number): number[] {
  return new Array<number>(size).fill(-1);
}

describe('next-step hint', () => {
  it('explains a clue that already has its count', () => {
    const clues = emptyClues(9);
    clues[4] = 2;
    const state = new GameState(puzzle(3, 3, clues, emptyClues(9)));
    state.setCell(0, CELL_FILLED);
    state.setCell(1, CELL_FILLED);

    const hint = findNextHint(state);

    expect(hint).not.toBeNull();
    expect(hint!.kind).toBe('met');
    expect(hint!.clueIndex).toBe(4);
    expect(hint!.value).toBe(0);
    expect(hint!.proved).toBe(7);
    // Every square the step settles, not just the first.
    expect(hint!.cells).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(hint!.cell).toBe(2);
    expect(hint!.title).toContain('Row 2, column 2');
    expect(hint!.title).toContain('has a 2');
    expect(hint!.text).toContain('already has 2 filled squares');
    expect(hint!.text).toContain('must be clear');
  });

  it('fills the rest of a block that can hold no more clear squares', () => {
    const clues = emptyClues(9);
    clues[4] = 6;
    const state = new GameState(puzzle(3, 3, clues, emptyClues(9)));
    state.setCell(0, CELL_CLEAR);
    state.setCell(1, CELL_CLEAR);
    state.setCell(2, CELL_CLEAR);

    const hint = findNextHint(state);

    expect(hint).not.toBeNull();
    expect(hint!.kind).toBe('saturated');
    expect(hint!.value).toBe(1);
    expect(hint!.proved).toBe(6);
    expect(hint!.text).toContain('That block can hold only 6 filled squares');
    expect(hint!.text).toContain('None are filled yet');
    expect(hint!.text).toContain('must be filled');
  });

  it('explains a 0 clue in plain words', () => {
    const clues = emptyClues(9);
    clues[4] = 0;
    const state = new GameState(puzzle(3, 3, clues, emptyClues(9)));

    const hint = findNextHint(state);

    expect(hint).not.toBeNull();
    expect(hint!.kind).toBe('met');
    expect(hint!.value).toBe(0);
    expect(hint!.proved).toBe(9);
    expect(hint!.text).toContain('A 0 means no square around it is filled');
    expect(hint!.text).toContain('must be clear');
  });

  it('names the row and column of the forced square', () => {
    const clues = emptyClues(25);
    clues[12] = 1;
    const state = new GameState(puzzle(5, 5, clues, emptyClues(25)));
    state.setCell(11, CELL_FILLED);

    const hint = findNextHint(state);

    expect(hint).not.toBeNull();
    expect(hint!.clueIndex).toBe(12);
    expect(hint!.title).toContain('Row 3, column 3');
    expect(hint!.cell).toBe(6);
    expect(hint!.text).toContain('Row 3, column 3');
    expect(hint!.text).not.toMatch(/domain|propagate|literal/i);
  });

  it('names the clue that fails a what-if check', () => {
    const clues = [
      3, -1, 1, -1, 1,
      -1, 3, -1, -1, 1,
      2, -1, 3, 2, -1,
      3, -1, -1, -1, -1,
      -1, -1, -1, 3, 1,
    ];
    const state = new GameState(puzzle(5, 5, clues, emptyClues(25)));

    const hint = findNextHint(state, { allowOverlap: false });

    expect(hint).not.toBeNull();
    expect(hint!.kind).toBe('trial');
    expect(hint!.clueIndex).toBeGreaterThanOrEqual(0);
    expect(hint!.text).toMatch(/^What if it were (clear|filled)\? Row \d, column \d would then/);
    expect(hint!.text).toContain('So row');
    expect(hint!.text).not.toContain('No clue forces a square on its own');
  });

  it('keeps looking for a what-if step on a slow device', () => {
    const clues = [
      3, -1, 1, -1, 1,
      -1, 3, -1, -1, 1,
      2, -1, 3, 2, -1,
      3, -1, -1, -1, -1,
      -1, -1, -1, 3, 1,
    ];
    const state = new GameState(puzzle(5, 5, clues, emptyClues(25)));
    const now = vi.spyOn(performance, 'now');
    let tick = 0;
    now.mockImplementation(() => (tick += 100));
    try {
      const hint = findNextHint(state, { allowOverlap: false });
      expect(hint).not.toBeNull();
      expect(hint!.kind).toBe('trial');
    } finally {
      now.mockRestore();
    }
  });

  it('returns null when the marks cannot be completed', () => {
    const clues = emptyClues(25);
    clues[0] = 1;
    clues[1] = 5;
    const state = new GameState(puzzle(5, 5, clues, emptyClues(25)));

    expect(findNextHint(state)).toBeNull();
  });

  it('returns null when the board is complete', () => {
    const clues = emptyClues(9);
    clues[4] = 4;
    const state = new GameState(puzzle(3, 3, clues, emptyClues(9)));
    for (let index = 0; index < state.size; index += 1) {
      state.setCell(index, CELL_CLEAR);
    }

    expect(findNextHint(state)).toBeNull();
  });

  it('uses the simplest direct block before a what-if step', () => {
    const clues = emptyClues(25);
    clues[0] = 1;
    clues[1] = 5;
    clues[24] = 0;
    const state = new GameState(puzzle(5, 5, clues, emptyClues(25)));

    const hint = findNextHint(state);

    expect(hint).not.toBeNull();
    expect(hint!.kind).toBe('met');
    expect(hint!.clueIndex).toBe(24);
    expect(hint!.text).toContain('A 0 means no square around it is filled');
  });

  it('picks the block with the fewest unknown squares for a direct step', () => {
    const clues = emptyClues(25);
    clues[12] = 2;
    clues[0] = 1;
    const state = new GameState(puzzle(5, 5, clues, emptyClues(25)));
    state.setCell(11, CELL_FILLED);
    state.setCell(13, CELL_FILLED);
    state.setCell(0, CELL_CLEAR);
    state.setCell(1, CELL_CLEAR);
    state.setCell(5, CELL_CLEAR);

    const hint = findNextHint(state);

    expect(hint).not.toBeNull();
    expect(hint!.kind).toBe('saturated');
    expect(hint!.clueIndex).toBe(0);
    expect(hint!.cell).toBe(6);
    expect(hint!.value).toBe(1);
  });

  it('returns null when no clue exists', () => {
    const state = new GameState(puzzle(5, 5, emptyClues(25), emptyClues(25)));

    expect(state.cellAt(0)).toBe(CELL_UNKNOWN);
    expect(findNextHint(state)).toBeNull();
  });
});
