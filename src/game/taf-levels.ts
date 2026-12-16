/** The four levels T. Fells uses, and the small board they are made at. */
export const TAF_LEVELS = ['relaxing', 'thoughtful', 'challenging', 'extreme'] as const;

export type TafLevel = (typeof TAF_LEVELS)[number];

export const TAF_LEVEL_NAMES: Record<TafLevel, string> = {
  relaxing: 'Relaxing',
  thoughtful: 'Thoughtful',
  challenging: 'Challenging',
  extreme: 'Extreme',
};

export const TAF_LEVEL_BLURBS: Record<TafLevel, string> = {
  relaxing: 'Many squares follow from one clue alone.',
  thoughtful: 'Fewer squares fall at once, and the chains stay short.',
  challenging: 'Longer chains of clues: most squares need several steps.',
  extreme: 'The fewest squares fall at once: the longest chains of clues, with one clear answer.',
};

/** Every Taf level board is 10 by 16, the same as her examples. */
export const TAF_BOARD = { width: 10, height: 16 } as const;

/** The normal Taf search budget for a 10 x 16 board. */
export const TAF_BOARD_TIME_BUDGET_MS = 12_000;

/**
 * The short budget the isolated Extreme generator used, to stay well under
 * the 20 second timeout. Extreme now uses the Taf board search and its normal
 * budget; this stays for the old generator and its tests.
 */
export const EXTREME_TIME_BUDGET_MS = 2_500;

export function isTafLevel(value: unknown): value is TafLevel {
  return typeof value === 'string' && (TAF_LEVELS as readonly string[]).includes(value);
}
