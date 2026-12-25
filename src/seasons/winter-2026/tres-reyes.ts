/**
 * Día de los Tres Reyes, January 6. A holiday of faith: calm, no joke, and nobody is greeted with words.
 *
 * - New puzzle: three cats in crowns ride by on camels, as in the parades of the evening before; or guiding stars rise.
 * - Win: the road under the star, to the town it stands over; or shoes with hay for the camels at the window, and in the
 *   morning a present in each. Under the sea a star jelly shows the way.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat, catHold } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaDrift, seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, crossingPlan, dressedCat, openScene, passBox, playHits, playUnderSea, roomUnder, spotBox, spotPlan, stand, svg, swing,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type StarRoadVariant = ShuffleVariant<'star-road'>;
export type StarRoadPlan = ScenePlan<StarRoadVariant>;

const LINE = '#2c1a38';
const GOLD = '#f3c443';

/* ---------- The three, their gifts and their camels ---------- */

/** Cloak, its lining, saddle cloth. */
const ROBES = [['#7a3fa0', '#e6d4f4', '#c8364a'], ['#1f7f6a', '#d2efe2', '#7a3fa0'], ['#c23a48', '#f9d9c8', '#2b6fb0']] as const;
const CROWNS = [
  'M13 11 L11 -1 L18 5 L25 -5 L32 5 L39 -1 L37 11 Z',
  'M14 11 L12 1 L19 6 L20 -3 L25 4 L30 -3 L31 6 L38 1 L36 11 Z',
  'M13 11 L12 0 L17 4 L21 -2 L25 3 L29 -2 L33 4 L38 0 L37 11 Z',
] as const;
/** Gold, frankincense and myrrh: a small chest, a censer, a jar. About (25, 47). */
const GIFTS = [
  `<path d="M17 45 C17 39 33 39 33 45 V53 H17 Z" fill="${GOLD}" stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"/><path d="M17 46 H33" stroke="${LINE}" stroke-width="1.1"/><circle cx="25" cy="47.4" r="1.5" fill="${LINE}"/>`,
  `<path d="M18 46 H32 C32 52 28 53.6 25 53.6 C22 53.6 18 52 18 46 Z" fill="#d9dfe8" stroke="${LINE}" stroke-width="1.3"/><path d="M19 45 C20 40 30 40 31 45 Z" fill="#b8c2d0" stroke="${LINE}" stroke-width="1.3"/><path d="M25 40 C22 37 28 35 25 32" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>`,
  `<path d="M21 42 H29 V44 C34 46 33 54 29 54 H21 C17 54 16 46 21 44 Z" fill="#4a86c4" stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"/><path d="M19 48 H31" stroke="${GOLD}" stroke-width="1.8"/>`,
] as const;

/** One of the three: crown, cloak with a gold hem, and the gift in both paws. */
function king(paint: number, index: number): string {
  const [cloak, lining] = ROBES[index % 3]!;
  const robe =
    `<path d="M15 32 C6 40 2 52 2 61 C14 64 36 64 48 61 C48 52 44 40 35 32 C29 36 21 36 15 32 Z" fill="${cloak}" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M22 35 L18 62 H32 L28 35 Z" fill="${lining}"/><path d="M3 58.4 C14 61.6 36 61.6 47 58.4" fill="none" stroke="${GOLD}" stroke-width="2"/>` +
    `<path d="M15 33 C21 38 29 38 35 33" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>`;
  const gift = catHold(catCoat(paint), GIFTS[index % 3]!, [[-1, [18, 50]], [1, [32, 50]]], { sleeve: { fill: cloak, line: LINE } });
  const crown = `<path d="${CROWNS[index % 3]}" fill="${GOLD}" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/><path d="M15 8 H35" stroke="#fff3c0" stroke-width="1.2"/><circle cx="25" cy="7" r="1.7" fill="${cloak}"/>`;
  return dressedCat(paint, robe + gift + crown, 'calm', 'up', BEARING);
}

const CAMELS = [['#d9a766', '#b98546', '#5c3a1c'], ['#c99258', '#a8743c', '#53331a'], ['#e3bb82', '#c0935a', '#60401f']] as const;
/** A camel that walks to our right with one of the three on its back, 134 x 136. */
export const CAMEL_ASPECT = 136 / 134;
const camel = (paint: number, index: number): string => {
  const [fur, dark, line] = CAMELS[index % 3]!;
  const leg = (x: number, fill: string) =>
    `<g class="pet-leg camel-leg"><path d="M${x} 90 V126" stroke="${line}" stroke-width="10.4" stroke-linecap="round"/><path d="M${x} 90 V126" stroke="${fill}" stroke-width="7.2" stroke-linecap="round"/><ellipse cx="${x + 2}" cy="129" rx="7" ry="3.8" fill="${dark}" stroke="${line}" stroke-width="1.6"/></g>`;
  const [, , cloth] = ROBES[index % 3]!;
  const tassels = [36, 46, 56, 66, 76].map((x) => `<path d="M${x} 87 V94" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
  return svg(
    '0 0 134 136',
    `<path d="M16 76 C8 82 8 92 9 100" fill="none" stroke="${line}" stroke-width="4" stroke-linecap="round"/><path d="M9 98 V106" stroke="${line}" stroke-width="6" stroke-linecap="round"/>` +
      leg(34, dark) + leg(24, fur) + leg(92, dark) + leg(82, fur) +
      `<path d="M14 80 C14 68 28 66 38 62 C46 46 66 46 74 62 C82 66 90 68 94 72 C102 74 105 64 105 52 C105 42 107 35 116 33 C127 31 133 38 131 45 C129 50 121 50 116 50 C116 68 114 88 98 95 C80 102 32 102 18 93 C14 90 13 86 14 80 Z" fill="${fur}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M108 36 L104 29 L112 32 Z" fill="${dark}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/><path d="M116 39 q2.4 2 5 0" fill="none" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/><path d="M128 40 v0.6" stroke="${line}" stroke-width="2.2" stroke-linecap="round"/><path d="M121 46.4 C125 47.4 128 47 130 45.6" fill="none" stroke="${line}" stroke-width="1.4"/>` +
      `<path d="M107 44 L117 50 M106 55 C110 58 113 58 116 56" fill="none" stroke="${cloth}" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M35 62 C44 46 68 46 77 62 L81 86 C66 92 46 92 31 86 Z" fill="${cloth}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/><path d="M32.4 80 C46 86 66 86 79.6 80" fill="none" stroke="${GOLD}" stroke-width="2.6"/>${tassels}` +
      `<svg x="34" y="7" width="44" height="56.3" viewBox="0 0 50 64" overflow="visible">${king(paint, index)}</svg>`,
  );
};

/** The guiding star, 100 x 100: eight points, the lowest one long. */
const STAR = svg(
  '0 0 100 100',
  `<path d="M50 2 L55 32 L72 20 L62 38 L92 42 L63 48 L73 64 L56 55 L50 99 L44 55 L27 64 L37 48 L8 42 L38 38 L28 20 L45 32 Z" fill="#ffe27a" stroke="#a8730f" stroke-width="2.4" stroke-linejoin="round"/><path d="M50 16 L53 37 L74 42 L53 46 L50 72 L47 46 L26 42 L47 37 Z" fill="#fffbe6"/>`,
);

/* ---------- The new puzzle ---------- */

export function planStarRoad(stage: SceneStage, random: Random = Math.random, variant: StarRoadVariant = 'camels'): StarRoadPlan {
  if (variant === 'guiding-stars') return spotPlan(stage, random, variant, { count: 10, per: 7, reach: 2.6, wait: 420 }, 'candle');
  return crossingPlan(stage, random, variant, { aspect: CAMEL_ASPECT, widest: 0.62, ms: 3400, every: 1500 }, ({ enterAt, exitAt }) => [0.25, 0.5, 0.75].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'jingle' })), 0.5);
}

export function playStarRoad(layer: HTMLElement, plan: StarRoadPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'camels' ? 'follow' : 'lift');
  const size = clamp((stage.tiles[0]?.size ?? 30) * 2.5, 56, 140);
  for (const { x, y, at } of plan.spots) {
    const star = spotBox(layer, 'tres-star', x, y, size, size, STAR, at, 2000);
    animate(star.firstElementChild!, [{ transform: 'translateY(16%)' }, { transform: 'translateY(-16%)' }], at, 2000, 'ease-in-out');
  }
  for (const [index, pass] of plan.passes.entries()) {
    const box = passBox(layer, pass, 'tres-camel', camel(plan.paint + index, index), 5, 0.012);
    swing(box.querySelectorAll('.camel-leg'), pass.enterAt, pass.exitAt - pass.enterAt, 860, 11);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const ROAD_MS = 9000;
export const SHOES_MS = 9000;
/** They are there, and so is the star. */
export const THERE_AT = 6600;

export interface RoadPlan {
  camels: { x: number; width: number; height: number }[];
  /** Where the star stands at last, and how far it comes. */
  star: { x: number; y: number; size: number; from: number };
  town: { x: number; foot: number; width: number; height: number };
  lights: { x: number; y: number; size: number }[];
}

export function planRoad(view: Size, floor: number, random: Random): RoadPlan {
  const room = roomUnder(floor);
  const width = Math.min((room * 0.56) / CAMEL_ASPECT, view.width * 0.31, 260);
  const middle = Math.max(width * 1.54, view.width * 0.42);
  const town = { x: 0, foot: floor - room * 0.2, width: Math.min(view.width * 0.44, room * 0.95), height: 0 };
  town.height = town.width * 0.4;
  town.x = view.width - town.width / 2;
  const size = clamp(Math.min(room * 0.3, view.width * 0.26), 30, 170);
  return {
    camels: [-1, 0, 1].map((place) => ({ x: middle + place * width * 1.02, width, height: width * CAMEL_ASPECT })),
    star: { x: town.x, y: floor - room + size / 2, size, from: Math.max(size / 2, view.width * 0.14) },
    town,
    lights: Array.from({ length: clamp(Math.round(view.width / 26), 14, 46) }, () => ({ x: random() * view.width, y: lerp(floor - room, floor - room * 0.5, random()), size: 2 + random() * 2.6 })),
  };
}

/** Low white houses with domes and lit doors, and palms, 240 x 96. */
const TOWN = (() => {
  const house = (x: number, top: number, wide: number, dome = false) =>
    `${dome ? `<path d="M${x + 3} ${top} C${x + 3} ${top - wide * 0.62} ${x + wide - 3} ${top - wide * 0.62} ${x + wide - 3} ${top} Z" fill="#c9b6d8" stroke="#3a2a58" stroke-width="1.8"/>` : ''}<path d="M${x} ${top} H${x + wide} V96 H${x} Z" fill="#a994c4" stroke="#3a2a58" stroke-width="1.8"/><path d="M${x + wide * 0.38} 96 V${96 - 17} Q${x + wide * 0.5} ${96 - 26} ${x + wide * 0.62} ${96 - 17} V96 Z" fill="#ffd98a"/><path d="M${x + wide * 0.18} ${top + 9} h6 v7 h-6 Z M${x + wide * 0.68} ${top + 9} h6 v7 h-6 Z" fill="#ffe9b0"/>`;
  const palm = (x: number, top: number) => `<path d="M${x} 96 C${x + 4} 78 ${x + 2} 66 ${x} ${top}" fill="none" stroke="#3a2a58" stroke-width="4"/>${[[-20, 6], [-14, -9], [2, -14], [16, -8], [20, 7]].map(([dx, dy]) => `<path d="M${x} ${top} Q${x + dx! * 0.6} ${top + dy! - 7} ${x + dx!} ${top + dy! + 4}" fill="none" stroke="#35506a" stroke-width="4.4" stroke-linecap="round"/>`).join('')}`;
  return svg('0 0 240 96', `${palm(16, 42)}${house(150, 48, 44)}${house(34, 56, 40)}${house(66, 42, 48, true)}${house(108, 58, 44)}${house(186, 54, 42, true)}${palm(232, 46)}`);
})();

export function playRoad(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-tres-road', ROAD_MS, (scene, view, floor) => {
    const { camels, star, town, lights } = planRoad(view, floor, random);
    const room = roomUnder(floor);
    for (const [index, { x, y, size }] of lights.entries()) {
      const light = fixedBox('tres-light', x, y, size, size);
      scene.append(light);
      animate(light, [{ opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }], (index % 7) * 260, 2600 + (index % 5) * 300, 'ease-in-out', 5);
    }
    const sand = (className: string, height: number, path: string) => {
      const dune = fixedBox(`season-fill-wide ${className}`, view.width / 2, floor - height / 2 + 1, view.width, height);
      dune.innerHTML = `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;
      scene.append(dune);
    };
    sand('tres-dune is-far', room * 0.34, 'M0 60 C60 10 130 14 190 48 C250 76 320 34 400 26 V100 H0 Z');
    // Its glow and its long point come over the town at last.
    const glow = fixedBox('season-glow', star.x, star.y, star.size * 2.6, star.size * 2.6);
    const guide = fixedBox('season-prop tres-star', star.x, star.y, star.size, star.size);
    guide.innerHTML = STAR;
    scene.append(glow, guide);
    const come = [{ transform: `translate(${(star.from - star.x).toFixed(1)}px, ${(room * 0.12).toFixed(1)}px)` }, { transform: `translate(${((star.from - star.x) * 0.45).toFixed(1)}px, ${(-room * 0.005).toFixed(1)}px)`, offset: 0.55 }, { transform: 'none' }];
    for (const part of [glow, guide]) animate(part, come, 200, THERE_AT - 200, 'ease-in-out');
    animate(glow, [{ opacity: 0.5 }, { opacity: 1 }, { opacity: 0.5 }], 0, 2400, 'ease-in-out', 6);
    animate(guide.firstElementChild!, [{ scale: '0.94' }, { scale: '1.06' }, { scale: '0.94' }], 0, 2400, 'ease-in-out', 6);
    stand(scene, 'tres-town', town.x, town.foot, town.width, town.height, TOWN);
    sand('tres-dune is-near', room * 0.27, 'M0 34 C80 6 150 40 230 34 C300 28 350 8 400 22 V100 H0 Z');
    const paint = Math.floor(random() * CAT_FACES.length);
    const away = camels[2]!.x + camels[2]!.width;
    for (const [index, { x, width, height }] of camels.entries()) {
      const box = stand(scene, 'tres-camel', x, floor - room * 0.025, width, height, camel(paint + index, 2 - index));
      animate(box, Array.from({ length: 17 }, (_, step) => ({ transform: `translate(${(-away * (1 - step / 16)).toFixed(1)}px, ${(step % 2 ? -height * 0.016 : 0).toFixed(1)}px)` })), 200, THERE_AT - 200);
      swing(box.querySelectorAll('.camel-leg'), 200, THERE_AT - 700, 1160, 11);
    }
    return [900, 2200, 3500, 4800, 6100].map((at): SoundCue => ({ at, sound: 'jingle' })).concat([{ at: THERE_AT, sound: 'candle' }]);
  });
}

export interface ShoesPlan {
  window: { x: number; y: number; width: number; height: number };
  shoes: { x: number; width: number; height: number; at: number }[];
  cats: { x: number; height: number }[];
}

export function planShoes(view: Size, floor: number): ShoesPlan {
  const room = roomUnder(floor);
  const cat = clamp(Math.min(room * 0.42, view.width * 0.23), 30, 190);
  const width = clamp(Math.min(room * 0.27, view.width * 0.165), 24, 130);
  const height = Math.min(room * 0.56, view.width * 0.5);
  const between = Math.min(view.width - cat * SITTING * 2, room * 2.1);
  const count = clamp(Math.floor(between / (width * 1.12)), 3, 6);
  const step = Math.min(between / count, width * 1.35);
  const side = (count * step) / 2 + (cat * SITTING) / 2;
  return {
    window: { x: view.width / 2, y: floor - room + height / 2, width: Math.min(height * 1.5, view.width * 0.8), height },
    shoes: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * step, width, height: width * 0.8, at: 4200 + index * 480 })),
    cats: [-1, 1].map((way) => ({ x: view.width / 2 + way * side, height: cat })),
  };
}

const SHOES = ['#8a5230', '#c23a48', '#2f6f9e', '#4b7a44', '#7a4a90', '#c87f2a'] as const;
/** A child's shoe with hay in it, 100 x 80. */
const shoe = (index: number): string => {
  const color = SHOES[index % SHOES.length]!;
  const hay = Array.from({ length: 9 }, (_, straw) => `<path d="M${16 + straw * 3.6} 34 L${(6 + straw * 6.4).toFixed(1)} ${12 + ((straw * 7) % 11)}" stroke="${straw % 2 ? '#e8c65a' : '#c99a30'}" stroke-width="3" stroke-linecap="round"/>`).join('');
  return svg('0 0 100 80', `${hay}<path d="M10 32 C22 38 38 38 50 32 C54 46 66 48 80 50 C94 52 97 62 95 72 H8 C6 58 7 44 10 32 Z" fill="${color}" stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"/><path d="M6 70 H96 V77 H6 Z" fill="#4a2c1c" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/><path d="M50 40 L62 46 M46 48 L58 53" stroke="#fff6e0" stroke-width="3" stroke-linecap="round"/>`);
};
const WRAPS = [['#d8374a', GOLD], ['#2f7fbf', '#ffffff'], ['#3f9a62', GOLD], ['#8e4fb0', '#ffe9a8']] as const;
const present = (index: number): string => {
  const [paper, ribbon] = WRAPS[index % WRAPS.length]!;
  return svg('0 0 60 60', `<path d="M6 20 H54 V58 H6 Z" fill="${paper}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/><path d="M30 20 V58 M6 36 H54" stroke="${ribbon}" stroke-width="6"/><path d="M30 20 C16 2 6 14 30 20 C54 14 44 2 30 20 Z" fill="${ribbon}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>`);
};
/** The three on their way, far off: 180 x 60. */
const CARAVAN = (() => {
  const one = (x: number) => `<g transform="translate(${x} 0)"><path d="M6 34 C8 28 14 28 18 26 C22 18 30 18 34 26 C40 28 44 28 46 22 L47 14 C48 10 56 10 57 14 L52 18 C52 28 50 38 44 40 H10 C6 40 5 37 6 34 Z M12 38 L10 57 M18 38 L20 57 M38 38 L36 57 M44 38 L46 57" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M20 24 C18 12 22 8 26 8 C30 8 34 12 32 24 Z M21 8 L20 2 L23.500 5 L26 1 L28.500 5 L32 2 L31 8 Z" stroke-width="1"/></g>`;
  return svg('0 0 180 60', `<g fill="#1c1440" stroke="#1c1440">${one(0)}${one(60)}${one(120)}</g>`);
})();
/** The frame of the window, the sill, and the ring of bread on it, over the pane: 300 x 200. */
const FRAME = `<svg viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M6 6 H294 V184 H6 Z M150 6 V184" fill="none" stroke="#7a4a2c" stroke-width="10" stroke-linejoin="round"/><path d="M0 184 H300 V198 H0 Z" fill="#a06a40" stroke="#4e2c18" stroke-width="2.4"/><path d="M0 0 H64 C60 60 38 110 6 136 L0 136 Z M300 0 H236 C240 60 262 110 294 136 L300 136 Z" fill="#b53a4a" stroke="#6a1c2c" stroke-width="2"/></svg>`;
const BREAD = svg('0 0 100 40', `<path d="M4 36 H96" stroke="#e8e4f0" stroke-width="6" stroke-linecap="round"/><path fill-rule="evenodd" d="M10 22 C10 6 90 6 90 22 C90 36 10 36 10 22 Z M34 20 C38 14 62 14 66 20 C62 25 38 25 34 20 Z" fill="#dc9a4a" stroke="#7a4418" stroke-width="2.2"/>${([[20, 18, '#d8374a'], [34, 12, '#3f9a62'], [50, 10.4, '#f6d04e'], [66, 12, '#d8374a'], [80, 18, '#3f9a62'], [72, 29, '#f6d04e'], [50, 31, '#d8374a'], [28, 29, '#f6d04e']] as const).map(([x, y, fill]) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="2.6" fill="${fill}"/>`).join('')}`);

export function playShoes(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-tres-room', SHOES_MS, (scene, view, floor) => {
    const { window: pane, shoes, cats } = planShoes(view, floor);
    const box = fixedBox('tres-window', pane.x, pane.y, pane.width, pane.height);
    const sky = document.createElement('div');
    sky.className = 'tres-pane';
    box.append(sky);
    const star = document.createElement('div');
    star.className = 'tres-far-star';
    star.innerHTML = STAR;
    const caravan = document.createElement('div');
    caravan.className = 'tres-caravan';
    caravan.innerHTML = CARAVAN;
    const dawn = document.createElement('div');
    dawn.className = 'tres-dawn';
    sky.append(dawn, star, caravan);
    box.insertAdjacentHTML('beforeend', FRAME);
    scene.append(box);
    // They pass in the night; then it is morning.
    const long = pane.width * 0.94;
    animate(star, [{ transform: `translateX(${(-pane.width * 0.72).toFixed(1)}px)` }, { transform: `translateX(${(pane.width * 0.3).toFixed(1)}px)` }], 0, 4600);
    animate(star, [{ opacity: 1 }, { opacity: 0 }], 3600, 1500);
    animate(caravan, [{ transform: `translateX(${(-long * 0.8).toFixed(1)}px)` }, { transform: `translateX(${(pane.width * 1.02).toFixed(1)}px)` }], 0, 4600);
    animate(dawn, [{ opacity: 0 }, { opacity: 1 }], 3600, 2600, 'ease-in-out');
    const floorBoards = document.createElement('div');
    floorBoards.className = 'tres-floor';
    floorBoards.style.height = `${(cats[0]!.height * 0.34).toFixed(1)}px`;
    scene.append(floorBoards);
    const wide = pane.height * 0.42;
    stand(scene, 'tres-bread', pane.x, pane.y + pane.height * 0.43, wide, wide * 0.4, BREAD);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'tres-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index * 2, '', 'happy')}</div>`);
      animate(cat, [{ opacity: 0 }, { opacity: 1 }], 200, 600);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `rotate(${index ? -4 : 4}deg)` }, { transform: 'none' }], 1200 + index * 500, 2400, 'ease-in-out', 3);
    }
    for (const [index, { x, width, height, at }] of shoes.entries()) {
      const size = width * 0.62;
      // The present is behind the shoe's front, so it comes up out of it.
      const gift = stand(scene, 'tres-gift', x - width * 0.16, floor - height * 0.5, size, size, present(index));
      animate(gift, [{ opacity: 0, transform: `translateY(${(size * 0.7).toFixed(1)}px) scale(0.6)` }, { opacity: 1, transform: 'translateY(-10%) scale(1.04)', offset: 0.7 }, { opacity: 1, transform: 'none' }], at, 900, 'ease-out');
      const one = stand(scene, 'tres-shoe', x, floor, width, height, shoe(index));
      animate(one, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], 300 + index * 180, 500, 'ease-out');
    }
    return [...[700, 1900, 3100].map((at): SoundCue => ({ at, sound: 'jingle' })), ...shoes.map(({ at }): SoundCue => ({ at: at + 200, sound: 'candle' }))];
  });
}

/* ---------- Under the sea ---------- */

export function playReyesSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    props: [seaGrowth('sea-pillar', 0.1, 0.5, 0), seaGrowth('shell-open', 0.3, 0.26, 1), seaGrowth('shell-open', 0.7, 0.26, 2), seaGrowth('sea-pillar', 0.9, 0.46, 3)],
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, [{ name: 'jelly-star', at: 0.5, up: 0.58, height: 0.36, light: '255 226 130' }]);
      seaDrift(scene, view, floor, room, random, [{ name: 'plankton-star' }], { count: 12, size: [0.04, 0.07], band: [0.5, 0.92], light: '255 232 160' });
    },
    sounds: [{ at: 2000, sound: 'candle' }, { at: 3400, sound: 'candle' }],
  }, random);
}
