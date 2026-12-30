/**
 * What the holidays of several seasons share, so that each only has its own drawings and ideas: things that cross the
 * board in lanes, things that happen at spots on it, tiles that go, and the stage of a win. The build makes it a small
 * file of its own, season-kit-<hash>.js, that comes with the first season; the service worker keeps it with every season
 * (`seasonFiles` in public/sw.js), so keep the module's name.
 *
 * The planners are pure (tile centres and a random source in, timings out) so they can be tested.
 */
import type { SoundCue, VoiceCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import type { CelebrationContext } from './celebrations';
import { claimNearest } from './flight';
import { catArm, catCoat, catHold, catSitSvg, sitShoulder, type ArmLook, type FaceCoat, type SitPose } from './pets';
import { animate, fixedBox, knockTile, suckTile, tileCopy, whenSheetOpens, type SceneStage } from './scenes';
import type { Size } from './sweep';
import { FINALE_LEAD, FINALE_MS, jumpCats, playFinale, showOf } from './win-show';

export { firework } from './win-show';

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
          transform: `translate(${(way * size * 0.55 * step).toFixed(1)}px, ${(step % 2 === 1 ? -size * 0.75 : 0).toFixed(1)}px) rotate(${step === 0 ? 0 : step % 2 === 1 ? way * 16 : way * -10}deg)`,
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

/** Plays sounds at their times, unless the win is over by then. `voice` plays the recorded voices among them. */
export function cue(layer: HTMLElement, cues: readonly (SoundCue | VoiceCue)[], sound: (name: SoundCue['sound']) => void, voice?: (cue: VoiceCue) => void): void {
  const variant = layer.dataset.variant;
  for (const each of cues) {
    window.setTimeout(() => {
      if (!layer.isConnected || layer.dataset.variant !== variant) return;
      if ('voice' in each) voice?.(each);
      else sound(each.sound);
    }, each.at);
  }
}

/** Opens a scene that fills the page down to the win sheet, once the sheet is there. `floor` is the top of the sheet. */
export function openScene(
  ctx: CelebrationContext,
  look: string,
  ms: number,
  build: (scene: HTMLElement, view: Size, floor: number) => readonly (SoundCue | VoiceCue)[],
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
    // It stands on for the finale (win-show.ts), which begins just before the scene used to fade.
    const whole = ms + FINALE_MS - FINALE_LEAD;
    animate(scene, [{ opacity: 0 }, { opacity: 1, offset: 500 / whole }, { opacity: 1, offset: 1 - 600 / whole }, { opacity: 0 }], 0, whole);
    const cues = build(scene, view, floor);
    ctx.audio.readyTunes(cues);
    cue(layer, cues, (name) => ctx.audio.playEffect(name), ({ voice, rate, level }) => ctx.audio.playVoice(voice, rate, level));
    const show = showOf(layer.dataset.effect, layer.dataset.variant);
    const last = ms - FINALE_LEAD;
    keepWords(scene, last, whole - 300);
    if (!show.calm) {
      jumpCats(scene, last + 150);
      animate(scene, [{ scale: '1' }, { scale: '1.035', offset: 0.12 }, { scale: '1' }], last, 900, 'ease-out');
    }
    playFinale(layer, view, floor, show, last, (name) => ctx.audio.playEffect(name));
  });
}

/** The greeting stays up through the finale, and comes forward for it. */
function keepWords(scene: HTMLElement, last: number, until: number): void {
  for (const card of scene.querySelectorAll<HTMLElement>('.season-words')) {
    for (const showing of card.getAnimations()) {
      const timing = showing.effect?.getTiming();
      const from = Number(timing?.delay ?? 0);
      // Words that go before the scene does were meant to.
      if (from + Number(timing?.duration ?? 0) < last - 400) continue;
      showing.cancel();
      const long = until - from;
      animate(card, [{ opacity: 0 }, { opacity: 1, offset: 140 / long }, { opacity: 1, offset: 1 - 300 / long }, { opacity: 0 }], from, long);
      animate(card, [{ scale: '1' }, { scale: '1.16', offset: 0.4 }, { scale: '1.08' }], last, 700, 'ease-out');
    }
  }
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

/**
 * The sitting cat with something on or in front of it, 50 x 64. It may stand out of its box. One that holds something gets
 * a `pose` without the front legs that hold it, and those legs as arms in `extra` (`catArm` in pets.ts): four limbs, never six.
 */
export const dressedCat = (paint: number, extra: string, mood: 'calm' | 'happy' | 'scared' = 'happy', ears: 'up' | 'flat' = 'up', pose?: SitPose): string =>
  catSitSvg(paint, mood, ears, pose).replace(/<\/svg>$/, `${extra}</svg>`);
/**
 * A cat that holds up a pole: one paw is on the pole and the other waves, and it stands on its two hind paws. A front paw
 * left on the ground beside them, or the tail behind the arm, looks like a leg too many (owner, 2026-12-24).
 */
export const BEARING: SitPose = { front: 'none', tail: false };
/** The free arm of such a cat, up in the air on our left. */
export const waving = (coat: FaceCoat, look: ArmLook = {}): string => catArm(coat, sitShoulder(-1), [3.4, 15], { ...look, elbow: [6, 29] });
export const bearing = (coat: FaceCoat, pole: string): string => waving(coat) + catHold(coat, pole, [[1, [46, 35]]]);
/** Its width for a height of one. */
export const SITTING = 50 / 64;

/** Cats side by side in the room between two places, as many as fit and at most `most`, near the end that `from` is. */
export function lineUp(from: number, to: number, height: number, most: number): { x: number; height: number }[] {
  const step = height * SITTING * 1.02;
  const count = clamp(Math.floor(Math.abs(to - from) / step), 0, most);
  const way = Math.sign(to - from);
  return Array.from({ length: count }, (_, index) => ({ x: from + way * step * (index + 0.5), height }));
}

/* ---------- Whole plans ---------- */

/** A place on the board where something happens. */
export interface Spot {
  x: number;
  y: number;
  at: number;
}

/** What most new-puzzle scenes of the holidays come down to. */
export interface ScenePlan<V extends string> {
  variant: V;
  duration: number;
  /** The coat of the first cat; the others count on from it. */
  paint: number;
  passes: Pass[];
  spots: Spot[];
  hits: Hit[];
  sounds: SoundCue[];
  /** Recorded voices, if anyone calls. */
  voices?: VoiceCue[];
}

export const PLAN_MS = 6600;
const COATS = 7;

const blank = <V extends string>(variant: V, random: Random): ScenePlan<V> => ({ variant, duration: PLAN_MS, paint: Math.floor(random() * COATS), passes: [], spots: [], hits: [], sounds: [] });

/** Things that cross the board, and take the tiles as they reach them. */
export function crossingPlan<V extends string>(stage: SceneStage, random: Random, variant: V, rules: PassRules, sounds: (pass: Pass) => SoundCue[], front = 0.45, voices?: VoiceCue[]): ScenePlan<V> {
  const plan = blank(variant, random);
  plan.passes = planPasses(stage, random, rules);
  plan.hits = passHits(stage, plan.passes, random, plan.duration, front);
  plan.sounds = plan.passes.flatMap(sounds).sort((a, b) => a.at - b.at);
  if (voices) plan.voices = voices;
  return plan;
}

export interface SpotRules {
  count: number;
  /** Tiles that go at each, and how near they are, in tiles. */
  per: number;
  reach?: number;
  first?: number;
  last?: number;
  /** The tiles go to the spot itself. */
  inward?: boolean;
  /** How long after the spot begins its tiles go. */
  wait?: number;
}

/** Things that happen at spots all over the board, one after another, away from each other. */
export function spotPlan<V extends string>(stage: SceneStage, random: Random, variant: V, rules: SpotRules, sound: SoundCue['sound']): ScenePlan<V> {
  const plan = blank(variant, random);
  const { count, per, reach = 2.2, first = 400, last = PLAN_MS - GOING_MS - 300, inward = false, wait = 0 } = rules;
  const taken = new Set<number>();
  const size = stage.tiles[0]?.size ?? 0;
  for (let index = 0; index < count && stage.tiles.length > 0; index += 1) {
    // The best of a few: the one farthest from all so far.
    let best = stage.tiles[Math.floor(random() * stage.tiles.length)]!;
    let far = -1;
    for (let tries = 0; tries < 9; tries += 1) {
      const tile = stage.tiles[Math.floor(random() * stage.tiles.length)]!;
      const near = Math.min(...plan.spots.map((spot) => Math.hypot(spot.x - tile.x, spot.y - tile.y)), 1e6);
      if (near > far) [best, far] = [tile, near];
    }
    const at = lerp(first, last - wait, count === 1 ? 0 : index / (count - 1));
    const spot = { x: best.x, y: best.y, at };
    plan.spots.push(spot);
    plan.sounds.push({ at, sound });
    plan.hits.push(...spotHits(stage, taken, spot, per, size * reach, at + wait, inward ? { x: spot.x, y: spot.y } : undefined));
  }
  byTime(plan.hits);
  for (const hit of plan.hits) hit.at = Math.min(hit.at, PLAN_MS - GOING_MS);
  return plan;
}

/** Something at a spot: it pops up at `at`, stays for `ms` and goes. */
export function spotBox(layer: HTMLElement, className: string, x: number, y: number, width: number, height: number, html: string, at: number, ms: number): HTMLElement {
  const box = fixedBox(`season-spot ${className}`, x, y, width, height);
  box.innerHTML = html;
  layer.append(box);
  const soft = Math.min(0.25, 240 / ms);
  animate(box, [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1.1)', offset: soft }, { opacity: 1, transform: 'none', offset: Math.min(0.5, soft * 1.5) }, { opacity: 1, transform: 'none', offset: 1 - soft }, { opacity: 0, transform: 'scale(0.4)' }], at, ms, 'ease-out');
  return box;
}

/** An svg of its own, drawn over a box and as big as it. */
export const svg = (viewBox: string, body: string): string => `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">${body}</svg>`;

/** A cat's paw and arm that reaches up, 40 wide and `long`; the paw is at the top. Its far end must be off the page. */
export const reach = (fur: string, line: string, long = 120): string =>
  svg(`0 0 40 ${long}`, `<path d="M9 ${long} V24 C9 6 31 6 31 24 V${long} Z" fill="${fur}" stroke="${line}" stroke-width="2.4"/><path d="M15 10 V20 M20 8 V19 M25 10 V20" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/>`);

/** Where a thing in a paw is held, in parts of its box, and where the arm goes from there: 0 down, 90 left, 180 up, -90 right. */
export interface Hold {
  at: readonly [number, number];
  turn: number;
}
/** A paw is on its way this long before its moment, takes this long to come, and this long to go. */
const PAW_LEAD = 300;
const PAW_IN = 380;
const PAW_OUT = 420;

/** How a box goes that a paw brings from off the page at `at`, holds in its place, and takes away again `ms` later. */
export function pawWay(box: HTMLElement, view: Size, { at: [fx, fy], turn }: Hold, at: number, ms: number): void {
  const [left, top, width, height] = [box.style.left, box.style.top, box.style.width, box.style.height].map((value) => Number.parseFloat(value)) as [number, number, number, number];
  const angle = (turn * Math.PI) / 180;
  const [ux, uy] = [-Math.sin(angle), Math.cos(angle)];
  const [x, y] = [left + fx * width, top + fy * height];
  // Along the arm to the nearest edge of the page, and all of the thing past it.
  const out = (along: number, from: number, size: number) => (Math.abs(along) < 0.01 ? Infinity : (along > 0 ? size - from : from) / Math.abs(along));
  const far = Math.max(0, Math.min(out(ux, x, view.width), out(uy, y, view.height))) + Math.hypot(width, height) * 1.5;
  const away = `translate(${(ux * far).toFixed(1)}px, ${(uy * far).toFixed(1)}px)`;
  const span = PAW_LEAD + ms + PAW_OUT;
  animate(box, [
    { transform: away, offset: 0, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' },
    { transform: 'none', offset: PAW_IN / span },
    { transform: 'none', offset: (PAW_LEAD + ms) / span, easing: 'ease-in' },
    { transform: away, offset: 1 },
  ], at - PAW_LEAD, span);
}

/**
 * Something at a spot in the paw of a cat: nothing is held by nobody (owner, 2026-12-29). The arm brings it from off the
 * page, and takes it away `ms` after `at`. Gives the thing without the arm, which turns about the paw.
 */
export function pawBox(layer: HTMLElement, view: Size, className: string, x: number, y: number, width: number, height: number, html: string, paint: number, hold: Hold, at: number, ms: number): HTMLElement {
  const [fx, fy] = hold.at;
  const box = fixedBox(`season-spot ${className}`, x, y, width, height);
  const thing = document.createElement('div');
  thing.className = 'season-fill';
  thing.style.transformOrigin = `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`;
  thing.innerHTML = html;
  const wide = clamp(Math.max(width, height) * 0.32, 26, 60);
  const long = Math.round(Math.hypot(view.width, view.height) * 1.3);
  const { fur, line } = catCoat(paint);
  const arm = document.createElement('div');
  arm.className = 'season-arm';
  arm.style.cssText = `left:${(fx * width - wide / 2).toFixed(1)}px;top:${(fy * height - wide * 0.42).toFixed(1)}px;width:${wide.toFixed(1)}px;height:${long}px;transform-origin:50% ${(wide * 0.42).toFixed(1)}px;rotate:${hold.turn}deg`;
  arm.innerHTML = reach(fur, line, Math.round((long / wide) * 40));
  box.append(thing, arm);
  layer.append(box);
  pawWay(box, view, hold, at, ms);
  return thing;
}

/** Walks a cat seen from the side: its legs, and a little up and down. */
export function trot(box: Element, from: number, ms: number, step = 360): void {
  swing(box.querySelectorAll('.pet-leg'), from, ms, step);
}

/**
 * Walks a sitting cat that has a `pose` (ui/pets.ts), as it sits: its hind paws, the `pet-foot` groups, come up in turn,
 * one to a `step`, and the one that stands reaches down for the ground while the cat bobs.
 */
export function march(box: Element, from: number, ms: number, step = 420): void {
  const [up, down] = [{ transform: 'translateY(-6px)' }, { transform: 'translateY(2.2px)' }];
  for (const [index, foot] of [...box.querySelectorAll('.pet-foot')].entries()) {
    animate(foot, [{ transform: 'none' }, index % 2 ? up : down, { transform: 'none' }, index % 2 ? down : up, { transform: 'none' }], from, step * 2, 'ease-in-out', Math.max(1, Math.ceil(ms / (step * 2))));
  }
}

/* ---------- The flag on its pole, which Memorial Day and Veterans Day have ---------- */

/**
 * The flag of the United States as it is now, 190 x 100: thirteen stripes, and fifty stars on a union that is at the top beside
 * the pole. The pole is on our left. (Presidents' Day has the flag with thirteen stars, seasons/spring-2027/flag.ts.)
 */
export const STARS_AND_STRIPES = (() => {
  const stripe = 100 / 13;
  const [wide, tall] = [76, stripe * 7];
  const star = (x: number, y: number) => {
    const points = Array.from({ length: 10 }, (_, index) => {
      const [turn, far] = [(index * Math.PI) / 5, index % 2 ? 1.18 : 3.08];
      return `${(x + Math.sin(turn) * far).toFixed(2)} ${(y - Math.cos(turn) * far).toFixed(2)}`;
    });
    return `M${points.join('L')}Z`;
  };
  // Nine rows, of six stars and of five in turn.
  const stars = Array.from({ length: 9 }, (_, row) => Array.from({ length: row % 2 ? 5 : 6 }, (_each, index) => star((wide / 12) * (index * 2 + (row % 2 ? 2 : 1)), (tall / 10) * (row + 1))).join('')).join('');
  const red = Array.from({ length: 7 }, (_, index) => `M0 ${(index * 2 * stripe).toFixed(2)}h190v${stripe.toFixed(2)}h-190z`).join('');
  return svg('0 0 190 100', `<path d="M0 0H190V100H0Z" fill="#ffffff"/><path d="${red}" fill="#b22234"/><path d="M0 0H${wide}V${tall.toFixed(2)}H0Z" fill="#3c3b6e"/><path class="flag-stars" d="${stars}" fill="#ffffff"/><path d="M0 0H190V100H0Z" fill="none" stroke="#2a2440" stroke-width="1.6"/>`);
})();

export interface FlagPole {
  x: number;
  /** What it stands on, and how tall it is. */
  floor: number;
  height: number;
  flag: { width: number; height: number };
}

export function planFlagPole(x: number, floor: number, height: number, widest: number): FlagPole {
  const width = Math.min(height * 0.4, widest);
  return { x, floor, height, flag: { width, height: (width * 100) / 190 } };
}

/**
 * Where the top of the flag is on the page. At the `peak` it is under the ball of the pole. At `half` staff its middle is
 * half-way up the pole. `low` is where it is when it is hoisted: `clear` over the ground, which it never touches.
 */
export function flagTop({ floor, height, flag }: FlagPole, place: 'peak' | 'half' | 'low', clear = 0): number {
  if (place === 'peak') return floor - height * 0.965;
  if (place === 'half') return floor - height / 2 - flag.height / 2;
  return floor - clear - flag.height;
}

/** The pole and the flag on it: at `from` on the page at first, and drawn up or down to `to` in the time given. */
export function flagPole(scene: HTMLElement, pole: FlagPole, from: number, to: number, at: number, ms: number): HTMLElement {
  const { x, floor, height, flag } = pole;
  stand(scene, 'flag-pole', x, floor, 12, height, '<i></i><b></b>');
  const box = fixedBox('season-prop flag-on-pole', x + 2 + flag.width / 2, to + flag.height / 2, flag.width, flag.height);
  box.innerHTML = `<div class="season-fill">${STARS_AND_STRIPES}</div>`;
  scene.append(box);
  animate(box, [{ transform: `translateY(${(from - to).toFixed(1)}px)` }, { transform: 'none' }], at, ms, 'ease-in-out');
  // It moves in a light wind, and stays fast at the pole.
  animate(box.firstElementChild!, [{ transform: 'skewY(-2.5deg)' }, { transform: 'skewY(2.5deg) scaleX(0.965)' }, { transform: 'skewY(-2.5deg)' }], 0, 2100, 'ease-in-out', 6);
  return box;
}

/* ---------- Under the sea, in every holiday ---------- */

export const SEA_MS = 7600;

export interface SeaProp {
  /** The most pixels it may be tall; 320 without it. */
  tallest?: number;
  /** The most of the page it may be wide, as a share; 0.34 without it. */
  widest?: number;
  html: string;
  /** Where it stands, as a share of the page's width; its height as a share of the room; its width for a height of one. */
  at: number;
  height: number;
  wide: number;
  /** It hangs in the water this share of the room above the floor, and does not stand on it. */
  up?: number;
  className?: string;
  /** Added once it is there: a flame, a spin. */
  live?: (element: HTMLElement) => void;
}

/* ---------- Lights on a river and in the sky, which holidays of several seasons have ---------- */

export const RIVER_MS = 8600;
export const SKY_MS = 8400;

export interface RiverPlan {
  /** Where the water begins. */
  shore: number;
  /** The lights, the far ones first: where they float at first, how big, how far they go. */
  lights: { x: number; y: number; size: number; drift: number; at: number }[];
}

/** Lights that float along a river at night: small and close together far off, big in front. */
export function planRiver(view: Size, floor: number, random: Random): RiverPlan {
  const room = roomUnder(floor);
  const shore = floor - room * 0.56;
  const lights: RiverPlan['lights'] = [];
  for (let row = 0; row < 4; row += 1) {
    const deep = row / 3;
    const size = clamp(Math.min(room * 0.26, view.width * 0.2), 20, 92) * lerp(0.36, 1, deep);
    const y = lerp(shore + size * 0.9, floor - size * 0.12, deep ** 1.2);
    const count = Math.max(2, Math.round(view.width / (size * 2.3)));
    for (let index = 0; index < count; index += 1) {
      lights.push({ x: (view.width * (index + 0.5 + (random() - 0.5) * 0.36)) / count, y, size, drift: view.width * lerp(0.05, 0.13, deep), at: 400 + row * 260 + random() * 900 });
    }
  }
  return { shore, lights };
}

export interface RiverLook {
  look: string;
  /** What floats, `wide` wide for a height of one. */
  light: (index: number) => string;
  wide: number;
  sounds: readonly SoundCue[];
  /** Anything on the far shore, before the lights. */
  more?: (scene: HTMLElement, view: Size, plan: RiverPlan, room: number) => void;
}

export function playRiver(ctx: CelebrationContext, look: RiverLook, random: Random = Math.random): void {
  openScene(ctx, `is-river ${look.look}`, RIVER_MS, (scene, view, floor) => {
    const plan = planRiver(view, floor, random);
    const water = document.createElement('div');
    water.className = 'river-water';
    water.style.height = `${(floor - plan.shore).toFixed(1)}px`;
    scene.append(water);
    look.more?.(scene, view, plan, roomUnder(floor));
    for (const [index, { x, y, size, drift, at }] of plan.lights.entries()) {
      const glow = fixedBox('season-glow river-glow', 0, y + size * 0.1, size * 2.6, size * 1.8);
      scene.append(glow);
      const light = stand(scene, 'river-light', 0, y, size * look.wide, size, look.light(index));
      for (const part of [glow, light]) {
        animate(part, [{ transform: `translateX(${(x - drift).toFixed(1)}px)` }, { transform: `translateX(${(x + drift).toFixed(1)}px)` }], 0, RIVER_MS);
        animate(part, [{ opacity: 0 }, { opacity: part === glow ? 0.8 : 1 }], at, 900);
      }
      animate(light.firstElementChild!, [{ rotate: '-2.5deg', translate: '0 0' }, { rotate: '2.5deg', translate: '0 -3%' }, { rotate: '-2.5deg', translate: '0 0' }], 0, 2300 + (index % 5) * 210, 'ease-in-out', 4);
    }
    return look.sounds;
  });
}

/** A paper lantern that rises on its own warm air, 60 x 80. */
export const skyLantern = (color = '#ffd9a0', edge = '#a85a1c'): string =>
  svg('0 0 60 80', `<path d="M8 14 C8 2 52 2 52 14 L46 68 H14 Z" fill="${color}" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 8 L22 68 M42 8 L38 68" fill="none" stroke="${edge}" stroke-width="1.3" opacity="0.6"/><ellipse cx="30" cy="58" rx="13" ry="12" fill="#fff3b8" opacity="0.85"/><path d="M14 68 H46" stroke="${edge}" stroke-width="3.4" stroke-linecap="round"/><path d="M30 58 C34 64 35 68 30 73 C25 68 26 64 30 58 Z" fill="#ff9a2c"/>`);

export interface LanternSkyPlan {
  lanterns: { x: number; size: number; at: number; ms: number; sway: number }[];
}

export function planLanternSky(view: Size, floor: number, random: Random): LanternSkyPlan {
  const room = roomUnder(floor);
  const count = clamp(Math.round((view.width * room) / 9000), 14, 60);
  return {
    // The small ones, which are far off, first; the big ones pass in front.
    lanterns: Array.from({ length: count }, (_, index) => {
      const near = index / count;
      return { x: view.width * (((index * 0.618) % 1) * 0.94 + 0.03), size: clamp(Math.min(room, view.width) * lerp(0.07, 0.2, near), 12, 84), at: random() * 4300, ms: lerp(5200, 3900, near), sway: (random() - 0.5) * view.width * 0.12 };
    }),
  };
}

/** Lanterns that rise over the whole page. */
export function lanternSky(scene: HTMLElement, view: Size, floor: number, random: Random, lantern: (index: number) => string): void {
  for (const [index, { x, size, at, ms, sway }] of planLanternSky(view, floor, random).lanterns.entries()) {
    const box = fixedBox('season-prop sky-lantern', x, floor + size, size * 0.75, size);
    box.innerHTML = lantern(index);
    scene.append(box);
    const climb = floor + size * 2.2;
    animate(box, [0, 0.25, 0.5, 0.75, 1].map((share) => ({ transform: `translate(${(Math.sin(share * 6 + index) * sway * 0.4 + sway * share).toFixed(1)}px, ${(-climb * share).toFixed(1)}px) rotate(${(Math.sin(share * 7 + index) * 5).toFixed(1)}deg)` })), at, ms);
    animate(box, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], at, ms);
  }
}
