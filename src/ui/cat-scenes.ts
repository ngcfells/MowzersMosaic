/**
 * Cat scenes for the new puzzle, and the mice who laugh at a game left unfinished.
 *
 * - Robot vacuums: cats ride robot vacuums round the board, looking unimpressed, and the
 *   vacuums suck up every tile they roll over. One vacuum, two, or two that bump into each
 *   other in the middle so the cats leap across and swap rides.
 * - Cats on the board: a cat strolls onto the board, sits down, looks right at you, and
 *   knocks the tiles beside it off the edge, one at a time. Then it moves on and does it again.
 *   One cat, two from opposite sides, or a cat with a kitten that copies everything it does
 *   and mews softly each time it sits down.
 * - Snickering mice: only when a game is abandoned for a new one, now and then. Clues swing
 *   open like little doors, and mice pop out and laugh at you before ducking back in.
 *
 * The planners are pure (stage and random source in, timings out) so they can be tested.
 */
import type { EngineCue, SoundCue, VoiceCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import { claimNearest } from './flight';
import { CAT_FACES, catSideSvg, catSitSvg, robotVacuumSvg, snickerMouseSvg, withoutGreat } from './pets';
import { scaleOf, animate, fixedBox, heldFrames, knockTile, suckTile, tileCopy, type SceneStage, type SceneTile } from './scenes';
import { planVacuums } from './vacuum-motor';
import type { ShuffleVariant } from './variants';

type Random = () => number;
interface TimedPoint {
  at: number;
  x: number;
  y: number;
}

/** Where something moving along timed points is at a moment (straight lines between them). */
export function pointAt(path: readonly TimedPoint[], time: number): { x: number; y: number } {
  const first = path[0];
  if (!first) return { x: 0, y: 0 };
  if (time <= first.at) return { x: first.x, y: first.y };
  for (let index = 1; index < path.length; index += 1) {
    const next = path[index]!;
    const last = path[index - 1]!;
    if (time <= next.at) {
      const along = next.at === last.at ? 1 : (time - last.at) / (next.at - last.at);
      return { x: lerp(last.x, next.x, along), y: lerp(last.y, next.y, along) };
    }
  }
  const end = path[path.length - 1]!;
  return { x: end.x, y: end.y };
}

/* ------------------------------------------------------------ robot vacuums */

export type RoombaVariant = ShuffleVariant<'roomba'>;
export const ROOMBA_MS = 5600;
const VACUUM_ASPECT = 34 / 100;
const SIT_ASPECT = 64 / 50;

export interface Vacuum {
  width: number;
  tint: number;
  /** The middle of its underside, over time. */
  path: TimedPoint[];
}

export interface VacuumRider {
  paint: number;
  /** Which vacuum it rides from each moment on; between rides it leaps across. */
  rides: { from: number; vacuum: number }[];
}

export interface RoombaPlan {
  variant: RoombaVariant;
  duration: number;
  vacuums: Vacuum[];
  riders: VacuumRider[];
  /** Tiles sucked up, and when, and by which vacuum. */
  sucked: { tile: number; at: number; vacuum: number }[];
  /** When two vacuums bump, or null. */
  bumpAt: number | null;
  sounds: SoundCue[];
  voices: VoiceCue[];
  /** The motors, one for each vacuum. */
  engines: EngineCue[];
}

const LEAP_MS = 420;

export function planRoombaScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: RoombaVariant = 'solo',
): RoombaPlan {
  const box = stage.board ?? stage.table;
  const boardWidth = box.right - box.left;
  const boardHeight = box.bottom - box.top;
  const scale = scaleOf(stage);
  const short = Math.min(boardWidth, boardHeight);
  const width = Math.min(short * 0.45, clamp(short * 0.3 * scale, 70 * scale, 150 * scale));
  const height = width * VACUUM_ASPECT;
  const inset = { left: box.left + width * 0.45, right: box.right - width * 0.45, top: box.top + width * 0.5, bottom: box.bottom - height * 0.4 };
  const along = (share: number) => lerp(inset.left, inset.right, share);
  const down = (share: number) => lerp(inset.top, inset.bottom, share);
  const offLeft = -width;
  const offRight = stage.view.width + width;

  /** Timed points at an even speed through the given places, from `start` to `end`. */
  const timed = (places: { x: number; y: number }[], start: number, end: number): TimedPoint[] => {
    const lengths = places.map((place, index) =>
      index === 0 ? 0 : Math.hypot(place.x - places[index - 1]!.x, place.y - places[index - 1]!.y),
    );
    const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
    let gone = 0;
    return places.map((place, index) => {
      gone += lengths[index]!;
      return { at: Math.round(start + (gone / total) * (end - start)), x: place.x, y: place.y };
    });
  };

  /** In from one side, bouncing off the edges of the board a few times, out the other side. */
  const bouncing = (fromLeft: boolean, lane: number): { x: number; y: number }[] => {
    const places = [{ x: fromLeft ? offLeft : offRight, y: down(lane) }];
    const edges = fromLeft ? [0.95, 0.08, 0.85, 0.3] : [0.05, 0.92, 0.15, 0.7];
    for (const [index, share] of edges.entries()) {
      const high = index % 2 === 0;
      places.push({ x: along(share), y: down(high ? random() * 0.25 : 0.75 + random() * 0.25) });
    }
    places.push({ x: fromLeft ? offRight : offLeft, y: down(0.4 + random() * 0.3) });
    return places;
  };

  const firstPaint = Math.floor(random() * CAT_FACES.length);
  const vacuums: Vacuum[] = [];
  const riders: VacuumRider[] = [];
  let bumpAt: number | null = null;
  const sounds: SoundCue[] = [];
  const voices: VoiceCue[] = [];

  if (variant === 'swap') {
    // They meet in the middle, bump, and back off; the cats leap across and swap rides.
    bumpAt = 2300;
    const middle = { x: (inset.left + inset.right) / 2, y: down(0.5) };
    for (const [index, fromLeft] of [true, false].entries()) {
      const side = fromLeft ? -1 : 1;
      const meet = { x: middle.x + side * width * 0.5, y: middle.y };
      const before = timed([{ x: fromLeft ? offLeft : offRight, y: down(index === 0 ? 0.3 : 0.7) }, { x: along(fromLeft ? 0.2 : 0.8), y: down(index === 0 ? 0.15 : 0.85) }, meet], 0, bumpAt);
      const after = timed(
        [meet, { x: meet.x + side * width * 0.4, y: meet.y }, { x: along(fromLeft ? 0.1 : 0.9), y: down(index === 0 ? 0.9 : 0.1) }, { x: fromLeft ? offLeft : offRight, y: down(0.5) }],
        bumpAt + 120,
        ROOMBA_MS - 100,
      );
      vacuums.push({ width, tint: index * 2, path: [...before, ...after] });
      riders.push({ paint: firstPaint + index * 3, rides: [{ from: 0, vacuum: index }, { from: bumpAt + 260, vacuum: 1 - index }] });
    }
    sounds.push({ at: bumpAt, sound: 'thud' }, { at: bumpAt + 260, sound: 'swish' });
    voices.push({ at: bumpAt + 40, voice: 'cat', rate: 1.15, level: 0.55 });
  } else {
    const count = variant === 'pair' ? 2 : 1;
    const fromLeft = random() < 0.5;
    for (let index = 0; index < count; index += 1) {
      const left = index === 0 ? fromLeft : !fromLeft;
      const start = index * 500;
      vacuums.push({ width, tint: index * 2 + (random() < 0.5 ? 1 : 0), path: timed(bouncing(left, index === 0 ? 0.3 : 0.7), start, ROOMBA_MS - 100) });
      riders.push({ paint: firstPaint + index * 3, rides: [{ from: 0, vacuum: index }] });
    }
  }

  // Each vacuum sucks up the tiles it passes over.
  const taken = new Set<number>();
  const sucked: RoombaPlan['sucked'] = [];
  for (let at = 0; at <= ROOMBA_MS; at += 40) {
    for (const [index, vacuum] of vacuums.entries()) {
      const spot = pointAt(vacuum.path, at);
      for (;;) {
        const tile = claimNearest(stage.tiles, taken, spot.x, spot.y - height * 0.3, width * 0.42);
        if (tile < 0) break;
        sucked.push({ tile, at, vacuum: index });
      }
    }
  }
  for (const at of vacuums.flatMap((vacuum) => vacuum.path.slice(1, -1).map((point) => point.at))) {
    sounds.push({ at, sound: 'clank' });
  }
  return {
    variant,
    duration: ROOMBA_MS,
    vacuums,
    riders,
    sucked,
    bumpAt,
    sounds: sounds.sort((a, b) => a.at - b.at),
    voices,
    engines: planVacuums(vacuums.map(({ path }) => path), stage.view.width, bumpAt === null ? [] : [bumpAt]),
  };
}

/** Which vacuum a rider is on at a moment, and how far into a leap between two it is. */
function riderAt(plan: RoombaPlan, rider: VacuumRider, time: number): { x: number; y: number } {
  const vacuumTop = (index: number, at: number) => {
    const vacuum = plan.vacuums[index]!;
    const spot = pointAt(vacuum.path, at);
    return { x: spot.x, y: spot.y - vacuum.width * VACUUM_ASPECT * 0.78 };
  };
  let ride = rider.rides[0]!;
  for (const next of rider.rides) if (time >= next.from) ride = next;
  const index = rider.rides.indexOf(ride);
  const previous = rider.rides[index - 1];
  if (previous && time < ride.from + LEAP_MS) {
    const along = (time - ride.from) / LEAP_MS;
    const from = vacuumTop(previous.vacuum, ride.from);
    const to = vacuumTop(ride.vacuum, ride.from + LEAP_MS);
    const high = plan.vacuums[0]!.width * 0.7;
    return { x: lerp(from.x, to.x, along), y: lerp(from.y, to.y, along) - Math.sin(along * Math.PI) * high };
  }
  return vacuumTop(ride.vacuum, time);
}

export function playRoombaScene(
  layer: HTMLElement,
  plan: RoombaPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const suck of plan.sucked) {
    const tile = stage.tiles[suck.tile];
    const cell = cells[suck.tile];
    const vacuum = plan.vacuums[suck.vacuum];
    if (!tile || !cell || !vacuum) continue;
    taken.add(cell);
    const to = pointAt(vacuum.path, suck.at + 140);
    suckTile(layer, cell, tile, { x: to.x, y: to.y - vacuum.width * VACUUM_ASPECT * 0.3 }, suck.at);
  }
  const start = 0;
  const span = plan.duration;
  for (const vacuum of plan.vacuums) {
    const height = vacuum.width * VACUUM_ASPECT;
    const element = fixedBox('scene-actor cat-vacuum', 0, 0, vacuum.width, height);
    element.innerHTML = robotVacuumSvg(vacuum.tint);
    layer.append(element);
    animate(
      element,
      heldFrames(
        vacuum.path.map((point) => ({
          offset: clamp((point.at - start) / span, 0, 1),
          transform: `translate(${point.x.toFixed(1)}px, ${(point.y - height / 2).toFixed(1)}px)`,
        })),
      ),
      start,
      span,
    );
  }
  for (const rider of plan.riders) {
    const width = (plan.vacuums[0]?.width ?? 100) * 0.5;
    const height = width * SIT_ASPECT;
    const element = fixedBox('scene-actor cat-rider', 0, 0, width, height);
    element.innerHTML = catSitSvg(rider.paint);
    layer.append(element);
    const frames: Keyframe[] = [];
    for (let at = 0; at <= span; at += 40) {
      const spot = riderAt(plan, rider, at);
      frames.push({ offset: at / span, transform: `translate(${spot.x.toFixed(1)}px, ${(spot.y - height / 2).toFixed(1)}px)` });
    }
    animate(element, frames, 0, span);
  }
  return taken;
}

/* ------------------------------------------------------------ cats on the board */

export type PerchVariant = ShuffleVariant<'perch'>;
export const PERCH_MS = 6000;

export interface PerchStep {
  at: number;
  x: number;
  y: number;
  /** Sitting (looking at us, swatting) or walking. */
  sitting: boolean;
  /** Which way it faces or swats: 1 is to the right. */
  facing: 1 | -1;
}

export interface Percher {
  paint: number;
  /** Width of the walking cat; the sitting one is a little narrower. */
  size: number;
  steps: PerchStep[];
  /** Tiles it knocks off, when, and which way. */
  swats: { at: number; tile: number; side: 1 | -1 }[];
}

export interface PerchPlan {
  variant: PerchVariant;
  duration: number;
  cats: Percher[];
  sounds: SoundCue[];
  voices: VoiceCue[];
}

export function planPerchScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: PerchVariant = 'one',
): PerchPlan {
  const box = stage.board ?? stage.table;
  const boardWidth = box.right - box.left;
  const boardHeight = box.bottom - box.top;
  const scale = scaleOf(stage);
  const short = Math.min(boardWidth, boardHeight);
  const size = Math.min(short * 0.5, clamp(short * 0.34 * scale, 70 * scale, 160 * scale));
  const taken = new Set<number>();
  const firstPaint = Math.floor(random() * CAT_FACES.length);
  const cats: Percher[] = [];
  const sounds: SoundCue[] = [];
  const voices: VoiceCue[] = [];

  /** One cat's walk in, two sits with three swats each, and walk off. */
  const stroll = (fromLeft: boolean, row: number, scale: number, delay: number, paint: number, beside = 0): Percher => {
    const dir: 1 | -1 = fromLeft ? 1 : -1;
    const across = (share: number) => (fromLeft ? lerp(box.left, box.right, share) : lerp(box.right, box.left, share));
    const y = lerp(box.top + size * 0.9, box.bottom - size * 0.1, row);
    const catSize = size * scale;
    const spots = [across(0.3) - dir * beside, across(0.68) - dir * beside];
    const off = fromLeft ? -catSize : stage.view.width + catSize;
    const away = fromLeft ? stage.view.width + catSize : -catSize;
    const steps: PerchStep[] = [{ at: delay, x: off, y, sitting: false, facing: dir }];
    const swats: Percher['swats'] = [];
    const sits = [
      { arrive: 900, leave: 2600 },
      { arrive: 3300, leave: 5000 },
    ];
    for (const [index, sit] of sits.entries()) {
      const x = spots[index]!;
      const side: 1 | -1 = index === 0 ? (-dir as 1 | -1) : dir;
      steps.push({ at: delay + sit.arrive, x, y, sitting: false, facing: dir });
      steps.push({ at: delay + sit.arrive + 1, x, y, sitting: true, facing: side });
      steps.push({ at: delay + sit.leave - 1, x, y, sitting: true, facing: side });
      steps.push({ at: delay + sit.leave, x, y, sitting: false, facing: dir });
      for (let swat = 0; swat < 3; swat += 1) {
        const at = delay + sit.arrive + 400 + swat * 430;
        const reachX = x + side * catSize * (0.45 + swat * 0.18);
        const tile = claimNearest(stage.tiles, taken, reachX, y - catSize * 0.25 - swat * catSize * 0.12, catSize * 0.7);
        if (tile >= 0) swats.push({ at, tile, side });
        sounds.push({ at, sound: 'swish' });
      }
    }
    steps.push({ at: Math.min(PERCH_MS - 100, delay + 5900), x: away, y, sitting: false, facing: dir });
    return { paint, size: catSize, steps, swats };
  };

  const fromLeft = random() < 0.5;
  const row = 0.55 + random() * 0.25;
  cats.push(stroll(fromLeft, row, 1, 0, firstPaint));
  if (variant === 'two') cats.push(stroll(!fromLeft, 0.15 + random() * 0.2, 1, 250, firstPaint + 3));
  // The kitten trails a step behind on the same row, copying everything.
  if (variant === 'kitten') cats.push(stroll(fromLeft, row, 0.55, 220, firstPaint, size * 0.85));
  voices.push({ at: 1100, voice: 'purr', rate: 1, level: 0.6 });
  // The kitten mews each time it sits down beside its mother: a small voice, higher the second time.
  if (variant === 'kitten') voices.push({ at: 1300, voice: 'kitten', rate: 1, level: 0.45 }, { at: 3700, voice: 'kitten', rate: 1.06, level: 0.4 });
  return { variant, duration: PERCH_MS, cats, sounds: sounds.sort((a, b) => a.at - b.at), voices };
}

export function playPerchScene(
  layer: HTMLElement,
  plan: PerchPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  const span = plan.duration;
  // A kitten has the coat of its mother.
  if (new Set(plan.cats.map(({ paint }) => paint)).size < plan.cats.length) withoutGreat();
  for (const cat of plan.cats) {
    for (const swat of cat.swats) {
      const tile = stage.tiles[swat.tile];
      const cell = cells[swat.tile];
      if (!tile || !cell) continue;
      taken.add(cell);
      knockTile(layer, cell, tile, tile.x - swat.side * tile.size, swat.at, stage.table.bottom, swat.tile);
    }
    const walkHeight = cat.size * 0.6;
    const sitWidth = cat.size * 0.5;
    const sitHeight = sitWidth * SIT_ASPECT;
    const walker = fixedBox('scene-actor perch-cat', 0, 0, cat.size, walkHeight);
    walker.innerHTML = catSideSvg(cat.paint);
    const sitter = fixedBox('scene-actor perch-cat', 0, 0, sitWidth, sitHeight);
    sitter.innerHTML = catSitSvg(cat.paint);
    layer.append(walker, sitter);
    const at = (time: number) => clamp(time / span, 0, 1);
    animate(
      walker,
      heldFrames(
        cat.steps.map((step) => ({
          offset: at(step.at),
          transform: `translate(${step.x.toFixed(1)}px, ${(step.y - walkHeight / 2).toFixed(1)}px) scaleX(${step.facing})`,
          opacity: step.sitting ? 0 : 1,
        })),
      ),
      0,
      span,
    );
    animate(
      sitter,
      heldFrames(
        cat.steps.map((step) => ({
          offset: at(step.at),
          transform: `translate(${step.x.toFixed(1)}px, ${(step.y - sitHeight / 2).toFixed(1)}px) scaleX(${step.facing})`,
          opacity: step.sitting ? 1 : 0,
        })),
      ),
      0,
      span,
    );
    // Walking legs swing back and forth, slowing at each end, the diagonal pairs together:
    // the far hind leg (the first) with the near front one (the last), then the other two.
    const stride = 440;
    for (const [index, leg] of [...walker.querySelectorAll('.pet-leg')].entries()) {
      const swing = index === 0 || index === 3 ? 24 : -24;
      const frames = [-swing, swing, -swing].map((turn) => ({ rotate: `${turn}deg`, easing: 'ease-in-out' }));
      animate(leg, frames, 0, stride, 'linear', Math.ceil(span / stride));
    }
    // The paw swats out to the side at each knock.
    const paw = sitter.querySelector('.pet-paw');
    if (paw) {
      const frames: Keyframe[] = [{ offset: 0, rotate: '0deg' }];
      for (const swat of cat.swats) {
        frames.push({ offset: at(swat.at - 160), rotate: '0deg' });
        frames.push({ offset: at(swat.at - 40), rotate: '-70deg' });
        frames.push({ offset: at(swat.at + 30), rotate: '-95deg' });
        frames.push({ offset: at(swat.at + 200), rotate: '0deg' });
      }
      frames.push({ offset: 1, rotate: '0deg' });
      frames.sort((a, b) => Number(a.offset) - Number(b.offset));
      animate(paw, frames, 0, span);
    }
  }
  return taken;
}

/* ------------------------------------------------------------ snickering mice */

export const SNICKER_MS = 4000;
/** How often an abandoned game gets the mice instead of the usual animation. */
export const SNICKER_CHANCE = 0.25;

export interface SnickerMouse {
  tile: number;
  /** The door swings open, the mouse laughs, and it all shuts again. */
  openAt: number;
  closeAt: number;
  tint: number;
}

export interface SnickerPlan {
  duration: number;
  mice: SnickerMouse[];
  sounds: SoundCue[];
  voices: VoiceCue[];
}

/** `clues` are the tiles (indexes into the stage) that show a clue number. */
export function planSnickerScene(stage: SceneStage, clues: readonly number[], random: Random = Math.random): SnickerPlan {
  const pool = clues.filter((index) => stage.tiles[index]);
  const want = clamp(Math.round(pool.length * 0.2), Math.min(4, pool.length), 9);
  // Spread out: each pick is the clue farthest from those already picked, with a little luck.
  const picked: number[] = [];
  while (picked.length < want && pool.length > 0) {
    let best = -1;
    let bestScore = -Infinity;
    for (const index of pool) {
      if (picked.includes(index)) continue;
      const tile = stage.tiles[index]!;
      const near = Math.min(
        Infinity,
        ...picked.map((other) => Math.hypot(tile.x - stage.tiles[other]!.x, tile.y - stage.tiles[other]!.y)),
      );
      const score = (Number.isFinite(near) ? near : 0) + random() * (tile.size * 2);
      if (score > bestScore) {
        best = index;
        bestScore = score;
      }
    }
    if (best < 0) break;
    picked.push(best);
  }
  const mice = picked.map((tile, order): SnickerMouse => {
    const openAt = 250 + order * 260 + Math.round(random() * 120);
    return { tile, openAt, closeAt: openAt + 2100, tint: Math.floor(random() * 4) };
  });
  const sounds: SoundCue[] = mice.map((mouse) => ({ at: mouse.openAt, sound: 'squeak' }));
  // Not every mouse laughs out loud: a few snickers overlap into a chorus.
  const voices: VoiceCue[] = mice
    .filter((_, order) => order % 2 === 0)
    .map((mouse) => ({ at: mouse.openAt + 260, voice: 'snicker' as const, rate: 0.9 + random() * 0.35, level: 0.6 }));
  const last = Math.max(0, ...mice.map((mouse) => mouse.closeAt));
  return { duration: Math.max(SNICKER_MS, last + 450), mice, sounds, voices };
}

export function playSnickerScene(
  layer: HTMLElement,
  plan: SnickerPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const mouse of plan.mice) {
    const tile: SceneTile | undefined = stage.tiles[mouse.tile];
    const cell = cells[mouse.tile];
    if (!tile || !cell) continue;
    taken.add(cell);
    const open = mouse.closeAt - mouse.openAt;
    const hole = fixedBox('scene-actor snicker-hole', tile.x, tile.y, tile.size, tile.size);
    const size = tile.size * 1.15;
    const critter = fixedBox('scene-actor snicker-mouse', tile.x, tile.y + tile.size * 0.5 - size / 2, size, size);
    critter.innerHTML = snickerMouseSvg(mouse.tint);
    const door = tileCopy(cell, tile);
    door.classList.add('snicker-door');
    layer.append(hole, critter, door);
    const shut = 'perspective(260px) rotateY(0deg)';
    const wide = 'perspective(260px) rotateY(-112deg)';
    animate(
      door,
      [
        { transform: shut },
        { transform: wide, offset: 0.1, easing: 'ease-in-out' },
        { transform: wide, offset: 0.86, easing: 'ease-in' },
        { transform: shut },
      ],
      mouse.openAt,
      open,
    );
    animate(hole, [{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 1, offset: 0.96 }, { opacity: 0 }], mouse.openAt, open);
    // Up it pops, shakes with laughter, and ducks back down before the door shuts.
    const laugh: Keyframe[] = [{ offset: 0, opacity: 0, transform: 'translateY(55%) scale(0.6) rotate(0deg)' }];
    laugh.push({ offset: 0.12, opacity: 1, transform: 'translateY(-6%) scale(1) rotate(0deg)' });
    for (let shake = 0; shake < 8; shake += 1) {
      const offset = 0.16 + shake * 0.075;
      laugh.push({ offset, opacity: 1, transform: `translateY(${shake % 2 === 0 ? -9 : -2}%) scale(1) rotate(${shake % 2 === 0 ? -6 : 6}deg)` });
    }
    laugh.push({ offset: 0.8, opacity: 1, transform: 'translateY(-4%) scale(1) rotate(0deg)' });
    laugh.push({ offset: 0.9, opacity: 0, transform: 'translateY(55%) scale(0.6) rotate(0deg)' });
    laugh.push({ offset: 1, opacity: 0, transform: 'translateY(55%) scale(0.6) rotate(0deg)' });
    animate(critter, laugh, mouse.openAt, open, 'ease-in-out');
  }
  return taken;
}
