/**
 * International Cat Day, August 8.
 *
 * - New puzzle: boxes are delivered, a cat sits in every one, and the tiles go in with it; or it is time for the zoomies.
 * - Win: a cat tower fills up; or a portrait of everyone. And under the sea.
 */
import type { SoundCue, VoiceCue } from '../../audio/engine';
import { clamp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catHeadSvg, catSideSvg } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { artWide, glide } from '../../ui/sea-art';
import {
  SITTING, WORDS_Y, crossingPlan, dressedCat, openScene, passBox, playHits, playUnderSea, roomUnder, spotPlan, stand, svg, trot,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type BoxVariant = ShuffleVariant<'boxes'>;
export type BoxPlan = ScenePlan<BoxVariant>;

export function planBoxes(stage: SceneStage, random: Random = Math.random, variant: BoxVariant = 'boxes'): BoxPlan {
  if (variant === 'zoomies') {
    return crossingPlan(stage, random, variant, { aspect: 0.6, fill: 0.98, widest: 0.42, lanes: 6, ms: 950, every: 900, start: 100 }, ({ enterAt, exitAt }) => [
      { at: enterAt + 60, sound: 'scuttle' },
      { at: (enterAt + exitAt) / 2, sound: 'swish' },
    ]);
  }
  const plan = spotPlan(stage, random, variant, { count: 8, per: 7, reach: 3.4, wait: 780, inward: true, first: 250 }, 'thud');
  // The cats take turns: one box creaks as its cat sits down, the cat in the next is heard.
  plan.voices = [];
  for (const [index, { at }] of plan.spots.entries()) {
    if (index % 2 === 1) plan.sounds.push({ at: at + 780, sound: 'squeak' });
    else plan.voices.push({ at: at + 780, voice: 'trill', rate: 0.96 + 0.04 * (index % 3), level: 0.45 });
  }
  plan.sounds.sort((a, b) => a.at - b.at);
  return plan;
}

const LINE = '#6b4522';
/** The back of an open box and its flaps, and the front of it: 80 x 60 each. The cat goes in between. */
const BOX_BACK = `<path d="M12 22 L2 8 L30 12 L36 22 Z M68 22 L78 8 L50 12 L44 22 Z" fill="#e2b77c" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/><path d="M10 22 H70 V34 H10 Z" fill="#8c5f33" stroke="${LINE}" stroke-width="2"/>`;
const BOX_FRONT = `<path d="M8 24 H72 L69 60 H11 Z" fill="#d3a263" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/><path d="M34 24 H46 V38 L43 36 L40 38.5 L37 36 L34 38 Z" fill="#efd9a8" stroke="${LINE}" stroke-width="1.2"/><g fill="${LINE}" opacity="0.75"><circle cx="54" cy="46" r="1.8"/><circle cx="58.5" cy="44.5" r="1.8"/><circle cx="63" cy="46" r="1.8"/><path d="M55 52 C55 47.5 62 47.5 62 52 C62 54.5 55 54.5 55 52 Z"/></g>`;
const boxSvg = (paint: number): string => svg('0 0 80 60', `${BOX_BACK}<g class="box-cat"><svg x="20" y="-14" width="40" height="40" overflow="visible">${catHeadSvg(paint, 'happy')}</svg></g>${BOX_FRONT}`);

export function playBoxes(layer: HTMLElement, plan: BoxPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'boxes' ? 'gather' : 'knock');
  const size = clamp((stage.tiles[0]?.size ?? 30) * 2.6, 70, 130);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const box = fixedBox('season-spot cat-box', x, y, size, size * 0.75);
    box.innerHTML = boxSvg(plan.paint + index);
    layer.append(box);
    const ms = Math.min(2500, plan.duration - at);
    // It lands with a bump; the cat is in it before anyone has seen it go.
    animate(box, [{ opacity: 0, transform: `translateY(${(-size * 1.8).toFixed(0)}px) rotate(-8deg)`, easing: 'ease-in' }, { opacity: 1, offset: 0.06 }, { transform: 'none', offset: 0.12 }, { transform: 'scale(1.08, 0.88)', offset: 0.16 }, { transform: 'none', offset: 0.22 }, { opacity: 1, transform: 'none', offset: 0.9 }, { opacity: 0, transform: 'scale(0.5)' }], at - 300, ms + 300);
    const cat = box.querySelector('.box-cat');
    if (cat) animate(cat, [{ transform: 'translateY(34px)' }, { transform: 'translateY(34px)', offset: 0.2 }, { transform: 'translateY(-4px)', offset: 0.3 }, { transform: 'none', offset: 0.36 }, { transform: 'none', offset: 0.86 }, { transform: 'translateY(34px)' }], at - 100, ms);
  }
  for (const [index, pass] of plan.passes.entries()) {
    const cat = passBox(layer, pass, 'zoomy-cat', catSideSvg(plan.paint + index), 3, 0.12);
    trot(cat, pass.enterAt, pass.exitAt - pass.enterAt, 170);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const TOWER_MS = 7800;
export const PORTRAIT_MS = 7600;
export const FLASH_AT = 3600;
const GREETING = 'Happy Cat Day!';

export interface TowerPlan {
  /** The height of a cat. */
  cat: number;
  /** Where each stands, the lowest first, and when it comes. */
  shelves: { x: number; y: number; at: number }[];
  post: { x: number; top: number; width: number }[];
}

export function planTower(view: Size, floor: number): TowerPlan {
  const room = roomUnder(floor);
  // Two posts with shelves that take turns; more to a side where the page is wide and low.
  const levels = room > 230 ? 4 : room > 150 ? 3 : 2;
  const cat = clamp(Math.min((room / levels) * 0.86, view.width * 0.21), 30, 130);
  const step = Math.min(room / levels, cat * 1.35);
  const towers = clamp(Math.floor(view.width / (cat * 3.2)), 1, 4);
  const shelves: TowerPlan['shelves'] = [];
  const post: TowerPlan['post'] = [];
  for (let tower = 0; tower < towers; tower += 1) {
    const middle = (view.width * (tower + 0.5)) / towers;
    post.push({ x: middle, top: floor - step * (levels - 1), width: clamp(cat * 0.17, 7, 22) });
    for (let level = 0; level < levels; level += 1) {
      const side = level === levels - 1 ? 0 : level % 2 === 0 ? -1 : 1;
      shelves.push({ x: middle + side * cat * 0.62, y: floor - step * level, at: 0 });
      if (level === 0) shelves.push({ x: middle + cat * 0.62, y: floor, at: 0 });
    }
  }
  shelves.sort((a, b) => b.y - a.y || a.x - b.x);
  const every = Math.min(330, 3300 / shelves.length);
  for (const [index, shelf] of shelves.entries()) shelf.at = 800 + index * every;
  return { cat, shelves, post };
}

export function playTower(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-cat-day', TOWER_MS, (scene, view, floor) => {
    const { cat, shelves, post } = planTower(view, floor);
    for (const { x, top, width } of post) {
      const pole = stand(scene, 'cat-post', x, floor, width, floor - top, '');
      animate(pole, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 100, 700, 'ease-out');
    }
    const first = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, y, at }] of shelves.entries()) {
      if (y < floor - 1) {
        const board = fixedBox('cat-shelf', x, y + cat * 0.05, cat * 1.15, cat * 0.11);
        scene.append(board);
        animate(board, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 500 + index * 40, 400, 'ease-out');
      }
      const sitter = stand(scene, 'tower-cat', x, y, cat * SITTING, cat, dressedCat(first + index, ''));
      // It jumps up from below, over the edge.
      animate(sitter, [{ opacity: 0, transform: `translateY(${(cat * 1.1).toFixed(0)}px) scale(0.8)` }, { opacity: 1, transform: `translateY(${(-cat * 0.2).toFixed(0)}px) scale(1, 1.06)`, offset: 0.6 }, { opacity: 1, transform: 'scale(1.06, 0.93)', offset: 0.85 }, { opacity: 1, transform: 'none' }], at, 520, 'ease-out');
      animate(sitter, [{ rotate: '0deg' }, { rotate: `${index % 2 === 0 ? 4 : -4}deg` }, { rotate: '0deg' }], at + 700, 1700, 'ease-in-out', 3);
    }
    const last = shelves.at(-1)!.at;
    showWords(scene, WORDS_Y, GREETING, '', Math.min(last, TOWER_MS - 3400), TOWER_MS - 300, 'is-cat-day');
    return [
      ...shelves.map(({ at }, index): SoundCue => ({ at: at + 300, sound: index % 2 === 0 ? 'thud' : 'tok' })),
      // The first one up calls the others, and the last is glad to be there.
      { at: shelves[0]!.at + 450, voice: 'trill', rate: 1, level: 0.5 } as VoiceCue,
      { at: last + 700, voice: 'meow', rate: 1, level: 0.5 } as VoiceCue,
    ];
  });
}

export interface PortraitPlan {
  frame: { width: number; height: number };
  cats: { x: number; y: number; height: number }[];
}

/** Everyone in the game, one of each coat, in two rows. */
export function planPortrait(view: Size, floor: number): PortraitPlan {
  const room = roomUnder(floor);
  const height = Math.min(room * 0.96, view.width * 0.7, 420);
  const width = Math.min(view.width * 0.94, height * 1.75);
  const cat = Math.min(height * 0.5, width / 3.9);
  const back = 3;
  const front = CAT_FACES.length - back;
  const row = (count: number, y: number) => Array.from({ length: count }, (_, index) => ({ x: width / 2 + (index - (count - 1) / 2) * cat * 0.92, y, height: cat }));
  return { frame: { width, height }, cats: [...row(back, height * 0.62), ...row(front, height * 0.93)] };
}

export function playPortrait(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-cat-day', PORTRAIT_MS, (scene, view, floor) => {
    const { frame, cats } = planPortrait(view, floor);
    const picture = stand(scene, 'cat-portrait', view.width / 2, floor, frame.width, frame.height, '<i class="portrait-wall"></i>');
    const shift = Math.floor(random() * CAT_FACES.length);
    const sounds: SoundCue[] = [];
    for (const [index, { x, y, height }] of cats.entries()) {
      const cat = fixedBox('season-prop portrait-cat', x, y - height / 2, height * SITTING, height);
      cat.innerHTML = dressedCat(shift + index, '', index === 1 ? 'calm' : 'happy');
      picture.append(cat);
      const side = x < frame.width / 2 ? -1 : 1;
      const at = 500 + index * 300;
      animate(cat, [{ transform: `translateX(${(side * frame.width).toFixed(0)}px)` }, { transform: 'none' }], at, 700, 'ease-out');
      // They fidget until the flash, and then hold still.
      animate(cat, [{ rotate: '0deg' }, { rotate: `${side * 6}deg` }, { rotate: `${-side * 4}deg` }, { rotate: '0deg' }], at + 700, (FLASH_AT - at - 750) / 2, 'ease-in-out', 2);
      sounds.push({ at: at + 200, sound: 'scuttle' });
    }
    const border = document.createElement('i');
    border.className = 'portrait-frame';
    picture.append(border);
    animate(border, [{ opacity: 0, transform: 'scale(1.3)' }, { opacity: 1, transform: 'none' }], FLASH_AT + 250, 400, 'ease-in');
    const flash = document.createElement('div');
    flash.className = 'season-fill portrait-flash';
    scene.append(flash);
    animate(flash, [{ opacity: 0 }, { opacity: 0.85, offset: 0.15 }, { opacity: 0 }], FLASH_AT, 600);
    animate(picture, [{ transform: 'none' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(1.200deg)' }, { transform: 'none' }], FLASH_AT + 650, 600, 'ease-out');
    showWords(scene, WORDS_Y, GREETING, '', FLASH_AT + 400, PORTRAIT_MS - 300, 'is-cat-day');
    return [...sounds, { at: FLASH_AT, sound: 'shutter' } as SoundCue, { at: FLASH_AT + 650, sound: 'thud' } as SoundCue, { at: FLASH_AT + 1300, voice: 'meow', rate: 1, level: 0.5 } as VoiceCue];
  });
}

/** Ears on a band, for the crabs who would be cats for a day. The snail cat has its own. */
const EARS = svg('0 0 60 52', '<path d="M8 42 C16 32 44 32 52 42" fill="none" stroke="#3a3836" stroke-width="4" stroke-linecap="round"/><g stroke="#6b3a16" stroke-width="2" stroke-linejoin="round"><path d="M9 38 L12 14 L27 32 Z M51 38 L48 14 L33 32 Z" fill="#e8964a"/></g><path d="M13 33 L14.5 21 L22 31 Z M47 33 L45.5 21 L38 31 Z" fill="#f2a9b0"/>');

/** A box as wide as the snail cat, 110 x 87 around its picture of 100 x 87: what is behind it, and what is before it. */
const SNAIL_BOX_BACK = svg('0 0 110 87', `<path d="M12 56 L1 42 L36 45 L42 56 Z M98 56 L109 42 L74 45 L68 56 Z" fill="#e2b77c" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 55 H102 V70 H8 Z" fill="#8c5f33" stroke="${LINE}" stroke-width="1.8"/>`);
const SNAIL_BOX_FRONT = svg('0 0 110 87', `<path d="M6 60 H104 L100 88 H10 Z" fill="#d3a263" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/><path d="M8 64 H102" stroke="#e8c48f" stroke-width="1.6"/><path d="M48 60 H62 V73 L58.5 71 L55 73.5 L51.5 71 L48 73 Z" fill="#efd9a8" stroke="${LINE}" stroke-width="1.1"/><g fill="${LINE}" opacity="0.75"><circle cx="77" cy="73" r="1.9"/><circle cx="82" cy="71.4" r="1.9"/><circle cx="87" cy="73" r="1.9"/><path d="M78 80 C78 75 86 75 86 80 C86 82.6 78 82.6 78 80 Z"/></g>`);

/** The cat in the box is the snail cat (owner, 2026-12-23), and it takes the box along. */
export function playCatDaySea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-cat-day',
    hat: EARS,
    // The toy fish are cat toys, and stay: felt fish with a button eye and a little bell, each on a string under its cork
    // float. They bob in the water.
    more: ({ scene, view, floor, room }) => {
      const size = Math.min(room * 0.36, (view.width * 0.24) / artWide('toy-fish'));
      glide(scene, [
        { name: 'toy-fish', x: view.width * 0.3, y: floor - room * 0.74, size, dx: 8, dy: 6, at: 500 },
        { name: 'toy-fish', x: view.width * 0.74, y: floor - room * 0.78, size: size * 0.86, dx: -8, dy: 8, at: 800, style: 'filter:hue-rotate(150deg)' },
      ]);
      // The snail is a cat all the year round, and needs no ears.
      scene.querySelector('.is-snail .reef-hat')?.remove();
      const face = scene.querySelector('.is-snail .reef-face');
      for (const [side, html] of [['afterbegin', SNAIL_BOX_BACK], ['beforeend', SNAIL_BOX_FRONT]] as const) face?.insertAdjacentHTML(side, `<div class="snail-box">${html}</div>`);
    },
  }, random);
}

