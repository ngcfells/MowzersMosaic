/**
 * Vesak: the birth, the awakening and the passing of the Buddha, kept at the full moon of May with lanterns, lamps and flowers.
 * A holiday of faith: calm, no joke in it, it greets nobody with words, and the Buddha is not drawn, by a cat or otherwise.
 *
 * - New puzzle: lotus flowers open with a light in them and lift the tiles; or cats go by with lanterns on poles.
 * - Win: a street of the eight-sided paper lanterns, which are lit one after another under the moon; or lamps before a white
 *   stupa and the bodhi tree. Under the sea jellies are the lanterns and the moon.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat } from '../../ui/pets';
import { animate, fixedBox, lightFlame, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaDrift, seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, bearing, crossingPlan, dressedCat, march, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand,
  svg, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type VesakVariant = ShuffleVariant<'vesak-lights'>;
export type VesakPlan = ScenePlan<VesakVariant>;

const LINE = '#3a2352';
const PAPER = [['#ffd76a', '#ff9a4c'], ['#ffb3c7', '#e8628c'], ['#bfe3ff', '#5a9ade'], ['#fff3d0', '#e8b84c'], ['#cdeeb4', '#6fae5c']] as const;

/** A Vesak lantern, 60 x 104: a frame of bamboo and thin paper with eight sides, small ones at its corners, and tails of paper. */
const LANTERN_WIDE = 60 / 104;
function lantern(index: number): string {
  const [pale, deep] = PAPER[index % PAPER.length]!;
  const tails = [14, 22, 30, 38, 46].map((x, tail) => `<path d="M${x} 58 q${tail % 2 ? 3 : -3} 11 0 ${22 + (tail % 2) * 6} q${tail % 2 ? -3 : 3} 8 0 12" fill="none" stroke="${tail % 2 ? pale : deep}" stroke-width="3.4" stroke-linecap="round"/>`).join('');
  return svg(
    '0 0 60 104',
    `<path d="M30 0 V10" stroke="${LINE}" stroke-width="1.4"/><g class="vesak-tails">${tails}</g><g stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"><path d="M4 34 L10 26 L16 34 L10 42 Z M44 34 L50 26 L56 34 L50 42 Z" fill="${deep}"/><path d="M20 10 H40 L52 24 V46 L40 60 H20 L8 46 V24 Z" fill="${deep}"/><path d="M30 12 L49 35 L30 58 L11 35 Z" fill="${pale}"/><path d="M30 22 L41 35 L30 48 L19 35 Z" fill="#fff8e0"/></g>`,
  );
}

/** An open lotus, 90 x 60; the light sits at (45, 24). */
const LOTUS = (() => {
  const petal = (turn: number, long: number, color: string) => `<path d="M45 52 C${45 - 9} ${52 - long * 0.5} ${45 - 6} ${52 - long * 0.86} 45 ${52 - long} C${45 + 6} ${52 - long * 0.86} ${45 + 9} ${52 - long * 0.5} 45 52 Z" fill="${color}" stroke="${LINE}" stroke-width="1.3" transform="rotate(${turn} 45 52)"/>`;
  return svg('0 0 90 60', `<path d="M10 53 C26 62 64 62 80 53 C64 47 26 47 10 53 Z" fill="#5f9a5a" stroke="${LINE}" stroke-width="1.3"/>${[-74, 74].map((turn) => petal(turn, 40, '#f3a6c4')).join('')}${[-50, 50].map((turn) => petal(turn, 42, '#f7bcd2')).join('')}${petal(0, 38, '#fbd6e3')}${[-25, 25].map((turn) => petal(turn, 36, '#fde6ee')).join('')}`);
})();

/** A cat with a lantern on a pole. The lantern is over its head. */
const POLE = `<path d="M46 60 V-46 H38" fill="none" stroke="#7a5230" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const carrier = (paint: number, index: number): string => dressedCat(paint, `${bearing(catCoat(paint), POLE)}<svg x="20" y="-46" width="34" height="58.9" viewBox="0 0 60 104">${lantern(index)}</svg>`, 'calm', 'up', BEARING);
export const PARADE_ASPECT = 118 / 190;
const paradeSvg = (paint: number): string => svg('0 0 190 118', [2, 66, 130].map((x, index) => `<g class="vesak-carrier"><svg x="${x}" y="53" width="50" height="64" viewBox="0 0 50 64" overflow="visible">${carrier(paint + index, paint + index)}</svg></g>`).join(''));

export function planVesakLights(stage: SceneStage, random: Random = Math.random, variant: VesakVariant = 'lotus-lamps'): VesakPlan {
  if (variant === 'lantern-walk') return crossingPlan(stage, random, variant, { aspect: PARADE_ASPECT, widest: 0.72, ms: 3300, every: 1550 }, ({ enterAt, exitAt }) => [0.3, 0.7].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'pluck' })), 0.5);
  return spotPlan(stage, random, variant, { count: 10, per: 7, reach: 2.6, wait: 420 }, 'candle');
}

export function playVesakLights(layer: HTMLElement, plan: VesakPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'lotus-lamps' ? 'lift' : 'follow');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2.5, 56, 140);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const box = spotBox(layer, 'vesak-lotus', x, y, wide, wide * 0.667, '<i class="vesak-shine"></i><u></u>' + LOTUS, at, 2100);
    const flame = box.querySelector('u')!;
    lightFlame(flame, at + 380, at + 2100, index);
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    march(passBox(layer, pass, 'vesak-parade', paradeSvg(plan.paint + turn * 2)), pass.enterAt, span, 440);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const STREET_MS = 8800;
export const STUPA_MS = 9000;

export interface StreetPlan {
  moon: { x: number; y: number; size: number };
  /** The far ones first: the middle of the top of each, its height, when it is lit. */
  lanterns: { x: number; top: number; height: number; at: number }[];
  cats: { x: number; height: number; at: number }[];
}

export function planStreet(view: Size, floor: number): StreetPlan {
  const room = roomUnder(floor);
  const head = floor - room;
  const lanterns: StreetPlan['lanterns'] = [];
  for (let row = 0; row < 2; row += 1) {
    const height = clamp(Math.min(room * 0.42, view.width * 0.42), 40, 210) * (row ? 1 : 0.66);
    const count = clamp(Math.floor(view.width / (height * LANTERN_WIDE * 1.45)), 2, 14);
    for (let index = 0; index < count; index += 1) {
      const share = (index + 0.5) / count;
      // The cord hangs a little lower in the middle of the street.
      lanterns.push({ x: view.width * share, top: head + room * (row ? 0.02 : 0.2) + room * 0.12 * (1 - (share * 2 - 1) ** 2), height, at: 500 + (row * count + index) * 240 });
    }
  }
  const cat = clamp(Math.min(room * 0.3, view.width * 0.22), 28, 140);
  const count = clamp(Math.floor((view.width * 0.96) / (cat * 1.1)), 3, 7);
  const size = clamp(room * 0.24, 26, 130);
  return {
    moon: { x: view.width * 0.5, y: floor - room * 0.43, size },
    lanterns,
    cats: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * cat * 1.1, height: cat, at: 300 + index * 180 })),
  };
}

function moonrise(scene: HTMLElement, x: number, y: number, size: number, ms: number): void {
  const glow = fixedBox('season-glow vesak-moonglow', x, y, size * 2.8, size * 2.8);
  const moon = fixedBox('vesak-moon', x, y, size, size);
  scene.append(glow, moon);
  for (const part of [glow, moon]) animate(part, [{ transform: `translateY(${(size * 0.7).toFixed(1)}px)` }, { transform: 'none' }], 0, ms, 'ease-out');
}

export function playStreet(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-vesak-street', STREET_MS, (scene, view, floor) => {
    const { moon, lanterns, cats } = planStreet(view, floor);
    const room = roomUnder(floor);
    moonrise(scene, moon.x, moon.y, moon.size, 6000);
    const ground = document.createElement('div');
    ground.className = 'vesak-ground';
    ground.style.top = `${(floor - room * 0.16).toFixed(1)}px`;
    scene.append(ground);
    const first = Math.floor(random() * PAPER.length);
    for (const [index, { x, top, height, at }] of lanterns.entries()) {
      const width = height * LANTERN_WIDE;
      const cord = fixedBox('vesak-cord', x, top / 2, 1.6, top);
      const glow = fixedBox('season-glow', x, top + height * 0.34, height * 1.25, height * 1.25);
      scene.append(cord, glow);
      const box = stand(scene, 'vesak-lantern', x, top + height, width, height, `<div class="season-fill">${lantern(first + index * 2)}</div>`);
      // Dark paper first, and then the light in it.
      animate(box, [{ filter: 'brightness(0.42)' }, { filter: 'brightness(1)' }], at, 1000, 'ease-out');
      animate(glow, [{ opacity: 0 }, { opacity: 0.55 }], at, 1000, 'ease-out');
      animate(box.firstElementChild!, [{ rotate: '-2.5deg' }, { rotate: '2.5deg' }, { rotate: '-2.5deg' }], 0, 2900 + (index % 4) * 240, 'ease-in-out', 4);
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height, at }] of cats.entries()) {
      const cat = stand(scene, 'vesak-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, '', 'calm')}</div>`);
      riseUp(cat, at, 900);
    }
    return [600, 1500, 2400, 3300].map((at): SoundCue => ({ at, sound: 'candle' })).concat([{ at: 4600, sound: 'pluck' }, { at: 5600, sound: 'pluck' }]);
  });
}

export interface StupaPlan {
  stupa: { x: number; foot: number; width: number; height: number };
  tree: { x: number; foot: number; height: number };
  moon: { x: number; y: number; size: number };
  lamps: { x: number; height: number; at: number }[];
  cats: { x: number; height: number; at: number }[];
}

export function planStupa(view: Size, floor: number): StupaPlan {
  const room = roomUnder(floor);
  const foot = floor - room * 0.15;
  const height = Math.min(room * 0.78, view.width * 0.72);
  const width = height * 0.9;
  const tall = Math.min(room * 0.8, view.width * 0.8);
  const x = view.width / 2 - Math.min(view.width * 0.14, height * 0.4);
  const cat = clamp(Math.min(room * 0.27, view.width * 0.2), 26, 130);
  const lamp = cat * 0.3;
  const places = clamp(Math.floor((view.width * 0.96) / (cat * 1.25)), 3, 8);
  const step = cat * 1.25;
  const start = view.width / 2 - ((places - 1) * step) / 2;
  return {
    stupa: { x, foot, width, height },
    tree: { x: Math.min(x + width * 0.5 + tall * 0.36, view.width - tall * 0.2), foot, height: tall },
    moon: { x: Math.max(size(room) * 0.6, x - width * 0.52), y: floor - room * 0.88, size: size(room) },
    cats: Array.from({ length: places }, (_, index) => ({ x: start + index * step, height: cat, at: 300 + index * 200 })),
    lamps: Array.from({ length: places + 1 }, (_, index) => ({ x: start + (index - 0.5) * step, height: lamp, at: 1400 + index * 380 })).filter((each) => each.x > lamp * 0.8 && each.x < view.width - lamp * 0.8),
  };
}
const size = (room: number): number => clamp(room * 0.2, 24, 100);

/** A white stupa, 180 x 200. */
const STUPA = svg('0 0 180 200', `<g stroke="#6a5a86" stroke-width="2.2" stroke-linejoin="round"><path d="M88 4 H92 L98 58 H82 Z" fill="#e8b84c"/><circle cx="90" cy="5" r="4" fill="#ffe9a8"/><path d="M72 58 H108 V76 H72 Z" fill="#ffffff"/><path d="M68 54 H112 V60 H68 Z" fill="#f2edf8"/><path d="M26 152 C18 96 54 76 90 76 C126 76 162 96 154 152 Z" fill="#ffffff"/><path d="M16 152 H164 V164 H16 Z M8 164 H172 V178 H8 Z M0 178 H180 V200 H0 Z" fill="#f2edf8"/></g><path d="M36 146 C32 112 50 92 74 86" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/><path d="M118 88 C138 98 146 120 144 148 H124 C132 126 130 104 118 88 Z" fill="#d9cfea" opacity="0.8"/><path d="M84 66 H96" stroke="#6a5a86" stroke-width="2"/>`);
/** The bodhi tree, 150 x 200, with its leaves like hearts. */
const BODHI = (() => {
  const leaf = (x: number, y: number, turn: number, color: string) => `<path d="M0 -8 C-5 -13 -12 -8 -9 0 C-7 6 -2 8 0 17 C2 8 7 6 9 0 C12 -8 5 -13 0 -8 Z" fill="${color}" stroke="#24452e" stroke-width="1" transform="translate(${x} ${y}) rotate(${turn})"/>`;
  const leaves = Array.from({ length: 26 }, (_, index) => {
    const [turn, far] = [index * 2.4, Math.sqrt((index + 0.5) / 26)];
    return leaf(75 + Math.cos(turn) * far * 60, 62 + Math.sin(turn) * far * 46, ((index * 47) % 60) - 30, ['#6fae5c', '#8cc46a', '#549048'][index % 3]!);
  }).join('');
  return svg('0 0 150 200', `<path d="M62 200 C68 160 64 130 54 104 L62 100 C68 112 72 116 74 122 C76 110 78 100 76 84 H84 C86 104 86 114 88 120 C92 112 98 106 104 98 L110 104 C96 126 90 156 98 200 Z" fill="#7a5a48" stroke="#2f2230" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="75" cy="62" rx="70" ry="54" fill="#3f7a4a" stroke="#24452e" stroke-width="2.2"/>${leaves}`);
})();
/** A lamp of clay, 40 x 20. */
const LAMP = svg('0 0 40 20', `<path d="M3 6 C6 20 34 20 37 6 Z" fill="#c4683c" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="20" cy="6" rx="17" ry="4" fill="#e8b46a" stroke="${LINE}" stroke-width="1.5"/>`);

export function playStupa(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-vesak-stupa', STUPA_MS, (scene, view, floor) => {
    const { stupa, tree, moon, lamps, cats } = planStupa(view, floor);
    const room = roomUnder(floor);
    moonrise(scene, moon.x, moon.y, moon.size, 6000);
    const ground = document.createElement('div');
    ground.className = 'vesak-ground';
    ground.style.top = `${(floor - room * 0.19).toFixed(1)}px`;
    scene.append(ground);
    const leaves = stand(scene, 'vesak-tree', tree.x, tree.foot, tree.height * 0.75, tree.height, BODHI);
    animate(leaves, [{ rotate: '-0.8deg' }, { rotate: '0.8deg' }, { rotate: '-0.8deg' }], 0, 3600, 'ease-in-out', 3);
    stand(scene, 'vesak-stupa', stupa.x, stupa.foot, stupa.width, stupa.height, STUPA);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height, at }] of cats.entries()) riseUp(stand(scene, 'vesak-cat', x, floor, height * SITTING, height, dressedCat(paint + index, '', 'calm')), at, 900);
    for (const [index, { x, height, at }] of lamps.entries()) {
      const glow = fixedBox('season-glow', x, floor - height * 1.4, height * 5, height * 5);
      scene.append(glow);
      animate(glow, [{ opacity: 0 }, { opacity: 0.6 }], at, 1000);
      stand(scene, 'vesak-lamp', x, floor, height * 2, height, LAMP);
      const flame = fixedBox('season-flame', x, floor - height * 1.35, height * 0.72, height * 1.2);
      scene.append(flame);
      lightFlame(flame, at, STUPA_MS, index);
    }
    return lamps.slice(0, 6).map(({ at }): SoundCue => ({ at, sound: 'candle' })).concat([{ at: 5200, sound: 'pluck' }, { at: 6200, sound: 'pluck' }]);
  });
}

/* ---------- Under the sea ---------- */

export function playVesakSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    props: [seaGrowth('rose-anemone', 0.1, 0.5, 0), seaGrowth('sea-lily', 0.3, 0.46, 1, 'filter:hue-rotate(-30deg) brightness(1.15)'), seaGrowth('sea-lily', 0.7, 0.46, 2, 'filter:hue-rotate(-30deg) brightness(1.15)'), seaGrowth('rose-anemone', 0.9, 0.5, 3)],
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, [
        { name: 'jelly-moon', at: 0.5, up: 0.7, height: 0.26, light: '255 244 214', round: true },
        { name: 'jelly-lantern', at: 0.2, up: 0.64, height: 0.22, light: '255 206 110' },
        { name: 'jelly-lantern', at: 0.8, up: 0.64, height: 0.22, light: '255 206 110', style: 'filter:hue-rotate(20deg) brightness(1.15);' },
      ]);
      // Lotus jellies, as lotus flowers are laid before a stupa.
      seaDrift(scene, view, floor, room, random, [{ name: 'jelly-blossom', pulse: 2700 }], { count: 5, size: [0.07, 0.11], band: [0.46, 0.62], light: '255 214 230' });
    },
    sounds: [1500, 2900, 4300].map((at) => ({ at, sound: 'candle' as const })),
  }, random);
}
