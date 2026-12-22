/**
 * The ornaments of the holiday win: glass balls come down on their threads, swing, and are
 * drawn up again. About one win in four a cat jumps up onto the win sheet to play with them.
 *
 * - Its coat is one of the seven in pets.ts, and its temper is one of three. A gentle cat gives
 *   the lowest ball two soft pats, so that it swings wide, and never breaks anything. A playful
 *   one hops about under a pair of them with quick pats, and now and then its last one knocks a
 *   ball down. A wild one leaps up, hangs from a ball and swings on it, then smacks another one,
 *   which usually comes down.
 * - A ball that is knocked down falls to the sheet and bursts into a few glass shards that fade.
 *   The cat is never hurt: it jumps with its fur on end and runs off. When nothing broke it sits
 *   down, looking pleased with itself, and purrs before it goes.
 *
 * The planners are pure (the view and a random source in, timings out) so they can be tested.
 * Reduced motion never gets here: the app skips the win effects.
 */
import type { AudioEngine, SoundCue, VoiceCue } from '../audio/engine';
import { mulberry32 } from '../game/random';
import { clamp, lerp } from '../math';
import { sceneActor } from './flight';
import { CAT_FACES, catRiderSvg, catSideSvg, catSitSvg } from './pets';
import { animate, fixedBox, whenSheetOpens } from './scenes';
import type { Size } from './sweep';

type Random = () => number;
type Facing = 1 | -1;
interface Point {
  x: number;
  y: number;
}

export const ORNAMENT_COLORS = ['#d23a3a', '#2e8b57', '#e9b23d', '#3b6fd1', '#b04a9a'] as const;

/** An ornament is down after this share of its time on screen, and starts back up after this one. */
const DOWN_BY = 0.2;
const UP_FROM = 0.84;
/** The ornaments are out of sight this long before the effect ends, and so is the cat. */
const END_MS = 200;

export interface Ornament {
  /** Where its thread hangs from, along the top of the view. */
  x: number;
  /** Across the ball. */
  size: number;
  /** From the top of the view to the top of the ball. */
  thread: number;
  color: string;
  /** When it starts down. */
  start: number;
  /** How far it sways either way, in degrees, and how long one sway there and back takes. */
  swing: number;
  period: number;
}

export function planOrnaments(view: Size, random: Random = Math.random): Ornament[] {
  const count = clamp(Math.round(view.width / 90), 5, 13);
  const ornaments: Ornament[] = [];
  for (let index = 0; index < count; index += 1) {
    const size = clamp(view.width / 16, 30, 58) * (0.75 + random() * 0.5);
    const thread = view.height * (0.12 + random() * 0.34);
    const start = 200 + random() * 1100;
    const swing = 4 + random() * 6;
    const period = 1900 + random() * 900;
    ornaments.push({
      x: ((index + 0.5) / count) * view.width,
      size,
      thread,
      color: ORNAMENT_COLORS[index % ORNAMENT_COLORS.length] ?? '#d23a3a',
      start,
      swing,
      period,
    });
  }
  return ornaments;
}

/** When an ornament has come all the way down, and when it starts back up. */
export function ornamentRest(ornament: Ornament, duration: number): { from: number; to: number } {
  const span = duration - ornament.start - END_MS;
  return { from: ornament.start + span * DOWN_BY, to: ornament.start + span * UP_FROM };
}

/** CSS ease-in-out, cubic-bezier(0.42, 0, 0.58, 1): the curve each sway of an ornament runs on. */
export function easeInOut(progress: number): number {
  const wanted = clamp(progress, 0, 1);
  let low = 0;
  let high = 1;
  for (let pass = 0; pass < 24; pass += 1) {
    const middle = (low + high) / 2;
    const x = 3 * (1 - middle) ** 2 * middle * 0.42 + 3 * (1 - middle) * middle ** 2 * 0.58 + middle ** 3;
    if (x < wanted) low = middle;
    else high = middle;
  }
  const along = (low + high) / 2;
  return 3 * along ** 2 - 2 * along ** 3;
}

/** A push from the cat's paw. Above 0 sends the ball to the right; `push` is about how far it swings out, in degrees. */
export interface OrnamentPush {
  at: number;
  ornament: number;
  push: number;
}

/** A pushed ball swings back and forth for a while, each swing smaller than the last. */
const PUSH_FADE_MS = 1500;

/** How long a pushed ornament takes to swing out, back and through again: longer on a longer thread. */
export function swingMs(ornament: Ornament): number {
  return clamp(2 * (300 + 14 * Math.sqrt(ornament.thread + ornament.size / 2)), 760, 1040);
}

/** An ornament's own gentle sway at a moment, in degrees; to the right is above 0. */
function ownLean(ornament: Ornament, time: number): number {
  // The sway plays four times over and then holds where it ended.
  const turns = Math.max(0, time) / ornament.period;
  const eased = easeInOut(turns >= 4 ? 1 : turns % 1);
  return eased < 0.5
    ? lerp(ornament.swing, -ornament.swing, eased * 2)
    : lerp(-ornament.swing, ornament.swing, eased * 2 - 1);
}

/** What the cat's pushes add to that, at a moment. `pushes` are this ornament's own. */
function pushLean(ornament: Ornament, pushes: readonly OrnamentPush[], time: number): number {
  const period = swingMs(ornament);
  let lean = 0;
  for (const push of pushes) {
    const since = time - push.at;
    if (since <= 0) continue;
    lean += push.push * Math.exp(-since / PUSH_FADE_MS) * Math.sin((since / period) * Math.PI * 2);
  }
  return lean;
}

/** How far an ornament leans at a moment, in degrees, to the right above 0: its own sway and its pushes together. */
export function ornamentLean(ornament: Ornament, pushes: readonly OrnamentPush[], time: number): number {
  return ownLean(ornament, time) + pushLean(ornament, pushes, time);
}

/** The middle of an ornament's ball when its thread leans that far. */
export function ballAt(ornament: Ornament, lean: number): Point {
  const reach = ornament.thread + ornament.size / 2;
  const angle = (lean * Math.PI) / 180;
  return { x: ornament.x + Math.sin(angle) * reach, y: Math.cos(angle) * reach };
}

/* ------------------------------------------------------------------ the cat */

/** How often a cat comes to an ornaments win. */
export const ORNAMENT_CAT_CHANCE = 0.25;

/** Whether the cat comes, from one roll of the effect's random source. */
export function ornamentCatComes(roll: number): boolean {
  return roll < ORNAMENT_CAT_CHANCE;
}

export const CAT_TEMPERS = ['gentle', 'playful', 'wild'] as const;
export type CatTemper = (typeof CAT_TEMPERS)[number];

/** How often each kind of cat means to knock a ball down. The gentle one never does. */
export const BREAK_CHANCE: Record<CatTemper, number> = { gentle: 0, playful: 0.4, wild: 0.7 };

/** When each comes in, and how fast it goes about: its own width in this many ms, more or less. */
const ENTER_AT: Record<CatTemper, number> = { gentle: 1000, playful: 900, wild: 750 };
const PACE: Record<CatTemper, number> = { gentle: 0.003, playful: 0.0046, wild: 0.006 };
const TAIL_MS: Record<CatTemper, number> = { gentle: 640, playful: 420, wild: 300 };

/** The side-on cat is drawn 100 x 60, the sitting one 50 x 64, the startled one 40 x 50. */
const CAT_ASPECT = 0.6;
const SIT = { width: 0.5, aspect: 64 / 50 };
const STARTLED = { width: 0.48, aspect: 50 / 40 };
/** No cat smaller than this: there is not the room for one. */
const MIN_CAT = 56;

const TURN_MS = 70;
const CROUCH_MS = 150;
/** Two quick pats in one leap are this far apart. */
const PAT_GAP = 170;
const LEAP_SQUASH = 1.06;
/** Nose up, in degrees: at the top of a leap, as it grabs a ball, and hanging from one. */
const APEX_TILT = -6;
const GRAB_TILT = -30;
const HANG_TILT = -58;
/** A pat this hard is a smack. */
const SMACK = 24;

export type CatPose = 'side' | 'sit' | 'startled';

export interface OrnamentCatPoint {
  at: number;
  /** The middle of the cat, and the ground (or the air) under its paws. */
  x: number;
  y: number;
  facing: Facing;
  /** Below 1 when it crouches. */
  squash: number;
  /** Degrees; nose up is below 0. */
  tilt: number;
  /** Which drawing shows: side-on, sitting and pleased, or facing us with its fur on end. */
  pose: CatPose;
}

/** A piece of a broken ball: how far it flies to the side and up, how big it is, how it turns and how long it lasts. */
export interface Shard {
  dx: number;
  rise: number;
  size: number;
  turn: number;
  ms: number;
}

export interface OrnamentBreak {
  ornament: number;
  /** When the ball leaves its thread, and when it bursts on the sheet. */
  at: number;
  landAt: number;
  from: Point;
  to: Point;
  turn: number;
  shards: Shard[];
}

export interface OrnamentCatPlan {
  temper: CatTemper;
  /** Its coat: a place in CAT_FACES. */
  paint: number;
  /** The width of the side-on cat. */
  size: number;
  /** How it feels at the end: startled when a ball broke, pleased when none did. */
  mood: 'pleased' | 'startled';
  enterAt: number;
  exitAt: number;
  path: OrnamentCatPoint[];
  /** When it is running, so its legs go. */
  runs: { from: number; to: number }[];
  /** When a front paw hits a ball. */
  bats: number[];
  /** The ball it hangs from and swings on, and from when to when. */
  hold: { ornament: number; from: number; to: number } | null;
  pushes: OrnamentPush[];
  broken: OrnamentBreak | null;
  sounds: SoundCue[];
  voices: VoiceCue[];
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

/**
 * Where a ball is when the cat's raised paw is on its near side, from the middle of the ground under the cat: `ahead`
 * the way the cat faces, and `up`. In the drawing (100 x 60) the batting paw swings up from the shoulder to end under
 * the chin, its sole forward at about 84 across and 34 down: the ball hangs just in front of that, a little lower, clear
 * of the cat's cheek. `tilt` turns the whole cat about its paws.
 */
function pawReach(size: number, radius: number, tilt: number, squash = 1): { ahead: number; up: number } {
  const x = size * 0.34 + radius;
  const y = -(size * 0.26 * squash - radius * 0.25);
  const angle = (tilt * Math.PI) / 180;
  return {
    ahead: x * Math.cos(angle) - y * Math.sin(angle),
    up: -(x * Math.sin(angle) + y * Math.cos(angle)),
  };
}

interface Target {
  index: number;
  ornament: Ornament;
  radius: number;
  /** Where the ball hangs when it is still. */
  ball: Point;
  /** The paw's reach at the top of a leap, and how high the cat must leap for it. */
  reach: { ahead: number; up: number };
  lift: number;
  /** Which ways the cat can face to bat it without leaving the sheet. */
  sides: Facing[];
  rest: { from: number; to: number };
}

/**
 * What the cat does, and when. Returns null when there is no room for a cat, or no ornament it could reach from the
 * sheet: then the ornaments hang in peace.
 */
export function planOrnamentCat(
  ornaments: readonly Ornament[],
  room: CatRoom,
  random: Random,
  duration: number,
): OrnamentCatPlan | null {
  const { view, floor } = room;
  // Sized to the screen, as the ornaments are: three or four balls long.
  const size = Math.min(clamp(view.width * 0.26, 100, 170), floor * 0.3);
  const tall = size * CAT_ASPECT;
  const lo = room.left + size * 0.5;
  const hi = room.right - size * 0.5;
  if (size < MIN_CAT || hi - lo < size) return null;
  /** A leap carries it this far forward on the way up, and as far again on the way down. */
  const step = size * 0.16;

  const targets: Target[] = [];
  for (const [index, ornament] of ornaments.entries()) {
    const radius = ornament.size / 2;
    const ball = ballAt(ornament, 0);
    const reach = pawReach(size, radius, APEX_TILT, LEAP_SQUASH);
    const lift = floor - ball.y - reach.up;
    // Its own sway must not carry it out past the end of the sheet, where the cat cannot follow.
    const sway = Math.abs(ballAt(ornament, ornament.swing).x - ball.x);
    const sides = ([1, -1] as const).filter((way) => {
      const apex = ball.x - way * reach.ahead;
      return apex - sway - step >= lo && apex + sway + step <= hi;
    });
    // A ball that hangs lower than its paw can go is left alone.
    if (lift < 0 || sides.length === 0) continue;
    targets.push({ index, ornament, radius, ball, reach, lift, sides, rest: ornamentRest(ornament, duration) });
  }
  const lowest = [...targets].sort((a, b) => a.lift - b.lift);
  const low = lowest[0];
  if (!low) return null;

  const temper = CAT_TEMPERS[Math.floor(random() * CAT_TEMPERS.length)] ?? 'gentle';
  const paint = Math.floor(random() * CAT_FACES.length) % CAT_FACES.length;
  const door: Facing = random() < 0.5 ? -1 : 1;
  const rough = random() < BREAK_CHANCE[temper];
  // No two cats are quite alike: this one's speed, and the pitch of its voice.
  const pep = 0.9 + random() * 0.25;
  const speed = size * PACE[temper] * pep;
  const quick = temper === 'wild' ? 1.15 : 1;

  const path: OrnamentCatPoint[] = [];
  const runs: OrnamentCatPlan['runs'] = [];
  const bats: number[] = [];
  const pushes: OrnamentPush[] = [];
  const sounds: SoundCue[] = [];
  const voices: VoiceCue[] = [];

  /** One end of the sheet: where the cat stands just inside it, and where it is out of sight beyond it. */
  const end = (way: Facing): { inside: number; out: Point } => {
    const edge = way === 1 ? room.right : room.left;
    const x = edge + way * size;
    // Off the side of the screen where the sheet reaches it; otherwise below the screen, beside the sheet.
    const unseen = way === 1 ? x - size / 2 >= view.width : x + size / 2 <= 0;
    return { inside: clamp(edge - way * size * 0.75, lo, hi), out: { x, y: unseen ? floor : view.height + tall * 1.3 } };
  };

  const came = end(door);
  let now = ENTER_AT[temper];
  let here = came.out.x;
  let facing: Facing = door === -1 ? 1 : -1;

  const put = (at: number, x: number, lift = 0, squash = 1, tilt = 0, pose: CatPose = 'side'): void => {
    // Never before the point before it, by so much as a rounding error: an animation refuses keyframes out of order.
    const time = Math.max(at, path[path.length - 1]?.at ?? at);
    path.push({ at: time, x, y: floor - lift, facing, squash, tilt, pose });
  };
  const leanOf = (target: Target, time: number): number =>
    ornamentLean(
      target.ornament,
      pushes.filter((push) => push.ornament === target.index),
      time,
    );
  const upMs = (lift: number): number => clamp(170 + 13 * Math.sqrt(lift), 190, 430) / quick;

  /** A jump from one place to another, `rise` above the straight line between them at its top. */
  const jump = (from: Point, to: Point, ms: number, rise: number): void => {
    facing = to.x >= from.x ? 1 : -1;
    put(now, from.x, floor - from.y, 0.8);
    for (let part = 1; part < 8; part += 1) {
      const along = part / 8;
      const y = lerp(from.y, to.y, along) - 4 * rise * along * (1 - along);
      put(now + ms * along, lerp(from.x, to.x, along), floor - y, LEAP_SQUASH, lerp(-24, 16, along));
    }
    now += ms;
    here = to.x;
    put(now, here, floor - to.y, 0.82, 8);
  };

  /** How long `goTo` takes from here. A step or two back is taken backwards; further than that, it turns round first. */
  const turnsFor = (to: number): boolean => (to >= here ? 1 : -1) !== facing && Math.abs(to - here) > size * 0.45;
  const timeTo = (to: number, pace = speed, most = 800): number => {
    const spot = clamp(to, lo, hi);
    const far = Math.abs(spot - here);
    if (far < 1) return 0;
    return (turnsFor(spot) ? TURN_MS : 0) + clamp(far / pace, 130, most);
  };
  const goTo = (to: number, pace = speed, most = 800): void => {
    const spot = clamp(to, lo, hi);
    const far = Math.abs(spot - here);
    if (far < 1) return;
    put(now, here);
    if (turnsFor(spot)) {
      facing = spot >= here ? 1 : -1;
      now += TURN_MS;
      put(now, here);
    }
    const ms = clamp(far / pace, 130, most);
    runs.push({ from: now, to: now + ms });
    now += ms;
    here = spot;
    put(now, here);
  };
  const face = (way: Facing): void => {
    if (way === facing) return;
    put(now, here);
    facing = way;
    now += TURN_MS;
    put(now, here);
  };

  /** Which side of a ball the cat bats it from: the side it is on, if it can. */
  const sideOf = (target: Target): Facing => {
    const near: Facing = here <= target.ball.x ? 1 : -1;
    return target.sides.includes(near) ? near : (target.sides[0] ?? near);
  };
  /** The soonest its paw could be on a ball, taking off from `spot`. */
  const soonest = (target: Target, spot: number): number =>
    Math.max(now + timeTo(spot) + TURN_MS + CROUCH_MS + upMs(target.lift), target.rest.from + 120);
  const stillSpot = (target: Target): number => target.ball.x - sideOf(target) * (target.reach.ahead + step);

  /**
   * Gets the cat under a ball, crouched, and off the ground. The ball is swaying, so the moment the paw arrives
   * (`top`) is fixed first, and the cat goes to where the ball will be by then.
   */
  const spring = (target: Target, tilt: number, notBefore = 0) => {
    const way = sideOf(target);
    const reach = pawReach(size, target.radius, tilt, LEAP_SQUASH);
    const up = upMs(target.lift);
    let top = 0;
    let apex = 0;
    let lift = 0;
    let spot = target.ball.x - way * (reach.ahead + step);
    /** Where the cat must be for its paw to be on the ball then, and how far past the end of the sheet that is. */
    const under = (time: number): { x: number; y: number; out: number } => {
      const ball = ballAt(target.ornament, leanOf(target, time));
      const x = ball.x - way * reach.ahead;
      return { x, y: ball.y, out: Math.abs(x - clamp(x, lo + step, hi - step)) };
    };
    for (let pass = 0; pass < 3; pass += 1) {
      const soon = Math.max(soonest(target, spot), notBefore);
      top = soon;
      // A ball it has pushed may swing out past an end of the sheet: the cat waits for it to come back within reach.
      let least = under(soon).out;
      for (let later = soon + 30; least > 0 && later < soon + 1200; later += 30) {
        const out = under(later).out;
        if (out >= least) continue;
        least = out;
        top = later;
      }
      const ball = under(top);
      apex = clamp(ball.x, lo + step, hi - step);
      lift = Math.max(0, floor - ball.y - reach.up);
      spot = apex - way * step;
    }
    goTo(spot);
    face(way);
    top = Math.max(top, now + CROUCH_MS + up);
    const start = top - up;
    put(start - CROUCH_MS, spot);
    put(start - 70, spot, 0, 0.76);
    put(start, spot, 0, 0.8);
    sounds.push({ at: start, sound: 'swish' });
    return { way, top, up, spot, apex, lift };
  };

  /** Up to a ball, and a pat or two at the top of the leap. Returns the last pat. */
  const leapAt = (target: Target, strengths: readonly number[], notBefore = 0): { at: number; way: Facing } => {
    const { way, top, up, spot, apex, lift } = spring(target, APEX_TILT, notBefore);
    const start = top - up;
    for (let part = 1; part < 3; part += 1) {
      const along = part / 3;
      put(start + up * along, lerp(spot, apex, along), lift * (1 - (1 - along) ** 2), LEAP_SQUASH, lerp(APEX_TILT - 20, APEX_TILT, along));
    }
    // Its paw is on the ball at the top of the leap. For a second pat it hangs in the air a moment, after the ball.
    const reach = pawReach(size, target.radius, APEX_TILT, LEAP_SQUASH);
    let last = top;
    let over = apex;
    let high = lift;
    for (const [index, strength] of strengths.entries()) {
      last = top + index * PAT_GAP;
      const ball = ballAt(target.ornament, leanOf(target, last));
      if (index > 0) {
        over = clamp(clamp(ball.x - way * reach.ahead, over - step, over + step), lo + step, hi - step);
        high = Math.max(0, floor - ball.y - reach.up);
      }
      put(last, over, high, LEAP_SQUASH, APEX_TILT);
      bats.push(last);
      pushes.push({ at: last, ornament: target.index, push: way * strength });
      if (strength >= SMACK) voices.push({ at: last, voice: 'smack', rate: 1.1, level: 0.45 });
    }
    // Glass rings when it is patted.
    sounds.push({ at: top, sound: 'jingle' });
    for (let part = 1; part < 3; part += 1) {
      const along = part / 3;
      put(last + up * along, lerp(over, over + way * step, along), high * (1 - along ** 2), LEAP_SQUASH, lerp(APEX_TILT, APEX_TILT + 20, along));
    }
    now = last + up;
    here = over + way * step;
    put(now, here, 0, 0.84, 8);
    now += 110;
    put(now, here);
    return { at: last, way };
  };

  const canHang = (target: Target): boolean =>
    target.ball.y + pawReach(size, target.radius, HANG_TILT, LEAP_SQUASH).up <= floor - size * 0.1;

  /** Up to a ball and onto it: the cat hangs from it for one swing out and back, and lets go as it comes through again. */
  const swingOn = (target: Target, strength: number): NonNullable<OrnamentCatPlan['hold']> => {
    const { way, top, up, spot, apex, lift } = spring(target, GRAB_TILT);
    const start = top - up;
    for (let part = 1; part < 3; part += 1) {
      const along = part / 3;
      put(start + up * along, lerp(spot, apex, along), lift * (1 - (1 - along) ** 2), LEAP_SQUASH, lerp(-26, GRAB_TILT, along));
    }
    pushes.push({ at: top, ornament: target.index, push: way * strength });
    sounds.push({ at: top, sound: 'jingle' });
    const letGo = top + swingMs(target.ornament);
    const parts = Math.ceil((letGo - top) / 50);
    let feet: Point = { x: apex, y: floor - lift };
    let tilt = GRAB_TILT;
    for (let part = 0; part <= parts; part += 1) {
      const time = lerp(top, letGo, part / parts);
      const lean = leanOf(target, time);
      // It hangs nose up under the ball, and swings as the thread does.
      tilt = lerp(GRAB_TILT, HANG_TILT, clamp((time - top) / 160, 0, 1)) - way * lean;
      const ball = ballAt(target.ornament, lean);
      const reach = pawReach(size, target.radius, tilt, LEAP_SQUASH);
      feet = { x: ball.x - way * reach.ahead, y: ball.y + reach.up };
      put(time, feet.x, floor - feet.y, LEAP_SQUASH, tilt);
    }
    // Down the way it was swinging, onto its paws.
    const high = Math.max(0, floor - feet.y);
    const fall = clamp(150 + 13 * Math.sqrt(high), 170, 400);
    const land = clamp(feet.x + way * (size * 0.45 + high * 0.25), lo, hi);
    for (let part = 1; part < 4; part += 1) {
      const along = part / 4;
      put(letGo + fall * along, lerp(feet.x, land, along), high * (1 - along ** 2), LEAP_SQUASH, lerp(tilt, 10, along));
    }
    now = letGo + fall;
    here = land;
    put(now, here, 0, 0.8, 8);
    sounds.push({ at: now, sound: 'thud' });
    now += 120;
    put(now, here);
    return { ornament: target.index, from: top, to: letGo };
  };

  /** A smack knocks a ball off its thread: it flies on the way it was hit, lands on the sheet and bursts. */
  const knock = (target: Target, at: number, way: Facing): OrnamentBreak => {
    const from = ballAt(target.ornament, leanOf(target, at));
    const rest = floor - target.radius * 0.9;
    const drop = Math.max(0, rest - from.y);
    const ms = clamp(170 + 15 * Math.sqrt(drop), 240, 600);
    const far = clamp(size * 0.4 + drop * 0.5, size * 0.5, size * 1.7);
    const to = { x: clamp(from.x + way * far, room.left + target.radius + 4, room.right - target.radius - 4), y: rest };
    const count = 6 + Math.floor(random() * 3);
    const shards = Array.from(
      { length: count },
      (_, index): Shard => ({
        dx: ((index + random()) / count - 0.5) * target.radius * 6 + way * target.radius,
        rise: target.radius * (1.2 + random() * 1.8),
        size: target.radius * (0.4 + random() * 0.4),
        turn: (random() < 0.5 ? -1 : 1) * (140 + random() * 260),
        ms: 620 + random() * 280,
      }),
    );
    // There is no sound of breaking glass: a small burst, and the glass ringing.
    sounds.push({ at: at + ms, sound: 'pop' }, { at: at + ms + 60, sound: 'jingle' });
    return { ornament: target.index, at, landAt: at + ms, from, to, turn: way * (220 + random() * 200), shards };
  };

  // In over the end of the sheet, and onto it.
  const enterAt = now;
  const below = came.out.y - floor;
  sounds.push({ at: now, sound: 'swish' });
  jump(
    came.out,
    { x: came.inside, y: floor },
    clamp(380 + 0.45 * Math.hypot(came.inside - came.out.x, below), 440, 820) / pep,
    size * 0.5 + below * 0.6,
  );
  if (temper !== 'gentle') sounds.push({ at: now, sound: 'thud' });
  if (temper === 'wild') voices.push({ at: enterAt + 120, voice: 'cat', rate: 1.1 + (pep - 0.9), level: 0.4 });
  if (temper === 'gentle') voices.push({ at: enterAt + 120, voice: 'mew', rate: 1 + (pep - 0.9), level: 0.45 });
  now += 110;
  put(now, here);

  /** The last moment for a pat that leaves time to be pleased, or startled, and to go. */
  const lastBy = duration - 2400;
  let hold: OrnamentCatPlan['hold'] = null;
  let broken: OrnamentBreak | null = null;
  if (temper === 'gentle') {
    // The lowest ball: a soft pat, and another as it swings back.
    const first = leapAt(low, [11 + random() * 3]);
    leapAt(low, [12 + random() * 4], first.at + swingMs(low.ornament));
  } else if (temper === 'playful') {
    // The lowest ball and the nearer of its neighbours, by turns, two quick pats to a leap.
    const beside =
      targets
        .filter((target) => target !== low)
        .sort((a, b) => Math.abs(a.ball.x - low.ball.x) - Math.abs(b.ball.x - low.ball.x))
        .slice(0, 2)
        .sort((a, b) => a.lift - b.lift)[0] ?? low;
    const turns = [low, beside, low];
    for (const [index, target] of turns.entries()) {
      const top = soonest(target, stillSpot(target));
      if (index > 0 && top > lastBy) break;
      const next = turns[index + 1];
      const more =
        next !== undefined && top + PAT_GAP + upMs(target.lift) + 360 + CROUCH_MS + upMs(next.lift) <= lastBy;
      if (!more && rough) {
        // Its last one is a smack, and the ball comes down.
        const hit = leapAt(target, [26 + random() * 6]);
        broken = knock(target, hit.at, hit.way);
      } else {
        // A tap to set it going and a proper pat after it.
        leapAt(target, [4 + random() * 2, 9 + random() * 4]);
      }
      if (!more) break;
    }
  } else {
    // Onto a ball that hangs high enough to swing from, if there is one: one near enough to leave time for the smack.
    const high = targets.filter(canHang);
    const near = high.filter((target) => soonest(target, stillSpot(target)) <= lastBy - 2300);
    const hangable = near.length > 0 ? near : high;
    const swung = hangable[Math.floor(random() * hangable.length)] ?? null;
    if (swung) hold = swingOn(swung, 22 + random() * 8);
    else leapAt(low, [6 + random() * 2, 16 + random() * 4]);
    // Then a smack at the nearest other one, which may well come down.
    const other =
      targets
        .filter((target) => target !== swung)
        .sort((a, b) => Math.abs(a.ball.x - here) - Math.abs(b.ball.x - here))[0] ?? low;
    if (soonest(other, stillSpot(other)) <= lastBy) {
      const hit = leapAt(other, [28 + random() * 6]);
      if (rough) broken = knock(other, hit.at, hit.way);
    }
  }

  let way: Facing;
  let pace = speed;
  let most = 800;
  /** The jump off the end of the sheet takes this long. */
  const hopMs = (out: Point, inside: number): number =>
    clamp(340 + 0.4 * Math.hypot(out.x - inside, out.y - floor), 380, 700);
  if (broken) {
    // The crash makes it jump, fur on end; then it bolts, away from the glass.
    now = Math.max(now, broken.landAt + 70);
    put(now, here);
    voices.push({ at: now, voice: 'cat', rate: 1.3 + (pep - 0.9), level: 0.45 });
    put(now + 1, here, 0, 1, 0, 'startled');
    put(now + 150, here, size * 0.5, 1.08, 0, 'startled');
    put(now + 330, here, 0, 0.9, 0, 'startled');
    put(now + 400, here, 0, 1, 0, 'startled');
    now += 401;
    put(now, here);
    way = here >= broken.to.x ? 1 : -1;
    pace = speed * 2.2;
    most = 560;
  } else {
    // Nothing broke: it sits down, looking pleased with itself, and purrs for as long as there is time.
    way = here - lo <= hi - here ? -1 : 1;
    const leaving = end(way);
    const spare = duration - END_MS - timeTo(leaving.inside, pace, most) - hopMs(leaving.out, leaving.inside) - now;
    const stay = clamp(spare - 1, 380, 1600);
    put(now, here);
    voices.push({ at: now + 60, voice: 'purr', rate: 0.9 + (pep - 0.9) * 0.8, level: 0.5 });
    put(now + 1, here, 0, 1, 0, 'sit');
    put(now + stay * 0.5, here, 0, 1.03, 0, 'sit');
    put(now + stay, here, 0, 1, 0, 'sit');
    now += stay + 1;
    put(now, here);
  }

  // Off the nearer end of the sheet. Whatever happened, it is out of sight before the effect ends.
  const gone = end(way);
  const hop = hopMs(gone.out, gone.inside);
  const left = Math.max(300, duration - END_MS - now);
  const hurry = Math.min(1, left / (timeTo(gone.inside, pace, most) + hop));
  goTo(gone.inside, pace / hurry, most * hurry);
  sounds.push({ at: now, sound: 'swish' });
  // A jump, not a blink, however little time is left.
  const off = Math.max(250, Math.min(hop * hurry, duration - END_MS - now));
  jump({ x: here, y: floor }, gone.out, off, size * 0.5 + (gone.out.y - floor) * 0.35);

  return {
    temper,
    paint,
    size,
    mood: broken ? 'startled' : 'pleased',
    enterAt,
    exitAt: now,
    path,
    runs,
    bats,
    hold,
    pushes,
    broken,
    sounds: sounds.sort((a, b) => a.at - b.at),
    voices: voices.sort((a, b) => a.at - b.at),
  };
}

/* ------------------------------------------------------------------ drawing */

/** The sounds a cat run needs: scene effects and the recorded cat. */
export type OrnamentAudio = Pick<AudioEngine, 'playEffect' | 'playVoice'>;

function hangOrnament(layer: HTMLElement, ornament: Ornament, duration: number): HTMLElement {
  const { size, thread, swing } = ornament;
  const hang = fixedBox('ornament', ornament.x, (thread + size) / 2, size, thread + size);
  hang.style.setProperty('--ornament', ornament.color);
  hang.innerHTML = '<span class="ornament-thread"></span><span class="ornament-ball"></span>';
  layer.append(hang);
  const up = `0 ${(-(thread + size) * 1.15).toFixed(1)}px`;
  animate(
    hang,
    [
      { translate: up, easing: 'cubic-bezier(0.3, 1.4, 0.5, 1)' },
      { translate: '0 0', offset: DOWN_BY },
      { translate: '0 0', offset: UP_FROM, easing: 'ease-in' },
      { translate: up },
    ],
    ornament.start,
    duration - ornament.start - END_MS,
  );
  animate(
    hang,
    [{ rotate: `${-swing}deg` }, { rotate: `${swing}deg` }, { rotate: `${-swing}deg` }],
    0,
    ornament.period,
    'ease-in-out',
    4,
  );
  return hang;
}

/**
 * Plays the cat among ornaments that already hang (`hangs`, in the order of `ornaments`). `late` is how long ago the
 * ornaments started: the cat is built once the win sheet is open, and everything of its own starts that much sooner,
 * to keep time with them.
 */
export function playOrnamentCat(
  layer: HTMLElement,
  hangs: readonly HTMLElement[],
  ornaments: readonly Ornament[],
  plan: OrnamentCatPlan,
  duration: number,
  late = 0,
  audio?: OrnamentAudio,
): void {
  const first = plan.enterAt;
  const shift = Math.min(Math.max(0, late), first);
  const span = Math.max(1, plan.exitAt - first);
  const share = (time: number) => clamp((time - first) / span, 0, 1);

  // A pushed ornament swings on top of its own sway: the sway turns it with `rotate`, the pushes with `transform`.
  for (const [index, ornament] of ornaments.entries()) {
    const hang = hangs[index];
    const own = plan.pushes.filter((push) => push.ornament === index);
    if (!hang || own.length === 0) continue;
    const from = Math.min(...own.map((push) => push.at));
    const to = duration - END_MS;
    const steps = Math.max(2, Math.ceil((to - from) / 45));
    const frames: Keyframe[] = [];
    for (let step = 0; step <= steps; step += 1) {
      // By the end it is drawn up out of sight, and hangs straight again.
      const lean = step === steps ? 0 : pushLean(ornament, own, lerp(from, to, step / steps));
      frames.push({ offset: step / steps, transform: `rotate(${(-lean).toFixed(2)}deg)` });
    }
    animate(hang, frames, from - shift, to - from);
  }

  const broken = plan.broken;
  const fallen = broken ? ornaments[broken.ornament] : undefined;
  if (broken && fallen) {
    // The ball leaves its thread, which swings on without it.
    const ball = hangs[broken.ornament]?.querySelector('.ornament-ball');
    if (ball) animate(ball, [{ opacity: 1 }, { opacity: 0 }], broken.at - shift, 1);
    const loose = fixedBox('ornament ornament-loose', broken.from.x, broken.from.y, fallen.size, fallen.size);
    loose.style.setProperty('--ornament', fallen.color);
    loose.innerHTML = '<span class="ornament-ball"></span>';
    layer.append(loose);
    const dx = broken.to.x - broken.from.x;
    const dy = broken.to.y - broken.from.y;
    const fall = (along: number) =>
      `translate(${(dx * along).toFixed(1)}px, ${(dy * along ** 2).toFixed(1)}px) rotate(${(broken.turn * along).toFixed(0)}deg)`;
    const frames: Keyframe[] = [
      { offset: 0, opacity: 0, transform: fall(0) },
      { offset: 0.01, opacity: 1, transform: fall(0) },
    ];
    for (let step = 1; step <= 6; step += 1) {
      frames.push({ offset: 0.01 + (step / 6) * 0.97, opacity: 1, transform: fall(step / 6) });
    }
    frames.push({ offset: 1, opacity: 0, transform: fall(1) });
    animate(loose, frames, broken.at - shift, broken.landAt - broken.at);

    // It bursts where it lands: a few shards fly up and out, fall back and fade.
    const ground = fallen.size * 0.45;
    const place = (x: number, y: number, turn: number) =>
      `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(0)}deg)`;
    for (const shard of broken.shards) {
      const piece = fixedBox('ornament-shard', broken.to.x, broken.to.y, shard.size, shard.size * 1.3);
      piece.style.setProperty('--ornament', fallen.color);
      layer.append(piece);
      const lie = ground - shard.size * 0.5;
      animate(
        piece,
        [
          { opacity: 0, transform: place(0, 0, 0), easing: 'ease-out' },
          { opacity: 1, transform: place(shard.dx * 0.1, -shard.rise * 0.2, shard.turn * 0.1), offset: 0.06, easing: 'ease-out' },
          { opacity: 1, transform: place(shard.dx * 0.6, -shard.rise, shard.turn * 0.55), offset: 0.42, easing: 'ease-in' },
          { opacity: 0.9, transform: place(shard.dx, lie, shard.turn), offset: 0.8 },
          { opacity: 0, transform: place(shard.dx, lie, shard.turn) },
        ],
        broken.landAt - shift,
        shard.ms,
      );
    }
    for (const [index, side] of [-1, 0, 1].entries()) {
      const glint = fixedBox('sleigh-sparkle', broken.to.x + side * fallen.size * 0.7, broken.to.y - fallen.size * 0.3, 12, 12);
      layer.append(glint);
      animate(
        glint,
        [
          { opacity: 0, transform: 'scale(0.3) rotate(0deg)' },
          { opacity: 1, transform: 'scale(1) rotate(45deg)', offset: 0.25 },
          { opacity: 0, transform: 'translateY(-10px) scale(0.4) rotate(120deg)' },
        ],
        broken.landAt - shift + index * 80,
        520,
        'ease-out',
      );
    }
  }

  // The cat: one drawing for each pose it takes, and only the one of the moment shows.
  const drawings: Record<CatPose, { width: number; aspect: number; svg: () => string }> = {
    side: { width: 1, aspect: CAT_ASPECT, svg: () => catSideSvg(plan.paint) },
    sit: { ...SIT, svg: () => catSitSvg(plan.paint, 'happy') },
    startled: { ...STARTLED, svg: () => catRiderSvg(plan.paint) },
  };
  let cat: HTMLElement | null = null;
  for (const pose of ['side', 'sit', 'startled'] as const) {
    if (!plan.path.some((point) => point.pose === pose)) continue;
    const drawing = drawings[pose];
    const width = plan.size * drawing.width;
    const height = width * drawing.aspect;
    const { element } = sceneActor(`ornament-cat is-${pose}`, width, height, drawing.svg());
    layer.append(element);
    animate(
      element,
      plan.path.map((point) => ({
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
  if (!cat) return;

  // Its legs go as it runs, the near front paw does the batting, and both front paws hold on while it swings.
  const legs = [...cat.querySelectorAll('.pet-leg')];
  for (const [index, leg] of legs.entries()) {
    const frames: { time: number; turn: number }[] = [{ time: first, turn: 0 }];
    for (const run of plan.runs) {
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
      for (const bat of plan.bats) {
        frames.push({ time: bat - 110, turn: 0 }, { time: bat, turn: -95 }, { time: bat + 90, turn: 0 });
      }
    }
    if (plan.hold) {
      const { from, to } = plan.hold;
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
    frames.push({ time: plan.exitAt, turn: 0 });
    frames.sort((a, b) => a.time - b.time);
    animate(
      leg,
      frames.map(({ time, turn }) => ({ offset: share(time), rotate: `${turn}deg` })),
      first - shift,
      span,
    );
  }
  // The tail never keeps still: slow on a gentle cat, lashing on a wild one.
  const lash = TAIL_MS[plan.temper];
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

  if (!audio) return;
  // Sounds stop with the scene: nothing plays once the layer has been cleared.
  const actor = cat;
  for (const cue of plan.sounds) {
    window.setTimeout(() => {
      if (actor.isConnected) audio.playEffect(cue.sound);
    }, Math.max(0, cue.at - shift));
  }
  for (const cue of plan.voices) {
    window.setTimeout(() => {
      if (actor.isConnected) audio.playVoice(cue.voice, cue.rate, cue.level);
    }, Math.max(0, cue.at - shift));
  }
}

/**
 * Glass ornaments come down on their threads, swing, and are drawn up again. The cat's roll and all its dice come
 * from `random` at once, so a test that pins the source pins the whole cat; the cat itself is planned and drawn a
 * moment later, when the win sheet it stands on is open.
 */
export function dropOrnaments(
  layer: HTMLElement,
  view: Size,
  random: Random,
  duration: number,
  audio?: OrnamentAudio,
): void {
  const ornaments = planOrnaments(view, random);
  const hangs = ornaments.map((ornament) => hangOrnament(layer, ornament, duration));
  if (!ornamentCatComes(random())) return;
  const dice = mulberry32(Math.floor(random() * 0x100000000));
  const began = performance.now();
  whenSheetOpens(layer, (sheet) => {
    const plan = planOrnamentCat(ornaments, catRoom(view, sheet), dice, duration);
    if (plan) playOrnamentCat(layer, hangs, ornaments, plan, duration, performance.now() - began, audio);
  });
}
