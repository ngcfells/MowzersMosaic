/**
 * Kwanzaa's new-puzzle animation: cats sit down at djembes at the edge of the board and play. Every low beat runs out
 * over the board as a ring, and the tiles it passes hop, a little higher each time, until they hop right off.
 *
 * Variants: two cats at the bottom of the board, or a circle of three, the third at the top.
 *
 * The drummers come to a win too (`drum-circle`): three of them on the win sheet, and paper in the colors of Kwanzaa
 * flies up from the drums at every low beat.
 *
 * The planner is pure (tile centres and a random source in, timings out) so it can be tested. Reduced motion never gets
 * here: the app skips the shuffle.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp } from '../../math';
import { flyShards } from '../../ui/shards';
import { CAT_FACES, catArm, catCoat, catSitSvg, sitShoulder, type Spot } from '../../ui/pets';
import { animate, fixedBox, scaleOf, tileCopy, whenSheetOpens, type SceneStage } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

type Random = () => number;
export type DrumVariant = ShuffleVariant<'drums'>;

export const DRUMS_MS = 6400;
/** The cats are down by the first beat and get up after the last. */
export const FIRST_BEAT = 800;
const LAST_BEAT = 5400;
/** One sixteenth of the bar: the pattern below is counted in these. */
export const DRUM_STEP = 150;
/** A bar of sixteen: the low beats (the middle of the skin) and the slaps (its edge) of each part. */
const PARTS = [
  { low: [0, 6, 8, 14], slap: [3, 11, 12] },
  { low: [0, 4, 10], slap: [2, 7, 13, 15] },
  { low: [0, 8], slap: [4, 6, 12, 14] },
] as const;
/** How fast a beat runs out over the board, in pixels a millisecond. */
const RING_SPEED = 0.75;
const HOP_MS = 260;
const FLY_MS = 760;
/** The figure, a cat behind its drum, is this wide against its height. */
export const DRUMMER_ASPECT = 50 / 78;

export interface DrumBeat {
  at: number;
  low: boolean;
}

export interface Drummer {
  paint: number;
  /** The middle of the figure, and its height. */
  x: number;
  y: number;
  height: number;
  beats: DrumBeat[];
}

export interface DrumTile {
  tile: number;
  /** When it hops, and how high. */
  hops: { at: number; rise: number }[];
  /** When it hops off the board and to which side, or null when it stays. */
  off: { at: number; side: 1 | -1 } | null;
}

export interface DrumPlan {
  variant: DrumVariant;
  duration: number;
  drummers: Drummer[];
  /** How far a beat reaches. */
  reach: number;
  tiles: DrumTile[];
  sounds: SoundCue[];
}

/** What one part plays, from the first beat to the last. */
function beatsOf(part: number): DrumBeat[] {
  const { low, slap } = PARTS[part % PARTS.length]!;
  const beats: DrumBeat[] = [];
  for (let step = 0; FIRST_BEAT + step * DRUM_STEP <= LAST_BEAT; step += 1) {
    const place = step % 16;
    const isLow = (low as readonly number[]).includes(place);
    if (isLow || (slap as readonly number[]).includes(place)) beats.push({ at: FIRST_BEAT + step * DRUM_STEP, low: isLow });
  }
  return beats;
}

/** Cats on the same step make one sound of a kind. */
function drumSounds(drummers: readonly Drummer[]): SoundCue[] {
  const heard = new Map<string, SoundCue>();
  for (const { beats } of drummers) {
    for (const { at, low } of beats) heard.set(`${at}${low}`, { at, sound: low ? 'drum-low' : 'drum-slap' });
  }
  return [...heard.values()].sort((a, b) => a.at - b.at);
}

export function planDrumScene(stage: SceneStage, random: Random = Math.random, variant: DrumVariant = 'pair'): DrumPlan {
  const box = stage.board ?? stage.table;
  const { table } = stage;
  const width = box.right - box.left;
  const scale = scaleOf(stage);
  const short = Math.min(width, box.bottom - box.top);
  const height = Math.min(short * 0.5, clamp(short * 0.36 * scale, 84 * scale, 170 * scale));
  const half = (height * DRUMMER_ASPECT) / 2;
  const inX = (x: number) => clamp(x, table.left + half, Math.max(table.left + half, table.right - half));
  const low = Math.min(box.bottom, table.bottom) - height * 0.5;
  const paint = Math.floor(random() * CAT_FACES.length);
  const spots = [
    { x: inX(box.left + width * 0.24), y: low },
    { x: inX(box.left + width * 0.76), y: low },
    { x: inX(box.left + width * 0.5), y: Math.max(box.top, table.top) + height * 0.5 },
  ].slice(0, variant === 'circle' ? 3 : 2);
  // Whichever cat starts, the parts are the same, so the beat is.
  const turn = random() < 0.5 ? 0 : 1;
  const drummers = spots.map((spot, index): Drummer => {
    const beats = beatsOf(index === 2 ? 2 : (index + turn) % 2);
    return { ...spot, height, paint: paint + index * 2 + 1, beats };
  });

  // Each drum has the tiles nearest to it, so no tile hops to two drums. The nearest leave first.
  const share = clamp(Math.round((stage.tiles.length * 0.62) / drummers.length), 6, 60 / drummers.length);
  const near = drummers.map(() => [] as { tile: number; far: number }[]);
  for (const [tile, { x, y }] of stage.tiles.entries()) {
    const far = drummers.map((drummer) => Math.hypot(x - drummer.x, y - drummer.y));
    const own = far.indexOf(Math.min(...far));
    near[own]!.push({ tile, far: far[own]! });
  }
  let reach = 0;
  const tiles: DrumTile[] = [];
  for (const [index, list] of near.entries()) {
    const lows = drummers[index]!.beats.filter((beat) => beat.low);
    const mine = list.sort((a, b) => a.far - b.far || a.tile - b.tile).slice(0, share);
    for (const [place, { tile, far }] of mine.entries()) {
      reach = Math.max(reach, far);
      const { size, x } = stage.tiles[tile]!;
      // From the third beat on they go, a few at each beat; about one in six stays to the end.
      const goes = 2 + Math.floor((place / mine.length) * (lows.length - 2));
      const leaves = random() >= 1 / 6;
      const hops: DrumTile['hops'] = [];
      let last = -Infinity;
      for (const [beat, { at }] of lows.entries()) {
        const when = at + far / RING_SPEED;
        if (leaves && beat >= goes) break;
        // Two rings close together make one hop.
        if (when - last < HOP_MS) continue;
        hops.push({ at: when, rise: size * (0.16 + 0.07 * Math.min(beat, 6)) });
        last = when;
      }
      const goAt = Math.max(lows[Math.min(goes, lows.length - 1)]!.at + far / RING_SPEED, last + HOP_MS);
      const side: 1 | -1 = x < drummers[index]!.x || (x === drummers[index]!.x && random() < 0.5) ? -1 : 1;
      tiles.push({ tile, hops, off: leaves ? { at: Math.min(goAt, DRUMS_MS - FLY_MS), side } : null });
    }
  }

  return { variant, duration: DRUMS_MS, drummers, reach, tiles, sounds: drumSounds(drummers) };
}

/** A djembe, 34 x 48: the skin at the top, ropes down the bowl, a woven band and the foot. */
export function djembe(x: number, y: number): string {
  return (
    `<g transform="translate(${x} ${y})" stroke="#3a2415" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">` +
    '<path d="M1.5 6 C2 19 9 25 12 30 C12.6 36 9 42 7 47 H27 C25 42 21.4 36 22 30 C25 25 32 19 32.5 6 Z" fill="#9a5a2c"/>' +
    '<path d="M4 13 L9 23 L13.5 13.6 L17 25 L20.5 13.6 L25 23 L30 13" fill="none" stroke="#f3e3c3" stroke-width="1.3"/>' +
    '<path d="M11.7 29 H22.3 L22 33 H12 Z" fill="#c8202f"/><path d="M12 33 H22 L22.6 36.6 H11.4 Z" fill="#1f7a3d"/>' +
    '<path d="M8.6 43 H25.4" stroke="#e8b531" stroke-width="2"/>' +
    '<ellipse class="drum-skin" cx="17" cy="6" rx="15.8" ry="4.6" fill="#f3e3c3"/></g>'
  );
}

/**
 * A cat at its drum, 50 x 78. Its front legs are the arms that drum, so it has none on the ground: the upper arm goes
 * out beside the drum, and the forearm, a group of its own (`drum-paw`), turns at the elbow and brings the paw down on
 * the skin.
 */
function drummerSvg(paint: number): string {
  const coat = catCoat(paint);
  // The sitting cat's own drawing, without its frame.
  const cat = catSitSvg(paint, 'happy', 'up', { front: 'none' }).replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const between = (from: Spot, to: Spot): Spot => [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const arms = ([-1, 1] as const).map((side) => {
    const [shoulder, elbow, paw]: Spot[] = [sitShoulder(side), [25 + side * 18.6, 42.6], [25 + side * 6.4, 39.4]];
    return {
      upper: catArm(coat, shoulder!, elbow!, { only: 'limb', elbow: between(shoulder!, elbow!) }),
      fore: `<g class="drum-paw" style="transform-origin:${elbow![0]}px ${elbow![1]}px">${catArm(coat, elbow!, paw!, { elbow: between(elbow!, paw!) })}</g>`,
    };
  });
  return (
    '<svg viewBox="0 0 50 78" aria-hidden="true" focusable="false">' +
    `<g class="drum-cat">${cat}${arms.map((arm) => arm.upper).join('')}</g>${djembe(8, 29)}${arms.map((arm) => arm.fore).join('')}</svg>`
  );
}

/** The height of the skin in the figure, from its top. */
const SKIN_AT = 35 / 78;

/** One cat at its drum: it comes up, plays its beats and goes down again. */
function drawDrummer(layer: HTMLElement, drummer: Drummer, duration: number): void {
  const { x, y, height } = drummer;
  const figure = fixedBox('drummer', x, y, height * DRUMMER_ASPECT, height);
  figure.innerHTML = drummerSvg(drummer.paint);
  layer.append(figure);
  const at = (time: number) => clamp(time / duration, 0, 1);
  animate(
    figure,
    [
      { offset: 0, opacity: 0, transform: 'translateY(30%) scale(0.7)', easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.3)' },
      { offset: at(450), opacity: 1, transform: 'none' },
      { offset: at(LAST_BEAT + 350), opacity: 1, transform: 'none', easing: 'ease-in' },
      { offset: 1, opacity: 0, transform: 'translateY(30%) scale(0.7)' },
    ],
    0,
    duration,
  );
  // Low beats with both paws, slaps with one and then the other; between beats the paws are up.
  const [left, right] = figure.querySelectorAll('.drum-paw');
  let slaps = 0;
  const strikes: Record<'left' | 'right', number[]> = { left: [], right: [] };
  for (const { at: when, low } of drummer.beats) {
    if (low || slaps % 2 === 0) strikes.left.push(when);
    if (low || slaps % 2 === 1) strikes.right.push(when);
    if (!low) slaps += 1;
  }
  // A forearm turns up at its elbow: the one on our left against the clock, the other one with it.
  for (const [paw, times, way] of [[left, strikes.left, -1], [right, strikes.right, 1]] as const) {
    if (!paw) continue;
    const [up, high] = [`${way * 26}deg`, `${way * 40}deg`];
    const frames: Keyframe[] = [{ offset: 0, rotate: up }];
    for (const [index, when] of times.entries()) {
      const next = times[index + 1] ?? Infinity;
      frames.push({ offset: at(when - 70), rotate: high, easing: 'ease-in' }, { offset: at(when), rotate: '0deg' });
      if (next - when > 170) frames.push({ offset: at(when + 90), rotate: up });
    }
    frames.push({ offset: 1, rotate: up });
    animate(paw, frames, 0, duration);
  }
  // The head nods on every other low beat.
  const cat = figure.querySelector('.drum-cat');
  if (cat) animate(cat, [{ rotate: '-2.5deg' }, { rotate: '2.5deg' }, { rotate: '-2.5deg' }], FIRST_BEAT, DRUM_STEP * 8, 'ease-in-out', 4, 'none');
}

export function playDrumScene(
  layer: HTMLElement,
  plan: DrumPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const { tile: index, hops, off } of plan.tiles) {
    const tile = stage.tiles[index];
    const cell = cells[index];
    if (!tile || !cell) continue;
    taken.add(cell);
    const copy = tileCopy(cell, tile);
    layer.append(copy);
    for (const [hop, { at, rise }] of hops.entries()) {
      const tip = (index + hop) % 2 === 0 ? 5 : -5;
      animate(
        copy,
        [
          { transform: 'translateY(0) rotate(0deg)', easing: 'ease-out' },
          { transform: `translateY(${(-rise).toFixed(1)}px) rotate(${tip}deg)`, offset: 0.45, easing: 'ease-in' },
          { transform: 'translateY(0) rotate(0deg)' },
        ],
        at,
        HOP_MS,
        'linear',
        1,
        'none',
      );
    }
    if (!off) continue;
    const dx = off.side * tile.size * (1.2 + ((index * 31) % 10) / 7);
    const fall = Math.max(tile.size * 2, stage.table.bottom - tile.y + tile.size);
    const spin = off.side * (150 + ((index * 53) % 180));
    animate(
      copy,
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1, easing: 'ease-out' },
        { transform: `translate(${(dx * 0.5).toFixed(1)}px, ${(-tile.size * 1.3).toFixed(1)}px) rotate(${(spin * 0.4).toFixed(0)}deg)`, opacity: 1, offset: 0.36, easing: 'ease-in' },
        { transform: `translate(${dx.toFixed(1)}px, ${fall.toFixed(1)}px) rotate(${spin}deg) scale(0.6)`, opacity: 0 },
      ],
      off.at,
      FLY_MS,
      'linear',
      1,
      'forwards',
    );
  }

  for (const drummer of plan.drummers) {
    const { x, y, height } = drummer;
    const skinY = y - height / 2 + height * SKIN_AT;
    for (const { at, low } of drummer.beats) {
      if (!low) continue;
      const ring = fixedBox('drum-ring', x, skinY, plan.reach * 2, plan.reach * 2);
      layer.append(ring);
      animate(
        ring,
        [
          { opacity: 0, transform: 'scale(0.06)' },
          { opacity: 0.75, transform: 'scale(0.16)', offset: 0.1 },
          { opacity: 0, transform: 'scale(1)' },
        ],
        at,
        plan.reach / RING_SPEED,
      );
    }
    drawDrummer(layer, drummer, plan.duration);
  }
  return taken;
}

/** The three drummers of a win, with their feet on the top of the win sheet. */
export function planDrumWin(view: Size, floor: number, random: Random = Math.random): Drummer[] {
  const height = clamp(Math.min(floor * 0.42, view.width * 0.42), 84, 190);
  const gap = Math.min(view.width / 3.1, height * DRUMMER_ASPECT * 1.5);
  const paint = Math.floor(random() * CAT_FACES.length);
  return [0, 1, 2].map((index) => ({
    paint: paint + index * 2 + 1,
    x: view.width / 2 + (index - 1) * gap,
    y: floor - height / 2,
    height,
    beats: beatsOf(index),
  }));
}

const PAPER = ['#a81c2a', '#1b1411', '#1f7a3d', '#e8b531'] as const;

export function playDrumWin(
  layer: HTMLElement,
  view: Size,
  sound: (name: SoundCue['sound']) => void,
  random: Random = Math.random,
): void {
  whenSheetOpens(layer, (sheet) => {
    const floor = sheet ? sheet.top : view.height * 0.8;
    const drummers = planDrumWin(view, floor, random);
    for (const [index, drummer] of drummers.entries()) {
      const skin = { x: drummer.x, y: drummer.y - drummer.height / 2 + drummer.height * SKIN_AT };
      for (const [beat, { at }] of drummer.beats.filter(({ low }) => low).entries()) {
        const shards = Array.from({ length: 5 }, () => ({
          dx: (random() - 0.5) * drummer.height * 1.7,
          rise: drummer.height * (0.5 + random() * 0.8),
          size: 7 + random() * 5,
          turn: (random() - 0.5) * 900,
          ms: 1100 + random() * 500,
        }));
        flyShards(layer, 'drum-paper', '--paper', PAPER[(beat + index) % PAPER.length]!, skin, shards, floor - skin.y, at);
      }
      drawDrummer(layer, drummer, DRUMS_MS);
    }
    const variant = layer.dataset.variant;
    for (const cue of drumSounds(drummers)) {
      window.setTimeout(() => {
        if (layer.isConnected && layer.dataset.variant === variant) sound(cue.sound);
      }, cue.at);
    }
  });
}
