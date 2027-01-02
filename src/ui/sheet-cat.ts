/**
 * The cat that comes to a win. It jumps up onto the win sheet, plays with whatever the win effect has put in the air,
 * and goes again. This module is what every such cat shares:
 *
 * - who it is: one of the nine coats in pets.ts and one of three tempers, gentle, playful or wild (pickCat);
 * - where it stands: the top edge of the win sheet, or the bottom of the view when there is no sheet (catRoom,
 *   catGround);
 * - how it moves there (catWalk): in over an end of the sheet, about on it, up to something with a paw raised;
 * - how it ends: sitting down pleased with itself and purring, or startled, fur on end, and bolting; and off the
 *   nearer end of the sheet either way;
 * - how it is drawn (playSheetCat): one drawing for each pose, legs that run, a paw that bats, a tail that lashes.
 *
 * The holiday ornaments had it first (ornaments.ts); cat-visits.ts brings it to the year-round wins. It is sized to
 * the screen, as the win effects are, and it stays on the sheet: it never stands on the puzzle's squares.
 *
 * Everything here but playSheetCat is pure (a room and a random source in, a path out) so it can be tested.
 */
import type { AudioEngine, SoundCue, VoiceCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import { sceneActor } from './flight';
import { CAT_FACES, catRiderSvg, catSideSvg, catSitSvg } from './pets';
import { animate } from './scenes';
import type { Size } from './sweep';

type Random = () => number;
export type Facing = 1 | -1;
export interface Point {
  x: number;
  y: number;
}

/** How often a cat comes to a win that can have one. */
export const SHEET_CAT_CHANCE = 0.25;

export const CAT_TEMPERS = ['gentle', 'playful', 'wild'] as const;
export type CatTemper = (typeof CAT_TEMPERS)[number];

/** How often each kind of cat means to break something: a glass ball, a balloon. The gentle one never does. */
export const BREAK_CHANCE: Record<CatTemper, number> = { gentle: 0, playful: 0.4, wild: 0.7 };

/** When each comes in, and how fast it goes about: its own width in this many ms, more or less. */
export const ENTER_AT: Record<CatTemper, number> = { gentle: 1000, playful: 900, wild: 750 };
const PACE: Record<CatTemper, number> = { gentle: 0.003, playful: 0.0046, wild: 0.006 };
const TAIL_MS: Record<CatTemper, number> = { gentle: 640, playful: 420, wild: 300 };

/** The side-on cat is drawn 100 x 60, the sitting one 50 x 64, the startled one 40 x 50. */
const CAT_ASPECT = 0.6;
const SIT = { width: 0.5, aspect: 64 / 50 };
const STARTLED = { width: 0.48, aspect: 50 / 40 };
/** No cat smaller than this: there is not the room for one. */
const MIN_CAT = 56;

export const TURN_MS = 70;
export const CROUCH_MS = 150;
export const LEAP_SQUASH = 1.06;
/** Nose up, in degrees, at the top of a leap. */
export const APEX_TILT = -6;
/** The cat is out of sight this long before its effect ends. */
export const END_MS = 200;

/**
 * Which drawing shows: side-on; sitting and pleased; facing us with its fur on end; sitting and watching, calm; or
 * sitting with its ears laid flat and its eyes wide.
 */
export type CatPose = 'side' | 'sit' | 'startled' | 'watch' | 'flat';

export interface CatPoint {
  at: number;
  /** The middle of the cat, and the ground (or the air) under its paws. */
  x: number;
  y: number;
  facing: Facing;
  /** Below 1 when it crouches. */
  squash: number;
  /** Degrees; nose up is below 0. */
  tilt: number;
  pose: CatPose;
}

/** What a cat does on the sheet, whatever it came for: enough to draw it and to play its sounds. */
export interface SheetCatAct {
  temper: CatTemper;
  /** Its coat: a place in CAT_FACES. */
  paint: number;
  /** The width of the side-on cat. */
  size: number;
  /** How it feels at the end: startled when something broke or frightened it, pleased when nothing did. */
  mood: 'pleased' | 'startled';
  enterAt: number;
  exitAt: number;
  path: CatPoint[];
  /** When it is running, so its legs go. */
  runs: { from: number; to: number }[];
  /** When a front paw hits something. */
  bats: number[];
  /** From when to when it hangs on to something with both front paws. */
  hold: { from: number; to: number } | null;
  sounds: SoundCue[];
  voices: VoiceCue[];
}

/**
 * A cat fixed by hand, for tests and for looking at one on demand (window.mowzerCat, read by readCatPin). Whatever is
 * left out is rolled as usual.
 */
export interface CatPin {
  /** false keeps the cat away; anything else brings it, where there is room for one. */
  comes?: boolean;
  temper?: CatTemper;
  /** Its coat: a place in CAT_FACES, from 0 (ginger, grey, black, tuxedo, cream, calico, siamese, Mowzer, brown tabby, and those of more-coats.ts). */
  coat?: number;
  /**
   * Whether it means to break something or come to a rough end: a ball knocked down, a balloon popped, a bolt from
   * the fireworks, the lights carried off. A gentle cat never does, whatever this says.
   */
  breaks?: boolean;
  /** Brings the pack-complete parade (cat-parade.ts) to the next win sheet, whatever was won. */
  parade?: boolean;
}

/**
 * Reads a pin from what a test, or somebody at the console, has left in window.mowzerCat:
 *
 * - nothing: no pin, and the cat comes about one win in four as usual;
 * - `false` or `0`: no cat, ever;
 * - `true` or `1`: the cat comes to every win that can have one;
 * - an object: the cat comes (unless it says `comes: false`), and is what the object says, as far as it says:
 *   `{ temper: 'wild', coat: 3, breaks: true }`. `parade: true` asks for the parade as well.
 *
 * Anything in it that makes no sense is left out, and so rolled as usual.
 */
export function catPinOf(value: unknown): CatPin | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return value ? {} : { comes: false };
  if (typeof value === 'number') return Number.isNaN(value) ? null : value > 0 ? {} : { comes: false };
  if (typeof value !== 'object') return null;
  const asked = value as Record<string, unknown>;
  const pin: CatPin = {};
  if (typeof asked.comes === 'boolean') pin.comes = asked.comes;
  const temper = CAT_TEMPERS.find((name) => name === asked.temper);
  if (temper) pin.temper = temper;
  if (typeof asked.coat === 'number' && Number.isFinite(asked.coat)) pin.coat = asked.coat;
  if (typeof asked.breaks === 'boolean') pin.breaks = asked.breaks;
  if (asked.parade === true) pin.parade = true;
  return pin;
}

/** Whether the cat comes: as the dice rolled, unless a pin settles it, which brings it or keeps it away. */
export function catComes(rolled: boolean, pin?: CatPin | null): boolean {
  return pin ? pin.comes !== false : rolled;
}

/** The cat pinned on this page, if one is: window.mowzerCat. */
export function readCatPin(): CatPin | null {
  if (typeof window === 'undefined') return null;
  return catPinOf((window as { mowzerCat?: unknown }).mowzerCat);
}

/** Where the cat plays: the top edge of the win sheet from `left` to `right`, or the bottom of the view. */
export interface CatRoom {
  view: Size;
  floor: number;
  left: number;
  right: number;
}

export function catRoom(view: Size, sheet: { top: number; left: number; right: number } | null): CatRoom {
  if (!sheet) return { view, floor: view.height, left: 0, right: view.width };
  return {
    view,
    floor: clamp(sheet.top + 1, view.height * 0.4, view.height),
    left: clamp(sheet.left, 0, view.width),
    right: clamp(sheet.right, 0, view.width),
  };
}

/** The cat's size in a room, and how far along the sheet the middle of it can go. */
export interface CatGround {
  /** The width of the side-on cat, and how tall it stands. */
  size: number;
  tall: number;
  lo: number;
  hi: number;
  /** A leap carries it this far forward on the way up, and as far again on the way down. */
  step: number;
}

/** Sized to the screen, as the win effects are. Null when there is no room for a cat. */
export function catGround(room: CatRoom): CatGround | null {
  const size = Math.min(clamp(room.view.width * 0.26, 100, 170), room.floor * 0.3);
  const ground = groundFor(room, size);
  if (size < MIN_CAT || ground.hi - ground.lo < size) return null;
  return ground;
}

/** The ground for a cat of a given size, for whoever sizes its cats itself (the parade). */
export function groundFor(room: CatRoom, size: number): CatGround {
  return { size, tall: size * CAT_ASPECT, lo: room.left + size * 0.5, hi: room.right - size * 0.5, step: size * 0.16 };
}

/** Who the cat is this time. */
export interface CatIdentity {
  temper: CatTemper;
  paint: number;
  /** The end of the sheet it comes in over: left (-1) or right (1). */
  door: Facing;
  /** Whether it means to break something. */
  rough: boolean;
  /** No two cats are quite alike: this one's speed, and the pitch of its voice. From 0.9 to 1.15. */
  pep: number;
}

/** Rolls a cat: five numbers from the source, always, so a pinned cat leaves the rest of the dice as they were. */
export function pickCat(random: Random, pin?: CatPin | null): CatIdentity {
  const rolled = CAT_TEMPERS[Math.floor(random() * CAT_TEMPERS.length)] ?? 'gentle';
  const coat = Math.floor(random() * CAT_FACES.length) % CAT_FACES.length;
  const door: Facing = random() < 0.5 ? -1 : 1;
  const roll = random();
  const pep = 0.9 + random() * 0.25;
  // Asked to break something and nothing else: a cat that can.
  const temper = pin?.temper ?? (pin?.breaks && rolled === 'gentle' ? 'playful' : rolled);
  const pinned = pin?.coat;
  const paint =
    typeof pinned === 'number' && Number.isFinite(pinned)
      ? ((Math.floor(pinned) % CAT_FACES.length) + CAT_FACES.length) % CAT_FACES.length
      : coat;
  const rough = temper === 'gentle' ? false : (pin?.breaks ?? roll < BREAK_CHANCE[temper]);
  return { temper, paint, door, rough, pep };
}

/**
 * Where something is when the cat's raised paw is on its near side, from the middle of the ground under the cat:
 * `ahead` the way the cat faces, and `up`. In the drawing (100 x 60) the batting paw swings up from the shoulder to end
 * under the chin, its sole forward at about 84 across and 34 down: a ball of `radius` hangs just in front of that, a
 * little lower, clear of the cat's cheek. `tilt` turns the whole cat about its paws.
 */
export function pawReach(size: number, radius: number, tilt: number, squash = 1): { ahead: number; up: number } {
  const x = size * 0.34 + radius;
  const y = -(size * 0.26 * squash - radius * 0.25);
  const angle = (tilt * Math.PI) / 180;
  return {
    ahead: x * Math.cos(angle) - y * Math.sin(angle),
    up: -(x * Math.sin(angle) + y * Math.cos(angle)),
  };
}

/** Something in the air the cat might bat: where its middle is at a moment, and from when to when it is worth batting. */
export interface CatMark {
  radius: number;
  at: (time: number) => Point;
  from: number;
  to: number;
}

/** A chance to bat a mark: when, which way the cat faces, and where the mark is then. */
export interface CatChance {
  mark: number;
  at: number;
  way: Facing;
  point: Point;
}

/**
 * The cat on the sheet: where it is and which way it faces now, and the path, the runs, the bats and the sounds it
 * has left behind it so far. Each move adds to those and moves `now` on.
 */
export interface CatWalk {
  readonly room: CatRoom;
  readonly ground: CatGround;
  readonly who: CatIdentity;
  /** How fast it goes about, in px per ms; and how much quicker than the others a wild one leaps. */
  readonly speed: number;
  readonly quick: number;
  now: number;
  here: number;
  facing: Facing;
  readonly path: CatPoint[];
  readonly runs: { from: number; to: number }[];
  readonly bats: number[];
  readonly sounds: SoundCue[];
  readonly voices: VoiceCue[];
  /** A point of the path: `lift` above the sheet. Never earlier than the point before it. */
  put(at: number, x: number, lift?: number, squash?: number, tilt?: number, pose?: CatPose): void;
  /** How long a leap of this height takes on the way up. */
  upMs(lift: number): number;
  /** A jump from one place to another, `rise` above the straight line between them at its top. */
  jump(from: Point, to: Point, ms: number, rise: number): void;
  /** How long `goTo` takes from here. A step or two back is taken backwards; further than that, it turns round first. */
  timeTo(to: number, pace?: number, most?: number): number;
  goTo(to: number, pace?: number, most?: number): void;
  face(way: Facing): void;
  /** One end of the sheet: where the cat stands just inside it, and where it is out of sight beyond it. */
  end(way: Facing): { inside: number; out: Point };
  /** In over the end of the sheet it comes by, and onto it, starting at `at`. Returns `at`. */
  enter(at: number): number;
  /**
   * The soonest chance to bat one of the marks, leaping no higher than `most`: the cat has the time to get under it,
   * and the room on the sheet. Null when there is none. `skip` leaves marks out.
   */
  chance(marks: readonly CatMark[], most: number, skip?: (mark: number) => boolean): CatChance | null;
  /** Up to a point in the air, a paw on it at `at` (or as soon after as the cat can be there), and down again. Returns when. */
  bat(point: Point, radius: number, at: number, way: Facing): number;
  /** Something gives it a fright at `at`: it jumps, fur on end. Returns the way it will bolt, away from `from`. */
  startle(at: number, from: number): Facing;
  /**
   * A bang at `at`, while it is still in the air from a leap: whatever it meant to do after that is forgotten, and it
   * comes down where it is with its fur on end. Returns the way it will bolt, away from `from`.
   */
  shock(at: number, from: number): Facing;
  /** It sits down, pleased with itself, and purrs for as long as there is time before `endBy`. Returns the nearer end. */
  settle(endBy: number): Facing;
  /** Off an end of the sheet and out of sight by `endBy`, at a bolt when `bolting`. */
  leave(way: Facing, endBy: number, bolting?: boolean): void;
}

export function catWalk(room: CatRoom, ground: CatGround, who: CatIdentity): CatWalk {
  const { view, floor } = room;
  const { size, tall, lo, hi, step } = ground;
  const { temper, pep } = who;
  const speed = size * PACE[temper] * pep;
  const quick = temper === 'wild' ? 1.15 : 1;

  const path: CatPoint[] = [];
  const runs: CatWalk['runs'] = [];
  const bats: number[] = [];
  const sounds: SoundCue[] = [];
  const voices: VoiceCue[] = [];

  const end = (way: Facing): { inside: number; out: Point } => {
    const edge = way === 1 ? room.right : room.left;
    const x = edge + way * size;
    // Off the side of the screen where the sheet reaches it; otherwise below the screen, beside the sheet.
    const unseen = way === 1 ? x - size / 2 >= view.width : x + size / 2 <= 0;
    return { inside: clamp(edge - way * size * 0.75, lo, hi), out: { x, y: unseen ? floor : view.height + tall * 1.3 } };
  };
  /** The jump off the end of the sheet takes this long. */
  const hopMs = (out: Point, inside: number): number =>
    clamp(340 + 0.4 * Math.hypot(out.x - inside, out.y - floor), 380, 700);

  const walk: CatWalk = {
    room,
    ground,
    who,
    speed,
    quick,
    now: 0,
    here: 0,
    facing: 1,
    path,
    runs,
    bats,
    sounds,
    voices,
    end,

    put(at, x, lift = 0, squash = 1, tilt = 0, pose = 'side') {
      // Never before the point before it, by so much as a rounding error: an animation refuses keyframes out of order.
      const time = Math.max(at, path[path.length - 1]?.at ?? at);
      path.push({ at: time, x, y: floor - lift, facing: walk.facing, squash, tilt, pose });
    },

    upMs: (lift) => clamp(170 + 13 * Math.sqrt(lift), 190, 430) / quick,

    jump(from, to, ms, rise) {
      walk.facing = to.x >= from.x ? 1 : -1;
      walk.put(walk.now, from.x, floor - from.y, 0.8);
      for (let part = 1; part < 8; part += 1) {
        const along = part / 8;
        const y = lerp(from.y, to.y, along) - 4 * rise * along * (1 - along);
        walk.put(walk.now + ms * along, lerp(from.x, to.x, along), floor - y, LEAP_SQUASH, lerp(-24, 16, along));
      }
      walk.now += ms;
      walk.here = to.x;
      walk.put(walk.now, walk.here, floor - to.y, 0.82, 8);
    },

    timeTo(to, pace = speed, most = 800) {
      const spot = clamp(to, lo, hi);
      const far = Math.abs(spot - walk.here);
      if (far < 1) return 0;
      return (turnsFor(spot) ? TURN_MS : 0) + clamp(far / pace, 130, most);
    },

    goTo(to, pace = speed, most = 800) {
      const spot = clamp(to, lo, hi);
      const far = Math.abs(spot - walk.here);
      if (far < 1) return;
      walk.put(walk.now, walk.here);
      if (turnsFor(spot)) {
        walk.facing = spot >= walk.here ? 1 : -1;
        walk.now += TURN_MS;
        walk.put(walk.now, walk.here);
      }
      const ms = clamp(far / pace, 130, most);
      runs.push({ from: walk.now, to: walk.now + ms });
      walk.now += ms;
      walk.here = spot;
      walk.put(walk.now, walk.here);
    },

    face(way) {
      if (way === walk.facing) return;
      walk.put(walk.now, walk.here);
      walk.facing = way;
      walk.now += TURN_MS;
      walk.put(walk.now, walk.here);
    },

    enter(at) {
      const came = end(who.door);
      walk.now = at;
      walk.here = came.out.x;
      walk.facing = who.door === -1 ? 1 : -1;
      const below = came.out.y - floor;
      sounds.push({ at: walk.now, sound: 'swish' });
      walk.jump(
        came.out,
        { x: came.inside, y: floor },
        clamp(380 + 0.45 * Math.hypot(came.inside - came.out.x, below), 440, 820) / pep,
        size * 0.5 + below * 0.6,
      );
      if (temper !== 'gentle') sounds.push({ at: walk.now, sound: 'thud' });
      if (temper === 'wild') voices.push({ at: at + 120, voice: 'trill', rate: 1.04 + (pep - 0.9) * 0.5, level: 0.55 });
      if (temper === 'gentle') voices.push({ at: at + 120, voice: 'trill', rate: 0.94 + (pep - 0.9) * 0.5, level: 0.35 });
      walk.now += 110;
      walk.put(walk.now, walk.here);
      return at;
    },

    chance(marks, most, skip) {
      let best: CatChance | null = null;
      for (const [index, mark] of marks.entries()) {
        if (skip?.(index)) continue;
        const reach = pawReach(size, mark.radius, APEX_TILT, LEAP_SQUASH);
        const from = Math.max(mark.from, walk.now);
        for (let at = from; at <= mark.to && (!best || at < best.at); at += 40) {
          const point = mark.at(at);
          const lift = floor - point.y - reach.up;
          // A hop at the least, so that it is seen to go up for it.
          if (lift < size * 0.1 || lift > most) continue;
          // The side it is on, if it can; else the other.
          const near: Facing = walk.here <= point.x ? 1 : -1;
          for (const way of [near, -near as Facing]) {
            const apex = point.x - way * reach.ahead;
            if (apex < lo + step || apex > hi - step) continue;
            const ready = walk.now + walk.timeTo(apex - way * step) + TURN_MS + CROUCH_MS + walk.upMs(lift) + 30;
            if (ready > at) continue;
            best = { mark: index, at, way, point };
            break;
          }
        }
      }
      return best;
    },

    bat(point, radius, at, way) {
      const reach = pawReach(size, radius, APEX_TILT, LEAP_SQUASH);
      const apex = clamp(point.x - way * reach.ahead, lo + step, hi - step);
      const lift = Math.max(0, floor - point.y - reach.up);
      const up = walk.upMs(lift);
      const spot = apex - way * step;
      walk.goTo(spot);
      walk.face(way);
      const top = Math.max(at, walk.now + CROUCH_MS + up);
      const start = top - up;
      walk.put(start - CROUCH_MS, spot);
      walk.put(start - 70, spot, 0, 0.76);
      walk.put(start, spot, 0, 0.8);
      sounds.push({ at: start, sound: 'swish' });
      for (let part = 1; part < 3; part += 1) {
        const along = part / 3;
        walk.put(start + up * along, lerp(spot, apex, along), lift * (1 - (1 - along) ** 2), LEAP_SQUASH, lerp(APEX_TILT - 20, APEX_TILT, along));
      }
      walk.put(top, apex, lift, LEAP_SQUASH, APEX_TILT);
      bats.push(top);
      for (let part = 1; part < 3; part += 1) {
        const along = part / 3;
        walk.put(top + up * along, lerp(apex, apex + way * step, along), lift * (1 - along ** 2), LEAP_SQUASH, lerp(APEX_TILT, APEX_TILT + 20, along));
      }
      walk.now = top + up;
      walk.here = apex + way * step;
      walk.put(walk.now, walk.here, 0, 0.84, 8);
      walk.now += 110;
      walk.put(walk.now, walk.here);
      return top;
    },

    startle(at, from) {
      walk.now = Math.max(walk.now, at);
      const { now, here } = walk;
      walk.put(now, here);
      voices.push({ at: now, voice: 'cat', rate: 1.3 + (pep - 0.9), level: 0.45 });
      walk.put(now + 1, here, 0, 1, 0, 'startled');
      walk.put(now + 150, here, size * 0.5, 1.08, 0, 'startled');
      walk.put(now + 330, here, 0, 0.9, 0, 'startled');
      walk.put(now + 400, here, 0, 1, 0, 'startled');
      walk.now += 401;
      walk.put(walk.now, here);
      return here >= from ? 1 : -1;
    },

    shock(at, from) {
      while (path.length > 1 && (path[path.length - 1]?.at ?? 0) > at) path.pop();
      const last = path[path.length - 1];
      const start = Math.max(at, last?.at ?? at);
      const here = clamp(last?.x ?? walk.here, lo, hi);
      const lift = Math.max(0, floor - (last?.y ?? floor));
      const fall = clamp(110 + 12 * Math.sqrt(lift), 150, 380);
      voices.push({ at: start, voice: 'cat', rate: 1.3 + (pep - 0.9), level: 0.45 });
      walk.now = start;
      walk.here = here;
      // A start upwards, all four legs out, and down it comes: slowly at first, as things fall.
      walk.put(start + 1, here, lift, 1.08, 0, 'startled');
      walk.put(start + 90, here, lift + size * 0.14, 1.08, 0, 'startled');
      walk.put(start + 90 + fall * 0.55, here, (lift + size * 0.14) * 0.62, 1.06, 0, 'startled');
      walk.put(start + 90 + fall, here, 0, 0.88, 0, 'startled');
      walk.put(start + 170 + fall, here, 0, 1, 0, 'startled');
      walk.now = start + 171 + fall;
      walk.put(walk.now, here);
      return here >= from ? 1 : -1;
    },

    settle(endBy) {
      const { now, here } = walk;
      const way: Facing = here - lo <= hi - here ? -1 : 1;
      const leaving = end(way);
      const spare = endBy - walk.timeTo(leaving.inside) - hopMs(leaving.out, leaving.inside) - now;
      const stay = clamp(spare - 1, 380, 1600);
      walk.put(now, here);
      voices.push({ at: now + 60, voice: 'purr', rate: 0.9 + (pep - 0.9) * 0.8, level: 0.5 });
      walk.put(now + 1, here, 0, 1, 0, 'sit');
      walk.put(now + stay * 0.5, here, 0, 1.03, 0, 'sit');
      walk.put(now + stay, here, 0, 1, 0, 'sit');
      walk.now += stay + 1;
      walk.put(walk.now, here);
      return way;
    },

    leave(way, endBy, bolting = false) {
      const pace = bolting ? speed * 2.2 : speed;
      const most = bolting ? 560 : 800;
      const gone = end(way);
      const hop = hopMs(gone.out, gone.inside);
      const left = Math.max(300, endBy - walk.now);
      // Whatever happened, it is out of sight in time.
      const hurry = Math.min(1, left / (walk.timeTo(gone.inside, pace, most) + hop));
      walk.goTo(gone.inside, pace / hurry, most * hurry);
      sounds.push({ at: walk.now, sound: 'swish' });
      // A jump, not a blink, however little time is left.
      const off = Math.max(250, Math.min(hop * hurry, endBy - walk.now));
      walk.jump({ x: walk.here, y: floor }, gone.out, off, size * 0.5 + (gone.out.y - floor) * 0.35);
    },
  };

  const turnsFor = (to: number): boolean =>
    (to >= walk.here ? 1 : -1) !== walk.facing && Math.abs(to - walk.here) > size * 0.45;
  return walk;
}

/** What the walk has come to, as something to draw. */
export function catAct(walk: CatWalk, enterAt: number, mood: SheetCatAct['mood']): SheetCatAct {
  return {
    temper: walk.who.temper,
    paint: walk.who.paint,
    size: walk.ground.size,
    mood,
    enterAt,
    exitAt: walk.now,
    path: walk.path,
    runs: walk.runs,
    bats: walk.bats,
    hold: null,
    sounds: walk.sounds.sort((a, b) => a.at - b.at),
    voices: walk.voices.sort((a, b) => a.at - b.at),
  };
}

/* ------------------------------------------------------------------ drawing */

/** The sounds a cat needs: scene effects and the recorded cat. */
export type CatAudio = Pick<AudioEngine, 'playEffect' | 'playVoice'>;

/** A cat on the layer: the side-on drawing (its legs and tail are the ones that move), and how its time is shared out. */
export interface DrawnCat {
  side: HTMLElement;
  /** Everything drawn for it, one element for each pose it takes. */
  poses: HTMLElement[];
  /** A moment of the act as a share of its length, for keyframes that keep time with the cat. */
  share: (time: number) => number;
  /** When the cat's own animations start, in ms from now, and how long they run. */
  delay: number;
  span: number;
}

/**
 * Draws a cat and sets it going. `late` is how long ago its act began: everything starts that much sooner, to keep
 * time with an effect that is already running. The cat takes itself off the layer once it has left. Returns null when
 * the act never shows the cat side-on.
 */
export function playSheetCat(
  layer: HTMLElement,
  act: SheetCatAct,
  late = 0,
  audio?: CatAudio,
  className = 'sheet-cat',
): DrawnCat | null {
  const first = act.enterAt;
  const shift = Math.min(Math.max(0, late), first);
  const span = Math.max(1, act.exitAt - first);
  const share = (time: number) => clamp((time - first) / span, 0, 1);

  // One drawing for each pose it takes, and only the one of the moment shows.
  const drawings: Record<CatPose, { width: number; aspect: number; svg: () => string }> = {
    side: { width: 1, aspect: CAT_ASPECT, svg: () => catSideSvg(act.paint) },
    sit: { ...SIT, svg: () => catSitSvg(act.paint, 'happy') },
    startled: { ...STARTLED, svg: () => catRiderSvg(act.paint) },
    watch: { ...SIT, svg: () => catSitSvg(act.paint, 'calm') },
    flat: { ...SIT, svg: () => catSitSvg(act.paint, 'scared', 'flat') },
  };
  let cat: HTMLElement | null = null;
  const poses: HTMLElement[] = [];
  for (const pose of ['side', 'sit', 'startled', 'watch', 'flat'] as const) {
    if (!act.path.some((point) => point.pose === pose)) continue;
    const drawing = drawings[pose];
    const width = act.size * drawing.width;
    const height = width * drawing.aspect;
    const { element } = sceneActor(`${className} is-${pose}`, width, height, drawing.svg());
    layer.append(element);
    poses.push(element);
    animate(
      element,
      act.path.map((point) => ({
        offset: share(point.at),
        opacity: point.pose === pose ? 1 : 0,
        transform:
          `translate(${(point.x - width / 2).toFixed(1)}px, ${(point.y - height).toFixed(1)}px) ` +
          `scaleX(${point.facing}) rotate(${point.tilt.toFixed(1)}deg) scaleY(${point.squash.toFixed(2)})`,
      })),
      first - shift,
      span,
    );
    if (pose === 'side') cat = element;
    // Fur on end, legs going.
    for (const [index, limb] of [...element.querySelectorAll('.critter-limb')].entries()) {
      const swing = index % 2 === 0 ? 16 : -16;
      animate(
        limb,
        [{ rotate: `${-swing}deg` }, { rotate: `${swing}deg` }, { rotate: `${-swing}deg` }],
        first - shift,
        200,
        'ease-in-out',
        Math.ceil(span / 200),
      );
    }
  }
  // Off the layer once it has gone, with a moment to spare.
  const gone = Math.max(0, act.exitAt - shift) + 150;
  for (const element of poses) window.setTimeout(() => element.remove(), gone);
  if (!cat) return null;

  // Its legs go as it runs, the near front paw does the batting, and both front paws hold on while it hangs.
  const legs = [...cat.querySelectorAll('.pet-leg')];
  for (const [index, leg] of legs.entries()) {
    const frames: { time: number; turn: number }[] = [{ time: first, turn: 0 }];
    for (const run of act.runs) {
      frames.push({ time: run.from, turn: 0 });
      let swing = index % 2 === 0 ? 30 : -30;
      for (let time = run.from + 70; time < run.to - 40; time += 85) {
        frames.push({ time, turn: swing });
        swing = -swing;
      }
      frames.push({ time: run.to, turn: 0 });
    }
    const batting = index === legs.length - 1;
    if (batting) {
      for (const bat of act.bats) {
        frames.push({ time: bat - 110, turn: 0 }, { time: bat, turn: -95 }, { time: bat + 90, turn: 0 });
      }
    }
    if (act.hold) {
      const { from, to } = act.hold;
      if (batting || index === 1) {
        const up = batting ? -95 : -80;
        frames.push({ time: from - 110, turn: 0 }, { time: from, turn: up }, { time: to, turn: up });
      } else {
        // The hind legs dangle.
        frames.push({ time: from - 60, turn: 0 });
        let swing = 16;
        for (let time = from; time < to; time += 200) {
          frames.push({ time, turn: swing });
          swing = -swing;
        }
      }
      frames.push({ time: to + 120, turn: 0 });
    }
    frames.push({ time: act.exitAt, turn: 0 });
    frames.sort((a, b) => a.time - b.time);
    animate(
      leg,
      frames.map(({ time, turn }) => ({ offset: share(time), rotate: `${turn}deg` })),
      first - shift,
      span,
    );
  }
  // The tail never keeps still: slow on a gentle cat, lashing on a wild one.
  const lash = TAIL_MS[act.temper];
  for (const tail of cat.querySelectorAll('.pet-tail')) {
    animate(
      tail,
      [{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '0deg' }],
      first - shift,
      lash,
      'ease-in-out',
      Math.ceil(span / lash),
    );
  }

  const drawn: DrawnCat = { side: cat, poses, share, delay: first - shift, span };
  if (!audio) return drawn;
  // Sounds stop with the scene: nothing plays once the layer has been cleared.
  const actor = cat;
  for (const cue of act.sounds) {
    window.setTimeout(() => {
      if (actor.isConnected) audio.playEffect(cue.sound);
    }, Math.max(0, cue.at - shift));
  }
  for (const cue of act.voices) {
    window.setTimeout(() => {
      if (actor.isConnected) audio.playVoice(cue.voice, cue.rate, cue.level);
    }, Math.max(0, cue.at - shift));
  }
  return drawn;
}
