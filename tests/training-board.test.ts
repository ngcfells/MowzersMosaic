import { expect, test } from 'vitest';
import { replayPremiumBoard } from '../src/game/premium';
import type { CellState } from '../src/game/state';
import { LESSON_BOARD, TRAINING_BOARDS } from '../src/ui/tutorial-seeds';
import { HEIGHT, LESSONS, WIDTH, areaOf, boardAfter, gameOf, isHold, nextStep, rightState, strokesOf, type Step } from '../src/ui/tutorial-steps';

const flat = (text: string) => text.replaceAll(' ', '');
const beside = (one: number, other: number) => Math.abs((one % WIDTH) - (other % WIDTH)) + Math.abs(Math.floor(one / WIDTH) - Math.floor(other / WIDTH)) === 1;

/** The paw does all of the step, from a square to one beside it, and touches nothing that must stay as it is. */
function expectGoodStrokes(step: Step, states: readonly CellState[]): void {
  const strokes = strokesOf(step, states);
  for (const stroke of strokes) {
    for (const [place, square] of stroke.entries()) {
      expect(step.cells.includes(square) || states[square] === step.state).toBe(true);
      if (place) expect(beside(square, stroke[place - 1]!)).toBe(true);
    }
  }
  expect(step.cells.every((square) => strokes.flat().includes(square))).toBe(true);
}

test('the boards of the tutorial are the ones their seeds make', () => {
  expect(new Set(TRAINING_BOARDS.map(({ seed }) => seed)).size).toBe(10);
  for (const { seed, clues, solution } of TRAINING_BOARDS) {
    const { puzzle } = replayPremiumBoard(seed);
    expect([puzzle.width, puzzle.height]).toEqual([WIDTH, HEIGHT]);
    expect(flat(clues)).toBe(puzzle.clues.map((clue) => (clue < 0 ? '.' : clue)).join(''));
    expect(flat(solution)).toBe([...puzzle.solution].map((square) => (square === 1 ? '#' : '-')).join(''));
  }
});

test('the lessons solve all of their board, first as the owner has it and then as the hint does', () => {
  const game = gameOf(LESSON_BOARD);
  expect(LESSONS.map(({ clue }) => game.puzzle.clues[clue])).toEqual([9, 0, 4, 6, 6, 8, 3, 4, 7, 5, 4, 5, 4]);
  for (const [nr, step] of LESSONS.entries()) {
    const before = boardAfter(nr);
    expect(step.cells.length).toBeGreaterThan(0);
    for (const square of step.cells) {
      expect(before[square]).toBe(0);
      expect(step.state).toBe(rightState(game, square));
    }
    // After it all of the area is done: that is what the page waits for.
    expect(areaOf(step.clue).squares.every((square) => boardAfter(nr + 1)[square] === rightState(game, square))).toBe(true);
    expectGoodStrokes(step, before);
  }
  expect(boardAfter(LESSONS.length).every((state, square) => state === rightState(game, square))).toBe(true);
});

test('over the nine the paw goes around the outside in one motion, and the middle comes last', () => {
  const { squares } = areaOf(LESSONS[0]!.clue);
  expect(strokesOf(LESSONS[0]!, boardAfter(0))).toEqual([[0, 1, 2, 5, 8, 7, 6, 3, 4].map((place) => squares[place]!)]);
});

test('every board can be solved with the steps alone, and from wherever the player has gone', () => {
  for (const board of TRAINING_BOARDS) {
    // As the cat does it, and with marks of the player's own in between.
    for (const own of [0, 1, 3]) {
      const game = gameOf(board);
      let steps = 0;
      for (let step = nextStep(game); step; step = nextStep(game)) {
        expect(step.lines.length).toBeGreaterThan(0);
        expectGoodStrokes(step, game.cells);
        for (const square of step.cells) {
          expect(step.state).toBe(rightState(game, square));
          game.setCell(square, step.state);
        }
        for (let extra = 0; extra < own; extra += 1) {
          const square = (steps * 7 + extra * 11) % (WIDTH * HEIGHT);
          game.setCell(square, rightState(game, square));
        }
        steps += 1;
        expect(steps).toBeLessThan(40);
      }
      expect(game.cells.every((state, square) => state === rightState(game, square))).toBe(true);
    }
  }
});

test('a wrong mark is put right before anything else', () => {
  for (const board of TRAINING_BOARDS) {
    for (let square = 0; square < WIDTH * HEIGHT; square += 1) {
      const game = gameOf(board);
      const right = rightState(game, square);
      game.setCell(square, right === 1 ? 2 : 1);
      const step = nextStep(game)!;
      expect(step).toMatchObject({ correction: true, cells: [square], state: right });
      // In the game a hold on a clear tile fills it, and a touch on a filled one clears it.
      expect(isHold(step)).toBe(right === 1);
      expect(areaOf(step.clue).squares).toContain(square);
      expect(strokesOf(step, game.cells)).toEqual([[square]]);
    }
  }
});
