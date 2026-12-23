/**
 * The new-puzzle animation of Presidents' Day: cats in three-cornered hats row across the board as if it were a river
 * with ice in it, and the bow wave pushes the tiles off.
 *
 * Variants: one long boat that crosses, comes back and crosses again; or two boats from either side and a third between.
 *
 * The planner is pure (tile centres and a random source in, timings out) so it can be tested. Reduced motion never gets
 * here: the app skips the shuffle.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import { CAT_FACES, catArm, catBentArm, catCoat, catGrip, elbowOf, heldFrames, sitShoulder, strokeSwings, type HeldArm, type Spot } from '../../ui/pets';
import { animate, burst, fixedBox, tileCopy, type SceneStage } from '../../ui/scenes';
import { dressedCat } from '../../ui/season-kit';
import type { ShuffleVariant } from '../../ui/variants';
import { flagSvg } from './flag';
import { TRICORN } from './hats';

type Random = () => number;
export type CrossingVariant = ShuffleVariant<'crossing'>;

export const CROSSING_MS = 6700;
export const MOST_TILES = 66;
/** How long a pushed tile is on the move. */
export const PUSH_MS = 760;
const LANES = 3;
/** A boat with its crew is this tall against its width. */
export const BOAT_ASPECT = 0.62;
/** How high up the boat the water comes. */
const DRAUGHT = 0.13;
const STROKE_MS = 700;
/** How long after a boat sets out its first stroke begins. */
const FIRST_STROKE = 300;

export interface Crossing {
  /** 1 rows to our right. */
  way: 1 | -1;
  from: number;
  to: number;
  enterAt: number;
  exitAt: number;
  /** The keel, and the size of the boat. */
  floor: number;
  width: number;
  paints: number[];
}

export interface CrossingPlan {
  variant: CrossingVariant;
  duration: number;
  /** The river: a band for each lane. */
  water: { left: number; width: number; top: number; height: number };
  boats: Crossing[];
  pushes: { tile: number; at: number; way: 1 | -1; dy: number; turn: number }[];
  sounds: SoundCue[];
}

export function planCrossing(stage: SceneStage, random: Random = Math.random, variant: CrossingVariant = 'long-boat'): CrossingPlan {
  const { table } = stage;
  const box = stage.board ?? table;
  const left = Math.max(box.left, table.left);
  const right = Math.min(box.right, table.right);
  const top = Math.max(box.top, table.top);
  const bottom = Math.min(box.bottom, table.bottom);
  const lane = (bottom - top) / LANES;
  const crew = variant === 'long-boat' ? 3 : 2;
  const width = Math.min((lane * 0.98) / BOAT_ASPECT, (right - left) * 0.62) * (crew === 3 ? 1 : 0.86);
  const paint = Math.floor(random() * CAT_FACES.length);
  const first: 1 | -1 = random() < 0.5 ? 1 : -1;
  const back = (first * -1) as 1 | -1;
  const out = width * 0.62;
  const cross = (place: number, way: 1 | -1, enterAt: number, ms: number, coat: number): Crossing => ({
    way,
    from: way === 1 ? left - out : right + out,
    to: way === 1 ? right + out : left - out,
    enterAt,
    exitAt: enterAt + ms,
    floor: top + lane * (place + 1),
    width,
    paints: Array.from({ length: crew }, (_, index) => coat + index * 2),
  });
  const boats =
    variant === 'two-boats'
      ? [cross(0, first, 250, 3000, paint), cross(2, back, 700, 3000, paint + 1), cross(1, first, 3300, 3000, paint + 3)]
      : [cross(0, first, 250, 2300, paint), cross(1, back, 2150, 2300, paint), cross(2, first, 4050, 2300, paint)];

  const share = Math.min(0.62, MOST_TILES / Math.max(1, stage.tiles.length));
  const pushes: CrossingPlan['pushes'] = [];
  for (const { way, from, to, enterAt, exitAt, floor } of boats) {
    for (const [tile, { x, y }] of stage.tiles.entries()) {
      if (y > floor || y <= floor - lane || random() >= share) continue;
      // When the bow is just short of the tile.
      const reached = (x - way * width * 0.56 - from) / (to - from);
      pushes.push({
        tile,
        at: Math.min(lerp(enterAt, exitAt, clamp(reached, 0, 1)), CROSSING_MS - PUSH_MS),
        way,
        // The wave parts: over the middle of the lane they go up, under it down.
        dy: (y < floor - lane / 2 ? -1 : 1) * lerp(0.5, 1.1, random()),
        turn: way * lerp(40, 150, random()),
      });
    }
  }
  pushes.sort((a, b) => a.at - b.at || a.tile - b.tile);
  const sounds: SoundCue[] = boats
    .flatMap(({ enterAt, exitAt }): SoundCue[] =>
      Array.from({ length: Math.floor((exitAt - enterAt - FIRST_STROKE) / STROKE_MS) }, (_, stroke) => ({ at: enterAt + FIRST_STROKE + stroke * STROKE_MS, sound: 'oar' })),
    )
    .sort((a, b) => a.at - b.at);
  return { variant, duration: CROSSING_MS, water: { left, width: right - left, top, height: lane }, boats, pushes: pushes.slice(0, MOST_TILES), sounds };
}

/*
 * A rower and its oar, in the numbers of the sitting cat's own drawing (50 x 64): the oar lies in its lock on the boat's
 * side and turns there, its handle before the cat's chest and its blade in the water. Both front paws are on the handle,
 * one above the other, so the cat has no front leg beside them, and the arms bend at the elbow as the handle goes to and fro.
 */
const LOCK: Spot = [29.5, 55.7];
const HANDLE: Spot = [36.4, 37.5];
const BLADE: Spot = [11.4, 88.6];
const onHandle = (share: number): Spot => [lerp(LOCK[0], HANDLE[0], share), lerp(LOCK[1], HANDLE[1], share)];
const HIGH_ARM: HeldArm = { shoulder: sitShoulder(1), elbow: elbowOf(sitShoulder(1), onHandle(0.75), 9, 8, -1), paw: onHandle(0.75) };
const LOW_ARM: HeldArm = { shoulder: sitShoulder(-1), elbow: elbowOf(sitShoulder(-1), onHandle(0.45), 12.6, 13.4, 1), paw: onHandle(0.45) };
/** One stroke: the blade is pulled back through the water, lifted out, and swung forward. */
const ROWING = heldFrames(LOCK, strokeSwings(25, 2.4), [HIGH_ARM, LOW_ARM]);

/** What comes over the boat's side: the arms (`boat-arm-high`, `boat-arm-low`) and the oar with the paws on it (`boat-oar`). */
function oarAndArms(paint: number): string {
  const coat = catCoat(paint);
  const p = ([x, y]: Spot) => `${x} ${y}`;
  const paws = (draw: typeof catArm) => [HIGH_ARM, LOW_ARM].map(({ elbow, paw }) => draw(coat, elbow, paw, { only: 'paw' })).join('');
  return (
    catBentArm(coat, LOW_ARM.shoulder, LOW_ARM.elbow, LOW_ARM.paw, 'boat-arm-low') +
    catBentArm(coat, HIGH_ARM.shoulder, HIGH_ARM.elbow, HIGH_ARM.paw, 'boat-arm-high') +
    `<g class="boat-oar" style="transform-origin:${LOCK[0]}px ${LOCK[1]}px">${paws(catArm)}` +
    `<path d="M${p(HANDLE)} L${p(BLADE)}" stroke="#3b2410" stroke-width="5" stroke-linecap="round"/><path d="M${p(HANDLE)} L${p(BLADE)}" stroke="#c89455" stroke-width="2.5" stroke-linecap="round"/>` +
    `<path d="M15.9 76.1 L8 95.5 L1.1 92 L10.2 73.9 Z" fill="#d9a767" stroke="#3b2410" stroke-width="1.6" stroke-linejoin="round"/>${paws(catGrip)}</g>`
  );
}

/**
 * A rowing boat to our right, 160 x 99 (BOAT_ASPECT), its keel at the bottom: the crew behind the side, an oar for each
 * that they hold with both paws, and a flag on its staff at the stern.
 */
export function boatSvg(paints: readonly number[]): string {
  const seats = paints.map((_, index) => lerp(46, 116, paints.length === 1 ? 0.5 : index / (paints.length - 1)));
  const seat = (index: number, inside: string) => `<svg x="${(seats[index]! - 22).toFixed(1)}" y="17" width="44" height="56.3" viewBox="0 0 50 64" overflow="visible">${inside}</svg>`;
  const crew = paints.map((paint, index) => seat(index, dressedCat(paint, TRICORN, 'happy', 'up', { front: 'none' }))).join('');
  const oars = paints.map((paint, index) => seat(index, oarAndArms(paint))).join('');
  return (
    '<svg viewBox="0 0 160 99" aria-hidden="true" focusable="false">' +
    '<path d="M16 70 V4" stroke="#3b2410" stroke-width="3.4" stroke-linecap="round"/>' +
    `<svg class="boat-flag" x="-24" y="4" width="39" height="26" overflow="visible">${flagSvg(true)}</svg>` +
    crew +
    '<g stroke="#2c1a0a" stroke-width="2.2" stroke-linejoin="round"><path d="M6 58 C40 66 118 66 157 52 C153 76 142 93 128 97 H26 C15 92 8 76 6 58 Z" fill="#8a5a30"/>' +
    '<path d="M6 58 C40 66 118 66 157 52 L155 60 C118 73 42 73 8 66 Z" fill="#b9814a"/></g>' +
    '<path d="M11 76 C48 83 112 83 149 75 M17 87 C50 92 112 92 140 86" fill="none" stroke="#5f3b1c" stroke-width="1.5" stroke-linecap="round"/>' +
    `${oars}</svg>`
  );
}

const WAVE = 'q10 -7 20 0 t20 0';
/** Two rows of waves across, that run past each other. They are longer than the river, to have waves to run with. */
function waterSvg(width: number, height: number): string {
  const row = (y: number, color: string, className: string) =>
    `<path class="${className}" d="M-80 ${y.toFixed(1)} ${WAVE.repeat(Math.ceil((width + 160) / 40))} V${(height + 4).toFixed(1)} H-80 Z" fill="${color}"/>`;
  return `<svg width="${width.toFixed(1)}" height="${height.toFixed(1)}" aria-hidden="true" focusable="false">${row(9, '#6f9fc4', 'wave-back')}${row(17, '#4a7fab', 'wave-front')}</svg>`;
}

const ICE = '<svg viewBox="0 0 60 26" aria-hidden="true" focusable="false"><path d="M4 12 L17 3 L41 5 L56 13 L46 22 L14 23 Z" fill="#f2faff" stroke="#8fb3cf" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 12 L15 15 L46 14 L56 13 M15 15 L14 23 M46 14 L46 22" fill="none" stroke="#b9d5e8" stroke-width="1.4"/></svg>';

export function playCrossing(layer: HTMLElement, plan: CrossingPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  const { water } = plan;
  for (const { tile: index, at, way, dy, turn } of plan.pushes) {
    const tile = stage.tiles[index];
    const cell = cells[index];
    if (!tile || !cell) continue;
    taken.add(cell);
    const copy = tileCopy(cell, tile);
    layer.append(copy);
    const { size } = tile;
    const move = (x: number, y: number, share: number, scale: number) =>
      `translate(${(way * size * x).toFixed(1)}px, ${(size * y).toFixed(1)}px) rotate(${(turn * share).toFixed(0)}deg) scale(${scale})`;
    animate(
      copy,
      [
        { transform: 'none', opacity: 1, easing: 'ease-out' },
        { transform: move(1, dy * 0.7, 0.35, 1.06), opacity: 1, offset: 0.35 },
        { transform: move(2.6, dy * 1.5, 1, 0.6), opacity: 0 },
      ],
      at,
      PUSH_MS,
    );
    if (index % 3 === 0) burst(layer, 'river-splash', { x: tile.x, y: tile.y }, size * 1.3, at, 480, [0.3, 1, 1.5]);
  }
  for (const [number, boat] of plan.boats.entries()) {
    const { way, from, to, enterAt, exitAt, floor, width, paints } = boat;
    const span = exitAt - enterAt;
    const height = width * BOAT_ASPECT;
    const deep = height * DRAUGHT + 14;
    const river = fixedBox('river', water.left + water.width / 2, floor - deep / 2, water.width, deep);
    river.innerHTML = waterSvg(water.width, deep);
    for (const [name, run] of [['.wave-back', 40], ['.wave-front', -40]] as const) {
      const wave = river.querySelector(name);
      if (wave) animate(wave, [{ transform: 'none' }, { transform: `translateX(${run}px)` }], enterAt - 250, 900, 'linear', Math.ceil((span + 500) / 900));
    }
    animate(river, [{ opacity: 0 }, { opacity: 0.92, offset: 0.12 }, { opacity: 0.92, offset: 0.86 }, { opacity: 0 }], enterAt - 250, span + 450);
    const row = fixedBox('river-boat', 0, floor - height / 2, width, height);
    const rock = document.createElement('div');
    rock.className = 'river-rock';
    rock.innerHTML = boatSvg(paints);
    const wake = document.createElement('i');
    wake.className = 'river-bow';
    rock.append(wake);
    row.append(rock);
    // It goes a little ahead with every stroke.
    const strokes = Math.max(2, Math.round(span / STROKE_MS));
    const steps = strokes * 4;
    animate(
      row,
      Array.from({ length: steps + 1 }, (_, step) => {
        const t = step / steps;
        const surge = Math.sin(t * strokes * Math.PI * 2) * 0.012;
        return { transform: `translateX(${lerp(from, to, t + (step === 0 || step === steps ? 0 : surge)).toFixed(1)}px) scaleX(${way})` };
      }),
      enterAt,
      span,
    );
    animate(row, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], enterAt, span);
    animate(rock, [{ rotate: '-1.6deg', translate: '0 0' }, { rotate: '1.6deg', translate: '0 2%' }, { rotate: '-1.6deg', translate: '0 0' }], enterAt, span / 2, 'ease-in-out', 2);
    // Every stroke begins when its oar is heard; until the first, the oars are held ready.
    const stroke = (selector: string, frames: Keyframe[]) => {
      for (const each of rock.querySelectorAll(selector)) animate(each, frames, enterAt + FIRST_STROKE, STROKE_MS, 'linear', Math.ceil((span - FIRST_STROKE) / STROKE_MS));
    };
    stroke('.boat-oar', ROWING.thing);
    for (const [index, arm] of ['.boat-arm-high', '.boat-arm-low'].entries()) {
      stroke(arm, ROWING.arms[index]!.upper);
      stroke(`${arm} > .pet-forearm`, ROWING.arms[index]!.fore);
    }
    const flag = rock.querySelector('.boat-flag');
    if (flag) animate(flag, [{ transform: 'skewY(-4deg)' }, { transform: 'skewY(5deg)' }, { transform: 'skewY(-4deg)' }], enterAt, 620, 'ease-in-out', Math.ceil(span / 620));
    layer.append(row, river);
    for (const share of number % 2 === 0 ? [0.22, 0.72] : [0.4, 0.86]) {
      const size = width * 0.2;
      const ice = fixedBox('river-ice', water.left + water.width * share, floor - size * 0.2, size, size * 0.43);
      ice.innerHTML = ICE;
      layer.append(ice);
      animate(ice, [{ opacity: 0, transform: 'none' }, { opacity: 1, offset: 0.14 }, { opacity: 1, offset: 0.84 }, { opacity: 0, transform: `translateX(${(way * size * 0.7).toFixed(1)}px)` }], enterAt - 200, span + 350);
      animate(ice, [{ rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '-4deg' }], enterAt - 200, 1300, 'ease-in-out', 3);
    }
  }
  return taken;
}
