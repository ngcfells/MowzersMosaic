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
  relaxing: 'Almost every square follows from one clue alone.',
  thoughtful: 'A few squares need two clues taken together.',
  challenging: 'Many squares need two or three clues taken together.',
  extreme: 'Plain counting stalls: many squares need four or more clues together.',
};

/** Every Taf level board is 10 by 16, the same as her examples. */
export const TAF_BOARD = { width: 10, height: 16 } as const;

export function isTafLevel(value: unknown): value is TafLevel {
  return typeof value === 'string' && (TAF_LEVELS as readonly string[]).includes(value);
}
