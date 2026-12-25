/**
 * Rosh Hashanah, the new year of the Jewish calendar, on the first days of Tishrei in September or October.
 * A holiday of faith: calm, no joke in it, and it greets nobody with words.
 *
 * - New puzzle: apples with honey, for a sweet year; or the bees that make the honey fly by.
 * - Win: the shofar, a ram's horn, is blown on a hill as the sun comes up; or tashlich, when crumbs are cast on the water. The
 *   moon of that evening is thin and new. Under the sea there is a honeycomb of coral, and shells for horns.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat, catHold } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaDrift, seaGrowth, seaPile, standStill } from '../../ui/sea-art';
import {
  BEARING, SITTING, crossingPlan, dressedCat, lineUp, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type SweetVariant = ShuffleVariant<'sweet-year'>;
export type SweetPlan = ScenePlan<SweetVariant>;

const LINE = '#4a2412';

/* ---------- The new puzzle ---------- */

/** A red apple, 70 x 74. The honey comes down over it in a part of its own. */
const APPLE = svg(
  '0 0 70 74',
  `<path d="M35 20 C27 11 6 12 5 34 C4 54 18 72 28 71 C32 70.6 33 69 35 69 C37 69 38 70.6 42 71 C52 72 66 54 65 34 C64 12 43 11 35 20 Z" fill="#d8323a" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 30 C12 42 16 52 21 58" fill="none" stroke="#f58a80" stroke-width="4" stroke-linecap="round"/>` +
    `<g class="rosh-honey"><path d="M8 27 C10 14 28 12 35 20 C42 12 60 14 62 27 C63 34 59 35 58 30 C57 27 53 27 53 32 V44 C53 50 45 50 45 44 V36 C45 32 40 32 40 36 V54 C40 60 31 60 31 54 V34 C31 30 26 30 26 34 V40 C26 46 18 46 18 40 V32 C18 27 14 27 13 31 C12 36 7 34 8 27 Z" fill="#f5b32e" stroke="#a5620e" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 21 C20 18 26 18 30 21" fill="none" stroke="#fff0b4" stroke-width="2.6" stroke-linecap="round"/></g>` +
    `<path d="M35 21 C34 13 35 8 38 3" fill="none" stroke="#6b3f1c" stroke-width="3.2" stroke-linecap="round"/><path d="M38 11 C44 2 54 2 60 5 C56 13 47 16 38 11 Z" fill="#6fae4c" stroke="#2f5a24" stroke-width="1.8" stroke-linejoin="round"/>`,
);

/** A honeybee that flies to our right, 60 x 44; its wings are `rosh-wing`. */
const BEE = `<g stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"><path d="M7 27 L1 29 L8 32 Z" fill="${LINE}"/><path d="M7 29 C8 16 40 14 45 27 C41 41 10 42 7 29 Z" fill="#f7bf3a"/></g><path d="M16 20.4 C13 26 13 33 17 38 M25 18.4 C22 25 22 34 26 39.6 M34 19 C32 25 32 33 35 38.4" fill="none" stroke="${LINE}" stroke-width="4"/><circle cx="47" cy="27" r="8" fill="#f7bf3a" stroke="${LINE}" stroke-width="1.8"/><circle cx="50" cy="25.6" r="1.9" fill="${LINE}"/><path d="M50 30.4 q2.4 0.6 3.6 -1.4 M48 19.6 q1 -6 6 -7 M51.6 20.6 q3 -4 7 -3.4" fill="none" stroke="${LINE}" stroke-width="1.5" stroke-linecap="round"/><g class="rosh-wing"><path d="M29 19 C20 4 30 -2 34 4 C37 9 34 15 31 19 Z" fill="#e4f4ff" fill-opacity="0.92" stroke="#5a7c94" stroke-width="1.4"/></g><g class="rosh-wing"><path d="M31 19 C32 5 44 1 45 8 C45.6 13 38 17 33 19 Z" fill="#f4fbff" fill-opacity="0.92" stroke="#5a7c94" stroke-width="1.4"/></g>`;
export const BEES_ASPECT = 84 / 200;
const BEES = svg('0 0 200 84', [[4, 34], [68, 4], [136, 30]].map(([x, y]) => `<g class="rosh-bee"><g transform="translate(${x} ${y})">${BEE}</g></g>`).join(''));

export function planSweet(stage: SceneStage, random: Random = Math.random, variant: SweetVariant = 'apples'): SweetPlan {
  if (variant === 'honeybees') return crossingPlan(stage, random, variant, { aspect: BEES_ASPECT, widest: 0.62, ms: 3000, every: 1650 }, ({ enterAt, exitAt }) => [{ at: lerp(enterAt, exitAt, 0.25), sound: 'hum' }], 0.5);
  return spotPlan(stage, random, variant, { count: 9, per: 8, reach: 2.7, wait: 460 }, 'pluck');
}

export function playSweet(layer: HTMLElement, plan: SweetPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'apples' ? 'lift' : 'follow');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2.2, 48, 124);
  for (const { x, y, at } of plan.spots) {
    const box = spotBox(layer, 'rosh-apple', x, y, wide, wide * (74 / 70), APPLE, at, 2100);
    animate(box.querySelector('.rosh-honey')!, [{ transform: 'scaleY(0.1)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'none', opacity: 1 }], at + 260, 900, 'ease-out');
  }
  for (const pass of plan.passes) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'rosh-bees', BEES, 2, 0.12);
    for (const [index, bee] of [...box.querySelectorAll('.rosh-bee')].entries()) animate(bee, [{ transform: 'none' }, { transform: `translateY(${index % 2 ? 9 : -9}px)` }, { transform: 'none' }], pass.enterAt, 760 + index * 90, 'ease-in-out', Math.ceil(span / 760));
    for (const [index, wing] of [...box.querySelectorAll('.rosh-wing')].entries()) animate(wing, [{ transform: 'rotate(-9deg)' }, { transform: `rotate(${index % 2 ? 20 : 12}deg)` }, { transform: 'rotate(-9deg)' }], pass.enterAt, 170, 'ease-in-out', Math.ceil(span / 170));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const SHOFAR_MS = 9000;
export const WATER_MS = 9000;
/** When it is blown: one long note, three shorter ones, and one that is longest. */
export const NOTES = [2300, 3900, 4400, 4900, 6000] as const;

/** The horn at the mouth of a sitting cat: narrow there, and it turns up to its wide end. It reaches this far over the cat. */
const HORN = `<path d="M28 26.4 C38 30 47 24 50 12 C51.4 6 52 1 51 -6 L65 -9 C67 4 64 17 57 25 C49 34 37 35 27.4 30 Z" fill="#c79a62" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="58" cy="-7.6" rx="7.3" ry="2.7" transform="rotate(-12 58 -7.6)" fill="#6b4524" stroke="${LINE}" stroke-width="1.4"/><path d="M53 11 C57 12 60 12 64.4 10 M50.4 18 C54 20 57 20.6 61 20 M45 24.4 C47 27 49 29 52 30" fill="none" stroke="#8a6236" stroke-width="1.5" stroke-linecap="round"/><path d="M33 29.8 C44 31 53 22 56 4" fill="none" stroke="#ead0a0" stroke-width="1.8" stroke-linecap="round"/>`;
export const HORN_OVER = 11 / 64;
const blower = (paint: number): string => dressedCat(paint, catHold(catCoat(paint), HORN, [[1, [49, 26]], [-1, [36.5, 30.6], [18, 42]]]), 'calm', 'up', BEARING);

export interface ShofarPlan {
  /** The one with the horn stands on the top of the hill; the others listen below. */
  hill: { width: number; height: number };
  blower: { x: number; foot: number; height: number };
  listeners: { x: number; height: number }[];
  sun: { x: number; y: number; size: number };
}

export function planShofar(view: Size, floor: number): ShofarPlan {
  const room = roomUnder(floor);
  const hill = { width: Math.min(view.width * 1.1, room * 2.6), height: room * 0.3 };
  const height = clamp(Math.min(room * 0.5, view.width * 0.4), 40, 250);
  const small = clamp(Math.min(room * 0.26, view.width * 0.19), 24, 130);
  const side = Math.min(height * 0.62, view.width * 0.24);
  return {
    hill,
    blower: { x: view.width / 2, foot: floor - hill.height * 0.86, height },
    listeners: [...lineUp(view.width / 2 - side, view.width * 0.01, small, 3), ...lineUp(view.width / 2 + side, view.width * 0.99, small, 3)],
    sun: { x: view.width / 2, y: floor - hill.height * 1.1, size: Math.min(room * 0.7, view.width * 0.8) },
  };
}

export function playShofar(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-rosh-dawn', SHOFAR_MS, (scene, view, floor) => {
    const plan = planShofar(view, floor);
    const { hill, sun } = plan;
    const glow = fixedBox('rosh-sunglow', sun.x, sun.y, sun.size * 1.7, sun.size * 1.7);
    const disc = fixedBox('rosh-sun', sun.x, sun.y, sun.size, sun.size);
    scene.append(glow, disc);
    for (const part of [glow, disc]) animate(part, [{ transform: `translateY(${(sun.size * 0.62).toFixed(1)}px)` }, { transform: 'none' }], 0, 7600, 'ease-out');
    const far = stand(scene, 'rosh-hills', view.width / 2, floor, view.width * 1.02, hill.height * 0.9, '<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 60 C50 20 90 24 140 52 C190 78 220 60 270 30 C320 4 360 24 400 50 V100 H0 Z" fill="#b98a78"/></svg>');
    far.style.zIndex = '0';
    stand(scene, 'rosh-hill', view.width / 2, floor, hill.width, hill.height, '');
    const paint = Math.floor(random() * CAT_FACES.length);
    const one = stand(scene, 'rosh-cat', plan.blower.x, plan.blower.foot, plan.blower.height * SITTING, plan.blower.height, `<div class="season-fill">${blower(paint)}</div>`);
    animate(one, [{ opacity: 0 }, { opacity: 1 }], 300, 700);
    const body = one.firstElementChild!;
    // The wide end of the horn is up on our right: the sound goes out from there.
    const unit = plan.blower.height / 64;
    const [bx, by] = [plan.blower.x + 33 * unit, plan.blower.foot - 72 * unit];
    for (const [index, at] of NOTES.entries()) {
      const long = index === 0 ? 1300 : index === NOTES.length - 1 ? 1900 : 420;
      animate(body, [{ transform: 'none' }, { transform: 'scale(1.03, 1.02) rotate(-2deg)', offset: 0.2 }, { transform: 'scale(1.03, 1.02) rotate(-2deg)', offset: 0.8 }, { transform: 'none' }], at, long, 'ease-in-out');
      for (let ring = 0; ring < (long > 1000 ? 3 : 1); ring += 1) {
        const size = 26 * unit;
        const wave = fixedBox('rosh-wave', bx, by, size, size);
        scene.append(wave);
        animate(wave, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 0.85, offset: 0.25 }, { opacity: 0, transform: 'scale(2.3)' }], at + ring * 380, 1300, 'ease-out');
      }
    }
    for (const [index, { x, height }] of plan.listeners.entries()) {
      const cat = stand(scene, 'rosh-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + 1 + index, '', 'calm')}</div>`);
      riseUp(cat, 500 + index * 160, 900);
      const lean = x < view.width / 2 ? 4 : -4;
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `rotate(${lean}deg)` }], 2300 + index * 110, 1000, 'ease-in-out');
    }
    return NOTES.map((at, index): SoundCue => ({ at, sound: index % 4 === 0 ? 'shofar' : 'shofar-short' }));
  });
}

export interface WaterPlan {
  /** Where the far bank meets the water, and where the bank begins behind them. */
  edge: number;
  back: number;
  cats: { x: number; height: number }[];
  trees: { x: number; height: number }[];
  crumbs: { fromX: number; toX: number; y: number; at: number; size: number }[];
  moon: { x: number; y: number; size: number };
}

export function planWater(view: Size, floor: number, random: Random): WaterPlan {
  const room = roomUnder(floor);
  const edge = floor - room * 0.36;
  const back = edge - room * 0.1;
  const height = clamp(Math.min(room * 0.31, view.width * 0.23), 28, 160);
  const count = clamp(Math.floor((view.width * 0.96) / (height * 1.15)), 3, 7);
  const cats = Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * height * 1.15, height }));
  const tall = Math.min(room * 0.5, view.width * 0.46);
  const most = clamp(Math.floor(view.width / (tall * 0.8)), 2, 8);
  const crumbs: WaterPlan['crumbs'] = [];
  for (let turn = 0; turn < 3; turn += 1) {
    for (const [index, { x }] of cats.entries()) {
      for (let bit = 0; bit < 3; bit += 1) {
        const toX = clamp(x + (random() - 0.5) * height * 1.3, 6, view.width - 6);
        crumbs.push({ fromX: x + height * 0.36, toX, y: lerp(edge + room * 0.07, floor - room * 0.08, random()), at: 1500 + turn * 1700 + index * 230 + bit * 90, size: clamp(height * 0.055, 3, 8) });
      }
    }
  }
  const size = clamp(room * 0.17, 24, 90);
  const moon = { x: view.width * 0.5, y: floor - room + size / 2, size };
  return {
    edge, back, cats, crumbs, moon,
    // None before the moon.
    trees: Array.from({ length: most }, (_, index) => ({ x: (view.width * (index + 0.5)) / most, height: tall * [1, 0.82, 0.92][index % 3]! }))
      .filter(({ x, height: high }) => back - high > moon.y + size / 2 || Math.abs(x - moon.x) > size / 2 + high * 0.42),
  };
}

/** A tree in the colors of fall, 100 x 130. */
const tree = (index: number): string => {
  const [deep, pale] = [['#c8602c', '#e98a3c'], ['#d99a2c', '#f2c14e'], ['#a8442e', '#cf6a40']][index % 3]!;
  return svg('0 0 100 130', `<path d="M44 130 C47 104 46 92 40 76 L47 74 L50 84 L56 70 L62 74 C55 92 54 108 58 130 Z" fill="#6b4632" stroke="${LINE}" stroke-width="2"/><path d="M50 4 C66 0 80 12 80 24 C96 28 98 50 86 58 C84 74 64 82 52 76 C40 84 18 78 16 62 C2 54 4 32 18 26 C20 10 36 0 50 4 Z" fill="${deep}" stroke="${LINE}" stroke-width="2"/><g fill="${pale}">${[[34, 22, 9], [60, 18, 8], [26, 46, 9], [50, 42, 10], [74, 42, 8], [42, 63, 7], [66, 61, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`);
};
/** The new moon of the first evening, 100 x 100: thin, and lit from below on its right where the sun went down. */
const NEW_MOON = svg('0 0 100 100', '<circle cx="50" cy="50" r="40" fill="#6a6a96" opacity="0.35"/><path transform="rotate(32 50 50)" d="M50 10 A40 40 0 0 1 50 90 A45 45 0 0 0 50 10 Z" fill="#fff6d6"/>');

export function playWater(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-rosh-water', WATER_MS, (scene, view, floor) => {
    const plan = planWater(view, floor, random);
    const { edge, back, cats, trees, crumbs, moon } = plan;
    const crescent = fixedBox('rosh-moon', moon.x, moon.y, moon.size, moon.size);
    crescent.innerHTML = NEW_MOON;
    scene.append(crescent);
    animate(crescent, [{ opacity: 0 }, { opacity: 1 }], 1200, 2400);
    for (const [index, { x, height }] of trees.entries()) {
      const each = stand(scene, 'rosh-tree', x, back + 4, height * (100 / 130), height, tree(index));
      animate(each, [{ rotate: '-0.8deg' }, { rotate: '0.8deg' }, { rotate: '-0.8deg' }], 0, 3300 + index * 170, 'ease-in-out', 3);
    }
    const bank = fixedBox('rosh-bank', view.width / 2, (back + edge) / 2, view.width + 4, edge - back);
    const water = fixedBox('rosh-river', view.width / 2, (edge + floor) / 2 + 2, view.width + 4, floor - edge + 4);
    scene.append(bank, water);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'rosh-cat', x, edge + 2, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, '', 'calm')}</div>`);
      animate(cat, [{ opacity: 0, transform: `translateY(${(-height * 0.08).toFixed(1)}px)` }, { opacity: 1, transform: 'none' }], 200 + index * 130, 700, 'ease-out');
      for (let turn = 0; turn < 3; turn += 1) animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'rotate(5deg) scaleY(0.97)', offset: 0.4 }, { transform: 'none' }], 1350 + turn * 1700 + index * 230, 800, 'ease-in-out');
    }
    const paw = cats[0]!.height * 0.3;
    for (const { fromX, toX, y, at, size } of crumbs) {
      const crumb = fixedBox('rosh-crumb', toX, y, size, size);
      const ring = fixedBox('rosh-ring', toX, y, size * 7, size * 2.6);
      scene.append(ring, crumb);
      const [dx, dy] = [fromX - toX, edge - paw - y];
      animate(crumb, [
        { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`, opacity: 0, easing: 'ease-out' },
        { opacity: 1, offset: 0.06 },
        { transform: `translate(${(dx * 0.5).toFixed(1)}px, ${(dy - paw * 0.35).toFixed(1)}px)`, opacity: 1, offset: 0.16, easing: 'ease-in' },
        { transform: 'none', opacity: 1, offset: 0.34 },
        // The stream takes it along.
        { transform: `translateX(${(view.width * 0.12).toFixed(1)}px)`, opacity: 0 },
      ], at, 2600);
      animate(ring, [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 0.8, offset: 0.2 }, { opacity: 0, transform: 'scale(1)' }], at + 880, 1300, 'ease-out');
    }
    return [{ at: 700, sound: 'oar' }, ...[2300, 4000, 5700].map((at): SoundCue => ({ at, sound: 'bubble' })), { at: 7000, sound: 'pluck' }] as SoundCue[];
  });
}

/* ---------- Under the sea ---------- */

export function playRoshSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    props: [seaGrowth('sea-lily', 0.27, 0.48, 0, 'filter:hue-rotate(20deg) saturate(1.2)'), seaGrowth('sea-lily', 0.73, 0.52, 1, 'filter:hue-rotate(20deg) saturate(1.2)')],
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, [{ name: 'jelly-moon', at: 0.5, up: 0.66, height: 0.24, light: '255 236 190', round: true }]);
      // Honey-colored jellies are the bees of the sea; the tables of coral are laid with round loaves of sand dollar.
      seaDrift(scene, view, floor, room, random, [{ name: 'jelly-gold', pulse: 2300 }], { count: 6, size: [0.06, 0.1], band: [0.42, 0.62], light: '255 206 110' });
      standStill(scene, view, floor, room, [seaPile([{ name: 'table-coral' }, { name: 'sand-dollar', scale: 0.7 }], 0.1, 0.4), seaPile([{ name: 'table-coral' }, { name: 'shell-bowl', scale: 0.42 }], 0.9, 0.4)]);
    },
    sounds: [1500, 3100].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}
