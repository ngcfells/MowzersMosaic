/**
 * What a plane's engine sounds like along its path. The recording is one steady engine note,
 * and the flying is heard in how it is played: higher as the plane rolls round a loop or
 * dives, lower as it climbs, falling as it goes by, and louder near the middle of the screen.
 */
import type { EngineCue } from '../audio/engine';
import { clamp } from '../math';
import { pathAt, type PathPoint } from './flight';

/** One engine note for each plane paint, so planes in the air together can be told apart. */
export const ENGINE_NOTES = [1, 0.86, 1.13, 0.94] as const;
/** Time between two points of a cue, in ms. */
export const ENGINE_STEP_MS = 50;

/** How fast a plane has to turn, in radians a second, to strain its engine fully. */
const HARD_TURN = 3;
const ROLL_LIFT = 0.2;
const DIVE_LIFT = 0.16;
const PASSING_FALL = 0.09;
const FADE_MS = 450;

/** Evens a list out over `reach` neighbours on each side. */
function smooth(values: readonly number[], reach: number): number[] {
  return values.map((_, index) => {
    const near = values.slice(Math.max(0, index - reach), index + reach + 1);
    return near.reduce((sum, value) => sum + value, 0) / near.length;
  });
}

/** How loud one plane is at the middle of the screen. The engine is a steady drone, so it sits under the other sounds. */
const ENGINE_LEVEL = 0.48;

export function planEngines(
  planes: readonly { path: readonly PathPoint[]; paint: number }[],
  viewWidth: number,
  level = ENGINE_LEVEL,
): EngineCue[] {
  // Several planes together are louder than one, but not that much louder.
  const share = level / Math.sqrt(Math.max(1, planes.length));
  return planes.map(({ path, paint }) => {
    const from = path[0]?.at ?? 0;
    const to = path[path.length - 1]?.at ?? 0;
    const steps = Math.max(2, Math.round((to - from) / ENGINE_STEP_MS));
    const points = Array.from({ length: steps + 1 }, (_, step) =>
      pathAt(path, from + ((to - from) * step) / steps),
    );
    const note = ENGINE_NOTES[paint % ENGINE_NOTES.length] ?? 1;
    const rates: number[] = [];
    const levels: number[] = [];
    const pans: number[] = [];
    let before: number | null = null;
    for (const [step, point] of points.entries()) {
      const a = points[Math.max(0, step - 1)] ?? point;
      const b = points[Math.min(steps, step + 1)] ?? point;
      const heading = Math.atan2(b.y - a.y, b.x - a.x);
      const swing = before === null ? 0 : heading - before;
      before = heading;
      const turned = Math.abs(Math.atan2(Math.sin(swing), Math.cos(swing)));
      const roll = clamp(turned / (ENGINE_STEP_MS / 1000) / HARD_TURN, 0, 1);
      const aside = point.x / viewWidth - 0.5;
      const leaving = (Math.cos(heading) * aside) / Math.hypot(aside, 0.15);
      rates.push(note * (1 + ROLL_LIFT * roll + DIVE_LIFT * Math.sin(heading)) * (1 - PASSING_FALL * leaving));
      const gone = (step * (to - from)) / steps;
      const fade = clamp(Math.min(gone, to - from - gone) / FADE_MS, 0, 1);
      levels.push((share * fade) / (1 + (aside / 0.45) ** 2));
      pans.push(clamp(aside * 1.5, -0.8, 0.8));
    }
    return { at: Math.round(from), duration: to - from, rates: smooth(rates, 3), levels, pans };
  });
}
