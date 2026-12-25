/**
 * Chuseok, the harvest festival of Korea, at the full moon of the eighth month of the moon calendar.
 *
 * - New puzzle: songpyeon, rice cakes like half moons, on pine needles; or cats go by in hanbok.
 * - Win: ganggangsullae, the circle dance under the full moon, hand in hand; or a house with a tiled roof where everybody makes
 *   songpyeon beside a persimmon tree. Under the sea the great moon jelly is the moon.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, sitShoulder } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaDrift, seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, lineUp, march, openScene, passBox, playHits, playUnderSea, roomUnder, spotBox, spotPlan,
  stand, svg, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type SongpyeonVariant = ShuffleVariant<'songpyeon'>;
export type SongpyeonPlan = ScenePlan<SongpyeonVariant>;

const LINE = '#3a2030';
const GREETING = 'Happy Chuseok!';

/* ---------- What they wear and eat ---------- */

/** Jacket, skirt, ribbon. */
const HANBOK = [['#f6d04e', '#d8374a', '#7a2f86'], ['#a9dcc0', '#e76f9a', '#c0304a'], ['#ffffff', '#4a7ec4', '#d8374a'], ['#f4a6bd', '#5b4a9e', '#f6d04e'], ['#cfe58a', '#c8456e', '#4a7ec4']] as const;

/** A cat in hanbok: a wide skirt from under the arms, a short jacket with a white collar, and its long ribbon. Its paws go to these places. */
function inHanbok(paint: number, index: number, paws: readonly [left: readonly [number, number], right: readonly [number, number]], elbows?: readonly [readonly [number, number], readonly [number, number]]): string {
  const [jacket, skirt, ribbon] = HANBOK[index % HANBOK.length]!;
  const coat = catCoat(paint);
  const look = { sleeve: { fill: jacket, line: LINE } };
  const skirts = `<path d="M17 39 H33 C41 44 47 53 47.6 60.6 C40 63.6 10 63.6 2.4 60.6 C3 53 9 44 17 39 Z" fill="${skirt}" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/><path d="M19 43 C15 49 12.4 55 11.6 61 M25 43 V62 M31 43 C35 49 37.6 55 38.4 61" fill="none" stroke="${LINE}" stroke-width="0.9" opacity="0.45"/>`;
  const top = `<path d="M15.4 33 C13.6 37 13.4 40 14 43 C21 45.4 29 45.4 36 43 C36.6 40 36.4 37 34.6 33 C29 36.4 21 36.4 15.4 33 Z" fill="${jacket}" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/><path d="M19 34.6 L26 41 L31 34.6" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"/>`;
  const tie = `<path d="M26 41 C29 38 33 39 32 41.4 C31 43 28 42.4 26 41 L28.6 55 M26 41 L24 52" fill="none" stroke="${ribbon}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const arms = ([[-1, 0], [1, 1]] as const).map(([side, at]) => catArm(coat, sitShoulder(side), [...paws[at]], { ...look, ...(elbows ? { elbow: [...elbows[at]] } : {}) })).join('');
  return dressedCat(paint, skirts + top + arms + tie, 'happy', 'up', BEARING);
}

const CAKES = [['#fff8ee', '#cdb9a0'], ['#f7b9cb', '#b25a78'], ['#b5d38c', '#5f8440'], ['#f3dc92', '#a8842e']] as const;
/** One songpyeon, 40 x 26: a half moon with a pinched edge. */
const cake = (index: number): string => {
  const [fill, line] = CAKES[index % CAKES.length]!;
  return `<path d="M1 18 C2 -4 38 -4 39 18 C36 26 4 26 1 18 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/><path d="M5 13 C10 2 30 2 35 13" fill="none" stroke="${line}" stroke-width="1.3" stroke-dasharray="2.4 2"/><path d="M11 19 C17 21.4 23 21.4 29 19" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>`;
};
/** Three of them on pine needles, 90 x 66. */
const plateful = (index: number): string => {
  const needles = Array.from({ length: 13 }, (_, needle) => `<path d="M45 48 L${(45 + Math.cos((needle / 12) * Math.PI) * 43).toFixed(1)} ${(50 - Math.sin((needle / 12) * Math.PI) * 25 + (needle % 2) * 9).toFixed(1)}" stroke="${needle % 2 ? '#3f7a48' : '#5f9a52'}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
  return svg('0 0 90 66', `${needles}<g transform="translate(22 6) scale(1.15)">${cake(index + 2)}</g><g transform="translate(0 32) scale(1.15)">${cake(index)}</g><g transform="translate(44 33) scale(1.15)">${cake(index + 1)}</g>`);
};

/* ---------- The new puzzle ---------- */

export const HANBOK_ASPECT = 68 / 190;
const strollers = (paint: number): string => svg('0 0 190 68', [6, 70, 134].map((x, index) => `<g><svg x="${x}" y="3" width="50" height="64" viewBox="0 0 50 64" overflow="visible">${inHanbok(paint + index, paint + index, [[21, 47], [30, 47]])}</svg></g>`).join(''));

export function planSongpyeon(stage: SceneStage, random: Random = Math.random, variant: SongpyeonVariant = 'rice-cakes'): SongpyeonPlan {
  if (variant === 'hanbok') return crossingPlan(stage, random, variant, { aspect: HANBOK_ASPECT, widest: 0.8, ms: 3300, every: 1550 }, ({ enterAt, exitAt }) => [0.2, 0.42, 0.64, 0.86].map((share, index): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: index % 2 ? 'drum-slap' : 'drum-low' })), 0.5);
  return spotPlan(stage, random, variant, { count: 10, per: 7, reach: 2.6, wait: 260 }, 'pop');
}

export function playSongpyeon(layer: HTMLElement, plan: SongpyeonPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'rice-cakes' ? 'toss' : 'follow');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2.6, 58, 146);
  for (const [index, { x, y, at }] of plan.spots.entries()) spotBox(layer, 'chuseok-cakes', x, y, wide, wide * (66 / 90), plateful(index), at, 1900);
  for (const [turn, pass] of plan.passes.entries()) march(passBox(layer, pass, 'chuseok-strollers', strollers(plan.paint + turn * 3), 6, 0.02), pass.enterAt, pass.exitAt - pass.enterAt, 420);
  return taken;
}

/* ---------- The wins ---------- */

export const DANCE_MS = 9000;
export const PORCH_MS = 9000;

export interface DancePlan {
  /** The ring they dance on, about its middle, and how many there are. */
  ring: { x: number; y: number; rx: number; ry: number };
  dancer: number;
  count: number;
  moon: { x: number; y: number; size: number };
}
/** The farthest are this small beside the nearest. */
export const FAR = 0.72;

export function planDance(view: Size, floor: number): DancePlan {
  const room = roomUnder(floor);
  const dancer = clamp(Math.min(room * 0.3, view.width * 0.2), 26, 150);
  const rx = Math.min(view.width / 2 - dancer * 0.52, room * 1.15);
  const ry = Math.min(rx * 0.3, room * 0.17);
  const around = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const size = clamp(Math.min(room * 0.62, view.width * 0.62), 50, 360);
  return {
    ring: { x: view.width / 2, y: floor - ry - room * 0.03, rx, ry },
    dancer,
    count: clamp(Math.round(around / (dancer * 0.88)), 6, 18),
    moon: { x: view.width / 2, y: floor - room + size / 2, size },
  };
}

/** The turn at each share of the way round, so that they are equally far from each other all along the ring. */
export function evenTurns(rx: number, ry: number, parts = 360): (share: number) => number {
  const lengths = [0];
  for (let part = 1; part <= parts; part += 1) {
    const [a, b] = [((part - 1) / parts) * Math.PI * 2, (part / parts) * Math.PI * 2];
    lengths.push(lengths[part - 1]! + Math.hypot((Math.cos(b) - Math.cos(a)) * rx, (Math.sin(b) - Math.sin(a)) * ry));
  }
  const all = lengths[parts]!;
  return (share) => {
    const whole = Math.floor(share);
    const far = (share - whole) * all;
    const part = Math.max(1, lengths.findIndex((length) => length >= far));
    const [from, to] = [lengths[part - 1]!, lengths[part]!];
    return (whole + (part - 1 + (far - from) / Math.max(1e-6, to - from)) / parts) * Math.PI * 2;
  };
}

/** Hand in hand: both arms out to the sides. */
const inRing = (paint: number, index: number): string => inHanbok(paint, index, [[-5, 40], [55, 40]], [[6, 42], [44, 42]]);

export function playDance(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-chuseok-night', DANCE_MS, (scene, view, floor) => {
    const { ring, dancer, count, moon } = planDance(view, floor);
    const glow = fixedBox('season-glow', moon.x, moon.y, moon.size * 1.9, moon.size * 1.9);
    const disc = fixedBox('chuseok-moon', moon.x, moon.y, moon.size, moon.size);
    scene.append(glow, disc);
    for (const part of [glow, disc]) animate(part, [{ transform: `translateY(${(moon.size * 0.5).toFixed(1)}px)` }, { transform: 'none' }], 0, 3200, 'ease-out');
    const field = document.createElement('div');
    field.className = 'chuseok-field';
    field.style.top = `${(ring.y - ring.ry - dancer * 0.1).toFixed(1)}px`;
    scene.append(field);
    const paint = Math.floor(random() * CAT_FACES.length);
    const steps = 40;
    const turnAt = evenTurns(ring.rx, ring.ry);
    for (let index = 0; index < count; index += 1) {
      const box = stand(scene, 'chuseok-dancer', ring.x, ring.y, dancer * SITTING, dancer, `<div class="season-fill">${inRing(paint + index, index)}</div>`);
      const place = (step: number) => {
        // One and a quarter times round, slowly at first.
        const share = step / steps;
        const turn = turnAt(index / count + share ** 1.25 * 1.25);
        const near = (Math.sin(turn) + 1) / 2;
        return { transform: `translate(${(Math.cos(turn) * ring.rx).toFixed(1)}px, ${(Math.sin(turn) * ring.ry).toFixed(1)}px) scale(${lerp(FAR, 1, near).toFixed(3)})`, zIndex: `${1 + Math.round(near * 20)}` };
      };
      animate(box, Array.from({ length: steps + 1 }, (_, step) => place(step)), 300, DANCE_MS - 300);
      animate(box, [{ opacity: 0 }, { opacity: 1 }], 150 + index * 60, 500);
      animate(box.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-7%) rotate(3deg)' }, { transform: 'none' }, { transform: 'translateY(-7%) rotate(-3deg)' }, { transform: 'none' }], 300, 1040, 'ease-in-out', 8);
    }
    showWords(scene, WORDS_Y, GREETING, '', 2300, DANCE_MS - 300, 'is-chuseok');
    return Array.from({ length: 15 }, (_, beat): SoundCue => ({ at: 600 + beat * 520, sound: beat % 4 === 0 ? 'drum-low' : beat % 4 === 2 ? 'drum-slap' : 'hop' }));
  });
}

export interface PorchPlan {
  house: { x: number; width: number; height: number };
  /** The wooden porch before the house, on which they sit. */
  porch: { top: number; width: number };
  cats: { x: number; height: number }[];
  table: { x: number; width: number; height: number };
  tree: { x: number; height: number };
  cakes: { x: number; y: number; width: number; at: number }[];
  moon: { x: number; y: number; size: number };
}

export function planPorch(view: Size, floor: number): PorchPlan {
  const room = roomUnder(floor);
  const width = Math.min(view.width * 0.96, room * 1.7);
  const height = Math.min(room * 0.86, width * 0.66);
  const tree = { x: 0, height: Math.min(room * 0.72, view.width * 0.62) };
  const wide = view.width > width * 1.42;
  const x = wide ? view.width / 2 - tree.height * 0.22 : view.width / 2;
  tree.x = wide ? x + width / 2 + tree.height * 0.3 : view.width - tree.height * 0.24;
  const top = floor - height * 0.14;
  const cat = clamp(Math.min(height * 0.42, width * 0.2), 26, 180);
  const table = { x, width: Math.min(cat * 1.5, width * 0.34), height: cat * 0.34 };
  const each = table.width * 0.27;
  // Three, two and one on the dish.
  const cakes = [[-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2]].map(([column, row], index) => ({ x: x + column! * each * 0.94, y: top - table.height - row! * each * 0.44, width: each, at: 1900 + index * 640 }));
  const size = clamp(room * 0.2, 26, 110);
  return {
    house: { x, width, height }, porch: { top, width }, table, tree, cakes,
    cats: [...lineUp(x - table.width * 0.56, x - width * 0.49, cat, 2), ...lineUp(x + table.width * 0.56, x + width * 0.49, cat, 2)],
    moon: { x: Math.max(size * 0.7, x - width * 0.36), y: floor - room + size / 2, size },
  };
}

/** A hanok, 300 x 200: a roof of dark tiles with its corners turned up, posts of wood, and doors of paper. */
const HOUSE = (() => {
  const tiles = Array.from({ length: 17 }, (_, index) => `<path d="M${(62 + index * 11).toFixed(0)} 16 L${(18 + index * 16.5).toFixed(0)} 72" stroke="#6a7484" stroke-width="3.4"/>`).join('');
  const ends = Array.from({ length: 17 }, (_, index) => `<circle cx="${(18 + index * 16.5).toFixed(0)}" cy="${(77 - Math.abs(index - 8) ** 2 * 0.17).toFixed(1)}" r="4" fill="#8a94a4" stroke="#2a3040" stroke-width="1.2"/>`).join('');
  const door = (x: number) => `<path d="M${x} 90 H${x + 38} V168 H${x} Z" fill="#fff3d4" stroke="#6b4226" stroke-width="3"/><path d="M${x + 12.7} 90 V168 M${x + 25.3} 90 V168 M${x} 109 H${x + 38} M${x} 128 H${x + 38} M${x} 147 H${x + 38}" stroke="#8a5a34" stroke-width="1.5"/>`;
  return `<path d="M34 78 H266 V174 H34 Z" fill="#f1e2c4" stroke="#6b4226" stroke-width="2"/>${[44, 84, 178, 218].map(door).join('')}<path d="M126 90 H174 V168 H126 Z" fill="#7a4e30"/><path d="M34 78 H42 V178 H34 Z M122 78 H130 V178 H122 Z M170 78 H178 V178 H170 Z M258 78 H266 V178 H258 Z" fill="#8a5432" stroke="#4e2c18" stroke-width="1.6"/><path d="M60 14 H240 C254 40 276 58 298 60 C284 74 230 78 150 78 C70 78 16 74 2 60 C24 58 46 40 60 14 Z" fill="#4a5466" stroke="#2a3040" stroke-width="2.4" stroke-linejoin="round"/>${tiles}${ends}<path d="M52 8 C90 15 210 15 248 8 L244 20 C210 25 90 25 56 20 Z" fill="#5d6779" stroke="#2a3040" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 172 H292 V184 H8 Z" fill="#b9824e" stroke="#5a3418" stroke-width="2.2"/><path d="M80 172 V184 M150 172 V184 M220 172 V184" stroke="#8a5a34" stroke-width="1.6"/><path d="M20 184 H34 V200 H20 Z M143 184 H157 V200 H143 Z M266 184 H280 V200 H266 Z" fill="#9a9a96" stroke="#55534e" stroke-width="1.8"/>`;
})();
/** A persimmon tree that has lost its leaves but not its fruit, 120 x 160. */
const PERSIMMONS = svg('0 0 120 160', `<path d="M58 160 C62 126 58 106 50 88 M58 108 C70 90 78 76 80 50 M51 90 C36 76 28 62 26 40 M54 96 C56 70 56 44 62 20 M78 66 C90 58 98 48 102 36 M30 62 C20 58 12 50 8 42 M57 56 C48 46 44 38 43 26" fill="none" stroke="#4e362c" stroke-width="5" stroke-linecap="round"/>${[[26, 38], [43, 26], [62, 20], [80, 48], [102, 36], [9, 42], [92, 58], [38, 74], [68, 86], [57, 56], [18, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y! + 8}" r="8.4" fill="#f0792a" stroke="#8a3a10" stroke-width="1.6"/><path d="M${x! - 5} ${y! + 1.4} Q${x} ${y! + 5} ${x! + 5} ${y! + 1.4} Q${x} ${y! - 2.6} ${x! - 5} ${y! + 1.4} Z" fill="#6f8a44" stroke="#3a4a20" stroke-width="1"/>`).join('')}`);

export function playPorch(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-chuseok-evening', PORCH_MS, (scene, view, floor) => {
    const { house, porch, cats, table, tree, cakes, moon } = planPorch(view, floor);
    const glow = fixedBox('season-glow', moon.x, moon.y, moon.size * 2.2, moon.size * 2.2);
    const disc = fixedBox('chuseok-moon', moon.x, moon.y, moon.size, moon.size);
    scene.append(glow, disc);
    for (const part of [glow, disc]) animate(part, [{ transform: `translateY(${(moon.size * 0.9).toFixed(1)}px)` }, { transform: 'none' }], 0, 5200, 'ease-out');
    const yard = document.createElement('div');
    yard.className = 'chuseok-yard';
    yard.style.height = `${(house.height * 0.1).toFixed(1)}px`;
    scene.append(yard);
    const fruit = stand(scene, 'chuseok-tree', tree.x, floor - house.height * 0.05, tree.height * 0.75, tree.height, PERSIMMONS);
    animate(fruit, [{ rotate: '-0.8deg' }, { rotate: '0.8deg' }, { rotate: '-0.8deg' }], 0, 3400, 'ease-in-out', 3);
    stand(scene, 'chuseok-house', house.x, floor, house.width, house.height, `<svg viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">${HOUSE}</svg>`);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of cats.entries()) {
      const left = x < house.x;
      const cat = stand(scene, 'chuseok-cat', x, porch.top + 1, height * SITTING, height, `<div class="season-fill">${inHanbok(paint + index, paint + index, [[21, 46], [29, 46]])}</div>`);
      animate(cat, [{ opacity: 0, transform: `translateX(${left ? -14 : 14}px)` }, { opacity: 1, transform: 'none' }], 250 + index * 200, 700, 'ease-out');
      // They pinch the cakes, and lay them on the dish.
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `rotate(${left ? 4 : -4}deg)` }, { transform: 'none' }], 1500 + index * 320, 1280, 'ease-in-out', 4);
    }
    stand(scene, 'chuseok-table', table.x, porch.top + 1, table.width, table.height, svg('0 0 120 34', `<path d="M14 12 H106 L112 34 H100 L95 18 H25 L20 34 H8 Z" fill="#7a3d24" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/><path d="M2 2 H118 V12 H2 Z" fill="#a8583a" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>`));
    for (const [index, { x, y, width, at }] of cakes.entries()) {
      const one = stand(scene, 'chuseok-cake', x, y + 1, width, width * 0.65, svg('0 0 40 26', cake(index)));
      const from = index % 2 ? 1 : -1;
      animate(one, [{ opacity: 0, transform: `translate(${(from * table.width * 0.7).toFixed(1)}px, ${(-width * 0.9).toFixed(1)}px)`, easing: 'ease-in' }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: 'none' }], at, 620);
    }
    showWords(scene, WORDS_Y, GREETING, '', 2300, PORCH_MS - 300, 'is-chuseok');
    return cakes.map(({ at }): SoundCue => ({ at: at + 560, sound: 'pop' }));
  });
}

/* ---------- Under the sea ---------- */

export function playChuseokSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-chuseok',
    props: [seaGrowth('rose-anemone', 0.1, 0.5, 0), seaGrowth('sea-lily', 0.29, 0.46, 1), seaGrowth('sea-lily', 0.71, 0.5, 2), seaGrowth('rose-anemone', 0.9, 0.5, 3)],
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, [{ name: 'jelly-moon', at: 0.5, up: 0.6, height: 0.34, light: '255 240 200', round: true }]);
      // Jellies with wide skirts dance round it.
      seaDrift(scene, view, floor, room, random, [{ name: 'jelly-blossom', pulse: 2400 }], { count: 6, size: [0.08, 0.12], band: [0.42, 0.6], light: '255 214 230' });
    },
    sounds: [1400, 1920, 2440, 2960, 3480, 4000].map((at, index) => ({ at, sound: index % 2 ? 'drum-slap' as const : 'drum-low' as const })),
  }, random);
}
