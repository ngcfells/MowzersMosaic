/** The pose of the pause in which the cat washes its face, and what the poses share. */
import { svgNumberFine as n } from '../math';
import { catArm, catCoat, catSitSvg, elbowOf, type FaceCoat, type Spot } from './pets';

export type Play = (target: Element | null, frames: Keyframe[], duration: number, delay?: number, iterations?: number) => void;
export interface Pose {
  /** The whole cat, 100 x 60, sitting on the bottom edge. */
  svg(paint: number | FaceCoat): string;
  /** Moves the parts in `root`. Gives back how long it takes, in ms. */
  move(root: HTMLElement, play: Play): number;
}

/* ---------- Moves ---------- */

/** One moment of a part: when (ms), what, and how it eases on to the next. */
export type Moment<Value> = readonly [at: number, value: Value, easing?: string];

export const SOFT = 'ease-in-out';

/** Keyframes over `total` ms from moments in order, the first at 0 and the last at `total`. */
export const course = <Value>(total: number, moments: readonly Moment<Value>[], frame: (value: Value) => Keyframe): Keyframe[] =>
  moments.map(([at, value, easing]) => ({ ...frame(value), offset: at / total, ...(easing ? { easing } : {}) }));

export const turn = (by: number): Keyframe => ({ rotate: `${n(by)}deg` });
export const seen = (opacity: number): Keyframe => ({ opacity });
export const origin = ([x, y]: Spot): string => `style="transform-origin:${n(x)}px ${n(y)}px"`;

/* ---------- Washing: the cat that sits and looks at us ---------- */

/**
 * The foreleg on our right washes our right side of the face: a cat's paw does not come round to the other side (owner, 2026-12-28).
 * As a kitten does it on film: the paw stays low, and the head bows deep and rolls along it. The way of the paw: from the mouth, out,
 * up behind the ear that has come down to it, then in over the eye and the nose, a little past them, and back to the mouth.
 */
const ROUND: readonly (readonly [place: Spot, steps: number])[] = [
  [[27.6, 31.4], 3],
  [[37, 31.6], 4],
  [[43.6, 25], 2],
  [[42, 20.6], 3],
  [[36.4, 23.4], 4],
  [[27, 28], 2],
  [[23.4, 31.4], 2],
];
const SHOULDER: Spot = [33.6, 35.6];
const [UPPER, FORE] = [8, 13];

/** Every step of that way. The arm is drawn anew for each, as nothing else keeps it whole while it bends. */
const PLACES: readonly Spot[] = ROUND.flatMap(([from, steps], index) => {
  const [to] = ROUND[(index + 1) % ROUND.length]!;
  return Array.from({ length: steps }, (_, step): Spot => [from[0] + ((to[0] - from[0]) * step) / steps, from[1] + ((to[1] - from[1]) * step) / steps]);
});

/**
 * The arm with its paw at `place`: the upper half goes behind the chin, the rest over the face. Each is a line of the outline's color
 * with a narrower one of fur on it, so no line crosses the inside of the elbow.
 */
function washingArm(coat: FaceCoat, place: Spot): { upper: string; fore: string } {
  const elbow = elbowOf(SHOULDER, place, UPPER, FORE);
  const way = (from: Spot, to: Spot) => `d="M${n(from[0])} ${n(from[1])}L${n(to[0])} ${n(to[1])}" fill="none"`;
  const half: Spot = [(SHOULDER[0] + elbow[0]) / 2, (SHOULDER[1] + elbow[1]) / 2];
  const edge = `stroke="${coat.line}" stroke-width="7.8"`;
  const fur = `stroke="${coat.fur}" stroke-width="4.8"`;
  return {
    upper: `<path ${way(SHOULDER, elbow)} ${edge}/><path ${way(SHOULDER, elbow)} ${fur}/>`,
    fore:
      `<path ${way(elbow, place)} ${edge} stroke-linecap="round"/><path ${way(elbow, place)} ${fur} stroke-linecap="round"/><path ${way(half, elbow)} ${fur}/>` +
      catArm(coat, SHOULDER, place, { only: 'paw', elbow }),
  };
}

export const WASH: Pose = {
  svg(paint) {
    const coat = catCoat(paint);
    const arms = PLACES.map((place) => washingArm(coat, place));
    const each = (half: 'upper' | 'fore') =>
      `<g class="pose-arms">${arms.map((arm, index) => `<g class="pose-${half}"${index === 0 ? '' : ' opacity="0"'}>${arm[half]}</g>`).join('')}</g>`;
    const cat = catSitSvg(paint, 'happy', 'up', { front: 'left', under: each('upper') })
      .replace('class="pet-cat-face"', `class="pet-cat-face" ${origin([25, 31])}`)
      .replace(
        /<\/svg>$/,
        `<g class="pose-tongue" ${origin([25, 26])} opacity="0"><path d="M23.4 26 C23.2 30.4 27.4 30.4 27.2 26 Z" fill="#ef8f9b" stroke="#a84f5b" stroke-width="0.7"/></g>` +
          `${each('fore')}</svg>`,
      );
    // As large as the cat that licks its paw, and in the same place.
    return `<div style="position:absolute;bottom:0;left:24%;width:46%;aspect-ratio:50/64">${cat}</div>`;
  },
  move(root, play) {
    const [lick, round] = [430, 960];
    const arm: Moment<number>[] = [[0, 0]];
    const bob: Moment<number>[] = [[0, 0]];
    const tongue: Moment<number>[] = [[0, 0]];
    /** How far the head is over and down, and how far it leans. */
    type Bow = readonly [over: number, down: number, lean: number];
    const [upright, licking, bowed, wiped]: Bow[] = [[0, 0, 0], [0.4, 1, 4], [3.4, 7.4, 27], [1.6, 5, 13]];
    const head: Moment<Bow>[] = [[0, upright!]];
    let now = 340;
    const licks = (times: number) => {
      head.push([now, upright!, SOFT]);
      for (let time = 0; time < times; time += 1) {
        bob.push([now, 1.2, SOFT], [now + lick / 2, -1.2, SOFT]);
        tongue.push([now, 0, SOFT], [now + lick * 0.35, 1], [now + lick * 0.6, 1, SOFT], [now + lick * 0.92, 0]);
        head.push([now + lick / 2, licking!, SOFT], [now + lick - 1, upright!, SOFT]);
        now += lick;
      }
      bob.push([now, 0]);
    };
    const wipe = () => {
      for (let step = 1; step <= PLACES.length; step += 1) arm.push([now + (step * round) / PLACES.length, step % PLACES.length]);
      head.push([now + round * 0.36, bowed!, SOFT], [now + round * 0.5, bowed!, SOFT], [now + round * 0.78, wiped!, SOFT], [now + round - 1, upright!, SOFT]);
      now += round;
    };
    licks(2);
    for (let time = 0; time < 3; time += 1) {
      wipe();
      licks(time === 1 ? 2 : 1);
    }
    const total = now + 480;
    for (const moments of [bob, tongue]) moments.push([total, 0]);
    head.push([total, upright!]);

    const until = [...arm.slice(1).map(([at]) => at), total];
    PLACES.forEach((_, index) => {
      const moments: Moment<number>[] = [[0, index === 0 ? 1 : 0]];
      arm.forEach(([from, which], at) => {
        if (which !== index) return;
        if (from > 0) moments.push([from, 0], [from, 1]);
        if (until[at]! < total) moments.push([until[at]!, 1], [until[at]!, 0]);
      });
      moments.push([total, index === 0 ? 1 : 0]);
      for (const half of ['upper', 'fore']) play(root.querySelectorAll(`.pose-${half}`)[index] ?? null, course(total, moments, seen), total);
    });
    for (const arms of root.querySelectorAll('.pose-arms')) play(arms, course(total, bob, (y) => ({ transform: `translateY(${n(y)}px)` })), total);
    play(root.querySelector('.pose-tongue'), course(total, tongue, (long) => ({ opacity: long > 0 ? 1 : 0, transform: `scaleY(${n(Math.max(long, 0.12))})` })), total);
    play(root.querySelector('.pet-cat-face'), course(total, head, ([over, down, by]) => ({ transform: `translate(${n(over)}px, ${n(down)}px) rotate(${n(by)}deg)` })), total);
    return total;
  },
};
