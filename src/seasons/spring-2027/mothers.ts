/**
 * Mother’s Day: for everyone who mothers.
 *
 * - New puzzle: bouquets burst open on the board and lift the tiles; or a mother cat goes by with three kittens after her.
 * - Win: breakfast in bed, carried in by two kittens; or a garden that comes into flower round her. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catHold, catSideSvg, sitShoulder } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { seaDrift, seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, march, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand,
  svg, trot, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type BouquetVariant = ShuffleVariant<'bouquets'>;
export type BouquetPlan = ScenePlan<BouquetVariant>;

const GREETING = 'Happy Mother’s Day!';
const LINE = '#4a2038';
const PETALS = ['#ff8fb4', '#ffd166', '#c79bf0', '#ff9d7a', '#8fd0f2', '#ffffff'] as const;
const petal = (index: number): string => PETALS[index % PETALS.length]!;

/** A flower seen from the front, about (x, y), with six petals. */
const bloom = (x: number, y: number, r: number, color: string): string =>
  `<g stroke="${LINE}" stroke-width="1.3">${Array.from({ length: 6 }, (_, index) => `<ellipse cx="${x}" cy="${(y - r * 0.62).toFixed(1)}" rx="${(r * 0.36).toFixed(1)}" ry="${(r * 0.46).toFixed(1)}" transform="rotate(${index * 60} ${x} ${y})" fill="${color}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${(r * 0.3).toFixed(1)}" fill="#f6c33c"/></g>`;

/** Flowers in paper with a ribbon, 80 x 96. The flowers are the group `bouquet-heads`. */
const bouquet = (index: number): string =>
  svg(
    '0 0 80 96',
    `<g class="bouquet-heads"><path d="M40 62 L18 26 M40 62 L40 14 M40 62 L62 26 M40 62 L28 40 M40 62 L54 40" fill="none" stroke="#4f8a45" stroke-width="2.6" stroke-linecap="round"/><path d="M10 40 q10 -2 14 8 q-11 2 -14 -8 M70 40 q-10 -2 -14 8 q11 2 14 -8" fill="#6fae5c" stroke="${LINE}" stroke-width="1.2"/>${bloom(18, 24, 15, petal(index))}${bloom(62, 24, 15, petal(index + 1))}${bloom(40, 14, 14, petal(index + 2))}${bloom(29, 40, 13, petal(index + 3))}${bloom(52, 40, 13, petal(index + 4))}</g>` +
      `<path d="M14 48 C28 58 52 58 66 48 L48 80 L56 94 H24 L32 80 Z" fill="#fff3e2" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/><path d="M40 55 L32 80 M54 53 L45 78" fill="none" stroke="${LINE}" stroke-width="1.1" opacity="0.4"/><path d="M31 76 H49 V83 H31 Z M40 79 C32 70 24 72 26 79 C27 85 34 84 40 79 C46 84 53 85 54 79 C56 72 48 70 40 79 Z" fill="#e8568a" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/>`,
  );

/** A mother and three kittens after her, to our right: 230 x 62. */
export const FAMILY_ASPECT = 62 / 230;
const familySvg = (paint: number): string =>
  svg('0 0 230 62', `${[0, 1, 2].map((index) => `<svg class="mother-kitten" x="${index * 42}" y="35" width="45" height="27" viewBox="0 0 100 60">${catSideSvg(paint + 1 + index)}</svg>`).join('')}<svg x="128" y="1" width="101" height="61" viewBox="0 0 100 60">${catSideSvg(paint)}</svg>`);

const BLOOM_MS = 460;

export function planBouquets(stage: SceneStage, random: Random = Math.random, variant: BouquetVariant = 'bouquets'): BouquetPlan {
  if (variant === 'kittens-in-tow') {
    return crossingPlan(stage, random, variant, { aspect: FAMILY_ASPECT, widest: 0.86, ms: 3000, every: 1700 }, ({ enterAt, exitAt }) => [0.25, 0.45, 0.65].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'hop' })), 0.5);
  }
  return spotPlan(stage, random, variant, { count: 11, per: 6, reach: 2.4, wait: BLOOM_MS }, 'pluck');
}

export function playBouquets(layer: HTMLElement, plan: BouquetPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'bouquets' ? 'lift' : 'follow');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2, 42, 112);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const box = spotBox(layer, 'mothers-bouquet', x, y, wide, wide * 1.2, bouquet(index), at, 1900);
    animate(box.querySelector('.bouquet-heads')!, [{ transform: 'scale(0.2)' }, { transform: 'scale(1.14)', offset: 0.7 }, { transform: 'none' }], at + 80, BLOOM_MS + 200, 'ease-out');
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'mothers-family', familySvg(plan.paint + turn * 2));
    trot(box, pass.enterAt, span, 420);
    // Little legs have to hop to keep up.
    for (const [index, kitten] of [...box.querySelectorAll('.mother-kitten')].entries()) animate(kitten, [{ translate: '0 0' }, { translate: '0 -7px' }, { translate: '0 0' }], pass.enterAt + index * 90, 300, 'ease-in-out', Math.ceil(span / 300));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const BREAKFAST_MS = 9000;
/** The tray is at the bed now. */
export const TRAY_AT = 3300;
export const GARDEN_MS = 8800;

export interface BreakfastPlan {
  bed: { x: number; width: number; height: number };
  tray: { x: number; width: number; height: number; from: number };
}

/** The bed is 240 x 170, the kittens with the tray 130 x 96. */
export function planBreakfast(view: Size, floor: number): BreakfastPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room, (view.width * 0.62 * 170) / 240), 50, 350);
  const width = (height * 240) / 170;
  const small = height * 0.56;
  const tray = (small * 130) / 96;
  const left = Math.max(0, (view.width - width - tray * 0.94) / 2);
  return { bed: { x: left + width / 2, width, height }, tray: { x: left + width + tray * 0.44, width: tray, height: small, from: view.width + tray } };
}

function bedSvg(paint: number): string {
  const patches = Array.from({ length: 12 }, (_, index) => {
    const [x, y] = [84 + (index % 4) * 34, 108 + Math.floor(index / 4) * 16];
    return `<path d="M${x} ${y} h34 v16 h-34 Z" fill="${petal(index + Math.floor(index / 4))}" fill-opacity="0.8" stroke="#a8567c" stroke-width="1"/>`;
  }).join('');
  return svg(
    '0 0 240 170',
    `<g stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"><path d="M6 168 V44 C6 30 24 24 40 24 H78 C92 24 98 32 98 44 V168 Z" fill="#b9794a"/><path d="M16 150 V52 C16 42 28 36 42 36 H76 C84 36 88 42 88 50 V150 Z" fill="#d39a66"/><path d="M4 128 H232 V156 H4 Z" fill="#fff6ea"/><path d="M14 156 V168 M222 156 V168" stroke-width="7"/><path d="M14 126 C6 104 14 82 34 82 H78 C96 84 98 108 90 126 Z" fill="#ffffff"/></g>` +
      `<svg x="24" y="40" width="74" height="94.7" viewBox="0 0 50 64">${dressedCat(paint, '', 'happy', 'up', { tail: false })}</svg>` +
      `<g stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"><path d="M22 116 C40 104 70 106 84 106 H224 C232 106 234 112 234 120 V158 H22 Z" fill="#f7a8c4"/></g>${patches}<path d="M22 117 C40 105 70 107 84 107 V117 C64 116 42 118 22 128 Z" fill="#ffffff" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>`,
  );
}

/** Two kittens that carry a tray over their heads: a mug, toast and a flower. */
function traySvg(paint: number): string {
  const cat = (x: number, index: number) => {
    const coat = catCoat(paint + index);
    const arms = catArm(coat, sitShoulder(-1), [11, 1], { elbow: [6, 18] }) + catArm(coat, sitShoulder(1), [39, 1], { elbow: [44, 18] });
    return `<svg class="tray-kitten" x="${x}" y="38" width="44" height="56.3" viewBox="0 0 50 64">${dressedCat(paint + index, arms, 'happy', 'up', BEARING)}</svg>`;
  };
  return svg(
    '0 0 130 96',
    `${cat(12, 0)}${cat(74, 1)}<g stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M4 33 H126 L120 40 H10 Z" fill="#c98a52"/><path d="M20 15 H40 V30 C40 33 20 33 20 30 Z" fill="#8fd0f2"/><path d="M40 19 q8 0 7 6 q-1 4 -7 4" fill="none"/><path d="M52 30 H84 C82 34 54 34 52 30 Z" fill="#ffffff"/><path d="M57 29 C54 20 56 16 62 16 H74 C80 16 82 20 79 29 Z" fill="#e8b25e"/><path d="M98 32 L95 18 H109 L106 32 Z" fill="#d9ecf5"/><path d="M102 19 V6" stroke="#4f8a45" stroke-width="2.4"/></g>${bloom(102, 2, 10, '#ff8fb4')}` +
      `<path class="tray-steam" d="M26 11 q-4 -4 0 -8 q4 -4 0 -8 M34 11 q-4 -4 0 -8 q4 -4 0 -8" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`,
  );
}

/** Hearts that rise from one place, one after another. */
function hearts(scene: HTMLElement, x: number, y: number, size: number, at: number, count = 6): void {
  for (let index = 0; index < count; index += 1) {
    const heart = fixedBox('season-prop mothers-heart', x + (index - (count - 1) / 2) * size * 1.25, y, size, size);
    heart.innerHTML = svg('0 0 24 24', `<path d="M12 21 C2 14 1 8 4 5 C7 2 11 4 12 8 C13 4 17 2 20 5 C23 8 22 14 12 21 Z" fill="#ec4f86" stroke="${LINE}" stroke-width="1.5"/>`);
    scene.append(heart);
    animate(heart, [{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 1, transform: 'none', offset: 0.25 }, { opacity: 0, transform: `translateY(${(-size * 4).toFixed(0)}px)` }], at + ((index * 3 + Math.floor(index / 2)) % count) * 230, 1900, 'ease-out');
  }
}

export function playBreakfast(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-mothers-morning', BREAKFAST_MS, (scene, view, floor) => {
    const { bed, tray } = planBreakfast(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const boards = document.createElement('div');
    boards.className = 'mothers-floor';
    boards.style.top = `${(floor - bed.height * 0.12).toFixed(1)}px`;
    scene.append(boards);
    stand(scene, 'mothers-bed', bed.x, floor, bed.width, bed.height, bedSvg(paint));
    const box = stand(scene, 'mothers-tray', tray.x, floor, tray.width, tray.height, traySvg(paint + 1));
    const walk = TRAY_AT - 400;
    animate(box, [{ transform: `translateX(${(tray.from - tray.x).toFixed(1)}px)` }, { transform: 'none' }], 400, walk, 'cubic-bezier(0.3, 0.3, 0.5, 1)');
    march(box, 400, walk, 320);
    animate(box.querySelector('.tray-steam')!, [{ opacity: 0.2 }, { opacity: 0.9 }, { opacity: 0.2 }], 0, 1500, 'ease-in-out', 6);
    hearts(scene, bed.x - bed.width * 0.24, floor - bed.height * 0.8, clamp(bed.height * 0.11, 9, 30), TRAY_AT + 300);
    showWords(scene, WORDS_Y, GREETING, '', TRAY_AT + 500, BREAKFAST_MS - 300, 'is-mothers');
    return [900, 1500, 2100, 2700].map((at): SoundCue => ({ at, sound: 'hop' })).concat([{ at: TRAY_AT, sound: 'jingle' }, { at: TRAY_AT + 600, sound: 'pluck' }, { at: TRAY_AT + 1100, sound: 'pluck' }]);
  });
}

export interface GardenPlan {
  mother: { x: number; height: number };
  kittens: { x: number; height: number; at: number }[];
  /** The flowers, the far ones first: the foot of each, how tall, and when it opens. */
  flowers: { x: number; foot: number; height: number; at: number }[];
}

export function planMothersGarden(view: Size, floor: number): GardenPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.6, view.width * 0.4), 40, 260);
  const small = height * 0.56;
  const step = small * 0.9;
  const aside = clamp(Math.floor((view.width / 2 - height * 0.42) / step), 1, 3);
  const kittens = [-1, 1].flatMap((way) => Array.from({ length: aside }, (_, index) => ({ x: view.width / 2 + way * (height * 0.42 + step * (index + 0.5)), height: small, at: 1500 + index * 350 + (way === 1 ? 170 : 0) })));
  const flowers: GardenPlan['flowers'] = [];
  for (let row = 0; row < 3; row += 1) {
    const tall = clamp(room * 0.3, 24, 96) * lerp(0.6, 1, row / 2);
    const count = clamp(Math.round(view.width / (tall * 0.85)), 4, 16);
    for (let index = 0; index < count; index += 1) {
      const x = (view.width * (index + (row === 1 ? 0.15 : 0.5))) / count;
      // None in front of her.
      if (row === 2 && Math.abs(x - view.width / 2) < height * 0.36 + tall / 4) continue;
      flowers.push({ x, foot: floor - room * [0.24, 0.13, -0.03][row]!, height: tall * (index % 2 ? 0.86 : 1), at: 300 + Math.abs(x / view.width - 0.5) * 3600 + row * 200 });
    }
  }
  return { mother: { x: view.width / 2, height }, kittens, flowers };
}

/** A flower on its stem, 40 x 80. */
const flower = (index: number): string =>
  svg('0 0 40 80', `<path d="M20 80 C18 60 22 44 20 22 M20 62 C10 60 7 54 6 47 C15 47 20 53 20 62 C30 58 33 52 34 45 C25 45 20 51 20 60" fill="#6fae5c" stroke="#3d6b35" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 80 C18 60 22 44 20 22" fill="none" stroke="#4f8a45" stroke-width="3" stroke-linecap="round"/>${bloom(20, 19, 18, petal(index))}`);

/** A ring of flowers on the brow of the sitting cat, under its ears. */
const FLOWER_CROWN = `<path d="M13 13.4 C18 8 32 8 37 13.4" fill="none" stroke="#4f8a45" stroke-width="2.4" stroke-linecap="round"/>${[[13.4, 13], [19, 10.2], [25, 9.2], [31, 10.2], [36.6, 13]].map(([x, y], index) => `<g transform="translate(${x} ${y}) scale(0.27)">${bloom(0, 0, 14, petal(index))}</g>`).join('')}`;

export function playMothersGarden(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-mothers-garden', GARDEN_MS, (scene, view, floor) => {
    const plan = planMothersGarden(view, floor);
    const room = roomUnder(floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const lawn = document.createElement('div');
    lawn.className = 'mothers-lawn';
    lawn.style.top = `${(floor - room * 0.28).toFixed(1)}px`;
    scene.append(lawn);
    const grow = ({ x, foot, height, at }: GardenPlan['flowers'][number], index: number) => {
      const box = stand(scene, 'mothers-flower', x, foot, height / 2, height, flower(index * 5 + 1));
      animate(box, [{ transform: 'scale(0)' }, { transform: 'scale(1.1)', offset: 0.75 }, { transform: 'none' }], at, 900, 'ease-out');
      animate(box, [{ rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-3deg' }], 0, 2500 + (index % 4) * 230, 'ease-in-out', 4);
    };
    const near = plan.flowers.filter(({ foot }) => foot > floor);
    for (const [index, each] of plan.flowers.filter((one) => !near.includes(one)).entries()) grow(each, index);
    const { mother } = plan;
    const lady = stand(scene, 'mothers-cat', mother.x, floor, mother.height * SITTING, mother.height, `<div class="season-fill">${dressedCat(paint, `<g class="mothers-crown">${FLOWER_CROWN}</g>`, 'happy')}</div>`);
    riseUp(lady, 200, 700);
    animate(lady.querySelector('.mothers-crown')!, [{ opacity: 0, transform: 'translateY(-26px)' }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: 'none' }], 3300, 700, 'ease-in');
    for (const [index, { x, height, at }] of plan.kittens.entries()) {
      const coat = catCoat(paint + index + 1);
      const held = `<path d="M44 40 L47 18" stroke="#4f8a45" stroke-width="2.6" stroke-linecap="round"/>${bloom(48, 12, 10, petal(index + 1))}`;
      const cat = stand(scene, 'mothers-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index + 1, catArm(coat, sitShoulder(-1), [11, 48], { elbow: [11.5, 42] }) + catHold(coat, held, [[1, [44.6, 36]]]), 'happy', 'up', BEARING)}</div>`);
      riseUp(cat, at, 560);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-8%)' }, { transform: 'none' }], 4200 + index * 110, 620, 'ease-in-out', 5);
    }
    for (const [index, each] of near.entries()) grow(each, index + 30);
    hearts(scene, mother.x, floor - mother.height * 1.12, clamp(mother.height * 0.12, 9, 26), 4200);
    showWords(scene, WORDS_Y, GREETING, '', 3800, GARDEN_MS - 300, 'is-mothers');
    return [500, 1000, 1500, 2000, 2500].map((at): SoundCue => ({ at, sound: 'pluck' })).concat([{ at: 3950, sound: 'jingle' }]);
  });
}

/* ---------- Under the sea ---------- */

export function playMothersSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-mothers',
    // Anemones and sea lilies are the bouquets here.
    props: [seaGrowth('sea-lily', 0.1, 0.54, 0), seaGrowth('anemone-plume', 0.3, 0.46, 1), seaGrowth('sea-lily', 0.7, 0.5, 2, 'filter:hue-rotate(250deg)'), seaGrowth('anemone-plume', 0.9, 0.52, 3, 'filter:hue-rotate(-40deg)')],
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [{ name: 'jelly-heart', pulse: 2300 }, { name: 'jelly-blossom', pulse: 2600 }], { count: 11, size: [0.09, 0.16], band: [0.5, 0.86], sink: [-0.12, -0.04] });
    },
    sounds: [{ at: 1900, sound: 'pluck' }, { at: 2400, sound: 'pluck' }, { at: 2900, sound: 'jingle' }],
  }, random);
}
