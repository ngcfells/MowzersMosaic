/**
 * The robot arm for the new-puzzle shuffle.
 *
 * One steel arm reaches in from beyond a screen edge, sweeps across the board twice
 * with its claw open, and pulls back out of sight. It shares the sweep plumbing with
 * the cat's arms and the dog's tail (sweep.ts): the same motion that draws the arm
 * decides which tiles the claw reaches and when, so the tiles are knocked exactly as
 * the claw passes them.
 *
 * The planner is pure (an area and a random source in, timings out) so it can be
 * tested. Reduced motion never gets here: the app skips the shuffle.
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

export const ROBOT_ARM_TIMELINE = {
  reachEnd: 420,
  sweep1: [500, 980],
  sweep2: [1120, 1600],
  leave: [1680, 2060],
  duration: 2060,
} as const;

export const ROBOT_ARM_LEAD_MS = 80;

interface ArmShape {
  /** Height of the arm picture in pixels; the art is drawn 100 units tall. */
  thickness: number;
  length: number;
  /** Design units per pixel. */
  unit: number;
}

function num(value: number): string {
  return String(Math.round(value * 10) / 10);
}

function rect(x: number, y: number, width: number, height: number, radius: number): string {
  return (
    `<rect x="${num(x)}" y="${num(y)}" width="${num(width)}" ` +
    `height="${num(height)}" rx="${num(radius)}"/>`
  );
}

function polygon(points: ReadonlyArray<readonly [number, number]>): string {
  return `<polygon points="${points.map(([x, y]) => `${num(x)},${num(y)}`).join(' ')}"/>`;
}

/**
 * The arm, drawn pointing right with the claw at the right-hand end. Every part is
 * filled and outlined by CSS, so the palette follows the theme.
 */
export function robotArmSvg(shape: ArmShape): string {
  const ld = shape.length / shape.unit;
  const tipX = ld - 16;
  const x = (dx: number) => tipX + dx;
  const half = (dx: number) => lerp(46, 33, smoothstep(clamp((dx + ld * 0.85) / (ld * 0.7), 0, 1)));

  // The forearm: thick at the shoulder, a little narrower at the wrist.
  const top: string[] = [];
  const bottom: string[] = [];
  for (let dx = -ld - 80; dx <= -110; dx += 40) {
    top.push(`${num(x(dx))},${num(50 - half(dx))}`);
    bottom.push(`${num(x(dx))},${num(50 + half(dx))}`);
  }
  top.push(`${num(x(-104))},${num(50 - half(-104))}`);
  bottom.push(`${num(x(-104))},${num(50 + half(-104))}`);
  const shaft = `<polygon points="${top.join(' ')} ${bottom.reverse().join(' ')}"/>`;

  // A heavy collar at the shoulder, then the wrist housing and the gripper base.
  const collar = rect(x(-ld - 30), 50 - 56, 78, 112, 12);
  const wrist = rect(x(-110), 50 - 38, 52, 76, 9);
  const palm = rect(x(-66), 50 - 34, 42, 68, 8);

  // Darker panels along the forearm, a hinge pin, and bolts at the joints.
  let panels = '';
  for (const fraction of [0.2, 0.4, 0.6, 0.78]) {
    const dx = -ld * fraction - 24;
    const height = half(dx) * 1.15;
    panels += rect(x(dx), 50 - height / 2, ld * 0.11, height, 6);
  }
  let bolts = '';
  for (const dx of [-ld * 0.94, -ld * 0.32, -96]) {
    bolts += `<circle cx="${num(x(dx))}" cy="50" r="5.5"/>`;
  }
  bolts += `<circle cx="${num(x(-45))}" cy="50" r="6"/>`;

  // Two claw jaws. They open and close about the palm end.
  const jawTop = polygon([
    [x(-24), 50 - 34],
    [x(6), 50 - 14],
    [x(6), 50 - 6],
    [x(-24), 50 - 22],
  ]);
  const jawBottom = polygon([
    [x(-24), 50 + 34],
    [x(6), 50 + 14],
    [x(6), 50 + 6],
    [x(-24), 50 + 22],
  ]);

  // Warning bands near the shoulder, angled like a hazard stripe.
  let hazards = '';
  for (const dx of [-ld * 0.86, -ld * 0.8]) {
    hazards += polygon([
      [x(dx), 50 - 38],
      [x(dx + 30), 50 - 38],
      [x(dx + 12), 50 - 12],
      [x(dx - 18), 50 - 12],
    ]);
  }

  return (
    `<svg class="robot-arm-svg" viewBox="0 0 ${num(ld)} 100" preserveAspectRatio="none" ` +
    `aria-hidden="true" focusable="false">` +
    `<g class="robot-halo">${collar}${shaft}${wrist}${palm}</g>` +
    `<g class="robot-body">${collar}${shaft}${wrist}${palm}</g>` +
    `<g class="robot-panel">${panels}</g>` +
    `<g class="robot-hazard">${hazards}</g>` +
    `<g class="robot-joint">${bolts}</g>` +
    `<g class="robot-claw">` +
    jawTop.replace('<polygon', '<polygon class="robot-claw-top"') +
    jawBottom.replace('<polygon', '<polygon class="robot-claw-bottom"') +
    `</g>` +
    `</svg>`
  );
}

interface ArmMotion {
  hiddenPivot: number;
  fullPivot: number;
  /** Swing in degrees at the end of a sweep. */
  amplitude: number;
  /** +1 or -1: which way the first sweep goes. */
  sign: number;
  /** Forward push during a sweep, as the claw presses the tiles. */
  lunge: number;
}

export function robotArmPose(local: number, motion: ArmMotion): SweepPose {
  const t = ROBOT_ARM_TIMELINE;
  const reach = easeOutCubic(ramp(local, 0, t.reachEnd));
  const leave = easeInCubic(ramp(local, t.leave[0], t.leave[1]));
  const extension = reach * (1 - leave);

  const cock = easeOutCubic(ramp(local, 40, t.reachEnd));
  const first = easeInOutSine(ramp(local, t.sweep1[0], t.sweep1[1]));
  const second = easeInOutSine(ramp(local, t.sweep2[0], t.sweep2[1]));
  const relax = smoothstep(ramp(local, t.leave[0] - 30, t.leave[1]));
  // -1 (cocked to one side) -> +1 (after the first sweep) -> -1 (after the second).
  const sweep = -cock + 2 * first - 2 * second;
  const push =
    Math.sin(Math.PI * ramp(local, t.sweep1[0], t.sweep1[1])) +
    Math.sin(Math.PI * ramp(local, t.sweep2[0], t.sweep2[1]));

  const contact =
    (local >= t.sweep1[0] + 20 && local <= t.sweep1[1] - 20) ||
    (local >= t.sweep2[0] + 20 && local <= t.sweep2[1] - 20);

  return {
    pivot: lerp(motion.hiddenPivot, motion.fullPivot, extension) + motion.lunge * push * extension,
    swing: motion.sign * motion.amplitude * sweep * (1 - relax),
    contact,
  };
}

export interface StackBlock {
  x: number;
  y: number;
  size: number;
  /** Tilt of the block in degrees, so the pile looks stacked by hand. */
  tilt: number;
  /** When it lands on the pile, in ms after the shuffle starts. */
  delay: number;
}

export interface RobotStackPlan {
  blocks: StackBlock[];
}

/** The pile of tiles the arm stacks at the corner opposite the side it comes from. */
export function planRobotStack(side: 'left' | 'right', area: Box): RobotStackPlan {
  const width = Math.max(120, area.right - area.left);
  const size = clamp(width * 0.09, 26, 54);
  const x = side === 'right' ? area.left + size * 1.3 : area.right - size * 2.3;
  const baseY = area.bottom - size * 1.2;
  const blocks: StackBlock[] = [];
  for (let index = 0; index < 3; index += 1) {
    blocks.push({
      x: x + (index % 2 === 0 ? -1 : 1) * size * 0.12 * index,
      y: baseY - index * size * 0.36,
      size,
      tilt: -8 + index * 6,
      delay: 1180 + index * 190,
    });
  }
  return { blocks };
}

/** Draw the pile on the shuffle layer. It stays until the new board replaces the layer. */
export function playRobotStack(layer: HTMLElement, plan: RobotStackPlan): void {
  for (const block of plan.blocks) {
    const element = document.createElement('span');
    element.className = 'robot-stack-block';
    element.style.left = `${Math.round(block.x)}px`;
    element.style.top = `${Math.round(block.y)}px`;
    element.style.setProperty('--size', `${Math.round(block.size)}px`);
    element.style.setProperty('--tilt', `${block.tilt}deg`);
    element.style.setProperty('--delay', `${block.delay}ms`);
    layer.append(element);
  }
}

export interface RobotArmPlanOptions {
  direction: ShuffleDirection;
  /** The part of the board that can be seen, in screen pixels. */
  area: Box;
  view: Size;
  random?: () => number;
}

/** Plan the arm: where it enters, how far it reaches, how wide it sweeps. */
export function planRobotArm(options: RobotArmPlanOptions): SweepActor {
  const { direction, area, view } = options;
  const random = options.random ?? Math.random;
  const extents = frameExtents(direction, area, view);
  const forwardSpan = Math.max(1, extents.forwardMax - extents.forwardMin);
  const lateralSpan = Math.max(1, extents.lateralMax - extents.lateralMin);

  const thickness = clamp(
    0.3 * Math.min(area.right - area.left, area.bottom - area.top),
    78,
    150,
  );
  const lateral = extents.lateralMin + lateralSpan * (0.5 + (random() - 0.5) * 0.18);
  const reach = extents.forwardMin + (0.66 + (random() - 0.5) * 0.05) * forwardSpan;
  const length = Math.round(reach + thickness * 1.2 + 40);
  const hiddenTip = -(thickness * 0.2 + 14);
  const amplitudePx = clamp(0.2 * lateralSpan, thickness * 0.5, thickness * 1.8);
  const motion: ArmMotion = {
    hiddenPivot: hiddenTip - length,
    fullPivot: reach - length,
    amplitude: (Math.asin(clamp(amplitudePx / length, 0, 0.5)) * 180) / Math.PI,
    sign: random() < 0.5 ? 1 : -1,
    lunge: thickness * 0.14,
  };
  const edge: Point = edgePoint(direction, lateral, view);

  return {
    kind: 'robot-arm',
    start: ROBOT_ARM_LEAD_MS,
    duration: ROBOT_ARM_TIMELINE.duration,
    length,
    thickness,
    edge,
    heading: directionHeading(direction),
    mirror: false,
    // The claw sweeps at about this speed at its widest point.
    refSpeed: Math.max(320, ((amplitudePx * 2) / 0.48) * (Math.PI / 2) * 0.9),
    halfWidth: (distance: number) =>
      distance >= length - thickness * 1.4 ? thickness * 0.44 : thickness * 0.34,
    pose: (local: number) => robotArmPose(local, motion),
    svg: () => robotArmSvg({ thickness, length, unit: thickness / 100 }),
  } satisfies SweepActor;
}
