/**
 * The sheet cat's visits to the year-round wins (sheet-cat.ts has the cat itself). About one win in four it jumps up
 * onto the win sheet:
 *
 * - Rising balloons: it leaps at them as they go by and pats them, so that they wobble on their way up. A rough cat
 *   gets its claws into one, which pops into scraps of rubber: the bang makes it jump, fur on end, and it bolts.
 * - Fireworks: it sits down to watch, and lays its ears flat at every burst. A nervous one has had enough after a
 *   bang or two and bolts; the others sit it out and purr when it is over.
 * - Confetti and streamers: it swats pieces out of the air as they fall past, and each one it hits flies off
 *   sideways, spinning.
 *
 * The effects themselves are drawn with CSS animations, so each planner is given the numbers its effect was built
 * from, and works out from them where a balloon or a piece of paper is at a moment (balloonAt, confettiShift). Time
 * runs from the moment the win sheet opens, which is when those animations start.
 *
 * The planners are pure (those numbers, the room and a random source in, a path and timings out) so they can be
 * tested. The cat stands on the win sheet and is sized to the screen, as the effects are. Reduced motion never gets
 * here: the app skips the win effects.
 */
import { mulberry32 } from '../game/random';
import { clamp, lerp } from '../math';
import { easeInOut, flyShards, type Shard } from './ornaments';
import { animate, whenSheetOpens } from './scenes';
import {
  END_MS,
  ENTER_AT,
  SHEET_CAT_CHANCE,
  catAct,
  catComes,
  catGround,
  catRoom,
  catWalk,
  pickCat,
  playSheetCat,
  readCatPin,
  type CatAudio,
  type CatMark,
  type CatPin,
  type CatPose,
  type CatRoom,
  type CatTemper,
  type CatWalk,
  type Facing,
  type Point,
  type SheetCatAct,
} from './sheet-cat';
import type { Size } from './sweep';

type Random = () => number;

/** The last pat or swat leaves this long to be pleased, or startled, and to go. */
const ENDING_MS = 2400;

/**
 * Whether a cat comes to this win: about one in four. It takes two numbers from the effect's own random source, and
 * they must differ: a source held at one value, as a test holds Math.random to pin a variant, never brings a cat.
 * Returns the cat's own dice, seeded from the first number, or null when no cat comes. A `pin` settles it by hand.
 */
export function catDice(random: Random, pin?: CatPin | null): Random | null {
  const first = random();
  const second = random();
  const comes = catComes(first !== second && second < SHEET_CAT_CHANCE, pin);
  return comes ? mulberry32(Math.floor(first * 0x100000000)) : null;
}

/**
 * Invites the cat to a win effect that has just been built on `layer`. When it comes, `come` is called once the win
 * sheet it will stand on is open, with the room there, the cat's dice and its pin: plan it and play it there. The
 * pin is the one on the page (window.mowzerCat), when there is one.
 */
export function inviteCat(
  layer: HTMLElement,
  view: Size,
  random: Random,
  come: (room: CatRoom, dice: Random, pin: CatPin | null) => void,
  pin: CatPin | null = readCatPin(),
): void {
  const dice = catDice(random, pin);
  if (!dice) return;
  whenSheetOpens(layer, (sheet) => come(catRoom(view, sheet), dice, pin));
}

/** A CSS cubic-bezier(x1, y1, x2, y2) timing function. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (progress: number) => number {
  return (progress) => {
    const wanted = clamp(progress, 0, 1);
    let low = 0;
    let high = 1;
    for (let pass = 0; pass < 24; pass += 1) {
      const middle = (low + high) / 2;
      const x = 3 * (1 - middle) ** 2 * middle * x1 + 3 * (1 - middle) * middle ** 2 * x2 + middle ** 3;
      if (x < wanted) low = middle;
      else high = middle;
    }
    const along = (low + high) / 2;
    return 3 * (1 - along) ** 2 * along * y1 + 3 * (1 - along) * along ** 2 * y2 + along ** 3;
  };
}

/** Pats or swats at whatever marks come within reach, up to `wanted` of them, each mark once. */
function batMarks(
  walk: CatWalk,
  marks: readonly CatMark[],
  wanted: number,
  most: number,
  lastBy: number,
  each: (mark: number, at: number, way: Facing, point: Point, turn: number) => boolean,
): void {
  const used = new Set<number>();
  for (let turn = 0; turn < wanted; turn += 1) {
    const next = walk.chance(marks, most, (mark) => used.has(mark));
    const mark = next ? marks[next.mark] : undefined;
    if (!next || !mark || next.at > lastBy) return;
    used.add(next.mark);
    const at = walk.bat(next.point, mark.radius, next.at, next.way);
    if (!each(next.mark, at, next.way, next.point, turn)) return;
  }
}

/* ------------------------------------------------------------------ balloons */

/** A rising balloon, as the balloons win builds it (`.balloon` and `balloon-rise` in effects.css). Times in ms. */
export interface RisingBalloon {
  /** The left edge of its box as it starts, and how far across it is. The box starts just under the view. */
  left: number;
  size: number;
  delay: number;
  duration: number;
  /** How far it rises, and how far it drifts sideways on the way. */
  rise: number;
  drift: number;
}

/** The curve a balloon rises on. */
const BALLOON_EASE = cubicBezier(0.3, 0, 0.62, 1);

/** The middle of a balloon's skin at a moment. The skin is the top of its box, as wide as the box. */
export function balloonAt(balloon: RisingBalloon, view: Size, time: number): Point {
  const along = BALLOON_EASE((time - balloon.delay) / balloon.duration);
  return {
    x: balloon.left + balloon.size / 2 + balloon.drift * along,
    y: view.height - balloon.rise * along + balloon.size * 0.516,
  };
}

/** It has seen the balloons, and comes quickly: they do not wait. */
const BALLOON_ENTER_AT: Record<CatTemper, number> = { gentle: 420, playful: 320, wild: 240 };
const BALLOON_PATS: Record<CatTemper, number> = { gentle: 2, playful: 3, wild: 2 };
/** How far a patted balloon is knocked aside, against its own width. */
const PAT_PUSH: Record<CatTemper, number> = { gentle: 0.35, playful: 0.5, wild: 0.8 };
/** A patted balloon wobbles for this long, each swing this long. */
export const WOBBLE_MS = 1500;
const WOBBLE_SWING_MS = 640;

export interface BalloonPat {
  balloon: number;
  at: number;
  /** How far it is knocked aside, in px; to the right is above 0. */
  push: number;
}

export interface BalloonPop {
  balloon: number;
  at: number;
  /** The middle of the balloon as it pops. */
  where: Point;
  scraps: Shard[];
}

export interface BalloonCatPlan extends SheetCatAct {
  /** How long the visit lasts: the cat is out of sight by then. */
  duration: number;
  pats: BalloonPat[];
  popped: BalloonPop | null;
}

/** How far a patted balloon is from its own path, `since` ms after the pat. */
export function wobbleAt(push: number, since: number): number {
  if (since <= 0 || since >= WOBBLE_MS) return 0;
  // Out the way it was hit, back through, and still again by the end.
  return push * Math.exp(-since / 520) * Math.sin((since / WOBBLE_SWING_MS) * Math.PI) * (1 - since / WOBBLE_MS);
}

/**
 * The cat among rising balloons. Null when there is no room for it on the sheet, or no balloon comes within its
 * reach in time: then the balloons rise in peace.
 */
export function planBalloonCat(
  balloons: readonly RisingBalloon[],
  room: CatRoom,
  random: Random,
  pin?: CatPin | null,
): BalloonCatPlan | null {
  const ground = catGround(room);
  if (!ground || balloons.length === 0) return null;
  const who = pickCat(random, pin);
  const { temper } = who;
  const walk = catWalk(room, ground, who);
  const duration = clamp(Math.max(...balloons.map((balloon) => balloon.delay + balloon.duration)) + 1400, 5200, 7000);
  const endBy = duration - END_MS;
  const enterAt = walk.enter(BALLOON_ENTER_AT[temper]);

  // A balloon can be patted once it is well in sight, and until it starts to fade.
  const marks = balloons.map(
    (balloon): CatMark => ({
      radius: balloon.size / 2,
      at: (time) => balloonAt(balloon, room.view, time),
      from: balloon.delay + balloon.duration * 0.1,
      to: balloon.delay + balloon.duration * 0.8,
    }),
  );
  // A wild cat goes for the first one with its claws out; a playful one pops its second by accident.
  const popOn = who.rough ? (temper === 'wild' ? 0 : 1) : -1;
  const pats: BalloonPat[] = [];
  let popped: BalloonPop | null = null;
  batMarks(walk, marks, BALLOON_PATS[temper], ground.size * 2, duration - ENDING_MS, (index, at, way, point, turn) => {
    const balloon = balloons[index]!;
    if (turn !== popOn) {
      pats.push({ balloon: index, at, push: way * balloon.size * PAT_PUSH[temper] * (0.85 + random() * 0.3) });
      // Rubber squeaks under a paw.
      walk.sounds.push({ at, sound: 'squeak' });
      return true;
    }
    const radius = balloon.size / 2;
    const count = 6 + Math.floor(random() * 3);
    const scraps = Array.from(
      { length: count },
      (_, scrap): Shard => ({
        dx: ((scrap + random()) / count - 0.5) * radius * 5 + way * radius,
        rise: radius * (0.5 + random() * 1.1),
        size: clamp(radius * (0.3 + random() * 0.3), 6, 22),
        turn: (random() < 0.5 ? -1 : 1) * (160 + random() * 300),
        ms: 560 + random() * 260,
      }),
    );
    popped = { balloon: index, at, where: point, scraps };
    walk.sounds.push({ at, sound: 'pop' });
    return false;
  });
  if (pats.length === 0 && !popped) return null;

  // The bang catches it in the air: it comes down with its fur on end, and bolts away from where the balloon was.
  // When nothing popped it sits down, pleased with itself, and purrs.
  const burst = popped as BalloonPop | null;
  if (burst) walk.leave(walk.shock(burst.at, burst.where.x), endBy, true);
  else walk.leave(walk.settle(endBy), endBy);
  return { ...catAct(walk, enterAt, burst ? 'startled' : 'pleased'), duration, pats, popped: burst };
}

/** Plays the cat among the balloons (`elements`, in the order of the plan's balloons). Call it as the sheet opens. */
export function playBalloonCat(
  layer: HTMLElement,
  elements: readonly HTMLElement[],
  plan: BalloonCatPlan,
  room: CatRoom,
  audio?: CatAudio,
): void {
  // A patted balloon wobbles on its way up: its rise is `translate`, so the wobble can be its `transform`.
  for (const pat of plan.pats) {
    const element = elements[pat.balloon];
    if (!element) continue;
    const frames: Keyframe[] = [];
    const steps = Math.ceil(WOBBLE_MS / 50);
    for (let step = 0; step <= steps; step += 1) {
      const aside = wobbleAt(pat.push, (step / steps) * WOBBLE_MS);
      frames.push({ offset: step / steps, transform: `translateX(${aside.toFixed(1)}px) rotate(${(aside * 0.25).toFixed(1)}deg)` });
    }
    animate(element, frames, pat.at, WOBBLE_MS);
  }
  const popped = plan.popped;
  const burst = popped ? elements[popped.balloon] : undefined;
  if (popped && burst) {
    // Gone at a stroke, and a few scraps of rubber fly, fall to the sheet and fade.
    animate(burst, [{ opacity: 0 }, { opacity: 0 }], popped.at, 1, 'linear', 1, 'forwards');
    const color = burst.style.getPropertyValue('--balloon') || 'var(--accent)';
    const scraps = flyShards(layer, 'balloon-scrap', '--balloon', color, popped.where, popped.scraps, room.floor - popped.where.y, popped.at);
    const lasts = Math.max(...popped.scraps.map((scrap) => scrap.ms));
    window.setTimeout(() => {
      for (const scrap of scraps) scrap.remove();
    }, popped.at + lasts + 100);
  }
  playSheetCat(layer, plan, 0, audio);
}

/* ------------------------------------------------------------------ fireworks */

/** A burst of the fireworks win: when it opens, and where across the view. */
export interface FireworkBurst {
  at: number;
  x: number;
}

/** The fireworks visit lasts this long. */
export const FIREWORK_CAT_MS = 6200;
/** It is on the sheet early: the first rocket is up in under a second. */
const FIREWORK_ENTER_AT = 160;
/** Its ears stay flat this long after a bang. */
export const FLAT_MS = 620;
/** Bangs closer together than this are one to the cat. */
const BANG_GAP = 150;
/** Once its ears are up again they are up for this long at the least. */
const EARS_UP_MS = 120;

export interface FireworkCatPlan extends SheetCatAct {
  duration: number;
  /** The bangs it hears from the sheet, in order. */
  bangs: number[];
  /** From when to when its ears are flat. */
  flinches: { from: number; to: number }[];
  /** The bang that sends it off, when one does. */
  boltAt: number | null;
}

/**
 * The cat at the fireworks. Null when there is no room for it on the sheet, or the bursts are over before it could
 * sit down.
 */
export function planFireworkCat(
  bursts: readonly FireworkBurst[],
  room: CatRoom,
  random: Random,
  pin?: CatPin | null,
): FireworkCatPlan | null {
  const ground = catGround(room);
  if (!ground) return null;
  const who = pickCat(random, pin);
  const walk = catWalk(room, ground, who);
  const duration = FIREWORK_CAT_MS;
  const endBy = duration - END_MS;
  const enterAt = walk.enter(FIREWORK_ENTER_AT);
  const here = walk.here;

  // The bangs it is on the sheet for, that leave it the time to go afterwards.
  const heard: FireworkBurst[] = [];
  for (const burst of [...bursts].sort((a, b) => a.at - b.at)) {
    const last = heard[heard.length - 1];
    if (burst.at < walk.now + 80 || burst.at > duration - ENDING_MS) continue;
    if (last && burst.at - last.at < BANG_GAP) continue;
    heard.push(burst);
  }
  if (heard.length === 0) return null;
  // A nervous cat has had enough at the second bang, or the third.
  const boltOn = who.rough ? Math.min(heard.length - 1, 1 + Math.floor(random() * 2)) : -1;

  let pose: CatPose = 'watch';
  const flat = (): boolean => pose === 'flat';
  /** Sits as it is until `until`. A change of pose takes a millisecond, so that no drawing fades into another. */
  const sit = (until: number, squash = 1): void => {
    walk.put(until, here, 0, squash, 0, pose);
    walk.now = Math.max(walk.now, until);
  };
  const change = (to: CatPose, squash = 1): void => {
    pose = to;
    walk.now += 1;
    walk.put(walk.now, here, 0, squash, 0, pose);
  };

  // It sits down facing us, to watch.
  walk.put(walk.now, here);
  change('watch');
  const flinches: FireworkCatPlan['flinches'] = [];
  let boltAt: number | null = null;
  let way: Facing | null = null;
  for (const [index, burst] of heard.entries()) {
    if (index === boltOn) {
      // Too much: up it goes, fur on end, and away from the bang.
      sit(burst.at + 29, flat() ? 0.95 : 1);
      boltAt = burst.at;
      const open = flinches[flinches.length - 1];
      if (open && flat()) open.to = burst.at;
      way = walk.startle(burst.at + 30, burst.x);
      break;
    }
    // Ears flat and a flinch at the bang; they come up again a while after the last one.
    if (!flat()) {
      sit(burst.at - 1);
      change('flat', 0.84);
      flinches.push({ from: burst.at, to: burst.at + FLAT_MS });
    } else {
      sit(burst.at - 1, 0.95);
      walk.put(burst.at, here, 0, 0.84, 0, 'flat');
      walk.now = burst.at;
      flinches[flinches.length - 1]!.to = burst.at + FLAT_MS;
    }
    sit(burst.at + 110, 0.93);
    const next = heard[index + 1];
    // Ears that came up for a moment between two bangs would only flicker: they stay down for the next one.
    if (next && next.at <= burst.at + FLAT_MS + EARS_UP_MS) continue;
    sit(burst.at + FLAT_MS, 0.95);
    change('watch');
  }

  if (way === null) {
    // It sat it out. A look round when it is quiet again, and it is pleased with itself.
    sit(walk.now + 420);
    walk.now += 1;
    way = walk.settle(endBy);
  }
  walk.leave(way, endBy, boltAt !== null);
  const last = boltAt ?? Infinity;
  return {
    ...catAct(walk, enterAt, boltAt === null ? 'pleased' : 'startled'),
    duration,
    bangs: heard.map((burst) => burst.at).filter((at) => at <= last),
    flinches,
    boltAt,
  };
}

/* ------------------------------------------------------------------ confetti */

/**
 * A falling piece of confetti or a streamer, as the confetti win builds it (`.confetti-piece`, `confetti-fall` and
 * `confetti-sway` in effects.css). Times in ms.
 */
export interface FallingPiece {
  /** Its box before it starts to fall: the left and top edges, and its size. */
  left: number;
  top: number;
  width: number;
  height: number;
  delay: number;
  duration: number;
  /** How far it falls, and how far it drifts sideways on the way. */
  fall: number;
  drift: number;
  /** It sways this far either way, and one sway across takes this long. */
  sway: number;
  swayMs: number;
  /** A long curly ribbon: the cat goes for its lower end. */
  streamer: boolean;
}

/** How far a piece is from where it started, at a moment: its fall and drift, and apart from them its sway. */
export function confettiShift(piece: FallingPiece, time: number): Point & { sway: number } {
  const since = time - piece.delay;
  const along = clamp(since / piece.duration, 0, 1);
  // The sway goes across and back, eased both ways, for as long as the piece falls.
  const turns = Math.max(0, since) / piece.swayMs;
  const turn = Math.floor(turns);
  const eased = easeInOut(turns - turn);
  return {
    x: piece.drift * along,
    y: piece.fall * along,
    sway: lerp(-piece.sway, piece.sway, turn % 2 === 0 ? eased : 1 - eased),
  };
}

/** The point of a piece the cat goes for, at a moment. */
export function confettiAt(piece: FallingPiece, time: number): Point {
  const shift = confettiShift(piece, time);
  return {
    x: piece.left + piece.width / 2 + shift.x + shift.sway,
    y: piece.top + piece.height * (piece.streamer ? 0.85 : 0.5) + shift.y,
  };
}

/** The confetti visit lasts this long. */
export const CONFETTI_CAT_MS = 7400;
const CONFETTI_SWATS: Record<CatTemper, number> = { gentle: 2, playful: 3, wild: 3 };

export interface ConfettiSwat {
  piece: number;
  at: number;
  /** How far the piece had fallen and drifted by then: it flies on from there. */
  from: Point;
  /** How far it flies, across and down, how far it spins in degrees, and for how long. */
  fly: Point;
  spin: number;
  ms: number;
}

export interface ConfettiCatPlan extends SheetCatAct {
  duration: number;
  swats: ConfettiSwat[];
}

/**
 * The cat among falling confetti or streamers. Null when there is no room for it on the sheet, or no piece comes
 * within its reach in time.
 */
export function planConfettiCat(
  pieces: readonly FallingPiece[],
  room: CatRoom,
  random: Random,
  pin?: CatPin | null,
): ConfettiCatPlan | null {
  const ground = catGround(room);
  if (!ground || pieces.length === 0) return null;
  const who = pickCat(random, pin);
  const { temper } = who;
  const { size } = ground;
  const walk = catWalk(room, ground, who);
  const duration = CONFETTI_CAT_MS;
  const endBy = duration - END_MS;
  const enterAt = walk.enter(ENTER_AT[temper]);

  // A piece can be swatted while it is plain to see: not as it fades in, nor as it fades out.
  const marks = pieces.map(
    (piece): CatMark => ({
      radius: piece.streamer ? 10 : Math.max(piece.width, piece.height) / 2,
      at: (time) => confettiAt(piece, time),
      from: piece.delay + piece.duration * 0.06,
      to: piece.delay + piece.duration * 0.82,
    }),
  );
  const hard = temper === 'wild' ? 1.5 : temper === 'playful' ? 1.1 : 0.8;
  const swats: ConfettiSwat[] = [];
  batMarks(walk, marks, CONFETTI_SWATS[temper], size * 1.6, duration - ENDING_MS, (index, at, way) => {
    const shift = confettiShift(pieces[index]!, at);
    swats.push({
      piece: index,
      at,
      from: { x: shift.x, y: shift.y },
      fly: { x: way * size * hard * (0.8 + random() * 0.5), y: size * (0.3 + random() * 0.5) },
      spin: way * (280 + random() * 420),
      ms: 520 + random() * 240,
    });
    // A wild cat does not pat: it smacks.
    if (temper === 'wild') walk.voices.push({ at, voice: 'smack', rate: 1.15, level: 0.35 });
    return true;
  });
  if (swats.length === 0) return null;

  walk.leave(walk.settle(endBy), endBy);
  return { ...catAct(walk, enterAt, 'pleased'), duration, swats };
}

/** Plays the cat among the confetti (`elements`, in the order of the plan's pieces). Call it as the sheet opens. */
export function playConfettiCat(
  layer: HTMLElement,
  elements: readonly HTMLElement[],
  plan: ConfettiCatPlan,
  audio?: CatAudio,
): void {
  for (const swat of plan.swats) {
    const element = elements[swat.piece];
    if (!element) continue;
    // From the swat on, the piece's fall is this flight: up and away from the paw, spinning, and gone. Its own sway
    // goes on underneath, which is its `transform`.
    const at = (across: number, down: number) =>
      `${(swat.from.x + swat.fly.x * across).toFixed(1)}px ${(swat.from.y + down).toFixed(1)}px`;
    animate(
      element,
      [
        { translate: at(0, 0), rotate: '0deg', opacity: 0.95, easing: 'ease-out' },
        { translate: at(0.62, -plan.size * 0.22), rotate: `${(swat.spin * 0.5).toFixed(0)}deg`, opacity: 0.95, offset: 0.4, easing: 'ease-in' },
        { translate: at(1, swat.fly.y), rotate: `${swat.spin.toFixed(0)}deg`, opacity: 0 },
      ],
      swat.at,
      swat.ms,
      'linear',
      1,
      'forwards',
    );
  }
  playSheetCat(layer, plan, 0, audio);
}
