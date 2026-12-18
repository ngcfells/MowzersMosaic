/** The four levels T. Fells uses, and the small board they are made at. */
export const TAF_LEVELS = ['relaxing', 'thoughtful', 'challenging', 'extreme', 'insane'] as const;

export type TafLevel = (typeof TAF_LEVELS)[number];

export const TAF_LEVEL_NAMES: Record<TafLevel, string> = {
  relaxing: 'Relaxing',
  thoughtful: 'Thoughtful',
  challenging: 'Challenging',
  extreme: 'Extreme',
  insane: 'Insane',
};

export const TAF_LEVEL_BLURBS: Record<TafLevel, string> = {
  relaxing: 'Many squares follow from one clue alone.',
  thoughtful: 'A few steps need two neighbouring clues compared.',
  challenging: 'Several steps need two neighbouring clues compared, and some need a gap of one square.',
  extreme: 'Many steps need two neighbouring clues compared, one after another, with one clear answer.',
  insane: 'Some steps need clues compared across a gap of one square: the hardest boards, with one clear answer.',
};

/**
 * The board the level bands were measured on, the same as her examples. Other
 * sizes use the same bands, adjusted for size by the level search.
 */
export const TAF_BOARD = { width: 10, height: 16 } as const;

/** The normal Taf search budget for a 10 x 16 board. */
export const TAF_BOARD_TIME_BUDGET_MS = 12_000;

/**
 * The short budget the isolated Extreme generator used, to stay well under
 * the 20 second timeout. Extreme now uses the Taf board search and its normal
 * budget; this stays for the old generator and its tests.
 */
export const EXTREME_TIME_BUDGET_MS = 2_500;

/** The level a new player starts on. */
export const DEFAULT_TAF_LEVEL: TafLevel = 'relaxing';

const TAF_AREA = TAF_BOARD.width * TAF_BOARD.height;

/**
 * How long a level search may run for a board of this size. The 10x16 board
 * keeps its 12 second budget. Larger boards get more time as their area grows,
 * because each try costs more and harder sizes need more tries. A 30x30 board
 * gets about 113 seconds, enough for Extreme. Most boards take well under a
 * second; this is the most a search may take before it settles for the
 * closest board.
 */
export function timeBudgetFor(width: number, height: number): number {
  const area = Math.max(1, width * height);
  const ratio = Math.max(1, area / TAF_AREA);
  return Math.round((TAF_BOARD_TIME_BUDGET_MS * ratio ** 1.3) / 100) * 100;
}

export function isTafLevel(value: unknown): value is TafLevel {
  return typeof value === 'string' && (TAF_LEVELS as readonly string[]).includes(value);
}
