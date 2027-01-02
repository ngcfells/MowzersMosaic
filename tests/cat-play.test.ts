import { describe, expect, it } from 'vitest';
import { plainBoard } from './plain-board';
import { CELL_CLEAR, CELL_FILLED, CELL_UNKNOWN, GameState, type CellState } from '../src/game/state';
import { boardBefore, catSteps, crewFor, leapFor, paceFor, playerSteps } from '../src/ui/cat-play';
import { CAT_FACES, MAINE_COON, MOWZER } from '../src/ui/pets';
import { CAT_NAMES, PAUSE_NAMES, TOUR, placeOf } from '../src/ui/animation-tour';
import { PAUSE_ACTS } from '../src/ui/pause-cat';

const puzzle = plainBoard({ width: 6, height: 6, seed: 7, clueRatio: 0.5, difficulty: 'custom' });

function finish(game: GameState): void {
  puzzle.solution.forEach((value, index) => game.setCell(index, value === 1 ? CELL_FILLED : CELL_CLEAR));
}

function replay(game: GameState): { board: CellState[]; looks: string[] } {
  const board = boardBefore(game.cells, game.trail);
  const looks = [board.join('')];
  for (const { moves } of playerSteps(game.trail)) {
    for (const { index, to } of moves) board[index] = to;
    looks.push(board.join(''));
  }
  return { board, looks };
}

describe('the cat plays the finished board', () => {
  it('goes through every board the player saw, undos and redos and the bookmark too', () => {
    const game = new GameState(puzzle);
    const seen = [game.cells.join('')];
    const look = () => seen.push(game.cells.join(''));
    game.setCell(3, CELL_CLEAR);
    look();
    game.setBookmark();
    game.beginBatch();
    for (const index of [8, 9, 10]) game.setCell(index, CELL_FILLED);
    game.endBatch();
    look();
    game.undo();
    look();
    game.redo();
    look();
    game.restoreBookmark();
    look();
    game.setCell(3, CELL_UNKNOWN);
    look();
    expect(replay(game).looks).toEqual(seen);
    finish(game);
    expect(replay(game).board).toEqual(game.cells);
  });

  it('starts from the board as it was when the first moves are lost', () => {
    const game = new GameState(puzzle);
    finish(game);
    game.trail = game.trail.slice(10);
    const { board, looks } = replay(game);
    expect(looks[0]!.slice(0, 11)).toBe(`${game.cells.slice(0, 10).join('')}0`);
    expect(board).toEqual(game.cells);
  });

  it('solves the board by itself, each square once, each clue it looks at a clue', () => {
    const game = new GameState(puzzle);
    const touched: number[] = [];
    for (const { moves, clues } of catSteps(puzzle)) {
      for (const clue of clues) expect(puzzle.clues[clue]).toBeGreaterThanOrEqual(0);
      for (const { index, to } of moves) {
        game.setCell(index, to);
        touched.push(index);
      }
    }
    expect(new Set(touched).size).toBe(36);
    expect(touched).toHaveLength(36);
    expect(game.isComplete()).toBe(true);
  });

  it('keeps to a time that one can sit through', () => {
    for (const squares of [25, 160, 324, 900]) {
      expect(squares * paceFor(squares, false).move).toBeLessThanOrEqual(45_000);
      // About two and a half squares to a step.
      const { move, think } = paceFor(squares, true);
      expect(squares * move + (squares / 2.5) * think).toBeLessThanOrEqual(80_000);
    }
  });
});

it('one cat plays a small board and two a bigger one, and a leap lasts long enough to be seen', () => {
  expect([25, 60, 104, 160, 228, 900].map((squares) => crewFor(paceFor(squares, true)))).toEqual([1, 1, 2, 2, 2, 2]);
  for (const squares of [25, 60, 104, 160, 228]) {
    const pace = paceFor(squares, true);
    expect(leapFor(pace)).toBeGreaterThanOrEqual(200);
    // No cat is needed again before it has landed.
    expect(leapFor(pace)).toBeLessThanOrEqual(pace.move * 0.65 * crewFor(pace));
  }
});

it('the animation tour names all that the pause cat does, and every cat once', () => {
  expect(Object.keys(PAUSE_NAMES)).toEqual([...PAUSE_ACTS]);
  expect(new Set(Object.values(PAUSE_NAMES)).size).toBe(PAUSE_ACTS.length);
  expect(CAT_NAMES).toHaveLength(new Set(CAT_FACES).size);
  expect(new Set(CAT_NAMES.map(([, name]) => name)).size).toBe(CAT_NAMES.length);
  const named = new Map(CAT_NAMES.map(([place, name]) => [name, place]));
  expect(named.get('Mowzer')).toBe(MOWZER);
  expect(named.get('Maine Coon')).toBe(MAINE_COON);
});

it('the animation tour takes a typed number, and only one there is', () => {
  expect(placeOf('353')).toBe(352);
  expect(TOUR[placeOf(' #353 ')!]!.kind).toBe('to-the-rescue');
  expect(placeOf(String(TOUR.length))).toBe(TOUR.length - 1);
  for (const typed of ['', '0', 'abc', '-3', '3.5', String(TOUR.length + 1)]) expect(placeOf(typed)).toBeNull();
});
