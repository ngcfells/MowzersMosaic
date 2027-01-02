/**
 * The pack-complete parade: when the last picture of a pack is solved, all seven coats (pets.ts) come across the win
 * sheet. One after another they jump up onto one end of it and trot along it in single file to a place each, sit down
 * side by side facing us for a moment, all seven in a row, and purr; then they get up and trot off the other end, in
 * file again.
 *
 * The cats are the sheet cat's (sheet-cat.ts), smaller, so that seven of them fit along the sheet. They are sized to
 * the sheet and stay on it. The planner is pure (the room on the sheet and a random source in, seven paths out) so it
 * can be tested. Reduced motion never gets here: the app leaves the parade out.
 */
import { lerp } from '../math';
import { CAT_FACES } from './pets';
import {
  catAct,
  catWalk,
  groundFor,
  playSheetCat,
  type CatAudio,
  type CatRoom,
  type Facing,
  type SheetCatAct,
} from './sheet-cat';

type Random = () => number;

/** The first cat jumps up this long after the sheet opens. */
export const PARADE_START = 450;
/** They sit side by side for this long. */
export const PARADE_SIT_MS = 1100;
/** No parade cat smaller than this, nor bigger than this. */
const MIN_PARADE_CAT = 40;
const MAX_PARADE_CAT = 96;
/** How fast they trot, against their own length, in px per ms. */
const TROT = 0.0045;
/** In file they follow each other this far apart, against their own length. */
const FILE_GAP = 1.15;
/** A cat that has jumped up onto the sheet stands a moment where it landed (sheet-cat.ts) before it goes on. */
const LANDING_MS = 110;

export interface CatParadePlan {
  /** The end of the sheet they come in over: left (-1) or right (1). They leave by the other. */
  door: Facing;
  /** The width of each cat. */
  size: number;
  /** One act for each cat, in the order they come: no coat twice. */
  cats: SheetCatAct[];
  /** Where each sits, in the same order: the first to come sits furthest along. */
  seats: number[];
  /** From when to when all of them sit side by side. */
  sitAt: number;
  standAt: number;
  /** When the last of them is out of sight. */
  duration: number;
}

/** How many walk in it: as many as sit side by side on a phone's sheet. */
export const PARADE_CATS = 9;

/**
 * Nine cats across the win sheet. Null when the sheet has no room for them side by side, or stands too high up the
 * view for a cat to stand on it.
 */
export function planCatParade(room: CatRoom, random: Random): CatParadePlan | null {
  const count = PARADE_CATS;
  const wide = room.right - room.left;
  // Side by side, sitting, each takes about half its length; in file they want most of the sheet between them.
  const size = Math.min(MAX_PARADE_CAT, wide / (count * 0.62), room.floor * 0.22);
  if (size < MIN_PARADE_CAT) return null;
  const ground = groundFor(room, size);
  const door: Facing = random() < 0.5 ? -1 : 1;
  const way: Facing = door === -1 ? 1 : -1;
  // Nine of all the coats, in an order of their own each time.
  const all = [...CAT_FACES.keys()];
  for (let index = all.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [all[index], all[other]] = [all[other] ?? 0, all[index] ?? 0];
  }
  const coats = all.slice(0, count);
  const pace = size * TROT;
  const follow = (size * FILE_GAP) / pace;
  // Seats from the far end back to the door: the first in goes furthest.
  const seats = coats.map((_, index) => {
    const along = (count - 1 - index + 0.5) / count;
    return way === 1 ? lerp(ground.lo, ground.hi, along) : lerp(ground.hi, ground.lo, along);
  });

  // In over the end of the sheet one after another, along it to a place each, and down: the row fills from the far end.
  const walks = coats.map((paint, index) => {
    const walk = catWalk(room, ground, { temper: 'gentle', paint, door, rough: false, pep: 1 });
    walk.enter(PARADE_START + index * follow);
    const landed = walk.now - LANDING_MS;
    walk.goTo(seats[index] ?? walk.here, pace, 4000);
    walk.put(walk.now, walk.here);
    walk.now += 1;
    walk.put(walk.now, walk.here, 0, 1, 0, 'sit');
    return { walk, landed };
  });
  // All of them sit side by side for a moment, once the last is down.
  const sitAt = Math.max(...walks.map(({ walk }) => walk.now));
  const standAt = sitAt + PARADE_SIT_MS;
  const middle = Math.floor(count / 2);
  const cats = walks.map(({ walk, landed }, index) => {
    const here = walk.here;
    // A little bob as they purr, each in its own time.
    walk.put(sitAt + PARADE_SIT_MS * (0.3 + 0.06 * index), here, 0, 1.04, 0, 'sit');
    // Off again in file, the one nearest the far end first. Nobody is hurried: each takes the time its way needs.
    const up = standAt + index * follow;
    walk.put(up, here, 0, 1, 0, 'sit');
    walk.now = up + 1;
    walk.put(walk.now, here);
    walk.face(way);
    walk.goTo(walk.end(way).inside, pace, 4000);
    walk.leave(way, walk.now + 60_000);
    // Nine cats make a noise of nine, so only a few of them are heard. The first lands with a soft thump and a
    // happy meow, the one in the middle and the last answer it with a trill, and the one in the middle purrs for them all.
    const heard = index === 0 || index === middle || index === count - 1;
    return {
      ...catAct(walk, PARADE_START + index * follow, 'pleased'),
      sounds: index === 0 ? [{ at: landed, sound: 'thud' as const }] : [],
      voices: [
        ...(heard ? [{ at: landed + 80, voice: index === 0 ? 'meow' as const : 'trill' as const, rate: 1 + 0.04 * (index % 3), level: 0.45 }] : []),
        ...(index === middle ? [{ at: sitAt + 80, voice: 'purr' as const, rate: 0.95, level: 0.5 }] : []),
      ],
    };
  });
  return { door, size, cats, seats, sitAt, standAt, duration: Math.max(...cats.map((cat) => cat.exitAt)) };
}

/** Plays the parade on the win sheet's layer. Each cat takes itself off the layer once it has left. */
export function playCatParade(layer: HTMLElement, plan: CatParadePlan, audio?: CatAudio): void {
  for (const cat of plan.cats) playSheetCat(layer, cat, 0, audio, 'sheet-cat parade-cat');
}
