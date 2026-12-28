/**
 * The Training Seeds (owner, 2026-12-27; docs/training-seeds.md): ten boards of 6 by 6 for the tutorial. All of them can be solved with
 * one clue at a time. They are written out, so that a board is there at once; a test makes each from its seed and compares.
 */
export interface TrainingBoard {
  seed: string;
  /** Row by row; a dot is a square without a number. */
  clues: string;
  /** Row by row: # is filled, - is clear. */
  solution: string;
}

export const TRAINING_BOARDS: readonly TrainingBoard[] = [
  { seed: '6x6#d87766cbb8cabeab49295d0b05c56c', clues: '3.566. ...... ..9... .6...0 .7..5. 4.....', solution: '#-#### ###### -###-- -###-- ##-#-- ######' },
  { seed: '6x6#0cf9a6b019919faf6dad6d0c01c2e1', clues: '.5..0. 6....0 5..63. ..97.. ...... 45.43.', solution: '##---- ###--- ####-- -####- ####-- ##-##-' },
  { seed: '6x6#2fc706256a961adcf9d84b0b22c658', clues: '..5..4 2...7. 2..9.. ...... ..3..6 0.0...', solution: '-##-## -##### --###- -##### ----## ----##' },
  { seed: '6x6#b57ea69f92e071e80ebcaf2aa7f592', clues: '44312. 5..... ..7..0 ..9.5. 68866. ......', solution: '##-#-# ##---- -###-- ####-- ###### ##-#-#' },
  { seed: '6x6#a9ee10ef6e7292e61f82a788d08a6a', clues: '454..0 ...... .7.54. 4.9... ..8... 3..66.', solution: '##-#-- ###--- -###-# -###-# ###### #-####' },
  { seed: '6x6#1305b03848fa95b58b7f28d033f5d2', clues: '45...0 ....5. 4.9... ..7886 46667. ......', solution: '##-#-- ####-- -##### -##### #-#-## ##-#-#' },
  { seed: '6x6#ee6bc66d9628cab06f7f6c246c5e52', clues: '3.33.4 ....6. 4..8.. ..79.. 1.6..6 023...', solution: '-#--## ###-## #-###- -##### --#### --#-##' },
  { seed: '6x6#01c6a205084b3509debbe7d839352b', clues: '4.4..0 5..5.. ..9.4. ...5.. 6.532. ......', solution: '##---- ####-- -####- ####-- ##---- ##--#-' },
  { seed: '6x6#198f320105cc7751abedc4f6950d7e', clues: '4.6.4. 5..... ..9.5. 5....0 .5.54. ......', solution: '####-- ###### -###-- ####-- ##-#-- ---##-' },
  { seed: '6x6#5e6d3ca476b57b099d368bf90939ad', clues: '4.654. ...... ..986. 2.76.. ..5.3. 1..10.', solution: '####-# #####- -###-- -##### --#--- -#----' },
];

/** The one that the pages of the tutorial solve together with the player. */
export const LESSON_BOARD: TrainingBoard = TRAINING_BOARDS[4]!;
