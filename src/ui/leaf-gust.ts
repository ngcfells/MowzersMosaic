/**
 * The leaf gust for the new-puzzle shuffle.
 *
 * A gust of wind crosses the board from one side. Long streaks of air rush past, and
 * leaves come off the trees, tumble across the tiles and drop away. The tiles are
 * knocked by the same wind wave that a plain flying-tiles shuffle uses, so the gust
 * only has to draw the weather.
 *
 * Variants: autumn leaves, spring blossom that flutters, a whirlwind that spins the leaves
 * round the middle of the board, and a wind that changes direction half way.
 *
 * The planner is pure (an area and a random source in, timings out) so it can be
 * tested. Reduced motion never gets here: the app skips the shuffle.
 */
import type { SoundCue } from '../audio/engine';
import { animate } from './scenes';
import { clamp, type Box } from './sweep';
import type { ShuffleVariant } from './variants';

export type GustVariant = ShuffleVariant<'gust'>;

export const GUST_MS = 2400;
/** The other winds take a little longer, so there is time to watch them. */
export const GUST_LONG_MS = 3800;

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
  /** A whirlwind leaf circles its own point, winding outward, instead of crossing the board. */
  spin?: { from: number; turns: number; reach: number };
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
  variant: GustVariant;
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
  variant: GustVariant = 'leaves',
): LeafGustPlan {
  if (variant === 'changing-wind') return changingWind(side, area, random);
  if (variant === 'whirlwind') return whirlwind(side, area, random);
  const long = variant === 'blossom';
  const width = Math.max(120, area.right - area.left);
  const height = Math.max(120, area.bottom - area.top);
  const toward = side === 'left' ? 1 : -1;
  const from = side === 'left' ? area.left - 70 : area.right + 70;
  const distance = width + 150;

  const count = Math.round(clamp(width / (long ? 34 : 56), long ? 18 : 10, long ? 34 : 20));
  const leaves: GustLeaf[] = [];
  for (let index = 0; index < count; index += 1) {
    // Leaves enter down the whole edge, a little ahead of and behind the gust.
    const spread = index / Math.max(1, count - 1);
    const duration = Math.round(long ? 1700 + random() * 500 : 1300 + random() * 700);
    // A slow leaf sets off early enough to be gone when the new board arrives.
    const latest = (long ? GUST_LONG_MS : GUST_MS) - duration;
    leaves.push({
      x: from + toward * random() * 40,
      y: area.top + height * (0.05 + spread * 0.85) + (random() - 0.5) * 36,
      travel: toward * (distance * (0.55 + random() * 0.45)),
      drop: 30 + random() * height * 0.4,
      size: 14 + random() * 12,
      turn: toward * (140 + random() * 420),
      delay: Math.min(latest, Math.round(random() * (long ? 1500 : 900))),
      duration,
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
    variant,
    duration: long ? GUST_LONG_MS : GUST_MS,
    leaves,
    streaks,
    sounds: [
      { at: 120, sound: 'gust' },
      { at: 900, sound: 'swish' },
      { at: 1600, sound: 'swish' },
    ],
  };
}

/** It blows one way, dies down, and blows back with a second flurry of leaves. */
function changingWind(side: 'left' | 'right', area: Box, random: () => number): LeafGustPlan {
  const there = planLeafGust(side, area, random);
  const back = planLeafGust(side === 'left' ? 'right' : 'left', area, random);
  const turnAt = GUST_LONG_MS - GUST_MS;
  const late = <T extends { delay: number }>(item: T): T => ({ ...item, delay: item.delay + turnAt });
  return {
    variant: 'changing-wind',
    duration: GUST_LONG_MS,
    leaves: [...there.leaves, ...back.leaves.map(late)],
    streaks: [...there.streaks, ...back.streaks.map(late)],
    sounds: [
      { at: 120, sound: 'gust' },
      { at: 900, sound: 'swish' },
      { at: turnAt + 80, sound: 'gust' },
      { at: turnAt + 900, sound: 'swish' },
    ],
  };
}

/** The leaves circle the middle of the board, winding outward until they fly off. */
function whirlwind(side: 'left' | 'right', area: Box, random: () => number): LeafGustPlan {
  const width = Math.max(120, area.right - area.left);
  const height = Math.max(120, area.bottom - area.top);
  const way = side === 'left' ? 1 : -1;
  const count = Math.round(clamp(width / 24, 20, 36));
  const leaves = Array.from({ length: count }, (_, index): GustLeaf => {
    const delay = Math.round((index / count) * 1100);
    return {
      x: (area.left + area.right) / 2,
      y: (area.top + area.bottom) / 2,
      travel: 0,
      drop: 0,
      size: 14 + random() * 12,
      turn: way * (500 + random() * 400),
      delay,
      duration: GUST_LONG_MS - delay - 100,
      color: Math.floor(random() * LEAF_COLORS) % LEAF_COLORS,
      spin: {
        from: random() * Math.PI * 2,
        turns: way * (1.6 + random() * 0.9),
        reach: Math.min(width, height) * (0.4 + random() * 0.3),
      },
    };
  });
  return {
    variant: 'whirlwind',
    duration: GUST_LONG_MS,
    leaves,
    streaks: [],
    sounds: [
      { at: 100, sound: 'gust' },
      { at: 1100, sound: 'swish' },
      { at: 1900, sound: 'gust' },
      { at: 2900, sound: 'swish' },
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
    element.classList.toggle('is-petal', plan.variant === 'blossom');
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
    const spin = leaf.spin;
    if (!spin) continue;
    // Round and outward, a little flattened so it looks like it is seen from the side.
    element.classList.add('is-whirling');
    const frames: Keyframe[] = [];
    for (let step = 0; step <= 24; step += 1) {
      const along = step / 24;
      const angle = spin.from + along * spin.turns * Math.PI * 2;
      const reach = spin.reach * (0.15 + along * 0.95);
      frames.push({
        offset: along,
        opacity: along === 0 || along === 1 ? 0 : 1,
        translate: `${(Math.cos(angle) * reach).toFixed(1)}px ${(Math.sin(angle) * reach * 0.8).toFixed(1)}px`,
        rotate: `${(leaf.turn * along).toFixed(0)}deg`,
      });
    }
    animate(element, frames, leaf.delay, leaf.duration);
  }
}
