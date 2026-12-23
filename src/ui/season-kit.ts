/**
 * What the holidays of several seasons share, so that each only has its own drawings and ideas: things that cross the
 * board in lanes, things that happen at spots on it, tiles that go, and the stage of a win. The build makes it a small
 * file of its own, season-kit-<hash>.js, that comes with the first season; the service worker keeps it with every season
 * (`seasonFiles` in public/sw.js), so keep the module's name.
 *
 * The planners are pure (tile centres and a random source in, timings out) so they can be tested.
 */
import type { SoundCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import type { CelebrationContext } from './celebrations';
import { claimNearest } from './flight';
import { catSitSvg } from './pets';
import { animate, fixedBox, knockTile, suckTile, tileCopy, whenSheetOpens, type SceneStage } from './scenes';
import type { Size } from './sweep';

export type Random = () => number;
type Point = { x: number; y: number };

/** The most tiles a scene takes: enough to clear the board to the eye, few enough to stay smooth. */
export const MOST_TILES = 66;
/** How long a tile is on its way once it goes. */
export const GOING_MS = 900;

/* ---------- The board ---------- */

export interface BoardBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

/** The part of the board that is on screen. */
export function boardOf({ board, table }: SceneStage): BoardBox {
  const box = board ?? table;
  const left = Math.max(box.left, table.left);
  const right = Math.min(box.right, table.right);
  const top = Math.max(box.top, table.top);
  const bottom = Math.min(box.bottom, table.bottom);
  return { left, right, top, bottom, width: right - left, height: bottom - top };
}

/** Something that crosses the board. */
export interface Pass {
  /** 1 goes to our right. */
  way: 1 | -1;
  /** Its middle, at first and at last: out of sight both times. */
  from: number;
  to: number;
  enterAt: number;
  exitAt: number;
  /** What it stands on, and its size. */
  floor: number;
  width: number;
  height: number;
  lane: number;
}

export interface PassRules {
  /** Its height for a width of one. */
  aspect: number;
  /** The share of its lane it fills, and the most of the board's width it takes. */
  fill?: number;
  widest?: number;
  /** What follows it, in widths. */
  tail?: number;
  lanes?: number;
  /** Lane by lane on the way down, or the top, the bottom and then the middle. */
  order?: 'down' | 'sides';
  /** Each crossing takes this long, and the next starts this much later. */
  ms: number;
  every: number;
  start?: number;
}

/** Crossings from one side to the other and back, one for each lane. */
export function planPasses(stage: SceneStage, random: Random, rules: PassRules): Pass[] {
  const box = boardOf(stage);
  const { aspect, fill = 0.86, widest = 0.5, tail = 0, lanes = 3, order = 'down', ms, every, start = 150 } = rules;
  const tall = box.height / lanes;
  const width = Math.min((tall * fill) / aspect, box.width * widest);
  const first: 1 | -1 = random() < 0.5 ? 1 : -1;
  const places = order === 'sides' && lanes === 3 ? [0, 2, 1] : Array.from({ length: lanes }, (_, index) => index);
  const out = width * (0.62 + tail);
  return places.map((lane, turn) => {
    const way = (turn % 2 === 0 ? first : -first) as 1 | -1;
    const enterAt = start + turn * every;
    return {
      way,
      from: way === 1 ? box.left - width * 0.62 : box.right + width * 0.62,
      to: way === 1 ? box.right + out : box.left - out,
      enterAt,
      exitAt: enterAt + ms,
      floor: box.top + tall * (lane + 1),
      width,
      height: width * aspect,
      lane: tall,
    };
  });
}

/** A tile that goes: when, and what sent it. */
export interface Hit {
  tile: number;
  at: number;
  fromX: number;
  way: 1 | -1;
  /** Where it goes to, for tiles that are drawn to something. */
  to?: Point;
}

export const byTime = (hits: Hit[]): Hit[] => hits.sort((a, b) => a.at - b.at || a.tile - b.tile);

/** The tiles that crossings take, each as they reach it. `front` is how far ahead of its middle, in widths. */
export function passHits(stage: SceneStage, passes: readonly Pass[], random: Random, until: number, front = 0.45): Hit[] {
  const share = Math.min(0.62, MOST_TILES / Math.max(1, stage.tiles.length));
  const hits: Hit[] = [];
  for (const { way, from, to, enterAt, exitAt, floor, lane, width } of passes) {
    for (const [tile, { x, y }] of stage.tiles.entries()) {
      if (y > floor || y <= floor - lane || random() >= share) continue;
      const reached = clamp((x - way * width * front - from) / (to - from), 0, 1);
      hits.push({ tile, at: Math.min(lerp(enterAt, exitAt, reached), until - GOING_MS), fromX: x - way * width, way });
    }
  }
  return byTime(hits).slice(0, MOST_TILES);
}

/** Up to `count` tiles around a spot, the nearest first. They are then in `taken`. */
export function spotHits(stage: SceneStage, taken: Set<number>, spot: Point, count: number, reach: number, at: number, to?: Point): Hit[] {
  const hits: Hit[] = [];
  for (let index = 0; index < count && taken.size < MOST_TILES; index += 1) {
    const tile = claimNearest(stage.tiles, taken, spot.x, spot.y, reach);
    if (tile < 0) break;
    hits.push({ tile, at: at + index * 35, fromX: spot.x, way: stage.tiles[tile]!.x < spot.x ? -1 : 1, ...(to ? { to } : {}) });
  }
  return hits;
}

/**
 * How tiles go: `knock` jumps and falls, `toss` is thrown high, `lift` floats up and away, `follow` dances off behind
 * what passed, `gather` is drawn to a point.
 */
export type Going = 'knock' | 'toss' | 'lift' | 'follow' | 'gather';

/** Plays the tiles that go, and returns the real ones, for the app to hide. */
export function playHits(layer: HTMLElement, stage: SceneStage, cells: readonly HTMLElement[], hits: readonly Hit[], going: Going): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const { tile: index, at, fromX, way, to } of hits) {
    const tile = stage.tiles[index];
    const cell = cells[index];
    if (!tile || !cell) continue;
    taken.add(cell);
    if (going === 'knock' || going === 'toss') {
      knockTile(layer, cell, tile, fromX, at, stage.table.bottom, index, going === 'toss' ? 2.6 : 1.2, GOING_MS - 20);
      continue;
    }
    if (going === 'gather' && to) {
      suckTile(layer, cell, tile, to, at);
      continue;
    }
    const copy = tileCopy(cell, tile);
    layer.append(copy);
    const { size } = tile;
    const spin = ((index * 53) % 70) - 35;
    if (going === 'follow') {
      const hops = 3;
      animate(
        copy,
        Array.from({ length: hops * 2 + 1 }, (_, step) => ({
          transform: `translate(${(way * size * 0.55 * step).toFixed(1)}px, ${(step % 2 === 1 ? -size * 0.75 : 0).toFixed(1)}px) rotate(${step % 2 === 1 ? way * 16 : way * -10}deg)`,
          opacity: step < hops * 2 - 1 ? 1 : step === hops * 2 ? 0 : 0.8,
          easing: step % 2 === 0 ? 'ease-out' : 'ease-in',
        })),
        at,
        GOING_MS,
      );
      continue;
    }
    animate(
      copy,
      [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${(way * size * 0.35).toFixed(1)}px, ${(-size * 1.3).toFixed(1)}px) rotate(${(spin * 0.5).toFixed(0)}deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${(-way * size * 0.3).toFixed(1)}px, ${(-size * 3.4).toFixed(1)}px) rotate(${spin}deg) scale(0.7)`, opacity: 0 },
      ],
      at,
      GOING_MS,
      'ease-in',
    );
  }
  return taken;
}

/** A box that crosses the board with a pass. What is in it is drawn facing our right. */
export function passBox(layer: HTMLElement, pass: Pass, className: string, html: string, hops = 0, lift = 0.1): HTMLElement {
  const { way, from, to, enterAt, exitAt, floor, width, height } = pass;
  const box = fixedBox(`season-pass ${className}`, 0, floor - height / 2, width, height);
  box.innerHTML = html;
  layer.append(box);
  const span = exitAt - enterAt;
  const steps = Math.max(1, hops * 4);
  animate(
    box,
    Array.from({ length: steps + 1 }, (_, step) => {
      const air = (step % 4) / 4;
      return { transform: `translate(${lerp(from, to, step / steps).toFixed(1)}px, ${(-height * lift * 4 * air * (1 - air)).toFixed(1)}px) scaleX(${way})` };
    }),
    enterAt,
    span,
  );
  animate(box, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], enterAt, span);
  return box;
}

/** Legs that swing about their tops, one against the other, as in a walk or a run. */
export function swing(legs: Iterable<Element>, from: number, ms: number, step: number, far = 20): void {
  for (const [index, leg] of [...legs].entries()) {
    const turn = index % 4 === 0 || index % 4 === 3 ? far : -far;
    animate(leg, [{ rotate: `${-turn}deg` }, { rotate: `${turn}deg` }, { rotate: `${-turn}deg` }], from, step, 'ease-in-out', Math.max(1, Math.ceil(ms / step)));
  }
}

/* ---------- The wins ---------- */

/** Plays sounds at their times, unless the win is over by then. */
export function cue(layer: HTMLElement, cues: readonly SoundCue[], sound: (name: SoundCue['sound']) => void): void {
  const variant = layer.dataset.variant;
  for (const { at, sound: name } of cues) {
    window.setTimeout(() => {
      if (layer.isConnected && layer.dataset.variant === variant) sound(name);
    }, at);
  }
}

/** Opens a scene that fills the page down to the win sheet, once the sheet is there. `floor` is the top of the sheet. */
export function openScene(
  ctx: CelebrationContext,
  look: string,
  ms: number,
  build: (scene: HTMLElement, view: Size, floor: number) => readonly SoundCue[],
): void {
  const { layer } = ctx;
  const view = { width: layer.clientWidth || window.innerWidth, height: layer.clientHeight || window.innerHeight };
  whenSheetOpens(layer, (sheet) => {
    const floor = sheet ? sheet.top : view.height * 0.75;
    const scene = document.createElement('div');
    scene.className = `season-scene ${look}`;
    // It ends at the win sheet.
    scene.style.height = `${(floor + 2).toFixed(1)}px`;
    layer.append(scene);
    animate(scene, [{ opacity: 0 }, { opacity: 1, offset: 0.07 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], 0, ms);
    cue(layer, build(scene, view, floor), (name) => ctx.audio.playEffect(name));
  });
}

/** The words of a win take this much height, and stand here. */
export const WORDS = 44;
export const WORDS_Y = WORDS / 2 + 4;
/** How much height a win has under the words. */
export const roomUnder = (floor: number): number => floor - WORDS - 10;

/** Something in a win that stands on the sheet: `x` is its middle and `floor` its foot. */
export function stand(scene: HTMLElement, className: string, x: number, floor: number, width: number, height: number, html: string): HTMLElement {
  const box = fixedBox(`season-prop ${className}`, x, floor - height / 2 + 1, width, height);
  box.innerHTML = html;
  scene.append(box);
  return box;
}

/** It comes up from behind the win sheet. `over` is how much of it stands above its box. */
export function riseUp(element: Element, at: number, ms = 600, over = 0): void {
  animate(element, [{ transform: `translateY(${(104 + over * 100).toFixed(0)}%)` }, { transform: 'translateY(-5%)', offset: 0.72 }, { transform: 'none' }], at, ms, 'ease-out');
}

export interface FallRules {
  count: number;
  size: readonly [number, number];
  /** The first and the last one start in this time, and take this long. */
  from: number;
  to: number;
  ms: number;
  drift?: number;
  turn?: number;
  /** They rise instead. */
  up?: boolean;
}

/** Small things that fall over the whole width, not in clumps: petals, leaves, paper. */
export function fall(scene: HTMLElement, floor: number, random: Random, rules: FallRules, make: (index: number) => { className: string; html?: string; color?: string }): void {
  const { count, size, from, to, ms, drift = 90, turn = 400, up = false } = rules;
  for (let index = 0; index < count; index += 1) {
    const { className, html = '', color } = make(index);
    const piece = document.createElement('div');
    const wide = lerp(size[0], size[1], random());
    piece.className = `season-fall ${className}`;
    piece.style.cssText = `left:${(((index + random()) / count) * 100).toFixed(1)}%;width:${wide.toFixed(1)}px;height:${wide.toFixed(1)}px${color ? `;background:${color}` : ''}`;
    piece.innerHTML = html;
    scene.append(piece);
    const side = (random() - 0.5) * 2 * drift;
    const spin = (random() - 0.5) * 2 * turn;
    const [start, end] = up ? [floor + 10, -30] : [-30, floor + 8];
    animate(
      piece,
      [
        { transform: `translate(0, ${start.toFixed(0)}px) rotate(0deg)`, opacity: 0 },
        { opacity: 1, offset: 0.1 },
        { transform: `translate(${(side * 0.8).toFixed(0)}px, ${lerp(start, end, 0.45).toFixed(0)}px) rotate(${(spin * 0.45).toFixed(0)}deg)`, opacity: 1, offset: 0.45 },
        { opacity: 1, offset: 0.88 },
        { transform: `translate(${(side * 0.4).toFixed(0)}px, ${end.toFixed(0)}px) rotate(${spin.toFixed(0)}deg)`, opacity: 0 },
      ],
      lerp(from, to, random()),
      ms * lerp(0.9, 1.15, random()),
    );
  }
}

/** One firework: a rocket that climbs from `floor`, and a burst of sparks at `at`. */
export function firework(scene: HTMLElement, x: number, y: number, floor: number, size: number, color: string, at: number): void {
  const rocket = fixedBox('season-rocket', x, y, 3, 14);
  rocket.style.background = color;
  scene.append(rocket);
  const climb = 520;
  animate(rocket, [{ transform: `translateY(${(floor - y).toFixed(0)}px)`, opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: 'none', opacity: 1, offset: 0.98 }, { transform: 'none', opacity: 0 }], at - climb, climb, 'ease-out');
  const flash = fixedBox('season-flash', x, y, size * 1.3, size * 1.3);
  flash.style.setProperty('--spark', color);
  scene.append(flash);
  animate(flash, [{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 0.8, transform: 'scale(1)', offset: 0.15 }, { opacity: 0, transform: 'scale(1.1)' }], at, 900, 'ease-out');
  const rays = 14;
  for (let ray = 0; ray < rays; ray += 1) {
    const spark = fixedBox('season-spark', x, y, clamp(size * 0.06, 4, 10), clamp(size * 0.06, 4, 10));
    spark.style.background = ray % 2 === 0 ? color : '#fff3c4';
    scene.append(spark);
    const turn = (ray / rays) * Math.PI * 2;
    const far = (size / 2) * (ray % 2 === 0 ? 1 : 0.62);
    const [dx, dy] = [Math.cos(turn) * far, Math.sin(turn) * far];
    animate(
      spark,
      [
        { transform: 'scale(0.4)', opacity: 0 },
        { opacity: 1, offset: 0.04 },
        { transform: `translate(${(dx * 0.9).toFixed(1)}px, ${(dy * 0.9).toFixed(1)}px)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx.toFixed(1)}px, ${(dy + size * 0.16).toFixed(1)}px) scale(0.5)`, opacity: 0 },
      ],
      at,
      1250,
      'cubic-bezier(0.1, 0.8, 0.4, 1)',
    );
  }
}

/** The sitting cat with something on or in front of it, 50 x 64. It may stand out of its box. */
export const dressedCat = (paint: number, extra: string, mood: 'calm' | 'happy' | 'scared' = 'happy', ears: 'up' | 'flat' = 'up'): string =>
  catSitSvg(paint, mood, ears).replace(/<\/svg>$/, `${extra}</svg>`);
/** Its width for a height of one. */
export const SITTING = 50 / 64;
