/**
 * Passover: the going out from Egypt, told at the table in the spring, at the full moon. A holiday of faith: calm, no joke in
 * it, and it greets nobody with words.
 *
 * - New puzzle: the sea parts, and its two walls carry the tiles off to both sides; or cats carry the matzah, the seder plate
 *   and the cup to the table.
 * - Win: a family at the seder table with the candles lit and the moon in the window; or the door that is opened for Elijah,
 *   with his cup on the table. Under the sea a table of coral is laid under a moon of its own.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat, catHold } from '../../ui/pets';
import { animate, fixedBox, lightFlame, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaGrowth, seaPile, standStill } from '../../ui/sea-art';
import {
  BEARING, GOING_MS, MOST_TILES, PLAN_MS, SITTING, boardOf, byTime, crossingPlan, dressedCat, lineUp, march, openScene, passBox, playHits, playUnderSea,
  riseUp, roomUnder, stand, svg, type Hit, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type PartingVariant = ShuffleVariant<'parting'>;
export type PartingPlan = ScenePlan<PartingVariant>;

const LINE = '#2b2340';

/* ---------- What is on the table ---------- */

/** Matzah, about (0, 0), 24 x 18. */
const MATZAH = `<g transform="translate(-12 -9)"><path d="M1 2 Q12 0 23 2 Q25 9 23 16 Q12 18 1 16 Q-1 9 1 2 Z" fill="#efd9a4" stroke="#7a5424" stroke-width="1.4"/><path d="M4 5.4 H20 M4 9 H20 M4 12.6 H20" stroke="#a87436" stroke-width="1.5" stroke-dasharray="1.5 2.4"/></g>`;
/** A cup of silver with grapes on it, its foot at (0, 0), 14 x 22. */
const CUP = `<g stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"><path d="M-7 -22 H7 C7 -13 4 -10 1.4 -9 V-3.4 L6 0 H-6 L-1.4 -3.4 V-9 C-4 -10 -7 -13 -7 -22 Z" fill="#dfe5ee"/><ellipse cx="0" cy="-22" rx="7" ry="2" fill="#7c1f3c"/></g><circle cx="-1.8" cy="-16" r="1.2" fill="#8c98ab"/><circle cx="1.4" cy="-16" r="1.2" fill="#8c98ab"/><circle cx="-0.2" cy="-13.6" r="1.2" fill="#8c98ab"/>`;
/** The seder plate seen from the front, about (0, 0), 26 across: six small dishes. */
const PLATE = (() => {
  const dishes = ['#8a5a34', '#f4ead0', '#5f9a4a', '#9a5a3c', '#a4c46c', '#d8cdb4'].map((color, index) => {
    const turn = (index * Math.PI) / 3 - Math.PI / 2;
    return `<circle cx="${(Math.cos(turn) * 8).toFixed(1)}" cy="${(Math.sin(turn) * 8).toFixed(1)}" r="3" fill="${color}" stroke="${LINE}" stroke-width="0.7"/>`;
  }).join('');
  return `<circle r="13" fill="#f3f7ff" stroke="${LINE}" stroke-width="1.5"/><circle r="11.6" fill="none" stroke="#3f6fb4" stroke-width="1.1"/>${dishes}<circle r="2.6" fill="#3f6fb4" opacity="0.55"/>`;
})();

/** A cat that carries one of these before it in both paws. */
function bearer(paint: number, index: number): string {
  const thing = [`<g transform="translate(25 44)">${PLATE}</g>`, `<g transform="translate(25 45) scale(1.1)">${MATZAH}</g>`, `<g transform="translate(25 55)">${CUP}</g>`][index % 3]!;
  return dressedCat(paint, catHold(catCoat(paint), thing, [[1, [index % 3 === 2 ? 31 : 37, 47]], [-1, [index % 3 === 2 ? 19 : 13, 47]]]), 'calm', 'up', BEARING);
}

export const BEARERS_ASPECT = 66 / 180;
const bearersSvg = (paint: number): string => svg('0 0 180 66', [4, 65, 126].map((x, index) => `<g class="passover-bearer"><svg x="${x}" y="1" width="50" height="64" viewBox="0 0 50 64" overflow="visible">${bearer(paint + index, index)}</svg></g>`).join(''));

/* ---------- The new puzzle ---------- */

const PART_AT = 700;
const PART_MS = 2700;
/** How far each wall goes from the middle, as a share of half the board. */
const PART_FAR = 0.62;

export function planParting(stage: SceneStage, random: Random = Math.random, variant: PartingVariant = 'sea'): PartingPlan {
  const steps = ({ enterAt, exitAt }: { enterAt: number; exitAt: number }) => [0.3, 0.7].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'pluck' }));
  if (variant === 'to-the-table') return crossingPlan(stage, random, variant, { aspect: BEARERS_ASPECT, widest: 0.78, ms: 3200, every: 1600 }, steps, 0.5);
  const box = boardOf(stage);
  const middle = (box.left + box.right) / 2;
  const hits = stage.tiles
    .map(({ x }, tile) => ({ tile, x, far: Math.abs(x - middle) }))
    .sort((a, b) => a.far - b.far || a.tile - b.tile)
    .slice(0, MOST_TILES)
    // Each goes as the wall of water comes to it.
    .map(({ tile, x, far }): Hit => ({ tile, at: Math.min(PART_AT + (far / Math.max(1, box.width / 2) / PART_FAR) * PART_MS + random() * 220, PLAN_MS - GOING_MS), fromX: middle, way: x < middle ? -1 : 1 }));
  return {
    variant, duration: PLAN_MS, paint: 0, passes: [], spots: [], hits: byTime(hits),
    sounds: [{ at: 300, sound: 'gust' }, { at: PART_AT + 200, sound: 'splash' }, { at: PART_AT + 1500, sound: 'gust' }],
  };
}

/** A wall of water, its open side on our right, over the whole of its box. */
const WALL =
  '<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 0 H86 C100 12 74 24 88 40 C100 54 76 68 90 84 C102 98 76 112 90 128 C102 142 78 156 90 172 C98 184 84 192 90 200 H0 Z" fill="#2f7fb4" fill-opacity="0.86"/><path d="M0 0 H52 C64 30 40 60 54 92 C66 124 42 160 56 200 H0 Z" fill="#1f5f96" fill-opacity="0.6"/><path d="M86 0 C100 12 74 24 88 40 C100 54 76 68 90 84 C102 98 76 112 90 128 C102 142 78 156 90 172 C98 184 84 192 90 200" fill="none" stroke="#f2fbff" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
const FISH = `<svg viewBox="0 0 40 24" aria-hidden="true" focusable="false"><path d="M9 12 L1 4 V20 Z M8 12 C14 2 30 1 38 12 C30 23 14 22 8 12 Z" fill="#ffc46b" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="31" cy="10" r="1.6" fill="${LINE}"/></svg>`;

export function playParting(layer: HTMLElement, plan: PartingPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'follow');
  for (const [turn, pass] of plan.passes.entries()) march(passBox(layer, pass, 'passover-bearers', bearersSvg(plan.paint + turn * 3)), pass.enterAt, pass.exitAt - pass.enterAt, 420);
  if (plan.variant !== 'sea') return taken;
  const board = boardOf(stage);
  const half = board.width / 2;
  const middle = (board.left + board.right) / 2;
  for (const side of [-1, 1] as const) {
    const wall = fixedBox('season-spot passover-wall', middle + side * half * 0.5, (board.top + board.bottom) / 2, half * 1.12, board.height * 1.04);
    wall.innerHTML = `<div class="season-fill" style="transform:scaleX(${-side})">${WALL}${[[22, 24], [52, 58], [18, 82]].map(([left, top]) => `<i style="left:${left}%;top:${top}%">${FISH}</i>`).join('')}</div>`;
    layer.append(wall);
    animate(wall, [{ transform: 'none' }, { transform: `translateX(${(side * half * PART_FAR).toFixed(1)}px)` }], PART_AT, PART_MS, 'ease-in-out');
    animate(wall, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], 150, 5600);
    for (const [index, fish] of [...wall.querySelectorAll('i')].entries()) animate(fish, [{ transform: 'none' }, { transform: `translate(${index % 2 ? -14 : 14}px, -6px)` }, { transform: 'none' }], index * 200, 2100 + index * 260, 'ease-in-out', 3);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const SEDER_MS = 8800;
export const DOOR_MS = 9000;

export interface SederPlan {
  table: { width: number; height: number };
  cats: { x: number; height: number; at: number }[];
  window: { y: number; size: number };
}
/** The part of a cat that the table hides. */
export const BEHIND = 0.12;

export function planSeder(view: Size, floor: number): SederPlan {
  const room = roomUnder(floor);
  const width = Math.min(view.width * 0.96, room * 2.3);
  const height = clamp(room * 0.27, 30, 130);
  const cat = clamp(Math.min(room * 0.44, view.width * 0.25), 34, 190);
  const count = clamp(Math.floor((width * 0.94) / (cat * SITTING * 1.12)), 3, 7);
  const step = (width * 0.94) / count;
  // The young ones sit between the grown.
  const cats = Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * step, height: cat * (index % 2 ? 0.8 : 1), at: 300 + index * 170 }));
  const size = room * 0.3;
  return { table: { width, height }, cats, window: { y: floor - room * 0.99 + size / 2, size } };
}

/** A window with the full moon of spring in it, 100 x 100. */
const NIGHT_WINDOW = svg('0 0 100 100', `<path d="M4 100 V42 C4 -8 96 -8 96 42 V100 Z" fill="#7a4a2c" stroke="${LINE}" stroke-width="2.4"/><path d="M12 92 V44 C12 4 88 4 88 44 V92 Z" fill="#1d2b5c"/><circle cx="60" cy="38" r="15" fill="#fff4cf"/><g fill="#ffffff"><circle cx="26" cy="38" r="1.4"/><circle cx="34" cy="58" r="1.2"/><circle cx="78" cy="66" r="1.4"/><circle cx="22" cy="70" r="1.1"/></g><path d="M12 92 V80 C30 70 44 82 60 76 C72 71 80 74 88 78 V92 Z" fill="#2f4a58"/><path d="M50 14 V92 M12 56 H88" stroke="#7a4a2c" stroke-width="4"/>`);

/** One candle in its stick, 20 x 60, the wick at the top. */
const CANDLE = svg('0 0 20 60', `<g stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"><path d="M7 2 H13 V30 H7 Z" fill="#fffaf0"/><path d="M4 30 H16 L13 36 H7 Z M8.6 36 H11.4 L12.6 50 H7.4 Z M3 58 C3 52 17 52 17 58 Z" fill="#dfe5ee"/></g>`);
const alone = (viewBox: string, thing: string): string => svg(viewBox, thing);

/** A candle that is lit at `at`, its foot at (x, foot). */
function candle(scene: HTMLElement, x: number, foot: number, height: number, at: number, until: number, index: number): void {
  const glow = fixedBox('season-glow', x, foot - height, height * 2.6, height * 2.6);
  scene.append(glow);
  animate(glow, [{ opacity: 0 }, { opacity: 0.6 }], at, 900);
  stand(scene, 'passover-candle', x, foot, height / 3, height, CANDLE);
  const flame = fixedBox('season-flame', x, foot - height - height * 0.15, height * 0.23, height * 0.39);
  scene.append(flame);
  lightFlame(flame, at, until, index);
}

export function playSeder(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-passover-table', SEDER_MS, (scene, view, floor) => {
    const { table, cats, window: pane } = planSeder(view, floor);
    const middle = view.width / 2;
    const top = floor - table.height;
    stand(scene, 'passover-window', middle, pane.y + pane.size / 2, pane.size, pane.size, NIGHT_WINDOW);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height, at }] of cats.entries()) {
      const cat = stand(scene, 'passover-cat', x, top + height * BEHIND, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, '', index % 2 ? 'happy' : 'calm')}</div>`);
      riseUp(cat, at, 800);
      animate(cat.firstElementChild!, [{ transform: 'rotate(-1.5deg)' }, { transform: 'rotate(1.5deg)' }, { transform: 'rotate(-1.5deg)' }], 1500, 2700 + index * 130, 'ease-in-out', 3);
    }
    const cloth = stand(scene, 'passover-cloth', middle, floor, table.width, table.height, '<i></i>');
    cloth.style.zIndex = '1';
    // Low on the cloth and small, so that nothing is before a face.
    const small = clamp(Math.min(table.width * 0.06, cats[0]!.height * 0.24), 11, 42);
    const laid = top + table.height * 0.2;
    const lay = (x: number, width: number, height: number, html: string, at: number) => {
      const thing = stand(scene, 'passover-thing', x, laid, width, height, html);
      animate(thing, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], at, 600, 'ease-out');
    };
    lay(middle, small * 2.4, small * 2.4, alone('-14 -14 28 28', PLATE), 1700);
    for (const [index, share] of [-0.4, 0.4].entries()) lay(middle + table.width * share, small * 1.6, small * 1.15, alone('-13 -9.5 26 19', MATZAH), 2000 + index * 200);
    for (const [index, share] of [-0.29, 0.29].entries()) lay(middle + table.width * share, small * 0.9, small * 1.35, alone('-8 -24.5 16 25', CUP), 2300 + index * 200);
    for (const [index, share] of [-0.19, 0.19].entries()) candle(scene, middle + table.width * share, laid, small * 1.9, 2900 + index * 600, SEDER_MS, index);
    return [{ at: 1700, sound: 'pluck' }, { at: 2900, sound: 'candle' }, { at: 3500, sound: 'candle' }, { at: 4700, sound: 'pluck' }];
  });
}

export interface DoorPlan {
  door: { x: number; width: number; height: number };
  table: { x: number; width: number; height: number };
  cats: { x: number; height: number }[];
}

export function planDoor(view: Size, floor: number): DoorPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.84, view.width * 0.66), 60, 460);
  const width = height * 0.5;
  // The door and the table are the middle of the page together, and the cats sit beside them.
  const wide = height * 0.36;
  const x = view.width / 2 - wide * 0.55;
  const cat = clamp(Math.min(height * 0.42, view.width * 0.16), 28, 170);
  const table = { x: x + width * 0.62 + wide * 0.5, width: wide, height: height * 0.3 };
  return { door: { x, width, height }, table, cats: [...lineUp(x - width * 0.66, 0, cat, 3), ...lineUp(table.x + wide * 0.56, view.width, cat, 2)] };
}

/** What is outside: hills, almond trees in flower and the full moon. 100 x 200. */
const OUTSIDE = (() => {
  const tree = (x: number, y: number, size: number) => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M0 0 V-22 M0 -12 L-8 -22 M0 -14 L8 -24" stroke="#5a3f34" stroke-width="3" stroke-linecap="round"/><g fill="#f7dbe6">${[[-9, -26, 8], [8, -28, 9], [0, -36, 10], [-3, -24, 7]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join('')}</g></g>`;
  return `<svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path d="M0 0 H100 V200 H0 Z" fill="#1d2b5c"/><circle cx="58" cy="52" r="34" fill="#fff4cf" opacity="0.16"/><circle cx="58" cy="52" r="20" fill="#fff4cf"/><g fill="#ffffff">${[[16, 24], [30, 70], [88, 22], [12, 100], [86, 96], [38, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5"/>`).join('')}</g><path d="M0 142 C24 122 50 140 74 128 C86 122 96 126 100 130 V200 H0 Z" fill="#33526a"/><path d="M0 164 C30 150 64 166 100 154 V200 H0 Z" fill="#3f6a58"/>${tree(20, 168, 1)}${tree(82, 164, 0.8)}<path d="M42 200 C46 184 58 178 54 160 H60 C66 180 60 186 64 200 Z" fill="#c9bd94"/></svg>`;
})();

export function playDoor(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-passover-door', DOOR_MS, (scene, view, floor) => {
    const { door, table, cats } = planDoor(view, floor);
    const boards = document.createElement('div');
    boards.className = 'passover-floor';
    boards.style.height = `${(door.height * 0.09).toFixed(1)}px`;
    scene.append(boards);
    const foot = floor - door.height * 0.07;
    const way = stand(scene, 'passover-doorway', door.x, foot, door.width, door.height, `${OUTSIDE}<b></b>`);
    // It opens slowly, on the side of its hinges.
    animate(way.querySelector('b')!, [{ transform: 'none' }, { transform: 'scaleX(0.14)' }], 1700, 2600, 'ease-in-out');
    const light = fixedBox('passover-moonlight', door.x, floor - door.height * 0.03, door.width * 1.5, door.height * 0.09);
    scene.append(light);
    animate(light, [{ opacity: 0 }, { opacity: 0.8 }], 2200, 2200);
    stand(scene, 'passover-stand', table.x, floor, table.width, table.height, '<i></i>');
    const cup = table.height * 0.9;
    stand(scene, 'passover-thing', table.x + table.width * 0.18, floor - table.height, cup * 0.64, cup, alone('-8 -24.5 16 25', CUP));
    candle(scene, table.x - table.width * 0.24, floor - table.height, cup * 1.1, 500, DOOR_MS, 1);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'passover-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, '', 'calm')}</div>`);
      riseUp(cat, 300 + index * 220, 800);
      // They look to the door.
      const lean = x < door.x ? 3 : -3;
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `rotate(${lean}deg)` }], 2300 + index * 120, 1100, 'ease-in-out');
    }
    return [{ at: 500, sound: 'candle' }, { at: 1700, sound: 'gust' }, { at: 4200, sound: 'pluck' }, { at: 5400, sound: 'pluck' }];
  });
}

/* ---------- Under the sea ---------- */

export function playPassoverSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    props: [seaGrowth('sea-lily', 0.28, 0.5, 0, 'filter:saturate(0.5) brightness(1.3)'), seaGrowth('sea-lily', 0.72, 0.54, 1, 'filter:saturate(0.5) brightness(1.3)')],
    more: ({ scene, view, floor, room }) => {
      // The moon jelly is the full moon; the tables of coral are laid with shells.
      hangLanterns(scene, view, floor, room, [{ name: 'jelly-moon', at: 0.5, up: 0.66, height: 0.28, light: '236 240 255', round: true }]);
      standStill(scene, view, floor, room, [seaPile([{ name: 'table-coral' }, { name: 'shell-bowl', scale: 0.42 }], 0.1, 0.42), seaPile([{ name: 'table-coral' }, { name: 'sand-dollar', scale: 0.7 }], 0.9, 0.42)]);
    },
    sounds: [1500, 3100].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}
