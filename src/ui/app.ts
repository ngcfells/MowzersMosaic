import { AudioEngine } from '../audio/engine';
import { clamp } from '../math';
import { plural } from '../game/text';
import { boardTitle, difficultyTitle } from '../game/board-title';
import {
  DEFAULT_MUSIC_TRACK_ID,
  MUSIC_TRACKS,
  canPlayTrack,
  findMusicTrack,
  holidayTrackIds,
  isHolidayTrack,
  musicQueue,
  normalizeMusicFormat,
  pickRandomTrack,
  type MusicTrack,
} from '../audio/music';
import { soundAfterPress, soundWords } from '../audio/sound-steps';
import { MusicPlayer, type MusicPlayerState } from '../audio/music-player';
import { oneOf } from '../game/guards';
import {
  DEFAULT_GALLERY_LIMIT,
  GALLERY_LIMITS,
  type GalleryEntry,
} from '../game/gallery';
import { backupName, makeBackup, putSaved, readBackup, type Backup } from '../game/backup';
import { addMosaic, clearMosaics, countMosaics, readMosaics, replaceMosaics } from '../game/mosaic-store';
import { correctionStep, findHintChoices, hintKey, pickHint, type HintText } from '../game/hint';
import { dailyLabel, dailySeed, readSharedPuzzle, shareUrl } from '../game/share';
import {
  dailyCompleteKey,
  dailyStreak,
  isDailyComplete,
  loadDailyDays,
  markDailyComplete,
} from '../game/daily';
import { DAILY_BOARD } from '../game/daily-frozen';
import { dateFromDayLabel, isHolidaySeason } from '../game/dates';
import {
  startPuzzleWorker,
  type PuzzleRequest,
  type WorkerReply,
} from '../game/worker-protocol';
import { randomSeed } from '../game/random';
import {
  PUZZLE_PACKS,
  holidayPacks,
  shownPacks,
  buildPackPuzzle,
  findPack,
  findPicture,
  nextUnsolved,
  pictureNumber,
  type PackPicture,
  type PuzzlePack,
} from '../game/packs';
import {
  clearPackProgress,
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
  finishUpdate,
  installUpdate,
  updateNotice,
  versionLabel,
} from './updates';
import {
  DIFFICULTY_PRESETS,
  clampCustomSize,
  difficultyName,
  presetIdForSize,
  type DifficultyId,
  type Puzzle,
} from '../game/types';
import {
  DEFAULT_TAF_LEVEL,
  TAF_LEVELS,
  TAF_LEVEL_BLURBS,
  TAF_LEVEL_NAMES,
  betterSize,
  isTafLevel,
  type TafLevel,
} from '../game/taf-levels';
import { boardSeed, parseNamedSeed } from '../game/named-seeds';
import { formatSeed, parseSeedText } from '../game/seeds';
import { planCatArms, planSneakyPaw, showSmack } from './cat-arm';
import { ScreenWake } from './wake-lock';
import { type SceneStage, LARGE_COLUMNS, fadeSmokeScreen, onLayer, sceneScale, whenSheetOpens } from './scenes';
import { boardGameFits } from './board-games';
import { type SceneKind, isSceneKind, planScene } from './scene-list';
import { byId } from './dom';
import { Watcher, type BackWatcher } from './back-button';
import { Tour } from './tour';
import { Tutorial, type WayOn } from './tutorial';
import { BoardZoom } from './board-zoom';
import { ThemeEditor } from './theme-editor';
import { rememberBottomRoom } from './bottom-room';
import { TOUR_PICTURE, createAnimationTour, type AnimationTour, type TourStop, type TourWait } from './animation-tour';
import { DeveloperView, developerRemembered } from './developer-view';
import { planCatParade, playCatParade } from './cat-parade';
import { playWinEffect, type CelebrationContext, type PlayableWinEffect } from './celebrations';
import { DAY_WIN, FINALE_MS, OPENING_MS, finaleAfter, playBoardWave, setDayShow, showOf } from './win-show';
import { CAT_FACES, MOWZER, allowOnlyCat, castAnimation, catHeadSvg, endCast } from './pets';
import { boardBefore, catSteps, paceFor, playCat, playerSteps } from './cat-play';
import { catRoom, readCatPin } from './sheet-cat';
import { pickWinGreeting, winDescription, type WinGreeting } from './win-greeting';
import { VariantPicker, type ShuffleVariant } from './variants';
import { SNICKER_CHANCE } from './cat-scenes';
import type { SoundCue, VoiceCue } from '../audio/engine';
import { playLeafGust, planLeafGust } from './leaf-gust';
import { playFishTank, planFishTank } from './fish-tank';
import { hydrateIcons, setIcon } from './icons';
import { fillQuietCats, pawStepsSvg } from './quiet-cats';
import { checkFaceSvg, checkMood, type CheckMood } from './check-face';
import { FIRST_CAT } from './first-cat';
import { playPauseCat, type PauseAct, type PauseCatOptions } from './pause-cat';
import { playWaitingCat, type WaitingCatOptions } from './waiting-cat';
import { helperCats, inTurn } from './helper-cat';
import { BOARD_DRAG_TOLERANCE, TOUCH_LONG_PRESS_MS } from './press';
import { CatHint, isSimple } from './cat-hint';
import { clearFade, fadeAllBut } from './hint-fade';
import { planHintPaw, playHintPaw, playPawPasses, type PawPass } from './hint-paw';
import { BIG_PAW, playBigPaw } from './big-paw';
import { NAP_IDLE_MS, NapWatch, planCatNap, playCatNap, type NapCat } from './cat-nap';
import { HintReminder, REMIND_STEP_MS, RemindWatch, type RemindPlace } from './hint-remind';
import { linkNames, writeNamed, type Way } from './named';
import { playTipScene } from './tip-scenes';
import { TIPS, tipAfter, tipForNewPuzzle, tipText, tipsShownEnough, type Tip, type TipRoom } from './tips';
import { hasBegunWelcome, hasSeenWelcome, markWelcomeBegun, markWelcomeSeen } from './welcome';
import {
  BOOKMARK_ICON_LABELS,
  CLUE_FEEDBACK_LABELS,
  SHUFFLE_CHOICE_LABELS,
  SHUFFLE_GROUPS,
  RANDOM_WIN_EFFECTS,
  askedOf,
  applyMotionPreference,
  applyTextSize,
  normalizeTextSize,
  boardSize,
  difficultyLabel,
  generationParams,
  levelParams,
  loadSettings,
  normalizeClueFeedback,
  normalizeShuffleEffect,
  saveSettings,
  type BookmarkIcon,
  type GenerationParams,
  type Settings,
  type PlayedShuffle,
  type PlayedWin,
  chooseShuffleEffect,
  chooseWinEffect,
  onlySeasonEffects,
  playedSettings,
  sanitizeSettings,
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
  THEME_PRESETS,
  applyTheme,
  cloneTheme,
  themePresetId,
} from './theme';
import {
  SEASONS,
  activeHolidays,
  findHoliday,
  holidayOpen,
  rulingHolidays,
  openSeasons,
  inOrder,
  setHoliday,
  turnSeasonOff,
  turnSeasonOn,
  seasonOfPack,
  type HolidayId,
  type Season,
  type SeasonOn,
  seasonOfMonth,
} from '../seasons';
import { isHolidayReady, isSeasonReady, keepAllOffline, loadSeason } from '../seasons/load';
import { dayWords, sheetWords, specialOf, winWords, type Special } from '../daily';
import { keepDailyOffline, loadDaily, sceneOf } from '../daily/load';
import { lockedColors, nextColors, ownColors, rotationColors, shownColors } from './color-rotation';

/** The worker message that makes a board for these settings. */
function workerRequest(params: GenerationParams, seed: number): PuzzleRequest {
  // The daily never goes to the other makers: its own is locked.
  if (params.daily) return { type: 'daily', seed };
  return {
    type: 'taf',
    level: params.taf?.level,
    seedText: params.taf?.seedText,
    width: params.width,
    height: params.height,
    timeBudgetMs: params.timeBudgetMs,
  };
}

/**
 * How long to wait for a board before offering to try again. A level search
 * says so itself when its budget runs out, so allow the budget and a margin; plain boards keep the 20 second wait.
 */
function generationWaitMs(params: GenerationParams): number {
  return params.taf ? Math.max(20_000, params.timeBudgetMs + 15_000) : 20_000;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

/** From here on a search says that it goes on, and how far it has come. */
const LONG_SEARCH_MS = 4000;

/** "a Relaxing", "an Extreme". */
function anLevel(level: TafLevel): string {
  const name = TAF_LEVEL_NAMES[level];
  return `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}`;
}

/** "half a minute", "2 minutes". */
function roughTime(ms: number): string {
  if (ms <= 30_000) return 'half a minute';
  const minutes = Math.ceil(ms / 60_000);
  return minutes === 1 ? 'a minute' : `${minutes} minutes`;
}

interface ActiveGeneration {
  worker: Worker;
  ticker: number;
  token: number;
  overlayTimer: number;
  timeout: number;
}

/** From the end of the paw to the win, when a hint finishes the board. */
const WIN_AFTER_PAW_MS = 500;
/** Taps this soon after a win are the last ones on the board. */
const WIN_GRACE_MS = 1000;
/** New puzzle pressed again this soon is a double click, not a question. */
const BUSY_GRACE_MS = 600;
/** Pack wins play their effect this many times slower (owner, 2026-12-20). */
const PACK_WIN_SLOWDOWN = 3;

/** An audio engine that says nothing once `now` is false: the sounds a win still has timers for. */
function onlyWhile<T extends object>(audio: T, now: () => boolean): T {
  return new Proxy(audio, {
    get(target, key) {
      const value: unknown = Reflect.get(target, key);
      return typeof value === 'function' ? (...rest: unknown[]) => (now() ? value.apply(target, rest) : undefined) : value;
    },
  });
}

/** The win layer starts under the menu bar, but for low screens, which have no room to spare. */
function placeUnderBar(layer: HTMLElement): void {
  const bar = document.getElementById('app-header')?.getBoundingClientRect().bottom ?? 0;
  layer.style.setProperty('--win-top', `${window.innerHeight >= 500 ? Math.max(0, Math.round(bar)) : 0}px`);
}

/**
 * Runs `run` with every timer it sets, and every timer those set in turn, waiting `factor` times as long. Only code that
 * runs inside `run` or inside those timers is affected; the page's own `setTimeout` is back as soon as each returns.
 */
function withSlowTimers(factor: number, run: () => void): void {
  const original = window.setTimeout;
  const slow = ((handler: TimerHandler, delay?: number, ...rest: unknown[]) => {
    const wrapped =
      typeof handler === 'function'
        ? (...args: unknown[]) => withSlowTimers(factor, () => (handler as (...a: unknown[]) => void)(...args))
        : handler;
    return original(wrapped, (delay ?? 0) * factor, ...rest);
  }) as typeof window.setTimeout;
  window.setTimeout = slow;
  try {
    run();
  } finally {
    window.setTimeout = original;
  }
}
/** A bookmark press this long opens its dialog without waiting for the release. */
const BUTTON_HOLD_MS = 550;
/** The second half of a double-click must not close the dialog the first half opened. */
const DIALOG_SETTLE_MS = 500;
/** How long the cat of the pause sleeps in the animation tour before it does its thing, and before it does it again. */
const PAUSE_PREVIEW_WAIT = 900;

/** A computer: its main pointer is a mouse or a trackpad. A phone with a pen is none, and a laptop with a touch screen is one. */
const COMPUTER_SCREEN = '(hover: hover) and (pointer: fine)';
const BOARD_TAP_SUPPRESS_MS = 450;
/** In a fast stroke several tiles change at once: one sound for those, as they would add up to a loud one. */
const STROKE_SOUND_GAP_MS = 40;
// A quick fix or undo of a wrong mark does not count as a mistake in the run's stats.
const QUICK_CORRECTION_MS = 3000;
/** No win in the tutorial holds up its next page for longer. */
const TUTORIAL_WIN_MOST_MS = 14_000;
/** Hints are unlimited. In a timed game each one adds this much to the time. */
const HELP_PENALTY_MS = 60_000;
const SEED_EXAMPLES = 'A seed looks like 10x16#3a7f5c1d9b2e4f60a8c6d2e4f0b1c3, daily#2026-12-24 or cats#5.';

/**
 * How long the new-puzzle shuffle runs. The arms' timelines (cat-arm.ts)
 * and the board's fade in effects.css are fitted to it: change them together.
 */
const SHUFFLE_MS = 2600;
/** How long the new board takes to settle in: the longest tile delay plus its animation. */
const SETTLE_MS = 1500;

/** Starting the same puzzle over: the board fades out, and in again from the start. */
const FADE_OUT_MS = 350;
const FADE_IN_MS = 450;

const SHUFFLE_EFFECTS: Record<
  Exclude<PlayedShuffle, 'none'>,
  { status: string; drops: number }
> = {
  paws: { status: 'The cat is batting the tiles around…', drops: 2 },
  gust: { status: 'A gust of wind is blowing the leaves and tiles across the board…', drops: 2 },
  fish: { status: 'Fish are swimming across the board and nudging the tiles away…', drops: 4 },
  robot: { status: 'A robot arm is stacking the tiles into a neat pile…', drops: 0 },
  crab: { status: 'The grumpy crab is eating the clue numbers and tossing the empty tiles away…', drops: 0 },
  ufo: { status: 'Flying saucers are beaming the tiles up…', drops: 0 },
  mechs: { status: 'Two mechs are fighting over the board…', drops: 0 },
  checkers: { status: 'Two sides are playing checkers on the board…', drops: 0 },
  chess: { status: 'Chess pieces are playing out an opening…', drops: 0 },
  parlor: { status: 'Cats are playing a board game…', drops: 0 },
  hippos: { status: 'Four hungry cats are gobbling up the tiles…', drops: 0 },
  hotair: { status: 'Hot-air balloons are carrying the tiles away…', drops: 0 },
  biplanes: { status: 'Biplanes are buzzing the board and blowing the tiles off…', drops: 0 },
  helicopters: { status: 'Helicopters are winching the tiles away…', drops: 0 },
  battle: { status: 'A battle is raging over the board…', drops: 0 },
  joust: { status: 'Two cat knights on capybaras are jousting with feather toys…', drops: 0 },
  roomba: { status: 'Cats on robot vacuums are cleaning the tiles off the board…', drops: 0 },
  perch: { status: 'A cat is sitting on the board, knocking the tiles off…', drops: 0 },
  toys: { status: 'A cat is chasing a toy over the board…', drops: 0 },
  reef: { status: 'The board has sunk to the bottom of the sea…', drops: 0 },
  sleigh: { status: 'A sleigh is flying over, dropping presents on the board…', drops: 0 },
  snowballs: { status: 'Cats behind snow walls are having a snowball fight over the board…', drops: 0 },
  dreidels: { status: 'Dreidels are spinning over the board and bumping the tiles off…', drops: 0 },
  yulelog: { status: 'Cats are rolling a Yule log across the board…', drops: 0 },
  lanterns: { status: 'Lanterns are rising over the board and taking the tiles along…', drops: 0 },
  cupid: { status: 'A cat with wings is shooting heart arrows, and they carry the tiles away…', drops: 0 },
  crossing: { status: 'Cats in three-cornered hats are rowing across the board…', drops: 0 },
  gold: { status: 'A pot of gold has tipped over, and the coins are bouncing down the board…', drops: 0 },
  eggs: { status: 'A bunny is rolling painted eggs across the board…', drops: 0 },
  lions: { status: 'Two cats in a lion costume are dancing over the board…', drops: 0 },
  beach: { status: 'The tide is coming in over the board…', drops: 0 },
  'pride-march': { status: 'Cats are marching by with the flags of Pride, and the tiles dance along…', drops: 0 },
  'second-line': { status: 'A brass band of cats is going by, and the tiles dance after it…', drops: 0 },
  maypole: { status: 'Cats are dancing round a maypole, and its ribbons draw the tiles in…', drops: 0 },
  rockets: { status: 'Skyrockets are going up through the board…', drops: 0 },
  boxes: { status: 'Boxes are arriving, and every one has a cat in it…', drops: 0 },
  'leaf-pile': { status: 'A cat is raking leaves over the board…', drops: 0 },
  'trick-or-treat': { status: 'Cats in costume are at the door, and take the tiles for candy…', drops: 0 },
  marigolds: { status: 'Marigolds are opening over the board, and their petals lift the tiles…', drops: 0 },
  rangoli: { status: 'A rangoli is growing over the board, ring by ring…', drops: 0 },
  clearing: { status: 'Cats are clearing the table, and the tiles go along…', drops: 0 },
  floats: { status: 'A Mardi Gras float is rolling by, and beads fly…', drops: 0 },
  leaping: { status: 'Cats are leaping over the fires, and the tiles jump too…', drops: 0 },
  powder: { status: 'Clouds of color are bursting over the board…', drops: 0 },
  'water-fight': { status: 'Buckets of water are tipped over the board…', drops: 0 },
  'space-saga': { status: 'A kitten and a cat in a shiny helmet are crossing laser pointers over the board…', drops: 0 },
  pinata: { status: 'Piñatas are coming down over the board, and burst…', drops: 0 },
  'dragon-boats': { status: 'Dragon boats are racing over the board…', drops: 0 },
  wishes: { status: 'Wishes on strips of paper are rising with the tiles…', drops: 0 },
  'river-lanterns': { status: 'Paper lanterns are floating by, and the tiles go with them…', drops: 0 },
  'moon-rabbits': { status: 'Rabbits are going by with lanterns, and the tiles follow…', drops: 0 },
  krathongs: { status: 'Baskets with candles are floating by, and the tiles rise…', drops: 0 },
  riddles: { status: 'Sky lanterns are lifting the tiles…', drops: 0 },
  'lucia-lights': { status: 'The Lucia procession is going by with its lights…', drops: 0 },
  'blossom-wind': { status: 'A wind full of cherry petals takes the tiles along…', drops: 0 },
  beans: { status: 'Handfuls of beans are hitting the board…', drops: 0 },
  party: { status: 'Party poppers are bursting over the board…', drops: 0 },
  'star-road': { status: 'Three riders are going by on camels, and the tiles follow…', drops: 0 },
  crackers: { status: 'Crackers are going off and tossing the tiles…', drops: 0 },
  'sweet-year': { status: 'Honey is running over the apples, and the tiles lift away…', drops: 0 },
  sharing: { status: 'Cats are bringing food to their neighbors, and the tiles follow…', drops: 0 },
  garba: { status: 'Dancers are going by with their sticks, and the tiles follow…', drops: 0 },
  songpyeon: { status: 'Rice cakes are popping up and tossing the tiles…', drops: 0 },
  pranks: { status: 'Somebody has a paper fish on their back, and the tiles follow…', drops: 0 },
  parting: { status: 'The sea is parting, and the tiles go with it…', drops: 0 },
  growing: { status: 'Seedlings are coming up all over the board…', drops: 0 },
  'vesak-lights': { status: 'Lotus lamps are opening on the board…', drops: 0 },
  bouquets: { status: 'Bouquets are opening all over the board…', drops: 0 },
  'paper-planes': { status: 'Paper planes are flying over the board, and the tiles sail after them…', drops: 0 },
  'at-work': { status: 'A crew in hard hats is wheeling the tiles away…', drops: 0 },
  remembrance: { status: 'Poppies are opening on the board, and the tiles rise from them…', drops: 0 },
  'yellow-ribbon': { status: 'Yellow ribbons are being tied on the board…', drops: 0 },
  'to-the-rescue': { status: 'A fire engine is driving over the board…', drops: 0 },
  penjors: { status: 'Penjors are springing up over the board, and lift the tiles…', drops: 0 },
  luck: { status: 'Black cats are crossing the board, and the tiles run after them…', drops: 0 },
  'long-pole': { status: 'A cat with a long pole is turning round, and the tiles are in the way…', drops: 0 },
  presents: { status: 'Presents are popping open all over the board…', drops: 0 },
  drums: { status: 'Two cats are playing djembes, and the tiles hop to the beat…', drops: 0 },
};

/** What a variant shows, where the effect's own line does not say it. Keyed "effect:variant". */
const VARIANT_STATUS: Record<string, string> = {
  'ufo:tanks': 'Tanks are trying to fight off the flying saucers…',
  'ufo:fight': 'Two flying saucers are fighting over the board…',
  'ufo:landing': 'A flying saucer is landing on the board…',
  'ufo:fleet': 'A fleet of three flying saucers is beaming the tiles up…',
  'ufo:cows': 'Flying saucers are beaming up cows…',
  'ufo:goats': 'Flying saucers are beaming up some very surprised goats…',
  'ufo:horses': 'Flying saucers are beaming up horses…',
  'ufo:people': 'Flying saucers are beaming people up…',
  'ufo:farm': 'Flying saucers are beaming up the whole farm…',
  'ufo:kitty': 'A flying saucer is beaming up a very upset cat…',
  'snicker:snicker': 'Mice are laughing at the puzzle you left unfinished…',
  'paws:ambush': 'The cat is batting the tiles from both sides…',
  'paws:big-paw': 'One big cat paw is sweeping the tiles away…',
  'paws:three-paws': 'Three cat paws are batting the tiles around…',
  'paws:sneak': 'A cat paw is sneaking up on a tile, but another cat has seen it…',
  'gust:blossom': 'Blossom is drifting across the board…',
  'gust:whirlwind': 'A whirlwind is spinning leaves over the board…',
  'gust:changing-wind': 'The wind is blowing leaves one way and then the other…',
  'gust:pounce': 'A cat is chasing the leaves across the board, pouncing…',
  'fish:school': 'A school of small fish is swimming across the board…',
  'fish:parade': 'Big fish are crossing the board in single file…',
  'fish:both-ways': 'Fish are swimming past each other across the board…',
  'fish:chase': 'A shark is chasing small fish across the board…',
  'robot:line': 'A robot arm is setting the tiles down in a line…',
  'robot:toss': 'A robot arm is lifting tiles and dropping them off the board…',
  'crab:pearl': 'The pearl crab is eating the clue numbers and tossing the empty tiles away…',
  'crab:pair': 'The grumpy crab and the pearl crab are eating the clue numbers and tossing the empty tiles away…',
  'crab:hungry': 'A very hungry crab is rushing to eat the clue numbers…',
  'mechs:lasers': 'Two mechs are fighting over the board with lasers…',
  'mechs:missiles': 'Two mechs are firing missiles over the board…',
  'mechs:drop-in': 'Two mechs have dropped in and are fighting over the board…',
  'chess:queens-gambit': "Chess is playing the Queen's Gambit…",
  'chess:castling': 'Both sides are castling in a game of chess…',
  'chess:sicilian': 'Chess is playing the Sicilian Defense…',
  'chess:scholars-mate': "Chess is playing Scholar's Mate…",
  'chess:fools-mate': "Chess is playing Fool's Mate…",
  'parlor:tails-and-ladders': 'Two kittens race up a board of ladders and very long tails…',
  'parlor:nine-lives': 'Two cats in little cars drive along the road of their nine lives…',
  'parlor:sunny-spots': 'Cats go round a board and buy spots in the sun, and one has to go to the vet…',
  'parlor:pop-and-hop': 'A paw pops the dome over the die, and kittens hop round the board…',
  'parlor:four-in-a-row': 'Two cats drop fish and paw prints into a stand, to get four in a row…',
  'parlor:tumble-tower': 'Cats pull blocks out of a tower until it falls…',
  'parlor:dominoes': 'A paw tips the first of a long run of dominoes…',
  'hippos:two': 'Two big cats are racing to eat the tiles…',
  'hippos:marbles': 'The tiles are marbles, and four hungry cats want them all…',
  'hippos:giant': 'One giant cat is eating the board…',
  'hippos:kitties': 'Four hungry cats are gobbling up clockwork mice…',
  'roomba:solo': 'A cat on a robot vacuum is cleaning the tiles off the board…',
  'roomba:pair': 'Two cats on robot vacuums are cleaning the tiles off the board…',
  'roomba:swap': 'Two cats on robot vacuums bump into each other and swap rides…',
  'perch:one': 'A cat is sitting on the board, knocking the tiles off one by one…',
  'perch:two': 'Two cats are sitting on the board, knocking the tiles off…',
  'perch:kitten': 'A cat is teaching its kitten to knock the tiles off the board…',
  'toys:mouse': 'A cat is chasing a wind-up mouse over the board…',
  'toys:laser': 'A cat is chasing a red laser dot over the board…',
  'toys:ball': 'A cat is batting a jingle ball around the board…',
  'reef:crab': 'Under the sea, a grumpy crab is scuttling across the board, snapping at the tiles…',
  'reef:pearl': 'Under the sea, the pearl crab is flinging her pearls at the tiles…',
  'reef:snail': 'Under the sea, the snail cat is gliding across the board, and the tiles float away…',
  'reef:crabs': 'Under the sea, two crabs meet in the middle of the board and square off…',
  'reef:crab-snail': 'Under the sea, a grumpy crab is riding on the snail cat’s shell…',
  'reef:pearl-snail': 'Under the sea, the snail cat and the pearl crab stop to chat as they pass…',
  'reef:all-three': 'Under the sea, the pearl crab leads the snail cat and a grumpy crab across the board…',
  'sleigh:reef-sleigh': 'Under the sea, two crabs lead the snail cat and its load of presents…',
  'snowballs:three-forts': 'Three cats behind snow walls are having a snowball fight over the board…',
  'lanterns:strings': 'Strings of lanterns are lit over the board, and lift the tiles away…',
  'cupid:two-cupids': 'Two cats with wings are shooting heart arrows from both sides, and they carry the tiles away…',
  'crossing:two-boats': 'Cats in three-cornered hats are rowing across the board from both sides…',
  'gold:two-pots': 'Two pots of gold have tipped over, and the coins are bouncing down the board…',
  'eggs:egg-roll': 'Cats with bunny ears are rolling painted eggs down the board…',
  'lions:firecrackers': 'Strings of firecrackers are going off over the board…',
  'beach:beach-ball': 'Two cats are batting a beach ball over the board…',
  'pride-march:giant-flag': 'Four cats are running with a giant rainbow flag over the board…',
  'second-line:stars': 'Stars are bursting over the board and lifting the tiles…',
  'maypole:fireflies': 'Fireflies are carrying the tiles off…',
  'rockets:parade': 'A small parade is going by, and the tiles go along…',
  'rockets:kitten-wagon': 'A big cat is pulling a wagon of happy kittens over the board…',
  'boxes:zoomies': 'The cats have the zoomies…',
  'leaf-pile:geese': 'Geese are flying over, and the tiles go with them…',
  'trick-or-treat:broomsticks': 'Cats are riding over the board on broomsticks…',
  'marigolds:monarchs': 'Monarch butterflies are carrying the tiles off…',
  'rangoli:lamps': 'Rows of lamps are lit over the board, and the tiles float up…',
  'clearing:turkey-trot': 'A turkey is on the run over the board, with a cat after it…',
  'floats:beads': 'Strings of beads come down and carry the tiles off…',
  'leaping:goldfish': 'Goldfish are swimming by, and the tiles follow…',
  'powder:squirters': 'Cats are running by with water squirters…',
  'water-fight:elephant': 'An elephant is spraying the tiles away…',
  'space-saga:paw-power': 'The wise snail cat is lifting the tiles without touching them…',
  'space-saga:dark-lightning': 'The grumpy crab is throwing lightning at the tiles…',
  'space-saga:star-chase': 'Small star ships are chasing over the board…',
  'space-saga:cat-tree-walker': 'A cat tree on mechanical legs is stomping over the board…',
  'space-saga:eel-duel': 'The crabs are fencing with glowing eels over the board…',
  'space-saga:manta-squadron': 'Manta rays are flying over the board in formation…',
  'space-saga:butler-sweep': 'A robot butler is vacuuming up the tiles, with a kitten after it…',
  'pinata:dancers': 'Dancers are going by, and the tiles dance along…',
  'dragon-boats:drums': 'Great drums are beaten, and the tiles jump to them…',
  'wishes:shooting-stars': 'Shooting stars are crossing the board…',
  'river-lanterns:bon-dancers': 'Dancers are going round, and the tiles follow…',
  'moon-rabbits:rolling-moon': 'The full moon is rolling over the board…',
  'krathongs:sky-lanterns': 'Sky lanterns are carrying the tiles up…',
  'riddles:riddle-lanterns': 'Lanterns with riddles come down, and take the tiles up…',
  'lucia-lights:star-wands': 'Stars on wands are touching the tiles…',
  'blossom-wind:rolling-dango': 'A great stick of dumplings is rolling over the board…',
  'party:party-line': 'Cats in party hats are going by, blowing their horns…',
  'star-road:guiding-stars': 'Stars are rising and lifting the tiles…',
  'crackers:sled-run': 'A toboggan is racing by and knocking the tiles away…',
  'sweet-year:honeybees': 'Honeybees are flying by, and the tiles follow…',
  'sharing:star-tiles': 'Stars are opening on the board and lifting the tiles…',
  'garba:lamp-pots': 'Lamp pots are lighting up and lifting the tiles…',
  'songpyeon:hanbok': 'Cats are strolling by in hanbok, and the tiles follow…',
  'pranks:jack-in-the-box': 'Boxes are popping open and throwing the tiles…',
  'parting:to-the-table': 'The table is being laid, and the tiles follow…',
  'growing:bicycles': 'Cats are riding by on bicycles, and the tiles follow…',
  'vesak-lights:lantern-walk': 'Lanterns are going by, and the tiles follow…',
  'bouquets:kittens-in-tow': 'A mother cat is going by with her kittens, and the tiles follow…',
  'paper-planes:piggyback': 'A kitten is getting a ride, and the tiles follow…',
  'at-work:hammers': 'Hammers are knocking the tiles loose…',
  'remembrance:doves': 'White doves are flying over the board, and the tiles rise with them…',
  'yellow-ribbon:jeep': 'Two who served are riding by in a jeep…',
  'to-the-rescue:ambulance': 'An ambulance and a police car are driving over the board…',
  'penjors:offerings': 'Offerings are being carried to the temple, and the tiles follow…',
  'luck:horseshoes': 'Horseshoes are landing on the board…',
  'long-pole:warm-up': 'Cats in sweatbands are warming up, and the tiles are thrown high…',
  'presents:cake-parade': 'A birthday cake is being carried past, and the tiles follow…',
  'beans:ogre-run': 'A cat in an ogre’s mask is on the run, with beans after it…',
  'dreidels:kittens': 'Two kittens are batting dreidels to each other over the board…',
  'yulelog:two-logs': 'Cats are rolling Yule logs across the board from both sides…',
  'drums:circle': 'Three cats are drumming together, and the tiles hop to the beat…',
  'hotair:race': 'Hot-air balloons are racing up with the tiles…',
  'hotair:sandbags': 'Hot-air balloons are dropping sandbags on the tiles…',
  'biplanes:dogfight': 'Two biplanes are in a dogfight over the board…',
  'biplanes:banner': 'A biplane is towing a banner over the board…',
  'helicopters:downwash': 'Helicopters are hovering low and blowing the tiles away…',
  'battle:helicopters-and-tanks': 'Cats in helicopters are fighting dogs in tanks over the board…',
  'battle:biplanes-and-mechs': 'Cats in biplanes are fighting dogs in mechs over the board…',
  'battle:tanks-and-mechs': 'Dogs in tanks are fighting dogs in mechs over the board…',
  'battle:everyone': 'The cats of the air are fighting the dogs on the ground over the board…',
  'joust:unseated': 'Two cat knights on capybaras are jousting, and one is in for a fall…',
  'joust:tourney': 'Four cat knights on capybaras are jousting in a tourney…',
  'joust:vacuum-passes': 'Two cat knights on robot vacuums are jousting with feather toys…',
  'joust:vacuum-unseated': 'Two cat knights on robot vacuums are jousting, and one is in for a fall…',
  'joust:vacuum-tourney': 'Four cat knights on robot vacuums are jousting in a tourney…',
  'joust:salute': 'A crowd of cats watches a knight on a capybara ride in and salute…',
  'joust:vacuum-salute': 'A crowd of cats watches a knight on a robot vacuum glide in and salute…',
  'sleigh:crossing': 'Two sleighs are crossing over the board, dropping presents…',
  'sleigh:blizzard': 'A sleigh is flying through a blizzard, dropping presents on the board…',
};

type FeatureToggleKey =
  | 'hintsEnabled'
  | 'tipsEnabled'
  | 'shareEnabled'
  | 'galleryEnabled'
  | 'keyboardSelection';

const FEATURE_TOGGLES: ReadonlyArray<{ id: string; key: FeatureToggleKey; label: string }> = [
  { id: 'hint-toggle', key: 'hintsEnabled', label: 'Hints' },
  { id: 'tips-toggle', key: 'tipsEnabled', label: 'Tips' },
  { id: 'share-toggle', key: 'shareEnabled', label: 'Share puzzles' },
  { id: 'gallery-toggle', key: 'galleryEnabled', label: 'Save finished mosaics' },
  { id: 'keyboard-select-toggle', key: 'keyboardSelection', label: 'Keyboard block select' },
];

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
  soundAt: number;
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

/** How many finished mosaics the gallery draws at a time. */
const GALLERY_PAGE = 60;
/** Far more than thousands of mosaics take: a bigger file is no backup. */
const MAX_BACKUP_BYTES = 200_000_000;

/** The board for who has just learned the game. */
const smallRelaxing = () => {
  const { id, width, height } = DIFFICULTY_PRESETS.find((preset) => preset.id === 'small')!;
  return levelParams({ difficulty: id, width, height }, 'relaxing');
};

export class MosaicApp {
  private settings: Settings;
  private readonly audio = new AudioEngine();
  private game: GameState | null = null;
  private activeGeneration: ActiveGeneration | null = null;
  private generationToken = 0;
  /** The board offered in place of one that took too long. */
  private otherSize: GenerationParams | null = null;
  private lastParams: GenerationParams | null = null;
  /** The calendar day the daily date and check mark were last drawn for. */
  private dailyDayShown = '';
  /** The last daily that was in play on its own day: it is still that after midnight. */
  private dailyOnItsDay = '';
  private activeIndex = 0;
  private readonly touchScreen = navigator.maxTouchPoints > 0;
  private readonly boardZoom: BoardZoom;
  private readonly themeEditor: ThemeEditor;
  private pendingBoardPress: PendingBoardPress | null = null;
  private readonly activeTouchIds = new Set<number>();
  private multiSelect: MultiSelectGesture | null = null;
  private multiRenderFrame = 0;
  private readonly multiDirty = new Set<number>();
  private suppressBoardTapUntil = 0;
  private locked = false;
  private winShown = false;
  /** The squares of the board on screen, by index. */
  private cellElements: HTMLElement[] = [];
  /** The board just put away was left half done (for the laughing mice). */
  private leftUnfinished = false;
  /** Puts away the tip that is open, without the puzzle that waits under it. */
  private leaveTip: (() => void) | undefined;
  private focusAfterGeneration = true;
  private solveTimeMs = 0;
  private solveClockStartedAt: number | null = null;
  private solveTimerStarted = false;
  private finalTimeMs = 0;
  private scoreSaved = false;
  /** The cat and the line the win sheet last showed: the next win gets another of each. */
  private winGreeting: WinGreeting | null = null;
  private pendingScore: ScoreBoard | null = null;
  private installPrompt: BeforeInstallPromptEvent | null = null;
  private offlineReady = false;
  private offlineUnavailable = false;
  private pendingAction: (() => void) | null = null;
  /** The size picked in the puzzle dialog: a preset or custom. */
  private selectedDifficulty: DifficultyId = 'large';
  private selectedLevel: TafLevel = DEFAULT_TAF_LEVEL;
  /** Choose puzzle: the daily is picked, in place of a size and a difficulty. */
  private dailyPicked = false;
  private customDraft = { width: 10, height: 16 };
  private resizeTimer = 0;
  private announceTimer = 0;
  private shuffleTimer = 0;
  private settleTimer = 0;
  /** The board as it fades, when the same puzzle starts over. */
  private boardFade: Animation | null = null;
  private pendingShufflePuzzle: Puzzle | null = null;
  /** Animation tour: the layer a win plays on, and when it is cleared away. */
  private previewLayer: HTMLElement | null = null;
  private celebrationToken = 0;
  /** A pack win's picture reveal: settles true when it is done and the win sheet may open, false if it was cut short. */
  private packRevealWait: Promise<boolean> | null = null;
  /** The win that plays: its number, when it began, and the timer that sees when it is over. */
  private celebrationRun = 0;
  /** The timer of a win that waits for the hint's paw to have gone. */
  private winWait = 0;
  private celebrationSince = 0;
  private celebrationWatch = 0;
  private previewTimer = 0;
  private hintsUsed = 0;
  /** The marks the last check paid for; looking at the same marks again is free. */
  private checkedMarks = '';
  private runStats = { mistakes: 0, moves: 0, checksUsed: 0 };
  private recentEdits: RecentEdit[] = [];
  /** Undone moves whose charge was refunded, so redo can charge them again. */
  private refundedMoves = new WeakMap<Move, { move: boolean; mistake: boolean }>();
  /** Key of the hint already counted, so showing the same hint again is free. */
  private chargedHintKey = '';
  /** Hints shown since the board last changed, so each press offers a different one while there is one. */
  private shownHints = new Set<string>();
  /** The board those hints were shown on: clues and marks. */
  private shownHintsBoard = '';
  private currentHint: HintText | null = null;
  private selectionAnchor: number | null = null;
  private readonly selection = new Set<number>();
  private mistakeIndex = -1;
  /** The wrong tiles that Check has found, when there are several. */
  private readonly mistakes = new Set<number>();
  /** What Show me does about the wrong square that Check has found. */
  private correction: HintText | null = null;
  /** The hint whose marks More took back, so that its words fit the board: Close puts them there again. */
  private takenBack: HintText | null = null;
  private prefetched: { key: string; puzzle: Puzzle } | null = null;
  private prefetchWorker: Worker | null = null;
  private prefetchTimer = 0;
  private readonly tutorial: Tutorial;
  /** Waits for the back button of a phone over the board in play (`syncBack`). */
  private backWatcher: BackWatcher | undefined;
  /** The player went on from the last page of the tutorial, and the back button leads to it again. */
  private backToTutorial = false;
  /** The tour that runs was started from the last page of the tutorial. */
  private tourFromTutorial = false;
  private readonly dialogReturnFocus = new WeakMap<HTMLDialogElement, HTMLElement>();

  private readonly board = byId<HTMLDivElement>('board');
  private readonly viewport = byId<HTMLDivElement>('board-viewport');
  private readonly statusText = byId<HTMLSpanElement>('status-text');
  private readonly levelTag = byId<HTMLSpanElement>('level-tag');
  private readonly boardInfoButton = byId<HTMLButtonElement>('board-info-button');
  private readonly boardInfoDialog = byId<HTMLDialogElement>('board-info-dialog');
  private readonly boardInfoList = byId<HTMLElement>('board-info-list');
  private readonly liveRegion = byId<HTMLDivElement>('live-region');
  private readonly difficultyChip = byId<HTMLButtonElement>('difficulty-button');
  private readonly difficultyChipLabel = byId<HTMLSpanElement>('difficulty-label');
  private readonly undoButton = byId<HTMLButtonElement>('undo-button');
  private readonly redoButton = byId<HTMLButtonElement>('redo-button');
  private readonly newPuzzleButton = byId<HTMLButtonElement>('new-puzzle-button');
  private readonly busyDialog = byId<HTMLDialogElement>('busy-dialog');
  private readonly busyOk = byId<HTMLButtonElement>('busy-ok');
  /** When the wait for the next board began, or 0. */
  private busySince = 0;
  private readonly hintButton = byId<HTMLButtonElement>('hint-button');
  private readonly hintCost = byId<HTMLSpanElement>('hint-cost');
  private readonly checkCost = byId<HTMLSpanElement>('check-cost');
  private readonly checkButton = byId<HTMLButtonElement>('check-button');
  private readonly checkWays = byId<HTMLDivElement>('check-ways');
  private readonly checkBackButton = byId<HTMLButtonElement>('check-back-button');
  private readonly checkFixButton = byId<HTMLButtonElement>('check-fix-button');
  private readonly hintPanel = byId<HTMLElement>('hint-panel');
  private readonly hintCopy = byId<HTMLDivElement>('hint-copy');
  private readonly hintTitle = byId<HTMLHeadingElement>('hint-title');
  private readonly hintText = byId<HTMLParagraphElement>('hint-text');
  private readonly hintLeft = byId<HTMLParagraphElement>('hint-left');
  private readonly hintShowButton = byId<HTMLButtonElement>('hint-show-button');
  private readonly hintCloseButton = byId<HTMLButtonElement>('hint-close-button');
  private readonly checkStatus = byId<HTMLDivElement>('check-status');
  private readonly checkMessage = byId<HTMLParagraphElement>('check-message');
  private readonly checkShowButton = byId<HTMLButtonElement>('check-show-button');
  private readonly boardTools = byId<HTMLDivElement>('board-tools');
  private readonly appHeader = byId<HTMLElement>('app-header');
  private readonly appMenu = byId<HTMLElement>('app-menu');
  private readonly menuButton = byId<HTMLButtonElement>('menu-button');
  private readonly menuPuzzleButton = byId<HTMLButtonElement>('menu-puzzle-button');
  private readonly restartPuzzleButton = byId<HTMLButtonElement>('restart-puzzle-button');
  private readonly collapseHeaderButton = byId<HTMLButtonElement>('collapse-header-button');
  private readonly expandHeaderButton = byId<HTMLButtonElement>('expand-header-button');
  private readonly bookmarkButton = byId<HTMLButtonElement>('bookmark-button');
  private readonly bookmarkIconSelect = byId<HTMLSelectElement>('bookmark-icon');
  private readonly galleryLimitSelect = byId<HTMLSelectElement>('gallery-limit');
  private readonly bookmarkState = byId<HTMLSpanElement>('bookmark-state');
  private readonly bookmarkDialog = byId<HTMLDialogElement>('bookmark-dialog');
  private readonly soundDialog = byId<HTMLDialogElement>('sound-dialog');
  private readonly soundDialogMusic = byId<HTMLInputElement>('sound-dialog-music');
  private readonly soundDialogSound = byId<HTMLInputElement>('sound-dialog-sound');
  private readonly aboutButton = byId<HTMLButtonElement>('about-button');
  private readonly aboutDialog = byId<HTMLDialogElement>('about-dialog');
  private readonly aboutExit = byId<HTMLButtonElement>('about-exit');
  private readonly bookmarkText = byId<HTMLParagraphElement>('bookmark-text');
  private readonly bookmarkSet = byId<HTMLButtonElement>('bookmark-set');
  private readonly bookmarkGo = byId<HTMLButtonElement>('bookmark-go');
  private readonly bookmarkRestart = byId<HTMLButtonElement>('bookmark-restart');
  private dialogOpenedAt = 0;
  private readonly settingsPuzzleButton = byId<HTMLButtonElement>('settings-puzzle-button');
  private readonly settingsPuzzleLabel = byId<HTMLSpanElement>('settings-puzzle-label');
  private keyPaint: KeyPaint | null = null;
  private bookmarkHoldTimer = 0;

  private readonly overlay = byId<HTMLDivElement>('generating-overlay');
  private readonly overlayTitle =
    this.overlay.querySelector<HTMLParagraphElement>('.generating-title')!;
  private readonly overlayDetail = byId<HTMLParagraphElement>('generating-detail');
  private readonly overlayProgress = byId<HTMLProgressElement>('generating-progress');
  /** The paw prints that walk across the card while a board is built. */
  private readonly overlaySpinner =
    this.overlay.querySelector<HTMLSpanElement>('.paw-steps')!;
  private readonly cancelGenerationButton = byId<HTMLButtonElement>('cancel-generation');
  private readonly retryGenerationButton = byId<HTMLButtonElement>('retry-generation');
  private readonly otherSizeButton = byId<HTMLButtonElement>('other-size-generation');
  private readonly overlayTries = byId<HTMLParagraphElement>('generating-tries');

  private readonly settingsDialog = byId<HTMLDialogElement>('settings-dialog');
  private readonly clueFeedbackSelect = byId<HTMLSelectElement>('clue-feedback');
  private readonly patternToggle = byId<HTMLInputElement>('pattern-toggle');
  private readonly tileMarksToggle = byId<HTMLInputElement>('tile-marks-toggle');
  private readonly sceneCaptionsToggle = byId<HTMLInputElement>('scene-captions-toggle');
  private readonly sceneCaption = byId<HTMLParagraphElement>('scene-caption');
  private readonly mistakeCheckToggle = byId<HTMLInputElement>('mistake-check-toggle');
  private readonly featureToggles = FEATURE_TOGGLES.map((toggle) => ({
    ...toggle,
    input: byId<HTMLInputElement>(toggle.id),
  }));
  private readonly shuffleEffectSelect = byId<HTMLSelectElement>('shuffle-effect');
  private readonly seasonList = byId<HTMLDivElement>('season-list');
  private readonly standardTooToggle = byId<HTMLInputElement>('standard-too-toggle');
  private readonly colorLockToggle = byId<HTMLInputElement>('color-lock-toggle');
  private readonly colorFollowToggle = byId<HTMLInputElement>('color-follow-toggle');
  /** The same two in the window of the tip that asks. */
  private readonly tipLockToggle = byId<HTMLInputElement>('tip-lock-toggle');
  private readonly tipFollowToggle = byId<HTMLInputElement>('tip-follow-toggle');
  private readonly tipRandomToggle = byId<HTMLInputElement>('tip-random-toggle');
  /** The switch for the tips, in the tip itself. */
  private readonly tipTipsToggle = byId<HTMLInputElement>('tip-tips-toggle');
  private readonly colorLockHelp = byId<HTMLParagraphElement>('color-lock-help');
  private readonly randomAllToggle = byId<HTMLInputElement>('random-all-toggle');
  private readonly paletteChoices = byId<HTMLDetailsElement>('palette-choices');
  private readonly themeChoices = byId<HTMLDivElement>('theme-choices');
  private readonly holidayThemeNote = byId<HTMLParagraphElement>('holiday-theme-note');
  private readonly customizeThemeButton = byId<HTMLButtonElement>('customize-theme-button');
  /** The standard palettes: in Settings, and on the first page of a new player. */
  private readonly presetStrips = [byId<HTMLDivElement>('preset-strip'), byId<HTMLDivElement>('first-presets')];
  private readonly firstRandom = byId<HTMLInputElement>('first-random');
  private readonly firstFollow = byId<HTMLInputElement>('first-follow');
  private readonly firstDialog = byId<HTMLDialogElement>('first-dialog');
  /** The tutorial was reached from the first page, not from Game Information. */
  private fromFirstPage = false;
  /** On the first page and in the tutorial after it: the player has chosen no season yet, so none plays (owner, 2026-12-28). */
  private noSeasonsYet = false;
  private fourthShown = holidayOpen('fourth');
  private readonly settingsMusicButton = byId<HTMLButtonElement>('settings-music-button');
  private readonly musicVolume = byId<HTMLInputElement>('music-volume');
  private readonly musicVolumeOutput = byId<HTMLOutputElement>('music-volume-output');
  private readonly musicEachToggle = byId<HTMLInputElement>('music-each-toggle');
  private readonly musicAllToggle = byId<HTMLInputElement>('music-all-toggle');
  private readonly musicTrackChoices = byId<HTMLDetailsElement>('music-track-choices');
  private readonly musicTrackList = byId<HTMLDivElement>('music-track-list');
  private readonly musicFormatSelect = byId<HTMLSelectElement>('music-format');
  private readonly musicNowPlaying = byId<HTMLParagraphElement>('music-now-playing');
  private readonly musicAudio = byId<HTMLAudioElement>('music-audio');
  private readonly musicCreditsList = byId<HTMLUListElement>('music-credit-list');
  private readonly musicPlayer: MusicPlayer;
  private readonly soundToggle = byId<HTMLInputElement>('sound-toggle');
  private readonly soundVolume = byId<HTMLInputElement>('sound-volume');
  private readonly soundVolumeOutput = byId<HTMLOutputElement>('sound-volume-output');
  private readonly highScoresToggle = byId<HTMLInputElement>('high-scores-toggle');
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
  private readonly gameTimer = byId<HTMLButtonElement>('game-timer');
  private readonly pauseDialog = byId<HTMLDialogElement>('pause-dialog');
  private stopPauseCat: (() => void) | null = null;
  private stopWaitingCat: (() => void) | null = null;
  private readonly gameTimerValue = byId<HTMLSpanElement>('game-timer-value');


  private readonly difficultyDialog = byId<HTMLDialogElement>('difficulty-dialog');
  private readonly difficultyPresetList = byId<HTMLDivElement>('difficulty-preset-list');
  private readonly customDifficultyField = byId<HTMLFieldSetElement>('custom-difficulty-field');
  private readonly customWidthInput = byId<HTMLInputElement>('custom-width');
  private readonly customWidthOutput = byId<HTMLOutputElement>('custom-width-output');
  private readonly customHeightInput = byId<HTMLInputElement>('custom-height');
  private readonly customHeightOutput = byId<HTMLOutputElement>('custom-height-output');
  private readonly difficultyNote = byId<HTMLParagraphElement>('difficulty-note');
  private readonly dailyCard = byId<HTMLLabelElement>('daily-card');
  private readonly dailyChoice = byId<HTMLInputElement>('daily-choice');
  private readonly sizeField = byId<HTMLFieldSetElement>('size-field');
  private readonly levelField = byId<HTMLFieldSetElement>('level-field');
  private readonly dailyHeaderButton = byId<HTMLButtonElement>('daily-header-button');
  private readonly headerMusicButton = byId<HTMLButtonElement>('music-header-button');
  private readonly dailyDate = byId<HTMLSpanElement>('daily-date');
  private readonly dailyDone = byId<HTMLSpanElement>('daily-done');
  private readonly startPuzzleButton = byId<HTMLButtonElement>('start-puzzle-button');
  private readonly tafLevelList = byId<HTMLDivElement>('taf-level-list');
  private readonly tafSeedInput = byId<HTMLInputElement>('taf-seed');
  private readonly tafSeedStatus = byId<HTMLParagraphElement>('taf-seed-status');
  private readonly tafSeedStart = byId<HTMLButtonElement>('taf-seed-start');
  private firstRunCandidate = false;
  private touring = false;

  private readonly helpDialog = byId<HTMLDialogElement>('help-dialog');
  private readonly scoresButton = byId<HTMLButtonElement>('scores-button');
  private readonly scoresDialog = byId<HTMLDialogElement>('scores-dialog');
  private readonly scoresContent = byId<HTMLDivElement>('scores-content');
  private readonly scoresEmpty = byId<HTMLParagraphElement>('scores-empty');
  private readonly creditsDialog = byId<HTMLDialogElement>('credits-dialog');
  private readonly helpClueStep = byId<HTMLElement>('help-clue-step');
  private readonly winDialog = byId<HTMLDialogElement>('win-dialog');
  private readonly playAgainButton = byId<HTMLButtonElement>('play-again-button');
  private readonly winNewGameButton = byId<HTMLButtonElement>('win-new-game-button');
  private readonly winChooseLayoutButton = byId<HTMLButtonElement>(
    'win-choose-layout-button',
  );
  private readonly winDetail = byId<HTMLParagraphElement>('win-detail');
  private readonly winDescription = byId<HTMLParagraphElement>('win-description');
  /** The cat beside the trophy, and the one after the title that stands in for it on a phone. */
  private readonly winCats = [...document.querySelectorAll<HTMLElement>('#win-dialog .win-cat')];
  private readonly winPackDone = byId<HTMLParagraphElement>('win-pack-done');
  private readonly winOtherPackButton = byId<HTMLButtonElement>('win-other-pack-button');
  private readonly winPackAgainButton = byId<HTMLButtonElement>('win-pack-again-button');
  private readonly winScorePanel = byId<HTMLDivElement>('win-score-panel');
  private readonly winTime = byId<HTMLElement>('win-time');
  private readonly winHelp = byId<HTMLElement>('win-help');
  private readonly winScoreNote = byId<HTMLParagraphElement>('win-score-note');
  private readonly scoreForm = byId<HTMLFormElement>('score-form');
  private readonly scoreName = byId<HTMLInputElement>('score-name');
  private readonly scoreSaveButton = byId<HTMLButtonElement>('score-save-button');
  private readonly scoreStatus = byId<HTMLParagraphElement>('score-status');
  private readonly scoreSavedNote = byId<HTMLParagraphElement>('score-saved');
  private readonly celebrationLayer = byId<HTMLDivElement>('celebration-layer');
  private readonly shuffleLayer = byId<HTMLDivElement>('paw-shuffle-layer');
  /** Where the helper cat is drawn: over the board, under the new-puzzle animations, and it takes no taps. */
  private readonly helperLayer = byId<HTMLDivElement>('cat-helper-layer');
  /** The cat that helps out: another one each time (`nextHelper`). */
  private readonly helpers = helperCats();
  private helper = this.helpers.next().value;
  /** The cats of the pause: all of them come before any comes again. */
  private readonly pauseCoats = inTurn([...CAT_FACES.keys()]);
  private readonly catHint = new CatHint({
    game: () => this.game,
    tile: (square) => this.cellElement(square),
    showTile: (tile) => this.ensureCellVisible(tile),
    still: () => this.reducedMotion(),
    coat: () => this.helper.arm,
    sound: (state) => this.playCellSound(state),
    announce: (message) => this.announce(message),
    mark: (hint) => this.markByCat(hint),
    onAgain: () => window.clearTimeout(this.winWait),
    onShown: () => this.winAfterCat(),
    onMore: (hint, marked) => this.explainHint(hint, marked),
  });
  /** Takes the paw that is tapping a hinted square away at once. */
  private stopHintPaw: (() => void) | null = null;
  /** The board as the cat has it while it plays the finished one again (cat-play.ts): shown in place of the game's own. */
  private catBoard: GameState | null = null;
  private stopCatPlay: (() => void) | null = null;
  private readonly watchReplay = byId<HTMLButtonElement>('win-replay-button');
  private readonly watchSolve = byId<HTMLButtonElement>('win-cat-solve-button');
  private readonly watchProgress = byId<HTMLSpanElement>('win-watch-progress');
  private readonly watchStop = byId<HTMLButtonElement>('win-watch-stop');
  /** The helper cat while it is by the board: coming in, asleep, or on its way out. */
  private napCat: NapCat | null = null;
  /** Sends the helper cat to sleep by a board left alone, and wakes it at the next tap or key. */
  private readonly napWatch = new NapWatch({
    // Tests can set window.mowzerNapMs to a short wait.
    idleMs: () => (window as { mowzerNapMs?: number }).mowzerNapMs ?? NAP_IDLE_MS,
    // With a Hint button in view the cat sleeps on that (hint-remind.ts).
    canNap: () => this.canNap() && !this.remindPlace(),
    start: () => this.startNap(),
    wake: () => this.napCat?.wake(),
    clear: () => this.clearNap(),
  });
  private readonly reminder = new HintReminder(
    this.helperLayer,
    () => this.remindPlace(),
    () => {
      this.nextHelper();
      return this.helper.paint;
    },
  );
  /** Points at the Hint button, a step each minute, when the board is left alone. */
  private readonly remindWatch = new RemindWatch({
    // Tests can set window.mowzerRemindMs to a short step.
    stepMs: () => (window as { mowzerRemindMs?: number }).mowzerRemindMs ?? REMIND_STEP_MS,
    allowed: () => this.canNap() && this.remindPlace() !== null,
    step: (count) => this.reminder.step(count),
    wake: () => this.reminder.wake(),
    clear: () => this.reminder.clear(),
  });
  private smokeScreen: HTMLElement | null = null;
  private readonly variants = new VariantPicker();
  private mooTimer = 0;
  /** Timers for a scene's sounds, cleared with the scene. */
  private soundTimers: number[] = [];
  private readonly confirmDialog = byId<HTMLDialogElement>('confirm-dialog');
  private readonly packDoneDialog = byId<HTMLDialogElement>('pack-done-dialog');
  private readonly confirmTitle = byId<HTMLHeadingElement>('confirm-title');
  private readonly confirmMessage = byId<HTMLParagraphElement>('confirm-message');
  private readonly confirmNote = byId<HTMLParagraphElement>('confirm-note');
  private readonly confirmOk = byId<HTMLButtonElement>('confirm-ok');
  private readonly confirmCancel = byId<HTMLButtonElement>('confirm-cancel');
  private readonly shareButton = byId<HTMLButtonElement>('share-button');
  private readonly shareDialog = byId<HTMLDialogElement>('share-dialog');
  private readonly shareLink = byId<HTMLInputElement>('share-link');
  private readonly shareStatus = byId<HTMLParagraphElement>('share-status');
  private readonly copyShareButton = byId<HTMLButtonElement>('copy-share-button');
  private readonly shareSeed = byId<HTMLInputElement>('share-seed');
  private readonly shareSeedField = byId<HTMLDivElement>('share-seed-field');
  private readonly shareLinkField = byId<HTMLDivElement>('share-link-field');
  private readonly copySeedButton = byId<HTMLButtonElement>('copy-seed-button');
  private readonly sharePaste = byId<HTMLInputElement>('share-paste');
  private readonly sharePasteOpen = byId<HTMLButtonElement>('share-paste-open');
  private readonly sharePasteStatus = byId<HTMLParagraphElement>('share-paste-status');
  private readonly galleryButton = byId<HTMLButtonElement>('gallery-button');
  private readonly galleryMore = byId<HTMLButtonElement>('gallery-more');
  /** The last finished board on its way to the store: the gallery and the backup wait for it. */
  private mosaicSaving: Promise<unknown> = Promise.resolve();
  private readonly backupStatus = byId<HTMLParagraphElement>('backup-status');
  private readonly restoreFile = byId<HTMLInputElement>('restore-file');
  /** True once a backup is in place and the page is about to start again: nothing may be saved over it. */
  private restoring = false;
  private readonly galleryDescription = byId<HTMLParagraphElement>('gallery-description');
  private readonly galleryDialog = byId<HTMLDialogElement>('gallery-dialog');
  private readonly galleryList = byId<HTMLDivElement>('gallery-list');
  private readonly galleryEmpty = byId<HTMLParagraphElement>('gallery-empty');
  private readonly galleryClearButton = byId<HTMLButtonElement>('gallery-clear');
  private readonly packsButton = byId<HTMLButtonElement>('packs-button');
  private readonly packsDialog = byId<HTMLDialogElement>('packs-dialog');
  private readonly packList = byId<HTMLDivElement>('pack-list');
  /** The same packs as a drop-down, shown in place of the list on a phone. */
  private readonly packSelect = byId<HTMLSelectElement>('pack-select');
  private readonly packTitle = byId<HTMLHeadingElement>('pack-title');
  private readonly packBlurb = byId<HTMLParagraphElement>('pack-blurb');
  private readonly packProgress = byId<HTMLElement>('pack-progress');
  private readonly packPictures = byId<HTMLDivElement>('pack-pictures');
  private developerView!: DeveloperView;
  private readonly packNextButton = byId<HTMLButtonElement>('pack-next');
  // Empty until a pack is chosen, so the menu opens on the first pack shown (the holiday pack while its theme is on).
  private selectedPackId = '';

  constructor() {
    this.settings = loadSettings();
    this.boardZoom = new BoardZoom({
      board: this.board,
      viewport: this.viewport,
      touchScreen: this.touchScreen,
      puzzleSize: () => this.game?.puzzle ?? null,
      beforePinch: () => {
        this.cancelPendingBoardPress();
        this.finishMultiSelect();
      },
      suppressTapsUntil: (time) => {
        this.suppressBoardTapUntil = time;
      },
      announce: (message) => this.announce(message),
      focusActiveCell: () => this.focusCell(this.activeIndex),
    });

    hydrateIcons();
    this.overlaySpinner.innerHTML = pawStepsSvg();
    byId('busy-spinner').innerHTML = pawStepsSvg();
    applyTheme(shownColors(this.settings).theme);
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

    this.buildPresetStrips();
    this.buildDifficultyList();
    this.buildTafLevels();
    this.themeEditor = new ThemeEditor({
      savedTheme: () => this.settings.theme,
      openDialog: (dialog, focusSelector) => this.openDialog(dialog, focusSelector),
      announce: (message) => this.announce(message),
      save: (theme) => {
        this.settings.theme = cloneTheme(theme);
        this.settings.themePreset = themePresetId(theme);
        this.showOwnColors();
      },
    });
    this.settings.musicFormat = this.musicPlayer.playableFormat(this.settings.musicFormat);
    // The game opens with its title music, which waits until the music is on (owner, 2026-12-29).
    if (this.queuedTracks().includes(DEFAULT_MUSIC_TRACK_ID)) this.settings.musicTrack = DEFAULT_MUSIC_TRACK_ID;
    this.buildSeasonList();
    this.buildMusicControls();
    this.buildMusicCredits();
    this.wireDialogs();
    this.wireEvents();
    // A dialog that closes gives the back button back to the board.
    document.addEventListener('close', () => this.syncBack(), true);
    // Escape is no back button: on the board it must not undo, or open the tutorial again.
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.backWatcher && !document.querySelector('dialog:modal')) event.preventDefault();
    });
    this.setupAudioUnlock();
    this.setupInstallPrompt();
    this.wirePause();
    this.tutorial = new Tutorial({
      open: (dialog) => {
        this.forgetTutorial();
        // No music while it is open (owner, 2026-12-27), and it goes on afterwards if the player has it on. But music turned on
        // on the first page plays on (owner, 2026-12-28).
        this.setNoSeasonsYet(this.fromFirstPage);
        this.musicPlayer.setWaiting(!this.fromFirstPage);
        this.openDialog(dialog, '#tutorial-title');
        allowOnlyCat(MOWZER);
      },
      // The first page opens over the tutorial before that goes, so that the game does not show in between.
      backToStart: () => {
        if (this.fromFirstPage) this.openDialog(this.firstDialog, '#first-title');
      },
      closed: () => {
        allowOnlyCat(null);
        // Back at the first page: the tutorial is still to come.
        if (this.firstDialog.open) return;
        this.setNoSeasonsYet(false);
        this.musicPlayer.setWaiting(false);
        markWelcomeSeen();
      },
      cat: () => FIRST_CAT,
      still: () => this.reducedMotion(),
      sound: (state) => this.playCellSound(state),
      win: (cells, width, from, done) => this.playTutorialWin(cells, width, from, done),
      goOn: (way) => this.goOnFromTutorial(way),
    });
    // The tour starts from its own button in Game Information.
    new Tour({
      beforeStart: () => {
        markWelcomeSeen();
        this.appMenu.hidden = true;
        this.menuButton.setAttribute('aria-expanded', 'false');
        this.setTouring(true);
      },
      afterEnd: () => {
        this.setTouring(false);
        // However it ended, a tour from the last page of the tutorial leads back there (TAF, 2027-01-02).
        if (this.tourFromTutorial) this.tutorial.openAtEnd();
        this.tourFromTutorial = false;
      },
      appShell: () => this.appShell(),
      wayTo: this.wayTo,
      menuButton: () => this.menuButton,
      fallbackFocus: () =>
        this.settings.headerCollapsed ? this.expandHeaderButton : this.menuButton,
      announce: (message) => this.announce(message),
    });
    this.setupUpdateCheck();
    this.setupBookmark();
    this.setupCatNap();
    this.setupHeaderAndMenu();
    // Refit the board when its space changes: the top bar folds, a hint opens,
    // the phone turns.
    if ('ResizeObserver' in window) {
      let lastSize = '';
      new ResizeObserver(() => {
        const size = `${this.viewport.clientWidth}x${this.viewport.clientHeight}`;
        if (size === lastSize) return;
        lastSize = size;
        this.boardZoom.fitBoard();
        // The board has moved: a cat asleep beside it would no longer be beside it.
        this.resetIdle();
      }).observe(this.viewport);
    }
    // The win sheet sits over the bottom of the screen: while it is open the layout
    // leaves it that much room, and the board refits above it.
    const makeWinRoom = () => this.makeWinRoom();
    new MutationObserver(makeWinRoom).observe(this.winDialog, {
      attributes: true,
      attributeFilter: ['open'],
    });
    if ('ResizeObserver' in window) new ResizeObserver(makeWinRoom).observe(this.winDialog);
    const collapse = byId<HTMLButtonElement>('win-collapse');
    const setCollapsed = (collapsed: boolean) => {
      this.endCatPlay();
      this.watchReplay.hidden = !this.game?.trail.length;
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
    this.watchReplay.addEventListener('click', () => this.startCatPlay('replay'));
    this.watchSolve.addEventListener('click', () => this.startCatPlay('solve'));
    this.watchStop.addEventListener('click', () => {
      this.endCatPlay();
      this.watchSolve.focus({ preventScroll: true });
    });
    this.syncSettingsControls();
    this.musicPlayer.setEnabled(this.settings.music);
    this.openFirstBoard();
    this.maybeShowWelcome();
    this.boardZoom.updateButtons();
    window.setInterval(() => this.renderSolveTimer(), 500);
    const clockWatch = new MutationObserver(() => this.syncSolveClock());
    for (const dialog of document.querySelectorAll('dialog')) clockWatch.observe(dialog, { attributes: true, attributeFilter: ['open'] });
    clockWatch.observe(byId('tour'), { attributes: true, attributeFilter: ['hidden'] });
    // A page left open overnight, or woken from the background, moves the daily on to the new day.
    window.setInterval(() => this.refreshDailyIfNewDay(), 60_000);
    window.addEventListener('focus', () => this.refreshDailyIfNewDay());
    window.addEventListener('pageshow', () => this.refreshDailyIfNewDay());
    // Time away from the app does not count towards the solve.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.pauseSolveClock();
        return;
      }
      this.refreshDailyIfNewDay();
      if (this.solveTimerStarted && !this.locked) {
        this.startSolveClock();
      }
      this.renderSolveTimer();
    });
  }

  /**
   * The board on the page at the start. A board from a holiday's pack waits a moment for its season, for its name and
   * number; it opens all the same when that cannot be had.
   */
  private openFirstBoard(): void {
    const fetched = this.fetchSeasons();
    window.setTimeout(keepAllOffline, 4000);
    // Today's special, so that it is here when the daily is opened, or won.
    void this.fetchSpecial(dateFromDayLabel(loadGame()?.puzzle.daily ?? '') ?? new Date());
    window.setTimeout(keepDailyOffline, 6000);
    const season = seasonOfPack(loadGame()?.puzzle.pack);
    if (!season || isSeasonReady(season)) {
      this.loadOrCreate();
      return;
    }
    const patience = new Promise<void>((resolve) => window.setTimeout(resolve, 2500));
    const own = loadSeason(season).then(() => fetched);
    void Promise.race([own, patience]).then(() => this.loadOrCreate());
    void own.then(() => this.refreshNewPuzzleLabels());
  }

  /** Fetches the seasons that are on and not here yet. False when one could not be had. */
  private async fetchSeasons(): Promise<boolean> {
    const results = await Promise.all(this.playing.seasons.map(({ id }) => id).filter((id) => !isSeasonReady(id)).map((id) => loadSeason(id)));
    return results.every(Boolean);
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
        'Your board in progress will be replaced. Keep playing to finish it first.',
        'Open shared',
      );
      return;
    }

    if (saved) {
      this.restoreSavedGame(saved);
      this.firstRunCandidate = hasBegunWelcome();
      return;
    }

    this.firstRunCandidate = true;
    // Who comes from the tutorial for the first time finds a small Relaxing board (owner, 2026-12-28).
    this.startNewPuzzle(hasSeenWelcome() ? generationParams(this.settings) : smallRelaxing(), false, false);
  }

  /** Put a saved board back on screen with its timer, stats, undo steps and bookmark. */
  private restoreSavedGame(saved: NonNullable<ReturnType<typeof loadGame>>): void {
    this.firstRunCandidate = false;
    this.game = new GameState(saved.puzzle, saved.cells);
    this.game.history = saved.play.history;
    this.game.future = saved.play.future;
    this.game.trail = saved.play.trail ?? saved.play.history.slice();
    if (saved.play.bookmark) this.game.bookmark = saved.play.bookmark;
    this.activeIndex = 0;
    this.boardZoom.reset();
    this.locked = false;
    this.winShown = false;
    this.solveTimeMs = saved.elapsedMs;
    this.finalTimeMs = saved.elapsedMs;
    this.scoreSaved = saved.scoreSaved;
    this.hintsUsed = saved.hintsUsed;
    this.checkedMarks = '';
    this.runStats = {
      mistakes: saved.mistakes,
      moves: saved.moves,
      checksUsed: saved.checksUsed,
    };
    this.recentEdits = [];
    this.solveTimerStarted = saved.elapsedMs > 0;
    this.solveClockStartedAt = null;
    this.renderBoard();
    this.updateUndoRedo();
    this.updateHintButton();
    this.updateDifficultyChip();
    this.boardZoom.updateButtons();
    this.updateStatus();
    if (this.game.isComplete()) {
      this.locked = true;
      this.winShown = true;
      this.statusText.textContent = 'Puzzle complete. Every clue is met.';
      this.updateUndoRedo();
      this.updateHintButton();
      this.finalTimeMs = Math.max(1, saved.elapsedMs + this.helpPenaltyMs());
      this.markDailySolved(saved.puzzle);
      this.updateDailyHeaderState();
      this.saveMosaic(saved.puzzle, this.isTimedGame() ? this.finalTimeMs : saved.elapsedMs);
      this.prepareScorePanel(saved.puzzle, this.finalTimeMs);
      // A finished board is on its win sheet after a reload too.
      window.setTimeout(() => this.keepWinSheet(), 80);
    } else if (this.solveTimerStarted) {
      this.startSolveClock();
    }
    this.renderSolveTimer();
  }

  /**
   * The first thing a new player sees is a page with the music and the colors (owner, 2026-12-28), and then the tutorial (owner,
   * 2026-12-27). They come at each opening until the tutorial was left (owner, 2026-12-28), and then not by themselves again. With
   * Developer View on they never do (owner, 2026-12-31).
   */
  private maybeShowWelcome(): void {
    if (!this.firstRunCandidate || hasSeenWelcome() || developerRemembered()) return;
    this.setNoSeasonsYet(true);
    // The first music that a new player hears is the title music (owner, 2026-12-29).
    if (!hasBegunWelcome()) this.musicPlayer.setTrack(DEFAULT_MUSIC_TRACK_ID, false);
    markWelcomeBegun();
    this.openDialog(this.firstDialog, '#first-title');
  }

  private wireFirstPage(): void {
    // Before the tutorial has its own listener on that button.
    byId('tutorial-button').addEventListener('click', () => {
      this.fromFirstPage = false;
    });
    // The tutorial comes over this page before it goes, so that the game does not show in between.
    const startTutorial = () => {
      this.fromFirstPage = true;
      this.tutorial.start();
    };
    byId('first-next').addEventListener('click', () => {
      startTutorial();
      this.firstDialog.close();
    });
    this.wireMusicButton(byId<HTMLButtonElement>('first-music-button'));
    this.firstRandom.addEventListener('change', () => {
      this.setRandomAll(this.firstRandom.checked);
      if (!this.settings.randomAll) this.showOwnColors();
    });
    this.firstFollow.addEventListener('change', () => this.followFromFirstPage(this.firstFollow.checked));
    // Only for a browser that does not know closedby: Escape and the back button are no way out.
    this.firstDialog.addEventListener('cancel', (event) => event.preventDefault());
    this.firstDialog.addEventListener('close', () => {
      // The event comes a moment later: the back button may have opened it again already.
      if (!this.firstDialog.open && !byId<HTMLDialogElement>('tutorial-dialog').open) startTutorial();
    });
  }

  private buildPresetStrips(): void {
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
      for (const [nr, strip] of this.presetStrips.entries()) strip.append(nr ? button.cloneNode(true) : button);
    }
    // One line for each name on the first page; Settings has the whole name (owner, 2027-01-02).
    const contrast = this.presetStrips[1]!.querySelector('[data-preset="contrast"]')!;
    contrast.querySelector('.preset-name')!.textContent = 'Contrast';
    contrast.setAttribute('aria-label', 'High Contrast');
  }

  /** The first page's box for the colors of the seasons: the chosen palette takes turns with them, or is locked. It is the one that shows here. */
  private followFromFirstPage(on: boolean): void {
    // Grayed out by Random everything!: a touch turns only that off, as in Settings.
    if (this.settings.randomAll) this.setRandomAll(false);
    else this.settings.lockedColors = on ? '' : ownColors(this.settings).id;
    this.showOwnColors();
  }

  private syncPresetStrip(): void {
    // The player's own choice is marked, whichever colors show now.
    const activeId = ownColors(this.settings).id;
    for (const button of this.presetStrips.flatMap((strip) => [...strip.querySelectorAll<HTMLButtonElement>('[data-preset]')])) {
      button.setAttribute('aria-pressed', String(button.dataset.preset === activeId));
    }
    const { randomAll } = this.settings;
    this.firstRandom.checked = randomAll;
    this.firstFollow.checked = !this.settings.lockedColors;
    this.firstFollow.setAttribute('aria-disabled', String(randomAll));
    if (randomAll) for (const button of this.presetStrips[1]!.querySelectorAll('[data-preset]')) button.setAttribute('aria-pressed', 'false');
  }

  /** One radio button with a name and a short line under it. */
  private choiceOption(
    group: string,
    value: string,
    name: string,
    meta: string | null,
    data: Record<string, string>,
  ): HTMLLabelElement {
    const label = document.createElement('label');
    label.className = 'choice-option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = group;
    input.value = value;
    Object.assign(input.dataset, data);
    const text = document.createElement('span');
    text.className = 'choice-text';
    const title = document.createElement('span');
    title.className = 'choice-name';
    title.textContent = name;
    text.append(title);
    if (meta) {
      const line = document.createElement('span');
      line.className = 'choice-meta';
      line.textContent = meta;
      text.append(line);
    }
    label.append(input, text);
    return label;
  }

  /** The Size radio buttons: the four presets, then Custom. */
  private buildDifficultyList(): void {
    this.difficultyPresetList.replaceChildren();
    for (const preset of DIFFICULTY_PRESETS) {
      this.difficultyPresetList.append(
        this.choiceOption('board-size', preset.id, preset.name, `${preset.width} × ${preset.height}`, {
          difficulty: preset.id,
        }),
      );
    }
    this.difficultyPresetList.append(
      this.choiceOption('board-size', 'custom', 'Custom', 'Any size', {
        difficulty: 'custom',
      }),
    );
  }

  /** The Difficulty radio buttons, easiest first; the names say enough on their own. */
  private buildTafLevels(): void {
    this.tafLevelList.replaceChildren();
    for (const level of TAF_LEVELS) {
      this.tafLevelList.append(
        this.choiceOption('board-difficulty', level, TAF_LEVEL_NAMES[level], null, {
          tafLevel: level,
        }),
      );
    }
  }

  /** The corner icon opens About, or plays the next animation (animation-tour.ts) in Developer View. */
  private wireDeveloperView(): void {
    const aboutLabel = this.aboutButton.getAttribute('aria-label') ?? '';
    let tour: AnimationTour | null = null;
    const apply = (on: boolean) => {
      this.aboutButton.setAttribute('aria-label', on ? 'Next animation' : aboutLabel);
      if (on) this.aboutButton.removeAttribute('aria-haspopup');
      else this.aboutButton.setAttribute('aria-haspopup', 'dialog');
      if (!on) tour?.close();
    };
    this.developerView = new DeveloperView(
      {
        toggle: byId<HTMLInputElement>('developer-toggle'),
        form: byId<HTMLFormElement>('developer-form'),
        code: byId<HTMLInputElement>('developer-code'),
        hashes: byId<HTMLElement>('developer-hashes'),
        status: byId<HTMLElement>('developer-status'),
      },
      (on) => {
        apply(on);
        // May the Fourth shows on other days too in Developer View.
        this.showToday();
      },
    );
    apply(this.developerView.isOn());
    this.settingsDialog.addEventListener('close', () => this.developerView.closeQuestion());
    this.aboutButton.addEventListener('click', () => {
      if (!this.developerView.isOn()) {
        this.openAbout();
        return;
      }
      tour ??= createAnimationTour(document.querySelector<HTMLElement>('.brand-copy')!, {
        play: (stop) => this.previewAnimation(stop),
        playDay: (month, date, year) => this.previewDay(month, date, year),
        playPause: (act, coat) => this.previewPause(act, coat),
        stop: () => this.clearPreview(),
      });
      tour.next();
    });
  }

  private wireDialogs(): void {
    const dialogs = Array.from(document.querySelectorAll<HTMLDialogElement>('dialog'));
    for (const dialog of dialogs) {
      dialog.addEventListener('click', (event) => {
        // The win sheet stays until another puzzle starts, and the first page until Next.
        if (event.target !== dialog || dialog === this.winDialog || dialog === this.firstDialog) return;
        if (performance.now() - this.dialogOpenedAt > DIALOG_SETTLE_MS) dialog.close();
      });
      dialog.addEventListener('close', () => {
        const previous = this.dialogReturnFocus.get(dialog);
        const active = document.activeElement;
        // The close event can arrive after the player has moved on. Only return
        // focus when it is still on the dialog or the page itself.
        const focusIsFree =
          active === null || active === document.body || dialog.contains(active);
        if (previous && previous.isConnected && !previous.hidden && focusIsFree) {
          previous.focus({ preventScroll: true });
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

    this.wireDeveloperView();
    this.wireFirstPage();
    this.aboutExit.addEventListener('click', () => this.exitGame());
    // The name does what the icon beside it does, which is the button for keys and screen readers.
    document.querySelector<HTMLElement>('.brand-copy')!.addEventListener('click', () => this.aboutButton.click());
    // Exit game can close the window only while its history has one entry. A followed link would add one.
    document.querySelector<HTMLAnchorElement>('.skip-link')!.addEventListener('click', (event) => {
      event.preventDefault();
      byId('board').focus();
      byId('board').scrollIntoView();
    });
    // A game on the Home Screen of an iPhone cannot close itself: it is swiped away, as every app there.
    this.aboutExit.hidden = this.isIos && this.isStandalone;
    byId('help-exit').hidden = this.aboutExit.hidden;

    document.addEventListener('pointerup', (event) => this.stopCelebration(event.target), { capture: true });
    document.addEventListener('keydown', (event) => {
      if (!['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) this.stopCelebration(event.target);
    }, { capture: true });
    this.winDialog.addEventListener('close', () => {
      this.celebrationRun += 1;
      this.lowerCelebration();
      this.celebrationLayer.replaceChildren();
      this.audio.stopEngines();
    });

    this.confirmDialog.addEventListener('close', () => {
      this.pendingAction = null;
    });
  }

  private wireEvents(): void {
    byId('settings-button').addEventListener('click', () => this.openSettings());
    this.scoresButton.addEventListener('click', () => this.openScores());
    this.statsButton.addEventListener('click', () => this.openStats());
    this.boardInfoButton.addEventListener('click', () => this.openBoardInfo());
    // A phone has no mouse and no keys: Settings leaves out what is for them.
    const computer = window.matchMedia(COMPUTER_SCREEN);
    const showComputer = () => {
      byId('settings-computer').hidden = !computer.matches;
    };
    showComputer();
    // A tablet can be given a mouse, or lose it, while the game is open.
    computer.addEventListener('change', showComputer);
    // Each is the last thing on its page: opened there, it would show nothing until the player scrolls.
    for (const id of ['help-more', 'help-computer']) {
      const fold = byId<HTMLDetailsElement>(id);
      fold.addEventListener('toggle', () => {
        if (fold.open) fold.scrollIntoView({ block: 'start' });
      });
    }
    byId('help-button').addEventListener('click', () => this.openHelp());
    byId('rules-button').addEventListener('click', () => this.openRules());
    linkNames(this.helpDialog, this.wayTo);
    linkNames(byId('rules-dialog'), this.wayTo);
    linkNames(this.settingsDialog, this.wayTo);
    byId('credits-button').addEventListener('click', () => this.openCredits());
    byId('about-credits').addEventListener('click', () => this.openCredits());
    byId('settings-credits-button').addEventListener('click', () => this.openCredits());
    byId('help-credits-button').addEventListener('click', () => this.openCredits());
    this.customizeThemeButton.addEventListener('click', () => {
      this.themeEditor.open();
    });
    byId('high-contrast-button').addEventListener('click', () => {
      // High Contrast is an accessibility escape hatch: it leaves holiday colors first.
      // It stays, too: colors that take turns would take it away with the next puzzle.
      if (this.settings.randomAll) this.setRandomAll(false);
      this.leaveSeasons();
      this.applyPreset('contrast');
    });
    this.seasonList.addEventListener('change', (event) => this.onSeasonChange(event));
    this.standardTooToggle.addEventListener('change', () =>
      this.setStandardToo(this.standardTooToggle.checked),
    );
    // Two boxes for one choice: checking one clears the other, and clearing one checks the other (owner, 2026-12-29).
    for (const toggle of [this.colorLockToggle, this.colorFollowToggle, this.tipLockToggle, this.tipFollowToggle]) {
      toggle.addEventListener('change', () => {
        // Grayed out by Random everything!: a touch turns that off, and both are as the player left them.
        if (this.settings.randomAll) this.setRandomAll(false);
        else this.setColorLock(toggle.checked === (toggle === this.colorLockToggle || toggle === this.tipLockToggle));
      });
    }
    for (const toggle of [this.randomAllToggle, this.tipRandomToggle]) toggle.addEventListener('change', () => this.setRandomAll(toggle.checked));

    this.difficultyChip.addEventListener('click', () => this.openDifficulty());
    this.newPuzzleButton.addEventListener('click', () => {
      if (this.busySince > 0) this.showBusy();
      else this.requestNewPuzzle();
    });
    this.busyOk.addEventListener('click', () => this.busyDialog.close());
    this.hintButton.addEventListener('click', () => this.showHint());
    this.hintCopy.addEventListener('scroll', () => this.markHintScroll(), { passive: true });
    this.hintShowButton.addEventListener('click', () => this.useHint());
    this.hintCloseButton.addEventListener('click', () => this.closeHintPanel());
    this.checkButton.addEventListener('click', () => this.checkMistakes());
    this.checkStatus.addEventListener('click', () => this.clearMistakeMark());
    this.checkShowButton.addEventListener('click', (event) => {
      event.stopPropagation();
      this.useCorrection();
    });
    for (const [button, act] of [[this.checkBackButton, () => this.rollBack()], [this.checkFixButton, () => this.fixTiles()]] as const) {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        act();
      });
    }
    this.dailyChoice.addEventListener('change', () => {
      this.dailyPicked = true;
      this.syncDifficultySelection();
    });
    this.dailyHeaderButton.addEventListener('click', () => this.startDailyPuzzle());
    this.wireMusicButton(this.headerMusicButton);
    this.shareButton.addEventListener('click', () => this.openShare());
    this.copyShareButton.addEventListener('click', () => this.copyShareField(this.shareLink, 'link'));
    this.copySeedButton.addEventListener('click', () => this.copyShareField(this.shareSeed, 'seed'));
    this.sharePasteOpen.addEventListener('click', () => this.openPastedSeed());
    this.sharePaste.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      this.openPastedSeed();
    });
    this.galleryButton.addEventListener('click', () => this.openGallery());
    this.packsButton.addEventListener('click', () => this.openPacks());
    this.packList.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>('[data-pack]');
      if (button?.dataset.pack) this.showPack(button.dataset.pack);
    });
    this.packSelect.addEventListener('change', () => this.showPack(this.packSelect.value));
    this.packPictures.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>('[data-picture]');
      if (button?.dataset.picture) this.startPackPicture(this.selectedPackId, button.dataset.picture);
    });
    this.packNextButton.addEventListener('click', () => {
      const id = this.packNextButton.dataset.picture;
      if (id) this.startPackPicture(this.selectedPackId, id);
    });
    this.galleryClearButton.addEventListener('click', () => void this.confirmClearGallery());
    this.galleryMore.addEventListener('click', () => void this.showMoreMosaics());
    byId('backup-button').addEventListener('click', () => void this.saveBackup());
    byId('restore-button').addEventListener('click', () => this.restoreFile.click());
    this.restoreFile.addEventListener('change', () => {
      const file = this.restoreFile.files?.[0];
      // Emptied, so that the same file can be chosen again.
      if (file) void this.openBackup(file).finally(() => (this.restoreFile.value = ''));
    });
    this.undoButton.addEventListener('click', () => this.undo());
    this.redoButton.addEventListener('click', () => this.redo());

    for (const strip of this.presetStrips) strip.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>('[data-preset]');
      // A palette of the first page takes the place of Random everything!
      if (button?.dataset.preset && strip === this.presetStrips[1] && this.settings.randomAll) this.setRandomAll(false);
      if (button?.dataset.preset) this.applyPreset(button.dataset.preset);
    });

    this.bookmarkIconSelect.addEventListener('change', () => {
      const choice = this.bookmarkIconSelect.value as BookmarkIcon;
      this.settings.bookmarkIcon =
        choice === 'bookmark' || choice === 'flag' ? choice : 'star';
      this.updateBookmarkIcon();
      saveSettings(this.settings);
      this.announce(`${BOOKMARK_ICON_LABELS[this.settings.bookmarkIcon]} bookmark icon selected.`);
    });
    this.galleryLimitSelect.addEventListener('change', () => {
      this.settings.galleryLimit = oneOf(GALLERY_LIMITS, Number(this.galleryLimitSelect.value), DEFAULT_GALLERY_LIMIT);
      saveSettings(this.settings);
      const limit = this.settings.galleryLimit;
      this.announce(`Your mosaics keeps ${limit ? `the last ${limit}` : 'all'} finished boards.`);
      if (!limit || limit > DEFAULT_GALLERY_LIMIT) this.askToKeep();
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
    this.sceneCaptionsToggle.addEventListener('change', () => {
      this.settings.sceneCaptions = this.sceneCaptionsToggle.checked;
      if (!this.settings.sceneCaptions) this.hideSceneCaption();
      saveSettings(this.settings);
      this.announce(
        this.settings.sceneCaptions ? 'Animation descriptions on.' : 'Animation descriptions off.',
      );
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
    this.shuffleEffectSelect.addEventListener('change', () => {
      const choice = normalizeShuffleEffect(this.shuffleEffectSelect.value);
      this.settings.shuffleEffect = choice;
      saveSettings(this.settings);
      this.announce(
        `${SHUFFLE_CHOICE_LABELS[this.settings.shuffleEffect]} selected for a new puzzle.`,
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
    this.tipTipsToggle.addEventListener('change', () => {
      this.settings.tipsEnabled = this.tipTipsToggle.checked;
      saveSettings(this.settings);
      this.applyFeaturePreferences();
    });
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
      this.settings.textSize = this.textSizeSelect.value === 'device' ? 'device' : normalizeTextSize(Number(this.textSizeSelect.value));
      applyTextSize(this.settings);
      saveSettings(this.settings);
      this.boardZoom.fitBoard();
      this.announce(this.settings.textSize === 'device' ? 'Text size as on your device.' : `Text size ${this.settings.textSize}%.`);
    });
    // The player may have been in the settings of the device meanwhile.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && applyTextSize(this.settings)) this.boardZoom.fitBoard();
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

    this.wireMusicButton(this.settingsMusicButton);
    this.musicVolume.addEventListener('input', () => {
      this.settings.musicVolume = Number(this.musicVolume.value) / 100;
      this.musicVolumeOutput.value = `${this.musicVolume.value}%`;
      this.musicPlayer.setVolume(this.settings.musicVolume);
      saveSettings(this.settings);
    });
    this.musicEachToggle.addEventListener('change', () => {
      this.settings.newMusicEach = this.musicEachToggle.checked;
      saveSettings(this.settings);
      this.announce(this.settings.newMusicEach ? 'Each puzzle starts new music.' : 'The same music plays on.');
    });
    this.musicAllToggle.addEventListener('change', () => this.setAllMusic(this.musicAllToggle.checked));
    this.musicTrackChoices.addEventListener('change', (event) =>
      this.onMusicChoiceChange(event),
    );
    this.musicFormatSelect.addEventListener('change', () => {
      const format = normalizeMusicFormat(this.musicFormatSelect.value);
      this.settings.musicFormat = format;
      saveSettings(this.settings);
      this.musicPlayer.setFormat(format);
      this.announce(format === 'opus' ? 'Using the music in the app.' : `Using the ${format.toUpperCase()} music.`);
    });
    this.soundToggle.addEventListener('change', () => this.setSoundEnabled(this.soundToggle.checked));
    this.soundDialogSound.addEventListener('change', () => this.setSoundEnabled(this.soundDialogSound.checked));
    this.soundDialogMusic.addEventListener('change', () => this.setMusicEnabled(this.soundDialogMusic.checked));
    byId('sound-all-settings').addEventListener('click', () => {
      this.soundDialog.close();
      // It may have been opened from there.
      if (!this.settingsDialog.open) this.openSettingsAt('#settings-sound-title');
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
    this.otherSizeButton.addEventListener('click', () => {
      const params = this.otherSize;
      if (!params) return;
      this.overlay.hidden = true;
      if (this.settings.difficulty === 'custom') {
        this.settings.customWidth = params.width;
        this.settings.customHeight = params.height;
        saveSettings(this.settings);
      }
      this.startNewPuzzle(params);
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
        if (!this.boardZoom.pinching) this.tapFromPointer(pending.index);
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
        this.boardZoom.resetPinch();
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
      this.boardZoom.resetPinch();
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => this.boardZoom.fitBoard(), 120);
    });
    window.addEventListener('blur', () => {
      this.activeTouchIds.clear();
      this.cancelPendingBoardPress();
      this.finishMultiSelect();
      this.boardZoom.resetPinch();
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

    this.difficultyPresetList.addEventListener('change', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      const difficulty = target.dataset.difficulty as DifficultyId | undefined;
      if (!difficulty) return;
      this.selectedDifficulty = difficulty;
      this.dailyPicked = false;
      this.syncDifficultySelection();
    });
    const updateCustom = () => {
      this.customDraft.width = clampCustomSize(Number(this.customWidthInput.value));
      this.customDraft.height = clampCustomSize(Number(this.customHeightInput.value));
      this.saveCustomDraft();
      this.syncDifficultySelection();
    };
    this.customWidthInput.addEventListener('input', updateCustom);
    this.customHeightInput.addEventListener('input', updateCustom);
    this.startPuzzleButton.addEventListener('click', () => this.startSelectedPuzzle());
    this.tafLevelList.addEventListener('change', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      const level = target.dataset.tafLevel;
      if (!isTafLevel(level) || target.disabled) return;
      this.selectedLevel = level;
      this.dailyPicked = false;
      this.syncDifficultySelection();
    });
    this.tafSeedStart.addEventListener('click', () => this.startTafSeed());
    this.tafSeedInput.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      this.startTafSeed();
    });
    this.tafSeedInput.addEventListener('input', () => this.syncTafSeedStatus());


    this.playAgainButton.addEventListener('click', () => this.restart());
    this.winNewGameButton.addEventListener('click', () => this.newGame());
    // These open over the win sheet, which is still there if the player changes their mind.
    this.winChooseLayoutButton.addEventListener('click', () => this.openDifficulty());
    this.winOtherPackButton.addEventListener('click', () => this.openPacks());
    this.winPackAgainButton.addEventListener('click', () => this.playPackAgain());
    byId('pack-done-other').addEventListener('click', () => {
      this.packDoneDialog.close();
      this.openPacks();
    });
    byId('pack-done-regular').addEventListener('click', () => {
      this.packDoneDialog.close();
      this.requestNewPuzzle(true);
    });
    byId('pack-done-choose').addEventListener('click', () => {
      this.packDoneDialog.close();
      this.openDifficulty();
    });
    byId('pack-done-cancel').addEventListener('click', () => this.packDoneDialog.close());
    this.packDoneDialog.addEventListener('close', () => {
      if (this.packDoneDialog.open) return;
      this.stopWaitingCat?.();
      this.stopWaitingCat = null;
    });
    this.confirmCancel.addEventListener('click', () => {
      this.confirmDialog.close();
      // Keep playing, asked from the last page of the tutorial: to the board.
      if (byId<HTMLDialogElement>('tutorial-dialog').open) this.leaveTutorial();
    });
    byId('confirm-ok').addEventListener('click', () => {
      const action = this.pendingAction;
      this.pendingAction = null;
      this.dialogReturnFocus.delete(this.confirmDialog);
      this.confirmDialog.close();
      action?.();
    });
  }

  private syncSettingsControls(): void {
    this.bookmarkIconSelect.value = this.settings.bookmarkIcon;
    this.galleryLimitSelect.value = String(this.settings.galleryLimit);
    this.updateBookmarkIcon();
    this.clueFeedbackSelect.value = this.settings.clueFeedback;
    this.patternToggle.checked = this.settings.patterns;
    this.tileMarksToggle.checked = this.settings.tileMarks;
    this.sceneCaptionsToggle.checked = this.settings.sceneCaptions;
    this.mistakeCheckToggle.checked = this.settings.mistakeCheck;
    this.syncMusicControls();
    this.soundToggle.checked = this.settings.sound;
    this.soundVolume.value = String(Math.round(this.settings.soundVolume * 100));
    this.soundVolumeOutput.value = `${this.soundVolume.value}%`;
    this.motionToggle.checked = this.settings.reduceMotion;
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
    this.tipTipsToggle.checked = settings.tipsEnabled;
    this.shuffleEffectSelect.value = settings.shuffleEffect;
    this.textSizeSelect.value = String(settings.textSize);
    this.screenOnToggle.checked = settings.keepScreenOn;
    if (!this.screenWake.supported) {
      this.screenOnToggle.disabled = true;
      this.screenOnHelp.textContent =
        'This browser cannot keep the screen on. Your device settings decide when it turns off.';
    }

    this.hintButton.hidden = !settings.hintsEnabled;
    if (!settings.hintsEnabled) this.hideHint();
    this.shareButton.hidden = !settings.shareEnabled;
    if (!settings.shareEnabled && this.shareDialog.open) this.shareDialog.close();
    this.galleryButton.hidden = !settings.galleryEnabled;
    this.galleryLimitSelect.disabled = !settings.galleryEnabled;
    if (!settings.galleryEnabled && this.galleryDialog.open) this.galleryDialog.close();
    if (!settings.keyboardSelection) this.clearSelection();
  }

  private updateDailyButton(): void {
    this.dailyDate.textContent = dailyLabel(new Date());
    this.updateDailyHeaderState();
  }

  /** Redraws the daily date and check mark once the player's calendar day has changed. */
  private refreshDailyIfNewDay(): void {
    if (dailyCompleteKey() !== this.dailyDayShown) this.updateDailyButton();
  }

  /** A completed daily gets a check mark and a muted calendar until the player's next day. */
  private updateDailyHeaderState(): void {
    this.dailyDayShown = dailyCompleteKey();
    const complete = isDailyComplete();
    this.dailyDone.hidden = !complete;
    this.dailyHeaderButton.classList.toggle('is-complete', complete);
    this.dailyHeaderButton.setAttribute(
      'aria-label',
      complete ? 'Daily mosaic complete' : 'Daily mosaic',
    );
    this.dailyHeaderButton.title = complete
      ? 'Today\u2019s daily mosaic is complete. Open it to play again.'
      : 'Open the daily mosaic';
  }

  private applyZoomControlsPreference(): void {
    const touch = this.touchScreen;
    const showButtons = !touch || this.settings.showZoomButtons;
    // Touch screens pinch and spread to zoom, so the row is not shown unless the
    // player turns the buttons on in Settings. That room goes to the board.
    this.boardTools.hidden = !showButtons;
    this.zoomButtonsRow.hidden = !touch;
    this.zoomButtonsToggle.checked = this.settings.showZoomButtons;
    this.boardZoom.showButtons(showButtons);
  }
  private applyHighScoresPreference(): void {
    const enabled = this.settings.highScores;
    this.highScoresToggle.checked = enabled;
    this.scoresButton.hidden = !enabled;
    this.winScorePanel.hidden = !enabled;
    if (!enabled && this.scoresDialog.open) this.scoresDialog.close();
    this.renderSolveTimer();
    this.updateHintButton();
  }

  /** What plays now: the player's choices, or everything there is with Random everything! */
  private get playing(): Settings {
    const played = playedSettings(this.settings);
    return this.noSeasonsYet ? { ...played, seasons: [], allMusic: false } : played;
  }

  private setNoSeasonsYet(on: boolean): void {
    if (this.noSeasonsYet === on) return;
    this.noSeasonsYet = on;
    const queue = this.queuedTracks();
    const stays = queue.includes(this.musicPlayer.getState().trackId);
    this.musicPlayer.setLibrary(queue, this.settings.musicTrack);
    // A track of a season gives way to any of the others, and that one plays on if music is on.
    if (!stays) this.musicPlayer.setTrack(pickRandomTrack(queue)?.id ?? '', true);
  }

  private updateHelpPreferences(): void {
    this.helpClueStep.textContent =
      this.settings.clueFeedback === 'fade'
        ? 'A clue number stays unfaded while any tile in its 3 × 3 area is unknown. When all the tiles in that area are filled or clear, the clue number fades if the clue is met. A red border means a failed clue: too many filled tiles, or too few.'
        : 'A clue stays unmarked while any tile in its 3 × 3 area is unknown. When all the tiles in that area are filled or clear, a small check appears if the clue is met. An exclamation point means a failed clue: too many filled tiles, or too few.';
  }

  /** The tracks music may play now: the checked ones that the seasons allow. */
  private queuedTracks(): string[] {
    return musicQueue(this.playing.musicTracks, activeHolidays(this.playing.seasons), this.playing.standardToo, this.playing.allMusic);
  }

  private canPlay(id: string): boolean {
    return canPlayTrack(id, activeHolidays(this.playing.seasons), this.playing.standardToo, this.playing.allMusic);
  }

  /** With a season on: the standard music and animations beside its own, or only its own. */
  private setStandardToo(too: boolean): void {
    this.settings.standardToo = too;
    if (too && !this.settings.musicTracks.some((id) => !isHolidayTrack(id))) this.checkEverydayTracks();
    saveSettings(this.settings);
    // The rotation may have been at a preset that no longer takes part.
    this.applyThemePreference();
    this.syncHolidayThemeControls();
    this.updateHelpPreferences();
    for (const input of this.musicChoiceInputs()) {
      input.checked = this.settings.musicTracks.includes(input.value);
    }
    this.syncMusicTrackOptions();
    // A track that may still play carries on.
    this.musicPlayer.setLibrary(this.queuedTracks(), this.settings.musicTrack);
    if (this.settings.music) this.musicPlayer.unlock();
    this.renderMusicStatus();
    this.announce(too ? 'Season and standard music and animations play.' : 'Only the season’s music and animations play.');
  }

  /** Every track of the game may play, or those of the seasons that are on and the standard ones. */
  private setAllMusic(all: boolean): void {
    this.settings.allMusic = all;
    // With none of what may play now checked, all of it is.
    if (!this.settings.musicTracks.some((id) => this.canPlay(id))) this.settings.musicTracks = [...this.settings.musicTracks, ...this.queuedTracks()];
    this.syncMusicControls();
    saveSettings(this.settings);
    if (this.settings.music) this.musicPlayer.unlock();
    this.announce(all ? 'All music plays.' : 'The music of your themes plays.');
  }

  private checkEverydayTracks(): void {
    this.settings.musicTracks = MUSIC_TRACKS.filter(
      (track) => !isHolidayTrack(track.id) || this.settings.musicTracks.includes(track.id),
    ).map((track) => track.id);
  }

  private buildMusicControls(): void {
    const list = document.createDocumentFragment();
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
      list.append(label);
    }
    this.musicTrackList.replaceChildren(list);
    this.syncMusicTrackOptions();
  }

  private buildMusicCredits(): void {
    const fragment = document.createDocumentFragment();
    for (const track of MUSIC_TRACKS) {
      const item = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = track.title;
      item.append(title);
      if (track.artist !== track.title) item.append(` — ${track.artist}`);
      const line = document.createElement('span');
      line.className = 'music-credit-line';
      line.textContent = track.creditLine;
      const links = document.createElement('span');
      links.className = 'music-credit-links';
      const source = document.createElement('a');
      source.href = track.sourceUrl;
      source.target = '_blank';
      source.rel = 'noreferrer';
      source.textContent = 'MountainMowzer.com';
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
    this.syncHeaderMusicButton();
    this.musicVolume.value = String(Math.round(this.settings.musicVolume * 100));
    this.musicVolumeOutput.value = `${this.musicVolume.value}%`;
    this.musicEachToggle.checked = this.playing.newMusicEach;
    this.musicAllToggle.checked = this.playing.allMusic;
    for (const toggle of [this.musicEachToggle, this.musicAllToggle]) toggle.disabled = this.settings.randomAll;
    this.musicTrackChoices.hidden = this.settings.randomAll;
    this.musicFormatSelect.value = this.settings.musicFormat;
    for (const input of this.musicChoiceInputs()) {
      input.checked = this.settings.musicTracks.includes(input.value);
    }

    this.syncMusicTrackOptions();
    this.musicPlayer.setVolume(this.settings.musicVolume);
    this.musicPlayer.setFormat(this.settings.musicFormat);
    this.musicPlayer.setLibrary(this.queuedTracks(), this.settings.musicTrack);
    this.musicPlayer.setTrack(this.settings.musicTrack, false);
    this.renderMusicStatus();
  }

  private syncMusicTrackOptions(): void {
    // Only tracks that may play now are offered.
    for (const input of this.musicChoiceInputs()) {
      const choice = input.closest<HTMLElement>('.music-choice');
      if (choice) choice.hidden = !this.canPlay(input.value);
    }
    const queue = this.queuedTracks();
    if (!queue.includes(this.settings.musicTrack)) {
      this.settings.musicTrack = MUSIC_TRACKS.find(({ id }) => queue.includes(id))!.id;
      saveSettings(this.settings);
    }
  }

  private onMusicChoiceChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.dataset.musicTrack) return;
    const choices = this.musicChoiceInputs();
    const ids = MUSIC_TRACKS.filter((track) =>
      choices.some((input) => input.checked && input.value === track.id),
    ).map((track) => track.id);
    const track = findMusicTrack(target.dataset.musicTrack);

    if (!ids.some((id) => this.canPlay(id))) {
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
        ? `${track?.title ?? 'The track'} plays again.`
        : `${track?.title ?? 'The track'} does not play any more.`,
    );
  }

  /**
   * Each press is the next of three steps: music off, all sound off, all on (owner, 2027-01-02). While the music plays, press and hold
   * goes to another song, at random (owner, 2026-12-29); while it does not, it opens the sound menu (owner, 2027-01-02).
   */
  private wireMusicButton(button: HTMLButtonElement): void {
    let timer = 0;
    let held = false;
    const letGo = () => window.clearTimeout(timer);
    const press = () => {
      letGo();
      held = false;
      timer = window.setTimeout(() => {
        held = true;
        navigator.vibrate?.(12);
        if (!this.settings.music) {
          this.openDialog(this.soundDialog, '#sound-title');
          return;
        }
        const before = this.settings.musicTrack;
        this.playMusic(this.randomTrack());
        if (this.settings.musicTrack !== before) this.showSongChanged(button);
      }, BUTTON_HOLD_MS);
    };
    button.addEventListener('pointerdown', (event) => {
      if (event.button === 0) press();
    });
    for (const name of ['pointerup', 'pointercancel', 'pointerleave', 'blur'] as const) button.addEventListener(name, letGo);
    // Space and Enter hold as a finger does. The browser would press Enter by itself, over and over: here both press when they are let go.
    let key = '';
    button.addEventListener('keydown', (event) => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      if (event.repeat) return;
      key = event.key;
      press();
    });
    button.addEventListener('keyup', (event) => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      letGo();
      if (event.key === key && !held) button.click();
      key = '';
      held = false;
    });
    button.addEventListener('blur', () => {
      key = '';
    });
    // The menu of the browser would come up under the finger.
    button.addEventListener('contextmenu', (event) => event.preventDefault());
    button.addEventListener('click', (event) => {
      // The end of a hold. A click with `detail` 0 comes from a key or a screen reader.
      if (held && event.detail !== 0) {
        held = false;
        return;
      }
      const { music, ...sounds } = soundAfterPress(this.settings);
      Object.assign(this.settings, sounds);
      this.audio.setSfxEnabled(this.settings.sound);
      this.setMusicEnabled(music);
      const words = soundWords(this.settings);
      const track = music ? findMusicTrack(this.settings.musicTrack) : null;
      this.announce(track ? `${words}. ${track.title}.` : `${words}.`);
      this.showSoundWords(button, words);
    });
  }

  /** Under the button for a moment, as its icon alone does not say what the press did. Whoever cannot see it has the announcement. */
  private showSoundWords(button: HTMLButtonElement, words: string): void {
    for (const old of document.querySelectorAll('.sound-words')) old.remove();
    const note = document.createElement('div');
    note.className = 'sound-words';
    note.setAttribute('aria-hidden', 'true');
    note.textContent = words;
    // A page that lies over the game has it in itself, or it would be under that.
    (button.closest('dialog') ?? document.body).append(note);
    const { left, width, bottom } = button.getBoundingClientRect();
    const half = note.offsetWidth / 2 + 8;
    note.style.left = `${Math.max(half, Math.min(document.documentElement.clientWidth - half, left + width / 2))}px`;
    note.style.top = `${bottom + 6}px`;
    note.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], 1900).onfinish = () => note.remove();
  }

  /** The switch for the sound effects, in Settings and in the sound menu. */
  private setSoundEnabled(on: boolean): void {
    this.settings.sound = on;
    // The player's own choice: the music button leaves it alone.
    this.settings.soundMuted = false;
    this.audio.setSfxEnabled(on);
    saveSettings(this.settings);
    this.syncHeaderMusicButton();
    this.renderMusicStatus();
    this.announce(on ? 'Sound effects on.' : 'Sound effects off.');
  }

  /** The button takes the color of the main buttons and fades back: another song plays, for who cannot hear it well (owner, 2026-12-29). Only color, so it shows with less motion too. */
  private showSongChanged(button: HTMLButtonElement): void {
    for (const old of button.getAnimations()) if (old.id === 'song-changed') old.cancel();
    const lit = { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--button-ink)' };
    button.animate([{ ...lit, offset: 0 }, { ...lit, offset: 0.4 }, {}], { duration: 1500, easing: 'ease-out', id: 'song-changed' });
  }


  /** The music comes back with a new puzzle, with another track unless the player wants to keep the one there was (owner, 2026-12-29). */
  private newMusicForPuzzle(): void {
    if (!this.settings.music) {
      this.musicPlayer.wake();
      return;
    }
    const track = this.playing.newMusicEach ? this.randomTrack() : null;
    if (track) {
      this.settings.musicTrack = track.id;
      saveSettings(this.settings);
    } else if (!this.musicPlayer.isHushed()) return;
    this.musicPlayer.fadeIn(this.settings.musicTrack);
  }

  private randomTrack(): MusicTrack | null {
    return pickRandomTrack(this.queuedTracks(), this.settings.musicTrack);
  }

  private playMusic(track: MusicTrack | null): void {
    if (!track) {
      this.announce('Keep at least one track checked.');
      return;
    }

    this.settings.music = true;
    this.settings.musicTried = true;
    this.settings.musicTrack = track.id;
    saveSettings(this.settings);
    this.musicPlayer.wake();
    this.syncHeaderMusicButton();
    this.musicPlayer.setLibrary(this.queuedTracks(), this.settings.musicTrack);
    this.musicPlayer.setTrack(track.id, false);
    this.musicPlayer.setEnabled(true);
    this.musicPlayer.unlock();
    this.renderMusicStatus();
    this.announce(`Playing ${track.title}.`);
  }

  /** One switch for music, from Settings or the music icon in the top bar. */
  private setMusicEnabled(on: boolean): void {
    this.settings.music = on;
    if (on) this.settings.musicTried = true;
    saveSettings(this.settings);
    if (on) this.musicPlayer.wake();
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
    const { music, sound } = this.settings;
    // Notes, crossed out without the music, and a crossed-out speaker without any sound.
    const icon = music || sound ? 'music' : 'sound';
    for (const button of [this.headerMusicButton, this.settingsMusicButton, byId('first-music-button')]) {
      button.setAttribute('aria-pressed', String(music));
      const slot = button.querySelector<HTMLElement>('.icon-slot')!;
      if (slot.dataset.icon === icon) continue;
      slot.dataset.icon = icon;
      setIcon(slot, icon);
    }
    const hold = music ? 'Press and hold for next track.' : 'Press and hold for sound menu.';
    for (const id of ['first-music-hold', 'settings-music-hold']) byId(id).textContent = hold;
    const next = soundAfterPress(this.settings);
    const press = music ? 'Turn music off' : !next.music ? 'Turn all sound off' : next.sound && !sound ? 'Turn music and sound on' : 'Turn music on';
    this.headerMusicButton.title = `${press}. ${hold}`;
    this.soundDialogMusic.checked = music;
    this.soundDialogSound.checked = sound;
    this.soundToggle.checked = sound;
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
      message = this.settings.sound ? 'Music is off.' : 'All sound is off.';
    } else if (state.error) {
      message =
        this.settings.musicFormat === 'opus'
          ? 'This track could not play. Press and hold for another, or choose another music format.'
          : `This track could not play. The ${this.settings.musicFormat.toUpperCase()} music needs an internet connection.`;
    } else if (state.blocked || !this.musicPlayer.isUnlocked()) {
      message = 'Music is on. Touch the screen or press a key to start.';
    } else if (state.playing && track) {
      message = `Now playing: ${track.title} · ${track.genre}.`;
    } else if (track) {
      message = `Ready: ${track.title}.`;
    } else {
      message = 'Music is on.';
    }
    if (this.musicNowPlaying.textContent !== message) {
      this.musicNowPlaying.textContent = message;
    }
  }

  private applyGameClasses(): void {
    document.documentElement.classList.add('large-clues');
    document.documentElement.classList.toggle('pattern-fills', this.settings.patterns);
    document.documentElement.classList.toggle('tile-marks', this.settings.tileMarks);
    document.documentElement.classList.toggle('clue-fade', this.settings.clueFeedback === 'fade');
    applyMotionPreference(this.settings);
  }

  private applyThemePreference(): void {
    applyTheme(shownColors(this.settings).theme);
    document.documentElement.classList.toggle('holiday-theme', this.playing.seasons.length > 0);
  }

  /** The colors the player just chose show at once, and take their turn with the seasons from here. */
  private showOwnColors(): void {
    this.settings.rotatedTo = ownColors(this.settings).id;
    if (this.settings.lockedColors) this.settings.lockedColors = this.settings.rotatedTo;
    saveSettings(this.settings);
    this.applyThemePreference();
    this.syncPresetStrip();
    this.syncHolidayThemeControls();
  }

  /** Locks the colors that show now, or lets them take turns again from there. A color choice after that is the new lock. */
  private setColorLock(on: boolean): void {
    const { id } = shownColors(this.settings);
    this.settings.rotatedTo = id;
    this.settings.lockedColors = on ? id : '';
    saveSettings(this.settings);
    this.applyThemePreference();
    this.syncHolidayThemeControls();
    this.announce(on ? 'Color palette locked.' : 'The colors follow the seasonal themes and your own palette.');
  }

  /** The name of the colors on screen: a holiday's, a preset's, or the player's own mix. */
  private shownColorsName(): string {
    const { id } = shownColors(this.settings);
    return findHoliday(id)?.name ?? THEME_PRESETS.find((preset) => preset.id === id)?.name ?? 'Your own';
  }

  /** Random everything! goes over every choice of colors, animations and music, and gives them all back when it is off. */
  private setRandomAll(on: boolean): void {
    this.settings.randomAll = on;
    this.settings.rotatedTo = on ? nextColors(this.settings) : '';
    saveSettings(this.settings);
    this.applyThemePreference();
    this.syncSettingsControls();
    if (this.settings.music) this.musicPlayer.unlock();
    this.announce(on ? 'Random everything on: colors, animations and music.' : 'Random everything off. Your own choices are back.');
    void this.fetchSeasons();
  }

  /** The next set of colors, for a new board. */
  private rotateColors(): void {
    if (rotationColors(this.settings).length < 2) return;
    this.settings.rotatedTo = nextColors(this.settings);
    saveSettings(this.settings);
    this.applyThemePreference();
    this.syncHolidayThemeControls();
  }

  /**
   * One row in Settings for each season: its switch, and a box for each of its holidays while it is on. All of them are
   * there for everyone (owner, 2026-12-23).
   */
  private buildSeasonList(): void {
    this.seasonList.replaceChildren(
      ...inOrder(new Date().getMonth()).flatMap((season) => {
        const row = document.createElement('label');
        row.className = 'switch-row';
        row.id = `season-${season.id}-row`;
        const copy = document.createElement('span');
        copy.className = 'switch-copy';
        const title = document.createElement('span');
        title.className = 'switch-title';
        title.textContent = season.name;
        const help = document.createElement('span');
        help.className = 'switch-help';
        help.id = `season-${season.id}-help`;
        // Empty and hidden (owner, 2026-12-29: no list of the holidays here), until a season cannot be fetched.
        help.hidden = true;
        copy.append(title, help);
        const toggle = document.createElement('input');
        toggle.type = 'checkbox';
        toggle.id = `season-${season.id}-toggle`;
        toggle.dataset.season = season.id;
        toggle.setAttribute('role', 'switch');
        toggle.setAttribute('aria-describedby', help.id);
        row.append(copy, toggle);
        const boxes = document.createElement('div');
        boxes.id = `season-${season.id}-holidays`;
        boxes.className = 'season-holidays';
        boxes.setAttribute('role', 'group');
        boxes.setAttribute('aria-label', `Holidays in ${season.name}`);
        for (const holiday of season.holidays) {
          const label = document.createElement('label');
          label.className = 'custom-choice';
          const box = document.createElement('input');
          box.type = 'checkbox';
          box.id = `holiday-${holiday.id}-toggle`;
          box.dataset.season = season.id;
          box.dataset.holiday = holiday.id;
          const name = document.createElement('span');
          name.textContent = holiday.name;
          label.append(box, name);
          boxes.append(label);
        }
        return [row, boxes];
      }),
    );
  }

  /**
   * Why a season could not be fetched. The app stays on the version it has until Check for updates, and the site keeps
   * the files of only so many versions (scripts/keep-seasons.mjs), so an old one may have to be updated first.
   */
  private async whyNoSeason({ name }: Season): Promise<string> {
    const { status } = await checkForUpdate();
    if (status === 'available') return `${name} needs the newest version of the game. Press Check for updates in Settings, then try again.`;
    return `${name} could not be downloaded. Check your connection; it comes once you are online.`;
  }

  private onSeasonChange(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const season = SEASONS.find(({ id }) => id === input.dataset.season);
    if (!season) return;
    const { seasons } = this.settings;
    const holiday = season.holidays.find(({ id }) => id === input.dataset.holiday);
    if (holiday) {
      const next = setHoliday(seasons, season.id, holiday.id, input.checked);
      const off = next.length < seasons.length ? ` ${season.name} is off.` : '';
      this.setSeasons(next, `${holiday.name} ${input.checked ? 'added' : 'left out'}.${off}`);
    } else {
      this.setSeasons(
        input.checked ? turnSeasonOn(seasons, season.id) : turnSeasonOff(seasons, season.id),
        input.checked
          ? `${season.name} on. Festive colors, music and animations.`
          : `${season.name} off. Standard colors, music and animations.`,
      );
    }
  }

  /** Every season off, for colors the player chose. */
  private leaveSeasons(): void {
    if (this.settings.seasons.length > 0) this.setSeasons([], 'Seasonal themes off.');
  }

  /** Changes what is checked in the seasons: colors, music, animations and pictures follow at once. */
  private setSeasons(seasons: SeasonOn[], message: string): void {
    const before = activeHolidays(this.settings.seasons);
    const now = activeHolidays(seasons);
    const added: HolidayId[] = now.filter((id) => !before.includes(id));
    this.settings.seasons = seasons;
    this.settings.rotatedTo = '';
    const fresh = holidayTrackIds(added);
    this.settings.musicTracks = [...new Set([...this.settings.musicTracks, ...fresh])];
    // A holiday's tracks cannot play without it, so restore every standard track if none is checked.
    if (now.length === 0 && this.settings.musicTracks.every(isHolidayTrack)) this.checkEverydayTracks();
    saveSettings(this.settings);
    this.applyThemePreference();
    this.syncSettingsControls();
    this.musicPlayer.setLibrary(this.queuedTracks(), this.settings.musicTrack);
    // The change is heard at once: the music goes on with a track of the holiday just added.
    this.musicPlayer.setTrack(pickRandomTrack(fresh.length > 0 ? fresh : [this.settings.musicTrack])?.id ?? this.settings.musicTrack, false);
    if (this.settings.music) this.musicPlayer.unlock();
    this.announce(message);
    void this.fetchSeasons().then(async (here) => {
      if (here) return;
      // Its row says why, and stays that way until the next change.
      for (const season of SEASONS) {
        if (isSeasonReady(season.id) || !this.settings.seasons.some(({ id }) => id === season.id)) continue;
        const problem = await this.whyNoSeason(season);
        const help = byId(`season-${season.id}-help`);
        help.textContent = problem;
        help.hidden = false;
        this.announce(problem);
      }
    });
  }

  private syncHolidayThemeControls(): void {
    const seasons = openSeasons(this.settings.seasons);
    const on = seasons.length > 0;
    for (const input of this.seasonList.querySelectorAll<HTMLInputElement>('input[data-season]')) {
      const season = seasons.find(({ id }) => id === input.dataset.season);
      const { holiday } = input.dataset;
      input.checked = holiday ? Boolean(season?.on.some((id) => id === holiday)) : Boolean(season);
      if (holiday) input.closest('label')!.hidden = !holidayOpen(holiday as HolidayId);
    }
    for (const season of SEASONS) {
      const { id } = season;
      // One holiday alone is the row itself: no box for it.
      byId(`season-${id}-holidays`).hidden = season.holidays.length < 2 || !seasons.some((each) => each.id === id);
      const help = byId(`season-${id}-help`);
      help.textContent = '';
      help.hidden = true;
    }
    const { randomAll } = this.settings;
    this.randomAllToggle.checked = this.tipRandomToggle.checked = randomAll;
    this.paletteChoices.hidden = randomAll;
    this.themeChoices.hidden = randomAll;
    const locked = lockedColors(this.settings) !== null;
    this.colorLockToggle.checked = this.tipLockToggle.checked = locked;
    this.colorFollowToggle.checked = this.tipFollowToggle.checked = !locked;
    for (const toggle of [this.colorLockToggle, this.colorFollowToggle, this.tipLockToggle, this.tipFollowToggle]) toggle.setAttribute('aria-disabled', String(randomAll));
    this.colorLockHelp.hidden = randomAll || !locked;
    this.colorLockHelp.textContent = `Locked: ${this.shownColorsName()} colors.`;
    this.holidayThemeNote.hidden = !on || locked;
    const shown = findHoliday(shownColors(this.settings).id)?.name;
    this.holidayThemeNote.textContent = shown ? `${shown} colors are on.` : 'Your own color palette is on.';
    this.syncPresetStrip();
    // Unless the theme plays only its own animations, the player's choice is the everyday one beside them.
    const only = onlySeasonEffects(this.playing);
    // Always in its place, so the switches under it never move; with no season on, the standard ones are all there is.
    this.standardTooToggle.disabled = !on;
    this.standardTooToggle.checked = !on || this.settings.standardToo;
    this.shuffleEffectSelect.disabled = only || randomAll;
    this.shuffleEffectSelect.value = only ? 'season' : this.playing.shuffleEffect;
  }

  private applyPreset(id: string): void {
    const preset = THEME_PRESETS.find((candidate) => candidate.id === id);
    if (!preset) return;
    this.settings.theme = cloneTheme(preset.theme);
    this.settings.themePreset = preset.id;
    this.showOwnColors();
    this.announce(`${preset.name} ${shownColors(this.settings).id === preset.id ? 'color palette applied' : 'saved as your own color palette'}.`);
  }

  /** How to Play (Text version). */
  private openRules(): void {
    this.openDialog(byId<HTMLDialogElement>('rules-dialog'), '#rules-title');
  }

  private openHelp(): void {
    this.openDialog(this.helpDialog, '#help-title');
  }

  private openSettings(): void {
    this.syncSettingsControls();
    this.openDialog(this.settingsDialog, '#settings-title');
  }

  /** Settings, open at one of its parts. */
  private openSettingsAt(selector: string): void {
    this.openSettings();
    const part = this.settingsDialog.querySelector<HTMLElement>(selector)!;
    // What only a computer has.
    if (part.closest('[hidden]')) return;
    for (let fold = part.closest('details'); fold; fold = fold.parentElement!.closest('details')) fold.open = true;
    const row = part.closest<HTMLElement>('summary, .switch-row, .field') ?? part;
    row.scrollIntoView({ block: 'start' });
    const focus = part.matches('input, select') ? part : row;
    if (focus.tabIndex < 0) focus.tabIndex = -1;
    focus.focus({ preventScroll: true });
  }

  /** Where a name in a text leads: to a page of the game, or to a part of Settings (owner, 2026-12-30). What only does something has no link. */
  private readonly wayTo: Way = (name) => {
    const parts: Record<string, string> = {
      Play: '#settings-play-title',
      'High scores': '#high-scores-toggle',
      Extras: '#settings-extras-title',
      'Color palette and themes': '#settings-theme-title',
      'Change color palette': '#settings-palette-title',
      'Lock my color palette': '#color-lock-toggle',
      'Use my pick plus seasonal palettes': '#color-follow-toggle',
      'Random everything!': '#random-all-toggle',
      'Seasonal themes': '.holiday-themes',
      'Music and sound': '#settings-sound-title',
      'Select Tracks': '#select-tracks-title',
      Accessibility: '#settings-access-title',
      'Text size': '#text-size',
      'Pattern fills': '#pattern-toggle',
      'Tile marks': '#tile-marks-toggle',
      'Describe animations': '#scene-captions-toggle',
      'Clue feedback': '#clue-feedback',
      'Reduce Motion/Animations': '#motion-toggle',
      Computer: '#settings-computer-title',
      'Keyboard block select': '#keyboard-select-toggle',
      'Back up and restore': '#settings-backup-title',
      'About and updates': '#settings-app-title',
      'Check for updates': '#update-button',
    };
    const pages: Record<string, () => void> = {
      Settings: () => this.openSettings(),
      'Game Information': () => this.openHelp(),
      'How to Play': () => this.openRules(),
      // How to install the game on a computer.
      'Computer/desktop': () => {
        this.openRules();
        const fold = byId<HTMLDetailsElement>('help-computer');
        const install = byId('help-install');
        const show = () => install.scrollIntoView({ block: 'start', behavior: 'instant' });
        // A fold that opens scrolls to its own top first.
        if (!fold.open) fold.addEventListener('toggle', show, { once: true });
        fold.open = true;
        install.tabIndex = -1;
        install.focus({ preventScroll: true });
        show();
      },
      'Choose puzzle': () => this.openDifficulty(),
      'Replay a seed': () => {
        this.openDifficulty();
        const seed = byId<HTMLDetailsElement>('taf-seed-field');
        seed.open = true;
        seed.scrollIntoView({ block: 'nearest' });
        this.tafSeedInput.focus({ preventScroll: true });
      },
      'Puzzle packs': () => this.openPacks(),
      'Your stats': () => this.openStats(),
      'Your mosaics': () => this.openGallery(),
      // Not in the menu while it is off.
      'Share this puzzle': () => (this.settings.shareEnabled ? this.openShare() : this.openSettingsAt('#share-toggle')),
      'Exit game': () => this.openAbout(),
    };
    const part = parts[name];
    return part ? () => this.openSettingsAt(part) : pages[name];
  };

  /** "Happy Holidays!" in About and Credits shows only in the holiday season; the date is read at each opening. */
  private showGreeting(dialog: HTMLDialogElement): void {
    dialog.querySelector<HTMLElement>('.about-greeting')!.hidden = !isHolidaySeason(new Date());
  }

  private openAbout(): void {
    this.showGreeting(this.aboutDialog);
    this.openDialog(this.aboutDialog, '#about-title');
  }

  /**
   * The last page of the tutorial (tutorial-end.ts). The back button leads from each of its ways back to it (owner, 2026-12-27). What opens
   * over it does so by itself; the tour and a puzzle leave it (`leaveTutorial`).
   */
  private goOnFromTutorial(way: WayOn): void {
    if (way === 'about') this.openAbout();
    else if (way === 'credits') this.openCredits();
    else if (way === 'choose') this.openDifficulty();
    else if (way === 'tour') {
      this.leaveTutorial();
      this.tourFromTutorial = true;
      byId('tour-button').click();
    } else {
      // A small Relaxing board, there at once, with no animation. The saved size and difficulty stay (owner, 2026-12-27).
      const begin = () => this.startNewPuzzle(smallRelaxing(), true, false);
      if (this.shouldConfirmNew()) this.showConfirm(begin);
      else begin();
    }
  }

  /** Closes the tutorial, and Game Information under it, for the board. The next press of the back button opens its last page again. */
  private leaveTutorial(): void {
    byId<HTMLDialogElement>('tutorial-dialog').close();
    this.helpDialog.close();
    this.backToTutorial = true;
    this.syncBack();
  }

  private forgetTutorial(): void {
    this.backToTutorial = false;
    this.syncBack();
  }

  /**
   * The back button of a phone is Undo while there is something to undo (owner, 2026-12-28), and then leads to the tutorial for who
   * came from it. With neither it is the browser's own. One watcher does all of it, and none waits under a dialog, which has its own:
   * a browser may close two at one press.
   */
  private syncBack(): void {
    const wanted = !document.querySelector('dialog:modal') && (this.backToTutorial || !this.undoButton.disabled);
    if (!wanted) {
      this.backWatcher?.destroy();
      this.backWatcher = undefined;
      return;
    }
    if (!Watcher || this.backWatcher) return;
    this.backWatcher = new Watcher();
    this.backWatcher.onclose = () => {
      this.backWatcher = undefined;
      this.goBack();
      this.syncBack();
    };
  }

  /** What lies over the board goes first. */
  private goBack(): void {
    const touring = !byId('tour').hidden;
    if (touring) byId('tour-close').click();
    if (touring && !this.backToTutorial) return;
    if (!touring) {
      if (!this.appMenu.hidden) return this.menuButton.click();
      if (!byId('hint-bar').hidden) return this.catHint.close();
      if (!this.hintPanel.hidden) return this.closeHintPanel();
      if (!this.undoButton.disabled) return this.undo();
    }
    if (this.backToTutorial) this.tutorial.openAtEnd();
  }

  private openCredits(): void {
    this.showGreeting(this.creditsDialog);
    this.openDialog(this.creditsDialog, '#credits-title');
  }

  private openDialog(dialog: HTMLDialogElement, focusSelector: string): void {
    const active = document.activeElement;
    // A link to a page that lies open under this one leads back to it.
    const over = active?.closest('dialog');
    if (dialog.open && dialog !== this.winDialog && over && over !== dialog) over.close();
    else if (active instanceof HTMLElement) this.dialogReturnFocus.set(dialog, active);
    this.dialogOpenedAt = performance.now();
    // The win sheet is part of the finished screen, not a question over it: the top bar and the menu still work, and
    // neither Escape nor a tap elsewhere puts it away (owner, 2026-12-22).
    if (!dialog.open) {
      if (dialog === this.winDialog) dialog.show();
      else dialog.showModal();
      this.syncBack();
    }
    const target = dialog.querySelector<HTMLElement>(focusSelector) ?? dialog;
    if (target !== dialog && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    if (target === dialog) dialog.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  /**
   * Saves the game and closes the window, with no page in between (owner, 2026-12-27). A browser closes a window only when its
   * history has one entry, as an installed game's has (tutorial.ts keeps it so). A tab that must stay open leaves the game.
   */
  private exitGame(): void {
    if (!this.persistPendingShuffle()) this.persist();
    window.close();
    window.setTimeout(() => {
      if (window.closed) return;
      if (this.isStandalone) {
        // Nowhere to go from here, and an empty window would still be there when the game is opened again.
        this.aboutExit.disabled = true;
        this.aboutExit.textContent = 'Swipe the game away to close it';
        return;
      }
      this.aboutDialog.close();
      window.location.assign('about:blank');
    }, 250);
  }

  private appShell(): HTMLElement | null {
    return document.querySelector<HTMLElement>('.app-shell');
  }

  private openDifficulty(): void {
    const puzzle = this.game?.puzzle;
    // A board from the size list opens the dialog on its size and level. A
    // picture or an older board opens it on the saved choice, and a daily on the daily.
    this.dailyPicked = Boolean(puzzle?.daily);
    const fromList =
      puzzle && !puzzle.daily && !puzzle.pack && isTafLevel(puzzle.tafLevel) ? puzzle : null;
    const size = fromList ? presetIdForSize(fromList.width, fromList.height) : null;
    this.selectedDifficulty = size ?? this.settings.difficulty;
    this.selectedLevel = fromList && isTafLevel(fromList.tafLevel) ? fromList.tafLevel : this.settings.level;
    this.customDraft = {
      width: clampCustomSize(size === 'custom' && fromList ? fromList.width : this.settings.customWidth),
      height: clampCustomSize(size === 'custom' && fromList ? fromList.height : this.settings.customHeight),
    };
    this.customWidthInput.value = String(this.customDraft.width);
    this.customHeightInput.value = String(this.customDraft.height);
    this.tafSeedInput.value = puzzle?.seedText ?? '';
    this.syncTafSeedStatus();
    this.syncDifficultySelection();
    this.openDialog(this.difficultyDialog, '#difficulty-title');
  }

  private syncDifficultySelection(): void {
    // Either the daily or a size with a difficulty: the side that is not picked is gray, with
    // none of its buttons on, and stays open to a press that picks it.
    const daily = this.dailyPicked;
    this.dailyChoice.checked = daily;
    this.dailyCard.classList.toggle('is-set-aside', !daily);
    this.sizeField.classList.toggle('is-set-aside', daily);
    this.levelField.classList.toggle('is-set-aside', daily);
    for (const input of this.difficultyPresetList.querySelectorAll<HTMLInputElement>(
      'input[data-difficulty]',
    )) {
      input.checked = !daily && input.dataset.difficulty === this.selectedDifficulty;
    }

    const custom = this.selectedDifficulty === 'custom';
    this.customDifficultyField.hidden = daily || !custom;
    this.customWidthOutput.value = String(this.customDraft.width);
    this.customHeightOutput.value = String(this.customDraft.height);

    const size = boardSize({
      difficulty: this.selectedDifficulty,
      customWidth: this.customDraft.width,
      customHeight: this.customDraft.height,
    });
    for (const input of this.tafLevelList.querySelectorAll<HTMLInputElement>(
      'input[data-taf-level]',
    )) {
      input.checked = !daily && input.dataset.tafLevel === this.selectedLevel;
    }
    this.startPuzzleButton.textContent = 'Start puzzle';
    if (daily) {
      this.difficultyNote.textContent = `Daily mosaic: a ${DAILY_BOARD.width} × ${DAILY_BOARD.height} board.`;
      return;
    }

    // The summary uses the same words as the cards picked above it.
    const title = boardTitle({ ...size, tafLevel: this.selectedLevel });
    const shape = custom ? '' : `: a ${size.width} × ${size.height} board`;
    this.difficultyNote.textContent = `${title}${shape}. `;
    const blurb = document.createElement('span');
    blurb.className = 'summary-blurb';
    blurb.textContent = TAF_LEVEL_BLURBS[this.selectedLevel];
    this.difficultyNote.append(blurb);
  }

  private saveCustomDraft(): void {
    this.settings.customWidth = this.customDraft.width;
    this.settings.customHeight = this.customDraft.height;
    saveSettings(this.settings);
  }

  /** Start the daily, or a board of the picked size and level, keeping both as the new default. */
  private startSelectedPuzzle(): void {
    if (this.dailyPicked) {
      this.startDailyPuzzle();
      return;
    }
    const nextSettings: Settings = {
      ...this.settings,
      theme: cloneTheme(this.settings.theme),
      difficulty: this.selectedDifficulty,
      level: this.selectedLevel,
    };
    if (this.selectedDifficulty === 'custom') {
      nextSettings.customWidth = clampCustomSize(this.customDraft.width);
      nextSettings.customHeight = clampCustomSize(this.customDraft.height);
    }
    const params = generationParams(nextSettings);

    const begin = () => {
      this.settings = nextSettings;
      saveSettings(this.settings);
      this.startNewPuzzle(params);
    };

    this.difficultyDialog.close();
    if (this.shouldConfirmNew()) this.showConfirm(begin);
    else begin();
  }

  /** Replay one exact board from its seed text. The seed holds its size. */
  private startSeedPuzzle(seedText: string, width: number, height: number): void {
    const params: GenerationParams = {
      ...levelParams({ difficulty: presetIdForSize(width, height), width, height }, 'thoughtful'),
      taf: { level: 'thoughtful', seedText },
    };
    this.confirmOpen(() => this.startNewPuzzle(params));
  }

  private startTafSeed(): void {
    void this.openSeed(this.tafSeedInput, this.tafSeedStatus);
  }

  /** Opens the board of a seed that was typed or pasted: one of its size, a daily's date, or a picture of a pack. */
  private async openSeed(input: HTMLInputElement, status: HTMLElement): Promise<void> {
    const text = input.value.trim();
    const close = () => {
      this.shareDialog.close();
      this.difficultyDialog.close();
    };
    const parsed = parseSeedText(text);
    if (parsed) {
      close();
      this.startSeedPuzzle(formatSeed(parsed.width, parsed.height, parsed.seed, parsed.recipe), parsed.width, parsed.height);
      return;
    }
    const named = parseNamedSeed(text);
    if (named?.kind === 'daily') {
      const today = dailyCompleteKey();
      const day = dailyCompleteKey(named.date);
      if (day > today) {
        status.textContent = `That daily mosaic opens on ${dailyLabel(named.date)}.`;
        input.focus();
        return;
      }
      close();
      if (day === today) this.startDailyPuzzle();
      else this.confirmOpen(() => this.startNewPuzzle(this.dailyParams(named.date)));
      return;
    }
    if (named) {
      const closed = SEASONS.flatMap(({ holidays }) => holidays).find(({ id, pack }) => pack === named.pack && !holidayOpen(id));
      if (closed) {
        status.textContent = `The ${closed.name} pictures come out on their own day.`;
        input.focus();
        return;
      }
      const season = SEASONS.find(({ id }) => id === seasonOfPack(named.pack));
      if (season && !isSeasonReady(season.id)) {
        status.textContent = 'Getting that pack…';
        if (!(await loadSeason(season.id))) {
          status.textContent = await this.whyNoSeason(season);
          return;
        }
      }
      const picture = findPack(named.pack)?.pictures[named.number - 1];
      if (picture) {
        close();
        this.startPackPicture(named.pack, picture.id);
        return;
      }
    }
    status.textContent = `That seed is not right. ${SEED_EXAMPLES}`;
    input.focus();
  }

  private confirmOpen(begin: () => void): void {
    if (this.shouldConfirmNew()) this.showConfirm(begin, 'Open this seed?', 'Your current progress will be lost.', 'Open board');
    else begin();
  }

  /** Show the seed of the board in play, or a hint when there is none yet. */
  private syncTafSeedStatus(): void {
    const typed = this.tafSeedInput.value.trim();
    const current = this.game ? boardSeed(this.game.puzzle) : '';
    const same = typed.toLowerCase() === current || (parseSeedText(typed)?.seed ?? '-') === parseSeedText(current)?.seed;
    if (typed && current && same) {
      this.tafSeedStatus.textContent =
        'This is the seed of the board in play. Open it again to play the same board.';
      return;
    }
    if (typed) {
      this.tafSeedStatus.textContent = parseSeedText(typed) || parseNamedSeed(typed)
        ? 'Ready. Open this seed to play that exact board.'
        : SEED_EXAMPLES;
      return;
    }
    this.tafSeedStatus.textContent = current
      ? `This board's seed is ${current}. Paste it here any time to play it again.`
      : 'Paste a seed to play that exact board.';
  }

  private requestNewPuzzle(pastPackDone = false): void {
    // In a pack, the button is Next puzzle: the next unsolved picture.
    const nextPack = this.nextPackPuzzle();
    if (!nextPack && !pastPackDone && this.askAfterPackDone()) return;
    if (nextPack) {
      const begin = () => this.startFromPuzzle(nextPack);
      if (this.shouldConfirmNew()) this.showConfirm(begin, 'Go to the next puzzle?', 'Your current progress will be lost.', 'Next puzzle');
      else begin();
      return;
    }
    const params = this.paramsForCurrentGame() ?? generationParams(this.settings);
    const ready = this.takePrefetched(params);
    const begin = () => {
      if (ready) this.startFromPuzzle(ready);
      else this.startNewPuzzle(params);
    };
    if (this.shouldConfirmNew()) {
      this.showConfirm(begin);
    } else {
      begin();
    }
  }

  /** Another board like the one in play, or null to use the size and level in the settings. */
  private paramsForCurrentGame(): GenerationParams | null {
    const puzzle = this.game?.puzzle;
    // The daily has its own size and kind: New puzzle after it follows the settings.
    if (!puzzle || puzzle.daily) return null;
    // A level board keeps its size and level, so New puzzle makes another like it.
    if (isTafLevel(puzzle.tafLevel)) {
      return levelParams(
        {
          difficulty: presetIdForSize(puzzle.width, puzzle.height),
          width: puzzle.width,
          height: puzzle.height,
        },
        puzzle.tafLevel,
      );
    }
    // A board without a level came from an older version or by a link: the saved size and level are used instead.
    return null;
  }

  private shouldConfirmNew(): boolean {
    // Under a tip the next puzzle waits already: the board before it was given up.
    return (
      !this.leaveTip &&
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
    okLabel = 'New puzzle',
    cancelLabel = 'Keep playing',
  ): void {
    this.pendingAction = action;
    this.confirmTitle.textContent = title;
    this.confirmMessage.textContent = message;
    this.confirmNote.hidden = true;
    this.confirmOk.textContent = okLabel;
    this.confirmCancel.textContent = cancelLabel;
    this.openDialog(this.confirmDialog, '#confirm-cancel');
  }

  private dailyParams(date: Date): GenerationParams {
    void this.fetchSpecial(date);
    return { ...DAILY_BOARD, timeBudgetMs: 1600, seed: dailySeed(date), daily: dailyLabel(date) };
  }

  private startDailyPuzzle(): void {
    const today = new Date();
    const params = this.dailyParams(today);
    const begin = () => this.startNewPuzzle(params);
    this.difficultyDialog.close();
    const inProgress = this.shouldConfirmNew();
    if (isDailyComplete(today)) {
      this.showConfirm(
        begin,
        'Play the daily again?',
        `You have already finished today\u2019s daily mosaic. Would you like to play it again?${
          inProgress ? ' Your current progress will be lost.' : ''
        }`,
        'Yes, play again',
        'No, thanks',
      );
    } else if (inProgress) {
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
    const params = this.lastParams;
    if (!params || params.daily || params.taf?.seedText || !this.game) return;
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
      worker.postMessage(workerRequest(params, randomSeed()));
    }, 1600);
  }

  private takePrefetched(params: GenerationParams): Puzzle | null {
    const ready = this.prefetched;
    if (!ready || ready.key !== this.paramsKey(params)) return null;
    this.cancelPrefetch();
    return ready.puzzle;
  }

  private startFromPuzzle(puzzle: Puzzle): void {
    this.prepareForNewBoard();
    if (this.lastParams?.daily || puzzle.pack) this.lastParams = null;
    this.showPuzzle(puzzle, true);
  }

  /**
   * Leave the board in play before a new one arrives: end any press, stroke,
   * animation, hint or background work, close the win sheet, stop the clock and
   * lock the board until the new one is shown.
   */
  private prepareForNewBoard(): void {
    // A board that the last page of the tutorial led to. Any later one is the player's own way on.
    if (byId<HTMLDialogElement>('tutorial-dialog').open) this.leaveTutorial();
    else this.forgetTutorial();
    // Chosen from a page that a tip led to.
    this.leaveTip?.();
    this.leftUnfinished = this.shouldConfirmNew();
    this.cancelPendingBoardPress();
    this.finishMultiSelect();
    this.clearPreview();
    this.clearBoardSettle();
    this.clearBoardFade();
    this.cancelPrefetch();
    this.clearHintPaw();
    window.clearTimeout(this.winWait);
    this.winWait = 0;
    this.resetIdle();
    this.clearHint();
    this.clearSelection();
    this.clearMistakeMark();
    if (this.activeGeneration) this.cancelGeneration(false);
    if (this.winDialog.open) this.winDialog.close();
    this.endPackReveal();
    this.pauseSolveClock();
    this.locked = true;
    this.winShown = false;
    this.board.setAttribute('aria-busy', 'true');
    this.setBusy(true);
    this.undoButton.disabled = true;
    this.redoButton.disabled = true;
    this.syncBack();
  }

  /**
   * The next board is on its way. New puzzle looks switched off meanwhile but still takes presses, so that it can say what
   * the wait is for: a button that is deaf for the length of an animation looked like a game that hung (TAF, 2026-12-23).
   */
  private setBusy(busy: boolean): void {
    if (busy) {
      this.busySince = performance.now();
      this.newPuzzleButton.setAttribute('aria-disabled', 'true');
      return;
    }
    this.busySince = 0;
    this.newPuzzleButton.removeAttribute('aria-disabled');
    if (this.busyDialog.open) this.busyDialog.close();
  }

  /** Says that the next board is coming. It goes away by itself when the board is there. */
  private showBusy(): void {
    // The second press of a double click means nothing, and a slow board says so itself, over the board.
    if (this.busyDialog.open || !this.overlay.hidden || performance.now() - this.busySince < BUSY_GRACE_MS) return;
    this.openDialog(this.busyDialog, '#busy-title');
  }

  private startNewPuzzle(
    params: GenerationParams,
    focusAfterGeneration = true,
    shuffle = true,
  ): void {
    this.focusAfterGeneration = focusAfterGeneration;
    this.prepareForNewBoard();

    this.lastParams = params;
    this.overlay.hidden = true;
    this.statusText.textContent = 'Building your mosaic…';
    this.hintButton.disabled = true;
    this.checkButton.disabled = true;

    this.overlayTitle.textContent = 'Building your mosaic…';
    const wanted = params.taf && !params.taf.seedText ? params.taf.level : null;
    this.overlayDetail.textContent = wanted
      ? `Looking for ${anLevel(wanted)} board, ${params.width}\u00a0×\u00a0${params.height}.`
      : 'Drawing the mosaic…';
    this.overlayTries.hidden = true;
    this.otherSizeButton.hidden = true;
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
        this.handleGenerationTooLong();
      }
    }, generationWaitMs(params));

    const startedAt = performance.now();
    let tries = 0;
    // A search can take minutes: the seconds and the bar show that it goes on.
    const ticker = window.setInterval(() => this.showSearch(wanted, params, performance.now() - startedAt, tries), 250);
    this.activeGeneration = { worker, token, overlayTimer, timeout, ticker };
    worker.onmessage = (event: MessageEvent<WorkerReply>) => {
      if (token !== this.generationToken) return;
      const reply = event.data;
      if (reply.type === 'tries') tries = reply.tries;
      else if (reply.type === 'done') this.finishGeneration(reply.puzzle, shuffle);
      else if (reply.type === 'too-long') this.handleGenerationTooLong();
      else this.handleGenerationFailure(reply.message);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      if (token === this.generationToken) {
        this.handleGenerationFailure('The puzzle maker stopped unexpectedly.');
      }
    };

    worker.postMessage(workerRequest(params, params.seed ?? randomSeed()));
  }

  /** What the wait is for, once it is a wait: how long it has been, how many boards were not right, and how long at most. */
  private showSearch(level: TafLevel | null, params: GenerationParams, elapsed: number, tries: number): void {
    this.overlayProgress.value = Math.min(100, (elapsed / params.timeBudgetMs) * 100);
    if (!level || elapsed < LONG_SEARCH_MS) return;
    if (this.overlayTries.hidden) {
      this.overlayDetail.textContent = `Still looking for ${anLevel(level)} board, ${params.width}\u00a0×\u00a0${params.height}. This can take up to ${roughTime(params.timeBudgetMs)}.`;
      this.overlayTries.hidden = false;
    }
    const seconds = Math.floor(elapsed / 1000);
    this.overlayTries.textContent = `${tries} ${tries === 1 ? 'board' : 'boards'} tried · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  private finishGeneration(puzzle: Puzzle, shuffle: boolean): void {
    this.clearGeneration();
    // Named before the animation: closing the page during it saves the board as it is.
    if (this.lastParams?.daily) puzzle.daily = this.lastParams.daily;
    this.overlay.hidden = true;
    this.showPuzzle(puzzle, shuffle);
  }

  /** Puts a board in play from its start. `sameAgain` is the board that was in play: it is not announced as new, and keeps its colors. */
  /** Colors, music, switches and packs, for what may show today. */
  private showToday(): void {
    this.fourthShown = holidayOpen('fourth');
    this.applyThemePreference();
    this.syncSettingsControls();
    this.musicPlayer.setLibrary(this.queuedTracks(), this.settings.musicTrack);
    void this.fetchSeasons();
  }

  /** A game left open into another season goes on to it with the next puzzle; an opening does so by itself (`sanitizeSettings`). */
  private followTheYear(): void {
    const today = seasonOfMonth(new Date().getMonth())!;
    if (today === this.settings.seasonOfDay) {
      // May the Fourth begins, or is over.
      if (this.fourthShown !== holidayOpen('fourth')) this.showToday();
      return;
    }
    this.settings = sanitizeSettings(this.settings);
    saveSettings(this.settings);
    this.buildSeasonList();
    this.applyThemePreference();
    this.syncSettingsControls();
    this.musicPlayer.setLibrary(this.queuedTracks(), this.settings.musicTrack);
    this.musicPlayer.setTrack(this.settings.musicTrack, true);
    void this.fetchSeasons();
  }

  private commitNewPuzzle(puzzle: Puzzle, settle = false, sameAgain = false): void {
    if (this.lastParams?.daily) puzzle.daily = this.lastParams.daily;
    this.hideSceneCaption();
    this.pendingShufflePuzzle = null;
    this.hintsUsed = 0;
    this.checkedMarks = '';
    this.runStats = { mistakes: 0, moves: 0, checksUsed: 0 };
    this.recentEdits = [];
    this.chargedHintKey = '';
    this.clearHint();
    this.clearSelection();
    this.clearMistakeMark();
    this.resetSolveTimer();
    this.resetScorePanel();
    // The first board has the colors that show already: Game Information may be open over it, and its color key is of this board.
    const first = this.game === null;
    this.game = new GameState(puzzle);
    this.activeIndex = 0;
    this.boardZoom.reset();
    this.locked = false;
    this.winShown = false;
    if (!first && !sameAgain) {
      this.followTheYear();
      this.rotateColors();
    }
    // A board started over in the middle keeps its music; one played again after a win gets new music too.
    if (!first && (!sameAgain || this.musicPlayer.isHushed())) this.newMusicForPuzzle();
    this.overlay.hidden = true;
    this.board.setAttribute('aria-busy', 'false');
    this.setBusy(false);
    this.overlayProgress.hidden = false;
    this.renderBoard();
    if (settle) this.startBoardSettle();
    this.persist();
    this.updateUndoRedo();
    this.updateDifficultyChip();
    this.updateStatus();
    this.boardZoom.updateButtons();
    this.updateHintButton();
    this.checkButton.disabled = false;
    this.schedulePrefetch();
    const clueCount = puzzle.clues.filter((clue) => clue >= 0).length;
    this.announce(
      sameAgain
        ? 'Puzzle restarted from the beginning.'
        : `New ${this.boardName(puzzle)} puzzle, ${puzzle.width} by ${puzzle.height}, with ${clueCount} ${plural(clueCount, 'clue', 'clues')}.`,
    );
    if (this.focusAfterGeneration) {
      requestAnimationFrame(() => this.focusCell(this.activeIndex));
    }
  }

  /** What the tips can speak of, as the game is set now. */
  private tipRoom(): TipRoom {
    const { hintsEnabled, mistakeCheck, highScores, galleryEnabled, randomAll } = this.settings;
    return { ownColors: !randomAll, follows: !this.settings.lockedColors, hints: hintsEnabled, check: mistakeCheck, timer: highScores, gallery: galleryEnabled, touch: this.touchScreen };
  }

  /** A new puzzle, now and then with a tip first (owner, 2026-12-30): its animation begins when the tip is closed. */
  private showPuzzle(puzzle: Puzzle, shuffle: boolean): void {
    const tip = shuffle && this.game && this.settings.tipsEnabled ? this.dueTip() : null;
    if (!tip) {
      this.bringPuzzle(puzzle, shuffle);
      return;
    }
    // Closed under the tip, the game opens on the new board, as during the animation.
    if (this.lastParams?.daily) puzzle.daily = this.lastParams.daily;
    this.pendingShufflePuzzle = puzzle;
    this.overlay.hidden = true;
    if (this.busyDialog.open) this.busyDialog.close();
    const token = this.generationToken;
    const dialog = byId<HTMLDialogElement>('tip-dialog');
    const next = byId<HTMLButtonElement>('tip-next');
    let stop = (): void => undefined;
    const show = (one: Tip) => {
      stop();
      writeNamed(byId('tip-text'), tipText(one, this.tipRoom()), this.wayTo);
      writeNamed(byId('tip-where'), one.where ?? '', this.wayTo);
      byId('tip-where').hidden = !one.where;
      dialog.dataset.tip = one.id;
      byId('tip-colors').hidden = !one.asksColors;
      if (one.asksColors) this.syncHolidayThemeControls();
      // The small line becomes a box when every tip has been there twice (owner, 2027-01-02).
      const enough = tipsShownEnough();
      byId('tip-note').hidden = enough;
      byId('tips-box').hidden = !enough;
      stop = playTipScene(byId('tip-stage'), one.scene, this.reducedMotion());
    };
    // Another at once, for who wants more (owner, 2026-12-30).
    next.onclick = () => {
      show(tipAfter(this.tipRoom()));
      byId('tip-stage').parentElement!.scrollTop = 0;
    };
    const closed = () => {
      // The word of an earlier tip that was put away for this one.
      if (dialog.open) return;
      this.leaveTip?.();
      if (token === this.generationToken && this.pendingShufflePuzzle === puzzle) this.bringPuzzle(puzzle, shuffle);
    };
    dialog.addEventListener('close', closed);
    this.leaveTip = () => {
      this.leaveTip = undefined;
      dialog.removeEventListener('close', closed);
      stop();
      next.onclick = null;
      dialog.close();
    };
    this.openDialog(dialog, '#tip-title');
    show(tip);
  }

  private dueTip(): Tip | null {
    // Tests can set window.mowzerTip to the one they want.
    const asked = (window as { mowzerTip?: string }).mowzerTip;
    return TIPS.find(({ id }) => id === asked) ?? tipForNewPuzzle(this.tipRoom());
  }

  private bringPuzzle(puzzle: Puzzle, shuffle: boolean): void {
    // A season that could not be fetched before may be there for the taking now.
    void this.fetchSeasons();
    const boardGamesFit = boardGameFits(puzzle.width, puzzle.height);
    // Tests can set window.mowzerPlay to the animation they want of the group that is chosen.
    const asked = (window as { mowzerPlay?: { shuffle?: string } }).mowzerPlay?.shuffle;
    const kind = askedOf(SHUFFLE_GROUPS, chooseShuffleEffect(this.playing, boardGamesFit, Math.random, isHolidayReady), asked);
    if (!shuffle || !this.game || this.reducedMotion() || kind === 'none') {
      // With no board to clear away yet, the new tiles still ripple in.
      this.commitNewPuzzle(puzzle, shuffle && !this.game && kind !== 'none');
      return;
    }
    // No music during the animation: it fades in with the puzzle (owner, 2026-12-29).
    this.musicPlayer.hush();
    // A game left half done for a new one: the mice laugh at that, now and then.
    if (this.lastParams?.daily) puzzle.daily = this.lastParams.daily;
    const day = this.specialOfPuzzle(puzzle);
    const abandoned = this.leftUnfinished && !onlySeasonEffects(this.playing) && !day && rulingHolidays(this.playing.seasons).length === 0;
    this.leftUnfinished = false;
    this.clearShuffle();
    this.pendingShufflePuzzle = puzzle;
    this.overlay.hidden = true;
    this.board.setAttribute('aria-busy', 'true');
    if (this.focusAfterGeneration) {
      window.setTimeout(() => {
        if (this.board.classList.contains('is-shuffling')) {
          this.focusCell(this.activeIndex);
        }
      }, 80);
    }
    // Tests can set window.mowzerMice to the chance they want (0 or 1).
    const miceChance = (window as { mowzerMice?: number }).mowzerMice ?? SNICKER_CHANCE;
    const laugh = abandoned && Math.random() < miceChance;
    try {
      const finish = () => this.commitNewPuzzle(puzzle, true);
      if (!day || !this.playDayShuffle(day, finish)) this.playShuffle(laugh ? 'snicker' : this.variants.withWind(kind), finish);
      if (day) this.nameDay(day, puzzle.daily ?? '');
    } catch (error) {
      // An animation that cannot play must never keep the board from coming: the game would be locked for good.
      console.error('The new-puzzle animation could not play.', error);
      this.clearShuffle();
      this.commitNewPuzzle(puzzle, true);
    }
  }

  /** Leaves the page's layout as much room at the bottom as the win sheet takes, or none once it is closed. */
  private makeWinRoom(): void {
    const open = this.winDialog.open && !this.touring;
    const root = document.documentElement;
    root.classList.toggle('win-showing', open);
    const height = open ? this.winDialog.getBoundingClientRect().height : 0;
    root.style.setProperty('--win-room', `${Math.ceil(height + (open ? 12 : 0))}px`);
  }

  /** Plays one animation over the board, and then `finish`, which shows the next board. */
  private playShuffle(kind: keyof typeof SHUFFLE_EFFECTS | 'snicker', finish: () => void): void {
    castAnimation(Math.random());
    const token = this.generationToken;
    // The win sheet, or an open hint, has just closed and the board is about to grow into its room. The observers that
    // see to it run after this: do it now, or the animation is measured on the smaller board (its loose tiles too).
    this.makeWinRoom();
    this.boardZoom.fitBoard();
    const view: Size = {
      width: document.documentElement.clientWidth || window.innerWidth,
      height: document.documentElement.clientHeight || window.innerHeight,
    };
    const area = visibleArea(
      view,
      this.board.getBoundingClientRect(),
      this.viewport.getBoundingClientRect(),
    );
    if (isSceneKind(kind)) {
      this.playScene(kind, token, view, finish);
      return;
    }
    const variant = this.variants.shuffle(kind);
    this.nameVariant(kind, variant);
    // The gust and the fish cross the board. The cat picks any side.
    const across = kind === 'gust' || kind === 'fish';
    const side: ShuffleDirection = Math.random() < 0.5 ? 'left' : 'right';
    const direction: ShuffleDirection = across
      ? side
      : (SHUFFLE_DIRECTIONS[Math.floor(Math.random() * SHUFFLE_DIRECTIONS.length)] ?? 'left');
    this.shuffleLayer.dataset.direction = direction;
    // The arms reach in from off screen; the same motion that draws them decides
    // which tiles they knock, and when.
    const scale = sceneScale(this.game?.puzzle.width ?? LARGE_COLUMNS);
    const sneak = kind === 'paws' && variant === 'sneak' ? planSneakyPaw({ direction, area, view, scale }) : null;
    const actors: SweepActor[] = sneak
      ? sneak.actors
      : kind === 'paws'
        ? planCatArms({ direction, area, view, variant: variant as ShuffleVariant<'paws'>, scale })
        : [];
    // The gust draws its own weather, the fish tank its own water, each with its own sounds
    // and its own length.
    const gust =
      kind === 'gust' ? planLeafGust(side, area, Math.random, variant as ShuffleVariant<'gust'>, scale) : null;
    const tank =
      kind === 'fish'
        ? planFishTank(side, area, Math.random, variant as ShuffleVariant<'fish'>, Math.min(view.width, view.height) >= 600, scale)
        : null;
    const armsDone = Math.max(0, ...actors.map((actor) => actor.start + actor.duration));
    const total = Math.max(SHUFFLE_MS, gust?.duration ?? 0, tank?.duration ?? 0, armsDone + 100);
    const field = actors.length > 0 ? new SweepField(actors) : null;
    const knocked = this.addFallingTiles(SHUFFLE_EFFECTS[kind].drops, direction, field, total);
    const large = this.prepareTileBat(direction, field, area, knocked, total);
    for (const actor of actors) mountSweepActor(this.shuffleLayer, actor);
    this.board.style.setProperty('--shuffle-total', `${SHUFFLE_MS}ms`);
    // A longer effect keeps the old board in view until its last moments.
    this.board.style.setProperty('--shuffle-wait', `${total - SHUFFLE_MS}ms`);
    this.board.classList.add('is-shuffling');
    this.board.classList.toggle('is-shuffling-large', large);
    this.shuffleLayer.hidden = false;
    if (gust) {
      playLeafGust(this.shuffleLayer, gust);
      this.playCues(gust.sounds, token);
    } else if (tank) {
      playFishTank(this.shuffleLayer, tank);
      this.playCues(tank.sounds, token);
    } else if (sneak) {
      showSmack(this.shuffleLayer, sneak);
      this.playVoices([{ at: sneak.smackAt, voice: 'smack', rate: 1, level: 1 }], token);
      this.playCues([4800, 6250, 6780].map((at) => ({ at, sound: 'swish' as const })), token);
    } else {
      // A swish for each swipe of the paws.
      this.playCues([150, 700, 1250].map((at) => ({ at, sound: 'swish' as const })), token);
    }

    this.endShuffleAfter(total, token, finish);
  }

  /** When the animation is over: takes it off the screen and goes on, unless another board was asked for meanwhile. */
  private endShuffleAfter(ms: number, token: number, then: () => void): void {
    this.shuffleTimer = window.setTimeout(() => {
      if (token !== this.generationToken) return;
      this.clearShuffle();
      then();
    }, ms);
  }

  /** Fetches the scenes of a date's daily special (src/daily), so that they are here when they are wanted. */
  private fetchSpecial(date: Date): Promise<boolean> {
    return loadDaily(specialOf(date).piece);
  }

  /**
   * The special of a daily. Only on its own day: an older daily, from a seed, has the animations of any other board, and nothing random
   * ever picks one (owner, 2027-01-02: "Dailies are dailies and only dailies"). Developer View has them at any time.
   */
  private specialOfPuzzle(puzzle: Puzzle | null | undefined): Special | null {
    const label = puzzle?.daily;
    const date = label ? dateFromDayLabel(label) : null;
    if (!label || !date) return null;
    if (label === dailyLabel(new Date())) this.dailyOnItsDay = label;
    else if (label !== this.dailyOnItsDay && !this.developerView.isOn()) return null;
    const day = specialOf(date);
    return day.key === '05-04' && !holidayOpen('fourth') ? null : day;
  }

  /** Plays the day's own new-puzzle scene. False when it is not here, or cannot play: an everyday one plays then. */
  private playDayShuffle(day: Special, finish: () => void): boolean {
    const here = sceneOf(day.key);
    if (!here) return false;
    const token = this.generationToken;
    this.makeWinRoom();
    this.boardZoom.fitBoard();
    const view: Size = { width: document.documentElement.clientWidth || window.innerWidth, height: document.documentElement.clientHeight || window.innerHeight };
    const { cells, stage } = this.sceneStage(view, true);
    if (cells.length === 0) return false;
    const [duration, play] = here.scene.reload;
    castAnimation(Math.random());
    try {
      const board = new here.kit.Board(this.shuffleLayer, stage, cells);
      play(board);
      for (const cue of board.cues) {
        if ('voice' in cue) this.playVoices([cue], token);
        else this.playCues([cue], token);
      }
    } catch (error) {
      console.error('The daily special could not play.', error);
      this.shuffleLayer.replaceChildren();
      return false;
    }
    this.shuffleLayer.dataset.variant = `daily-${day.key}`;
    for (const cell of cells) cell.classList.add('is-knocked');
    this.board.style.setProperty('--shuffle-total', `${duration}ms`);
    this.board.classList.add('is-shuffling');
    this.shuffleLayer.hidden = false;
    this.endShuffleAfter(duration, token, finish);
    return true;
  }

  /** The day's name over the board while the new puzzle comes, so that players learn what day it is (owner, 2026-12-26). */
  private nameDay(day: Special, label: string): void {
    const { over, title, under } = dayWords(day, label === dailyLabel(new Date()), label);
    const card = document.createElement('div');
    card.className = 'daily-name';
    for (const [tag, text] of [['span', over], ['strong', title], ['span', under]] as const) {
      if (!text) continue;
      const line = document.createElement(tag);
      line.textContent = text;
      card.append(line);
    }
    card.style.top = `${(Math.max(0, this.viewport.getBoundingClientRect().top) + 8).toFixed(0)}px`;
    this.shuffleLayer.append(card);
    this.announce(`${over} ${title}. ${under}`.trim());
  }

  /** Marks the layer with the variant in play and describes it when captions are on. */
  private nameVariant(kind: keyof typeof SHUFFLE_EFFECTS | 'snicker', variant: string, cow = false): void {
    this.shuffleLayer.dataset.variant = variant;
    const status =
      VARIANT_STATUS[`${kind}:${variant}`] ?? (kind === 'snicker' ? '' : SHUFFLE_EFFECTS[kind].status);
    this.showSceneCaption(cow ? `${status.replace(/…$/, '')}… and a cow!` : status);
  }

  /**
   * The effects with a scene of their own (saucers, mechs, hungry cats, knights and so on): they
   * draw their own actors and tile copies on the shuffle layer (scene-list.ts). The mechs end
   * under a smokescreen that thins out over the new board.
   */
  private playScene(
    kind: SceneKind,
    token: number,
    view: Size,
    finish: () => void,
  ): void {
    const { cells, stage } = this.sceneStage(view);
    const { table } = stage;
    this.shuffleLayer.dataset.direction = 'left';
    const run = planScene(kind, { layer: this.shuffleLayer, stage, cells, variants: this.variants });
    const cowAt = run.cowAt ?? null;
    this.nameVariant(kind, run.variant, cowAt !== null);
    const { duration } = run;
    const taken = run.play();
    if (run.side) this.shuffleLayer.dataset.direction = run.side;
    if (run.bells) this.audio.playSleighBells(run.bells);
    this.playCues(run.sounds, token);
    this.playVoices(run.voices, token);
    for (const engine of run.engines) {
      this.soundTimers.push(
        window.setTimeout(() => {
          if (token === this.generationToken) this.audio.playEngine(engine);
        }, Math.max(0, engine.at)),
      );
    }
    if (cowAt !== null) {
      // It moos as the beam pulls it off its feet.
      this.mooTimer = window.setTimeout(() => {
        if (token === this.generationToken) this.audio.playMoo();
      }, Math.max(0, cowAt));
    }
    for (const cell of taken) cell.classList.add('is-knocked');
    this.board.style.setProperty('--shuffle-total', `${duration}ms`);
    this.board.classList.add('is-shuffling');
    this.shuffleLayer.hidden = false;

    this.endShuffleAfter(duration, token, () => {
      finish();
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
    });
  }

  /** The tiles that a scene has to play with: those that are whole on the screen. */
  private sceneStage(view: Size, all = false): { cells: HTMLElement[]; stage: SceneStage } {
    const rect = this.viewport.getBoundingClientRect();
    const table: Box = {
      left: Math.max(0, rect.left),
      top: Math.max(0, rect.top),
      right: Math.min(view.width, rect.right),
      bottom: Math.min(view.height, rect.bottom),
    };
    const cells: HTMLElement[] = [];
    const tiles: SceneStage['tiles'] = [];
    for (const cell of this.board.querySelectorAll<HTMLElement>('.cell')) {
      // The tile with the keyboard focus stays put, unless the whole board goes.
      if (!all && cell.dataset.index === String(this.activeIndex)) continue;
      const box = cell.getBoundingClientRect();
      if (
        box.width < 8 ||
        (all ? box.right <= table.left || box.left >= table.right || box.bottom <= table.top || box.top >= table.bottom : box.left < table.left || box.right > table.right || box.top < table.top || box.bottom > table.bottom)
      ) {
        continue;
      }
      cells.push(cell);
      tiles.push({ x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width });
    }
    return { cells, stage: { table, tiles, view, board: this.visibleBoardBox(table), scale: sceneScale(this.game?.puzzle.width ?? LARGE_COLUMNS) } };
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

  /** Plays a scene's recorded animals and people, on the same terms. */
  private playVoices(cues: readonly VoiceCue[], token: number): void {
    this.audio.readyTunes(cues);
    for (const cue of cues) {
      this.soundTimers.push(
        window.setTimeout(() => {
          if (token === this.generationToken) this.audio.playVoice(cue.voice, cue.rate, cue.level);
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
    total: number,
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
    // No limb (the gust and the fish), or it missed: knock tiles off at an even pace instead.
    const pace = total / SHUFFLE_MS;
    const gap = Math.min(560, (SHUFFLE_MS - 900) / count);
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
          at: (260 + picks.length * gap) * pace,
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
        clamp(Math.min(700 + fallDistance, total - at - 60), 520, 1900),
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
    total: number,
  ): boolean {
    const game = this.game;
    if (!game) return false;
    const { width, height } = game.puzzle;
    // The wave takes its time when the effect is a long one.
    const pace = total / SHUFFLE_MS;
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
        let delay = (90 + axis * 900) * pace + hash * 60;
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
      let lift: number;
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
        // The gust and the fish: a wave runs across the board from one side.
        const axis = horizontal
          ? width > 1 ? x / (width - 1) : 0
          : height > 1 ? y / (height - 1) : 0;
        const wave = direction === 'right' || direction === 'bottom' ? 1 - axis : axis;
        delay = (100 + wave * 900) * pace + ((x * 13 + y * 7) % 7) * 12;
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

  private clearBoardFade(): void {
    this.boardFade?.cancel();
    this.boardFade = null;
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

  /**
   * Says what the new-puzzle animation shows, only when Describe animations is on: a
   * caption floating over the board that wraps to fit, read out by screen readers.
   */
  private showSceneCaption(text: string): void {
    if (!this.settings.sceneCaptions) return;
    this.sceneCaption.textContent = text;
    this.sceneCaption.hidden = false;
  }

  private hideSceneCaption(): void {
    this.sceneCaption.hidden = true;
    this.sceneCaption.textContent = '';
  }

  private clearShuffle(): void {
    endCast();
    this.endPausePreview();
    this.clearBoardFade();
    this.hideSceneCaption();
    window.clearTimeout(this.shuffleTimer);
    this.smokeScreen?.remove();
    this.smokeScreen = null;
    window.clearTimeout(this.mooTimer);
    this.mooTimer = 0;
    for (const timer of this.soundTimers) window.clearTimeout(timer);
    this.soundTimers = [];
    this.audio.stopEngines();
    this.shuffleTimer = 0;
    this.pendingShufflePuzzle = null;
    this.shuffleLayer.hidden = true;
    this.shuffleLayer.replaceChildren();
    this.shuffleLayer.removeAttribute('data-direction');
    this.shuffleLayer.removeAttribute('data-variant');
    this.board.classList.remove('is-shuffling', 'is-shuffling-large');
    this.board.style.removeProperty('--shuffle-total');
    this.board.style.removeProperty('--shuffle-wait');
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
    window.clearInterval(active.ticker);
    active.worker.terminate();
    this.activeGeneration = null;
  }

  /** Back on the board there was: its music comes back too, unless that board is won. */
  private musicAfterCancel(): void {
    if (this.musicPlayer.isHushed() && !this.locked) this.musicPlayer.fadeIn();
  }

  private cancelGeneration(announce = true): void {
    this.generationToken += 1;
    this.clearGeneration();
    this.clearShuffle();
    this.overlay.hidden = true;
    this.board.setAttribute('aria-busy', 'false');
    this.setBusy(false);
    this.overlayProgress.hidden = false;
    this.retryGenerationButton.hidden = true;
    this.otherSizeButton.hidden = true;
    this.locked = Boolean(this.game?.isComplete());
    this.musicAfterCancel();
    if (this.game) {
      if (this.solveTimerStarted && !this.game.isComplete()) this.startSolveClock();
      this.updateStatus();
      this.updateUndoRedo();
      this.updateHintButton();
    } else {
      this.showPlaceholder('Choose a difficulty to begin.');
    }
    this.boardZoom.updateButtons();
    if (announce) {
      this.announce('Puzzle cancelled.');
      if (this.keepWinSheet()) return;
      if (this.game) {
        requestAnimationFrame(() => this.focusCell(this.activeIndex));
      } else {
        this.difficultyChip.focus({ preventScroll: true });
      }
    }
  }

  private handleGenerationFailure(message: string): void {
    this.showGenerationProblem('Could not build this mosaic', `${message} Try a smaller board.`);
  }

  private handleGenerationTooLong(): void {
    const params = this.lastParams;
    const level = params?.taf && !params.taf.seedText ? params.taf.level : null;
    const size = params && level && params.difficulty === 'custom' ? betterSize(params.width, params.height) : null;
    if (!params || !level || !size) {
      this.showGenerationProblem('The board took too long to load', 'Please try again.');
      return;
    }
    this.otherSize = levelParams({ difficulty: presetIdForSize(size.width, size.height), ...size }, level);
    this.otherSizeButton.textContent = `Make ${size.width} × ${size.height}`;
    this.showGenerationProblem(
      'The board took too long to load',
      `${TAF_LEVEL_NAMES[level]} boards are rare at ${params.width}\u00a0×\u00a0${params.height}. ${size.width}\u00a0×\u00a0${size.height} works better.`,
      true,
    );
  }

  private showGenerationProblem(title: string, detail: string, offerSize = false): void {
    this.generationToken += 1;
    this.clearGeneration();
    this.clearShuffle();
    this.overlay.hidden = false;
    this.board.setAttribute('aria-busy', 'false');
    this.setBusy(false);
    this.locked = Boolean(this.game?.isComplete());
    this.musicAfterCancel();
    this.overlaySpinner.hidden = true;
    this.overlayTitle.textContent = title;
    this.overlayDetail.textContent = detail;
    this.overlayProgress.hidden = true;
    this.cancelGenerationButton.textContent = 'Close';
    this.cancelGenerationButton.hidden = false;
    this.retryGenerationButton.hidden = false;
    this.retryGenerationButton.className = `button ${offerSize ? 'secondary' : 'primary'}`;
    this.otherSizeButton.hidden = !offerSize;
    this.overlayTries.hidden = true;
    this.statusText.textContent = this.game
      ? 'Your previous puzzle is still here.'
      : 'No puzzle yet.';
    if (this.game && this.solveTimerStarted && !this.game.isComplete()) {
      this.startSolveClock();
    }
    this.updateUndoRedo();
    this.updateHintButton();
    this.announce(`${title}. ${detail}`);
    requestAnimationFrame(() => (offerSize ? this.otherSizeButton : this.retryGenerationButton).focus({ preventScroll: true }));
  }

  private showPlaceholder(message: string): void {
    this.board.replaceChildren();
    this.cellElements = [];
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
    this.boardZoom.updateButtons();
  }

  private renderBoard(): void {
    this.endCatPlay();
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
    this.cellElements = [...this.board.querySelectorAll<HTMLElement>('.cell')];
    this.activeIndex = clamp(this.activeIndex, 0, width * height - 1);
    this.updateAllCells();
    this.boardZoom.fitBoard();
  }

  private updateAllCells(): void {
    if (!this.game) return;
    for (let index = 0; index < this.game.size; index += 1) this.renderCell(index);
  }

  private renderCell(index: number): void {
    const game = this.catBoard ?? this.game;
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
    cell.classList.toggle('is-mistake', this.mistakeIndex === index || this.mistakes.has(index));
    cell.classList.toggle('is-one-of-many', this.mistakes.has(index));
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
    const game = this.catBoard ?? this.game;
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
        label += `, waiting for ${info.unknown} ${plural(info.unknown, 'unknown tile', 'unknown tiles')}`;
      } else if (info.status === 'met') label += ', met';
      else label += ', cannot be met';
    }
    return label;
  }

  private cellElement(index: number): HTMLElement | null {
    return this.cellElements[index] ?? null;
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
      (this.activeTouchIds.size > 0 || this.boardZoom.pinching)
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
      kind === 'hold' ? desiredStateForHold(current) : desiredStateForTap(current);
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
      soundAt: -Infinity,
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
    // As the tile changes, not when the finger is lifted (TAF, 2027-01-02).
    const now = performance.now();
    if (now - gesture.soundAt >= STROKE_SOUND_GAP_MS) {
      gesture.soundAt = now;
      this.playCellSound(gesture.target);
    }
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
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.announce(this.multiSelectLabel(gesture.target, changed));
    this.checkWin();
  }

  private multiSelectLabel(target: CellState, count: number): string {
    const squares = plural(count, 'tile', 'tiles');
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
    const next = desiredStateForTap(game.cellAt(index));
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
        : `${label}. ${moves.length} tiles.`,
    );
    if (!undoing) this.checkWin();
  }

  private updateUndoRedo(): void {
    const locked = this.locked || !this.game;
    this.undoButton.disabled = locked || !this.game?.canUndo();
    this.redoButton.disabled = locked || !this.game?.canRedo();
    this.updateBookmarkButton();
    this.syncBack();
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
    const text: Record<BookmarkPosition, string> = {
      none: 'No bookmark yet.',
      at: 'On your bookmark.',
      past: 'Past your bookmark.',
      before: 'Before your bookmark.',
    };
    this.bookmarkState.textContent = text[position];
    this.bookmarkButton.title = text[position];
  }

  /** However the icon is pressed, the same dialog asks: start over or set the bookmark; once one is set, also go to it. */
  private openBookmark(): void {
    this.finishKeyPaint();
    const game = this.game;
    if (!game || this.locked || this.bookmarkDialog.open) return;
    const position = game.bookmarkPosition();
    const canGo = position === 'past' || position === 'before';
    this.bookmarkText.textContent =
      position === 'none'
        ? 'Start Over clears the whole board, the timer and your hints. Set Bookmark saves the board as it is now.'
        : position === 'at'
          ? 'You are on your bookmark. Start Over clears the whole board, the timer, your hints and the bookmark.'
          : 'Go to Bookmark takes the board back to the saved one; Undo brings your marks back. Set New Bookmark saves the board as it is now instead. Start Over clears the whole board, the timer, your hints and the bookmark.';
    this.bookmarkGo.hidden = position === 'none';
    this.bookmarkGo.disabled = !canGo;
    this.bookmarkSet.textContent = position === 'none' ? 'Set Bookmark' : 'Set New Bookmark';
    this.openDialog(this.bookmarkDialog, canGo ? '#bookmark-go' : '#bookmark-set');
  }

  private setBookmarkHere(): void {
    const game = this.game;
    this.bookmarkDialog.close();
    if (!game || this.locked) return;
    game.setBookmark();
    this.updateBookmarkButton();
    this.persist();
    this.audio.playFill();
    this.announce('Bookmark set on this board.');
  }

  private goToBookmark(): void {
    const game = this.game;
    this.bookmarkDialog.close();
    if (!game || this.locked) return;
    const changed = game.restoreBookmark();
    if (changed.length === 0) return;
    this.clearSelection();
    this.clearMistakeMark();
    this.audio.playUndo();
    this.renderAffectedMany(changed);
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.announce(`Back at your bookmark. ${changed.length} ${plural(changed.length, 'tile', 'tiles')} changed.`);
    this.checkWin();
  }

  private setupBookmark(): void {
    const button = this.bookmarkButton;
    const clearHold = () => window.clearTimeout(this.bookmarkHoldTimer);
    button.addEventListener('pointerdown', (event) => {
      clearHold();
      if (event.pointerType === 'mouse') return;
      this.bookmarkHoldTimer = window.setTimeout(() => {
        navigator.vibrate?.(12);
        this.openBookmark();
      }, BUTTON_HOLD_MS);
    });
    for (const name of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
      button.addEventListener(name, clearHold);
    }
    button.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      this.openBookmark();
    });
    button.addEventListener('click', () => this.openBookmark());
    this.bookmarkSet.addEventListener('click', () => this.setBookmarkHere());
    this.bookmarkGo.addEventListener('click', () => this.goToBookmark());
    this.bookmarkRestart.addEventListener('click', () => {
      this.bookmarkDialog.close();
      if (this.game && !this.locked) this.askStartOver();
    });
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
      // Always there, so that nobody looks for it in vain; gray until the first mark (owner, 2027-01-02).
      if (open) this.restartPuzzleButton.setAttribute('aria-disabled', String(!this.game?.hasProgress()));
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
    this.restartPuzzleButton.addEventListener('click', () => this.requestRestart());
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

  /**
   * The tour shows the screen as it is in play, with every button that it speaks of (owner, 2026-12-28): no win sheet, no hint, the top
   * bar in place, and Hint and Check also when they are switched off. All of it is back as it was when the tour ends.
   */
  private setTouring(on: boolean): void {
    if (on) {
      this.endCatPlay();
      this.hideHint();
    }
    this.touring = on;
    document.documentElement.classList.toggle('touring', on);
    this.makeWinRoom();
    this.applyHeaderCollapsed();
    this.hintButton.hidden = !on && !this.settings.hintsEnabled;
    this.checkButton.hidden = !on && !this.settings.mistakeCheck;
    this.updateHintButton();
    this.renderSolveTimer();
    // Not gray on a finished board. The page takes no presses meanwhile.
    if (on) for (const button of [this.hintButton, this.checkButton]) button.disabled = false;
  }

  /** Folding the top bar away gives its room to the board. */
  private applyHeaderCollapsed(): void {
    const collapsed = this.settings.headerCollapsed && !this.touring;
    this.appHeader.hidden = collapsed;
    this.expandHeaderButton.hidden = !collapsed;
    this.collapseHeaderButton.setAttribute('aria-pressed', String(collapsed));
    document.documentElement.classList.toggle('header-collapsed', collapsed);
    this.boardZoom.fitBoard();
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
    } else {
      this.setClueStatus(met, total, warnings);
    }
  }

  /** The count, with "clues" on a line of its own; "met" is only for screen readers. */
  private setClueStatus(met: number, total: number, warnings: number): void {
    const hidden = document.createElement('span');
    hidden.className = 'sr-only';
    hidden.textContent = ' met';
    const fix = document.createElement('span');
    fix.className = 'status-fix';
    fix.textContent = warnings > 0 ? ` · ${warnings} to fix` : '';
    this.statusText.replaceChildren(
      `${met} of ${total} `,
      document.createElement('br'),
      plural(total, 'clue', 'clues'),
      hidden,
      fix,
    );
  }

  /** The level name over the clue count, "Daily" on a daily, or the pack and number ("Nature · 3") on a pack board. */
  private updateLevelTag(puzzle: Puzzle | undefined): void {
    let name = '';
    if (puzzle?.pack) name = this.packLabel(puzzle);
    else if (puzzle?.daily) name = 'Daily';
    else if (puzzle && !puzzle.pictureName && isTafLevel(puzzle.tafLevel)) name = TAF_LEVEL_NAMES[puzzle.tafLevel];
    this.levelTag.hidden = !name;
    this.levelTag.textContent = name;
    this.refreshNewPuzzleLabels();
  }

  /** "Nature · 3": a pack board's group and number. A picture the pack no longer has shows the group alone. */
  private packLabel(puzzle: Puzzle): string {
    const pack = puzzle.pack ? findPack(puzzle.pack) : undefined;
    const name = pack?.name ?? 'Puzzle pack';
    const number = pack && puzzle.picture ? pictureNumber(pack, puzzle.picture) : null;
    return number ? `${name} · ${number}` : name;
  }

  /** The pack board that Next puzzle opens, or null when the board is not a pack board or its pack is done. */
  private nextPackPuzzle(): Puzzle | null {
    const puzzle = this.game?.puzzle;
    const pack = puzzle?.pack ? findPack(puzzle.pack) : undefined;
    if (!puzzle || !pack) return null;
    const next = nextUnsolved(pack, puzzle.picture);
    return next ? buildPackPuzzle(pack, next) : null;
  }

  /** "Next puzzle" while a pack has another picture to solve, else "New puzzle". */
  private refreshNewPuzzleLabels(): void {
    const puzzle = this.game?.puzzle;
    const pack = puzzle?.pack ? findPack(puzzle.pack) : undefined;
    const label = pack && nextUnsolved(pack, puzzle?.picture) ? 'Next puzzle' : 'New puzzle';
    this.newPuzzleButton.textContent = label;
    this.winNewGameButton.textContent = label;
  }

  /** The board being played: its size, difficulty, progress and seed. */
  private openBoardInfo(): void {
    if (!this.game) {
      this.announce('Choose a puzzle first.');
      return;
    }
    this.renderBoardInfo(this.game);
    this.openDialog(this.boardInfoDialog, '#board-info-title');
  }

  private renderBoardInfo(game: GameState): void {
    const { puzzle } = game;
    const { met, total, warnings } = game.clueTotals();
    const squares = puzzle.width * puzzle.height;
    const marked = game.cells.filter((cell) => cell !== CELL_UNKNOWN).length;
    const share = (part: number, whole: number) =>
      `${part} of ${whole} (${whole > 0 ? Math.floor((part / whole) * 100) : 0}%)`;
    const rows: Array<[string, string]> = [];
    const pack = puzzle.pack ? findPack(puzzle.pack) : undefined;
    const packNumber = pack && puzzle.picture ? pictureNumber(pack, puzzle.picture) : null;
    if (puzzle.daily) rows.push(['Puzzle', `Daily mosaic · ${puzzle.daily}`]);
    else if (puzzle.pack) {
      // The picture's name only once it is solved: before that it would give the picture away.
      const where = pack && packNumber ? `${pack.name}, puzzle ${packNumber} of ${pack.pictures.length}` : (pack?.name ?? 'Puzzle pack');
      rows.push(['Puzzle', game.isComplete() && puzzle.pictureName ? `${where} · ${puzzle.pictureName}` : where]);
    } else if (puzzle.pictureName) rows.push(['Puzzle', puzzle.pictureName]);
    const size = difficultyName(puzzle.difficulty, puzzle.width, puzzle.height);
    rows.push(['Size', `${size} · ${puzzle.width} × ${puzzle.height}`]);
    if (!puzzle.daily && !puzzle.pictureName) {
      rows.push(['Difficulty', difficultyTitle(puzzle) ?? 'Not set']);
    }
    rows.push(['Clues met', share(met, total)]);
    if (warnings > 0) rows.push(['Clues to fix', String(warnings)]);
    rows.push(['Tiles marked', share(marked, squares)]);
    if (!this.gameTimer.hidden) rows.push(['Time', this.gameTimerValue.textContent ?? '0:00']);
    rows.push(['Hints used', String(this.hintsUsed)]);
    rows.push(['Checks used', String(this.runStats.checksUsed)]);
    const seed = boardSeed(puzzle);
    if (seed) rows.push(['Seed', seed]);
    this.boardInfoList.replaceChildren(
      ...rows.map(([label, value]) => {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        term.textContent = label;
        const detail = document.createElement('dd');
        detail.textContent = value;
        row.append(term, detail);
        return row;
      }),
    );
  }

  private updateDifficultyChip(): void {
    const puzzle = this.game?.puzzle;
    this.updateLevelTag(puzzle);
    if (puzzle) {
      // A menu board reads as its Size and Difficulty; a daily or a picture
      // keeps its own name with the board's size.
      this.difficultyChipLabel.textContent =
        puzzle.daily || puzzle.pictureName
          ? `${this.boardName(puzzle)} · ${puzzle.width}×${puzzle.height}`
          : this.boardName(puzzle);
    } else {
      this.difficultyChipLabel.textContent = difficultyLabel(this.settings);
    }
    // Settings has the player's own size and difficulty: the daily and the packs have buttons of their own (owner, 2026-12-25).
    this.settingsPuzzleLabel.textContent =
      puzzle?.daily || puzzle?.pictureName ? difficultyLabel(this.settings) : this.difficultyChipLabel.textContent;
  }

  private updateHintButton(): void {
    const game = this.game;
    const timed = this.isTimedGame();
    this.hintCost.hidden = !timed;
    this.checkCost.hidden = !timed;
    const label = timed ? 'Hint +1 min. Adds 1 minute to your timer.' : 'Hint';
    this.hintButton.setAttribute('aria-label', label);
    this.hintButton.title = label;
    const checkLabel = timed ? 'Check +1 min. Adds 1 minute to your timer.' : 'Check';
    this.checkButton.setAttribute('aria-label', checkLabel);
    this.checkButton.title = checkLabel;
    this.hintButton.disabled = !game || this.locked;
    this.checkButton.disabled = !game || this.locked;
  }

  private showHint(): void {
    const game = this.game;
    this.hideHint();
    this.clearHintPaw();
    this.clearMistakeMark();
    if (!game || this.locked) return;

    if (game.isComplete()) {
      this.hintPanel.hidden = false;
      this.hintTitle.textContent = 'Puzzle complete';
      this.hintText.textContent = 'Every clue is met. Start a new puzzle when you are ready.';
      this.focusHintPanel();
      return;
    }

    // A wrong mark comes first, found the way Check finds it: a step on top of one could be wrong too (owner, 2026-12-25).
    const wrong = this.firstWrongMark(game);
    if (wrong < 0 && game.clueTotals().warnings > 0) {
      this.showCheckMarksHint();
      return;
    }

    // Each press picks at random among the simplest hints there are, and a different one from those already shown
    // on this board while there is one (owner, 2026-12-21).
    const board = `${game.puzzle.clues.join(',')}|${game.cells.join('')}`;
    if (board !== this.shownHintsBoard) {
      this.shownHints.clear();
      this.shownHintsBoard = board;
    }
    const picked =
      wrong >= 0
        ? { hint: correctionStep(game, wrong), restart: false }
        : pickHint(findHintChoices(game), this.shownHints, this.chargedHintKey);
    if (!picked) {
      this.showCheckMarksHint();
      return;
    }
    const { hint } = picked;
    this.nextHelper();
    if (picked.restart) this.shownHints.clear();
    const key = hintKey(hint);
    this.shownHints.add(key);

    // A hint counts when Hint is pressed: a different hint is a new hint, the same one shown again is free.
    if (this.chargedHintKey !== key) {
      this.hintsUsed += 1;
      this.chargedHintKey = key;
      this.persist();
      this.renderSolveTimer();
    }
    // One clue and its area: the cat shows it on the board. The words are behind More (owner, 2026-12-28).
    if (isSimple(hint)) this.catHint.start(hint);
    else this.openHint(hint);
  }

  /** The hint in words, with the clues and the tiles that it speaks of plain to see. */
  private openHint(hint: HintText): void {
    this.hintPanel.hidden = false;
    this.currentHint = hint;
    this.hintTitle.textContent = hint.title;
    this.hintText.textContent = hint.text;
    this.hintShowButton.hidden = false;
    this.hintShowButton.disabled = false;
    this.hintLeft.textContent = this.isTimedGame()
      ? 'Each new hint adds 1 minute to your timer.'
      : '';
    if (hint.clueIndex >= 0) this.cellElement(hint.clueIndex)?.classList.add('hint-clue');
    if (hint.partnerIndex !== undefined) this.cellElement(hint.partnerIndex)?.classList.add('hint-clue');
    const targets = hint.cells.map((index) => this.cellElement(index));
    if (hint.kind === 'correction') {
      this.mistakeIndex = hint.cell;
      this.renderCell(hint.cell);
    } else for (const target of targets) target?.classList.add('hint-target');
    this.fadeForHint(hint);
    this.focusHintPanel();
    // The explanation takes the lower part of the screen. Bring the square
    // into the board viewport above it, not behind it. Last square first, so the
    // first one wins when a zoomed board cannot show them all.
    // The clues it speaks of come before that, so they show too whenever there is room.
    for (const clue of [hint.partnerIndex, hint.clueIndex]) {
      const cell = clue !== undefined && clue >= 0 ? this.cellElement(clue) : null;
      if (cell) this.ensureCellVisible(cell);
    }
    for (const target of targets.reverse()) if (target) this.ensureCellVisible(target);
  }

  /** What a hint does not speak of is gray and out of focus: all but the areas of its clues, and its tiles. */
  private fadeForHint(hint: HintText, atOnce = false): void {
    const game = this.game;
    if (!game) return;
    const areas = [hint.clueIndex, hint.partnerIndex ?? -1].filter((clue) => clue >= 0).flatMap((clue) => [clue, ...(game.neighborhoods[clue] ?? [])]);
    fadeAllBut(this.board, [...areas, ...hint.cells], atOnce);
  }

  /** The cat of a simple hint sets off: the tiles are marked now, and it shows them one by one. */
  private markByCat(hint: HintText): boolean {
    if (!this.applyHint(hint, true)) return false;
    this.chargedHintKey = '';
    if (this.game?.isComplete()) {
      this.pauseSolveClock();
      this.locked = true;
      this.updateUndoRedo();
      this.updateHintButton();
    }
    return true;
  }

  /** A simple hint that finishes the board: the win comes half a second after the cat, as in `winAfterPaw`. */
  private winAfterCat(): void {
    const game = this.game;
    if (!this.locked || !game?.isComplete()) return;
    window.clearTimeout(this.winWait);
    this.winWait = window.setTimeout(() => {
      this.winWait = 0;
      if (this.game !== game) return;
      this.locked = false;
      this.hideHint();
      this.checkWin();
    }, WIN_AFTER_PAW_MS);
  }

  /** More: the same hint in words. Its marks are off the board meanwhile, for the words speak of unknown tiles. */
  private explainHint(hint: HintText, marked: boolean): void {
    const game = this.game;
    if (!game) return;
    if (marked) {
      window.clearTimeout(this.winWait);
      this.winWait = 0;
      this.locked = false;
      this.startSolveClock();
      const moves = game.takeBack();
      this.renderAffectedMany(moves.map(({ index }) => index));
      this.updateUndoRedo();
      this.updateHintButton();
      this.updateStatus();
      this.persist();
      this.chargedHintKey = hintKey(hint);
      this.takenBack = hint;
    }
    this.openHint(hint);
  }

  /** Close beside the words. What the cat had marked is there again, unless the player has gone on alone. */
  private closeHintPanel(): void {
    const hint = this.takenBack;
    this.hideHint();
    if (!hint?.cells.every((index) => this.game?.cells[index] === CELL_UNKNOWN)) return;
    if (this.applyHint(hint) && this.game?.isComplete()) this.checkWin();
  }

  private showCheckMarksHint(): void {
    this.hintPanel.hidden = false;
    this.currentHint = null;
    this.hintShowButton.hidden = true;
    this.hintLeft.textContent = '';
    this.clearHintHighlights();
    this.hintTitle.textContent = 'Check your marks';
    this.hintText.textContent =
      'No clue can prove a tile from these marks. Check for a wrong mark, or undo a move.';
    this.focusHintPanel();
  }

  private useHint(): void {
    const hint = this.currentHint;
    if (!hint) return;
    this.chargedHintKey = '';
    this.hideHint();
    this.showStep(hint);
    // Still so while the paw is at it.
    if (this.stopHintPaw) this.fadeForHint(hint, true);
  }

  /** Show me beside a wrong mark that Check has found: that one square is put right, the way a hint is shown. */
  private useCorrection(): void {
    const step = this.correction;
    if (!step || this.locked) return;
    this.clearMistakeMark();
    this.clearHintPaw();
    this.showStep(step);
  }

  /** Marks what a step settles, and has the paw show it. */
  private showStep(hint: HintText): void {
    const before = new Map(hint.cells.map((index) => [index, this.game?.cells[index]]));
    const marked = this.applyHint(hint);
    const game = this.game;
    if (marked && game) {
      const changed = hint.cells.filter((index) => before.get(index) !== game.cells[index]);
      if (game.isComplete()) this.winAfterPaw(game, hint, changed);
      else this.showHintByPaw(hint, changed);
    }
    requestAnimationFrame(() => this.focusCell(hint.cell));
  }

  /**
   * A hint that finishes the board: the paw shows all of it first, and the win comes half a second after it (owner,
   * 2026-12-23). The clock stands still and the board takes no marks meanwhile. A press ends the paw as ever.
   */
  private winAfterPaw(game: GameState, hint: HintText, changed: readonly number[]): void {
    const win = () => {
      this.winWait = 0;
      if (this.game !== game) return;
      this.locked = false;
      this.checkWin();
    };
    if (this.reducedMotion() || changed.length === 0) {
      win();
      return;
    }
    this.pauseSolveClock();
    this.locked = true;
    this.updateUndoRedo();
    this.updateHintButton();
    this.showHintByPaw(hint, changed, () => {
      this.winWait = window.setTimeout(win, WIN_AFTER_PAW_MS);
    });
  }

  /**
   * A cat's paw shows what a hint has just marked: it tap-taps the clues the hint comes from, then goes over the squares
   * that are filled, then over those that are cleared. The marks are all there from the start; a square only looks as it
   * did until the paw is on it. Any press or key ends it at once, with every mark in view. Not with motion reduced.
   */
  private showHintByPaw(hint: HintText, changed: readonly number[], done: () => void = () => undefined): void {
    this.clearHintPaw();
    const game = this.game;
    if (!game || changed.length === 0 || this.reducedMotion()) return;
    const cellOf = (index: number) => this.cellElement(index);
    const correcting = hint.kind === 'correction';
    for (const index of changed) {
      if (correcting) {
        // A wrong mark goes on looking wrong until the paw is on it.
        const wasFilled = hint.value === 0;
        const cell = cellOf(index);
        cell?.classList.toggle('is-filled', wasFilled);
        cell?.classList.toggle('is-clear', !wasFilled);
        cell?.classList.add('is-mistake');
      } else cellOf(index)?.classList.add('paw-waits');
    }
    const answer = (index: number, look: 'paw-tapped' | 'paw-clue') => {
      const cell = cellOf(index);
      // A clue may be on a square that changes too: that comes with its own tap, in the next pass.
      if (look === 'paw-tapped') {
        cell?.classList.remove('paw-waits', 'paw-clue');
        if (correcting) this.renderCell(index);
      }
      cell?.classList.add(look);
    };
    const clues = [hint.clueIndex, hint.partnerIndex].filter((index): index is number => index !== undefined && index >= 0);
    const passes: PawPass[] = [
      { cells: clues, presses: 2 as const, onTap: (index: number) => answer(index, 'paw-clue') },
      ...[CELL_FILLED, CELL_CLEAR].map((state) => ({
        cells: changed.filter((index) => game.cells[index] === state),
        presses: 1 as const,
        onTap: (index: number) => answer(index, 'paw-tapped'),
      })),
    ].filter(({ cells }) => cells.length > 0);
    const end = () => this.clearHintPaw();
    let stop: (() => void) | null = null;
    let left = false;
    this.stopHintPaw = () => {
      left = true;
      stop?.();
      document.removeEventListener('pointerdown', end, true);
      document.removeEventListener('keydown', end, true);
      for (const index of [...changed, ...clues]) cellOf(index)?.classList.remove('paw-waits', 'paw-tapped', 'paw-clue');
      if (correcting) for (const index of changed) this.renderCell(index);
      clearFade(this.board);
      done();
    };
    // At once, not with the next frame: a key pressed before that would go unheard.
    document.addEventListener('pointerdown', end, { capture: true, passive: true });
    document.addEventListener('keydown', end, { capture: true, passive: true });
    requestAnimationFrame(() => {
      if (left) return;
      // The hint panel has just closed and left the board more room: fit the board to it now, so the
      // paw comes down where the squares end up.
      this.boardZoom.fitBoard();
      stop = playPawPasses(
        passes,
        ({ cells, presses }) =>
          planHintPaw({
            cells: cells.map((index) => cellOf(index)!.getBoundingClientRect()),
            presses,
            board: this.board.getBoundingClientRect(),
            table: this.viewport.getBoundingClientRect(),
            scale: sceneScale(game.puzzle.width),
            coat: this.helper.arm,
          }),
        (plan) => playHintPaw(this.helperLayer, plan),
        end,
      );
      // All of it out of view: it was over before it began.
      if (left) stop();
    });
  }

  /**
   * The cat plays the finished board over: the player's own game move for move, or one it reasons out itself (owner,
   * 2026-12-25). Only the look of the squares changes; the finished board is back when it ends or is stopped.
   */
  private startCatPlay(kind: 'replay' | 'solve'): void {
    const game = this.game;
    if (!game?.isComplete() || !this.winDialog.open) return;
    this.endCatPlay();
    const { puzzle, trail } = game;
    const mine = kind === 'replay';
    const total = mine ? trail.reduce((sum, { length }) => sum + length, 0) : game.size;
    const shown = new GameState(puzzle, mine ? boardBefore(game.cells, trail) : undefined);
    this.catBoard = shown;
    this.updateAllCells();
    this.boardZoom.reset();
    this.boardZoom.fitBoard();
    this.boardZoom.updateButtons();
    const pace = paceFor(total, !mine);
    let count = 0;
    let clues: readonly number[] = [];
    const unmark = () => {
      for (const index of clues) this.cellElement(index)?.classList.remove('paw-clue');
      clues = [];
    };
    const tell = () => {
      this.watchProgress.textContent = mine ? `Move ${count} of ${total}` : `Tile ${count} of ${total}`;
    };
    const watching = (on: boolean) => {
      this.watchReplay.hidden = on || trail.length === 0;
      this.watchSolve.hidden = on;
      this.watchProgress.hidden = !on;
      this.watchStop.hidden = !on;
    };
    tell();
    watching(true);
    this.watchStop.focus({ preventScroll: true });
    this.announce(mine ? 'The cat replays your moves.' : 'The cat solves the board.');
    if (!mine && !this.reducedMotion()) this.audio.playVoice('trill', 1, 0.4);
    this.nextHelper();
    this.stopCatPlay = playCat({
      layer: this.helperLayer,
      steps: mine ? playerSteps(trail) : catSteps(puzzle),
      pace,
      who: this.reducedMotion() ? null : mine ? 'paws' : 'cats',
      coat: this.helper.arm,
      paint: this.helper.paint,
      table: () => this.viewport.getBoundingClientRect(),
      board: () => this.board.getBoundingClientRect(),
      cell: (index) => this.cellElement(index)?.getBoundingClientRect() ?? null,
      scale: sceneScale(puzzle.width),
      onStep: (step) => {
        unmark();
        clues = step.clues;
        for (const index of clues) this.cellElement(index)?.classList.add('paw-clue');
      },
      onMove: (index, to) => {
        count += 1;
        shown.setCell(index, to, false);
        this.renderAffectedMany([index]);
        const cell = this.cellElement(index);
        cell?.classList.remove('paw-tapped');
        // The class comes back a frame later, or a square tapped twice would not move the second time.
        if (cell && !this.reducedMotion()) requestAnimationFrame(() => cell.classList.toggle('paw-tapped', this.catBoard === shown));
        if (pace.move >= 80) this.playCellSound(to);
        tell();
      },
      onEnd: () => {
        this.stopCatPlay = null;
        this.catBoard = null;
        unmark();
        for (const cell of this.cellElements) cell.classList.remove('paw-tapped');
        this.updateAllCells();
        const focused = document.activeElement === this.watchStop;
        watching(false);
        if (focused) this.watchSolve.focus({ preventScroll: true });
      },
    });
  }

  private endCatPlay(): void {
    this.stopCatPlay?.();
  }

  private clearHintPaw(): void {
    const stop = this.stopHintPaw;
    this.stopHintPaw = null;
    stop?.();
    this.catHint.close();
  }

  /**
   * The idle nap (cat-nap.ts). Taps and keys are counted from anywhere on the page, before anything
   * else sees them and without getting in their way; a change in the window takes the cat away at once.
   */
  private setupCatNap(): void {
    const poke = () => {
      this.napWatch.poke();
      this.remindWatch.poke();
    };
    document.addEventListener('pointerdown', poke, { capture: true, passive: true });
    document.addEventListener('keydown', poke, { capture: true, passive: true });
    document.addEventListener('wheel', poke, { capture: true, passive: true });
    window.addEventListener('resize', () => this.resetIdle());
    // The page has moved under what is drawn over it. (A board scrolled in its frame does not come here.)
    window.addEventListener('scroll', () => this.resetIdle(), { passive: true });
    poke();
  }

  private resetIdle(): void {
    this.napWatch.reset();
    this.remindWatch.reset();
  }

  /** The Hint button, for the reminders: null with hints off, with a hint on show in its place, or out of view. */
  private remindPlace(): RemindPlace | null {
    const button = this.hintButton;
    if (button.hidden || button.disabled || !this.settings.hintsEnabled || getComputedStyle(button).visibility === 'hidden') return null;
    const box = button.getBoundingClientRect();
    const view = { width: document.documentElement.clientWidth || window.innerWidth, height: document.documentElement.clientHeight || window.innerHeight };
    if (!(box.width > 0) || box.top < 0 || box.bottom > view.height) return null;
    return { button: box, edge: button.parentElement!.getBoundingClientRect().top, view };
  }

  /**
   * Whether the helper cat may come to sleep now: an unsolved board in play, in view, with nothing
   * open or moving over it. Not with motion reduced, and not with New puzzle animation set to None,
   * which is how a player asks for a board that nothing walks across.
   */
  private canNap(): boolean {
    const game = this.game;
    if (!game || game.isComplete() || this.locked || this.winShown) return false;
    if (this.reducedMotion()) return false;
    if (!onlySeasonEffects(this.playing) && this.playing.shuffleEffect === 'none') return false;
    if (document.visibilityState !== 'visible' || this.hasOpenDialog()) return false;
    if (!this.overlay.hidden || !byId<HTMLElement>('tour').hidden) return false;
    if (this.pendingShufflePuzzle || this.previewLayer) return false;
    return !this.board.classList.contains('is-shuffling') && !this.board.classList.contains('is-settling');
  }

  /** Brings the cat in beside the board. False when the board leaves it no room. */
  private startNap(): boolean {
    this.clearNap();
    const game = this.game;
    if (!game) return false;
    const plan = planCatNap({
      board: this.board.getBoundingClientRect(),
      table: this.viewport.getBoundingClientRect(),
      view: {
        width: document.documentElement.clientWidth || window.innerWidth,
        height: document.documentElement.clientHeight || window.innerHeight,
      },
      scale: sceneScale(game.puzzle.width),
    });
    if (!plan) return false;
    this.nextHelper();
    this.napCat = playCatNap(this.helperLayer, plan, this.helper.paint);
    return true;
  }

  private nextHelper(): void {
    this.helper = this.helpers.next().value;
  }

  private clearNap(): void {
    this.napCat?.remove();
    this.napCat = null;
  }

  /**
   * Mark every square the hint settles, as one Undo step. Not counted as player moves. False when
   * nothing was marked. The caller sees to the win. `quiet`: the cat makes the sounds, and the words were read already.
   */
  private applyHint(hint: HintText, quiet = false): boolean {
    const game = this.game;
    if (!game || this.locked) return false;
    const next = hint.value === 1 ? CELL_FILLED : CELL_CLEAR;
    // An overlap step fills some squares and clears others; every other step settles all its squares one way.
    const filledByHint = hint.filledCells ? new Set(hint.filledCells) : null;
    game.beginBatch();
    for (const index of hint.cells) {
      game.setCell(index, filledByHint ? (filledByHint.has(index) ? CELL_FILLED : CELL_CLEAR) : next);
    }
    if (!game.endBatch()) return false;
    this.clearMistakeMark();
    this.clearSelection();
    this.ensureSolveTimerStarted();
    this.setActiveIndex(hint.cell);
    if (!quiet) this.playCellSound(next);
    this.renderAffectedMany(hint.cells);
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    if (quiet) return true;
    if (hint.kind === 'correction') {
      this.announce(`Put right: ${this.cellLabel(hint.cell)}.`);
      return true;
    }
    this.announce(
      hint.cells.length === 1 ? 'Hint tile marked.' : `${hint.cells.length} hint tiles marked.`,
    );
    return true;
  }

  private hideHint(): void {
    this.catHint.close();
    this.takenBack = null;
    if (this.currentHint?.kind === 'correction') this.clearMistakeMark();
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
    clearFade(this.board);
  }

  private focusHintPanel(): void {
    this.hintTitle.setAttribute('tabindex', '-1');
    this.hintTitle.focus({ preventScroll: true });
    this.hintPanel.scrollIntoView({ block: 'center' });
    // The panel has just taken its room: refit the board now, so the squares are looked for where they end up.
    this.boardZoom.fitBoard();
    this.hintCopy.scrollTop = 0;
    this.markHintScroll();
  }

  /** A hint too long for its half of the screen scrolls: by keyboard too, and with a sign that there is more. */
  private markHintScroll(): void {
    const { scrollTop, clientHeight, scrollHeight } = this.hintCopy;
    if (scrollHeight > clientHeight + 1) this.hintCopy.tabIndex = 0;
    else this.hintCopy.removeAttribute('tabindex');
    this.hintCopy.classList.toggle('has-more', scrollTop + clientHeight < scrollHeight - 2);
  }

  private firstWrongMark(game: GameState): number {
    return game.cells.findIndex((_, index) => game.isWrong(index));
  }

  private checkMistakes(): void {
    const game = this.game;
    if (!game || this.locked) return;
    if (!this.checkStatus.hidden) {
      this.clearMistakeMark();
      return;
    }
    // One panel at a time, so the board keeps its room.
    this.hideHint();
    this.clearMistakeMark();
    if (game.cells.every((cell) => cell === CELL_UNKNOWN)) {
      this.showCheckStatus('No marks to check yet.', checkMood({ marked: false, wrong: false, warnings: 0 }));
      return;
    }
    const marks = game.cells.join('');
    if (this.checkedMarks !== marks) {
      this.checkedMarks = marks;
      this.runStats.checksUsed += 1;
      this.persist();
      this.renderSolveTimer();
    }
    const total = game.clueTotals();
    const first = this.firstWrongMark(game);
    if (first < 0) {
      const message =
        total.warnings > 0
          ? 'No wrong marks found. A clue still needs attention, so check the clue numbers with a warning.'
          : 'No wrong marks in the tiles you have marked.';
      this.showCheckStatus(message, checkMood({ marked: true, wrong: false, warnings: total.warnings }));
      return;
    }

    const wrong = game.wrongTiles();
    if (wrong.length > 1) {
      this.showMistakes(game, wrong, total.warnings);
      return;
    }

    this.mistakeIndex = first;
    this.renderCell(first);
    const step = correctionStep(game, first);
    this.correction = step;
    this.checkShowButton.hidden = false;
    this.showCheckStatus(step.text, checkMood({ marked: true, wrong: true, warnings: total.warnings }));
    const clue = step.clueIndex >= 0 ? this.cellElement(step.clueIndex) : null;
    clue?.classList.add('hint-clue');
    // The message has just taken its room: refit the board first, so the squares are looked for where they end up.
    this.boardZoom.fitBoard();
    if (clue) this.ensureCellVisible(clue);
    this.focusCell(first);
  }

  /** Several tiles are wrong: all of them flash, and there are two ways to go on (owner, 2026-12-31). */
  private showMistakes(game: GameState, wrong: readonly number[], warnings: number): void {
    for (const index of wrong) {
      this.mistakes.add(index);
      this.renderCell(index);
    }
    this.checkWays.hidden = false;
    // A saved game keeps only so many of its last moves, and they may not go back that far.
    this.checkBackButton.hidden = game.wayBack() === null;
    this.showCheckStatus('Oops! There are several problems here.', checkMood({ marked: true, wrong: true, warnings }));
    const count = document.createElement('span');
    count.className = 'sr-only';
    count.textContent = ` ${wrong.length} tiles are wrong.`;
    this.checkMessage.append(count);
    this.boardZoom.fitBoard();
    const frame = this.viewport.getBoundingClientRect();
    const inView = wrong.some((index) => {
      const box = this.cellElement(index)?.getBoundingClientRect();
      return box && box.top >= frame.top && box.bottom <= frame.bottom && box.left >= frame.left && box.right <= frame.right;
    });
    const first = this.cellElement(wrong[0]!);
    if (!inView && first) this.ensureCellVisible(first);
  }

  /**
   * What the cat does about several wrong tiles. The board takes no marks and the clock stands still meanwhile; any press or key has
   * all of it done at once, and so has whatever else begins. `finish` must bring the board to its end from wherever it is.
   */
  private rescue(game: GameState, finish: () => void): (ms: number, run: () => void) => void {
    const timers: number[] = [];
    this.pauseSolveClock();
    this.locked = true;
    this.updateUndoRedo();
    this.updateHintButton();
    // Not before the press itself has gone by, or it would mark a tile.
    const end = () => window.setTimeout(() => {
      if (this.stopHintPaw === stop) this.clearHintPaw();
    });
    const stop = () => {
      for (const timer of timers) window.clearTimeout(timer);
      document.removeEventListener('pointerdown', end, true);
      document.removeEventListener('keydown', end, true);
      if (this.game !== game) return;
      this.locked = false;
      finish();
      this.startSolveClock();
      this.updateUndoRedo();
      this.updateHintButton();
      this.updateStatus();
      this.persist();
    };
    this.stopHintPaw = stop;
    document.addEventListener('pointerdown', end, { capture: true, passive: true });
    document.addEventListener('keydown', end, { capture: true, passive: true });
    return (ms, run) => void timers.push(window.setTimeout(run, ms));
  }

  /** The paw takes the moves back, one after the other, to just before the first mistake, which is then red for a moment. */
  private rollBack(): void {
    const game = this.game;
    const way = game?.wayBack();
    if (!game || !way || this.locked) return;
    this.clearMistakeMark();
    this.clearHintPaw();
    this.clearSelection();
    const { steps, first } = way;
    // The tile that each undo is shown at: where that move ended.
    const spots = Array.from({ length: steps }, (_, step) => game.history[game.history.length - 1 - step]!.at(-1)!.index);
    let gone = 0;
    let stopPaw: (() => void) | null = null;
    const goBack = (to: number) => {
      const changed: number[] = [];
      for (; gone < to; gone += 1) {
        const moves = game.undo();
        if (!moves) break;
        this.refundUndoneMoves(moves);
        changed.push(...moves.map(({ index }) => index));
      }
      if (changed.length === 0) return;
      this.renderAffectedMany(changed);
      this.audio.playUndo();
    };
    const after = this.rescue(game, () => {
      stopPaw?.();
      goBack(steps);
      this.flashFirstMistake(first);
      this.announce(`Rolled back ${steps} ${plural(steps, 'move', 'moves')}, to just before the first mistake. ${this.cellLabel(first[0]!)}`);
    });
    this.boardZoom.fitBoard();
    // Many moves go a few to a tap, so that it is never long.
    const taps = Math.min(steps, 16);
    const upTo = (tap: number) => Math.round(((tap + 1) * steps) / taps);
    const pace = Math.min(620, Math.max(330, 5200 / taps));
    const plan = this.reducedMotion() ? null : planHintPaw({
      cells: Array.from({ length: taps }, (_, tap) => this.cellElement(spots[upTo(tap) - 1]!)!.getBoundingClientRect()),
      pace,
      board: this.board.getBoundingClientRect(),
      table: this.viewport.getBoundingClientRect(),
      scale: sceneScale(game.puzzle.width),
      coat: this.helper.arm,
    });
    if (!plan) {
      this.clearHintPaw();
      return;
    }
    stopPaw = playHintPaw(this.helperLayer, plan);
    for (const { cell, at } of plan.taps) {
      const [from, to] = [cell === 0 ? 0 : upTo(cell - 1), upTo(cell)];
      // The moves between two taps go as the paw is on its way.
      for (let step = from + 1; step <= to; step += 1) after(Math.max(0, at - ((to - step) / (to - from)) * pace * 0.7), () => goBack(step));
    }
    after(plan.duration, () => this.clearHintPaw());
  }

  private flashFirstMistake(tiles: readonly number[]): void {
    const cells = tiles.flatMap((index) => this.cellElement(index) ?? []);
    if (cells[0]) this.ensureCellVisible(cells[0]);
    this.setActiveIndex(tiles[0]!);
    for (const cell of cells) cell.classList.add('was-mistake');
    window.setTimeout(() => {
      for (const cell of cells) cell.classList.remove('was-mistake');
    }, 3000);
  }

  /** A large paw smacks the middle of the screen, and every wrong tile turns over to unknown. The right ones stay. */
  private fixTiles(): void {
    const game = this.game;
    if (!game || this.locked) return;
    this.clearMistakeMark();
    this.clearHintPaw();
    this.clearSelection();
    const wrong = game.wrongTiles();
    if (wrong.length === 0) return;
    let stopPaw: (() => void) | null = null;
    let fixed = false;
    const cells = wrong.flatMap((index) => this.cellElement(index) ?? []);
    const fix = () => {
      if (fixed) return;
      fixed = true;
      game.clearWrong();
      this.renderAffectedMany(wrong);
    };
    const after = this.rescue(game, () => {
      stopPaw?.();
      fix();
      for (const cell of cells) cell.classList.remove('turns-over');
      this.announce(`${wrong.length} wrong tiles are unknown again.`);
    });
    if (this.reducedMotion()) {
      this.clearHintPaw();
      return;
    }
    stopPaw = playBigPaw(this.helperLayer, this.helper.arm, { width: document.documentElement.clientWidth, height: window.innerHeight });
    after(BIG_PAW.falls, () => this.audio.playEffect('whoosh'));
    after(BIG_PAW.smack, () => {
      this.audio.playEffect('thud');
      for (const cell of cells) cell.classList.add('turns-over');
    });
    // Halfway round they stand on edge.
    after(BIG_PAW.smack + 180, fix);
    after(BIG_PAW.gone, () => this.clearHintPaw());
  }

  /**
   * Shows what a check found. The words are the message, and all a screen reader is given; the tiny cat
   * face beside them (pleased, calm, or ears back) is decoration.
   */
  private showCheckStatus(message: string, mood: CheckMood): void {
    this.nextHelper();
    const face = document.createElement('span');
    face.className = 'check-face';
    face.dataset.mood = mood;
    face.setAttribute('aria-hidden', 'true');
    face.innerHTML = checkFaceSvg(mood, this.helper.paint);
    this.checkStatus.hidden = false;
    this.checkMessage.replaceChildren(face, message);
    this.checkButton.setAttribute('aria-expanded', 'true');
    this.announce(message);
  }

  private clearMistakeMark(): void {
    if (this.mistakeIndex >= 0) {
      this.cellElement(this.mistakeIndex)?.classList.remove('is-mistake');
    }
    if (this.correction) this.cellElement(this.correction.clueIndex)?.classList.remove('hint-clue');
    this.correction = null;
    this.mistakeIndex = -1;
    for (const index of this.mistakes) this.cellElement(index)?.classList.remove('is-mistake', 'is-one-of-many');
    this.mistakes.clear();
    this.checkWays.hidden = true;
    this.checkStatus.hidden = true;
    this.checkShowButton.hidden = true;
    this.checkMessage.textContent = '';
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
    this.announce(`${count} ${plural(count, 'tile', 'tiles')} selected.`);
  }

  private clearSelection(): void {
    if (this.selection.size === 0 && this.selectionAnchor === null) return;
    this.selection.clear();
    this.selectionAnchor = null;
    for (const cell of this.board.querySelectorAll<HTMLElement>('.cell.is-selected')) {
      cell.classList.remove('is-selected');
    }
  }

  private markSelection(next: CellState): void {
    const game = this.game;
    if (!game || this.locked) return;
    const indices =
      this.selection.size > 0 ? Array.from(this.selection) : [this.activeIndex];
    game.beginBatch();
    let changed = 0;
    let last = this.activeIndex;
    for (const index of indices) {
      const before = game.cellAt(index);
      if (next === before) continue;
      if (game.setCell(index, next)) {
        this.recordPlayerMove(index, before, next);
        changed += 1;
        last = index;
      }
    }
    if (!game.endBatch() || changed === 0) return;
    this.ensureSolveTimerStarted();
    this.setActiveIndex(last);
    this.playCellSound(next);
    this.renderAffectedMany(indices);
    this.clearSelection();
    this.clearMistakeMark();
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.announce(changed === 1 ? this.cellLabel(last) : `Changed ${changed} tiles.`);
    this.checkWin();
  }

  private checkWin(): void {
    const game = this.game;
    if (!game || this.winShown || !game.isComplete()) return;
    this.winShown = true;
    const timeMs = this.finishSolveTimer();
    this.locked = true;
    this.scoreSaved = false;
    game.fillUnknown();
    this.updateAllCells();
    this.updateUndoRedo();
    this.updateStatus();
    this.persist();
    this.musicPlayer.hush();
    this.audio.playWin();
    this.buildCelebration();
    const result = this.settings.highScores
      ? `Puzzle complete in ${formatScoreTime(timeMs)}.`
      : 'Puzzle complete.';
    this.announce(result);

    const puzzle = game.puzzle;
    this.markDailySolved(puzzle);
    if (puzzle.pack && puzzle.picture) markPictureComplete(puzzle.pack, puzzle.picture);
    this.updateDailyHeaderState();
    this.setWinDetail(puzzle);
    this.greetWin();
    this.updateHintButton();
    this.hideHint();
    this.clearSelection();
    this.saveMosaic(puzzle, this.isTimedGame() ? timeMs : this.currentSolveElapsedMs());
    this.prepareScorePanel(puzzle, timeMs);

    // A pack picture's reveal plays to its end before the win sheet opens (owner, 2026-12-20).
    const reveal = this.packRevealWait;
    if (reveal) {
      // The picture that finishes its pack brings the cats' parade across the sheet, once the sheet is open.
      const packDone = Boolean(this.completedPack(puzzle));
      void reveal.then((done) => {
        if (!done || !this.winShown || this.winDialog.open) return;
        this.showWinSheet();
        if (packDone || readCatPin()?.parade) this.playPackParade();
      });
      return;
    }
    const delay = this.reducedMotion() ? 0 : OPENING_MS;
    window.setTimeout(() => {
      if (this.winShown && !this.winDialog.open) {
        this.showWinSheet();
        // Asked for by hand (window.mowzerCat with parade: true), to look at it without finishing a pack.
        if (readCatPin()?.parade) this.playPackParade();
      }
    }, delay);
  }

  /**
   * Credit a solved daily to the day it was made for, so a board started
   * before midnight and finished after it still counts.
   */
  private markDailySolved(puzzle: Puzzle): void {
    if (!puzzle.daily) return;
    const day = dateFromDayLabel(puzzle.daily);
    if (day) markDailyComplete(day);
  }

  /**
   * A small happy cat beside the trophy, in another coat than the win before had, and another friendly line under the
   * title. It is part of the sheet, so it shows with the win effects off and under reduced motion.
   */
  private greetWin(): void {
    const greeting = pickWinGreeting(Math.random, this.winGreeting);
    this.winGreeting = greeting;
    const head = catHeadSvg(greeting.coat, 'happy');
    for (const cat of this.winCats) cat.innerHTML = head;
    const day = this.specialOfPuzzle(this.game?.puzzle);
    // The day is named here too, also with the effects off (owner, 2026-12-26).
    this.winDescription.textContent = day ? `You cleared the mosaic. ${sheetWords(day)}` : winDescription(greeting);
  }

  /** A finished board in play is always on its win sheet: brings it back when a new board did not come after all. */
  private keepWinSheet(): boolean {
    if (!this.game?.isComplete() || this.activeGeneration || this.pendingShufflePuzzle) return false;
    this.locked = true;
    this.winShown = true;
    if (!this.winDialog.open) this.showWinSheet();
    return true;
  }

  /** Open the win sheet at its top, with the board scrolled into view above it. */
  private showWinSheet(): void {
    // A result opened again after a reload has had no win of its own to greet.
    if (!this.winGreeting) this.greetWin();
    this.viewport.scrollIntoView({ block: 'start', inline: 'nearest' });
    this.openDialog(this.winDialog, '#win-title');
    this.winDialog.querySelector<HTMLElement>('.win-content')?.scrollTo({ top: 0 });
  }

  private makeMosaicThumbnail(puzzle: Puzzle): string {
    try {
      const size = 220;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext('2d');
      if (!context) return '';
      // The picture keeps the colors it was solved in.
      const { theme } = shownColors(this.settings);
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
    // The oldest go only here, with a new win: a smaller number chosen by mistake can be put back before that.
    this.mosaicSaving = addMosaic({
      id: `${puzzle.seed}-${puzzle.generatedAt}-${puzzle.width}x${puzzle.height}`,
      label,
      difficulty: puzzle.difficulty,
      width: puzzle.width,
      height: puzzle.height,
      clueCount,
      timeMs: Math.max(1, Math.round(timeMs)),
      completedAt: Date.now(),
      thumbnail,
    }, this.settings.galleryLimit).then((saved) => {
      if (!saved) this.announce('There was no room on this device to keep this mosaic.');
    });
    return thumbnail;
  }

  private openGallery(): void {
    this.openDialog(this.galleryDialog, '#gallery-title');
    void this.renderGallery();
  }

  /** How many finished boards Your mosaics shows: those the player chose to keep. */
  private async keptMosaics(): Promise<number> {
    await this.mosaicSaving;
    const count = await countMosaics();
    const limit = this.settings.galleryLimit;
    return limit ? Math.min(count, limit) : count;
  }

  private async renderGallery(): Promise<void> {
    const limit = this.settings.galleryLimit;
    const kept = limit
      ? `Your last ${limit} finished boards, newest first. After that, each new one takes the place of the oldest.`
      : 'All the boards you have finished since you chose to keep them all, newest first.';
    writeNamed(this.galleryDescription, `${kept} Choose how many to keep under *Extras* in *Settings*.`, this.wayTo);
    this.galleryMore.hidden = true;
    const total = await this.keptMosaics();
    const entries = await readMosaics(Math.min(GALLERY_PAGE, total));
    this.galleryList.replaceChildren(...entries.map((entry) => this.mosaicFigure(entry)));
    this.galleryEmpty.hidden = total > 0;
    if (total === 0) fillQuietCats(this.galleryEmpty);
    this.galleryClearButton.disabled = total === 0;
    this.offerMoreMosaics(total);
  }

  private offerMoreMosaics(total: number): void {
    const left = total - this.galleryList.childElementCount;
    this.galleryMore.hidden = left <= 0;
    this.galleryMore.textContent = `Show ${Math.min(GALLERY_PAGE, left)} older`;
  }

  /** The next part of a long gallery, a page at a time: a thousand pictures at once would be slow on a phone. */
  private async showMoreMosaics(): Promise<void> {
    this.galleryMore.disabled = true;
    const total = await this.keptMosaics();
    const shown = this.galleryList.childElementCount;
    const entries = await readMosaics(Math.min(GALLERY_PAGE, total - shown), shown);
    const figures = entries.map((entry) => this.mosaicFigure(entry));
    this.galleryList.append(...figures);
    this.galleryMore.disabled = false;
    this.offerMoreMosaics(entries.length > 0 ? total : 0);
    // The button moves down or goes away: the focus goes to the first of the new ones.
    const first = figures[0];
    if (!first) return;
    first.tabIndex = -1;
    first.focus({ preventScroll: true });
  }

  private mosaicFigure(entry: GalleryEntry): HTMLElement {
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
    return figure;
  }

  private async confirmClearGallery(): Promise<void> {
    if ((await this.keptMosaics()) === 0) return;
    this.galleryDialog.close();
    this.showConfirm(
      () => {
        void clearMosaics().then((cleared) => {
          this.openGallery();
          this.announce(cleared ? 'Gallery cleared.' : 'The gallery could not be cleared.');
        });
      },
      'Clear your mosaics?',
      'This removes every saved mosaic on this device. Your current board stays.',
      'Clear gallery',
    );
  }

  /** Asks the browser not to clear the game away when it wants room. It may say no; nothing is lost by asking. */
  private askToKeep(): void {
    void navigator.storage?.persist?.().catch(() => false);
  }

  private setBackupStatus(text: string): void {
    this.backupStatus.textContent = text;
    if (text) this.backupStatus.scrollIntoView({ block: 'nearest' });
  }

  /** The whole game as one file: through the share sheet on an iPhone or iPad ("Save to Files"), as a download elsewhere. */
  private async saveBackup(): Promise<void> {
    if (!this.persistPendingShuffle()) this.persist();
    await this.mosaicSaving;
    const mosaics = await readMosaics();
    const file = new File([makeBackup(mosaics)], backupName(), { type: 'application/json' });
    const said = `${mosaics.length} finished ${plural(mosaics.length, 'mosaic', 'mosaics')}`;
    this.askToKeep();
    if (this.isIos && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        this.setBackupStatus(`Backup made, with ${said}.`);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          this.setBackupStatus('No backup was saved.');
          return;
        }
        // The share sheet would not open: the download below is left.
      }
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
    this.setBackupStatus(`Backup ${file.name} is in your downloads, with ${said}.`);
  }

  private async openBackup(file: File): Promise<void> {
    let backup: ReturnType<typeof readBackup> = null;
    try {
      if (file.size <= MAX_BACKUP_BYTES) backup = readBackup(await file.text());
    } catch {
      backup = null;
    }
    if (backup === 'newer') {
      this.setBackupStatus('A newer version of the game made this backup. Press Check for updates first, then restore it.');
      return;
    }
    if (!backup) {
      this.setBackupStatus('This file is not a backup of Mowzer’s Mosaic. Nothing has changed.');
      return;
    }
    const found = backup;
    const count = found.mosaics.length;
    this.setBackupStatus('');
    this.showConfirm(
      () => void this.restoreBackup(found),
      'Restore this backup?',
      `It is from ${found.savedAt ? dailyLabel(new Date(found.savedAt)) : 'an unknown day'}, with ${count} finished ${plural(count, 'mosaic', 'mosaics')}. ` +
        'It takes the place of everything the game has saved on this device: your board, scores, streak, packs, mosaics and settings.',
      'Restore',
      'Cancel',
    );
  }

  private async restoreBackup(backup: Backup): Promise<void> {
    await this.mosaicSaving;
    this.restoring = true;
    const undo = putSaved(backup.saved);
    if (undo && (await replaceMosaics(backup.mosaics))) {
      window.location.reload();
      return;
    }
    undo?.();
    this.restoring = false;
    this.setBackupStatus('There was no room on this device for the backup. Nothing has changed.');
    this.announce('The backup could not be restored. Nothing has changed.');
  }

  private openPacks(): void {
    // The holiday pack leaves the menu when the holiday theme is turned off: fall back to the first pack shown.
    const shown = shownPacks(activeHolidays(this.playing.seasons));
    if (!shown.some((pack) => pack.id === this.selectedPackId)) this.selectedPackId = shown[0]?.id ?? 'nature';
    this.renderPackList();
    this.showPack(this.selectedPackId);
    // On a phone the list is a drop-down; the focus waits on the title, so that no picker opens by itself.
    const narrow = window.matchMedia('(max-width: 700px)').matches;
    this.openDialog(this.packsDialog, narrow ? '#packs-title' : '#pack-list [data-pack]');
    // A season that is still on its way has its packs in the list as soon as it is here.
    if (this.playing.seasons.every(({ id }) => isSeasonReady(id))) return;
    void this.fetchSeasons().then(() => {
      if (!this.packsDialog.open) return;
      const at = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.pack : undefined;
      this.renderPackList();
      if (at) this.packList.querySelector<HTMLElement>(`[data-pack="${at}"]`)?.focus();
    });
  }

  private renderPackList(): void {
    const saved = loadPackProgress();
    this.packList.replaceChildren();
    this.packSelect.replaceChildren();
    let options: HTMLElement = this.packSelect;
    const ofSeason = holidayPacks(activeHolidays(this.playing.seasons));
    const heading = (text: string) => {
      const line = document.createElement('p');
      line.className = 'pack-heading';
      line.textContent = text;
      this.packList.append(line);
      const group = document.createElement('optgroup');
      group.label = text;
      this.packSelect.append(group);
      options = group;
    };
    let season: string | null = null;
    for (const pack of shownPacks(activeHolidays(this.playing.seasons))) {
      // With a season's packs in front, each part says what it is: "Winter holidays", as Winter is also a pack's name.
      const seasonName = SEASONS.find(({ id }) => id === seasonOfPack(pack.id))?.name;
      const part = !seasonName ? 'All-year packs' : /holidays$/i.test(seasonName) ? seasonName : `${seasonName} holidays`;
      if (ofSeason.length > 0 && part !== season) heading(part);
      season = part;
      const done = countPackComplete(pack, saved);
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
      options.append(new Option(`${pack.name} (${done}/${pack.pictures.length})`, pack.id));
    }
    this.packSelect.value = this.selectedPackId;
  }

  private showPack(id: string): void {
    const pack = findPack(id) ?? PUZZLE_PACKS[0];
    if (!pack) return;
    this.selectedPackId = pack.id;
    const saved = loadPackProgress();
    const complete = countPackComplete(pack, saved);
    for (const button of this.packList.querySelectorAll<HTMLButtonElement>('[data-pack]')) {
      button.setAttribute('aria-pressed', String(button.dataset.pack === pack.id));
    }
    this.packSelect.value = pack.id;
    this.packTitle.textContent = pack.name;
    this.packBlurb.textContent = pack.blurb;
    const total = pack.pictures.length;
    this.packProgress.textContent = complete >= total ? `All ${total} solved.` : `${complete} of ${total} solved.`;
    // Play the next unsolved picture; nothing to play once all are solved (any tile still replays).
    const next = nextUnsolved(pack, undefined, saved);
    this.packNextButton.hidden = !next;
    if (next) {
      this.packNextButton.dataset.picture = next.id;
      this.packNextButton.textContent = `Play puzzle ${pictureNumber(pack, next.id) ?? 1}`;
    }
    this.packPictures.replaceChildren();
    // An unsolved picture shows only its number: its drawing and name stay hidden until it is solved, or for
    // Developer View. The counts and the solved state are the player's own either way.
    const showAll = this.developerView.isOn();
    pack.pictures.forEach((picture, index) => {
      const number = index + 1;
      const done = isPictureComplete(pack.id, picture.id, saved);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pack-picture';
      button.dataset.picture = picture.id;
      button.dataset.solved = String(done);
      button.setAttribute(
        'aria-label',
        done
          ? `Puzzle ${number}, ${picture.name}, solved. Play it again.`
          : `Puzzle ${number}${showAll ? `, ${picture.name}` : ''}, not solved. Start it.`,
      );
      const label = document.createElement('span');
      label.className = 'pack-name';
      label.setAttribute('aria-hidden', 'true');
      if (done || showAll) {
        label.textContent = picture.name;
        button.append(this.pictureMark(picture), label);
      } else {
        const blank = document.createElement('span');
        blank.className = 'pack-mark pack-mark-blank';
        blank.setAttribute('aria-hidden', 'true');
        blank.style.aspectRatio = `${picture.rows[0]?.length ?? 10} / ${picture.rows.length || 10}`;
        blank.textContent = '?';
        label.textContent = String(number);
        button.append(blank, label);
      }
      this.packPictures.append(button);
    });
  }

  /** The picture drawn from its rows of filled and clear squares. */
  private pictureMark(picture: PackPicture): HTMLSpanElement {
    const mark = document.createElement('span');
    mark.className = 'pack-mark';
    mark.setAttribute('aria-hidden', 'true');
    const height = picture.rows.length || 1;
    const width = picture.rows[0]?.length || 1;
    mark.style.aspectRatio = `${width} / ${height}`;
    picture.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        if (row[x] !== '#') continue;
        const tile = document.createElement('span');
        tile.className = 'pack-mark-tile';
        tile.style.left = `${(x * 100) / width}%`;
        tile.style.top = `${(y * 100) / height}%`;
        tile.style.width = `${100 / width}%`;
        tile.style.height = `${100 / height}%`;
        mark.append(tile);
      }
    });
    return mark;
  }

  /** Play pack again, from a finished pack's win sheet: its pictures count as unsolved again, and puzzle 1 opens. */
  private playPackAgain(): void {
    const puzzle = this.game?.puzzle;
    const pack = puzzle ? this.completedPack(puzzle) : undefined;
    const first = pack?.pictures[0];
    if (!pack || !first) return;
    clearPackProgress(pack.id);
    // Every picture is unsolved again: the button says Next puzzle at once, not when the new board is ready.
    this.refreshNewPuzzleLabels();
    this.selectedPackId = pack.id;
    this.startPackPicture(pack.id, first.id);
  }

  private startPackPicture(packId: string, pictureId: string): void {
    const pack = findPack(packId);
    const picture = pack ? findPicture(pack, pictureId) : undefined;
    if (!pack || !picture) return;
    const puzzle = buildPackPuzzle(pack, picture);
    if (this.packsDialog.open) this.packsDialog.close();
    const number = pictureNumber(pack, picture.id) ?? 1;
    const begin = () => this.startFromPuzzle(puzzle);
    if (this.shouldConfirmNew()) {
      this.showConfirm(
        begin,
        `Open ${pack.name} puzzle ${number}?`,
        'Your current progress will be lost.',
        'Open puzzle',
      );
    } else {
      begin();
    }
  }

  /** The board's name in the menu's words: "Small · Extreme", or a picture or daily name. */
  private boardName(puzzle: Puzzle): string {
    // A pack picture keeps its name hidden until it is solved.
    if (puzzle.pack) {
      const solved = this.game?.puzzle === puzzle && this.game.isComplete();
      return solved && puzzle.pictureName ? puzzle.pictureName : this.packLabel(puzzle);
    }
    if (puzzle.pictureName) return puzzle.pictureName;
    if (puzzle.daily) return 'Daily';
    return boardTitle(puzzle);
  }

  private openShare(): void {
    if (!this.game) {
      this.announce('Choose a puzzle before you share it.');
      return;
    }
    const { puzzle } = this.game;
    const base = `${window.location.origin}${window.location.pathname}`;
    this.shareLink.value = shareUrl(puzzle, base);
    const seed = boardSeed(puzzle);
    this.shareSeed.value = seed;
    // Every board shares its seed; only one from an older version, or that came by a link, has none.
    this.shareSeedField.hidden = !seed;
    this.shareLinkField.hidden = Boolean(seed);
    if (seed) this.shareStatus.textContent = 'Send this seed. Pasted below on another device, it opens this board.';
    else this.shareStatus.textContent = 'This board has no seed. The link carries a copy.';
    this.sharePaste.value = '';
    this.sharePasteStatus.textContent = SEED_EXAMPLES;
    this.openDialog(this.shareDialog, '#share-title');
  }

  /** Copy a share field, or select it for the keyboard when the clipboard is not allowed. */
  private copyShareField(input: HTMLInputElement, what: 'seed' | 'link'): void {
    const value = input.value;
    if (!value) return;
    const select = () => {
      input.focus();
      input.select();
      this.shareStatus.textContent = `Press Ctrl + C, or Command + C, to copy the ${what}.`;
      this.announce(`The ${what} is selected. Copy it with your keyboard.`);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(() => {
        this.shareStatus.textContent = what === 'seed' ? 'Seed copied.' : 'Link copied.';
        this.announce(`Puzzle ${what} copied.`);
      }, select);
    } else {
      select();
    }
  }

  /** Open a seed someone sent: the same board they played. */
  private openPastedSeed(): void {
    void this.openSeed(this.sharePaste, this.sharePasteStatus);
  }

  private buildCelebration(): PlayedWin {
    this.endPackReveal();
    this.celebrationLayer.replaceChildren();
    delete this.celebrationLayer.dataset.slow;
    if (this.game?.puzzle.pack) return this.buildPackCelebration();
    if (this.playDayWinScene()) return 'none';
    // Tests can set window.mowzerPlay to the effect they want in place of an everyday one, or to a season's.
    const asked = (window as { mowzerPlay?: { win?: string } }).mowzerPlay?.win;
    const chosen = chooseWinEffect(asked === 'season' ? { ...this.playing, standardToo: false } : this.playing, Math.random, isHolidayReady);
    const everyday = (RANDOM_WIN_EFFECTS as readonly string[]).includes(chosen);
    const effect = asked && asked !== 'season' && everyday ? (asked as PlayedWin) : chosen;
    this.celebrationLayer.dataset.effect = effect;
    this.celebrationLayer.removeAttribute('data-variant');
    if (this.reducedMotion() || effect === 'none') return effect;
    const variant = this.variants.win(effect);
    const layer = this.celebrationLayer;
    layer.dataset.variant = variant;
    playBoardWave(this.cellElements, this.game?.puzzle.width ?? 0, this.activeIndex, showOf(effect, variant));
    const ctx = this.celebrationContext();
    // The board has its moment first. Then the win sheet opens, and the effect with it: what moves in a shut sheet is not seen.
    whenSheetOpens(layer, () => playWinEffect(effect, variant, ctx));
    return effect;
  }

  /** A daily's win is its day's own (src/daily). False when that is not here, or motion is reduced. */
  private playDayWinScene(): boolean {
    const day = this.specialOfPuzzle(this.game?.puzzle);
    if (!day || !sceneOf(day.key) || this.reducedMotion()) return false;
    const layer = this.celebrationLayer;
    this.markDayWin(layer, day);
    const ctx = this.celebrationContext();
    whenSheetOpens(layer, () => this.playDayWin(day, ctx));
    return true;
  }

  /** The solved board has its moment, in the colors of the day. */
  private markDayWin(layer: HTMLElement, day: Special): void {
    const here = sceneOf(day.key);
    if (!here) return;
    setDayShow(here.scene.show);
    layer.dataset.effect = DAY_WIN;
    layer.dataset.variant = `daily-${day.key}`;
    playBoardWave(this.cellElements, this.game?.puzzle.width ?? 0, this.activeIndex, here.scene.show);
  }

  private playDayWin(day: Special, ctx: CelebrationContext): void {
    const here = sceneOf(day.key);
    castAnimation(Math.random());
    try {
      here?.kit.playDayWin(ctx, here.scene, winWords(day), day.date);
    } catch (error) {
      console.error('The daily special could not play.', error);
    }
  }

  /**
   * Developer View: a date typed in the bar of the animation tour plays that day's new-puzzle scene over the board in play,
   * and then its win. It is the next such date, for the days that move.
   */
  private previewDay(month: number, date: number, year?: number): string | TourWait | null {
    if (!this.game || this.busySince > 0) return 'Wait for the new puzzle first.';
    if (this.reducedMotion()) return 'Turn off Reduce Motion/Animations first.';
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Array.from({ length: year ? 1 : 12 }, (_, later) => new Date((year ?? now.getFullYear()) + later, month - 1, date)).filter((each) => each.getMonth() === month - 1 && each.getDate() === date && (year || each >= today));
    // Without a year it is the date's own day, not a holiday that happens to fall on it next time.
    const day = days.find((each) => /^\d/.test(specialOf(each).key)) ?? days[0];
    if (!day) return 'There is no such date.';
    const special = specialOf(day);
    if (!sceneOf(special.key)) {
      this.clearPreview();
      return { text: `Fetching ${special.name}…`, ready: this.fetchSpecial(day).then(() => (sceneOf(special.key) ? null : `${special.name} is not drawn yet.`)) };
    }
    this.clearPreview();
    this.clearBoardSettle();
    const win = () => {
      this.startBoardSettle();
      const layer = document.createElement('div');
      layer.className = 'celebration-layer is-preview';
      layer.setAttribute('aria-hidden', 'true');
      placeUnderBar(layer);
      document.body.append(layer);
      this.previewLayer = layer;
      this.previewTimer = window.setTimeout(() => {
        if (!layer.isConnected) return;
        this.markDayWin(layer, special);
        window.setTimeout(() => {
          if (layer.isConnected) this.playDayWin(special, { layer, audio: this.audio, puzzle: TOUR_PICTURE, sheetOpen: () => true });
        }, OPENING_MS);
        this.previewTimer = window.setTimeout(() => this.clearPreview(), 18_000);
      }, 900);
    };
    if (!this.playDayShuffle(special, win)) return `${special.name} could not play.`;
    this.nameDay(special, dailyLabel(day));
    return null;
  }

  private celebrationContext(): CelebrationContext {
    const run = ++this.celebrationRun;
    const now = () => run === this.celebrationRun;
    this.raiseCelebration();
    return {
      layer: this.celebrationLayer,
      audio: onlyWhile(this.audio, now),
      puzzle: this.game?.puzzle ?? null,
      sheetOpen: () => this.winDialog.open && now(),
    };
  }

  /**
   * Puts the win on top of everything but the menu bar for as long as it moves. On a low screen (a phone on its side) there
   * is no room to spare, and the win has the menu bar's too.
   */
  private raiseCelebration(): void {
    const layer = this.celebrationLayer;
    placeUnderBar(layer);
    this.celebrationSince = performance.now();
    layer.classList.add('is-playing');
    window.clearInterval(this.celebrationWatch);
    this.celebrationWatch = window.setInterval(() => {
      const age = performance.now() - this.celebrationSince;
      // Some wins wait for the sheet, so an early quiet moment is not the end.
      const over = age > 3000 && !layer.getAnimations({ subtree: true }).some(({ playState }) => playState === 'running');
      if (over || age > 40_000) this.lowerCelebration();
    }, 400);
  }

  private lowerCelebration(): void {
    window.clearInterval(this.celebrationWatch);
    this.celebrationLayer.classList.remove('is-playing');
  }

  /**
   * A tap below the menu bar, or a key, ends the win (TAF, 2026-12-23). The tap still reaches what is under it, so nobody has
   * to press a button twice, and the keyboard's focus is never behind the animation. It acts as the finger goes up: a scroll
   * ends nothing. The first moments do not count, or the last taps on the board would end the win they brought.
   */
  private stopCelebration(target: EventTarget | null): void {
    const layer = this.celebrationLayer;
    if (!layer.classList.contains('is-playing') || performance.now() - this.celebrationSince < WIN_GRACE_MS) return;
    if (target instanceof Element && target.closest('#app-header, .animation-tour, dialog:not(#win-dialog)')) return;
    if (layer.classList.contains('is-loose')) {
      // A pack picture's reveal comes before the sheet: go on to the sheet.
      for (const animation of layer.getAnimations({ subtree: true })) {
        try {
          animation.finish();
        } catch {
          animation.cancel();
        }
      }
      return;
    }
    this.celebrationRun += 1;
    layer.replaceChildren();
    layer.removeAttribute('data-variant');
    this.audio.stopEngines();
    this.lowerCelebration();
  }

  /**
   * A pack picture's win (owner, 2026-12-20): the picture reveal shows the drawing and its name, three times slower,
   * over the board before the win sheet opens. A holiday's picture then gets that holiday's win at normal speed. The
   * layer lives in the win sheet, which is shut until the reveal ends, so the reveal plays with the layer lifted out.
   */
  private buildPackCelebration(): PlayedWin {
    const layer = this.celebrationLayer;
    const { pack } = this.game?.puzzle ?? {};
    const holiday = SEASONS.flatMap((season) => season.holidays).find((each) => each.pack === pack && holidayOpen(each.id));
    layer.dataset.effect = 'reveal';
    layer.removeAttribute('data-variant');
    if (this.reducedMotion()) return 'reveal';
    const variant = this.variants.win('reveal');
    layer.dataset.variant = variant;
    layer.classList.add('is-loose');
    document.body.append(layer);
    const ctx = this.celebrationContext();
    // Sounds cued by timers wait three times as long too, so they stay with the picture.
    withSlowTimers(PACK_WIN_SLOWDOWN, () => playWinEffect('reveal', variant, ctx));
    const token = this.slowCelebration(PACK_WIN_SLOWDOWN);
    const print = layer.querySelector<HTMLElement>('.reveal-print');
    const animations = print?.getAnimations({ subtree: true }) ?? [];
    const finished = Promise.all(animations.map((animation) => animation.finished)).then(
      () => true,
      // Cancelled: cut short when the layer was cleared, or stopped by the browser with the print still up.
      () => Boolean(print?.isConnected),
    );
    // Never keep the sheet shut for long, whatever happens to the animations.
    const longest = new Promise<boolean>((resolve) => window.setTimeout(() => resolve(true), 15_000));
    this.packRevealWait = Promise.race([finished, longest]).then((done) => {
      if (layer.dataset.slow !== token || !this.winShown) return false;
      this.endPackReveal();
      if (!done) return false;
      if (holiday && isHolidayReady(holiday)) {
        const own = this.variants.win(holiday.win);
        layer.dataset.effect = holiday.win;
        layer.dataset.variant = own;
        playWinEffect(holiday.win, own, this.celebrationContext());
      } else {
        const { audio } = this.celebrationContext();
        finaleAfter(layer, showOf('reveal', variant), (name) => audio.playEffect(name));
      }
      return true;
    });
    return 'reveal';
  }

  /**
   * The pack-complete parade (cat-parade.ts): nine cats, no coat twice, come across the open win sheet, sit side by side on it
   * for a moment, and go. It is drawn on the celebration layer, beside whatever win effect is there. Never under
   * reduced motion, and not where the sheet has no room for seven cats.
   */
  private playPackParade(): void {
    if (this.reducedMotion() || !this.winDialog.open) return;
    const layer = this.celebrationLayer;
    const view = {
      width: layer.clientWidth || window.innerWidth,
      height: layer.clientHeight || window.innerHeight,
    };
    const plan = planCatParade(catRoom(view, onLayer(layer, this.winDialog)), Math.random);
    if (!plan) return;
    this.raiseCelebration();
    playCatParade(layer, plan, this.audio);
  }

  /** Clears a pack picture reveal and puts the celebration layer back in the win sheet. */
  private endPackReveal(): void {
    const layer = this.celebrationLayer;
    this.packRevealWait = null;
    if (!layer.classList.contains('is-loose')) return;
    delete layer.dataset.slow;
    layer.replaceChildren();
    layer.classList.remove('is-loose');
    this.winDialog.prepend(layer);
  }

  /**
   * Plays the win effect in the celebration layer `factor` times slower (owner, 2026-12-20: pack reveals last three
   * times as long). Every animation and transition in the layer, including ones that start later, gets the slower rate
   * until the next effect replaces it. Returns the token that marks this slow run on the layer.
   */
  private slowCelebration(factor: number): string {
    const layer = this.celebrationLayer;
    const token = String(++this.celebrationToken);
    layer.dataset.slow = token;
    const rate = 1 / factor;
    const startedAt = performance.now();
    const step = () => {
      if (layer.dataset.slow !== token || performance.now() - startedAt > 120_000) return;
      for (const animation of layer.getAnimations({ subtree: true })) {
        if (animation.playbackRate !== rate) animation.playbackRate = rate;
      }
      window.requestAnimationFrame(step);
    };
    step();
    return token;
  }

  /**
   * Animation tour: plays one animation over the board in play, which comes back as it was.
   * Returns why not when it cannot, or what it waits for.
   */
  private previewAnimation(stop: TourStop): string | TourWait | null {
    if (!this.game || this.busySince > 0) return 'Wait for the new puzzle first.';
    if (this.reducedMotion()) return 'Turn off Reduce Motion/Animations first.';
    // The tour shows every season's animations, whatever is on.
    const season = SEASONS.find(({ holidays }) => holidays.some(({ shuffle, win }) => shuffle === stop.kind || win === stop.kind));
    if (season && !isSeasonReady(season.id)) {
      this.clearPreview();
      return {
        text: `Fetching ${season.name}…`,
        ready: loadSeason(season.id).then((here) => (here ? null : this.whyNoSeason(season))),
      };
    }
    this.clearPreview();
    this.clearBoardSettle();
    if (stop.kind !== 'snicker') this.variants.force(stop.variant);
    if (stop.when === 'new puzzle') {
      this.playShuffle(stop.kind, () => this.startBoardSettle());
      return null;
    }
    const layer = document.createElement('div');
    layer.className = 'celebration-layer is-preview';
    placeUnderBar(layer);
    this.previewLayer = layer;
    this.playWinOn(layer, stop.kind, this.cellElements, this.game.puzzle.width, this.activeIndex);
    this.previewTimer = window.setTimeout(() => this.clearPreview(), 16_500);
    return null;
  }

  /** A win without a win sheet: the wave over the board, and then the effect on a layer of its own. */
  private playWinOn(layer: HTMLElement, kind: PlayableWinEffect, cells: readonly HTMLElement[], width: number, from: number): void {
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    const variant = this.variants.win(kind);
    layer.dataset.effect = kind;
    layer.dataset.variant = variant;
    playBoardWave(cells, width, from, showOf(kind, variant));
    window.setTimeout(() => {
      if (!layer.isConnected) return;
      playWinEffect(kind, variant, { layer, audio: this.audio, puzzle: TOUR_PICTURE, sheetOpen: () => true });
    }, OPENING_MS);
  }

  /** The player's own win effect for a board of the tutorial. It is over when nothing on it moves any more. */
  private playTutorialWin(cells: readonly HTMLElement[], width: number, from: number, done: () => void): () => void {
    const layer = document.createElement('div');
    let timer = 0;
    let over = false;
    const hushed = this.musicPlayer.hush();
    const end = () => {
      if (over) return;
      over = true;
      window.clearTimeout(timer);
      layer.remove();
      if (hushed) this.musicPlayer.fadeIn();
      done();
    };
    this.audio.playWin();
    const kind = chooseWinEffect(this.playing, Math.random, isHolidayReady);
    if (this.reducedMotion() || kind === 'none') {
      timer = window.setTimeout(end, 1000);
      return end;
    }
    layer.className = 'celebration-layer is-over-dialog';
    // Over the dialog of the tutorial, and not in it: an effect in a dialog plays above its top edge, as on the win sheet.
    layer.popover = 'manual';
    this.playWinOn(layer, kind, cells, width, from);
    layer.showPopover?.();
    const began = performance.now();
    const look = () => {
      const lasted = performance.now() - began;
      const moves = layer.getAnimations({ subtree: true }).some(({ playState, effect }) => playState === 'running' && Number.isFinite(Number(effect?.getComputedTiming().endTime)));
      if (lasted > TUTORIAL_WIN_MOST_MS || (lasted > OPENING_MS + FINALE_MS && !moves)) end();
      else timer = window.setTimeout(look, 250);
    };
    look();
    return end;
  }

  private clearPreview(): void {
    this.clearShuffle();
    window.clearTimeout(this.previewTimer);
    this.previewLayer?.remove();
    this.previewLayer = null;
  }

  /**
   * Start the board in play over: every mark, the undo history, the bookmark,
   * the clock, hints and mistakes go back to the start. The board fades out and
   * in again. Asks first when there is progress.
   */
  private requestRestart(): void {
    if (!this.game) {
      this.announce('Choose a puzzle first.');
      return;
    }
    if (!this.game.hasProgress()) {
      this.showNotStarted();
      return;
    }
    if (this.shouldConfirmNew()) {
      this.showConfirm(
        () => this.restart(),
        'Restart this puzzle?',
        'Every mark, the timer and your hints start over on this same board.',
        'Restart',
      );
    } else {
      this.restart();
    }
  }

  /** A short note with a cat that waits for the first mark. */
  private showNotStarted(): void {
    const dialog = byId<HTMLDialogElement>('not-started-dialog');
    this.nextHelper();
    const stop = playWaitingCat(byId('not-started-cat'), this.helper.paint, { still: this.reducedMotion() });
    dialog.addEventListener('close', stop, { once: true });
    this.openDialog(dialog, '#not-started-ok');
  }

  /** Start Over on the bookmark button: asks first, unless there is nothing to lose (owner, 2026-12-25). */
  private askStartOver(): void {
    if (!this.shouldConfirmNew() && !this.game?.bookmark) {
      this.restart();
      return;
    }
    this.showConfirm(
      () => this.restart(),
      'Start over?',
      'Are you sure? Every mark, the timer, your hints and the bookmark go back to the beginning on this same board. Undo cannot bring them back.',
      'Start Over',
    );
  }

  /** The same puzzle from its start: no new-puzzle animation, the board only fades out and in again (owner, 2026-12-27; Play Again too, 2026-12-28). */
  private restart(): void {
    const puzzle = this.game?.puzzle;
    if (!puzzle) return;
    this.prepareForNewBoard();
    this.clearShuffle();
    if (this.lastParams?.daily || puzzle.pack) this.lastParams = null;
    if (this.reducedMotion()) {
      this.commitNewPuzzle(puzzle, false, true);
      return;
    }
    const token = this.generationToken;
    this.pendingShufflePuzzle = puzzle;
    this.boardFade = this.board.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_OUT_MS, easing: 'ease-in', fill: 'forwards' });
    this.endShuffleAfter(FADE_OUT_MS, token, () => {
      this.commitNewPuzzle(puzzle, false, true);
      this.boardFade = this.board.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_IN_MS, easing: 'ease-out' });
    });
  }

  /** Start a new board of the same size and level, or after a daily those in the settings, with the animation. */
  private newGame(): void {
    const nextPack = this.nextPackPuzzle();
    if (!nextPack && this.askAfterPackDone()) return;
    if (nextPack) {
      this.startFromPuzzle(nextPack);
      return;
    }
    const params = this.paramsForCurrentGame() ?? generationParams(this.settings);
    const ready = this.takePrefetched(params);
    if (ready) this.startFromPuzzle(ready);
    else this.startNewPuzzle(params);
  }

  private reducedMotion(): boolean {
    return (
      this.settings.reduceMotion ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
  }

  private persist(): void {
    if (!this.game || this.restoring) return;
    const game = this.game;
    saveGame(
      game.puzzle,
      game.cells,
      this.currentSolveElapsedMs(),
      {
        scoreSaved: this.scoreSaved,
        hintsUsed: this.hintsUsed,
        checksUsed: this.runStats.checksUsed,
        mistakes: this.runStats.mistakes,
        moves: this.runStats.moves,
      },
      { history: game.history, future: game.future, bookmark: game.bookmark, trail: game.trail },
    );
  }

  private recordPlayerMove(index: number, from: CellState, next: CellState): void {
    if (!this.game) return;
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
    if (!pending || this.restoring) return false;
    saveGame(
      pending,
      new Array<CellState>(pending.width * pending.height).fill(CELL_UNKNOWN),
    );
    return true;
  }

  private ensureSolveTimerStarted(): void {
    if (this.solveTimerStarted || !this.game || this.locked) return;
    this.solveTimerStarted = true;
    this.startSolveClock();
    this.renderSolveTimer();
  }

  private wirePause(): void {
    this.gameTimer.addEventListener('click', () => this.openPause());
    byId('pause-continue').addEventListener('click', () => this.pauseDialog.close());
    this.pauseDialog.addEventListener('close', () => {
      if (this.pauseDialog.open) return;
      this.stopPauseCat?.();
      this.stopPauseCat = null;
      if (!this.viewport.classList.replace('is-paused', 'is-resuming')) return;
      // As long as the buttons take to have their color again.
      window.setTimeout(() => this.viewport.classList.remove('is-resuming'), 550);
    });
    window.addEventListener('resize', () => this.placePause());
  }

  /**
   * A press on the time (owner, 2026-12-28): the clock waits, as under any dialog, the puzzle fades out, and a cat naps in its place
   * until the next press anywhere. The dialog lies over the board alone, and keeps every press and key from the puzzle.
   */
  private openPause(): void {
    if (!this.game || this.locked || this.touring || !this.overlay.hidden || this.pendingShufflePuzzle || this.hasOpenDialog()) return;
    if (!this.hintPanel.hidden) this.closeHintPanel();
    this.clearNap();
    this.placePause();
    this.viewport.classList.add('is-paused');
    // Tests can set window.mowzerPause: a short wait, and what the cat does.
    const own = (window as { mowzerPause?: Partial<PauseCatOptions> }).mowzerPause;
    this.stopPauseCat?.();
    const coat = own?.coat === undefined ? this.pauseCoats.next().value : own.coat;
    this.stopPauseCat = playPauseCat(byId('pause-continue'), coat, { still: this.reducedMotion(), ...own });
    this.openDialog(this.pauseDialog, '#pause-continue');
  }

  /**
   * Animation tour: the pause with one thing that the cat does, again and again, or all of them in turn. The bar of the tour stays
   * in reach, so the dialog is open beside the page and not over it. Returns why not when it cannot.
   */
  private previewPause(act: PauseAct | null, coat: number | null): string | null {
    if (!this.game || this.busySince > 0) return 'Wait for the new puzzle first.';
    if (this.reducedMotion()) return 'Turn off Reduce Motion/Animations first.';
    this.clearPreview();
    if (!this.hintPanel.hidden) this.closeHintPanel();
    this.clearNap();
    this.placePause();
    this.viewport.classList.add('is-paused');
    this.stopPauseCat = playPauseCat(byId('pause-continue'), coat ?? this.pauseCoats.next().value, { still: false, wait: PAUSE_PREVIEW_WAIT, ...(act && { act }) });
    this.pauseDialog.show();
    return null;
  }

  /** The pause that the tour opened goes at once. A player's own pause lies over everything, and only a press ends that. */
  private endPausePreview(): void {
    if (!this.pauseDialog.open || this.pauseDialog.matches(':modal')) return;
    this.stopPauseCat?.();
    this.stopPauseCat = null;
    this.viewport.classList.remove('is-paused');
    this.pauseDialog.close();
  }

  /** Over the board's frame, as far as that is on the screen. */
  private placePause(): void {
    const { left, top, width, height } = this.viewport.getBoundingClientRect();
    Object.assign(this.pauseDialog.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
  }

  private startSolveClock(): void {
    if (
      !this.solveTimerStarted ||
      this.solveClockStartedAt !== null ||
      !this.game ||
      this.locked ||
      document.visibilityState === 'hidden' ||
      this.clockWaits()
    ) {
      return;
    }
    this.solveClockStartedAt = performance.now();
  }

  /** Settings or any other window over the board stops the clock (owner, 2026-12-25). */
  private clockWaits(): boolean {
    return this.hasOpenDialog() || !byId<HTMLElement>('tour').hidden;
  }

  private syncSolveClock(): void {
    if (this.clockWaits()) this.pauseSolveClock();
    else if (this.game && !this.game.isComplete()) this.startSolveClock();
    this.renderSolveTimer();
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

  /** High scores are on, so this board's time counts. */
  private isTimedGame(): boolean {
    return this.settings.highScores;
  }

  /**
   * One minute for each hint and each check. Kept apart from the time spent, and counted
   * from the help used, so it survives a reload and still counts when high scores are
   * turned on after taking help.
   */
  private helpPenaltyMs(): number {
    return (this.hintsUsed + this.runStats.checksUsed) * HELP_PENALTY_MS;
  }

  /** Stops the clock and returns the time to score: time spent plus the help penalty. */
  private finishSolveTimer(): number {
    this.pauseSolveClock();
    this.solveTimerStarted = true;
    this.finalTimeMs = Math.max(1, Math.round(this.solveTimeMs + this.helpPenaltyMs()));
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
    // The timer shows when High scores are on, and in the tour. It appears with the board at 0:00 and starts
    // counting at the first move.
    this.gameTimer.hidden = !(this.settings.highScores || this.touring) || !this.game;
    this.gameTimer.disabled = this.locked;
    if (this.gameTimer.hidden) {
      this.gameTimerValue.textContent = '0:00';
      this.gameTimer.classList.remove('has-hours');
      this.gameTimer.setAttribute('aria-label', 'Solve time');
      return;
    }
    const elapsed =
      this.locked && this.winShown
        ? this.finalTimeMs
        : this.currentSolveElapsedMs() + this.helpPenaltyMs();
    const value = formatScoreTime(elapsed, false);
    const label = `Solve time ${value}, pause`;
    if (this.gameTimer.getAttribute('aria-label') === label) return;
    this.gameTimerValue.textContent = value;
    this.gameTimer.classList.toggle('has-hours', value.length > 5);
    this.gameTimer.setAttribute('aria-label', label);
  }

  /** Totals for this device, and a calendar of the daily mosaics you have finished. */
  private openStats(): void {
    this.renderStats();
    this.openDialog(this.statsDialog, '#stats-title');
    void this.mosaicSaving.then(() => countMosaics()).then((count) => this.renderStats(count));
  }

  private renderStats(saved = 0): void {
    const limit = this.settings.galleryLimit;
    const kept = limit ? Math.min(saved, limit) : saved;
    const days = loadDailyDays();
    const scores = loadScores();
    const streak = dailyStreak(days);
    const best = scores.length
      ? Math.min(...scores.map((entry) => entry.timeMs))
      : 0;
    const tiles = [
      // The gallery keeps only the last ones, so this is not a count of every win.
      { value: String(kept), label: `saved ${plural(kept, 'mosaic', 'mosaics')}${limit ? ` (up to ${limit})` : ''}` },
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

    // Five weeks of days, Monday first, ending today on the player's calendar like the daily.
    const today = new Date();
    // Noon, so a daylight saving change cannot move a day across midnight.
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - 28);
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
      day.setDate(start.getDate() + index);
      const key = dailyCompleteKey(day);
      const cell = document.createElement('span');
      cell.className = 'streak-day';
      cell.classList.toggle('is-done', done.has(key));
      cell.classList.toggle('is-today', key === todayKey);
      cell.classList.toggle('is-future', key > todayKey);
      cell.textContent = String(day.getDate());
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
    this.winTime.textContent = '—';
    this.scoreForm.hidden = true;
    this.scoreName.value = '';
    this.showScoreSaved(false);
    this.scoreName.removeAttribute('aria-invalid');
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
    // The size and the count each stay on one line when the row breaks on a phone.
    const parts = [
      name,
      `${puzzle.width}\u00a0×\u00a0${puzzle.height}`,
      `${clueCount}\u00a0${plural(clueCount, 'clue', 'clues')}`,
    ];
    this.winDetail.textContent = this.packReveal(puzzle) + parts.join(' · ');
    // The help used, under the time (owner, 2026-12-21: no Logic score, which could never compare fairly).
    const [hints, checks] = this.winHelp.querySelectorAll('strong');
    if (hints) hints.textContent = String(this.hintsUsed);
    if (checks) checks.textContent = String(this.runStats.checksUsed);
  }

  /** "It was a fox. " on a solved pack picture. */
  private packReveal(puzzle: Puzzle): string {
    const pack = puzzle.pack ? findPack(puzzle.pack) : undefined;
    if (!pack || !puzzle.pictureName) return '';
    const name = puzzle.pictureName.toLowerCase();
    const article = /^[aeiou]/.test(name) ? 'an' : 'a';
    return `It was ${article} ${name}. `;
  }

  /**
   * New puzzle on a board from a finished pack: before a regular game starts, say the pack is done and ask what to
   * play next (owner, 2026-12-22). True when the question is shown.
   */
  private askAfterPackDone(): boolean {
    const puzzle = this.game?.puzzle;
    const pack = puzzle ? this.completedPack(puzzle) : undefined;
    if (!pack) return false;
    byId('pack-done-title').textContent = `${pack.name} pack complete!`;
    byId('pack-done-message').textContent =
      `You have solved all ${pack.pictures.length} pictures in the ${pack.name} pack. ` +
      'Would you like another pack, or a different kind of puzzle?';
    // Tests can set window.mowzerWaiting: a short wait, and what the cat does.
    const own = (window as { mowzerWaiting?: Partial<WaitingCatOptions> }).mowzerWaiting;
    this.stopWaitingCat?.();
    this.nextHelper();
    this.stopWaitingCat = playWaitingCat(byId('pack-done-cat'), this.helper.paint, { still: this.reducedMotion(), ...own });
    this.openDialog(this.packDoneDialog, '#pack-done-other');
    return true;
  }

  /** The pack of a pack board whose every picture is solved, else undefined. */
  private completedPack(puzzle: Puzzle): PuzzlePack | undefined {
    const pack = puzzle.pack ? findPack(puzzle.pack) : undefined;
    return pack && countPackComplete(pack) >= pack.pictures.length ? pack : undefined;
  }

  private updateWinActions(puzzle: Puzzle): void {
    const daily = Boolean(puzzle.daily);
    // Every picture of the pack solved: a notice, and the ways on from a finished pack (owner, 2026-12-20).
    const packDone = this.completedPack(puzzle);
    this.winPackDone.hidden = !packDone;
    this.winPackDone.textContent = packDone ? `${packDone.name} pack complete!` : '';
    this.winOtherPackButton.hidden = !packDone;
    this.winPackAgainButton.hidden = !packDone;
    this.playAgainButton.textContent = daily ? 'Play daily again' : 'Play Again';
    // New puzzle (or Next puzzle) is the highlighted button on every win, never Play Again (owner, 2026-12-21).
    this.refreshNewPuzzleLabels();
  }

  private prepareScorePanel(puzzle: Puzzle, timeMs: number): void {
    const board: ScoreBoard = {
      difficulty: puzzle.difficulty,
      width: puzzle.width,
      height: puzzle.height,
      clueCount: puzzle.clues.filter((clue) => clue >= 0).length,
      ...(isTafLevel(puzzle.tafLevel) && !puzzle.daily ? { level: puzzle.tafLevel } : {}),
    };
    this.pendingScore = board;
    this.finalTimeMs = timeMs;
    this.winTime.textContent = formatScoreTime(timeMs);
    this.setWinDetail(puzzle);

    const scores = loadScores();
    const qualifies = qualifiesForBoard(scores, board, timeMs);
    this.scoreForm.hidden = !qualifies;
    this.scoreName.removeAttribute('aria-invalid');
    this.scoreStatus.textContent = '';
    this.scoreName.value = qualifies ? loadHandle() : '';
    // After a reload the time may be on the list already.
    this.showScoreSaved(this.scoreSaved);
    if (this.scoreSaved) {
      this.scoreForm.hidden = false;
      this.winScoreNote.hidden = true;
      this.winScoreNote.textContent = '';
      return;
    }
    this.winScoreNote.hidden = qualifies;
    this.winScoreNote.textContent = qualifies
      ? ''
      : 'This time is outside the top 10 for this board. Only the fastest runs take a place.';
  }

  /** Once saved, the words stand where the name and its button were, just as high, so nothing moves (TAF, 2026-12-23). */
  private showScoreSaved(saved: boolean): void {
    this.scoreName.disabled = saved;
    this.scoreSaveButton.disabled = saved;
    this.scoreSavedNote.hidden = !saved;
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
    this.scoreStatus.textContent = '';
    this.showScoreSaved(true);
    // The button that had the focus is gone; the next Tab goes on from here.
    this.scoreSavedNote.focus({ preventScroll: true });
    this.persist();
    this.announce(`Score saved for ${name}.`);
  }

  private renderScores(): void {
    const groups = scoreGroups(loadScores());
    this.scoresContent.replaceChildren();
    this.scoresEmpty.hidden = groups.length > 0;
    if (groups.length === 0) fillQuietCats(this.scoresEmpty);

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
      if (!event.repeat) this.openBookmark();
      return;
    }

    // Each mark key: its result for one square, and for a selected block.
    let mark: CellState | null = null;
    let blockMark: CellState | null = null;
    const current = this.game.cellAt(index);
    if (event.key === 'Enter' || event.key === ' ') {
      mark = desiredStateForTap(current);
      blockMark = CELL_FILLED;
    } else if (key === 'x') {
      mark = desiredStateForHold(current);
      blockMark = CELL_CLEAR;
    } else if (key === 'f') {
      mark = blockMark = CELL_FILLED;
    } else if (key === 'c') {
      mark = blockMark = CELL_CLEAR;
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      mark = blockMark = CELL_UNKNOWN;
    }
    if (mark === null || blockMark === null) return;
    event.preventDefault();
    if (event.repeat) return;
    if (this.selection.size > 0) {
      this.markSelection(blockMark);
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
      this.installHelp.textContent = 'Open Mowzer’s Mosaic from your home screen or app list.';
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
        'On iPhone or iPad, open this page in Safari. Press Share, then Add to Home Screen.';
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
      if (choice.outcome === 'accepted') this.announce('Mowzer’s Mosaic is installing.');
      this.installPrompt = null;
      this.updateInstallUI();
    });

    window.addEventListener('appinstalled', () => {
      this.installPrompt = null;
      this.updateInstallUI();
      this.announce('Mowzer’s Mosaic is installed.');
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
      rememberBottomRoom();
      await installUpdate(result.remote.version);
    });
    // One press is enough, whatever was waiting (owner, 2026-12-23): when the page came back as something else than the
    // version it went for, it goes on by itself.
    void finishUpdate(APP_VERSION, (version) => {
      this.persist();
      rememberBottomRoom();
      return installUpdate(version);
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
