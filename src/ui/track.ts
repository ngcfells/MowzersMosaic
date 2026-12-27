/** One way to move anything: an element goes through poses at given moments. The daily specials and the stories under the sea use it. */
import { animate } from './scenes';

/** Where something is at a moment. What is left out stays as it was. */
export interface Pose {
  x?: number;
  y?: number;
  /** Degrees. */
  r?: number;
  s?: number;
  sx?: number;
  sy?: number;
  o?: number;
  /** Turned about the upright axis, or about the level one, in degrees. */
  ry?: number;
  rx?: number;
}
export type Key = readonly [at: number, pose: Pose, easing?: string];

const START: Required<Pose> = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1, ry: 0, rx: 0 };

/**
 * Moves an element through poses at given moments (ms from the start of the scene), as one animation: it stands in the
 * first pose before, and stays in the last. An easing is for the way to the next pose.
 */
export function track(element: Element, keys: readonly Key[]): void {
  const first = keys[0]![0];
  const span = Math.max(1, keys.at(-1)![0] - first);
  const now = { ...START };
  const turns = keys.some(([, pose]) => pose.ry !== undefined || pose.rx !== undefined);
  const frames = keys.map(([at, pose, easing]): Keyframe => {
    Object.assign(now, pose);
    const { x, y, r, s, sx, sy, o, ry, rx } = now;
    return {
      offset: Math.min(1, Math.max(0, (at - first) / span)),
      transform: `${turns ? 'perspective(900px) ' : ''}translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${turns ? ` rotateY(${ry}deg) rotateX(${rx}deg)` : ''} rotate(${r.toFixed(1)}deg) scale(${(s * sx).toFixed(3)}, ${(s * sy).toFixed(3)})`,
      opacity: o,
      ...(easing ? { easing } : {}),
    };
  });
  animate(element, frames, first, span);
}

export const OUT = 'cubic-bezier(0.2, 0.7, 0.3, 1)';
export const IN = 'cubic-bezier(0.6, 0, 0.9, 0.5)';
export const SOFT = 'ease-in-out';
