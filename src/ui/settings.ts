import type { TapAction } from '../game/state';
import {
  DEFAULT_MUSIC_MODE,
  DEFAULT_MUSIC_TRACK_ID,
  DEFAULT_MUSIC_TRACK_IDS,
  EVERYDAY_TRACK_IDS,
  HOLIDAY_TRACK_IDS,
  normalizeMusicMode,
  normalizeMusicTrackId,
  normalizeMusicTrackIds,
  pickRandomTrack,
  type MusicMode,
} from '../audio/music';
import {
  DIFFICULTY_PRESETS,
  clampBoardSize,
  clampCluePercent,
  getPreset,
  type DifficultyId,
} from '../game/types';
import {
  DEFAULT_THEME,
  normalizeTheme,
  themeIsAccessible,
  themePresetId,
  type Theme,
} from './theme';

export type ClueFeedback = 'marks' | 'fade';
export type BookmarkIcon = 'star' | 'bookmark' | 'flag';
export type WinEffect =
  | 'confetti'
  | 'stars'
  | 'fireworks'
  | 'sparkles'
  | 'stamp'
  | 'splat'
  | 'wave'
  | 'reveal'
  | 'balloons'
  | 'holiday'
  | 'random'
  | 'none';
export type ShuffleEffect =
  | 'paws'
  | 'dog'
  | 'gust'
  | 'fish'
  | 'robot'
  | 'crab'
  | 'ufo'
  | 'mechs'
  | 'checkers'
  | 'chess'
  | 'sleigh'
  | 'tiles'
  | 'random'
  | 'none';

export const RANDOM_WIN_EFFECTS = [
  'confetti',
  'stars',
  'fireworks',
  'sparkles',
  'stamp',
  'splat',
  'wave',
  'reveal',
  'balloons',
] as const;
export type RandomWinEffect = (typeof RANDOM_WIN_EFFECTS)[number];

export const RANDOM_SHUFFLE_EFFECTS = [
  'paws',
  'dog',
  'ufo',
  'mechs',
  'tiles',
  'gust',
  'fish',
  'robot',
  'crab',
] as const;
/** Board games need room for eight rows and columns, so they are opt-in for random picks. */
export const RANDOM_BOARD_SHUFFLE_EFFECTS = [
  ...RANDOM_SHUFFLE_EFFECTS,
  'checkers',
  'chess',
] as const;
export type ActiveShuffleEffect = (typeof RANDOM_BOARD_SHUFFLE_EFFECTS)[number];

function pickRandomItem<T>(items: readonly T[], fallback: T, random: () => number): T {
  const index = Math.min(items.length - 1, Math.max(0, Math.floor(random() * items.length)));
  return items[index] ?? fallback;
}

export function pickRandomWinEffect(
  random: () => number = Math.random,
): RandomWinEffect {
  return pickRandomItem(RANDOM_WIN_EFFECTS, 'confetti', random);
}

export function pickRandomShuffleEffect(
  random: () => number = Math.random,
  includeBoardGames = false,
): ActiveShuffleEffect {
  const pool: readonly ActiveShuffleEffect[] = includeBoardGames
    ? RANDOM_BOARD_SHUFFLE_EFFECTS
    : RANDOM_SHUFFLE_EFFECTS;
  return pickRandomItem(pool, 'paws', random);
}

export const BOOKMARK_ICON_LABELS: Record<BookmarkIcon, string> = {
  star: 'Star',
  bookmark: 'Ribbon',
  flag: 'Flag',
};

export const CLUE_FEEDBACK_LABELS: Record<ClueFeedback, string> = {
  marks: 'Check marks and exclamation points',
  fade: 'Faded numbers and red warnings',
};

export const WIN_EFFECT_LABELS: Record<WinEffect, string> = {
  confetti: 'Confetti',
  stars: 'Shooting stars',
  fireworks: 'Fireworks',
  sparkles: 'Soft sparkles',
  stamp: 'Rubber stamp',
  splat: 'Paint splash',
  wave: 'Tile wave',
  reveal: 'Picture reveal',
  balloons: 'Balloons',
  holiday: 'Holiday sleigh and snow',
  random: 'Random',
  none: 'No effect',
};

export const SHUFFLE_EFFECT_LABELS: Record<ShuffleEffect, string> = {
  paws: 'Cat arms',
  dog: 'Dog tail',
  gust: 'Leaf gust',
  fish: 'Fish tank',
  robot: 'Robot arm',
  crab: 'Crab feast',
  ufo: 'Flying saucers',
  mechs: 'Mech battle',
  checkers: 'Checkers match',
  chess: 'Chess match',
  sleigh: 'Holiday sleigh',
  tiles: 'Flying tiles only',
  random: 'Random',
  none: 'None',
};

export interface Settings {
  tapAction: TapAction;
  /** 2 = tap fills, hold clears is the default. Older saves are moved over once. */
  tapRules: 2;
  /** The top bar is folded away for more board room. */
  headerCollapsed: boolean;
  /** The icon between Undo and Redo. */
  bookmarkIcon: BookmarkIcon;
  clueSize: 'normal' | 'large';
  patterns: boolean;
  clueFeedback: ClueFeedback;
  winEffect: WinEffect;
  tileMarks: boolean;
  mistakeCheck: boolean;
  hintsEnabled: boolean;
  ratingEnabled: boolean;
  dailyEnabled: boolean;
  shareEnabled: boolean;
  galleryEnabled: boolean;
  keyboardSelection: boolean;
  backgroundPuzzle: boolean;
  shuffleEffect: ShuffleEffect;
  highScores: boolean;
  music: boolean;
  musicTrack: string;
  musicTracks: string[];
  /** Turns on the Holiday 2026 palette, Christmas tracks and holiday effects. */
  holidayTheme: boolean;
  musicMode: MusicMode;
  musicVolume: number;
  sound: boolean;
  soundVolume: number;
  reduceMotion: boolean;
  /** The solve timer stops while the app is hidden, so a break does not count. */
  pauseTimer: boolean;
  /** The live timer is hidden while you solve, and shows on the win sheet. */
  hideTimer: boolean;
  /** The stats page is off by default, so the menu stays short. */
  statsEnabled: boolean;
  /** Clue numbers take a colour of their own, to help tell them apart. */
  clueColors: boolean;
  /** Size of the app's text, in percent of the browser's own size. */
  textSize: TextSize;
  /** Hold a screen wake lock while the game is open, so the screen does not time out. */
  keepScreenOn: boolean;
  showZoomButtons: boolean;
  difficulty: DifficultyId;
  customWidth: number;
  customHeight: number;
  customCluePercent: number;
  theme: Theme;
  themePreset: string;
}

const SETTINGS_KEY = 'mosaic-plus-settings-v1';

/** The text sizes offered in Settings, in percent. 100 follows the browser. */
export const TEXT_SIZES = [85, 100, 115, 130, 150, 175, 200] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

/** A saved size that is not on the list snaps to the nearest one; anything else is 100. */
export function normalizeTextSize(value: unknown): TextSize {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 100;
  let best: TextSize = 100;
  for (const size of TEXT_SIZES) {
    if (Math.abs(size - value) < Math.abs(best - value)) best = size;
  }
  return best;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function defaultSettings(random: () => number = Math.random): Settings {
  return {
    tapAction: 'natural',
    tapRules: 2,
    headerCollapsed: false,
    bookmarkIcon: 'star',
    clueSize: 'normal',
    patterns: false,
    clueFeedback: 'fade',
    winEffect: 'random',
    tileMarks: false,
    mistakeCheck: false,
    hintsEnabled: true,
    ratingEnabled: true,
    dailyEnabled: true,
    shareEnabled: true,
    galleryEnabled: true,
    keyboardSelection: true,
    backgroundPuzzle: true,
    shuffleEffect: 'random',
    highScores: false,
    music: false,
    musicTrack:
      pickRandomTrack(DEFAULT_MUSIC_TRACK_IDS, undefined, random)?.id ??
      DEFAULT_MUSIC_TRACK_ID,
    musicTracks: [...DEFAULT_MUSIC_TRACK_IDS],
    holidayTheme: true,
    musicMode: DEFAULT_MUSIC_MODE,
    musicVolume: 0.26,
    sound: true,
    soundVolume: 0.48,
    reduceMotion: prefersReducedMotion(),
    pauseTimer: true,
    hideTimer: true,
    statsEnabled: false,
    clueColors: false,
    textSize: 100,
    keepScreenOn: true,
    showZoomButtons: false,
    difficulty: 'gentle',
    customWidth: 10,
    customHeight: 16,
    customCluePercent: 40,
    theme: { ...DEFAULT_THEME },
    themePreset: 'paper',
  };
}

function isDifficultyId(value: unknown): value is DifficultyId {
  return (
    value === 'gentle' ||
    value === 'easy' ||
    value === 'medium' ||
    value === 'hard' ||
    value === 'expert' ||
    value === 'master' ||
    value === 'custom'
  );
}

function clampVolume(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, value));
}

function sanitizeTapAction(value: unknown, fallback: TapAction): TapAction {
  return value === 'natural' ||
    value === 'cycle' ||
    value === 'fill' ||
    value === 'clear' ||
    value === 'erase'
    ? value
    : fallback;
}

export function normalizeClueFeedback(value: unknown): ClueFeedback {
  return value === 'marks' ? 'marks' : 'fade';
}

/** An unknown value repairs to Random, the default. */
export function normalizeWinEffect(value: unknown): WinEffect {
  return value === 'confetti' ||
    value === 'stars' ||
    value === 'fireworks' ||
    value === 'sparkles' ||
    value === 'stamp' ||
    value === 'splat' ||
    value === 'wave' ||
    value === 'reveal' ||
    value === 'balloons' ||
    value === 'holiday' ||
    value === 'none'
    ? value
    : 'random';
}

/** An unknown value repairs to Random, the default. */
export function normalizeShuffleEffect(value: unknown): ShuffleEffect {
  return value === 'paws' ||
    value === 'dog' ||
    value === 'gust' ||
    value === 'fish' ||
    value === 'robot' ||
    value === 'crab' ||
    value === 'ufo' ||
    value === 'mechs' ||
    value === 'checkers' ||
    value === 'chess' ||
    value === 'sleigh' ||
    value === 'tiles' ||
    value === 'none'
    ? value
    : 'random';
}

export function sanitizeSettings(input: unknown): Settings {
  const defaults = defaultSettings();
  if (!input || typeof input !== 'object') return defaults;
  const raw = input as Partial<Settings>;
  const legacy = input as { customSize?: unknown; holidayMusic?: unknown };
  const legacySize =
    typeof legacy.customSize === 'number' ? clampBoardSize(legacy.customSize) : null;

  const difficulty = isDifficultyId(raw.difficulty) ? raw.difficulty : defaults.difficulty;
  const proposedTheme = raw.theme
    ? normalizeTheme(raw.theme as Theme)
    : { ...defaults.theme };
  const safeTheme = themeIsAccessible(proposedTheme) ? proposedTheme : { ...DEFAULT_THEME };
  const holidayTheme =
    typeof raw.holidayTheme === 'boolean'
      ? raw.holidayTheme
      : typeof legacy.holidayMusic === 'boolean'
        ? legacy.holidayMusic
        : defaults.holidayTheme;
  const winEffect = normalizeWinEffect(raw.winEffect);
  const shuffleEffect = normalizeShuffleEffect(raw.shuffleEffect);
  // Holiday-only effects are not separate choices while the master switch is off.
  const everydayWinEffect = !holidayTheme && winEffect === 'holiday' ? 'random' : winEffect;
  const everydayShuffleEffect =
    !holidayTheme && shuffleEffect === 'sleigh' ? 'random' : shuffleEffect;
  // Holiday tracks are in the main list; the master switch filters them in or out.
  let checkedTracks = normalizeMusicTrackIds(raw.musicTracks);
  if (holidayTheme && !checkedTracks.some((id) => HOLIDAY_TRACK_IDS.includes(id))) {
    checkedTracks = normalizeMusicTrackIds([...checkedTracks, ...HOLIDAY_TRACK_IDS]);
  }
  // Holiday theming off needs a regular track, or there is nothing to play.
  if (!holidayTheme && !checkedTracks.some((id) => !HOLIDAY_TRACK_IDS.includes(id))) {
    checkedTracks = normalizeMusicTrackIds([...checkedTracks, ...EVERYDAY_TRACK_IDS]);
  }
  const musicTracks = checkedTracks;
  const playableTracks = holidayTheme
    ? musicTracks
    : musicTracks.filter((id) => !HOLIDAY_TRACK_IDS.includes(id));
  const musicTrack = normalizeMusicTrackId(
    raw.musicTrack ?? pickRandomTrack(playableTracks)?.id,
    playableTracks,
  );

  return {
    // Cycle was the old default. Saves from before tap-fills-hold-clears move to it once.
    tapAction:
      raw.tapRules !== 2 && (raw.tapAction === 'cycle' || raw.tapAction === undefined)
        ? 'natural'
        : sanitizeTapAction(raw.tapAction, defaults.tapAction),
    tapRules: 2,
    headerCollapsed: raw.headerCollapsed === true,
    bookmarkIcon:
      raw.bookmarkIcon === 'bookmark' || raw.bookmarkIcon === 'flag'
        ? raw.bookmarkIcon
        : 'star',
    clueSize: raw.clueSize === 'large' ? 'large' : 'normal',
    patterns: raw.patterns === true,
    clueFeedback: normalizeClueFeedback(raw.clueFeedback),
    winEffect: everydayWinEffect,
    tileMarks: raw.tileMarks === true,
    mistakeCheck: raw.mistakeCheck === true,
    hintsEnabled: raw.hintsEnabled !== false,
    ratingEnabled: raw.ratingEnabled !== false,
    dailyEnabled: raw.dailyEnabled !== false,
    shareEnabled: raw.shareEnabled !== false,
    galleryEnabled: raw.galleryEnabled !== false,
    keyboardSelection: raw.keyboardSelection !== false,
    backgroundPuzzle: raw.backgroundPuzzle !== false,
    shuffleEffect: everydayShuffleEffect,
    highScores: raw.highScores === true,
    music: raw.music === true,
    musicTrack,
    musicTracks,
    holidayTheme,
    musicMode: normalizeMusicMode(raw.musicMode),
    musicVolume: clampVolume(raw.musicVolume, defaults.musicVolume),
    sound: raw.sound !== false,
    soundVolume: clampVolume(raw.soundVolume, defaults.soundVolume),
    reduceMotion:
      typeof raw.reduceMotion === 'boolean' ? raw.reduceMotion : defaults.reduceMotion,
    pauseTimer: raw.pauseTimer !== false,
    hideTimer: raw.hideTimer !== false,
    statsEnabled: raw.statsEnabled === true,
    clueColors: raw.clueColors === true,
    textSize: normalizeTextSize(raw.textSize),
    keepScreenOn: raw.keepScreenOn !== false,
    showZoomButtons: raw.showZoomButtons === true,
    difficulty,
    customWidth: clampBoardSize(
      typeof raw.customWidth === 'number' ? raw.customWidth : legacySize ?? defaults.customWidth,
    ),
    customHeight: clampBoardSize(
      typeof raw.customHeight === 'number' ? raw.customHeight : legacySize ?? defaults.customHeight,
    ),
    customCluePercent: clampCluePercent(
      typeof raw.customCluePercent === 'number'
        ? raw.customCluePercent
        : defaults.customCluePercent,
    ),
    theme: safeTheme,
    themePreset: themePresetId(safeTheme),
  };
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings();
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Saving is a convenience. The game still works without it.
  }
}

export interface GenerationParams {
  width: number;
  height: number;
  clueRatio: number;
  difficulty: DifficultyId;
  timeBudgetMs: number;
  /** Fixed seed for a daily or shared board. */
  seed?: number;
  /** When true, the puzzle does not depend on a time limit. */
  deterministic?: boolean;
  /** Date label when this is a daily mosaic. */
  daily?: string;
  /** Keep the solution filled ratio between these values. Default 0.35 to 0.45. */
  minFilledRatio?: number;
  maxFilledRatio?: number;
  /** A Taf level board, or a replay of one seed, made the Mosaic way. */
  taf?: { level: string; seedText?: string };
}

/**
 * The first board on a new device: a random 10 by 16 mosaic with about 40% clues.
 * The solution is 35% to 45% filled, so the board stays open and clear.
 */
export function initialPuzzleParams(): GenerationParams {
  return {
    width: 10,
    height: 16,
    clueRatio: 0.4,
    difficulty: 'custom',
    timeBudgetMs: 1600,
    minFilledRatio: 0.35,
    maxFilledRatio: 0.45,
  };
}

export function generationParams(settings: Settings): GenerationParams {
  if (settings.difficulty === 'custom') {
    return {
      width: settings.customWidth,
      height: settings.customHeight,
      clueRatio: settings.customCluePercent / 100,
      difficulty: 'custom',
      timeBudgetMs: 2200,
    };
  }

  const preset = getPreset(settings.difficulty) ?? DIFFICULTY_PRESETS[0]!;
  return {
    width: preset.width,
    height: preset.height,
    clueRatio: preset.clueRatio,
    difficulty: preset.id,
    timeBudgetMs: preset.timeBudgetMs,
  };
}

export function difficultyLabel(settings: Settings): string {
  if (settings.difficulty === 'custom') {
    return `Custom · ${settings.customWidth}×${settings.customHeight}`;
  }
  const preset = getPreset(settings.difficulty) ?? DIFFICULTY_PRESETS[0]!;
  return `${preset.name} · ${preset.width}×${preset.height}`;
}

export function applyMotionPreference(settings: Settings): void {
  document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
}

/** Scales every rem-sized piece of the app. 100% leaves the browser's own size alone. */
export function applyTextSize(settings: Settings): void {
  const root = document.documentElement;
  if (settings.textSize === 100) root.style.removeProperty('font-size');
  else root.style.fontSize = `${settings.textSize}%`;
  root.dataset.textSize = String(settings.textSize);
}

export function updateTheme(settings: Settings, theme: Theme): Settings {
  const safe = normalizeTheme(theme);
  return {
    ...settings,
    theme: safe,
    themePreset: themePresetId(safe),
  };
}
