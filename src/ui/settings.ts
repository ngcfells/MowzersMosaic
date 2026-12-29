import { DEFAULT_GALLERY_LIMIT, GALLERY_LIMITS, type GalleryLimit } from '../game/gallery';
import { oneOf } from '../game/guards';
import { clampUnit } from '../math';
import { readJson, writeJson } from '../game/local-store';
import { boardTitle } from '../game/board-title';
import {
  DEFAULT_TAF_LEVEL,
  isTafLevel,
  timeBudgetFor,
  type TafLevel,
} from '../game/taf-levels';
import {
  activeHolidays,
  findHoliday,
  followTheYear,
  sanitizeSeasons,
  seasonOfMonth,
  type Holiday,
  type SeasonId,
  type SeasonOn,
  type SeasonShuffle,
  type SeasonWin,
  SEASONS,
  turnSeasonOn,
} from '../seasons';
import {
  DEFAULT_MUSIC_TRACK_ID,
  DEFAULT_MUSIC_TRACK_IDS,
  EVERYDAY_TRACK_IDS,
  holidayTrackIds,
  isHolidayTrack,
  musicQueue,
  newcomerTrackIds,
  normalizeMusicFormat,
  normalizeMusicTrackId,
  normalizeMusicTrackIds,
  pickRandomTrack,
  type MusicFormat,
  MUSIC_TRACKS,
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
export const WIN_EFFECTS = [...RANDOM_WIN_EFFECTS, 'reveal', 'season', 'random', 'none'] as const;
/** A holiday's own may be chosen for every day too (owner, 2026-12-26). */
export type WinEffect = (typeof WIN_EFFECTS)[number] | SeasonWin;
/** What can really play: 'random' and 'season' are settled first. */
export type PlayedWin = Exclude<WinEffect, 'random' | 'season'>;

/** Every shuffle effect a setting may hold. */
export const SHUFFLE_EFFECTS = [
  ...RANDOM_BOARD_SHUFFLE_EFFECTS,
  'season',
  'random',
  'none',
] as const;
export type ShuffleEffect = (typeof SHUFFLE_EFFECTS)[number] | SeasonShuffle;
/** What can really play: 'random' and 'season' are settled first. */
export type PlayedShuffle = Exclude<ShuffleEffect, 'random' | 'season'>;

const HOLIDAYS = SEASONS.flatMap(({ holidays }) => holidays);
const HOLIDAY_WINS: readonly SeasonWin[] = HOLIDAYS.map(({ win }) => win);
const HOLIDAY_SHUFFLES: readonly SeasonShuffle[] = HOLIDAYS.map(({ shuffle }) => shuffle);
const isHolidayWin = (effect: string): effect is SeasonWin => (HOLIDAY_WINS as readonly string[]).includes(effect);
const isHolidayShuffle = (effect: string): effect is SeasonShuffle => (HOLIDAY_SHUFFLES as readonly string[]).includes(effect);

/** The seasons whose animations the player chose by name, which have to be fetched though the season may be off. */
export function seasonsOfEffects({ winEffect, shuffleEffect }: Pick<Settings, 'winEffect' | 'shuffleEffect'>): SeasonId[] {
  return SEASONS.filter(({ holidays }) => holidays.some(({ win, shuffle }) => win === winEffect || shuffle === shuffleEffect)).map(({ id }) => id);
}

/** An animation in the menus: the holiday it belongs to, and its own name. */
export function holidayEffectLabel({ name }: Holiday, label: string): string {
  return label.includes(name) ? label : `${name}: ${label}`;
}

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

/** How often a holiday's animation comes up when the standard ones play too: often enough to feel like the season. */
export const HOLIDAY_SHARE = 1 / 3;

type SeasonChoice = Pick<Settings, 'seasons' | 'standardToo'>;

/** Every season with every holiday, for Random everything! */
const ALL_SEASONS: SeasonOn[] = SEASONS.reduce<SeasonOn[]>((list, { id }) => turnSeasonOn(list, id), []);

/**
 * The settings as they play. Random everything! goes over the player's choices without changing them, so they are all
 * there again when it is turned off (owner, 2026-12-23). Reduced motion, and music being on or off, stay the player's.
 */
export function playedSettings(settings: Settings): Settings {
  if (!settings.randomAll) return settings;
  return {
    ...settings,
    seasons: ALL_SEASONS,
    standardToo: true,
    winEffect: 'random',
    shuffleEffect: 'random',
    musicTracks: MUSIC_TRACKS.map(({ id }) => id),
    newMusicEach: true,
    allMusic: true,
  };
}

/** A season on, with nothing but its own animations. */
export const onlySeasonEffects = (settings: SeasonChoice): boolean =>
  settings.seasons.length > 0 && !settings.standardToo;

/**
 * The holiday whose animation plays this time, or null for the player's own choice: always one while only the season's
 * play; with the standard ones too, now and then (owner, 2026-12-22), unless the player chose None. Each checked
 * holiday is as likely as the next. `ready` says whether a holiday's animations have been fetched.
 */
function holidayTurn(
  settings: SeasonChoice,
  own: string,
  random: () => number,
  ready: (holiday: Holiday) => boolean,
): Holiday | null {
  if (settings.seasons.length === 0) return null;
  if (settings.standardToo && (own === 'none' || random() >= HOLIDAY_SHARE)) return null;
  const holidays = activeHolidays(settings.seasons).flatMap((id) => findHoliday(id) ?? []).filter(ready);
  return holidays[Math.min(holidays.length - 1, Math.floor(random() * holidays.length))] ?? null;
}

const always = () => true;

/** The effect for a win. */
export function chooseWinEffect(
  settings: SeasonChoice & Pick<Settings, 'winEffect'>,
  random: () => number = Math.random,
  ready: (holiday: Holiday) => boolean = always,
): PlayedWin {
  const holiday = holidayTurn(settings, settings.winEffect, random, ready);
  if (holiday) return holiday.win;
  // Only the season's own, and it is not here yet: nothing plays, rather than what the player turned off.
  if (onlySeasonEffects(settings)) return 'none';
  const effect = settings.winEffect;
  // One that was chosen by name and could not be fetched yet: an everyday one in its place.
  const away = HOLIDAYS.some((each) => each.win === effect && !ready(each));
  return effect === 'random' || effect === 'season' || away ? pickRandomWinEffect(random) : effect;
}

/** The animation for a new puzzle. */
export function chooseShuffleEffect(
  settings: SeasonChoice & Pick<Settings, 'shuffleEffect'>,
  includeBoardGames: boolean,
  random: () => number = Math.random,
  ready: (holiday: Holiday) => boolean = always,
): PlayedShuffle {
  const holiday = holidayTurn(settings, settings.shuffleEffect, random, ready);
  if (holiday) return holiday.shuffle;
  if (onlySeasonEffects(settings)) return 'none';
  const effect = settings.shuffleEffect;
  const away = HOLIDAYS.some((each) => each.shuffle === effect && !ready(each));
  return effect === 'random' || effect === 'season' || away ? pickRandomShuffleEffect(random, includeBoardGames) : effect;
}

export const BOOKMARK_ICON_LABELS: Record<BookmarkIcon, string> = {
  star: 'Star',
  bookmark: 'Ribbon',
  flag: 'Flag',
};

export const CLUE_FEEDBACK_LABELS: Record<ClueFeedback, string> = {
  marks: 'Check marks and exclamation points',
  fade: 'Faded clue numbers and red warnings',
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
  season: 'Winter',
  holiday: 'Christmas sleigh and snow',
  kwanzaa: 'Kwanzaa candles and drums',
  winter: 'Northern lights and skating',
  hanukkah: 'Menorah and dreidel',
  yule: 'Yule log and the sun',
  ramadan: 'New moon and lanterns',
  valentine: 'Roses and sweethearts',
  presidents: 'Band and monument',
  patrick: 'Rainbow and jig',
  easter: 'Eggs and parade',
  'chinese-new-year': 'New Year lanterns',
  summer: 'Summer sunset',
  pride: 'Pride parade',
  juneteenth: 'Juneteenth celebration',
  midsummer: 'Midsummer night',
  independence: 'Fourth of July',
  'cat-day': 'Cat Day',
  fall: 'Harvest moon',
  halloween: 'Haunted house',
  muertos: 'Ofrenda',
  diwali: 'Rows of lamps',
  thanksgiving: 'Thanksgiving table',
  'mardi-gras': 'Balcony and king cake',
  nowruz: 'Haft-sin table',
  holi: 'Every color',
  songkran: 'Arches of water',
  fourth: 'Space saga',
  cinco: 'Puebla and mariachi',
  'dragon-boat': 'Dragon boat finish',
  tanabata: 'Two stars',
  obon: 'Lanterns and dance',
  'mid-autumn': 'Full moon',
  'loy-krathong': 'River of lights',
  'lantern-festival': 'Sky of lanterns',
  lucia: 'Crown of candles',
  hanami: 'Under the blossom',
  setsubun: 'Ogres out',
  'new-year': 'Midnight',
  'tres-reyes': 'Under the guiding star',
  'boxing-day': 'Box fort',
  'rosh-hashanah': 'Shofar at dawn',
  'eid-al-adha': 'A shared table',
  navratri: 'Dandiya night',
  chuseok: 'Dance under the moon',
  april: 'A surprise present',
  passover: 'Seder table',
  'earth-day': 'Planting a hill',
  vesak: 'Lantern street',
  mothers: 'Breakfast in bed',
  fathers: 'Fishing at the dock',
  labor: 'All the trades',
  memorial: 'Flag at noon',
  veterans: 'Welcome home',
  responders: 'Kitten rescue',
  galungan: 'Road of penjors',
  'friday-13': 'Thirteen black cats',
  festivus: 'Feat of strength',
  birthday: 'Birthday wish',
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
  season: 'Winter',
  sleigh: 'Christmas sleigh',
  drums: 'Kwanzaa drums',
  snowballs: 'Snowball fight',
  dreidels: 'Dreidels',
  yulelog: 'Yule log',
  lanterns: 'Lanterns',
  cupid: 'Cupid’s cat',
  crossing: 'Crossing the river',
  gold: 'Pot of gold',
  eggs: 'Egg hunt',
  lions: 'Lion dance',
  beach: 'Day at the beach',
  'pride-march': 'Pride march',
  'second-line': 'Brass band',
  maypole: 'Maypole',
  rockets: 'Skyrockets',
  boxes: 'Cats in boxes',
  'leaf-pile': 'Leaf pile',
  'trick-or-treat': 'Trick or treat',
  marigolds: 'Marigolds',
  rangoli: 'Rangoli',
  clearing: 'Clearing the table',
  floats: 'Mardi Gras float',
  leaping: 'Leaping over the fire',
  powder: 'Clouds of color',
  'water-fight': 'Water fight',
  'space-saga': 'Space saga',
  pinata: 'Piñata',
  'dragon-boats': 'Dragon boats',
  wishes: 'Paper wishes',
  'river-lanterns': 'Floating lanterns',
  'moon-rabbits': 'Moon rabbits',
  krathongs: 'Floating baskets',
  riddles: 'Riddle lanterns',
  'lucia-lights': 'Lucia procession',
  'blossom-wind': 'Wind of petals',
  beans: 'Bean throwing',
  party: 'New Year’s party',
  'star-road': 'Riders on camels',
  crackers: 'Christmas crackers',
  'sweet-year': 'Apples and honey',
  sharing: 'Baskets for neighbors',
  garba: 'Dandiya dancers',
  songpyeon: 'Rice cakes',
  pranks: 'Paper fish',
  parting: 'The sea parts',
  growing: 'Seedlings',
  'vesak-lights': 'Lotus lamps',
  bouquets: 'Bouquets',
  'paper-planes': 'Paper planes',
  'at-work': 'Crew at work',
  remembrance: 'Poppies and doves',
  'yellow-ribbon': 'Yellow ribbons',
  'to-the-rescue': 'To the rescue',
  penjors: 'Penjors',
  luck: 'Black cats and horseshoes',
  'long-pole': 'Mind the pole',
  presents: 'Birthday presents',
  random: 'Random',
  none: 'None',
};

export interface Settings {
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
  shareEnabled: boolean;
  galleryEnabled: boolean;
  /** How many finished boards Your mosaics keeps. */
  galleryLimit: GalleryLimit;
  keyboardSelection: boolean;
  shuffleEffect: ShuffleEffect;
  highScores: boolean;
  music: boolean;
  musicTrack: string;
  musicTracks: string[];
  /** Every track the player has had in the list: one that is not here is new, and comes checked. */
  tracksMet: string[];
  /** The seasons that are on, with the holidays checked in each: their colors, music, animations and pictures. */
  seasons: SeasonOn[];
  /** The season of the day when the seasons last followed the date (`followTheYear`). */
  seasonOfDay: SeasonId;
  /** With any season on: the standard music and animations play too, beside what the seasons bring. */
  standardToo: boolean;
  /** Random everything!: colors, animations and music come from all the game has, whatever else is chosen. */
  randomAll: boolean;
  /** The colors that show now: a preset, 'custom' or a holiday theme. Empty is the first of those that take turns. */
  rotatedTo: string;
  /** The colors that stay, whatever the themes bring, by their id as in `rotatedTo`. Empty: not locked. */
  lockedColors: string;
  /** Another track with each new puzzle. */
  newMusicEach: boolean;
  /** Every track of the game may play, whatever the season. */
  allMusic: boolean;
  /** Opus comes with the app; the others play from the web. */
  musicFormat: MusicFormat;
  musicVolume: number;
  sound: boolean;
  soundVolume: number;
  reduceMotion: boolean;
  /** The stats page is on by default. */
  statsEnabled: boolean;
  /** Size of the app's text, in percent of the browser's own size. */
  textSize: TextSize;
  /** Saved since 'device' is a choice. Before that, 100 was only what everyone had, and it follows the device now. */
  textSizeMet: boolean;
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

/** The text sizes offered in Settings, in percent of the standard 16 px, beside 'device': as large as the player has it on their device (owner, 2026-12-29). */
export const TEXT_SIZES = [85, 100, 115, 130, 150, 175, 200] as const;
export type TextSize = (typeof TEXT_SIZES)[number] | 'device';

/** A saved size that is not on the list snaps to the nearest one; anything else follows the device. */
export function normalizeTextSize(value: unknown): TextSize {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'device';
  let best: (typeof TEXT_SIZES)[number] = 100;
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

/** The size of a new player's first board (owner, 2026-12-24). A saved size that cannot be read is still Large. */
const FIRST_DIFFICULTY: DifficultyId = 'medium';

/**
 * How the game opens the first time (owner, 2026-12-24): with the timer and the Check button on, music off (owner, 2026-12-27), and the
 * season of the day beside the standard music and animations. Who has played before keeps what was saved: `sanitizeSettings`.
 */
export function defaultSettings(): Settings {
  const seasons = sanitizeSeasons(undefined);
  const seasonOfDay = seasonOfMonth(new Date().getMonth())!;
  return {
    headerCollapsed: false,
    bookmarkIcon: 'bookmark',
    patterns: false,
    clueFeedback: 'fade',
    winEffect: 'random',
    tileMarks: false,
    sceneCaptions: false,
    mistakeCheck: true,
    hintsEnabled: true,
    shareEnabled: true,
    galleryEnabled: true,
    galleryLimit: DEFAULT_GALLERY_LIMIT,
    keyboardSelection: true,
    shuffleEffect: 'random',
    highScores: true,
    music: false,
    musicTrack: DEFAULT_MUSIC_TRACK_ID,
    musicTracks: [...DEFAULT_MUSIC_TRACK_IDS],
    tracksMet: [...DEFAULT_MUSIC_TRACK_IDS],
    seasons,
    seasonOfDay,
    standardToo: true,
    randomAll: false,
    rotatedTo: '',
    // The palette that a new player picks on the first page stays, whatever the seasons bring (owner, 2026-12-28).
    lockedColors: 'tabby',
    newMusicEach: true,
    allMusic: false,
    musicFormat: 'opus',
    musicVolume: 0.5,
    sound: true,
    soundVolume: 1,
    reduceMotion: prefersReducedMotion(),
    statsEnabled: true,
    textSize: 'device',
    textSizeMet: true,
    keepScreenOn: true,
    showZoomButtons: false,
    difficulty: FIRST_DIFFICULTY,
    level: DEFAULT_TAF_LEVEL,
    customWidth: 10,
    customHeight: 16,
    customCluePercent: 40,
    customClueOverride: false,
    theme: { ...DEFAULT_THEME },
    themePreset: 'tabby',
  };
}

function normalizeDifficulty(value: unknown): DifficultyId {
  return isPresetDifficultyId(value) || value === 'custom' ? value : DEFAULT_DIFFICULTY;
}

const clampVolume = clampUnit;

export function normalizeClueFeedback(value: unknown): ClueFeedback {
  return oneOf(CLUE_FEEDBACKS, value, 'fade');
}

/** An unknown value repairs to Random, the default. */
export function normalizeWinEffect(value: unknown): WinEffect {
  // The picture reveal is for pack pictures only, and the season's own come with its switch: neither is a choice to keep.
  if (value === 'reveal' || value === 'season') return 'random';
  if (typeof value === 'string' && isHolidayWin(value)) return value;
  return oneOf(WIN_EFFECTS, value, 'random');
}

/** An unknown value repairs to Random, the default. */
export function normalizeShuffleEffect(value: unknown): ShuffleEffect {
  // The season's own come with its switch: no choice to keep.
  if (value === 'season') return 'random';
  if (typeof value === 'string' && isHolidayShuffle(value)) return value;
  return oneOf(SHUFFLE_EFFECTS, value, 'random');
}

export function sanitizeSettings(input: unknown): Settings {
  const defaults = defaultSettings();
  if (!input || typeof input !== 'object') return defaults;
  const raw = input as Partial<Settings>;

  const difficulty = normalizeDifficulty(raw.difficulty);
  const proposedTheme = raw.theme
    ? normalizeTheme(raw.theme as Theme)
    : { ...defaults.theme };
  const safeTheme = themeIsAccessible(proposedTheme) ? proposedTheme : { ...DEFAULT_THEME };
  const seasonOfDay = seasonOfMonth(new Date().getMonth())!;
  // Saves from before 2026-12-29 do not say: until then it was Winter for everyone.
  const seasons = Array.isArray(raw.seasons)
    ? followTheYear(sanitizeSeasons(raw.seasons), raw.seasonOfDay ?? 'winter-2026', seasonOfDay)
    : sanitizeSeasons(undefined);
  const holidays = activeHolidays(seasons);
  // A holiday's tracks are in the one list; what is checked in the season filters them in or out. Where only the season's
  // may play one of them is needed, or there is nothing to hear; beside the standard ones they stay as the player left them.
  let musicTracks = normalizeMusicTrackIds([...normalizeMusicTrackIds(raw.musicTracks), ...newcomerTrackIds(raw.tracksMet)]);
  const own = holidayTrackIds(holidays);
  const allMusic = raw.allMusic === true;
  if (!allMusic && raw.standardToo === false && own.length > 0 && !musicTracks.some((id) => own.includes(id))) {
    musicTracks = normalizeMusicTrackIds([...musicTracks, ...own]);
  }
  if (!allMusic && holidays.length === 0 && musicTracks.every(isHolidayTrack)) {
    musicTracks = normalizeMusicTrackIds([...musicTracks, ...EVERYDAY_TRACK_IDS]);
  }
  const standardToo = raw.standardToo !== false;
  const randomAll = raw.randomAll === true;
  const playableTracks = randomAll ? MUSIC_TRACKS.map(({ id }) => id) : musicQueue(musicTracks, holidays, standardToo, allMusic);
  const musicTrack = normalizeMusicTrackId(
    // Nothing chosen yet: the title music, or a track of the season where only those play.
    raw.musicTrack ?? (playableTracks.includes(DEFAULT_MUSIC_TRACK_ID) ? DEFAULT_MUSIC_TRACK_ID : pickRandomTrack(playableTracks)?.id),
    playableTracks,
  );

  return {
    headerCollapsed: raw.headerCollapsed === true,
    bookmarkIcon: oneOf(BOOKMARK_ICONS, raw.bookmarkIcon, 'bookmark'),
    patterns: raw.patterns === true,
    clueFeedback: normalizeClueFeedback(raw.clueFeedback),
    winEffect: normalizeWinEffect(raw.winEffect),
    tileMarks: raw.tileMarks === true,
    sceneCaptions: raw.sceneCaptions === true,
    mistakeCheck: raw.mistakeCheck === true,
    hintsEnabled: raw.hintsEnabled !== false,
    shareEnabled: raw.shareEnabled !== false,
    galleryEnabled: raw.galleryEnabled !== false,
    galleryLimit: oneOf(GALLERY_LIMITS, raw.galleryLimit, DEFAULT_GALLERY_LIMIT),
    keyboardSelection: raw.keyboardSelection !== false,
    shuffleEffect: normalizeShuffleEffect(raw.shuffleEffect),
    highScores: raw.highScores === true,
    music: raw.music === true,
    musicTrack,
    musicTracks,
    tracksMet: [...DEFAULT_MUSIC_TRACK_IDS],
    seasons,
    seasonOfDay,
    standardToo,
    randomAll,
    rotatedTo: typeof raw.rotatedTo === 'string' ? raw.rotatedTo : '',
    lockedColors: typeof raw.lockedColors === 'string' ? raw.lockedColors : '',
    newMusicEach: raw.newMusicEach !== false,
    allMusic,
    musicFormat: normalizeMusicFormat(raw.musicFormat),
    musicVolume: clampVolume(raw.musicVolume, defaults.musicVolume),
    sound: raw.sound !== false,
    soundVolume: clampVolume(raw.soundVolume, defaults.soundVolume),
    reduceMotion:
      typeof raw.reduceMotion === 'boolean' ? raw.reduceMotion : defaults.reduceMotion,
    statsEnabled: raw.statsEnabled !== false,
    textSize: raw.textSize === 100 && raw.textSizeMet !== true ? 'device' : normalizeTextSize(raw.textSize),
    textSizeMet: true,
    keepScreenOn: raw.keepScreenOn !== false,
    showZoomButtons: raw.showZoomButtons === true,
    difficulty,
    level: isTafLevel(raw.level) ? raw.level : defaults.level,
    customWidth: clampBoardSize(
      typeof raw.customWidth === 'number' ? raw.customWidth : defaults.customWidth,
    ),
    customHeight: clampBoardSize(
      typeof raw.customHeight === 'number' ? raw.customHeight : defaults.customHeight,
    ),
    customCluePercent: clampCluePercent(
      typeof raw.customCluePercent === 'number'
        ? raw.customCluePercent
        : defaults.customCluePercent,
    ),
    customClueOverride: raw.customClueOverride === true,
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

const STANDARD_TEXT = 16;
const LARGEST_TEXT = (STANDARD_TEXT * TEXT_SIZES[TEXT_SIZES.length - 1]!) / 100;
/** What iPhones and iPads give -apple-system-body at their standard text size. */
const APPLE_BODY = 17;

/** How much larger than standard the text of an iPhone or iPad is set, or null elsewhere: a page finds it only in Apple's own font names. */
function appleTextScale(): number | null {
  if (!CSS.supports('font', '-apple-system-body') || !CSS.supports('-webkit-touch-callout', 'none')) return null;
  const probe = document.createElement('span');
  probe.className = 'device-text-probe';
  probe.style.cssText = 'position: absolute; visibility: hidden; font: -apple-system-body';
  document.documentElement.append(probe);
  const size = Number.parseFloat(getComputedStyle(probe).fontSize);
  probe.remove();
  return size > 0 ? size / APPLE_BODY : null;
}

/**
 * Scales every rem-sized piece of the app; true if that changed anything. A size chosen here is that size on every device:
 * in pixels, because percent would come on top of the size of the device. Without one, Chrome and computers bring the size
 * of the device by themselves (`text-scale` in index.html, and the rule for html in styles.css).
 */
export function applyTextSize(settings: Settings): boolean {
  const root = document.documentElement;
  const before = getComputedStyle(root).fontSize;
  const scale = settings.textSize === 'device' ? appleTextScale() : settings.textSize / 100;
  if (scale === null) root.style.removeProperty('font-size');
  else root.style.fontSize = `${Math.min(LARGEST_TEXT, STANDARD_TEXT * scale)}px`;
  root.dataset.textSize = String(settings.textSize);
  return getComputedStyle(root).fontSize !== before;
}
