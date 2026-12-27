import { expect, test } from 'vitest';
import { replayPremiumBoard } from '../src/game/premium';
import { LESSONS, TRAINING_BOARD, areaOf, boardAfter } from '../src/ui/tutorial-board';

test('the board of the tutorial is the one its seed makes', () => {
  const { puzzle } = replayPremiumBoard(TRAINING_BOARD.seed);
  expect([puzzle.width, puzzle.height]).toEqual([TRAINING_BOARD.width, TRAINING_BOARD.height]);
  expect(TRAINING_BOARD.clues.join('')).toBe(puzzle.clues.map((clue) => (clue < 0 ? '.' : clue)).join(''));
});

test('each lesson of the tutorial fills or clears all of the area of its clue, as the solution has it', () => {
  const { puzzle } = replayPremiumBoard(TRAINING_BOARD.seed);
  expect(LESSONS.map(({ clue }) => puzzle.clues[clue])).toEqual([9, 0, 4, 6, 6]);
  for (const { clue, state } of LESSONS) {
    const { squares, across } = areaOf(clue);
    expect(squares.length % across).toBe(0);
    expect(puzzle.clues[clue]).toBe(state === 1 ? squares.length : 0);
    for (const square of squares) expect(puzzle.solution[square]).toBe(state === 1 ? 1 : 0);
  }
  // What the words of the two sixes say is there already.
  const filled = (lesson: number) => areaOf(LESSONS[lesson]!.clue).squares.filter((square) => boardAfter(lesson)[square] === 1).length;
  expect([filled(3), filled(4)]).toEqual([1, 5]);
});
