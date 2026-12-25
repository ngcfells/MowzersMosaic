/**
 * Birthday: the one holiday that is on another day for everybody. The game asks nobody for the date: who has one, or knows
 * somebody who has, checks it. No age and no number anywhere.
 *
 * - New puzzle: presents pop open and the tiles jump out of the way; or cats carry a cake by.
 * - Win: a cake whose candles are lit one by one, and blown out when the wish is made; or a dark room, and then all the lights and
 *   everyone at once. Under the sea the sea folk stand round a pie of sea biscuit, with feather dusters that open like candles being lit.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, sitShoulder } from '../../ui/pets';
import { animate, fixedBox, lightFlame, showWords, vanishAt, type SceneStage } from '../../ui/scenes';
import { featherDusters, paintedHat, seaDrift, seaGrowth, seaThing } from '../../ui/sea-art';
import {
  SITTING, WORDS_Y, crossingPlan, dressedCat, fall, march, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  waving, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type GiftVariant = ShuffleVariant<'presents'>;
export type GiftPlan = ScenePlan<GiftVariant>;

const GREETING = 'Happy birthday!';
const LINE = '#4a1f45';
const COLORS = ['#ff7eb0', '#ffd257', '#5cc7ee', '#8bd97a', '#b795ff', '#ff9f5c'] as const;
const pick = (index: number): string => COLORS[index % COLORS.length]!;

/** A paper crown on the sitting cat, 50 x 64. */
const crown = (index: number): string =>
  `<g stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"><path d="M13.6 8.6 L12.4 -7 L19 -1 L25 -11 L31 -1 L37.6 -7 L36.4 8.6 C29 11.4 21 11.4 13.6 8.6 Z" fill="${pick(index + 1)}"/></g><g fill="${pick(index)}" stroke="${LINE}" stroke-width="0.8"><circle cx="12.4" cy="-7.4" r="2.2"/><circle cx="25" cy="-11.4" r="2.4"/><circle cx="37.6" cy="-7.4" r="2.2"/></g>`;
/** A crown stands this much over its cat, for a height of one. */
const CROWN_OVER = 14 / 64;

/** A present, 60 x 66. Its lid is the group `gift-lid`. */
const gift = (index: number): string => {
  const [box, ribbon] = [pick(index), pick(index + 2)];
  return svg('0 0 60 66', `<g stroke="${LINE}" stroke-width="2" stroke-linejoin="round"><path d="M7 28 H53 V63 H7 Z" fill="${box}"/><path d="M25 28 H35 V63 H25 Z" fill="${ribbon}"/><g class="gift-lid"><path d="M3 18 H57 V30 H3 Z" fill="${box}"/><path d="M25 18 H35 V30 H25 Z" fill="${ribbon}"/><path d="M30 18 C20 18 10 12 14 6 C18 1 28 8 30 18 C32 8 42 1 46 6 C50 12 40 18 30 18 Z" fill="${ribbon}"/></g></g>`);
};

const candle = (x: number, foot: number, tall: number, index: number): string =>
  `<path d="M${x - 2.6} ${foot} V${foot - tall} H${x + 2.6} V${foot} Z" fill="${pick(index)}" stroke="${LINE}" stroke-width="1.2"/><path d="M${x - 2.6} ${foot - tall * 0.3} L${x + 2.6} ${foot - tall * 0.5} M${x - 2.6} ${foot - tall * 0.65} L${x + 2.6} ${foot - tall * 0.85}" stroke="#ffffff" stroke-width="1.5"/>`;
/** One tier of a cake with icing that runs down it. */
const tier = (left: number, top: number, width: number, height: number, cake: string, icing: string): string => {
  const drops = Math.round(width / 14);
  const step = width / drops;
  const run = Array.from({ length: drops }, (_, index) => {
    const x = left + width - index * step;
    const deep = top + height * (index % 2 ? 0.34 : 0.54);
    return `C${x.toFixed(1)} ${deep.toFixed(1)} ${(x - step).toFixed(1)} ${deep.toFixed(1)} ${(x - step).toFixed(1)} ${(top + height * 0.2).toFixed(1)}`;
  }).join(' ');
  return `<g stroke="${LINE}" stroke-width="2" stroke-linejoin="round"><path d="M${left} ${top + 5} V${top + height} H${left + width} V${top + 5} Z" fill="${cake}"/><path d="M${left} ${top + height * 0.2} V${top + 5} C${left} ${top} ${left + 3} ${top - 2} ${left + 8} ${top - 2} H${left + width - 8} C${left + width - 3} ${top - 2} ${left + width} ${top} ${left + width} ${top + 5} V${top + height * 0.2} ${run} Z" fill="${icing}"/></g>`;
};

/** Two cats with a cake on a tray between them, 180 x 96. */
export const CAKE_ASPECT = 96 / 180;
export function cakeParadeSvg(paint: number): string {
  const cat = (x: number, index: number) => {
    const coat = catCoat(paint + index);
    const side = index ? -1 : 1;
    const arms = catArm(coat, sitShoulder(side), [25 + side * 22, 40]) + catArm(coat, sitShoulder(side === 1 ? -1 : 1), [25 + side * 17, 43], { elbow: [25 + side * 2, 47] });
    return `<svg x="${x}" y="30" width="50" height="64" viewBox="0 0 50 64" overflow="visible">${dressedCat(paint + index, crown(index) + arms, 'happy', 'up', { front: 'none', tail: false })}</svg>`;
  };
  const flames = [68, 90, 112].map((x) => `<path d="M${x} 6 C${x + 4} 11 ${x + 5} 14 ${x} 18 C${x - 5} 14 ${x - 4} 11 ${x} 6 Z" fill="#ffb22e" stroke="${LINE}" stroke-width="1"/>`).join('');
  return svg('0 0 180 96', `${[68, 90, 112].map((x, index) => candle(x, 36, 17, index)).join('')}${flames}${tier(56, 34, 68, 34, '#ffe6b8', '#ff9cc4')}<path d="M42 68 H138 L132 74 H48 Z" fill="#c9d3e6" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>${cat(0, 0)}${cat(130, 1)}`);
}

const POP_WAIT = 380;

export function planPresents(stage: SceneStage, random: Random = Math.random, variant: GiftVariant = 'pop-open'): GiftPlan {
  if (variant === 'cake-parade') {
    return crossingPlan(stage, random, variant, { aspect: CAKE_ASPECT, widest: 0.74, ms: 2900, every: 1750 }, ({ enterAt, exitAt }) => [0.2, 0.5, 0.8].map((share, index): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: index === 1 ? 'jingle' : 'hop' })), 0.5);
  }
  const plan = spotPlan(stage, random, variant, { count: 11, per: 6, reach: 2.4, wait: POP_WAIT }, 'pop');
  return { ...plan, sounds: plan.sounds.map(({ at, sound }) => ({ at: at + POP_WAIT, sound })) };
}

export function playPresents(layer: HTMLElement, plan: GiftPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'pop-open' ? 'toss' : 'follow');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 1.9, 40, 110);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const box = spotBox(layer, 'birthday-gift', x, y, wide, wide * 1.1, gift(index), at, 1700);
    animate(box.querySelector('.gift-lid')!, [{ transform: 'none' }, { transform: 'translateY(3px)', offset: 0.2 }, { transform: `translate(${index % 2 ? 26 : -26}px, -52px) rotate(${index % 2 ? 50 : -50}deg)`, offset: 0.6 }, { transform: `translate(${index % 2 ? 38 : -38}px, 14px) rotate(${index % 2 ? 110 : -110}deg)` }], at + POP_WAIT - 120, 1200, 'ease-out');
    const bits = 9;
    for (let bit = 0; bit < bits; bit += 1) {
      const small = wide * 0.13;
      const piece = fixedBox('season-spot birthday-bit', x, y - wide * 0.1, small, small);
      piece.style.background = pick(index + bit);
      layer.append(piece);
      const turn = lerp(-2.6, -0.54, bit / (bits - 1));
      const far = wide * (1 + ((bit * 5) % 4) * 0.2);
      const [dx, dy] = [Math.cos(turn) * far, Math.sin(turn) * far];
      animate(piece, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, offset: 0.08 }, { opacity: 1, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${bit * 60}deg)`, offset: 0.45, easing: 'ease-in' }, { opacity: 0, transform: `translate(${(dx * 1.2).toFixed(1)}px, ${(dy + wide * 1.5).toFixed(1)}px) rotate(${bit * 60 + 200}deg)` }], at + POP_WAIT, 1250, 'cubic-bezier(0.1, 0.8, 0.4, 1)');
    }
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    march(passBox(layer, pass, 'cake-parade', cakeParadeSvg(plan.paint + turn * 2)), pass.enterAt, span, 340);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const WISH_MS = 8800;
export const SURPRISE_MS = 8200;
/** The candles are blown out now. */
export const WISH_AT = 4700;
/** The lights go on now. */
export const LIGHTS_AT = 1700;
const CANDLES = 5;

/** The cake of the win, 200 x 170, without its flames. The wicks are at these places. */
const WICKS = Array.from({ length: CANDLES }, (_, index) => [60 + index * 20, 28] as const);
const cake = svg('0 0 200 170', `${WICKS.map(([x], index) => `<path d="M${x} 32 V27" stroke="${LINE}" stroke-width="1.6"/>${candle(x, 62, 30, index)}`).join('')}${tier(46, 60, 108, 44, '#ffe6b8', '#ff9cc4')}${tier(20, 104, 160, 52, '#ffe6b8', '#fff6fb')}<g>${Array.from({ length: 8 }, (_, index) => `<circle cx="${30 + index * 20}" cy="146" r="4.4" fill="${pick(index)}" stroke="${LINE}" stroke-width="1"/>`).join('')}</g><path d="M6 156 H194 L184 168 H16 Z" fill="#c9d3e6" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/>`);

export interface WishPlan {
  cake: { x: number; width: number; height: number };
  cats: { x: number; height: number; at: number }[];
}

export function planWish(view: Size, floor: number): WishPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.8, view.width * 0.46), 70, 380);
  const width = (height * 200) / 170;
  const cat = clamp(Math.min(room * 0.52, view.width * 0.235), 34, 190);
  const side = (view.width - width) / 2;
  const aside = clamp(Math.floor((side + cat * 0.22) / (cat * 0.9)), 1, 3);
  const step = Math.min((side + cat * 0.1) / aside, cat * 1.05);
  return {
    cake: { x: view.width / 2, width, height },
    cats: [-1, 1].flatMap((way) => Array.from({ length: aside }, (_, index) => ({ x: view.width / 2 + way * (width / 2 - cat * 0.1 + step * (index + 0.5)), height: cat, at: 250 + index * 160 + (way === 1 ? 80 : 0) }))),
  };
}

const paper = (index: number) => ({ className: 'birthday-paper', color: pick(index) });
const balloon = (index: number): string => svg('0 0 40 60', `<path d="M20 47 C16 52 24 55 20 60" fill="none" stroke="${LINE}" stroke-width="1.2"/><path d="M20 2 C32 2 38 11 37 21 C36 32 27 40 20 42 C13 40 4 32 3 21 C2 11 8 2 20 2 Z" fill="${pick(index)}" stroke="${LINE}" stroke-width="2"/><path d="M20 42 L16 48 H24 Z" fill="${pick(index)}" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/><path d="M11 14 C12 10 14 8 17 7.4" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`);

export function playWish(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-birthday-evening', WISH_MS, (scene, view, floor) => {
    const plan = planWish(view, floor);
    const { x, width, height } = plan.cake;
    const paint = Math.floor(random() * CAT_FACES.length);
    const unit = height / 170;
    const top = floor - height;
    const glow = fixedBox('season-glow', x, top + 28 * unit, height * 1.9, height * 1.5);
    scene.append(glow);
    animate(glow, [{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 1, offset: 0.97 }, { opacity: 0.25 }], 1000, WISH_AT - 800);
    for (const [index, { x: place, height: tall, at }] of plan.cats.entries()) {
      const cat = stand(scene, 'birthday-cat', place, floor, tall * SITTING, tall, `<div class="season-fill">${dressedCat(paint + index, crown(index), 'happy')}</div>`);
      riseUp(cat, at, 600, CROWN_OVER);
      // They lean to the cake and blow, and then they jump for joy.
      const lean = place < x ? 11 : -11;
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `rotate(${-lean * 0.5}deg)`, offset: 0.45 }, { transform: `rotate(${lean}deg)`, offset: 0.7 }, { transform: 'none' }], WISH_AT - 700, 1200, 'ease-in-out');
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-9%)' }, { transform: 'none' }], WISH_AT + 700 + index * 90, 620, 'ease-in-out', 4, 'none');
    }
    const table = stand(scene, 'birthday-cake', x, floor, width, height, cake);
    animate(table, [{ opacity: 0, transform: 'translateY(30%)' }, { opacity: 1, transform: 'none' }], 0, 600, 'ease-out');
    for (const [index, [wickX, wickY]] of WICKS.entries()) {
      const tall = 25 * unit;
      const [left, foot] = [x + (wickX - 100) * unit, top + wickY * unit + 1];
      const flame = fixedBox('season-flame', left, foot - tall / 2, tall * 0.59, tall);
      scene.append(flame);
      const out = WISH_AT + index * 60;
      lightFlame(flame, 1100 + index * 380, out, index);
      vanishAt(flame, out);
      const smoke = fixedBox('birthday-smoke', left, foot - tall * 0.5, tall * 0.7, tall * 0.7);
      scene.append(smoke);
      animate(smoke, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 0.7, offset: 0.2 }, { opacity: 0, transform: `translate(${((index % 2 ? 1 : -1) * tall * 0.4).toFixed(1)}px, ${(-tall * 2).toFixed(1)}px) scale(1.7)` }], out, 1500, 'ease-out');
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 13), 26, 90), size: [6, 11], from: WISH_AT + 400, to: WISH_AT + 1900, ms: 2000 }, paper);
    showWords(scene, WORDS_Y, 'Make a wish!', '', 2900, WISH_AT - 100, 'is-birthday');
    showWords(scene, WORDS_Y, GREETING, '', WISH_AT + 300, WISH_MS - 300, 'is-birthday');
    return [...WICKS.map((_, index): SoundCue => ({ at: 1100 + index * 380, sound: 'candle' })), { at: WISH_AT - 260, sound: 'gust' }, { at: WISH_AT + 350, sound: 'jingle' }, { at: WISH_AT + 1500, sound: 'pop' }];
  });
}

export interface SurprisePlan {
  cats: { x: number; height: number; at: number }[];
  /** How tall the flags of the bunting are, and how far it hangs down in its middle. */
  flags: { count: number; height: number; sag: number };
}

export function planSurprise(view: Size, floor: number): SurprisePlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.58, view.width * 0.3), 40, 220);
  const count = clamp(Math.floor((view.width * 0.97) / (height * 0.88)), 3, 7);
  const step = Math.min((view.width * 0.97) / count, height * 1.15);
  return {
    // The one in the middle is first, and the others follow at once.
    cats: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * step, height, at: LIGHTS_AT + Math.abs(index - (count - 1) / 2) * 70 })),
    flags: { count: clamp(Math.round(view.width / 44), 7, 28), height: clamp(room * 0.13, 14, 44), sag: clamp(room * 0.08, 6, 34) },
  };
}

function buntingSvg(width: number, { count, height, sag }: SurprisePlan['flags']): string {
  const hang = (share: number) => 3 + 4 * sag * share * (1 - share);
  const step = 1 / count;
  const flags = Array.from({ length: count }, (_, index) => {
    const [a, b] = [index * step + step * 0.08, (index + 1) * step - step * 0.08];
    return `<path d="M${(a * width).toFixed(1)} ${hang(a).toFixed(1)} L${(b * width).toFixed(1)} ${hang(b).toFixed(1)} L${(((a + b) / 2) * width).toFixed(1)} ${(hang((a + b) / 2) + height).toFixed(1)} Z" fill="${pick(index)}" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }).join('');
  const tall = sag + height + 6;
  return `<svg viewBox="0 0 ${width.toFixed(1)} ${tall.toFixed(1)}" aria-hidden="true" focusable="false"><path d="M0 3 Q${(width / 2).toFixed(1)} ${(sag * 2 + 3).toFixed(1)} ${width.toFixed(1)} 3" fill="none" stroke="${LINE}" stroke-width="2.4"/>${flags}</svg>`;
}

export function playSurprise(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-birthday-room', SURPRISE_MS, (scene, view, floor) => {
    const { cats, flags } = planSurprise(view, floor);
    const tall = flags.sag + flags.height + 6;
    const bunting = fixedBox('season-prop birthday-bunting', view.width / 2, WORDS_Y * 2 + 2 + tall / 2, view.width, tall);
    bunting.innerHTML = buntingSvg(view.width, flags);
    scene.append(bunting);
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 70), 6, 20), size: [30, 48], from: LIGHTS_AT + 200, to: LIGHTS_AT + 2300, ms: 3400, drift: 40, turn: 14, up: true }, (index) => ({ className: 'birthday-balloon', html: balloon(index) }));
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height, at }] of cats.entries()) {
      const coat = catCoat(paint + index);
      // Both paws in the air.
      const arms = waving(coat) + catArm(coat, sitShoulder(1), [46.6, 15], { elbow: [44, 29] });
      const cat = stand(scene, 'birthday-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, crown(index) + arms, 'happy', 'up', { front: 'none', tail: false })}</div>`);
      riseUp(cat, at, 420, CROWN_OVER);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `translateY(-8%) rotate(${index % 2 ? 4 : -4}deg)` }, { transform: 'none' }], at + 600 + index * 70, 640, 'ease-in-out', 7);
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 13), 26, 90), size: [6, 11], from: LIGHTS_AT + 50, to: LIGHTS_AT + 2200, ms: 2200 }, paper);
    // The dark lies over everything until someone finds the switch.
    const dark = document.createElement('div');
    dark.className = 'birthday-dark';
    dark.innerHTML = [0.26, 0.5, 0.74].map((share) => `<i style="left:${share * 100}%"></i><i style="left:calc(${share * 100}% + 15px)"></i>`).join('');
    scene.append(dark);
    animate(dark, [{ opacity: 1 }, { opacity: 0 }], LIGHTS_AT - 60, 260);
    // Eyes in the dark, that blink once.
    for (const eye of dark.children) animate(eye, [{ transform: 'none' }, { transform: 'none', offset: 0.44 }, { transform: 'scaleY(0.1)', offset: 0.5 }, { transform: 'none', offset: 0.56 }, { transform: 'none' }], 200, 1300);
    showWords(scene, WORDS_Y, 'Surprise!', '', LIGHTS_AT + 120, LIGHTS_AT + 2300, 'is-birthday');
    showWords(scene, WORDS_Y, GREETING, '', LIGHTS_AT + 2400, SURPRISE_MS - 300, 'is-birthday');
    return [{ at: LIGHTS_AT - 80, sound: 'tok' }, { at: LIGHTS_AT + 60, sound: 'trumpet' }, { at: LIGHTS_AT + 300, sound: 'pop' }, { at: LIGHTS_AT + 1100, sound: 'pop' }, { at: LIGHTS_AT + 2400, sound: 'jingle' }];
  });
}

/* ---------- Under the sea ---------- */

export function playBirthdaySea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-birthday',
    hat: paintedHat('hat-cone'),
    props: [
      seaGrowth('anemone-tube-tall', 0.12, 0.5, 0),
      featherDusters(0.33, 0.52, 2600),
      featherDusters(0.67, 0.52, 3100),
      seaThing('biscuit-pie', 0.5, 0.3),
      seaGrowth('anemone-tube-tall', 0.88, 0.5, 3, 'filter:hue-rotate(150deg)'),
    ],
    // Round jellies rise where balloons would.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [{ name: 'jelly-gold', pulse: 2200 }, { name: 'jelly-heart', pulse: 2500 }, { name: 'jelly-flowerhat', pulse: 2800 }], { count: 13, size: [0.09, 0.15], band: [0.45, 0.85], sink: [-0.16, -0.08] });
    },
    sounds: [{ at: 2000, sound: 'jingle' }, { at: 2700, sound: 'bubble' }, { at: 5200, sound: 'bubble' }],
  }, random);
}
