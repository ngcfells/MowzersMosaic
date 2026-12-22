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
 * The cat itself (who it is, the sheet it stands on, how it comes, ends and is drawn) is the one
 * of sheet-cat.ts, which other wins share; what it does with the ornaments is here.
 *
 * The planners are pure (the view and a random source in, timings out) so they can be tested.
 * Reduced motion never gets here: the app skips the win effects.
 */
import { mulberry32 } from '../game/random';
import { clamp, lerp } from '../math';
import { animate, fixedBox, whenSheetOpens } from './scenes';
import {
  APEX_TILT,
  BREAK_CHANCE,
  CAT_TEMPERS,
  CROUCH_MS,
  END_MS,
  ENTER_AT,
  LEAP_SQUASH,
  TURN_MS,
  catGround,
  catRoom,
  catWalk,
  pawReach,
  pickCat,
  playSheetCat,
  catComes,
  readCatPin,
  type CatAudio,
  type CatPin,
  type CatPoint,
  type CatPose,
  type CatRoom,
  type CatTemper,
  type Facing,
  type Point,
  type SheetCatAct,
} from './sheet-cat';
import type { Size } from './sweep';

export { BREAK_CHANCE, CAT_TEMPERS, catRoom };
export type { CatPose, CatRoom, CatTemper };

type Random = () => number;

export const ORNAMENT_COLORS = ['#d23a3a', '#2e8b57', '#e9b23d', '#3b6fd1', '#b04a9a'] as const;

/** An ornament is down after this share of its time on screen, and starts back up after this one. */
const DOWN_BY = 0.2;
const UP_FROM = 0.84;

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

/** Two quick pats in one leap are this far apart. */
const PAT_GAP = 170;
/** Nose up, in degrees: as it grabs a ball, and hanging from one. */
const GRAB_TILT = -30;
const HANG_TILT = -58;
/** A pat this hard is a smack. */
const SMACK = 24;

export type OrnamentCatPoint = CatPoint;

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

/** What the cat does on the sheet (see SheetCatAct), and what that does to the ornaments. */
export interface OrnamentCatPlan extends SheetCatAct {
  /** The ball it hangs from and swings on, and from when to when. */
  hold: { ornament: number; from: number; to: number } | null;
  pushes: OrnamentPush[];
  broken: OrnamentBreak | null;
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
 * sheet: then the ornaments hang in peace. `pin` fixes the cat by hand (see CatPin).
 */
export function planOrnamentCat(
  ornaments: readonly Ornament[],
  room: CatRoom,
  random: Random,
  duration: number,
  pin?: CatPin | null,
): OrnamentCatPlan | null {
  const { floor } = room;
  // Sized to the screen, as the ornaments are: three or four balls long.
  const ground = catGround(room);
  if (!ground) return null;
  const { size, lo, hi, step } = ground;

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

  const who = pickCat(random, pin);
  const { temper, rough } = who;
  const walk = catWalk(room, ground, who);
  const { put, goTo, face, timeTo, upMs, sounds, voices, bats } = walk;
  const pushes: OrnamentPush[] = [];

  const leanOf = (target: Target, time: number): number =>
    ornamentLean(
      target.ornament,
      pushes.filter((push) => push.ornament === target.index),
      time,
    );

  /** Which side of a ball the cat bats it from: the side it is on, if it can. */
  const sideOf = (target: Target): Facing => {
    const near: Facing = walk.here <= target.ball.x ? 1 : -1;
    return target.sides.includes(near) ? near : (target.sides[0] ?? near);
  };
  /** The soonest its paw could be on a ball, taking off from `spot`. */
  const soonest = (target: Target, spot: number): number =>
    Math.max(walk.now + timeTo(spot) + TURN_MS + CROUCH_MS + upMs(target.lift), target.rest.from + 120);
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
    top = Math.max(top, walk.now + CROUCH_MS + up);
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
    walk.now = last + up;
    walk.here = over + way * step;
    put(walk.now, walk.here, 0, 0.84, 8);
    walk.now += 110;
    put(walk.now, walk.here);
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
    walk.now = letGo + fall;
    walk.here = land;
    put(walk.now, walk.here, 0, 0.8, 8);
    sounds.push({ at: walk.now, sound: 'thud' });
    walk.now += 120;
    put(walk.now, walk.here);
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
  const enterAt = walk.enter(ENTER_AT[temper]);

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
        .sort((a, b) => Math.abs(a.ball.x - walk.here) - Math.abs(b.ball.x - walk.here))[0] ?? low;
    if (soonest(other, stillSpot(other)) <= lastBy) {
      const hit = leapAt(other, [28 + random() * 6]);
      if (rough) broken = knock(other, hit.at, hit.way);
    }
  }

  // The crash makes it jump, fur on end; then it bolts, away from the glass. When nothing broke it sits down, looking
  // pleased with itself, and purrs for as long as there is time. Either way it is out of sight before the effect ends.
  const endBy = duration - END_MS;
  if (broken) walk.leave(walk.startle(broken.landAt + 70, broken.to.x), endBy, true);
  else walk.leave(walk.settle(endBy), endBy);

  return {
    temper,
    paint: who.paint,
    size,
    mood: broken ? 'startled' : 'pleased',
    enterAt,
    exitAt: walk.now,
    path: walk.path,
    runs: walk.runs,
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
export type OrnamentAudio = CatAudio;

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
  const shift = Math.min(Math.max(0, late), plan.enterAt);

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
    flyShards(layer, 'ornament-shard', '--ornament', fallen.color, broken.to, broken.shards, fallen.size * 0.45, broken.landAt - shift);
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

  // The cat: its legs go as it runs, the near front paw does the batting, and both front paws hold on while it swings.
  playSheetCat(layer, plan, late, audio, 'sheet-cat ornament-cat');
}

/**
 * A burst of pieces from one place: they fly up and out, fall back to `ground` below it, and fade. Each is a box of
 * `className` coloured through the custom property `tint`. Returns them, for whoever wants to take them away.
 */
export function flyShards(
  layer: HTMLElement,
  className: string,
  tint: string,
  color: string,
  from: Point,
  shards: readonly Shard[],
  ground: number,
  at: number,
): HTMLElement[] {
  const place = (x: number, y: number, turn: number) =>
    `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(0)}deg)`;
  return shards.map((shard) => {
    const piece = fixedBox(className, from.x, from.y, shard.size, shard.size * 1.3);
    piece.style.setProperty(tint, color);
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
      at,
      shard.ms,
    );
    return piece;
  });
}

/**
 * Glass ornaments come down on their threads, swing, and are drawn up again. The cat's roll and all its dice come
 * from `random` at once, so a test that pins the source pins the whole cat; the cat itself is planned and drawn a
 * moment later, when the win sheet it stands on is open. A `pin` (window.mowzerCat) settles the cat by hand.
 */
export function dropOrnaments(
  layer: HTMLElement,
  view: Size,
  random: Random,
  duration: number,
  audio?: OrnamentAudio,
  pin: CatPin | null = readCatPin(),
): void {
  const ornaments = planOrnaments(view, random);
  const hangs = ornaments.map((ornament) => hangOrnament(layer, ornament, duration));
  if (!catComes(ornamentCatComes(random()), pin)) return;
  const dice = mulberry32(Math.floor(random() * 0x100000000));
  const began = performance.now();
  whenSheetOpens(layer, (sheet) => {
    const plan = planOrnamentCat(ornaments, catRoom(view, sheet), dice, duration, pin);
    if (plan) playOrnamentCat(layer, hangs, ornaments, plan, duration, performance.now() - began, audio);
  });
}
