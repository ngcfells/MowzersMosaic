/**
 * Earth Day (April 22): the one home we all have.
 *
 * - New puzzle: seedlings come up through the board and lift the tiles; or cats ride by on bicycles.
 * - Win: cats plant a bare hill, and it comes into leaf; or the Earth itself turns among the stars with everybody on it. Under
 *   the sea a bare reef grows back.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catHold, sitShoulder } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type GrowingVariant = ShuffleVariant<'growing'>;
export type GrowingPlan = ScenePlan<GrowingVariant>;

const GREETING = 'Happy Earth Day!';
const WORDS_LINE = 'Take good care of our home';
const LINE = '#17342c';

/** Two leaves on a stem, its foot at (0, 0), 44 x 40. */
const SPROUT = `<path d="M0 0 C-2 -10 2 -16 0 -24" fill="none" stroke="#3f7a3a" stroke-width="3.4" stroke-linecap="round"/><path d="M0 -20 C-6 -36 -20 -36 -22 -30 C-20 -20 -8 -16 0 -20 Z M0 -22 C4 -40 20 -40 22 -33 C20 -22 8 -18 0 -22 Z" fill="#7cc254" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-3 -21 L-15 -29 M3 -23 L15 -32" stroke="#4f9440" stroke-width="1.2" stroke-linecap="round"/>`;
const seedling = svg('0 0 60 66', `<path d="M8 62 C10 50 50 50 52 62 Z" fill="#7a5236" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/><g class="earth-sprout"><g transform="translate(30 54) scale(1.2)">${SPROUT}</g></g>`);
/** A small tree in a pot, its foot at (0, 0). */
const POTTED = `<path d="M-8 -11 H8 L6 0 H-6 Z" fill="#c46a3c" stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"/><g transform="translate(0 -10) scale(0.62)">${SPROUT}</g>`;

/** A cat on a bicycle with a seedling in its basket, to our right: 124 x 96. */
export const BICYCLE_ASPECT = 96 / 124;
function bicycleSvg(paint: number): string {
  const coat = catCoat(paint);
  const wheel = (x: number) => `<g class="earth-wheel" style="transform-origin:${x}px 76px"><circle cx="${x}" cy="76" r="17" fill="none" stroke="#22303a" stroke-width="3.6"/><path d="M${x - 16} 76 H${x + 16} M${x} 60 V92 M${x - 11} 65 L${x + 11} 87 M${x + 11} 65 L${x - 11} 87" stroke="#9fb0ba" stroke-width="1"/><circle cx="${x}" cy="76" r="2.6" fill="#22303a"/></g>`;
  return svg(
    '0 0 124 96',
    `${wheel(26)}${wheel(94)}<path d="M26 76 L42 56 H82 L56 76 Z M56 76 L40 50 M94 76 L82 42" fill="none" stroke="#d6503c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M32 50 H48" stroke="#22303a" stroke-width="5" stroke-linecap="round"/><path d="M82 42 H72" stroke="#22303a" stroke-width="3.6" stroke-linecap="round"/>` +
      `<svg x="16" y="-3" width="44" height="56.3" viewBox="0 0 50 64" overflow="visible">${dressedCat(paint, catArm(coat, sitShoulder(-1), [54, 47], { elbow: [34, 48] }) + catArm(coat, sitShoulder(1), [62, 49], { elbow: [48, 46] }), 'happy', 'up', BEARING)}</svg>` +
      `<g transform="translate(102 45) scale(0.7)">${SPROUT}</g><path d="M90 42 H114 L110 58 H94 Z" fill="#d9a75c" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/><path d="M92 48 H112 M93 53 H111" stroke="#8f6428" stroke-width="1.3"/>`,
  );
}

const SPROUT_MS = 420;

export function planGrowing(stage: SceneStage, random: Random = Math.random, variant: GrowingVariant = 'seedlings'): GrowingPlan {
  if (variant === 'bicycles') return crossingPlan(stage, random, variant, { aspect: BICYCLE_ASPECT, widest: 0.46, ms: 2700, every: 1750 }, ({ enterAt, exitAt }) => [0.3, 0.45].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'jingle' })), 0.5);
  return spotPlan(stage, random, variant, { count: 12, per: 6, reach: 2.4, wait: SPROUT_MS }, 'pluck');
}

export function playGrowing(layer: HTMLElement, plan: GrowingPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'seedlings' ? 'lift' : 'follow');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2, 42, 112);
  for (const { x, y, at } of plan.spots) {
    const box = spotBox(layer, 'earth-seedling', x, y, wide, wide * 1.1, seedling, at, 1900);
    animate(box.querySelector('.earth-sprout')!, [{ transform: 'scale(0.3, 0)' }, { transform: 'scale(0.95, 1.16)', offset: 0.7 }, { transform: 'none' }], at + 120, SPROUT_MS + 220, 'ease-out');
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'earth-bicycle', bicycleSvg(plan.paint + turn));
    for (const wheel of box.querySelectorAll('.earth-wheel')) animate(wheel, [{ rotate: '0deg' }, { rotate: '360deg' }], pass.enterAt, 800, 'linear', Math.ceil(span / 800));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const PLANTING_MS = 9000;
export const TURNING_MS = 9400;

/** A round tree, 60 x 90. */
const tree = (index: number): string => {
  const [light, dark] = [['#7cc254', '#4f9440'], ['#5fae6a', '#3a7f4c'], ['#a5cf58', '#6d9c34']][index % 3]!;
  return svg('0 0 60 90', `<path d="M26 90 L27 52 H33 L34 90 Z M30 66 L42 54" fill="#8a5a34" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/><path d="M30 4 C44 2 52 12 50 22 C60 28 58 46 46 48 C40 58 20 58 14 48 C2 46 0 28 10 22 C8 12 16 2 30 4 Z" fill="${light}" stroke="${LINE}" stroke-width="2"/><path d="M16 42 C26 50 40 48 46 38 M18 22 C22 16 28 16 32 20" fill="none" stroke="${dark}" stroke-width="2.6" stroke-linecap="round"/>`);
};
/** A mill that makes power from the wind, 60 x 120: its hub is at (30, 36). */
const TURBINE = svg('0 0 60 120', `<path d="M28 120 L29 36 H31 L32 120 Z" fill="#f4f8fa" stroke="${LINE}" stroke-width="1.4"/><g class="earth-blades" style="transform-origin:30px 36px">${[0, 120, 240].map((turn) => `<path d="M30 36 C26 26 28 12 30 4 C33 14 33 26 30 36 Z" fill="#ffffff" stroke="${LINE}" stroke-width="1.2" transform="rotate(${turn} 30 36)"/>`).join('')}</g><circle cx="30" cy="36" r="3" fill="#d6503c" stroke="${LINE}" stroke-width="1"/>`);

const spin = (root: ParentNode, ms: number): void => {
  for (const [index, blades] of [...root.querySelectorAll('.earth-blades')].entries()) animate(blades, [{ rotate: '0deg' }, { rotate: '360deg' }], 0, 3600 + index * 350, 'linear', Math.ceil(ms / 3600));
};

export interface PlantingPlan {
  cats: { x: number; height: number; at: number }[];
  /** The far ones first. */
  trees: { x: number; foot: number; height: number; at: number }[];
  mills: { x: number; foot: number; height: number }[];
}

export function planPlanting(view: Size, floor: number): PlantingPlan {
  const room = roomUnder(floor);
  const cat = clamp(Math.min(room * 0.36, view.width * 0.24), 28, 160);
  const count = clamp(Math.floor((view.width * 0.98) / (cat * 1.15)), 3, 8);
  const step = (view.width * 0.98) / count;
  const trees: PlantingPlan['trees'] = [];
  for (const [row, share] of [0.36, 0.24].entries()) {
    const tall = clamp(room * 0.4, 30, 190) * lerp(0.7, 1, row);
    const many = clamp(Math.round(view.width / (tall * 0.72)), 3, 14);
    for (let index = 0; index < many; index += 1) trees.push({ x: (view.width * (index + (row ? 0.5 : 0.95))) / (many + (row ? 0 : 0.9)), foot: floor - room * share, height: tall * (index % 2 ? 0.86 : 1), at: 1500 + row * 700 + ((index * 5) % many) * 230 });
  }
  return {
    cats: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * step, height: cat, at: 250 + index * 140 })),
    trees,
    mills: [0.14, 0.86].map((share) => ({ x: view.width * share, foot: floor - room * 0.36, height: room * 0.58 })),
  };
}

/** One of three: a potted tree in both paws, a watering can, or a spade. */
function planter(paint: number, index: number): string {
  const coat = catCoat(paint);
  if (index % 3 === 0) return dressedCat(paint, catHold(coat, `<g transform="translate(25 56) scale(1.15)">${POTTED}</g>`, [[1, [33, 50]], [-1, [17, 50]]]), 'happy', 'up', BEARING);
  const thing =
    index % 3 === 1
      ? `<g stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"><path d="M38 38 H54 V54 H38 Z" fill="#5aa9d6"/><path d="M54 48 L64 40 L67 44 L54 53" fill="#5aa9d6"/><path d="M40 38 C40 29 52 29 52 38" fill="none" stroke-width="2.4"/></g>`
      : `<path d="M46 22 V48" stroke="#a8743c" stroke-width="3" stroke-linecap="round"/><path d="M41 22 H51" stroke="#a8743c" stroke-width="3.4" stroke-linecap="round"/><path d="M40 46 H52 V56 C50 62 42 62 40 56 Z" fill="#aab8c0" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/>`;
  return dressedCat(paint, catArm(coat, sitShoulder(-1), [3.4, 15], { elbow: [6, 29] }) + catHold(coat, thing, [[1, [46, index % 3 === 1 ? 32 : 36]]]), 'happy', 'up', BEARING);
}

export function playPlanting(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-earth-hill', PLANTING_MS, (scene, view, floor) => {
    const plan = planPlanting(view, floor);
    const room = roomUnder(floor);
    for (const { x, foot, height } of plan.mills) stand(scene, 'earth-mill', x, foot, height / 2, height, TURBINE);
    spin(scene, PLANTING_MS);
    for (const [name, share] of [['is-far', 0.38], ['is-near', 0.26]] as const) {
      const hill = document.createElement('div');
      hill.className = `earth-ground ${name}`;
      hill.style.top = `${(floor - room * share).toFixed(1)}px`;
      hill.innerHTML = '<i></i>';
      scene.append(hill);
      // Bare earth at first, and then the grass is over it.
      animate(hill.firstElementChild!, [{ opacity: 0 }, { opacity: 1 }], 1700, 3200);
      for (const { x, foot, height, at } of plan.trees.filter((each) => (Math.abs(floor - each.foot - room * 0.36) < 1) === (name === 'is-far'))) {
        const box = stand(scene, 'earth-tree', x, foot, (height * 60) / 90, height, tree(Math.round(x)));
        animate(box, [{ transform: 'scale(0)' }, { transform: 'scale(0.96, 1.1)', offset: 0.75 }, { transform: 'none' }], at, 1300, 'ease-out');
        animate(box, [{ rotate: '-1.2deg' }, { rotate: '1.2deg' }, { rotate: '-1.2deg' }], 0, 2900, 'ease-in-out', 4);
      }
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height, at }] of plan.cats.entries()) {
      const cat = stand(scene, 'earth-cat', x, floor, height * SITTING, height, `<div class="season-fill">${planter(paint + index, index)}</div>`);
      riseUp(cat, at, 600);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `translateY(-5%) rotate(${index % 2 ? 2 : -2}deg)` }, { transform: 'none' }], 1500 + index * 110, 800, 'ease-in-out', 8);
    }
    showWords(scene, WORDS_Y, GREETING, WORDS_LINE, 3000, PLANTING_MS - 200, 'is-earth');
    return [1500, 2000, 2500, 3000, 3500].map((at): SoundCue => ({ at, sound: 'pluck' })).concat([{ at: 4300, sound: 'cheep' }, { at: 5600, sound: 'cheep' }]);
  });
}

export interface TurningPlan {
  x: number;
  y: number;
  /** From the middle to the tops of those who stand on it, to the ground, and how tall they are. */
  half: number;
  radius: number;
  tall: number;
}

export function planTurning(view: Size, floor: number): TurningPlan {
  const room = roomUnder(floor);
  const half = Math.min(room / 2, view.width / 2) * 0.98;
  const tall = half * 0.4;
  return { x: view.width / 2, y: floor - room / 2, half, radius: half - tall * 0.95, tall };
}

const LAND = ['M-20 -40 C-6 -48 10 -44 8 -34 C4 -28 -4 -30 -6 -22 C-10 -14 -20 -16 -26 -22 C-34 -28 -30 -36 -20 -40 Z', 'M-14 -8 C-4 -12 6 -4 4 6 C2 18 -6 30 -12 28 C-18 22 -14 12 -20 4 C-22 -2 -20 -6 -14 -8 Z', 'M22 -22 C32 -30 44 -20 42 -8 C44 4 38 18 30 20 C24 16 28 6 20 2 C12 -4 14 -16 22 -22 Z', 'M14 34 C22 30 28 34 24 40 C16 46 8 44 14 34 Z', 'M-42 4 C-36 2 -32 10 -36 16 C-42 18 -46 8 -42 4 Z'];
const WORLD = svg('-50 -50 100 100', `<circle r="49" fill="#3f8fd0" stroke="${LINE}" stroke-width="1.6"/><g fill="#6fbf5a" stroke="#3a7f4c" stroke-width="1.2" stroke-linejoin="round">${LAND.map((path) => `<path d="${path}"/>`).join('')}</g><g fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity="0.75"><path d="M-36 -8 q8 -5 16 0 M4 -30 q8 -4 14 1 M2 24 q9 -5 18 0 M-30 30 q6 -4 13 0"/></g>`);

export function playTurning(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-earth-space', TURNING_MS, (scene, view, floor) => {
    const { x, y, half, radius, tall } = planTurning(view, floor);
    for (let index = 0; index < 40; index += 1) {
      const size = 2 + (index % 3);
      const star = fixedBox('earth-star', view.width * ((index * 0.618) % 1), floor * ((index * 0.37) % 1), size, size);
      scene.append(star);
      animate(star, [{ opacity: 0.3 }, { opacity: 1 }, { opacity: 0.3 }], 0, 2100 + (index % 5) * 300, 'ease-in-out', 5);
    }
    const air = fixedBox('earth-air', x, y, radius * 2.7, radius * 2.7);
    scene.append(air);
    const paint = Math.floor(random() * CAT_FACES.length);
    const globe = fixedBox('season-prop earth-globe', x, y, half * 2, half * 2);
    const count = 10;
    const riders = Array.from({ length: count }, (_, index) => {
      const [wide, html] = index % 2 === 0 ? [SITTING, dressedCat(paint + index / 2, '', 'happy')] : index % 4 === 1 ? [60 / 90, tree(index)] : [0.5, TURBINE];
      const width = tall * wide;
      return `<div class="earth-rider" style="left:${(half - width / 2).toFixed(1)}px;width:${width.toFixed(1)}px;height:${half.toFixed(1)}px;transform:rotate(${(index * 360) / count}deg)"><div style="height:${tall.toFixed(1)}px">${html}</div></div>`;
    }).join('');
    globe.innerHTML = `${riders}<div class="earth-world" style="inset:${(half - radius).toFixed(1)}px">${WORLD}</div>`;
    scene.append(globe);
    animate(globe, [{ scale: '0.2', opacity: 0 }, { scale: '1.03', opacity: 1, offset: 0.8 }, { scale: '1', opacity: 1 }], 150, 1200, 'ease-out');
    animate(globe, [{ rotate: '-40deg' }, { rotate: '150deg' }], 0, TURNING_MS);
    spin(globe, TURNING_MS);
    showWords(scene, WORDS_Y, GREETING, WORDS_LINE, 2400, TURNING_MS - 200, 'is-earth');
    return [{ at: 200, sound: 'whoosh' }, { at: 1300, sound: 'pluck' }, { at: 2500, sound: 'jingle' }, { at: 4200, sound: 'pluck' }];
  });
}

/* ---------- Under the sea ---------- */

export function playEarthSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    line: 'The sea is our home too',
    words: 'is-earth',
    // A reef that grows back, one kind after another.
    props: [seaGrowth('sponge-tulip', 0.08, 0.5, 0), seaGrowth('table-coral', 0.24, 0.3, 1), seaGrowth('anemone-tube-tall', 0.38, 0.44, 2), seaGrowth('sea-lily', 0.62, 0.5, 3, 'filter:hue-rotate(60deg)'), seaGrowth('table-coral', 0.77, 0.3, 4, 'filter:hue-rotate(-50deg)'), seaGrowth('rose-anemone', 0.92, 0.5, 5)],
    sounds: [700, 1100, 1500, 1900].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}
