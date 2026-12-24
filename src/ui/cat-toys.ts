/**
 * Cat toys, for the new puzzle: a cat runs about the board after a toy, and the tiles go
 * flying.
 *
 * - Mouse: a wind-up mouse zig-zags across the board. It runs down, the cat creeps up and
 *   springs, and it whirrs off from under the paws.
 * - Laser: the same game with a red dot that can never be caught.
 * - Ball: a jingle ball. The cat taps it into the air and bats it across the board, then
 *   tears past it to bat it back.
 *
 * All three are the same chase: the toy stops at four places, left and right by turns, and
 * the cat meets it at each. The planner is pure (stage and random source in, timings out).
 */
import type { SoundCue, VoiceCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import { claimNearest, followPath, pathAt, playKnocks, sceneActor, type PathPoint, type SceneKnock } from './flight';
import { CAT_FACES, catSideSvg, clockworkMouseSvg, jingleBallSvg } from './pets';
import { scaleOf, animate, heldFrames, type SceneStage } from './scenes';
import type { ShuffleVariant } from './variants';

export type ToysVariant = ShuffleVariant<'toys'>;
type Random = () => number;

export const TOYS_MS = 6900;
const FIRST_STOP = 900;
const BETWEEN_STOPS = 1250;
/** How long the toy waits at each stop, and how long it takes to reach the next. */
const WAIT = 750;
const DASH = BETWEEN_STOPS - WAIT;
/** A tile needs this long to fall before the board is swapped. */
const LAST_KNOCK = TOYS_MS - 950;
/** The side-on cat is drawn 100 x 60, the mouse 44 x 26. */
const CAT_ASPECT = 0.6;
const MOUSE_ASPECT = 26 / 44;

export interface ToyCatPoint {
  at: number;
  /** The middle of the cat, and the ground under its paws. */
  x: number;
  y: number;
  facing: 1 | -1;
  /** Below 1 when it crouches. */
  squash: number;
  /** Degrees; nose up is below 0. */
  tilt: number;
}

export interface ToysPlan {
  variant: ToysVariant;
  duration: number;
  toy: { size: number; tint: number; path: PathPoint[] };
  cat: { size: number; paint: number; path: ToyCatPoint[] };
  /** When the cat is running, so its legs go. */
  runs: { from: number; to: number }[];
  /** When a front paw hits the ball. */
  bats: number[];
  knocks: SceneKnock[];
  sounds: SoundCue[];
  voices: VoiceCue[];
}

export function planToysScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: ToysVariant = 'mouse',
): ToysPlan {
  const box = stage.board ?? stage.table;
  const width = box.right - box.left;
  const height = box.bottom - box.top;
  const scale = scaleOf(stage);
  const short = Math.min(width, height);
  const size = Math.min(short * 0.48, clamp(short * 0.32 * scale, 70 * scale, 150 * scale));
  const toySize = size * { mouse: 0.4, laser: 0.2, ball: 0.24 }[variant];
  const ahead: 1 | -1 = random() < 0.5 ? 1 : -1;
  const back: 1 | -1 = ahead === 1 ? -1 : 1;
  const across = (share: number) =>
    ahead === 1 ? lerp(box.left, box.right, share) : lerp(box.right, box.left, share);

  // Four stops, right and left by turns, each in its own band of the board.
  const bands = [0.3, 0.5, 0.7, 0.9];
  const stops = [0.72, 0.28, 0.74, 0.3].map((share) => ({
    x: across(share + (random() - 0.5) * 0.08),
    y: box.top + height * (bands.splice(Math.floor(random() * bands.length), 1)[0] ?? 0.6),
  }));
  const outside = (side: 1 | -1) => (side === 1 ? stage.view.width + size : -size);
  const start = { x: outside(back), y: stops[0]!.y };
  const end = { x: outside(ahead), y: lerp(stops[3]!.y, box.top + height * 0.6, 0.5) };
  const arriveAt = (stop: number) => FIRST_STOP + stop * BETWEEN_STOPS;
  const leaveAt = (stop: number) => arriveAt(stop) + WAIT;

  const path: PathPoint[] = [];
  const cat: ToyCatPoint[] = [];
  const runs: ToysPlan['runs'] = [];
  const bats: number[] = [];
  const knocks: SceneKnock[] = [];
  const sounds: SoundCue[] = [];
  const voices: VoiceCue[] = [];
  const claimed = new Set<number>();
  const tileSize = stage.tiles[0]?.size ?? 40;
  const knock = (at: number, x: number, y: number, fromX: number, reach = 1) => {
    if (at > LAST_KNOCK) return;
    const tile = claimNearest(stage.tiles, claimed, x, y, tileSize * reach);
    if (tile >= 0) knocks.push({ tile, at, fromX });
  };

  /** The toy's dash from one place to the next. */
  let angle = 0;
  const dash = (from: { x: number; y: number }, to: { x: number; y: number }, leave: number, arrive: number) => {
    const steps = 20;
    const swerve = size * 0.22 * (random() < 0.5 ? 1 : -1);
    const spot = (along: number) => {
      const x = lerp(from.x, to.x, along);
      const y = lerp(from.y, to.y, along);
      if (variant === 'mouse') return { x, y: y + Math.sin(along * Math.PI * 2) * swerve };
      if (variant === 'laser') return { x, y: y + Math.sin(along * Math.PI) * swerve };
      // Two bounces, the second one lower.
      return { x, y: y - Math.abs(Math.sin(along * Math.PI * 2)) * size * (along < 0.5 ? 0.7 : 0.35) };
    };
    const roll = ((to.x - from.x) / (toySize * Math.PI)) * 360;
    const rolled = angle;
    for (let step = 0; step <= steps; step += 1) {
      const along = step / steps;
      const { x, y } = spot(along);
      if (variant === 'mouse') {
        const before = spot(along - 0.02);
        const after = spot(along + 0.02);
        const heading = (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI;
        // The short way round from the last heading.
        angle = path.length === 0 ? heading : heading - 360 * Math.round((heading - angle) / 360);
      } else if (variant === 'ball') {
        angle = rolled + roll * along;
      }
      path.push({ at: lerp(leave, arrive, along), x, y, turn: angle });
    }
    if (variant === 'mouse') {
      for (let step = 1; step < steps; step += 2) {
        const at = lerp(leave, arrive, step / steps);
        const { x, y } = pathAt(path, at);
        knock(at, x, y, from.x);
      }
    } else if (variant === 'ball') {
      for (const along of [0.5, 1]) {
        const at = lerp(leave, arrive, along);
        const { x, y } = spot(along);
        for (const side of [-0.6, 0.6]) knock(at, x + side * toySize, y, from.x, 1.6);
        sounds.push({ at, sound: 'jingle' });
      }
    }
  };

  const stand = (at: number, x: number, y: number, facing: 1 | -1, squash = 1, tilt = 0) =>
    cat.push({ at, x, y, facing, squash, tilt });
  /** The cat turns if it must and runs to a place, kicking up tiles on the way. */
  const run = (from: number, to: number, x: number, y: number) => {
    const last = cat[cat.length - 1]!;
    const facing: 1 | -1 = x >= last.x ? 1 : -1;
    const off = facing === last.facing ? from : from + 70;
    stand(from, last.x, last.y, last.facing);
    if (off !== from) stand(off, last.x, last.y, facing);
    runs.push({ from: off, to });
    stand(to, x, y, facing);
    for (let step = 1; step <= 5; step += 1) {
      const along = step / 6;
      knock(lerp(off, to, along), lerp(last.x, x, along), lerp(last.y, y, along) - size * 0.05, last.x);
    }
  };

  dash(start, stops[0]!, 100, arriveAt(0));
  stand(0, start.x - ahead * size * 0.6, stops[0]!.y + size * 0.2, ahead);
  for (const [index, stop] of stops.entries()) {
    const arrive = arriveAt(index);
    const leave = leaveAt(index);
    const next = stops[index + 1] ?? end;
    const came = index % 2 === 0 ? ahead : back;
    const ground = stop.y + (variant === 'ball' ? toySize * 0.5 : size * 0.14);
    const setOff = index === 0 ? 450 : leaveAt(index - 1) + 220;

    if (variant === 'ball') {
      // Past the ball, round, a tap that pops it up, then the big swing.
      const going: 1 | -1 = next.x >= stop.x ? 1 : -1;
      const spotX = stop.x - going * size * 0.42;
      run(setOff, arrive + 180, spotX, ground);
      stand(arrive + 260, spotX, ground, going);
      const tap = leave - 400;
      bats.push(tap, leave);
      stand(leave - 120, spotX, ground, going, 0.9);
      stand(leave + 60, spotX + going * size * 0.08, ground, going, 1, -6);
      stand(leave + 200, spotX, ground, going);
      for (let step = 0; step <= 8; step += 1) {
        const along = step / 8;
        path.push({
          at: lerp(tap, leave - 20, along),
          x: stop.x,
          y: stop.y - Math.sin(along * Math.PI) * size * 0.45,
          turn: angle + going * 180 * along,
        });
      }
      angle += going * 180;
      sounds.push({ at: tap, sound: 'jingle' }, { at: leave - 60, sound: 'swish' }, { at: leave, sound: 'jingle' });
      for (const side of [-1, 0, 1]) knock(leave, stop.x + side * toySize, stop.y, spotX, 1.8);
    } else {
      // Up behind it, down low, a wiggle, and a spring that lands on nothing.
      const backX = stop.x - came * size * 0.85;
      const landX = stop.x - came * size * 0.3;
      const leap = leave - 200;
      const land = leave + 120;
      run(setOff, arrive + 200, backX, ground);
      stand(arrive + 280, backX, ground, came, 0.78);
      stand((arrive + 280 + leap) / 2, backX - came * size * 0.05, ground, came, 0.72);
      stand(leap, backX, ground, came, 0.72);
      stand((leap + land) / 2, (backX + landX) / 2, ground - size * 0.6, came, 1.06, -8);
      stand(land, landX, ground, came, 0.82, 4);
      stand(leave + 200, landX, ground, came);
      sounds.push({ at: leap, sound: 'swish' }, { at: land, sound: 'thud' });
      for (const [dx, dy] of [[-0.3, 0], [0.3, 0], [0, -0.25], [0, 0.2]] as const) {
        knock(land, stop.x + dx * size, stop.y + dy * size, landX, 1.6);
      }
      if (variant === 'laser') {
        // A hand holds the pointer: the dot never quite keeps still.
        for (let step = 1; step <= 10; step += 1) {
          const round = (step / 10) * Math.PI * 4;
          const wobble = size * 0.07 * Math.sin((step / 10) * Math.PI);
          path.push({
            at: lerp(arrive, leave - 40, step / 10),
            x: stop.x + Math.cos(round) * wobble,
            y: stop.y + Math.sin(round) * wobble,
            turn: 0,
          });
        }
      } else {
        // Nearly run down, it shivers, then swings round to its next heading.
        for (let step = 1; step <= 6; step += 1) {
          path.push({ at: arrive + step * 80, x: stop.x, y: stop.y, turn: angle + (step % 2 ? 5 : -5) });
        }
        sounds.push({ at: arrive - 420, sound: 'scuttle' }, { at: leave, sound: 'squeak' });
      }
    }
    dash(stop, next, leave, index === stops.length - 1 ? leave + 800 : leave + DASH);
  }
  run(leaveAt(3) + 220, TOYS_MS - 150, end.x + ahead * size * 0.6, end.y + size * 0.14);
  // It chatters at what runs from it, and trills at a ball.
  voices.push(variant === 'ball' ? { at: 500, voice: 'trill', rate: 1, level: 0.55 } : { at: 500, voice: 'chitter', rate: 1, level: 0.7 });
  if (variant === 'ball') voices.push({ at: arriveAt(2), voice: 'purr', rate: 1, level: 0.5 });

  return {
    variant,
    duration: TOYS_MS,
    toy: { size: toySize, tint: Math.floor(random() * 5), path },
    cat: { size, paint: Math.floor(random() * CAT_FACES.length), path: cat },
    runs,
    bats,
    knocks,
    sounds: sounds.sort((a, b) => a.at - b.at),
    voices,
  };
}

export function playToysScene(
  layer: HTMLElement,
  plan: ToysPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  playKnocks(layer, plan.knocks, stage, cells, taken);

  const span = plan.duration;
  const at = (time: number) => clamp(time / span, 0, 1);
  const { size } = plan.cat;
  const catHeight = size * CAT_ASPECT;
  const cat = sceneActor('toy-cat', size, catHeight, catSideSvg(plan.cat.paint)).element;

  const toySize = plan.toy.size;
  const toyHeight = plan.variant === 'mouse' ? toySize * MOUSE_ASPECT : toySize;
  const drawing = { mouse: clockworkMouseSvg, laser: () => '', ball: jingleBallSvg }[plan.variant];
  const looks = { mouse: 'toy-mouse clockwork-mouse', laser: 'toy-laser', ball: 'toy-ball' }[plan.variant];
  const toy = sceneActor(looks, toySize, toyHeight, drawing(plan.toy.tint)).element;
  // The dot shines on the cat and the ball flies in front of it; the mouse runs under it.
  if (plan.variant === 'mouse') layer.append(toy, cat);
  else layer.append(cat, toy);
  followPath(toy, plan.toy.path, toySize, toyHeight);

  animate(
    cat,
    heldFrames(
      plan.cat.path.map((point) => ({
        offset: at(point.at),
        transform:
          `translate(${(point.x - size / 2).toFixed(1)}px, ${(point.y - catHeight).toFixed(1)}px) ` +
          `scaleX(${point.facing}) rotate(${point.tilt}deg) scaleY(${point.squash})`,
      })),
    ),
    0,
    span,
  );

  const legs = [...cat.querySelectorAll('.pet-leg')];
  for (const [index, leg] of legs.entries()) {
    const frames: { time: number; turn: number }[] = [{ time: 0, turn: 0 }];
    for (const run of plan.runs) {
      frames.push({ time: run.from, turn: 0 });
      let swing = index % 2 === 0 ? 32 : -32;
      for (let time = run.from + 70; time < run.to - 40; time += 85) {
        frames.push({ time, turn: swing });
        swing = -swing;
      }
      frames.push({ time: run.to, turn: 0 });
    }
    // The leading front paw does the batting.
    if (index === legs.length - 1) {
      for (const bat of plan.bats) {
        frames.push({ time: bat - 130, turn: 0 }, { time: bat, turn: -95 }, { time: bat + 120, turn: 0 });
      }
    }
    frames.sort((a, b) => a.time - b.time);
    animate(leg, frames.map(({ time, turn }) => ({ offset: at(time), rotate: `${turn}deg` })), 0, span);
  }
  return taken;
}
