/**
 * Boxing Day, December 26: a day for empty boxes, leftovers and a run in the snow.
 *
 * - New puzzle: crackers go off all over the board; or three on a toboggan go by.
 * - Win: a fort of cardboard boxes with a cat in every one; or the leftovers, with crackers to pull and a paper crown for
 *   everybody. Under the sea there is pie left too, by the snowmen that are sponges.
 */
import type { SoundCue, VoiceCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catHeadSvg } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import {
  SITTING, WORDS_Y, crossingPlan, dressedCat, fall, openScene, passBox, pawBox, pawWay, playHits, roomUnder, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type CrackersVariant = ShuffleVariant<'crackers'>;
export type CrackersPlan = ScenePlan<CrackersVariant>;

const LINE = '#4a2e18';
const GREETING = 'Happy Boxing Day!';

/* ---------- Boxes, scarves and paper crowns ---------- */

const PAPER = ['#d8374a', '#3f9a62', '#2f7fbf', '#f0b429', '#8e4fb0'] as const;
const paperCrown = (index: number): string =>
  `<g class="paper-crown"><path d="M13 11 L12 0 L17 5 L21 -2 L25 4 L29 -2 L33 5 L38 0 L37 11 C30 13.4 20 13.4 13 11 Z" fill="${PAPER[index % PAPER.length]}" stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"/><path d="M14 8.400 C20 10.600 30 10.600 36 8.400" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.6"/></g>`;
const scarf = (index: number): string => {
  const color = PAPER[index % PAPER.length]!;
  return `<path d="M14 31 C20 36 30 36 36 31 L37 36 C30 41 20 41 13 36 Z" fill="${color}" stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"/><path d="M30 37 L34 52 L27 53 L25 38 Z" fill="${color}" stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"/><path d="M27.400 46 L32.400 45" stroke="#ffffff" stroke-width="1.8"/>`;
};

const CARD = ['#cf9d62', '#c08c50', '#d9ab74'] as const;
/** The front of a box, 80 wide: with tape, and a paw or an arrow on it. */
const front = (top: number, foot: number, index: number): string => {
  const middle = (top + foot) / 2;
  const mark = index % 2
    ? `<path d="M56 ${middle + 9} V${middle - 7} M50 ${middle - 1} L56 ${middle - 8} L62 ${middle - 1}" fill="none" stroke="${LINE}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>`
    : `<g fill="${LINE}" opacity="0.7"><ellipse cx="57" cy="${middle + 4}" rx="5" ry="4"/><circle cx="50.600" cy="${middle - 1.6}" r="2"/><circle cx="55" cy="${middle - 4.4}" r="2"/><circle cx="59.600" cy="${middle - 4.4}" r="2"/><circle cx="63.800" cy="${middle - 1.6}" r="2"/></g>`;
  return `<path d="M5 ${top} H75 V${foot} H5 Z" fill="${CARD[index % CARD.length]}" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/><path d="M26 ${top} H36 V${top + 15} H26 Z" fill="#f0dcae" opacity="0.9"/>${mark}`;
};
/** An open box, 80 x 100, and in it what is given, 50 x 64, down to its waist: that part is the `box-cat`, and never shows below the rim. */
const openBox = (index: number, cat: string): string =>
  svg(
    '0 0 80 100',
    `<path d="M9 48 H71 V62 H9 Z" fill="#7c5228" stroke="${LINE}" stroke-width="2"/>` +
      `<svg x="0" y="-20" width="80" height="80" viewBox="0 -20 80 80" style="overflow:hidden"><g class="box-cat"><svg x="13" y="4" width="54" height="69" viewBox="0 0 50 64" overflow="visible">${cat}</svg></g></svg>` +
      front(58, 98, index) +
      `<path d="M5 58 L-5 70 L-1 73 L9 60 Z M75 58 L85 70 L81 73 L71 60 Z" fill="#dcb27c" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>`,
  );
export const BOX_WIDE = 80 / 100;

/** A shut box on its side with a round hole, and a face at it: 80 x 58. */
const peekBox = (paint: number, index: number): string =>
  svg(
    '0 0 80 58',
    `<path d="M3 3 H77 V57 H3 Z" fill="${CARD[index % CARD.length]}" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/><path d="M3 3 H77 V10 H3 Z" fill="#f0dcae" opacity="0.85"/><circle cx="40" cy="34" r="19.500" fill="#4b2e18" stroke="${LINE}" stroke-width="2"/><g class="box-face"><svg x="21" y="17" width="38" height="33" viewBox="0 0 30 26" overflow="visible">${catHeadSvg(paint)}</svg></g>`,
  );

/** Half of a cracker, 50 x 30: its open end is at our right. */
const half = (color: string): string => `<path d="M2 4 L14 11 L14 19 L2 26 L7 15 Z" fill="${color}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 8 H49 V22 H14 Z" fill="${color}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 8 V22 M42 8 V22" stroke="#ffe08a" stroke-width="3.4"/>`;

const crackerSvg = (color: string): string => svg('0 0 100 30', `<g class="cracker-half">${half(color)}</g><g class="cracker-half"><g transform="translate(100 0) scale(-1 1)">${half(color)}</g></g>`);

/** One half of a cracker in its place in the whole one: the left (-1) or the right (1). */
const crackerPart = (color: string, side: 1 | -1): string => svg('0 0 100 30', side === -1 ? half(color) : `<g transform="translate(100 0) scale(-1 1)">${half(color)}</g>`);

/** How long a cracker is pulled before it goes off. */
const BANG_AFTER = 620;
/** One lies on the table: it rocks one way and the other, comes apart at `at`, and paper flies out. */
function goOff(parent: HTMLElement, cracker: HTMLElement, x: number, y: number, width: number, at: number): void {
  animate(cracker.firstElementChild!, [{ transform: 'none' }, { transform: 'translateX(-5%) rotate(-5deg)' }, { transform: 'translateX(5%) rotate(5deg)' }, { transform: 'none' }], at - BANG_AFTER, BANG_AFTER / 2, 'ease-in-out', 2);
  for (const [side, part] of [...cracker.querySelectorAll('.cracker-half')].entries()) {
    const way = side ? 1 : -1;
    animate(part, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: `translate(${way * 30}px, -14px) rotate(${way * 24}deg)`, offset: 0.35 }, { opacity: 0, transform: `translate(${way * 42}px, 34px) rotate(${way * 70}deg)` }], at, 900, 'ease-out');
  }
  paperOut(parent, x, y, width, at);
}

/** Two cats pull one, a paw at each end, until it goes off at `at`: each paw goes with its half. */
function pullApart(layer: HTMLElement, view: Size, x: number, y: number, width: number, index: number, paint: number, at: number): void {
  const tall = width * 0.3;
  const color = PAPER[index % PAPER.length]!;
  const from = at - BANG_AFTER;
  const [left, right] = [{ at: [0.08, 0.5], turn: 90 }, { at: [0.92, 0.5], turn: -90 }] as const;
  const first = pawBox(layer, view, 'boxing-cracker', x, y, width, tall, crackerPart(color, -1), paint, left, from, BANG_AFTER);
  // The other half comes with the first, and goes with the paw that pulls at it.
  const [comes, goes] = [fixedBox('season-spot', x, y, width, tall), fixedBox('season-spot', x, y, width, tall)];
  for (const part of [comes, goes]) {
    part.innerHTML = crackerPart(color, 1);
    layer.append(part);
  }
  pawWay(comes, view, left, from, BANG_AFTER);
  pawWay(goes, view, right, from, BANG_AFTER);
  animate(comes, [{ opacity: 1 }, { opacity: 0 }], from + 200, 1);
  animate(goes, [{ opacity: 0 }, { opacity: 1 }], from + 200, 1);
  const second = pawBox(layer, view, 'boxing-cracker', x, y, width, tall, '', paint + 3, right, from, BANG_AFTER);
  // It is pulled one way and the other.
  for (const part of [first.parentElement!, goes, second.parentElement!]) animate(part, [{ translate: '0' }, { translate: '-6px' }, { translate: '6px' }, { translate: '0' }], from + 220, 200, 'ease-in-out', 2);
  paperOut(layer, x, y, width, at);
}

/** The paper that flies out of a cracker. */
function paperOut(parent: HTMLElement, x: number, y: number, width: number, at: number): void {
  for (let bit = 0; bit < 12; bit += 1) {
    const turn = (bit / 12) * Math.PI * 2;
    const far = width * (0.55 + (bit % 3) * 0.2);
    const paper = fixedBox('season-spot boxing-bit', x, y, 7, 7);
    paper.style.background = PAPER[bit % PAPER.length]!;
    parent.append(paper);
    animate(paper, [{ opacity: 0, transform: 'none' }, { opacity: 1, offset: 0.06 }, { opacity: 1, transform: `translate(${(Math.cos(turn) * far).toFixed(1)}px, ${(Math.sin(turn) * far * 0.8 - far * 0.3).toFixed(1)}px) rotate(${bit * 50}deg)`, offset: 0.5 }, { opacity: 0, transform: `translate(${(Math.cos(turn) * far * 1.2).toFixed(1)}px, ${(Math.sin(turn) * far + far * 0.5).toFixed(1)}px) rotate(${bit * 90}deg)` }], at, 1300, 'ease-out');
  }
}

/* ---------- The new puzzle ---------- */

/** Three on a toboggan, to our right, 178 x 88. */
export const SLED_ASPECT = 88 / 178;
const toboggan = (paint: number): string =>
  svg(
    '0 0 178 88',
    [6, 50, 94].map((x, index) => `<svg x="${x}" y="10" width="48" height="61.4" viewBox="0 0 50 64" overflow="visible">${dressedCat(paint + index, scarf(paint + index))}</svg>`).join('') +
      `<path d="M4 70 H146 C164 70 172 58 166 48 C162 41 152 44 154 51" fill="none" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M4 70 H146 C164 70 172 58 166 48 C162 41 152 44 154 51" fill="none" stroke="#d98c3f" stroke-width="6" stroke-linecap="round"/><path d="M20 66 V74 M60 66 V74 M100 66 V74 M138 66 V74" stroke="${LINE}" stroke-width="2"/><path d="M2 82 C30 77 60 87 90 81 C120 77 146 86 174 80" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.9"/>`,
  );

export function planCrackers(stage: SceneStage, random: Random = Math.random, variant: CrackersVariant = 'crackers'): CrackersPlan {
  if (variant === 'crackers') {
    const plan = spotPlan(stage, random, variant, { count: 9, per: 8, reach: 2.8, wait: BANG_AFTER }, 'pop');
    // Heard as each goes off, not as it comes.
    plan.sounds = plan.spots.flatMap(({ at }): SoundCue[] => [{ at: at + BANG_AFTER, sound: 'pop' }, { at: at + BANG_AFTER + 40, sound: 'crackle' }]);
    return plan;
  }
  return crossingPlan(stage, random, variant, { aspect: SLED_ASPECT, widest: 0.78, ms: 2500, every: 1750 }, ({ enterAt, exitAt }) => [{ at: enterAt, sound: 'swish' }, { at: lerp(enterAt, exitAt, 0.5), sound: 'snow' }], 0.5);
}

export function playCrackers(layer: HTMLElement, plan: CrackersPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'crackers' ? 'toss' : 'knock');
  const width = clamp((stage.tiles[0]?.size ?? 30) * 4.2, 96, 210);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    pullApart(layer, stage.view, x, y, width, index, plan.paint + index, at + BANG_AFTER);
    // The crown that was in it.
    const crown = fixedBox('season-spot boxing-crown', x, y, width * 0.36, width * 0.22);
    crown.innerHTML = svg('10 -4 30 18', paperCrown(index + 2));
    layer.append(crown);
    animate(crown, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: `translateY(${(-width * 0.42).toFixed(1)}px) rotate(-12deg)`, offset: 0.35 }, { opacity: 1, transform: `translateY(${(-width * 0.36).toFixed(1)}px) rotate(8deg)`, offset: 0.7 }, { opacity: 0, transform: `translateY(${(width * 0.1).toFixed(1)}px) rotate(20deg)` }], at + BANG_AFTER, 1500, 'ease-out');
  }
  for (const [turn, pass] of plan.passes.entries()) passBox(layer, pass, 'boxing-sled', toboggan(plan.paint + turn * 3), 3, 0.05);
  return taken;
}

/* ---------- The wins ---------- */

export const FORT_MS = 9000;
export const LEFTOVERS_MS = 9000;
/** The height of a shut box for a width of one. */
export const SHUT = 58 / 80;

export interface FortPlan {
  /** The shut boxes, row by row from the floor, each with the time it lands. */
  boxes: { x: number; foot: number; width: number; height: number; at: number }[];
  /** The open ones on top. */
  open: { x: number; foot: number; width: number; height: number; at: number }[];
}

export function planFort(view: Size, floor: number): FortPlan {
  const room = roomUnder(floor);
  // Rows of shut boxes, and open ones on them: three rows of smaller boxes on a high narrow page, else two.
  const slim = (view.width * 0.96) / 4;
  const rows = slim * (SHUT * 3 + 1 / BOX_WIDE) <= room ? 3 : 2;
  const width = rows === 3 ? slim : Math.min(room / (SHUT * 2 + 1 / BOX_WIDE), (view.width * 0.96) / 3);
  const base = clamp(Math.floor((view.width * 0.96) / width + 0.01), 3, 7);
  const each = 1800 / rows;
  const boxes: FortPlan['boxes'] = [];
  for (let row = 0; row < rows; row += 1) {
    const count = base - row;
    for (let index = 0; index < count; index += 1) {
      boxes.push({ x: view.width / 2 + (index - (count - 1) / 2) * width, foot: floor - row * width * SHUT, width, height: width * SHUT, at: 250 + row * each + index * ((each * 0.88) / count) });
    }
  }
  const top = base - rows;
  return {
    boxes,
    open: Array.from({ length: top }, (_, index) => ({ x: view.width / 2 + (index - (top - 1) / 2) * width, foot: floor - rows * width * SHUT, width, height: width / BOX_WIDE, at: 2150 + index * (700 / top) })),
  };
}

export function playFort(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-boxing-fort', FORT_MS, (scene, view, floor) => {
    const { boxes, open } = planFort(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const sounds: (SoundCue | VoiceCue)[] = [];
    const land = (element: HTMLElement, at: number, foot: number) => {
      animate(element, [{ opacity: 0, transform: `translateY(${(-foot).toFixed(0)}px)`, easing: 'ease-in' }, { opacity: 1, offset: 0.1 }, { opacity: 1, transform: 'none', offset: 0.78, easing: 'ease-out' }, { transform: 'scale(1.05, 0.93)', offset: 0.88 }, { opacity: 1, transform: 'none' }], at, 560);
      sounds.push({ at: at + 430, sound: 'thud' });
    };
    for (const [index, { x, foot, width, height, at }] of boxes.entries()) {
      const box = stand(scene, 'boxing-shut', x, foot, width, height, peekBox(paint + index, index));
      land(box, at, foot);
      const seen = 3200 + ((index * 5) % boxes.length) * 190;
      const face = box.querySelector('.box-face')!;
      animate(face, [{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.6 }, { opacity: 1, transform: 'none' }], seen, 460, 'ease-out');
      animate(face, [{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '9deg' }, { rotate: '0deg' }], seen + 700, 1500, 'ease-in-out', 3);
      sounds.push({ at: seen, sound: 'pop' });
    }
    for (const [index, { x, foot, width, height, at }] of open.entries()) {
      const box = stand(scene, 'boxing-open', x, foot, width, height, openBox(index, dressedCat(paint + boxes.length + index, paperCrown(index))));
      land(box, at, foot);
      const up = 4700 + index * 260;
      animate(box.querySelector('.box-cat')!, [{ transform: 'translateY(66px)' }, { transform: 'translateY(-7px)', offset: 0.65 }, { transform: 'none' }], up, 620, 'ease-out');
      sounds.push(index % 2 ? { at: up, sound: 'pop' } : { at: up + 120, voice: 'trill', rate: 1 + index * 0.03, level: 0.5 });
    }
    showWords(scene, WORDS_Y, GREETING, '', 2600, FORT_MS - 300, 'is-boxing');
    return sounds.sort((a, b) => a.at - b.at);
  });
}

export interface LeftoversPlan {
  table: { top: number; width: number };
  cats: { x: number; foot: number; height: number }[];
  /** Between two cats each; it goes off at `at`. */
  crackers: { x: number; y: number; width: number; at: number }[];
  dishes: { x: number; width: number; height: number }[];
}

export function planLeftovers(view: Size, floor: number): LeftoversPlan {
  const room = roomUnder(floor);
  const top = floor - room * 0.24;
  const height = clamp(Math.min(room * 0.68, view.width * 0.37), 40, 260);
  const wide = height * SITTING * 1.16;
  const width = Math.min(view.width * 0.98, room * 3.2);
  const count = clamp(Math.floor((width * 0.98) / wide), 3, 6);
  const across = (index: number) => view.width / 2 + (index - (count - 1) / 2) * wide;
  const cracker = height * 0.46;
  return {
    table: { top, width },
    cats: Array.from({ length: count }, (_, index) => ({ x: across(index), foot: top + height * 0.16, height })),
    crackers: Array.from({ length: count - 1 }, (_, index) => ({ x: across(index + 0.5), y: top - height * 0.22, width: cracker, at: 2300 + index * 620 })),
    dishes: Array.from({ length: count }, (_, index) => ({ x: across(index), width: height * 0.6, height: height * 0.26 })),
  };
}

/** What is left, 100 x 44 each: a pie, sandwiches, a pudding with holly, potatoes. */
const DISHES = [
  '<path d="M8 22 C20 4 80 4 92 22 Z" fill="#dc9a4a" stroke="#7a4418" stroke-width="2.4" stroke-linejoin="round"/><path d="M38 10 L42 17 M50 8 V16 M62 10 L58 17" stroke="#7a4418" stroke-width="2.4" stroke-linecap="round"/><path d="M4 22 H96 L86 40 H14 Z" fill="#e8eef4" stroke="#54657a" stroke-width="2.4" stroke-linejoin="round"/>',
  '<path d="M12 34 L32 8 L52 34 Z M48 34 L68 8 L88 34 Z" fill="#f6dfae" stroke="#7a4418" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 30 H49 M51 30 H85" stroke="#4b8a3c" stroke-width="3.4"/><path d="M18 26 H46 M54 26 H82" stroke="#d86a5a" stroke-width="3"/><path d="M2 36 H98" stroke="#54657a" stroke-width="7" stroke-linecap="round"/><path d="M4 36 H96" stroke="#e8eef4" stroke-width="3.6" stroke-linecap="round"/>',
  '<path d="M22 36 C18 2 82 2 78 36 Z" fill="#5a3222" stroke="#2c160e" stroke-width="2.4"/><path d="M26 20 C28 2 72 2 74 20 C68 28 64 16 58 23 C52 30 48 17 42 23 C36 29 32 18 26 20 Z" fill="#fff6e2" stroke="#b89a6a" stroke-width="1.8"/><path d="M50 7 C40 -4 34 2 48 7 C36 8 44 14 50 7 C56 14 64 8 52 7 C66 2 60 -4 50 7 Z" fill="#3f9a62" stroke="#1f5a34" stroke-width="1.4"/><circle cx="50" cy="6" r="3" fill="#d8374a"/><path d="M2 38 H98" stroke="#54657a" stroke-width="7" stroke-linecap="round"/><path d="M4 38 H96" stroke="#e8eef4" stroke-width="3.6" stroke-linecap="round"/>',
  '<g fill="#e7b04c" stroke="#8a5a18" stroke-width="2.2"><ellipse cx="28" cy="20" rx="13" ry="9"/><ellipse cx="72" cy="20" rx="13" ry="9"/><ellipse cx="50" cy="13" rx="14" ry="9"/><ellipse cx="50" cy="23" rx="14" ry="8"/></g><path d="M4 22 H96 C92 38 78 42 50 42 C22 42 8 38 4 22 Z" fill="#8fb6d8" stroke="#3a5a7a" stroke-width="2.4" stroke-linejoin="round"/>',
] as const;

export function playLeftovers(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-boxing-table', LEFTOVERS_MS, (scene, view, floor) => {
    const { table, cats, crackers, dishes } = planLeftovers(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, foot, height }] of cats.entries()) {
      const cat = stand(scene, 'boxing-cat', x, foot, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, paperCrown(index))}</div>`);
      animate(cat, [{ opacity: 0, transform: 'translateY(18%)' }, { opacity: 1, transform: 'none' }], 150 + index * 130, 600, 'ease-out');
      // Its crown is out of the cracker beside it.
      const bang = crackers[Math.min(index, crackers.length - 1)]!.at;
      animate(cat.querySelector('.paper-crown')!, [{ opacity: 0, transform: 'translateY(-26px) rotate(40deg) scale(0.5)' }, { opacity: 1, offset: 0.25 }, { opacity: 1, transform: 'none' }], bang + 120, 620, 'ease-in');
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'rotate(4deg)' }, { transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], 700 + index * 170, 1900, 'ease-in-out', 4);
    }
    const cloth = stand(scene, 'boxing-cloth', view.width / 2, floor, table.width, floor - table.top, '');
    cloth.style.setProperty('--trim', `${Math.max(5, (floor - table.top) * 0.14).toFixed(1)}px`);
    for (const [index, { x, width, height }] of dishes.entries()) {
      const dish = stand(scene, 'boxing-dish', x, table.top + height * 0.24, width, height, svg('0 0 100 44', DISHES[index % DISHES.length]!));
      animate(dish, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'scale(1.08)', offset: 0.7 }, { opacity: 1, transform: 'none' }], 700 + index * 150, 520, 'ease-out');
    }
    for (const [index, { x, y, width, at }] of crackers.entries()) {
      const tall = width * 0.3;
      const one = stand(scene, 'boxing-cracker', x, y + tall / 2, width, tall, crackerSvg(PAPER[(index + 1) % PAPER.length]!));
      animate(one, [{ opacity: 0 }, { opacity: 1 }], 900 + index * 120, 400);
      goOff(scene, one, x, y, width, at);
    }
    fall(scene, floor, random, { count: 26, size: [6, 11], from: 3400, to: 6200, ms: 2600 }, (index) => ({ className: 'boxing-paper', color: PAPER[index % PAPER.length]! }));
    showWords(scene, WORDS_Y, GREETING, '', 2600, LEFTOVERS_MS - 300, 'is-boxing');
    return crackers.map(({ at }): SoundCue => ({ at, sound: 'pop' })).concat(crackers.map(({ at }): SoundCue => ({ at: at + 40, sound: 'crackle' }))).sort((a, b) => a.at - b.at);
  });
}
