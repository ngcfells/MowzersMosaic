/**
 * The motor of each robot vacuum along its ride (src/audio/vacuum.ts): it comes nearer, goes by from one side to the other and
 * goes away, always at the same note. A bump makes it labor for a moment.
 */
import type { EngineCue } from '../audio/engine';
import { clamp } from '../math';

/** Vacuums on the board together are told apart by their notes. */
const NOTES = [1, 0.9, 1.08, 0.95] as const;
const STEP_MS = 50;
const FADE_MS = 300;
/** At the middle of the screen. It hums under the other sounds. */
const LEVEL = 0.5;
const BUMP_MS = 320;
/** Where it stands it only idles. */
const IDLE = { rate: 0.9, level: 0.4 };

interface Point {
  at: number;
  x: number;
}

function xAt(path: readonly Point[], at: number): number {
  const next = path.findIndex((point) => point.at >= at);
  if (next <= 0) return path[next < 0 ? path.length - 1 : 0]?.x ?? 0;
  const [a, b] = [path[next - 1]!, path[next]!];
  return a.x + ((b.x - a.x) * (at - a.at)) / Math.max(1, b.at - a.at);
}

export function planVacuums(paths: readonly (readonly Point[])[], viewWidth: number, bumps: readonly number[] = [], level = LEVEL): EngineCue[] {
  const share = level / Math.sqrt(Math.max(1, paths.length));
  return paths.map((path, index) => {
    const from = path[0]?.at ?? 0;
    const duration = (path[path.length - 1]?.at ?? 0) - from;
    const steps = Math.max(2, Math.round(duration / STEP_MS));
    const rates: number[] = [];
    const levels: number[] = [];
    const pans: number[] = [];
    for (let step = 0; step <= steps; step += 1) {
      const gone = (duration * step) / steps;
      const aside = xAt(path, from + gone) / viewWidth - 0.5;
      const labors = bumps.some((at) => from + gone >= at && from + gone < at + BUMP_MS);
      const stands = Math.abs(xAt(path, from + gone + STEP_MS / 2) - xAt(path, from + gone - STEP_MS / 2)) < 0.01 && gone > 0 && gone < duration;
      rates.push(NOTES[index % NOTES.length]! * (labors ? 0.86 : stands ? IDLE.rate : 1));
      levels.push((share * (stands ? IDLE.level : 1) * clamp(Math.min(gone, duration - gone) / FADE_MS, 0, 1)) / (1 + (aside / 0.6) ** 2));
      pans.push(clamp(aside * 1.4, -0.8, 0.8));
    }
    return { at: Math.round(from), duration, rates, levels, pans, motor: 'vacuum' };
  });
}
