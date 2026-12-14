/**
 * The leaf gust for the new-puzzle shuffle.
 *
 * A gust of wind crosses the board from one side. Long streaks of air rush past, and
 * leaves come off the trees, tumble across the tiles and drop away. The tiles are
 * knocked by the same wind wave that a plain flying-tiles shuffle uses, so the gust
 * only has to draw the weather.
 *
 * The planner is pure (an area and a random source in, timings out) so it can be
 * tested. Reduced motion never gets here: the app skips the shuffle.
 */
import type { SoundCue } from '../audio/engine';
import { clamp, type Box } from './sweep';

export const GUST_MS = 2400;

export interface GustLeaf {
  /** Where the leaf enters, in page pixels. */
  x: number;
  y: number;
  /** How far it travels across the board, and how far it drops on the way. */
  travel: number;
  drop: number;
  size: number;
  /** Total turn of the leaf, in degrees. */
  turn: number;
  delay: number;
  duration: number;
  /** Which leaf colour to use, 0 to 3. */
  color: number;
}

export interface GustStreak {
  x: number;
  y: number;
  length: number;
  /** Travel across the board, in pixels; negative when the gust blows right to left. */
  travel: number;
  flip: 1 | -1;
  tilt: number;
  delay: number;
  duration: number;
}

export interface LeafGustPlan {
  duration: number;
  leaves: GustLeaf[];
  streaks: GustStreak[];
  sounds: SoundCue[];
}

const LEAF_COLORS = 4;

export function planLeafGust(
  side: 'left' | 'right',
  area: Box,
  random: () => number = Math.random,
): LeafGustPlan {
  const width = Math.max(120, area.right - area.left);
  const height = Math.max(120, area.bottom - area.top);
  const toward = side === 'left' ? 1 : -1;
  const from = side === 'left' ? area.left - 70 : area.right + 70;
  const distance = width + 150;

  const count = Math.round(clamp(width / 56, 10, 20));
  const leaves: GustLeaf[] = [];
  for (let index = 0; index < count; index += 1) {
    // Leaves enter down the whole edge, a little ahead of and behind the gust.
    const spread = index / Math.max(1, count - 1);
    leaves.push({
      x: from + toward * random() * 40,
      y: area.top + height * (0.05 + spread * 0.85) + (random() - 0.5) * 36,
      travel: toward * (distance * (0.55 + random() * 0.45)),
      drop: 30 + random() * height * 0.4,
      size: 14 + random() * 12,
      turn: toward * (140 + random() * 420),
      delay: Math.round(random() * 900),
      duration: Math.round(1300 + random() * 700),
      color: Math.floor(random() * LEAF_COLORS) % LEAF_COLORS,
    });
  }

  const streaks: GustStreak[] = [];
  for (let index = 0; index < 3; index += 1) {
    streaks.push({
      x: from,
      y: area.top + height * (0.2 + index * 0.3) + (random() - 0.5) * 24,
      length: clamp(width * 0.45, 120, 520),
      travel: toward * (width + 140),
      flip: toward === 1 ? 1 : -1,
      tilt: (random() - 0.5) * 8,
      delay: index * 190,
      duration: 640 + Math.round(random() * 180),
    });
  }

  return {
    duration: GUST_MS,
    leaves,
    streaks,
    sounds: [
      { at: 120, sound: 'gust' },
      { at: 900, sound: 'swish' },
      { at: 1600, sound: 'swish' },
    ],
  };
}

function leafColor(index: number): string {
  return ['var(--gust-leaf-1)', 'var(--gust-leaf-2)', 'var(--gust-leaf-3)', 'var(--gust-leaf-4)'][
    index % LEAF_COLORS
  ] ?? 'var(--gust-leaf-1)';
}

/** Draw the gust on the shuffle layer. The CSS runs every animation from the values set here. */
export function playLeafGust(layer: HTMLElement, plan: LeafGustPlan): void {
  for (const streak of plan.streaks) {
    const element = document.createElement('span');
    element.className = 'gust-streak';
    element.style.left = `${Math.round(streak.x)}px`;
    element.style.top = `${Math.round(streak.y)}px`;
    element.style.setProperty('--len', `${Math.round(streak.length)}px`);
    element.style.setProperty('--travel', `${Math.round(streak.travel)}px`);
    element.style.setProperty('--flip', String(streak.flip));
    element.style.setProperty('--tilt', `${streak.tilt.toFixed(1)}deg`);
    element.style.setProperty('--delay', `${streak.delay}ms`);
    element.style.setProperty('--duration', `${streak.duration}ms`);
    layer.append(element);
  }

  for (const leaf of plan.leaves) {
    const element = document.createElement('span');
    element.className = 'gust-leaf';
    element.style.left = `${Math.round(leaf.x)}px`;
    element.style.top = `${Math.round(leaf.y)}px`;
    element.style.setProperty('--size', `${leaf.size.toFixed(1)}px`);
    element.style.setProperty('--travel', `${Math.round(leaf.travel)}px`);
    element.style.setProperty('--drop', `${Math.round(leaf.drop)}px`);
    element.style.setProperty('--turn', `${Math.round(leaf.turn)}deg`);
    element.style.setProperty('--delay', `${leaf.delay}ms`);
    element.style.setProperty('--duration', `${leaf.duration}ms`);
    element.style.setProperty('--leaf', leafColor(leaf.color));
    layer.append(element);
  }
}
