/**
 * The dog's tail for the new-puzzle shuffle.
 *
 * The dog stands just below the screen: its tail rises over the bottom edge,
 * wags from side to side across the board, then drops out of sight again. The
 * base of the tail is never on screen.
 */
import {
  type Box,
  type Size,
  type SweepActor,
  type SweepPose,
  clamp,
  easeInCubic,
  easeOutCubic,
  lerp,
  ramp,
  smoothstep,
} from './sweep';

export const DOG_TAIL_TIMELINE = {
  riseEnd: 460,
  wag: [420, 1760],
  leave: [1760, 2160],
  duration: 2160,
  cycles: 3,
} as const;

/** The dog's tail starts a moment after the shuffle begins. */
export const DOG_TAIL_LEAD_MS = 120;

interface TailShape {
  thickness: number;
  length: number;
  unit: number;
}

function num(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** Width of the tail, in design units, a fraction `u` of the way from base to tip. */
function tailWidth(u: number): number {
  if (u <= 0.4) return 58 + 30 * smoothstep(u / 0.4);
  const x = (u - 0.4) / 0.6;
  return 88 * Math.pow(Math.max(0, 1 - x * x), 0.8);
}

/** Height of the tail's centre line, in design units: it curls up towards the tip. */
function tailCentre(u: number): number {
  return 50 - 52 * Math.pow(u, 2);
}

/** Feathery fringe along the underside of the tail, in design units. */
function fringe(u: number): number {
  if (u < 0.1 || u > 0.96) return 0;
  const phase = (u * 8) % 1;
  return 7 * Math.pow(Math.sin(Math.PI * phase), 0.7) * Math.min(1, (1 - u) * 6);
}

interface TailPoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
  half: number;
}

function tailPoint(u: number, ld: number): TailPoint {
  const next = Math.min(1, u + 0.004);
  const prev = Math.max(0, u - 0.004);
  const slope = (tailCentre(next) - tailCentre(prev)) / ((next - prev) * ld);
  const norm = Math.hypot(1, slope);
  return {
    x: u * ld,
    y: tailCentre(u),
    nx: -slope / norm,
    ny: 1 / norm,
    half: tailWidth(u) / 2,
  };
}

/** The tail, drawn pointing right from its base at the left-hand end, curling upward. */
export function dogTailSvg(shape: TailShape): string {
  const ld = shape.length / shape.unit;
  const steps = 120;
  const tipFrom = 0.78;
  const top: string[] = [];
  const bottom: string[] = [];
  const tipTop: string[] = [];
  const tipBottom: string[] = [];

  // A little extra at the base end so the cut edge is always off screen.
  const base = tailPoint(0, ld);
  for (const lead of [-120, -60]) {
    top.push(`${num(base.x + lead)},${num(base.y - base.half)}`);
    bottom.push(`${num(base.x + lead)},${num(base.y + base.half)}`);
  }
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const p = tailPoint(u, ld);
    const under = p.half + fringe(u);
    const a = `${num(p.x - p.nx * p.half)},${num(p.y - p.ny * p.half)}`;
    const b = `${num(p.x + p.nx * under)},${num(p.y + p.ny * under)}`;
    top.push(a);
    bottom.push(b);
    if (u >= tipFrom) {
      tipTop.push(a);
      tipBottom.push(b);
    }
  }
  const body = `<polygon points="${top.join(' ')} ${bottom.slice().reverse().join(' ')}"/>`;

  // The pale tip, with a ragged edge where it meets the darker fur.
  const edge: string[] = [];
  for (let k = 0; k <= 8; k += 1) {
    const across = -1 + k / 4;
    const u = tipFrom + (k % 2 === 0 ? -0.025 : 0.02);
    const p = tailPoint(u, ld);
    edge.push(`${num(p.x + p.nx * p.half * across)},${num(p.y + p.ny * p.half * across)}`);
  }
  const tip = `<polygon points="${edge.join(' ')} ${tipBottom.join(' ')} ${tipTop
    .slice()
    .reverse()
    .join(' ')}"/>`;

  // Lighter streaks of fur along the tail.
  let streaks = '';
  for (const across of [-0.4, 0.18]) {
    const points: string[] = [];
    for (let i = 8; i <= 78; i += 2) {
      const p = tailPoint(i / steps, ld);
      points.push(`${num(p.x + p.nx * p.half * across)},${num(p.y + p.ny * p.half * across)}`);
    }
    streaks += `<polyline points="${points.join(' ')}"/>`;
  }

  return (
    `<svg class="dog-tail-svg" viewBox="0 0 ${num(ld)} 100" preserveAspectRatio="none" ` +
    `aria-hidden="true" focusable="false">` +
    `<g class="dog-halo">${body}</g>` +
    `<g class="dog-outline">${body}</g>` +
    `<g class="dog-fur">${body}</g>` +
    `<g class="dog-streak">${streaks}</g>` +
    `<g class="dog-tip">${tip}</g>` +
    `</svg>`
  );
}

interface TailMotion {
  hiddenPivot: number;
  fullPivot: number;
  /** Swing in degrees either side of the lean. */
  amplitude: number;
  /** Rest angle in degrees: the tail leans a little towards the board. */
  lean: number;
}

export function dogTailPose(local: number, motion: TailMotion): SweepPose {
  const t = DOG_TAIL_TIMELINE;
  const rise = easeOutCubic(ramp(local, 0, t.riseEnd));
  const leave = easeInCubic(ramp(local, t.leave[0], t.leave[1]));
  const extension = rise * (1 - leave);
  const progress = ramp(local, t.wag[0], t.wag[1]);
  const envelope = smoothstep(ramp(progress, 0, 0.14)) * (1 - smoothstep(ramp(progress, 0.86, 1)));
  const wag = Math.sin(2 * Math.PI * t.cycles * progress);
  return {
    pivot: lerp(motion.hiddenPivot, motion.fullPivot, extension),
    swing: motion.lean * extension + motion.amplitude * envelope * wag,
    contact: envelope > 0.3 && extension > 0.9,
  };
}

export interface DogTailPlanOptions {
  /** Which side of the board the dog stands on. */
  side: 'left' | 'right';
  area: Box;
  view: Size;
}

export function planDogTail(options: DogTailPlanOptions): SweepActor {
  const { side, area, view } = options;
  const areaWidth = area.right - area.left;
  const areaHeight = area.bottom - area.top;
  const thickness = clamp(0.22 * Math.min(areaWidth, areaHeight), 56, 112);
  const reach = clamp(view.height - (area.top + areaHeight * 0.3), 150, view.height * 0.86);
  const length = Math.round(reach + thickness * 0.8 + 40);
  const lateral = area.left + areaWidth * (side === 'left' ? 0.32 : 0.68);
  const amplitudePx = clamp(0.34 * areaWidth, thickness * 0.8, thickness * 3.4);
  const motion: TailMotion = {
    hiddenPivot: -(thickness * 0.15 + 14) - length,
    fullPivot: reach - length,
    amplitude: (Math.asin(clamp(amplitudePx / length, 0, 0.5)) * 180) / Math.PI,
    lean: side === 'left' ? 7 : -7,
  };
  const shape: TailShape = { thickness, length, unit: thickness / 100 };
  return {
    kind: 'dog-tail',
    start: DOG_TAIL_LEAD_MS,
    duration: DOG_TAIL_TIMELINE.duration,
    length,
    thickness,
    edge: { x: lateral, y: view.height },
    heading: -90,
    // The tail curls towards screen-left when drawn unmirrored, so a dog on the left flips it.
    mirror: side === 'left',
    // Peak speed of the tip is about amplitude * 2 * pi * wags per second.
    refSpeed: Math.max(600, amplitudePx * 2 * Math.PI * (DOG_TAIL_TIMELINE.cycles / 1.34) * 0.75),
    halfWidth: (distance: number) => (tailWidth(clamp(distance / length, 0, 1)) / 2) * shape.unit,
    pose: (local: number) => dogTailPose(local, motion),
    svg: () => dogTailSvg(shape),
  } satisfies SweepActor;
}
