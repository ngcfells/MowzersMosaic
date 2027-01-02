/**
 * Festivus, December 23: a plain pole with nothing on it, complaints, and feats of strength, all done the cats' own way. The two
 * scenes here are not those of the Daily Puzzle of that day (daily/12/12-23.ts). No words, names or faces of any show.
 *
 * - New puzzle: a cat carries a long pole through and is called from behind, from in front, and from all sides. It turns round to
 *   look every time, and the pole turns with it. Or cats in sweatbands warm up: each presses a block over its head, and the tiles
 *   round it are thrown high.
 * - Win: two strong cats cannot lift the pole with everybody on it. The kitten does it with one paw. Under the sea there is a
 *   plain pillar, and everybody wears a sweatband.
 */
import type { SoundCue, VoiceCue } from '../../audio/engine';
import { patched } from '../../ui/coat-marks';
import { tailRoot } from '../../ui/tabby-marks';
import { clamp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, MOWZER, catCoat, catHold, type FaceCoat, type Reach } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import {
  GOING_MS, MOST_TILES, PLAN_MS, SITTING, WORDS_Y, boardOf, byTime, dressedCat, openScene, playHits, riseUp, roomUnder, spotBox, spotPlan, stand,
  svg, waving,
  type Hit, type Random, type ScenePlan
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type LongPoleVariant = ShuffleVariant<'long-pole'>;

const LINE = '#2c3038';
export const FESTIVUS_GREETING = 'Happy Festivus!';
/** Bare metal, with its light across it. */
const metal = (way: string): string => `linear-gradient(${way}, #8c959f, #f6fafc 36%, #aeb8c2 70%, #77818c)`;

const BANDS = ['#c8434e', '#3f7fbf', '#e8a92c'] as const;
const sweatband = (index: number): string =>
  `<path d="M12.400 14 C19 9 31 9 37.600 14 L38 18.400 C31 13.400 19 13.400 12 18.400 Z" fill="${BANDS[index % BANDS.length]}" stroke="${LINE}" stroke-width="1.300" stroke-linejoin="round"/><path d="M13 16.200 C20 11.400 30 11.400 37 16.200" fill="none" stroke="#ffffff" stroke-width="1"/>`;

/* ---------- The new puzzle ---------- */

export interface LongPolePlan extends ScenePlan<LongPoleVariant> {
  /** Where the cat stands and turns, how long its pole is, and how long the cat is from above. */
  middle: { x: number; y: number };
  pole: number;
  cat: number;
  /** The heads that call. */
  callers: { x: number; y: number; size: number; at: number; until: number }[];
}

/** Each turn: when it begins, how long it takes, and from which angle to which. 0 is up the page, and it counts with the clock. */
export const TURNS = [
  { at: 1550, ms: 900, from: 0, to: 180 },
  { at: 3100, ms: 900, from: 180, to: 0 },
  { at: 4550, ms: 1100, from: 0, to: 360 },
] as const;
const IN_AT = 100;
const STANDS_AT = 1250;
const LEAVES_AT = 5800;

/** The time at which an end of the pole is over what lies at `angle` (0 to 360) from the middle, in a turn. In the whole turn that is twice. */
export function reachedAt(turn: number, angle: number, second = false): number {
  const { at, ms, from, to } = TURNS[turn]!;
  // The pole has two ends, so half a turn does for every tile.
  const half = angle % 180;
  if (to === 360) return at + (ms * (half + (second ? 180 : 0))) / 360;
  return at + (ms * (from < to ? half : 180 - half)) / 180;
}

/** A cat that warms up is there this long, and its block is up this much after it came. */
const WARM_MS = 1700;
const PRESS_AT = 700;

export function planLongPole(stage: SceneStage, random: Random = Math.random, variant: LongPoleVariant = 'mind-the-pole'): LongPolePlan {
  if (variant === 'warm-up') {
    const plan = spotPlan(stage, random, variant, { count: 8, per: 8, reach: 2.8, wait: PRESS_AT, last: PLAN_MS - 1000 }, 'clank');
    // Heard when the block is up.
    const sounds = plan.spots.flatMap(({ at }): SoundCue[] => [{ at: at + 60, sound: 'hop' }, { at: at + PRESS_AT, sound: 'clank' }]);
    return { ...plan, sounds, middle: { x: 0, y: 0 }, pole: 0, cat: clamp((stage.tiles[0]?.size ?? 30) * 3.2, 88, 170), callers: [] };
  }
  const box = boardOf(stage);
  const middle = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 };
  const pole = Math.min(Math.hypot(box.width, box.height) * 0.94, box.height * 1.15);
  const size = stage.tiles[0]?.size ?? 30;
  const near = stage.tiles.map(({ x, y }, tile) => ({ tile, x, dx: x - middle.x, dy: y - middle.y })).filter(({ dx, dy }) => Math.hypot(dx, dy) <= pole / 2);
  const share = Math.min(0.85, (MOST_TILES * 1.1) / Math.max(1, near.length));
  const hits: Hit[] = [];
  for (const { tile, x, dx, dy } of near) {
    if (random() >= share) continue;
    const turn = Math.floor(random() * TURNS.length);
    const angle = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    const { from, to } = TURNS[turn]!;
    // With the clock an end goes to our right over the middle and to our left under it, and against the clock the other way.
    const way = dy <= 0 === from < to ? 1 : -1;
    hits.push({ tile, at: Math.min(reachedAt(turn, angle, random() < 0.5), PLAN_MS - GOING_MS), fromX: x - way * size, way });
  }
  const head = clamp(size * 1.7, 44, 84);
  const caller = (side: 1 | -1, y: number, at: number, until: number) => ({ x: middle.x + side * box.width * 0.3, y, size: head, at, until });
  return {
    variant,
    duration: PLAN_MS,
    paint: Math.floor(random() * CAT_FACES.length),
    passes: [],
    spots: [],
    hits: byTime(hits).slice(0, MOST_TILES),
    sounds: TURNS.flatMap(({ at, ms }): SoundCue[] => [{ at, sound: 'whoosh' }, { at: at + ms * 0.5, sound: 'clank' }]),
    voices: [{ at: 1100, voice: 'meow', rate: 1, level: 0.5 }, { at: 2600, voice: 'meow', rate: 1.15, level: 0.5 }, { at: 4100, voice: 'trill', rate: 1, level: 0.5 }],
    middle,
    pole,
    cat: clamp(size * 3.6, 96, 176),
    callers: [
      caller(1, box.bottom - head * 0.5, 1050, TURNS[0].at + 250),
      caller(-1, box.top + head * 0.5, 2550, TURNS[1].at),
      caller(-1, box.bottom - head * 0.5, 4000, TURNS[2].at),
      caller(1, box.top + head * 0.5, 4150, TURNS[2].at),
    ],
  };
}

/** The paw of the cat that has the pole, over the pole. */
const polePaw = ({ fur, line, muzzle }: FaceCoat): string =>
  svg('0 0 60 96', `<ellipse cx="46.500" cy="41" rx="8" ry="5.800" fill="${muzzle ?? fur}" stroke="${line}" stroke-width="2"/><path d="M49.500 38.400 H53.600 M50 41 H54.400 M49.500 43.600 H53.600" stroke="${line}" stroke-width="1.200" stroke-linecap="round"/>`);

/** A cat on its way up the page, seen from above, 60 x 96, with a red collar: three paws walk, and the fourth has the pole (`polePaw`). */
function fromAbove({ fur, line, mark, muzzle, marks }: FaceCoat): string {
  const back = 'M16 38 C10 52 10 72 20 79 C26 82 34 82 40 79 C50 72 50 52 44 38 Z';
  const head = 'M12 22 C12 10 22 5 30 5 C38 5 48 10 48 22 C48 32 40 37 30 37 C20 37 12 32 12 22 Z';
  const s = `stroke="${line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const paw = (x: number, y: number) => `<g class="pet-leg"><ellipse cx="${x}" cy="${y}" rx="5.600" ry="7.600" fill="${muzzle ?? fur}" ${s}/></g>`;
  const tail = 'd="M30 76 C30 92 46 80 48 93" fill="none" stroke-linecap="round"';
  const collar = 'd="M16 37 C22 43 38 43 44 37" fill="none" stroke-linecap="round"';
  const whiskers = '<path d="M16 9 L5 5 M15 12 L3 12 M44 9 L55 5 M45 12 L57 12"';
  return svg(
    '0 0 60 96',
    `${paw(12, 40)}${paw(12, 70)}${paw(48, 72)}` +
      `<path ${tail} stroke="${line}" stroke-width="8.600"/><path ${tail} stroke="${marks?.tail ?? fur}" stroke-width="5"/>` +
      `<path d="${back}" fill="${fur}" ${s}/>` +
      patched(back, marks?.top, s, 'translate(8 -18) scale(0.44)') +
      tailRoot('M30 76 C30 92 46 80 48 93', 5, marks?.tail ?? fur, 31, '', marks?.tail ? 13 : 0) +
      (mark ? `<path d="M22 50 C27 53 33 53 38 50 M19 60 C26 64 34 64 41 60 M21 70 C27 73 33 73 39 70" fill="none" stroke="${mark}" stroke-width="3.400" stroke-linecap="round"/>` : '') +
      `<path ${collar} stroke="${LINE}" stroke-width="6.400"/><path ${collar} stroke="#c8434e" stroke-width="3.800"/>` +
      `<path d="M13 20 L6 38 L25 34 Z" fill="${marks?.ears?.[0] ?? mark ?? fur}" ${s}/><path d="M47 20 L54 38 L35 34 Z" fill="${marks?.ears?.[1] ?? mark ?? fur}" ${s}/>` +
      `<path d="${head}" fill="${fur}" ${s}/>` +
      patched(head, marks?.face, s, 'translate(30 20) scale(18 -17)') +
      (mark ? `<path d="M25 27 V34 M30 25 V34 M35 27 V34" stroke="${mark}" stroke-width="2.600" stroke-linecap="round"/>` : '') +
      `<g fill="#f4f0c8" stroke="${line}" stroke-width="1.200"><ellipse cx="22.600" cy="15" rx="4" ry="4.400"/><ellipse cx="37.400" cy="15" rx="4" ry="4.400"/></g><ellipse cx="22.600" cy="13.800" rx="1.800" ry="2.800" fill="#22242c"/><ellipse cx="37.400" cy="13.800" rx="1.800" ry="2.800" fill="#22242c"/>` +
      `<path d="M27 5.600 H33 L30 9.600 Z" fill="#e88a93" stroke="${line}" stroke-width="1"/>${whiskers} stroke="${line}" stroke-width="1.200" stroke-linecap="round"/>`,
  );
}

/** The cat with its block at its chest, and with it over its head. */
function weightlifter(paint: number, index: number, up: boolean): string {
  const coat = catCoat(paint);
  const top = up ? -24 : 28;
  const block = `<path d="M8 ${top} H42 V${top + 18} H8 Z" fill="#8f9ba6" stroke="${LINE}" stroke-width="1.800" stroke-linejoin="round"/><path d="M11 ${top + 3.4} H39" stroke="#e4ebf0" stroke-width="2" stroke-linecap="round"/><path d="M17 ${top + 11} H33" stroke="${LINE}" stroke-width="2.400" stroke-linecap="round"/>`;
  const arms: readonly Reach[] = up ? [[-1, [6, top + 16], [6, 16]], [1, [44, top + 16], [44, 16]]] : [[-1, [11, top + 14]], [1, [39, top + 14]]];
  return dressedCat(paint, sweatband(index) + catHold(coat, block, arms), up ? 'happy' : 'calm', 'up', { front: 'none', tail: false });
}

function playWarmUp(layer: HTMLElement, { spots, cat, paint }: LongPolePlan, page: number): void {
  const half = (cat * SITTING) / 2 + 4;
  for (const [index, { x, y, at }] of spots.entries()) {
    const box = spotBox(layer, 'warm-up', clamp(x, half, page - half), y, cat * SITTING, cat, `<div class="warm-low">${weightlifter(paint + index, index, false)}</div><div class="warm-high">${weightlifter(paint + index, index, true)}</div>`, at, WARM_MS);
    const [low, high] = box.children;
    const press = PRESS_AT / WARM_MS;
    animate(low!, [{ opacity: 1, transform: 'none', offset: 0 }, { opacity: 1, transform: 'none', offset: press * 0.55 }, { opacity: 1, transform: 'scale(1.08, 0.8)', offset: press * 0.95 }, { opacity: 0, transform: 'scale(1.08, 0.8)', offset: press }, { opacity: 0, transform: 'none', offset: 1 }], at, WARM_MS);
    animate(high!, [{ opacity: 0, transform: 'scale(1.08, 0.8)', offset: 0 }, { opacity: 0, transform: 'scale(1.08, 0.8)', offset: press * 0.95 }, { opacity: 1, transform: 'scale(1.04, 0.86)', offset: press }, { opacity: 1, transform: 'scale(0.96, 1.08)', offset: press + 0.08 }, { opacity: 1, transform: 'none', offset: press + 0.16 }, { opacity: 1, transform: 'rotate(-4deg)', offset: press + 0.28 }, { opacity: 1, transform: 'rotate(4deg)', offset: press + 0.4 }, { opacity: 1, transform: 'none', offset: 1 }], at, WARM_MS);
  }
}

export function playLongPole(layer: HTMLElement, plan: LongPolePlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  if (plan.variant === 'warm-up') {
    const thrown = playHits(layer, stage, cells, plan.hits, 'toss');
    playWarmUp(layer, plan, stage.view.width);
    return thrown;
  }
  const taken = playHits(layer, stage, cells, plan.hits, 'knock');
  const { middle, pole, cat, paint, callers } = plan;
  for (const [index, { x, y, size, at, until }] of callers.entries()) {
    // A whole cat that waves, at the upper or the lower edge of the board.
    const tall = size * 1.8;
    const sits = y < middle.y ? y - size * 0.4 + tall / 2 : y + size * 0.5 - tall / 2;
    const caller = fixedBox('season-spot pole-caller', x, sits, tall * SITTING, tall);
    const coat = paint + index + 2;
    caller.innerHTML = dressedCat(coat, waving(catCoat(coat)), 'happy', 'up', { front: 'right' });
    layer.append(caller);
    // It comes up and calls, and is down again before the pole is there.
    animate(caller, [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.25 }, { opacity: 1, transform: 'rotate(-9deg)', offset: 0.45 }, { opacity: 1, transform: 'rotate(9deg)', offset: 0.65 }, { opacity: 1, transform: 'none', offset: 0.85 }, { opacity: 0, transform: 'scale(1.1, 0.1)' }], at, until - at);
  }
  const wide = (cat * 60) / 96;
  const thick = Math.max(9, cat * 0.085);
  const walker = fixedBox('season-spot pole-bearer', middle.x, middle.y, wide, cat);
  walker.innerHTML = `<div class="season-fill">${fromAbove(catCoat(paint))}<div class="long-pole" style="left:${(wide * 0.72).toFixed(1)}px;top:${((cat - pole) / 2).toFixed(1)}px;width:${thick.toFixed(1)}px;height:${pole.toFixed(1)}px;background:${metal('90deg')}"></div><div class="pole-paw">${polePaw(catCoat(paint))}</div></div>`;
  layer.append(walker);
  // The pole comes in before the cat does, and is out of sight after it.
  const below = stage.view.height - middle.y + pole / 2 + cat / 2;
  const above = middle.y + pole / 2 + cat / 2;
  const share = (at: number) => at / PLAN_MS;
  animate(walker, [
    { transform: `translateY(${below.toFixed(1)}px)`, offset: 0 },
    { transform: `translateY(${below.toFixed(1)}px)`, offset: share(IN_AT), easing: 'ease-out' },
    { transform: 'none', offset: share(STANDS_AT) },
    { transform: 'none', offset: share(LEAVES_AT), easing: 'ease-in' },
    { transform: `translateY(${(-above).toFixed(1)}px)`, offset: 1 },
  ], 0, PLAN_MS);
  // It stops, looks where it was called from, and swings a little past every time.
  const looks = TURNS.flatMap(({ at, ms, from, to }): Keyframe[] => [
    { rotate: `${from}deg`, offset: share(at) },
    { rotate: `${to}deg`, offset: share(at + ms) },
    { rotate: `${to + Math.sign(to - from) * 7}deg`, offset: share(at + ms + 60), easing: 'ease-in-out' },
    { rotate: `${to}deg`, offset: share(at + ms + 140) },
  ]);
  animate(walker.firstElementChild!, [{ rotate: '0deg', offset: 0 }, ...looks, { rotate: '360deg', offset: 1 }], 0, PLAN_MS);
  const [front, back] = [{ transform: 'translateY(-5px)' }, { transform: 'translateY(5px)' }];
  for (const [index, leg] of [...walker.querySelectorAll('.pet-leg')].entries()) animate(leg, index % 2 ? [front, back, front] : [back, front, back], 0, 320, 'ease-in-out', Math.ceil(PLAN_MS / 320));
  return taken;
}

/* ---------- The win ---------- */

export const FEAT_MS = 9200;
/** How far over the ground a kitten holds what is on its raised paw, for a kitten's height of one. */
export const REACH_UP = 76 / 64;
/** The kitten is this low when it takes hold. */
const CROUCH = 0.5;
const [FIRST_AT, SECOND_AT, KITTEN_AT, LIFT_AT] = [500, 2900, 5000, 6100];
const LIFT_MS = 620;

export interface FeatPlan {
  /** The pole: its middle, its length and thickness, and how high its lower side is over the sheet, on the stools and at last. */
  pole: { x: number; width: number; thick: number; rest: number; up: number };
  /** Who sits on it: the middle of each, and how tall. */
  riders: { x: number; height: number }[];
  strong: { height: number };
  kitten: { height: number };
  stools: { x: number; width: number; height: number }[];
  /** The two that could not, looking on from below. */
  onlookers: { x: number; height: number }[];
}

export function planFeat(view: Size, floor: number): FeatPlan {
  const room = roomUnder(floor);
  const kitten = clamp(Math.min(room * 0.3, view.width * 0.24), 24, 170);
  const strong = clamp(Math.min(room * 0.52, view.width * 0.36), 44, 300);
  const width = Math.min(view.width * 0.96, room * 2.7);
  const middle = view.width / 2;
  // Room for the head of whoever tries, and the riders on either side of it.
  const open = strong * SITTING * 0.5;
  const side = width / 2 - open;
  const height = Math.min(room * 0.31, side / (2 * SITTING * 1.02));
  const each = clamp(Math.floor(side / (height * SITTING * 1.02) + 0.01), 2, 3);
  const riders = ([-1, 1] as const).flatMap((way) => Array.from({ length: each }, (_, index) => ({ x: middle + way * (open + ((index + 0.5) * side) / each), height })));
  const rest = kitten * REACH_UP * CROUCH;
  return {
    pole: { x: middle, width, thick: Math.max(6, kitten * 0.1), rest, up: kitten * REACH_UP },
    riders,
    strong: { height: strong },
    kitten: { height: kitten },
    stools: [-1, 1].map((way) => ({ x: middle + way * width * 0.42, width: rest * 0.9, height: rest })),
    onlookers: [-1, 1].map((way) => ({ x: middle + way * width * 0.24, height: Math.min(room * 0.3, width * 0.22) })),
  };
}

const STOOL = svg('0 0 60 60', `<path d="M14 14 L6 57 M46 14 L54 57" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M14 14 L6 57 M46 14 L54 57" stroke="#a06a3c" stroke-width="5" stroke-linecap="round"/><path d="M11 38 H49" stroke="${LINE}" stroke-width="4"/><path d="M2 3 H58 V15 H2 Z" fill="#c48a52" stroke="${LINE}" stroke-width="2.600" stroke-linejoin="round"/>`);

type Moment = Keyframe & { at: number };
/** One animation of the whole win, out of moments given in ms. */
function moments(element: Element, keys: readonly Moment[]): void {
  animate(element, keys.map(({ at, ...key }) => ({ ...key, offset: at / FEAT_MS })), 0, FEAT_MS);
}

export function playFeat(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-festivus', FEAT_MS, (scene, view, floor) => {
    const { pole, riders, strong, kitten, stools, onlookers } = planFeat(view, floor);
    // The kitten that lifts it all is always Mowzer (owner, 2026-12-31), and none of the others is.
    const first = Math.floor(random() * (CAT_FACES.length - 1));
    const other = (index: number): number => (MOWZER + 1 + ((first + index) % (CAT_FACES.length - 1))) % CAT_FACES.length;
    for (const { x, width, height } of stools) stand(scene, 'feat-stool', x, floor, width, height, STOOL);

    // The pole and all who sit on it are one thing, so they go up and down together.
    const left = pole.x - pole.width / 2;
    const load = stand(scene, 'feat-load', pole.x, floor - pole.rest, pole.width, pole.thick + riders[0]!.height, `<div class="feat-pole" style="height:${pole.thick.toFixed(1)}px;background:${metal('180deg')}"></div>`);
    for (const [index, { x, height }] of riders.entries()) {
      const wide = height * SITTING;
      const rider = document.createElement('div');
      rider.className = 'feat-rider';
      rider.style.cssText = `left:${(x - left - wide / 2).toFixed(1)}px;top:${(height * 0.03).toFixed(1)}px;width:${wide.toFixed(1)}px;height:${height.toFixed(1)}px`;
      rider.innerHTML = dressedCat(other(index + 2), '', index % 2 ? 'happy' : 'calm');
      load.append(rider);
      const lean = index % 2 ? 4 : -4;
      animate(rider, [{ rotate: '0deg' }, { rotate: `${lean}deg` }, { rotate: '0deg' }, { rotate: `${-lean}deg` }, { rotate: '0deg' }], 300 + index * 130, 2300, 'ease-in-out', 5);
    }
    const high = `translateY(${(pole.rest - pole.up).toFixed(1)}px)`;
    const heave = (from: number, until: number) => Array.from({ length: 9 }, (_, step): Moment => ({ at: from + ((until - from) * step) / 8, transform: step % 2 ? `translateY(${(-pole.thick * 0.7).toFixed(1)}px) rotate(${step % 4 === 1 ? 0.7 : -0.7}deg)` : 'none' }));
    moments(load, [
      { at: 0, transform: 'none' }, ...heave(FIRST_AT + 700, FIRST_AT + 1900), ...heave(SECOND_AT + 600, SECOND_AT + 1700),
      { at: LIFT_AT, transform: 'none', easing: 'ease-out' }, { at: LIFT_AT + LIFT_MS, transform: high }, { at: FEAT_MS, transform: high },
    ]);

    // Two strong ones: they take hold, pull till they shake, and slide out of sight.
    const hands = clamp(64 * (1 - (pole.rest + pole.thick * 0.5) / strong.height), 34, 50);
    const down: readonly Reach[] = [[-1, [10, hands]], [1, [40, hands]]];
    for (const [index, start] of [FIRST_AT, SECOND_AT].entries()) {
      const coat = other(index);
      const cat = stand(scene, 'feat-strong', pole.x, floor, strong.height * SITTING, strong.height, dressedCat(coat, sweatband(index) + catHold(catCoat(coat), '', down), index ? 'scared' : 'calm', 'flat', { front: 'none', tail: false }));
      const [pulls, gives] = [start + (index ? 600 : 700), start + (index ? 1700 : 1900)];
      const [gone, slumped] = ['translateY(108%) scale(1.16, 0.66)', 'scale(1.16, 0.66)'];
      moments(cat, [
        { at: 0, transform: 'translateY(108%)' }, { at: start, transform: 'translateY(108%)', easing: 'ease-out' }, { at: start + 420, transform: 'none' },
        ...Array.from({ length: 13 }, (_, step): Moment => ({ at: pulls + ((gives - pulls) * step) / 12, transform: step % 2 ? 'translateX(1.6%) scale(0.98, 1.03)' : 'translateX(-1.6%) scale(1.03, 0.98)' })),
        { at: gives + 200, transform: slumped }, { at: gives + 380, transform: slumped, easing: 'ease-in' }, { at: gives + 640, transform: gone }, { at: FEAT_MS, transform: gone },
      ]);
    }
    // The two strong ones look on, all of each and not only a head.
    for (const [index, { x, height }] of onlookers.entries()) riseUp(stand(scene, 'feat-onlooker', x, floor, height * SITTING, height, dressedCat(other(index), sweatband(index), 'scared')), LIFT_AT + 500 + index * 160, 500);

    // The kitten stands there and looks about, and up it all goes. It keeps still in the finale, for it has its paw full.
    const small = (html: string) => stand(scene, 'feat-small', pole.x, floor, kitten.height * SITTING, kitten.height, `<div class="season-fill">${html.replace('class="cat-sit"', 'class="feat-kitten"')}</div>`);
    const coat = catCoat(MOWZER);
    const crouched = `scale(1.2, ${CROUCH})`;
    const comes = small(dressedCat(MOWZER, sweatband(2), 'calm'));
    const lifts = small(dressedCat(MOWZER, sweatband(2) + waving(coat) + catHold(coat, '', [[1, [44, -10], [44.500, 15]]]), 'happy', 'up', { front: 'none', tail: false }));
    moments(comes, [
      { at: 0, transform: 'translateY(108%)', opacity: 1 }, { at: KITTEN_AT, transform: 'translateY(108%)', easing: 'ease-out' }, { at: KITTEN_AT + 380, transform: 'none' },
      { at: LIFT_AT - 160, transform: 'none' }, { at: LIFT_AT, transform: crouched, opacity: 1 }, { at: LIFT_AT + 1, transform: crouched, opacity: 0 }, { at: FEAT_MS, transform: crouched, opacity: 0 },
    ]);
    moments(comes.firstElementChild!, [{ at: 0, rotate: '0deg' }, { at: KITTEN_AT + 420, rotate: '0deg' }, { at: KITTEN_AT + 560, rotate: '-8deg' }, { at: KITTEN_AT + 720, rotate: '8deg' }, { at: KITTEN_AT + 880, rotate: '0deg' }, { at: FEAT_MS, rotate: '0deg' }]);
    moments(lifts, [
      { at: 0, transform: crouched, opacity: 0 }, { at: LIFT_AT, transform: crouched, opacity: 0 }, { at: LIFT_AT + 1, transform: crouched, opacity: 1, easing: 'ease-out' },
      { at: LIFT_AT + LIFT_MS, transform: 'none', opacity: 1 }, { at: FEAT_MS, transform: 'none', opacity: 1 },
    ]);

    showWords(scene, WORDS_Y, FESTIVUS_GREETING, '', LIFT_AT + 400, FEAT_MS - 300, 'is-festivus');
    return [
      { at: FIRST_AT + 700, voice: 'meow3', rate: 0.7, level: 0.5 }, { at: FIRST_AT + 1300, sound: 'clank' }, { at: FIRST_AT + 2150, sound: 'thud' },
      { at: SECOND_AT + 600, voice: 'meow4', rate: 0.65, level: 0.5 }, { at: SECOND_AT + 1200, sound: 'clank' }, { at: SECOND_AT + 1950, sound: 'thud' },
      { at: KITTEN_AT + 420, voice: 'kitten', rate: 1, level: 0.6 }, { at: LIFT_AT, sound: 'whoosh' }, { at: LIFT_AT + LIFT_MS, sound: 'jingle' },
    ] satisfies (SoundCue | VoiceCue)[];
  });
}

/** The band about the head for the feats of strength under the sea, 60 x 52. */
export const HEADBAND = `<svg viewBox="0 0 60 52" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M8 33 C20 25 40 25 52 33 L52 45 C40 37 20 37 8 45 Z" fill="${BANDS[0]}" stroke="${LINE}" stroke-width="2.400" stroke-linejoin="round"/><path d="M9 39 C20 31 40 31 51 39" fill="none" stroke="#ffffff" stroke-width="2.600"/></svg>`;
