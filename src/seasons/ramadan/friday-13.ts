/**
 * Friday the 13th: at least once in every year, three times at most, in any month there is. In this game it is a lucky day,
 * because the cats say so: black cats bring luck, and every sign of bad luck turns out well. The day of the calendar and its old
 * superstitions only: nothing scary, and nothing out of any film.
 *
 * - New puzzle: black cats cross the board's path and the tiles run after them; or horseshoes are pitched at the board.
 * - Win: thirteen black cats come to a fence under the moon, one by one; or a black cat walks under a ladder, an umbrella is open
 *   indoors, and clovers rain down. Under the sea thirteen small jellies light up one after another.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat, catHold, catSideSvg } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { glide, seaDrift, seaGlow, seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, fall, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  trot, waving, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type LuckVariant = ShuffleVariant<'luck'>;
export type LuckPlan = ScenePlan<LuckVariant>;

const LINE = '#15131f';
const THIRTEEN = 13;
const GREETING = 'Lucky thirteen!';
/** The black coat. */
const BLACK = CAT_FACES.findIndex(({ fur }) => fur === '#2e2c2a');
/** Every coat that is not dark, for the others beside a black cat. */
const LIGHT = CAT_FACES.flatMap(({ fur }, paint) => (fur < '#7' ? [] : [paint]));

const horseshoe = svg(
  '0 0 60 60',
  `<path d="M12 8 C2 30 8 56 30 56 C52 56 58 30 48 8 L37 11 C44 28 40 43 30 43 C20 43 16 28 23 11 Z" fill="#c4ccda" stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 14 C8 32 13 50 28 52" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/><g fill="${LINE}"><circle cx="16" cy="20" r="2"/><circle cx="14.6" cy="32" r="2"/><circle cx="20" cy="45" r="2"/><circle cx="30" cy="49.6" r="2"/><circle cx="40" cy="45" r="2"/><circle cx="45.4" cy="32" r="2"/><circle cx="44" cy="20" r="2"/></g>`,
);

const CLANK_WAIT = 420;

export function planLuck(stage: SceneStage, random: Random = Math.random, variant: LuckVariant = 'black-cats'): LuckPlan {
  if (variant === 'horseshoes') {
    const plan = spotPlan(stage, random, variant, { count: THIRTEEN, per: 5, reach: 2.2, wait: CLANK_WAIT }, 'clank');
    // It is heard when it lands.
    return { ...plan, sounds: plan.sounds.map(({ at, sound }) => ({ at: at + CLANK_WAIT, sound })) };
  }
  return crossingPlan(stage, random, variant, { aspect: 0.6, widest: 0.46, ms: 2300, every: 1750 }, ({ enterAt, exitAt }) => [0.2, 0.5, 0.8].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'hop' })), 0.1);
}

export function playLuck(layer: HTMLElement, plan: LuckPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'horseshoes' ? 'knock' : 'follow');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 1.9, 40, 110);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const box = spotBox(layer, 'horseshoe', x, y, wide, wide, `<div class="season-fill">${horseshoe}</div>`, at, 1500);
    const side = index % 2 ? 1 : -1;
    animate(box.firstElementChild!, [{ transform: `translate(${(side * wide * 1.6).toFixed(0)}px, ${(-wide * 3.4).toFixed(0)}px) rotate(${side * 540}deg)`, easing: 'ease-in' }, { transform: 'none', offset: 0.28 }, { transform: `translateY(${(-wide * 0.18).toFixed(0)}px) rotate(${-side * 9}deg)`, offset: 0.4 }, { transform: 'none', offset: 0.52 }, { transform: 'none' }], at, 1500);
  }
  for (const pass of plan.passes) {
    const span = pass.exitAt - pass.enterAt;
    trot(passBox(layer, pass, 'black-cat', catSideSvg(BLACK)), pass.enterAt, span, 340);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const FENCE_MS = 8800;
export const LADDER_MS = 8400;
/** The first of the thirteen comes now, and each of the others this much later. */
export const FIRST_CAT = 700;
export const CAT_EVERY = 330;
const ALL_HERE = FIRST_CAT + (THIRTEEN - 1) * CAT_EVERY + 500;

export interface FencePlan {
  moon: { x: number; y: number; size: number };
  /** How high the fence is. */
  fence: number;
  /** Thirteen, the ones on the fence first; `foot` is how far over the sheet they sit. */
  cats: { x: number; foot: number; height: number }[];
}

export function planFence(view: Size, floor: number): FencePlan {
  const room = roomUnder(floor);
  const fence = room * 0.34;
  // Seven on the fence and six before it; all on the fence where the page is wide enough for that.
  const wide = view.width / (THIRTEEN * SITTING) >= Math.min(room * 0.42, 74);
  const above = wide ? THIRTEEN : 7;
  const height = clamp(Math.min(room * (wide ? 0.44 : 0.34), (view.width * 0.97) / (above * SITTING)), 18, 150);
  const row = (count: number, foot: number) => {
    const step = Math.min((view.width * 0.97) / count, height * 1.05);
    return Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * step, foot, height }));
  };
  const size = clamp(room * 0.62, 70, 320);
  return {
    moon: { x: view.width * 0.5, y: floor - room + size * 0.5, size },
    fence,
    cats: [...row(above, fence), ...(wide ? [] : row(THIRTEEN - above, 0))],
  };
}

function fenceSvg(width: number, height: number): string {
  const count = Math.round(width / 26);
  const step = width / count;
  const boards = Array.from({ length: count }, (_, index) => `<path d="M${(index * step + 1.5).toFixed(1)} ${height} V${(height * 0.08).toFixed(1)} H${((index + 1) * step - 1.5).toFixed(1)} V${height} Z" fill="${index % 3 === 1 ? '#7d8fae' : '#8b9dbb'}" stroke="#39475f" stroke-width="1.6"/>`).join('');
  return `<svg viewBox="0 0 ${width.toFixed(1)} ${height.toFixed(1)}" aria-hidden="true" focusable="false">${boards}<path d="M0 ${(height * 0.05).toFixed(1)} H${width.toFixed(1)} M0 ${(height * 0.62).toFixed(1)} H${width.toFixed(1)}" stroke="#39475f" stroke-width="8"/><path d="M0 ${(height * 0.05).toFixed(1)} H${width.toFixed(1)} M0 ${(height * 0.62).toFixed(1)} H${width.toFixed(1)}" stroke="#a9b9d4" stroke-width="5"/></svg>`;
}

const clover = svg(
  '0 0 40 40',
  `<path d="M20 21 C22 28 24 33 28 38" fill="none" stroke="#1d5a2c" stroke-width="3" stroke-linecap="round"/>${[45, 135, 225, 315].map((turn) => `<path d="M20 20 C10 15 9 4 15 3 C18 2.4 20 5 20 7 C20 5 22 2.4 25 3 C31 4 30 15 20 20 Z" fill="#56b364" stroke="#1d5a2c" stroke-width="1.6" stroke-linejoin="round" transform="rotate(${turn} 20 20)"/>`).join('')}`,
);
const luck = () => ({ className: 'lucky-clover', html: clover });

export function playFence(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-lucky-night', FENCE_MS, (scene, view, floor) => {
    const { moon, fence, cats } = planFence(view, floor);
    const glow = fixedBox('season-glow lucky-glow', moon.x, moon.y, moon.size * 2.1, moon.size * 2.1);
    const disc = fixedBox('lucky-moon', moon.x, moon.y, moon.size, moon.size);
    scene.append(glow, disc);
    for (const part of [glow, disc]) animate(part, [{ opacity: 0 }, { opacity: 1 }], 0, 800);
    const seat = (index: number) => {
      const { x, foot, height } = cats[index]!;
      const cat = stand(scene, 'lucky-black-cat', x, floor - foot + (foot ? 3 : 0), height * SITTING, height, `<div class="season-fill">${dressedCat(BLACK, '', 'happy')}</div>`);
      const at = FIRST_CAT + index * CAT_EVERY;
      animate(cat, [{ opacity: 0, transform: 'translateY(38%)' }, { opacity: 1, transform: 'translateY(-14%)', offset: 0.6 }, { opacity: 1, transform: 'none' }], at, 480, 'ease-out');
      // When all are there they sway together.
      const lean = 7;
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `rotate(${lean}deg)` }, { transform: 'none' }, { transform: `rotate(${-lean}deg)` }, { transform: 'none' }], ALL_HERE + 200, 1400, 'ease-in-out', 3);
    };
    // Who sits on the fence is behind its top board, who sits before it comes later.
    const above = cats.filter(({ foot }) => foot > 0).length;
    for (let index = 0; index < above; index += 1) seat(index);
    stand(scene, 'lucky-fence', view.width / 2, floor, view.width, fence, fenceSvg(view.width, fence));
    for (let index = above; index < cats.length; index += 1) seat(index);
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 34), 10, 40), size: [14, 24], from: ALL_HERE, to: ALL_HERE + 1100, ms: 2300, turn: 220 }, luck);
    showWords(scene, WORDS_Y, GREETING, '', ALL_HERE + 100, FENCE_MS - 300, 'is-lucky');
    return [...cats.map((_, index): SoundCue => ({ at: FIRST_CAT + index * CAT_EVERY, sound: 'pluck' })), { at: ALL_HERE + 100, sound: 'jingle' }];
  });
}

/** A stepladder that stands open, 120 x 160, seen from the side: a cat can walk through under it. */
const ladder = svg(
  '0 0 120 160',
  `<g stroke="${LINE}" stroke-linecap="round"><path d="M66 12 L108 158" stroke-width="9"/><path d="M66 12 L108 158" stroke="#c98f45" stroke-width="5.4"/><path d="M54 12 L12 158" stroke-width="10"/><path d="M54 12 L12 158" stroke="#e8b566" stroke-width="6.4"/></g><path d="M31 94 H87" stroke="${LINE}" stroke-width="3"/><g fill="#e8b566" stroke="${LINE}" stroke-width="2"><path d="M38 42 H54 V48 H36 Z M29 72 H46 V78 H27 Z M20 104 H38 V110 H18 Z M11 134 H30 V140 H9 Z"/><path d="M42 6 H78 V15 H42 Z"/></g>`,
);

/** An umbrella held up by a sitting cat: open, and indoors. */
const umbrella = (paint: number): string => {
  const coat = catCoat(paint);
  return waving(coat) + catHold(
    coat,
    `<g stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"><path d="M46 46 V-14" stroke-width="2.6" stroke-linecap="round"/><path d="M14 -10 C18 -38 74 -38 78 -10 C73 -15 67 -15 62 -10 C57 -15 51 -15 46 -10 C41 -15 35 -15 30 -10 C25 -15 19 -15 14 -10 Z" fill="#58b8a0"/><path d="M30 -10 C32 -24 38 -31 46 -31 C54 -31 60 -24 62 -10 C57 -15 51 -15 46 -10 C41 -15 35 -15 30 -10 Z" fill="#f6e27a"/></g>`,
    [[1, [46, 35]]],
  );
};
/** The umbrella reaches this much over its cat, for a cat's height of one, and this far out to our right of its middle. */
const UMBRELLA_OVER = 33 / 64;

export interface LadderPlan {
  ladder: { x: number; width: number; height: number };
  walker: { height: number; from: number; to: number };
  /** The cat on the top step. */
  top: { height: number };
  cats: { x: number; height: number }[];
}

export function planLadder(view: Size, floor: number): LadderPlan {
  const room = roomUnder(floor);
  const top = clamp(Math.min(room * 0.3, view.width * 0.2), 26, 140);
  const height = room - top * 1.02;
  const width = Math.min((height * 120) / 160, view.width * 0.44);
  const tall = Math.min(height, (width * 160) / 120);
  const cat = clamp(Math.min(room * 0.36, view.width * 0.19), 26, 150);
  return {
    ladder: { x: view.width / 2, width, height: tall },
    walker: { height: tall * 0.34, from: -tall * 0.4, to: view.width + tall * 0.4 },
    top: { height: top },
    cats: [-1, 1].map((side) => ({ x: view.width / 2 + side * (width / 2 + Math.min((view.width - width) / 4, cat * 1.4) - (side === 1 ? cat * 0.12 : 0)), height: cat })),
  };
}

export function playLadder(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-lucky-day', LADDER_MS, (scene, view, floor) => {
    const plan = planLadder(view, floor);
    const { width, height, x } = plan.ladder;
    // The black cat walks under it from one side to the other, in no hurry.
    const size = plan.walker.height;
    const walker = fixedBox('season-prop black-cat', 0, floor - size / 2, size / 0.6, size);
    walker.innerHTML = catSideSvg(BLACK);
    const from = 900;
    const ms = 5200;
    const paint = Math.floor(random() * LIGHT.length);
    const coatOf = (index: number) => LIGHT[(paint + index) % LIGHT.length]!;
    const top = stand(scene, 'lucky-top-cat', x, floor - height * 0.955, plan.top.height * SITTING, plan.top.height, `<div class="season-fill">${dressedCat(coatOf(0), '', 'happy')}</div>`);
    animate(top.firstElementChild!, [{ transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'none' }, { transform: 'rotate(-5deg)' }, { transform: 'none' }], 400, 1900, 'ease-in-out', 4);
    for (const [index, { x: place, height: tall }] of plan.cats.entries()) {
      const coat = coatOf(1 + index);
      const cat = stand(scene, 'lucky-guest', place, floor, tall * SITTING, tall, `<div class="season-fill">${index ? dressedCat(coat, umbrella(coat), 'happy', 'up', BEARING) : dressedCat(coat, '', 'happy')}</div>`);
      riseUp(cat, 300 + index * 250, 650, index ? UMBRELLA_OVER : 0);
    }
    // In front of the two guests, and between the legs of the ladder.
    scene.append(walker);
    animate(walker, [{ transform: `translateX(${plan.walker.from.toFixed(1)}px)` }, { transform: `translateX(${plan.walker.to.toFixed(1)}px)` }], from, ms);
    trot(walker, from, ms, 520);
    stand(scene, 'lucky-ladder', x, floor, width, height, ladder);
    const middle = from + ms / 2;
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 26), 13, 50), size: [14, 26], from: middle, to: middle + 2000, ms: 2300, turn: 220 }, luck);
    showWords(scene, WORDS_Y, 'Lucky you!', '', middle, LADDER_MS - 300, 'is-lucky');
    return [...[0.1, 0.24, 0.38].map((share): SoundCue => ({ at: from + ms * share, sound: 'hop' })), { at: middle, sound: 'jingle' }, { at: middle + 1500, sound: 'jingle' }];
  });
}

/* ---------- Under the sea ---------- */

/** Where the thirteen are: shares of the width, and of the room over the floor. They make an arch, the seventh at its top. */
export const ARCH = Array.from({ length: THIRTEEN }, (_, index) => {
  const turn = Math.PI * (index / (THIRTEEN - 1));
  return [0.5 - Math.cos(turn) * 0.44, 0.44 + Math.sin(turn) * 0.42] as const;
});
const FIRST_LIGHT = 900;
const LIGHT_EVERY = 230;

export function playLuckySea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-lucky',
    props: [seaGrowth('weed-dulse', 0.12, 0.34, 0, 'filter:hue-rotate(110deg)'), seaGrowth('seagrass-tuft', 0.5, 0.36, 1), seaGrowth('weed-dulse', 0.88, 0.34, 2, 'filter:hue-rotate(110deg)')],
    more: ({ scene, view, floor, room }) => {
      const size = clamp(Math.min(room * 0.15, view.width * 0.1), 18, 70);
      const boxes = glide(scene, ARCH.map(([at, up], index) => ({ name: 'jelly-gold', x: view.width * at, y: floor - room * up, size, dx: index % 2 ? 5 : -5, dy: -room * 0.02, pulse: 2300 + (index % 3) * 260, at: FIRST_LIGHT + index * LIGHT_EVERY, style: 'position:relative' }) as const));
      for (const box of boxes) box.insertAdjacentHTML('afterbegin', seaGlow('255 226 120', 'left:-60%;top:-45%;width:220%;height:190%', 0.55));
      seaDrift(scene, view, floor, room, random, [{ name: 'weed-clover' }], { count: 13, size: [0.05, 0.08], band: [0.3, 0.8], sink: [0.02, 0.1], turn: 40 });
    },
    sounds: Array.from({ length: THIRTEEN }, (_, index) => ({ at: FIRST_LIGHT + index * LIGHT_EVERY, sound: index % 3 === 0 ? ('pluck' as const) : ('bubble' as const) })),
  }, random);
}
