/**
 * Two real Mosaic boards from T. Fells, read from her screenshots.
 *
 * premium: her "premium example" 10x16 board, 68 clues, seed
 * 10x16#618184324877093. It is the board she calls Challenging and her ideal
 * target. The clue layout was read from premium-1..3 and checked against the
 * solved board in premium-4: every clue value matches the picture of the
 * finished board, and the board has exactly one solution.
 *
 * custom: the 10x16 board from custom-1..4, seed 10x16#277119988032525, 57
 * clues. Her app made it with "Aggressive generation (longer)" ticked.
 *
 * Rows are top to bottom, one character per cell: 0 to 8 is a clue, '.' is a
 * cell with no clue.
 */
const PREMIUM_ROWS = [
  '.3..5.4.21',
  '..55......',
  '..5.67.4.3',
  '13.56.....',
  '.434.7.66.',
  '.31..8.6.3',
  '.3.2...6..',
  '..2..7...0',
  '.4.5..4.1.',
  '3..6.33.2.',
  '3.7..23...',
  '2...5.46..',
  '.34.6..66.',
  '..5.85.45.',
  '3.66.31.2.',
  '....3.0...',
];

const CUSTOM_ROWS = [
  '.3102....4',
  '.....22...',
  '.65.3..5.4',
  '.....666.3',
  '5..8.8775.',
  '47..6.....',
  '....6.....',
  '1.....6.86',
  '..5.....7.',
  '.4.7.5....',
  '.6.5.4..30',
  '..3..2....',
  '.6.53..4..',
  '3..4..6.7.',
  '44.3....5.',
  '..0..4.4..',
];

function toClues(rows: string[]): number[] {
  const clues: number[] = [];
  for (const row of rows) {
    for (const cell of row) {
      clues.push(cell === '.' ? -1 : Number(cell));
    }
  }
  return clues;
}

export const WIDTH = 10;
export const HEIGHT = 16;

export const TAF_PREMIUM_CLUES = toClues(PREMIUM_ROWS);
export const TAF_PREMIUM_SEED = 618184324877093;

export const TAF_CUSTOM_CLUES = toClues(CUSTOM_ROWS);
export const TAF_CUSTOM_SEED = 277119988032525;

/** The Game ID her app shows for the custom board. */
export const TAF_CUSTOM_GAME_ID =
  'a3102d4e22d65a3b5a4e666a35b8a8775a47b6i6e1e6a86b5e7b4a7a5e6a5a4b30b3b2e6a53b4b3b4b6a7a44a3d5c0b4a4b';
