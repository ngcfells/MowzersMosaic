import { clampCustomSize } from './types';

/** The difficulty levels, easiest first. */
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
  relaxing: 'Many tiles follow from one clue alone.',
  thoughtful: 'One or two steps need two neighbouring clues compared.',
  challenging: 'Three or four steps need two neighbouring clues compared.',
  extreme: 'One step needs clues compared across a gap of one tile, and others may need neighbouring clues compared.',
  insane: 'Two steps need clues compared across a gap of one tile, and others may need neighbouring clues compared.',
};

/**
 * The board the level bands were measured on, the same as her examples. Other
 * sizes use the same bands, adjusted for size by the level search.
 */
export const TAF_BOARD = { width: 10, height: 16 } as const;

/** The normal Taf search budget for a 10 x 16 board. */
export const TAF_BOARD_TIME_BUDGET_MS = 12_000;

/** The level a new player starts on. */
export const DEFAULT_TAF_LEVEL: TafLevel = 'relaxing';

const TAF_AREA = TAF_BOARD.width * TAF_BOARD.height;

/**
 * How long a level search may run for a board of this size. The 10x16 board
 * keeps its 12 second budget. Larger boards get more time as their area grows,
 * because each try costs more and harder sizes need more tries. A 30x30 board
 * gets about 113 seconds, enough for Extreme. Most boards take well under a
 * second; this is the most a search may take before the player is asked to
 * try again.
 */
export function timeBudgetFor(width: number, height: number): number {
  const area = Math.max(1, width * height);
  const ratio = Math.max(1, area / TAF_AREA);
  return Math.round((TAF_BOARD_TIME_BUDGET_MS * ratio ** 1.3) / 100) * 100;
}

/** A custom size may take longer to make than one of the menu's (owner, 2026-12-30): the player is told how the search goes. */
const CUSTOM_PATIENCE = 2.5;

export function customTimeBudgetFor(width: number, height: number): number {
  return Math.round(timeBudgetFor(width, height) * CUSTOM_PATIENCE);
}

/** Below this area the harder levels seldom fit, and well above it each try takes long. Measured from 6 x 6 to 30 x 30 on 2026-12-30. */
const EASY_AREA = 130;

/**
 * The size to offer when a custom one gave no board of its level in time: the same shape with half the area, or, for a very
 * small one, with more. Every level can be made at every size, but there it comes several times sooner. Null when the size
 * is about as good as they get.
 */
export function betterSize(width: number, height: number): { width: number; height: number } | null {
  const area = width * height;
  const target = area > EASY_AREA ? Math.max(EASY_AREA, area / 2) : EASY_AREA;
  const scale = Math.sqrt(target / area);
  const wide = clampCustomSize(width * scale);
  const tall = clampCustomSize(target / wide);
  const change = (wide * tall) / area;
  return change > 0.8 && change < 1.25 ? null : { width: wide, height: tall };
}

export function isTafLevel(value: unknown): value is TafLevel {
  return typeof value === 'string' && (TAF_LEVELS as readonly string[]).includes(value);
}
