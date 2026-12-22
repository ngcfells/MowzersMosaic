import { oneOf } from '../game/guards';
import { clampUnit } from '../math';
import { readJson, writeJson } from '../game/local-store';
import { boardTitle } from '../game/board-title';
import { TAP_ACTIONS, type TapAction } from '../game/state';
import {
  DEFAULT_TAF_LEVEL,
  isTafLevel,
  timeBudgetFor,
  type TafLevel,
} from '../game/taf-levels';
import {
  DEFAULT_MUSIC_MODE,
  DEFAULT_MUSIC_TRACK_ID,
  DEFAULT_MUSIC_TRACK_IDS,
  EVERYDAY_TRACK_IDS,
  HOLIDAY_TRACK_IDS,
  musicQueue,
  normalizeMusicMode,
  normalizeMusicTrackId,
  normalizeMusicTrackIds,
  pickRandomTrack,
  type MusicMode,
} from '../audio/music';
import {
  DEFAULT_DIFFICULTY,
  clampBoardSize,
  clampCluePercent,
  getPreset,
  isPresetDifficultyId,
  type DifficultyId,
} from '../game/types';
import {
  DEFAULT_THEME,
  normalizeTheme,
  themeIsAccessible,
  themePresetId,
  type Theme,
} from './theme';

export const CLUE_FEEDBACKS = ['fade', 'marks'] as const;
export type ClueFeedback = (typeof CLUE_FEEDBACKS)[number];
export const BOOKMARK_ICONS = ['bookmark', 'star', 'flag'] as const;
export type BookmarkIcon = (typeof BOOKMARK_ICONS)[number];

export const RANDOM_WIN_EFFECTS = [
  'confetti',
  'stars',
  'fireworks',
  'stamp',
  'balloons',
  'saucers',
  'airshow',
  'reef',
] as const;
export type RandomWinEffect = (typeof RANDOM_WIN_EFFECTS)[number];

export const RANDOM_SHUFFLE_EFFECTS = [
  'paws',
  'ufo',
  'mechs',
  'gust',
  'fish',
  'robot',
  'crab',
  'hippos',
  'hotair',
  'biplanes',
  'helicopters',
  'battle',
  'joust',
  'roomba',
  'perch',
  'toys',
  'reef',
] as const;
/** Board games need room for eight rows and columns, so they are opt-in for random picks. */
export const RANDOM_BOARD_SHUFFLE_EFFECTS = [
  ...RANDOM_SHUFFLE_EFFECTS,
  'checkers',
  'chess',
] as const;
export type ActiveShuffleEffect = (typeof RANDOM_BOARD_SHUFFLE_EFFECTS)[number];

/** Every win effect a setting may hold. */
/** The picture reveal plays only on pack pictures (owner, 2026-12-21): it is no setting and never a random pick. */
export const WIN_EFFECTS = [...RANDOM_WIN_EFFECTS, 'reveal', 'holiday', 'random', 'none'] as const;
export type WinEffect = (typeof WIN_EFFECTS)[number];

/** Every shuffle effect a setting may hold. */
export const SHUFFLE_EFFECTS = [
  ...RANDOM_BOARD_SHUFFLE_EFFECTS,
  'sleigh',
  'random',
  'none',
] as const;
export type ShuffleEffect = (typeof SHUFFLE_EFFECTS)[number];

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

/** How often the holiday animation comes up when the everyday ones play too: often enough to feel like the holidays. */
export const HOLIDAY_SHARE = 1 / 3;

/** Holiday 2026 Theming on, with nothing but holiday animations. */
export const onlyHolidayEffects = (settings: Pick<Settings, 'holidayTheme' | 'everydayEffects'>): boolean =>
  settings.holidayTheme && !settings.everydayEffects;

/**
 * What to play from the player's own choice and the two holiday switches: that choice; the holiday animation alone; or,
 * with both switches on, the holiday one now and then among the player's own (owner, 2026-12-22). A choice of None
 * stays None unless only holiday animations play.
 */
function withHoliday<T extends string, H extends string>(
  settings: Pick<Settings, 'holidayTheme' | 'everydayEffects'>,
  own: T,
  holiday: H,
  random: () => number,
): T | H {
  if (onlyHolidayEffects(settings)) return holiday;
  if (settings.holidayTheme && own !== 'none' && random() < HOLIDAY_SHARE) return holiday;
  return own;
}

/** The effect for a win; 'random' is already settled. */
export function chooseWinEffect(
  settings: Pick<Settings, 'holidayTheme' | 'everydayEffects' | 'winEffect'>,
  random: () => number = Math.random,
): Exclude<WinEffect, 'random'> {
  const effect = withHoliday(settings, settings.winEffect, 'holiday', random);
  return effect === 'random' ? pickRandomWinEffect(random) : effect;
}

/** The animation for a new puzzle; 'random' is already settled. */
export function chooseShuffleEffect(
  settings: Pick<Settings, 'holidayTheme' | 'everydayEffects' | 'shuffleEffect'>,
  includeBoardGames: boolean,
  random: () => number = Math.random,
): Exclude<ShuffleEffect, 'random'> {
  const effect = withHoliday(settings, settings.shuffleEffect, 'sleigh', random);
  return effect === 'random' ? pickRandomShuffleEffect(random, includeBoardGames) : effect;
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
  stars: 'Stars and sparkles',
  fireworks: 'Fireworks',
  stamp: 'Rubber stamp',
  reveal: 'Picture reveal',
  balloons: 'Balloons',
  saucers: 'Saucer dance',
  airshow: 'Air show',
  reef: 'Under the sea',
  holiday: 'Holiday sleigh and snow',
  random: 'Random',
  none: 'No effect',
};

export const SHUFFLE_EFFECT_LABELS: Record<ShuffleEffect, string> = {
  paws: 'Cat arms',
  gust: 'Leaf gust',
  fish: 'Fish tank',
  robot: 'Robot arm',
  crab: 'Crab feast',
  ufo: 'Flying saucers',
  mechs: 'Mech battle',
  hippos: 'Hungry cats',
  hotair: 'Hot-air balloons',
  biplanes: 'Biplanes',
  helicopters: 'Helicopters',
  battle: 'Battles',
  joust: 'Cat knights jousting',
  roomba: 'Cats on robot vacuums',
  perch: 'Cats on the board',
  toys: 'Cat toys',
  reef: 'Under the sea',
  checkers: 'Checkers match',
  chess: 'Chess match',
  sleigh: 'Holiday sleigh',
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
  patterns: boolean;
  clueFeedback: ClueFeedback;
  winEffect: WinEffect;
  tileMarks: boolean;
  /** Describe new-puzzle animations in a caption over the board (Accessibility). */
  sceneCaptions: boolean;
  mistakeCheck: boolean;
  hintsEnabled: boolean;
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
  /** With Holiday 2026 Theming on, play the everyday animations too, not only the holiday ones. */
  everydayEffects: boolean;
  /** With Holiday 2026 Theming on, play the everyday tracks too, not only the holiday ones. */
  everydayMusic: boolean;
  musicMode: MusicMode;
  /** Play the MP3 files from the web, for a device that cannot play the app's AAC ones. */
  musicMp3: boolean;
  musicVolume: number;
  sound: boolean;
  soundVolume: number;
  reduceMotion: boolean;
  /** The solve timer stops while the app is hidden, so a break does not count. */
  pauseTimer: boolean;
  /** The stats page is on by default. */
  statsEnabled: boolean;
  /** Size of the app's text, in percent of the browser's own size. */
  textSize: TextSize;
  /** Hold a screen wake lock while the game is open, so the screen does not time out. */
  keepScreenOn: boolean;
  showZoomButtons: boolean;
  /** The board size: a preset, or custom for customWidth by customHeight. */
  difficulty: DifficultyId;
  /** How hard a new board is, at any size. */
  level: TafLevel;
  customWidth: number;
  customHeight: number;
  customCluePercent: number;
  /** A custom board uses customCluePercent instead of the level. */
  customClueOverride: boolean;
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
    bookmarkIcon: 'bookmark',
    patterns: false,
    clueFeedback: 'fade',
    winEffect: 'random',
    tileMarks: false,
    sceneCaptions: false,
    mistakeCheck: false,
    hintsEnabled: true,
    dailyEnabled: true,
    shareEnabled: true,
    galleryEnabled: true,
    keyboardSelection: true,
    backgroundPuzzle: true,
    shuffleEffect: 'random',
    highScores: false,
    music: false,
    musicTrack:
      pickRandomTrack(HOLIDAY_TRACK_IDS, undefined, random)?.id ??
      DEFAULT_MUSIC_TRACK_ID,
    musicTracks: [...DEFAULT_MUSIC_TRACK_IDS],
    holidayTheme: true,
    everydayEffects: false,
    everydayMusic: false,
    musicMode: DEFAULT_MUSIC_MODE,
    musicMp3: false,
    musicVolume: 0.26,
    sound: true,
    soundVolume: 0.48,
    reduceMotion: prefersReducedMotion(),
    pauseTimer: true,
    statsEnabled: true,
    textSize: 100,
    keepScreenOn: true,
    showZoomButtons: false,
    difficulty: DEFAULT_DIFFICULTY,
    level: DEFAULT_TAF_LEVEL,
    customWidth: 10,
    customHeight: 16,
    customCluePercent: 40,
    customClueOverride: false,
    theme: { ...DEFAULT_THEME },
    themePreset: 'paper',
  };
}

function normalizeDifficulty(value: unknown): DifficultyId {
  if (isPresetDifficultyId(value) || value === 'custom') return value;
  // Old square presets move to the nearest phone-ratio size.
  if (value === 'gentle') return 'small';
  if (value === 'easy') return 'medium';
  if (value === 'hard' || value === 'expert' || value === 'master') return 'extra-large';
  return DEFAULT_DIFFICULTY;
}

const clampVolume = clampUnit;

export function normalizeClueFeedback(value: unknown): ClueFeedback {
  return oneOf(CLUE_FEEDBACKS, value, 'fade');
}

/** An unknown value repairs to Random, the default. */
export function normalizeWinEffect(value: unknown): WinEffect {
  // Soft sparkles became part of Stars and sparkles.
  if (value === 'sparkles') return 'stars';
  // The picture reveal is kept for pack pictures; a saved choice of it becomes Random.
  if (value === 'reveal') return 'random';
  return oneOf(WIN_EFFECTS, value, 'random');
}

/** An unknown value repairs to Random, the default. */
export function normalizeShuffleEffect(value: unknown): ShuffleEffect {
  return oneOf(SHUFFLE_EFFECTS, value, 'random');
}

export function sanitizeSettings(input: unknown): Settings {
  const defaults = defaultSettings();
  if (!input || typeof input !== 'object') return defaults;
  const raw = input as Partial<Settings>;
  const legacy = input as { customSize?: unknown; holidayMusic?: unknown };
  const legacySize =
    typeof legacy.customSize === 'number' ? clampBoardSize(legacy.customSize) : null;

  const difficulty = normalizeDifficulty(raw.difficulty);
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
  const everydayMusic = raw.everydayMusic === true;
  const playableTracks = musicQueue(musicTracks, holidayTheme, everydayMusic);
  const musicTrack = normalizeMusicTrackId(
    raw.musicTrack ?? pickRandomTrack(playableTracks)?.id,
    playableTracks,
  );

  return {
    // Cycle was the old default. Saves from before tap-fills-hold-clears move to it once.
    tapAction:
      raw.tapRules !== 2 && (raw.tapAction === 'cycle' || raw.tapAction === undefined)
        ? 'natural'
        : oneOf(TAP_ACTIONS, raw.tapAction, defaults.tapAction),
    tapRules: 2,
    headerCollapsed: raw.headerCollapsed === true,
    bookmarkIcon: oneOf(BOOKMARK_ICONS, raw.bookmarkIcon, 'bookmark'),
    patterns: raw.patterns === true,
    clueFeedback: normalizeClueFeedback(raw.clueFeedback),
    winEffect: everydayWinEffect,
    tileMarks: raw.tileMarks === true,
    sceneCaptions: raw.sceneCaptions === true,
    mistakeCheck: raw.mistakeCheck === true,
    hintsEnabled: raw.hintsEnabled !== false,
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
    everydayEffects: raw.everydayEffects === true,
    everydayMusic,
    musicMode: normalizeMusicMode(raw.musicMode),
    musicMp3: raw.musicMp3 === true,
    musicVolume: clampVolume(raw.musicVolume, defaults.musicVolume),
    sound: raw.sound !== false,
    soundVolume: clampVolume(raw.soundVolume, defaults.soundVolume),
    reduceMotion:
      typeof raw.reduceMotion === 'boolean' ? raw.reduceMotion : defaults.reduceMotion,
    pauseTimer: raw.pauseTimer !== false,
    statsEnabled: raw.statsEnabled !== false,
    textSize: normalizeTextSize(raw.textSize),
    keepScreenOn: raw.keepScreenOn !== false,
    showZoomButtons: raw.showZoomButtons === true,
    difficulty,
    level: isTafLevel(raw.level) ? raw.level : defaults.level,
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
    // Settings saved before levels existed: a custom board keeps its clue amount.
    customClueOverride:
      typeof raw.customClueOverride === 'boolean'
        ? raw.customClueOverride
        : difficulty === 'custom' && raw.level === undefined,
    theme: safeTheme,
    themePreset: themePresetId(safeTheme),
  };
}

export function loadSettings(): Settings {
  const stored = readJson(SETTINGS_KEY);
  if (stored === undefined) return defaultSettings();
  try {
    return sanitizeSettings(stored);
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(settings: Settings): void {
  // Saving is a convenience. The game still works without it.
  writeJson(SETTINGS_KEY, settings);
}

export interface GenerationParams {
  width: number;
  height: number;
  clueRatio: number;
  difficulty: DifficultyId;
  timeBudgetMs: number;
  /** Fixed seed for a daily or shared board. */
  seed?: number;
  /** Date label when this is a daily mosaic. */
  daily?: string;
  /** A level board, or a replay of one hex seed. */
  taf?: { level: TafLevel; seedText?: string };
}

/** The board size a setting names: a preset, or the custom width and height. */
export function boardSize(settings: Pick<Settings, 'difficulty' | 'customWidth' | 'customHeight'>): {
  difficulty: DifficultyId;
  width: number;
  height: number;
} {
  if (settings.difficulty === 'custom') {
    return {
      difficulty: 'custom',
      width: clampBoardSize(settings.customWidth),
      height: clampBoardSize(settings.customHeight),
    };
  }
  const preset = getPreset(settings.difficulty) ?? getPreset(DEFAULT_DIFFICULTY)!;
  return { difficulty: preset.id, width: preset.width, height: preset.height };
}

/** A fresh board of one size at one level. */
export function levelParams(
  size: { difficulty: DifficultyId; width: number; height: number },
  level: TafLevel,
): GenerationParams {
  return {
    width: size.width,
    height: size.height,
    clueRatio: 0.4,
    difficulty: size.difficulty,
    timeBudgetMs: timeBudgetFor(size.width, size.height),
    taf: { level },
  };
}

/** The first board on a new device: Large at the starting level. */
export function initialPuzzleParams(): GenerationParams {
  return levelParams(
    boardSize({ difficulty: DEFAULT_DIFFICULTY, customWidth: 10, customHeight: 16 }),
    DEFAULT_TAF_LEVEL,
  );
}

export function generationParams(settings: Settings): GenerationParams {
  const size = boardSize(settings);
  if (size.difficulty === 'custom' && settings.customClueOverride) {
    // The player set the clue amount: a plain board at that share, no level.
    return {
      ...size,
      clueRatio: clampCluePercent(settings.customCluePercent) / 100,
      timeBudgetMs: 2200,
    };
  }
  return levelParams(size, settings.level);
}

/** The picked Size and Difficulty, in the menu's words: "Small · Extreme". */
export function difficultyLabel(settings: Settings): string {
  const size = boardSize(settings);
  const override = size.difficulty === 'custom' && settings.customClueOverride;
  return boardTitle({
    ...size,
    tafLevel: override ? undefined : settings.level,
    clueRatio: clampCluePercent(settings.customCluePercent) / 100,
  });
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
