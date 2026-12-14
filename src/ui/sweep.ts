/**
 * Shared plumbing for the new-puzzle shuffle effects that reach in from off screen
 * (the cat's arms, the dog's tail).
 *
 * A "sweep actor" is a limb that is anchored beyond one edge of the screen. The
 * limb is one rigid piece: it slides along its axis to reach in or pull back, and
 * it turns about its off-screen shoulder to swipe across the board. Its whole
 * motion is described by one pure function, `pose(ms)`. That one function drives
 * both the picture (Web Animations keyframes) and the tile physics (which tile
 * is touched, when, and which way it is pushed), so the tiles are always knocked
 * exactly when the paw reaches them.
 */

export const SHUFFLE_DIRECTIONS = ['left', 'right', 'top', 'bottom'] as const;
export type ShuffleDirection = (typeof SHUFFLE_DIRECTIONS)[number];

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Where the limb is at one moment. */
export interface SweepPose {
  /** Distance of the shoulder from the screen edge along the axis; negative is off screen. */
  pivot: number;
  /** Turn about the shoulder in degrees; positive is clockwise on screen. */
  swing: number;
  /** True while the limb is down on the board and can knock tiles. */
  contact: boolean;
}

export interface SweepActor {
  kind: 'cat-arm' | 'dog-tail' | 'robot-arm';
  /** Milliseconds after the shuffle starts. */
  start: number;
  duration: number;
  /** Shoulder to tip, in pixels. */
  length: number;
  /** Height of the picture, in pixels. */
  thickness: number;
  /** Where the limb's axis crosses the screen edge. */
  edge: Point;
  /** Which way the limb points on screen, in degrees (0 = right, 90 = down). */
  heading: number;
  /** Flip the picture across its axis. */
  mirror: boolean;
  /** Speed in pixels per second that counts as a full-strength knock. */
  refSpeed: number;
  /** Half the thickness of the limb at a distance from the shoulder. */
  halfWidth(distance: number): number;
  pose(local: number): SweepPose;
  svg(): string;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

/** Position of `value` between `from` and `to`, held to 0..1. */
export function ramp(value: number, from: number, to: number): number {
  return to === from ? 1 : clamp((value - from) / (to - from), 0, 1);
}

export function easeOutCubic(x: number): number {
  return 1 - (1 - x) ** 3;
}

export function easeInCubic(x: number): number {
  return x ** 3;
}

export function easeInOutSine(x: number): number {
  return (1 - Math.cos(Math.PI * x)) / 2;
}

export function smoothstep(x: number): number {
  return x * x * (3 - 2 * x);
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function directionHeading(direction: ShuffleDirection): number {
  if (direction === 'left') return 0;
  if (direction === 'top') return 90;
  if (direction === 'right') return 180;
  return -90;
}

/** Unit vector pointing from the entry edge into the screen. */
export function directionVector(direction: ShuffleDirection): Point {
  if (direction === 'left') return { x: 1, y: 0 };
  if (direction === 'top') return { x: 0, y: 1 };
  if (direction === 'right') return { x: -1, y: 0 };
  return { x: 0, y: -1 };
}

/** The point on the entry edge, `lateral` pixels along it. */
export function edgePoint(direction: ShuffleDirection, lateral: number, view: Size): Point {
  if (direction === 'left') return { x: 0, y: lateral };
  if (direction === 'right') return { x: view.width, y: lateral };
  if (direction === 'top') return { x: lateral, y: 0 };
  return { x: lateral, y: view.height };
}

/** Extent of `area` measured into the screen from the entry edge, and along that edge. */
export function frameExtents(
  direction: ShuffleDirection,
  area: Box,
  view: Size,
): { forwardMin: number; forwardMax: number; lateralMin: number; lateralMax: number } {
  if (direction === 'left') {
    return { forwardMin: area.left, forwardMax: area.right, lateralMin: area.top, lateralMax: area.bottom };
  }
  if (direction === 'right') {
    return {
      forwardMin: view.width - area.right,
      forwardMax: view.width - area.left,
      lateralMin: area.top,
      lateralMax: area.bottom,
    };
  }
  if (direction === 'top') {
    return { forwardMin: area.top, forwardMax: area.bottom, lateralMin: area.left, lateralMax: area.right };
  }
  return {
    forwardMin: view.height - area.bottom,
    forwardMax: view.height - area.top,
    lateralMin: area.left,
    lateralMax: area.right,
  };
}

/** The part of the board that can be seen: the overlap of the boxes, kept on screen. */
export function visibleArea(view: Size, ...boxes: Box[]): Box {
  let left = 0;
  let top = 0;
  let right = view.width;
  let bottom = view.height;
  for (const box of boxes) {
    left = Math.max(left, box.left);
    top = Math.max(top, box.top);
    right = Math.min(right, box.right);
    bottom = Math.min(bottom, box.bottom);
  }
  if (right - left < 48 || bottom - top < 48) {
    // The board is scrolled away: pretend it sits in the middle of the screen.
    const width = Math.min(view.width * 0.8, 420);
    const height = Math.min(view.height * 0.6, 420);
    left = (view.width - width) / 2;
    top = (view.height - height) / 2;
    right = left + width;
    bottom = top + height;
  }
  return { left, top, right, bottom };
}

/** A tile touched by a limb. */
export interface SweepTouch {
  actor: number;
  /** Milliseconds after the shuffle starts. */
  at: number;
  /** Unit vector: the way the limb is moving where it touches, so the way the tile is pushed. */
  dx: number;
  dy: number;
  /** 0.2 to 1: how hard the knock is. */
  strength: number;
  /** 0 at the shoulder, 1 at the tip. */
  tip: number;
}

interface Frame {
  px: number;
  py: number;
  ax: number;
  ay: number;
  contact: boolean;
}

const FRAME_MS = 24;
const MIN_KNOCK_SPEED = 60;

/** The limbs' motion, sampled once, ready to be asked which tile is touched when. */
export class SweepField {
  private readonly frames: Frame[][];

  constructor(private readonly actors: readonly SweepActor[]) {
    this.frames = actors.map((actor) => {
      const frames: Frame[] = [];
      for (let local = 0; local <= actor.duration + FRAME_MS; local += FRAME_MS) {
        const pose = actor.pose(Math.min(local, actor.duration));
        const heading = (actor.heading * Math.PI) / 180;
        const angle = heading + (pose.swing * Math.PI) / 180;
        frames.push({
          px: actor.edge.x + Math.cos(heading) * pose.pivot,
          py: actor.edge.y + Math.sin(heading) * pose.pivot,
          ax: Math.cos(angle),
          ay: Math.sin(angle),
          contact: pose.contact,
        });
      }
      return frames;
    });
  }

  get count(): number {
    return this.actors.length;
  }

  /**
   * The first moment a limb that is down on the board reaches the point (x, y)
   * (a tile's centre), or null. `reach` is how far from the limb's edge still counts.
   */
  touch(x: number, y: number, reach: number): SweepTouch | null {
    let best: SweepTouch | null = null;
    for (const [index, actor] of this.actors.entries()) {
      const frames = this.frames[index];
      if (!frames) continue;
      const limit = best ? (best.at - actor.start) / FRAME_MS : Infinity;
      for (let i = 0; i < frames.length - 1 && i < limit; i += 1) {
        const frame = frames[i];
        const next = frames[i + 1];
        if (!frame || !next || !frame.contact) continue;
        const rx = x - frame.px;
        const ry = y - frame.py;
        const along = rx * frame.ax + ry * frame.ay;
        if (along < 0 || along > actor.length) continue;
        const across = Math.abs(rx * frame.ay - ry * frame.ax);
        if (across > actor.halfWidth(along) + reach) continue;
        const vx = ((next.px + next.ax * along) - (frame.px + frame.ax * along)) / FRAME_MS;
        const vy = ((next.py + next.ay * along) - (frame.py + frame.ay * along)) / FRAME_MS;
        const speed = Math.hypot(vx, vy) * 1000;
        if (speed < MIN_KNOCK_SPEED) continue;
        best = {
          actor: index,
          at: actor.start + i * FRAME_MS,
          dx: (vx * 1000) / speed,
          dy: (vy * 1000) / speed,
          strength: clamp(speed / actor.refSpeed, 0.2, 1),
          tip: along / actor.length,
        };
        break;
      }
    }
    return best;
  }
}

/**
 * Put a limb on the layer. The shoulder end always stays beyond the screen edge, so
 * the limb can only ever be seen coming in from off screen.
 */
export function mountSweepActor(layer: HTMLElement, actor: SweepActor): HTMLElement {
  const wrap = document.createElement('span');
  wrap.className = `sweep-actor ${actor.kind}`;
  wrap.dataset.heading = String(actor.heading);
  wrap.style.left = `${round1(actor.edge.x)}px`;
  wrap.style.top = `${round1(actor.edge.y)}px`;
  wrap.style.transform = `rotate(${actor.heading}deg)`;

  const limb = document.createElement('span');
  limb.className = 'sweep-limb';
  limb.classList.toggle('is-mirrored', actor.mirror);
  limb.style.top = `${round1(-actor.thickness / 2)}px`;
  limb.style.width = `${round1(actor.length)}px`;
  limb.style.height = `${round1(actor.thickness)}px`;
  limb.innerHTML = actor.svg();

  const frames: Keyframe[] = [];
  for (let local = 0; ; local += 30) {
    const at = Math.min(local, actor.duration);
    const pose = actor.pose(at);
    frames.push({
      offset: at / actor.duration,
      transform: `translate(${round1(pose.pivot)}px, 0px) rotate(${pose.swing.toFixed(3)}deg)`,
    });
    if (at >= actor.duration) break;
  }
  // Without animation support the limb simply stays where it starts: off screen.
  limb.style.transform = String(frames[0]?.transform ?? 'none');
  wrap.append(limb);
  layer.append(wrap);
  if (typeof limb.animate === 'function') {
    limb.animate(frames, {
      delay: actor.start,
      duration: actor.duration,
      easing: 'linear',
      fill: 'both',
    });
  }
  return wrap;
}
