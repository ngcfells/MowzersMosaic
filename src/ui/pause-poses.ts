/** The two poses of the pause in which the cat grooms itself. */
import { svgNumberFine as n } from '../math';
import { catLookFace, type CatLook } from './cat-looks';
import { mixHex } from './contrast';
import { armTurns, catArm, catCoat, type FaceCoat, type Spot } from './pets';
import { tabbyCollar, tabbyTail } from './tabby-marks';

export type Play = (target: Element | null, frames: Keyframe[], duration: number, delay?: number, iterations?: number) => void;
export interface Pose {
  /** The whole cat, 100 x 60, standing or sitting on the bottom edge. */
  svg(paint: number): string;
  /** Moves the parts in `root`. Gives back how long it takes, in ms. */
  move(root: HTMLElement, play: Play): number;
}

/* ---------- Places and angles ---------- */

const DEGREES = 180 / Math.PI;
const turnOf = (from: Spot, to: Spot): number => Math.atan2(to[1] - from[1], to[0] - from[0]) * DEGREES;
const far = (from: Spot, to: Spot): number => Math.hypot(to[0] - from[0], to[1] - from[1]);
const middle = (a: Spot, b: Spot): Spot => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const moved = (from: Spot, way: Spot, by: number): Spot => [from[0] + way[0] * by, from[1] + way[1] * by];
const spot = ([x, y]: Spot): string => `${n(x)} ${n(y)}`;
/** The same angle, as the turn that is nearest to `last`: a limb never goes the long way round between two moments. */
const near = (angle: number, last: number): number => angle + 360 * Math.round((last - angle) / 360);
/** `place` turned about `about` by so many degrees, clockwise as we see it. */
function turned(place: Spot, about: Spot, by: number): Spot {
  const [x, y] = [place[0] - about[0], place[1] - about[1]];
  const [cos, sin] = [Math.cos(by / DEGREES), Math.sin(by / DEGREES)];
  return [about[0] + x * cos - y * sin, about[1] + x * sin + y * cos];
}
const origin = (about: Spot): string => `style="transform-origin:${n(about[0])}px ${n(about[1])}px"`;

/* ---------- The cat of both poses: sitting, seen from its left side, the face toward us ---------- */

const HEAD: Spot = [34, 21];
/** Where the head turns, low in the neck. */
const NECK: Spot = [35.5, 31];

/** The near foreleg as it stands. Both halves keep their length when it washes. */
const ARM = { shoulder: [31, 35], elbow: [31.8, 44.6], paw: [30.8, 54.7] } as const satisfies Record<string, Spot>;

/**
 * The near hind leg is drawn as it sits: the knee in front, the hock under the haunch, the foot flat on the ground. `UP` is where
 * its joints are when it scratches, and the turns below take it there: the thigh about the hip, the shin about the knee, the foot
 * about the hock.
 */
const HIP: Spot = [63, 49.6];
const LIFT = 33;
const UP = { knee: [52, 42.6], hock: [58.4, 32.2], paw: [50.6, 21.6] } as const satisfies Record<string, Spot>;
const KNEE = turned(UP.knee, HIP, -LIFT);
/** The middle line of the foot as it lies on the ground. */
const SOLE = 54.9;
const HOCK: Spot = [KNEE[0] + Math.sqrt(far(UP.knee, UP.hock) ** 2 - (SOLE - KNEE[1]) ** 2), SOLE];
const TOES: Spot = [HOCK[0] - far(UP.hock, UP.paw), SOLE];
const SHIN_TURN = near(turnOf(UP.knee, UP.hock) - turnOf(KNEE, HOCK) - LIFT, -90);
const FOOT_TURN = near(turnOf(UP.hock, UP.paw) - turnOf(HOCK, TOES) - LIFT - SHIN_TURN, 90);

const BODY =
  'M28 29C24.6 33 23.6 40 26 45C28 48 33 49 38.8 48.4C42 48.8 47.4 52.6 50 57.7L68 57.7C72.6 57.7 73.2 53 72.2 48' +
  'C70 38 59.4 27.4 47 25.6C40 24.6 32 25.6 28 29Z';
const TAIL = 'M68 55.6C78 57.4 81 48.6 76 42.6';

/** One straight half of a limb, without a paw: `wide` is half its width at each end. `dim` is for a leg on the far side. */
const half = (coat: FaceCoat, from: Spot, to: Spot, wide: readonly [number, number], dim = false): string =>
  catArm(coat, from, to, { only: 'limb', elbow: middle(from, to), taper: wide, far: dim });

/** The round of a joint, under the two halves that meet there, so that the bend has no gap. */
const joint = (coat: FaceCoat, at: Spot, wide: number): string =>
  `<circle cx="${n(at[0])}" cy="${n(at[1])}" r="${wide}" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.6"/>`;

/** A hind paw at the end of a foot that comes from `hock`: longer and flatter than a front paw, and open where the foot comes in. */
function hindPaw(coat: FaceCoat, hock: Spot, at: Spot, dim = false): string {
  const [long, across, heel] = [4.4, 3, 2.3];
  const back = n(-long * Math.sqrt(1 - (heel / across) ** 2));
  const sock = coat.muzzle ?? coat.fur;
  const stroke = `fill="none" stroke="${coat.line}" stroke-linecap="round"`;
  return (
    `<g transform="translate(${spot(at)}) rotate(${n(turnOf(hock, at))})">` +
    `<ellipse rx="${long}" ry="${across}" fill="${dim ? mixHex(sock, coat.line, 0.22) : sock}"/>` +
    `<path d="M${back} ${-heel}A${long} ${across} 0 1 1 ${back} ${heel}" ${stroke} stroke-width="1.6"/>` +
    `<path d="M3.9 -1L2.2 -1M3.9 1L2.2 1" ${stroke} stroke-width="0.72"/></g>`
  );
}

/**
 * The thigh in profile, as path text: round at the hip and narrower at the knee. Its round at the hip lies inside the rump and has
 * no line, so the thigh grows out of the body however far it is lifted.
 */
const THIGH = (() => {
  const [big, small] = [7.2, 4.2];
  const long = far(HIP, KNEE);
  const way: Spot = [(KNEE[0] - HIP[0]) / long, (KNEE[1] - HIP[1]) / long];
  const lean = (big - small) / long;
  const wide = Math.sqrt(1 - lean * lean);
  // Outward where a straight edge touches both rounds: over the top (1) and underneath (-1).
  const out = (side: 1 | -1): Spot => [way[0] * lean - side * way[1] * wide, way[1] * lean + side * way[0] * wide];
  const [top, under] = [out(1), out(-1)];
  const [top0, top1, under1, under0] = [moved(HIP, top, big), moved(KNEE, top, small), moved(KNEE, under, small), moved(HIP, under, big)];
  const edge =
    `M${spot(top0)}Q${spot(moved(middle(top0, top1), top, 1.5))} ${spot(top1)}` +
    `A${small} ${small} 0 0 0 ${spot(under1)}L${spot(under0)}`;
  // Two bands across it, from the top edge inward.
  const bands = [0.3, 0.62]
    .map((share) => {
      const from = moved(moved(top0, [top1[0] - top0[0], top1[1] - top0[1]], share), top, -0.9);
      return `M${spot(from)}L${spot(moved(from, top, -4.4))}`;
    })
    .join('');
  return { edge, fill: `${edge}A${big} ${big} 0 1 0 ${spot(top0)}Z`, bands };
})();

/**
 * The sitting cat, 100 x 60. The parts that move: `pose-head` (the face and the collar), `pose-thigh` with `pose-shin` and
 * `pose-foot` inside it, `pose-upper` (twice: the upper foreleg under the chin, and the group that carries `pose-fore` over the
 * face) and `pose-tail`. The first of `looks` is its face; the others lie over it as `pose-look-…`, not to be seen until a pose
 * shows them. With `tongue` it has a `pose-tongue`, in a second `pose-head` over the paw.
 */
function sittingCat(paint: number, looks: readonly CatLook[], tongue = false): string {
  const coat = catCoat(paint);
  const { tabby } = coat;
  // A tabby with white has white front legs, as it has when it walks.
  const front: FaceCoat = tabby ? { ...coat, fur: tabby.white } : coat;
  const mark = coat.mark ?? tabby?.stripe;
  const line = `fill="none" stroke="${coat.line}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
  const faces = looks
    .map((look, index) => {
      const face = catLookFace(HEAD[0], HEAD[1], 12, coat, look);
      return index === 0 ? face : `<g class="pose-look-${look}" opacity="0">${face}</g>`;
    })
    .join('');
  return (
    '<svg viewBox="0 0 100 60" aria-hidden="true" focusable="false">' +
    `<g class="pose-tail" ${origin([68, 55.6])}>` +
    `<path d="${TAIL}" fill="none" stroke="${coat.line}" stroke-width="6.6" stroke-linecap="round"/>` +
    `<path d="${TAIL}" fill="none" stroke="${coat.fur}" stroke-width="4.2" stroke-linecap="round"/>` +
    (tabby ? tabbyTail(TAIL, 4.2, tabby) : '') +
    '</g>' +
    // The far legs, behind the body: a foreleg, and the hind foot, which shows more when the near one is up.
    catArm(front, [35, 36], [34.8, 54.7], { far: true, elbow: [34.9, 45.4], taper: [3.1, 2.7] }) +
    `<g transform="translate(-2.4 0)">${half(coat, HOCK, TOES, [2.6, 2.3], true)}${hindPaw(coat, HOCK, TOES, true)}</g>` +
    `<path d="${BODY}" fill="${coat.fur}"/>` +
    (tabby
      ? `<path d="M28 29C24.6 33 23.6 40 26 45C28 48 33 49 38.8 48.4C40.4 44 39.6 37.6 37 33.4C34.6 30.4 31 29 28 29Z" fill="${tabby.white}"/>` +
        `<path d="M52 27.2Q50.4 30.4 51 34M57.4 29.6Q55.4 32.6 55.6 36.6M62.2 33Q60 35.6 59.8 39.6M66.4 37.6Q64 39.4 63.4 42.6M69.8 42.8Q67.8 43.8 66.8 46.2" fill="none" stroke="${tabby.stripe}" stroke-width="1.9" stroke-linecap="round"/>`
      : '') +
    (coat.mark ? `<path d="M53.4 28.6L51.4 34.8M59.8 32.2L57 38M65.6 37.8L62.4 42.6" stroke="${coat.mark}" stroke-width="3" stroke-linecap="round"/>` : '') +
    `<path d="${BODY}" ${line}/>` +
    `<g class="pose-upper" ${origin(ARM.shoulder)}>${joint(front, ARM.elbow, 3)}${half(front, ARM.shoulder, ARM.elbow, [3.3, 3])}</g>` +
    // A bib down the chest, over the top of the foreleg.
    (coat.muzzle && !tabby ? `<path d="M27.6 30.6C25.4 34.4 25.2 40 27 44.4C30.6 42 33.4 36.6 32.6 30.6Z" fill="${coat.muzzle}"/>` : '') +
    `<g class="pose-head" ${origin(NECK)}>` +
    (tabby ? tabbyCollar('M27 29.4C29.6 34.8 39.6 35.2 43.6 28.6', 34.4, 35.9, coat.line, tabby) : '') +
    faces +
    '</g>' +
    // The hind leg lies over the head, for its paw to come to the ear; the thigh lies over the shin, which comes out from behind the knee.
    `<g class="pose-thigh" ${origin(HIP)}>` +
    `<g class="pose-shin" ${origin(KNEE)}>${joint(coat, HOCK, 2.6)}${half(coat, KNEE, HOCK, [3.4, 2.6])}` +
    `<g class="pose-foot" ${origin(HOCK)}>${half(coat, HOCK, TOES, [2.6, 2.3])}${hindPaw(coat, HOCK, TOES)}</g></g>` +
    `<path d="${THIGH.fill}" fill="${coat.fur}"/>` +
    (mark ? `<path d="${THIGH.bands}" fill="none" stroke="${mark}" stroke-width="2.2" stroke-linecap="round"/>` : '') +
    `<path d="${THIGH.edge}" ${line}/>` +
    '</g>' +
    `<g class="pose-upper" ${origin(ARM.shoulder)}><g class="pose-fore" ${origin(ARM.elbow)}>` +
    half(front, ARM.elbow, ARM.paw, [3, 2.7]) +
    catArm(front, ARM.elbow, ARM.paw, { only: 'paw', elbow: middle(ARM.elbow, ARM.paw) }) +
    '</g></g>' +
    (tongue
      ? `<g class="pose-head" ${origin(NECK)}><path class="pose-tongue" d="M32.3 26.7C32.1 30.6 35.9 30.6 35.7 26.7Z" fill="#ef8f9b" stroke="#a84f5b" stroke-width="0.7" opacity="0" style="transform-box:fill-box;transform-origin:50% 0"/></g>`
      : '') +
    '</svg>'
  );
}

/* ---------- Moves ---------- */

/** One moment of a part: when (ms), what, and how it eases on to the next. */
type Moment<Value> = readonly [at: number, value: Value, easing?: string];

const SOFT = 'ease-in-out';

/** Keyframes over `total` ms from moments in order, the first at 0 and the last at `total`. */
const course = <Value>(total: number, moments: readonly Moment<Value>[], frame: (value: Value) => Keyframe): Keyframe[] =>
  moments.map(([at, value, easing]) => ({ ...frame(value), offset: at / total, ...(easing ? { easing } : {}) }));

const turn = (by: number): Keyframe => ({ rotate: `${n(by)}deg` });
const seen = (opacity: number): Keyframe => ({ opacity });
const parts = (root: HTMLElement, name: string): Element[] => [...root.querySelectorAll(`.pose-${name}`)];

/**
 * Scratching behind the ear with the near hind foot: the thigh lifts out of the haunch, the foot comes up to the ear, and the head
 * leans into it. Two bouts of quick strokes with a rest between them. The shin and the foot turn against each other, so that the paw
 * rakes down the ear and does not poke at it.
 */
export const SCRATCH: Pose = {
  svg: (paint) => sittingCat(paint, ['asleep', 'happy']),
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
    play(one('thigh'), course(total, scratching(LIFT, 1.2, -1), turn), total);
    play(one('shin'), course(total, scratching(SHIN_TURN, 7, 5), turn), total);
    play(one('foot'), course(total, scratching(FOOT_TURN, -14, 0), turn), total);
    // The head leans toward the foot and sinks a little; it shivers with the strokes.
    const lean = (by: number): Keyframe => ({ transform: `translate(${n(by * 0.04)}px, ${n(by * 0.1)}px) rotate(${n(by)}deg)` });
    play(one('head'), course(total, scratching(16, 1.1, -4), lean), total);
    play(one('look-happy'), course(total, [[0, 0], [rise + 60, 0], [rise + 200, 1], [fall + 120, 1], [fall + 280, 0], [total, 0]], seen), total);
    play(one('tail'), course(total, [[0, 0], [rise, 0, SOFT], [1500, 5, SOFT], [2300, -2, SOFT], [3300, 5, SOFT], [down, 0], [total, 0]], turn), total);
    return total;
  },
};

/**
 * Washing its face: the near forepaw comes up, it licks the paw, then rubs it from behind the ear over the eye to the muzzle, the
 * head leaning into the paw; once more, shorter, and the paw goes down. The paw is led from place to place and the two halves of the
 * leg turn to follow it, so the leg stays whole and bends at the elbow.
 */
export const WASH: Pose = {
  svg: (paint) => sittingCat(paint, ['asleep', 'drowsy', 'happy'], true),
  move(root, play) {
    const total = 6500;
    const [lick, rub] = [430, 480];
    // Where the paw is: on the ground, on its way up, at the mouth (and pressed up against the tongue), out beside the cheek, behind
    // the ear, over the eye, on the muzzle.
    const [ground, lifted, mouth, pressed, beside, ear, eye, muzzle]: Spot[] = [ARM.paw, [23.5, 43], [29.8, 32.6], [30.2, 31.6], [20.4, 27.5], [22.6, 19.6], [27.4, 22.6], [31.6, 28.2]];
    const paw: Moment<Spot>[] = [[0, ground!]];
    const head: Moment<readonly [x: number, y: number, lean: number]>[] = [[0, [0, 0, 0]]];
    const tongue: Moment<number>[] = [[0, 0]];
    const shut: Moment<number>[] = [[0, 0]];
    let now = 300;
    const licks = (times: number) => {
      for (let time = 0; time < times; time += 1) {
        paw.push([now, mouth!, SOFT], [now + lick * 0.5, pressed!, SOFT]);
        head.push([now, [-1.6, 1.6, -4], SOFT], [now + lick * 0.5, [-1.6, 2.8, -4], SOFT]);
        tongue.push([now + lick * 0.1, 0.12, SOFT], [now + lick * 0.4, 1], [now + lick * 0.62, 1, SOFT], [now + lick * 0.9, 0.12]);
        now += lick;
      }
      paw.push([now, mouth!, SOFT]);
      head.push([now, [-1.6, 1.6, -4], SOFT]);
    };
    const rubs = (times: number) => {
      // Up round the outside of the cheek, not back over the face.
      paw.push([now + 140, beside!, SOFT]);
      now += 290;
      shut.push([now - 200, 0], [now - 80, 1]);
      for (let time = 0; time < times; time += 1) {
        paw.push([now, ear!, SOFT], [now + rub * 0.29, eye!, SOFT], [now + rub * 0.58, muzzle!, SOFT]);
        head.push([now, [-0.6, 2, -8], SOFT], [now + rub * 0.58, [-0.6, 2.8, -12], SOFT]);
        if (time < times - 1) paw.push([now + rub * 0.8, beside!, SOFT]);
        now += time < times - 1 ? rub : rub * 0.58;
      }
      shut.push([now, 1], [now + 130, 0]);
    };
    paw.push([now, ground!, SOFT], [now + 230, lifted!, SOFT]);
    head.push([now + 200, [0, 0, 0], SOFT]);
    now += 520;
    licks(3);
    rubs(3);
    now += 260;
    licks(1);
    rubs(2);
    paw.push([now + 250, lifted!, SOFT], [now + 520, ground!], [total, ground!]);
    head.push([now + 420, [0, 0, 0]], [total, [0, 0, 0]]);
    tongue.push([total, 0]);
    shut.push([total, 0]);

    let last = { upper: 0, fore: 0 };
    const turns: Moment<{ upper: number; fore: number }>[] = paw.map(([at, to, easing]) => {
      const next = armTurns(ARM.shoulder, ARM.elbow, ARM.paw, to);
      last = { upper: near(next.upper, last.upper), fore: near(next.fore, last.fore) };
      return [at, last, easing];
    });
    for (const upper of parts(root, 'upper')) play(upper, course(total, turns, ({ upper: by }) => turn(by)), total);
    play(root.querySelector('.pose-fore'), course(total, turns, ({ fore }) => turn(fore)), total);
    for (const each of parts(root, 'head')) {
      play(each, course(total, head, ([x, y, lean]) => ({ transform: `translate(${n(x)}px, ${n(y)}px) rotate(${n(lean)}deg)` })), total);
    }
    // The tongue shows only while it licks.
    play(root.querySelector('.pose-tongue'), course(total, tongue, (long) => ({ opacity: long > 0 ? 1 : 0, transform: `scaleY(${n(Math.max(long, 0.12))})` })), total);
    play(root.querySelector('.pose-look-drowsy'), course(total, [[0, 0], [320, 0], [460, 1], [now + 300, 1], [now + 460, 0], [total, 0]], seen), total);
    play(root.querySelector('.pose-look-happy'), course(total, shut, seen), total);
    play(root.querySelector('.pose-tail'), course(total, [[0, 0], [400, 0, SOFT], [1800, 5, SOFT], [3300, -2, SOFT], [4800, 5, SOFT], [now + 500, 0], [total, 0]], turn), total);
    return total;
  },
};
