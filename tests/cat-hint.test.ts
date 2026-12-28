import { describe, expect, it } from 'vitest';
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN } from '../src/game/state';
import { LESSON_BOARD } from '../src/ui/tutorial-seeds';
import { areaOf, gameOf, strokesOf } from '../src/ui/tutorial-steps';

describe('the cat of a simple hint', () => {
  it('has strokes for a clue on a board of any size, each tile beside the one before', () => {
    const grid = { width: 10, height: 16 };
    const { squares } = areaOf(155, grid);
    expect(squares).toEqual([144, 145, 146, 154, 155, 156]);
    const [way, ...more] = strokesOf({ clue: 155, state: CELL_FILLED, cells: squares }, new Array(160).fill(CELL_UNKNOWN), grid);
    expect(more).toEqual([]);
    expect([...way!].sort((one, other) => one - other)).toEqual(squares);
    for (const [place, square] of way!.slice(1).entries()) expect([1, 10]).toContain(Math.abs(square - way![place]!));
  });
});

describe('a hint that is taken back for its words', () => {
  it('leaves no trace in Undo, Redo or the moves of the game', () => {
    const game = gameOf(LESSON_BOARD);
    game.setCell(3, CELL_FILLED);
    game.beginBatch();
    game.setCell(0, CELL_CLEAR);
    game.setCell(1, CELL_CLEAR);
    game.endBatch();
    expect(game.takeBack().map(({ index }) => index)).toEqual([0, 1]);
    expect(game.cells.filter((state) => state !== CELL_UNKNOWN)).toEqual([CELL_FILLED]);
    expect(game.trail).toHaveLength(1);
    expect(game.canRedo()).toBe(false);
    expect(game.undo()).toHaveLength(1);
    expect(game.takeBack()).toEqual([]);
  });
});
