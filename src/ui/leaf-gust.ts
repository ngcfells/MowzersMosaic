/**
 * The leaf gust for the new-puzzle shuffle.
 *
 * A gust of wind crosses the board from one side. Long streaks of air rush past, and
 * leaves come off the trees, tumble across the tiles and drop away. The tiles are
 * knocked by the same wind wave that the fish tank uses, so the gust
 * only has to draw the weather.
 *
 * Variants: autumn leaves, spring blossom that flutters, a whirlwind that spins the leaves
 * round the middle of the board, a wind that changes direction half way, and a cat that
 * runs in with the wind and pounces at the leaves, which always blow away just in time.
 *
 * The planner is pure (an area and a random source in, timings out) so it can be
 * tested. Reduced motion never gets here: the app skips the shuffle.
 */
import type { SoundCue } from '../audio/engine';
import { catSideSvg, CAT_FACES } from './pets';
import { animate, fixedBox } from './scenes';
import { clamp, type Box } from './sweep';
import type { ShuffleVariant } from './variants';

export type GustVariant = ShuffleVariant<'gust'>;

export const GUST_MS = 2400;
/** The other winds take a little longer, so there is time to watch them. */
export const GUST_LONG_MS = 3800;

/** Blossom petals are drawn in CSS; the rest are `LEAF_PATHS`. */
export type LeafKind = 'maple' | 'oak' | 'beech';
/** Mostly the two shapes anyone knows at a glance. */
const LEAF_KINDS: readonly LeafKind[] = ['maple', 'oak', 'maple', 'oak', 'beech'];
const leafKind = (index: number): LeafKind => LEAF_KINDS[index % LEAF_KINDS.length] ?? 'maple';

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
  kind: LeafKind;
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

export interface GustCatPoint {
  at: number;
  /** Centre of the cat's feet, in page pixels. */
  x: number;
  y: number;
  /** Nose up (negative) or down, in degrees, as it leaps and lands. */
  tilt: number;
  /** 1 standing, below 1 crouched low. */
  squash: number;
}

export interface GustCat {
  size: number;
  paint: number;
  facing: 1 | -1;
  path: GustCatPoint[];
  /** When it lands from each pounce, empty-pawed. */
  landings: number[];
}

export interface LeafGustPlan {
  variant: GustVariant;
  duration: number;
  leaves: GustLeaf[];
  streaks: GustStreak[];
  sounds: SoundCue[];
  cat?: GustCat;
}

const LEAF_COLORS = 4;

export function planLeafGust(
  side: 'left' | 'right',
  area: Box,
  random: () => number = Math.random,
  variant: GustVariant = 'leaves',
  /** The board's scale (sceneScale in scenes.ts): the cat and the leaves keep their size against the squares. */
  scale = 1,
): LeafGustPlan {
  if (variant === 'changing-wind') return changingWind(side, area, random, scale);
  if (variant === 'whirlwind') return whirlwind(side, area, random, scale);
  if (variant === 'pounce') return pounce(side, area, random, scale);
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
      size: (long ? 14 + random() * 12 : 27 + random() * 12) * scale,
      turn: toward * (140 + random() * 420),
      delay: Math.min(latest, Math.round(random() * (long ? 1500 : 900))),
      duration,
      color: Math.floor(random() * LEAF_COLORS) % LEAF_COLORS,
      kind: leafKind(index),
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
function changingWind(side: 'left' | 'right', area: Box, random: () => number, scale: number): LeafGustPlan {
  const there = planLeafGust(side, area, random, 'leaves', scale);
  const back = planLeafGust(side === 'left' ? 'right' : 'left', area, random, 'leaves', scale);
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

/** The cat's three leaps: when each starts and how far across the board it lands. */
const POUNCES = [
  { leap: 950, land: 1400, to: 0.36 },
  { leap: 1850, land: 2300, to: 0.62 },
  { leap: 2650, land: 3100, to: 0.86 },
] as const;
const LEAP_STEPS = 8;

/**
 * A cat runs in with the wind, crouches with a wiggle, and leaps at a leaf three times. Each
 * time the leaf it was after lifts off on the wind just before its paws come down.
 */
function pounce(side: 'left' | 'right', area: Box, random: () => number, scale: number): LeafGustPlan {
  const wind = planLeafGust(side, area, random, 'leaves', scale);
  // The leaves keep coming for as long as the cat is chasing them.
  const gust = {
    ...wind,
    leaves: wind.leaves.map((leaf) => ({
      ...leaf,
      // Spread over the whole chase, each leaf in its own moment, rather than bunched up.
      delay: Math.round((leaf.delay / 900) * Math.max(0, GUST_LONG_MS - leaf.duration - 100)),
    })),
  };
  const width = Math.max(120, area.right - area.left);
  const height = Math.max(120, area.bottom - area.top);
  const toward = side === 'left' ? 1 : -1;
  const size = Math.min(height * 0.45, clamp(width * 0.3 * scale, 76 * scale, 150 * scale));
  const ground = area.top + height * 0.66;
  const across = (share: number) => (side === 'left' ? area.left + share * width : area.right - share * width);
  const path: GustCatPoint[] = [];
  const point = (at: number, share: number, lift = 0, tilt = 0, squash = 1) =>
    path.push({ at, x: across(share), y: ground - lift, tilt, squash });

  point(0, -0.2);
  point(700, 0.12);
  // Crouch, wiggle, and spring.
  let from: number = 0.12;
  for (const [index, jump] of POUNCES.entries()) {
    const crouch = index === 0 ? 720 : POUNCES[index - 1]!.land + 160;
    point(crouch, from, 0, 0, 0.8);
    point(crouch + (jump.leap - crouch) * 0.5, from - 0.01, 0, 0, 0.74);
    point(jump.leap - 40, from, 0, 0, 0.72);
    const high = size * (0.75 + random() * 0.2);
    for (let step = 1; step < LEAP_STEPS; step += 1) {
      const along = step / LEAP_STEPS;
      const tilt = -26 + along * 52;
      point(
        jump.leap + (jump.land - jump.leap) * along,
        from + (jump.to - from) * along,
        Math.sin(along * Math.PI) * high,
        tilt,
        1.08,
      );
    }
    point(jump.land, jump.to, 0, 10, 0.8);
    point(jump.land + 140, jump.to, 0, 0, 1);
    from = jump.to;
  }
  point(GUST_LONG_MS - 100, 1.25);

  // The leaf it is after sits ahead of it and blows off a moment before it lands.
  const bait = POUNCES.map(
    (jump, index): GustLeaf => ({
      x: across(jump.to) + toward * size * 0.35,
      y: ground - size * 0.12,
      travel: toward * (size * 1.6 + random() * size),
      drop: -(size * 0.8 + random() * size * 0.6),
      size: (34 + random() * 6) * scale,
      turn: toward * (300 + random() * 260),
      delay: jump.land - 170,
      duration: Math.min(900, GUST_LONG_MS - (jump.land - 170)),
      color: Math.floor(random() * LEAF_COLORS) % LEAF_COLORS,
      kind: leafKind(index),
    }),
  );
  const landings = POUNCES.map((jump) => jump.land);
  return {
    variant: 'pounce',
    duration: GUST_LONG_MS,
    leaves: [...gust.leaves, ...bait],
    streaks: gust.streaks,
    sounds: [
      ...gust.sounds,
      ...POUNCES.map((jump): SoundCue => ({ at: jump.leap, sound: 'swish' })),
      ...landings.map((at): SoundCue => ({ at, sound: 'thud' })),
    ].sort((a, b) => a.at - b.at),
    cat: {
      size,
      paint: Math.floor(random() * CAT_FACES.length),
      facing: toward === 1 ? 1 : -1,
      path,
      landings,
    },
  };
}

/** The leaves circle the middle of the board, winding outward until they fly off. */
function whirlwind(side: 'left' | 'right', area: Box, random: () => number, scale: number): LeafGustPlan {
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
      size: (27 + random() * 12) * scale,
      turn: way * (500 + random() * 400),
      delay,
      duration: GUST_LONG_MS - delay - 100,
      color: Math.floor(random() * LEAF_COLORS) % LEAF_COLORS,
      kind: leafKind(index),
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

/** Leaves in a 40 x 40 box, tip up, stem down: the outline, then the veins. */
const LEAF_PATHS: Record<LeafKind, readonly [string, string]> = {
  maple: [
    'M20 2 L23.5 9 L28 6.5 L27 14 L33 10.5 L33.5 14 L38.5 14.5 L35.5 19.5 L37.5 22 L29 26.5 L30 30 L21 28.5 L20.8 38 L19.2 38 ' +
      'L19 28.5 L10 30 L11 26.5 L2.5 22 L4.5 19.5 L1.5 14.5 L6.5 14 L7 10.5 L13 14 L12 6.5 L16.5 9 Z',
    'M20 28 L20 8 M20 27 L31 17 M20 27 L9 17',
  ],
  oak: [
    'M20 2 C24 2 25.5 6 23.5 8.5 C28 6 31.5 10.5 27.5 14.5 C33 13 34.5 19 28.5 21 C33.5 22.5 32 28.5 26 27.5 C26 31 23 32 20.8 31.5 L20.8 39 ' +
      'L19.2 39 L19.2 31.5 C17 32 14 31 14 27.5 C8 28.5 6.5 22.5 11.5 21 C5.5 19 7 13 12.5 14.5 C8.5 10.5 12 6 16.5 8.5 C14.5 6 16 2 20 2 Z',
    'M20 31 L20 7 M20 16 L25 12.5 M20 16 L15 12.5 M20 23 L27 19 M20 23 L13 19',
  ],
  beech: [
    'M20 3 C30 10 31 24 20.8 32 L20.8 39 L19.2 39 L19.2 32 C9 24 10 10 20 3 Z',
    'M20 32 L20 8 M20 18 L25 14 M20 18 L15 14 M20 25 L26 20 M20 25 L14 20',
  ],
};

function leafSvg(kind: LeafKind): string {
  const [outline, veins] = LEAF_PATHS[kind];
  return (
    '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
    `<path class="gust-leaf-blade" d="${outline}"/><path class="gust-leaf-veins" d="${veins}"/></svg>`
  );
}

function leafColor(index: number): string {
  return ['var(--gust-leaf-1)', 'var(--gust-leaf-2)', 'var(--gust-leaf-3)', 'var(--gust-leaf-4)'][
    index % LEAF_COLORS
  ] ?? 'var(--gust-leaf-1)';
}

/** The pouncing cat: it follows its path, its legs paddling while it runs. */
function playGustCat(layer: HTMLElement, cat: GustCat): void {
  const height = cat.size * 0.6;
  const element = fixedBox('scene-actor gust-cat', 0, 0, cat.size, height);
  element.innerHTML = catSideSvg(cat.paint);
  layer.append(element);
  const first = cat.path[0]?.at ?? 0;
  const span = (cat.path[cat.path.length - 1]?.at ?? 0) - first;
  const flip = cat.facing === 1 ? 1 : -1;
  animate(
    element,
    cat.path.map((point) => ({
      offset: (point.at - first) / span,
      transform:
        `translate(${point.x.toFixed(1)}px, ${(point.y - height / 2).toFixed(1)}px) ` +
        `rotate(${(point.tilt * flip).toFixed(1)}deg) scale(${flip}, ${point.squash.toFixed(2)})`,
    })),
    first,
    span,
  );
  for (const [index, leg] of [...element.querySelectorAll('.pet-leg')].entries()) {
    animate(
      leg,
      [{ rotate: '0deg' }, { rotate: index % 2 === 0 ? '26deg' : '-26deg' }, { rotate: '0deg' }],
      first,
      260,
      'ease-in-out',
      Math.ceil(span / 260),
    );
  }
  // The tail lashes while it crouches.
  for (const tail of element.querySelectorAll('.pet-tail')) {
    animate(tail, [{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '0deg' }], first, 340, 'ease-in-out', Math.ceil(span / 340));
  }
}

/** Draw the gust on the shuffle layer. The CSS runs every animation from the values set here. */
export function playLeafGust(layer: HTMLElement, plan: LeafGustPlan): void {
  if (plan.cat) playGustCat(layer, plan.cat);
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
    if (plan.variant === 'blossom') element.classList.add('is-petal');
    else element.innerHTML = leafSvg(leaf.kind);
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
