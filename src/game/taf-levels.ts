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
  relaxing: 'The gentlest mix of the four. The first pass settles about a fifth of the board.',
  thoughtful: 'A little more counting between passes.',
  challenging: 'Fewer squares give way at once.',
  extreme: 'Nearly every square needs a long chain of counts.',
};

/** Every Taf level board is 10 by 16, the same as her examples. */
export const TAF_BOARD = { width: 10, height: 16 } as const;

export function isTafLevel(value: unknown): value is TafLevel {
  return typeof value === 'string' && (TAF_LEVELS as readonly string[]).includes(value);
}
