export const PRESET_DIFFICULTY_IDS = ['small', 'medium', 'large', 'extra-large'] as const;
export const LEGACY_DIFFICULTY_IDS = ['gentle', 'easy', 'hard', 'expert', 'master'] as const;
export type PresetDifficultyId = (typeof PRESET_DIFFICULTY_IDS)[number];
export type LegacyDifficultyId = (typeof LEGACY_DIFFICULTY_IDS)[number];
export type DifficultyId = PresetDifficultyId | LegacyDifficultyId | 'custom';
/** Every difficulty a saved board, score or share code may carry. */
export const DIFFICULTY_IDS: readonly DifficultyId[] = [
  ...PRESET_DIFFICULTY_IDS,
  ...LEGACY_DIFFICULTY_IDS,
  'custom',
];
export const DEFAULT_DIFFICULTY: PresetDifficultyId = 'large';

export function isDifficultyId(value: unknown): value is DifficultyId {
  return typeof value === 'string' && (DIFFICULTY_IDS as readonly string[]).includes(value);
}

export function isPresetDifficultyId(value: unknown): value is PresetDifficultyId {
  return typeof value === 'string' && (PRESET_DIFFICULTY_IDS as readonly string[]).includes(value);
}

export interface GenerateProgress {
  phase: 'solution' | 'removing' | 'checking' | 'done';
  clueCount: number;
  targetClues: number;
  attempts: number;
  percent: number;
}

export interface DifficultyPreset {
  id: PresetDifficultyId;
  name: string;
  width: number;
  height: number;
  clueRatio: number;
  timeBudgetMs: number;
  blurb: string;
}

/** Phone-first portrait sizes. Heights are rounded to whole squares at 10:16. */
export const DIFFICULTY_PRESETS: DifficultyPreset[] = [
  {
    id: 'small',
    name: 'Small',
    width: 6,
    height: 10,
    clueRatio: 0.4,
    timeBudgetMs: 1200,
    blurb: 'A small phone board for a quick solve.',
  },
  {
    id: 'medium',
    name: 'Medium',
    width: 8,
    height: 13,
    clueRatio: 0.4,
    timeBudgetMs: 1400,
    blurb: 'A step up in size, still easy to hold.',
  },
  {
    id: 'large',
    name: 'Large',
    width: 10,
    height: 16,
    clueRatio: 0.4,
    timeBudgetMs: 1600,
    blurb: 'The standard phone shape and the best fit for most screens.',
  },
  {
    id: 'extra-large',
    name: 'Extra large',
    width: 12,
    height: 19,
    clueRatio: 0.4,
    timeBudgetMs: 1900,
    blurb: 'A bigger phone board for a longer solve.',
  },
];

/** Old square presets stay valid so old saved scores and games still read well. */
const LEGACY_PRESET_SIZES: ReadonlyArray<{
  id: DifficultyId;
  name: string;
  width: number;
  height: number;
}> = [
  { id: 'gentle', name: 'Gentle', width: 7, height: 7 },
  { id: 'easy', name: 'Easy', width: 10, height: 10 },
  { id: 'medium', name: 'Medium', width: 14, height: 14 },
  { id: 'hard', name: 'Hard', width: 18, height: 18 },
  { id: 'expert', name: 'Expert', width: 22, height: 22 },
  { id: 'master', name: 'Master', width: 26, height: 26 },
];

export interface Puzzle {
  width: number;
  height: number;
  /** -1 means no clue. A clue is 0 to 9. */
  clues: number[];
  /** 0 means clear, 1 means filled. */
  solution: number[];
  seed: number;
  difficulty: DifficultyId;
  /** The actual fraction of squares that have clues. */
  clueRatio: number;
  /** The clue share the board was asked for (its name shows this, not the share it got). */
  targetClueRatio?: number;
  /** The solution fill range the maker aimed for, when one was set. */
  minFilledRatio?: number;
  maxFilledRatio?: number;
  generatedAt: number;
  /** Date label when this board came from the daily mosaic. */
  daily?: string;
  /** Picture pack id, when this board is a pack picture. */
  pack?: string;
  /** Picture id inside the pack, when this board is a pack picture. */
  picture?: string;
  /** The picture's name, shown in place of a difficulty. */
  pictureName?: string;
  /** The 30 character seed text, when the board can be replayed from it. */
  seedText?: string;
  /** The Taf level label, shown in place of a difficulty. */
  levelName?: string;
  /** The Taf level id this board was made for, when it was. */
  tafLevel?: string;
}

export const MIN_BOARD_SIZE = 5;
export const MAX_BOARD_SIZE = 30;

export function getPreset(id: DifficultyId): DifficultyPreset | undefined {
  return DIFFICULTY_PRESETS.find((preset) => preset.id === id);
}

/** The size preset with exactly this width and height, or custom. */
export function presetIdForSize(width: number, height: number): DifficultyId {
  const preset = DIFFICULTY_PRESETS.find(
    (candidate) => candidate.width === width && candidate.height === height,
  );
  return preset?.id ?? 'custom';
}

/** True for a whole number of squares a board side may have. */
export function isBoardSide(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_BOARD_SIZE &&
    value <= MAX_BOARD_SIZE
  );
}

/** The most clues a board can show: every square of the largest board. */
export const MAX_CLUE_COUNT = MAX_BOARD_SIZE * MAX_BOARD_SIZE;

export function clampBoardSize(value: number): number {
  if (!Number.isFinite(value)) return MIN_BOARD_SIZE;
  return Math.min(MAX_BOARD_SIZE, Math.max(MIN_BOARD_SIZE, Math.round(value)));
}

/** The smallest custom side. Every level, Extreme and Insane included, can be made at 6 by 6. */
export const MIN_CUSTOM_SIZE = 6;

export function clampCustomSize(value: number): number {
  return Math.max(MIN_CUSTOM_SIZE, clampBoardSize(value));
}

export function clampCluePercent(value: number): number {
  if (!Number.isFinite(value)) return 40;
  return Math.min(65, Math.max(40, Math.round(value)));
}

/** How many clues a board of this many squares aims to keep: at least 4. */
export function targetClueCount(total: number, clueRatio: number): number {
  const targetRatio = clampCluePercent(clueRatio * 100) / 100;
  return Math.max(4, Math.round(total * targetRatio));
}

export function difficultyName(
  id: DifficultyId,
  width: number,
  height: number,
): string {
  const preset = getPreset(id);
  if (preset && preset.width === width && preset.height === height) {
    return preset.name;
  }
  const legacy = LEGACY_PRESET_SIZES.find(
    (candidate) =>
      candidate.id === id && candidate.width === width && candidate.height === height,
  );
  return legacy?.name ?? 'Custom';
}

export function difficultyBlurb(id: DifficultyId): string {
  if (id === 'custom') {
    return 'Choose the board size and how many clues to keep.';
  }
  return getPreset(id)?.blurb ?? 'A fresh mosaic.';
}
