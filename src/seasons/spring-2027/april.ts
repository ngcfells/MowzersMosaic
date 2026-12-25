/**
 * April Fools: harmless jokes only, and nobody is the worse for them.
 *
 * - New puzzle: cats go by who do not know that a paper fish is on their backs, as in France and Italy; or boxes with a cat on
 *   a spring in them pop open and throw the tiles.
 * - Win: a present that shakes, and what is in it; or a room with everybody on the ceiling, until it turns over. Under the sea
 *   the sea folk have come in the hats of the wrong holidays.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catHeadSvg, catSideSvg, sitShoulder } from '../../ui/pets';
import { animate, showWords, type SceneStage } from '../../ui/scenes';
import { paintedHat, seaPile, standStill } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, fall, lineUp, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan,
  stand, svg, trot, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type PrankVariant = ShuffleVariant<'pranks'>;
export type PrankPlan = ScenePlan<PrankVariant>;

const GREETING = 'April Fools!';
const LINE = '#2a1a4a';
const BRIGHT = ['#ff6b5e', '#ffc93c', '#3fb8af', '#7a5cd6', '#ff8fc0', '#5aa9ee'] as const;
const bright = (index: number): string => BRIGHT[index % BRIGHT.length]!;

/** A fish cut from paper, held on with tape, about (0, 0), 40 x 22. */
const paperFish = (color: string): string =>
  `<g transform="rotate(-8)"><path d="M-10 0 L-20 -9 L-17 0 L-20 9 Z M-12 0 C-6 -12 12 -12 20 0 C12 12 -6 12 -12 0 Z" fill="${color}" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="-2" r="1.8" fill="${LINE}"/><path d="M4 -7 q-4 7 0 14 M-2 -5 q-3 5 0 10" fill="none" stroke="${LINE}" stroke-width="1" opacity="0.6"/><path d="M-4 -13 h9 v6 h-9 Z" fill="#fff8dc" fill-opacity="0.85" stroke="#c9b98a" stroke-width="0.7"/></g>`;

/** A cat and two kittens, each with a fish on its back, to our right: 190 x 62. */
export const FOOLS_ASPECT = 62 / 190;
const foolsSvg = (paint: number): string =>
  svg('0 0 190 62', ([[0, 35, 45, 1], [42, 35, 45, 2], [86, 1, 101, 0]] as const).map(([x, y, wide, index]) => `<svg x="${x}" y="${y}" width="${wide}" height="${(wide * 0.6).toFixed(1)}" viewBox="0 0 100 60" overflow="visible">${catSideSvg(paint + index)}<g class="paper-fish">${`<g transform="translate(44 27)">${paperFish(bright(paint + index * 2))}</g>`}</g></svg>`).join(''));

/** The hat with three bells, for a head whose middle is at (0, 0) and whose radius is 13. */
const JESTER = `<g stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"><path d="M-11 -7 C-16 -20 -24 -18 -25 -8 C-20 -12 -16 -8 -11 -7 Z" fill="#ff6b5e"/><path d="M11 -7 C16 -20 24 -18 25 -8 C20 -12 16 -8 11 -7 Z" fill="#3fb8af"/><path d="M-11 -7 C-8 -18 -4 -26 0 -28 C4 -26 8 -18 11 -7 C4 -10 -4 -10 -11 -7 Z" fill="#ffc93c"/><circle cx="-25" cy="-7" r="2.6" fill="#ffe9a8"/><circle cx="25" cy="-7" r="2.6" fill="#ffe9a8"/><circle cx="0" cy="-29" r="2.6" fill="#ffe9a8"/></g>`;
const coil = (x: number, top: number, foot: number, half: number): string => {
  const turns = 6;
  return `<path d="M${x} ${top} ${Array.from({ length: turns * 2 }, (_, index) => `L${x + (index % 2 ? -half : half)} ${lerp(top, foot, (index + 0.5) / (turns * 2)).toFixed(1)}`).join(' ')} L${x} ${foot}" fill="none" stroke="#6d7686" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
};

/** A box with a cat's head on a spring, 80 x 110. What pops up is the group `jack`. */
const jackBox = (paint: number): string =>
  svg(
    '0 0 80 110',
    `<path d="M16 66 L4 48 L58 46 L66 66 Z" fill="${bright(paint + 1)}" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/><g class="jack">${coil(40, 48, 78, 9)}<svg x="22" y="22" width="36" height="31.2" viewBox="0 0 30 26">${catHeadSvg(paint, 'happy')}</svg><g transform="translate(40 40) scale(0.95)">${JESTER}</g></g>` +
      `<path d="M14 66 H66 V108 H14 Z" fill="${bright(paint)}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/><path d="M40 74 L51 87 L40 100 L29 87 Z" fill="#fff8dc" stroke="${LINE}" stroke-width="1.6"/>`,
  );

const POP_MS = 380;

export function planPranks(stage: SceneStage, random: Random = Math.random, variant: PrankVariant = 'paper-fish'): PrankPlan {
  if (variant === 'jack-in-the-box') return spotPlan(stage, random, variant, { count: 11, per: 6, reach: 2.4, wait: POP_MS }, 'twang');
  return crossingPlan(stage, random, variant, { aspect: FOOLS_ASPECT, widest: 0.8, ms: 3000, every: 1700 }, ({ enterAt, exitAt }) => [0.25, 0.5, 0.75].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'hop' })), 0.5);
}

export function playPranks(layer: HTMLElement, plan: PrankPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'paper-fish' ? 'follow' : 'toss');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2, 44, 112);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const box = spotBox(layer, 'april-box', x, y - wide * 0.3, wide, wide * 1.375, jackBox(plan.paint + index), at, 1700);
    const jack = box.querySelector('.jack')!;
    animate(jack, [{ transform: 'scale(0.6, 0)' }, { transform: 'scale(0.95, 1.3)', offset: 0.55 }, { transform: 'scale(1.05, 0.85)', offset: 0.8 }, { transform: 'none' }], at + 160, POP_MS, 'ease-out');
    animate(jack, [{ rotate: '0deg' }, { rotate: '9deg' }, { rotate: '-9deg' }, { rotate: '0deg' }], at + 160 + POP_MS, 520, 'ease-in-out', 2);
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'april-fools', foolsSvg(plan.paint + turn * 3));
    trot(box, pass.enterAt, span, 420);
    for (const [index, fish] of [...box.querySelectorAll('.paper-fish')].entries()) animate(fish, [{ transform: 'rotate(-4deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-4deg)' }], pass.enterAt + index * 80, 460, 'ease-in-out', Math.ceil(span / 460));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const PRESENT_MS = 8600;
/** The lid flies off. */
export const LID_AT = 2100;
export const TOPSY_MS = 9000;
/** The room turns over. */
export const TURN_AT = 3300;

/** Glasses with a nose and a mustache, for the sitting cat of 50 x 64. */
const DISGUISE = `<path d="M17 26.4 C20 23.6 23.4 24.4 25 26 C26.6 24.4 30 23.6 33 26.4 C36 27.4 37 25.6 37.4 24.6 C38 30 30 32 25 28.8 C20 32 12 30 12.6 24.6 C13 25.6 14 27.4 17 26.4 Z" fill="#3a2418"/><path d="M25 17.6 C28 21 29.4 25.6 25 25.8 C20.6 25.6 22 21 25 17.6 Z" fill="#f0b48e" stroke="${LINE}" stroke-width="0.9"/><g fill="#ffffff" fill-opacity="0.35" stroke="#15151c" stroke-width="1.8"><circle cx="19" cy="18.6" r="5"/><circle cx="31" cy="18.6" r="5"/></g><path d="M24 18 H26" stroke="#15151c" stroke-width="1.8"/>`;
const cheering = (paint: number, extra = ''): string => {
  const coat = catCoat(paint);
  return dressedCat(paint, extra + catArm(coat, sitShoulder(-1), [3.4, 15], { elbow: [6, 29] }) + catArm(coat, sitShoulder(1), [46.6, 15], { elbow: [44, 29] }), 'happy', 'up', BEARING);
};

export interface PresentPlan {
  /** The box, and the whole height of it with what comes out. */
  box: { x: number; width: number; height: number; tall: number };
  cats: { x: number; height: number }[];
}
/** The present with the cat over it is 100 x 190; the box itself is the lower 72. */
export function planPresent(view: Size, floor: number): PresentPlan {
  const tall = clamp(Math.min(roomUnder(floor) * 0.95, view.width * 0.95), 70, 460);
  const width = (tall * 100) / 190;
  const cat = clamp(Math.min(tall * 0.34, view.width * 0.2), 26, 150);
  return { box: { x: view.width / 2, width, height: (tall * 72) / 190, tall }, cats: [-1, 1].flatMap((way) => lineUp(view.width / 2 + way * width * 0.56, way === 1 ? view.width : 0, cat, 4)) };
}

const presentSvg = (paint: number): string =>
  svg(
    '0 0 100 190',
    `<g class="surprise">${coil(50, 104, 176, 13)}<svg x="22" y="36" width="56" height="71.7" viewBox="0 0 50 64" overflow="visible">${cheering(paint, `<g transform="translate(25 20)">${JESTER}</g>${DISGUISE}`)}</svg></g>` +
      `<g stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"><path d="M10 124 H90 V188 H10 Z" fill="#7a5cd6"/><path d="M42 124 H58 V188 H42 Z" fill="#ffc93c"/></g><g fill="#a48cf0"><circle cx="24" cy="142" r="4"/><circle cx="30" cy="170" r="4"/><circle cx="72" cy="146" r="4"/><circle cx="78" cy="172" r="4"/></g>` +
      `<g class="present-lid" stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"><path d="M5 110 H95 V127 H5 Z" fill="#8f74e4"/><path d="M41 110 H59 V127 H41 Z" fill="#ffc93c"/><path d="M50 109 C36 90 22 96 28 106 C32 112 44 111 50 109 C56 111 68 112 72 106 C78 96 64 90 50 109 Z" fill="#ffc93c"/></g>`,
  );

export function playPresent(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-april-present', PRESENT_MS, (scene, view, floor) => {
    const { box, cats } = planPresent(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const present = stand(scene, 'april-present', box.x, floor, box.width, box.tall, presentSvg(paint));
    animate(present, [{ transform: 'translateY(20%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 100, 500, 'ease-out');
    // It shakes: something is in there.
    animate(present, [{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], 750, 260, 'ease-in-out', 2);
    animate(present, [{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '0deg' }], 1500, 220, 'ease-in-out', 2);
    const surprise = present.querySelector('.surprise')!;
    animate(surprise, [{ transform: 'scale(0.5, 0)' }, { transform: 'scale(0.94, 1.12)', offset: 0.45 }, { transform: 'scale(1.04, 0.86)', offset: 0.65 }, { transform: 'scale(0.98, 1.04)', offset: 0.85 }, { transform: 'none' }], LID_AT, 900, 'ease-out');
    animate(surprise, [{ rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '-4deg' }], LID_AT + 900, 1100, 'ease-in-out', 5);
    animate(present.querySelector('.present-lid')!, [{ transform: 'none', opacity: 1 }, { transform: 'translate(36px, -110px) rotate(120deg)', opacity: 1, offset: 0.5 }, { transform: 'translate(80px, 40px) rotate(300deg)', opacity: 0 }], LID_AT, 1100, 'ease-out');
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'april-cat', x, floor, height * SITTING, height, `<div class="season-fill"><div class="april-startled">${dressedCat(paint + index + 1, '', 'scared', 'flat')}</div><div class="april-laughing">${cheering(paint + index + 1)}</div></div>`);
      riseUp(cat, 200 + index * 90, 500);
      // A start first, and then they laugh.
      animate(cat, [{ translate: '0 0' }, { translate: '0 -34%', offset: 0.4 }, { translate: '0 0' }], LID_AT + 80, 480, 'ease-out');
      animate(cat.querySelector('.april-startled')!, [{ opacity: 1 }, { opacity: 0 }], LID_AT + 1150, 1);
      animate(cat.querySelector('.april-laughing')!, [{ opacity: 0 }, { opacity: 1 }], LID_AT + 1150, 1);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-9%)' }, { transform: 'none' }], LID_AT + 1300 + index * 90, 460, 'ease-in-out', 8);
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 18), 18, 60), size: [7, 12], from: LID_AT + 100, to: 5200, ms: 2700 }, (index) => ({ className: 'april-bit', color: bright(index) }));
    showWords(scene, WORDS_Y, GREETING, '', LID_AT + 500, PRESENT_MS - 300, 'is-april');
    return [{ at: 750, sound: 'rattle' }, { at: 1500, sound: 'rattle' }, { at: LID_AT, sound: 'pop' }, { at: LID_AT + 60, sound: 'twang' }, { at: LID_AT + 1300, sound: 'squeak' }];
  });
}

export interface TopsyPlan {
  width: number;
  height: number;
}
/** The room is 240 x 170, and turns about its middle. */
export function planTopsy(view: Size, floor: number): TopsyPlan {
  const height = Math.min(roomUnder(floor), (view.width * 0.98 * 170) / 240);
  return { width: (height * 240) / 170, height };
}

function topsySvg(paint: number): string {
  const cat = (x: number, index: number, wide = 46) => `<g class="topsy-cat"><svg x="${x}" y="${(158 - wide * 1.28).toFixed(1)}" width="${wide}" height="${(wide * 1.28).toFixed(1)}" viewBox="0 0 50 64" overflow="visible">${dressedCat(paint + index, '', 'happy')}</svg></g>`;
  return svg(
    '0 0 240 170',
    // Over the floor there is more of it, as far as the page goes when the room is upside down.
    `<path d="M-1400 156 H1640 V1000 H-1400 Z" fill="#b97a4c" stroke="${LINE}" stroke-width="2"/><path d="M-1400 163 H1640" stroke="#8f5a34" stroke-width="2"/><ellipse cx="120" cy="160" rx="92" ry="5" fill="#ff8fc0"/>` +
      `<g stroke="${LINE}" stroke-width="2" stroke-linejoin="round"><path d="M22 46 H74 V86 H22 Z" fill="#ffe9a8"/><path d="M27 51 H69 V81 H27 Z" fill="#a6dcf5"/><path d="M27 81 L42 62 L52 73 L58 67 L69 81 Z" fill="#5fae6a"/><path d="M98 118 H142 V124 H98 Z" fill="#8f5a34"/><path d="M103 124 V157 M137 124 V157" stroke-width="4"/><path d="M118 118 V100 M112 118 H124" stroke-width="3"/><path d="M108 100 L113 84 H123 L128 100 Z" fill="#ffc93c"/><path d="M196 158 L199 138 H219 L222 158 Z" fill="#ff6b5e"/></g>` +
      `<path d="M209 138 C205 118 192 116 186 108 C200 106 208 114 209 124 C210 108 220 98 232 98 C230 112 218 118 210 138" fill="#4f9a5a" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>${cat(28, 0)}${cat(146, 1)}${cat(78, 2, 26)}`,
  );
}

export function playTopsy(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-april-topsy', TOPSY_MS, (scene, view, floor) => {
    const { width, height } = planTopsy(view, floor);
    const box = stand(scene, 'april-room', view.width / 2, floor, width, height, topsySvg(Math.floor(random() * CAT_FACES.length)));
    animate(box, [{ transform: 'rotate(180deg)' }, { transform: 'rotate(174deg)', offset: 0.18 }, { transform: 'rotate(366deg)', offset: 0.86 }, { transform: 'rotate(360deg)' }], TURN_AT, 1500, 'ease-in-out');
    for (const [index, cat] of [...box.querySelectorAll('.topsy-cat')].entries()) {
      animate(cat, [{ transform: 'rotate(-2deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(-2deg)' }], 0, 1100 + index * 120, 'ease-in-out', 3);
      animate(cat, [{ translate: '0 0' }, { translate: '0 -10px' }, { translate: '0 0' }], TURN_AT + 1700 + index * 120, 520, 'ease-in-out', 6);
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 24), 14, 44), size: [7, 12], from: TURN_AT + 1500, to: 6400, ms: 2400 }, (index) => ({ className: 'april-bit', color: bright(index) }));
    showWords(scene, WORDS_Y, GREETING, '', TURN_AT + 1500, TOPSY_MS - 300, 'is-april');
    return [{ at: 1200, sound: 'squeak' }, { at: TURN_AT, sound: 'whoosh' }, { at: TURN_AT + 1350, sound: 'thud' }, { at: TURN_AT + 1700, sound: 'pop' }];
  });
}

/* ---------- Under the sea ---------- */

export function playAprilSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    line: 'Those are the wrong hats!',
    words: 'is-april',
    hat: paintedHat('hat-bunny'),
    more: ({ scene, view, floor, room }) => {
      // One has come for Easter, one for Halloween and one for Saint Patrick's Day, with pumpkins and eggs.
      const wrong = [paintedHat('hat-bunny'), paintedHat('hat-witch'), paintedHat('hat-green')];
      for (const [index, hat] of [...scene.querySelectorAll('.reef-hat')].entries()) hat.innerHTML = wrong[index % wrong.length]!;
      standStill(scene, view, floor, room, [seaPile([{ name: 'sea-pillar', scale: 0.7 }, { name: 'pumpkin-brain', scale: 0.7 }, { name: 'egg-cowrie', scale: 0.7 }], 0.12, 0.56), seaPile([{ name: 'pumpkin-sponge', scale: 0.9 }, { name: 'egg-urchin' }, { name: 'pumpkin-urchin', scale: 0.5 }], 0.89, 0.5)]);
    },
    sounds: [{ at: 1700, sound: 'squeak' }, { at: 2500, sound: 'pop' }],
  }, random);
}
