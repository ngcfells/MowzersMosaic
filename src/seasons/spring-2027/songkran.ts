/**
 * Songkran, the Thai new year in the middle of April: water, first poured over the hands of the old ones and now all over the
 * street. No Buddha images and no monks in it, and the sand towers are never knocked over.
 *
 * - New puzzle: buckets of water are tipped over the board; or elephants go by and spray the tiles away, and cats ride on one of them.
 * - Win: arches of water between two cats, with a rainbow in them; or sand towers with paper flags. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { seaDrift, seaPile, standStill } from '../../ui/sea-art';
import {
  BEARING, SITTING, crossingPlan, dressedCat, fall, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg, swing, waving,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { catArm, catCoat, catHold, sitShoulder, type FaceCoat } from '../../ui/pets';

export type WaterVariant = ShuffleVariant<'water-fight'>;
export type WaterPlan = ScenePlan<WaterVariant>;

/** A bucket with water in it, 60 x 60. */
const BUCKET = svg('0 0 60 60', '<path d="M8 16 C8 -4 52 -4 52 16" fill="none" stroke="#5a6470" stroke-width="3"/><path d="M8 16 H52 L46 56 H14 Z" fill="#f0668c" stroke="#7a1f3c" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="30" cy="16" rx="22" ry="5.5" fill="#8fd3f0" stroke="#7a1f3c" stroke-width="2.4"/><path d="M12 30 H48" stroke="#ffb8cc" stroke-width="3.6"/>');

/** A water squirter in the front paws of the sitting cat, to our right: one paw on its grip, the other under the barrel. */
const SQUIRTER = (coat: FaceCoat) =>
  catHold(
    coat,
    '<g stroke="#1f4a6b" stroke-width="1.4" stroke-linejoin="round"><path d="M26 32 H46 C48 32 48 39 46 39 H36 L34 46 H29 L30 39 H26 Z" fill="#35b3d6"/><path d="M47 34 H54 V37 H47 Z" fill="#ff9a3c"/><path d="M29 26 H41 C43 26 43 32 41 32 H29 C27 32 27 26 29 26 Z" fill="#ffd05a"/></g>',
    [[-1, [31.6, 44], [19.6, 46.8]], [1, [43.4, 41.2], [39.6, 48.8]]],
  );

/** Where the cats sit on the elephant's back, by how many they are: the middle of each and its seat. The first one is in front. */
const SEATS = [[], [[54, 25]], [[66, 25], [42, 25]], [[73, 27], [52, 24], [31, 28]]] as const;
export type Riders = 0 | 1 | 2 | 3;
/** The cats on an elephant, 23 wide each: the one in front has a squirter, the others have their paws in the air. */
const riders = (count: Riders, paint: number): string =>
  SEATS[count].map(([x, seat], index) => {
    const face = paint + index * 3;
    const coat = catCoat(face);
    const held = index === 0 ? SQUIRTER(coat) : waving(coat) + catArm(coat, sitShoulder(1), [46.6, 15], { elbow: [44, 29] });
    return `<g class="elephant-rider" style="transform-origin:${x}px ${seat}px"><svg x="${x - 14}" y="${seat - 35.8}" width="28" height="35.8" viewBox="0 0 50 64" overflow="visible">${dressedCat(face, held, 'happy', 'up', BEARING)}</svg></g>`;
  }).reverse().join('');

/** Which of the elephants carries cats, and how many: always one of them (owner, 2026-12-24). */
export function planRiders(elephants: number, random: Random = Math.random): Riders[] {
  const chosen = Math.floor(random() * elephants);
  const roll = random();
  return Array.from({ length: elephants }, (_, index) => (index !== chosen ? 0 : roll < 0.4 ? 1 : roll < 0.75 ? 2 : 3));
}

/** An elephant to our right, 150 x 100, with a cloth and a garland: its `elephant-leg` groups walk and its `elephant-trunk` is up. */
const ELEPHANT_ASPECT = 100 / 150;
const LEG = (x: number, dark: boolean) => `<g class="elephant-leg"><path d="M${x} 62 H${x + 17} V94 C${x + 17} 98 ${x} 98 ${x} 94 Z" fill="${dark ? '#7f8a96' : '#9aa5b1'}" stroke="#3f4853" stroke-width="2.4"/><path d="M${x + 3} 94 h0.1 M${x + 8.5} 95 h0.1 M${x + 14} 94 h0.1" stroke="#f3ead6" stroke-width="3.6" stroke-linecap="round"/></g>`;
export const elephantSvg = (cats: Riders = 0, paint = 0): string => svg(
  '0 0 150 100',
  `<path d="M12 44 C4 52 4 62 7 70" fill="none" stroke="#3f4853" stroke-width="4.6" stroke-linecap="round"/>${LEG(28, true)}${LEG(74, true)}` +
    `<path d="M10 52 C8 26 34 14 60 16 C84 17 96 26 98 44 C99 60 92 70 78 72 H30 C18 72 11 64 10 52 Z" fill="#9aa5b1" stroke="#3f4853" stroke-width="2.6"/>${LEG(16, false)}${LEG(62, false)}` +
    '<path d="M36 17 C44 15 60 15 70 18 L72 50 C60 55 46 55 34 50 Z" fill="#d1406b" stroke="#6b1230" stroke-width="2.2"/><path d="M35 44 C47 49 60 49 72 44 L72 50 C60 55 46 55 34 50 Z" fill="#ffd05a" stroke="#6b1230" stroke-width="1.6"/><g fill="#ffd05a"><circle cx="46" cy="30" r="2.6"/><circle cx="54" cy="36" r="2.6"/><circle cx="62" cy="30" r="2.6"/></g>' +
    riders(cats, paint) +
    '<g class="elephant-trunk"><path d="M118 40 C134 42 140 32 138 20 C137 12 130 10 128 15" fill="none" stroke="#3f4853" stroke-width="15" stroke-linecap="round"/><path d="M118 40 C134 42 140 32 138 20 C137 12 130 10 128 15" fill="none" stroke="#9aa5b1" stroke-width="10.4" stroke-linecap="round"/></g>' +
    '<circle cx="108" cy="38" r="20" fill="#9aa5b1" stroke="#3f4853" stroke-width="2.6"/><path d="M98 24 C82 20 76 34 80 48 C84 58 96 58 101 48 Z" fill="#aeb8c3" stroke="#3f4853" stroke-width="2.4"/><path d="M94 30 C86 30 84 38 87 46" fill="none" stroke="#e3a9b4" stroke-width="4.6" stroke-linecap="round"/><circle cx="114" cy="33" r="2.8" fill="#20262d"/><circle cx="115" cy="32" r="0.9" fill="#ffffff"/><path d="M112 50 C116 53 121 52 123 49" fill="none" stroke="#3f4853" stroke-width="2.2" stroke-linecap="round"/><path d="M116 47 C122 52 128 54 134 52 C130 58 120 58 114 53 Z" fill="#fffaf0" stroke="#8a7a5a" stroke-width="1.6"/>' +
    `<g fill="#fffdf4" stroke="#b9a86a" stroke-width="0.9">${Array.from({ length: 8 }, (_, index) => `<circle cx="${90 + index * 3.6}" cy="${(58 + Math.sin((index / 7) * Math.PI) * 7).toFixed(1)}" r="3.2"/>`).join('')}</g>`,
);

/** Jasmine from the front, 40 x 40. */
export const JASMINE = svg('0 0 40 40', `<g fill="#fffdf6" stroke="#a9a27a" stroke-width="1.4">${[0, 72, 144, 216, 288].map((turn) => `<path transform="rotate(${turn} 20 20)" d="M20 20 C12 14 14 4 20 2 C26 4 28 14 20 20 Z"/>`).join('')}</g><circle cx="20" cy="20" r="3" fill="#ffd75e"/>`);

const drop = (layer: HTMLElement, x: number, y: number, size: number, dx: number, dy: number, high: number, at: number, ms: number, className = 'season-spot'): void => {
  const piece = fixedBox(`${className} water-drop`, x, y, size, size);
  layer.append(piece);
  animate(piece, [
    { opacity: 0, transform: 'scale(0.5)' },
    { opacity: 0.950, transform: `translate(${(dx * 0.45).toFixed(1)}px, ${(-high).toFixed(1)}px)`, offset: 0.4, easing: 'ease-in' },
    { opacity: 0, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.5, 0.7)` },
  ], at, ms, 'ease-out');
};

export function planWater(stage: SceneStage, random: Random = Math.random, variant: WaterVariant = 'buckets'): WaterPlan {
  if (variant === 'elephant') {
    return crossingPlan(stage, random, variant, { aspect: ELEPHANT_ASPECT, widest: 0.52, ms: 2900, every: 1700 }, ({ enterAt, exitAt }) => [{ at: lerp(enterAt, exitAt, 0.12), sound: 'trumpet' } as SoundCue, ...[0.3, 0.55, 0.75].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'splash' }))], 0.85);
  }
  return spotPlan(stage, random, variant, { count: 12, per: 6, reach: 2.4, wait: 480 }, 'splash');
}

export function playWater(layer: HTMLElement, plan: WaterPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'knock');
  const size = stage.tiles[0]?.size ?? 30;
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const side = index % 2 === 0 ? 1 : -1;
    const wide = size * 1.7;
    const bucket = spotBox(layer, 'songkran-bucket', x - side * size * 0.9, y - size * 1.1, wide, wide, BUCKET, at, 1350);
    animate(bucket, [{ rotate: '0deg' }, { rotate: `${-side * 14}deg`, offset: 0.2 }, { rotate: `${side * 118}deg`, offset: 0.42 }, { rotate: `${side * 118}deg`, offset: 0.8 }, { rotate: '0deg' }], at, 1350, 'ease-in-out');
    for (let piece = 0; piece < 11; piece += 1) {
      const lean = (piece / 10 - 0.35) * size * 2.6 * side;
      drop(layer, x - side * size * 0.1, y - size * 0.8, size * (0.26 + (piece % 3) * 0.090), lean, size * lerp(1.6, 2.5, (piece % 4) / 3), size * 0.2, at + 420 + piece * 22, 640);
    }
  }
  const cats = planRiders(plan.passes.length);
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'songkran-elephant', elephantSvg(cats[turn], plan.paint), 3, 0.012);
    for (const [seat, cat] of [...box.querySelectorAll('.elephant-rider')].entries()) {
      animate(cat, [{ transform: 'rotate(-4deg)' }, { transform: 'translateY(-2px) rotate(0deg)' }, { transform: 'rotate(4deg)' }, { transform: 'translateY(-2px) rotate(0deg)' }, { transform: 'rotate(-4deg)' }], pass.enterAt - seat * 140, 1240, 'ease-in-out', Math.ceil(span / 1240) + 1);
    }
    swing(box.querySelectorAll('.elephant-leg'), pass.enterAt, span, 620, 12);
    const trunk = box.querySelector('.elephant-trunk');
    if (trunk) animate(trunk, [{ rotate: '6deg' }, { rotate: '-9deg' }, { rotate: '6deg' }], pass.enterAt, 480, 'ease-in-out', Math.ceil(span / 480));
    for (let piece = 0; piece < 34; piece += 1) {
      const share = lerp(0.04, 0.84, piece / 33);
      const wide = pass.height * (0.075 + (piece % 3) * 0.025);
      drop(layer, lerp(pass.from, pass.to, share) + pass.way * pass.width * 0.36, pass.floor - pass.height * 0.86, wide, pass.way * pass.width * lerp(0.35, 0.85, (piece % 6) / 5), pass.height * 0.7, pass.height * 0.16, pass.enterAt + share * span, 720);
    }
  }
  return taken;
}

/* ---------- The wins ---------- */

export const ARCHES_MS = 7600;
export const SAND_MS = 8000;

export interface ArchesPlan {
  cats: { x: number; height: number; side: 1 | -1 }[];
  /** From a cat's squirter to the middle and beyond: where each starts, how far it goes and how high. */
  arches: { x: number; y: number; far: number; high: number; way: 1 | -1 }[];
}

export function planArches(view: Size, floor: number): ArchesPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.52, view.width * 0.26), 36, 170);
  const half = height * SITTING * 0.62;
  const cats = ([-1, 1] as const).map((side) => ({ x: side === -1 ? half + 4 : view.width - half - 4, height, side }));
  return {
    cats,
    arches: cats.flatMap(({ x, side }) => [0.58, 0.82].map((share, index) => {
      const y = floor - height * 0.52;
      return { x: x - side * height * 0.42, y, far: (view.width - height) * share, high: Math.min(y - (floor - room), view.width * 0.6) * (index === 0 ? 0.66 : 0.96), way: -side as 1 | -1 };
    })),
  };
}

export function playArches(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-songkran', ARCHES_MS, (scene, view, floor) => {
    const { cats, arches } = planArches(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const room = roomUnder(floor);
    const bow = Math.min(view.width * 0.8, room * 1.7);
    const rainbow = fixedBox('songkran-bow', view.width / 2, floor - bow / 4, bow, bow / 2);
    scene.append(rainbow);
    animate(rainbow, [{ opacity: 0 }, { opacity: 0.550 }], 1900, 1400);
    for (const [index, { x, height, side }] of cats.entries()) {
      const cat = stand(scene, 'songkran-cat', x, floor, height * SITTING, height, `<div class="season-fill" style="transform:scaleX(${-side})">${dressedCat(paint + index * 3, SQUIRTER(catCoat(paint + index * 3)), 'happy', 'up', { front: 'none' })}</div>`);
      riseUp(cat, 200 + index * 160);
    }
    for (const [index, { x, y, far, high, way }] of arches.entries()) {
      const drops = 46;
      for (let piece = 0; piece < drops; piece += 1) {
        const size = lerp(5, 11, random()) * clamp(room / 380, 0.6, 1.3);
        const bead = fixedBox('season-prop water-drop', x, y, size, size);
        scene.append(bead);
        const reach = far * lerp(0.94, 1.06, random());
        // Along a parabola, down to the foot of the page.
        const fallTo = floor - y;
        animate(bead, Array.from({ length: 9 }, (_, step) => {
          const share = step / 8;
          return { opacity: step === 0 || step === 8 ? 0 : 0.950, transform: `translate(${(way * reach * share).toFixed(1)}px, ${(-high * 4 * share * (1 - share) + fallTo * share * share).toFixed(1)}px)` };
        }), 900 + index * 180 + piece * 105, 1250);
      }
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 46), 8, 24), size: [12, 20], from: 1200, to: 4700, ms: 2900 }, () => ({ className: 'songkran-jasmine', html: JASMINE }));
    return [900, 1500, 2200, 2900, 3600, 4300, 5000].map((at, index): SoundCue => ({ at, sound: index % 3 === 2 ? 'bubble' : 'splash' }));
  });
}

export interface SandPlan {
  towers: { x: number; height: number; at: number }[];
  cats: { x: number; height: number }[];
}

export function planSand(view: Size, floor: number): SandPlan {
  const room = roomUnder(floor);
  const tall = clamp(Math.min(room * 0.8, view.width * 0.5), 60, 330);
  const spread = Math.min(view.width * 0.31, tall * 1.02);
  const cat = clamp(Math.min(room * 0.36, view.width * 0.17), 28, 120);
  const cats = view.width > tall * 2.2 + spread * 2 ? [-1, 1].map((side) => ({ x: view.width / 2 + side * (spread + tall * 0.62), height: cat })) : [];
  return {
    towers: [{ x: view.width / 2, height: tall, at: 500 }, { x: view.width / 2 - spread, height: tall * 0.66, at: 1300 }, { x: view.width / 2 + spread, height: tall * 0.66, at: 1700 }],
    cats,
  };
}

const FLAG_COLORS = ['#e0416b', '#ffc31f', '#2fa5c9', '#4fae52', '#8f5fd0'] as const;
/** A tower of sand in rings with a point, 90 x 100, and paper flags in it, each in a group `sand-flag`. */
const SAND_TOWER = (() => {
  const flag = (x: number, y: number, index: number) => `<g class="sand-flag"><path d="M${x} ${y} V${y - 20}" stroke="#7a5a2c" stroke-width="1.6" stroke-linecap="round"/><path d="M${x} ${y - 20} L${x + 11} ${y - 16.5} L${x} ${y - 12} Z" fill="${FLAG_COLORS[index % 5]!}" stroke="#5a3a1c" stroke-width="0.8" stroke-linejoin="round"/></g>`;
  const rings = [[45, 100, 43, 19], [45, 82, 34, 17], [45, 66, 26, 15], [45, 52, 18, 13]].map(([x, foot, half, high], index) => `<path d="M${x! - half!} ${foot} C${x! - half! - 1} ${foot! - high! * 0.6} ${x! - half! + 4} ${foot! - high!} ${x! - half! + 8} ${foot! - high!} H${x! + half! - 8} C${x! + half! - 4} ${foot! - high!} ${x! + half! + 1} ${foot! - high! * 0.6} ${x! + half!} ${foot} Z" fill="${index % 2 ? '#e3c081' : '#d9b16c'}" stroke="#8a6428" stroke-width="1.8" stroke-linejoin="round"/>`).join('');
  return svg('0 0 90 100', `${rings}<path d="M36 40 C40 32 43 26 45 18 C47 26 50 32 54 40 Z" fill="#e3c081" stroke="#8a6428" stroke-width="1.8" stroke-linejoin="round"/><g fill="#fffdf4" stroke="#b9a86a" stroke-width="0.6">${Array.from({ length: 9 }, (_, index) => `<circle cx="${17 + index * 7}" cy="83" r="2.4"/>`).join('')}</g>${[[10, 84, 0], [80, 84, 1], [18, 67, 2], [72, 67, 3], [28, 53, 4], [62, 53, 0], [45, 20, 1]].map(([x, y, index]) => flag(x!, y!, index!)).join('')}`);
})();

export function playSand(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-songkran-sand', SAND_MS, (scene, view, floor) => {
    const { towers, cats } = planSand(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const sounds: SoundCue[] = [];
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'sand-cat', x, floor, height * SITTING, height, dressedCat(paint + index, ''));
      riseUp(cat, 900 + index * 200);
    }
    for (const { x, height, at } of towers) {
      const tower = stand(scene, 'sand-tower', x, floor, height * 0.9, height, SAND_TOWER);
      tower.style.transformOrigin = '50% 100%';
      animate(tower, [{ opacity: 0, transform: 'scaleY(0.080)' }, { opacity: 1, offset: 0.15 }, { opacity: 1, transform: 'scaleY(1.030)', offset: 0.85 }, { opacity: 1, transform: 'none' }], at, 1300, 'ease-out');
      sounds.push({ at, sound: 'gust' });
      for (const [index, flag] of [...tower.querySelectorAll('.sand-flag')].entries()) {
        const put = at + 1250 + index * 190;
        animate(flag, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], put, 260, 'ease-in');
        animate(flag, [{ rotate: '-4deg' }, { rotate: '5deg' }, { rotate: '-4deg' }], put + 260, 1100 + index * 60, 'ease-in-out', 5);
        if (index % 2 === 0) sounds.push({ at: put + 200, sound: 'tok' });
      }
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 40), 9, 28), size: [12, 20], from: 1500, to: 5000, ms: 3000 }, () => ({ className: 'songkran-jasmine', html: JASMINE }));
    return sounds.sort((a, b) => a.at - b.at);
  });
}

/** Weed in the colors of the paper flags: its light, its middle, its dark, and its edge. */
const WEEDS = {
  // Not red: red with a gold star is a country's flag.
  violet: ['#d9a2ea', '#9a52b8', '#5b2a78', '#33144a'],
  gold: ['#f6d36c', '#cf9a2c', '#8a5c16', '#50330a'],
  green: ['#8fd07a', '#3f9450', '#1f5c36', '#0f331d'],
} as const;

/**
 * A flag of the sea on a twig of black coral, its foot at (x, y): a blade of weed for the cloth, and a sea star or a
 * barnacle on it (owner, 2026-12-23). The towers of sand have paper ones on land.
 */
function weedFlag(x: number, y: number, size: number, weed: keyof typeof WEEDS, way: 1 | -1, emblem: 'star' | 'barnacle'): string {
  const [light, middle, dark, edge] = WEEDS[weed];
  const mark =
    emblem === 'star'
      ? '<image href="sprites/sea/sea-star.webp" x="13" y="-61" width="27" height="26"/>'
      : '<g transform="translate(26 -45)"><path d="M-10 8 L-4.6 -7 C-2.4 -9.4 2.4 -9.4 4.6 -7 L10 8 C5 11 -5 11 -10 8 Z" fill="#e9e2d0" stroke="#5d5342" stroke-width="1.3" stroke-linejoin="round"/><path d="M-5.6 8.6 L-2.6 -6 M0 9.6 V-6 M5.6 8.6 L2.6 -6" stroke="#a89c84" stroke-width="1.3"/><ellipse cy="-7" rx="4.3" ry="2.1" fill="#4b4257" stroke="#5d5342" stroke-width="1"/></g>';
  return (
    `<g transform="translate(${x} ${y}) scale(${size * way} ${size})"><path d="M0 2 C-1.6 -18 1.4 -40 0 -64" fill="none" stroke="#1d1410" stroke-width="4.6" stroke-linecap="round"/><path d="M-0.6 1 C-2 -18 0.8 -40 -0.6 -62" fill="none" stroke="#7a5a44" stroke-width="1.5" stroke-linecap="round"/>` +
    `<g class="weed-flag"><path d="M0 -62 C14 -70 28 -55 44 -62 C53 -66 60 -63 68 -60 L57 -48 L67 -35 C54 -32 46 -41 34 -36 C22 -31 12 -40 0 -33 Z" fill="url(#weed-${weed})" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M2 -48 C16 -53 30 -43 55 -49 M12 -51 L18 -60 M14 -47 L20 -38 M40 -47 L47 -57 M42 -46 L49 -38" fill="none" stroke="${dark}" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/><path d="M4 -59 C16 -65 28 -52 43 -58" fill="none" stroke="${light}" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>${mark}</g>` +
    `<defs><linearGradient id="weed-${weed}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="0.45" stop-color="${middle}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs></g>`
  );
}

/** The picture of the tower is 185 x 310: a flag at its top, and one on each side. */
const TOWER_FLAGS = `<svg viewBox="0 0 185 310" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true" focusable="false">${weedFlag(64, 134, 0.92, 'gold', -1, 'barnacle')}${weedFlag(121, 134, 0.92, 'green', 1, 'barnacle')}${weedFlag(91, 46, 1.15, 'violet', 1, 'star')}</svg>`;

export function playSongkranSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    // The towers are of sand, as they always were, dressed with shells and a small sea star. The bowl for the water is an
    // empty shell on stones; and where the jasmine fell, small white jellies drift: stars of plankton looked like snow.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [{ name: 'jelly-gold', pulse: 2100, style: 'filter:saturate(0.15) brightness(1.4)' }], { count: 14, size: [0.045, 0.07], band: [0.3, 0.9], sink: [-0.03, 0.06] });
      const stands = standStill(scene, view, floor, room, [
        seaPile([{ name: 'sand-tower', over: TOWER_FLAGS }], 0.13, 0.54),
        seaPile([{ name: 'sea-pillar', scale: 0.55 }, { name: 'shell-open', scale: 0.9 }], 0.42, 0.38),
        seaPile([{ name: 'sand-tower', over: TOWER_FLAGS }], 0.88, 0.46),
      ]);
      for (const [index, flag] of stands.flatMap((stand) => [...stand.querySelectorAll('.weed-flag')]).entries()) {
        animate(flag, [{ transform: 'skewY(-5deg) scaleX(1)' }, { transform: 'skewY(6deg) scaleX(0.93)' }, { transform: 'skewY(-5deg) scaleX(1)' }], 0, 2300 + index * 170, 'ease-in-out', 4);
      }
    },
    sounds: [{ at: 1600, sound: 'splash' }, { at: 2500, sound: 'splash' }, { at: 3400, sound: 'splash' }],
  }, random);
}
