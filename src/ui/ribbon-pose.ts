/**
 * The pose of the pause in which somebody teases the cat with its ribbon (owner, 2026-12-28). The pink one is the brown tabby's
 * absolute favorite, and no other cat's is pink.
 */
import { clamp } from './sweep';
import { svgNumberFine as n } from '../math';
import { catLookFace } from './cat-looks';
import { patched, tailTip } from './coat-marks';
import { mixHex } from './contrast';
import { SOFT, course, origin, seen, turn, type Moment, type Pose } from './pause-poses';
import { MOWZER, CAT_FACES, armTurns, catArm, catCoat, catFace, legCoat, type FaceCoat, type Spot } from './pets';
import { frameOf } from './hair';
import { napBack, napBib, napPlume, NAP_BODY } from './quiet-cats';
import { broken, tabbyBand, tabbyTag, tabbyTail, tailOnBody } from './tabby-marks';

/* ---------- Places and angles ---------- */

const DEGREES = 180 / Math.PI;
const turnOf = (from: Spot, to: Spot): number => Math.atan2(to[1] - from[1], to[0] - from[0]) * DEGREES;
const far = (from: Spot, to: Spot): number => Math.hypot(to[0] - from[0], to[1] - from[1]);
const moved = (from: Spot, way: Spot, by: number): Spot => [from[0] + way[0] * by, from[1] + way[1] * by];
const spot = ([x, y]: Spot): string => `${n(x)} ${n(y)}`;
/** The same angle, as the turn that is nearest to `last`: a part never goes the long way round between two moments. */
const near = (angle: number, last: number): number => angle + 360 * Math.round((last - angle) / 360);
const parts = (root: HTMLElement, name: string): Element[] => [...root.querySelectorAll(`.pose-${name}`)];

/** How far the two halves of the foreleg are turned, in degrees. */
interface Turns {
  upper: number;
  fore: number;
}

/* ---------- The ribbon ---------- */

/** A ribbon's satin, its darker back, and its outline. */
interface RibbonColor {
  fill: string;
  shade: string;
  line: string;
}

/** The pink ribbon is Mowzer's, and nobody else's. */
const PINK: RibbonColor = { fill: '#f4a3bd', shade: '#dc7c9d', line: '#8c3a57' };
/** The other coats' ribbons, by coat: blue, violet, yellow, orange, teal, green, indigo, red. Each shows against its own fur. */
const OTHER_RIBBONS: readonly RibbonColor[] = [
  { fill: '#63a9e6', shade: '#3d83c6', line: '#1f4a7a' },
  { fill: '#a787dc', shade: '#8263bd', line: '#47307a' },
  { fill: '#f6cf45', shade: '#dcae1f', line: '#7a5a0a' },
  { fill: '#f5a03a', shade: '#dd7f17', line: '#7f4208' },
  { fill: '#3fb8ad', shade: '#23968c', line: '#0f554f' },
  { fill: '#72c056', shade: '#4e9f37', line: '#275a18' },
  { fill: '#7183ea', shade: '#5062c9', line: '#283578' },
  { fill: '#e2604c', shade: '#c24331', line: '#6e2015' },
];

/** The colors of the ribbon that belongs to the cat with this coat. */
export function ribbonColor(paint: number | FaceCoat): RibbonColor {
  const { ribbon } = catCoat(paint);
  if (ribbon !== undefined) return OTHER_RIBBONS[ribbon]!;
  const coat = CAT_FACES.indexOf(catCoat(paint));
  return coat === MOWZER ? PINK : OTHER_RIBBONS[(coat > MOWZER ? coat - 1 : Math.max(coat, 0)) % OTHER_RIBBONS.length]!;
}

/** The ribbon is a row of short pieces, each lying over the end of the one before: so it bends everywhere, and passes over itself.
 * Long enough that its upper end stays over the frame on a tall phone. */
const PIECES = 66;
const PIECE = 3.1;
/** Half its width, and its outline. */
const [HALF, LINE] = [2.35, 0.85];
/** The pieces that begin with a tight knot, and those where the ribbon turns over from its glossy face to its dull back, or back. */
const KNOTS = [13, 27, 38, 48, 56, 62];
const TWISTS = [7, 20, 33, 43, 59];
/** Two that have faded, and those with a crease: it has been played with for years. */
const [FADED, CREASED] = [[49, 50, 51], [3, 16, 25, 31, 40, 46, 54, 61]];

/** Half the width of the ribbon at a joint: drawn together at a knot and where it turns over. */
const halfAt = (joint: number): number =>
  Math.min(HALF, ...KNOTS.map((at) => 1 + Math.abs(joint - at) * 0.55), ...TWISTS.map((at) => 0.5 + Math.abs(joint - at) * 0.8));

/** The pieces, each lying from 0,0 to `PIECE`,0 until the pose places it, from the end that is held to the frayed one. */
function ribbonPieces(color: RibbonColor): string[] {
  const gloss = mixHex(color.fill, '#ffffff', 0.5);
  const block = (from: number, to: number, a: number, b: number, paint: string) =>
    `<path d="M${n(from)} ${n(-a)}L${n(to)} ${n(-b)}L${n(to)} ${n(b)}L${n(from)} ${n(a)}Z" fill="${paint}"/>`;
  const thread = (d: string, width: number) => `<path d="${d}" fill="none" stroke="${color.line}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return Array.from({ length: PIECES }, (_, piece) => {
    const [a, b] = [halfAt(piece), halfAt(piece + 1)];
    const back = TWISTS.filter((at) => at <= piece).length % 2 === 1;
    const tone = back ? color.shade : FADED.includes(piece) ? mixHex(color.fill, '#efe9df', 0.45) : color.fill;
    const last = piece === PIECES - 1;
    return (
      // The frayed end: threads that hang out of it.
      (last ? thread(`M${PIECE - 1} -1.8L${PIECE + 2.6} -3M${PIECE - 1} -0.9L${PIECE + 3.6} -1.2M${PIECE - 1} 0.1L${PIECE + 2.8} 0.5M${PIECE - 1} 1L${PIECE + 3.4} 1.9M${PIECE - 1} 1.8L${PIECE + 2} 3.2`, 0.7) : '') +
      block(-0.85, PIECE + 0.85, a + LINE, b + LINE, color.line) +
      block(piece === 0 ? 0 : -1.1, last ? PIECE : PIECE + 0.85, a, b, tone) +
      (back ? '' : block(-0.6, PIECE + 0.5, a * 0.24, b * 0.24, gloss).replace('<path', `<path transform="translate(0 ${n(-a * 0.42)})"`)) +
      (CREASED.includes(piece) ? thread('M1 -1.5Q1.9 -0.4 1.7 0.7', 0.4) : '') +
      (KNOTS.includes(piece)
        ? `<path d="M-1.9 -1.7Q-0.4 -3.3 1.6 -2.3Q3 -0.2 2 1.9Q0.3 3.3 -1.5 2.5Q-3 0.4 -1.9 -1.7Z" fill="${color.fill}" stroke="${color.line}" stroke-width="${LINE}" stroke-linejoin="round"/>` +
          thread('M-1 -1.7Q0.5 0.1 -0.6 1.9M1.1 -1.8Q0.7 -0.3 1.6 1', 0.5)
        : '')
    );
  });
}

/* ---------- The cat that is teased: lying as the sleeping cat lies (quiet-cats.ts), so that the one becomes the other ---------- */

/** The measure of the sleeping cat: its drawing is made slimmer, then fitted into the box. */
const LIE = { x: 13, y: 7.8, scale: 0.87 } as const;
const LIE_GROUP = `<g transform="translate(${LIE.x} ${LIE.y}) scale(${LIE.scale})">`;
const slim = (path: string): string =>
  path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `${n(13 + (Number(x) - 13) * 0.82)} ${n(53 + (Number(y) - 53) * 0.86)}`);
/** A place of the lying cat, in the box. */
const inBox = ([x, y]: Spot): Spot => [LIE.x + x * LIE.scale, LIE.y + y * LIE.scale];

const LYING_HEAD: Spot = [30, 38.5];
const LYING_NECK: Spot = [34, 50];
/** Where the tag hangs from the collar. */
const TAG_RING: Spot = [44, 47];
/**
 * Its batting foreleg, as large as the sleeping cat's: where the shoulder is, how much larger, and the leg from there. The shoulder is at the front of
 * the body, behind the cheek, and the elbow low: lower and further in, the leg grew out of the chest (owner, 2027-01-01).
 */
const BAT = { at: [22.5, 40], scale: 1.35 } as const satisfies { at: Spot; scale: number };
const BAT_ARM = { shoulder: [0, 0], elbow: [-6, 1.3], paw: [-12.6, 2.2] } as const satisfies Record<string, Spot>;
/** The paw it lies on, which the batting foreleg takes the place of. */
const TUCKED: Spot = [22.5, 52.6];

const INK = '#2b2420';
const EYE_GREEN = '#c9d64a';
/** The turns that bring the paw to `to`, each as near as can be to the turn before. */
function reach(to: Spot, last: Turns): Turns {
  const next = armTurns(BAT_ARM.shoulder, BAT_ARM.elbow, BAT_ARM.paw, to);
  return { upper: near(next.upper, last.upper), fore: near(next.fore, last.fore) };
}

/**
 * The batting foreleg: its upper half goes under the head, the rest over the face. Each half is a line of the outline's color with a
 * narrower one of fur on it, and the fur of both lies over both outlines: so no line crosses the inside of the elbow.
 */
function battingLeg(coat: FaceCoat): { under: string; over: string } {
  const { shoulder, elbow, paw } = BAT_ARM;
  const way = (from: Spot, to: Spot, paint: string, width: number, cap: string) =>
    `<path d="M${spot(from)}L${spot(to)}" fill="none" stroke="${paint}" stroke-width="${width}" stroke-linecap="${cap}"/>`;
  const between: Spot = [elbow[0] * 0.36, elbow[1] * 0.36];
  // It runs on past the shoulder, so that its end stays under the head however the leg is turned.
  const within: Spot = [elbow[0] * -0.3, elbow[1] * -0.3];
  const upper = (shapes: string) => `<g class="pose-upper" ${origin(shoulder)}>${shapes}</g>`;
  return {
    under: upper(way(within, elbow, coat.line, 7.8, 'butt') + way(within, elbow, legCoat(coat).fur, 5.2, 'butt')),
    over: upper(
      `<g class="pose-fore" ${origin(elbow)}>${way(elbow, paw, coat.line, 7.6, 'round')}${way(elbow, paw, legCoat(coat).fur, 5, 'round')}` +
        `${catArm(coat, elbow, paw, { only: 'paw', elbow: [(elbow[0] + paw[0]) / 2, (elbow[1] + paw[1]) / 2] })}</g>` +
        way(between, elbow, legCoat(coat).fur, 5, 'butt'),
    ),
  };
}

/** What is left of the eye's color round a pupil that has grown: a hair, which also keeps a black eye apart from black fur. */
const RIM = 0.28;

/**
 * One eye of the calm face again, to lie over it: the eye (`pose-eye`) can grow, its pupil (`pose-pupil`) can grow until it fills
 * the eye, and two glints (`pose-glint`) can come and wander.
 */
function huntingEye(x: number, y: number, r: number, green = EYE_GREEN): string {
  return (
    `<g class="pose-eye" ${origin([x, y])}>` +
    `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 0.15)}" ry="${n(r * 0.2)}" fill="${green}"/>` +
    `<ellipse class="pose-pupil" cx="${n(x)}" cy="${n(y)}" rx="${n(r * 0.06)}" ry="${n(r * 0.17)}" fill="${INK}" ${origin([x, y])}/>` +
    `<g class="pose-glint" opacity="0"><circle cx="${n(x - r * 0.05)}" cy="${n(y - r * 0.075)}" r="${n(r * 0.046)}" fill="#fff"/>` +
    `<circle cx="${n(x + r * 0.05)}" cy="${n(y + r * 0.07)}" r="${n(r * 0.024)}" fill="#fff"/></g></g>`
  );
}

/**
 * The lying cat with its ribbon, 100 x 60: the sleeping cat's body (`pose-body`), a head that lifts (`pose-head`: asleep at first,
 * `pose-look-asleep`, awake under that, and `pose-look-drowsy` for the end), a foreleg that bats (`pose-arm` twice, with
 * `pose-upper` and `pose-fore`) in place of the paw it lies on (`pose-paw`), and the ribbon (`pose-ribbon`) between the body and
 * the paws.
 */
function lyingCat(paint: number | FaceCoat): string {
  const coat = catCoat(paint);
  const { tabby } = coat;
  const line = `stroke="${coat.line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const foot = coat.muzzle ?? coat.fur;
  const paw = (x: number, y: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="3.4" fill="${foot}" stroke="${coat.line}" stroke-width="1.5"/>` +
    `<path d="M${x - 1.6} ${y - 0.4} v2.4 M${x + 1.6} ${y - 0.4} v2.4" fill="none" stroke="${coat.line}" stroke-width="0.8" stroke-linecap="round"/>`;
  const tail = slim('M90 44 C97 56 78 56.4 62 54.4 C56 53.6 51 53.6 47 55');
  const wide = coat.hair === 'sleek' ? 2.8 : 4.6;
  const [x, y, r] = [LYING_HEAD[0], LYING_HEAD[1], 14];
  const arm = (limb: string) => `<g class="pose-arm" opacity="0"><g transform="translate(${spot(BAT.at)}) scale(${BAT.scale})">${limb}</g></g>`;
  const leg = battingLeg(coat);
  return (
    `<svg ${frameOf(coat, 100, 60, 59)} aria-hidden="true" focusable="false">` +
    LIE_GROUP +
    `<g class="pose-body" ${origin([30, 53])}>` +
    `<path d="${NAP_BODY}" fill="${coat.fur}" ${line}/>` +
    patched(NAP_BODY, coat.marks?.lie, line) +
    napBack(coat) +
    (coat.mark
      ? `<path d="${slim('M48 16.6 C47 22 48 26.6 50 31 M59.6 16.6 C59 22 60 26.6 62 31 M70.6 19 C70.6 24 71.6 27.6 73.6 31.6 M80.6 24.6 C81 28 82 30.6 84 33.4')}" fill="none" stroke="${coat.mark}" stroke-width="3.2" stroke-linecap="round"/>`
      : '') +
    (tabby
      ? `<path d="${slim('M42 17.4 Q38 21 38 25 M49 16.4 Q45.6 23 48 31 M56 16.4 Q53 24 55.6 34 M63 17.4 Q60.4 26 63 37 M70 19.6 Q68 27 69.6 36.4 M76.6 22.8 Q75 29 77 36 M82.6 27 Q81.6 31 83.6 37 M88 33 Q87 37 88.4 41 M55 40 Q56 44 55.6 48 M62 42 Q63 45 62 49 M74 44 Q78 42.6 82 44 M72.6 48.6 Q77 47 82 48.4')}" fill="none" stroke="${tabby.stripe}" stroke-width="2.2" stroke-linecap="round"${broken(tabby)}/>` +
        `<path d="${napBib(coat)}" fill="${tabby.white}"/>`
      : '') +
    `<path d="${slim('M67 53 C67 43.6 74 38.6 83 40')}" fill="none" stroke="${coat.line}" stroke-width="1.6" stroke-linecap="round"/>` +
    (coat.hair === 'long' ? napPlume(coat) : tailOnBody(tail, wide + 2.4, wide, coat.line, coat.marks?.tail ?? coat.fur) + tailTip(tail, wide, coat.marks?.tip)) +
    (tabby && coat.hair !== 'long' ? tabbyTail(tail, 4.6, tabby) : '') +
    '</g></g>' +
    '<g class="pose-ribbon" opacity="0">' +
    ribbonPieces(ribbonColor(paint)).map((shapes) => `<g class="pose-piece" style="transform-origin:0px 0px">${shapes}</g>`).join('') +
    '</g>' +
    LIE_GROUP +
    arm(leg.under) +
    `<g class="pose-head" ${origin(LYING_NECK)}>` +
    // The collar goes with the head, and ends under the chin, so that neither end shows when the head is up.
    (tabby ? tabbyBand('M45 40 C44.4 46 40.6 50 35 51.4 C32.6 52 30.6 51 29.6 48.4', coat.line, tabby) : '') +
    `<g class="pose-tag" ${origin(TAG_RING)}>${tabby ? tabbyTag(...TAG_RING, coat.line, tabby) : ''}</g>` +
    catFace(x, y, r, coat) +
    huntingEye(x - r * 0.34, y - r * 0.05, r, coat.eyes) +
    huntingEye(x + r * 0.34, y - r * 0.05, r, coat.eyes) +
    `<g class="pose-look-drowsy" opacity="0">${catLookFace(x, y, r, coat, 'drowsy')}</g>` +
    `<g class="pose-look-asleep">${catLookFace(x, y, r, coat, 'asleep')}</g>` +
    '</g>' +
    arm(leg.over) +
    `<g class="pose-paw">${paw(TUCKED[0], TUCKED[1])}</g>${paw(36.5, 53)}` +
    '</g></svg>'
  );
}

/** Numbers led through moments ([ms, …numbers], in order), easing in and out from each to the next. */
function led(moments: readonly (readonly number[])[], at: number): number[] {
  let from = moments[0] ?? [0];
  for (const to of moments) {
    if (at <= to[0]!) {
      const span = to[0]! - from[0]!;
      const share = span > 0 ? (at - from[0]!) / span : 1;
      const eased = share * share * (3 - 2 * share);
      return to.slice(1).map((value, index) => from[index + 1]! + (value - from[index + 1]!) * eased);
    }
    from = to;
  }
  return from.slice(1);
}

/** Places a piece apart along a smooth line through `through`, the first of them at its start. */
function strung(through: readonly Spot[], count: number): Spot[] {
  const fine: Spot[] = [];
  const at = (index: number): Spot => through[clamp(index, 0, through.length - 1)]!;
  for (let span = 0; span < through.length - 1; span += 1) {
    const [a, b, c, d] = [at(span - 1), at(span), at(span + 1), at(span + 2)];
    for (let step = 0; step < 24; step += 1) {
      const t = step / 24;
      // A curve that passes through each place and leaves it toward the next (Catmull and Rom).
      const bend = (p: 0 | 1) => 0.5 * (2 * b[p] + (c[p] - a[p]) * t + (2 * a[p] - 5 * b[p] + 4 * c[p] - d[p]) * t * t + (3 * b[p] - a[p] - 3 * c[p] + d[p]) * t * t * t);
      fine.push([bend(0), bend(1)]);
    }
  }
  const places: Spot[] = [fine[0]!];
  let last = fine[0]!;
  for (const next of fine) {
    // Step on along the fine line whenever it has gone a piece further.
    while (places.length < count && far(last, next) >= PIECE) {
      const way = far(last, next);
      last = [last[0] + ((next[0] - last[0]) / way) * PIECE, last[1] + ((next[1] - last[1]) / way) * PIECE];
      places.push(last);
    }
  }
  // A line that was too short runs straight on.
  while (places.length < count) places.push((last = [last[0] + PIECE, last[1]]));
  return places;
}

/** The joint that comes under the paw: a little of the frayed end shows beyond it. */
const CAUGHT = PIECES - 2;

/** What leads the ribbon at one moment. */
interface RibbonLead {
  /** Where the held end is; `null` once it is let go. */
  hand: Spot | null;
  /** Where the cat has the ribbon under its paw; `null` before it has it. */
  pin: Spot | null;
  /** How strongly the caught end is drawn to the paw that comes down on it, and the ribbon to where it comes to lie: 0 to 1. */
  lure: number;
  settle: number;
}

/**
 * Where the ribbon is at each of `times`: its `PIECES` + 1 joints, from the held end to the frayed one. It is a chain that is light
 * in the air: led by its upper end, it bends and lags behind, falls when let go, and lies on the floor. `rest` is how it lies in
 * the end, from the joint under the paw back to the held end.
 */
function ribbonCourse(times: readonly number[], lead: (ms: number) => RibbonLead, rest: readonly Spot[], floor: number): Spot[][] {
  const [tick, drop, drag] = [4, 0.029, 0.991];
  const first = lead(0).hand ?? [0, 0];
  const chain = Array.from({ length: PIECES + 1 }, (_, joint) => ({ x: first[0], y: first[1] + joint * PIECE, wasX: first[0], wasY: first[1] + joint * PIECE }));
  const lies = (joint: number): Spot => (joint >= CAUGHT ? [rest[0]![0] + (joint - CAUGHT) * PIECE, rest[0]![1]] : rest[CAUGHT - joint]!);
  const shots: Spot[][] = [];
  let now = 0;
  for (const time of times) {
    while (now < time) {
      now += tick;
      const { hand, pin, lure, settle } = lead(now);
      chain.forEach((link, joint) => {
        const onFloor = link.y >= floor - 0.05;
        // The air holds a ribbon back, and the floor more.
        const [goX, goY] = [(link.x - link.wasX) * (onFloor ? 0.8 : drag), (link.y - link.wasY) * drag];
        [link.wasX, link.wasY] = [link.x, link.y];
        [link.x, link.y] = [link.x + goX, link.y + goY + drop];
        if (settle > 0) {
          // Toward where it comes to lie; the part near the paw goes with the paw until that is home.
          const [toX, toY] = lies(joint);
          const carried = pin ? clamp(1 - (CAUGHT - joint) / 14, 0, 1) * (pin[0] - rest[0]![0]) : 0;
          link.x += (toX + carried - link.x) * settle;
          link.y += (toY - link.y) * settle;
        }
      });
      if (lure > 0 && pin) {
        const link = chain[CAUGHT]!;
        link.x += (pin[0] - link.x) * lure;
        link.y += (pin[1] - link.y) * lure;
      }
      for (let round = 0; round < 36; round += 1) {
        if (hand) Object.assign(chain[0]!, { x: hand[0], y: hand[1] });
        if (pin && lure >= 1) Object.assign(chain[CAUGHT]!, { x: pin[0], y: pin[1] });
        for (let joint = 0; joint < PIECES; joint += 1) {
          const [a, b] = [chain[joint]!, chain[joint + 1]!];
          const gap = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const slack = (gap - PIECE) / gap;
          // A joint that is held does not give; the other one comes all the way.
          const heldA = (joint === 0 && hand !== null) || (joint === CAUGHT && pin !== null && lure >= 1);
          const heldB = joint + 1 === CAUGHT && pin !== null && lure >= 1;
          const [giveA, giveB] = heldA ? [0, 1] : heldB ? [1, 0] : [0.5, 0.5];
          [a.x, a.y] = [a.x + (b.x - a.x) * slack * giveA, a.y + (b.y - a.y) * slack * giveA];
          [b.x, b.y] = [b.x - (b.x - a.x) * slack * giveB, b.y - (b.y - a.y) * slack * giveB];
        }
        for (const link of chain) link.y = Math.min(link.y, floor);
      }
    }
    shots.push(chain.map((link) => [link.x, link.y]));
  }
  return shots;
}

/**
 * Teased with its ribbon. Somebody out of the picture lets it down from above and makes its end dance; the cat wakes, its eyes go
 * black, it follows the ribbon with its head, wiggles, and bats at it twice, but the ribbon is whisked up out of reach. Then the end
 * trails along the floor, the cat claps a paw on it, the ribbon goes taut, and is let go: it falls in loose curls, and the cat draws
 * its end in under its paws and lies down on it. The ribbon is worked out as a chain and the pieces are placed along it, so it bends
 * and lags as a ribbon does.
 */
export const RIBBON: Pose = {
  svg: lyingCat,
  move(root, play) {
    const total = 7600;
    const step = 40;
    const times = Array.from({ length: total / step + 1 }, (_, index) => index * step);
    const dense = <Value>(values: readonly Value[], frame: (value: Value) => Keyframe): Keyframe[] =>
      values.map((value, index) => ({ ...frame(value), offset: (index * step) / total }));
    const floor = 54.6;
    const [caught, freed, home] = [4790, 5350, 6850];

    // The foreleg: where its paw is (in the lying cat's measure), and how far the leg is drawn back under the chin.
    const [rest, raised, strike, past, slap, tugged]: Spot[] = [[11.8, 51.4], [11, 45], [12.4, 38.5], [17, 36], [11, 51.2], [10.2, 50.4]];
    const stroke = (at: number): number[][] => [
      [at, ...rest!],
      [at + 80, ...raised!],
      [at + 180, ...strike!],
      [at + 280, ...past!],
      [at + 470, 12, 48],
      [at + 610, ...rest!],
    ];
    const pawAt: number[][] = [
      [0, ...TUCKED],
      [480, ...TUCKED],
      [640, ...rest!],
      ...stroke(1950),
      ...stroke(3250),
      [4640, ...rest!],
      [4720, 10.5, 44.5],
      [caught, ...slap!],
      [5020, ...slap!],
      [5080, ...tugged!],
      [5150, ...slap!],
      [5220, ...tugged!],
      [5300, ...slap!],
      [6250, ...slap!],
      [home, ...TUCKED],
    ];
    const tucked = [TUCKED[0] - rest![0], TUCKED[1] - rest![1]];
    const drawnBack: number[][] = [[0, ...tucked], [480, ...tucked], [640, 0, 0], [6250, 0, 0], [home, ...tucked]];
    const pawPlace = (ms: number): Spot => {
      const [x = 0, y = 0] = led(pawAt, ms);
      return [x, y];
    };
    let last: Turns = { upper: 0, fore: 0 };
    const arm = times.map((ms) => {
      const [x, y] = pawPlace(ms);
      const [backX = 0, backY = 0] = led(drawnBack, ms);
      last = reach([(x - backX - BAT.at[0]) / BAT.scale, (y - backY - BAT.at[1]) / BAT.scale], last);
      return { ...last, backX, backY };
    });
    for (const upper of parts(root, 'upper')) play(upper, dense(arm, ({ upper: by }) => turn(by)), total);
    play(root.querySelector('.pose-fore'), dense(arm, ({ fore }) => turn(fore)), total);
    // The foreleg comes out from under the chin as the paw it lay on goes, and goes back the same way.
    const out: Moment<number>[] = [[0, 0], [470, 0], [530, 1], [home - 30, 1], [home + 40, 0], [total, 0]];
    for (const each of parts(root, 'arm')) {
      play(each, dense(arm, ({ backX, backY }) => ({ transform: `translate(${n(backX)}px, ${n(backY)}px)` })), total);
      play(each, course(total, out, seen), total);
    }
    play(root.querySelector('.pose-paw'), course(total, out, (shown) => seen(1 - shown)), total);

    // The ribbon. The hand that holds it stays above the picture: it lets the ribbon down, twitches it, whisks it up from each
    // stroke of the paw, trails it along the floor, pulls when the cat has it, and lets go.
    const pinned = (ms: number): Spot => [inBox(pawPlace(ms))[0], floor];
    const reachOfRibbon = CAUGHT * PIECE * 0.994;
    const taut = moved(pinned(caught), [-0.14, -0.99], reachOfRibbon);
    const hand: number[][] = [
      [0, 21, -283],
      [350, 21, -283],
      [1150, 20, -166],
      [1300, 22.5, -171],
      [1420, 20, -165],
      [1560, 22, -169],
      [1700, 19.5, -164.5],
      [1850, 21.5, -168],
      [2060, 20.5, -165],
      [2200, 19, -192],
      [2500, 19.5, -189],
      [2800, 21.5, -165],
      [2950, 19.5, -169],
      [3080, 22, -164],
      [3220, 20.5, -166.5],
      [3360, 20.5, -166],
      [3500, 18.5, -193],
      [3740, 18, -189],
      [4150, 14, -135],
      [4450, 7, -134],
      [4700, 5.5, -134],
      [caught + 20, 5.5, -134],
      [caught + 190, ...taut],
    ];
    // How it lies in the end: out from under the paws, and round in loose curls.
    const curls: Spot[] = [
      inBoxFloor(TUCKED, floor), [24, 54.6], [15, 54.2], [6, 52], [2.6, 46], [8.4, 40.4], [16.4, 42], [17.6, 49], [10, 53.8], [0, 54.2], [-8, 51.6],
      [-11, 45.6], [-6, 40.6], [1.6, 42], [3, 48.6], [-3, 54], [-10, 53], [-13.6, 46.6], [-10.4, 39.4], [-2, 35.8], [7, 36.6], [14, 40], [24, 44], [40, 46],
    ];
    const lies = strung(curls, PIECES);
    const lead = (ms: number): RibbonLead => {
      const [x = 0, y = 0] = led(hand, ms);
      return {
        hand: ms < freed ? [x, y] : null,
        pin: ms > caught - 160 ? pinned(ms) : null,
        lure: clamp((ms - (caught - 160)) / 160, 0, 1) ** 2,
        // Falling freely at first, then more and more to its place, and there when the paw is home.
        settle: ms < freed + 260 ? 0 : clamp(((ms - freed - 260) / (home + 60 - freed - 260)) ** 3, 0.002, 1),
      };
    };
    const ribbon = ribbonCourse(times, lead, lies, floor);
    // It hangs in a lazy S that wanders down it, but for when it is pulled tight, and when it lies.
    const loose = (ms: number) => led([[0, 1], [4300, 1], [caught, 0.1], [freed, 0.1], [5650, 0.6], [6400, 0]], ms)[0]!;
    const waved = ribbon.map((chain, index) => {
      const ms = index * step;
      return chain.map(([x, y], joint): Spot => [x + loose(ms) * 2.7 * Math.sin(joint * 0.27 - ms / 330), y]);
    });
    parts(root, 'piece').forEach((target, piece) => {
      let angle = 90;
      const frames = dense(waved, (chain) => {
        const [from, to] = [chain[piece]!, chain[piece + 1]!];
        angle = near(turnOf(from, to), angle);
        return { transform: `translate(${n(from[0])}px, ${n(from[1])}px) rotate(${n(angle)}deg)` };
      });
      play(target, frames, total);
    });
    play(root.querySelector('.pose-ribbon'), [seen(1), seen(1)], total);

    // The head comes up and follows the dancing end; it goes down again when the ribbon is the cat's own.
    let watched: Spot = [21, 30];
    const head = times.map((ms, index) => {
      const end = ribbon[index]?.[CAUGHT] ?? watched;
      watched = [watched[0] + (end[0] - watched[0]) * 0.25, watched[1] + (clamp(end[1], -10, floor) - watched[1]) * 0.25];
      const [up = 0] = led([[0, 0], [320, 0], [640, 1], [6350, 1], [6950, 0]], ms);
      const aside = clamp(watched[0] - 21, -8, 8);
      const below = clamp(watched[1] - 38, -22, 18);
      return { x: up * (-1.3 + aside * 0.25), y: up * (-9 + below * 0.13), lean: up * aside * 1.2, lookX: clamp(aside * 0.08, -0.5, 0.5) - 0.25, lookY: clamp(below * 0.03, -0.5, 0.5) };
    });
    play(root.querySelector('.pose-head'), dense(head, ({ x, y, lean }) => ({ transform: `translate(${n(x)}px, ${n(y)}px) rotate(${n(lean)}deg)` })), total);
    // The tag hangs straight down, however the head leans.
    play(root.querySelector('.pose-tag'), dense(head, ({ lean }) => ({ transform: `rotate(${n(-lean)}deg)` })), total);

    // The eyes go black when it sees the ribbon, and calm again when it has it.
    const hunt: Moment<number>[] = [[0, 0], [620, 0, SOFT], [920, 1], [5900, 1, SOFT], [6200, 0], [total, 0]];
    const grown = (wide: number, high: number) => (share: number): Keyframe => ({ transform: `scale(${n(1 + (wide - 1) * share)}, ${n(1 + (high - 1) * share)})` });
    for (const eye of parts(root, 'eye')) play(eye, course(total, hunt, grown(1.42, 1.18)), total);
    for (const pupil of parts(root, 'pupil')) play(pupil, course(total, hunt, grown((14 * 0.15 - RIM) / (14 * 0.06), (14 * 0.2 - RIM) / (14 * 0.17))), total);
    for (const glint of parts(root, 'glint')) {
      play(glint, course(total, hunt, seen), total);
      play(glint, dense(head, ({ lookX, lookY }) => ({ translate: `${n(lookX)}px ${n(lookY)}px` })), total);
    }
    play(root.querySelector('.pose-look-asleep'), course(total, [[0, 1], [300, 1], [430, 0], [total, 0]], seen), total);
    play(root.querySelector('.pose-look-drowsy'), course(total, [[0, 0], [6200, 0], [6420, 1], [total, 1]], seen), total);

    // The wiggle before each stroke: the back end up, and quickly from side to side.
    const wiggles = [[1450, 1990], [2760, 3290]] as const;
    const body = times.map((ms) => {
      const [from, to] = wiggles.find(([start, end]) => ms > start && ms < end) ?? [0, 0];
      return to > from ? Math.sin(((ms - from) / (to - from)) * Math.PI) * (-1.3 + 0.9 * Math.sin(((ms - from) / 150) * 2 * Math.PI)) : 0;
    });
    play(root.querySelector('.pose-body'), dense(body, turn), total);
    return total;
  },
};

/** A place of the lying cat as a place on the floor of the box. */
function inBoxFloor(place: Spot, floor: number): Spot {
  return [inBox(place)[0], floor];
}
