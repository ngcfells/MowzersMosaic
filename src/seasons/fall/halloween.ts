/**
 * Halloween, October 31. Spooky in fun: nothing that frightens a child.
 *
 * - New puzzle: trick or treat, with doors that open in the board and cats in costume who take the tiles for candy; or cats
 *   ride over on broomsticks.
 * - Win: a haunted house whose windows light up one by one; or a costume parade. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat, catHold, catSideSvg, type ArmLook, type Spot } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { glide, type Glider, glowSlowly, paintedHat, seaGlow, seaPile, standStill } from '../../ui/sea-art';
import { BEARING, waving,
  SITTING, WORDS_Y, crossingPlan, dressedCat, openScene, passBox, playHits, playUnderSea, roomUnder, spotBox, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { pumpkin } from './drawings';
import { faced } from './fall-sea';

export type TreatVariant = ShuffleVariant<'trick-or-treat'>;
export type TreatPlan = ScenePlan<TreatVariant>;

/** A cat on a broomstick: 150 x 90. */
const BROOM_ASPECT = 0.6;

export function planTreats(stage: SceneStage, random: Random = Math.random, variant: TreatVariant = 'trick-or-treat'): TreatPlan {
  if (variant === 'broomsticks') {
    return crossingPlan(stage, random, variant, { aspect: BROOM_ASPECT, widest: 0.52, lanes: 4, ms: 1900, every: 1350 }, ({ enterAt, exitAt }) => [
      { at: enterAt + 200, sound: 'whoosh' },
      { at: (enterAt + exitAt) / 2, sound: 'spook' },
    ]);
  }
  const plan = spotPlan(stage, random, variant, { count: 9, per: 7, reach: 3.2, wait: 620, inward: true, first: 250 }, 'tok');
  for (const [index, { at }] of plan.spots.entries()) if (index % 3 === 1) plan.sounds.push({ at: at + 500, sound: 'spook' });
  plan.sounds.sort((a, b) => a.at - b.at);
  return plan;
}

/** A witch's hat, over the sitting cat. */
export const WITCH_HAT = '<g stroke="#120a1c" stroke-width="1.5" stroke-linejoin="round"><path d="M14 10 C19 0 24 -10 34 -17 C32 -9 33 0 36 10 Z" fill="#3b2456"/><path d="M15.5 5 C21 8 30 8 35 5 L36 11 H13.5 Z" fill="#ee8a2c"/><path d="M4 9.5 C15 13.5 35 13.5 46 9.5 C45 15 34 16.5 25 16.5 C16 16.5 5 15 4 9.5 Z" fill="#2c1a42"/></g><path d="M23 6 H28 V10.5 H23 Z" fill="none" stroke="#ffe27a" stroke-width="1.6"/>';
const PUMPKIN_SUIT = `<svg x="4" y="29" width="42" height="35" overflow="visible">${pumpkin(true)}</svg><path d="M22 8 C21 2 23 -2 28 -3 L30 1 C27 2 27 5 28 8 Z" fill="#5d7a32" stroke="#2f4216" stroke-width="1.4" stroke-linejoin="round"/>`;
const VAMPIRE_CAPE = '<g stroke="#120a1c" stroke-width="1.5" stroke-linejoin="round"><path d="M12 31 L2 22 C-2 38 0 52 4 62 L15 54 L25 61 L35 54 L46 62 C50 52 52 38 48 22 L38 31 C30 37 20 37 12 31 Z" fill="#241533"/><path d="M12 31 L2 22 L9 40 Z M38 31 L48 22 L41 40 Z" fill="#b3202c"/><path d="M21 34 L25 37 L29 34 L29 40 L25 38 L21 40 Z" fill="#b3202c"/></g><path d="M22.5 26.5 L23.5 30 L24.5 26.8 M25.5 26.8 L26.5 30 L27.5 26.5" fill="#ffffff" stroke="#120a1c" stroke-width="0.7"/>';
/** A cat under a sheet, all of it: only the eyes, the ears and the feet tell. */
const GHOST = svg('0 0 50 64', '<path d="M41 58 C50 58 50 47 45 43" fill="none" stroke="#6c6b66" stroke-width="5" stroke-linecap="round"/><path d="M8 62 C4 40 5 24 11 14 L12 1 L20 8 C23 7 27 7 30 8 L38 1 L39 14 C45 24 46 40 42 62 C38 57 35 57 32 62 C29 57 26 57 25 61 C22 57 20 57 17 62 C14 57 11 58 8 62 Z" fill="#f6f5fb" stroke="#77738c" stroke-width="1.7" stroke-linejoin="round"/><ellipse cx="19" cy="22" rx="3.2" ry="4.6" fill="#2a2438"/><ellipse cx="31" cy="22" rx="3.2" ry="4.6" fill="#2a2438"/><ellipse cx="25" cy="31" rx="2.6" ry="3" fill="#2a2438"/>');
const costume = (paint: number, index: number): string => [dressedCat(paint, WITCH_HAT), GHOST, dressedCat(paint, PUMPKIN_SUIT), dressedCat(paint, VAMPIRE_CAPE)][index % 4]!;
/** The paw the guest at the door holds out, in the sitting cat's own numbers. The pail's handle goes over it. */
const PAIL_PAW: Spot = [48, 40.5];
/** A pumpkin pail that hangs from that paw by its handle (`treat-pail`, to swing there). */
const PAIL = `<g class="treat-pail" style="transform-origin:${PAIL_PAW[0]}px ${PAIL_PAW[1]}px"><path d="M39 50.5 C39 37.5 57 37.5 57 50.5" fill="none" stroke="#120a1c" stroke-width="1.8"/><svg x="37.5" y="46.5" width="21" height="17.5" overflow="visible">${pumpkin(true)}</svg></g>`;
/**
 * The guest at a door: one of the costumes, the pail hanging from the front paw on our right, and the other paw waving. The
 * cat stands on its two hind paws. The ghost's arm lifts its sheet, the vampire's have their sleeves.
 */
function guest(paint: number, index: number): string {
  const hold = (look: ArmLook = {}) => catHold(catCoat(paint), PAIL, [[1, PAIL_PAW]], look);
  const sitting = (dress: string, look?: ArmLook) => dressedCat(paint, dress + waving(catCoat(paint), look) + hold(look), 'happy', 'up', BEARING);
  return [
    sitting(WITCH_HAT),
    GHOST.replace(/<\/svg>$/, `${hold({ sleeve: { fill: '#f6f5fb', line: '#77738c' } })}</svg>`),
    sitting(PUMPKIN_SUIT),
    sitting(VAMPIRE_CAPE, { sleeve: { fill: '#241533', line: '#120a1c' } }),
  ][index % 4]!;
}

/** An open door with somebody on the step, 90 x 96. */
const doorSvg = (paint: number, index: number): string =>
  svg('0 0 90 96', `<path d="M10 96 V22 C10 4 80 4 80 22 V96 Z" fill="#ffd36b" stroke="#2c1a42" stroke-width="4"/><path d="M10 96 V22 C10 14 16 10 24 9 L24 88 Z" fill="#6b3f8c" stroke="#2c1a42" stroke-width="2.6" stroke-linejoin="round"/><circle cx="20" cy="54" r="2" fill="#ffe27a"/><path d="M4 90 H86 V96 H4 Z" fill="#4a3560" stroke="#2c1a42" stroke-width="2"/><g class="treat-guest"><svg x="22" y="28" width="50" height="64" overflow="visible">${guest(paint, index)}</svg></g>`);

/** The cat leans as the stick does, so that all four paws are on it (owner, 2026-12-23). */
function broomSvg(paint: number): string {
  return svg('0 0 150 90', `<path d="M36 66 L148 56" stroke="#2b1a10" stroke-width="6" stroke-linecap="round"/><path d="M36 66 L148 56" stroke="#a8743f" stroke-width="3.2" stroke-linecap="round"/><path d="M42 58 L2 50 C6 58 4 62 0 66 C6 70 4 76 4 84 L44 74 Z" fill="#d8a648" stroke="#5b3a10" stroke-width="2" stroke-linejoin="round"/><path d="M8 57 L38 63 M6 66 L38 67 M10 77 L38 71" stroke="#8a6320" stroke-width="1.6"/><path d="M40 57 L46 75" stroke="#b3202c" stroke-width="4"/><g transform="translate(34 11.3) rotate(-5.1)"><svg width="92" height="55.2" overflow="visible">${catSideSvg(paint)}</svg><svg x="53" y="0.5" width="38" height="49" overflow="visible" viewBox="6 0 38 49">${WITCH_HAT}</svg></g>`);
}

export function playTreats(layer: HTMLElement, plan: TreatPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'broomsticks' ? 'toss' : 'gather');
  const size = clamp((stage.tiles[0]?.size ?? 30) * 3, 84, 150);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const door = spotBox(layer, 'treat-door', x, y, size, size * (96 / 90), doorSvg(plan.paint + index, index), at, Math.min(2100, plan.duration - at));
    const guest = door.querySelector('.treat-guest');
    if (guest) animate(guest, [{ transform: 'none' }, { transform: 'translateY(-6px)' }, { transform: 'none' }], at + 300, 380, 'ease-in-out', 4);
    // The pail swings from the paw as the guest bobs.
    const pail = door.querySelector('.treat-pail');
    if (pail) animate(pail, [{ rotate: '-8deg' }, { rotate: '8deg' }, { rotate: '-8deg' }], at + 300, 760, 'ease-in-out', 2);
  }
  for (const [index, pass] of plan.passes.entries()) {
    // The legs are still: it stands on the stick.
    passBox(layer, pass, 'broom-cat', broomSvg(plan.paint + index), 2, 0.14);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const HOUSE_MS = 7800;
export const COSTUME_MS = 8000;
const GREETING = 'Happy Halloween!';

export interface HousePlan {
  house: { x: number; width: number; height: number };
  /** Its windows, as shares of the house, and when each is lit. */
  windows: { x: number; y: number; at: number }[];
  pumpkins: { x: number; height: number }[];
}

const WINDOWS = [[0.2, 0.52], [0.8, 0.52], [0.5, 0.2], [0.2, 0.76], [0.8, 0.76], [0.5, 0.48]] as const;

export function planHouse(view: Size, floor: number): HousePlan {
  const room = roomUnder(floor);
  const height = Math.min(room, view.width * 0.95, 460);
  const small = clamp(room * 0.16, 18, 70);
  const width = height * 0.86;
  const side = Math.min(view.width / 2 - small * 0.7, width / 2 + small * 0.8);
  return {
    house: { x: view.width / 2, width, height },
    windows: WINDOWS.map(([x, y], index) => ({ x, y, at: 1200 + index * 520 })),
    pumpkins: [-1, 1].flatMap((way) => [{ x: view.width / 2 + way * side, height: small }, ...(view.width > side * 2 + small * 6 ? [{ x: view.width / 2 + way * (side + small * 1.9), height: small * 0.8 }] : [])]),
  };
}

const HOUSE = svg(
  '0 0 172 200',
  '<g stroke="#0e0818" stroke-width="3" stroke-linejoin="round"><path d="M14 90 H158 V200 H14 Z" fill="#3d2a59"/><path d="M4 94 L30 58 H142 L168 94 Z" fill="#241738"/><path d="M58 66 H114 V200 H58 Z" fill="#4a356b"/><path d="M50 70 L86 4 L122 70 Z" fill="#2c1c45"/><path d="M86 4 V-7" fill="none"/><circle cx="86" cy="-8" r="2.6" fill="#0e0818"/><path d="M126 62 V40 H140 V66 Z" fill="#33224c"/></g><path d="M74 200 V164 C74 150 98 150 98 164 V200 Z" fill="#1a1028" stroke="#0e0818" stroke-width="2.4"/><circle cx="93" cy="180" r="1.8" fill="#ffe27a"/><path d="M66 90 L72 94 M100 120 L107 116 M24 118 L31 122 M140 170 L148 166 M22 186 L30 183" stroke="#251739" stroke-width="2.4" stroke-linecap="round"/>',
);
/** A window: dark, and lit with a pair of eyes in it. */
const PANE = svg('0 0 30 36', '<path d="M2 35 V14 C2 -1 28 -1 28 14 V35 Z" fill="#160d24" stroke="#0e0818" stroke-width="2.4"/><g class="pane-lit"><path d="M2 35 V14 C2 -1 28 -1 28 14 V35 Z" fill="#ffc94f" stroke="#0e0818" stroke-width="2.4"/><path d="M8 35 C7 27 8 22 10 20 L9 13 L14 17 H17 L22 13 L21 20 C23 23 24 27 23 35 Z" fill="#1a1028"/><g class="pane-eyes" fill="#b9f25a"><circle cx="12.8" cy="22" r="1.7"/><circle cx="18.2" cy="22" r="1.7"/></g></g><path d="M15 2 V35 M2 19 H28" stroke="#0e0818" stroke-width="1.8"/>');
const BAT = svg('0 0 60 30', '<path class="bat-wing" d="M30 12 C22 2 12 2 2 8 C8 10 8 14 8 18 C14 14 18 16 20 21 C24 17 28 18 30 22 Z M30 12 C38 2 48 2 58 8 C52 10 52 14 52 18 C46 14 42 16 40 21 C36 17 32 18 30 22 Z" fill="#1a1028"/><path d="M26 12 L27 4 L30 8 L33 4 L34 12 C35 20 32 25 30 26 C28 25 25 20 26 12 Z" fill="#1a1028"/><circle cx="28.5" cy="12" r="1" fill="#ffe27a"/><circle cx="31.5" cy="12" r="1" fill="#ffe27a"/>');

function bats(scene: HTMLElement, view: Size, floor: number, random: Random, count: number, ms: number): void {
  for (let index = 0; index < count; index += 1) {
    const wide = clamp(view.width * 0.07, 26, 60) * lerp(0.7, 1.2, random());
    const bat = fixedBox('halloween-bat', 0, 0, wide, wide / 2);
    bat.innerHTML = BAT;
    scene.append(bat);
    const way = index % 2 === 0 ? 1 : -1;
    const y = floor * lerp(0.2, 0.5, random());
    const [from, to] = way === 1 ? [-wide, view.width + wide] : [view.width + wide, -wide];
    animate(bat, Array.from({ length: 9 }, (_, step) => ({ transform: `translate(${lerp(from, to, step / 8).toFixed(0)}px, ${(y + Math.sin(step * 1.7 + index) * floor * 0.07).toFixed(0)}px)` })), 700 + index * (ms / count) * 0.75, 3000 + random() * 900);
    const wing = bat.querySelector('.bat-wing');
    if (wing) animate(wing, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(-0.5)' }, { transform: 'scaleY(1)' }], 0, 260, 'ease-in-out', Math.ceil(ms / 260));
  }
}

export function playHouse(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-halloween', HOUSE_MS, (scene, view, floor) => {
    const { house, windows, pumpkins } = planHouse(view, floor);
    const moon = clamp(house.height * 0.5, 40, 200);
    scene.append(fixedBox('halloween-moon', Math.min(view.width - moon * 0.4, house.x + house.width * 0.44), floor - house.height * 0.78, moon, moon));
    bats(scene, view, floor, random, clamp(Math.round(view.width / 130), 4, 9), HOUSE_MS);
    const building = stand(scene, 'halloween-house', house.x, floor, house.width, house.height, HOUSE);
    animate(building, [{ transform: 'scaleY(0)' }, { transform: 'scale(0.98, 1.04)', offset: 0.75 }, { transform: 'none' }], 150, 900, 'ease-out');
    const wide = house.width * 0.155;
    for (const { x, y, at } of windows) {
      const pane = fixedBox('season-prop house-window', house.x + (x - 0.5) * house.width, floor - house.height * (1 - y), wide, wide * 1.2);
      pane.innerHTML = PANE;
      scene.append(pane);
      animate(pane, [{ opacity: 0 }, { opacity: 1 }], 850, 200);
      animate(pane.querySelector('.pane-lit')!, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.4, offset: 0.5 }, { opacity: 1 }], at, 360);
      animate(pane.querySelector('.pane-eyes')!, [{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0, offset: 0.95 }, { opacity: 1 }], at + 500 + random() * 500, 1500, 'linear', 4);
    }
    for (const [index, { x, height }] of pumpkins.entries()) {
      const lamp = stand(scene, 'halloween-pumpkin', x, floor, height * 1.2, height, pumpkin(true));
      animate(lamp, [{ transform: 'scale(0)' }, { transform: 'scale(1.1)', offset: 0.7 }, { transform: 'none' }], 700 + index * 160, 450, 'ease-out');
      animate(lamp.querySelector('.pumpkin-face')!, [{ opacity: 1 }, { opacity: 0.65 }, { opacity: 1 }], index * 170, 620, 'ease-in-out', 13);
    }
    showWords(scene, WORDS_Y, GREETING, '', 2500, HOUSE_MS - 300, 'is-halloween');
    return [...windows.map(({ at }, index): SoundCue => ({ at, sound: index % 3 === 2 ? 'spook' : 'tok' })), { at: 500, sound: 'spook' } as SoundCue].sort((a, b) => a.at - b.at);
  });
}

export interface CostumePlan {
  height: number;
  walkers: { behind: number; look: number }[];
  from: number;
  to: number;
}

export function planCostumes(view: Size, floor: number): CostumePlan {
  const room = roomUnder(floor);
  // A witch's hat stands well over its cat.
  const height = clamp(Math.min(room / 1.32, view.width * 0.31), 36, 180);
  const walkers = Array.from({ length: 5 }, (_, index) => ({ behind: index * height * 0.98, look: index }));
  return { height, walkers, from: -height * 0.5, to: view.width + walkers.at(-1)!.behind + height * 0.5 };
}

export function playCostumes(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-halloween', COSTUME_MS, (scene, view, floor) => {
    const plan = planCostumes(view, floor);
    const moon = clamp(floor * 0.4, 40, 190);
    scene.append(fixedBox('halloween-moon', view.width * 0.8, floor * 0.42, moon, moon));
    bats(scene, view, floor, random, clamp(Math.round(view.width / 150), 3, 7), COSTUME_MS);
    const paint = Math.floor(random() * CAT_FACES.length);
    const start = 400;
    const span = COSTUME_MS - 300 - start;
    for (const [index, { behind, look }] of plan.walkers.entries()) {
      const guest = stand(scene, 'costume-cat', 0, floor, plan.height * SITTING, plan.height, `<div class="season-fill">${costume(paint + index, look)}</div>`);
      animate(guest, [{ transform: `translateX(${(plan.from - behind).toFixed(1)}px)` }, { transform: `translateX(${(plan.to - behind).toFixed(1)}px)` }], start, span);
      animate(guest.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-6%) rotate(-4deg)' }, { transform: 'none' }, { transform: 'translateY(-6%) rotate(4deg)' }, { transform: 'none' }], start + index * 90, 860, 'ease-in-out', Math.ceil(span / 860));
    }
    const small = clamp(plan.height * 0.36, 18, 60);
    const count = clamp(Math.round(view.width / (small * 3.4)), 3, 11);
    for (let index = 0; index < count; index += 1) {
      const lamp = stand(scene, 'halloween-pumpkin', ((index + 0.5) / count) * view.width, floor, small * 1.2, small, pumpkin(true));
      animate(lamp, [{ transform: 'scale(0)' }, { transform: 'scale(1.1)', offset: 0.7 }, { transform: 'none' }], 200 + index * 90, 450, 'ease-out');
    }
    showWords(scene, WORDS_Y, GREETING, '', 1700, COSTUME_MS - 300, 'is-halloween');
    return Array.from({ length: 8 }, (_, index): SoundCue => ({ at: 700 + index * 820, sound: index % 3 === 0 ? 'spook' : 'tok' }));
  });
}

/**
 * The jellies that could be ghosts: a ghost with its face in the bell, a skull, and a bony one with ribs. Each has its
 * height (a share of the room), and the color of its own light.
 */
const SPOOKS = [
  ['jelly-ghost', 0.3, '226 214 255'],
  ['jelly-skull', 0.24, '196 255 204'],
  ['jelly-bone', 0.27, '232 196 255'],
] as const;

/** They rise slowly, each with the stroke of its bell: three big ones near, the others smaller and farther off. */
function ghostJellies(scene: HTMLElement, view: Size, floor: number, room: number, random: Random): void {
  const count = clamp(Math.round(view.width / 190), 4, 7);
  const gliders: Glider[] = [];
  for (let index = 0; index < count; index += 1) {
    const [name, tall] = SPOOKS[index % SPOOKS.length]!;
    // Spread over the width, the big ones not side by side.
    const place = ((index * 3) % count) + 0.5 + (random() - 0.5) * 0.5;
    gliders.push({
      name,
      x: view.width * clamp(place / count, 0.1, 0.9),
      y: floor - room * lerp(0.46, 0.78, random()),
      size: clamp(room * tall, 60, 230) * (index < 3 ? 1 : 0.6),
      dx: (random() - 0.5) * 50,
      dy: -room * lerp(0.08, 0.17, random()),
      pulse: 1750 + (index % 3) * 240 + random() * 200,
      at: 250 + index * 220,
      style: 'position:relative',
    });
  }
  for (const [index, box] of glide(scene, gliders).entries()) {
    // Its light lies round the bell, behind the picture.
    box.insertAdjacentHTML('afterbegin', seaGlow(SPOOKS[index % SPOOKS.length]![2], 'left:-28%;top:-14%;width:156%;height:66%', 0.42));
    glowSlowly(box, 3000 + index * 260);
  }
}

export function playHalloweenSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-halloween',
    hat: paintedHat('hat-witch'),
    // The pumpkins of the sea, here with the faces that holes and hollows make, and sea light in them.
    more: ({ scene, view, floor, room }) => {
      const piles = standStill(scene, view, floor, room, [
        seaPile([{ name: 'sea-pillar', scale: 0.66 }, faced('pumpkin-sponge', 0.92)], 0.1, 0.46),
        seaPile([faced('pumpkin-brain'), faced('pumpkin-urchin', 0.66)], 0.37, 0.36),
        seaPile([{ name: 'pumpkin-cups', scale: 0.92 }, faced('pumpkin-sponge', 0.66)], 0.65, 0.38),
        seaPile([{ name: 'sea-pillar', scale: 0.86 }, faced('pumpkin-urchin', 0.95)], 0.9, 0.5),
      ]);
      for (const pile of piles) glowSlowly(pile);
      ghostJellies(scene, view, floor, room, random);
    },
    sounds: [{ at: 1300, sound: 'spook' }, { at: 3600, sound: 'spook' }],
  }, random);
}
