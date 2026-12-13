/**
 * The kitty's arms for the new-puzzle shuffle.
 *
 * Two furry forelegs reach in from beyond the screen edge, swipe across the board
 * twice (batting tiles as they go), then pull back out of sight. The shoulder is
 * never on screen: the arm is drawn longer than it ever reaches.
 */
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

interface ArmShape {
  /** Height of the paw box in pixels; the art is drawn 100 units tall. */
  thickness: number;
  length: number;
  /** Design units per pixel factor. */
  unit: number;
}

function num(value: number): string {
  return String(Math.round(value * 10) / 10);
}

function polygon(points: ReadonlyArray<readonly [number, number]>): string {
  return `<polygon points="${points.map(([x, y]) => `${num(x)},${num(y)}`).join(' ')}"/>`;
}

/**
 * The arm, drawn pointing to the right with the paw at the right-hand end.
 * Every shape is drawn three times (halo, outline, fur) so the outline follows
 * the outside of the whole arm and not the seams between its parts.
 */
export function catArmSvg(shape: ArmShape): string {
  const ld = shape.length / shape.unit;
  const tipX = ld - 5;
  const x = (dx: number) => tipX + dx;

  // A furry foreleg: thick near the shoulder, narrowing to the wrist, then the round paw.
  const wristHalf = 27;
  const elbowHalf = 37;
  const half = (dx: number) =>
    lerp(elbowHalf, wristHalf, smoothstep(clamp((dx + 560) / 440, 0, 1)));

  // Sampled along the length so the narrowing is a smooth curve, not a kink.
  const along = [-ld - 80];
  for (let dx = -560; dx <= -40; dx += 40) along.push(dx);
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
  for (let dx = -150; dx > -ld - 40; dx -= 58) {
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
  // Lines between the toes, and the toe tips' pink beans.
  const lines = [-20.3, 0, 20.3]
    .map((y, index) => {
      const nx = index === 1 ? -6.5 : -12;
      return `<path d="M${num(x(nx))} ${num(50 + y)} q -7 1 -13 -1"/>`;
    })
    .join('');
  const beans = toeY
    .map((y, index) => {
      const bx = (toeX[index] ?? -13.5) + 7.5;
      return `<ellipse cx="${num(x(bx))}" cy="${num(50 + y)}" rx="3.8" ry="5.2"/>`;
    })
    .join('');

  return (
    `<svg class="cat-arm-svg" viewBox="0 0 ${num(ld)} 100" preserveAspectRatio="none" ` +
    `aria-hidden="true" focusable="false">` +
    `<g class="cat-halo">${body}</g>` +
    `<g class="cat-outline">${body}</g>` +
    `<g class="cat-fur">${body}</g>` +
    `<g class="cat-stripe">${stripes}</g>` +
    `<g class="cat-toe-lines">${lines}</g>` +
    `<g class="cat-beans">${beans}</g>` +
    `</svg>`
  );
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
}

/** Plan the cat's arms: where they enter, how far they reach, how wide they swipe. */
export function planCatArms(options: CatArmPlanOptions): SweepActor[] {
  const { direction, area, view } = options;
  const random = options.random ?? Math.random;
  const extents = frameExtents(direction, area, view);
  const forwardSpan = Math.max(1, extents.forwardMax - extents.forwardMin);
  const lateralSpan = Math.max(1, extents.lateralMax - extents.lateralMin);

  const thickness = clamp(0.22 * Math.min(area.right - area.left, area.bottom - area.top), 50, 104);
  const armCount = lateralSpan >= thickness * 3.4 ? 2 : 1;
  const lanes = armCount === 2 ? [0.27, 0.73] : [0.5];
  const reachFractions = armCount === 2 ? [0.6, 0.7] : [0.66];
  const heading = directionHeading(direction);
  const first = random() < 0.5 ? 1 : -1;

  return lanes.map((lane, index) => {
    const lateral = extents.lateralMin + lane * lateralSpan;
    const reach =
      extents.forwardMin +
      ((reachFractions[index] ?? 0.65) + (random() - 0.5) * 0.06) * forwardSpan;
    const length = Math.round(reach + thickness * 0.9 + 40);
    const hiddenTip = -(thickness * 0.2 + 14);
    const amplitudePx = clamp(0.19 * lateralSpan, thickness * 0.45, thickness * 1.7);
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
      start: CAT_ARM_LEAD_MS + index * CAT_ARM_STAGGER_MS,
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
      svg: () => catArmSvg(shape),
    } satisfies SweepActor;
  });
}
