/**
 * The board of the tutorial (tutorial.ts), from page 4 on: one of the Training Seeds of docs/training-seeds.md, the
 * owner's choice (2026-12-27). Its clues are written out, so that it is there at once and the board maker stays in its
 * worker; tests/training-board.test.ts makes the board from the seed and compares them.
 */
import type { TutorialPage } from './tutorial';

export const TRAINING_BOARD = {
  seed: '6x6#a9ee10ef6e7292e61f82a788d08a6a',
  width: 6,
  height: 6,
  /** Row by row; a dot is a square without a number. */
  clues: ['454..0', '......', '.7.54.', '4.9...', '..8...', '3..66.'],
};

/** The board as it is at the start: every square unknown. It does not answer yet. */
export const TRAINING_PAGE: TutorialPage = {
  html: `
    <div class="tutorial-board board" role="img" aria-label="A board of ${TRAINING_BOARD.width} by ${TRAINING_BOARD.height} squares" style="--cols: ${TRAINING_BOARD.width}">${TRAINING_BOARD.clues
      .map((row) => `<div class="board-row">${[...row].map((clue) => `<div class="cell"><span class="cell-clue">${clue === '.' ? '' : clue}</span></div>`).join('')}</div>`)
      .join('')}</div>`,
};
