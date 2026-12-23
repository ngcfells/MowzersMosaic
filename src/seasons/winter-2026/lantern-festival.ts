/**
 * The Lantern Festival, the fifteenth day of the Chinese new year and its first full moon: lanterns everywhere, riddles on slips of paper
 * hung from them, and sweet rice balls. In Pingxi in Taiwan lanterns rise into the sky.
 *
 * - New puzzle: sky lanterns lift the tiles; or lanterns with riddles come down, and the tiles go up with them.
 * - Win: a sky full of lanterns; or a bowl of rice balls. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaDrift } from '../../ui/sea-art';
import {
  SITTING, SKY_MS, WORDS_Y, lanternSky, openScene, playHits, playUnderSea, riseUp, roomUnder, skyLantern, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type RiddleVariant = ShuffleVariant<'riddles'>;
export type RiddlePlan = ScenePlan<RiddleVariant>;

const PAPERS = [['#ff8a5a', '#a3301c'], ['#ffc95e', '#a8650c'], ['#ff9ab4', '#a32c5e'], ['#b8e08a', '#3f7a2c']] as const;
const rising = (index: number): string => skyLantern(PAPERS[index % 4]![0], PAPERS[index % 4]![1]);

/** A lantern of six sides with a slip of paper hung from it, 60 x 110. The riddle is only lines and a question mark. */
const riddle = (index: number, cord = 0): string => {
  const [glow, edge] = [['#ffb06b', '#b3201c'], ['#ffd98a', '#c8402c'], ['#ffc4a8', '#a3183c']][index % 3]!;
  return svg('0 0 60 110', `<path d="M30 ${-cord} V8" stroke="#6b4a12" stroke-width="2"/><path d="M12 8 H48 L54 14 H6 Z M6 52 H54 L48 58 H12 Z" fill="${edge}" stroke="#4a0c10" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 14 H52 V52 H8 Z" fill="${glow}" stroke="#4a0c10" stroke-width="1.8"/><path d="M22 14 V52 M38 14 V52" stroke="${edge}" stroke-width="2.2"/><g fill="none" stroke="${edge}" stroke-width="1.7"><circle cx="30" cy="33" r="5"/><path d="M15 26 V40 M45 26 V40"/></g><g class="riddle-slip"><path d="M30 58 V64" stroke="#6b4a12" stroke-width="1.6"/><path d="M19 64 H41 V106 H19 Z" fill="#fff6dc" stroke="#8a5c10" stroke-width="1.5"/><path d="M25 74 C25 67 36 67 35 75 C34 80 30 80 30 86 M30 92 v1" fill="none" stroke="#b3201c" stroke-width="3" stroke-linecap="round"/><path d="M23 100 H37" stroke="#b9a87a" stroke-width="1.6"/></g>`);
};

export function planRiddles(stage: SceneStage, random: Random = Math.random, variant: RiddleVariant = 'sky-lanterns'): RiddlePlan {
  return variant === 'riddle-lanterns'
    ? spotPlan(stage, random, variant, { count: 11, per: 6, reach: 2.4, wait: 900 }, 'tok')
    : spotPlan(stage, random, variant, { count: 14, per: 5, reach: 2.2, wait: 420 }, 'candle');
}

export function playRiddles(layer: HTMLElement, plan: RiddlePlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'lift');
  const size = stage.tiles[0]?.size ?? 30;
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    if (plan.variant === 'riddle-lanterns') {
      const tall = size * 3.6;
      const box = fixedBox('season-spot riddle-lantern', x, y, tall * (60 / 110), tall);
      box.innerHTML = riddle(index, 900);
      layer.append(box);
      animate(box, [
        { opacity: 0, transform: `translateY(${(-size * 6).toFixed(1)}px)`, easing: 'ease-out' },
        { opacity: 1, offset: 0.12 },
        { opacity: 1, transform: 'none', offset: 0.36, easing: 'ease-in-out' },
        { opacity: 1, transform: 'none', offset: 0.6, easing: 'ease-in' },
        { opacity: 0, transform: `translateY(${(-size * 6).toFixed(1)}px)` },
      ], at, 1750);
      const slip = box.querySelector('.riddle-slip');
      if (slip) animate(slip, [{ transform: 'rotate(-15deg)' }, { transform: 'rotate(15deg)' }, { transform: 'rotate(-15deg)' }], at, 700, 'ease-in-out', 3);
      continue;
    }
    const tall = size * 2.6;
    const lean = index % 2 ? 6 : -6;
    const box = fixedBox('season-spot lift-lantern', x, y, tall * 0.75, tall);
    box.innerHTML = rising(index);
    layer.append(box);
    animate(box, [
      { opacity: 0, transform: `translateY(${(size * 2.6).toFixed(1)}px) rotate(${lean}deg)`, easing: 'ease-out' },
      { opacity: 1, transform: 'none', offset: 0.3 },
      { opacity: 1, transform: `translateY(${(-size * 1.4).toFixed(1)}px) rotate(${-lean}deg)`, offset: 0.62, easing: 'ease-in' },
      { opacity: 0, transform: `translateY(${(-size * 5).toFixed(1)}px) rotate(${lean}deg)` },
    ], at, 1900);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const BOWL_MS = 8000;
const GREETING = 'Happy Lantern Festival!';

export interface HillPlan {
  hills: number;
  cats: { x: number; height: number }[];
}

export function planHill(view: Size, floor: number): HillPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.32, view.width * 0.2), 28, 130);
  const count = clamp(Math.floor(view.width / (height * 1.5)), 2, 7);
  return { hills: room * 0.3, cats: Array.from({ length: count }, (_, index) => ({ x: (view.width * (index + 0.5)) / count, height })) };
}

export function playLanternSky(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-lantern-night', SKY_MS, (scene, view, floor) => {
    const { hills, cats } = planHill(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    lanternSky(scene, view, floor, random, rising);
    const ground = fixedBox('season-prop lantern-hills', view.width / 2, floor - hills / 2 + 1, view.width, hills);
    ground.innerHTML = '<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 20 V11 C12 2 22 5 30 12 C40 1 54 0 64 11 C72 4 84 3 100 12 V20 Z" fill="#1a1636"/></svg>';
    scene.append(ground);
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'lantern-cat', x, floor, height * SITTING, height, catSitSvg(paint + index, 'happy'));
      riseUp(cat, 200 + index * 130);
      animate(cat, [{ rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-3deg' }], index * 170, 2400, 'ease-in-out', 3);
    }
    showWords(scene, WORDS_Y, GREETING, '', 2400, SKY_MS - 300, 'is-lantern-words');
    return [500, 1300, 2100, 2900, 3700, 4500].map((at, index): SoundCue => ({ at, sound: index % 2 ? 'pluck' : 'candle' }));
  });
}

export interface BowlPlan {
  bowl: { x: number; width: number; height: number };
  balls: { x: number; y: number; size: number; at: number; color: string }[];
  lanterns: { x: number; y: number; height: number }[];
  cats: { x: number; height: number }[];
}

export function planBowl(view: Size, floor: number): BowlPlan {
  const room = roomUnder(floor);
  const width = clamp(Math.min(view.width * 0.5, room * 0.95), 90, 380);
  const height = width * 0.46;
  const size = width * 0.2;
  const top = floor - height * 0.9;
  const spots = [[-1.3, 0], [0, 0.12], [1.3, 0], [-0.65, -0.3], [0.65, -0.3], [-1.9, -0.12], [1.9, -0.12]] as const;
  const cat = clamp(Math.min(room * 0.46, view.width * 0.2), 30, 160);
  const lamp = clamp(room * 0.3, 34, 170);
  const count = clamp(Math.round(view.width / (lamp * 1.1)), 3, 11);
  return {
    bowl: { x: view.width / 2, width, height },
    balls: spots.map(([column, row], index) => ({ x: view.width / 2 + column * size * 0.9, y: top + row * size, size, at: 1300 + index * 340, color: ['#ffffff', '#ffc4d3', '#ffffff', '#c9e8a8', '#ffe3a0', '#ffffff', '#ffc4d3'][index]! })),
    lanterns: Array.from({ length: count }, (_, index) => ({ x: (view.width * (index + 0.5)) / count, y: floor - room - 6 + (index % 2) * lamp * 0.14, height: lamp })),
    cats: [-1, 1].map((side) => ({ x: view.width / 2 + side * Math.min(width / 2 + cat * 0.44, view.width / 2 - cat * SITTING * 0.5), height: cat })),
  };
}

const BOWL_BACK = svg('0 0 200 92', '<ellipse cx="100" cy="16" rx="96" ry="15" fill="#7a3a1c" stroke="#4a0c10" stroke-width="3"/><ellipse cx="100" cy="18" rx="86" ry="11" fill="#d98a4a"/>');
const BOWL_FRONT = svg('0 0 200 92', '<path d="M4 16 C6 62 50 86 100 86 C150 86 194 62 196 16 C186 34 14 34 4 16 Z" fill="#d1303a" stroke="#4a0c10" stroke-width="3" stroke-linejoin="round"/><path d="M70 85 H130 L126 92 H74 Z" fill="#b3202c" stroke="#4a0c10" stroke-width="2.4"/><path d="M22 46 C34 38 44 54 56 46 C68 38 78 58 90 50 C102 42 112 58 124 50 C136 42 146 52 158 46 C166 42 172 46 178 44" fill="none" stroke="#ffd75e" stroke-width="4" stroke-linecap="round"/>');

export function playBowl(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-lantern-night', BOWL_MS, (scene, view, floor) => {
    const { bowl, balls, lanterns, cats } = planBowl(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, y, height }] of lanterns.entries()) {
      const lamp = fixedBox('season-prop riddle-hung', x, y + height / 2, height * (60 / 110), height);
      lamp.innerHTML = riddle(index, 400);
      scene.append(lamp);
      animate(lamp, [{ transform: `translateY(${(-height * 1.6).toFixed(0)}px)` }, { transform: 'translateY(4%)', offset: 0.8 }, { transform: 'none' }], 100 + (index % 3) * 150, 800, 'ease-out');
      animate(lamp, [{ rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-3deg' }], 0, 2200 + (index % 4) * 160, 'ease-in-out', 4);
    }
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'lantern-cat', x, floor, height * SITTING, height, catSitSvg(paint + index * 2, 'happy'));
      riseUp(cat, 350 + index * 200);
      animate(cat, [{ rotate: '0deg' }, { rotate: `${index ? -6 : 6}deg` }, { rotate: '0deg' }], 4200 + index * 180, 1100, 'ease-in-out', 2);
    }
    riseUp(stand(scene, 'rice-bowl', bowl.x, floor, bowl.width, bowl.height, BOWL_BACK), 200, 600);
    const sounds: SoundCue[] = [{ at: 600, sound: 'thud' }];
    for (const { x, y, size, at, color } of balls) {
      const ball = stand(scene, 'rice-ball', x, y + size * 0.4, size, size, `<div class="season-fill" style="--ball:${color}"></div>`);
      animate(ball, [{ opacity: 0, transform: `translateY(${(-size * 3).toFixed(0)}px)` }, { opacity: 1, offset: 0.25 }, { transform: 'translateY(14%) scale(1.080, 0.9)', offset: 0.72 }, { opacity: 1, transform: 'none' }], at, 560, 'ease-in');
      animate(ball, [{ translate: '0 0' }, { translate: '0 -5%' }, { translate: '0 0' }], at + 600, 1500, 'ease-in-out', 4);
      sounds.push({ at: at + 400, sound: 'bubble' });
    }
    riseUp(stand(scene, 'rice-bowl', bowl.x, floor, bowl.width, bowl.height, BOWL_FRONT), 200, 600);
    showWords(scene, WORDS_Y, GREETING, '', 2500, BOWL_MS - 300, 'is-lantern-words');
    return sounds;
  });
}

/** The lantern jelly is painted red; the other colors come from it. Each with the color of its light. */
const JELLY_COLORS = [
  ['', '255 190 150'],
  ['filter:hue-rotate(28deg) saturate(1.1) brightness(1.1)', '255 220 130'],
  ['filter:hue-rotate(-32deg) brightness(1.12)', '255 170 200'],
  ['filter:hue-rotate(95deg) brightness(1.05)', '190 255 170'],
  ['filter:hue-rotate(-80deg) brightness(1.1)', '220 180 255'],
  ['filter:hue-rotate(-150deg) brightness(1.15)', '160 220 255'],
] as const;

/** The slip of paper with its riddle (only lines and a question mark), which the sea folk tied to a jelly: 26 x 52, hung from its top. */
const SLIP = svg('17 56 26 52', '<path d="M30 58 V64" stroke="#6b4a12" stroke-width="1.6"/><path d="M19 64 H41 V106 H19 Z" fill="#fff6dc" stroke="#8a5c10" stroke-width="1.5"/><path d="M25 74 C25 67 36 67 35 75 C34 80 30 80 30 86 M30 92 v1" fill="none" stroke="#b3201c" stroke-width="3" stroke-linecap="round"/><path d="M23 100 H37" stroke="#b9a87a" stroke-width="1.6"/>');

export function playLanternSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-lantern-words',
    // The lanterns of the sea are round jellies of many colors, each with a light inside. Small ones rise, as the sky
    // lanterns did; five hang in a row, and each of those carries a riddle on a slip of paper.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, JELLY_COLORS.map(([style], index) => ({ name: 'jelly-lantern' as const, pulse: 1900 + index * 90, style })), { count: 9, size: [0.08, 0.12], band: [0.12, 0.46], sink: [-0.26, -0.1], light: '255 214 150' });
      const hung = hangLanterns(scene, view, floor, room, [0.1, 0.3, 0.5, 0.7, 0.9].map((at, index) => ({ name: 'jelly-lantern', at, up: 0.5 - (index % 2) * 0.06, height: 0.4, light: JELLY_COLORS[index]![1], style: JELLY_COLORS[index]![0] })));
      for (const [index, box] of hung.entries()) {
        box.insertAdjacentHTML('beforeend', `<div class="riddle-slip" style="position:absolute;left:31%;top:47%;width:38%;height:44%;transform-origin:50% 0">${SLIP}</div>`);
        animate(box.lastElementChild!, [{ rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '-5deg' }], index * 200, 2800, 'ease-in-out', 4);
      }
    },
    sounds: [1700, 2300, 2900, 3500].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}
