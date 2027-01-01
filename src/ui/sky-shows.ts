/**
 * Win effects in the sky:
 *
 * - Saucer dance: flying saucers waltz in a figure of eight, fly a display in formation, or
 *   toss a cow to each other from beam to beam.
 * - Air show: biplanes loop the loop with coloured smoke, draw a heart, or tow a banner.
 * - Hot-air balloons, for the balloon win effect.
 *
 * The flight paths are pure functions so that they can be tested.
 */
import type { AudioEngine } from '../audio/engine';
import { clamp, lerp } from '../math';
import { COW_SVG, animate, fixedBox, heldFrames, ufoSvg } from './scenes';
import { hotAirSvg } from './critters';
import {
  followPath,
  pathAt,
  samplePath,
  sceneActor,
  smokeTrail,
  type PathPoint,
} from './flight';
import { planEngines } from './plane-engine';
import { flicker, flyPlane, loopPath } from './sky-scenes';
import type { Size } from './sweep';
import type { WinVariant } from './variants';

const GLOW = ['#7dffb0', '#ff7ad1', '#7ad7ff', '#ffe27a', '#c79bff'] as const;

export const DANCE_MS = 7200;

/** Eases in from off screen, dances, and eases out again at the top. */
function danceIn(
  dance: (angle: number) => { x: number; y: number },
  start: { x: number; y: number },
  end: { x: number; y: number },
  turns: number,
  duration: number,
): PathPoint[] {
  const smooth = (value: number) => value * value * (3 - 2 * value);
  const curve = (along: number) => {
    const place = dance(along * turns * Math.PI * 2);
    const entered = smooth(clamp(along / 0.16, 0, 1));
    const leaving = smooth(clamp((along - 0.86) / 0.14, 0, 1));
    const x = lerp(start.x, place.x, entered);
    const y = lerp(start.y, place.y, entered);
    return { x: lerp(x, end.x, leaving), y: lerp(y, end.y, leaving) };
  };
  return samplePath(
    (along) => {
      const here = curve(along);
      const next = curve(Math.min(1, along + 0.01));
      return { ...here, turn: clamp((next.x - here.x) * 0.9, -20, 20) };
    },
    0,
    duration,
    56,
  );
}

/** The saucers' flight paths for each dance. */
export function planSaucerDance(
  variant: WinVariant<'saucers'>,
  view: Size,
): { size: number; paths: PathPoint[][] } {
  const middle = { x: view.width / 2, y: view.height * 0.34 };
  const formation = variant === 'formation';
  const size = clamp(view.width * (formation ? 0.15 : 0.19), 62, formation ? 120 : 150);
  const wide = Math.min(view.width * 0.36, 420);
  const high = Math.min(view.height * 0.2, 190);
  const paths: PathPoint[][] = [];
  if (variant === 'cow-toss') {
    for (let index = 0; index < 3; index += 1) {
      const x = middle.x + (index - 1) * wide;
      const y = view.height * (index === 1 ? 0.12 : 0.2);
      const from = { x: index === 0 ? -size : index === 2 ? view.width + size : x, y: -size };
      paths.push(
        danceIn(
          (angle) => ({ x: x + Math.sin(angle + index) * size * 0.12, y: y + Math.cos(angle * 2 + index) * size * 0.09 }),
          from,
          { x: x + (index - 1) * view.width * 0.6, y: -size * 1.5 },
          3,
          DANCE_MS,
        ),
      );
    }
    return { size, paths };
  }
  const count = formation ? 5 : 4;
  for (let index = 0; index < count; index += 1) {
    const fromLeft = index % 2 === 0;
    const start = { x: fromLeft ? -size : view.width + size, y: view.height * (0.1 + index * 0.08) };
    const end = { x: view.width * ((index + 0.5) / count), y: -size * 1.5 };
    if (formation) {
      // A V of five that swings round a wide ring together, keeping its places.
      const rank = Math.abs(index - 2);
      const place = { x: (index - 2) * size * 1.02, y: rank * size * 0.52 };
      paths.push(
        danceIn(
          (angle) => ({
            x: middle.x + place.x * (0.92 + 0.08 * Math.cos(angle * 2)) + Math.sin(angle) * wide * 0.3,
            y: middle.y + place.y * Math.cos(angle) - Math.cos(angle) * high * 0.5,
          }),
          { x: place.x < 0 ? -size : place.x > 0 ? view.width + size : middle.x, y: -size },
          end,
          2.25,
          DANCE_MS,
        ),
      );
    } else {
      // A figure of eight with the saucers spaced evenly round it, weaving past each other.
      const phase = (index / count) * Math.PI * 2;
      paths.push(
        danceIn(
          (angle) => ({
            x: middle.x + Math.sin(angle + phase) * wide,
            y: middle.y + Math.sin((angle + phase) * 2) * high,
          }),
          start,
          end,
          2.5,
          DANCE_MS,
        ),
      );
    }
  }
  return { size, paths };
}

const TOSSES = [0, 1, 2, 1, 0] as const;

export function playSaucerDance(
  layer: HTMLElement,
  audio: AudioEngine,
  variant: WinVariant<'saucers'>,
  view: Size,
): void {
  const { size, paths } = planSaucerDance(variant, view);
  const height = size * 0.47;
  for (const [index, path] of paths.entries()) {
    const glow = GLOW[index % GLOW.length] ?? GLOW[0];
    if (variant !== 'cow-toss') {
      smokeTrail(layer, path, DANCE_MS * 0.08, DANCE_MS * 0.95, glow, size * 0.14, 75, 1000);
    }
  }
  if (variant === 'cow-toss') tossCow(layer, audio, paths, size, view);
  for (const path of paths) {
    const { element, frame } = sceneActor('dance-ufo', size, height, ufoSvg(Math.floor(Math.random() * 7)));
    layer.append(element);
    followPath(element, path, size, height);
    animate(
      frame,
      [{ translate: '0 -2px' }, { translate: '0 3px', offset: 0.5 }, { translate: '0 -2px' }],
      0,
      600,
      'ease-in-out',
      Math.ceil(DANCE_MS / 600),
    );
  }
  window.setTimeout(() => audio.playEffect('hum'), 40);
  window.setTimeout(() => audio.playEffect('theremin'), 500);
}

/** The cow goes from saucer to saucer and back, hanging in each one's beam for a moment. */
function tossCow(
  layer: HTMLElement,
  audio: AudioEngine,
  paths: readonly PathPoint[][],
  size: number,
  view: Size,
): void {
  const width = size * 0.56;
  const height = width * 0.69;
  const hang = size * 1.05;
  const first = DANCE_MS * 0.16;
  const hold = 560;
  const flight = 540;
  const frames: Keyframe[] = [];
  const at = (time: number) => clamp(time / DANCE_MS, 0, 1);
  const put = (time: number, x: number, y: number, turn: number, scale = 1, opacity = 1) =>
    frames.push({
      offset: at(time),
      opacity,
      transform: `translate(${(x - width / 2).toFixed(1)}px, ${(y - height / 2).toFixed(1)}px) rotate(${turn.toFixed(0)}deg) scale(${scale})`,
    });
  const held = (toss: number, time: number) => {
    const spot = pathAt(paths[TOSSES[toss] ?? 0] ?? [], time);
    return { x: spot.x, y: spot.y + hang };
  };
  const start = held(0, first);
  put(0, start.x, view.height + height, 0);
  put(first - 700, start.x, view.height + height, 0);
  // It moos as the first beam pulls it up, and at each toss.
  window.setTimeout(() => audio.playVoice('cow', 0.95, 0.5), first - 700);
  let turn = 0;
  for (let toss = 0; toss < TOSSES.length; toss += 1) {
    const arrive = first + toss * (hold + flight);
    const leave = arrive + hold;
    for (const time of [arrive, (arrive + leave) / 2, leave]) {
      const spot = held(toss, time);
      put(time, spot.x, spot.y, turn);
    }
    // The beam of whoever has the cow.
    const spot = held(toss, (arrive + leave) / 2);
    const beam = fixedBox('ufo-beam', spot.x, spot.y - hang / 2 + height * 0.7, size * 0.9, hang + height);
    layer.append(beam);
    animate(
      beam,
      [{ opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { opacity: 0.9, offset: 0.8 }, { opacity: 0 }],
      arrive - 140,
      hold + 280,
    );
    window.setTimeout(() => audio.playEffect('beam'), arrive - 100);
    const next = toss + 1;
    if (next < TOSSES.length) {
      const to = held(next, leave + flight);
      for (const along of [0.25, 0.5, 0.75]) {
        put(
          leave + flight * along,
          lerp(spot.x, to.x, along),
          lerp(spot.y, to.y, along) - Math.sin(along * Math.PI) * size * 0.8,
          turn + 360 * along * Math.sign(to.x - spot.x),
        );
      }
      turn += 360 * Math.sign(to.x - spot.x);
      const rate = 1 + toss * 0.07;
      window.setTimeout(() => audio.playVoice('cow', rate, 0.5), leave);
    } else {
      const ship = pathAt(paths[0] ?? [], leave + 500);
      put(leave + 500, ship.x, ship.y, turn - 40, 0.2, 0);
    }
  }
  const cow = document.createElement('div');
  cow.className = 'scene-actor dance-cow';
  cow.style.width = `${width.toFixed(1)}px`;
  cow.style.height = `${height.toFixed(1)}px`;
  cow.innerHTML = COW_SVG;
  layer.append(cow);
  animate(cow, heldFrames(frames), 0, DANCE_MS);
}

/* --------------------------------------------------------------- air show */

const SMOKES = ['#ff6b6b', '#ffd166', '#4dabf7', '#69db7c'] as const;

/** One side of a heart, from the notch at the top round to the point at the bottom. */
export function heartSide(along: number, side: 1 | -1): { x: number; y: number } {
  const t = along * Math.PI;
  return {
    x: (side * 16 * Math.sin(t) ** 3) / 16,
    y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16,
  };
}

/** When the smoke of the heart starts and stops, and when its planes are gone. */
const HEART_FROM = 1300;
const HEART_TO = 4700;
const HEART_END = 6000;

/**
 * One plane's whole flight in the heart: up to the notch, round its side, through the point
 * and away. It is one line flown at an even speed while it draws, so the plane never stops
 * or jumps; it only comes in and leaves faster, without a step in its speed.
 */
export function heartFlight(view: Size, size: number, side: 1 | -1): PathPoint[] {
  type Spot = { x: number; y: number };
  const reach = Math.min(view.width * 0.36, view.height * 0.26, 260);
  const place = (along: number): Spot => {
    const point = heartSide(along, side);
    return { x: view.width / 2 + point.x * reach, y: view.height * 0.36 + point.y * reach };
  };
  const line = (steps: number, spot: (along: number) => Spot) =>
    Array.from({ length: steps + 1 }, (_, step) => spot(step / steps));
  const notch = place(0);
  const climb = line(60, (along) => ({
    x: notch.x + side * size * 0.2 * (1 - along) ** 2,
    y: lerp(view.height + size, notch.y, along),
  }));
  // The curve slows and straightens in its last bit: cross the middle in a straight line instead.
  const leaveAt = 0.89;
  const round = line(400, (along) => place(along * leaveAt));
  const last = round[round.length - 1]!;
  const before = round[round.length - 2]!;
  const slope = (last.y - before.y) / (last.x - before.x);
  const point = { x: notch.x, y: last.y + (notch.x - last.x) * slope };
  round.push(point);
  const end = { x: notch.x - side * view.width * 0.35, y: view.height + size };
  const bendY = lerp(point.y, end.y, 0.45);
  const bend = { x: point.x + (bendY - point.y) / slope, y: bendY };
  const away = line(60, (along) => ({
    x: lerp(lerp(point.x, bend.x, along), lerp(bend.x, end.x, along), along),
    y: lerp(lerp(point.y, bend.y, along), lerp(bend.y, end.y, along), along),
  }));

  const route = [...climb, ...round.slice(1), ...away.slice(1)];
  const gone = [0];
  for (let index = 1; index < route.length; index += 1) {
    const [from, to] = [route[index - 1]!, route[index]!];
    gone.push(gone[index - 1]! + Math.hypot(to.x - from.x, to.y - from.y));
  }
  const notchAt = gone[climb.length - 1]!;
  const pointAt = gone[climb.length + round.length - 2]!;
  const total = gone[gone.length - 1]!;
  const speed = (pointAt - notchAt) / (HEART_TO - HEART_FROM);
  /** Distance covered `time` ms away from the heart, starting at the heart's own speed. */
  const outside = (time: number, span: number, length: number) =>
    speed * time + (length - speed * span) * (time / span) ** 2;
  const distanceAt = (time: number) => {
    if (time < HEART_FROM) return notchAt - outside(HEART_FROM - time, HEART_FROM, notchAt);
    if (time <= HEART_TO) return notchAt + speed * (time - HEART_FROM);
    return pointAt + outside(time - HEART_TO, HEART_END - HEART_TO, total - pointAt);
  };
  return samplePath(
    (along) => {
      const distance = clamp(distanceAt(along * HEART_END), 0, total);
      const next = Math.max(1, gone.findIndex((each) => each >= distance));
      const [from, to] = [route[next - 1]!, route[next]!];
      const part = (distance - gone[next - 1]!) / Math.max(0.001, gone[next]! - gone[next - 1]!);
      return { x: lerp(from.x, to.x, part), y: lerp(from.y, to.y, part) };
    },
    0,
    HEART_END,
    200,
    side,
  );
}

export function playAirShow(
  layer: HTMLElement,
  audio: AudioEngine,
  variant: WinVariant<'airshow'>,
  view: Size,
): void {
  const size = clamp(view.width * 0.24, 84, 170);
  const firstPaint = Math.floor(Math.random() * 4);
  const planes: { path: PathPoint[]; paint: number; facing: 1 | -1; banner: string }[] = [];
  if (variant === 'banner') {
    const path = loopPath(-size, view.width + size * 3, view.height * 0.2, 0, 0, 0, 7000, view.height * 0.03);
    planes.push({ path, paint: firstPaint, facing: 1, banner: 'Solved!' });
    const escort = loopPath(view.width + size, -size, view.height * 0.5, Math.min(view.height * 0.13, view.width * 0.2), 0.5, 1600, 5600);
    smokeTrail(layer, escort, 1900, 5500, SMOKES[2], size * 0.16, 28, 2000);
    planes.push({ path: escort, paint: firstPaint + 1, facing: -1, banner: '' });
  } else if (variant === 'heart') {
    for (const side of [1, -1] as const) {
      const path = heartFlight(view, size, side);
      smokeTrail(layer, path, HEART_FROM, HEART_TO, side === 1 ? '#ff5d8f' : '#ff8fab', size * 0.2, 34, 4200);
      planes.push({ path, paint: firstPaint + (side === 1 ? 0 : 1), facing: side, banner: '' });
    }
  } else {
    const radius = Math.min(view.height * 0.11, view.width * 0.17);
    for (let index = 0; index < 3; index += 1) {
      const facing: 1 | -1 = index % 2 === 0 ? 1 : -1;
      const from = facing === 1 ? -size : view.width + size;
      const to = facing === 1 ? view.width + size : -size;
      const enterAt = index * 900;
      const path = loopPath(from, to, view.height * (0.28 + index * 0.16), radius, 0.36 + index * 0.1, enterAt, enterAt + 4200);
      smokeTrail(layer, path, enterAt + 200, enterAt + 4100, SMOKES[index] ?? SMOKES[0], size * 0.17, 26, 2300);
      planes.push({ path, paint: firstPaint + index, facing, banner: '' });
    }
  }
  for (const plane of planes) flyPlane(layer, { ...plane, width: size, smokeFrom: null });
  const first = layer.firstElementChild;
  for (const engine of planEngines(planes, view.width)) {
    window.setTimeout(() => {
      // Not if the show has been taken away, or another one has taken its place.
      if (first?.isConnected) audio.playEngine(engine);
    }, engine.at);
  }
}

/* ------------------------------------------------------- hot-air balloons */

/** A few hot-air balloons go up past the board, big ones near and small ones far away. */
export function playHotAirWin(layer: HTMLElement, audio: AudioEngine, view: Size): void {
  const count = 7;
  const base = clamp(view.width * 0.2, 70, 150);
  const firstPaint = Math.floor(Math.random() * 6);
  for (let index = 0; index < count; index += 1) {
    const near = index / (count - 1);
    const width = base * (0.5 + near * 0.8);
    const height = width * 1.5;
    const lane = ((((index * 3) % count) + 0.5) / count) * view.width;
    const enterAt = Math.random() * 1100;
    const phase = Math.random() * Math.PI * 2;
    const path = samplePath(
      (along) => ({
        x: lane + Math.sin(along * Math.PI * 2 + phase) * width * 0.3,
        y: lerp(view.height + height * 0.6, -height * 0.7, along),
        turn: Math.cos(along * Math.PI * 2 + phase) * 5,
      }),
      enterAt,
      enterAt + 7200 - near * 2400,
      16,
    );
    const { element, frame } = sceneActor('hot-air', width, height, hotAirSvg(firstPaint + index, index));
    layer.append(element);
    followPath(element, path, width, height);
    flicker(frame, 8000);
  }
  for (const at of [300, 1700, 3100]) window.setTimeout(() => audio.playEffect('burner'), at);
}
