/**
 * The new-puzzle animation of Easter: painted eggs roll through the tiles.
 *
 * Variants: a bunny hops across the board three times and pushes an egg ahead of it; or cats with bunny ears roll eggs
 * down from the top of the board.
 *
 * The planner is pure (tile centres and a random source in, timings out) so it can be tested. Reduced motion never gets
 * here: the app skips the shuffle.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import { mixHex } from '../../ui/contrast';
import { CAT_FACES } from '../../ui/pets';
import { animate, fixedBox, knockTile, scaleOf, type SceneStage } from '../../ui/scenes';
import { dressedCat } from '../../ui/season-kit';
import type { ShuffleVariant } from '../../ui/variants';
import { BUNNY_EARS } from './hats';

type Random = () => number;
export type EggVariant = ShuffleVariant<'eggs'>;

/** Slow enough to see what is painted on the eggs (owner, 2026-12-23). */
export const EGGS_MS = 8600;
export const MOST_TILES = 66;
/** An egg's width for a height of one. */
export const EGG_ASPECT = 40 / 52;
/** A bunny's height for a width of one. */
export const BUNNY_ASPECT = 0.9;
const KNOCK_MS = 880;
const LANES = 3;

export interface RollingEgg {
  design: number;
  height: number;
  /** Where it is at moments of its way. */
  path: { x: number; y: number; at: number }[];
  /** Degrees it has turned at the end. */
  turn: number;
}

export interface HoppingBunny {
  way: 1 | -1;
  from: number;
  to: number;
  enterAt: number;
  exitAt: number;
  floor: number;
  width: number;
  hops: number;
  coat: number;
}

export interface EggPlan {
  variant: EggVariant;
  duration: number;
  bunnies: HoppingBunny[];
  cats: { x: number; y: number; height: number; paint: number; pushes: number[] }[];
  eggs: RollingEgg[];
  hits: { tile: number; at: number; fromX: number }[];
  sounds: SoundCue[];
}

export function planEggs(stage: SceneStage, random: Random = Math.random, variant: EggVariant = 'bunny-hop'): EggPlan {
  const { table } = stage;
  const box = stage.board ?? table;
  const left = Math.max(box.left, table.left);
  const right = Math.min(box.right, table.right);
  const top = Math.max(box.top, table.top);
  const bottom = Math.min(box.bottom, table.bottom);
  const across = right - left;
  const share = Math.min(0.62, MOST_TILES / Math.max(1, stage.tiles.length));
  const design = Math.floor(random() * EGG_COLORS.length);
  const plan: EggPlan = { variant, duration: EGGS_MS, bunnies: [], cats: [], eggs: [], hits: [], sounds: [] };

  if (variant === 'egg-roll') {
    const count = across > 520 ? 4 : 3;
    const lane = across / count;
    const height = clamp(Math.min(lane * 0.95, (bottom - top) * 0.22) * Math.min(1, scaleOf(stage)), 54, 140);
    const paint = Math.floor(random() * CAT_FACES.length);
    const egg = Math.min(lane * 0.5, height * 0.62);
    plan.cats = Array.from({ length: count }, (_, index) => ({ x: left + lane * (index + 0.5), y: top + height * 0.72, height, paint: paint + index * 2, pushes: [] }));
    // Each cat has two to roll, and no two cats push at once.
    for (let turn = 0; turn < count * 2; turn += 1) {
      const cat = plan.cats[(count === 4 ? [0, 2, 1, 3] : [0, 2, 1])[turn % count]!]!;
      const at = 900 + turn * (count === 4 ? 480 : 620);
      const ms = 3300;
      const start = cat.y + height * 0.3;
      const end = table.bottom + egg;
      const swing = (random() < 0.5 ? 1 : -1) * lane * 0.27;
      const x = (along: number) => cat.x + Math.sin(along * Math.PI * 2.5) * swing;
      const path = Array.from({ length: 13 }, (_, step) => {
        const along = step / 12;
        // It gathers speed on its way down.
        return { x: x(along), y: lerp(start, end, along), at: at + ms * (0.3 * Math.sqrt(along) + 0.7 * along) };
      });
      cat.pushes.push(at);
      plan.eggs.push({ design: design + turn, height: egg, path, turn: Math.sign(swing) * (360 * (end - start)) / (egg * 4.6) });
      for (const [tile, spot] of stage.tiles.entries()) {
        const along = (spot.y - start) / (end - start);
        // The ones by the cats' feet go with the first egg.
        const near = Math.max(0.02, along);
        if (along < -0.12 || Math.abs(spot.x - x(near)) > egg * 0.42 + spot.size * 0.4 || random() > 0.86) continue;
        plan.hits.push({ tile, at: at + ms * (0.3 * Math.sqrt(near) + 0.7 * near), fromX: x(near) });
      }
      plan.sounds.push({ at, sound: 'swish' }, { at: at + 500, sound: 'tok' }, { at: at + 1100, sound: 'tok' });
    }
  } else {
    const lane = (bottom - top) / LANES;
    const width = Math.min(lane / (BUNNY_ASPECT * 1.28), across * 0.4);
    const egg = width * 0.68;
    const first: 1 | -1 = random() < 0.5 ? 1 : -1;
    const coat = Math.floor(random() * BUNNY_COATS.length);
    const out = width * 1.35;
    for (let turn = 0; turn < LANES; turn += 1) {
      const way = (turn % 2 === 0 ? first : -first) as 1 | -1;
      const floor = top + lane * (turn + 1);
      const enterAt = 150 + turn * 2350;
      const exitAt = enterAt + 3600;
      const [from, to] = way === 1 ? [left - out, right + out] : [right + out, left - out];
      const hops = Math.max(4, Math.round(Math.abs(to - from) / (width * 1.05)));
      plan.bunnies.push({ way, from, to, enterAt, exitAt, floor, width, hops, coat });
      const ahead = way * width * 0.7;
      // Pushed at the end of every hop, so it runs a little ahead and is caught up with.
      const path = Array.from({ length: hops * 2 + 1 }, (_, step) => {
        const along = step / (hops * 2);
        return { x: lerp(from, to, along) + ahead + (step % 2 === 1 ? way * width * 0.1 : 0), y: floor - egg * 0.48, at: lerp(enterAt, exitAt, along) };
      });
      plan.eggs.push({ design: design + turn, height: egg, path, turn: (way * 360 * Math.abs(to - from)) / (egg * 5.4) });
      for (const [tile, { x, y }] of stage.tiles.entries()) {
        if (y > floor || y <= floor - lane || random() >= share) continue;
        const reached = (x - ahead - way * egg * 0.35 - from) / (to - from);
        plan.hits.push({ tile, at: lerp(enterAt, exitAt, clamp(reached, 0, 1)), fromX: x - way * width });
      }
      for (let hop = 0; hop < hops; hop += 1) plan.sounds.push({ at: lerp(enterAt, exitAt, (hop + 1) / hops), sound: 'hop' });
    }
  }
  // The first egg to reach a tile takes it.
  plan.hits.sort((a, b) => a.at - b.at || a.tile - b.tile);
  const taken = new Set<number>();
  plan.hits = plan.hits.filter(({ tile, at }) => !taken.has(tile) && at <= EGGS_MS - KNOCK_MS && taken.add(tile)).slice(0, MOST_TILES);
  plan.sounds.sort((a, b) => a.at - b.at);
  return plan;
}

const EGG_COLORS = [
  ['#f7c6d9', '#d65b8f', '#fff3a8'],
  ['#c7e8d2', '#3f9d72', '#ffffff'],
  ['#fbe38a', '#d98324', '#ffffff'],
  ['#cfc3f0', '#7657b8', '#fff3a8'],
  ['#bfe0f5', '#3778b5', '#ffffff'],
] as const;
const EGG = 'M20 2 C30 2 38 19 38 31 C38 43 30 50 20 50 C10 50 2 43 2 31 C2 19 10 2 20 2 Z';

/** What is painted on an egg, 40 x 52. */
function paintOf(design: number): string {
  const [, strong, light] = EGG_COLORS[design % EGG_COLORS.length]!;
  const dots = (y: number, xs: readonly number[], r: number, fill: string) => xs.map((x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
  switch (design % 4) {
    case 0:
      return `<path d="M0 20 L6 14 L13 20 L20 14 L27 20 L34 14 L40 20 V27 L34 21 L27 27 L20 21 L13 27 L6 21 L0 27 Z" fill="${strong}"/><path d="M0 34 H40 V40 H0 Z" fill="${strong}"/>${dots(37, [7, 15.5, 24, 32.5], 1.9, light)}`;
    case 1:
      return `${dots(12, [16, 25], 2.6, strong)}${dots(21, [10, 20, 30], 3.2, light)}${dots(31, [6, 15, 25, 34], 3.4, strong)}${dots(41, [12, 21, 30], 3, light)}`;
    case 2:
      return `<path d="M0 15 Q5 10 10 15 T20 15 T30 15 T40 15 V20 Q35 15 30 20 T20 20 T10 20 T0 20 Z" fill="${light}"/><path d="M0 26 H40 V33 H0 Z" fill="${strong}"/><path d="M0 39 Q5 34 10 39 T20 39 T30 39 T40 39 V44 Q35 39 30 44 T20 44 T10 44 T0 44 Z" fill="${light}"/>`;
    default: {
      const flower = (x: number, y: number) =>
        `<g transform="translate(${x} ${y})" fill="${light}">${[0, 72, 144, 216, 288].map((turn) => `<circle cx="0" cy="-3.6" r="2.8" transform="rotate(${turn})"/>`).join('')}<circle r="2.2" fill="${strong}"/></g>`;
      return `<path d="M0 9 H40 V12 H0 Z M0 43 H40 V46 H0 Z" fill="${strong}"/>${flower(13, 21)}${flower(28, 26)}${flower(14, 36)}`;
    }
  }
}

let clips = 0;
/** A painted egg, 40 x 52. With `crack`, only the part over the crack or under it, for an egg that opens. */
export function eggSvg(design: number, crack?: 'top' | 'bottom'): string {
  // Each needs a clip of its own: the page has many eggs at once.
  const id = `egg-clip-${(clips = (clips + 1) % 10000)}`;
  const line = 'L4 27 L10 32 L16 26 L22 33 L28 27 L34 32 L42 27';
  const part = crack === 'top' ? `M-2 -4 H42 V27 L34 32 L28 27 L22 33 L16 26 L10 32 L4 27 L-2 30 Z` : crack === 'bottom' ? `M-2 56 V30 ${line} V56 Z` : 'M-2 -4 H42 V56 H-2 Z';
  const [base] = EGG_COLORS[design % EGG_COLORS.length]!;
  return (
    `<svg viewBox="0 0 40 52" aria-hidden="true" focusable="false"><clipPath id="${id}"><path d="${EGG}"/></clipPath><clipPath id="${id}-part"><path d="${part}"/></clipPath>` +
    `<g clip-path="url(#${id}-part)"><path d="${EGG}" fill="${base}"/><g clip-path="url(#${id})">${paintOf(design)}</g><path d="${EGG}" fill="none" stroke="#4b3a5e" stroke-width="2"/>` +
    '<path d="M9 19 C11 13 13.5 9.5 16 7.5" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/></g>' +
    `${crack ? `<path d="M2.5 28.7 L4 27 L10 32 L16 26 L22 33 L28 27 L34 32 L37.7 29.4" fill="none" stroke="#4b3a5e" stroke-width="1.6" stroke-linejoin="round"/>` : ''}</svg>`
  );
}

export const BUNNY_COATS = [
  ['#c9a27a', '#f4e4cf', '#5b3d22'],
  ['#fbf7f0', '#ffffff', '#6a5a55'],
  ['#a9a5a3', '#ececec', '#3d3a39'],
] as const;

/**
 * A bunny from the side, facing right, 100 x 90, on its feet, with all four legs: the near ones in full in front of the
 * body, the far ones a shade darker behind it. The `bunny-leg` groups kick out in a hop.
 *
 * With `push` its front legs are arms held out to what it pushes, the `bunny-arm` groups: the near paw lies flat against
 * the thing a little past the right edge of the box, and the far one reaches past its edge, where the thing covers it.
 */
export function bunnySvg(coat: number, extra = '', push = false): string {
  const [fur, pale, line] = BUNNY_COATS[coat % BUNNY_COATS.length]!;
  const far = mixHex(fur, line, 0.22);
  const stroke = `stroke="${line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  // A limb that turns about its joint, wherever its shape puts the middle of its box.
  const joint = (x: number, y: number) => `style="transform-box:view-box;transform-origin:${x}px ${y}px"`;
  // A near limb: its top has no line, so it runs into the body.
  const near = (sides: string, top: string, toes = '') =>
    `<path d="${sides}${top}Z" fill="${fur}"/><path d="${sides}" fill="none" ${stroke}/>${toes ? `<path d="${toes}" fill="none" ${stroke} stroke-width="1"/>` : ''}`;
  const farFront = push
    ? `<g class="bunny-arm is-far" ${joint(68, 58.5)}><path d="M66 54.6 C74 54.4 82 54.6 88 53 C93 51.6 98.6 49.6 102.6 48.7 C104.6 47.2 111 46.8 111 50 V54.4 C111 57.6 106 57.6 103.6 56 C98 58.6 92 60.6 86 61.2 C79 61.8 72 62.2 66 62.5 Z" fill="${far}" ${stroke}/></g>`
    : `<g class="bunny-leg is-front"><path d="M64 65 C67 73 71 79.5 71 82.6 C71 87.8 83.4 87.8 83.4 83.8 C83.4 79.8 77.4 77.6 74.4 63 Z" fill="${far}" ${stroke}/></g>`;
  const nearFront = push
    ? `<g class="bunny-arm" ${joint(61, 63)}>${near(
        'M59 58.2 C66 57.6 74 62.6 80.5 62.4 C86.5 62.2 92 59.4 96.6 57.8 C98.6 56.4 103.5 56 103.5 58.8 V63.4 C103.5 66.6 99 66.6 97.2 65 C92.5 67.6 87 70.8 81.4 70.8 C74 70.8 66 70.2 60.5 67.2',
        'C55.5 66 55 59 59 58.2',
        'M103.4 60.1 h-2.7 M103.4 62.5 h-2.7',
      )}</g>`
    : `<g class="bunny-leg is-front">${near(
        'M70.2 60.6 C71.2 66 70.6 75 71.2 79.6 C75 80 77.6 82 77.6 84.6 C77.6 87.6 74.6 88.2 71 88.2 H66 C62.6 88.2 62 86 62.6 82.6 C63.4 77 59 70 57.5 63',
        'C57.5 56.5 68.5 55.8 70.2 60.6',
      )}</g>`;
  return (
    '<svg viewBox="0 0 100 90" aria-hidden="true" focusable="false">' +
    `<circle cx="12" cy="62" r="8.5" fill="${pale}" ${stroke}/>` +
    `<g class="bunny-ear"><path d="M66 29 C56 18 50 4 54 -3 C61 -3 71 12 74 26 Z" fill="${fur}" ${stroke}/></g>` +
    // The far hind foot shows ahead of the near one, and kicks about the same hip.
    `<g class="bunny-leg" ${joint(35.5, 57.3)}><path d="M44 80.4 H58.6 C63.6 80.4 63.6 88 58.6 88 H44 Z" fill="${far}" ${stroke}/></g>` +
    farFront +
    `<path d="M14 66 C14 46 32 36 48 40 C58 42 66 50 70 60 C74 72 68 82 58 84 H28 C18 82 14 76 14 66 Z" fill="${fur}" ${stroke}/>` +
    // The pale chest shows under the arms; a leg that stands covers it.
    (push ? `<path d="M58 56 C62 66 60 76 56 80 C66 78 72 70 70 58 Z" fill="${pale}"/>` : nearFront) +
    `<g class="bunny-leg"><path d="M22 70 C22 56 38 52 46 62 C50 68 48 76 42 80 H52 C57 80 57 88 52 88 H28 C22 88 22 78 22 70 Z" fill="${fur}" ${stroke}/></g>` +
    `<path d="M58 40 C58 28 68 22 78 24 C89 26 95 34 94 43 C93 52 84 56 74 55 C64 54 58 50 58 40 Z" fill="${fur}" ${stroke}/>` +
    `<path d="M80 45 C84 41 93 41 94 45 C93 51 86 54 80 52 Z" fill="${pale}"/>` +
    `<g class="bunny-ear"><path d="M73 27 C68 14 70 -2 77 -8 C84 -2 86 14 81 27 Z" fill="${fur}" ${stroke}/><path d="M75.5 22 C73 13 74 3 77 -2 C81 3 81.5 13 79 22 Z" fill="#f2a9b0"/></g>` +
    '<ellipse cx="82" cy="37" rx="2.6" ry="3.4" fill="#1d1512"/><circle cx="83" cy="35.8" r="1" fill="#ffffff"/>' +
    `<path d="M91.5 40 L96 41 L93 44.5 Z" fill="#e88a93" ${stroke} stroke-width="1"/><path d="M93 44.5 C92 48 89 48.5 87 47.5" fill="none" ${stroke} stroke-width="1.4"/>` +
    `<path d="M88 44 L77 42 M88 46 L77 48" stroke="${line}" stroke-width="0.9" opacity="0.7"/>` +
    // The near arm lies over the chin.
    (push ? nearFront : '') +
    `${extra}</svg>`
  );
}

/** Hops in an arc from `from` to `to`, with a squeeze at each landing. The drawing faces right. */
export function hopAlong(bunny: HTMLElement, { from, to, way, enterAt, exitAt, hops, width }: Pick<HoppingBunny, 'from' | 'to' | 'way' | 'enterAt' | 'exitAt' | 'hops' | 'width'>): void {
  const steps = hops * 4;
  animate(
    bunny,
    Array.from({ length: steps + 1 }, (_, step): Keyframe => {
      const along = step / steps;
      const air = (step % 4) / 4;
      const lift = width * 0.26 * 4 * air * (1 - air);
      const tilt = air === 0 ? 0 : (air - 0.5) * 36;
      return { transform: `translate(${lerp(from, to, along).toFixed(1)}px, ${(-lift).toFixed(1)}px) scaleX(${way}) rotate(${tilt.toFixed(0)}deg) scaleY(${air === 0 ? 0.92 : 1})` };
    }),
    enterAt,
    exitAt - enterAt,
  );
  const beat = (exitAt - enterAt) / hops;
  for (const leg of bunny.querySelectorAll('.bunny-leg')) {
    const kick = leg.classList.contains('is-front') ? -32 : 30;
    animate(leg, [{ rotate: '0deg' }, { rotate: `${kick}deg`, offset: 0.35 }, { rotate: `${-kick * 0.5}deg`, offset: 0.8 }, { rotate: '0deg' }], enterAt, beat, 'ease-in-out', hops);
  }
  // The arms of one that pushes: on the thing as it lands, down while it is in the air, and out again for the next push.
  for (const arm of bunny.querySelectorAll('.bunny-arm')) {
    const down = arm.classList.contains('is-far') ? 30 : 36;
    animate(arm, [{ rotate: '0deg' }, { rotate: `${down}deg`, offset: 0.3 }, { rotate: `${down * 0.6}deg`, offset: 0.6 }, { rotate: '-5deg', offset: 0.86 }, { rotate: '0deg' }], enterAt, beat, 'ease-in-out', hops);
  }
  for (const ear of bunny.querySelectorAll('.bunny-ear')) animate(ear, [{ rotate: '0deg' }, { rotate: '-20deg', offset: 0.4 }, { rotate: '7deg', offset: 0.9 }, { rotate: '0deg' }], enterAt, beat, 'ease-in-out', hops);
}

export function playEggs(layer: HTMLElement, plan: EggPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const { tile: index, at, fromX } of plan.hits) {
    const tile = stage.tiles[index];
    const cell = cells[index];
    if (!tile || !cell) continue;
    taken.add(cell);
    knockTile(layer, cell, tile, fromX, at, stage.table.bottom, index, 1.2, KNOCK_MS);
  }
  for (const { x, y, height, paint, pushes } of plan.cats) {
    const cat = fixedBox('egg-cat', x, y, (height * 50) / 64, height);
    cat.innerHTML = dressedCat(paint, BUNNY_EARS);
    layer.append(cat);
    const away = `translateY(${(-height * 0.5).toFixed(1)}px) scale(0.6)`;
    const end = plan.duration - 500;
    animate(cat, [{ offset: 0, opacity: 0, transform: away }, { offset: 500 / plan.duration, opacity: 1, transform: 'none' }, { offset: end / plan.duration, opacity: 1, transform: 'none' }, { offset: 1, opacity: 0, transform: away }], 0, plan.duration, 'ease-out');
    const paw = cat.querySelector('.pet-paw');
    for (const at of pushes) {
      animate(cat, [{ rotate: '0deg' }, { rotate: '-7deg', offset: 0.4 }, { rotate: '6deg', offset: 0.65 }, { rotate: '0deg' }], at - 320, 560, 'ease-in-out', 1, 'none');
      if (paw) animate(paw, [{ rotate: '0deg' }, { rotate: '-60deg', offset: 0.4 }, { rotate: '14deg', offset: 0.65 }, { rotate: '0deg' }], at - 320, 560, 'ease-in-out', 1, 'none');
    }
  }
  for (const { design, height, path, turn } of plan.eggs) {
    const egg = fixedBox('rolling-egg', 0, 0, height * EGG_ASPECT, height);
    egg.innerHTML = eggSvg(design);
    layer.append(egg);
    const start = path[0]!.at;
    const span = path.at(-1)!.at - start;
    animate(egg, path.map(({ x, y, at }) => ({ offset: clamp((at - start) / span, 0, 1), transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` })), start, span);
    // The drawing turns, not its box: `rotate` on the box would turn its way too, and the egg flew off the board.
    animate(egg.firstElementChild!, [{ rotate: '0deg' }, { rotate: `${turn.toFixed(0)}deg` }], start, span);
    animate(egg, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], start, span);
  }
  for (const bunny of plan.bunnies) {
    const { width, floor, coat, enterAt, exitAt } = bunny;
    const tall = width * BUNNY_ASPECT;
    const hopper = fixedBox('egg-bunny', 0, floor - tall / 2, width, tall);
    // It pushes the egg with both front paws.
    hopper.innerHTML = bunnySvg(coat, '', true);
    layer.append(hopper);
    hopAlong(hopper, bunny);
    animate(hopper, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], enterAt, exitAt - enterAt);
  }
  return taken;
}
