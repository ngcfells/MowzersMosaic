/**
 * The tips (owner, 2026-12-30): now and then, before a new puzzle's animation, a small window with one short tip and a little
 * animation (tip-scenes.ts). Short, simple and cute, never annoying. The first one asks how the colors should go; the others come at
 * random, and a tip comes back only when all the others have been there.
 * Settings, under Play, turns them off. When each has been there twice, the tip itself has a small box for it too.
 */
import { FIRST_TIME_AT_EACH_OPENING } from '../game/first-time';
import { readJson, writeJson } from '../game/local-store';
import type { TipSceneName } from './tip-scenes';

/** What of the game a tip can speak of. */
export interface TipRoom {
  /** Colors, themes and tracks are the player's to choose: Random everything! is off. While it is on, Settings hides them. */
  ownColors: boolean;
  /** The colors follow the seasonal themes: they are not locked. */
  follows: boolean;
  hints: boolean;
  check: boolean;
  timer: boolean;
  gallery: boolean;
  touch: boolean;
}

export interface Tip {
  id: string;
  text: string;
  /** In place of `text` while the colors follow the seasons already (TAF, 2027-01-02). */
  following?: string;
  /** For a computer, where a mouse does what a finger does on a phone. */
  mouse?: string;
  /** Goes on with this while hints are on. */
  withHints?: string;
  /** In smaller print: where to find what is not plain to see on the puzzle page (owner, 2026-12-30). */
  where?: string;
  scene: TipSceneName;
  /** Left out when what it speaks of is not there. */
  needs?: keyof TipRoom;
  /** With the two boxes for the colors from Settings under it. */
  asksColors?: boolean;
}

const MENU = 'in the main {menu} menu';
const PALETTE = '*Color palette and themes*';

/** The first is the first that a player sees. What a tip names is marked, and what is not on the puzzle page has where to find it (named.ts). */
export const TIPS: readonly Tip[] = [
  {
    id: 'follow',
    scene: 'follow',
    needs: 'ownColors',
    asksColors: true,
    text: 'Would you like your color palette to take turns with the *Seasonal themes*?',
    following: 'Your color palette takes turns with the *Seasonal themes*. Would you like to lock it instead?',
    where: `You can always change this in {settings} *Settings*, under ${PALETTE}.`,
  },
  {
    id: 'guess',
    scene: 'think',
    text: 'You’ll never be forced to guess. If you seem stuck, the answer is on the board somewhere.',
    withHints: 'Try using a [Hint] if you can’t find it.',
  },
  { id: 'logic', scene: 'ponder', text: 'Every board is crafted with care to be solvable by pure logic. The harder the level, the more clues you’ll need to put together to find the answer.' },
  { id: 'hint', scene: 'hint', needs: 'hints', text: 'Stuck? Press [Hint], and a cat will show you the next step.' },
  {
    id: 'music',
    scene: 'music',
    text: 'All the music for _Mowzer’s Mosaic_ was created especially for this game. You can move to the next track if you press and hold the music button.',
  },
  {
    id: 'sound',
    scene: 'sound',
    text: 'Want some quiet? The music button turns off the music first, and then all sound.',
    where: 'While the music is off, press and hold it for the sound menu.',
  },
  { id: 'packs', scene: 'picture', text: 'Every board in the [Puzzle packs] hides a picture. Solve it to see what it is!', where: `Find [Puzzle packs] ${MENU}.` },
  { id: 'slide', scene: 'slide', text: 'Touch and slide to fill a whole area of tiles in one go.', mouse: 'Hold the left button and drag to fill a whole area of tiles in one go.' },
  { id: 'nine', scene: 'nine', text: 'A ‘9’ is a gift: all 9 tiles in its area are filled.' },
  { id: 'daily', scene: 'daily', text: 'Every day has its own [Daily mosaic], with animations made just for that day.', where: 'Press {calendar} at the top of the page.' },
  { id: 'clear', scene: 'clear', text: 'Touch and hold a tile to mark it clear.', mouse: 'Click a tile with the right button to mark it clear.' },
  {
    id: 'meditation',
    scene: 'bedtime',
    text: 'If you like _Mowzer’s Mosaic_ music, you might want to check out _Mowzer’s Meditation Music_ for relaxing and bedtime.',
  },
  { id: 'zero', scene: 'zero', text: 'A ‘0’ is easy: every tile in its area is clear.' },
  { id: 'bookmark', scene: 'bookmark', text: 'Trying something out? Use [Set Bookmark] first. You can always go back to it.', where: 'The bookmark is between [Undo] and [Redo].' },
  { id: 'again', scene: 'again', text: 'Want to begin the same board again? Use [Start Over] on the bookmark.', where: '[Restart this puzzle] in the main {menu} menu does it too.' },
  { id: 'edges', scene: 'edges', text: 'In a corner, a ‘4’ fills its whole area. On an edge, a ‘6’ does.' },
  { id: 'pause', scene: 'pause', needs: 'timer', text: 'Need a break? Touch the timer for a [Paws Pause].', mouse: 'Need a break? Click the timer for a [Paws Pause].' },
  { id: 'check', scene: 'check', needs: 'check', text: 'Not sure? [Check] finds your wrong tiles.' },
  { id: 'colors', scene: 'colors', needs: 'ownColors', text: 'There are many color palettes, and you can make your own.', where: `Find them in {settings} *Settings*, under ${PALETTE}.` },
  {
    id: 'tracks',
    scene: 'tracks',
    needs: 'ownColors',
    text: 'New music starts with each puzzle, to go with the season. You can pick the tracks that may play.',
    where: 'Find [Select Tracks] in {settings} *Settings*, under *Music and sound*.',
  },
  { id: 'levels', scene: 'levels', text: 'Want more of a challenge, or less? [Choose puzzle] has five levels.', where: `Find [Choose puzzle] ${MENU}.` },
  { id: 'zoom', scene: 'zoom', needs: 'touch', text: 'Tiles too small? Spread two fingers on the board to zoom in.' },
  {
    id: 'seasons',
    scene: 'seasons',
    needs: 'ownColors',
    text: 'The game changes with the seasons. You can turn on any of the *Seasonal themes*, any time.',
    where: `Find them in {settings} *Settings*, under ${PALETTE}.`,
  },
  {
    id: 'holidays',
    scene: 'holidays',
    needs: 'ownColors',
    text: 'Each holiday that you check in the *Seasonal themes* has its own pack in the [Puzzle packs].',
    where: `Find the holidays in {settings} *Settings*, under ${PALETTE}.`,
  },
  { id: 'random', scene: 'random', needs: 'ownColors', text: 'Like surprises? Turn on [Random everything!]', where: `Find it in {settings} *Settings*, under ${PALETTE}.` },
  { id: 'text', scene: 'text', text: 'Is the text too small? Make it larger with [Text size].', where: 'Find [Text size] in {settings} *Settings*, under *Accessibility*.' },
  {
    id: 'replay',
    scene: 'replay',
    text: 'Solved it? [Replay my moves] has a cat’s paw play your game again, move for move.',
    where: 'After a win, press [See the mosaic] to find it.',
  },
  {
    id: 'solve',
    scene: 'solve',
    text: 'After a win, [Watch the cats solve] the same board, one clue at a time.',
    where: 'Press [See the mosaic] to find it.',
  },
  { id: 'gallery', scene: 'gallery', needs: 'gallery', text: 'Your finished mosaics are kept for you in [Your mosaics].', where: `Find [Your mosaics] ${MENU}. Choose how many to keep in {settings} *Settings*, under *Extras*.` },
  { id: 'stats', scene: 'stats', text: '[Your stats] has your totals, and how many days in a row you solved the daily mosaic.', where: `Find [Your stats] ${MENU}.` },
  { id: 'about', scene: 'about', text: 'Press the difficulty under the board to see your progress, the help you used and the seed.' },
];

const TIPS_KEY = 'mosaic-plus-tips-v1';
/** While the owner is testing, a tip comes before every new puzzle; then one in every 4 to 8 (owner, 2026-12-30). */
export const TIP_AT_EVERY_PUZZLE = FIRST_TIME_AT_EACH_OPENING;
export const FEWEST = 4;
export const MOST = 8;

/** From then on the tip itself can turn the tips off; until then only Settings does, so as not to ask for it (owner, 2027-01-02). */
export const SHOWN_ENOUGH = 2;

/** New puzzles up to and with the one that has the next tip. */
const gap = (random: () => number, every: boolean): number => (every ? 1 : FEWEST + Math.floor(random() * (MOST - FEWEST + 1)));

interface TipState {
  /** New puzzles to go, with the one that has the tip; null when none was ever counted. */
  wait: number | null;
  /** The tips that have been there in this round, the last one at the end. */
  seen: string[];
  /** How often each has been there, up to SHOWN_ENOUGH. */
  times: Record<string, number>;
  /** All had been there that often before the last one came. It stays so when a new tip is added or a feature is turned on. */
  enough: boolean;
}

function read(): TipState {
  const raw = readJson(TIPS_KEY) as Partial<TipState> | null | undefined;
  const wait = typeof raw?.wait === 'number' && Number.isFinite(raw.wait) ? Math.max(1, Math.round(raw.wait)) : null;
  const seen = Array.isArray(raw?.seen) ? raw.seen.filter((id) => TIPS.some((tip) => tip.id === id)) : [];
  // A memory from before the counting began: what is in its round was there once.
  const counted = (raw?.times ?? {}) as Record<string, unknown>;
  const times = Object.fromEntries(
    TIPS.map(({ id }) => {
      const count = counted[id];
      return [id, typeof count === 'number' && count > 0 ? Math.min(SHOWN_ENOUGH, Math.round(count)) : seen.includes(id) ? 1 : 0];
    }),
  );
  return { wait, seen, times, enough: raw?.enough === true };
}

/** The tip that is there has the box that turns the tips off: every tip had been there twice before it. */
export const tipsShownEnough = (): boolean => read().enough;

/** The tips that can be there now. */
export const tipsFor = (room: TipRoom): Tip[] => TIPS.filter(({ needs }) => !needs || room[needs]);

/** The first of the list to begin with, then any that has not been there; when all have, a new round begins with any but the last. */
export function nextTip(room: TipRoom, seen: readonly string[], random: () => number = Math.random): Tip {
  const all = tipsFor(room);
  if (seen.length === 0 && all[0] === TIPS[0]) return all[0]!;
  const fresh = all.filter(({ id }) => !seen.includes(id));
  const picks = fresh.length > 0 ? fresh : all.filter(({ id }) => id !== seen.at(-1));
  return picks[Math.floor(random() * picks.length)]!;
}

/** Another puzzle begins: the tip that comes before it, or null. */
export function tipForNewPuzzle(room: TipRoom, random: () => number = Math.random, every = TIP_AT_EVERY_PUZZLE): Tip | null {
  const state = read();
  const { wait: counted, seen } = state;
  const wait = counted ?? gap(random, every);
  if (wait > 1) {
    writeJson(TIPS_KEY, { ...state, wait: wait - 1 });
    return null;
  }
  const tip = nextTip(room, seen, random);
  markSeen(room, tip, state, gap(random, every));
  return tip;
}

/** Another tip at once: "Next tip". When the next one comes by itself stays as it was. */
export function tipAfter(room: TipRoom, random: () => number = Math.random): Tip {
  const state = read();
  const tip = nextTip(room, state.seen, random);
  markSeen(room, tip, state, state.wait);
  return tip;
}

function markSeen(room: TipRoom, tip: Tip, { seen, times, enough }: TipState, wait: number | null): void {
  const all = tipsFor(room);
  const newRound = all.every(({ id }) => seen.includes(id));
  writeJson(TIPS_KEY, {
    wait,
    seen: newRound ? [tip.id] : [...seen, tip.id],
    times: { ...times, [tip.id]: Math.min(SHOWN_ENOUGH, times[tip.id]! + 1) },
    enough: enough || all.every(({ id }) => times[id]! >= SHOWN_ENOUGH),
  });
}

export const tipText = (tip: Tip, { touch, hints, follows }: Pick<TipRoom, 'touch' | 'hints' | 'follows'>): string => {
  if (follows && tip.following) return tip.following;
  const text = touch ? tip.text : (tip.mouse ?? tip.text);
  return hints && tip.withHints ? `${text} ${tip.withHints}` : text;
};
