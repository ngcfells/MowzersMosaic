/**
 * The Christmas tree worm rock, for the holiday win under the sea.
 *
 * A big head of living coral, stacked in three tiers like a fir tree, with Christmas tree
 * worms living in it. Each worm shows a pair of spiral plumes from one tube hole: they unfurl
 * slowly to feed, sway in the current, snap back into the rock in a blink when the starfish
 * comes near, and come out again with care. When the star is on top they all bloom together.
 *
 * The rock is one still drawing. Each worm is its own small drawing in a box that ends at the
 * rim of its hole, so a worm that sinks is cut off there and goes into the rock instead of
 * sliding over it. Only transforms and opacity move, one animation a worm.
 *
 * Planners are pure (a random source in, places and timings out) so they can be tested.
 */
import { clamp, lerp, svgNumber as n } from '../math';
import { animate, heldFrames } from './scenes';

type Random = () => number;
interface Point {
  x: number;
  y: number;
}
interface TimedPoint extends Point {
  at: number;
}

/** The rock is drawn in its own units and the page scales it. The star rests at `starY`. */
export const ROCK = { width: 240, height: 340, middle: 120, starY: 22 } as const;
/** A worm's box at size 1, in the rock's units: its hole is the middle of the bottom edge. */
export const WORM_BOX = { width: 60, height: 52 } as const;
/** A worm is back in its hole in a blink. */
export const SNAP_MS = 90;
/** How near the starfish comes before a worm takes fright, in the rock's units. */
const FRIGHT = 46;
/** The hush between the starfish landing and the first worm of the bloom. */
const BLOOM_AFTER = 420;

/* ------------------------------------------------------------ where the worms live */

export interface WormPaint {
  main: string;
  dark: string;
  /** The feathery tips: most worms are two-toned. */
  tip: string;
}

export const WORM_PAINTS: readonly WormPaint[] = [
  { main: '#e5383b', dark: '#8a1b2c', tip: '#fff1dc' },
  { main: '#f6892b', dark: '#a8481a', tip: '#ffe57d' },
  { main: '#f8d23a', dark: '#b07a18', tip: '#fffbe2' },
  { main: '#3f83e6', dark: '#1f3f96', tip: '#eaf5ff' },
  { main: '#f7f2e6', dark: '#a79fbd', tip: '#ff8fb0' },
  { main: '#9d5fe0', dark: '#55298f', tip: '#ffdd66' },
  { main: '#f26fa9', dark: '#a8306b', tip: '#fff0f6' },
  { main: '#3a5fd8', dark: '#1f2f86', tip: '#ffd95a' },
];

export interface WormSpot {
  /** The middle of its tube hole, in the rock's units. */
  x: number;
  y: number;
  size: number;
  paint: number;
  /** Which of its two plumes stands taller: the left (-1) or the right (1). */
  tall: 1 | -1;
}

/** Tube holes sit on the lit lower face of each tier, in two staggered rows: top tier first. */
const SLOTS: readonly { x: number; y: number; size: number }[] = [
  { x: 102, y: 108, size: 0.9 },
  { x: 138, y: 98, size: 0.94 },
  { x: 64, y: 198, size: 1.04 },
  { x: 101, y: 177, size: 1.14 },
  { x: 137, y: 201, size: 1.08 },
  { x: 174, y: 182, size: 1.04 },
  { x: 41, y: 279, size: 1.08 },
  { x: 70, y: 262, size: 1.2 },
  { x: 103, y: 291, size: 1.1 },
  { x: 136, y: 265, size: 1.22 },
  { x: 169, y: 291, size: 1.1 },
  { x: 203, y: 270, size: 1.04 },
];

/** A worm in each slot, nudged a little, no two neighbours the same colour. */
export function planWormSpots(random: Random): WormSpot[] {
  let bag: number[] = [];
  let last = -1;
  return SLOTS.map((slot) => {
    if (bag.length === 0) bag = WORM_PAINTS.map((_, index) => index);
    let pick = Math.floor(random() * bag.length) % bag.length;
    if (bag[pick] === last) pick = (pick + 1) % bag.length;
    const paint = bag.splice(pick, 1)[0]!;
    last = paint;
    return {
      x: slot.x + (random() - 0.5) * 7,
      y: slot.y + (random() - 0.5) * 6,
      size: slot.size * (0.94 + random() * 0.14),
      paint,
      tall: random() < 0.5 ? -1 : 1,
    };
  });
}

/** The middle of a worm's open plumes: what the starfish scares, and where its glow sits. */
function plumeMiddle(spot: WormSpot): Point {
  return { x: spot.x, y: spot.y - 19 * spot.size };
}

/* ------------------------------------------------------------ the starfish's way up */

/** A smooth curve through the points (Catmull-Rom), as `steps` points a span. */
function throughPoints(points: readonly Point[], steps: number): Point[] {
  const curve: Point[] = [];
  for (let span = 0; span < points.length - 1; span += 1) {
    const before = points[Math.max(0, span - 1)]!;
    const from = points[span]!;
    const to = points[span + 1]!;
    const after = points[Math.min(points.length - 1, span + 2)]!;
    for (let step = span === 0 ? 0 : 1; step <= steps; step += 1) {
      const t = step / steps;
      const blend = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      curve.push({ x: blend(before.x, from.x, to.x, after.x), y: blend(before.y, from.y, to.y, after.y) });
    }
  }
  return curve;
}

/**
 * The starfish floats from the snail cat's paw across the face of the rock, round the top
 * tier and down onto the tip, in the rock's units: slow off the paw, slow onto the tip.
 */
export function starFlight(from: Point, tossed: number, lands: number): TimedPoint[] {
  const curve = throughPoints(
    [
      from,
      { x: lerp(from.x, ROCK.middle, 0.48), y: from.y - 16 },
      { x: ROCK.middle + 14, y: lerp(from.y, ROCK.starY, 0.44) },
      { x: ROCK.middle + 50, y: lerp(from.y, ROCK.starY, 0.74) },
      { x: ROCK.middle + 30, y: ROCK.starY - 20 },
      { x: ROCK.middle, y: ROCK.starY - 28 },
      { x: ROCK.middle, y: ROCK.starY },
    ],
    4,
  );
  const lengths = curve.map((point, index) => (index === 0 ? 0 : Math.hypot(point.x - curve[index - 1]!.x, point.y - curve[index - 1]!.y)));
  const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
  let gone = 0;
  return curve.map((point, index) => {
    gone += lengths[index]!;
    // The time a share of the way takes, eased at both ends.
    const share = gone / total;
    const eased = share < 0.5 ? Math.sqrt(share / 2) : 1 - Math.sqrt((1 - share) / 2);
    return { at: Math.round(lerp(tossed, lands, eased)), x: point.x, y: point.y };
  });
}

/* ------------------------------------------------------------ when the worms move */

/** In its hole; its folded tip showing; open and feeding; open as wide as it goes. */
export type WormPose = 'in' | 'peek' | 'out' | 'bloom';

/** A worm goes to a pose between two moments, and keeps it until its next move. */
export interface WormMove {
  from: number;
  to: number;
  pose: WormPose;
}

export interface WormSway {
  /** One swing there and back, in ms. */
  period: number;
  /** How far it leans, in degrees. */
  lean: number;
  first: 1 | -1;
}

export interface WormBeats {
  /** The starfish's way to the top, in the rock's units. */
  star: readonly TimedPoint[];
  /** When the starfish lands on the tip. */
  lands: number;
  duration: number;
}

export interface WormRockPlan {
  spots: WormSpot[];
  /** Each worm's moves, in order of time. Every worm starts in its hole. */
  moves: WormMove[][];
  sways: WormSway[];
  /** From when the whole rock glows, and when the last worm is open again. */
  blooms: number;
  bloomed: number;
}

/** When the starfish first comes near enough to scare a worm, if it does. */
function frightAt(star: readonly TimedPoint[], spot: WormSpot): number | null {
  const middle = plumeMiddle(spot);
  for (let index = 1; index < star.length; index += 1) {
    const from = star[index - 1]!;
    const to = star[index]!;
    for (let step = 0; step <= 4; step += 1) {
      const share = step / 4;
      if (Math.hypot(lerp(from.x, to.x, share) - middle.x, lerp(from.y, to.y, share) - middle.y) < FRIGHT) {
        return lerp(from.at, to.at, share);
      }
    }
  }
  return null;
}

/**
 * The worms' whole scene. They unfurl one after another, each in its own time. Those the
 * starfish passes duck as it comes, a ripple that follows it up the rock, and peep out again
 * behind it. All of them duck when it lands, from the top down, and then bloom together.
 */
export function planWormRock(random: Random, beats: WormBeats, spots: WormSpot[] = planWormSpots(random)): WormRockPlan {
  const { star, lands } = beats;
  // Any order of coming out, so the rock does not fill from one end.
  const order = spots.map((_, index) => index);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1)) % (index + 1);
    [order[index], order[other]] = [order[other]!, order[index]!];
  }
  const turn = order.map((_, index) => order.indexOf(index));
  const tossed = star[0]?.at ?? lands;
  // The last of them starts to unfurl a little before the starfish leaves the paw.
  const gap = clamp((tossed - 900) / Math.max(1, spots.length - 1), 40, 130);
  const moves: WormMove[][] = [];
  const sways: WormSway[] = [];
  let bloomed = lands;
  for (const [index, spot] of spots.entries()) {
    const mine: WormMove[] = [];
    let free = 0;
    // A move waits for the one before it to end, so a worm's moves never overlap.
    const move = (at: number, takes: number, pose: WormPose) => {
      const from = Math.max(at, free);
      free = from + takes;
      mine.push({ from, to: free, pose });
      return free;
    };
    // Coming out is slow and careful: the folded tip peeps out, waits, then unfurls.
    const open = (at: number, peep: number, wait: number, unfurl: number, pose: WormPose) => move(move(at, peep, 'peek') + wait, unfurl, pose);

    const fright = frightAt(star, spot);
    const peep = 240 + random() * 80;
    const wait = 120 + random() * 140;
    const unfurl = 520 + random() * 260;
    // A worm in the starfish's way is open in good time to be scared by it.
    const latest = fright === null ? Infinity : Math.max(150, fright - 400 - peep - wait - unfurl);
    open(Math.min(300 + turn[index]! * gap + random() * 60, latest), peep, wait, unfurl, 'out');

    if (fright !== null && Math.max(fright, free + 150) + SNAP_MS < lands - 250) {
      move(Math.max(fright, free + 150), SNAP_MS, 'in');
      // Out again with care, as far as there is time for before the landing.
      const again = free + 420 + random() * 260;
      if (again + 260 < lands - 80) {
        move(again, 260, 'peek');
        const wider = free + 220 + random() * 160;
        if (wider + 620 < lands - 80) move(wider, 620, 'out');
      }
    }

    // The landing shakes the rock: every worm ducks, the ripple running down from the tip.
    const below = Math.max(0, spot.y - ROCK.starY);
    if (mine[mine.length - 1]!.pose !== 'in') move(lands + below * 0.75, SNAP_MS, 'in');
    // Then they bloom together, lit from the top down like lights coming on.
    bloomed = Math.max(bloomed, open(lands + BLOOM_AFTER + below * 0.7 + random() * 70, 200, 60 + random() * 60, 520 + random() * 120, 'bloom'));
    moves.push(mine);
    sways.push({ period: 1700 + random() * 1100, lean: 4 + random() * 3.5, first: random() < 0.5 ? -1 : 1 });
  }
  return { spots, moves, sways, blooms: lands + BLOOM_AFTER, bloomed };
}

const POSES: Record<WormPose, { down: number; wide: number; tall: number }> = {
  in: { down: 66, wide: 0.3, tall: 0.5 },
  peek: { down: 20, wide: 0.38, tall: 0.66 },
  out: { down: 0, wide: 1, tall: 1 },
  bloom: { down: 0, wide: 1.14, tall: 1.12 },
};

/** How each move goes: a snap into the hole speeds up, an unfurling overshoots and settles. */
const EASING: Record<WormPose, string> = {
  in: 'cubic-bezier(0.6, 0, 1, 0.7)',
  peek: 'ease-out',
  out: 'cubic-bezier(0.25, 0.8, 0.3, 1.25)',
  bloom: 'cubic-bezier(0.25, 0.8, 0.3, 1.35)',
};

function poseTransform(pose: WormPose, lean: number): string {
  const { down, wide, tall } = POSES[pose];
  return `translateY(${down}%) scale(${wide}, ${tall}) skewX(${n(lean)}deg)`;
}

/**
 * One worm's whole scene as keyframes, from in its hole at the start. While it is open it
 * sways, leaning one way and the other; its foot stays in the hole.
 */
export function wormFrames(moves: readonly WormMove[], sway: WormSway, duration: number): Keyframe[] {
  const frames: Keyframe[] = [];
  let pose: WormPose = 'in';
  let lean = 0;
  let now = 0;
  const mark = (at: number) => {
    now = at;
    frames.push({ offset: clamp(at / duration, 0, 1), transform: poseTransform(pose, lean), easing: 'linear' });
  };
  const hold = (until: number) => {
    if (until <= now) return;
    if ((pose !== 'out' && pose !== 'bloom') || until - now < 400) {
      mark(until);
      return;
    }
    const half = sway.period / 2;
    let side: number = lean > 0 ? -1 : lean < 0 ? 1 : sway.first;
    // A worm standing straight has half a swing to go to one side.
    let next = now + (lean === 0 ? half / 2 : half);
    while (next < until - 120) {
      frames[frames.length - 1]!.easing = 'ease-in-out';
      lean = side * sway.lean;
      mark(next);
      side = -side;
      next += half;
    }
    // Part of a swing is left before its next move.
    const share = (until - now) / (next - now);
    frames[frames.length - 1]!.easing = 'ease-in-out';
    lean = lerp(lean, side * sway.lean, share * share * (3 - 2 * share));
    mark(until);
  };
  mark(0);
  for (const move of moves) {
    hold(move.from);
    frames[frames.length - 1]!.easing = EASING[move.pose];
    pose = move.pose;
    if (pose === 'in' || pose === 'peek') lean = 0;
    mark(Math.max(move.to, now));
  }
  hold(duration);
  // Keyframe offsets must not run backwards.
  for (let index = 1; index < frames.length; index += 1) {
    frames[index]!.offset = Math.max(Number(frames[index]!.offset), Number(frames[index - 1]!.offset));
  }
  frames[frames.length - 1]!.offset = 1;
  return frames;
}

/** The glow behind the worms: dark until they bloom, then on, pulsing like tree lights. */
export function glowFrames(blooms: number, bloomed: number, duration: number): Keyframe[] {
  // It comes up with the worms, not ahead of them: the first of them needs a moment to peep out.
  const frames: Keyframe[] = [{ offset: 0, opacity: 0 }, { offset: clamp(lerp(blooms, bloomed, 0.4) / duration, 0, 1), opacity: 0 }];
  let bright = true;
  for (let at = Math.max(bloomed, blooms + 1); at < duration; at += 520) {
    frames.push({ offset: clamp(at / duration, 0, 1), opacity: bright ? 1 : 0.6 });
    bright = !bright;
  }
  frames.push({ offset: 1, opacity: 1 });
  return frames;
}

/** A glint on a worm as it comes into bloom: one flash, and a smaller one after it. */
export function twinkleFrames(at: number, duration: number): Keyframe[] {
  const frame = (time: number, size: number, opacity: number): Keyframe => ({
    offset: clamp(time / duration, 0, 1),
    transform: `scale(${size}) rotate(${Math.round(size * 45)}deg)`,
    opacity,
  });
  return [frame(0, 0.2, 0), frame(at, 0.2, 0), frame(at + 150, 1, 1), frame(at + 520, 0.2, 0), frame(at + 1150, 0.2, 0), frame(at + 1290, 0.75, 0.9), frame(at + 1640, 0.2, 0), frame(duration, 0.2, 0)];
}

/* ------------------------------------------------------------ drawing */

/** A whorl of feathery arms seen from a little above: a ring of points, long and short by turns. */
function whorl(rx: number, ry: number, arms: number, notch: number): string {
  const points: string[] = [];
  for (let step = 0; step < arms * 2; step += 1) {
    const angle = (step / (arms * 2)) * Math.PI * 2;
    const reach = step % 2 === 0 ? 1 : notch;
    points.push(`${n(Math.cos(angle) * rx * reach)},${n(Math.sin(angle) * ry * reach)}`);
  }
  return points.join(' ');
}

/** One spiral plume: whorls of feathery arms winding up a stem, widest at the bottom, like a little fir. */
function plumeSvg(paint: WormPaint, x: number, lean: number, turn: 1 | -1, size: number): string {
  let whorls = '';
  for (let step = 0; step < 5; step += 1) {
    const y = -(8 + step * 5.8 - step * step * 0.32);
    const rx = 11.2 - step * 2.15;
    const ry = rx * 0.4 + 0.4;
    const arms = Math.round(11 - step * 1.5);
    // Each whorl tilts the same way, as one turn of a spiral does: its shaded underside, its
    // pale tips, and its colour inside them.
    whorls +=
      `<g transform="translate(0 ${n(y)}) rotate(${-11 * turn})">` +
      `<polygon points="${whorl(rx, ry, arms, 0.74)}" transform="translate(0 ${n(ry * 0.55)})" fill="${paint.dark}"/>` +
      `<polygon points="${whorl(rx, ry, arms, 0.72)}" fill="${paint.tip}" stroke="${paint.dark}" stroke-width="0.45" stroke-linejoin="round"/>` +
      `<polygon points="${whorl(rx * 0.8, ry * 0.8, arms, 0.76)}" fill="${paint.main}"/>` +
      '</g>';
  }
  return (
    `<g transform="translate(${n(x)} -1.5) rotate(${n(lean)}) scale(${n(size)})">` +
    `<path d="M0 1 L0 -29" stroke="${paint.dark}" stroke-width="2.4" stroke-linecap="round"/>` +
    whorls +
    `<circle cy="-30" r="1.5" fill="${paint.tip}" stroke="${paint.dark}" stroke-width="0.45"/>` +
    '</g>'
  );
}

/** A worm: its neck in the hole, a little stopper on a stalk, and its two plumes leaning apart. */
export function wormSvg(spot: WormSpot): string {
  const paint = WORM_PAINTS[spot.paint % WORM_PAINTS.length]!;
  const { width, height } = WORM_BOX;
  return (
    `<svg viewBox="${-width / 2} ${-height} ${width} ${height}" aria-hidden="true" focusable="false">` +
    '<ellipse cx="1.5" cy="-4.5" rx="15" ry="4.2" fill="#08222c" fill-opacity="0.34"/>' +
    `<path d="M-3.4 6 L-3.6 -3 Q0 -7 3.6 -3 L3.4 6 Z" fill="${paint.dark}"/>` +
    `<path d="M0 -4 L0 -9.5" stroke="${paint.dark}" stroke-width="1.3" stroke-linecap="round"/>` +
    `<circle cy="-10.5" r="1.8" fill="${paint.tip}" stroke="${paint.dark}" stroke-width="0.6"/>` +
    plumeSvg(paint, -2.2, -17, -1, spot.tall < 0 ? 1 : 0.86) +
    plumeSvg(paint, 2.2, 17, 1, spot.tall > 0 ? 1 : 0.86) +
    '</svg>'
  );
}

interface Tier {
  /** Its crown, its rim (where the lobes hang from), and half its width at the rim. */
  top: number;
  rim: number;
  half: number;
  lobes: number;
  droop: number;
  /** Where its lit face starts: under the tier above. */
  face: number;
}

/** Bottom tier first: each is drawn over the one below. */
const TIERS: readonly Tier[] = [
  { top: 150, rim: 292, half: 102, lobes: 6, droop: 15, face: 206 },
  { top: 80, rim: 204, half: 75, lobes: 5, droop: 13, face: 116 },
  { top: 38, rim: 114, half: 46, lobes: 4, droop: 11, face: 38 },
];
/** No two lobes hang alike. */
const HANG = [1.12, 0.84, 1, 0.9, 1.16, 0.86, 1.05] as const;

/** A tier's lobes from the right: the middle of each, how wide it is, and how low it hangs. */
function lobesOf(tier: Tier): { x: number; wide: number; hang: number }[] {
  const wide = (tier.half * 2) / tier.lobes;
  return Array.from({ length: tier.lobes }, (_, lobe) => ({
    x: ROCK.middle + tier.half - (lobe + 0.5) * wide,
    wide,
    hang: tier.droop * HANG[(lobe + tier.lobes) % HANG.length]!,
  }));
}

/** A tier's outline: up one flank in two swelling lumps, over the crown, and back along the rim in lobes. */
function tierPath(tier: Tier): string {
  const { top, rim, half } = tier;
  const cx = ROCK.middle;
  const tall = rim - top;
  const at = (side: number, across: number, up: number) => `${n(cx + side * half * across)} ${n(rim - tall * up)}`;
  // The two flanks are not quite alike: the right one's knee sits a little further out.
  let d =
    `M${at(-1, 1, 0)} C${at(-1, 1.04, 0.3)} ${at(-1, 0.74, 0.46)} ${at(-1, 0.62, 0.56)} C${at(-1, 0.56, 0.82)} ${at(-1, 0.3, 1)} ${at(0, 0, 1)}` +
    ` C${at(1, 0.3, 1)} ${at(1, 0.6, 0.82)} ${at(1, 0.66, 0.56)} C${at(1, 0.78, 0.46)} ${at(1, 1.04, 0.3)} ${at(1, 1, 0)}`;
  for (const lobe of lobesOf(tier)) {
    const from = lobe.x + lobe.wide / 2;
    const to = lobe.x - lobe.wide / 2;
    const low = rim + lobe.hang * 1.3;
    d += ` C${n(from + lobe.wide * 0.08)} ${n(low)} ${n(to - lobe.wide * 0.08)} ${n(low)} ${n(to)} ${n(rim)}`;
  }
  return `${d}Z`;
}

/** The same scatter every time: the rock is one painting, and only its worms change. */
function scatter(seed: number): Random {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** The cracks between a tier's lobes, running up towards its crown: a soft valley, and an inked line in it. */
function creases(tier: Tier): string {
  const { rim, top } = tier;
  const cx = ROCK.middle;
  let d = '';
  for (const [index, lobe] of lobesOf(tier).entries()) {
    if (index === 0) continue;
    const x = lobe.x + lobe.wide / 2;
    const reach = (rim - top) * (0.3 + 0.09 * (index % 3));
    const lean = (cx - x) * 0.32;
    d += `M${n(x)} ${n(rim + 1)} C${n(x + 1.5)} ${n(rim - reach * 0.4)} ${n(x + lean * 0.5)} ${n(rim - reach * 0.7)} ${n(x + lean)} ${n(rim - reach)}`;
  }
  return (
    `<path d="${d}" fill="none" stroke="#082a33" stroke-opacity="0.22" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="#0d2f33" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="#eef9b4" stroke-opacity="0.38" stroke-width="1.1" stroke-linecap="round" transform="translate(2.2 0.6)"/>`
  );
}

/** Each lobe swells: light on its shoulder, dark where it curls under, a few inked strokes in the dark. */
function lobeForms(tier: Tier, id: string): string {
  const { rim, half, face } = tier;
  const cx = ROCK.middle;
  let forms = `<ellipse cx="${n(cx - half * 0.2)}" cy="${n(face + (rim - face) * 0.3)}" rx="${n(half * 0.66)}" ry="${n((rim - face) * 0.3)}" fill="url(#${id}-lit)"/>`;
  let ink = '';
  for (const lobe of lobesOf(tier)) {
    forms +=
      `<ellipse cx="${n(lobe.x + 1)}" cy="${n(rim + lobe.hang * 1.05)}" rx="${n(lobe.wide * 0.58)}" ry="${n(lobe.hang * 1.05)}" fill="url(#${id}-dim)"/>` +
      `<ellipse cx="${n(lobe.x - lobe.wide * 0.1)}" cy="${n(rim - 14)}" rx="${n(lobe.wide * 0.36)}" ry="13" fill="url(#${id}-lit)" fill-opacity="0.8"/>`;
    for (const [rise, span] of [[0.55, 0.3], [0.22, 0.22]] as const) {
      const y = rim + lobe.hang * rise;
      ink += `M${n(lobe.x - lobe.wide * span)} ${n(y)} Q${n(lobe.x + 1)} ${n(y + lobe.hang * 0.5)} ${n(lobe.x + lobe.wide * span)} ${n(y - 1)}`;
    }
  }
  return `${forms}<path d="${ink}" fill="none" stroke="#0b2b30" stroke-opacity="0.42" stroke-width="1" stroke-linecap="round"/>`;
}

/** The coral's skin: patches of other colours, and its polyps as a scatter of small pits. */
function skin(tier: Tier, id: string, random: Random): string {
  const { rim, half, face, droop } = tier;
  const cx = ROCK.middle;
  let patches = '';
  for (const [index, tint] of ['warm', 'cool', 'rose', 'warm', 'cool', 'rose', 'cool'].entries()) {
    // Warm patches keep to the lit top of the face, cool ones to the shade lower down.
    const high = tint === 'warm' ? 0.05 + random() * 0.4 : 0.4 + random() * 0.6;
    patches += `<ellipse cx="${n(cx + (random() * 2 - 1) * half * 0.85)}" cy="${n(lerp(face, rim + droop, high))}" rx="${n(13 + random() * 17)}" ry="${n(9 + random() * 10)}" fill="url(#${id}-${tint})" transform="rotate(${n(index * 23 - 60)} ${cx} ${n((face + rim) / 2)})"/>`;
  }
  // Dabs of lighter and darker green, hard-edged like brush marks, so the face is not one smooth blend.
  let pale = '';
  let deep = '';
  for (let dab = 0; dab < 46; dab += 1) {
    const spot = `M${n(cx + (random() * 2 - 1) * half)} ${n(lerp(face, rim + droop * 1.4, random()))}h${n(1 + random() * 7)}`;
    if (dab % 2 === 0) pale += spot;
    else deep += spot;
  }
  patches +=
    `<path d="${pale}" fill="none" stroke="#e4f59a" stroke-opacity="0.13" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="${deep}" fill="none" stroke="#0b3a34" stroke-opacity="0.14" stroke-width="9" stroke-linecap="round"/>`;
  let pits = '';
  let glints = '';
  let knobs = '';
  for (let y = face - 2; y < rim + droop * 1.5; y += 5) {
    for (let x = cx - half - 4; x < cx + half + 4; x += 5.4) {
      const px = x + random() * 5;
      const py = y + random() * 4.4;
      const kind = random();
      if (kind < 0.56) {
        pits += `M${n(px)} ${n(py)}h0.01`;
        glints += `M${n(px + 0.7)} ${n(py + 0.8)}h0.01`;
      } else if (kind < 0.62) {
        knobs += `M${n(px)} ${n(py)}h0.01`;
      }
    }
  }
  return (
    patches +
    `<path d="${glints}" fill="none" stroke="#f4ffc2" stroke-opacity="0.45" stroke-width="1.7" stroke-linecap="round"/>` +
    `<path d="${pits}" fill="none" stroke="#0c3336" stroke-opacity="0.62" stroke-width="1.7" stroke-linecap="round"/>` +
    `<path d="${knobs}" fill="none" stroke="#0e3940" stroke-opacity="0.35" stroke-width="3.6" stroke-linecap="round"/>` +
    `<path d="${knobs}" fill="none" stroke="#e9f7a6" stroke-opacity="0.6" stroke-width="2.2" stroke-linecap="round" transform="translate(-0.5 -0.6)"/>`
  );
}

/** A tube hole: its chalky rim standing a little proud of the coral, dark inside, the worm's foot down in it. */
function holeSvg(spot: WormSpot): string {
  const { x, y, size } = spot;
  const paint = WORM_PAINTS[spot.paint % WORM_PAINTS.length]!;
  const rx = 8.8 * size;
  const ry = 4.4 * size;
  return (
    `<ellipse cx="${n(x + size)}" cy="${n(y + 2.8 * size)}" rx="${n(rx + size)}" ry="${n(ry + 0.6 * size)}" fill="#07212b" fill-opacity="0.5"/>` +
    `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="#e6deb0" stroke="#132b2a" stroke-width="1.1"/>` +
    // The front of the rim is in its own shade.
    `<path d="M${n(x - rx + 0.8)} ${n(y + 0.6)} A${n(rx - 0.8)} ${n(ry - 0.8)} 0 0 0 ${n(x + rx - 0.8)} ${n(y + 0.6)}" fill="none" stroke="#a39662" stroke-width="${n(1.3 * size)}"/>` +
    `<ellipse cx="${n(x)}" cy="${n(y - 0.5 * size)}" rx="${n(6.2 * size)}" ry="${n(2.8 * size)}" fill="#0a1822"/>` +
    `<ellipse cx="${n(x)}" cy="${n(y + 0.9 * size)}" rx="${n(3.5 * size)}" ry="${n(1.3 * size)}" fill="${paint.dark}"/>`
  );
}

/** What grows at the rock's foot: a branching coral, a few tube sponges and a small brain coral. */
function footSvg(id: string): string {
  const branch = 'M35 337 L36 317 M36 325 L24 312 L20 299 M24 312 L30 302 M36 319 L47 308 L46 297 M47 308 L55 303 M20 305 L14 300';
  const tips = 'M20 299h0.01M30 302h0.01M46 297h0.01M55 303h0.01M14 300h0.01';
  const tube = (x: number, top: number, wide: number) =>
    `<path d="M${n(x - wide)} 337 C${n(x - wide - 1.5)} ${n(top + 14)} ${n(x - wide - 1.5)} ${n(top + 4)} ${n(x - wide)} ${n(top)} L${n(x + wide)} ${n(top)} C${n(x + wide + 1.5)} ${n(top + 4)} ${n(x + wide + 1.5)} ${n(top + 14)} ${n(x + wide)} 337 Z" fill="url(#${id}-sponge)" stroke="#6e3f10" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M${n(x - wide * 0.45)} ${n(top + 7)} L${n(x - wide * 0.5)} 331" stroke="#fff3c0" stroke-width="${n(wide * 0.34)}" stroke-linecap="round" stroke-opacity="0.65"/>` +
    `<ellipse cx="${n(x)}" cy="${n(top)}" rx="${n(wide + 0.6)}" ry="${n(wide * 0.46)}" fill="#f6d77a" stroke="#6e3f10" stroke-width="1.5"/>` +
    `<ellipse cx="${n(x)}" cy="${n(top + 0.5)}" rx="${n(wide * 0.66)}" ry="${n(wide * 0.26)}" fill="#4b2a0e"/>`;
  return (
    `<path d="${branch}" fill="none" stroke="#6b1f3e" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${branch}" fill="none" stroke="#ec6f92" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${branch}" fill="none" stroke="#b9426c" stroke-opacity="0.7" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.6 1)"/>` +
    `<path d="${branch}" fill="none" stroke="#ffd3df" stroke-opacity="0.85" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(-1.5 -1.2)"/>` +
    `<path d="${tips}" fill="none" stroke="#fff0f4" stroke-width="3.4" stroke-linecap="round"/>` +
    tube(194, 308, 6.5) +
    tube(209, 297, 7.6) +
    tube(222, 315, 5.4) +
    `<path d="M150 337 C148 322 158 313 169 313 C180 313 189 322 187 337 Z" fill="url(#${id}-brain)" stroke="#3d2a66" stroke-width="1.8" stroke-linejoin="round"/>` +
    '<path d="M155 331 C157 323 162 328 163 321 C164 316 169 318 169 323 M167 334 C168 327 173 330 174 323 C175 319 179 320 180 324 M178 334 C179 330 182 330 182 327 M158 322 C160 318 163 317 165 318" fill="none" stroke="#4f3990" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M154 322 C158 316 165 315 170 316" fill="none" stroke="#f1e8ff" stroke-opacity="0.85" stroke-width="1.7" stroke-linecap="round"/>'
  );
}

/**
 * The rock: sand, a dark stump, three tiers of lobed coral lit from above, and the tube holes.
 * `id` keeps its gradients and clips apart from another copy's on the same page.
 */
export function rockSvg(id: string, spots: readonly WormSpot[]): string {
  const paths = TIERS.map(tierPath);
  const random = scatter(20261225);
  const stump = 'M80 292 C77 300 79 308 74 316 C70 322 70 330 64 337 L178 337 C172 330 173 322 169 315 C165 308 166 300 162 292 Z';
  const faceStops =
    '<stop offset="0" stop-color="#e2e98f"/><stop offset="0.24" stop-color="#abcb62"/><stop offset="0.56" stop-color="#5f9d52"/>' +
    '<stop offset="0.84" stop-color="#2f704f"/><stop offset="1" stop-color="#1c4a48"/>';
  const fade = (name: string, paint: string, strength: number) =>
    `<radialGradient id="${id}-${name}"><stop offset="0" stop-color="${paint}" stop-opacity="${strength}"/><stop offset="1" stop-color="${paint}" stop-opacity="0"/></radialGradient>`;
  let defs =
    `<linearGradient id="${id}-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffbd0" stop-opacity="0.22"/><stop offset="0.32" stop-color="#fffbd0" stop-opacity="0"/>` +
    '<stop offset="0.56" stop-color="#0a2436" stop-opacity="0"/><stop offset="1" stop-color="#0a2436" stop-opacity="0.5"/></linearGradient>' +
    fade('lit', '#f6f8b4', 0.55) +
    fade('dim', '#08242a', 0.55) +
    fade('warm', '#f6e36e', 0.42) +
    fade('cool', '#0f6a8a', 0.4) +
    fade('rose', '#b05fa6', 0.34) +
    `<linearGradient id="${id}-stump" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2038"/><stop offset="0.5" stop-color="#4a4160"/><stop offset="1" stop-color="#7a6c86"/></linearGradient>` +
    `<linearGradient id="${id}-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ebc2"/><stop offset="1" stop-color="#c4ad7c"/></linearGradient>` +
    `<linearGradient id="${id}-sponge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe391"/><stop offset="0.45" stop-color="#f1b63f"/><stop offset="1" stop-color="#b96f1c"/></linearGradient>` +
    `<radialGradient id="${id}-brain" cx="0.35" cy="0.25" r="0.9"><stop offset="0" stop-color="#d9c6f7"/><stop offset="0.5" stop-color="#a685dc"/><stop offset="1" stop-color="#6b4aa8"/></radialGradient>` +
    `<clipPath id="${id}-stumpclip"><path d="${stump}"/></clipPath>`;
  let tiers = '';
  for (const [index, tier] of TIERS.entries()) {
    const d = paths[index]!;
    const above = paths[index + 1];
    defs +=
      `<linearGradient id="${id}-face${index}" gradientUnits="userSpaceOnUse" x1="0" y1="${tier.face}" x2="0" y2="${n(tier.rim + tier.droop * 1.2)}">${faceStops}</linearGradient>` +
      `<clipPath id="${id}-tier${index}"><path d="${d}"/></clipPath>`;
    tiers +=
      `<path d="${d}" fill="url(#${id}-face${index})"/>` +
      `<g clip-path="url(#${id}-tier${index})">` +
      `<rect width="${ROCK.width}" height="${ROCK.height}" fill="url(#${id}-side)"/>` +
      skin(tier, id, random) +
      creases(tier) +
      lobeForms(tier, id) +
      // Darker towards every edge, where the coral turns away, and a rim of light on top.
      `<path d="${d}" fill="none" stroke="#082830" stroke-opacity="0.32" stroke-width="13"/>` +
      `<path d="${d}" fill="none" stroke="#fbffd6" stroke-opacity="0.5" stroke-width="3.6" transform="translate(2.4 3.6)"/>` +
      // The tier above overhangs this one and shades it: deep close under it, fainter further down.
      (above ? `<path d="${above}" fill="#061c2a" fill-opacity="0.24" transform="translate(5 22)"/><path d="${above}" fill="#061c2a" fill-opacity="0.5" transform="translate(3 10)"/>` : '') +
      '</g>' +
      `<path d="${d}" fill="none" stroke="#11282a" stroke-width="2.8" stroke-linejoin="round"/>`;
  }
  return (
    `<svg viewBox="0 0 ${ROCK.width} ${ROCK.height}" aria-hidden="true" focusable="false"><defs>${defs}</defs>` +
    `<path d="M2 341 C20 326 62 320 120 320 C178 320 220 326 238 341 Z" fill="url(#${id}-sand)" stroke="#7c6c4a" stroke-opacity="0.7" stroke-width="1.2"/>` +
    '<path d="M30 333 C40 331 50 331 58 332 M186 331 C196 329 208 330 216 332 M96 338 C110 336 130 336 146 338" fill="none" stroke="#a8946a" stroke-opacity="0.7" stroke-width="1" stroke-linecap="round"/>' +
    '<path d="M62 334h1.5M70 337h0.01M228 335h1M12 337h1.2" fill="none" stroke="#8f7d5c" stroke-width="2.6" stroke-linecap="round"/>' +
    '<ellipse cx="123" cy="333" rx="96" ry="6.5" fill="#12283f" fill-opacity="0.34"/>' +
    `<path d="${stump}" fill="url(#${id}-stump)"/>` +
    `<g clip-path="url(#${id}-stumpclip)"><rect width="${ROCK.width}" height="${ROCK.height}" fill="url(#${id}-side)"/>` +
    '<path d="M96 300 L92 318 L98 337 M124 298 L128 316 L122 337 M148 300 L152 320 L147 337" fill="none" stroke="#14142a" stroke-opacity="0.65" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M86 326h0.01M108 322h0.01M138 328h0.01M158 324h0.01M114 332h0.01" fill="none" stroke="#b7a9c4" stroke-opacity="0.6" stroke-width="2.6" stroke-linecap="round"/></g>' +
    // Two barnacles on the stump, like the ones on the grumpy crab's shell.
    '<path d="M104 318 L107 309 L114 309 L117 318 Z M124 327 L126 320 L132 320 L134 327 Z" fill="#bdb5a8" stroke="#2a2438" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<path d="M108.5 310.5h4M127.5 321.3h3" fill="none" stroke="#2a2438" stroke-width="2" stroke-linecap="round"/>' +
    `<path d="${stump}" fill="none" stroke="#11142a" stroke-width="2.6" stroke-linejoin="round"/>` +
    tiers +
    footSvg(id) +
    spots.map(holeSvg).join('') +
    '</svg>'
  );
}

/** The starfish for the top: five plump arms, lit from above, with a row of pale knobs down each. */
export function starfishSvg(id: string): string {
  const middle = 30;
  const point = (angle: number, reach: number) => `${n(middle + Math.cos((angle * Math.PI) / 180) * reach)} ${n(middle + 2 + Math.sin((angle * Math.PI) / 180) * reach)}`;
  let d = `M${point(-90 - 36, 11.5)}`;
  let knobs = `<circle cx="${middle}" cy="${middle + 2}" r="2.6"/>`;
  for (let arm = 0; arm < 5; arm += 1) {
    const angle = -90 + arm * 72;
    d += ` Q${point(angle - 17, 17)} ${point(angle - 6, 25.5)} Q${point(angle, 29.5)} ${point(angle + 6, 25.5)} Q${point(angle + 17, 17)} ${point(angle + 36, 11.5)}`;
    for (const [reach, size] of [[8, 2], [14, 1.7], [19.5, 1.3]] as const) {
      const [x, y] = point(angle, reach).split(' ');
      knobs += `<circle cx="${x}" cy="${y}" r="${size}"/>`;
    }
  }
  return (
    '<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false"><defs>' +
    `<radialGradient id="${id}-skin" cx="0.42" cy="0.34" r="0.75"><stop offset="0" stop-color="#ffd46a"/><stop offset="0.5" stop-color="#f6962f"/><stop offset="1" stop-color="#d4551d"/></radialGradient>` +
    '</defs>' +
    `<path d="${d}Z" fill="url(#${id}-skin)" stroke="#6f2a0e" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="${d}Z" fill="none" stroke="#fff3c4" stroke-opacity="0.55" stroke-width="1.4" stroke-linejoin="round" transform="translate(30 32) scale(0.82) translate(-30.6 -33.2)"/>` +
    `<g fill="#fff0bf" stroke="#b9621c" stroke-width="0.6">${knobs}</g>` +
    '</svg>'
  );
}

let copies = 0;

export interface StarTrip {
  /** Where the paw holds it until it is let go, in page pixels. */
  carried: readonly TimedPoint[];
  /** Its way from the paw to the tip, in page pixels: it lands at the last point. */
  flight: readonly TimedPoint[];
  /** When the worms are in bloom, and it starts to twinkle. */
  bloomed: number;
  /** How wide it is, in page pixels. */
  size: number;
  duration: number;
}

/**
 * The starfish's whole scene as keyframes: in on the paw, small and tilted; turning once and
 * growing as it floats up; a squash as it lands; then a twinkle in time with the worms' glow.
 */
export function starfishFrames(trip: StarTrip): Keyframe[] {
  const { carried, flight, bloomed, size, duration } = trip;
  const tip = flight[flight.length - 1] ?? carried[carried.length - 1] ?? { at: 0, x: 0, y: 0 };
  const lands = tip.at;
  const pose = (at: number, spot: Point, turn: number, wide: number, tall = wide, opacity = 1): Keyframe => ({
    offset: clamp(at / duration, 0, 1),
    transform: `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px) rotate(${turn.toFixed(0)}deg) scale(${wide.toFixed(3)}, ${tall.toFixed(3)})`,
    opacity,
  });
  const frames = carried.map((point) => pose(point.at, point, -14, 0.62));
  for (const [index, point] of flight.entries()) {
    if (index === 0) continue;
    const gone = index / (flight.length - 1);
    frames.push(pose(point.at, point, lerp(-14, 360, gone), lerp(0.62, 1, gone)));
  }
  frames.push(pose(lands + 90, { x: tip.x, y: tip.y + size * 0.05 }, 360, 1.16, 0.84), pose(lands + 240, tip, 360, 0.95, 1.07), pose(lands + 400, tip, 360, 1));
  const fades = duration * 0.95;
  for (let at = Math.max(bloomed, lands + 400), big = true; at < fades - 200; at += 520, big = !big) {
    frames.push(pose(at, tip, 360, big ? 1.1 : 1));
  }
  frames.push(pose(fades, tip, 360, 1), pose(duration, tip, 360, 1, 1, 0));
  // Keyframe offsets must not run backwards.
  for (let index = 1; index < frames.length; index += 1) {
    frames[index]!.offset = Math.max(Number(frames[index]!.offset), Number(frames[index - 1]!.offset));
  }
  return heldFrames(frames);
}

/** Draws the starfish in its box, with the light that comes on round it, and sends it on its way. */
export function buildStarfish(star: HTMLElement, trip: StarTrip): void {
  copies += 1;
  star.innerHTML = `<div class="reef-star-glow"></div>${starfishSvg(`reef-starfish-${copies}`)}`;
  animate(star, starfishFrames(trip), 0, trip.duration);
  const lands = clamp((trip.flight[trip.flight.length - 1]?.at ?? 0) / trip.duration, 0, 1);
  const lit = clamp(trip.bloomed / trip.duration, lands, 1);
  animate(
    star.firstElementChild!,
    [
      { opacity: 0, transform: 'scale(0.4)', offset: 0 },
      { opacity: 0, transform: 'scale(0.4)', offset: lands },
      { opacity: 1, transform: 'scale(1)', offset: lit },
      { opacity: 1, transform: 'scale(1)', offset: 1 },
    ],
    0,
    trip.duration,
  );
}

const TWINKLE_SVG =
  '<svg viewBox="-10 -10 20 20" aria-hidden="true" focusable="false">' +
  '<path d="M0 -10 Q1.3 -1.3 10 0 Q1.3 1.3 0 10 Q-1.3 1.3 -10 0 Q-1.3 -1.3 0 -10 Z" fill="#fffbe6"/></svg>';

/** A place in the rock's units as a share of its box, for CSS. */
function share(value: number, of: number): string {
  return `${((value / of) * 100).toFixed(2)}%`;
}

/**
 * Fills the tree's box with the rock and its worms and sets them going. The worms are laid over
 * the rock, each in a box that cuts it off at its hole.
 */
export function buildWormRock(tree: HTMLElement, plan: WormRockPlan, duration: number): void {
  copies += 1;
  tree.innerHTML = rockSvg(`worm-rock-${copies}`, plan.spots);
  const glow = document.createElement('div');
  glow.className = 'worm-glow';
  glow.style.background = plan.spots
    .map((spot) => {
      const { x, y } = plumeMiddle(spot);
      const reach = 25 * spot.size;
      const paint = WORM_PAINTS[spot.paint % WORM_PAINTS.length]!;
      return `radial-gradient(ellipse ${share(reach, ROCK.width)} ${share(reach, ROCK.height)} at ${share(x, ROCK.width)} ${share(y, ROCK.height)}, ${paint.tip}e6, ${paint.main}99 42%, ${paint.main}00 100%)`;
    })
    .join(', ');
  tree.append(glow);
  animate(glow, glowFrames(plan.blooms, plan.bloomed, duration), 0, duration);
  // Lower worms stand in front of higher ones.
  const front = plan.spots.map((_, index) => index).sort((a, b) => plan.spots[a]!.y - plan.spots[b]!.y);
  const twinkles: HTMLElement[] = [];
  for (const index of front) {
    const spot = plan.spots[index]!;
    const moves = plan.moves[index]!;
    const width = WORM_BOX.width * spot.size;
    const height = WORM_BOX.height * spot.size;
    const hole = document.createElement('div');
    hole.className = 'worm-hole';
    hole.style.left = share(spot.x - width / 2, ROCK.width);
    hole.style.top = share(spot.y - height, ROCK.height);
    hole.style.width = share(width, ROCK.width);
    hole.style.height = share(height, ROCK.height);
    const worm = document.createElement('div');
    worm.className = 'worm';
    worm.innerHTML = wormSvg(spot);
    hole.append(worm);
    tree.append(hole);
    animate(worm, wormFrames(moves, plan.sways[index]!, duration), 0, duration);

    // A glint on the tip of its taller plume as it comes into bloom.
    const glint = 17 * spot.size;
    const twinkle = document.createElement('div');
    twinkle.className = 'worm-twinkle';
    twinkle.style.left = share(spot.x + spot.tall * 12.5 * spot.size - glint / 2, ROCK.width);
    twinkle.style.top = share(spot.y - 34 * spot.size - glint / 2, ROCK.height);
    twinkle.style.width = share(glint, ROCK.width);
    twinkle.style.height = share(glint, ROCK.height);
    twinkle.innerHTML = TWINKLE_SVG;
    twinkles.push(twinkle);
    animate(twinkle, twinkleFrames(moves[moves.length - 1]?.to ?? plan.bloomed, duration), 0, duration);
  }
  tree.append(...twinkles);
}
