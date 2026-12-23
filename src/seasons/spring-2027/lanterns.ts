/**
 * The new-puzzle animation of Ramadan and Eid: lanterns take the tiles up with them. Calm on purpose: nothing is knocked,
 * and there is no joke in it.
 *
 * Variants: lanterns that drift up over the board, each with the tiles below it; or three strings of lanterns that come
 * down, are lit one by one and go up again with the tiles.
 *
 * The planner is pure (tile centres and a random source in, timings out) so it can be tested. Reduced motion never gets
 * here: the app skips the shuffle.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import { animate, fixedBox, tileCopy, type SceneStage } from '../../ui/scenes';
import type { ShuffleVariant } from '../../ui/variants';

type Random = () => number;
export type LanternVariant = ShuffleVariant<'lanterns'>;

export const LANTERNS_MS = 6600;
export const MOST_TILES = 66;
/** A lantern's width for a height of one. */
export const LANTERN_ASPECT = 0.6;
const RISE_MS = 3900;
const STRINGS = 3;

export interface RisingLantern {
  x: number;
  /** Its middle, at first and at last. */
  from: number;
  to: number;
  height: number;
  at: number;
  ms: number;
  glass: number;
  /** How far it sways, to our right first when positive. */
  sway: number;
}

export interface LanternString {
  /** The cord's ends, and how far down the table they are once it hangs. */
  left: number;
  width: number;
  y: number;
  sag: number;
  /** How far above that it starts and ends. */
  away: number;
  height: number;
  count: number;
  downAt: number;
  upAt: number;
  glass: number;
}

export const STRING_DOWN_MS = 1100;
export const STRING_UP_MS = 1700;

export interface LanternPlan {
  variant: LanternVariant;
  duration: number;
  rising: RisingLantern[];
  strings: LanternString[];
  /** Tiles that go up, from `at` for `ms`, by `dx` and `dy`. */
  lifts: { tile: number; at: number; ms: number; dx: number; dy: number; turn: number }[];
  sounds: SoundCue[];
}

/** When the lantern numbered `index` of a string is lit. */
export const litAt = (string: LanternString, index: number): number => string.downAt + STRING_DOWN_MS + 60 + index * 130;

export function planLanterns(stage: SceneStage, random: Random = Math.random, variant: LanternVariant = 'rising'): LanternPlan {
  const { table } = stage;
  const board = stage.board ?? table;
  const left = Math.max(board.left, table.left);
  const right = Math.min(board.right, table.right);
  const top = Math.max(board.top, table.top);
  const bottom = Math.min(board.bottom, table.bottom);
  const width = right - left;
  const share = Math.min(0.66, MOST_TILES / Math.max(1, stage.tiles.length));
  const glass = Math.floor(random() * GLASS.length);
  const plan: LanternPlan = { variant, duration: LANTERNS_MS, rising: [], strings: [], lifts: [], sounds: [] };

  if (variant === 'strings') {
    const band = (bottom - top) / STRINGS;
    const height = clamp(Math.min(band * 0.62, width * 0.24), 34, 120);
    const count = clamp(Math.round(width / (height * LANTERN_ASPECT * 1.9)), 3, 7);
    for (let index = 0; index < STRINGS; index += 1) {
      const y = top + band * index + band * 0.06;
      plan.strings.push({
        left: left - width * 0.04,
        width: width * 1.08,
        y,
        sag: band * 0.16,
        away: y - table.top + height * 1.5 + band * 0.3,
        height,
        count,
        // The lowest comes first and goes last, so no string passes in front of another.
        downAt: 120 + (STRINGS - 1 - index) * 420,
        upAt: 3250 + index * 520,
        glass: glass + index,
      });
    }
    for (const [tile, { y }] of stage.tiles.entries()) {
      const index = clamp(Math.floor((y - top) / band), 0, STRINGS - 1);
      if (random() >= share) continue;
      const { upAt, away } = plan.strings[index]!;
      plan.lifts.push({ tile, at: upAt, ms: STRING_UP_MS, dx: 0, dy: -away, turn: lerp(-14, 14, random()) });
    }
  } else {
    const height = clamp(Math.min((bottom - top) * 0.25, width * 0.34), 46, 170);
    const count = clamp(Math.round(width / (height * LANTERN_ASPECT * 1.35)), 3, 7);
    const lane = width / count;
    // Neighbours do not go up side by side.
    const order = Array.from({ length: count }, (_, index) => (index * 2) % count + (count % 2 === 0 && index >= count / 2 ? 1 : 0));
    const gap = (LANTERNS_MS - RISE_MS - 300) / Math.max(1, count - 1);
    for (const [turn, place] of order.entries()) {
      const x = left + lane * (place + 0.5);
      const from = bottom + height * 0.75;
      const to = table.top - height * 0.2;
      const at = 100 + turn * gap;
      plan.rising.push({ x, from, to, height, at, ms: RISE_MS, glass: glass + turn, sway: (turn % 2 === 0 ? 1 : -1) * Math.min(lane * 0.14, 14) });
      for (const [tile, spot] of stage.tiles.entries()) {
        if (clamp(Math.floor((spot.x - left) / lane), 0, count - 1) !== place || random() >= share) continue;
        // It comes along once the lantern is just above it, and stays that far below.
        const start = spot.y - height * 0.62;
        const reached = clamp((from - start) / (from - to), 0, 0.94);
        plan.lifts.push({
          tile,
          at: at + RISE_MS * reached,
          ms: RISE_MS * (1 - reached),
          dx: (x - spot.x) * 0.35,
          dy: to - lerp(from, to, reached),
          turn: lerp(-24, 24, random()),
        });
      }
    }
  }
  plan.lifts.sort((a, b) => a.at - b.at || a.tile - b.tile);
  plan.lifts.length = Math.min(plan.lifts.length, MOST_TILES);
  plan.sounds = [
    ...plan.rising.map(({ at }): SoundCue => ({ at: at + 500, sound: 'candle' })),
    ...plan.strings.flatMap((string): SoundCue[] => [0, string.count - 1].map((index) => ({ at: litAt(string, index), sound: 'candle' }))),
  ].sort((a, b) => a.at - b.at);
  return plan;
}

/** The colored glass: its own color, and lit. */
export const GLASS = [
  ['#1f7a63', '#7fe0b8'],
  ['#c4502f', '#ffb27a'],
  ['#2757a8', '#9cc4ff'],
  ['#a03468', '#ffa3c6'],
  ['#b07a10', '#ffe08a'],
] as const;

/** A brass lantern with panes of colored glass, 60 x 100, hanging by its ring. The `lantern-lit` group is its light. */
export function lanternSvg(glass: number): string {
  const [dark, light] = GLASS[glass % GLASS.length]!;
  const panes = (color: string) =>
    `<path d="M14 42 H26 V74 L18 70 L14 58 Z" fill="${color}"/><path d="M46 42 H34 V74 L42 70 L46 58 Z" fill="${color}"/><path d="M26 42 H34 V74 H26 Z" fill="${color}"/>`;
  const brass = 'fill="#d9a835" stroke="#5f430c" stroke-width="1.6" stroke-linejoin="round"';
  return (
    '<svg viewBox="0 0 60 100" aria-hidden="true" focusable="false">' +
    '<circle cx="30" cy="7" r="5" fill="none" stroke="#5f430c" stroke-width="4"/><circle cx="30" cy="7" r="5" fill="none" stroke="#d9a835" stroke-width="2"/>' +
    `<path d="M27 12 H33 L34 18 H26 Z" ${brass}/>` +
    `<path d="M30 16 C36 22 46 25 49 36 H11 C14 25 24 22 30 16 Z" ${brass}/>` +
    `<path d="M20 32 C22 27 26 25 30 22 C34 25 38 27 40 32 Z" fill="${dark}" stroke="#5f430c" stroke-width="1"/>` +
    panes(dark) +
    `<g class="lantern-lit">${panes(light)}<path d="M20 32 C22 27 26 25 30 22 C34 25 38 27 40 32 Z" fill="${light}"/>` +
    '<path d="M30 48 C31 54 36 57 36 63 C36 67 33 69 30 69 C27 69 24 67 24 63 C24 57 29 54 30 48 Z" fill="#fff8dc"/></g>' +
    '<g fill="none" stroke="#5f430c" stroke-width="3.6" stroke-linejoin="round"><path d="M13 41 H47 V59 L42 72 L30 76 L18 72 L13 59 Z M26 41 V75 M34 41 V75"/></g>' +
    '<g fill="none" stroke="#d9a835" stroke-width="1.8" stroke-linejoin="round"><path d="M13 41 H47 V59 L42 72 L30 76 L18 72 L13 59 Z M26 41 V75 M34 41 V75"/></g>' +
    `<path d="M9 35 H51 V41 H9 Z" ${brass}/><path d="M18 73 H42 L45 80 H15 Z" ${brass}/><path d="M24 80 H36 L38 87 H22 Z" ${brass}/>` +
    '<path class="lantern-tassel" d="M30 87 V97 M26 87 V94 M34 87 V94" stroke="#a03468" stroke-width="2" stroke-linecap="round"/></svg>'
  );
}

/** A lantern in a box of its own, with its glow behind it. Its light comes on at `lit`, or is on from the start. */
export function lanternElement(height: number, glass: number, lit: number | null): HTMLElement {
  const lantern = document.createElement('div');
  lantern.className = 'lantern';
  lantern.style.cssText = `width:${(height * LANTERN_ASPECT).toFixed(1)}px;height:${height.toFixed(1)}px`;
  lantern.style.setProperty('--light', GLASS[glass % GLASS.length]![1]);
  lantern.innerHTML = `<i class="lantern-glow"></i>${lanternSvg(glass)}`;
  if (lit !== null) {
    for (const part of lantern.querySelectorAll('.lantern-glow, .lantern-lit')) animate(part, [{ opacity: 0 }, { opacity: 1 }], lit, 480, 'ease-out');
  }
  return lantern;
}

/** A cord across `width`, hanging `sag` lower in its middle, with lanterns and small gold stars on it. */
export function lanternString(
  { left, y, width, sag, height, count, glass }: Pick<LanternString, 'left' | 'y' | 'width' | 'sag' | 'height' | 'count' | 'glass'>,
  lit: (index: number) => number,
): HTMLElement {
  const group = document.createElement('div');
  group.className = 'lantern-string';
  group.style.cssText = `left:${left.toFixed(1)}px;top:${y.toFixed(1)}px;width:${width.toFixed(1)}px;height:${(sag + height).toFixed(1)}px`;
  const w = width.toFixed(1);
  const cord = `M0 2 Q${(width / 2).toFixed(1)} ${(sag * 2 + 2).toFixed(1)} ${w} 2`;
  const hang = (share: number) => 2 + 4 * sag * share * (1 - share);
  const star = (share: number) =>
    `<path transform="translate(${(width * share).toFixed(1)} ${(hang(share) + height * 0.13).toFixed(1)}) scale(${(height / 100).toFixed(3)})" d="M0 -12 L3.4 -3.4 L12 0 L3.4 3.4 L0 12 L-3.4 3.4 L-12 0 L-3.4 -3.4 Z" fill="#ffd75e" stroke="#7a5608" stroke-width="1.6" stroke-linejoin="round"/>`;
  group.innerHTML =
    `<svg class="lantern-cord" width="${w}" height="${(sag + height).toFixed(1)}" aria-hidden="true" focusable="false">` +
    `<path d="${cord}" fill="none" stroke="#5f430c" stroke-width="3"/><path d="${cord}" fill="none" stroke="#e5bb52" stroke-width="1.4"/>` +
    `${Array.from({ length: count - 1 }, (_, index) => star((index + 1) / count)).join('')}</svg>`;
  for (let index = 0; index < count; index += 1) {
    const share = (index + 0.5) / count;
    const lantern = lanternElement(height, glass + index, lit(index));
    lantern.style.left = `${(width * share - (height * LANTERN_ASPECT) / 2).toFixed(1)}px`;
    lantern.style.top = `${(hang(share) - height * 0.03).toFixed(1)}px`;
    group.append(lantern);
    const lean = index % 2 === 0 ? 3 : -3;
    animate(lantern, [{ rotate: `${lean}deg` }, { rotate: `${-lean}deg` }, { rotate: `${lean}deg` }], 0, 2200 + ((index * 170) % 500), 'ease-in-out', 5);
  }
  return group;
}

export function playLanterns(
  layer: HTMLElement,
  plan: LanternPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  const strings = plan.variant === 'strings';
  for (const { tile: index, at, ms, dx, dy, turn } of plan.lifts) {
    const tile = stage.tiles[index];
    const cell = cells[index];
    if (!tile || !cell) continue;
    taken.add(cell);
    const copy = tileCopy(cell, tile);
    layer.append(copy);
    animate(
      copy,
      [{ transform: 'none' }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${turn.toFixed(0)}deg) scale(0.86)` }],
      at,
      ms,
      strings ? 'ease-in' : 'linear',
    );
    animate(copy, [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], at, ms);
  }
  for (const { x, from, to, height, at, ms, glass, sway } of plan.rising) {
    const box = fixedBox('lantern-rise', x, from, height * LANTERN_ASPECT, height);
    const lantern = lanternElement(height, glass, null);
    box.append(lantern);
    layer.append(box);
    animate(box, [{ transform: 'none' }, { transform: `translateY(${(to - from).toFixed(1)}px)` }], at, ms);
    animate(box, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], at, ms);
    animate(
      lantern,
      [0, 1, 0, -1, 0].map((side) => ({ translate: `${(side * sway).toFixed(1)}px 0`, rotate: `${(side * Math.sign(sway) * 4).toFixed(0)}deg`, easing: 'ease-in-out' })),
      at,
      ms,
    );
  }
  for (const string of plan.strings) {
    const group = lanternString(string, (index) => litAt(string, index));
    layer.append(group);
    const up = `translateY(${(-string.away).toFixed(1)}px)`;
    animate(group, [{ transform: up, opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1 }], string.downAt, STRING_DOWN_MS, 'ease-out');
    animate(group, [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.75 }, { transform: up, opacity: 0 }], string.upAt, STRING_UP_MS, 'ease-in', 1, 'forwards');
  }
  return taken;
}
