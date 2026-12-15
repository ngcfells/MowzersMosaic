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
  extreme: 'The longest chains of plain counting. No guessing is needed.',
};

/** Every Taf level board is 10 by 16, the same as her examples. */
export const TAF_BOARD = { width: 10, height: 16 } as const;

export function isTafLevel(value: unknown): value is TafLevel {
  return typeof value === 'string' && (TAF_LEVELS as readonly string[]).includes(value);
}
