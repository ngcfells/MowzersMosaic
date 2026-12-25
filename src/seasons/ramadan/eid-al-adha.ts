/**
 * Eid al-Adha, on the tenth of the month of the pilgrimage, about eleven days earlier each year.
 * A holiday of faith: calm, no joke in it, and it greets nobody with words. No animal is led or offered, the Kaaba is not drawn,
 * and the moon is ten days old: more than half lit, not a crescent.
 *
 * - New puzzle: cats carry food to their neighbors; or eight-pointed stars open like the tiles of a wall.
 * - Win: a long table on the ground that all share, under arches; or the white tents of the pilgrims, whose lamps are lit at
 *   dusk. Under the sea there are lantern jellies and tables of coral.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat, catHold } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaGrowth, seaPile, standStill } from '../../ui/sea-art';
import {
  BEARING, SITTING, crossingPlan, dressedCat, march, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type SharingVariant = ShuffleVariant<'sharing'>;
export type SharingPlan = ScenePlan<SharingVariant>;

const LINE = '#17303a';

/* ---------- What is shared ---------- */

/** About (0, 0), 30 wide, the foot at 9: a basket of bread, a basket of dates and oranges, and a covered dish. */
const GIFTS = [
  `<g stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"><ellipse cx="-5" cy="-5" rx="8" ry="4.6" fill="#e2ad62"/><ellipse cx="5.4" cy="-5.6" rx="8" ry="4.6" fill="#ecbd74"/><path d="M-14 -3 H14 L11 9 H-11 Z" fill="#b9803e"/></g><path d="M-13 1 H13 M-12 5 H12" stroke="#7a4e20" stroke-width="1.2" stroke-dasharray="3 1.6"/>`,
  `<g stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"><circle cx="-7" cy="-6" r="4.8" fill="#f0903a"/><circle cx="7" cy="-6" r="4.8" fill="#f0903a"/><circle cx="0" cy="-8" r="4.8" fill="#f6a84c"/><path d="M-14 -3 H14 L11 9 H-11 Z" fill="#c8924c"/></g><path d="M-13 1 H13 M-12 5 H12" stroke="#7a4e20" stroke-width="1.2" stroke-dasharray="3 1.6"/>`,
  `<g stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"><path d="M-11 0 C-11 -14 11 -14 11 0 Z" fill="#d9e4e6"/><circle cx="0" cy="-12" r="2" fill="#e8b84c"/><path d="M-15 0 H15 L10 9 H-10 Z" fill="#2f8c8a"/></g><path d="M-12 4 H12" stroke="#e8f6f2" stroke-width="1.4"/>`,
];
const bearer = (paint: number, index: number): string => dressedCat(paint, catHold(catCoat(paint), `<g transform="translate(25 46)">${GIFTS[index % GIFTS.length]}</g>`, [[1, [37, 49]], [-1, [13, 49]]]), 'happy', 'up', BEARING);

export const NEIGHBORS_ASPECT = 66 / 190;
const neighbors = (paint: number): string => svg('0 0 190 66', [5, 70, 135].map((x, index) => `<g><svg x="${x}" y="1" width="50" height="64" viewBox="0 0 50 64" overflow="visible">${bearer(paint + index, index)}</svg></g>`).join(''));

/** The star with eight points, 100 x 100: two squares, one turned; its parts open one after another. */
const star = (index: number): string => {
  const [deep, pale, gold] = [['#1f7a7c', '#bfe6dc', '#e8b84c'], ['#2b5a9a', '#cfe0f4', '#e8b84c'], ['#2f7d56', '#d4ecc8', '#eec45e']][index % 3] as [string, string, string];
  const square = (half: number, turn: number, fill: string) => `<path d="M${50 - half} ${50 - half} H${50 + half} V${50 + half} H${50 - half} Z" transform="rotate(${turn} 50 50)" fill="${fill}"/>`;
  const both = (half: number, fill: string) => square(half, 0, fill) + square(half, 45, fill);
  const petals = Array.from({ length: 8 }, (_, petal) => `<path d="M50 46 C45 38 46 31 50 26 C54 31 55 38 50 46 Z" transform="rotate(${petal * 45} 50 50)" fill="${petal % 2 ? gold : deep}"/>`).join('');
  return svg('0 0 100 100', `<g class="adha-outer">${both(35.5, LINE)}${both(33, deep)}</g><g class="adha-middle">${both(27.5, gold)}${both(25, pale)}</g><g class="adha-inner">${petals}<circle cx="50" cy="50" r="5" fill="${gold}" stroke="${LINE}" stroke-width="1.4"/></g>`);
};

/* ---------- The new puzzle ---------- */

export function planSharing(stage: SceneStage, random: Random = Math.random, variant: SharingVariant = 'baskets'): SharingPlan {
  if (variant === 'star-tiles') return spotPlan(stage, random, variant, { count: 9, per: 8, reach: 2.7, wait: 480 }, 'pluck');
  return crossingPlan(stage, random, variant, { aspect: NEIGHBORS_ASPECT, widest: 0.8, ms: 3200, every: 1600 }, ({ enterAt, exitAt }) => [0.3, 0.7].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'pluck' })), 0.5);
}

export function playSharing(layer: HTMLElement, plan: SharingPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'star-tiles' ? 'lift' : 'follow');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2.7, 60, 150);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const box = spotBox(layer, 'adha-star', x, y, wide, wide, star(index), at, 2200);
    for (const [part, name] of ['.adha-outer', '.adha-middle', '.adha-inner'].entries()) animate(box.querySelector(name)!, [{ transform: `rotate(${part % 2 ? 90 : -90}deg) scale(0.2)` }, { transform: 'none' }], at + part * 130, 900, 'cubic-bezier(0.2, 0.8, 0.3, 1)');
  }
  for (const [turn, pass] of plan.passes.entries()) march(passBox(layer, pass, 'adha-neighbors', neighbors(plan.paint + turn * 3)), pass.enterAt, pass.exitAt - pass.enterAt, 420);
  return taken;
}

/* ---------- The wins ---------- */

export const SHARED_MS = 9000;
export const TENTS_MS = 9000;

export interface SharedPlan {
  arches: { x: number; width: number; height: number }[];
  /** The cloth lies on the ground; they sit behind it. */
  cloth: { width: number; height: number };
  cats: { x: number; height: number; at: number }[];
  dishes: { x: number; y: number; width: number; kind: number; at: number }[];
}

export function planShared(view: Size, floor: number): SharedPlan {
  const room = roomUnder(floor);
  const height = clamp(room * 0.17, 20, 90);
  const width = Math.min(view.width * 0.97, room * 2.7);
  const cat = clamp(Math.min(room * 0.36, view.width * 0.22), 30, 170);
  const count = clamp(Math.floor(width / (cat * 0.98)), 4, 9);
  const step = width / count;
  const wide = Math.min(view.width / 3, room * 0.62);
  const arches = Math.ceil(view.width / wide / 2) * 2 + 1;
  return {
    arches: Array.from({ length: arches }, (_, index) => ({ x: view.width / 2 + (index - (arches - 1) / 2) * wide, width: wide, height: Math.min(room * 0.9, wide * 2.8) })),
    cloth: { width, height },
    // More come while the dishes are laid: there is a place for everyone.
    cats: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * step, height: cat * (index % 3 === 1 ? 0.82 : 1), at: 250 + ((index * 2) % count) * 330 })),
    dishes: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * step, y: floor - height * 0.3, width: Math.min(step * 0.74, height * 1.7), kind: index, at: 1500 + index * 300 })),
  };
}

/** Bread, dates, rice with vegetables, salad, tea: each 60 x 36. */
const DISHES = (() => {
  const plate = (fill: string) => `<ellipse cx="30" cy="26" rx="28" ry="9" fill="${fill}" stroke="${LINE}" stroke-width="1.8"/>`;
  return [
    `${plate('#e6eef0')}<g stroke="${LINE}" stroke-width="1.5"><ellipse cx="24" cy="21" rx="17" ry="7" fill="#d99a4e"/><ellipse cx="34" cy="16" rx="17" ry="7" fill="#eab968"/></g><path d="M26 15 h0.1 M34 13 h0.1 M41 16 h0.1 M33 18 h0.1" stroke="#a86a28" stroke-width="2.4" stroke-linecap="round"/>`,
    `${plate('#2f8c8a')}<g fill="#7a4424" stroke="${LINE}" stroke-width="1.3">${[[16, 22], [27, 24], [38, 24], [46, 20], [22, 16], [33, 17], [41, 13], [30, 10]].map(([x, y], index) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.8" transform="rotate(${index % 2 ? 18 : -14} ${x} ${y})"/>`).join('')}</g>`,
    `${plate('#f2e6c8')}<path d="M8 25 C12 4 48 4 52 25 C44 30 16 30 8 25 Z" fill="#f7d98a" stroke="${LINE}" stroke-width="1.6"/><g stroke="${LINE}" stroke-width="0.9">${[[20, 17, '#dc5a34'], [29, 11, '#5f9f48'], [38, 16, '#dc5a34'], [27, 21, '#5f9f48'], [44, 22, '#dc5a34'], [14, 23, '#5f9f48']].map(([x, y, fill]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${fill}"/>`).join('')}</g>`,
    `<path d="M4 16 H56 C54 30 44 35 30 35 C16 35 6 30 4 16 Z" fill="#3a6fb0" stroke="${LINE}" stroke-width="1.8"/><path d="M6 17 C10 6 18 12 22 7 C28 2 34 10 40 7 C48 5 52 12 54 17 Z" fill="#7dbb58" stroke="${LINE}" stroke-width="1.5"/><circle cx="20" cy="13" r="3" fill="#dc4a3a"/><circle cx="37" cy="12" r="3" fill="#dc4a3a"/><path d="M9 24 H51" stroke="#e8f0fa" stroke-width="1.6" stroke-dasharray="3 3"/>`,
    `${plate('#d9a24a')}<g stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"><path d="M40 14 C50 12 50 22 41 22 M20 16 L10 10" fill="none" stroke-width="3"/><path d="M18 24 C16 12 24 9 24 5 H36 C36 9 44 12 42 24 Z" fill="#e8c468"/><path d="M25 5 C25 1 35 1 35 5 Z" fill="#c8963a"/></g>`,
  ].map((body) => svg('0 0 60 36', body));
})();

/** An arch between two pillars with the evening behind it, 100 x 170. */
const arch = (index: number): string => `<svg viewBox="0 0 100 170" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 0 H100 V170 H0 Z" fill="#e8d3a8"/><path d="M12 170 V74 C6 44 34 22 50 12 C66 22 94 44 88 74 V170 Z" fill="${index % 2 ? '#6f8fc0' : '#7a97c4'}" stroke="#a87c44" stroke-width="2.4"/><path d="M12 170 V128 C30 118 44 128 60 122 C72 118 82 122 88 126 V170 Z" fill="#5d7f8c"/><path d="M12 74 H-4 M88 74 H104" stroke="#a87c44" stroke-width="3"/><path d="M0 3 H100 M0 9 H100" stroke="#2f8c8a" stroke-width="2.6"/><path d="M-6 24 L0 17 L6 24 L0 31 Z M94 24 L100 17 L106 24 L100 31 Z" fill="#2f8c8a"/></svg>`;

export function playShared(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-adha-court', SHARED_MS, (scene, view, floor) => {
    const { arches, cloth, cats, dishes } = planShared(view, floor);
    for (const [index, { x, width, height }] of arches.entries()) stand(scene, 'adha-arch', x, floor - cloth.height * 0.4, width + 1, height, arch(index));
    const ground = fixedBox('adha-ground', view.width / 2, floor - cloth.height * 0.55, view.width + 4, cloth.height * 1.1);
    scene.append(ground);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height, at }] of cats.entries()) {
      const cat = stand(scene, 'adha-cat', x, floor - cloth.height * 0.78, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, '', index % 3 === 0 ? 'calm' : 'happy')}</div>`);
      animate(cat, [{ opacity: 0, transform: `translateX(${x < view.width / 2 ? -26 : 26}px)` }, { opacity: 1, transform: 'none' }], at, 800, 'ease-out');
      animate(cat.firstElementChild!, [{ transform: 'rotate(-1.6deg)' }, { transform: 'rotate(1.6deg)' }, { transform: 'rotate(-1.6deg)' }], at + 900, 2500 + index * 120, 'ease-in-out', 3);
    }
    stand(scene, 'adha-cloth', view.width / 2, floor, cloth.width, cloth.height * 0.86, '<i></i>');
    for (const { x, y, width, kind, at } of dishes) {
      const dish = stand(scene, 'adha-dish', x, y, width, width * 0.6, DISHES[kind % DISHES.length]!);
      animate(dish, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], at, 560, 'ease-out');
    }
    return dishes.map(({ at }, index): SoundCue => ({ at: at + 300, sound: index % 2 ? 'tok' : 'pluck' }));
  });
}

export interface TentsPlan {
  /** The far rows first. */
  tents: { x: number; foot: number; height: number; at: number }[];
  hill: number;
  cats: { x: number; height: number }[];
  moon: { x: number; y: number; size: number };
}
/** The width of a tent for a height of one. */
export const TENT_WIDE = 1.2;

export function planTents(view: Size, floor: number): TentsPlan {
  const room = roomUnder(floor);
  const tents: TentsPlan['tents'] = [];
  const rows = 4;
  const big = clamp(Math.min(room * 0.27, view.width * 0.2), 24, 150);
  for (let row = 0; row < rows; row += 1) {
    const deep = row / (rows - 1);
    const height = big * lerp(0.4, 1, deep);
    const foot = lerp(floor - room * 0.47, floor - room * 0.13, deep ** 1.1);
    const step = height * TENT_WIDE * 1.1;
    const count = Math.ceil(view.width / step / 2) * 2 + 1;
    for (let index = 0; index < count; index += 1) {
      // Every other row stands between the tents before it, all over the plain.
      const x = view.width / 2 + (index - (count - 1) / 2 + (row % 2 ? 0.5 : 0)) * step;
      tents.push({ x, foot, height, at: 1300 + (rows - 1 - row) * 1000 + ((index * 5) % count) * (900 / count) });
    }
  }
  const cat = clamp(Math.min(room * 0.27, view.width * 0.2), 26, 130);
  const cats = clamp(Math.floor((view.width * 0.9) / (cat * 1.3)), 3, 6);
  const size = clamp(room * 0.17, 24, 90);
  return {
    tents,
    hill: floor - room * 0.52,
    cats: Array.from({ length: cats }, (_, index) => ({ x: view.width / 2 + (index - (cats - 1) / 2) * cat * 1.3, height: cat })),
    moon: { x: view.width * 0.7, y: floor - room + size / 2, size },
  };
}

/** A white tent with a pointed roof, 120 x 100; the light inside is `adha-lit`. */
const TENT = svg('0 0 120 100', `<g stroke="#5a6a80" stroke-width="2.4" stroke-linejoin="round"><path d="M12 52 H108 V99 H12 Z" fill="#e4eaf0"/><path d="M60 4 C64 30 90 44 116 52 H4 C30 44 56 30 60 4 Z" fill="#ffffff"/></g><path d="M60 8 C58 30 44 44 34 52 M60 8 C62 30 76 44 86 52" fill="none" stroke="#c4ceda" stroke-width="2"/><path d="M47 99 V66 C47 58 73 58 73 66 V99 Z" fill="#5f6f88"/><g class="adha-lit"><path d="M12 52 H108 V99 H12 Z" fill="#ffd98a" opacity="0.55"/><path d="M47 99 V66 C47 58 73 58 73 66 V99 Z" fill="#fff0b0"/></g>`);
/** The moon on its tenth day, 100 x 100: three quarters of it are lit, the right side first. */
const TENTH_MOON = svg('0 0 100 100', '<circle cx="50" cy="50" r="42" fill="#5a628c"/><path d="M50 8 A42 42 0 0 1 50 92 A26 42 0 0 1 50 8 Z" fill="#fff6da"/><circle cx="62" cy="36" r="6" fill="#efe2ba"/><circle cx="70" cy="58" r="8" fill="#efe2ba"/><circle cx="48" cy="66" r="5" fill="#efe2ba"/>');

export function playTents(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-adha-dusk', TENTS_MS, (scene, view, floor) => {
    const { tents, hill, cats, moon } = planTents(view, floor);
    const night = document.createElement('div');
    night.className = 'adha-night';
    scene.append(night);
    animate(night, [{ opacity: 0 }, { opacity: 0.9 }], 400, 5200, 'ease-in-out');
    const disc = fixedBox('adha-moon', moon.x, moon.y, moon.size, moon.size);
    disc.innerHTML = TENTH_MOON;
    scene.append(disc);
    animate(disc, [{ opacity: 0.25 }, { opacity: 1 }], 400, 4200);
    const tall = floor - hill;
    stand(scene, 'adha-hills', view.width / 2, floor, view.width + 4, tall * 1.42, '<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 34 L40 16 L78 26 L130 2 L176 24 L214 14 L262 30 L306 8 L352 24 L400 12 V100 H0 Z" fill="#8a6a62"/><path d="M0 40 C90 30 170 34 240 32 C310 30 360 34 400 36 V100 H0 Z" fill="#c4a482"/></svg>');
    for (const { x, foot, height, at } of tents) {
      const tent = stand(scene, 'adha-tent', x, foot, height * TENT_WIDE, height, TENT);
      animate(tent.querySelector('.adha-lit')!, [{ opacity: 0 }, { opacity: 1 }], at, 900, 'ease-out');
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of cats.entries()) riseUp(stand(scene, 'adha-cat', x, floor, height * SITTING, height, dressedCat(paint + index, '', 'calm')), 300 + index * 190, 900);
    return [1300, 2300, 3300, 4300].map((at): SoundCue => ({ at, sound: 'candle' })).concat([{ at: 5600, sound: 'pluck' }, { at: 6500, sound: 'pluck' }]);
  });
}

/* ---------- Under the sea ---------- */

export function playAdhaSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    props: [seaGrowth('sea-lily', 0.28, 0.5, 0, 'filter:hue-rotate(120deg) saturate(0.8)'), seaGrowth('sea-lily', 0.72, 0.5, 1, 'filter:hue-rotate(120deg) saturate(0.8)')],
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, [0.18, 0.39, 0.61, 0.82].map((at, index) => ({ name: 'jelly-lantern' as const, at, up: 0.6 + (index % 3 ? 0.06 : 0), height: 0.2, light: index % 2 ? '180 240 225' : '255 220 140', style: index % 2 ? 'filter:hue-rotate(140deg) brightness(1.1);' : 'filter:hue-rotate(28deg) brightness(1.1);' })));
      // Tables of coral, laid with shells: food for all who come.
      standStill(scene, view, floor, room, [seaPile([{ name: 'table-coral' }, { name: 'shell-bowl', scale: 0.42 }], 0.1, 0.42), seaPile([{ name: 'table-coral' }, { name: 'sand-dollar', scale: 0.7 }], 0.9, 0.42)]);
    },
    sounds: [1500, 2900, 4300].map((at) => ({ at, sound: 'candle' as const })),
  }, random);
}
