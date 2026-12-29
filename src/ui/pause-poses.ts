/** The two poses of the pause in which the cat grooms itself. */
import { svgNumberFine as n } from '../math';
import { catLookFace } from './cat-looks';
import { mixHex } from './contrast';
import { catArm, catCoat, catHindLeg, catSitSvg, elbowOf, type FaceCoat, type Spot } from './pets';
import { tabbyCollar, tabbyTail } from './tabby-marks';

export type Play = (target: Element | null, frames: Keyframe[], duration: number, delay?: number, iterations?: number) => void;
export interface Pose {
  /** The whole cat, 100 x 60, sitting on the bottom edge. */
  svg(paint: number): string;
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

/* ---------- Scratching: the cat seen from its left side, the face toward us ---------- */

const HEAD: Spot = [34, 21];
/** Where the head turns, low in the neck. */
const NECK: Spot = [35.5, 31];
/** Where the near hind leg turns. Its thigh stays inside the outline of the back, or the cat has a hump. */
const HIP: Spot = [61.5, 45];
/** How far that leg is swung forward from where it stands: when it scratches, and as the cat comes and goes. */
const SWUNG = { up: 154, less: 138 } as const;

const BODY =
  'M28 29C24.6 33 23.6 40 26 45C28 48 33 49 38.8 48.4C42 48.8 47.4 52.6 50 57.7L68 57.7C72.6 57.7 73.2 53 72.2 48' +
  'C70 38 59.4 27.4 47 25.6C40 24.6 32 25.6 28 29Z';
const TAIL = 'M68 55.6C78 57.4 81 48.6 76 42.6';

/** The far hind foot, flat on the ground, a shade darker than the near side. */
function farFoot(coat: FaceCoat): string {
  const stroke = `fill="none" stroke="${coat.line}" stroke-linecap="round"`;
  return (
    catArm(coat, [58.6, 54.9], [45.5, 54.9], { only: 'limb', elbow: [52, 54.9], taper: [2.6, 2.3], far: true }) +
    '<g transform="translate(45.5 54.9) rotate(180)">' +
    `<ellipse rx="4.4" ry="3" fill="${mixHex(coat.muzzle ?? coat.fur, coat.line, 0.22)}"/>` +
    `<path d="M-2.83 -2.3A4.4 3 0 1 1 -2.83 2.3" ${stroke} stroke-width="1.6"/>` +
    `<path d="M3.9 -1L2.2 -1M3.9 1L2.2 1" ${stroke} stroke-width="0.72"/></g>`
  );
}

/**
 * Scratching behind the ear with the near hind foot: the hind leg of the walking cat, hip and all (owner, 2026-12-28), swung forward
 * in one piece, brings its sole to the ear, and the head leans into it. Two bouts of quick strokes with a rest between them.
 */
export const SCRATCH: Pose = {
  svg(paint) {
    const coat = catCoat(paint);
    const { tabby } = coat;
    // A tabby with white has white front legs, as it has when it walks.
    const front: FaceCoat = tabby ? { ...coat, fur: tabby.white } : coat;
    return (
      '<svg viewBox="0 0 100 60" aria-hidden="true" focusable="false">' +
      `<g class="pose-tail" ${origin([68, 55.6])}>` +
      `<path d="${TAIL}" fill="none" stroke="${coat.line}" stroke-width="6.6" stroke-linecap="round"/>` +
      `<path d="${TAIL}" fill="none" stroke="${coat.fur}" stroke-width="4.2" stroke-linecap="round"/>` +
      (tabby ? tabbyTail(TAIL, 4.2, tabby) : '') +
      '</g>' +
      catArm(front, [35, 36], [34.8, 54.7], { far: true, elbow: [34.9, 45.4], taper: [3.1, 2.7] }) +
      farFoot(coat) +
      `<path d="${BODY}" fill="${coat.fur}"/>` +
      (tabby
        ? `<path d="M28 29C24.6 33 23.6 40 26 45C28 48 33 49 38.8 48.4C40.4 44 39.6 37.6 37 33.4C34.6 30.4 31 29 28 29Z" fill="${tabby.white}"/>` +
          `<path d="M52 27.2Q50.4 30.4 51 34M57.4 29.6Q55.4 32.6 55.6 36.6M62.2 33Q60 35.6 59.8 39.6M66.4 37.6Q64 39.4 63.4 42.6M69.8 42.8Q67.8 43.8 66.8 46.2" fill="none" stroke="${tabby.stripe}" stroke-width="1.9" stroke-linecap="round"/>`
        : '') +
      (coat.mark ? `<path d="M53.4 28.6L51.4 34.8M59.8 32.2L57 38M65.6 37.8L62.4 42.6" stroke="${coat.mark}" stroke-width="3" stroke-linecap="round"/>` : '') +
      `<path d="${BODY}" fill="none" stroke="${coat.line}" stroke-width="1.8" stroke-linejoin="round"/>` +
      catArm(front, [31, 35], [30.8, 54.7], { elbow: [31.2, 45], taper: [3.3, 2.7] }) +
      // A bib down the chest, over the top of the foreleg.
      (coat.muzzle && !tabby ? `<path d="M27.6 30.6C25.4 34.4 25.2 40 27 44.4C30.6 42 33.4 36.6 32.6 30.6Z" fill="${coat.muzzle}"/>` : '') +
      `<g class="pose-head" ${origin(NECK)}>` +
      (tabby ? tabbyCollar('M27 29.4C29.6 34.8 39.6 35.2 43.6 28.6', 34.4, 35.9, coat.line, tabby) : '') +
      catLookFace(...HEAD, 12, coat, 'asleep') +
      `<g class="pose-look" opacity="0">${catLookFace(...HEAD, 12, coat, 'happy')}</g>` +
      '</g>' +
      // Over the head, for its paw to come to the ear.
      `<g class="pose-leg" ${origin(HIP)}><g transform="translate(${HIP[0]} ${HIP[1]}) scale(-1.4 1.4) translate(0 -6)">${catHindLeg(coat, 1.3)}</g></g>` +
      '</svg>'
    );
  },
  move(root, play) {
    const total = 4300;
    const [rise, up, fall, down] = [300, 620, 3540, 3880];
    const [bouts, strokes, stroke] = [[660, 2340], 8, 142];
    /** At rest, up by `high`, there and back by `shake` with every stroke, `eased` off between the bouts, and down again. */
    const scratching = (high: number, shake: number, eased: number): Moment<number>[] => {
      const moments: Moment<number>[] = [[0, 0], [rise, 0, SOFT], [up, high, SOFT]];
      bouts.forEach((from, bout) => {
        for (let beat = 0; beat <= strokes * 2; beat += 1) {
          const swing = beat === 0 || beat === strokes * 2 ? 0 : beat % 2 === 1 ? 1 : -1;
          moments.push([from + (beat * stroke) / 2, high + swing * shake, SOFT]);
        }
        if (bout === 0) moments.push([from + strokes * stroke + 150, high + eased, SOFT], [bouts[1]! - 150, high + eased, SOFT]);
      });
      moments.push([fall, high, SOFT], [down, 0], [total, 0]);
      return moments;
    };
    const one = (name: string) => root.querySelector(`.pose-${name}`);
    play(one('leg'), course(total, scratching(SWUNG.up - SWUNG.less, 5, -4), (by) => turn(SWUNG.less + by)), total);
    // The head leans toward the foot and sinks a little; it shivers with the strokes.
    const lean = (by: number): Keyframe => ({ transform: `translate(${n(by * 0.04)}px, ${n(by * 0.1)}px) rotate(${n(by)}deg)` });
    play(one('head'), course(total, scratching(24, 1.1, -4), lean), total);
    play(one('look'), course(total, [[0, 0], [rise + 60, 0], [rise + 200, 1], [fall + 120, 1], [fall + 280, 0], [total, 0]], seen), total);
    play(one('tail'), course(total, [[0, 0], [rise, 0, SOFT], [1500, 5, SOFT], [2300, -2, SOFT], [3300, 5, SOFT], [down, 0], [total, 0]], turn), total);
    return total;
  },
};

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
