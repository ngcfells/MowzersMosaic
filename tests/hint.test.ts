import { describe, expect, it, vi } from 'vitest';
import {
  CELL_CLEAR,
  CELL_FILLED,
  CELL_UNKNOWN,
  GameState,
} from '../src/game/state';
import { correctionStep, findHintChoices, findNextHint, hintKey, pickHint } from '../src/game/hint';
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
    expect(hint!.title).toBe('Row 2, column 2 has a clue of ‘2’');
    expect(hint!.text).toMatch(/^That clue already has 2 filled tiles in its area/);
    expect(hint!.clueIndex).toBe(4);
    expect(hint!.value).toBe(0);
    expect(hint!.proved).toBe(7);
    // Every square the step settles, not just the first.
    expect(hint!.cells).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(hint!.cell).toBe(2);
    expect(hint!.title).toContain('Row 2, column 2');
    expect(hint!.title).toContain('has a clue of ‘2’');
    expect(hint!.text).toContain('already has 2 filled tiles');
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
    expect(hint!.text).toMatch(/^The area around that clue can hold only 6 filled tiles/);
    expect(hint!.text).toContain('None of the tiles are filled yet');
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
    expect(hint!.text).toContain('A clue of ‘0’ means that no tile around the clue is filled');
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
    expect(hint!.text).toMatch(/^What if row \d, column \d were (clear|filled)\? Row \d, column \d would then/);
    expect(hint!.text).toContain('So row');
    expect(hint!.text).not.toContain('No clue forces a tile on its own');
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
    expect(hint!.text).toContain('A clue of ‘0’ means that no tile around the clue is filled');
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

describe('random hints (owner, 2026-12-21)', () => {
  // Two 0 clues far apart: two one-clue hints.
  const twoZeros = () => {
    const clues = emptyClues(27);
    clues[1] = 0;
    clues[7] = 0;
    return new GameState(puzzle(9, 3, clues, emptyClues(27)));
  };
  // No clue alone proves a square here; comparing two clues does.
  const onlyOverlaps = () =>
    new GameState(
      puzzle(
        5,
        5,
        [3, -1, 1, -1, 1, -1, 3, -1, -1, 1, 2, -1, 3, 2, -1, 3, -1, -1, -1, -1, -1, -1, -1, 3, 1],
        [1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0],
      ),
    );

  it('offers every one-clue step, and nothing harder while one exists', () => {
    const choices = findHintChoices(twoZeros());
    expect(choices.map((hint) => hint.clueIndex).sort((a, b) => a - b)).toEqual([1, 7]);
    expect(choices.every((hint) => hint.kind === 'met')).toBe(true);
  });

  it('offers only comparisons when no clue alone proves a square, touching ones first', () => {
    const choices = findHintChoices(onlyOverlaps());
    expect(choices.length).toBeGreaterThan(0);
    expect(choices.every((hint) => hint.kind === 'overlap')).toBe(true);
    expect(choices.map(hintKey)).toContain(hintKey(findNextHint(onlyOverlaps())!));
    expect(choices.every((hint) => !hint.text.includes('one tile between'))).toBe(true);
  });

  it('gives a different hint on the next press while there is one, then starts over', () => {
    const choices = findHintChoices(twoZeros());
    const shown = new Set<string>();
    const first = pickHint(choices, shown, '', () => 0)!;
    shown.add(hintKey(first.hint));
    const second = pickHint(choices, shown, hintKey(first.hint), () => 0)!;
    expect(second.restart).toBe(false);
    expect(hintKey(second.hint)).not.toBe(hintKey(first.hint));
    shown.add(hintKey(second.hint));
    // Both shown: a new round, and still not the one shown last.
    const third = pickHint(choices, shown, hintKey(second.hint), () => 0.99)!;
    expect(third.restart).toBe(true);
    expect(hintKey(third.hint)).toBe(hintKey(first.hint));
  });

  it('shows the only hint again when there is just one', () => {
    const clues = emptyClues(9);
    clues[4] = 0;
    const choices = findHintChoices(new GameState(puzzle(3, 3, clues, emptyClues(9))));
    expect(choices).toHaveLength(1);
    const key = hintKey(choices[0]!);
    expect(hintKey(pickHint(choices, new Set([key]), key)!.hint)).toBe(key);
  });

  it('picks from all choices, not always the first', () => {
    const choices = findHintChoices(twoZeros());
    const picks = new Set([0, 0.99].map((value) => pickHint(choices, new Set(), '', () => value)!.hint.clueIndex));
    expect(picks.size).toBe(2);
  });
});

describe('a wrong mark put right', () => {
  const board = (clue: number, solution: number[]) => {
    const clues = emptyClues(9);
    clues[4] = clue;
    return new GameState(puzzle(3, 3, clues, solution));
  };

  it('clears a square filled by mistake, and names the clue it breaks', () => {
    const state = board(1, [1, 0, 0, 0, 0, 0, 0, 0, 0]);
    state.setCell(0, CELL_FILLED);
    state.setCell(1, CELL_FILLED);
    const step = correctionStep(state, 1);
    expect(step).toMatchObject({ kind: 'correction', cell: 1, cells: [1], value: 0, clueIndex: 4 });
    expect(step.text).toBe(
      'That tile is filled, but that tile should be clear. The clue of ‘1’ in row 2, column 2 shows why.',
    );
  });

  it('says so when the clue is on the wrong square itself', () => {
    const state = board(0, emptyClues(9).map(() => 0));
    state.setCell(4, CELL_FILLED);
    expect(correctionStep(state, 4).text).toBe(
      'That tile is filled, but that tile should be clear. The clue of ‘0’ in that tile shows why.',
    );
  });

  it('fills a square cleared by mistake', () => {
    const state = board(9, new Array<number>(9).fill(1));
    state.setCell(8, CELL_CLEAR);
    expect(correctionStep(state, 8)).toMatchObject({ value: 1, clueIndex: 4 });
  });

  it('names no clue when none is broken, or when this square alone does not mend it', () => {
    const fine = board(2, [1, 1, 0, 0, 0, 0, 0, 0, 0]);
    fine.setCell(8, CELL_FILLED);
    expect(correctionStep(fine, 8).clueIndex).toBe(-1);
    expect(correctionStep(fine, 8).text).not.toContain('shows why');
    const two = board(0, emptyClues(9).map(() => 0));
    two.setCell(0, CELL_FILLED);
    two.setCell(1, CELL_FILLED);
    expect(correctionStep(two, 0).clueIndex).toBe(-1);
  });
});
