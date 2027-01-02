/**
 * The kitty's arms for the new-puzzle shuffle.
 *
 * Two furry forelegs reach in from beyond the screen edge, swipe across the board
 * twice (batting tiles as they go), then pull back out of sight. The shoulder is
 * never on screen: the arm is drawn longer than it ever reaches.
 *
 * Variants: a pair of arms from one side, an ambush with one arm from each of two opposite
 * sides (two cats, two coats), one big paw, three quick paws (two from one side, one from the other), or
 * one paw that sneaks up on a tile, ever so slowly, and has another cat's paw smack it away.
 */
import { svgNumber } from '../math';
import {
  type Box,
  type Point,
  type ShuffleDirection,
  type Size,
  type SweepActor,
  type SweepPose,
  clamp,
  directionHeading,
  easeInCubic,
  easeInOutSine,
  easeOutCubic,
  edgePoint,
  frameExtents,
  lerp,
  ramp,
  smoothstep,
} from './sweep';
import type { ShuffleVariant } from './variants';

/** Timeline of one arm, in milliseconds from the moment it starts moving. */
export const CAT_ARM_TIMELINE = {
  reachEnd: 480,
  swipe1: [540, 980],
  swipe2: [1080, 1520],
  leave: [1600, 1960],
  duration: 1960,
} as const;

/** Delay between the first and second arm. */
export const CAT_ARM_STAGGER_MS = 360;
/** The shuffle waits this long before the first arm moves. */
export const CAT_ARM_LEAD_MS = 100;

/**
 * A cat's coat. Both arms of a run belong to the same cat. The paws are seen from the top,
 * so there are no pink beans: those are on the side facing the board.
 */
export interface CatCoat {
  id: string;
  /** tabby: stripes; solid: one colour; socks: paws another colour; patches: blotches. */
  pattern: 'tabby' | 'solid' | 'socks' | 'patches';
  fur: string;
  line: string;
  /** Lines between the toes, drawn over the paw. */
  toeLine: string;
  stripe?: string;
  /** The colour of the socks; a tabby may have them too. */
  sock?: string;
  /** The socks go up most of the leg. */
  long?: boolean;
  patches?: [string, string];
}

export const CAT_COATS: readonly CatCoat[] = [
  { id: 'ginger', pattern: 'tabby', fur: '#e8964a', stripe: '#c0661f', line: '#6b3a16', toeLine: '#8a4b1c' },
  { id: 'cream', pattern: 'tabby', fur: '#f6e3cf', stripe: '#dba97c', line: '#5d4231', toeLine: '#7a5a44' },
  { id: 'grey-tabby', pattern: 'tabby', fur: '#b1b0ab', stripe: '#6c6b66', line: '#383735', toeLine: '#4f4e4a' },
  { id: 'tuxedo', pattern: 'socks', fur: '#262524', sock: '#f8f6f1', line: '#0e0e0d', toeLine: '#8f8a82' },
  { id: 'white', pattern: 'solid', fur: '#fbf7ef', line: '#6f675c', toeLine: '#a39b8f' },
  { id: 'black', pattern: 'solid', fur: '#282726', line: '#0c0c0b', toeLine: '#77736d' },
  { id: 'calico', pattern: 'patches', fur: '#fbf7ef', patches: ['#e0893a', '#3a322d'], line: '#5d4231', toeLine: '#8f7a68' },
  { id: 'tortoiseshell', pattern: 'patches', fur: '#40302a', patches: ['#cf7a34', '#8f5a34'], line: '#1b130f', toeLine: '#9a7a62' },
  { id: 'siamese', pattern: 'socks', fur: '#efe3cf', sock: '#5b4334', line: '#45322a', toeLine: '#c7b199' },
  { id: 'mowzer', pattern: 'tabby', fur: '#8f7a63', stripe: '#382e27', sock: '#fbf8f2', long: true, line: '#2d241c', toeLine: '#8d7c66' },
  { id: 'brown-tabby', pattern: 'tabby', fur: '#9b866d', stripe: '#41372f', sock: '#fbf8f2', line: '#33291f', toeLine: '#8d7c66' },
  // The cats of more-coats.ts, in their colors.
  { id: 'black-and-white', pattern: 'patches', fur: '#fbf7ef', patches: ['#35302d', '#fbf7ef'], line: '#3a322c', toeLine: '#8f8a82' },
  { id: 'lilac', pattern: 'solid', fur: '#c9b6b8', line: '#5c4a4e', toeLine: '#8a767a' },
  { id: 'ginger-and-white', pattern: 'tabby', fur: '#e8964a', stripe: '#c0661f', sock: '#fbf7ef', line: '#6b3a16', toeLine: '#a88468' },
  { id: 'silver-tabby', pattern: 'tabby', fur: '#d3d6d9', stripe: '#62686e', line: '#3d4145', toeLine: '#6a7076' },
  { id: 'chocolate', pattern: 'solid', fur: '#7b5140', line: '#2f1c14', toeLine: '#b08a78' },
  { id: 'ginger-van', pattern: 'solid', fur: '#fbf7ef', line: '#6b3a16', toeLine: '#a88468' },
  { id: 'blue', pattern: 'solid', fur: '#84909c', line: '#343b43', toeLine: '#56606a' },
  { id: 'flame-point', pattern: 'socks', fur: '#fbf1e2', sock: '#e6a468', line: '#70452a', toeLine: '#a8703c' },
  { id: 'dilute-tortoiseshell', pattern: 'patches', fur: '#8d93a0', patches: ['#ecc9a0', '#b9aaa4'], line: '#3c3f47', toeLine: '#5c606c' },
  { id: 'dilute-calico', pattern: 'patches', fur: '#fbf7ef', patches: ['#eec79a', '#949ba8'], line: '#5a5558', toeLine: '#8a8488' },
  { id: 'gray-and-white', pattern: 'socks', fur: '#8f959d', sock: '#fbf7ef', line: '#383b40', toeLine: '#8a8a8c' },
  { id: 'blue-point', pattern: 'socks', fur: '#eceae6', sock: '#8892a0', line: '#474d57', toeLine: '#d2d6dc' },
  { id: 'spotted-tabby', pattern: 'tabby', fur: '#dcab68', stripe: '#7c4c20', line: '#5b3a18', toeLine: '#7c5a30' },
  { id: 'sleek-fawn', pattern: 'solid', fur: '#dcb995', line: '#6b4a33', toeLine: '#8f6c50' },
  { id: 'sleek-slate', pattern: 'solid', fur: '#77828f', line: '#2e343c', toeLine: '#4c5661' },
  { id: 'sleek-white-and-gray', pattern: 'patches', fur: '#fbf7ef', patches: ['#8d8f9a', '#fbf7ef'], line: '#5f5a58', toeLine: '#8f8a88' },
  { id: 'maine-coon', pattern: 'tabby', fur: '#a98a62', stripe: '#4a3a2b', line: '#33291f', toeLine: '#6a543c' },
];

/** The arm coat that goes with each face coat (`CAT_FACES` in pets.ts), in the same order, so an arm is seen as often as its cat. */
export const HELPER_ARMS = [
  'ginger', 'grey-tabby', 'black', 'tuxedo', 'cream', 'calico', 'siamese', 'mowzer', 'brown-tabby',
  'lilac', 'white', 'tortoiseshell', 'ginger-and-white', 'blue', 'spotted-tabby', 'chocolate', 'sleek-white-and-gray', 'ginger-van', 'blue',
  'calico', 'grey-tabby', 'dilute-tortoiseshell', 'tuxedo', 'silver-tabby', 'ginger', 'sleek-fawn', 'dilute-calico', 'maine-coon', 'gray-and-white',
  'white', 'ginger', 'black', 'blue-point', 'siamese', 'brown-tabby', 'black-and-white', 'sleek-slate', 'cream', 'flame-point', 'silver-tabby',
] as const;
const ARM_COATS = HELPER_ARMS.map((id) => CAT_COATS.find((coat) => coat.id === id)!);

/** A coat that is not this one (and has a different fur colour), for a second cat. */
export function pickOtherCoat(coat: CatCoat, random: () => number): CatCoat {
  const others = ARM_COATS.filter((other) => other.id !== coat.id && other.fur !== coat.fur);
  return others[Math.min(others.length - 1, Math.floor(random() * others.length))] ?? coat;
}

export function pickCatCoat(roll: number): CatCoat {
  const index = Math.min(ARM_COATS.length - 1, Math.max(0, Math.floor(roll * ARM_COATS.length)));
  return ARM_COATS[index] ?? CAT_COATS[0]!;
}

let clipCount = 0;

interface ArmShape {
  /** Height of the paw box in pixels; the art is drawn 100 units tall. */
  thickness: number;
  length: number;
  /** Design units per pixel factor. */
  unit: number;
}

const num = svgNumber;

function polygon(points: ReadonlyArray<readonly [number, number]>): string {
  return `<polygon points="${points.map(([x, y]) => `${num(x)},${num(y)}`).join(' ')}"/>`;
}

/**
 * The arm, drawn pointing to the right with the paw at the right-hand end.
 * Every shape is drawn three times (halo, outline, fur) so the outline follows
 * the outside of the whole arm and not the seams between its parts.
 */
export function catArmSvg(shape: ArmShape, coat: CatCoat = CAT_COATS[1]!): string {
  const ld = shape.length / shape.unit;
  const { colours, halo, art } = armArt(ld, coat);
  return (
    `<svg class="cat-arm-svg" viewBox="0 0 ${num(ld)} 100" preserveAspectRatio="none" ` +
    `aria-hidden="true" focusable="false" data-coat="${coat.id}" style="${colours}">${halo}${art}</svg>`
  );
}

/** How far down from the top of `catArmUp` its toes end, and the middle of its paw is, in parts of its width. */
const UP_TIP = 0.2;
export const UP_GRIP = UP_TIP + 0.52;

/**
 * The same arm as it reaches up, in a box 40 wide and `long`, for a cat known by its fur and line: with the stripes, socks
 * or patches that go with them, or plain. Every arm that comes in from off the page is this one (owner, 2026-12-31).
 */
export function catArmUp(fur: string, line: string, long: number): string {
  const coat: CatCoat = CAT_COATS.find((one) => one.fur === fur && one.line === line) ?? CAT_COATS.find((one) => one.fur === fur) ?? { id: 'plain', pattern: 'solid', fur, line, toeLine: line };
  const { colours, art } = armArt((long - 40 * UP_TIP) / 0.4, coat);
  return (
    `<svg viewBox="0 0 40 ${num(long)}" aria-hidden="true" focusable="false" data-coat="${coat.id}">` +
    `<g style="${colours}" transform="matrix(0 -0.4 0.4 0 0 ${num(long)})">${art}</g></svg>`
  );
}

/** The arm in design units, `ld` long and 100 thick, that points to the right: its colors, the soft edge around it, and the arm. */
function armArt(ld: number, coat: CatCoat): { colours: string; halo: string; art: string } {
  const tipX = ld - 5;
  const x = (dx: number) => tipX + dx;

  // A furry foreleg: thick near the shoulder, narrowing to the wrist, then the round paw.
  const wristHalf = 27;
  const elbowHalf = 37;
  const half = (dx: number) =>
    lerp(elbowHalf, wristHalf, smoothstep(clamp((dx + 560) / 440, 0, 1)));

  // Sampled along the length so the narrowing is a smooth curve, not a kink.
  const along = [-ld - 80];
  for (let dx = -560; dx <= -40; dx += 40) if (dx > -ld - 80) along.push(dx);
  const shaft = polygon([
    ...along.map((dx): [number, number] => [x(dx), 50 - half(dx)]),
    ...along.reverse().map((dx): [number, number] => [x(dx), 50 + half(dx)]),
  ]);
  const mitt = `<ellipse cx="${num(x(-47))}" cy="50" rx="42" ry="41"/>`;
  const toeY = [-30, -10.5, 10.5, 30];
  const toeX = [-25, -13.5, -13.5, -25];
  const toes = toeY
    .map(
      (y, index) =>
        `<ellipse cx="${num(x(toeX[index] ?? -13.5))}" cy="${num(50 + y)}" rx="14.5" ry="12"/>`,
    )
    .join('');
  const body = shaft + mitt + toes;

  // Tabby stripes: slanted bands that stay inside the arm's edges.
  let stripes = '';
  for (let dx = -150; coat.pattern === 'tabby' && dx > -ld - 40; dx -= 58) {
    const a = dx;
    const b = dx - 13;
    const slant = 10;
    stripes += polygon([
      [x(a), 50 - half(a)],
      [x(b), 50 - half(b)],
      [x(b - slant), 50 + half(b - slant)],
      [x(a - slant), 50 + half(a - slant)],
    ]);
  }
  // Lines between the toes (the paw is seen from the top: no beans).
  const lines = [-20.3, 0, 20.3]
    .map((y, index) => {
      const nx = index === 1 ? -6.5 : -12;
      return `<path d="M${num(x(nx))} ${num(50 + y)} q -7 1 -13 -1"/>`;
    })
    .join('');

  // White socks (a tuxedo, the tabby with white) or dark points (a Siamese): the paw and the wrist.
  const top = coat.long ? -324 : -150;
  const sock =
    coat.sock
      ? polygon([
          [x(top), 50 - half(top)],
          [x(-60), 50 - half(-60)],
          [x(-60), 50 + half(-60)],
          [x(top - 12), 50 + half(top - 12)],
        ]) +
        mitt +
        toes
      : '';

  // Calico and tortoiseshell blotches, kept inside the arm by a clip of its outline.
  let patches = '';
  let clip = '';
  if (coat.pattern === 'patches') {
    clipCount += 1;
    const id = `cat-clip-${clipCount}`;
    clip = `<defs><clipPath id="${id}">${body}</clipPath></defs>`;
    let blotches = '';
    let index = 0;
    for (let dx = -30; dx > -ld - 40; dx -= 70) {
      const color = coat.patches?.[index % 2] ?? coat.fur;
      const y = 50 + (index % 3 === 0 ? -22 : index % 3 === 1 ? 18 : -4);
      const rx = 34 + ((index * 13) % 18);
      const ry = 20 + ((index * 7) % 12);
      blotches += `<ellipse cx="${num(x(dx))}" cy="${num(y)}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
      index += 1;
    }
    patches = `<g clip-path="url(#${id})">${blotches}</g>`;
  }

  const colours =
    `--cat-fur:${coat.fur};--cat-line:${coat.line};--cat-toe:${coat.toeLine};` +
    `--cat-stripe:${coat.stripe ?? coat.fur};--cat-sock:${coat.sock ?? coat.fur}`;
  return {
    colours,
    halo: `<g class="cat-halo">${body}</g>`,
    art:
      clip +
      `<g class="cat-outline">${body}</g>` +
      `<g class="cat-fur">${body}</g>` +
      `<g class="cat-stripe">${stripes}</g>` +
      patches +
      `<g class="cat-sock">${sock}</g>` +
      `<g class="cat-toe-lines">${lines}</g>`,
  };
}

interface ArmMotion {
  hiddenPivot: number;
  fullPivot: number;
  /** Swing in degrees at the end of a swipe. */
  amplitude: number;
  /** +1 or -1: which way the first swipe goes. */
  sign: number;
  /** Little forward lunge during each swipe, in pixels. */
  lunge: number;
}

export function catArmPose(local: number, motion: ArmMotion): SweepPose {
  const t = CAT_ARM_TIMELINE;
  const reach = easeOutCubic(ramp(local, 0, t.reachEnd));
  const leave = easeInCubic(ramp(local, t.leave[0], t.leave[1]));
  const extension = reach * (1 - leave);

  const cock = easeOutCubic(ramp(local, 60, t.reachEnd));
  const first = easeInOutSine(ramp(local, t.swipe1[0], t.swipe1[1]));
  const second = easeInOutSine(ramp(local, t.swipe2[0], t.swipe2[1]));
  const relax = smoothstep(ramp(local, t.leave[0] - 40, t.leave[1]));
  // -1 (cocked to one side) -> +1 (after the first swipe) -> -1 (after the second).
  const sweep = -cock + 2 * first - 2 * second;
  const swing = motion.sign * motion.amplitude * sweep * (1 - relax);

  const lunge =
    motion.lunge *
    (Math.sin(Math.PI * ramp(local, t.swipe1[0], t.swipe1[1])) +
      Math.sin(Math.PI * ramp(local, t.swipe2[0], t.swipe2[1]))) *
    extension;

  const contact =
    (local >= t.swipe1[0] + 24 && local <= t.swipe1[1] - 24) ||
    (local >= t.swipe2[0] + 24 && local <= t.swipe2[1] - 24);

  return {
    pivot: lerp(motion.hiddenPivot, motion.fullPivot, extension) + lunge,
    swing,
    contact,
  };
}

export interface CatArmPlanOptions {
  direction: ShuffleDirection;
  /** The part of the board that can be seen, in screen pixels. */
  area: Box;
  view: Size;
  random?: () => number;
  /** A coat to use; by default one is picked at random. */
  coat?: CatCoat;
  variant?: ShuffleVariant<'paws'>;
  /** Plan all the arms from this one side (used to build a mixed-side run). */
  sameSide?: boolean;
  /** How far each arm reaches, as a fraction of the way across (default depends on the arm count). */
  reachFractions?: readonly number[];
  /** The board's scale (sceneScale in scenes.ts), so the arms keep their size against the squares. */
  scale?: number;
}

/** Above this the arms would leave no room beside them on a small board. */
const MOST_ARM_SCALE = 1.5;
const armScale = (options: CatArmPlanOptions): number => Math.min(options.scale ?? 1, MOST_ARM_SCALE);

const OPPOSITE: Record<ShuffleDirection, ShuffleDirection> = {
  left: 'right',
  right: 'left',
  top: 'bottom',
  bottom: 'top',
};

/** Plan the cat's arms: where they enter, how far they reach, how wide they swipe. */
export function planCatArms(options: CatArmPlanOptions): SweepActor[] {
  const { direction, area, view, variant = 'pair' } = options;
  const random = options.random ?? Math.random;
  if (variant === 'sneak') return planSneakyPaw(options).actors;
  if (variant === 'ambush') {
    // One arm from each of two opposite sides: two different cats, so two different coats.
    const coat = options.coat ?? pickCatCoat(random());
    const otherCoat = pickOtherCoat(coat, random);
    const near = planCatArms({ ...options, coat, variant: 'pair' });
    const far = planCatArms({ ...options, coat: otherCoat, variant: 'pair', direction: OPPOSITE[direction] });
    return [near[0], far[far.length - 1]].flatMap((arm, index) =>
      arm ? [{ ...arm, start: CAT_ARM_LEAD_MS + index * CAT_ARM_STAGGER_MS }] : [],
    );
  }
  if (variant === 'three-paws' && !options.sameSide) {
    // Three arms never all come from one side: the outer two from this side, the middle one from the
    // opposite side, and that one is a different cat.
    const coat = options.coat ?? pickCatCoat(random());
    const near = planCatArms({ ...options, coat, sameSide: true, reachFractions: [0.46, 0.5, 0.46] });
    if (near.length === 3) {
      const far = planCatArms({
        ...options,
        coat: pickOtherCoat(coat, random),
        direction: OPPOSITE[direction],
        sameSide: true,
        // Short, so it stays clear of the two longer paws coming the other way.
        reachFractions: [0.28, 0.28, 0.28],
      });
      const middle = far[1];
      if (middle) return [near[0]!, middle, near[2]!];
    }
    return near;
  }
  const extents = frameExtents(direction, area, view);
  const forwardSpan = Math.max(1, extents.forwardMax - extents.forwardMin);
  const lateralSpan = Math.max(1, extents.lateralMax - extents.lateralMin);

  const bigPaw = variant === 'big-paw';
  const scale = armScale(options);
  const narrow = Math.min(area.right - area.left, area.bottom - area.top);
  const usual = clamp(0.22 * narrow, 50, 104) * scale;
  // The big paw never takes more than half of the board's narrow side.
  const big = scale > 1 ? Math.min(usual * 1.7, Math.max(narrow * 0.45, usual)) : usual * 1.7;
  const thickness = bigPaw ? big : variant === 'three-paws' ? usual * 0.8 : usual;
  const threePaws = variant === 'three-paws' && lateralSpan >= thickness * 3.6;
  const armCount = bigPaw ? 1 : threePaws ? 3 : lateralSpan >= thickness * 3 ? 2 : 1;
  const lanes = armCount === 3 ? [0.18, 0.5, 0.82] : armCount === 2 ? [0.27, 0.73] : [0.5];
  const reachFractions =
    options.reachFractions ??
    (armCount === 3 ? [0.55, 0.72, 0.6] : armCount === 2 ? [0.6, 0.7] : [bigPaw ? 0.74 : 0.66]);
  const stagger = armCount === 3 ? CAT_ARM_STAGGER_MS * 0.62 : CAT_ARM_STAGGER_MS;
  const heading = directionHeading(direction);
  const first = random() < 0.5 ? 1 : -1;
  // One cat, one coat: drawn after the arms are planned, so their motion is unchanged.
  const cat: { coat: CatCoat } = { coat: CAT_COATS[1]! };

  const actors = lanes.map((lane, index) => {
    const lateral = extents.lateralMin + lane * lateralSpan;
    const reach =
      extents.forwardMin +
      ((reachFractions[index] ?? 0.65) + (random() - 0.5) * 0.06) * forwardSpan;
    const length = Math.round(reach + thickness * 0.9 + 40);
    const hiddenTip = -(thickness * 0.2 + 14);
    const amplitudePx = clamp(
      (bigPaw ? 0.3 : 0.19) * lateralSpan,
      thickness * 0.45,
      thickness * 1.7,
    );
    const motion: ArmMotion = {
      hiddenPivot: hiddenTip - length,
      fullPivot: reach - length,
      amplitude: (Math.asin(clamp(amplitudePx / length, 0, 0.5)) * 180) / Math.PI,
      sign: index % 2 === 0 ? first : -first,
      lunge: thickness * 0.18,
    };
    const shape: ArmShape = { thickness, length, unit: thickness / 100 };
    const edge: Point = edgePoint(direction, lateral, view);
    const pawHalf = thickness * 0.46;
    const shaftHalf = thickness * 0.33;
    const pawLength = thickness * 1.05;
    return {
      kind: 'cat-arm',
      start: Math.round(CAT_ARM_LEAD_MS + index * stagger),
      duration: CAT_ARM_TIMELINE.duration,
      length,
      thickness,
      edge,
      heading,
      mirror: false,
      // A swipe peaks at about this speed at the paw; nearer the shoulder it is slower, so softer.
      refSpeed: Math.max(300, ((amplitudePx * 2) / 0.44) * (Math.PI / 2) * 0.9),
      halfWidth: (distance: number) => (distance >= length - pawLength ? pawHalf : shaftHalf),
      pose: (local: number) => catArmPose(local, motion),
      svg: () => catArmSvg(shape, cat.coat),
    } satisfies SweepActor;
  });
  cat.coat = options.coat ?? pickCatCoat(random());
  return actors;
}

/**
 * Timeline of the sneaky paw, in milliseconds. It creeps in three goes, stopping to see
 * whether anyone has noticed, and is smacked just short of its tile. The other cat then has
 * the board to itself, and swipes it twice.
 */
export const SNEAK_TIMELINE = {
  creeps: [
    [0, 1700, 0.42],
    [2100, 3500, 0.78],
    [3950, 5300, 1],
  ],
  /** The other paw shoots in, held back to strike. */
  raise: [4650, 5080],
  strike: [5150, 5280],
  /** The sneak is knocked aside, and pulls back, smarting. */
  flung: [5250, 5400],
  retreat: [5560, 5960],
  swipe1: [6050, 6480],
  swipe2: [6580, 7010],
  leave: [7090, 7450],
  duration: 7450,
} as const;

/** How far along its way the sneaky paw is, from 0 to 1. */
function creepAt(local: number): number {
  let gone = 0;
  for (const [from, to, share] of SNEAK_TIMELINE.creeps) {
    gone = lerp(gone, share, smoothstep(ramp(local, from, to)));
  }
  return gone;
}

export interface SneakPlan {
  /** The sneak, then the cat that catches it. */
  actors: [SweepActor, SweepActor];
  /** When and where the one paw smacks the other, in ms from the start of the shuffle. */
  smackAt: number;
  smack: Point;
  /** The sneak's goal, just out of its reach. */
  target: Point;
}

export function planSneakyPaw(options: CatArmPlanOptions): SneakPlan {
  const { direction, area, view } = options;
  const random = options.random ?? Math.random;
  const t = SNEAK_TIMELINE;
  const extents = frameExtents(direction, area, view);
  const forwardSpan = extents.forwardMax - extents.forwardMin;
  const lateralSpan = extents.lateralMax - extents.lateralMin;
  const across = direction === 'left' || direction === 'right' ? view.width : view.height;
  const thickness = clamp(0.24 * Math.min(area.right - area.left, area.bottom - area.top), 54, 112) * armScale(options);
  const lane = extents.lateralMin + lateralSpan * (0.42 + random() * 0.16);
  const tip = extents.forwardMin + forwardSpan * (0.46 + random() * 0.08);
  const coat = options.coat ?? pickCatCoat(random());
  const otherCoat = pickOtherCoat(coat, random);
  // Which side of the sneak's lane the other paw strikes from.
  const from = random() < 0.5 ? 1 : -1;
  const pawMiddle = thickness * 0.47;
  const shared = { kind: 'cat-arm' as const, start: CAT_ARM_LEAD_MS, duration: t.duration, thickness, mirror: false };
  const halfWidth = (length: number) => (distance: number) =>
    distance >= length - thickness * 1.05 ? thickness * 0.46 : thickness * 0.33;
  /** Degrees of turn that carry the paw this far along the edge the arm comes from. */
  const turn = (side: ShuffleDirection, shift: number, length: number) => {
    const clockwise = side === 'left' || side === 'bottom' ? 1 : -1;
    return (clockwise * Math.asin(clamp(shift / length, -0.6, 0.6)) * 180) / Math.PI;
  };
  const hidden = -(thickness * 0.2 + 14);

  const length = Math.round(tip + thickness * 1.6 + 40);
  const sneak: SweepActor = {
    ...shared,
    edge: edgePoint(direction, lane, view),
    heading: directionHeading(direction),
    length,
    refSpeed: 600,
    halfWidth: halfWidth(length),
    pose: (local) => {
      const back = easeInCubic(ramp(local, t.retreat[0], t.retreat[1]));
      const flung = easeOutCubic(ramp(local, t.flung[0], t.flung[1]));
      // The paw feels its way: the slightest wander as it creeps, gone by the strike.
      const wander = Math.sin(local / 620) * thickness * 0.06 * (1 - ramp(local, t.strike[0] - 400, t.strike[0]));
      const shift = wander - from * thickness * 1.5 * flung * (1 - back * 0.6);
      return {
        pivot: lerp(hidden, tip - thickness * 0.35 * flung, creepAt(local) * (1 - back)) - length,
        swing: turn(direction, shift, length),
        contact: false,
      };
    },
    svg: () => catArmSvg({ thickness, length, unit: thickness / 100 }, coat),
  };

  // The other paw comes from the far side, and its middle meets the middle of the sneak's.
  const side = OPPOSITE[direction];
  const reach = across - tip + pawMiddle * 2;
  const otherLength = Math.round(reach + thickness * 1.6 + 40);
  const shoulder = lane + from * thickness * 0.7;
  const swipe = clamp(lateralSpan * 0.24, thickness * 0.6, thickness * 2);
  const other: SweepActor = {
    ...shared,
    edge: edgePoint(side, shoulder, view),
    heading: directionHeading(side),
    length: otherLength,
    refSpeed: Math.max(300, ((swipe * 2) / 0.43) * (Math.PI / 2) * 0.9),
    halfWidth: halfWidth(otherLength),
    pose: (local) => {
      const out = easeOutCubic(ramp(local, t.raise[0], t.raise[1])) * (1 - easeInCubic(ramp(local, t.leave[0], t.leave[1])));
      const raised = from * thickness * 1.3;
      const struck = -from * thickness * 1.1;
      let shift = lerp(raised, struck, easeInCubic(ramp(local, t.strike[0], t.strike[1])));
      const ready = easeInOutSine(ramp(local, t.strike[1] + 200, t.swipe1[0] - 40));
      shift = lerp(shift, -from * swipe, ready);
      shift = lerp(shift, from * swipe, easeInOutSine(ramp(local, t.swipe1[0], t.swipe1[1])));
      shift = lerp(shift, -from * swipe, easeInOutSine(ramp(local, t.swipe2[0], t.swipe2[1])));
      shift *= 1 - smoothstep(ramp(local, t.leave[0] - 40, t.leave[1]));
      const swiping = [t.swipe1, t.swipe2].some(([start, end]) => local >= start + 24 && local <= end - 24);
      return {
        pivot: lerp(hidden, reach, out) - otherLength,
        swing: turn(side, shift, otherLength),
        contact: swiping,
      };
    },
    svg: () => catArmSvg({ thickness, length: otherLength, unit: thickness / 100 }, otherCoat),
  };

  /** A point this deep into the screen from the sneak's side, in its lane. */
  const inLane = (depth: number, aside = 0): Point => {
    const start = edgePoint(direction, lane + aside, view);
    const ahead = (directionHeading(direction) * Math.PI) / 180;
    return { x: start.x + Math.cos(ahead) * depth, y: start.y + Math.sin(ahead) * depth };
  };
  return {
    actors: [sneak, other],
    smackAt: CAT_ARM_LEAD_MS + t.flung[0],
    // Where the two paws are as the burst opens, a moment after they touch.
    smack: inLane(tip - pawMiddle, -from * thickness * 0.3),
    target: inLane(tip + thickness * 0.3),
  };
}

/** The star of a smack, as in a comic strip. The tips have a little one (tip-scenes.ts). */
export function smackStarSvg(): string {
  const points = Array.from({ length: 18 }, (_, index) => {
    const reach = index % 2 === 0 ? 48 - (index % 4) * 4 : 27;
    const angle = (index / 18) * Math.PI * 2;
    return `${num(50 + Math.cos(angle) * reach)},${num(50 + Math.sin(angle) * reach)}`;
  });
  return (
    '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
    `<polygon points="${points.join(' ')}" fill="#ffd23c" stroke="#b3202c" stroke-width="5" stroke-linejoin="round"/></svg>`
  );
}

/** The star where the one paw smacks the other. */
export function showSmack(layer: HTMLElement, plan: SneakPlan): void {
  const size = plan.actors[0].thickness * 1.5;
  const burst = document.createElement('span');
  burst.className = 'paw-smack';
  burst.style.left = `${(plan.smack.x - size / 2).toFixed(1)}px`;
  burst.style.top = `${(plan.smack.y - size / 2).toFixed(1)}px`;
  burst.style.width = burst.style.height = `${size.toFixed(1)}px`;
  burst.innerHTML = smackStarSvg();
  layer.append(burst);
  burst.animate?.(
    [
      { opacity: 0, transform: 'scale(0.2) rotate(-12deg)' },
      { opacity: 1, transform: 'scale(1.1) rotate(0deg)', offset: 0.14 },
      { opacity: 1, transform: 'scale(1) rotate(3deg)', offset: 0.65 },
      { opacity: 0, transform: 'scale(1.25) rotate(8deg)' },
    ],
    { delay: plan.smackAt, duration: 360, easing: 'ease-out', fill: 'both' },
  );
}
