import { expect, test } from 'vitest';
import { replayPremiumBoard } from '../src/game/premium';
import { TRAINING_BOARD } from '../src/ui/tutorial-board';

test('the board of the tutorial is the one its seed makes', () => {
  const { puzzle } = replayPremiumBoard(TRAINING_BOARD.seed);
  expect([puzzle.width, puzzle.height]).toEqual([TRAINING_BOARD.width, TRAINING_BOARD.height]);
  expect(TRAINING_BOARD.clues.join('')).toBe(puzzle.clues.map((clue) => (clue < 0 ? '.' : clue)).join(''));
});
