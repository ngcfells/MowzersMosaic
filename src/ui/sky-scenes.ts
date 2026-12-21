/**
 * New-puzzle scenes in the air over the board:
 *
 * - Hot-air balloons rise past the board and carry tiles off on ropes, race each other up,
 *   or float across and drop sandbags on the tiles.
 * - Biplanes buzz the board (one loops the loop), chase each other in a dogfight, or tow a
 *   "New puzzle" banner.
 * - Helicopters winch tiles up and fly off with them, or hover low so that the wind from
 *   their rotors blows the tiles away.
 *
 * The planners are pure; the play functions return the cells they took, which the caller hides.
 */
import type { EngineCue, SoundCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import { PLANE_PAINTS, SANDBAG_SVG, biplaneSvg, helicopterSvg, hotAirSvg } from './critters';
import {
  claimNearest,
  followPath,
  pathAt,
  playKnocks,
  samplePath,
  sceneActor,
  smokeTrail,
  type PathPoint,
  type SceneKnock,
} from './flight';
import { sideBadges } from './pets';
import { planEngines } from './plane-engine';
import { animate, fixedBox, scaleOf, scaledCount, tileCopy, type SceneStage, type SceneTile } from './scenes';
import type { ShuffleVariant } from './variants';

type Random = () => number;

/** A tile on a rope: lifted at `at`, then carried under its balloon or helicopter. */
export interface CarriedTile {
  tile: number;
  at: number;
  /** How far below the carrier's middle the tile hangs. */
  below: number;
}

export interface Carrier {
  path: PathPoint[];
  width: number;
  height: number;
  facing: 1 | -1;
  paint: number;
  /** Its side's badge, when it has enemies. */
  badge?: number;
  carries: CarriedTile[];
}

/* --------------------------------------------------------------- balloons */

export interface Sandbag {
  at: number;
  landAt: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export type HotAirVariant = ShuffleVariant<'hotair'>;

export interface HotAirPlan {
  variant: HotAirVariant;
  duration: number;
  balloons: Carrier[];
  bags: Sandbag[];
  knocks: SceneKnock[];
  sounds: SoundCue[];
}

const BAG_FALL_MS = 620;

export function planHotAirScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: HotAirVariant = 'lift-off',
): HotAirPlan {
  const { tiles, view } = stage;
  // Over the board itself: on a wide screen the table round it is much wider.
  const table = stage.board ?? stage.table;
  const width = table.right - table.left;
  const race = variant === 'race';
  const drifting = variant === 'sandbags';
  const scale = scaleOf(stage);
  // Sized against the squares (sceneScale): fewer, bigger balloons on a board of big squares.
  const count = scaledCount(race ? 5 : drifting ? 3 : 4, scale);
  const size = clamp(width * (race ? 0.2 : 0.26) * scale, 58 * scale, (race ? 110 : 150) * scale);
  const tall = size * 1.5;
  const taken = new Set<number>();
  const balloons: Carrier[] = [];
  const bags: Sandbag[] = [];
  const knocks: SceneKnock[] = [];
  const sounds: SoundCue[] = [];
  const firstPaint = Math.floor(random() * 6);

  for (let index = 0; index < count; index += 1) {
    const paint = firstPaint + index;
    if (drifting) {
      const fromLeft = index % 2 === 0;
      const enterAt = index * 750;
      const exitAt = enterAt + 4700;
      const fromX = fromLeft ? -size : view.width + size;
      const toX = fromLeft ? view.width + size : -size;
      const y = table.top + tall * (0.45 + index * 0.2);
      const path = samplePath(
        (along) => ({
          x: lerp(fromX, toX, along),
          y: y + Math.sin(along * Math.PI * 3 + index) * size * 0.12,
          turn: Math.sin(along * Math.PI * 5 + index) * 3,
        }),
        enterAt,
        exitAt,
        16,
      );
      balloons.push({ path, width: size, height: tall, facing: 1, paint, carries: [] });
      for (let drop = 0; drop < 4; drop += 1) {
        const x = table.left + width * ((drop + 0.25 + random() * 0.5) / 4);
        const at = Math.round(lerp(enterAt, exitAt, (x - fromX) / (toX - fromX)));
        const from = { x, y: pathAt(path, at).y + tall * 0.45 };
        const aim = lerp(from.y + size * 0.4, table.bottom, 0.15 + random() * 0.8);
        const tile = claimNearest(tiles, taken, x, aim, width);
        const spot = tiles[tile];
        if (!spot) continue;
        const landAt = at + BAG_FALL_MS;
        bags.push({ at, landAt, from, to: { x: spot.x, y: spot.y } });
        knocks.push({ tile, at: landAt, fromX: x });
        for (let shake = 0; shake < 2; shake += 1) {
          const near = claimNearest(tiles, taken, spot.x, spot.y, spot.size * 1.6);
          if (near >= 0) knocks.push({ tile: near, at: landAt + 40 + shake * 40, fromX: spot.x });
        }
        sounds.push({ at: landAt, sound: 'thud' });
      }
      sounds.push({ at: enterAt + 300, sound: 'burner' }, { at: enterAt + 2300, sound: 'burner' });
      continue;
    }

    // Up from below the screen, each in a lane of its own; the tiles swing on ropes below.
    const enterAt = race ? Math.round(random() * 700) : index * 420;
    const rising = race ? 3000 + random() * 1500 : 4300;
    const lane = table.left + width * ((index + 0.5) / count);
    const sway = size * (race ? 0.1 : 0.16);
    const phase = random() * Math.PI * 2;
    const tileSize = tiles[0]?.size ?? 40;
    const fromY = view.height + tall * 0.6;
    const toY = -tall * 0.6 - tileSize * 5;
    const path = samplePath(
      (along) => ({
        x: lane + Math.sin(along * Math.PI * 2 + phase) * sway,
        y: lerp(fromY, toY, along),
        turn: Math.cos(along * Math.PI * 2 + phase) * 4,
      }),
      enterAt,
      enterAt + rising,
      16,
    );
    const carries: CarriedTile[] = [];
    const free = tiles
      .map((tile, tileIndex) => ({ tile, tileIndex }))
      .filter(
        ({ tile, tileIndex }) => !taken.has(tileIndex) && Math.abs(tile.x - lane) < size * 0.55,
      );
    while (carries.length < 3 && free.length > 0) {
      const [pick] = free.splice(Math.floor(random() * free.length), 1);
      if (!pick) break;
      // The rope goes tight, and the tile lifts, as the basket gets this far above it.
      const below = tall / 2 + pick.tile.size * (0.95 + carries.length * 1.12);
      const at = lerp(enterAt, enterAt + rising, (pick.tile.y - below - fromY) / (toY - fromY));
      taken.add(pick.tileIndex);
      carries.push({ tile: pick.tileIndex, at: Math.round(at), below });
    }
    balloons.push({ path, width: size, height: tall, facing: 1, paint, carries });
    sounds.push({ at: enterAt + 500, sound: 'burner' }, { at: enterAt + 2100, sound: 'burner' });
  }
  return {
    variant,
    duration: Math.round(endOf(balloons.map((balloon) => balloon.path)) + 100),
    balloons,
    bags,
    knocks,
    sounds: inOrder(sounds),
  };
}

function endOf(paths: readonly PathPoint[][]): number {
  return Math.max(0, ...paths.map((path) => path[path.length - 1]?.at ?? 0));
}

function inOrder(cues: SoundCue[]): SoundCue[] {
  return cues.sort((a, b) => a.at - b.at);
}

/** How far a line swings out for each width of the carrier it is pulled along in a second. */
const SWING_DRAG = 0.085;
const SWING_MOST = 0.5;
const SWING_MS = 1500;
const SWING_STEP = 10;

/**
 * The angle, in radians, of the line under a carrier over its flight: it trails behind as the
 * carrier speeds up, swings through when it slows down, and settles. Positive swings the load
 * out to the left.
 */
export function lineSwing(carrier: Pick<Carrier, 'path' | 'width'>): (time: number) => number {
  const { path, width } = carrier;
  const from = path[0]?.at ?? 0;
  const to = path[path.length - 1]?.at ?? 0;
  const pull = (Math.PI * 2) / SWING_MS;
  const angles = [0];
  let angle = 0;
  let speed = 0;
  for (let time = from; time < to; time += SWING_STEP) {
    const travel = pathAt(path, time + SWING_STEP).x - pathAt(path, time).x;
    const trail = clamp((travel / SWING_STEP) * (1000 / width) * SWING_DRAG, -SWING_MOST, SWING_MOST);
    speed += ((trail - angle) * pull * pull - speed * pull * 0.5) * SWING_STEP;
    angle += speed * SWING_STEP;
    angles.push(angle);
  }
  return (time) => {
    const step = clamp((time - from) / SWING_STEP, 0, angles.length - 1);
    const low = Math.floor(step);
    return lerp(angles[low]!, angles[Math.min(low + 1, angles.length - 1)]!, step - low);
  };
}

/** How long the rope takes to reach its tile, and then to pull it in under the carrier. */
const ROPE_MS = 260;
const CATCH_MS = 420;

/**
 * Where a rope leaves its carrier, and where the middle of the tile on its other end is. The
 * tile waits on the board until the rope has it at `carried.at`.
 */
export function ropeAt(
  carrier: Pick<Carrier, 'path' | 'width' | 'height'>,
  swing: (time: number) => number,
  carried: CarriedTile,
  tile: SceneTile,
  time: number,
): { top: { x: number; y: number }; tile: { x: number; y: number } } {
  const { x, y, turn } = pathAt(carrier.path, time);
  const tilt = (turn * Math.PI) / 180;
  const belly = carrier.height * 0.48;
  const top = { x: x - Math.sin(tilt) * belly, y: y + Math.cos(tilt) * belly };
  const length = carried.below - belly;
  const angle = swing(time);
  const caught = clamp((time - carried.at) / CATCH_MS, 0, 1);
  return {
    top,
    tile: {
      x: lerp(tile.x, top.x - Math.sin(angle) * length, caught),
      y: lerp(tile.y, top.y + Math.cos(angle) * length, caught),
    },
  };
}

/** The tiles on ropes under a carrier, hanging from it from the moment they are lifted. */
function playCarried(
  layer: HTMLElement,
  carrier: Carrier,
  tiles: readonly SceneTile[],
  cells: readonly HTMLElement[],
  taken: Set<HTMLElement>,
): void {
  const end = carrier.path[carrier.path.length - 1]?.at ?? 0;
  const swing = lineSwing(carrier);
  for (const carried of carrier.carries) {
    const tile = tiles[carried.tile];
    const cell = cells[carried.tile];
    if (!tile || !cell) continue;
    taken.add(cell);
    const start = carried.at - ROPE_MS;
    const steps = Math.ceil((end - start) / 40);
    const ropeFrames: Keyframe[] = [];
    const tileFrames: Keyframe[] = [];
    for (let step = 0; step <= steps; step += 1) {
      const offset = step / steps;
      const time = lerp(start, end, offset);
      const { top, tile: hung } = ropeAt(carrier, swing, carried, tile, time);
      const dx = hung.x - top.x;
      const dy = hung.y - top.y;
      const angle = Math.atan2(-dx, dy);
      const reach = clamp((time - start) / ROPE_MS, 0, 1);
      const length = Math.max(0, Math.hypot(dx, dy) - tile.size * 0.4) * reach;
      ropeFrames.push({
        offset,
        transform: `translate(${top.x.toFixed(1)}px, ${top.y.toFixed(1)}px) rotate(${angle.toFixed(4)}rad) scaleY(${length.toFixed(1)})`,
      });
      // The tile turns square to its rope as it is pulled in.
      const square = angle * clamp((time - carried.at) / CATCH_MS, 0, 1);
      tileFrames.push({
        offset,
        transform: `translate(${(hung.x - tile.x).toFixed(1)}px, ${(hung.y - tile.y).toFixed(1)}px) rotate(${square.toFixed(4)}rad)`,
      });
    }
    const rope = document.createElement('div');
    rope.className = 'scene-actor sky-rope';
    layer.append(rope);
    animate(rope, ropeFrames, start, end - start);
    const copy = tileCopy(cell, tile);
    layer.append(copy);
    animate(copy, tileFrames, start, end - start);
  }
}

export function playHotAirScene(
  layer: HTMLElement,
  plan: HotAirPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  playKnocks(layer, plan.knocks, stage, cells, taken);
  for (const [index, balloon] of plan.balloons.entries()) {
    const { element, frame } = sceneActor('hot-air', balloon.width, balloon.height, hotAirSvg(balloon.paint, index));
    playCarried(layer, balloon, stage.tiles, cells, taken);
    layer.append(element);
    followPath(element, balloon.path, balloon.width, balloon.height);
    flicker(frame, plan.duration);
  }
  for (const [index, bag] of plan.bags.entries()) {
    const scale = scaleOf(stage);
    const size = clamp((stage.tiles[0]?.size ?? 40) * 0.75, 18 * scale, 36 * scale);
    const element = fixedBox('scene-actor', bag.from.x, bag.from.y, size, size * 1.16);
    element.innerHTML = SANDBAG_SVG;
    layer.append(element);
    const dx = bag.to.x - bag.from.x;
    const dy = bag.to.y - bag.from.y;
    const spin = index % 2 === 0 ? 26 : -26;
    animate(
      element,
      [
        { visibility: 'hidden', transform: 'translate(0, 0)', easing: 'cubic-bezier(0.45, 0, 0.9, 0.6)' },
        { visibility: 'visible', transform: 'translate(0, 0)', offset: 0.01, easing: 'cubic-bezier(0.45, 0, 0.9, 0.6)' },
        { visibility: 'visible', transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${spin}deg)`, offset: 0.6 },
        { visibility: 'visible', transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${spin}deg) scale(1.25, 0.75)`, offset: 0.68 },
        { visibility: 'visible', opacity: 1, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${spin}deg)`, offset: 0.8 },
        { visibility: 'visible', opacity: 0, transform: `translate(${dx.toFixed(1)}px, ${(dy + size).toFixed(1)}px) rotate(${spin}deg) scale(0.8)` },
      ],
      bag.at,
      BAG_FALL_MS / 0.6,
    );
  }
  return taken;
}

/** The burner's flame, licking up and down for as long as the balloon flies. */
export function flicker(frame: HTMLElement, duration: number): void {
  const flame = frame.querySelector('.balloon-flame');
  if (!flame) return;
  animate(
    flame,
    [{ scale: '1 0.5' }, { scale: '1 1.5', offset: 0.5 }, { scale: '1 0.5' }],
    0,
    420,
    'ease-in-out',
    Math.ceil(duration / 420),
  );
}

/* --------------------------------------------------------------- biplanes */

export type BiplaneVariant = ShuffleVariant<'biplanes'>;

export interface Plane {
  path: PathPoint[];
  width: number;
  facing: 1 | -1;
  paint: number;
  /** Its side's badge, when it has enemies. */
  badge?: number;
  banner: string;
  /** Smoke from its engine, from this moment on. */
  smokeFrom: number | null;
}

export interface Tracer {
  at: number;
  hitAt: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface BiplanePlan {
  variant: BiplaneVariant;
  duration: number;
  planes: Plane[];
  tracers: Tracer[];
  knocks: SceneKnock[];
  sounds: SoundCue[];
  engines: EngineCue[];
}

export const PLANE_ASPECT = 0.5;

/** Straight across at an even speed, with one loop on the way when `radius` is not 0. */
export function loopPath(
  fromX: number,
  toX: number,
  y: number,
  radius: number,
  loopAt: number,
  enterAt: number,
  exitAt: number,
  wave = 0,
): PathPoint[] {
  const facing = toX > fromX ? 1 : -1;
  const straight = Math.abs(toX - fromX);
  const round = Math.PI * 2 * radius;
  const before = straight * loopAt;
  const total = straight + round;
  const curve = (along: number) => {
    const gone = along * total;
    const bob = Math.sin(along * Math.PI * 2) * wave;
    if (gone <= before || radius === 0) return { x: fromX + facing * gone, y: y + bob };
    if (gone <= before + round) {
      const angle = (gone - before) / radius;
      return {
        x: fromX + facing * (before + Math.sin(angle) * radius),
        y: y + bob - (1 - Math.cos(angle)) * radius,
      };
    }
    return { x: fromX + facing * (gone - round), y: y + bob };
  };
  return samplePath(curve, enterAt, exitAt, radius > 0 ? 44 : 20, facing);
}

export function planBiplaneScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: BiplaneVariant = 'barnstorm',
): BiplanePlan {
  const { table, tiles, view } = stage;
  const width = table.right - table.left;
  const height = table.bottom - table.top;
  const scale = scaleOf(stage);
  const size = clamp(width * 0.34 * scale, 92 * scale, 190 * scale);
  const off = size * 0.7;
  const radius = Math.min(height * 0.17, width * 0.2);
  const taken = new Set<number>();
  const planes: Plane[] = [];
  const tracers: Tracer[] = [];
  const knocks: SceneKnock[] = [];
  const sounds: SoundCue[] = [];
  const firstPaint = Math.floor(random() * PLANE_PAINTS);
  const side = random() < 0.5 ? 1 : -1;
  const ends = (facing: number) =>
    facing === 1 ? ([-off, view.width + off] as const) : ([view.width + off, -off] as const);
  const add = (path: PathPoint[], paint: number, banner = '', smokeFrom: number | null = null) => {
    const facing = (path[path.length - 1]?.x ?? 0) > (path[0]?.x ?? 0) ? 1 : -1;
    planes.push({ path, width: size, facing, paint, banner, smokeFrom });
    return path;
  };
  /** Tiles whipped up by the wind behind a plane as it passes over them. */
  const slipstream = (path: PathPoint[], count: number, reach: number) => {
    const from = path[0]?.at ?? 0;
    const to = path[path.length - 1]?.at ?? 0;
    for (let step = 0; step < count; step += 1) {
      const time = lerp(from, to, (step + 0.5 + random() * 0.4) / count);
      const { x, y } = pathAt(path, time);
      const tile = claimNearest(tiles, taken, x, y + reach * 0.4, reach);
      if (tile >= 0) knocks.push({ tile, at: Math.round(time + 60), fromX: x });
    }
  };

  if (variant === 'dogfight') {
    for (const pass of [0, 1]) {
      const facing = pass === 0 ? side : -side;
      const [fromX, toX] = ends(facing);
      const y = table.top + height * (pass === 0 ? 0.48 : 0.72);
      const enterAt = pass * 2900;
      const fly = (delay: number, paint: number, smokeFrom: number | null) =>
        add(
          loopPath(fromX, toX, y, radius, 0.55, enterAt + delay, enterAt + delay + 2900, height * 0.07),
          paint,
          '',
          smokeFrom,
        );
      // The hunted plane goes first; the second time round it is trailing smoke.
      fly(0, firstPaint, pass === 1 ? enterAt + 1200 : null);
      const hunter = fly(520, firstPaint + 1, null);
      for (let burst = 0; burst < 9; burst += 1) {
        const at = Math.round(enterAt + 900 + burst * 215);
        const { x, y: gunY, turn } = pathAt(hunter, at);
        if (x < table.left || x > table.right) continue;
        const heading = ((turn + (facing === 1 ? 0 : 180)) * Math.PI) / 180;
        const reach = size * (0.9 + random() * 0.8);
        const tile = claimNearest(
          tiles,
          taken,
          x + Math.cos(heading) * reach,
          gunY + Math.sin(heading) * reach + (random() - 0.3) * size * 0.5,
          size * 1.6,
        );
        const spot = tiles[tile];
        if (!spot) continue;
        const nose = { x: x + Math.cos(heading) * size * 0.45, y: gunY + Math.sin(heading) * size * 0.45 };
        tracers.push({ at, hitAt: at + 130, from: nose, to: { x: spot.x, y: spot.y } });
        knocks.push({ tile, at: at + 130, fromX: x });
        if (burst % 2 === 0) sounds.push({ at, sound: 'rattle' });
      }
    }
  } else if (variant === 'banner') {
    // The banner is read from left to right, so the plane that tows it always flies right.
    const tow = add(
      loopPath(-off, view.width + size * 3.1, table.top + height * 0.26, 0, 0, 0, 5600, height * 0.04),
      firstPaint,
      'New puzzle!',
    );
    slipstream(tow, 13, size * 0.8);
    const [fromX, toX] = ends(-1);
    const escort = add(
      loopPath(fromX, toX, table.top + height * 0.82, radius, 0.5, 1300, 4700),
      firstPaint + 1,
    );
    slipstream(escort, 9, size * 0.8);
  } else {
    for (const [index, row] of [0.16, 0.56, 0.36, 0.86].entries()) {
      const [fromX, toX] = ends(index % 2 === 0 ? side : -side);
      const loop = index === 1 ? radius : 0;
      // Slow enough to see the cat at the controls.
      const enterAt = index * 1100;
      const path = add(
        loopPath(fromX, toX, table.top + height * row, loop, 0.45, enterAt, enterAt + (loop ? 4900 : 3900), height * 0.03),
        firstPaint + index,
      );
      slipstream(path, 6, size * 0.75);
    }
  }
  if (variant === 'dogfight') {
    // The hunted plane and its hunter, in turn.
    const badges = sideBadges(random);
    for (const [index, plane] of planes.entries()) plane.badge = badges[index % 2];
  }
  return {
    variant,
    duration: Math.round(endOf(planes.map((plane) => plane.path)) + 100),
    planes,
    tracers,
    knocks,
    sounds: inOrder(sounds),
    engines: planEngines(planes, view.width),
  };
}

/** One plane on its path, propeller turning, towing its banner if it has one. */
export function flyPlane(layer: HTMLElement, plane: Plane): void {
  const height = plane.width * PLANE_ASPECT;
  if (plane.smokeFrom !== null) {
    const end = plane.path[plane.path.length - 1]?.at ?? 0;
    smokeTrail(layer, plane.path, plane.smokeFrom, end, '#6b6763', plane.width * 0.2, 24, 900);
  }
  const { element, frame } = sceneActor('biplane', plane.width, height, biplaneSvg(plane.paint, plane.badge), plane.facing);
  if (plane.banner) {
    const banner = document.createElement('div');
    banner.className = 'sky-banner';
    banner.style.fontSize = `${(plane.width * 0.2).toFixed(1)}px`;
    banner.textContent = plane.banner;
    element.append(banner);
  }
  layer.append(element);
  followPath(element, plane.path, plane.width, height);
  const from = plane.path[0]?.at ?? 0;
  const span = (plane.path[plane.path.length - 1]?.at ?? 0) - from;
  spin(frame.querySelector('.plane-prop'), from, span, '1 0.35', 90);
}

/** A propeller or rotor seen edge on: it flickers between wide and narrow. */
export function spin(
  blade: Element | null,
  from: number,
  span: number,
  narrow: string,
  beat: number,
): void {
  if (!blade) return;
  animate(
    blade,
    [{ scale: '1 1' }, { scale: narrow, offset: 0.5 }, { scale: '1 1' }],
    from,
    beat,
    'linear',
    Math.ceil(span / beat),
  );
}

/** A streak of tracer fire from one point to another. */
export function fireTracer(layer: HTMLElement, tracer: Tracer): void {
  const { from, to } = tracer;
  const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  for (let round = 0; round < 3; round += 1) {
    const streak = fixedBox('scene-actor sky-tracer', from.x, from.y, 16, 3);
    layer.append(streak);
    animate(
      streak,
      [
        { opacity: 0, transform: `rotate(${angle.toFixed(1)}deg)` },
        { opacity: 1, transform: `rotate(${angle.toFixed(1)}deg)`, offset: 0.05 },
        { opacity: 1, transform: `translate(${(to.x - from.x).toFixed(1)}px, ${(to.y - from.y).toFixed(1)}px) rotate(${angle.toFixed(1)}deg)`, offset: 0.98 },
        { opacity: 0, transform: `translate(${(to.x - from.x).toFixed(1)}px, ${(to.y - from.y).toFixed(1)}px) rotate(${angle.toFixed(1)}deg)` },
      ],
      tracer.at + round * 45,
      tracer.hitAt - tracer.at,
    );
  }
}

export function playBiplaneScene(
  layer: HTMLElement,
  plan: BiplanePlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  playKnocks(layer, plan.knocks, stage, cells, taken);
  for (const tracer of plan.tracers) fireTracer(layer, tracer);
  for (const plane of plan.planes) flyPlane(layer, plane);
  return taken;
}

/* ------------------------------------------------------------- helicopters */

export type HelicopterVariant = ShuffleVariant<'helicopters'>;

export interface HelicopterPlan {
  variant: HelicopterVariant;
  duration: number;
  helicopters: Carrier[];
  knocks: SceneKnock[];
  /** Rings of dust blown out under a hovering helicopter. */
  dust: { x: number; y: number; at: number; size: number }[];
  sounds: SoundCue[];
}

export const HELICOPTER_ASPECT = 0.5;

export function planHelicopterScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: HelicopterVariant = 'airlift',
): HelicopterPlan {
  const { tiles, view } = stage;
  const table = stage.board ?? stage.table;
  const width = table.right - table.left;
  const height = table.bottom - table.top;
  const scale = scaleOf(stage);
  const size = clamp(width * 0.36 * scale, 96 * scale, 200 * scale);
  const tall = size * HELICOPTER_ASPECT;
  const off = size * 0.8;
  const taken = new Set<number>();
  const helicopters: Carrier[] = [];
  const knocks: SceneKnock[] = [];
  const dust: HelicopterPlan['dust'] = [];
  const sounds: SoundCue[] = [];
  const firstPaint = Math.floor(random() * 4);
  const side = random() < 0.5 ? 1 : -1;
  const wash = variant === 'downwash';
  // Two big helicopters fill a board of big squares (sceneScale) as three do a Large one.
  const spots = wash || scale > 1.4 ? [0.3, 0.7] : [0.26, 0.74, 0.5];

  for (const [index, spot] of spots.entries()) {
    const facing = (index % 2 === 0 ? side : -side) as 1 | -1;
    const enterAt = index * (wash ? 1500 : 800);
    const fromX = facing === 1 ? -off : view.width + off;
    const toX = facing === 1 ? view.width + off : -off;
    const x = table.left + width * (facing === 1 ? spot : 1 - spot);
    const hoverY = table.top + height * (wash ? 0.3 + index * 0.3 : 0.12 + index * 0.16);
    const arrive = enterAt + 1000;
    const leave = arrive + (wash ? 2100 : 1500);
    const exitAt = leave + 1700;
    const carries: CarriedTile[] = [];
    const path: PathPoint[] = [
      { at: enterAt, x: fromX, y: hoverY - tall, turn: facing * 14 },
      { at: lerp(enterAt, arrive, 0.6), x: lerp(fromX, x, 0.75), y: hoverY - tall * 0.2, turn: facing * 8 },
      { at: arrive, x, y: hoverY, turn: -facing * 5 },
    ];
    const bobs = 4;
    for (let bob = 1; bob <= bobs; bob += 1) {
      path.push({
        at: lerp(arrive, leave, bob / bobs),
        x: x + (bob === bobs ? 0 : (bob % 2 === 0 ? 1 : -1) * size * 0.04),
        y: hoverY + (bob % 2 === 0 ? 0 : tall * 0.08),
        turn: 0,
      });
    }
    path.push(
      { at: lerp(leave, exitAt, 0.45), x: lerp(x, toX, 0.22), y: hoverY - tall * 0.8, turn: facing * 12 },
      { at: exitAt, x: toX, y: -tall * 3.4, turn: facing * 14 },
    );
    if (wash) {
      for (let ring = 0; ring < 5; ring += 1) {
        dust.push({ x, y: hoverY + tall * 1.2, at: arrive + ring * 380, size: size * 1.5 });
      }
      for (let gust = 0; gust < 14; gust += 1) {
        const angle = random() * Math.PI * 2;
        const reach = Math.sqrt(random()) * size * 0.9;
        const tile = claimNearest(
          tiles,
          taken,
          x + Math.cos(angle) * reach,
          hoverY + tall * 1.2 + Math.sin(angle) * reach * 0.7,
          size,
        );
        if (tile >= 0) knocks.push({ tile, at: Math.round(arrive + 100 + gust * 120), fromX: x });
      }
      sounds.push({ at: arrive, sound: 'gust' }, { at: arrive + 1000, sound: 'gust' });
    } else {
      // The winch lets down a rope for each tile under the belly and takes them away together.
      const under = tiles
        .map((tile, tileIndex) => ({ tile, tileIndex }))
        .filter(
          ({ tile, tileIndex }) =>
            !taken.has(tileIndex) &&
            Math.abs(tile.x - x) < size * 0.6 &&
            tile.y > hoverY + tall * 0.9,
        );
      while (carries.length < 4 && under.length > 0) {
        const [pick] = under.splice(Math.floor(random() * Math.min(under.length, 16)), 1);
        if (!pick) break;
        taken.add(pick.tileIndex);
        const order = carries.length;
        carries.push({
          tile: pick.tileIndex,
          at: Math.round(arrive + 380 + order * 260),
          below: tall / 2 + pick.tile.size * (0.75 + order * 1.1),
        });
        sounds.push({ at: arrive + 380 + order * 260, sound: 'servo' });
      }
    }
    helicopters.push({ path, width: size, height: tall, facing, paint: firstPaint + index, carries });
    for (let time = enterAt; time < exitAt - 500; time += 900) sounds.push({ at: time, sound: 'rotor' });
  }
  return {
    variant,
    duration: Math.round(endOf(helicopters.map((each) => each.path)) + 100),
    helicopters,
    knocks,
    dust,
    sounds: inOrder(sounds),
  };
}

/** A helicopter on its path, rotors turning. Returns its frame. */
export function flyHelicopter(
  layer: HTMLElement,
  helicopter: Omit<Carrier, 'carries'>,
): HTMLElement {
  const { element, frame } = sceneActor(
    'helicopter',
    helicopter.width,
    helicopter.height,
    helicopterSvg(helicopter.paint, helicopter.badge),
    helicopter.facing,
  );
  layer.append(element);
  followPath(element, helicopter.path, helicopter.width, helicopter.height);
  const from = helicopter.path[0]?.at ?? 0;
  const span = (helicopter.path[helicopter.path.length - 1]?.at ?? 0) - from;
  spin(frame.querySelector('.heli-rotor'), from, span, '0.25 1', 130);
  spin(frame.querySelector('.heli-tail-rotor'), from, span, '1 0.3', 80);
  return frame;
}

export function playHelicopterScene(
  layer: HTMLElement,
  plan: HelicopterPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const ring of plan.dust) {
    const element = fixedBox('scene-actor sky-dust', ring.x, ring.y, ring.size, ring.size * 0.6);
    layer.append(element);
    animate(
      element,
      [
        { opacity: 0, transform: 'scale(0.2)' },
        { opacity: 0.8, transform: 'scale(0.6)', offset: 0.3 },
        { opacity: 0, transform: 'scale(1.5)' },
      ],
      ring.at,
      1000,
      'ease-out',
    );
  }
  playKnocks(layer, plan.knocks, stage, cells, taken);
  for (const helicopter of plan.helicopters) {
    playCarried(layer, helicopter, stage.tiles, cells, taken);
    flyHelicopter(layer, helicopter);
  }
  return taken;
}
