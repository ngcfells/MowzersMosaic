/**
 * Galungan, in Bali: the days on which the ancestors come home and good is stronger than its opposite. It comes every 210 days,
 * by the Pawukon calendar, so it goes through all the seasons and some years have it twice. A holiday of faith: calm, no joke
 * in it, and it greets nobody with words.
 *
 * - New puzzle: penjors, the tall bamboo poles that bow over the road before every house, spring up and lift the tiles; or cats
 *   go by with towers of fruit and flowers on their heads, as offerings are carried to the temple.
 * - Win: a village road under its penjors in the evening; or the split gate of a temple with the sun coming up behind the
 *   mountain. Under the sea tall sea pens bow over the sea floor as the penjors do, among anemones like flowers.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, sitShoulder } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { seaDrift, seaGrowth } from '../../ui/sea-art';
import {
  SITTING, crossingPlan, dressedCat, fall, march, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type PenjorVariant = ShuffleVariant<'penjors'>;
export type PenjorPlan = ScenePlan<PenjorVariant>;

const LINE = '#4a3110';
const LEAF = '#f2e3a0';
const WHITE = '#fffdf2';
const YELLOW = '#f6c93c';

type P = readonly [number, number];
const along = ([a, b, c, d]: readonly [P, P, P, P], t: number): P => {
  const u = 1 - t;
  const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
  return [at(0), at(1)];
};

/** A penjor's width for a height of one. */
export const PENJOR = 90 / 200;

/**
 * A penjor, 90 x 200: a bamboo pole that bows to our right, dressed in young palm leaf, white and yellow cloth at its foot, a
 * small shrine of bamboo for the offerings, and the long woven pendant that hangs from its tip.
 */
export function penjorSvg(): string {
  const pole = [[22, 200], [16, 110], [18, 22], [70, 24]] as const;
  const path = `M${pole[0].join(' ')} C${pole.slice(1).map((point) => point.join(' ')).join(' ')}`;
  const tufts = Array.from({ length: 11 }, (_, index) => {
    const t = 0.24 + index * 0.066;
    const [x, y] = along(pole, t);
    const [nx, ny] = along(pole, t + 0.01);
    const turn = (Math.atan2(ny - y, nx - x) * 180) / Math.PI;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(0)}) scale(${(1.05 - index * 0.04).toFixed(2)})"><path d="M0 0 C-5 -4 -9 -9 -15 -10 C-13 -5 -8 -1 0 0 Z M0 0 C-5 4 -9 9 -15 10 C-13 5 -8 1 0 0 Z" fill="${index % 2 ? '#c9d77a' : LEAF}" stroke="${LINE}" stroke-width="1"/></g>`;
  }).join('');
  const pendant =
    `<g class="penjor-pendant"><path d="M70 24 V38" stroke="${LINE}" stroke-width="1.6"/><path d="M70 36 L79 46 L70 56 L61 46 Z" fill="${LEAF}" stroke="${LINE}" stroke-width="1.4"/><circle cx="70" cy="46" r="3.4" fill="#e0592a"/>` +
    `<path d="M64 56 H76 L74 84 L70 90 L66 84 Z" fill="${WHITE}" stroke="${LINE}" stroke-width="1.3"/><path d="M65 62 H75 M65.5 69 H74.5 M66 76 H74" stroke="${YELLOW}" stroke-width="3"/><path d="M66 86 L62 100 M70 90 V106 M74 86 L78 100" stroke="${LEAF}" stroke-width="2.4" stroke-linecap="round"/></g>`;
  const shrine = `<g stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"><path d="M22 146 H44 V158 H22 Z" fill="#d9b25c"/><path d="M19 147 L33 134 L47 147 Z" fill="#b9863a"/><path d="M24 158 L22 200 M42 158 L42 200" fill="none" stroke-width="2.4"/></g><circle cx="29" cy="152" r="3" fill="#ff8f3c"/><circle cx="36" cy="152" r="3" fill="#ffffff"/>`;
  return svg('0 0 90 200', `<path d="${path}" fill="none" stroke="${LINE}" stroke-width="6.4" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#dcb65a" stroke-width="4" stroke-linecap="round"/>${tufts}<path d="M16.4 196 L15.8 166 H25 L26 196 Z" fill="${WHITE}" stroke="${LINE}" stroke-width="1.3"/><path d="M16 174 H25 M16 184 H25.6" stroke="${YELLOW}" stroke-width="4"/>${shrine}${pendant}`);
}

const FRUIT = ['#e2553a', '#f3a02c', '#9ac04a', '#f0cf45'] as const;

/** A tower of fruit and flowers over the head of the sitting cat, and the two paws that steady it. */
const gebogan = (paint: number): string => {
  const rows = [[25, 2, 15, 5], [25, -9, 13, 4], [25, -19, 10.6, 3], [25, -28, 8, 2]] as const;
  const fruit = rows.map(([x, y, half, count], row) => Array.from({ length: count + 1 }, (_, index) => `<circle cx="${lerp(x - half, x + half, index / count).toFixed(1)}" cy="${y - 1}" r="5.4" fill="${FRUIT[(index + row + paint) % FRUIT.length]}" stroke="${LINE}" stroke-width="1.1"/>`).join('')).join('');
  const crown = `<path d="M25 -34 L17 -52 L22 -48 L25 -60 L28 -48 L33 -52 Z" fill="${LEAF}" stroke="${LINE}" stroke-width="1.2" stroke-linejoin="round"/>${[[17, -35], [25, -37], [33, -35]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${WHITE}" stroke="${LINE}" stroke-width="0.9"/><circle cx="${x}" cy="${y}" r="1.7" fill="${YELLOW}"/>`).join('')}`;
  const coat = catCoat(paint);
  const arm = (side: 1 | -1) => catArm(coat, sitShoulder(side), [25 + side * 19, 9], { elbow: [25 + side * 23, 25] });
  return `${fruit}${crown}<path d="M6 6 H44 L40 12 H10 Z" fill="#c8932f" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/>${arm(-1)}${arm(1)}`;
};

/** The sash that is worn to a temple. */
const SASH = `<path d="M9.4 44 C18 48 32 48 40.6 44 L41.6 49.6 C32 53.6 18 53.6 8.4 49.6 Z" fill="${YELLOW}" stroke="${LINE}" stroke-width="1.2"/><path d="M29 50 L32 61 L25.6 60 L26 51 Z" fill="${YELLOW}" stroke="${LINE}" stroke-width="1.2" stroke-linejoin="round"/>`;
/** How high the tower stands over its cat, for a cat's height of one. */
const TOWER_OVER = 60 / 64;
const carrier = (paint: number): string => dressedCat(paint, SASH + gebogan(paint), 'calm', 'up', { front: 'none', tail: false });
const sitter = (paint: number): string => dressedCat(paint, SASH, 'happy', 'up', { front: 'both' });

/** Three carriers in a line, 180 x 128. */
export const PROCESSION_ASPECT = 128 / 180;
export function processionSvg(paint: number): string {
  const cat = (x: number, index: number) => `<g class="offering-cat"><svg x="${x}" y="62" width="50" height="64" viewBox="0 0 50 64" overflow="visible">${carrier(paint + index)}</svg></g>`;
  return svg('0 0 180 128', cat(4, 0) + cat(65, 1) + cat(126, 2));
}

export function planPenjors(stage: SceneStage, random: Random = Math.random, variant: PenjorVariant = 'springing-up'): PenjorPlan {
  if (variant === 'offerings') {
    return crossingPlan(stage, random, variant, { aspect: PROCESSION_ASPECT, widest: 0.7, ms: 3200, every: 1600 }, ({ enterAt, exitAt }) => [0.25, 0.7].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'jingle' })), 0.5);
  }
  return spotPlan(stage, random, variant, { count: 9, per: 7, reach: 2.6, wait: 260 }, 'pluck');
}

export function playPenjors(layer: HTMLElement, plan: PenjorPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'springing-up' ? 'lift' : 'follow');
  const size = stage.tiles[0]?.size ?? 30;
  const tall = clamp(size * 5.2, 120, 260);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const way = index % 2 ? -1 : 1;
    const box = spotBox(layer, 'penjor', x + way * tall * PENJOR * 0.2, y - tall * 0.28, tall * PENJOR, tall, `<div class="season-fill" style="transform:scaleX(${way})">${penjorSvg()}</div>`, at, 1900);
    swayPendant(box, at, 1900, index);
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'procession', processionSvg(plan.paint + turn * 3));
    march(box, pass.enterAt, span, 420);
  }
  return taken;
}

function swayPendant(root: ParentNode, from: number, ms: number, index: number): void {
  const step = 1700 + (index % 4) * 160;
  for (const pendant of root.querySelectorAll('.penjor-pendant')) animate(pendant, [{ rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '-6deg' }], from, step, 'ease-in-out', Math.ceil(ms / step));
}

/* ---------- The wins ---------- */

export const ROAD_MS = 8400;
export const GATE_MS = 8600;

export interface RoadPlan {
  /** The far ones first. `way` 1 bows to our right. */
  penjors: { x: number; foot: number; height: number; way: 1 | -1; at: number }[];
  cats: { x: number; height: number; at: number }[];
}

/** A road that goes away from us, with a penjor before each house on both sides of it. */
export function planRoad(view: Size, floor: number): RoadPlan {
  const room = roomUnder(floor);
  const tallest = clamp(Math.min(room * 0.97, view.width * 0.98), 90, 620);
  // How far each pair is from the middle: at the side of the page in front, close together far off.
  const half = Math.min(view.width * 0.47, tallest * 0.8);
  const pairs = [0.3, 0.52, 0.76, 1];
  const height = clamp(Math.min(room * 0.36, view.width * 0.2), 30, 150);
  const count = clamp(Math.floor((half * 1.3) / height), 2, 5);
  return {
    penjors: pairs.flatMap((near, pair) =>
      ([1, -1] as const).map((way) => ({ x: view.width / 2 - way * half * near, foot: floor - room * 0.3 * (1 - near) ** 1.3, height: tallest * near, way, at: 200 + pair * 420 + (way === 1 ? 0 : 160) })),
    ),
    cats: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * height * 0.98, height, at: 1900 + index * 200 })),
  };
}

/** Low thatched roofs along the far end of the road, and the mountain over them. */
const mountain = svg('0 0 400 160', '<path d="M0 160 C90 150 130 96 172 34 C180 24 190 30 200 27 C210 24 218 26 226 36 C268 98 312 150 400 160 Z" fill="#5d6f9c"/><path d="M172 34 C180 24 190 30 200 27 C210 24 218 26 226 36 L238 54 C226 50 220 60 210 54 C200 48 192 62 182 54 C174 50 166 52 160 53 Z" fill="#8d9cc4"/>');

const flower = svg('0 0 40 40', `${Array.from({ length: 5 }, (_, petal) => `<path d="M20 20 C12 14 11 4 19 1.6 C27 3 28 12 20 20 Z" fill="#fffaf0" stroke="#d8b98a" stroke-width="1" transform="rotate(${petal * 72} 20 20)"/>`).join('')}<circle cx="20" cy="20" r="5.6" fill="#ffcf45"/>`);
const petals = () => ({ className: 'frangipani', html: flower });

export function playRoad(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-penjor-road', ROAD_MS, (scene, view, floor) => {
    const { penjors, cats } = planRoad(view, floor);
    const room = roomUnder(floor);
    const wide = Math.min(view.width * 1.1, room * 2.4);
    stand(scene, 'far-mountain', view.width / 2, floor - room * 0.2, wide, wide * 0.4, mountain);
    const ground = document.createElement('div');
    ground.className = 'penjor-ground';
    ground.style.height = `${(room * 0.21).toFixed(1)}px`;
    scene.append(ground);
    const road = fixedBox('penjor-lane', view.width / 2, floor - room * 0.105, Math.min(view.width * 0.8, room * 1.3), room * 0.21);
    scene.append(road);
    for (const [index, { x, foot, height, way, at }] of penjors.entries()) {
      // The foot of the pole is at 22 of 90, so the box reaches over the road from there.
      const box = stand(scene, 'penjor', x + way * height * PENJOR * 0.26, foot, height * PENJOR, height, `<div class="season-fill" style="transform:scaleX(${way})">${penjorSvg()}</div>`);
      box.style.transformOrigin = `${way === 1 ? 24 : 76}% 100%`;
      animate(box, [{ opacity: 0, transform: `rotate(${-way * 24}deg) scale(0.7)` }, { opacity: 1, transform: `rotate(${way * 3}deg) scale(1)`, offset: 0.65 }, { opacity: 1, transform: 'none' }], at, 1000, 'ease-out');
      swayPendant(box, 0, ROAD_MS, index);
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height, at }] of cats.entries()) {
      const cat = stand(scene, 'offering-cat', x, floor, height * SITTING, height, `<div class="season-fill">${sitter(paint + index)}</div>`);
      riseUp(cat, at, 700);
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 42), 9, 30), size: [13, 22], from: 1800, to: 4600, ms: 3300, drift: 60, turn: 260 }, petals);
    return [...penjors.filter((_, index) => index % 2 === 0).map(({ at }): SoundCue => ({ at: at + 200, sound: 'pluck' })), { at: 2600, sound: 'jingle' }, { at: 4700, sound: 'jingle' }];
  });
}

/** Half of a split gate, 100 x 200, with its straight side on our right: the two halves were one tower once, and stand apart. */
const halfGate = (() => {
  const steps = [[8, 200], [8, 172], [18, 172], [18, 160], [24, 160], [24, 128], [36, 128], [36, 116], [42, 116], [42, 90], [54, 90], [54, 78], [60, 78], [60, 54], [70, 54], [70, 44], [76, 44], [76, 24], [86, 16], [94, 2], [94, 200]];
  const wing = (x: number, y: number) => `<path d="M${x} ${y} C${x - 7} ${y - 1} ${x - 11} ${y - 6} ${x - 10} ${y - 13} C${x - 5} ${y - 9} ${x + 1} ${y - 9} ${x + 5} ${y - 6} Z" fill="#c9a26b" stroke="#4d2415" stroke-width="1.4"/>`;
  return svg('0 0 100 200', `<path d="M${steps.map((step) => step.join(' ')).join(' L')} Z" fill="#b4562f" stroke="#4d2415" stroke-width="3" stroke-linejoin="round"/><g stroke="#d9b57c" stroke-width="5"><path d="M11 180 H92 M27 142 H92 M45 102 H92 M63 66 H92"/></g><g fill="#8a3b1f"><path d="M50 150 H84 V170 H50 Z M58 110 H84 V134 H58 Z M70 74 H86 V96 H70 Z"/></g><g fill="#d9b57c"><circle cx="67" cy="160" r="5"/><circle cx="71" cy="122" r="5"/><circle cx="78" cy="85" r="4"/></g>${wing(18, 172)}${wing(36, 128)}${wing(54, 90)}${wing(70, 54)}`);
})();

/** A temple parasol, white and yellow, 60 x 130. */
const parasol = (index: number): string => svg('0 0 60 130', `<path d="M30 14 V130" stroke="${LINE}" stroke-width="3.4"/><path d="M4 34 C10 14 50 14 56 34 Z" fill="${index % 2 ? YELLOW : WHITE}" stroke="${LINE}" stroke-width="1.8"/><path d="M4 34 H56 V44 L51 40 L46 45 L41 40 L36 45 L30 40 L24 45 L19 40 L14 45 L9 40 L4 44 Z" fill="${index % 2 ? WHITE : YELLOW}" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/><path d="M30 6 L34 15 H26 Z" fill="#e0b040" stroke="${LINE}" stroke-width="1.2"/>`);

export interface GatePlan {
  half: { width: number; height: number; /** The middles of the two halves. */ xs: [number, number] };
  sun: { size: number; from: number; to: number };
  cats: { x: number; height: number; at: number }[];
  parasols: { x: number; height: number }[];
}

export function planGate(view: Size, floor: number): GatePlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.86, view.width * 0.8), 80, 560);
  const width = height / 2;
  const gap = height * 0.2;
  const middle = view.width / 2;
  const size = height * 0.42;
  // Carriers stand on both sides, in front of the gate; their towers stay clear of the words.
  const cat = clamp(Math.min(room * 0.3, view.width * 0.2), 28, 150);
  const aside = clamp(Math.floor((view.width / 2 - gap / 2) / (cat * 1.05)), 1, 3);
  const step = Math.min((view.width / 2 - gap / 2) / aside, cat * 1.4);
  const far = middle - gap / 2 - width * 0.94;
  return {
    half: { width, height, xs: [middle - gap / 2 - width * 0.44, middle + gap / 2 + width * 0.44] },
    sun: { size, from: floor + size * 0.1, to: floor - height * 0.62 },
    cats: [-1, 1].flatMap((side) => Array.from({ length: aside }, (_, index) => ({ x: middle + side * (gap / 2 + step * (index + 0.5)), height: cat, at: 1500 + index * 320 + (side === 1 ? 160 : 0) }))),
    // Only where there is room beside the gate.
    parasols: far > height * 0.3 ? [far - height * 0.16, view.width - far + height * 0.16].map((x) => ({ x, height: height * 0.66 })) : [],
  };
}

export function playGate(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-temple-gate', GATE_MS, (scene, view, floor) => {
    const { half, sun, cats, parasols } = planGate(view, floor);
    const room = roomUnder(floor);
    const day = document.createElement('div');
    day.className = 'gate-day';
    scene.append(day);
    animate(day, [{ opacity: 0 }, { opacity: 1 }], 500, 4200, 'ease-in-out');
    const glow = fixedBox('season-glow', view.width / 2, sun.to, sun.size * 3, sun.size * 3);
    const disc = fixedBox('gate-sun', view.width / 2, sun.to, sun.size, sun.size);
    scene.append(glow, disc);
    for (const part of [glow, disc]) animate(part, [{ transform: `translateY(${(sun.from - sun.to).toFixed(1)}px)`, opacity: 1 }, { transform: 'none', opacity: 1 }], 500, 4600, 'ease-out');
    const wide = Math.min(view.width * 1.15, room * 2.2);
    stand(scene, 'far-mountain', view.width / 2, floor, wide, wide * 0.3, mountain);
    for (const { x, height } of parasols) stand(scene, 'gate-parasol', x, floor, (height * 60) / 130, height, parasol(x < view.width / 2 ? 0 : 1));
    for (const [index, x] of half.xs.entries()) stand(scene, 'gate-half', x, floor, half.width, half.height, `<div class="season-fill" style="transform:scaleX(${index ? -1 : 1})">${halfGate}</div>`);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height, at }] of cats.entries()) {
      const cat = stand(scene, 'offering-cat', x, floor, height * SITTING, height, `<div class="season-fill">${carrier(paint + index)}</div>`);
      riseUp(cat, at, 900, TOWER_OVER);
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 50), 8, 26), size: [13, 21], from: 2600, to: 5000, ms: 3200, drift: 60, turn: 260 }, petals);
    return [{ at: 700, sound: 'jingle' }, ...cats.filter((_, index) => index % 2 === 0).map(({ at }): SoundCue => ({ at, sound: 'pluck' })), { at: 3600, sound: 'jingle' }, { at: 5200, sound: 'jingle' }].sort((a, b) => a.at - b.at) as SoundCue[];
  });
}

/* ---------- Under the sea ---------- */

export function playGalunganSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    props: [
      seaGrowth('sea-pen', 0.1, 0.8, 0, 'filter:hue-rotate(20deg) brightness(1.15)'),
      seaGrowth('sea-pen', 0.9, 0.8, 1, 'filter:hue-rotate(20deg) brightness(1.15)'),
      seaGrowth('marigold-anemone', 0.3, 0.5, 2),
      seaGrowth('sea-pen', 0.5, 0.62, 3, 'filter:hue-rotate(35deg) brightness(1.2)'),
      seaGrowth('marigold-star', 0.7, 0.5, 4),
    ],
    // Small jellies the color of palm leaf, in the place of the flowers that fall on land.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [{ name: 'jelly-gold', pulse: 2400 }], { count: 12, size: [0.05, 0.09], band: [0.5, 0.92], light: '255 226 140' });
    },
    sounds: [1500, 2900, 4300].map((at) => ({ at, sound: 'jingle' as const })),
  }, random);
}
