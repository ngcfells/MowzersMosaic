import { AudioEngine } from '../audio/engine';
import { clamp } from '../math';
import {
  EVERYDAY_TRACK_IDS,
  HOLIDAY_TRACK_IDS,
  MUSIC_TRACKS,
  findMusicTrack,
  isHolidayTrack,
  musicQueue,
  pickRandomTrack,
} from '../audio/music';
import { MusicPlayer, type MusicPlayerState } from '../audio/music-player';
import { ratePlayerLogic } from '../game/difficulty';
import {
  addGalleryEntry,
  clearGallery,
  loadGallery,
  saveGallery,
} from '../game/gallery';
import { findNextHint, type HintText } from '../game/hint';
import { dailyLabel, dailySeed, readSharedPuzzle, shareUrl } from '../game/share';
import {
  dailyCompleteKey,
  dailyStreak,
  isDailyComplete,
  loadDailyDays,
  markDailyComplete,
} from '../game/daily';
import { dateFromDayLabel } from '../game/dates';
import {
  startPuzzleWorker,
  type GenerateRequest,
  type PuzzleRequest,
  type WorkerReply,
} from '../game/worker-protocol';
import { randomSeed } from '../game/random';
import {
  PUZZLE_PACKS,
  buildPackPuzzle,
  findPack,
  findPicture,
  type PackPicture,
} from '../game/packs';
import {
  countPackComplete,
  isPictureComplete,
  loadPackProgress,
  markPictureComplete,
} from '../game/pack-progress';
import {
  CELL_CLEAR,
  CELL_FILLED,
  CELL_UNKNOWN,
  GameState,
  desiredStateForHold,
  desiredStateForTap,
  stateName,
  type BookmarkPosition,
  type CellState,
  type Move,
  type TapAction,
} from '../game/state';
import {
  addScore,
  cleanHandle,
  formatScoreTime,
  loadHandle,
  loadScores,
  qualifiesForBoard,
  saveHandle,
  saveScores,
  scoreGroups,
  type ScoreBoard,
  type ScoreEntry,
} from '../game/scores';
import { loadGame, saveGame } from '../game/storage';
import {
  APP_BUILT_AT,
  APP_VERSION,
  checkForUpdate,
  installUpdate,
  updateNotice,
  versionLabel,
} from './updates';
import {
  DIFFICULTY_PRESETS,
  clampBoardSize,
  clampCluePercent,
  difficultyName,
  getPreset,
  type DifficultyId,
  type GenerateProgress,
  type Puzzle,
} from '../game/types';
import {
  TAF_BOARD,
  TAF_BOARD_TIME_BUDGET_MS,
  TAF_LEVELS,
  TAF_LEVEL_BLURBS,
  TAF_LEVEL_NAMES,
  isTafLevel,
  type TafLevel,
} from '../game/taf-levels';
import { formatSeed, parseSeedText } from '../game/seeds';
import { planCatArms } from './cat-arm';
import { ScreenWake } from './wake-lock';
import {
  type SceneStage,
  type UfoVariant,
  MOO_MS,
  cowArrival,
  fadeSmokeScreen,
  mechSoundCues,
  planMechScene,
  planUfoScene,
  playMechScene,
  playUfoScene,
  ufoSoundCues,
} from './scenes';
import {
  boardGameFits,
  planCheckersScene,
  planChessScene,
  playCheckersScene,
  playChessScene,
} from './board-games';
import { planSleighScene, playHolidayWin, playSleighScene, sleighSoundCues } from './holiday';
import type { SoundCue } from '../audio/engine';
import { formatRatio, normalizeHex } from './contrast';
import { planDogTail } from './dog-tail';
import { playLeafGust, planLeafGust } from './leaf-gust';
import { playFishTank, planFishTank } from './fish-tank';
import { planCrabScene, playCrabScene } from './crab';
import { planRobotScene, playRobotScene } from './robot-arm';
import { hydrateIcons, iconSvg, setIcon } from './icons';
import { hasSeenWelcome, markWelcomeSeen } from './welcome';
import {
  BOOKMARK_ICON_LABELS,
  CLUE_FEEDBACK_LABELS,
  SHUFFLE_EFFECT_LABELS,
  WIN_EFFECT_LABELS,
  applyMotionPreference,
  applyTextSize,
  normalizeTextSize,
  difficultyLabel,
  generationParams,
  initialPuzzleParams,
  loadSettings,
  normalizeClueFeedback,
  normalizeShuffleEffect,
  normalizeWinEffect,
  pickRandomShuffleEffect,
  pickRandomWinEffect,
  saveSettings,
  type BookmarkIcon,
  type GenerationParams,
  type Settings,
  type ShuffleEffect,
  type WinEffect,
} from './settings';
import {
  SHUFFLE_DIRECTIONS,
  SweepField,
  directionVector,
  mountSweepActor,
  visibleArea,
  type Box,
  type ShuffleDirection,
  type Size,
  type SweepActor,
  type SweepTouch,
} from './sweep';
import {
  HOLIDAY_2026_THEME,
  THEME_PRESETS,
  applyTheme,
  autoFixTheme,
  checkTheme,
  cloneTheme,
  normalizeTheme,
  themeIsAccessible,
  themePresetId,
  themeVariables,
  type Theme,
} from './theme';

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element as T;
}

/** The worker message that makes a board for these settings. */
function generateRequest(params: GenerationParams, seed: number): GenerateRequest {
  return {
    type: 'generate',
    width: params.width,
    height: params.height,
    clueRatio: params.clueRatio,
    difficulty: params.difficulty,
    seed,
  };
}

function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many;
}

type ColorField =
  | 'page'
  | 'board'
  | 'filled'
  | 'clear'
  | 'grid'
  | 'accent'
  | 'numberColor';

const COLOR_FIELDS: ColorField[] = [
  'page',
  'board',
  'filled',
  'clear',
  'grid',
  'accent',
  'numberColor',
];

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface ActiveGeneration {
  worker: Worker;
  token: number;
  overlayTimer: number;
  timeout: number;
}

/** How long a press must last to count as a hold (clear) rather than a tap (fill). */
const TOUCH_LONG_PRESS_MS = 380;
/** A bookmark press this long, or a double-click, replaces the bookmark. */
const BOOKMARK_HOLD_MS = 550;
/** How long a click waits to see whether it becomes a double-click. */
const BOOKMARK_DOUBLE_CLICK_MS = 260;

const TAP_ACTION_NAMES: Record<TapAction, string> = {
  natural: 'tap fills, hold clears',
  cycle: 'cycle',
  fill: 'fill',
  clear: 'clear',
  erase: 'erase',
};
const BOARD_DRAG_TOLERANCE = 7;
const BOARD_TAP_SUPPRESS_MS = 450;
// A quick fix or undo of a wrong mark cancels it from the Logic score.
const QUICK_CORRECTION_MS = 3000;
const HINT_LIMIT = 3;

/**
 * How long the new-puzzle shuffle runs. The limbs' timelines (cat-arm.ts, dog-tail.ts)
 * and the board's fade in effects.css are fitted to it: change them together.
 */
const SHUFFLE_MS = 2600;
/** How long the new board takes to settle in: the longest tile delay plus its animation. */
const SETTLE_MS = 1500;

const SHUFFLE_EFFECTS: Record<
  Exclude<ShuffleEffect, 'random' | 'none'>,
  { status: string; drops: number }
> = {
  paws: { status: 'The cat is batting the tiles around…', drops: 2 },
  dog: { status: 'The dog is wagging and knocking tiles away…', drops: 4 },
  gust: { status: 'A gust of wind is blowing the leaves and tiles across the board…', drops: 2 },
  fish: { status: 'Fish are swimming across the board and nudging the tiles away…', drops: 2 },
  robot: { status: 'A robot arm is stacking the tiles into a neat pile…', drops: 0 },
  crab: { status: 'A crab is eating the numbers and tossing the empty tiles away…', drops: 0 },
  ufo: { status: 'Flying saucers are beaming the tiles up…', drops: 0 },
  mechs: { status: 'Two mechs are fighting over the board…', drops: 0 },
  checkers: { status: 'Two sides are playing checkers on the board…', drops: 0 },
  chess: { status: 'Chess pieces are playing out an opening…', drops: 0 },
  sleigh: { status: 'A sleigh is flying over, dropping presents on the board…', drops: 0 },
  tiles: { status: 'The tiles are flying…', drops: 2 },
};

const UFO_STATUS: Record<UfoVariant, string> = {
  calm: 'Flying saucers are beaming the tiles up…',
  tanks: 'Tanks are trying to fight off the flying saucers…',
  fight: 'Two flying saucers are fighting over the board…',
  landing: 'A flying saucer is landing on the board…',
};

type FeatureToggleKey =
  | 'hintsEnabled'
  | 'ratingEnabled'
  | 'dailyEnabled'
  | 'shareEnabled'
  | 'galleryEnabled'
  | 'keyboardSelection'
  | 'backgroundPuzzle';

const FEATURE_TOGGLES: ReadonlyArray<{ id: string; key: FeatureToggleKey; label: string }> = [
  { id: 'hint-toggle', key: 'hintsEnabled', label: 'Hints' },
  { id: 'rating-toggle', key: 'ratingEnabled', label: 'Logic score' },
  { id: 'daily-toggle', key: 'dailyEnabled', label: 'Daily mosaic' },
  { id: 'share-toggle', key: 'shareEnabled', label: 'Share links' },
  { id: 'gallery-toggle', key: 'galleryEnabled', label: 'Save finished mosaics' },
  { id: 'keyboard-select-toggle', key: 'keyboardSelection', label: 'Keyboard block select' },
  { id: 'background-puzzle-toggle', key: 'backgroundPuzzle', label: 'Prepare the next puzzle' },
];

interface ColorRole {
  field: Exclude<ColorField, 'numberColor'>;
  label: string;
}

interface TouchPoint {
  x: number;
  y: number;
}

interface PinchGesture {
  ids: [number, number];
  startDistance: number;
  startZoom: number;
  anchorX: number;
  anchorY: number;
  startMidX: number;
  startMidY: number;
  moved: boolean;
}

interface PendingBoardPress {
  pointerId: number;
  pointerType: string;
  index: number;
  startX: number;
  startY: number;
  timer: number;
}

/** A tap gives a square the tap mark; a hold (or a right-click) gives it the hold mark. */
type PressKind = 'tap' | 'hold';

/** A mark key held down while the arrow keys move, painting like a drag. */
interface KeyPaint {
  key: string;
  target: CellState;
}

interface MultiSelectGesture {
  pointerId: number;
  target: CellState;
  startIndex: number;
  lastIndex: number;
  visited: Set<number>;
  changed: Set<number>;
}

interface RecentEdit {
  index: number;
  from: CellState;
  to: CellState;
  at: number;
  wrong: boolean;
  moveCharged: boolean;
  mistakeCharged: boolean;
  active: boolean;
}

const COLOR_ROLES: ColorRole[] = [
  { field: 'page', label: 'Page background' },
  { field: 'board', label: 'Unknown squares' },
  { field: 'filled', label: 'Filled squares' },
  { field: 'clear', label: 'Clear squares' },
  { field: 'grid', label: 'Grid lines' },
  { field: 'accent', label: 'Accent buttons' },
];

export class MosaicApp {
  private settings: Settings;
  private readonly audio = new AudioEngine();
  private game: GameState | null = null;
  private activeGeneration: ActiveGeneration | null = null;
  private generationToken = 0;
  private lastParams: GenerationParams | null = null;
  private activeIndex = 0;
  private zoom = 1;
  private readonly touchScreen = navigator.maxTouchPoints > 0;
  private readonly touchPoints = new Map<number, TouchPoint>();
  private pinchGesture: PinchGesture | null = null;
  private pinchFrame = 0;
  private pendingBoardPress: PendingBoardPress | null = null;
  private readonly activeTouchIds = new Set<number>();
  private multiSelect: MultiSelectGesture | null = null;
  private multiRenderFrame = 0;
  private readonly multiDirty = new Set<number>();
  private suppressBoardTapUntil = 0;
  private locked = false;
  private winShown = false;
  private focusAfterGeneration = true;
  private solveTimeMs = 0;
  private solveClockStartedAt: number | null = null;
  private solveTimerStarted = false;
  private timerTracked = true;
  private finalTimeMs = 0;
  private scoreSaved = false;
  private pendingScore: ScoreBoard | null = null;
  private installPrompt: BeforeInstallPromptEvent | null = null;
  private offlineReady = false;
  private offlineUnavailable = false;
  private pendingAction: (() => void) | null = null;
  private themeDraft: Theme;
  private themeOrigin: Theme;
  private selectedDifficulty: DifficultyId = 'large';
  private customDraft = { width: 10, height: 16, cluePercent: 40 };
  private resizeTimer = 0;
  private announceTimer = 0;
  private shuffleTimer = 0;
  private settleTimer = 0;
  private pendingShufflePuzzle: Puzzle | null = null;
  private hintsUsed = 0;
  private runStats = { mistakes: 0, moves: 0, checksUsed: 0 };
  private statsTracked = true;
  private recentEdits: RecentEdit[] = [];
  /** Undone moves whose charge was refunded, so redo can charge them again. */
  private refundedMoves = new WeakMap<Move, { move: boolean; mistake: boolean }>();
  /** Key of the hint already counted, so reopening the same hint is free. */
  private chargedHintKey = '';
  private currentHint: HintText | null = null;
  private selectionAnchor: number | null = null;
  private readonly selection = new Set<number>();
  private mistakeIndex = -1;
  private prefetched: { key: string; puzzle: Puzzle } | null = null;
  private prefetchWorker: Worker | null = null;
  private prefetchTimer = 0;
  private readonly dialogReturnFocus = new WeakMap<HTMLDialogElement, HTMLElement>();

  private readonly board = byId<HTMLDivElement>('board');
  private readonly viewport = byId<HTMLDivElement>('board-viewport');
  private readonly statusText = byId<HTMLParagraphElement>('status-text');
  private readonly liveRegion = byId<HTMLDivElement>('live-region');
  private readonly difficultyChip = byId<HTMLButtonElement>('difficulty-button');
  private readonly difficultyChipLabel = byId<HTMLSpanElement>('difficulty-label');
  private readonly undoButton = byId<HTMLButtonElement>('undo-button');
  private readonly redoButton = byId<HTMLButtonElement>('redo-button');
  private readonly newPuzzleButton = byId<HTMLButtonElement>('new-puzzle-button');
  private readonly hintButton = byId<HTMLButtonElement>('hint-button');
  private readonly checkButton = byId<HTMLButtonElement>('check-button');
  private readonly hintPanel = byId<HTMLElement>('hint-panel');
  private readonly hintTitle = byId<HTMLHeadingElement>('hint-title');
  private readonly hintText = byId<HTMLParagraphElement>('hint-text');
  private readonly hintLeft = byId<HTMLParagraphElement>('hint-left');
  private readonly hintShowButton = byId<HTMLButtonElement>('hint-show-button');
  private readonly hintCloseButton = byId<HTMLButtonElement>('hint-close-button');
  private readonly checkStatus = byId<HTMLParagraphElement>('check-status');
  private readonly zoomControls = byId<HTMLDivElement>('zoom-controls');
  private readonly boardTools = byId<HTMLDivElement>('board-tools');
  private readonly appHeader = byId<HTMLElement>('app-header');
  private readonly appMenu = byId<HTMLElement>('app-menu');
  private readonly menuButton = byId<HTMLButtonElement>('menu-button');
  private readonly menuPuzzleButton = byId<HTMLButtonElement>('menu-puzzle-button');
  private readonly collapseHeaderButton = byId<HTMLButtonElement>('collapse-header-button');
  private readonly expandHeaderButton = byId<HTMLButtonElement>('expand-header-button');
  private readonly bookmarkButton = byId<HTMLButtonElement>('bookmark-button');
  private readonly bookmarkIconSelect = byId<HTMLSelectElement>('bookmark-icon');
  private readonly bookmarkState = byId<HTMLSpanElement>('bookmark-state');
  private readonly bookmarkDialog = byId<HTMLDialogElement>('bookmark-dialog');
  private readonly aboutButton = byId<HTMLButtonElement>('about-button');
  private readonly aboutDialog = byId<HTMLDialogElement>('about-dialog');
  private readonly aboutExit = byId<HTMLButtonElement>('about-exit');
  private readonly goodbyeScreen = byId<HTMLElement>('goodbye-screen');
  private readonly goodbyeBack = byId<HTMLButtonElement>('goodbye-back');
  private readonly bookmarkTitle = byId<HTMLHeadingElement>('bookmark-title');
  private readonly bookmarkText = byId<HTMLParagraphElement>('bookmark-text');
  private readonly bookmarkMoveText = byId<HTMLParagraphElement>('bookmark-move-text');
  private readonly bookmarkConfirm = byId<HTMLButtonElement>('bookmark-confirm');
  private readonly settingsPuzzleButton = byId<HTMLButtonElement>('settings-puzzle-button');
  private readonly settingsPuzzleLabel = byId<HTMLSpanElement>('settings-puzzle-label');
  private keyPaint: KeyPaint | null = null;
  private bookmarkMode: 'restore' | 'replace' = 'restore';
  private bookmarkHoldTimer = 0;
  private bookmarkHoldFired = false;
  private bookmarkClickTimer = 0;
  private bookmarkPointerType = '';
  private readonly zoomLabel = byId<HTMLSpanElement>('board-zoom-label');
  private readonly zoomHint = byId<HTMLSpanElement>('zoom-settings-hint');
  private readonly zoomOutButton = byId<HTMLButtonElement>('zoom-out');
  private readonly zoomResetButton = byId<HTMLButtonElement>('zoom-reset');
  private readonly zoomInButton = byId<HTMLButtonElement>('zoom-in');

  private readonly overlay = byId<HTMLDivElement>('generating-overlay');
  private readonly overlayTitle =
    this.overlay.querySelector<HTMLParagraphElement>('.generating-title')!;
  private readonly overlayDetail = byId<HTMLParagraphElement>('generating-detail');
  private readonly overlayProgress = byId<HTMLProgressElement>('generating-progress');
  private readonly overlaySpinner =
    this.overlay.querySelector<HTMLSpanElement>('.spinner')!;
  private readonly cancelGenerationButton = byId<HTMLButtonElement>('cancel-generation');
  private readonly retryGenerationButton = byId<HTMLButtonElement>('retry-generation');

  private readonly settingsDialog = byId<HTMLDialogElement>('settings-dialog');
  private readonly tapSelect = byId<HTMLSelectElement>('tap-action');
  private readonly clueFeedbackSelect = byId<HTMLSelectElement>('clue-feedback');
  private readonly patternToggle = byId<HTMLInputElement>('pattern-toggle');
  private readonly tileMarksToggle = byId<HTMLInputElement>('tile-marks-toggle');
  private readonly mistakeCheckToggle = byId<HTMLInputElement>('mistake-check-toggle');
  private readonly featureToggles = FEATURE_TOGGLES.map((toggle) => ({
    ...toggle,
    input: byId<HTMLInputElement>(toggle.id),
  }));
  private readonly shuffleEffectSelect = byId<HTMLSelectElement>('shuffle-effect');
  private readonly holidayThemeToggle = byId<HTMLInputElement>('holiday-theme-toggle');
  private readonly holidayThemeNote = byId<HTMLParagraphElement>('holiday-theme-note');
  private readonly customizeThemeButton = byId<HTMLButtonElement>('customize-theme-button');
  private readonly presetStrip = byId<HTMLDivElement>('preset-strip');
  private readonly musicToggle = byId<HTMLInputElement>('music-toggle');
  private readonly musicVolume = byId<HTMLInputElement>('music-volume');
  private readonly musicVolumeOutput = byId<HTMLOutputElement>('music-volume-output');
  private readonly musicTrackSelect = byId<HTMLSelectElement>('music-track');
  private readonly musicModeSelect = byId<HTMLSelectElement>('music-mode');
  private readonly musicTrackChoices = byId<HTMLDivElement>('music-track-choices');
  private readonly musicRandomButton = byId<HTMLButtonElement>('music-random-button');
  private readonly musicNowPlaying = byId<HTMLParagraphElement>('music-now-playing');
  private readonly musicAudio = byId<HTMLAudioElement>('music-audio');
  private readonly musicCreditsList = byId<HTMLUListElement>('music-credit-list');
  private readonly musicPlayer: MusicPlayer;
  private readonly soundToggle = byId<HTMLInputElement>('sound-toggle');
  private readonly soundVolume = byId<HTMLInputElement>('sound-volume');
  private readonly soundVolumeOutput = byId<HTMLOutputElement>('sound-volume-output');
  private readonly winEffectSelect = byId<HTMLSelectElement>('win-effect');
  private readonly highScoresToggle = byId<HTMLInputElement>('high-scores-toggle');
  private readonly pauseTimerToggle = byId<HTMLInputElement>('pause-timer-toggle');
  private readonly hideTimerToggle = byId<HTMLInputElement>('hide-timer-toggle');
  private readonly statsToggle = byId<HTMLInputElement>('stats-toggle');
  private readonly statsButton = byId<HTMLButtonElement>('stats-button');
  private readonly statsDialog = byId<HTMLDialogElement>('stats-dialog');
  private readonly statsSummary = byId<HTMLDivElement>('stats-summary');
  private readonly statsCalendar = byId<HTMLDivElement>('stats-calendar');
  private readonly statsStreakNote = byId<HTMLParagraphElement>('stats-streak-note');
  private readonly motionToggle = byId<HTMLInputElement>('motion-toggle');
  private readonly textSizeSelect = byId<HTMLSelectElement>('text-size');
  private readonly screenOnToggle = byId<HTMLInputElement>('screen-on-toggle');
  private readonly screenOnHelp = byId<HTMLSpanElement>('screen-on-help');
  private readonly screenWake = new ScreenWake();
  private readonly zoomButtonsRow = byId<HTMLLabelElement>('zoom-buttons-row');
  private readonly zoomButtonsToggle = byId<HTMLInputElement>('zoom-buttons-toggle');
  private readonly installButton = byId<HTMLButtonElement>('install-button');
  private readonly installStatus = byId<HTMLParagraphElement>('install-status');
  private readonly installHelp = byId<HTMLParagraphElement>('install-help');
  private readonly updateCheckButton = byId<HTMLButtonElement>('update-button');
  private readonly updateCheckStatus = byId<HTMLParagraphElement>('update-status');
  private readonly gameTimer = byId<HTMLSpanElement>('game-timer');
  private readonly gameTimerValue = byId<HTMLSpanElement>('game-timer-value');
  private readonly scoreRunButton = byId<HTMLButtonElement>('score-run-button');

  private readonly themeDialog = byId<HTMLDialogElement>('theme-dialog');
  private readonly themePreview = byId<HTMLDivElement>('theme-preview');
  private readonly colorBlindSelect = byId<HTMLSelectElement>('color-blind-preview');
  private readonly themeColorList = byId<HTMLDivElement>('theme-color-list');
  private readonly numberModeRadios = Array.from(
    document.querySelectorAll<HTMLInputElement>('input[name="number-mode"]'),
  );
  private readonly customNumberRow = byId<HTMLDivElement>('custom-number-row');
  private readonly themeNumber = byId<HTMLInputElement>('theme-number');
  private readonly themeNumberHex = byId<HTMLInputElement>('theme-number-hex');
  private readonly contrastList = byId<HTMLUListElement>('contrast-list');
  private readonly themeError = byId<HTMLParagraphElement>('theme-error');
  private readonly themeSaveButton = byId<HTMLButtonElement>('theme-save-button');

  private readonly difficultyDialog = byId<HTMLDialogElement>('difficulty-dialog');
  private readonly difficultyPresetList = byId<HTMLDivElement>('difficulty-preset-list');
  private readonly customDifficultyField = byId<HTMLFieldSetElement>('custom-difficulty-field');
  private readonly customDifficultyToggle = byId<HTMLInputElement>('custom-difficulty-toggle');
  private readonly customDifficultyStatus = byId<HTMLParagraphElement>('custom-difficulty-status');
  private readonly customWidthInput = byId<HTMLInputElement>('custom-width');
  private readonly customWidthOutput = byId<HTMLOutputElement>('custom-width-output');
  private readonly customHeightInput = byId<HTMLInputElement>('custom-height');
  private readonly customHeightOutput = byId<HTMLOutputElement>('custom-height-output');
  private readonly customCluesInput = byId<HTMLInputElement>('custom-clues');
  private readonly customCluesOutput = byId<HTMLOutputElement>('custom-clues-output');
  private readonly difficultyNote = byId<HTMLParagraphElement>('difficulty-note');
  private readonly dailyButton = byId<HTMLButtonElement>('daily-puzzle-button');
  private readonly dailyHeaderButton = byId<HTMLButtonElement>('daily-header-button');
  private readonly headerMusicButton = byId<HTMLButtonElement>('music-header-button');
  private readonly dailyDate = byId<HTMLSpanElement>('daily-date');
  private readonly startPuzzleButton = byId<HTMLButtonElement>('start-puzzle-button');
  private readonly tafLevelList = byId<HTMLDivElement>('taf-level-list');
  private readonly tafSeedInput = byId<HTMLInputElement>('taf-seed');
  private readonly tafSeedStatus = byId<HTMLParagraphElement>('taf-seed-status');
  private readonly tafSeedStart = byId<HTMLButtonElement>('taf-seed-start');
  private firstRunCandidate = false;

  private readonly welcomeDialog = byId<HTMLDialogElement>('welcome-dialog');
  private readonly welcomeStart = byId<HTMLButtonElement>('welcome-start');
  private readonly welcomeDaily = byId<HTMLButtonElement>('welcome-daily');
  private readonly welcomeHelp = byId<HTMLButtonElement>('welcome-help');
  private readonly welcomeTour = byId<HTMLButtonElement>('welcome-tour');
  private readonly welcomeSettings = byId<HTMLButtonElement>('welcome-settings');
  private readonly tourMenuButton = byId<HTMLButtonElement>('tour-button');
  private readonly tourOverlay = byId<HTMLDivElement>('tour');
  private readonly tourSpotlight = byId<HTMLDivElement>('tour-spotlight');
  private readonly tourCard = byId<HTMLElement>('tour-card');
  private readonly tourStep = byId<HTMLParagraphElement>('tour-step');
  private readonly tourTitle = byId<HTMLHeadingElement>('tour-title');
  private readonly tourText = byId<HTMLParagraphElement>('tour-text');
  private readonly tourArrow = byId<HTMLSpanElement>('tour-arrow');
  private readonly tourBack = byId<HTMLButtonElement>('tour-back');
  private readonly tourNext = byId<HTMLButtonElement>('tour-next');
  private readonly tourSkip = byId<HTMLButtonElement>('tour-skip');
  private tourSteps: Array<{ selector?: string; title: string; text: string }> = [];
  private tourIndex = 0;
  private tourReturnFocus: HTMLElement | null = null;
  private readonly onTourKey = (event: KeyboardEvent): void => {
    if (this.tourOverlay.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.endTour();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [this.tourSkip, this.tourBack, this.tourNext].filter(
      (button) => !button.disabled && button.getClientRects().length > 0,
    );
    if (focusable.length === 0) return;
    const current = document.activeElement;
    const index = focusable.indexOf(current as HTMLButtonElement);
    const next = event.shiftKey
      ? focusable[index <= 0 ? focusable.length - 1 : index - 1]
      : focusable[index < 0 || index === focusable.length - 1 ? 0 : index + 1];
    event.preventDefault();
    event.stopPropagation();
    next?.focus();
  };
  private readonly onTourViewportChange = (): void => {
    if (this.tourOverlay.hidden) return;
    const step = this.tourSteps[this.tourIndex];
    const target = step?.selector
      ? document.querySelector<HTMLElement>(step.selector)
      : null;
    if (target) this.positionTour(target);
    else this.centerTourCard();
  };

  private readonly helpDialog = byId<HTMLDialogElement>('help-dialog');
  private readonly scoresButton = byId<HTMLButtonElement>('scores-button');
  private readonly scoresDialog = byId<HTMLDialogElement>('scores-dialog');
  private readonly scoresContent = byId<HTMLDivElement>('scores-content');
  private readonly scoresEmpty = byId<HTMLParagraphElement>('scores-empty');
  private readonly creditsDialog = byId<HTMLDialogElement>('credits-dialog');
  private readonly helpWinEffect = byId<HTMLElement>('help-win-effect');
  private readonly helpClueFeedback = byId<HTMLElement>('help-clue-feedback');
  private readonly helpClueStep = byId<HTMLElement>('help-clue-step');
  private readonly winDialog = byId<HTMLDialogElement>('win-dialog');
  private readonly playAgainButton = byId<HTMLButtonElement>('play-again-button');
  private readonly winNewGameButton = byId<HTMLButtonElement>('win-new-game-button');
  private readonly winChooseLayoutButton = byId<HTMLButtonElement>(
    'win-choose-layout-button',
  );
  private readonly winDetail = byId<HTMLParagraphElement>('win-detail');
  private readonly winScorePanel = byId<HTMLDivElement>('win-score-panel');
  private readonly winTime = byId<HTMLElement>('win-time');
  private readonly winScoreNote = byId<HTMLParagraphElement>('win-score-note');
  private readonly scoreForm = byId<HTMLFormElement>('score-form');
  private readonly scoreName = byId<HTMLInputElement>('score-name');
  private readonly scoreSaveButton = byId<HTMLButtonElement>('score-save-button');
  private readonly scoreStatus = byId<HTMLParagraphElement>('score-status');
  private readonly celebrationLayer = byId<HTMLDivElement>('celebration-layer');
  private readonly shuffleLayer = byId<HTMLDivElement>('paw-shuffle-layer');
  private smokeScreen: HTMLElement | null = null;
  private mooTimer = 0;
  /** Timers for a scene's sounds, cleared with the scene. */
  private soundTimers: number[] = [];
  private readonly confirmDialog = byId<HTMLDialogElement>('confirm-dialog');
  private readonly confirmTitle = byId<HTMLHeadingElement>('confirm-title');
  private readonly confirmMessage = byId<HTMLParagraphElement>('confirm-message');
  private readonly confirmNote = byId<HTMLParagraphElement>('confirm-note');
  private readonly confirmOk = byId<HTMLButtonElement>('confirm-ok');
  private readonly shareButton = byId<HTMLButtonElement>('share-button');
  private readonly shareDialog = byId<HTMLDialogElement>('share-dialog');
  private readonly shareLink = byId<HTMLInputElement>('share-link');
  private readonly shareStatus = byId<HTMLParagraphElement>('share-status');
  private readonly copyShareButton = byId<HTMLButtonElement>('copy-share-button');
  private readonly galleryButton = byId<HTMLButtonElement>('gallery-button');
  private readonly galleryDialog = byId<HTMLDialogElement>('gallery-dialog');
  private readonly galleryList = byId<HTMLDivElement>('gallery-list');
  private readonly galleryEmpty = byId<HTMLParagraphElement>('gallery-empty');
  private readonly galleryClearButton = byId<HTMLButtonElement>('gallery-clear');
  private readonly packsButton = byId<HTMLButtonElement>('packs-button');
  private readonly packsDialog = byId<HTMLDialogElement>('packs-dialog');
  private readonly packList = byId<HTMLDivElement>('pack-list');
  private readonly packTitle = byId<HTMLHeadingElement>('pack-title');
  private readonly packBlurb = byId<HTMLParagraphElement>('pack-blurb');
  private readonly packProgress = byId<HTMLElement>('pack-progress');
  private readonly packPictures = byId<HTMLDivElement>('pack-pictures');
  private selectedPackId = PUZZLE_PACKS[0]?.id ?? 'nature';

  constructor() {
    this.settings = loadSettings();
    this.themeDraft = cloneTheme(this.settings.theme);
    this.themeOrigin = cloneTheme(this.settings.theme);

    hydrateIcons();
    applyTheme(this.settings.holidayTheme ? HOLIDAY_2026_THEME : this.settings.theme);
    applyMotionPreference(this.settings);
    applyTextSize(this.settings);
    this.screenWake.setEnabled(this.settings.keepScreenOn);
    this.applyGameClasses();
    this.updateBookmarkIcon();

    this.musicPlayer = new MusicPlayer(this.musicAudio, (state) =>
      this.onMusicStateChange(state),
    );
    this.audio.setSfxEnabled(this.settings.sound);
    this.audio.setSfxVolume(this.settings.soundVolume);

    this.themeNumber.dataset.colorField = 'numberColor';
    this.themeNumberHex.dataset.colorField = 'numberColor';

    this.buildPresetStrip();
    this.buildDifficultyList();
    this.buildTafLevels();
    this.buildThemeColorRows();
    this.buildMusicControls();
    this.buildMusicCredits();
    this.wireDialogs();
    this.wireEvents();
    this.setupAudioUnlock();
    this.setupInstallPrompt();
    this.setupUpdateCheck();
    this.setupBookmark();
    this.setupHeaderAndMenu();
    // Refit the board when its space changes: the top bar folds, a hint opens,
    // the phone turns.
    if ('ResizeObserver' in window) {
      let lastSize = '';
      new ResizeObserver(() => {
        const size = `${this.viewport.clientWidth}x${this.viewport.clientHeight}`;
        if (size === lastSize) return;
        lastSize = size;
        this.updateBoardSize();
      }).observe(this.viewport);
    }
    // The win sheet sits over the bottom of the screen: while it is open the layout
    // leaves it that much room, and the board refits above it.
    const makeWinRoom = () => {
      const open = this.winDialog.open;
      const root = document.documentElement;
      root.classList.toggle('win-showing', open);
      const height = open ? this.winDialog.getBoundingClientRect().height : 0;
      root.style.setProperty('--win-room', `${Math.ceil(height + (open ? 12 : 0))}px`);
    };
    new MutationObserver(makeWinRoom).observe(this.winDialog, {
      attributes: true,
      attributeFilter: ['open'],
    });
    if ('ResizeObserver' in window) new ResizeObserver(makeWinRoom).observe(this.winDialog);
    const collapse = byId<HTMLButtonElement>('win-collapse');
    const setCollapsed = (collapsed: boolean) => {
      this.winDialog.classList.toggle('is-collapsed', collapsed);
      collapse.setAttribute('aria-expanded', String(!collapsed));
      collapse.textContent = collapsed ? '▴ Show report' : '▾ See the mosaic';
      makeWinRoom();
    };
    collapse.addEventListener('click', () => {
      setCollapsed(!this.winDialog.classList.contains('is-collapsed'));
      this.viewport.scrollIntoView({ block: 'start', inline: 'nearest' });
    });
    this.winDialog.addEventListener('close', () => setCollapsed(false));
    this.syncSettingsControls();
    this.musicPlayer.setEnabled(this.settings.music);
    this.loadOrCreate();
    this.maybeShowWelcome();
    this.updateZoomButtons();
    window.setInterval(() => this.renderSolveTimer(), 500);
    // With Pause the timer on, time away from the app does not count towards the solve.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        if (this.settings.pauseTimer) this.pauseSolveClock();
        return;
      }
      if (this.settings.pauseTimer && this.solveTimerStarted && this.timerTracked && !this.locked) {
        this.startSolveClock();
      }
      this.renderSolveTimer();
    });
  }

  private loadOrCreate(): void {
    const shared = readSharedPuzzle(window.location.search);
    const saved = loadGame();
    if (shared) {
      this.firstRunCandidate = false;
      window.history.replaceState(null, '', window.location.pathname);
      const openShared = () => {
        this.commitNewPuzzle(shared);
        this.announce(
          `Shared ${shared.width} by ${shared.height} puzzle opened. Your saved board was replaced.`,
        );
      };
      // A board in progress is kept on screen until the player agrees to replace it.
      const inProgress =
        saved !== null &&
        saved.cells.some((cell) => cell !== CELL_UNKNOWN) &&
        !new GameState(saved.puzzle, saved.cells).isComplete();
      if (!saved || !inProgress) {
        openShared();
        return;
      }
      this.restoreSavedGame(saved);
      this.showConfirm(
        openShared,
        'Open the shared puzzle?',
        'Your board in progress will be replaced. Cancel keeps playing it.',
        'Open shared',
      );
      return;
    }

    if (saved) {
      this.restoreSavedGame(saved);
      return;
    }

    this.firstRunCandidate = true;
    this.startNewPuzzle(initialPuzzleParams(), false);
  }

  /** Put a saved board back on screen with its timer, stats, undo steps and bookmark. */
  private restoreSavedGame(saved: NonNullable<ReturnType<typeof loadGame>>): void {
    this.firstRunCandidate = false;
    this.game = new GameState(saved.puzzle, saved.cells);
    this.game.history = saved.play.history;
    this.game.future = saved.play.future;
    if (saved.play.bookmark) this.game.bookmark = saved.play.bookmark;
    this.activeIndex = 0;
    this.zoom = 1;
    this.locked = false;
    this.winShown = false;
    this.solveTimeMs = saved.elapsedMs;
    this.finalTimeMs = saved.elapsedMs;
    this.timerTracked = saved.timerTracked;
    this.scoreSaved = saved.scoreSaved;
    this.hintsUsed = saved.hintsUsed;
    this.runStats = {
      mistakes: saved.mistakes,
      moves: saved.moves,
      checksUsed: saved.checksUsed,
    };
    this.statsTracked = saved.statsTracked;
    this.recentEdits = [];
    this.solveTimerStarted = this.timerTracked && saved.elapsedMs > 0;
    this.solveClockStartedAt = null;
    this.renderBoard();
    this.updateUndoRedo();
    this.updateHintButton();
    this.updateDifficultyChip();
    this.updateZoomButtons();
    this.updateStatus();
    if (this.game.isComplete()) {
      this.locked = true;
      this.winShown = true;
      this.statusText.textContent = 'Puzzle complete. Every clue is met.';
      this.updateUndoRedo();
      this.updateHintButton();
      this.finalTimeMs = Math.max(1, saved.elapsedMs);
      this.markDailySolved(saved.puzzle);
      this.updateDailyHeaderState();
      this.saveMosaic(saved.puzzle, Math.max(1, Math.round(saved.elapsedMs)));
      if (this.timerTracked && !this.scoreSaved) {
        this.prepareScorePanel(saved.puzzle, this.finalTimeMs);
        if (this.settings.highScores) {
          window.setTimeout(() => {
            if (
              this.game?.isComplete() &&
              this.pendingScore &&
              !this.scoreSaved &&
              !this.winDialog.open
            ) {
              this.dialogReturnFocus.set(this.winDialog, this.scoreRunButton);
              this.showWinSheet();
            }
          }, 80);
        }
      }
      this.updateScoreRunButton();
    } else if (this.solveTimerStarted) {
      this.startSolveClock();
    }
    this.renderSolveTimer();
  }

  private maybeShowWelcome(): void {
    if (this.firstRunCandidate && !hasSeenWelcome()) {
      this.openDialog(this.welcomeDialog, '#welcome-start');
    }
  }

  private finishWelcome(): void {
    markWelcomeSeen();
    if (this.welcomeDialog.open) this.welcomeDialog.close();
  }

  private focusAfterWelcome(): HTMLElement {
    const focus = this.settings.headerCollapsed ? this.expandHeaderButton : this.menuButton;
    focus.focus({ preventScroll: true });
    return focus;
  }

  private startTour(returnFocus: HTMLElement = this.menuButton): void {
    if (!this.tourOverlay.hidden) return;
    this.finishWelcome();
    this.appMenu.hidden = true;
    this.menuButton.setAttribute('aria-expanded', 'false');

    const candidates: Array<{ selector: string; title: string; text: string }> = [
      {
        selector: '#expand-header-button',
        title: 'Show the top bar',
        text: 'Bring back the top bar when you want the header controls.',
      },
      {
        selector: '#difficulty-button',
        title: 'Puzzle size',
        text: 'Open this to choose a board size or a custom puzzle.',
      },
      {
        selector: '#music-header-button',
        title: 'Music',
        text: 'Turn music on or off. A line through the note means music is off.',
      },
      {
        selector: '#daily-header-button',
        title: 'Daily mosaic',
        text: 'Open the same 10 × 16 board that everyone gets each UTC day.',
      },
      {
        selector: '#hint-button',
        title: 'Hint',
        text: 'Stuck? This explains the next square. You get three hints on each board.',
      },
      {
        selector: '.history-group',
        title: 'Undo and bookmark',
        text: 'Undo a mark, or save a place on the board to come back to.',
      },
      {
        selector: '#new-puzzle-button',
        title: 'New puzzle',
        text: 'Start a fresh board at the same size.',
      },
      {
        selector: '#help-button',
        title: 'How to play',
        text: 'The full rules, touch and mouse controls, and keyboard shortcuts.',
      },
      {
        selector: '#settings-button',
        title: 'Settings',
        text: 'Change text size, colors, sound, motion, and the optional features.',
      },
      {
        selector: '#menu-button',
        title: 'Menu',
        text: 'Share a puzzle, see your finished mosaics, read credits, or hide the top bar.',
      },
    ];
    this.tourSteps = [
      {
        title: 'A quick tour',
        text: 'This is your mosaic. Mark every square filled or clear. The next steps point out the main controls.',
      },
      ...candidates.filter(({ selector }) => {
        const element = document.querySelector<HTMLElement>(selector);
        if (!element) return false;
        const style = window.getComputedStyle(element);
        return (
          !element.hidden &&
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          element.getClientRects().length > 0
        );
      }),
    ];
    this.tourIndex = 0;
    this.tourReturnFocus = returnFocus;
    this.appShell()?.setAttribute('inert', '');
    this.tourOverlay.hidden = false;
    window.addEventListener('resize', this.onTourViewportChange);
    window.addEventListener('scroll', this.onTourViewportChange, true);
    document.addEventListener('keydown', this.onTourKey, true);
    this.goToTourStep(0);
  }

  private goToTourStep(index: number): void {
    if (index < 0 || index >= this.tourSteps.length) return;
    this.tourIndex = index;
    const step = this.tourSteps[index];
    if (!step) return;
    this.tourStep.textContent = `Step ${index + 1} of ${this.tourSteps.length}`;
    this.tourTitle.textContent = step.title;
    this.tourText.textContent = step.text;
    this.tourBack.disabled = index === 0;
    this.tourNext.textContent = index === this.tourSteps.length - 1 ? 'Finish' : 'Next';
    const target = step.selector
      ? document.querySelector<HTMLElement>(step.selector)
      : null;
    if (target) {
      this.tourOverlay.classList.add('has-target');
      this.tourSpotlight.hidden = false;
      this.tourArrow.hidden = false;
      const rect = target.getBoundingClientRect();
      if (
        rect.top < 0 ||
        rect.bottom > window.innerHeight ||
        rect.left < 0 ||
        rect.right > window.innerWidth
      ) {
        target.scrollIntoView({ block: 'center', inline: 'center' });
      }
      window.requestAnimationFrame(() => this.positionTour(target));
    } else {
      this.tourOverlay.classList.remove('has-target');
      this.tourSpotlight.hidden = true;
      this.tourArrow.hidden = true;
      window.requestAnimationFrame(() => this.centerTourCard());
    }
    this.tourNext.focus({ preventScroll: true });
  }

  private positionTour(target: HTMLElement): void {
    if (this.tourOverlay.hidden) return;
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const padding = 6;
    this.tourSpotlight.style.left = `${rect.left - padding}px`;
    this.tourSpotlight.style.top = `${rect.top - padding}px`;
    this.tourSpotlight.style.width = `${rect.width + padding * 2}px`;
    this.tourSpotlight.style.height = `${rect.height + padding * 2}px`;

    const width = this.tourCard.offsetWidth;
    const height = this.tourCard.offsetHeight;
    const margin = 12;
    const gap = 16;
    const below = rect.bottom + gap + height <= window.innerHeight - margin;
    const above = rect.top - gap - height >= margin;
    const placeBelow = below || !above;
    let top = placeBelow ? rect.bottom + gap : rect.top - gap - height;
    top = Math.min(
      Math.max(top, margin),
      Math.max(margin, window.innerHeight - height - margin),
    );
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.min(
      Math.max(left, margin),
      Math.max(margin, window.innerWidth - width - margin),
    );
    this.tourCard.style.left = `${left}px`;
    this.tourCard.style.top = `${top}px`;
    this.tourArrow.hidden = false;
    this.tourArrow.classList.toggle('is-up', placeBelow);
    this.tourArrow.classList.toggle('is-down', !placeBelow);
    const arrowX = Math.min(
      Math.max(rect.left + rect.width / 2 - left, 24),
      width - 24,
    );
    this.tourArrow.style.left = `${arrowX}px`;
  }

  private centerTourCard(): void {
    const width = this.tourCard.offsetWidth;
    const height = this.tourCard.offsetHeight;
    this.tourCard.style.left = `${Math.max(12, (window.innerWidth - width) / 2)}px`;
    this.tourCard.style.top = `${Math.max(12, (window.innerHeight - height) / 2)}px`;
  }

  private endTour(): void {
    if (this.tourOverlay.hidden) return;
    this.tourOverlay.hidden = true;
    this.tourOverlay.classList.remove('has-target');
    this.tourSpotlight.hidden = true;
    this.tourArrow.hidden = true;
    this.appShell()?.removeAttribute('inert');
    window.removeEventListener('resize', this.onTourViewportChange);
    window.removeEventListener('scroll', this.onTourViewportChange, true);
    document.removeEventListener('keydown', this.onTourKey, true);
    const focus = this.tourReturnFocus;
    this.tourReturnFocus = null;
    const fallback = this.settings.headerCollapsed
      ? this.expandHeaderButton
      : this.menuButton;
    if (focus && focus.isConnected && focus.getClientRects().length > 0) {
      focus.focus({ preventScroll: true });
    } else {
      fallback.focus({ preventScroll: true });
    }
    this.announce('Tour closed.');
  }

  private buildPresetStrip(): void {
    this.presetStrip.replaceChildren();
    const activeId = themePresetId(this.settings.theme);
    for (const preset of THEME_PRESETS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'preset-button';
      button.dataset.preset = preset.id;
      button.setAttribute('aria-pressed', String(activeId === preset.id));
      button.innerHTML = `
        <span class="preset-swatches" aria-hidden="true">
          <span style="background:${preset.theme.page}"></span>
          <span style="background:${preset.theme.board}"></span>
          <span style="background:${preset.theme.filled}"></span>
          <span style="background:${preset.theme.clear}"></span>
          <span style="background:${preset.theme.accent}"></span>
        </span>
        <span class="preset-name">${preset.name}</span>
      `;
      this.presetStrip.append(button);
    }
  }

  private syncPresetStrip(): void {
    const activeId = themePresetId(this.settings.theme);
    for (const button of this.presetStrip.querySelectorAll<HTMLButtonElement>(
      '[data-preset]',
    )) {
      button.setAttribute('aria-pressed', String(button.dataset.preset === activeId));
    }
  }

  private buildDifficultyList(): void {
    this.difficultyPresetList.replaceChildren();
    for (const preset of DIFFICULTY_PRESETS) {
      const clues = Math.round(preset.width * preset.height * preset.clueRatio);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'difficulty-card';
      button.dataset.difficulty = preset.id;
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = `
        <span class="difficulty-card-name">${preset.name}</span>
        <span class="difficulty-card-size">${preset.width} × ${preset.height}</span>
        <span class="difficulty-card-blurb">${preset.blurb}</span>
        <span class="difficulty-card-clues">About ${clues} clues</span>
      `;
      this.difficultyPresetList.append(button);
    }
  }

  /** The four Taf levels, each a button that starts a board right away. */
  private buildTafLevels(): void {
    this.tafLevelList.replaceChildren();
    for (const level of TAF_LEVELS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'difficulty-card';
      button.dataset.tafLevel = level;
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = `
        <span class="difficulty-card-name">${TAF_LEVEL_NAMES[level]}</span>
        <span class="difficulty-card-size">${TAF_BOARD.width} × ${TAF_BOARD.height}</span>
        <span class="difficulty-card-blurb">${TAF_LEVEL_BLURBS[level]}</span>
        <span class="difficulty-card-clues">Counted steps</span>
      `;
      this.tafLevelList.append(button);
    }
  }

  private buildThemeColorRows(): void {
    this.themeColorList.replaceChildren();
    for (const role of COLOR_ROLES) {
      const row = document.createElement('div');
      row.className = 'color-row';
      row.dataset.role = role.field;
      row.innerHTML = `
        <label for="theme-${role.field}">${role.label}</label>
        <div class="color-controls">
          <input
            id="theme-${role.field}"
            type="color"
            value="${this.settings.theme[role.field]}"
            data-color-field="${role.field}"
            aria-label="${role.label} color"
          />
          <input
            id="theme-${role.field}-hex"
            class="hex-input"
            type="text"
            value="${this.settings.theme[role.field]}"
            maxlength="7"
            spellcheck="false"
            data-color-field="${role.field}"
            aria-label="${role.label} hex value"
          />
        </div>
      `;
      this.themeColorList.append(row);
    }
  }

  private wireDialogs(): void {
    const dialogs = Array.from(document.querySelectorAll<HTMLDialogElement>('dialog'));
    for (const dialog of dialogs) {
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (dialog === this.winDialog) this.updateScoreRunButton();
        const previous = this.dialogReturnFocus.get(dialog);
        const active = document.activeElement;
        // The close event can arrive after the player has moved on. Only return
        // focus when it is still on the dialog or the page itself.
        const focusIsFree =
          active === null || active === document.body || dialog.contains(active);
        if (previous && previous.isConnected && !previous.hidden && focusIsFree) {
          previous.focus({ preventScroll: previous !== this.scoreRunButton });
        } else if (dialog === this.winDialog && focusIsFree) {
          this.focusCell(this.activeIndex);
        }
      });
    }

    for (const button of document.querySelectorAll<HTMLButtonElement>('[data-close]')) {
      button.addEventListener('click', () => {
        const id = button.dataset.close;
        const dialog = id ? document.getElementById(id) : null;
        if (dialog instanceof HTMLDialogElement) dialog.close();
      });
    }

    this.aboutButton.addEventListener('click', () =>
      this.openDialog(this.aboutDialog, '#about-title'),
    );
    this.aboutExit.addEventListener('click', () => this.exitGame());
    this.goodbyeBack.addEventListener('click', () => this.leaveGoodbye());
    this.goodbyeScreen.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.leaveGoodbye();
      } else if (event.key === 'Tab') {
        // The only control on the screen keeps the focus.
        event.preventDefault();
        this.goodbyeBack.focus();
      }
    });

    this.themeDialog.addEventListener('close', () => {
      this.themeDraft = cloneTheme(this.settings.theme);
      this.themePreview.style.filter = '';
      this.colorBlindSelect.value = 'none';
    });

    this.winDialog.addEventListener('close', () => {
      this.celebrationLayer.replaceChildren();
      this.updateScoreRunButton();
    });

    this.confirmDialog.addEventListener('close', () => {
      this.pendingAction = null;
    });
  }

  private wireEvents(): void {
    byId('settings-button').addEventListener('click', () => this.openSettings());
    this.scoresButton.addEventListener('click', () => this.openScores());
    this.statsButton.addEventListener('click', () => this.openStats());
    this.scoreRunButton.addEventListener('click', () => this.openWinResult());
    byId('help-button').addEventListener('click', () =>
      this.openDialog(this.helpDialog, '#help-title'),
    );
    byId('credits-button').addEventListener('click', () => this.openCredits());
    byId('settings-credits-button').addEventListener('click', () => this.openCredits());
    byId('help-credits-button').addEventListener('click', () => this.openCredits());
    this.customizeThemeButton.addEventListener('click', () => this.openThemeEditor());
    byId('high-contrast-button').addEventListener('click', () => {
      // High Contrast is an accessibility escape hatch: it leaves holiday colors first.
      if (this.settings.holidayTheme) this.setHolidayTheme(false);
      this.applyPreset('contrast');
    });
    this.holidayThemeToggle.addEventListener('change', () =>
      this.setHolidayTheme(this.holidayThemeToggle.checked),
    );

    this.difficultyChip.addEventListener('click', () => this.openDifficulty());
    this.newPuzzleButton.addEventListener('click', () => this.requestNewPuzzle());
    this.hintButton.addEventListener('click', () => this.showHint());
    this.hintShowButton.addEventListener('click', () => this.useHint());
    this.hintCloseButton.addEventListener('click', () => this.hideHint());
    this.checkButton.addEventListener('click', () => this.checkMistakes());
    this.checkStatus.addEventListener('click', () => this.clearMistakeMark());
    this.dailyButton.addEventListener('click', () => this.startDailyPuzzle());
    this.dailyHeaderButton.addEventListener('click', () => this.startDailyPuzzle());
    this.headerMusicButton.addEventListener('click', () =>
      this.setMusicEnabled(!this.settings.music),
    );
    this.welcomeDialog.addEventListener('close', () => markWelcomeSeen());
    this.welcomeStart.addEventListener('click', () => {
      this.finishWelcome();
      this.focusAfterWelcome();
    });
    this.welcomeDaily.addEventListener('click', () => {
      this.finishWelcome();
      this.startDailyPuzzle();
    });
    this.welcomeHelp.addEventListener('click', () => {
      this.finishWelcome();
      this.focusAfterWelcome();
      this.openDialog(this.helpDialog, '#help-title');
    });
    this.welcomeSettings.addEventListener('click', () => {
      this.finishWelcome();
      this.focusAfterWelcome();
      this.openSettings();
    });
    this.welcomeTour.addEventListener('click', () => {
      this.finishWelcome();
      this.startTour();
    });
    this.tourMenuButton.addEventListener('click', () => this.startTour(this.menuButton));
    this.tourSkip.addEventListener('click', () => this.endTour());
    this.tourBack.addEventListener('click', () => this.goToTourStep(this.tourIndex - 1));
    this.tourNext.addEventListener('click', () => {
      if (this.tourIndex >= this.tourSteps.length - 1) this.endTour();
      else this.goToTourStep(this.tourIndex + 1);
    });
    this.shareButton.addEventListener('click', () => this.openShare());
    this.copyShareButton.addEventListener('click', () => this.copyShareLink());
    this.galleryButton.addEventListener('click', () => this.openGallery());
    this.packsButton.addEventListener('click', () => this.openPacks());
    this.packList.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>('[data-pack]');
      if (button?.dataset.pack) this.showPack(button.dataset.pack);
    });
    this.packPictures.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>('[data-picture]');
      if (button?.dataset.picture) this.startPackPicture(this.selectedPackId, button.dataset.picture);
    });
    this.galleryClearButton.addEventListener('click', () => this.confirmClearGallery());
    this.undoButton.addEventListener('click', () => this.undo());
    this.redoButton.addEventListener('click', () => this.redo());
    this.zoomInButton.addEventListener('click', () => this.setZoom(0.15));
    this.zoomOutButton.addEventListener('click', () => this.setZoom(-0.15));
    this.zoomResetButton.addEventListener('click', () => this.resetZoom());
    this.viewport.addEventListener('pointerdown', (event) => this.onZoomPointerDown(event), {
      passive: false,
    });
    this.viewport.addEventListener('pointermove', (event) => this.onZoomPointerMove(event), {
      passive: false,
    });
    this.viewport.addEventListener('pointerup', (event) => this.onZoomPointerUp(event));
    this.viewport.addEventListener('pointercancel', (event) =>
      this.onZoomPointerCancel(event),
    );
    for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
      this.viewport.addEventListener(
        type,
        (event) => {
          if (this.touchScreen) event.preventDefault();
        },
        { passive: false },
      );
    }


    this.presetStrip.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>('[data-preset]');
      if (button?.dataset.preset) this.applyPreset(button.dataset.preset);
    });

    this.tapSelect.addEventListener('change', () => {
      this.setTapAction(this.tapSelect.value as TapAction);
    });
    this.bookmarkIconSelect.addEventListener('change', () => {
      const choice = this.bookmarkIconSelect.value as BookmarkIcon;
      this.settings.bookmarkIcon =
        choice === 'bookmark' || choice === 'flag' ? choice : 'star';
      this.updateBookmarkIcon();
      saveSettings(this.settings);
      this.announce(`${BOOKMARK_ICON_LABELS[this.settings.bookmarkIcon]} bookmark icon selected.`);
    });
    this.clueFeedbackSelect.addEventListener('change', () => {
      this.settings.clueFeedback = normalizeClueFeedback(this.clueFeedbackSelect.value);
      this.applyGameClasses();
      this.updateHelpPreferences();
      saveSettings(this.settings);
      this.announce(`${CLUE_FEEDBACK_LABELS[this.settings.clueFeedback]} selected.`);
    });
    this.patternToggle.addEventListener('change', () => {
      this.settings.patterns = this.patternToggle.checked;
      this.applyGameClasses();
      saveSettings(this.settings);
    });
    this.tileMarksToggle.addEventListener('change', () => {
      this.settings.tileMarks = this.tileMarksToggle.checked;
      this.applyGameClasses();
      saveSettings(this.settings);
      this.announce(this.settings.tileMarks ? 'Tile marks on.' : 'Tile marks off.');
    });
    this.mistakeCheckToggle.addEventListener('change', () => {
      this.settings.mistakeCheck = this.mistakeCheckToggle.checked;
      saveSettings(this.settings);
      this.applyMistakePreference();
      this.announce(
        this.settings.mistakeCheck
          ? 'Mistake help on. The Check button is in the toolbar.'
          : 'Mistake help off.',
      );
    });
    this.winEffectSelect.addEventListener('change', () => {
      const choice = normalizeWinEffect(this.winEffectSelect.value);
      if (choice === 'holiday') {
        this.setHolidayTheme(true);
        return;
      }
      this.settings.winEffect = choice;
      this.updateHelpPreferences();
      saveSettings(this.settings);
      this.announce(`${WIN_EFFECT_LABELS[this.settings.winEffect]} selected for a win.`);
    });
    this.shuffleEffectSelect.addEventListener('change', () => {
      const choice = normalizeShuffleEffect(this.shuffleEffectSelect.value);
      if (choice === 'sleigh') {
        this.setHolidayTheme(true);
        return;
      }
      this.settings.shuffleEffect = choice;
      saveSettings(this.settings);
      this.announce(
        `${SHUFFLE_EFFECT_LABELS[this.settings.shuffleEffect]} selected for a new puzzle.`,
      );
    });
    for (const { input, key, label } of this.featureToggles) {
      input.addEventListener('change', () => {
        this.settings[key] = input.checked;
        saveSettings(this.settings);
        this.applyFeaturePreferences();
        this.announce(`${label} ${input.checked ? 'on' : 'off'}.`);
      });
    }
    this.highScoresToggle.addEventListener('change', () => {
      this.settings.highScores = this.highScoresToggle.checked;
      saveSettings(this.settings);
      this.applyHighScoresPreference();
      this.announce(
        this.settings.highScores
          ? 'High scores on.'
          : 'High scores off. Scores stay on this device only.',
      );
    });
    this.screenOnToggle.addEventListener('change', () => {
      this.settings.keepScreenOn = this.screenOnToggle.checked;
      this.screenWake.setEnabled(this.settings.keepScreenOn);
      saveSettings(this.settings);
      this.announce(this.settings.keepScreenOn ? 'Screen stays on.' : 'Screen may turn off.');
    });
    this.textSizeSelect.addEventListener('change', () => {
      this.settings.textSize = normalizeTextSize(Number(this.textSizeSelect.value));
      applyTextSize(this.settings);
      saveSettings(this.settings);
      this.updateBoardSize();
      this.announce(`Text size ${this.settings.textSize}%.`);
    });
    this.motionToggle.addEventListener('change', () => {
      this.settings.reduceMotion = this.motionToggle.checked;
      applyMotionPreference(this.settings);
      saveSettings(this.settings);
      this.announce(
        this.settings.reduceMotion
          ? 'Motion and animations reduced.'
          : 'Motion and animations on.',
      );
    });
    this.pauseTimerToggle.addEventListener('change', () => {
      this.settings.pauseTimer = this.pauseTimerToggle.checked;
      if (!this.settings.pauseTimer) this.startSolveClock();
      saveSettings(this.settings);
      this.announce(
        this.settings.pauseTimer
          ? 'The timer pauses while the app is hidden.'
          : 'The timer keeps running while the app is hidden.',
      );
    });
    this.hideTimerToggle.addEventListener('change', () => {
      this.settings.hideTimer = this.hideTimerToggle.checked;
      saveSettings(this.settings);
      this.renderSolveTimer();
      this.announce(
        this.settings.hideTimer
          ? 'The timer is hidden while you solve.'
          : 'The timer is shown while you solve.',
      );
    });
    this.statsToggle.addEventListener('change', () => {
      this.settings.statsEnabled = this.statsToggle.checked;
      saveSettings(this.settings);
      this.applyFeaturePreferences();
      this.announce(this.settings.statsEnabled ? 'Stats page added to the menu.' : 'Stats page off.');
    });
    this.zoomButtonsToggle.addEventListener('change', () => {
      this.settings.showZoomButtons = this.zoomButtonsToggle.checked;
      saveSettings(this.settings);
      this.applyZoomControlsPreference();
      this.announce(
        this.settings.showZoomButtons
          ? 'Zoom buttons shown.'
          : 'Zoom buttons hidden. Pinch to zoom.',
      );
    });

    this.musicToggle.addEventListener('change', () =>
      this.setMusicEnabled(this.musicToggle.checked),
    );
    this.musicVolume.addEventListener('input', () => {
      this.settings.musicVolume = Number(this.musicVolume.value) / 100;
      this.musicVolumeOutput.value = `${this.musicVolume.value}%`;
      this.musicPlayer.setVolume(this.settings.musicVolume);
      saveSettings(this.settings);
    });
    this.musicTrackSelect.addEventListener('change', () => {
      const track = findMusicTrack(this.musicTrackSelect.value);
      if (!track || !this.queuedTracks().includes(track.id)) return;
      this.settings.musicTrack = track.id;
      saveSettings(this.settings);
      this.musicPlayer.setTrack(track.id, false);
      this.musicPlayer.unlock();
      this.announce(`${track.title} selected.`);
      this.renderMusicStatus();
    });
    this.musicModeSelect.addEventListener('change', () => {
      this.settings.musicMode = this.musicModeSelect.value === 'loop' ? 'loop' : 'shuffle';
      saveSettings(this.settings);
      this.musicPlayer.setMode(this.settings.musicMode);
      this.announce(
        this.settings.musicMode === 'loop'
          ? 'The current track will loop.'
          : 'A random checked track will play when one ends.',
      );
      this.renderMusicStatus();
    });
    this.musicTrackChoices.addEventListener('change', (event) =>
      this.onMusicChoiceChange(event),
    );
    this.musicRandomButton.addEventListener('click', () => this.playRandomMusic());
    this.soundToggle.addEventListener('change', () => {
      this.settings.sound = this.soundToggle.checked;
      this.audio.setSfxEnabled(this.settings.sound);
      this.updateSoundIcon();
      saveSettings(this.settings);
      this.announce(this.settings.sound ? 'Sound effects on.' : 'Sound effects off.');
    });
    this.soundVolume.addEventListener('input', () => {
      this.settings.soundVolume = Number(this.soundVolume.value) / 100;
      this.soundVolumeOutput.value = `${this.soundVolume.value}%`;
      this.audio.setSfxVolume(this.settings.soundVolume);
      saveSettings(this.settings);
    });
    byId('test-sound-button').addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playTest();
    });
    byId('test-win-button').addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playWin(true);
    });

    this.cancelGenerationButton.addEventListener('click', () => this.cancelGeneration());
    this.retryGenerationButton.addEventListener('click', () => {
      this.overlay.hidden = true;
      this.startNewPuzzle(this.lastParams ?? generationParams(this.settings));
    });

    this.board.addEventListener('click', (event) => this.onBoardClick(event));
    this.board.addEventListener('pointerdown', (event) => this.onBoardPointerDown(event));
    // A tapped square keeps focus for the arrow keys, but it does not need a ring.
    document.addEventListener(
      'pointerdown',
      () => {
        this.board.dataset.focusMode = 'pointer';
      },
      true,
    );
    document.addEventListener(
      'keydown',
      () => {
        this.board.dataset.focusMode = 'keyboard';
      },
      true,
    );
    this.board.addEventListener('pointermove', (event) => this.onBoardPointerMove(event));
    this.board.addEventListener(
      'touchmove',
      (event) => {
        if (this.multiSelect) event.preventDefault();
      },
      { passive: false },
    );
    // Right-click marks squares, and a long touch press clears them, so the
    // browser's own menu never opens over the board.
    this.board.addEventListener('contextmenu', (event) => event.preventDefault());
    // A held-key stroke must never outlive the key: a missed release would fold later
    // moves into one Undo step, which can jump all the way back to the bookmark.
    window.addEventListener('keyup', (event) => this.onBoardKeyUp(event));
    window.addEventListener('blur', () => this.finishKeyPaint());
    document.addEventListener('pointerdown', () => this.finishKeyPaint(), true);
    this.board.addEventListener('focusout', (event) => {
      if (!this.board.contains(event.relatedTarget as Node | null)) this.finishKeyPaint();
    });
    this.board.addEventListener('keydown', (event) => this.onBoardKey(event));
    window.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch') return;
      const anotherTouch = this.activeTouchIds.size > 0;
      this.activeTouchIds.add(event.pointerId);
      if (anotherTouch) {
        this.cancelPendingBoardPress();
        this.finishMultiSelect();
      }
    });
    window.addEventListener('pointerup', (event) => {
      if (event.pointerType === 'touch') this.activeTouchIds.delete(event.pointerId);
      const pending = this.pendingBoardPress;
      if (pending?.pointerId === event.pointerId) {
        // Let go before the hold and without moving on: a tap.
        this.cancelPendingBoardPress();
        if (!this.pinchGesture && this.touchPoints.size < 2) this.tapFromPointer(pending.index);
      }
      if (this.multiSelect?.pointerId === event.pointerId) {
        this.paintAtPoint(event.clientX, event.clientY);
        this.finishMultiSelect();
      }
    });
    window.addEventListener('pointercancel', (event) => {
      if (event.pointerType === 'touch') this.activeTouchIds.delete(event.pointerId);
      if (this.pendingBoardPress?.pointerId === event.pointerId) {
        this.cancelPendingBoardPress();
      }
      if (this.multiSelect?.pointerId === event.pointerId) this.finishMultiSelect();
    });
    this.board.addEventListener('focusin', (event) => this.onBoardFocusIn(event));
    this.board.addEventListener('focus', () => {
      if (document.activeElement === this.board) this.focusCell(this.activeIndex);
    });
    document.addEventListener('keydown', (event) => this.onDocumentKey(event));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.activeTouchIds.clear();
        this.cancelPendingBoardPress();
        this.finishMultiSelect();
        this.resetPinchGesture();
        this.pauseSolveClock();
        this.renderSolveTimer();
        if (!this.persistPendingShuffle()) this.persist();
        return;
      }
      if (this.game && !this.locked && this.solveTimerStarted) {
        this.startSolveClock();
        this.renderSolveTimer();
      }
    });
    window.addEventListener('resize', () => {
      this.cancelPendingBoardPress();
      this.finishMultiSelect();
      this.resetPinchGesture();
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => this.updateBoardSize(), 120);
    });
    window.addEventListener('blur', () => {
      this.activeTouchIds.clear();
      this.cancelPendingBoardPress();
      this.finishMultiSelect();
      this.resetPinchGesture();
    });
    window.addEventListener('pagehide', () => {
      this.activeTouchIds.clear();
      this.cancelPendingBoardPress();
      this.finishMultiSelect();
      this.pauseSolveClock();
      if (!this.persistPendingShuffle()) this.persist();
    });
    this.scoreForm.addEventListener('submit', (event) => {
      event.preventDefault();
      this.saveWinScore();
    });
    this.scoreName.addEventListener('input', () => {
      if (this.scoreSaved) return;
      this.scoreName.removeAttribute('aria-invalid');
      if (this.scoreStatus.textContent) this.scoreStatus.textContent = '';
    });

    this.difficultyPresetList.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const card = target.closest<HTMLButtonElement>('[data-difficulty]');
      const difficulty = card?.dataset.difficulty as DifficultyId | undefined;
      if (!difficulty) return;
      this.selectedDifficulty = difficulty;
      this.syncDifficultySelection();
    });
    this.customDifficultyToggle.addEventListener('change', () => {
      if (this.customDifficultyToggle.checked) {
        this.selectedDifficulty = 'custom';
      } else if (this.selectedDifficulty === 'custom') {
        this.selectedDifficulty = getPreset(this.settings.difficulty)?.id ?? 'large';
      }
      this.syncDifficultySelection();
    });
    const updateCustom = () => {
      this.customDraft.width = clampBoardSize(Number(this.customWidthInput.value));
      this.customDraft.height = clampBoardSize(Number(this.customHeightInput.value));
      this.customDraft.cluePercent = clampCluePercent(Number(this.customCluesInput.value));
      this.saveCustomDraft();
      this.syncDifficultySelection();
    };
    this.customWidthInput.addEventListener('input', updateCustom);
    this.customHeightInput.addEventListener('input', updateCustom);
    this.customCluesInput.addEventListener('input', updateCustom);
    this.startPuzzleButton.addEventListener('click', () => this.startSelectedPuzzle());
    this.tafLevelList.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const card = target.closest<HTMLButtonElement>('[data-taf-level]');
      const level = card?.dataset.tafLevel;
      if (isTafLevel(level)) this.startTafPuzzle({ level });
    });
    this.tafSeedStart.addEventListener('click', () => this.startTafSeed());
    this.tafSeedInput.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      this.startTafSeed();
    });
    this.tafSeedInput.addEventListener('input', () => this.syncTafSeedStatus());

    this.themeDialog.addEventListener('input', (event) => this.onThemeInput(event));
    this.themeDialog.addEventListener('change', (event) => this.onThemeChange(event));
    this.colorBlindSelect.addEventListener('change', () => this.applyColorBlindPreview());
    byId('theme-autofix-button').addEventListener('click', () => this.autoFixColors());
    byId('theme-reset-button').addEventListener('click', () => this.resetColors());
    byId('theme-cancel-button').addEventListener('click', () => this.themeDialog.close());
    this.themeSaveButton.addEventListener('click', () => this.saveTheme());
    this.themeSaveButton.setAttribute('aria-describedby', 'theme-error');

    this.playAgainButton.addEventListener('click', () => this.playAgain());
    this.winNewGameButton.addEventListener('click', () => this.newGame());
    this.winChooseLayoutButton.addEventListener('click', () => {
      this.winDialog.close();
      this.openDifficulty();
    });
    byId('confirm-cancel').addEventListener('click', () => this.confirmDialog.close());
    byId('confirm-ok').addEventListener('click', () => {
      const action = this.pendingAction;
      this.pendingAction = null;
      this.dialogReturnFocus.delete(this.confirmDialog);
      this.confirmDialog.close();
      action?.();
    });
  }

  private syncSettingsControls(): void {
    this.tapSelect.value = this.settings.tapAction;
    this.bookmarkIconSelect.value = this.settings.bookmarkIcon;
    this.updateBookmarkIcon();
    this.clueFeedbackSelect.value = this.settings.clueFeedback;
    this.patternToggle.checked = this.settings.patterns;
    this.tileMarksToggle.checked = this.settings.tileMarks;
    this.mistakeCheckToggle.checked = this.settings.mistakeCheck;
    this.winEffectSelect.value = this.settings.winEffect;
    this.syncMusicControls();
    this.soundToggle.checked = this.settings.sound;
    this.soundVolume.value = String(Math.round(this.settings.soundVolume * 100));
    this.soundVolumeOutput.value = `${this.soundVolume.value}%`;
    this.motionToggle.checked = this.settings.reduceMotion;
    this.updateSoundIcon();
    this.syncToolbar();
    this.syncPresetStrip();
    this.applyGameClasses();
    this.applyZoomControlsPreference();
    this.updateInstallUI();
    this.applyHighScoresPreference();
    this.applyMistakePreference();
    this.applyFeaturePreferences();
    this.syncHolidayThemeControls();
    this.updateHelpPreferences();
    this.updateDailyButton();
  }

  private applyMistakePreference(): void {
    this.checkButton.hidden = !this.settings.mistakeCheck;
    this.mistakeCheckToggle.checked = this.settings.mistakeCheck;
    if (!this.settings.mistakeCheck) this.clearMistakeMark();
  }

  private applyFeaturePreferences(): void {
    const settings = this.settings;
    for (const { input, key } of this.featureToggles) input.checked = settings[key];
    this.shuffleEffectSelect.value = settings.shuffleEffect;
    this.textSizeSelect.value = String(settings.textSize);
    this.screenOnToggle.checked = settings.keepScreenOn;
    this.pauseTimerToggle.checked = settings.pauseTimer;
    this.hideTimerToggle.checked = settings.hideTimer;
    this.statsToggle.checked = settings.statsEnabled;
    if (!this.screenWake.supported) {
      this.screenOnToggle.disabled = true;
      this.screenOnHelp.textContent =
        'This browser cannot keep the screen on. Your device settings decide when it turns off.';
    }

    this.hintButton.hidden = !settings.hintsEnabled;
    if (!settings.hintsEnabled) this.hideHint();
    this.dailyButton.hidden = !settings.dailyEnabled;
    this.dailyHeaderButton.hidden = !settings.dailyEnabled;
    this.welcomeDaily.hidden = !settings.dailyEnabled;
    this.shareButton.hidden = !settings.shareEnabled;
    if (!settings.shareEnabled && this.shareDialog.open) this.shareDialog.close();
    this.statsButton.hidden = !settings.statsEnabled;
    if (!settings.statsEnabled && this.statsDialog.open) this.statsDialog.close();
    this.galleryButton.hidden = !settings.galleryEnabled;
    if (!settings.galleryEnabled && this.galleryDialog.open) this.galleryDialog.close();
    if (!settings.keyboardSelection) this.clearSelection();
    if (!settings.backgroundPuzzle) this.cancelPrefetch();
  }

  private updateDailyButton(): void {
    this.dailyDate.textContent = dailyLabel(new Date());
    this.updateDailyHeaderState();
  }

  /** A completed daily gets a check mark and a muted calendar until the next UTC day. */
  private updateDailyHeaderState(): void {
    const complete = isDailyComplete();
    this.dailyHeaderButton.classList.toggle('is-complete', complete);
    this.dailyHeaderButton.setAttribute(
      'aria-label',
      complete ? 'Daily mosaic complete' : 'Daily mosaic',
    );
    this.dailyHeaderButton.title = complete
      ? 'Today\u2019s daily mosaic is complete'
      : 'Open the daily mosaic';
  }

  private applyZoomControlsPreference(): void {
    const touch = this.touchScreen;
    const showButtons = !touch || this.settings.showZoomButtons;
    this.zoomControls.hidden = !showButtons;
    this.zoomHint.hidden = true;
    // Touch screens pinch and spread to zoom, so the row is not shown unless the
    // player turns the buttons on in Settings. That room goes to the board.
    this.boardTools.hidden = !showButtons;
    this.zoomButtonsRow.hidden = !touch;
    this.zoomButtonsToggle.checked = this.settings.showZoomButtons;
    this.zoomLabel.textContent = 'Board zoom';
    this.updateZoomButtons();
    this.updateBoardSize();
  }
  private applyHighScoresPreference(): void {
    const enabled = this.settings.highScores;
    this.highScoresToggle.checked = enabled;
    this.scoresButton.hidden = !enabled;
    this.winScorePanel.hidden = !enabled;
    if (!enabled && this.scoresDialog.open) this.scoresDialog.close();
    this.renderSolveTimer();
    this.updateScoreRunButton();
  }

  private updateHelpPreferences(): void {
    this.helpWinEffect.textContent = this.settings.holidayTheme
      ? WIN_EFFECT_LABELS.holiday
      : WIN_EFFECT_LABELS[this.settings.winEffect];
    this.helpClueFeedback.textContent = CLUE_FEEDBACK_LABELS[this.settings.clueFeedback];
    this.helpClueStep.textContent =
      this.settings.clueFeedback === 'fade'
        ? 'A clue number stays unfaded while any square in its 3 × 3 area is unknown. When all of them are filled or clear, the number fades if the clue is met. A red border means a failed clue: too many filled squares, or too few.'
        : 'A clue stays unmarked while any square in its 3 × 3 area is unknown. When all of them are filled or clear, a small check appears if the clue is met. An exclamation point means a failed clue: too many filled squares, or too few.';
  }

  /** The tracks music may play now: checked tracks, holiday ones only while the toggle is on. */
  private queuedTracks(): string[] {
    return musicQueue(this.settings.musicTracks, this.settings.holidayTheme);
  }

  private buildMusicControls(): void {
    const fragment = document.createDocumentFragment();
    for (const track of MUSIC_TRACKS) {
      const label = document.createElement('label');
      label.className = 'music-choice';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = `music-choice-${track.id}`;
      input.value = track.id;
      input.dataset.musicTrack = track.id;
      input.checked = this.settings.musicTracks.includes(track.id);

      const copy = document.createElement('span');
      copy.className = 'music-choice-copy';
      const title = document.createElement('span');
      title.className = 'music-choice-title';
      title.textContent = `${track.title} · ${track.genre}`;
      const detail = document.createElement('span');
      detail.className = 'music-choice-detail';
      detail.textContent = `${track.duration} · ${track.artist}`;
      copy.append(title, detail);
      label.append(input, copy);
      fragment.append(label);
    }
    this.musicTrackChoices.replaceChildren(fragment);
    this.syncMusicTrackOptions();
  }

  private buildMusicCredits(): void {
    const fragment = document.createDocumentFragment();
    for (const track of MUSIC_TRACKS) {
      const item = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = track.title;
      item.append(title, document.createTextNode(` — ${track.artist}`));
      const line = document.createElement('span');
      line.className = 'music-credit-line';
      line.textContent = track.creditLine;
      const links = document.createElement('span');
      links.className = 'music-credit-links';
      const source = document.createElement('a');
      source.href = track.sourceUrl;
      source.target = '_blank';
      source.rel = 'noreferrer';
      source.textContent = 'Source';
      const license = document.createElement('a');
      license.href = track.licenseUrl;
      license.target = '_blank';
      license.rel = 'noreferrer';
      license.textContent = track.license;
      links.append(source, document.createTextNode(' · '), license);
      item.append(line, links);
      fragment.append(item);
    }
    this.musicCreditsList.replaceChildren(fragment);
  }

  private syncMusicControls(): void {
    this.musicToggle.checked = this.settings.music;
    this.syncHeaderMusicButton();
    this.musicVolume.value = String(Math.round(this.settings.musicVolume * 100));
    this.musicVolumeOutput.value = `${this.musicVolume.value}%`;
    this.musicModeSelect.value = this.settings.musicMode;
    for (const input of this.musicChoiceInputs()) {
      input.checked = this.settings.musicTracks.includes(input.value);
    }

    this.syncMusicTrackOptions();
    this.musicPlayer.setVolume(this.settings.musicVolume);
    this.musicPlayer.setLibrary(this.queuedTracks(), this.settings.musicTrack);
    this.musicPlayer.setTrack(this.settings.musicTrack, false);
    this.musicPlayer.setMode(this.settings.musicMode);
    this.renderMusicStatus();
  }

  private syncMusicTrackOptions(): void {
    const queue = this.queuedTracks();
    const checked = MUSIC_TRACKS.filter((track) => queue.includes(track.id));
    const options = checked.map((track) => {
      const option = document.createElement('option');
      option.value = track.id;
      option.textContent = `${track.title} · ${track.genre}`;
      return option;
    });
    this.musicTrackSelect.replaceChildren(...options);

    if (!checked.some((track) => track.id === this.settings.musicTrack)) {
      this.settings.musicTrack = checked[0]?.id ?? MUSIC_TRACKS[0]?.id ?? '';
      saveSettings(this.settings);
    }
    this.musicTrackSelect.value = this.settings.musicTrack;
    this.musicTrackSelect.disabled = options.length === 0;
  }

  private onMusicChoiceChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.dataset.musicTrack) return;
    const choices = this.musicChoiceInputs();
    const ids = MUSIC_TRACKS.filter((track) =>
      choices.some((input) => input.checked && input.value === track.id),
    ).map((track) => track.id);
    const track = findMusicTrack(target.dataset.musicTrack);

    if (!ids.some((id) => this.settings.holidayTheme || !isHolidayTrack(id))) {
      target.checked = true;
      this.announce('Keep at least one track checked.');
      return;
    }

    this.settings.musicTracks = ids;
    const queue = this.queuedTracks();
    if (!queue.includes(this.settings.musicTrack)) this.settings.musicTrack = queue[0]!;
    saveSettings(this.settings);
    this.musicPlayer.setLibrary(queue, this.settings.musicTrack);
    this.musicPlayer.setTrack(this.settings.musicTrack, true);
    this.musicPlayer.unlock();
    this.syncMusicTrackOptions();
    this.renderMusicStatus();
    this.announce(
      target.checked
        ? `${track?.title ?? 'Track'} added to random play.`
        : `${track?.title ?? 'Track'} removed from random play.`,
    );
  }

  private playRandomMusic(): void {
    const track = pickRandomTrack(this.queuedTracks(), this.settings.musicTrack);
    if (!track) {
      this.announce('Keep at least one track checked.');
      return;
    }

    this.settings.music = true;
    this.settings.musicTrack = track.id;
    saveSettings(this.settings);
    this.musicToggle.checked = true;
    this.syncHeaderMusicButton();
    this.musicPlayer.setLibrary(this.queuedTracks(), this.settings.musicTrack);
    this.musicPlayer.setTrack(track.id, false);
    this.musicPlayer.setEnabled(true);
    this.musicPlayer.unlock();
    this.musicTrackSelect.value = track.id;
    this.renderMusicStatus();
    this.announce(`Playing ${track.title}.`);
  }

  /** One switch for music, from Settings or the music icon in the top bar. */
  private setMusicEnabled(on: boolean): void {
    this.settings.music = on;
    this.musicToggle.checked = on;
    saveSettings(this.settings);
    this.musicPlayer.setEnabled(on);
    if (on) {
      this.musicPlayer.unlock();
      const track = findMusicTrack(this.settings.musicTrack);
      this.announce(track ? `Music on. ${track.title}.` : 'Music on.');
    } else {
      this.announce('Music off.');
    }
    this.syncHeaderMusicButton();
    this.renderMusicStatus();
  }

  private syncHeaderMusicButton(): void {
    const on = this.settings.music;
    this.headerMusicButton.setAttribute('aria-pressed', String(on));
    this.headerMusicButton.title = on ? 'Turn music off' : 'Turn music on';
  }

  private onMusicStateChange(state: MusicPlayerState): void {
    if (
      state.trackId &&
      state.trackId !== this.settings.musicTrack &&
      this.queuedTracks().includes(state.trackId)
    ) {
      this.settings.musicTrack = state.trackId;
      saveSettings(this.settings);
    }
    const hasOption = Array.from(this.musicTrackSelect.options).some(
      (option) => option.value === state.trackId,
    );
    if (hasOption) this.musicTrackSelect.value = state.trackId;
    this.renderMusicStatus(state);
  }

  private musicChoiceInputs(): HTMLInputElement[] {
    return Array.from(
      this.musicTrackChoices.querySelectorAll<HTMLInputElement>('input[data-music-track]'),
    );
  }

  private renderMusicStatus(state: MusicPlayerState = this.musicPlayer.getState()): void {
    const track = findMusicTrack(state.trackId) ?? findMusicTrack(this.settings.musicTrack);
    let message: string;
    if (!this.settings.music) {
      message = 'Music is off.';
    } else if (state.error) {
      message = 'This track could not play. Choose another track.';
    } else if (state.blocked || !this.musicPlayer.isUnlocked()) {
      message = 'Music is on. Tap or press a key to start.';
    } else if (state.playing && track) {
      message = `Now playing: ${track.title} · ${track.genre}.`;
    } else if (track) {
      message = `Ready: ${track.title}.`;
    } else {
      message = 'Choose a track to start.';
    }
    if (this.musicNowPlaying.textContent !== message) {
      this.musicNowPlaying.textContent = message;
    }
  }

  private updateSoundIcon(): void {
    const slot = this.soundToggle.closest('label')?.querySelector<HTMLElement>('.icon-slot');
    if (!slot) return;
    slot.dataset.icon = this.settings.sound ? 'sound' : 'sound-off';
    setIcon(slot, this.settings.sound ? 'sound' : 'sound-off');
  }

  private applyGameClasses(): void {
    document.documentElement.classList.add('large-clues');
    document.documentElement.classList.toggle('pattern-fills', this.settings.patterns);
    document.documentElement.classList.toggle('tile-marks', this.settings.tileMarks);
    document.documentElement.classList.toggle('clue-fade', this.settings.clueFeedback === 'fade');
    applyMotionPreference(this.settings);
  }

  private syncToolbar(): void {
    this.tapSelect.value = this.settings.tapAction;

  }

  private setTapAction(action: TapAction): void {
    this.settings.tapAction = action;
    saveSettings(this.settings);
    this.syncToolbar();
    this.announce(`Tap action: ${TAP_ACTION_NAMES[action]}.`);
  }

  private applyThemePreference(): void {
    applyTheme(this.settings.holidayTheme ? HOLIDAY_2026_THEME : this.settings.theme);
    document.documentElement.classList.toggle('holiday-theme', this.settings.holidayTheme);
  }

  /** One switch for holiday colors, Christmas music, win effect and puzzle animation. */
  private setHolidayTheme(on: boolean): void {
    this.settings.holidayTheme = on;
    if (on) {
      const checked = new Set(this.settings.musicTracks);
      for (const id of HOLIDAY_TRACK_IDS) checked.add(id);
      this.settings.musicTracks = [...checked];
    } else {
      if (this.settings.winEffect === 'holiday') this.settings.winEffect = 'random';
      if (this.settings.shuffleEffect === 'sleigh') this.settings.shuffleEffect = 'random';
      // Holiday tracks cannot play now, so restore every regular track if none is checked.
      if (!this.settings.musicTracks.some((id) => !isHolidayTrack(id))) {
        const checked = new Set(this.settings.musicTracks);
        for (const id of EVERYDAY_TRACK_IDS) checked.add(id);
        this.settings.musicTracks = MUSIC_TRACKS.filter((track) => checked.has(track.id)).map(
          (track) => track.id,
        );
      }
    }
    saveSettings(this.settings);
    this.applyThemePreference();
    this.syncSettingsControls();
    this.musicPlayer.setLibrary(this.queuedTracks(), this.settings.musicTrack);
    this.musicPlayer.setTrack(this.settings.musicTrack, false);
    if (this.settings.music) this.musicPlayer.unlock();
    this.announce(
      on
        ? 'Holiday 2026 Theming on. Festive colors, Christmas music, the holiday win effect and the sleigh new-puzzle animation.'
        : 'Holiday 2026 Theming off. Everyday colors, music and effects.',
    );
  }

  private syncHolidayThemeControls(): void {
    const on = this.settings.holidayTheme;
    this.holidayThemeToggle.checked = on;
    this.holidayThemeNote.hidden = !on;
    this.presetStrip.classList.toggle('is-disabled', on);
    for (const button of this.presetStrip.querySelectorAll<HTMLButtonElement>('[data-preset]')) {
      button.disabled = on;
      if (on) button.setAttribute('aria-pressed', 'false');
    }
    if (!on) this.syncPresetStrip();
    this.customizeThemeButton.disabled = on;
    this.winEffectSelect.disabled = on;
    this.shuffleEffectSelect.disabled = on;
    this.winEffectSelect.value = on ? 'holiday' : this.settings.winEffect;
    this.shuffleEffectSelect.value = on ? 'sleigh' : this.settings.shuffleEffect;
    document.documentElement.classList.toggle('holiday-theme', on);
  }

  private applyPreset(id: string): void {
    const preset = THEME_PRESETS.find((candidate) => candidate.id === id);
    if (!preset) return;
    if (this.settings.holidayTheme) this.setHolidayTheme(false);
    this.settings.theme = cloneTheme(preset.theme);
    this.settings.themePreset = preset.id;
    saveSettings(this.settings);
    applyTheme(this.settings.theme);
    this.syncPresetStrip();
    this.announce(`${preset.name} theme applied.`);
  }

  private openSettings(): void {
    this.syncSettingsControls();
    this.openDialog(this.settingsDialog, '#settings-title');
  }

  private openCredits(): void {
    this.openDialog(this.creditsDialog, '#credits-title');
  }

  private openDialog(dialog: HTMLDialogElement, focusSelector: string): void {
    const active = document.activeElement;
    if (active instanceof HTMLElement) this.dialogReturnFocus.set(dialog, active);
    if (!dialog.open) dialog.showModal();
    const target = dialog.querySelector<HTMLElement>(focusSelector) ?? dialog;
    if (target !== dialog && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    if (target === dialog) dialog.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  /**
   * Saves the game, stops the music and lets the screen sleep, then closes the window.
   * Browsers only let a page close a window it opened itself (an installed app's window
   * is usually one), so when it stays open a goodbye screen says the game is saved.
   */
  private exitGame(): void {
    if (!this.persistPendingShuffle()) this.persist();
    this.aboutDialog.close();
    this.musicPlayer.setEnabled(false);
    this.screenWake.setEnabled(false);
    window.close();
    window.setTimeout(() => {
      if (window.closed) return;
      this.appShell()?.setAttribute('inert', '');
      this.goodbyeScreen.hidden = false;
      document.getElementById('goodbye-title')?.focus({ preventScroll: true });
    }, 250);
  }

  private leaveGoodbye(): void {
    this.goodbyeScreen.hidden = true;
    this.appShell()?.removeAttribute('inert');
    this.musicPlayer.setEnabled(this.settings.music);
    this.screenWake.setEnabled(this.settings.keepScreenOn);
    this.aboutButton.focus({ preventScroll: true });
  }

  private appShell(): HTMLElement | null {
    return document.querySelector<HTMLElement>('.app-shell');
  }

  private openDifficulty(): void {
    const puzzle = this.game?.puzzle;
    // A Taf board is picked from its own list, so the preset list keeps the
    // player's saved choice and the custom box stays out of the way.
    this.selectedDifficulty = isTafLevel(puzzle?.tafLevel)
      ? this.settings.difficulty
      : (puzzle?.difficulty ?? this.settings.difficulty);
    this.customDraft = {
      width: this.settings.customWidth,
      height: this.settings.customHeight,
      cluePercent: this.settings.customCluePercent,
    };
    this.customWidthInput.value = String(this.customDraft.width);
    this.customHeightInput.value = String(this.customDraft.height);
    this.customCluesInput.value = String(this.customDraft.cluePercent);
    this.tafSeedInput.value = puzzle?.seedText ?? '';
    this.syncTafSeedStatus();
    this.syncDifficultySelection();
    this.openDialog(this.difficultyDialog, '#difficulty-title');
  }

  private syncDifficultySelection(): void {
    for (const card of this.difficultyPresetList.querySelectorAll<HTMLButtonElement>(
      '[data-difficulty]',
    )) {
      card.setAttribute(
        'aria-pressed',
        String(card.dataset.difficulty === this.selectedDifficulty),
      );
    }
    // The daily card is marked only while the board in play is a daily.
    if (this.game?.puzzle.daily) this.dailyButton.setAttribute('aria-current', 'true');
    else this.dailyButton.removeAttribute('aria-current');
    const tafLevel = this.game?.puzzle.tafLevel;
    for (const card of this.tafLevelList.querySelectorAll<HTMLButtonElement>('[data-taf-level]')) {
      card.setAttribute('aria-pressed', String(card.dataset.tafLevel === tafLevel));
    }

    const custom = this.selectedDifficulty === 'custom';
    this.customDifficultyToggle.checked = custom;
    for (const input of [
      this.customWidthInput,
      this.customHeightInput,
      this.customCluesInput,
    ]) {
      input.disabled = !custom;
    }
    this.customDifficultyField.classList.toggle('is-selected', custom);
    this.customDifficultyStatus.classList.toggle('is-active', custom);
    this.customWidthOutput.value = String(this.customDraft.width);
    this.customHeightOutput.value = String(this.customDraft.height);
    this.customCluesOutput.value = `${this.customDraft.cluePercent}%`;

    const preset = DIFFICULTY_PRESETS.find(
      (candidate) => candidate.id === this.selectedDifficulty,
    );
    if (custom) {
      const total = this.customDraft.width * this.customDraft.height;
      const clues = Math.round((total * this.customDraft.cluePercent) / 100);
      this.difficultyNote.textContent = `A ${this.customDraft.width} × ${this.customDraft.height} board with about ${clues} clues.`;
      this.customDifficultyStatus.textContent = 'Using the custom puzzle below.';
    } else if (preset) {
      const clues = Math.round(preset.width * preset.height * preset.clueRatio);
      this.difficultyNote.textContent = `${preset.blurb} About ${clues} clues.`;
      this.customDifficultyStatus.textContent = `Using ${preset.name}. Custom settings are saved but not used.`;
    } else {
      this.customDifficultyStatus.textContent = 'Choose a difficulty preset above.';
    }
    if (isTafLevel(tafLevel)) {
      this.difficultyNote.textContent = `${TAF_LEVEL_NAMES[tafLevel]} board in play. Choose a level, or paste a seed, to open another.`;
    }
    this.startPuzzleButton.textContent = custom ? 'Start custom puzzle' : 'Start puzzle';
  }

  private saveCustomDraft(): void {
    this.settings.customWidth = this.customDraft.width;
    this.settings.customHeight = this.customDraft.height;
    this.settings.customCluePercent = this.customDraft.cluePercent;
    saveSettings(this.settings);
  }

  private startSelectedPuzzle(): void {
    let params: GenerationParams;
    const nextSettings: Settings = { ...this.settings, theme: cloneTheme(this.settings.theme) };

    if (this.selectedDifficulty === 'custom') {
      const width = clampBoardSize(this.customDraft.width);
      const height = clampBoardSize(this.customDraft.height);
      const percent = clampCluePercent(this.customDraft.cluePercent);
      params = {
        width,
        height,
        clueRatio: percent / 100,
        difficulty: 'custom',
        timeBudgetMs: 2200,
      };
      nextSettings.difficulty = 'custom';
      nextSettings.customWidth = width;
      nextSettings.customHeight = height;
      nextSettings.customCluePercent = percent;
    } else {
      const preset = getPreset(this.selectedDifficulty);
      if (!preset) return;
      params = {
        width: preset.width,
        height: preset.height,
        clueRatio: preset.clueRatio,
        difficulty: preset.id,
        timeBudgetMs: preset.timeBudgetMs,
      };
      nextSettings.difficulty = preset.id;
    }

    const begin = () => {
      this.settings = nextSettings;
      saveSettings(this.settings);
      this.startNewPuzzle(params);
    };

    this.difficultyDialog.close();
    if (this.shouldConfirmNew()) this.showConfirm(begin);
    else begin();
  }

  private tafParams(taf: { level: TafLevel; seedText?: string }): GenerationParams {
    return {
      width: TAF_BOARD.width,
      height: TAF_BOARD.height,
      clueRatio: 0.4,
      difficulty: 'custom',
      // Every level, Extreme included, is a hexadecimal board search.
      timeBudgetMs: TAF_BOARD_TIME_BUDGET_MS,
      taf,
    };
  }

  /** Start a fresh board in one Taf level, or replay the seed in the field. */
  private startTafPuzzle(taf: { level: TafLevel; seedText?: string }): void {
    const params = this.tafParams(taf);
    const begin = () => this.startNewPuzzle(params);
    this.difficultyDialog.close();
    if (this.shouldConfirmNew()) {
      this.showConfirm(
        begin,
        'Open a Taf board?',
        'Your current progress will be lost.',
        'Open board',
      );
    } else {
      begin();
    }
  }

  private startTafSeed(): void {
    const text = this.tafSeedInput.value.trim();
    const parsed = parseSeedText(text);
    if (!parsed) {
      this.tafSeedStatus.textContent =
        'That seed is not right. A seed is 30 hex characters, like 3a7f5c1d9b2e4f60a8c6d2e4f0b1c3.';
      this.tafSeedInput.focus();
      return;
    }
    this.startTafPuzzle({
      level: 'thoughtful',
      seedText: formatSeed(parsed.width, parsed.height, parsed.seed),
    });
  }

  /** Show the seed of the board in play, or a hint when there is none yet. */
  private syncTafSeedStatus(): void {
    const typed = this.tafSeedInput.value.trim();
    const current = this.game?.puzzle.seedText ?? '';
    if (typed && current && parseSeedText(typed)?.seed === parseSeedText(current)?.seed) {
      this.tafSeedStatus.textContent =
        'This is the seed of the board in play. Open it again to play the same board.';
      return;
    }
    if (typed) {
      this.tafSeedStatus.textContent = parseSeedText(typed)
        ? 'Ready. Open this seed to play that exact board.'
        : 'A seed is 30 hex characters, like 3a7f5c1d9b2e4f60a8c6d2e4f0b1c3.';
      return;
    }
    this.tafSeedStatus.textContent = current
      ? `This board's seed is ${current}. Paste it here any time to play it again.`
      : 'Paste a 30 character seed to play that exact board.';
  }

  private requestNewPuzzle(): void {
    const params = this.paramsForCurrentGame() ?? generationParams(this.settings);
    const ready = this.takePrefetched(params);
    const begin = () => {
      if (ready) this.startFromPuzzle(ready, true);
      else this.startNewPuzzle(params, true, true);
    };
    if (this.shouldConfirmNew()) {
      this.showConfirm(begin);
    } else {
      begin();
    }
  }

  private paramsForCurrentGame(): GenerationParams | null {
    if (!this.game) return null;
    const puzzle = this.game.puzzle;
    // A Taf board keeps its level, so New puzzle makes a new one in that level.
    if (isTafLevel(puzzle.tafLevel)) {
      return this.tafParams({ level: puzzle.tafLevel });
    }
    const preset = getPreset(puzzle.difficulty);
    const clueRatio = preset?.clueRatio ?? puzzle.clueRatio;
    return {
      width: puzzle.width,
      height: puzzle.height,
      clueRatio,
      difficulty: puzzle.difficulty,
      timeBudgetMs: preset?.timeBudgetMs ?? 2200,
    };
  }

  private shouldConfirmNew(): boolean {
    return (
      this.game !== null &&
      this.game.hasProgress() &&
      !this.game.isComplete() &&
      !this.winShown
    );
  }

  private showConfirm(
    action: () => void,
    title = 'Start a new puzzle?',
    message = 'Your current progress will be lost.',
    okLabel = 'Start new',
  ): void {
    this.pendingAction = action;
    this.confirmTitle.textContent = title;
    this.confirmMessage.textContent = message;
    this.confirmNote.hidden = true;
    this.confirmOk.textContent = okLabel;
    this.openDialog(this.confirmDialog, '#confirm-cancel');
  }

  private startDailyPuzzle(): void {
    const today = new Date();
    const params: GenerationParams = {
      width: 10,
      height: 16,
      clueRatio: 0.4,
      difficulty: 'large',
      timeBudgetMs: 1600,
      seed: dailySeed(today),
      daily: dailyLabel(today),
    };
    const begin = () => this.startNewPuzzle(params);
    this.difficultyDialog.close();
    if (this.shouldConfirmNew()) {
      this.showConfirm(
        begin,
        'Open the daily mosaic?',
        'Your current progress will be lost.',
        'Open daily',
      );
    } else {
      begin();
    }
  }

  private paramsKey(params: GenerationParams): string {
    return [
      params.width,
      params.height,
      params.clueRatio,
      params.difficulty,
      params.timeBudgetMs,
      params.seed ?? '',
      params.taf ? `${params.taf.level}:${params.taf.seedText ?? ''}` : '',
    ].join('|');
  }

  private cancelPrefetch(): void {
    window.clearTimeout(this.prefetchTimer);
    this.prefetchTimer = 0;
    if (this.prefetchWorker) {
      this.prefetchWorker.terminate();
      this.prefetchWorker = null;
    }
    this.prefetched = null;
  }

  private schedulePrefetch(): void {
    this.cancelPrefetch();
    if (!this.settings.backgroundPuzzle) return;
    const params = this.lastParams;
    if (!params || params.daily || params.taf || !this.game) return;
    const key = this.paramsKey(params);
    this.prefetchTimer = window.setTimeout(() => {
      this.prefetchTimer = 0;
      if (!this.game || this.locked) return;
      const worker = startPuzzleWorker();
      if (!worker) return;
      this.prefetchWorker = worker;
      worker.onmessage = (event: MessageEvent<WorkerReply>) => {
        if (this.prefetchWorker !== worker) return;
        const reply = event.data;
        if (reply.type === 'done') this.prefetched = { key, puzzle: reply.puzzle };
        worker.terminate();
        this.prefetchWorker = null;
      };
      worker.onerror = () => {
        worker.terminate();
        if (this.prefetchWorker === worker) this.prefetchWorker = null;
      };
      worker.postMessage(generateRequest(params, randomSeed()));
    }, 1600);
  }

  private takePrefetched(params: GenerationParams): Puzzle | null {
    const ready = this.prefetched;
    if (!ready || ready.key !== this.paramsKey(params)) return null;
    this.cancelPrefetch();
    return ready.puzzle;
  }

  private startFromPuzzle(puzzle: Puzzle, shuffle: boolean): void {
    this.prepareForNewBoard();
    if (this.lastParams?.daily || puzzle.pack) this.lastParams = null;
    this.showPuzzle(puzzle, shuffle);
  }

  /**
   * Leave the board in play before a new one arrives: end any press, stroke,
   * animation, hint or background work, close the win sheet, stop the clock and
   * lock the board until the new one is shown.
   */
  private prepareForNewBoard(): void {
    this.cancelPendingBoardPress();
    this.finishMultiSelect();
    this.clearShuffle();
    this.clearBoardSettle();
    this.cancelPrefetch();
    this.clearHint();
    this.clearSelection();
    this.clearMistakeMark();
    if (this.activeGeneration) this.cancelGeneration(false);
    if (this.winDialog.open) this.winDialog.close();
    this.pauseSolveClock();
    this.scoreRunButton.hidden = true;
    this.locked = true;
    this.winShown = false;
    this.board.setAttribute('aria-busy', 'true');
    this.newPuzzleButton.disabled = true;
    this.undoButton.disabled = true;
    this.redoButton.disabled = true;
  }

  private startNewPuzzle(
    params: GenerationParams,
    focusAfterGeneration = true,
    shuffle = false,
  ): void {
    this.focusAfterGeneration = focusAfterGeneration;
    this.prepareForNewBoard();

    this.lastParams = params;
    this.overlay.hidden = true;
    this.statusText.textContent = 'Building your mosaic…';
    this.hintButton.disabled = true;
    this.checkButton.disabled = true;

    this.overlayTitle.textContent = 'Building your mosaic…';
    this.overlayDetail.textContent = 'Drawing a fresh mosaic…';
    this.overlayProgress.hidden = false;
    this.overlayProgress.value = 0;
    this.overlaySpinner.hidden = false;
    this.cancelGenerationButton.hidden = false;
    this.cancelGenerationButton.textContent = 'Cancel';
    this.retryGenerationButton.hidden = true;

    const token = ++this.generationToken;
    const worker = startPuzzleWorker();
    if (!worker) {
      this.handleGenerationFailure('The puzzle maker could not start.');
      return;
    }

    const overlayTimer = window.setTimeout(() => {
      if (token === this.generationToken) {
        this.overlay.hidden = false;
        if (this.focusAfterGeneration) {
          this.cancelGenerationButton.focus({ preventScroll: true });
        }
      }
    }, 260);
    const timeout = window.setTimeout(() => {
      if (token === this.generationToken) {
        this.handleGenerationFailure('This is taking longer than usual.');
      }
    }, 20_000);

    this.activeGeneration = { worker, token, overlayTimer, timeout };
    worker.onmessage = (event: MessageEvent<WorkerReply>) => {
      if (token !== this.generationToken) return;
      const reply = event.data;
      if (reply.type === 'progress') this.updateGenerationProgress(reply.progress);
      else if (reply.type === 'done') this.finishGeneration(reply.puzzle, shuffle);
      else this.handleGenerationFailure(reply.message);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      if (token === this.generationToken) {
        this.handleGenerationFailure('The puzzle maker stopped unexpectedly.');
      }
    };

    const request: PuzzleRequest = params.taf
      ? {
          type: 'taf',
          level: params.taf.level,
          seedText: params.taf.seedText,
          width: params.width,
          height: params.height,
          timeBudgetMs: params.timeBudgetMs,
        }
      : generateRequest(params, params.seed ?? randomSeed());
    worker.postMessage(request);
  }

  private updateGenerationProgress(progress: GenerateProgress): void {
    this.overlayProgress.value = progress.percent;
    if (progress.phase === 'removing') {
      this.overlayDetail.textContent =
        progress.clueCount > progress.targetClues
          ? `Keeping ${progress.clueCount} clues · target ${progress.targetClues}…`
          : 'Checking that every clue agrees…';
    } else if (progress.phase === 'checking') {
      this.overlayDetail.textContent = 'Checking for one clear solution…';
    } else if (progress.phase === 'solution') {
      this.overlayDetail.textContent = 'Drawing the mosaic…';
    } else {
      this.overlayDetail.textContent = 'Finishing the mosaic…';
    }
  }

  private finishGeneration(puzzle: Puzzle, shuffle = false): void {
    this.clearGeneration();
    this.overlay.hidden = true;
    this.showPuzzle(puzzle, shuffle);
  }

  private commitNewPuzzle(puzzle: Puzzle, settle = false): void {
    if (this.lastParams?.daily) puzzle.daily = this.lastParams.daily;
    this.pendingShufflePuzzle = null;
    this.timerTracked = true;
    this.hintsUsed = 0;
    this.runStats = { mistakes: 0, moves: 0, checksUsed: 0 };
    this.statsTracked = true;
    this.recentEdits = [];
    this.chargedHintKey = '';
    this.clearHint();
    this.clearSelection();
    this.clearMistakeMark();
    this.resetSolveTimer();
    this.resetScorePanel();
    this.game = new GameState(puzzle);
    this.activeIndex = 0;
    this.zoom = 1;
    this.locked = false;
    this.winShown = false;
    this.overlay.hidden = true;
    this.board.setAttribute('aria-busy', 'false');
    this.newPuzzleButton.disabled = false;
    this.overlayProgress.hidden = false;
    this.renderBoard();
    if (settle) this.startBoardSettle();
    this.persist();
    this.updateUndoRedo();
    this.updateDifficultyChip();
    this.updateStatus();
    this.updateZoomButtons();
    this.updateHintButton();
    this.checkButton.disabled = false;
    this.schedulePrefetch();
    const clueCount = puzzle.clues.filter((clue) => clue >= 0).length;
    this.announce(
      `New ${puzzle.width} by ${puzzle.height} puzzle with ${clueCount} ${plural(clueCount, 'clue', 'clues')}.`,
    );
    if (this.focusAfterGeneration) {
      requestAnimationFrame(() => this.focusCell(this.activeIndex));
    }
  }

  private showPuzzle(puzzle: Puzzle, shuffle: boolean): void {
    const choice = this.settings.holidayTheme
      ? 'sleigh'
      : this.settings.shuffleEffect;
    const boardGamesFit = boardGameFits(puzzle.width, puzzle.height);
    let kind = choice === 'random'
      ? pickRandomShuffleEffect(Math.random, boardGamesFit)
      : choice;
    // A small board keeps its usual animation if a board game was chosen for it.
    if (!boardGamesFit && (kind === 'checkers' || kind === 'chess')) kind = 'tiles';
    if (!shuffle || !this.game || this.reducedMotion() || kind === 'none') {
      this.commitNewPuzzle(puzzle);
      return;
    }
    const effect = SHUFFLE_EFFECTS[kind];
    const token = this.generationToken;
    this.clearShuffle();
    this.pendingShufflePuzzle = puzzle;
    this.overlay.hidden = true;
    this.statusText.textContent = effect.status;
    this.board.setAttribute('aria-busy', 'true');
    if (this.focusAfterGeneration) {
      window.setTimeout(() => {
        if (this.board.classList.contains('is-shuffling')) {
          this.focusCell(this.activeIndex);
        }
      }, 80);
    }

    const view: Size = {
      width: document.documentElement.clientWidth || window.innerWidth,
      height: document.documentElement.clientHeight || window.innerHeight,
    };
    const area = visibleArea(
      view,
      this.board.getBoundingClientRect(),
      this.viewport.getBoundingClientRect(),
    );
    if (
      kind === 'ufo' ||
      kind === 'mechs' ||
      kind === 'crab' ||
      kind === 'robot' ||
      kind === 'sleigh' ||
      kind === 'checkers' ||
      kind === 'chess'
    ) {
      this.playScene(kind, puzzle, token, view);
      return;
    }
    // The dog's tail always rises over the bottom edge; the gust and the fish cross the
    // board. The cat and the tiles pick any side.
    const across = kind === 'gust' || kind === 'fish';
    const side: ShuffleDirection = Math.random() < 0.5 ? 'left' : 'right';
    const direction: ShuffleDirection =
      kind === 'dog'
        ? 'bottom'
        : across
          ? side
          : (SHUFFLE_DIRECTIONS[Math.floor(Math.random() * SHUFFLE_DIRECTIONS.length)] ?? 'left');
    this.shuffleLayer.dataset.direction = direction;
    // The limbs reach in from off screen; the same motion that draws them decides
    // which tiles they knock, and when.
    const actors: SweepActor[] =
      kind === 'paws'
        ? planCatArms({ direction, area, view })
        : kind === 'dog'
          ? [planDogTail({ side: Math.random() < 0.5 ? 'left' : 'right', area, view })]
          : [];
    const field = actors.length > 0 ? new SweepField(actors) : null;
    const knocked = this.addFallingTiles(effect.drops, direction, field);
    const large = this.prepareTileBat(direction, field, area, knocked);
    for (const actor of actors) mountSweepActor(this.shuffleLayer, actor);
    this.board.style.setProperty('--shuffle-total', `${SHUFFLE_MS}ms`);
    this.board.classList.add('is-shuffling');
    this.board.classList.toggle('is-shuffling-large', large);
    this.shuffleLayer.hidden = false;
    if (kind === 'gust') {
      // The gust draws its own weather and brings its own wind sounds.
      const plan = planLeafGust(direction === 'right' ? 'right' : 'left', area);
      playLeafGust(this.shuffleLayer, plan);
      this.playCues(plan.sounds, token);
    } else if (kind === 'fish') {
      // The fish tank draws the water and bubbles, and brings bubble sounds.
      const plan = planFishTank(direction === 'right' ? 'right' : 'left', area);
      playFishTank(this.shuffleLayer, plan);
      this.playCues(plan.sounds, token);
    } else {
      // A swish for each swipe of the paws or wag of the tail; the tiles whoosh off alone.
      this.playCues(
        kind === 'paws'
          ? [150, 700, 1250].map((at) => ({ at, sound: 'swish' as const }))
          : kind === 'dog'
            ? [250, 850, 1450].map((at) => ({ at, sound: 'swish' as const }))
            : [{ at: 100, sound: 'whoosh' as const }],
        token,
      );
    }

    this.shuffleTimer = window.setTimeout(() => {
      if (token !== this.generationToken) return;
      this.clearShuffle();
      this.commitNewPuzzle(puzzle, true);
    }, SHUFFLE_MS);
  }

  /**
   * The saucer and mech scenes (scenes.ts): they draw their own actors and tile copies on
   * the shuffle layer. The mechs end under a smokescreen that thins out over the new board.
   */
  private playScene(
    kind: 'ufo' | 'mechs' | 'crab' | 'robot' | 'sleigh' | 'checkers' | 'chess',
    puzzle: Puzzle,
    token: number,
    view: Size,
  ): void {
    const rect = this.viewport.getBoundingClientRect();
    const table: Box = {
      left: Math.max(0, rect.left),
      top: Math.max(0, rect.top),
      right: Math.min(view.width, rect.right),
      bottom: Math.min(view.height, rect.bottom),
    };
    // Whole tiles on screen; the tile with the keyboard focus stays put.
    const cells: HTMLElement[] = [];
    const tiles: SceneStage['tiles'] = [];
    for (const cell of this.board.querySelectorAll<HTMLElement>('.cell')) {
      if (cell.dataset.index === String(this.activeIndex)) continue;
      const box = cell.getBoundingClientRect();
      if (
        box.width < 8 ||
        box.left < table.left ||
        box.right > table.right ||
        box.top < table.top ||
        box.bottom > table.bottom
      ) {
        continue;
      }
      cells.push(cell);
      tiles.push({ x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width });
    }
    const stage: SceneStage = { table, tiles, view, board: this.visibleBoardBox(table) };
    this.shuffleLayer.dataset.direction = 'left';
    let duration: number;
    let taken: Set<HTMLElement>;
    if (kind === 'ufo') {
      const plan = planUfoScene(stage);
      duration = plan.duration;
      taken = playUfoScene(this.shuffleLayer, plan, stage, cells);
      this.playCues(ufoSoundCues(plan), token);
      this.statusText.textContent = UFO_STATUS[plan.variant];
      const arrival = cowArrival(plan);
      if (arrival !== null) {
        this.statusText.textContent = `${UFO_STATUS[plan.variant].replace(/…$/, '')}… and a cow!`;
        // The moo ends just as the cow vanishes into the saucer.
        this.mooTimer = window.setTimeout(() => {
          if (token === this.generationToken) this.audio.playMoo(MOO_MS / 1000);
        }, Math.max(0, arrival - MOO_MS));
      }
    } else if (kind === 'crab') {
      const plan = planCrabScene(stage);
      duration = plan.duration;
      taken = playCrabScene(this.shuffleLayer, plan, stage, cells);
      this.playCues(plan.sounds, token);
    } else if (kind === 'robot') {
      const plan = planRobotScene(stage);
      duration = plan.duration;
      taken = playRobotScene(this.shuffleLayer, plan, stage, cells);
      this.shuffleLayer.dataset.direction = plan.side;
      this.playCues(plan.sounds, token);
    } else if (kind === 'sleigh') {
      const plan = planSleighScene(stage);
      duration = plan.duration;
      taken = playSleighScene(this.shuffleLayer, plan, stage, cells);
      this.audio.playSleighBells(1.5);
      this.playCues(sleighSoundCues(plan), token);
    } else if (kind === 'checkers') {
      const plan = planCheckersScene(stage);
      duration = plan.duration;
      taken = new Set<HTMLElement>();
      playCheckersScene(this.shuffleLayer, plan, view);
      this.playCues(plan.soundCues, token);
      this.statusText.textContent = 'Two sides are playing checkers on the board…';
    } else if (kind === 'chess') {
      const plan = planChessScene(stage);
      duration = plan.duration;
      taken = new Set<HTMLElement>();
      playChessScene(this.shuffleLayer, plan, view);
      this.playCues(plan.soundCues, token);
      this.statusText.textContent =
        plan.variant === 'queens-gambit'
          ? "Chess is playing the Queen's Gambit…"
          : 'Chess is castling before the board refreshes…';
    } else {
      const plan = planMechScene(stage);
      duration = plan.duration;
      taken = playMechScene(this.shuffleLayer, plan, stage, cells);
      this.playCues(mechSoundCues(plan), token);
    }
    for (const cell of taken) cell.classList.add('is-knocked');
    this.board.style.setProperty('--shuffle-total', `${duration}ms`);
    this.board.classList.add('is-shuffling');
    this.shuffleLayer.hidden = false;

    this.shuffleTimer = window.setTimeout(() => {
      if (token !== this.generationToken) return;
      this.clearShuffle();
      this.commitNewPuzzle(puzzle, true);
      // The smoke the fight ended with is swapped, in the same frame, for one that thins out
      // over the new board (which may be a different size from the old one).
      if (kind === 'mechs') {
        const before = stage.board ?? table;
        const after = this.visibleBoardBox(table);
        this.smokeScreen = fadeSmokeScreen(this.shuffleLayer.parentElement ?? document.body, {
          left: Math.min(before.left, after.left),
          top: Math.min(before.top, after.top),
          right: Math.max(before.right, after.right),
          bottom: Math.max(before.bottom, after.bottom),
        });
      }
    }, duration);
  }

  /** Plays a scene's sounds on time, unless a newer puzzle has taken over by then. */
  private playCues(cues: readonly SoundCue[], token: number): void {
    for (const cue of cues) {
      this.soundTimers.push(
        window.setTimeout(() => {
          if (token === this.generationToken) this.audio.playEffect(cue.sound);
        }, Math.max(0, cue.at)),
      );
    }
  }

  /** The board's rectangle, cut down to the part of the table that is on screen. */
  private visibleBoardBox(table: Box): Box {
    const rect = this.board.getBoundingClientRect();
    return {
      left: Math.max(table.left, rect.left),
      top: Math.max(table.top, rect.top),
      right: Math.min(table.right, rect.right),
      bottom: Math.min(table.bottom, rect.bottom),
    };
  }

  /**
   * Pick the tiles to knock off the table and send a copy of each flying and falling.
   * With limbs on the stage the tiles are the ones the paw (or tail) hits hardest, and they
   * leave at the moment of the hit. Returns the tiles that were taken off the board.
   */
  private addFallingTiles(
    count: number,
    direction: ShuffleDirection,
    field: SweepField | null,
  ): Set<HTMLElement> {
    const knocked = new Set<HTMLElement>();
    const table = this.viewport.getBoundingClientRect();
    // The tile with the keyboard focus stays put, so its focus ring never lands on a hidden tile.
    const onTable = Array.from(this.board.querySelectorAll<HTMLElement>('.cell'))
      .filter((cell) => cell.dataset.index !== String(this.activeIndex))
      .map((cell) => ({ cell, rect: cell.getBoundingClientRect() }))
      .filter(
        ({ rect }) =>
          rect.width >= 8 &&
          rect.bottom > table.top &&
          rect.top < table.bottom &&
          rect.right > table.left &&
          rect.left < table.right,
      );
    if (onTable.length === 0) return knocked;
    const whole = onTable.filter(
      ({ rect }) =>
        rect.left >= table.left &&
        rect.right <= table.right &&
        rect.top >= table.top &&
        rect.bottom <= table.bottom,
    );
    const pool = whole.length >= count ? whole : onTable;
    const size = pool[0]?.rect.width ?? 44;
    const forward = directionVector(direction);
    const apart = (rect: DOMRect, others: ReadonlyArray<{ rect: DOMRect }>) =>
      others.every(
        (other) => Math.hypot(rect.left - other.rect.left, rect.top - other.rect.top) > size * 2.2,
      );

    interface Knock {
      cell: HTMLElement;
      rect: DOMRect;
      touch: SweepTouch;
    }
    const picks: Knock[] = [];
    if (field) {
      const hits = pool
        .flatMap(({ cell, rect }) => {
          const touch = field.touch(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            rect.width * 0.2,
          );
          return touch
            ? [{ cell, rect, touch, score: touch.strength * 0.5 + touch.tip * 0.5 + Math.random() * 0.12 }]
            : [];
        })
        .sort((a, b) => b.score - a.score);
      // One tile for each limb first, then the hardest remaining hits.
      for (let actor = 0; actor < field.count && picks.length < count; actor += 1) {
        const hit = hits.find((entry) => entry.touch.actor === actor && apart(entry.rect, picks));
        if (hit) picks.push(hit);
      }
      for (const hit of hits) {
        if (picks.length >= count) break;
        if (!picks.includes(hit) && apart(hit.rect, picks)) picks.push(hit);
      }
    }
    // No limb (flying tiles), or it missed: knock tiles off at an even pace instead.
    const spare = pool.filter(({ cell }) => !picks.some((pick) => pick.cell === cell));
    while (picks.length < count && spare.length > 0) {
      const [entry] = spare.splice(Math.floor(Math.random() * spare.length), 1);
      if (!entry) break;
      const sideways = (Math.random() - 0.5) * 0.7;
      const length = Math.hypot(1, sideways);
      picks.push({
        ...entry,
        touch: {
          actor: -1,
          at: 260 + picks.length * 560,
          dx: (forward.x - forward.y * sideways) / length,
          dy: (forward.y + forward.x * sideways) / length,
          strength: 0.7,
          tip: 1,
        },
      });
    }
    if (picks.length === 0) return knocked;

    const zone = document.createElement('div');
    zone.className = 'paw-fall-zone';
    zone.style.left = `${table.left}px`;
    zone.style.top = `${table.top}px`;
    zone.style.width = `${table.width}px`;
    zone.style.height = `${table.height}px`;
    this.shuffleLayer.append(zone);

    for (const { cell, rect, touch } of picks) {
      const wrap = document.createElement('div');
      wrap.className = 'paw-falling-tile';
      wrap.style.left = `${rect.left - table.left}px`;
      wrap.style.top = `${rect.top - table.top}px`;
      wrap.style.width = `${rect.width}px`;
      wrap.style.height = `${rect.height}px`;

      const clone = cell.cloneNode(true) as HTMLElement;
      clone.removeAttribute('id');
      clone.removeAttribute('tabindex');
      clone.removeAttribute('role');
      clone.removeAttribute('aria-rowindex');
      clone.removeAttribute('aria-colindex');
      clone.setAttribute('aria-hidden', 'true');
      clone.style.setProperty('--cell', `${rect.width}px`);
      wrap.append(clone);

      // The hit sends the tile one way, then gravity takes it off the bottom of the table.
      const flick = rect.width * (1.1 + 1.5 * touch.strength);
      const knockX = touch.dx * flick;
      const knockY = touch.dy * flick;
      const fallDistance = Math.max(160, table.bottom - rect.top - knockY + 60);
      const at = Math.round(touch.at);
      const fallMs = Math.round(
        clamp(Math.min(700 + fallDistance, SHUFFLE_MS - at - 60), 520, 1900),
      );
      const spin = (touch.dx >= 0 ? 1 : -1) * (150 + Math.random() * 170);
      wrap.style.setProperty('--fall-delay', `${at}ms`);
      wrap.style.setProperty('--flick-ms', '520ms');
      wrap.style.setProperty('--fall-ms', `${fallMs}ms`);
      wrap.style.setProperty('--knock-x', `${knockX.toFixed(1)}px`);
      wrap.style.setProperty('--knock-y', `${knockY.toFixed(1)}px`);
      wrap.style.setProperty('--knock-spin', `${spin.toFixed(0)}deg`);
      wrap.style.setProperty('--fall-distance', `${fallDistance.toFixed(0)}px`);
      zone.append(wrap);

      // The copy covers the tile; the tile itself stays out of the way until the board is rebuilt.
      cell.classList.add('is-knocked');
      knocked.add(cell);
    }
    return knocked;
  }

  /**
   * Give each tile (or, on a big board, each row) the knock it will get: when, which way, how hard.
   * With limbs, only the tiles a limb reaches move. Returns true when whole rows are batted.
   */
  private prepareTileBat(
    direction: ShuffleDirection,
    field: SweepField | null,
    area: Box,
    knocked: ReadonlySet<HTMLElement>,
  ): boolean {
    const game = this.game;
    if (!game) return false;
    const { width, height } = game.puzzle;
    const forward = directionVector(direction);
    const horizontal = direction === 'left' || direction === 'right';
    const cells = Array.from(this.board.querySelectorAll<HTMLElement>('.cell'));
    if (cells.length === 0) return false;

    if (cells.length > 256) {
      const rows = Array.from(this.board.querySelectorAll<HTMLElement>('.board-row'));
      const rects = rows.map((row) => row.getBoundingClientRect());
      for (const [index, row] of rows.entries()) {
        const rect = rects[index];
        if (!rect) continue;
        const hash = ((index * 37 + width * 11) % 17) / 16;
        const axis = rows.length > 1 ? index / (rows.length - 1) : 0;
        // Without a limb the rows sway one after another; with one, when it reaches them.
        let delay = 90 + axis * 900 + hash * 60;
        let dx = forward.x;
        let dy = forward.y;
        let push = 3 + hash * 4;
        if (field) {
          let touch: SweepTouch | null = null;
          const y = rect.top + rect.height / 2;
          if (y >= area.top && y <= area.bottom) {
            const from = Math.max(rect.left, area.left);
            const to = Math.min(rect.right, area.right);
            for (let step = 0; step <= 9; step += 1) {
              const found = field.touch(from + ((to - from) * step) / 9, y, rect.height * 0.35);
              if (found && (!touch || found.at < touch.at)) touch = found;
            }
          }
          if (touch) {
            delay = touch.at;
            dx = touch.dx;
            dy = touch.dy;
            push = 2.5 + touch.strength * 6;
          } else {
            push = 0;
          }
        }
        row.style.setProperty('--shuffle-delay', `${Math.round(delay)}ms`);
        row.style.setProperty('--bat-x', `${(dx * push).toFixed(1)}px`);
        row.style.setProperty('--bat-y', `${(dy * push).toFixed(1)}px`);
      }
      return true;
    }

    const rects = cells.map((cell) => cell.getBoundingClientRect());
    for (const [index, cell] of cells.entries()) {
      const rect = rects[index];
      if (!rect || knocked.has(cell)) continue;
      const x = index % width;
      const y = Math.floor(index / width);
      const hash = ((x * 37 + y * 61 + width * 7) % 19) / 18;
      let delay: number;
      let dx: number;
      let dy: number;
      let strength: number;
      let lift = 1;
      const touch = field?.touch(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        rect.width * 0.2,
      );
      if (field) {
        // Only tiles a limb actually reaches are knocked; the others sit still.
        if (!touch) continue;
        delay = touch.at;
        dx = touch.dx;
        dy = touch.dy;
        strength = touch.strength;
        lift = 1 + 0.05 * strength;
      } else {
        // Flying tiles: a wave runs across the board from one side.
        const axis = horizontal
          ? width > 1 ? x / (width - 1) : 0
          : height > 1 ? y / (height - 1) : 0;
        const wave = direction === 'right' || direction === 'bottom' ? 1 - axis : axis;
        delay = 100 + wave * 900 + ((x * 13 + y * 7) % 7) * 12;
        const sideways = (hash - 0.5) * 0.6;
        const length = Math.hypot(1, sideways);
        dx = (forward.x - forward.y * sideways) / length;
        dy = (forward.y + forward.x * sideways) / length;
        strength = 0.5 + hash * 0.4;
        lift = 1.08;
      }
      const push = rect.width * (0.12 + 0.26 * strength);
      cell.classList.add('is-batted');
      cell.style.setProperty('--shuffle-delay', `${Math.round(delay)}ms`);
      cell.style.setProperty('--bat-x', `${(dx * push).toFixed(1)}px`);
      cell.style.setProperty('--bat-y', `${(dy * push).toFixed(1)}px`);
      cell.style.setProperty('--bat-rot', `${((hash - 0.5) * 2 * (3 + strength * 7)).toFixed(1)}deg`);
      cell.style.setProperty('--bat-scale', lift.toFixed(3));
    }
    return false;
  }

  /** The new board fades in and its tiles settle in a ripple from the middle. */
  private startBoardSettle(): void {
    this.clearBoardSettle();
    const game = this.game;
    if (!game || this.reducedMotion()) return;
    const { width, height } = game.puzzle;
    const cells = Array.from(this.board.querySelectorAll<HTMLElement>('.cell'));
    for (const [index, cell] of cells.entries()) {
      const x = index % width;
      const y = Math.floor(index / width);
      const hash = ((x * 19 + y * 31) % 11) / 10;
      const dx = width > 1 ? (x - (width - 1) / 2) / ((width - 1) / 2) : 0;
      const dy = height > 1 ? (y - (height - 1) / 2) / ((height - 1) / 2) : 0;
      const distance = Math.min(1, Math.hypot(dx, dy) / Math.SQRT2);
      cell.style.setProperty('--settle-delay', `${Math.round(distance * 640 + hash * 30)}ms`);
      cell.style.setProperty('--settle-rot', `${((hash - 0.5) * 3).toFixed(1)}deg`);
    }
    this.board.classList.add('is-settling');
    this.settleTimer = window.setTimeout(() => {
      this.board.classList.remove('is-settling');
      for (const cell of cells) {
        cell.style.removeProperty('--settle-delay');
        cell.style.removeProperty('--settle-rot');
      }
      this.settleTimer = 0;
    }, SETTLE_MS);
  }

  private clearBoardSettle(): void {
    window.clearTimeout(this.settleTimer);
    this.settleTimer = 0;
    this.board.classList.remove('is-settling');
    for (const cell of this.board.querySelectorAll<HTMLElement>('.cell')) {
      cell.style.removeProperty('--settle-delay');
      cell.style.removeProperty('--settle-rot');
    }
  }

  private clearShuffle(): void {
    window.clearTimeout(this.shuffleTimer);
    this.smokeScreen?.remove();
    this.smokeScreen = null;
    window.clearTimeout(this.mooTimer);
    this.mooTimer = 0;
    for (const timer of this.soundTimers) window.clearTimeout(timer);
    this.soundTimers = [];
    this.shuffleTimer = 0;
    this.pendingShufflePuzzle = null;
    this.shuffleLayer.hidden = true;
    this.shuffleLayer.replaceChildren();
    this.shuffleLayer.removeAttribute('data-direction');
    this.board.classList.remove('is-shuffling', 'is-shuffling-large');
    this.board.style.removeProperty('--shuffle-total');
    for (const cell of this.board.querySelectorAll<HTMLElement>('.cell')) {
      cell.classList.remove('is-knocked', 'is-batted');
      cell.style.removeProperty('--shuffle-delay');
      cell.style.removeProperty('--bat-x');
      cell.style.removeProperty('--bat-y');
      cell.style.removeProperty('--bat-rot');
      cell.style.removeProperty('--bat-scale');
    }
    for (const row of this.board.querySelectorAll<HTMLElement>('.board-row')) {
      row.style.removeProperty('--shuffle-delay');
      row.style.removeProperty('--bat-x');
      row.style.removeProperty('--bat-y');
    }
  }

  private clearGeneration(): void {
    const active = this.activeGeneration;
    if (!active) return;
    window.clearTimeout(active.overlayTimer);
    window.clearTimeout(active.timeout);
    active.worker.terminate();
    this.activeGeneration = null;
  }

  private cancelGeneration(announce = true): void {
    this.generationToken += 1;
    this.clearGeneration();
    this.clearShuffle();
    this.overlay.hidden = true;
    this.board.setAttribute('aria-busy', 'false');
    this.newPuzzleButton.disabled = false;
    this.overlayProgress.hidden = false;
    this.retryGenerationButton.hidden = true;
    this.locked = false;
    if (this.game) {
      if (this.solveTimerStarted && !this.game.isComplete()) this.startSolveClock();
      this.updateStatus();
      this.updateUndoRedo();
      this.updateHintButton();
      this.updateScoreRunButton();
    } else {
      this.showPlaceholder('Choose a difficulty to begin.');
    }
    this.updateZoomButtons();
    if (announce) {
      this.announce('Puzzle cancelled.');
      if (this.game) {
        requestAnimationFrame(() => this.focusCell(this.activeIndex));
      } else {
        this.difficultyChip.focus({ preventScroll: true });
      }
    }
  }

  private handleGenerationFailure(message: string): void {
    this.generationToken += 1;
    this.clearGeneration();
    this.clearShuffle();
    this.overlay.hidden = false;
    this.board.setAttribute('aria-busy', 'false');
    this.newPuzzleButton.disabled = false;
    this.locked = false;
    this.overlaySpinner.hidden = true;
    this.overlayTitle.textContent = 'Could not build this mosaic';
    this.overlayDetail.textContent = `${message} Try a smaller board or fewer clues.`;
    this.overlayProgress.hidden = true;
    this.cancelGenerationButton.textContent = 'Close';
    this.cancelGenerationButton.hidden = false;
    this.retryGenerationButton.hidden = false;
    this.statusText.textContent = this.game
      ? 'Your previous puzzle is still here.'
      : 'No puzzle yet.';
    if (this.game && this.solveTimerStarted && !this.game.isComplete()) {
      this.startSolveClock();
    }
    this.updateUndoRedo();
    this.updateHintButton();
    this.updateScoreRunButton();
    this.announce(`Puzzle generation failed. ${message}`);
    requestAnimationFrame(() => this.retryGenerationButton.focus({ preventScroll: true }));
  }

  private showPlaceholder(message: string): void {
    this.board.replaceChildren();
    const placeholder = document.createElement('div');
    placeholder.className = 'board-placeholder';
    placeholder.innerHTML = `
      <span class="placeholder-mark" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
      </span>
      <span>${message}</span>
    `;
    this.board.append(placeholder);
    this.board.setAttribute('aria-busy', 'false');
    this.board.removeAttribute('aria-rowcount');
    this.board.removeAttribute('aria-colcount');
    this.board.style.removeProperty('--cols');
    this.statusText.textContent = message;
    this.updateZoomButtons();
  }

  private renderBoard(): void {
    const game = this.game;
    if (!game) return;
    const { width, height, clues } = game.puzzle;
    const fragment = document.createDocumentFragment();

    this.board.setAttribute('role', 'grid');
    this.board.setAttribute('aria-rowcount', String(height));
    this.board.setAttribute('aria-colcount', String(width));
    this.board.setAttribute(
      'aria-label',
      `${this.boardName(game.puzzle)} mosaic, ${width} columns by ${height} rows`,
    );
    this.board.style.setProperty('--cols', String(width));

    for (let y = 0; y < height; y += 1) {
      const row = document.createElement('div');
      row.className = 'board-row';
      row.setAttribute('role', 'row');
      row.setAttribute('aria-rowindex', String(y + 1));
      for (let x = 0; x < width; x += 1) {
        const index = y * width + x;
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.id = `cell-${index}`;
        cell.dataset.index = String(index);
        cell.dataset.state = 'unknown';
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-rowindex', String(y + 1));
        cell.setAttribute('aria-colindex', String(x + 1));
        cell.innerHTML = `
          <span class="cell-clue" data-clue="${clues[index] !== undefined && clues[index]! >= 0 ? clues[index] : ''}" aria-hidden="true">${clues[index] !== undefined && clues[index]! >= 0 ? clues[index] : ''}</span>
          <span class="cell-badge" aria-hidden="true"></span>
          <span class="cell-state" aria-hidden="true"></span>
        `;
        row.append(cell);
      }
      fragment.append(row);
    }

    this.board.replaceChildren(fragment);
    this.activeIndex = clamp(this.activeIndex, 0, width * height - 1);
    this.updateAllCells();
    this.updateBoardSize();
  }

  private updateAllCells(): void {
    if (!this.game) return;
    for (let index = 0; index < this.game.size; index += 1) this.renderCell(index);
  }

  private renderCell(index: number): void {
    const game = this.game;
    if (!game) return;
    const cell = this.cellElement(index);
    if (!cell) return;
    const state = game.cellAt(index);
    const info = game.clueInfo(index);

    cell.classList.toggle('is-filled', state === CELL_FILLED);
    cell.classList.toggle('is-clear', state === CELL_CLEAR);
    cell.classList.toggle('is-unknown', state === CELL_UNKNOWN);
    cell.classList.toggle('has-clue', info.clue >= 0);
    const visibleStatus = info.active ? info.status : 'none';
    cell.classList.toggle('clue-met', visibleStatus === 'met');
    cell.classList.toggle('clue-warning', visibleStatus === 'warning');
    // Every square around the clue is filled or clear, right or wrong.
    cell.classList.toggle('clue-complete', info.clue >= 0 && info.unknown === 0);
    cell.classList.toggle('is-mistake', this.mistakeIndex === index);
    cell.classList.toggle('is-selected', this.selection.has(index));
    cell.dataset.state = stateName(state);

    const clueElement = cell.querySelector<HTMLSpanElement>('.cell-clue');
    if (clueElement) clueElement.textContent = info.clue >= 0 ? String(info.clue) : '';

    const badge = cell.querySelector<HTMLSpanElement>('.cell-badge');
    if (badge) {
      badge.textContent =
        visibleStatus === 'met' ? '✓' : visibleStatus === 'warning' ? '!' : '';
      badge.className = `cell-badge ${visibleStatus}`;
    }

    const stateMark = cell.querySelector<HTMLSpanElement>('.cell-state');
    if (stateMark) {
      stateMark.textContent = state === CELL_FILLED ? '•' : state === CELL_CLEAR ? '×' : '';
    }

    cell.setAttribute('aria-label', this.cellLabel(index));
    cell.tabIndex = index === this.activeIndex ? 0 : -1;
  }

  private cellLabel(index: number): string {
    const game = this.game;
    if (!game) return '';
    const width = game.puzzle.width;
    const x = index % width;
    const y = Math.floor(index / width);
    const state = game.cellAt(index);
    const info = game.clueInfo(index);
    let label = `Row ${y + 1}, column ${x + 1}, ${stateName(state)}`;
    if (info.clue >= 0) {
      label += `, clue ${info.clue}`;
      if (!info.active) {
        // The clue has no visible mark yet. Say why, without showing one.
        label += `, waiting for ${info.unknown} ${plural(info.unknown, 'unknown square', 'unknown squares')}`;
      } else if (info.status === 'met') label += ', met';
      else label += ', cannot be met';
    }
    return label;
  }

  private cellElement(index: number): HTMLElement | null {
    return this.board.querySelector<HTMLElement>(`.cell[data-index="${index}"]`);
  }

  private setActiveIndex(index: number): void {
    if (!this.game) return;
    const next = clamp(index, 0, this.game.size - 1);
    if (next === this.activeIndex) return;
    const previous = this.cellElement(this.activeIndex);
    if (previous) previous.tabIndex = -1;
    this.activeIndex = next;
    const current = this.cellElement(next);
    if (current) current.tabIndex = 0;
  }

  private focusCell(index: number): void {
    if (!this.game) return;
    this.setActiveIndex(index);
    const cell = this.cellElement(this.activeIndex);
    if (!cell) return;
    cell.focus({ preventScroll: true });
    this.ensureCellVisible(cell);
  }

  private ensureCellVisible(cell: HTMLElement): void {
    const view = this.viewport.getBoundingClientRect();
    const rect = cell.getBoundingClientRect();
    const padding = 10;
    if (rect.left < view.left + padding) {
      this.viewport.scrollLeft -= view.left + padding - rect.left;
    } else if (rect.right > view.right - padding) {
      this.viewport.scrollLeft += rect.right - (view.right - padding);
    }
    if (rect.top < view.top + padding) {
      this.viewport.scrollTop -= view.top + padding - rect.top;
    } else if (rect.bottom > view.bottom - padding) {
      this.viewport.scrollTop += rect.bottom - (view.bottom - padding);
    }
  }

  private onBoardFocusIn(event: FocusEvent): void {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const cell = target.closest<HTMLElement>('.cell');
    if (!cell || !this.board.contains(cell)) return;
    const index = Number(cell.dataset.index);
    if (Number.isInteger(index)) this.setActiveIndex(index);
  }

  private onBoardClick(event: MouseEvent): void {
    if (performance.now() < this.suppressBoardTapUntil) {
      event.preventDefault();
      return;
    }
    if (this.locked || !this.game) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const cell = target.closest<HTMLElement>('.cell');
    if (!cell || !this.board.contains(cell)) return;
    const index = Number(cell.dataset.index);
    if (!Number.isInteger(index)) return;
    this.clearSelection();
    this.setActiveIndex(index);
    this.tapCell(index);
    cell.focus({ preventScroll: true });
    this.ensureCellVisible(cell);
  }

  /**
   * Board presses follow the classic fill-a-pix touch rule:
   * a quick tap gives the tap mark (fill), a press and hold gives the hold mark
   * (clear), and moving into another square paints it with the mark the first
   * square just got. A mouse has no comfortable hold, so its left button taps and
   * its right button holds; either can drag. Two fingers pinch and pan instead.
   */
  private onBoardPointerDown(event: PointerEvent): void {
    if (!this.game || this.locked) return;
    if (event.pointerType === 'mouse' && event.button !== 0 && event.button !== 2) return;
    if (
      event.pointerType === 'touch' &&
      (this.activeTouchIds.size > 0 ||
        this.pinchGesture !== null ||
        this.touchPoints.size >= 2)
    ) {
      return;
    }

    const target = event.target;
    if (!(target instanceof Element)) return;
    const cell = target.closest<HTMLElement>('.cell');
    if (!cell || !this.board.contains(cell)) return;
    const index = Number(cell.dataset.index);
    if (!Number.isInteger(index)) return;

    if (this.pendingBoardPress || this.multiSelect) {
      // A second finger is starting a pinch. Finish the first stroke first.
      this.cancelPendingBoardPress();
      this.finishMultiSelect();
      return;
    }

    const pending: PendingBoardPress = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      index,
      startX: event.clientX,
      startY: event.clientY,
      timer: 0,
    };
    this.pendingBoardPress = pending;
    if (event.pointerType === 'mouse') {
      event.preventDefault();
      // Right button: the hold mark at once. Left button: wait to see tap or drag.
      if (event.button === 2) this.beginMultiSelect(pending, 'hold');
      return;
    }
    pending.timer = window.setTimeout(
      () => this.beginMultiSelect(pending, 'hold'),
      TOUCH_LONG_PRESS_MS,
    );
  }

  private onBoardPointerMove(event: PointerEvent): void {
    const pending = this.pendingBoardPress;
    if (pending?.pointerId === event.pointerId) {
      // Still inside the first square: keep waiting for a tap, a hold or a drag.
      if (this.cellIndexAtPoint(event.clientX, event.clientY) === pending.index) return;
      const distance = Math.hypot(
        event.clientX - pending.startX,
        event.clientY - pending.startY,
      );
      if (distance <= BOARD_DRAG_TOLERANCE) return;
      // Moving on before the hold: the first square gets the tap mark, and so
      // does every square the stroke reaches.
      this.beginMultiSelect(pending, 'tap');
    }

    const gesture = this.multiSelect;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    event.preventDefault();
    this.paintAtPoint(event.clientX, event.clientY);
  }

  private cancelPendingBoardPress(): void {
    const pending = this.pendingBoardPress;
    if (!pending) return;
    if (pending.timer) window.clearTimeout(pending.timer);
    this.pendingBoardPress = null;
  }

  private cellIndexAtPoint(clientX: number, clientY: number): number | null {
    const cell = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('.cell');
    if (!cell || !this.board.contains(cell)) return null;
    const index = Number(cell.dataset.index);
    return Number.isInteger(index) ? index : null;
  }

  private beginMultiSelect(pending: PendingBoardPress, kind: PressKind): void {
    if (this.pendingBoardPress !== pending) return;
    this.cancelPendingBoardPress();
    const game = this.game;
    if (!game || this.locked) return;

    const current = game.cellAt(pending.index);
    const target =
      kind === 'hold'
        ? desiredStateForHold(current, this.settings.tapAction)
        : desiredStateForTap(current, this.settings.tapAction);
    // A short buzz tells a touch player the hold registered.
    if (kind === 'hold' && pending.pointerType !== 'mouse') navigator.vibrate?.(12);
    game.beginBatch();
    this.multiSelect = {
      pointerId: pending.pointerId,
      target,
      startIndex: pending.index,
      lastIndex: pending.index,
      visited: new Set<number>(),
      changed: new Set<number>(),
    };
    this.suppressBoardTapUntil = Number.POSITIVE_INFINITY;
    this.board.classList.add('is-multi-selecting');
    this.cellElement(pending.index)?.classList.add('is-multi-origin');
    try {
      this.board.setPointerCapture(pending.pointerId);
    } catch {
      // A pointer can end before capture in rare cases.
    }
    this.setActiveIndex(pending.index);
    this.cellElement(pending.index)?.focus({ preventScroll: true });
    this.paintMultiCell(pending.index);
  }

  private paintAtPoint(clientX: number, clientY: number): void {
    const cell = document
      .elementFromPoint(clientX, clientY)
      ?.closest<HTMLElement>('.cell');
    if (!cell || !this.board.contains(cell)) return;
    const index = Number(cell.dataset.index);
    if (Number.isInteger(index)) this.paintPathTo(index);
  }

  private paintPathTo(index: number): void {
    const game = this.game;
    const gesture = this.multiSelect;
    if (!game || !gesture) return;
    const width = game.puzzle.width;
    let x = gesture.lastIndex % width;
    let y = Math.floor(gesture.lastIndex / width);
    const targetX = index % width;
    const targetY = Math.floor(index / width);
    const dx = Math.abs(targetX - x);
    const dy = Math.abs(targetY - y);
    const stepX = x < targetX ? 1 : -1;
    const stepY = y < targetY ? 1 : -1;
    let error = dx - dy;

    while (true) {
      this.paintMultiCell(y * width + x);
      if (x === targetX && y === targetY) break;
      const doubled = error * 2;
      if (doubled > -dy) {
        error -= dy;
        x += stepX;
      }
      if (doubled < dx) {
        error += dx;
        y += stepY;
      }
    }
  }

  private paintMultiCell(index: number): void {
    const game = this.game;
    const gesture = this.multiSelect;
    if (!game || !gesture) return;
    gesture.lastIndex = index;
    this.setActiveIndex(index);
    if (gesture.visited.has(index)) return;
    gesture.visited.add(index);
    const before = game.cellAt(index);
    if (before === gesture.target) return;
    if (!game.setCell(index, gesture.target)) return;
    this.recordPlayerMove(index, before, gesture.target);
    gesture.changed.add(index);
    this.ensureSolveTimerStarted();
    this.queueMultiRender(index);
  }

  private queueMultiRender(index: number): void {
    const game = this.game;
    if (!game) return;
    this.multiDirty.add(index);
    for (const neighbor of game.neighborhoods[index] ?? []) {
      this.multiDirty.add(neighbor);
    }
    if (this.multiRenderFrame) return;
    this.multiRenderFrame = requestAnimationFrame(() => {
      this.multiRenderFrame = 0;
      this.flushMultiRender();
    });
  }

  private flushMultiRender(): void {
    if (this.multiRenderFrame) {
      cancelAnimationFrame(this.multiRenderFrame);
      this.multiRenderFrame = 0;
    }
    if (this.multiDirty.size === 0) return;
    const dirty = Array.from(this.multiDirty);
    this.multiDirty.clear();
    for (const index of dirty) this.renderCell(index);
  }

  private finishMultiSelect(): void {
    const gesture = this.multiSelect;
    if (!gesture) return;
    this.flushMultiRender();
    this.multiSelect = null;
    const game = this.game;
    game?.endBatch();
    this.board.classList.remove('is-multi-selecting');
    this.cellElement(gesture.startIndex)?.classList.remove('is-multi-origin');
    try {
      if (this.board.hasPointerCapture(gesture.pointerId)) {
        this.board.releasePointerCapture(gesture.pointerId);
      }
    } catch {
      // The pointer may already be gone.
    }
    this.suppressBoardTapUntil = performance.now() + BOARD_TAP_SUPPRESS_MS;
    this.setActiveIndex(gesture.lastIndex);
    this.cellElement(gesture.lastIndex)?.focus({ preventScroll: true });
    if (gesture.changed.size > 0) this.refreshGestureEdits(gesture);

    const changed = gesture.changed.size;
    if (!game || changed === 0) return;
    this.playCellSound(gesture.target);
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.announce(this.multiSelectLabel(gesture.target, changed));
    this.checkWin();
  }

  private multiSelectLabel(target: CellState, count: number): string {
    const squares = plural(count, 'square', 'squares');
    if (target === CELL_FILLED) return `Filled ${count} ${squares}.`;
    if (target === CELL_CLEAR) return `Marked ${count} ${squares} clear.`;
    return `Erased ${count} ${squares}.`;
  }

  /** A tap that came from a finger, pen or mouse; the click that follows is ignored. */
  private tapFromPointer(index: number): void {
    if (!this.game || this.locked) return;
    this.suppressBoardTapUntil = performance.now() + BOARD_TAP_SUPPRESS_MS;
    this.clearSelection();
    this.setActiveIndex(index);
    this.tapCell(index);
    const cell = this.cellElement(index);
    cell?.focus({ preventScroll: true });
    if (cell) this.ensureCellVisible(cell);
  }

  private tapCell(index: number): void {
    const game = this.game;
    if (!game || this.locked) return;
    const next = desiredStateForTap(game.cellAt(index), this.settings.tapAction);
    this.applyCell(index, next);
  }

  private applyCell(index: number, next: CellState, countAsMove = true): void {
    const game = this.game;
    if (!game || this.locked) return;
    const before = game.cellAt(index);
    if (!game.setCell(index, next)) return;
    if (countAsMove) this.recordPlayerMove(index, before, next);
    this.clearMistakeMark();
    this.clearSelection();
    this.ensureSolveTimerStarted();
    this.setActiveIndex(index);
    this.playCellSound(next);
    this.renderAffected(index);
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.announce(this.cellLabel(index));
    this.checkWin();
  }

  private renderAffected(index: number): void {
    this.renderAffectedMany([index]);
  }

  private renderAffectedMany(indices: Iterable<number>): void {
    const game = this.game;
    if (!game) return;
    const affected = new Set<number>();
    for (const index of indices) {
      affected.add(index);
      for (const neighbor of game.neighborhoods[index] ?? []) affected.add(neighbor);
    }
    for (const item of affected) this.renderCell(item);
  }

  /** The sound for a square's new state. An unknown square plays the undo sound when asked. */
  private playCellSound(state: CellState, unknownPlaysUndo = true): void {
    if (state === CELL_FILLED) this.audio.playFill();
    else if (state === CELL_CLEAR) this.audio.playClear();
    else if (unknownPlaysUndo) this.audio.playUndo();
  }

  private undo(): void {
    this.stepHistory('undo');
  }

  private redo(): void {
    this.stepHistory('redo');
  }

  /** Undo or redo one step: one square or a whole stroke. */
  private stepHistory(direction: 'undo' | 'redo'): void {
    if (!this.game || this.locked) return;
    const undoing = direction === 'undo';
    if (undoing) this.finishKeyPaint();
    const moves = undoing ? this.game.undo() : this.game.redo();
    if (!moves) return;
    const last = moves[moves.length - 1];
    if (!last) return;
    if (undoing) this.refundUndoneMoves(moves);
    else this.rechargeRedoneMoves(moves);
    this.clearSelection();
    this.clearMistakeMark();
    if (!undoing) this.ensureSolveTimerStarted();
    this.setActiveIndex(last.index);
    if (undoing) this.audio.playUndo();
    else this.playCellSound(last.to, false);
    this.renderAffectedMany(moves.map((move) => move.index));
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    const label = undoing ? 'Undo' : 'Redo';
    this.announce(
      moves.length === 1
        ? `${label}. ${this.cellLabel(last.index)}`
        : `${label}. ${moves.length} squares.`,
    );
    if (!undoing) this.checkWin();
  }

  private updateUndoRedo(): void {
    const locked = this.locked || !this.game;
    this.undoButton.disabled = locked || !this.game?.canUndo();
    this.redoButton.disabled = locked || !this.game?.canRedo();
    this.updateBookmarkButton();
  }

  /** The chosen icon is a ribbon, star or flag; the CSS gives it the state colour. */
  private updateBookmarkIcon(): void {
    const slot = this.bookmarkButton.querySelector<HTMLElement>('.bookmark-icon');
    if (!slot) return;
    slot.dataset.icon = this.settings.bookmarkIcon;
    setIcon(slot, this.settings.bookmarkIcon);
  }

  /** The icon shows where play is against the bookmark, by color and by its label. */
  private updateBookmarkButton(): void {
    const game = this.game;
    const position = game?.bookmarkPosition() ?? 'none';
    this.bookmarkButton.dataset.position = position;
    this.bookmarkButton.disabled = this.locked || !game;
    const touch = this.touchScreen;
    const replace = touch ? 'Press and hold' : 'Right-click or double-click';
    const text: Record<BookmarkPosition, string> = {
      none: 'No bookmark yet. Press to bookmark this board.',
      at: `On your bookmark. ${replace} to move the bookmark here.`,
      past: `Past your bookmark. Press to go back to it. ${replace} to move it here.`,
      before: `Before your bookmark. Press to go back to it. ${replace} to move it here.`,
    };
    this.bookmarkState.textContent = text[position];
    this.bookmarkButton.title = text[position];
  }

  /** press: set it, or offer to go back to it. replace: offer to move it here. */
  private bookmarkAction(kind: 'press' | 'replace'): void {
    this.finishKeyPaint();
    const game = this.game;
    if (!game || this.locked) return;
    if (!game.bookmark) {
      game.setBookmark();
      this.updateBookmarkButton();
      this.persist();
      this.audio.playFill();
      this.announce('Bookmark set on this board.');
      return;
    }
    if (kind === 'press' && game.bookmarkPosition() === 'at') {
      this.announce('You are on your bookmark.');
      return;
    }
    this.bookmarkMode = kind === 'replace' ? 'replace' : 'restore';
    if (this.bookmarkMode === 'restore') {
      this.bookmarkTitle.textContent = 'Go back to the bookmark?';
      this.bookmarkText.textContent =
        'This takes the board back to how it was when the bookmark was set. Your marks after it are removed, but Undo brings them back.';
      this.bookmarkMoveText.hidden = false;
      this.bookmarkConfirm.textContent = 'Go back';
    } else {
      this.bookmarkTitle.textContent = 'Move the bookmark here?';
      this.bookmarkText.textContent =
        'This moves the bookmark to the board as it is now. The old bookmark is removed.';
      this.bookmarkMoveText.hidden = true;
      this.bookmarkConfirm.textContent = 'Move bookmark';
    }
    this.openDialog(this.bookmarkDialog, '#bookmark-confirm');
  }

  private confirmBookmark(): void {
    const game = this.game;
    this.bookmarkDialog.close();
    if (!game || this.locked) return;
    if (this.bookmarkMode === 'replace') {
      game.setBookmark();
      this.updateBookmarkButton();
      this.persist();
      this.announce('Bookmark moved to this board.');
      return;
    }
    const changed = game.restoreBookmark();
    if (changed.length === 0) return;
    this.clearSelection();
    this.clearMistakeMark();
    this.audio.playUndo();
    this.renderAffectedMany(changed);
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.announce(`Back at your bookmark. ${changed.length} ${plural(changed.length, 'square', 'squares')} changed.`);
    this.checkWin();
  }

  private setupBookmark(): void {
    const button = this.bookmarkButton;
    const clearHold = () => {
      window.clearTimeout(this.bookmarkHoldTimer);
      this.bookmarkHoldTimer = 0;
    };
    button.addEventListener('pointerdown', (event) => {
      this.bookmarkPointerType = event.pointerType;
      this.bookmarkHoldFired = false;
      clearHold();
      if (event.pointerType === 'mouse') return;
      // Touch and pen: a long press moves the bookmark here (or sets the first one).
      this.bookmarkHoldTimer = window.setTimeout(() => {
        this.bookmarkHoldTimer = 0;
        this.bookmarkHoldFired = true;
        navigator.vibrate?.(12);
        this.bookmarkAction('replace');
      }, BOOKMARK_HOLD_MS);
    });
    for (const name of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
      button.addEventListener(name, clearHold);
    }
    button.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      if (this.bookmarkPointerType !== 'mouse') return;
      window.clearTimeout(this.bookmarkClickTimer);
      this.bookmarkClickTimer = 0;
      this.bookmarkAction('replace');
    });
    button.addEventListener('click', (event) => {
      if (this.bookmarkHoldFired) {
        this.bookmarkHoldFired = false;
        return;
      }
      // Keyboard (no pointer): act at once. Shift+Enter moves the bookmark.
      if (event.detail === 0) {
        this.bookmarkAction(event.shiftKey ? 'replace' : 'press');
        return;
      }
      if (this.bookmarkPointerType !== 'mouse') {
        this.bookmarkAction('press');
        return;
      }
      // Mouse: wait a moment in case this is the first half of a double-click.
      window.clearTimeout(this.bookmarkClickTimer);
      if (event.detail > 1) return;
      this.bookmarkClickTimer = window.setTimeout(() => {
        this.bookmarkClickTimer = 0;
        this.bookmarkAction('press');
      }, BOOKMARK_DOUBLE_CLICK_MS);
    });
    button.addEventListener('dblclick', () => {
      window.clearTimeout(this.bookmarkClickTimer);
      this.bookmarkClickTimer = 0;
      this.bookmarkAction('replace');
    });
    this.bookmarkConfirm.addEventListener('click', () => this.confirmBookmark());
  }

  private setupHeaderAndMenu(): void {
    const closeMenu = (focusButton: boolean) => {
      if (this.appMenu.hidden) return;
      this.appMenu.hidden = true;
      this.menuButton.setAttribute('aria-expanded', 'false');
      if (focusButton) this.menuButton.focus();
    };
    this.menuButton.addEventListener('click', () => {
      const open = this.appMenu.hidden;
      this.appMenu.hidden = !open;
      this.menuButton.setAttribute('aria-expanded', String(open));
      if (open) this.appMenu.querySelector<HTMLButtonElement>('.menu-item:not([hidden])')?.focus();
    });
    // Any choice in the menu closes it.
    this.appMenu.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('.menu-item')) closeMenu(false);
    });
    this.appMenu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
      }
    });
    document.addEventListener('pointerdown', (event) => {
      const target = event.target as Node | null;
      if (!this.appMenu.contains(target) && !this.menuButton.contains(target)) closeMenu(false);
    });
    this.menuPuzzleButton.addEventListener('click', () => this.openDifficulty());
    this.settingsPuzzleButton.addEventListener('click', () => {
      this.settingsDialog.close();
      this.openDifficulty();
    });
    this.collapseHeaderButton.addEventListener('click', () => this.setHeaderCollapsed(true));
    this.expandHeaderButton.addEventListener('click', () => this.setHeaderCollapsed(false));
    this.applyHeaderCollapsed();
  }

  private setHeaderCollapsed(collapsed: boolean): void {
    this.settings.headerCollapsed = collapsed;
    saveSettings(this.settings);
    this.applyHeaderCollapsed();
    (collapsed ? this.expandHeaderButton : this.menuButton).focus();
    this.announce(collapsed ? 'Top bar hidden.' : 'Top bar shown.');
  }

  /** Folding the top bar away gives its room to the board. */
  private applyHeaderCollapsed(): void {
    const collapsed = this.settings.headerCollapsed;
    this.appHeader.hidden = collapsed;
    this.expandHeaderButton.hidden = !collapsed;
    document.documentElement.classList.toggle('header-collapsed', collapsed);
    this.updateBoardSize();
  }

  private updateStatus(): void {
    const game = this.game;
    if (!game) {
      this.statusText.textContent = 'Choose a difficulty to begin.';
      return;
    }
    const { met, total, warnings } = game.clueTotals();
    if (game.isComplete()) {
      this.statusText.textContent = 'Puzzle complete. Every clue is met.';
    } else if (warnings > 0) {
      this.statusText.textContent = `${met} of ${total} clues met · ${warnings} ${plural(warnings, 'clue needs', 'clues need')} attention`;
    } else {
      this.statusText.textContent = `${met} of ${total} clues met`;
    }
  }

  private updateDifficultyChip(): void {
    const puzzle = this.game?.puzzle;
    if (puzzle) {
      const name = puzzle.daily ? 'Daily' : this.boardName(puzzle);
      this.difficultyChipLabel.textContent = `${name} · ${puzzle.width}×${puzzle.height}`;
    } else {
      this.difficultyChipLabel.textContent = difficultyLabel(this.settings);
    }
    this.settingsPuzzleLabel.textContent = this.difficultyChipLabel.textContent;
  }

  private updateHintButton(): void {
    const game = this.game;
    const left = Math.max(0, HINT_LIMIT - this.hintsUsed);
    this.hintButton.textContent = `Hint (${left})`;
    let label = 'Hint.';
    if (game && !this.locked) {
      label =
        left === 0
          ? 'Hint. No hints left on this board.'
          : `Hint. ${left} ${plural(left, 'hint', 'hints')} left.`;
    }
    this.hintButton.setAttribute('aria-label', label);
    this.hintButton.title = label;
    this.hintButton.disabled = !game || this.locked || left === 0;
    this.checkButton.disabled = !game || this.locked;
  }

  private showHint(): void {
    const game = this.game;
    this.hintPanel.hidden = false;
    this.hintShowButton.hidden = true;
    this.hintLeft.textContent = '';
    this.currentHint = null;
    this.clearHintHighlights();
    if (!game || this.locked) return;

    if (game.isComplete()) {
      this.hintTitle.textContent = 'Puzzle complete';
      this.hintText.textContent = 'Every clue is met. Start a new puzzle when you are ready.';
      this.focusHintPanel();
      return;
    }

    const left = HINT_LIMIT - this.hintsUsed;
    if (left <= 0) {
      this.hintTitle.textContent = 'Hint';
      this.hintText.textContent = `You have used all ${HINT_LIMIT} hints on this board. Undo a mark or use Check if mistake help is on.`;
      this.focusHintPanel();
      return;
    }

    if (game.clueTotals().warnings > 0) {
      this.showCheckMarksHint();
      return;
    }

    const hint = findNextHint(game);
    if (!hint) {
      this.showCheckMarksHint();
      return;
    }

    // A hint counts when Hint is pressed. Closing and reopening the same hint is free.
    const hintKey = `${hint.clueIndex}:${hint.cell}:${hint.value}`;
    if (this.chargedHintKey !== hintKey) {
      this.hintsUsed += 1;
      this.chargedHintKey = hintKey;
      this.persist();
    }
    this.updateHintButton();
    const remaining = Math.max(0, HINT_LIMIT - this.hintsUsed);
    this.currentHint = hint;
    this.hintTitle.textContent = hint.title;
    this.hintText.textContent = hint.text;
    this.hintShowButton.hidden = false;
    this.hintShowButton.disabled = false;
    this.hintLeft.textContent =
      remaining === 0
        ? 'This is your last hint on this board.'
        : `${remaining} more ${plural(remaining, 'hint', 'hints')} left on this board.`;
    if (hint.clueIndex >= 0) this.cellElement(hint.clueIndex)?.classList.add('hint-clue');
    const target = this.cellElement(hint.cell);
    target?.classList.add('hint-target');
    this.focusHintPanel();
    // The explanation takes the lower part of the screen. Bring the square
    // into the board viewport above it, not behind it.
    if (target) this.ensureCellVisible(target);
  }

  private showCheckMarksHint(): void {
    this.hintPanel.hidden = false;
    this.currentHint = null;
    this.hintShowButton.hidden = true;
    this.hintLeft.textContent = '';
    this.clearHintHighlights();
    this.hintTitle.textContent = 'Check your marks';
    this.hintText.textContent =
      'No clue can prove a square from these marks. Check for a wrong mark, or undo a move.';
    this.focusHintPanel();
  }

  private useHint(): void {
    const hint = this.currentHint;
    if (!hint) return;
    this.chargedHintKey = '';
    this.hideHint();
    this.applyCell(hint.cell, hint.value === 1 ? CELL_FILLED : CELL_CLEAR, false);
    this.updateHintButton();
    const left = Math.max(0, HINT_LIMIT - this.hintsUsed);
    this.announce(
      left > 0
        ? `Hint square marked. ${left} ${plural(left, 'hint', 'hints')} left on this board.`
        : 'Hint square marked. No hints left on this board.',
    );
    requestAnimationFrame(() => this.focusCell(hint.cell));
  }

  private hideHint(): void {
    this.hintPanel.hidden = true;
    this.currentHint = null;
    this.hintShowButton.hidden = true;
    this.hintLeft.textContent = '';
    this.clearHintHighlights();
  }

  private clearHint(): void {
    this.hideHint();
  }

  private clearHintHighlights(): void {
    for (const cell of this.board.querySelectorAll<HTMLElement>('.hint-clue, .hint-target')) {
      cell.classList.remove('hint-clue', 'hint-target');
    }
  }

  private focusHintPanel(): void {
    this.hintTitle.setAttribute('tabindex', '-1');
    this.hintTitle.focus({ preventScroll: true });
    this.hintPanel.scrollIntoView({ block: 'center' });
  }

  private checkMistakes(): void {
    const game = this.game;
    if (!game || this.locked) return;
    if (!this.checkStatus.hidden) {
      this.clearMistakeMark();
      return;
    }
    this.runStats.checksUsed += 1;
    this.persist();
    this.clearMistakeMark();
    const total = game.clueTotals();
    let first = -1;
    for (let index = 0; index < game.size; index += 1) {
      const cell = game.cellAt(index);
      if (cell === CELL_UNKNOWN) continue;
      const wanted = game.puzzle.solution[index] === 1 ? CELL_FILLED : CELL_CLEAR;
      if (cell !== wanted) {
        first = index;
        break;
      }
    }

    if (first < 0) {
      const message =
        total.warnings > 0
          ? 'No wrong marks found. A clue still needs attention, so check the numbers with a warning.'
          : 'No wrong marks in the squares you have marked.';
      this.checkStatus.hidden = false;
      this.checkStatus.textContent = message;
      this.checkButton.setAttribute('aria-expanded', 'true');
      this.announce(message);
      return;
    }

    this.mistakeIndex = first;
    this.renderCell(first);
    const width = game.puzzle.width;
    const row = Math.floor(first / width) + 1;
    const column = (first % width) + 1;
    const actual = game.cellAt(first);
    const wanted = game.puzzle.solution[first] === 1 ? 'filled' : 'clear';
    const message = `Row ${row}, column ${column} is wrong. It is ${stateName(actual)}, but it should be ${wanted}.`;
    this.checkStatus.hidden = false;
    this.checkStatus.textContent = message;
    this.checkButton.setAttribute('aria-expanded', 'true');
    this.announce(message);
    this.focusCell(first);
  }

  private clearMistakeMark(): void {
    if (this.mistakeIndex >= 0) {
      this.cellElement(this.mistakeIndex)?.classList.remove('is-mistake');
    }
    this.mistakeIndex = -1;
    this.checkStatus.hidden = true;
    this.checkStatus.textContent = '';
    this.checkButton.setAttribute('aria-expanded', 'false');
  }

  private extendSelection(index: number): void {
    const game = this.game;
    if (!game) return;
    if (this.selectionAnchor === null) this.selectionAnchor = this.activeIndex;
    const width = game.puzzle.width;
    const ax = this.selectionAnchor % width;
    const ay = Math.floor(this.selectionAnchor / width);
    const bx = index % width;
    const by = Math.floor(index / width);
    this.selection.clear();
    for (let y = Math.min(ay, by); y <= Math.max(ay, by); y += 1) {
      for (let x = Math.min(ax, bx); x <= Math.max(ax, bx); x += 1) {
        this.selection.add(y * width + x);
      }
    }
    for (const cell of this.board.querySelectorAll<HTMLElement>('.cell')) {
      const cellIndex = Number(cell.dataset.index);
      cell.classList.toggle('is-selected', this.selection.has(cellIndex));
    }
    this.setActiveIndex(index);
    const target = this.cellElement(index);
    target?.focus({ preventScroll: true });
    if (target) this.ensureCellVisible(target);
    const count = this.selection.size;
    this.announce(`${count} ${plural(count, 'square', 'squares')} selected.`);
  }

  private clearSelection(): void {
    if (this.selection.size === 0 && this.selectionAnchor === null) return;
    this.selection.clear();
    this.selectionAnchor = null;
    for (const cell of this.board.querySelectorAll<HTMLElement>('.cell.is-selected')) {
      cell.classList.remove('is-selected');
    }
  }

  private applySelectionAction(action: TapAction): void {
    const game = this.game;
    if (!game || this.locked) return;
    const indices =
      this.selection.size > 0 ? Array.from(this.selection) : [this.activeIndex];
    game.beginBatch();
    let changed = 0;
    let last = this.activeIndex;
    let lastState: CellState = CELL_UNKNOWN;
    for (const index of indices) {
      const before = game.cellAt(index);
      const next = desiredStateForTap(before, action);
      if (next === before) continue;
      if (game.setCell(index, next)) {
        this.recordPlayerMove(index, before, next);
        changed += 1;
        last = index;
        lastState = next;
      }
    }
    if (!game.endBatch() || changed === 0) return;
    this.ensureSolveTimerStarted();
    this.setActiveIndex(last);
    this.playCellSound(lastState);
    this.renderAffectedMany(indices);
    this.clearSelection();
    this.clearMistakeMark();
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.announce(changed === 1 ? this.cellLabel(last) : `Changed ${changed} squares.`);
    this.checkWin();
  }

  private checkWin(): void {
    const game = this.game;
    if (!game || this.winShown || !game.isComplete()) return;
    this.winShown = true;
    const timed = this.timerTracked;
    const timeMs = timed ? this.finishSolveTimer() : 0;
    this.locked = true;
    this.scoreSaved = false;
    game.fillUnknown();
    this.updateAllCells();
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.audio.playWin();
    const effect = this.buildCelebration();
    const result = this.settings.highScores
      ? timed
        ? `Puzzle complete in ${formatScoreTime(timeMs)}.`
        : 'Puzzle complete. This saved puzzle has no timed result.'
      : 'Puzzle complete.';
    const randomResult =
      !this.settings.holidayTheme &&
      this.settings.winEffect === 'random' &&
      !this.reducedMotion()
        ? ` Random effect: ${WIN_EFFECT_LABELS[effect]}.`
        : '';
    this.announce(`${result}${randomResult}`);

    const puzzle = game.puzzle;
    this.markDailySolved(puzzle);
    if (puzzle.pack && puzzle.picture) markPictureComplete(puzzle.pack, puzzle.picture);
    this.updateDailyHeaderState();
    this.setWinDetail(puzzle);
    this.updateHintButton();
    this.hideHint();
    this.clearSelection();
    this.saveMosaic(
      puzzle,
      timed ? timeMs : Math.max(1, Math.round(this.currentSolveElapsedMs())),
    );
    if (timed) {
      this.prepareScorePanel(puzzle, timeMs);
    } else {
      this.pendingScore = null;
      this.winTime.textContent = '—';
      this.scoreForm.hidden = true;
      this.scoreStatus.textContent = '';
      this.winScoreNote.hidden = false;
      this.winScoreNote.textContent =
        'This saved puzzle began before speed scoring, so it has no timed result. Start a new puzzle to set a time.';
    }
    this.scoreRunButton.hidden = true;

    const delay = this.reducedMotion() || this.settings.winEffect === 'none' ? 0 : 420;
    window.setTimeout(() => {
      if (this.winShown && !this.winDialog.open) {
        this.showWinSheet();
      }
    }, delay);
  }

  /**
   * Credit a solved daily to the day it was made for, so a board started
   * before midnight UTC and finished after it still counts.
   */
  private markDailySolved(puzzle: Puzzle): void {
    if (!puzzle.daily) return;
    const day = dateFromDayLabel(puzzle.daily);
    if (day) markDailyComplete(day);
  }

  private openWinResult(): void {
    const game = this.game;
    if (!this.settings.highScores || !game || !game.isComplete() || !this.pendingScore) return;
    this.setWinDetail(game.puzzle);
    this.showWinSheet();
  }

  /** Open the win sheet at its top, with the board scrolled into view above it. */
  private showWinSheet(): void {
    this.viewport.scrollIntoView({ block: 'start', inline: 'nearest' });
    this.openDialog(this.winDialog, '#win-title');
    this.winDialog.querySelector<HTMLElement>('.win-content')?.scrollTo({ top: 0 });
    this.updateScoreRunButton();
  }

  private makeMosaicThumbnail(puzzle: Puzzle): string {
    try {
      const size = 220;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext('2d');
      if (!context) return '';
      const theme = this.settings.theme;
      context.fillStyle = theme.page;
      context.fillRect(0, 0, size, size);
      const padding = 10;
      const cell = Math.min(
        (size - padding * 2) / puzzle.width,
        (size - padding * 2) / puzzle.height,
      );
      const offsetX = (size - cell * puzzle.width) / 2;
      const offsetY = (size - cell * puzzle.height) / 2;
      for (let index = 0; index < puzzle.solution.length; index += 1) {
        const x = index % puzzle.width;
        const y = Math.floor(index / puzzle.width);
        context.fillStyle = puzzle.solution[index] === 1 ? theme.filled : theme.clear;
        context.fillRect(
          offsetX + x * cell,
          offsetY + y * cell,
          Math.max(1, cell - 0.6),
          Math.max(1, cell - 0.6),
        );
      }
      const webp = canvas.toDataURL('image/webp', 0.72);
      const data = webp.startsWith('data:image/webp')
        ? webp
        : canvas.toDataURL('image/png');
      return data.length <= 60_000 ? data : '';
    } catch {
      return '';
    }
  }

  private saveMosaic(puzzle: Puzzle, timeMs: number): string {
    if (!this.settings.galleryEnabled) return '';
    const thumbnail = this.makeMosaicThumbnail(puzzle);
    if (!thumbnail) return '';
    const clueCount = puzzle.clues.filter((clue) => clue >= 0).length;
    const label = puzzle.daily
      ? `Daily · ${puzzle.daily}`
      : `${this.boardName(puzzle)} · ${puzzle.width} × ${puzzle.height}`;
    const entries = addGalleryEntry(loadGallery(), {
      id: `${puzzle.seed}-${puzzle.generatedAt}-${puzzle.width}x${puzzle.height}`,
      label,
      difficulty: puzzle.difficulty,
      width: puzzle.width,
      height: puzzle.height,
      clueCount,
      timeMs: Math.max(1, Math.round(timeMs)),
      thumbnail,
    });
    saveGallery(entries);
    return thumbnail;
  }

  private openGallery(): void {
    this.renderGallery();
    this.openDialog(this.galleryDialog, '#gallery-title');
  }

  private renderGallery(): void {
    const entries = loadGallery();
    const fragment = document.createDocumentFragment();
    for (const entry of entries) {
      const figure = document.createElement('figure');
      figure.className = 'gallery-item';
      const image = document.createElement('img');
      image.className = 'gallery-image';
      image.src = entry.thumbnail;
      image.alt = `Finished ${entry.width} by ${entry.height} mosaic. ${entry.label}.`;
      image.loading = 'lazy';
      const caption = document.createElement('figcaption');
      caption.className = 'gallery-caption';
      const label = document.createElement('span');
      label.className = 'gallery-label';
      label.textContent = entry.label;
      const time = document.createElement('span');
      time.className = 'gallery-time';
      time.textContent = `${entry.clueCount} ${plural(entry.clueCount, 'clue', 'clues')} · ${formatScoreTime(entry.timeMs)}`;
      caption.append(label, time);
      figure.append(image, caption);
      fragment.append(figure);
    }
    this.galleryList.replaceChildren(fragment);
    this.galleryEmpty.hidden = entries.length > 0;
    this.galleryClearButton.disabled = entries.length === 0;
  }

  private confirmClearGallery(): void {
    if (loadGallery().length === 0) return;
    this.galleryDialog.close();
    this.showConfirm(
      () => {
        clearGallery();
        this.renderGallery();
        this.openGallery();
        this.announce('Gallery cleared.');
      },
      'Clear your mosaics?',
      'This removes every saved mosaic on this device. Your current board stays.',
      'Clear gallery',
    );
  }

  private openPacks(): void {
    this.renderPackList();
    this.showPack(this.selectedPackId);
    this.openDialog(this.packsDialog, '#pack-list [data-pack]');
  }

  private renderPackList(): void {
    const saved = loadPackProgress();
    this.packList.replaceChildren();
    for (const pack of PUZZLE_PACKS) {
      const done = countPackComplete(pack.id, saved);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pack-choice';
      button.dataset.pack = pack.id;
      button.setAttribute('aria-pressed', String(pack.id === this.selectedPackId));
      const name = document.createElement('span');
      name.textContent = pack.name;
      const count = document.createElement('span');
      count.className = 'pack-choice-count';
      count.textContent = `${done}/${pack.pictures.length}`;
      button.append(name, count);
      this.packList.append(button);
    }
  }

  private showPack(id: string): void {
    const pack = findPack(id) ?? PUZZLE_PACKS[0];
    if (!pack) return;
    this.selectedPackId = pack.id;
    const saved = loadPackProgress();
    const complete = countPackComplete(pack.id, saved);
    for (const button of this.packList.querySelectorAll<HTMLButtonElement>('[data-pack]')) {
      button.setAttribute('aria-pressed', String(button.dataset.pack === pack.id));
    }
    this.packTitle.textContent = pack.name;
    this.packBlurb.textContent = pack.blurb;
    this.packProgress.textContent = `${complete} of ${pack.pictures.length} finished.`;
    this.packPictures.replaceChildren();
    for (const picture of pack.pictures) {
      const done = isPictureComplete(pack.id, picture.id, saved);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pack-picture';
      button.dataset.picture = picture.id;
      button.setAttribute(
        'aria-label',
        `${picture.name}${done ? ', finished' : ''}. Start this picture.`,
      );
      const name = document.createElement('span');
      name.className = 'pack-name';
      name.textContent = picture.name;
      const check = document.createElement('span');
      check.className = 'pack-check';
      check.textContent = done ? 'Finished' : '';
      check.setAttribute('aria-hidden', 'true');
      button.append(this.pictureMark(picture), name, check);
      this.packPictures.append(button);
    }
  }

  /** The picture drawn from its rows of filled and clear squares. */
  private pictureMark(picture: PackPicture): HTMLSpanElement {
    const mark = document.createElement('span');
    mark.className = 'pack-mark';
    mark.setAttribute('aria-hidden', 'true');
    picture.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        if (row[x] !== '#') continue;
        const tile = document.createElement('span');
        tile.className = 'pack-mark-tile';
        tile.style.left = `${x * 10}%`;
        tile.style.top = `${y * 10}%`;
        mark.append(tile);
      }
    });
    return mark;
  }

  private startPackPicture(packId: string, pictureId: string): void {
    const pack = findPack(packId);
    const picture = pack ? findPicture(pack, pictureId) : undefined;
    if (!pack || !picture) return;
    const puzzle = buildPackPuzzle(pack, picture);
    this.packsDialog.close();
    const begin = () => this.startFromPuzzle(puzzle, false);
    if (this.shouldConfirmNew()) {
      this.showConfirm(
        begin,
        `Open ${picture.name}?`,
        'Your current progress will be lost.',
        'Open picture',
      );
    } else {
      begin();
    }
  }

  private boardName(puzzle: Puzzle): string {
    return (
      puzzle.pictureName ??
      puzzle.levelName ??
      difficultyName(puzzle.difficulty, puzzle.width, puzzle.height)
    );
  }

  private openShare(): void {
    if (!this.game) {
      this.announce('Choose a puzzle before you share it.');
      return;
    }
    const base = `${window.location.origin}${window.location.pathname}`;
    this.shareLink.value = shareUrl(this.game.puzzle, base);
    this.shareStatus.textContent = 'The board is already on this device. The link carries a copy.';
    this.openDialog(this.shareDialog, '#share-title');
  }

  private copyShareLink(): void {
    const value = this.shareLink.value;
    if (!value) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(
        () => {
          this.shareStatus.textContent = 'Link copied.';
          this.announce('Puzzle link copied.');
        },
        () => this.selectShareLink(),
      );
    } else {
      this.selectShareLink();
    }
  }

  private selectShareLink(): void {
    this.shareLink.focus();
    this.shareLink.select();
    this.shareStatus.textContent = 'Press Ctrl + C, or Command + C, to copy the link.';
    this.announce('The link is selected. Copy it with your keyboard.');
  }

  private updateScoreRunButton(): void {
    this.scoreRunButton.hidden =
      !this.settings.highScores ||
      !this.pendingScore ||
      this.scoreSaved ||
      this.scoreForm.hidden ||
      this.winDialog.open;
  }

  private buildCelebration(): WinEffect {
    this.celebrationLayer.replaceChildren();
    const effect = this.settings.holidayTheme
      ? 'holiday'
      : this.settings.winEffect === 'random'
        ? pickRandomWinEffect()
        : this.settings.winEffect;
    this.celebrationLayer.dataset.effect = effect;
    if (!this.settings.holidayTheme && this.settings.winEffect === 'random') {
      this.helpWinEffect.textContent = `${WIN_EFFECT_LABELS[effect]} (random)`;
    }
    if (this.reducedMotion() || effect === 'none') return effect;
    if (effect === 'confetti') this.buildConfetti();
    else if (effect === 'stars') this.buildShootingStars();
    else if (effect === 'fireworks') this.buildFireworks();
    else if (effect === 'stamp') this.buildStamp();
    else if (effect === 'splat') this.buildPaintSplash();
    else if (effect === 'wave') this.buildTileWave();
    else if (effect === 'reveal') this.buildPictureReveal();
    else if (effect === 'balloons') this.buildBalloons();
    else if (effect === 'holiday') {
      playHolidayWin(this.celebrationLayer, {
        width: this.celebrationLayer.clientWidth || window.innerWidth,
        height: this.celebrationLayer.clientHeight || window.innerHeight,
      });
      this.audio.playSleighBells(2.2);
    } else this.buildSparkles();
    return effect;
  }

  /** Paper confetti drifts from above the top edge to below the bottom edge, tumbling as it goes. */
  private buildConfetti(): void {
    const colors = ['var(--accent)', 'var(--filled)', 'var(--board)', 'var(--ink)'];
    const pieces = 28;
    const fall = (this.celebrationLayer.clientHeight || window.innerHeight) + 70;
    for (let index = 0; index < pieces; index += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      const round = Math.random() < 0.25;
      const width = 8 + Math.random() * 6;
      // Spread across the width (not in clumps), each falling at its own pace.
      piece.style.setProperty('--x', `${(((index + Math.random()) / pieces) * 100).toFixed(1)}%`);
      piece.style.setProperty('--delay', `${(Math.random() * 1.6).toFixed(2)}s`);
      const duration = clamp(fall / (110 + Math.random() * 90), 4.4, 9);
      const sway = 2 + Math.random() * 1.6;
      const tumble = 0.9 + Math.random() * 1.2;
      piece.style.setProperty('--duration', `${duration.toFixed(2)}s`);
      piece.style.setProperty('--fall', `${fall}px`);
      piece.style.setProperty('--drift', `${((Math.random() - 0.5) * 140).toFixed(0)}px`);
      piece.style.setProperty('--sway', `${(10 + Math.random() * 16).toFixed(0)}px`);
      piece.style.setProperty('--sway-duration', `${sway.toFixed(2)}s`);
      piece.style.setProperty('--sway-count', String(Math.ceil(duration / sway) + 1));
      piece.style.setProperty('--tumble', `${tumble.toFixed(2)}s`);
      piece.style.setProperty('--tumble-count', String(Math.ceil(duration / tumble) + 1));
      piece.style.setProperty('--tilt', `${(Math.random() * 360).toFixed(0)}deg`);
      piece.style.setProperty('--w', `${width.toFixed(1)}px`);
      piece.style.setProperty('--h', `${(round ? width : width * (1.3 + Math.random() * 0.5)).toFixed(1)}px`);
      piece.style.setProperty('--radius', round ? '50%' : '2px');
      piece.style.setProperty('--color', colors[index % colors.length] ?? 'var(--accent)');
      this.celebrationLayer.append(piece);
    }
  }

  /** Shooting stars streak down and to the right, tail trailing behind the bright head. */
  private buildShootingStars(): void {
    const width = this.celebrationLayer.clientWidth || window.innerWidth;
    for (let index = 0; index < 14; index += 1) {
      const star = document.createElement('span');
      star.className = 'shooting-star';
      star.style.setProperty('--x', `${(Math.random() * 70).toFixed(1)}%`);
      star.style.setProperty('--y', `${(Math.random() * 45).toFixed(1)}%`);
      star.style.setProperty('--angle', `${(16 + Math.random() * 20).toFixed(1)}deg`);
      star.style.setProperty('--len', `${(90 + Math.random() * 110).toFixed(0)}px`);
      star.style.setProperty('--travel', `${(width * (0.35 + Math.random() * 0.3)).toFixed(0)}px`);
      star.style.setProperty('--delay', `${(Math.random() * 2.8).toFixed(2)}s`);
      star.style.setProperty('--duration', `${(2.2 + Math.random() * 1.6).toFixed(2)}s`);
      this.celebrationLayer.append(star);
    }
  }

  /** Each rocket climbs, flashes, and opens into a ring of sparks that slow down and fall. */
  private buildFireworks(): void {
    const colors = ['#f4b942', '#e76f51', '#2a9d8f', '#9b5de5', '#f15bb5', '#ffffff'];
    const width = this.celebrationLayer.clientWidth || window.innerWidth;
    const height = this.celebrationLayer.clientHeight || window.innerHeight;
    const radius = clamp(Math.min(width, height) * 0.16, 70, 150);
    const rise = 0.8;
    const sparks = 18;
    for (let burstIndex = 0; burstIndex < 4; burstIndex += 1) {
      const burst = document.createElement('span');
      burst.className = 'firework-burst';
      const x = 12 + Math.random() * 76;
      const y = 15 + Math.random() * 40;
      const color = colors[burstIndex % colors.length] ?? 'var(--accent)';
      const burstDelay = burstIndex * 0.5 + Math.random() * 0.2;
      // Each rocket pops as it bursts open.
      window.setTimeout(() => {
        if (this.winDialog.open) this.audio.playEffect('pop');
      }, (burstDelay + rise) * 1000);
      burst.style.setProperty('--x', `${x.toFixed(1)}%`);
      burst.style.setProperty('--y', `${y.toFixed(1)}%`);
      burst.style.setProperty('--spark', color);
      burst.style.setProperty('--burst-delay', `${burstDelay.toFixed(2)}s`);
      burst.style.setProperty('--rise', `${rise}s`);
      burst.style.setProperty('--rise-from', `${(height * (1 - y / 100) + 40).toFixed(0)}px`);
      for (let sparkIndex = 0; sparkIndex < sparks; sparkIndex += 1) {
        const spark = document.createElement('span');
        spark.className = 'firework-spark';
        const angle = (sparkIndex / sparks) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
        const distance = radius * (0.7 + Math.random() * 0.3);
        spark.style.setProperty('--dx', `${(Math.cos(angle) * distance).toFixed(1)}px`);
        spark.style.setProperty('--dy', `${(Math.sin(angle) * distance).toFixed(1)}px`);
        spark.style.setProperty('--drop', `${(40 + Math.random() * 50).toFixed(0)}px`);
        spark.style.setProperty('--size', `${(4 + Math.random() * 4).toFixed(1)}px`);
        spark.style.setProperty('--spark', color);
        spark.style.setProperty('--delay', `${(burstDelay + rise + Math.random() * 0.05).toFixed(2)}s`);
        spark.style.setProperty('--duration', `${(1.7 + Math.random() * 0.8).toFixed(2)}s`);
        burst.append(spark);
      }
      this.celebrationLayer.append(burst);
    }
  }

  /** A round rubber stamp lands on the board with a thump, and its ink fades away. */
  private buildStamp(): void {
    const stamp = document.createElement('div');
    stamp.className = 'stamp-mark';
    stamp.style.setProperty('--stamp-tilt', `${(-16 + Math.random() * 12).toFixed(1)}deg`);
    stamp.style.left = `${(38 + Math.random() * 24).toFixed(1)}%`;
    stamp.style.top = `${(32 + Math.random() * 22).toFixed(1)}%`;
    const word = document.createElement('span');
    word.className = 'stamp-word';
    word.textContent = 'Solved';
    const sub = document.createElement('span');
    sub.className = 'stamp-sub';
    sub.textContent = 'Mosaic Plus';
    stamp.append(word, sub);
    this.celebrationLayer.append(stamp);
    // The stamp meets the paper a moment after it starts to drop.
    window.setTimeout(() => this.audio.playEffect('stamp'), 210);
  }

  /** A drop of paint lands on the mosaic and spreads, with two smaller drops and spray. */
  private buildPaintSplash(): void {
    const width = this.celebrationLayer.clientWidth || window.innerWidth;
    const height = this.celebrationLayer.clientHeight || window.innerHeight;
    // Paint in the board's own colours: the accent, then two softer mixes of it.
    const colors = [
      'var(--accent)',
      'color-mix(in srgb, var(--accent) 62%, var(--filled))',
      'color-mix(in srgb, var(--accent) 45%, var(--page))',
    ];
    const size = clamp(Math.min(width, height) * 0.18, 110, 240);
    const x = width * (0.34 + Math.random() * 0.32);
    const y = height * (0.32 + Math.random() * 0.24);
    this.addPaintSplash(x, y, size, colors[0] ?? 'var(--accent)', 0, 22);
    this.addPaintSplash(
      x + size * (0.42 + Math.random() * 0.2),
      y + size * (0.3 + Math.random() * 0.2),
      size * 0.44,
      colors[1] ?? 'var(--filled)',
      240,
      10,
    );
    this.addPaintSplash(
      x - size * (0.34 + Math.random() * 0.18),
      y + size * (0.34 + Math.random() * 0.16),
      size * 0.3,
      colors[2] ?? 'var(--board)',
      430,
      8,
    );
    // A wet splat as each drop meets the page.
    for (const at of [400, 640, 830]) {
      window.setTimeout(() => this.audio.playEffect('splat'), at);
    }
  }

  /** One paint drop, its spreading pool and its spray, at a point on the page. */
  private addPaintSplash(
    x: number,
    y: number,
    size: number,
    color: string,
    delay: number,
    drops: number,
  ): void {
    const splash = document.createElement('span');
    splash.className = 'paint-splash';
    splash.style.left = `${Math.round(x)}px`;
    splash.style.top = `${Math.round(y)}px`;
    splash.style.setProperty('--size', `${Math.round(size)}px`);
    splash.style.setProperty('--color', color);
    splash.style.setProperty('--delay', `${delay}ms`);
    splash.innerHTML = '<span class="paint-drop"></span><span class="paint-pool"></span>';
    // Round lobes around the pool, so the paint has a rough, splashed edge.
    for (let index = 0; index < 3; index += 1) {
      const lobe = document.createElement('span');
      lobe.className = 'paint-lobe';
      const angle = (index / 3) * Math.PI * 2 + Math.random() * 0.8;
      const offset = size * (0.34 + Math.random() * 0.14);
      const lobeSize = size * (0.3 + Math.random() * 0.18);
      lobe.style.left = `${(Math.cos(angle) * offset).toFixed(1)}px`;
      lobe.style.top = `${(Math.sin(angle) * offset).toFixed(1)}px`;
      lobe.style.width = `${lobeSize.toFixed(1)}px`;
      lobe.style.height = `${lobeSize.toFixed(1)}px`;
      lobe.style.transform = 'translate(-50%, -50%)';
      lobe.style.setProperty('--color', color);
      lobe.style.setProperty('--delay', `${delay}ms`);
      splash.append(lobe);
    }
    for (let index = 0; index < drops; index += 1) {
      const droplet = document.createElement('span');
      droplet.className = 'paint-droplet';
      const angle = (index / Math.max(1, drops)) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const distance = size * (0.5 + Math.random() * 0.45);
      droplet.style.setProperty('--dx', `${(Math.cos(angle) * distance).toFixed(1)}px`);
      droplet.style.setProperty('--dy', `${(Math.sin(angle) * distance).toFixed(1)}px`);
      droplet.style.setProperty('--d', `${(5 + Math.random() * 9).toFixed(1)}px`);
      droplet.style.setProperty('--color', color);
      droplet.style.setProperty('--delay', `${delay + 380}ms`);
      splash.append(droplet);
    }
    this.celebrationLayer.append(splash);
  }

  /** A wave of small mosaic tiles rolls across the page, each one lifting and settling. */
  private buildTileWave(): void {
    const width = this.celebrationLayer.clientWidth || window.innerWidth;
    const height = this.celebrationLayer.clientHeight || window.innerHeight;
    const colors = ['var(--accent)', 'var(--filled)', 'var(--board)'];
    // One band of tiles across the page. A short stagger per tile makes the crest travel.
    const columns = clamp(Math.round(width / 52), 8, 26);
    const step = width / columns;
    const size = step * 0.66;
    // Above the win sheet, so the whole crest stays in view.
    const bandTop = height * 0.34;
    const stagger = 50;
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < columns; col += 1) {
        const tile = document.createElement('span');
        tile.className = 'wave-tile';
        tile.style.left = `${(col * step + (row % 2 === 1 ? step / 2 : 0)).toFixed(1)}px`;
        tile.style.top = `${(bandTop + row * size * 0.9 - size / 2).toFixed(1)}px`;
        tile.style.width = `${size.toFixed(1)}px`;
        tile.style.height = `${size.toFixed(1)}px`;
        tile.style.setProperty('--delay', `${col * stagger + row * stagger * 0.5}ms`);
        tile.style.setProperty('--tilt', `${(-14 + Math.random() * 28).toFixed(1)}deg`);
        tile.style.setProperty('--lift', `${(size * (0.9 + row * 0.25)).toFixed(1)}px`);
        tile.style.setProperty(
          '--color',
          colors[(col + row) % colors.length] ?? 'var(--accent)',
        );
        this.celebrationLayer.append(tile);
      }
    }
    window.setTimeout(() => this.audio.playEffect('wave'), 140);
  }

  /** The finished mosaic develops into a framed print, holds, then lifts away. */
  private buildPictureReveal(): void {
    const puzzle = this.game?.puzzle;
    if (!puzzle) return;
    const print = document.createElement('figure');
    print.className = 'reveal-print';
    const art = document.createElement('div');
    art.className = 'reveal-art';
    art.style.gridTemplateColumns = `repeat(${puzzle.width}, 1fr)`;
    for (const value of puzzle.solution) {
      const cell = document.createElement('span');
      cell.className = value === 1 ? 'reveal-cell is-filled' : 'reveal-cell';
      art.append(cell);
    }
    const caption = document.createElement('figcaption');
    caption.className = 'reveal-caption';
    const name = document.createElement('span');
    name.className = 'reveal-name';
    name.textContent = puzzle.pictureName ?? (puzzle.daily ? 'Daily mosaic' : 'Solved mosaic');
    const size = document.createElement('span');
    size.className = 'reveal-size';
    size.textContent = `${puzzle.width} × ${puzzle.height}`;
    caption.append(name, size);
    print.append(art, caption);
    this.celebrationLayer.append(print);
    // A shutter click as the print settles into the frame.
    window.setTimeout(() => this.audio.playEffect('shutter'), 220);
  }

  /** A bunch of balloons rises past the board, swaying on their strings. */
  private buildBalloons(): void {
    const height = this.celebrationLayer.clientHeight || window.innerHeight;
    const width = this.celebrationLayer.clientWidth || window.innerWidth;
    const colors = [
      'var(--accent)',
      'color-mix(in srgb, var(--accent) 55%, #f4b942)',
      'color-mix(in srgb, var(--accent) 45%, #2a9d8f)',
      'color-mix(in srgb, var(--accent) 50%, #7b6fd0)',
    ];
    const count = 12;
    for (let index = 0; index < count; index += 1) {
      const size = 32 + Math.random() * 30;
      const balloon = document.createElement('span');
      balloon.className = 'balloon';
      balloon.style.left = `${(((index + 0.15 + Math.random() * 0.7) / count) * width).toFixed(0)}px`;
      balloon.style.top = `${height.toFixed(0)}px`;
      balloon.style.setProperty('--size', `${size.toFixed(1)}px`);
      balloon.style.setProperty('--rise', `${(height + size * 2).toFixed(0)}px`);
      balloon.style.setProperty('--drift', `${((Math.random() - 0.5) * 90).toFixed(0)}px`);
      balloon.style.setProperty('--delay', `${(Math.random() * 450).toFixed(0)}ms`);
      balloon.style.setProperty('--duration', `${(2300 + Math.random() * 1100).toFixed(0)}ms`);
      balloon.style.setProperty('--sway', `${(1800 + Math.random() * 900).toFixed(0)}ms`);
      balloon.style.setProperty('--tilt', `${(-5 + Math.random() * 10).toFixed(1)}deg`);
      balloon.style.setProperty('--string', `${(size * (1.1 + Math.random() * 0.6)).toFixed(0)}px`);
      balloon.style.setProperty('--balloon', colors[index % colors.length] ?? 'var(--accent)');
      balloon.innerHTML =
        '<span class="balloon-sway"><span class="balloon-skin"></span>' +
        '<span class="balloon-knot"></span><span class="balloon-string"></span></span>';
      this.celebrationLayer.append(balloon);
    }
    // A rubbery squeak as the bunch goes by.
    window.setTimeout(() => this.audio.playEffect('squeak'), 300);
  }

  /** Soft four-point sparkles twinkle in place, drifting up a little as they glow. */
  private buildSparkles(): void {
    const colors = ['var(--accent)', 'var(--ink)', 'var(--board)', 'var(--filled)'];
    for (let index = 0; index < 36; index += 1) {
      const sparkle = document.createElement('span');
      sparkle.className = 'soft-sparkle';
      sparkle.style.setProperty('--x', `${(4 + Math.random() * 92).toFixed(1)}%`);
      sparkle.style.setProperty('--y', `${(5 + Math.random() * 85).toFixed(1)}%`);
      sparkle.style.setProperty('--delay', `${(Math.random() * 2.2).toFixed(2)}s`);
      sparkle.style.setProperty('--duration', `${(1.9 + Math.random() * 1.5).toFixed(2)}s`);
      sparkle.style.setProperty('--size', `${(8 + Math.random() * 8).toFixed(1)}px`);
      sparkle.style.setProperty('--spark', colors[index % colors.length] ?? 'var(--accent)');
      this.celebrationLayer.append(sparkle);
    }
  }

  /** Reload the exact same board, with the new-puzzle animation. */
  private playAgain(): void {
    const puzzle = this.game?.puzzle;
    if (!puzzle) return;
    this.startFromPuzzle(puzzle, true);
  }

  /** Start a new board of the same size and settings, with the animation. */
  private newGame(): void {
    // A daily has one seed for the day. New Game makes a fresh board of the same size.
    const params = this.paramsForCurrentGame() ?? generationParams(this.settings);
    const ready = this.takePrefetched(params);
    if (ready) this.startFromPuzzle(ready, true);
    else this.startNewPuzzle(params, true, true);
  }

  private reducedMotion(): boolean {
    return (
      this.settings.reduceMotion ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
  }

  private persist(): void {
    if (!this.game) return;
    const game = this.game;
    saveGame(
      game.puzzle,
      game.cells,
      this.currentSolveElapsedMs(),
      {
        timerTracked: this.timerTracked,
        scoreSaved: this.scoreSaved,
        hintsUsed: this.hintsUsed,
        checksUsed: this.runStats.checksUsed,
        mistakes: this.runStats.mistakes,
        moves: this.runStats.moves,
      },
      { history: game.history, future: game.future, bookmark: game.bookmark },
    );
  }

  private recordPlayerMove(index: number, from: CellState, next: CellState): void {
    if (!this.statsTracked || !this.game) return;
    const now = performance.now();
    this.pruneRecentEdits(now);
    const solution = this.game.puzzle.solution[index];
    const wanted = solution === 1 ? CELL_FILLED : CELL_CLEAR;
    const wrongBefore = solution !== undefined && from !== CELL_UNKNOWN && from !== wanted;
    const isWrong = solution !== undefined && next !== CELL_UNKNOWN && next !== wanted;

    // A quick fix of a wrong mark cancels both the mistake and both moves.
    if (wrongBefore && !isWrong) {
      const match = this.findRecentWrongEdit(index, from);
      if (match) {
        match.active = false;
        if (match.moveCharged) {
          this.runStats.moves = Math.max(0, this.runStats.moves - 1);
          match.moveCharged = false;
        }
        if (match.mistakeCharged) {
          this.runStats.mistakes = Math.max(0, this.runStats.mistakes - 1);
          match.mistakeCharged = false;
        }
        this.pruneRecentEdits(now);
        return;
      }
    }

    this.runStats.moves += 1;
    let mistakeCharged = false;
    if (isWrong) {
      this.runStats.mistakes += 1;
      mistakeCharged = true;
    }
    this.recentEdits.push({
      index,
      from,
      to: next,
      at: now,
      wrong: isWrong,
      moveCharged: true,
      mistakeCharged,
      active: true,
    });
  }

  private findRecentWrongEdit(index: number, from: CellState): RecentEdit | null {
    for (let i = this.recentEdits.length - 1; i >= 0; i -= 1) {
      const edit = this.recentEdits[i];
      if (
        edit?.active &&
        edit.index === index &&
        edit.wrong &&
        edit.mistakeCharged &&
        edit.to === from
      ) {
        return edit;
      }
    }
    return null;
  }

  /**
   * Redo of a move that a quick undo refunded charges it again, so undo then
   * redo cannot hide a mistake. A move undone too late for a refund was never
   * refunded, so its redo costs nothing more.
   */
  private rechargeRedoneMoves(moves: Move[]): void {
    if (!this.statsTracked) return;
    const now = performance.now();
    for (const move of moves) {
      const refund = this.refundedMoves.get(move);
      if (!refund) continue;
      this.refundedMoves.delete(move);
      if (refund.move) this.runStats.moves += 1;
      if (refund.mistake) this.runStats.mistakes += 1;
      this.recentEdits.push({
        index: move.index,
        from: move.from,
        to: move.to,
        at: now,
        wrong: refund.mistake,
        moveCharged: refund.move,
        mistakeCharged: refund.mistake,
        active: true,
      });
    }
  }

  private refundUndoneMoves(moves: Move[]): void {
    if (!this.statsTracked) return;
    const now = performance.now();
    this.pruneRecentEdits(now);
    for (const move of moves) {
      for (let i = this.recentEdits.length - 1; i >= 0; i -= 1) {
        const edit = this.recentEdits[i];
        if (
          !edit?.active ||
          edit.index !== move.index ||
          edit.from !== move.from ||
          edit.to !== move.to
        ) {
          continue;
        }
        edit.active = false;
        if (edit.moveCharged || edit.mistakeCharged) {
          // Redo puts back exactly what this refund took off.
          this.refundedMoves.set(move, {
            move: edit.moveCharged,
            mistake: edit.mistakeCharged,
          });
        }
        if (edit.moveCharged) {
          this.runStats.moves = Math.max(0, this.runStats.moves - 1);
          edit.moveCharged = false;
        }
        if (edit.mistakeCharged) {
          this.runStats.mistakes = Math.max(0, this.runStats.mistakes - 1);
          edit.mistakeCharged = false;
        }
        break;
      }
    }
    this.pruneRecentEdits(now);
  }

  /** Give all marks in one slide the full quick-correction time from the lift. */
  private refreshGestureEdits(gesture: MultiSelectGesture): void {
    const now = performance.now();
    this.pruneRecentEdits(now);
    for (const index of gesture.changed) {
      for (let i = this.recentEdits.length - 1; i >= 0; i -= 1) {
        const edit = this.recentEdits[i];
        if (edit?.active && edit.index === index) {
          edit.at = now;
          break;
        }
      }
    }
  }

  private pruneRecentEdits(now: number): void {
    const cutoff = now - QUICK_CORRECTION_MS;
    this.recentEdits = this.recentEdits.filter((edit) => edit.active && edit.at >= cutoff);
  }

  private persistPendingShuffle(): boolean {
    const pending = this.pendingShufflePuzzle;
    if (!pending) return false;
    saveGame(
      pending,
      new Array<CellState>(pending.width * pending.height).fill(CELL_UNKNOWN),
    );
    return true;
  }

  private ensureSolveTimerStarted(): void {
    if (this.solveTimerStarted || !this.timerTracked || !this.game || this.locked) return;
    this.solveTimerStarted = true;
    this.startSolveClock();
    this.renderSolveTimer();
  }

  private startSolveClock(): void {
    if (
      !this.solveTimerStarted ||
      !this.timerTracked ||
      this.solveClockStartedAt !== null ||
      !this.game ||
      this.locked ||
      document.visibilityState === 'hidden'
    ) {
      return;
    }
    this.solveClockStartedAt = performance.now();
  }

  private pauseSolveClock(): void {
    if (this.solveClockStartedAt === null) return;
    this.solveTimeMs += performance.now() - this.solveClockStartedAt;
    this.solveClockStartedAt = null;
  }

  private currentSolveElapsedMs(): number {
    const running =
      this.solveClockStartedAt === null ? 0 : performance.now() - this.solveClockStartedAt;
    return Math.max(0, this.solveTimeMs + running);
  }

  private finishSolveTimer(): number {
    this.pauseSolveClock();
    this.solveTimerStarted = true;
    this.finalTimeMs = Math.max(1, Math.round(this.solveTimeMs));
    this.renderSolveTimer();
    return this.finalTimeMs;
  }

  private resetSolveTimer(): void {
    this.pauseSolveClock();
    this.solveTimeMs = 0;
    this.solveClockStartedAt = null;
    this.solveTimerStarted = false;
    this.finalTimeMs = 0;
    this.renderSolveTimer();
  }

  private renderSolveTimer(): void {
    // Hide the timer while you solve when asked; the win sheet still shows the final time.
    const finished = this.locked && this.winShown;
    this.gameTimer.hidden =
      !this.settings.highScores ||
      !this.solveTimerStarted ||
      !this.timerTracked ||
      (this.settings.hideTimer && !finished);
    if (this.gameTimer.hidden) {
      this.gameTimerValue.textContent = '0:00';
      this.gameTimer.setAttribute(
        'aria-label',
        this.timerTracked ? 'Solve time' : 'Solve time unavailable',
      );
      return;
    }
    const elapsed =
      this.locked && this.winShown ? this.finalTimeMs : this.currentSolveElapsedMs();
    const value = formatScoreTime(elapsed, false);
    if (this.gameTimerValue.textContent !== value) {
      this.gameTimerValue.textContent = value;
    }
    this.gameTimer.setAttribute('aria-label', `Solve time ${value}`);
  }

  /** Totals for this device, and a calendar of the daily mosaics you have finished. */
  private openStats(): void {
    if (!this.settings.statsEnabled) return;
    this.renderStats();
    this.openDialog(this.statsDialog, '#stats-title');
  }

  private renderStats(): void {
    const gallery = loadGallery();
    const days = loadDailyDays();
    const scores = loadScores();
    const streak = dailyStreak(days);
    const best = scores.length
      ? Math.min(...scores.map((entry) => entry.timeMs))
      : 0;
    const tiles = [
      { value: String(gallery.length), label: `finished ${plural(gallery.length, 'mosaic', 'mosaics')}` },
      { value: String(days.length), label: `daily ${plural(days.length, 'mosaic', 'mosaics')} solved` },
      { value: String(streak.current), label: 'day streak now' },
      { value: String(streak.best), label: 'best streak' },
    ];
    if (best > 0) tiles.push({ value: formatScoreTime(best, false), label: 'fastest solve' });
    this.statsSummary.replaceChildren(
      ...tiles.map((tile) => {
        const box = document.createElement('div');
        box.className = 'stats-tile';
        const value = document.createElement('span');
        value.className = 'stats-tile-value';
        value.textContent = tile.value;
        const label = document.createElement('span');
        label.className = 'stats-tile-label';
        label.textContent = tile.label;
        box.append(value, label);
        return box;
      }),
    );

    // Five weeks of days, Monday first, ending today in UTC like the daily mosaic.
    const today = new Date();
    const start = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
    );
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7) - 28);
    const done = new Set(days);
    const todayKey = dailyCompleteKey(today);
    const cells: HTMLElement[] = [];
    for (const name of ['M', 'T', 'W', 'T', 'F', 'S', 'S']) {
      const head = document.createElement('span');
      head.className = 'streak-weekday';
      head.textContent = name;
      head.setAttribute('aria-hidden', 'true');
      cells.push(head);
    }
    for (let index = 0; index < 35; index += 1) {
      const day = new Date(start);
      day.setUTCDate(start.getUTCDate() + index);
      const key = dailyCompleteKey(day);
      const cell = document.createElement('span');
      cell.className = 'streak-day';
      cell.classList.toggle('is-done', done.has(key));
      cell.classList.toggle('is-today', key === todayKey);
      cell.classList.toggle('is-future', key > todayKey);
      cell.textContent = String(day.getUTCDate());
      cell.title = `${key}${done.has(key) ? ': daily mosaic done' : ''}`;
      cell.setAttribute('aria-hidden', 'true');
      cells.push(cell);
    }
    this.statsCalendar.replaceChildren(...cells);
    this.statsCalendar.setAttribute(
      'aria-label',
      `Daily streak calendar for the last five weeks. ${days.length} daily ${plural(days.length, 'mosaic', 'mosaics')} solved. Current streak ${streak.current} ${plural(streak.current, 'day', 'days')}. Best streak ${streak.best}.`,
    );
    this.statsStreakNote.textContent =
      streak.current > 0
        ? `${streak.current} ${plural(streak.current, 'day', 'days')} in a row. Longest streak: ${streak.best}.`
        : 'No streak yet. Finish the daily mosaic to start one.';
  }

  private openScores(): void {
    if (!this.settings.highScores) return;
    this.renderScores();
    this.openDialog(this.scoresDialog, '#scores-title');
  }

  private resetScorePanel(): void {
    this.pendingScore = null;
    this.scoreSaved = false;
    this.scoreRunButton.hidden = true;
    this.winTime.textContent = '—';
    this.scoreForm.hidden = true;
    this.scoreName.value = '';
    this.scoreName.disabled = false;
    this.scoreName.removeAttribute('aria-invalid');
    this.scoreSaveButton.disabled = false;
    this.scoreStatus.textContent = '';
    this.winScoreNote.textContent = '';
    this.winScoreNote.hidden = true;
  }

  private setWinDetail(puzzle: Puzzle): void {
    this.updateWinActions(puzzle);
    const clueCount = puzzle.clues.filter((clue) => clue >= 0).length;
    const name = puzzle.daily
      ? `Daily mosaic · ${puzzle.daily}`
      : this.boardName(puzzle);
    const parts = [
      name,
      `${puzzle.width} × ${puzzle.height}`,
      `${clueCount} ${plural(clueCount, 'clue', 'clues')}`,
    ];
    if (this.settings.ratingEnabled) {
      const logic = ratePlayerLogic(puzzle, {
        timeMs: this.finalTimeMs,
        timed: this.timerTracked,
        mistakes: this.runStats.mistakes,
        moves: this.runStats.moves,
        hintsUsed: this.hintsUsed,
        checksUsed: this.runStats.checksUsed,
        tracked: this.statsTracked,
      });
      parts.push(`Logic ${logic.score}/10`);
    }
    this.winDetail.textContent = parts.join(' · ');
  }

  private updateWinActions(puzzle: Puzzle): void {
    const daily = Boolean(puzzle.daily);
    this.playAgainButton.textContent = daily ? 'Play daily again' : 'Play Again';
    this.winNewGameButton.textContent = daily ? 'New game' : 'New Game';
    this.winChooseLayoutButton.hidden = !daily;
  }

  private prepareScorePanel(puzzle: Puzzle, timeMs: number): void {
    const board: ScoreBoard = {
      difficulty: puzzle.difficulty,
      width: puzzle.width,
      height: puzzle.height,
      clueCount: puzzle.clues.filter((clue) => clue >= 0).length,
    };
    this.pendingScore = board;
    this.finalTimeMs = timeMs;
    this.winTime.textContent = formatScoreTime(timeMs);
    this.setWinDetail(puzzle);

    const scores = loadScores();
    const qualifies = qualifiesForBoard(scores, board, timeMs);
    this.scoreForm.hidden = !qualifies;
    this.scoreName.disabled = false;
    this.scoreSaveButton.disabled = false;
    this.scoreName.removeAttribute('aria-invalid');
    this.scoreStatus.textContent = '';
    this.scoreName.value = qualifies ? loadHandle() : '';
    this.winScoreNote.hidden = qualifies;
    this.winScoreNote.textContent = qualifies
      ? ''
      : 'This time is outside the top 10 for this board. Only the fastest runs take a place.';
    this.updateScoreRunButton();
  }

  private saveWinScore(): void {
    if (!this.settings.highScores) return;
    const board = this.pendingScore;
    if (!board || this.scoreSaved) return;
    const name = cleanHandle(this.scoreName.value);
    if (!name) {
      this.scoreName.setAttribute('aria-invalid', 'true');
      this.scoreStatus.textContent = 'Enter a name or handle to save your score.';
      this.scoreName.focus();
      return;
    }

    const scores = loadScores();
    if (!qualifiesForBoard(scores, board, this.finalTimeMs)) {
      this.scoreForm.hidden = true;
      this.winScoreNote.hidden = false;
      this.winScoreNote.textContent =
        'This time is outside the top 10 for this board. Only the fastest runs take a place.';
      this.updateScoreRunButton();
      this.announce('This time did not reach the top 10.');
      return;
    }

    this.scoreName.removeAttribute('aria-invalid');
    const next = addScore(scores, {
      ...board,
      name,
      timeMs: this.finalTimeMs,
    });
    if (!saveScores(next)) {
      this.scoreStatus.textContent =
        'Could not save the score. Check that this browser allows storage, then try again.';
      this.announce('The score could not be saved.');
      return;
    }
    saveHandle(name);
    this.scoreSaved = true;
    this.scoreName.value = name;
    this.scoreName.disabled = true;
    this.scoreSaveButton.disabled = true;
    this.scoreStatus.textContent = 'Score saved on this device.';
    this.persist();
    this.updateScoreRunButton();
    this.announce(`Score saved for ${name}.`);
  }

  private renderScores(): void {
    const groups = scoreGroups(loadScores());
    this.scoresContent.replaceChildren();
    this.scoresEmpty.hidden = groups.length > 0;

    for (const group of groups) {
      const section = document.createElement('section');
      section.className = 'score-group';
      const heading = document.createElement('h3');
      heading.textContent = group.label;
      const list = document.createElement('ol');
      list.className = 'score-list';
      list.setAttribute('aria-label', `Fastest times for ${group.label}`);
      this.renderScoreRows(list, group.entries);
      section.append(heading, list);
      this.scoresContent.append(section);
    }
  }

  private renderScoreRows(list: HTMLOListElement, entries: ScoreEntry[]): void {
    const fragment = document.createDocumentFragment();
    entries.forEach((entry, index) => {
      const item = document.createElement('li');
      item.className = 'score-item';
      const rank = document.createElement('span');
      rank.className = 'score-rank';
      rank.textContent = `${index + 1}.`;
      rank.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span');
      name.className = 'score-name';
      name.textContent = entry.name;
      const time = document.createElement('span');
      time.className = 'score-time';
      time.textContent = formatScoreTime(entry.timeMs);
      item.append(rank, name, time);
      fragment.append(item);
    });
    list.replaceChildren(fragment);
  }

  private announce(message: string): void {
    window.clearTimeout(this.announceTimer);
    this.liveRegion.textContent = '';
    this.announceTimer = window.setTimeout(() => {
      this.liveRegion.textContent = message;
    }, 30);
  }

  private onBoardKey(event: KeyboardEvent): void {
    if (!this.game) return;
    const target = event.target;
    if (!(target instanceof Element) || !target.closest('.cell')) return;
    const width = this.game.puzzle.width;
    const height = this.game.puzzle.height;
    const index = this.activeIndex;
    const x = index % width;
    const y = Math.floor(index / width);
    let next: number | null = null;

    switch (event.key) {
      case 'ArrowLeft':
        if (x > 0) next = index - 1;
        break;
      case 'ArrowRight':
        if (x < width - 1) next = index + 1;
        break;
      case 'ArrowUp':
        if (y > 0) next = index - width;
        break;
      case 'ArrowDown':
        if (y < height - 1) next = index + width;
        break;
      case 'Home':
        next = event.ctrlKey || event.metaKey ? 0 : index - x;
        break;
      case 'End':
        next =
          event.ctrlKey || event.metaKey ? width * height - 1 : index - x + width - 1;
        break;
      default:
        break;
    }

    if (event.key === 'Escape' && this.selection.size > 0) {
      event.preventDefault();
      this.clearSelection();
      this.announce('Selection cleared.');
      return;
    }

    if (next !== null) {
      event.preventDefault();
      if (event.shiftKey && this.settings.keyboardSelection) this.extendSelection(next);
      else {
        this.clearSelection();
        this.focusCell(next);
        // A mark key is still held: paint the new square too, like a drag.
        const paint = this.keyPaint;
        if (paint && !this.locked) this.applyCell(next, paint.target);
      }
      return;
    }

    if (this.locked) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const key = event.key.toLowerCase();
    if (key === 'b') {
      event.preventDefault();
      if (!event.repeat) this.bookmarkAction(event.shiftKey ? 'replace' : 'press');
      return;
    }

    // Each mark key: its result for one square, or its action for a selected block.
    let mark: CellState | null = null;
    let blockAction: TapAction | null = null;
    const current = this.game.cellAt(index);
    if (event.key === 'Enter' || event.key === ' ') {
      mark = desiredStateForTap(current, this.settings.tapAction);
      blockAction = this.settings.tapAction === 'natural' ? 'fill' : this.settings.tapAction;
    } else if (key === 'x') {
      mark = desiredStateForHold(current, this.settings.tapAction);
      blockAction = 'clear';
    } else if (key === 'f') {
      mark = CELL_FILLED;
      blockAction = 'fill';
    } else if (key === 'c') {
      mark = CELL_CLEAR;
      blockAction = 'clear';
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      mark = CELL_UNKNOWN;
      blockAction = 'erase';
    }
    if (mark === null || blockAction === null) return;
    event.preventDefault();
    if (event.repeat) return;
    if (this.selection.size > 0) {
      this.applySelectionAction(blockAction);
      return;
    }
    // Hold the key and press arrows to paint the same mark, as one undo step.
    this.finishKeyPaint();
    this.game.beginBatch();
    this.keyPaint = { key: event.key.toLowerCase(), target: mark };
    this.applyCell(index, mark);
  }

  private onBoardKeyUp(event: KeyboardEvent): void {
    if (this.keyPaint && event.key.toLowerCase() === this.keyPaint.key) this.finishKeyPaint();
  }

  /** Close a held-key paint stroke into one undo step. */
  private finishKeyPaint(): void {
    if (!this.keyPaint) return;
    this.keyPaint = null;
    if (this.game?.endBatch()) {
      this.updateUndoRedo();
      this.persist();
    }
  }

  private onDocumentKey(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.hasOpenDialog() || this.isTextEntry(event.target)) {
      return;
    }
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
    } else if (key === 'y') {
      event.preventDefault();
      this.redo();
    }
  }

  private hasOpenDialog(): boolean {
    return document.querySelector('dialog[open]') !== null;
  }

  private isTextEntry(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable) return true;
    return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';
  }

  private onZoomPointerDown(event: PointerEvent): void {
    if (!this.touchScreen || event.pointerType !== 'touch' || !this.game) return;
    if (this.touchPoints.has(event.pointerId)) return;
    this.touchPoints.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.touchPoints.size === 2) {
      this.cancelPendingBoardPress();
      this.finishMultiSelect();
    }
    if (this.touchPoints.size !== 2 || this.pinchGesture) return;

    const entries = Array.from(this.touchPoints.entries());
    const first = entries[0];
    const second = entries[1];
    if (!first || !second) return;
    const board = this.board.getBoundingClientRect();
    const midpointX = (first[1].x + second[1].x) / 2;
    const midpointY = (first[1].y + second[1].y) / 2;
    this.pinchGesture = {
      ids: [first[0], second[0]],
      startDistance: Math.max(
        1,
        Math.hypot(second[1].x - first[1].x, second[1].y - first[1].y),
      ),
      startZoom: this.zoom,
      anchorX:
        board.width > 0 ? clamp((midpointX - board.left) / board.width, 0, 1) : 0.5,
      anchorY:
        board.height > 0 ? clamp((midpointY - board.top) / board.height, 0, 1) : 0.5,
      startMidX: midpointX,
      startMidY: midpointY,
      moved: false,
    };
    this.suppressBoardTapUntil = Number.POSITIVE_INFINITY;
    for (const id of this.pinchGesture.ids) {
      try {
        this.viewport.setPointerCapture(id);
      } catch {
        // A pointer can end before capture in rare cases.
      }
    }
    event.preventDefault();
  }

  private onZoomPointerMove(event: PointerEvent): void {
    if (!this.touchPoints.has(event.pointerId)) return;
    this.touchPoints.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const pinch = this.pinchGesture;
    if (!pinch || !pinch.ids.includes(event.pointerId)) return;
    const points = this.currentPinchPoints(pinch);
    if (!points) return;
    const distance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
    if (!pinch.moved) {
      // Fingers spreading or closing zoom; fingers sliding together pan.
      const slide = Math.hypot(
        (points[0].x + points[1].x) / 2 - pinch.startMidX,
        (points[0].y + points[1].y) / 2 - pinch.startMidY,
      );
      if (Math.abs(distance - pinch.startDistance) < 4 && slide < 4) return;
      pinch.moved = true;
      this.suppressBoardTapUntil = Number.POSITIVE_INFINITY;
    }
    event.preventDefault();
    if (this.pinchFrame) return;
    this.pinchFrame = requestAnimationFrame(() => {
      this.pinchFrame = 0;
      this.applyPinchZoom();
    });
  }

  private onZoomPointerUp(event: PointerEvent): void {
    if (!this.touchPoints.has(event.pointerId)) return;
    if (this.pinchGesture?.ids.includes(event.pointerId)) {
      this.finishPinchGesture(true);
    }
    this.touchPoints.delete(event.pointerId);
  }

  private onZoomPointerCancel(event: PointerEvent): void {
    if (!this.touchPoints.has(event.pointerId)) return;
    const wasPinching = this.pinchGesture?.ids.includes(event.pointerId) ?? false;
    if (wasPinching) {
      this.cancelPinchGesture();
    } else {
      this.touchPoints.clear();
    }
  }

  private currentPinchPoints(pinch: PinchGesture): [TouchPoint, TouchPoint] | null {
    const first = this.touchPoints.get(pinch.ids[0]);
    const second = this.touchPoints.get(pinch.ids[1]);
    return first && second ? [first, second] : null;
  }

  private applyPinchZoom(): void {
    const pinch = this.pinchGesture;
    if (!pinch?.moved) return;
    const points = this.currentPinchPoints(pinch);
    if (!points) return;
    const distance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
    const next = Math.round(
      clamp(pinch.startZoom * (distance / pinch.startDistance), 1, 2.5) * 100,
    ) / 100;
    // Even at the same zoom, keeping the board point under the fingers pans it.
    this.setZoomValue(next, {
      focusX: (points[0].x + points[1].x) / 2,
      focusY: (points[0].y + points[1].y) / 2,
      fractionX: pinch.anchorX,
      fractionY: pinch.anchorY,
    });
  }

  private finishPinchGesture(applyFinal: boolean): void {
    const pinch = this.pinchGesture;
    if (!pinch) return;
    if (this.pinchFrame) {
      cancelAnimationFrame(this.pinchFrame);
      this.pinchFrame = 0;
    }
    if (applyFinal) this.applyPinchZoom();
    this.pinchGesture = null;
    this.updateZoomButtons();
    this.suppressBoardTapUntil = performance.now() + 450;
    if (pinch.moved) this.announce(`Zoom ${Math.round(this.zoom * 100)} percent.`);
  }

  private cancelPinchGesture(): void {
    if (!this.pinchGesture) return;
    if (this.pinchFrame) {
      cancelAnimationFrame(this.pinchFrame);
      this.pinchFrame = 0;
    }
    this.pinchGesture = null;
    this.touchPoints.clear();
    this.updateZoomButtons();
    this.suppressBoardTapUntil = performance.now() + 450;
  }

  private resetPinchGesture(): void {
    if (this.pinchFrame) {
      cancelAnimationFrame(this.pinchFrame);
      this.pinchFrame = 0;
    }
    for (const id of this.touchPoints.keys()) {
      try {
        if (this.viewport.hasPointerCapture(id)) this.viewport.releasePointerCapture(id);
      } catch {
        // The pointer may already be gone.
      }
    }
    this.touchPoints.clear();
    this.pinchGesture = null;
    this.suppressBoardTapUntil = 0;
    this.updateZoomButtons();
  }

  private setZoomValue(
    nextZoom: number,
    anchor?: { focusX: number; focusY: number; fractionX: number; fractionY: number },
  ): void {
    if (!this.game) return;
    this.zoom = Math.round(clamp(nextZoom, 1, 2.5) * 100) / 100;
    this.updateBoardSize();
    if (anchor) {
      const resized = this.board.getBoundingClientRect();
      const desiredLeft = anchor.focusX - anchor.fractionX * resized.width;
      const desiredTop = anchor.focusY - anchor.fractionY * resized.height;
      this.viewport.scrollLeft += resized.left - desiredLeft;
      this.viewport.scrollTop += resized.top - desiredTop;
    }
  }

  private setZoom(delta: number): void {
    if (!this.game) return;
    this.setZoomValue(this.zoom + delta);
    this.updateZoomButtons();
    this.announce(`Zoom ${Math.round(this.zoom * 100)} percent.`);
    this.focusCell(this.activeIndex);
  }

  private resetZoom(): void {
    if (!this.game) return;
    this.setZoomValue(1);
    this.updateZoomButtons();
    this.announce('Zoom reset.');
    this.focusCell(this.activeIndex);
  }

  private updateZoomButtons(): void {
    const hasGame = this.game !== null;
    this.zoomOutButton.disabled = !hasGame || this.zoom <= 1.001;
    this.zoomInButton.disabled = !hasGame || this.zoom >= 2.499;
    this.zoomResetButton.disabled = !hasGame || Math.abs(this.zoom - 1) < 0.001;
  }

  private updateBoardSize(): void {
    const game = this.game;
    if (!game) return;
    const width = game.puzzle.width;
    const height = game.puzzle.height;
    // The board viewport takes all the height the page leaves (see .board-viewport
    // in styles.css), so the board grows to fill it on any screen. Measure the
    // viewport's inside edge, then let the board use all of it; the board's own
    // padding and gaps are one gap on each outer edge plus one between squares.
    const viewportStyle = window.getComputedStyle(this.viewport);
    const padX =
      Number.parseFloat(viewportStyle.paddingLeft) +
      Number.parseFloat(viewportStyle.paddingRight);
    const padY =
      Number.parseFloat(viewportStyle.paddingTop) +
      Number.parseFloat(viewportStyle.paddingBottom);
    const availableWidth = Math.max(160, (this.viewport.clientWidth || 320) - padX);
    const availableHeight = Math.max(160, (this.viewport.clientHeight || 320) - padY);
    const gap = 2;
    const fitted = Math.floor(
      Math.min(
        (availableWidth - gap * (width + 1)) / width,
        (availableHeight - gap * (height + 1)) / height,
      ),
    );
    const base = clamp(fitted, 24, 128);
    const cell = Math.round(base * this.zoom);
    this.board.style.setProperty('--cell', `${cell}px`);
    this.board.style.setProperty('--cell-gap', `${gap}px`);
  }

  private openThemeEditor(): void {
    if (this.settings.holidayTheme) return;
    this.themeOrigin = cloneTheme(this.settings.theme);
    this.themeDraft = cloneTheme(this.settings.theme);
    this.colorBlindSelect.value = 'none';
    this.themePreview.style.filter = '';
    this.renderThemeEditor();
    this.openDialog(this.themeDialog, '#theme-title');
  }

  private renderThemeEditor(): void {
    for (const field of COLOR_FIELDS) this.syncColorField(field);
    for (const radio of this.numberModeRadios) {
      radio.checked = radio.value === this.themeDraft.numberMode;
    }
    this.customNumberRow.hidden = this.themeDraft.numberMode !== 'custom';
    this.renderThemePreview();
    this.renderContrast();
  }

  private syncColorField(field: ColorField): void {
    const value =
      field === 'numberColor' ? this.themeDraft.numberColor : this.themeDraft[field];
    for (const input of this.themeDialog.querySelectorAll<HTMLInputElement>(
      `input[data-color-field="${field}"]`,
    )) {
      if (input.type === 'color') {
        input.value = value;
      } else if (document.activeElement !== input) {
        input.value = value;
        input.removeAttribute('aria-invalid');
      }
    }
  }

  private setDraftColor(field: ColorField, value: string): boolean {
    const normalized = normalizeHex(value);
    if (!normalized) return false;
    if (field === 'numberColor') this.themeDraft.numberColor = normalized;
    else this.themeDraft[field] = normalized;
    return true;
  }

  private onThemeInput(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const field = input.dataset.colorField as ColorField | undefined;
    if (!field) return;

    if (input.type === 'color') {
      this.setDraftColor(field, input.value);
      this.syncColorField(field);
      this.refreshThemeLive();
      return;
    }

    if (normalizeHex(input.value)) {
      this.setDraftColor(field, input.value);
      input.removeAttribute('aria-invalid');
      this.syncColorField(field);
      this.refreshThemeLive();
    } else {
      input.setAttribute('aria-invalid', 'true');
    }
  }

  private onThemeChange(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;

    if (input.type === 'radio' && input.name === 'number-mode') {
      this.themeDraft.numberMode = input.value === 'custom' ? 'custom' : 'auto';
      this.customNumberRow.hidden = this.themeDraft.numberMode !== 'custom';
      this.refreshThemeLive();
      return;
    }

    const field = input.dataset.colorField as ColorField | undefined;
    if (field && input.type === 'text' && !normalizeHex(input.value)) {
      this.syncColorField(field);
    }
  }

  private refreshThemeLive(): void {
    this.renderThemePreview();
    this.renderContrast();
  }

  private renderThemePreview(): void {
    const variables = themeVariables(this.themeDraft);
    for (const [name, value] of Object.entries(variables)) {
      this.themePreview.style.setProperty(name, value);
    }

    const pattern = [
      [1, 1, 0, 0, 0],
      [1, 1, 0, 0, 0],
      [0, 0, 2, 0, 0],
      [0, 0, 0, 1, 0],
      [0, 0, 0, 0, 1],
    ];
    const clues: Record<string, number> = {
      '0,0': 3,
      '1,1': 5,
      '2,2': 2,
      '3,3': 4,
      '4,4': 1,
      '0,4': 0,
      '4,0': 2,
    };

    const wrap = document.createElement('div');
    wrap.className = 'preview-wrap';
    const board = document.createElement('div');
    board.className = 'preview-board';

    for (let y = 0; y < 5; y += 1) {
      const row = document.createElement('div');
      row.className = 'preview-row';
      for (let x = 0; x < 5; x += 1) {
        const state = pattern[y]?.[x] ?? 0;
        const cell = document.createElement('span');
        cell.className = 'preview-cell';
        if (state === 1) cell.classList.add('is-filled');
        if (state === 2) cell.classList.add('is-clear');
        const clue = clues[`${y},${x}`];
        if (clue !== undefined) {
          const number = document.createElement('span');
          number.className = 'preview-clue';
          number.textContent = String(clue);
          cell.append(number);
        }
        row.append(cell);
      }
      board.append(row);
    }

    const chip = document.createElement('span');
    chip.className = 'preview-chip';
    chip.textContent = 'Fill';
    wrap.append(board, chip);
    this.themePreview.replaceChildren(wrap);
  }

  private renderContrast(): void {
    const checks = checkTheme(this.themeDraft);
    this.contrastList.innerHTML = checks
      .map((check) => {
        const badge = check.pass
          ? `<span class="contrast-badge pass">${iconSvg('check')}Clear</span>`
          : `<span class="contrast-badge fail">${iconSvg('close')}Not clear</span>`;
        return `
          <li class="contrast-item ${check.pass ? 'is-clear' : 'is-not-clear'}">
            <span class="contrast-swatches" aria-hidden="true">
              <span style="background:${check.foreground}"></span>
              <span style="background:${check.background}"></span>
            </span>
            <span class="contrast-copy">
              <span class="contrast-label">${check.label}</span>
              <span class="contrast-ratio">${formatRatio(check.ratio)} · needs ${check.required}:1</span>
            </span>
            ${badge}
          </li>
        `;
      })
      .join('');

    const failing = checks.filter((check) => check.essential && !check.pass).length;
    this.themeError.textContent =
      failing === 0
        ? 'All color pairs are Clear.'
        : `${failing} ${plural(failing, 'color pair needs', 'color pairs need')} attention. Use Auto-fix or adjust the colors.`;
    this.themeError.dataset.state = failing === 0 ? 'pass' : 'fail';
    this.themeSaveButton.disabled = failing > 0;
  }

  private applyColorBlindPreview(): void {
    const filters: Record<string, string> = {
      none: '',
      protanopia: 'url(#cb-protanopia)',
      deuteranopia: 'url(#cb-deuteranopia)',
      tritanopia: 'url(#cb-tritanopia)',
    };
    this.themePreview.style.filter = filters[this.colorBlindSelect.value] ?? '';
  }

  private autoFixColors(): void {
    this.themeDraft = autoFixTheme(this.themeDraft);
    this.renderThemeEditor();
    this.announce('Colors adjusted for contrast.');
  }

  private resetColors(): void {
    this.themeDraft = cloneTheme(this.themeOrigin);
    this.renderThemeEditor();
    this.announce('Colors reset to the saved theme.');
  }

  private saveTheme(): void {
    const normalized = normalizeTheme(this.themeDraft);
    if (!themeIsAccessible(normalized)) {
      this.renderContrast();
      this.announce('This theme still has a low-contrast pair.');
      return;
    }
    this.settings.theme = cloneTheme(normalized);
    this.settings.themePreset = themePresetId(normalized);
    saveSettings(this.settings);
    this.applyThemePreference();
    this.syncPresetStrip();
    this.themeOrigin = cloneTheme(normalized);
    this.themeDialog.close();
    this.announce('Theme saved.');
  }

  private setupAudioUnlock(): void {
    const unlock = () => {
      this.audio.unlock();
      this.musicPlayer.unlock();
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
    };
    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('keydown', unlock);
    document.addEventListener('pointerdown', () => this.musicPlayer.retryIfBlocked(), {
      passive: true,
    });
    document.addEventListener('keydown', () => this.musicPlayer.retryIfBlocked());
  }

  private get isIos(): boolean {
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }

  private get isStandalone(): boolean {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  }

  private updateInstallUI(): void {
    if (this.isStandalone) {
      this.installStatus.textContent = 'Installed. This app works offline.';
      this.installHelp.textContent = 'Open Mosaic Plus from your home screen or app list.';
      this.installButton.hidden = true;
      return;
    }

    this.installStatus.textContent = this.offlineUnavailable
      ? 'Offline saving is not available in this browser.'
      : this.offlineReady
        ? 'Saved for offline play.'
        : 'Keep this page open while it saves for offline play.';

    if (this.isIos) {
      this.installHelp.textContent =
        'On iPhone or iPad, open this page in Safari. Tap Share, then Add to Home Screen.';
      this.installButton.hidden = true;
      return;
    }

    this.installHelp.textContent =
      'On Android, use Chrome and choose Install app or Add to Home screen. On a computer, use Chrome or Edge and choose Install app. On a Mac, Safari 17 or later can use File > Add to Dock. In other browsers, keep this page bookmarked; it works offline after the first visit.';
    this.installButton.hidden = !this.installPrompt;
  }

  markOfflineUnavailable(): void {
    this.offlineUnavailable = true;
    this.updateInstallUI();
  }

  private setupInstallPrompt(): void {
    this.updateInstallUI();

    if (!('serviceWorker' in navigator)) {
      this.markOfflineUnavailable();
      return;
    }

    navigator.serviceWorker.ready
      .then(() => {
        this.offlineReady = true;
        this.offlineUnavailable = false;
        this.updateInstallUI();
      })
      .catch(() => {
        this.markOfflineUnavailable();
      });

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.installPrompt = event as unknown as BeforeInstallPromptEvent;
      this.updateInstallUI();
    });

    this.installButton.addEventListener('click', async () => {
      const prompt = this.installPrompt;
      if (!prompt) return;
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') this.announce('Mosaic Plus is installing.');
      this.installPrompt = null;
      this.updateInstallUI();
    });

    window.addEventListener('appinstalled', () => {
      this.installPrompt = null;
      this.updateInstallUI();
      this.announce('Mosaic Plus is installed.');
    });
  }

  private setupUpdateCheck(): void {
    const current = { version: APP_VERSION, builtAt: APP_BUILT_AT };
    this.showUpdateNotice(`You have ${versionLabel(current)}.`, 'idle');

    this.updateCheckButton.addEventListener('click', async () => {
      this.updateCheckButton.disabled = true;
      this.showUpdateNotice('Checking for updates…', 'idle');
      const result = await checkForUpdate();
      const notice = updateNotice(result, current);
      this.showUpdateNotice(notice.text, notice.state);

      if (result.status !== 'available') {
        this.updateCheckButton.disabled = false;
        return;
      }

      // Save the board first; the reload brings it back.
      this.persist();
      await installUpdate();
    });
  }

  private showUpdateNotice(
    text: string,
    state: 'idle' | 'latest' | 'downloading',
  ): void {
    this.updateCheckStatus.textContent = text;
    if (state === 'idle') delete this.updateCheckStatus.dataset.state;
    else this.updateCheckStatus.dataset.state = state;
  }
}
