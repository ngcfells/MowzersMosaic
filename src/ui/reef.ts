/**
 * Under the sea: the board sinks to the sea floor, with light falling from the surface,
 * seaweed and coral growing along the bottom, fish swimming by and bubbles rising, and
 * three sea folk come by.
 *
 * - The grumpy crab: a scowling crab with seaweed and barnacles on its shell.
 * - The pearl crab: a scowling crab crowned with coral and hung with pearls.
 * - The snail cat: a tabby cat with a coral-grown snail shell, who waves.
 *
 * Every animation comes with each of them alone, each pair, and all three together:
 * for a new puzzle (the tiles they pass float up and away) and for a win (they come
 * out to cheer while bubbles, fish and beams of light do the sparkling). For the
 * holidays they wear Santa hats: they pull a load of presents over the board, put a
 * starfish on top of a rock of Christmas tree worms (`worm-rock.ts`), or sing carols.
 *
 * Planners are pure (stage and random source in, timings out) so they can be tested.
 */
import type { SceneSound, SoundCue, VoiceCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import { pointAt } from './cat-scenes';
import { claimNearest } from './flight';
import { scaleOf, animate, fixedBox, heldFrames, tileCopy, whenSheetOpens, type SceneStage } from './scenes';
import type { Box, Size } from './sweep';
import type { ShuffleVariant, WinVariant } from './variants';
import { ROCK, buildStarfish, buildWormRock, planWormRock, starFlight } from './worm-rock';

type Random = () => number;
interface TimedPoint {
  at: number;
  x: number;
  y: number;
}

export type SeaFolk = 'grumpy' | 'pearl' | 'snail';
export type ReefVariant = ShuffleVariant<'reef'>;
export type ReefWinVariant = WinVariant<'reef'>;
export type ReefHolidayWin = 'reef-tree' | 'reef-carols';

export const REEF_MS = 6400;
export const REEF_WIN_MS = 7000;
/** The worm rock runs a second longer: the worms unfurl, duck twice and bloom. */
export const REEF_TREE_MS = 8000;
export const REEF_SLEIGH_MS = 6400;

/** The pictures, and where on each a Santa hat sits (its brim's middle, as shares). */
export const SEA_FOLK: Record<
  SeaFolk,
  { src: string; aspect: number; width: number; looks: 1 | -1; hat: { x: number; y: number; size: number; tilt: number } }
> = {
  grumpy: { src: 'sprites/grumpy-crab.webp', aspect: 420 / 411, width: 1, looks: 1, hat: { x: 0.56, y: 0.16, size: 0.36, tilt: 10 } },
  pearl: { src: 'sprites/pearl-crab.webp', aspect: 420 / 383, width: 0.95, looks: -1, hat: { x: 0.5, y: 0.2, size: 0.4, tilt: -8 } },
  snail: { src: 'sprites/snail-cat.webp', aspect: 364 / 420, width: 1.4, looks: 1, hat: { x: 0.735, y: 0.24, size: 0.26, tilt: 12 } },
};

/** Which sea folk come by in each variant. */
export const REEF_CAST: Record<ReefVariant, readonly SeaFolk[]> = {
  crab: ['grumpy'],
  pearl: ['pearl'],
  snail: ['snail'],
  crabs: ['grumpy', 'pearl'],
  'crab-snail': ['grumpy', 'snail'],
  'pearl-snail': ['pearl', 'snail'],
  'all-three': ['grumpy', 'pearl', 'snail'],
};

export interface SeaActor {
  folk: SeaFolk;
  width: number;
  /** The middle of its underside, over time. */
  path: TimedPoint[];
  /** Which way it faces, 1 for right, whichever way its picture looks (`SEA_FOLK.looks`). */
  facing: 1 | -1;
  /** The actor it rides on, if it rides. */
  ridesOn: number | null;
  hat: boolean;
}

export interface ReefPlan {
  variant: string;
  duration: number;
  actors: SeaActor[];
  /** Tiles that float up and away, and when. */
  floats: { tile: number; at: number; drift: number }[];
  /** Pearls the pearl crab flings out, from where, which way, and when. */
  pearls: { x: number; y: number; dx: number; dy: number; at: number }[];
  /** Presents that fall off the snail cat's shell (the holiday version). */
  presents: { x: number; y: number; toX: number; toY: number; at: number; color: number }[];
  /** A crab snapping its claws. */
  snaps: { actor: number; at: number }[];
  snow: boolean;
  /** A pile of presents riding on the snail cat's shell, over time, and its width. */
  load: { path: TimedPoint[]; width: number } | null;
  sounds: SoundCue[];
  voices: VoiceCue[];
}

interface Stop {
  x: number;
  y: number;
  pause?: number;
}

/** Timed points at an even pace through the stops, with a wait at each that asks for one. */
export function walk(stops: readonly Stop[], start: number, end: number): TimedPoint[] {
  const dwell = stops.reduce((sum, stop) => sum + (stop.pause ?? 0), 0);
  const lengths = stops.map((stop, index) =>
    index === 0 ? 0 : Math.hypot(stop.x - stops[index - 1]!.x, stop.y - stops[index - 1]!.y),
  );
  const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
  const moving = Math.max(1, end - start - dwell);
  const path: TimedPoint[] = [];
  let at = start;
  for (const [index, stop] of stops.entries()) {
    at += (lengths[index]! / total) * moving;
    path.push({ at: Math.round(at), x: stop.x, y: stop.y });
    if (stop.pause) {
      at += stop.pause;
      path.push({ at: Math.round(at), x: stop.x, y: stop.y });
    }
  }
  return path;
}

function heightOf(actor: { folk: SeaFolk; width: number }): number {
  return actor.width * SEA_FOLK[actor.folk].aspect;
}

/** How long the snail cat takes to turn round. */
const TURN_MS = 260;

export interface Turn {
  /** The middle of the turn. */
  at: number;
  way: 1 | -1;
}

/**
 * Where the snail cat turns round: whenever it goes back the way it came (owner, 2026-12-23). A sway in place is no turn. The
 * crabs have none: they go sideways, as crabs do.
 */
export function turnsOf({ folk, path, width, facing }: Pick<SeaActor, 'folk' | 'path' | 'width' | 'facing'>): Turn[] {
  const turns: Turn[] = [];
  if (folk !== 'snail') return turns;
  let way = facing;
  for (let index = 1; index < path.length; index += 1) {
    const from = path[index - 1]!;
    const dx = path[index]!.x - from.x;
    if (Math.abs(dx) < width * 0.2 || Math.sign(dx) === way) continue;
    way = Math.sign(dx) as 1 | -1;
    turns.push({ at: from.at, way });
  }
  return turns;
}

/** Which way it faces at a moment, 1 for right; in between while it turns. */
export function facingAt(turns: readonly Turn[], facing: 1 | -1, time: number): number {
  let now: number = facing;
  for (const { at, way } of turns) {
    const share = clamp((time - (at - TURN_MS / 2)) / TURN_MS, 0, 1);
    now = lerp(now, way, share * share * (3 - 2 * share));
  }
  return now;
}

/** A rider sits on the snail cat's shell: its path follows the snail's, sampled. */
function ridingPath(carrier: SeaActor, duration: number): TimedPoint[] {
  const path: TimedPoint[] = [];
  const height = heightOf(carrier);
  const turns = turnsOf(carrier);
  for (let at = 0; at <= duration; at += 80) {
    const spot = pointAt(carrier.path, at);
    path.push({ at, x: spot.x + (0.3 - 0.5) * carrier.width * facingAt(turns, carrier.facing, at), y: spot.y - height * 0.74 });
  }
  return path;
}

/** Tiles under each actor (riders aside) float off as it passes. */
function floatTiles(stage: SceneStage, actors: readonly SeaActor[], duration: number, random: Random): ReefPlan['floats'] {
  const taken = new Set<number>();
  const floats: ReefPlan['floats'] = [];
  for (let at = 0; at <= duration - 1600; at += 40) {
    for (const actor of actors) {
      if (actor.ridesOn !== null) continue;
      const spot = pointAt(actor.path, at);
      const middle = spot.y - heightOf(actor) * 0.42;
      for (;;) {
        const tile = claimNearest(stage.tiles, taken, spot.x, middle, actor.width * 0.4);
        if (tile < 0) break;
        floats.push({ tile, at, drift: (random() - 0.5) * 2 });
      }
    }
  }
  return floats;
}

interface Place {
  box: Box;
  view: Size;
  unit: number;
  row: (share: number) => number;
  across: (share: number) => number;
  off: (fromLeft: boolean, width: number) => number;
}

function placeOn(box: Box, view: Size, scale = 0.34, sized = 1): Place {
  const width = box.right - box.left;
  const height = box.bottom - box.top;
  // `sized` is the stage's scale (sceneScale): the sea folk keep their size against the squares.
  const short = Math.min(width, height);
  const unit = Math.min(short * (scale + 0.16), clamp(short * scale * sized, 80 * sized, 210 * sized));
  return {
    box,
    view,
    unit,
    row: (share) => lerp(box.top + unit * 0.95, box.bottom - 4, share),
    across: (share) => lerp(box.left, box.right, share),
    off: (fromLeft, size) => (fromLeft ? -size * 0.6 : view.width + size * 0.6),
  };
}

function actor(folk: SeaFolk, unit: number, path: TimedPoint[], facing: 1 | -1, hat = false, ridesOn: number | null = null): SeaActor {
  return { folk, width: unit * SEA_FOLK[folk].width * (ridesOn === null ? 1 : 0.62), path, facing, ridesOn, hat };
}

function emptyPlan(variant: string, duration: number): ReefPlan {
  return { variant, duration, actors: [], floats: [], pearls: [], presents: [], snaps: [], snow: false, load: null, sounds: [], voices: [] };
}

/* ------------------------------------------------------------ a new puzzle */

export function planReefScene(stage: SceneStage, random: Random = Math.random, variant: ReefVariant = 'crab'): ReefPlan {
  const place = placeOn(stage.board ?? stage.table, stage.view, 0.34, scaleOf(stage));
  const { unit, row, across, off } = place;
  const plan = emptyPlan(variant, REEF_MS);
  const fromLeft = random() < 0.5;
  const dir: 1 | -1 = fromLeft ? 1 : -1;
  const side = (share: number) => across(fromLeft ? share : 1 - share);
  const grumpyW = unit * SEA_FOLK.grumpy.width;
  const pearlW = unit * SEA_FOLK.pearl.width;
  const snailW = unit * SEA_FOLK.snail.width;
  const sounds: SoundCue[] = [{ at: 60, sound: 'splash' }, { at: 900, sound: 'bubble' }, { at: 3300, sound: 'bubble' }];

  if (variant === 'crab') {
    const path = walk(
      [
        { x: off(fromLeft, grumpyW), y: row(0.3) },
        { x: side(0.25), y: row(0.8) },
        { x: side(0.5), y: row(0.25), pause: 650 },
        { x: side(0.75), y: row(0.85), pause: 650 },
        { x: off(!fromLeft, grumpyW), y: row(0.5) },
      ],
      300,
      REEF_MS - 300,
    );
    plan.actors.push(actor('grumpy', unit, path, dir));
    plan.snaps.push({ actor: 0, at: path[3]!.at + 120 }, { actor: 0, at: path[5]!.at + 120 });
  } else if (variant === 'pearl') {
    const middle = { x: across(0.5), y: row(0.6) };
    const path = walk(
      [{ x: off(fromLeft, pearlW), y: row(0.55) }, { ...middle, pause: 1900 }, { x: off(!fromLeft, pearlW), y: row(0.5) }],
      300,
      REEF_MS - 300,
    );
    plan.actors.push(actor('pearl', unit, path, dir));
    // She stops in the middle and flings her pearls out in a ring.
    const burst = path[1]!.at + 700;
    const height = pearlW * SEA_FOLK.pearl.aspect;
    const reach = Math.max(place.box.right - place.box.left, place.box.bottom - place.box.top);
    const taken = new Set<number>();
    for (let index = 0; index < 12; index += 1) {
      const angle = (index / 12) * Math.PI * 2 + random() * 0.2;
      const dx = Math.cos(angle) * reach;
      const dy = Math.sin(angle) * reach;
      const from = { x: middle.x, y: middle.y - height * 0.45 };
      plan.pearls.push({ x: from.x, y: from.y, dx, dy, at: burst });
      for (let step = 1; step <= 12; step += 1) {
        const share = step / 12;
        const tile = claimNearest(stage.tiles, taken, from.x + dx * share, from.y + dy * share, unit * 0.22);
        if (tile >= 0) plan.floats.push({ tile, at: burst + Math.round(share * 900), drift: (random() - 0.5) * 2 });
      }
    }
    sounds.push({ at: burst, sound: 'pop' }, { at: burst + 80, sound: 'bubble' });
  } else if (variant === 'snail') {
    const path = walk(
      [{ x: off(fromLeft, snailW), y: row(0.55) }, { x: side(0.5), y: row(0.62) }, { x: off(!fromLeft, snailW), y: row(0.5) }],
      300,
      REEF_MS - 200,
    );
    plan.actors.push(actor('snail', unit, path, dir));
    plan.voices.push({ at: 2600, voice: 'purr', rate: 1, level: 0.5 });
  } else if (variant === 'crabs') {
    // They meet in the middle, square off, and back away the way they came.
    const meet = row(0.5);
    plan.actors.push(
      actor('grumpy', unit, walk([{ x: off(true, grumpyW), y: row(0.4) }, { x: across(0.3), y: meet, pause: 1500 }, { x: off(true, grumpyW), y: row(0.75) }], 300, REEF_MS - 300), 1),
      actor('pearl', unit, walk([{ x: off(false, pearlW), y: row(0.6) }, { x: across(0.7), y: meet, pause: 1500 }, { x: off(false, pearlW), y: row(0.25) }], 300, REEF_MS - 300), -1),
    );
    const faceOff = plan.actors[0]!.path[1]!.at;
    plan.snaps.push({ actor: 0, at: faceOff + 300 }, { actor: 1, at: faceOff + 750 }, { actor: 0, at: faceOff + 1150 });
  } else if (variant === 'pearl-snail') {
    // They cross on two rows, and stop for a word as they pass.
    plan.actors.push(
      actor('snail', unit, walk([{ x: off(fromLeft, snailW), y: row(0.75) }, { x: side(0.42), y: row(0.75), pause: 700 }, { x: off(!fromLeft, snailW), y: row(0.75) }], 300, REEF_MS - 200), dir),
      actor('pearl', unit, walk([{ x: off(!fromLeft, pearlW), y: row(0.25) }, { x: side(0.6), y: row(0.25), pause: 700 }, { x: off(fromLeft, pearlW), y: row(0.25) }], 300, REEF_MS - 200), (-dir) as 1 | -1),
    );
    plan.voices.push({ at: 2900, voice: 'purr', rate: 1.05, level: 0.5 });
  } else {
    // The snail cat carries the grumpy crab; in the parade the pearl crab leads the way.
    const lane = row(0.6);
    const lead = variant === 'all-three' ? unit * 1.25 : 0;
    const snail = actor('snail', unit, walk([{ x: off(fromLeft, snailW) - dir * lead, y: lane }, { x: off(!fromLeft, snailW), y: lane }], 300, REEF_MS - 200), dir);
    plan.actors.push(snail);
    plan.actors.push(actor('grumpy', unit, ridingPath(snail, REEF_MS), dir, false, 0));
    if (variant === 'all-three') {
      plan.actors.push(actor('pearl', unit, walk([{ x: off(fromLeft, pearlW), y: lane }, { x: off(!fromLeft, pearlW) + dir * lead, y: lane }], 300, REEF_MS - 200), dir));
    }
    plan.voices.push({ at: 2400, voice: 'purr', rate: 1, level: 0.5 });
  }
  for (const [index, cast] of plan.actors.entries()) {
    if (cast.folk !== 'snail' && cast.ridesOn === null) sounds.push({ at: 400 + index * 300, sound: 'scuttle' });
  }
  for (const snap of plan.snaps) sounds.push({ at: snap.at, sound: 'chomp' });
  const flung = new Set(plan.floats.map((float) => float.tile));
  plan.floats.push(...floatTiles(stage, plan.actors, REEF_MS, random).filter((float) => !flung.has(float.tile)));
  plan.sounds = sounds.sort((a, b) => a.at - b.at);
  return plan;
}

/* ------------------------------------------------------------ the holiday sleigh */

/** The two crabs, in Santa hats, lead the snail cat with a load of presents on its shell. */
export function planReefSleigh(stage: SceneStage, random: Random = Math.random): ReefPlan {
  const place = placeOn(stage.board ?? stage.table, stage.view, 0.34, scaleOf(stage));
  const { unit, row, off } = place;
  const plan = emptyPlan('reef-sleigh', REEF_SLEIGH_MS);
  plan.snow = true;
  const fromLeft = random() < 0.5;
  const dir: 1 | -1 = fromLeft ? 1 : -1;
  const lane = row(0.62);
  const snailW = unit * SEA_FOLK.snail.width;
  const lead = unit * 1.15;
  const snail = actor('snail', unit, walk([{ x: off(fromLeft, snailW), y: lane }, { x: off(!fromLeft, snailW) + dir * lead * 2, y: lane }], 200, REEF_SLEIGH_MS - 300), dir, true);
  plan.actors.push(snail);
  plan.load = { path: ridingPath(snail, REEF_SLEIGH_MS), width: snail.width * 0.42 };
  for (const [index, folk] of (['grumpy', 'pearl'] as const).entries()) {
    const ahead = lead * (index === 0 ? 1.1 : 2) * dir;
    const y = lane - (index === 0 ? unit * 0.35 : -unit * 0.1);
    plan.actors.push(
      actor(folk, unit * 0.8, snail.path.map((point) => ({ at: point.at, x: point.x + ahead, y })), dir, true),
    );
  }
  // Presents tumble off the shell now and then, and the tiles where they land float away.
  const taken = new Set<number>();
  const height = heightOf(snail);
  for (let index = 0; index < 6; index += 1) {
    const at = 1000 + index * 620;
    const spot = pointAt(snail.path, at);
    const from = { x: spot.x - dir * snail.width * 0.2, y: spot.y - height * 0.95 };
    const toX = from.x - dir * unit * (0.3 + random() * 0.4);
    const toY = clamp(spot.y - height * (0.2 + random() * 1.4), place.box.top + 10, place.box.bottom - 10);
    plan.presents.push({ x: from.x, y: from.y, toX, toY, at, color: index % 4 });
    for (let count = 0; count < 3; count += 1) {
      const tile = claimNearest(stage.tiles, taken, toX, toY, unit * 0.45);
      if (tile >= 0) plan.floats.push({ tile, at: at + 520, drift: (random() - 0.5) * 2 });
    }
  }
  const walking = floatTiles(stage, plan.actors, REEF_SLEIGH_MS, random).filter(
    (float) => !plan.floats.some((other) => other.tile === float.tile),
  );
  plan.floats.push(...walking);
  plan.sounds = [
    { at: 60, sound: 'splash' as const },
    { at: 300, sound: 'scuttle' as const },
    ...plan.presents.map((present) => ({ at: present.at + 500, sound: 'pop' as const })),
    { at: 2500, sound: 'bubble' as const },
  ].sort((a, b) => a.at - b.at);
  plan.voices.push({ at: 1800, voice: 'purr', rate: 1, level: 0.5 });
  return plan;
}

/* ------------------------------------------------------------ drawing */

/** The fish that swim by, painted like the sea folk and facing right: their width for a height of one. */
const FISH: readonly { src: string; wide: number }[] = [280 / 113, 281 / 152, 279 / 154, 274 / 156, 268 / 207, 268 / 171].map((wide, index) => ({ src: `sprites/fish-${index + 1}.webp`, wide }));
const CORAL_PAINTS = ['#e8748f', '#f19a5b', '#b66bd1', '#f2c14e', '#e45c6a'] as const;
const PRESENT_PAINTS = ['#d23a3a', '#2e8b57', '#3b6fd1', '#e9b23d'] as const;

const WEED_SVG =
  '<svg viewBox="0 0 40 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
  '<path d="M20 200 C6 168 32 140 18 110 C6 82 30 58 18 30 C14 18 20 8 22 2" fill="none" stroke="#2f7a46" stroke-width="9" stroke-linecap="round"/>' +
  '<path d="M18 150 C30 140 36 128 34 116 M17 96 C6 88 2 76 6 64 M19 56 C28 50 32 40 30 30" fill="none" stroke="#3f9a57" stroke-width="6" stroke-linecap="round"/>' +
  '</svg>';

function coralSvg(paint: string, kind: number): string {
  const branch =
    kind % 2 === 0
      ? 'M50 100 L50 62 M50 74 L30 48 L22 26 M30 48 L40 28 M50 64 L70 40 L64 18 M70 40 L84 24 M50 84 L64 72'
      : 'M50 100 L46 70 L28 54 L20 30 M46 70 L58 46 L52 22 M58 46 L76 36 L82 16 M28 54 L12 48';
  return (
    '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
    `<path d="${branch}" fill="none" stroke="${paint}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${branch}" fill="none" stroke="#fff" stroke-opacity="0.25" stroke-width="3" stroke-linecap="round" transform="translate(-1.5 -1.5)"/>` +
    '</svg>'
  );
}

const HAT_SVG =
  '<svg viewBox="0 0 60 52" aria-hidden="true" focusable="false">' +
  '<path d="M8 42 C12 20 28 4 50 8 C44 16 42 28 48 42 Z" fill="#d1343a" stroke="#7a1a1e" stroke-width="2" stroke-linejoin="round"/>' +
  '<rect x="3" y="38" width="52" height="12" rx="6" fill="#fbf7ef" stroke="#c9c0b0" stroke-width="1.5"/>' +
  '<circle cx="51" cy="8" r="6.5" fill="#fbf7ef" stroke="#c9c0b0" stroke-width="1.5"/>' +
  '</svg>';

function presentSvg(paint: string): string {
  return (
    '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
    `<rect x="4" y="12" width="32" height="26" rx="3" fill="${paint}" stroke="#3a2a1c" stroke-width="2"/>` +
    '<rect x="17" y="12" width="6" height="26" fill="#f6d77a"/><rect x="4" y="21" width="32" height="6" fill="#f6d77a"/>' +
    '<path d="M20 12 C12 2 6 8 12 12 M20 12 C28 2 34 8 28 12" fill="none" stroke="#f6d77a" stroke-width="3" stroke-linecap="round"/>' +
    '</svg>'
  );
}

interface SeaOptions {
  fish: number;
  bubbles: number;
  beams: number;
  /** How deep the water looks, 0 to 1. */
  depth: number;
  snow?: boolean;
  /** The board's scale: its fish keep their size against the squares. Left out, 1 (the win: sized to the screen). */
  scale?: number;
}

/**
 * The sea itself over a box: water that fades in and out, beams of light from the surface,
 * seaweed and coral along the bottom, fish swimming by and bubbles rising.
 */
export function addSea(layer: HTMLElement, box: Box, duration: number, random: Random, options: SeaOptions): void {
  const width = box.right - box.left;
  const height = box.bottom - box.top;
  const inOut = (element: Element, peak: number, fade = 500) =>
    animate(element, [{ opacity: 0 }, { opacity: peak, offset: fade / duration }, { opacity: peak, offset: 1 - fade / duration }, { opacity: 0 }], 0, duration);

  const water = fixedBox('reef-water', (box.left + box.right) / 2, (box.top + box.bottom) / 2, width, height);
  water.style.setProperty('--depth', String(options.depth));
  layer.append(water);
  inOut(water, 1);

  for (let index = 0; index < options.beams; index += 1) {
    const beamWidth = width * (0.08 + random() * 0.08);
    const beam = fixedBox('reef-beam', box.left + width * ((index + 0.3 + random() * 0.4) / options.beams), box.top + height * 0.45, beamWidth, height * 1.1);
    layer.append(beam);
    const sway = 6 + random() * 6;
    animate(
      beam,
      [
        { opacity: 0, transform: `skewX(${-sway}deg)` },
        { opacity: 0.55, transform: `skewX(${-sway * 0.4}deg)`, offset: 0.25 },
        { opacity: 0.25, transform: `skewX(${sway * 0.3}deg)`, offset: 0.55 },
        { opacity: 0.5, transform: `skewX(${-sway * 0.2}deg)`, offset: 0.85 },
        { opacity: 0, transform: `skewX(${sway * 0.5}deg)` },
      ],
      random() * 200,
      duration - 200,
      'ease-in-out',
    );
  }

  // Seaweed and coral grow up from the bottom edge, in front of the tiles.
  const weeds = clamp(Math.round(width / 70), 4, 16);
  for (let index = 0; index < weeds; index += 1) {
    const tall = height * (0.12 + random() * 0.2);
    const weed = fixedBox('reef-weed', box.left + width * ((index + 0.2 + random() * 0.6) / weeds), box.bottom - tall / 2, tall * 0.22, tall);
    weed.innerHTML = WEED_SVG;
    layer.append(weed);
    animate(weed, [{ opacity: 0, transform: 'scaleY(0.2)' }, { opacity: 1, transform: 'scaleY(1)', offset: 0.12 }, { opacity: 1, transform: 'scaleY(1)', offset: 0.92 }, { opacity: 0, transform: 'scaleY(0.6)' }], 0, duration, 'ease-out');
    const swing = 5 + random() * 6;
    animate(weed.firstElementChild!, [{ rotate: `${-swing}deg` }, { rotate: `${swing}deg` }, { rotate: `${-swing}deg` }], random() * 600, 1700 + random() * 600, 'ease-in-out', Math.ceil(duration / 1700));
  }
  const corals = clamp(Math.round(width / 160), 2, 7);
  for (let index = 0; index < corals; index += 1) {
    const size = clamp(height * (0.1 + random() * 0.08), 34, 120);
    const corner = index % 2 === 0 ? (index / 2) * 0.12 : 1 - ((index - 1) / 2) * 0.12;
    const coral = fixedBox('reef-coral', box.left + width * clamp(corner + (random() - 0.5) * 0.06, 0.03, 0.97), box.bottom - size * 0.45, size, size);
    coral.innerHTML = coralSvg(CORAL_PAINTS[index % CORAL_PAINTS.length]!, index);
    layer.append(coral);
    animate(coral, [{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.1 }, { opacity: 1, transform: 'scale(1)', offset: 0.92 }, { opacity: 0, transform: 'scale(0.8)' }], 0, duration, 'ease-out');
  }

  const first = Math.floor(random() * FISH.length);
  for (let index = 0; index < options.fish; index += 1) {
    const right = random() < 0.5;
    const size = clamp(width * (0.06 + random() * 0.06), 34, 110) * (options.scale ?? 1);
    const y = box.top + height * (0.12 + random() * 0.6);
    // Each kind once before any comes again.
    const { src, wide } = FISH[(first + index) % FISH.length]!;
    // The tall ones are a little shorter, so that none looks a giant.
    const long = size * clamp(0.62 + wide * 0.21, 0.86, 1.12);
    const fish = fixedBox('reef-fish', right ? box.left - size : box.right + size, y, long, long / wide);
    fish.innerHTML = `<img src="${src}" alt="" draggable="false">`;
    if (!right) fish.classList.add('is-flipped');
    layer.append(fish);
    const travel = (width + size * 2) * (right ? 1 : -1);
    const start = (index / Math.max(1, options.fish)) * duration * 0.55 + random() * 300;
    const swim = clamp(duration - start - 200, 1800, 4200);
    animate(
      fish,
      [
        { transform: 'translate(0, 0)', opacity: 0 },
        { opacity: 1, offset: 0.08 },
        { transform: `translate(${(travel * 0.5).toFixed(0)}px, ${(-size * 0.3).toFixed(0)}px)`, opacity: 1, offset: 0.5 },
        { opacity: 1, offset: 0.9 },
        { transform: `translate(${travel.toFixed(0)}px, 0)`, opacity: 0 },
      ],
      start,
      swim,
      'ease-in-out',
    );
  }

  for (let index = 0; index < options.bubbles; index += 1) {
    const size = 4 + random() * 10;
    const bubble = fixedBox('reef-bubble', box.left + random() * width, box.bottom - random() * height * 0.3, size, size);
    layer.append(bubble);
    const rise = height * (0.5 + random() * 0.6);
    const drift = (random() - 0.5) * 40;
    const start = random() * (duration - 1400);
    animate(
      bubble,
      [
        { transform: 'translate(0, 0)', opacity: 0 },
        { opacity: 0.9, offset: 0.15 },
        { transform: `translate(${(drift * 0.6).toFixed(0)}px, ${(-rise * 0.5).toFixed(0)}px)`, offset: 0.5 },
        { opacity: 0.7, offset: 0.85 },
        { transform: `translate(${drift.toFixed(0)}px, ${(-rise).toFixed(0)}px)`, opacity: 0 },
      ],
      start,
      Math.min(duration - start, 1200 + random() * 1400),
      'ease-in',
    );
  }

  if (options.snow) {
    // Marine snow drifts down through the water, like a snowfall under the sea.
    const flakes = clamp(Math.round(width / 18), 20, 70);
    for (let index = 0; index < flakes; index += 1) {
      const size = 3 + random() * 5;
      const flake = fixedBox('reef-snow', box.left + random() * width, box.top - 10, size, size);
      layer.append(flake);
      const start = random() * duration * 0.6;
      const fall = height * (0.7 + random() * 0.4);
      animate(
        flake,
        [
          { transform: 'translate(0, 0)', opacity: 0 },
          { opacity: 0.95, offset: 0.1 },
          { transform: `translate(${((random() - 0.5) * 60).toFixed(0)}px, ${(fall * 0.5).toFixed(0)}px)`, offset: 0.5 },
          { transform: `translate(${((random() - 0.5) * 60).toFixed(0)}px, ${fall.toFixed(0)}px)`, opacity: 0 },
        ],
        start,
        Math.min(duration - start, 2600 + random() * 1600),
      );
    }
  }
}

/** One of the sea folk: its picture inside a bobbing body, with a Santa hat if it wears one. */
export function seaFolkElement(cast: Pick<SeaActor, 'folk' | 'width' | 'facing' | 'hat'>): { element: HTMLElement; body: HTMLElement; height: number } {
  const look = SEA_FOLK[cast.folk];
  const height = cast.width * look.aspect;
  const element = fixedBox(`scene-actor reef-folk is-${cast.folk}`, 0, 0, cast.width, height);
  const body = document.createElement('div');
  body.className = 'reef-body';
  // The flip sits on its own wrapper: the body's bob animates its transform.
  const face = document.createElement('div');
  face.className = 'reef-face';
  if (cast.facing !== look.looks) face.classList.add('is-flipped');
  face.innerHTML = `<img src="${look.src}" alt="" draggable="false">`;
  body.append(face);
  if (cast.hat) {
    const hat = document.createElement('div');
    hat.className = 'reef-hat';
    const size = look.hat.size * cast.width;
    hat.style.width = `${size.toFixed(1)}px`;
    hat.style.height = `${(size * 52 / 60).toFixed(1)}px`;
    hat.style.left = `${(look.hat.x * 100).toFixed(1)}%`;
    hat.style.top = `${(look.hat.y * 100).toFixed(1)}%`;
    hat.style.setProperty('--tilt', `${look.hat.tilt}deg`);
    hat.innerHTML = HAT_SVG;
    face.append(hat);
  }
  element.append(body);
  return { element, body, height };
}

/** The frightened face of a crab, laid over its own: the picture, and its left, top, width and height in shares of the crab's. */
const FRIGHT: Partial<Record<SeaFolk, { src: string; box: readonly [number, number, number, number] }>> = {
  grumpy: { src: 'sprites/sea/fright-grumpy.webp', box: [0.3382, 0.1786, 0.4526, 0.3333] },
  pearl: { src: 'sprites/sea/fright-pearl.webp', box: [0.2689, 0.2143, 0.4334, 0.3429] },
};

/** Eyes wide and mouth open, from `from` to `to`. Only the two crabs have such a face; nobody else changes. */
export function frighten(element: HTMLElement, folk: SeaFolk, from: number, to: number): void {
  const look = FRIGHT[folk];
  const own = element.querySelector('.reef-face img');
  if (!look || !own) return;
  const [left, top, width, height] = look.box.map((share) => `${(share * 100).toFixed(2)}%`);
  const face = document.createElement('img');
  face.className = 'reef-fright';
  face.src = look.src;
  face.alt = '';
  face.draggable = false;
  Object.assign(face.style, { left, top, width, height });
  own.after(face);
  const ms = Math.max(300, to - from);
  animate(face, [{ opacity: 0 }, { opacity: 1, offset: 60 / ms }, { opacity: 1, offset: 1 - 160 / ms }, { opacity: 0 }], from, ms);
}

/**
 * A crab scuttles with a rocking bob; the snail cat glides with a slow stretch. A crab on the
 * snail cat's shell sits still, and only sinks with the shell as it stretches.
 */
export function gait(body: HTMLElement, folk: SeaFolk, duration: number, riding = false): void {
  if (riding) {
    animate(body, [{ transform: 'translateY(0)' }, { transform: 'translateY(4%)' }, { transform: 'translateY(0)' }], 0, 1100, 'ease-in-out', Math.ceil(duration / 1100));
  } else if (folk === 'snail') {
    animate(body, [{ transform: 'scale(1, 1)' }, { transform: 'scale(1.04, 0.97)' }, { transform: 'scale(1, 1)' }], 0, 1100, 'ease-in-out', Math.ceil(duration / 1100));
  } else {
    animate(
      body,
      [
        { transform: 'translateY(0) rotate(-4deg)' },
        { transform: 'translateY(-6%) rotate(0deg)' },
        { transform: 'translateY(0) rotate(4deg)' },
        { transform: 'translateY(-6%) rotate(0deg)' },
        { transform: 'translateY(0) rotate(-4deg)' },
      ],
      0,
      460,
      'linear',
      Math.ceil(duration / 460),
    );
  }
}

export function placeFolk(layer: HTMLElement, cast: SeaActor, duration: number): HTMLElement {
  const { element, body, height } = seaFolkElement(cast);
  layer.append(element);
  const frames = cast.path.map((point) => ({
    offset: clamp(point.at / duration, 0, 1),
    transform: `translate(${point.x.toFixed(1)}px, ${(point.y - height / 2).toFixed(1)}px)`,
  }));
  // Keyframe offsets must not run backwards.
  for (let index = 1; index < frames.length; index += 1) {
    frames[index]!.offset = Math.max(frames[index]!.offset, frames[index - 1]!.offset);
  }
  animate(element, heldFrames(frames), 0, duration);
  gait(body, cast.folk, duration, cast.ridesOn !== null);
  const face = body.querySelector('.reef-face');
  const turns = turnsOf(cast);
  if (face && turns.length > 0) {
    const times = [0, ...turns.flatMap(({ at }) => [-0.5, -0.25, 0, 0.25, 0.5].map((share) => at + share * TURN_MS)), duration].filter((time) => time >= 0 && time <= duration);
    const looks = SEA_FOLK[cast.folk].looks;
    animate(face, times.map((time) => ({ offset: time / duration, transform: `scaleX(${(facingAt(turns, cast.facing, time) * looks).toFixed(3)})` })), 0, duration);
  }
  return element;
}

export function playReefScene(layer: HTMLElement, plan: ReefPlan, stage: SceneStage, cells: readonly HTMLElement[], random: Random = Math.random): Set<HTMLElement> {
  addSea(layer, stage.table, plan.duration, random, {
    fish: 3,
    bubbles: 18,
    beams: 4,
    depth: 0.9,
    snow: plan.snow,
    scale: scaleOf(stage),
  });
  const taken = new Set<HTMLElement>();
  for (const float of plan.floats) {
    const tile = stage.tiles[float.tile];
    const cell = cells[float.tile];
    if (!tile || !cell) continue;
    taken.add(cell);
    const copy = tileCopy(cell, tile);
    layer.append(copy);
    const rise = Math.max(tile.size * 3, tile.y - stage.table.top + tile.size * 2);
    const drift = float.drift * tile.size * 1.6;
    animate(
      copy,
      [
        { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
        { transform: `translate(${(drift * 0.2).toFixed(1)}px, ${(-tile.size * 0.5).toFixed(1)}px) rotate(${(float.drift * 20).toFixed(0)}deg) scale(1.04)`, opacity: 1, offset: 0.18 },
        { transform: `translate(${(drift * 0.7).toFixed(1)}px, ${(-rise * 0.55).toFixed(1)}px) rotate(${(-float.drift * 30).toFixed(0)}deg) scale(0.9)`, opacity: 0.8, offset: 0.6 },
        { transform: `translate(${drift.toFixed(1)}px, ${(-rise).toFixed(1)}px) rotate(${(float.drift * 50).toFixed(0)}deg) scale(0.7)`, opacity: 0 },
      ],
      float.at,
      1500,
      'ease-in-out',
    );
  }
  const elements = plan.actors.map((cast) => placeFolk(layer, cast, plan.duration));
  for (const snap of plan.snaps) {
    const image = elements[snap.actor]?.querySelector('img');
    if (image) animate(image, [{ transform: 'scale(1)' }, { transform: 'scale(1.12, 0.92)' }, { transform: 'scale(0.96, 1.06)' }, { transform: 'scale(1)' }], snap.at - 80, 320, 'ease-out', 1, 'none');
  }
  for (const pearl of plan.pearls) {
    const bead = fixedBox('reef-pearl', pearl.x, pearl.y, 12, 12);
    layer.append(bead);
    animate(bead, [{ transform: 'translate(0, 0) scale(0.4)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: `translate(${pearl.dx.toFixed(0)}px, ${pearl.dy.toFixed(0)}px) scale(1.2)`, opacity: 0.6 }], pearl.at, 1100, 'ease-out');
  }
  for (const present of plan.presents) {
    const box = fixedBox('scene-actor reef-present', present.x, present.y, 30, 30);
    box.innerHTML = presentSvg(PRESENT_PAINTS[present.color % PRESENT_PAINTS.length]!);
    layer.append(box);
    const dx = present.toX - present.x;
    const dy = present.toY - present.y;
    animate(
      box,
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 0 },
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1, offset: 0.05 },
        { transform: `translate(${(dx * 0.4).toFixed(0)}px, ${(Math.min(0, dy) - 40).toFixed(0)}px) rotate(${(dx > 0 ? 90 : -90)}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) rotate(${(dx > 0 ? 200 : -200)}deg)`, opacity: 1, offset: 0.7 },
        { transform: `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) rotate(${(dx > 0 ? 200 : -200)}deg)`, opacity: 0 },
      ],
      present.at,
      1100,
      'ease-in-out',
    );
  }
  if (plan.load) {
    // Three presents stacked on the shell, swaying a little as the snail cat goes.
    const { width } = plan.load;
    const pile = fixedBox('scene-actor reef-load', 0, 0, width, width);
    pile.innerHTML =
      `<div class="reef-load-box" style="left:0;bottom:0;width:58%;height:58%">${presentSvg(PRESENT_PAINTS[0])}</div>` +
      `<div class="reef-load-box" style="right:0;bottom:0;width:50%;height:50%">${presentSvg(PRESENT_PAINTS[1])}</div>` +
      `<div class="reef-load-box" style="left:22%;bottom:42%;width:52%;height:52%">${presentSvg(PRESENT_PAINTS[2])}</div>`;
    layer.append(pile);
    animate(
      pile,
      heldFrames(
        plan.load.path.map((point) => ({
          offset: clamp(point.at / plan.duration, 0, 1),
          transform: `translate(${point.x.toFixed(1)}px, ${(point.y - width / 2 + width * 0.12).toFixed(1)}px)`,
        })),
      ),
      0,
      plan.duration,
    );
  }
  // The snail cat leaves a shimmering trail behind it.
  for (const cast of plan.actors) {
    if (cast.folk !== 'snail') continue;
    for (let at = 300; at < plan.duration - 400; at += 240) {
      const spot = pointAt(cast.path, at);
      const glint = fixedBox('reef-glint', spot.x - cast.facing * cast.width * 0.42, spot.y - 4, cast.width * 0.18, 8);
      layer.append(glint);
      animate(glint, [{ opacity: 0 }, { opacity: 0.85, offset: 0.1 }, { opacity: 0 }], at, 1300);
    }
  }
  return taken;
}

/* ------------------------------------------------------------ wins */

/** Where each of the cast stands to cheer, and how it comes and goes. */
export function cheerPaths(cast: readonly SeaFolk[], view: Size, random: Random, duration: number, hats: boolean): SeaActor[] {
  const ground = view.height - 8;
  const actors: SeaActor[] = [];
  // The grumpy crab rides the snail cat when the two come out without the pearl crab.
  const riding = cast.length === 2 && cast.includes('snail') && cast.includes('grumpy');
  const walkers = riding ? cast.filter((folk) => folk !== 'grumpy') : cast;
  // Even gaps between them, however narrow the screen, so the crab's hops are never in front
  // of the snail cat's shell.
  const shares = walkers.reduce((sum, folk) => sum + SEA_FOLK[folk].width, 0);
  const unit = Math.min(clamp(Math.min(view.width, view.height) * 0.26, 100, 250), (view.width * 0.86) / shares);
  const gap = (view.width - unit * shares) / (walkers.length + 1);
  let edge = 0;
  for (const [index, folk] of walkers.entries()) {
    const spot = edge + gap + (unit * SEA_FOLK[folk].width) / 2;
    edge = spot + (unit * SEA_FOLK[folk].width) / 2;
    const fromLeft = spot < view.width / 2 || (walkers.length === 1 && random() < 0.5);
    const width = unit * SEA_FOLK[folk].width;
    const enter = fromLeft ? -width * 0.6 : view.width + width * 0.6;
    const stops: Stop[] = [{ x: enter, y: ground }];
    // A few happy hops in place (the crabs), or a slow sway (the snail cat).
    stops.push({ x: spot, y: ground, pause: 200 });
    const hops = folk === 'snail' ? 3 : 5;
    for (let hop = 0; hop < hops; hop += 1) {
      stops.push({ x: spot + (hop % 2 === 0 ? 1 : -1) * unit * 0.06, y: ground - unit * (folk === 'snail' ? 0.04 : 0.16), pause: 60 });
      stops.push({ x: spot, y: ground, pause: 120 });
    }
    stops.push({ x: enter, y: ground });
    const facing: 1 | -1 = folk === 'snail' ? (fromLeft ? 1 : -1) : SEA_FOLK[folk].looks;
    actors.push(actor(folk, unit, walk(stops, 200 + index * 250, duration - 300), facing, hats));
  }
  if (riding) {
    const carrier = actors.findIndex((cast) => cast.folk === 'snail');
    actors.push(actor('grumpy', unit, ridingPath(actors[carrier]!, duration), actors[carrier]!.facing, hats, carrier));
  }
  return actors;
}

export function seaOverView(layer: HTMLElement, view: Size, duration: number, random: Random, snow: boolean): void {
  addSea(layer, { left: 0, top: 0, right: view.width, bottom: view.height }, duration, random, {
    fish: clamp(Math.round(view.width / 220), 4, 8),
    bubbles: clamp(Math.round(view.width / 18), 30, 80),
    beams: clamp(Math.round(view.width / 260), 4, 7),
    depth: 0.7,
    snow,
  });
}

/**
 * The win sheet opens a moment after the win: the sea waits for it, and fills the screen
 * above it, so the sea folk stand on the sheet's top edge instead of over its words.
 */
export function aboveSheet(layer: HTMLElement, view: Size, build: (sea: Size) => void): void {
  whenSheetOpens(layer, (sheet) => {
    const top = sheet ? sheet.top : view.height;
    build({ width: view.width, height: clamp(top - 4, view.height * 0.4, view.height) });
  });
}

/** The win: the sea fills the screen and the sea folk come out to cheer. */
export function playReefWin(layer: HTMLElement, view: Size, play: (sound: SceneSound) => void, random: Random = Math.random, variant: ReefWinVariant = 'crab'): void {
  aboveSheet(layer, view, (sea) => {
    seaOverView(layer, sea, REEF_WIN_MS, random, false);
    for (const cast of cheerPaths(REEF_CAST[variant], sea, random, REEF_WIN_MS, false)) placeFolk(layer, cast, REEF_WIN_MS);
  });
  for (const [at, sound] of [[0, 'splash'], [500, 'bubble'], [1800, 'bubble'], [3200, 'bubble'], [4600, 'bubble']] as const) {
    window.setTimeout(() => play(sound), at);
  }
}

/** The starfish's float from the snail cat's paw to the tip of the rock. */
const STAR_FLIGHT_MS = 1900;

/**
 * Where everyone stands round the tree: grumpy crab, snail cat, tree, pearl crab. The tree is
 * in the middle when there is room; on a narrow screen it moves over and all of them shrink,
 * so nobody is off the edge. `foot` is the width the others keep clear of: the rock's skirt,
 * less its outermost lobes, which they may stand a little in front of.
 */
export function treeRow(view: Size, wanted: number): { unit: number; treeWidth: number; treeHeight: number; treeX: number; spots: Record<SeaFolk, number> } {
  // On a phone held sideways the sea is very low: there the rock gives up its least height, so the star clears the top bar.
  const least = Math.min(180, view.height * 0.66);
  const treeWidth = Math.min(clamp(view.height * 0.62, least, 560) * (ROCK.width / ROCK.height), view.width * 0.42);
  const foot = treeWidth * 0.76;
  const { grumpy, snail, pearl } = SEA_FOLK;
  const shares = grumpy.width + snail.width + pearl.width;
  const unit = Math.min(wanted, (view.width * 0.97 - foot) / shares);
  const gap = Math.min(unit * 0.15, (view.width - foot - unit * shares) / 5);
  const treeX = clamp(
    view.width / 2,
    gap * 3 + unit * (grumpy.width + snail.width) + foot / 2,
    view.width - gap * 2 - unit * pearl.width - foot / 2,
  );
  const snailX = treeX - foot / 2 - gap - (unit * snail.width) / 2;
  return {
    unit,
    treeWidth,
    treeHeight: treeWidth * (ROCK.height / ROCK.width),
    treeX,
    spots: {
      snail: snailX,
      grumpy: snailX - (unit * (snail.width + grumpy.width)) / 2 - gap,
      pearl: treeX + foot / 2 + gap + (unit * pearl.width) / 2,
    },
  };
}

/** The holiday wins under the sea: a star for the Christmas tree worm rock, or carols with bubbles for notes. */
export function playReefHoliday(layer: HTMLElement, view: Size, play: (sound: SceneSound) => void, random: Random = Math.random, variant: ReefHolidayWin = 'reef-tree'): void {
  aboveSheet(layer, view, (sea) => buildReefHoliday(layer, sea, play, random, variant));
}

function buildReefHoliday(layer: HTMLElement, view: Size, play: (sound: SceneSound) => void, random: Random, variant: ReefHolidayWin): void {
  const duration = variant === 'reef-tree' ? REEF_TREE_MS : REEF_WIN_MS;
  seaOverView(layer, view, duration, random, true);
  const cast = cheerPaths(['grumpy', 'snail', 'pearl'], view, random, duration, true);
  if (variant === 'reef-tree') {
    const row = treeRow(view, cast[0]!.width / SEA_FOLK[cast[0]!.folk].width);
    const { treeWidth, treeHeight, treeX } = row;
    for (const one of cast) one.width = row.unit * SEA_FOLK[one.folk].width;
    // The snail cat brings the starfish in on its raised paw, stops by the rock and lets it go.
    const snail = cast.find((one) => one.folk === 'snail')!;
    snail.path = walk(
      [
        { x: -snail.width, y: view.height - 8 },
        { x: row.spots.snail, y: view.height - 8, pause: duration - 2900 },
        { x: -snail.width, y: view.height - 8 },
      ],
      200,
      duration - 300,
    );
    snail.facing = 1;
    // Its raised paw is at the leading edge of its picture, seven tenths of its width up.
    const paw = (at: number) => {
      const spot = pointAt(snail.path, at);
      return { at, x: spot.x + snail.width * 0.47, y: spot.y - snail.width * 0.71 };
    };
    const tossed = snail.path[1]!.at + 350;
    const lands = tossed + STAR_FLIGHT_MS;

    const treeTop = view.height - treeHeight - 4;
    const tree = fixedBox('reef-tree', treeX, treeTop + treeHeight / 2, treeWidth, treeHeight);
    layer.append(tree);
    // The rock grows up from the sea floor, gives a little as the starfish lands, and fades at the end.
    animate(
      tree,
      [
        { opacity: 0, transform: 'scale(0.4)' },
        { opacity: 1, transform: 'scale(1)', offset: 0.08 },
        { opacity: 1, transform: 'scale(1)', offset: lands / duration },
        { opacity: 1, transform: 'scale(1.016, 0.984)', offset: (lands + 90) / duration },
        { opacity: 1, transform: 'scale(1)', offset: (lands + 280) / duration },
        { opacity: 1, transform: 'scale(1)', offset: 0.95 },
        { opacity: 0, transform: 'scale(1)' },
      ],
      0,
      duration,
    );
    // The worms duck as the starfish passes, so its way is planned in the rock's own units.
    const scale = treeWidth / ROCK.width;
    const rockLeft = treeX - treeWidth / 2;
    const hand = paw(tossed);
    const flight = starFlight({ x: (hand.x - rockLeft) / scale, y: (hand.y - treeTop) / scale }, tossed, lands);
    const plan = planWormRock(random, { star: flight, lands, duration });
    buildWormRock(tree, plan, duration);

    const size = treeWidth * 0.32;
    const star = fixedBox('reef-starfish', 0, 0, size, size);
    layer.append(star);
    const tip = { x: treeX, y: treeTop + ROCK.starY * scale };
    buildStarfish(star, {
      carried: [paw(snail.path[0]!.at), paw(snail.path[1]!.at), hand],
      flight: flight.map((point) => ({ at: point.at, x: rockLeft + point.x * scale, y: treeTop + point.y * scale })),
      bloomed: plan.bloomed,
      size,
      duration,
    });
    // The landing knocks a few bubbles loose from the tip.
    for (let index = 0; index < 6; index += 1) {
      const wide = 4 + random() * 6;
      const bubble = fixedBox('reef-bubble', tip.x + (random() - 0.5) * size * 0.9, tip.y + size * 0.15, wide, wide);
      layer.append(bubble);
      animate(
        bubble,
        [
          { transform: 'translate(0, 0)', opacity: 0 },
          { opacity: 0.9, offset: 0.15 },
          { transform: `translate(${((random() - 0.5) * 30).toFixed(0)}px, ${(-treeHeight * (0.2 + random() * 0.2)).toFixed(0)}px)`, opacity: 0 },
        ],
        lands + index * 45,
        900 + random() * 400,
        'ease-out',
      );
    }
    // The crabs keep to either side of the tree.
    for (const one of cast) {
      if (one.folk === 'snail' || one.ridesOn !== null) continue;
      const left = one.folk === 'grumpy';
      const spot = row.spots[one.folk];
      const enter = left ? -one.width : view.width + one.width;
      const stops: Stop[] = [{ x: enter, y: view.height - 8 }, { x: spot, y: view.height - 8, pause: 200 }];
      for (let hop = 0; hop < 5; hop += 1) {
        stops.push({ x: spot, y: view.height - 8 - one.width * 0.15, pause: 60 }, { x: spot, y: view.height - 8, pause: 140 });
      }
      stops.push({ x: enter, y: view.height - 8 });
      one.path = walk(stops, 300, duration - 300);
    }
    window.setTimeout(() => play('pop'), lands);
    window.setTimeout(() => play('bubble'), plan.blooms);
  } else {
    // Carols: notes rise like bubbles from each singer.
    for (const [index, one] of cast.entries()) {
      for (let note = 0; note < 7; note += 1) {
        const at = 1700 + note * 520 + index * 170;
        const spot = pointAt(one.path, at);
        const mark = fixedBox('reef-note', spot.x + (random() - 0.5) * one.width * 0.3, spot.y - one.width * SEA_FOLK[one.folk].aspect, 26, 30);
        mark.textContent = note % 2 === 0 ? '♪' : '♫';
        layer.append(mark);
        animate(mark, [{ transform: 'translate(0, 0) scale(0.6)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${((random() - 0.5) * 60).toFixed(0)}px, ${(-view.height * 0.3).toFixed(0)}px) scale(1.1)`, opacity: 0 }], at, 1800, 'ease-out');
      }
    }
  }
  for (const one of cast) placeFolk(layer, one, duration);
  for (const [at, sound] of [[0, 'splash'], [700, 'bubble'], [2400, 'bubble'], [4200, 'bubble']] as const) {
    window.setTimeout(() => play(sound), at);
  }
}
