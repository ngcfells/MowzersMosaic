/**
 * New Year's: the last evening of the old year and the first minute of the new one. Generic, as every holiday here: no year number
 * and no date, so it is right every year. The glasses have milk in them. (Chinese New Year is a holiday of its own, in lion.ts.)
 *
 * - New puzzle: party poppers burst over the board; or a line of cats in party hats goes by and blows its party horns.
 * - Win: a glittering ball of yarn comes down its pole over the rooftops, three, two, one; or a ballroom clock strikes twelve and
 *   the balloons come down. Under the sea a great pearl sinks, and feather stars open as fireworks do.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat, catHold, type FaceCoat } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { artWide, paintedHat, seaArt, seaDrift } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, fall, firework, march, openScene, passBox, playHits, playUnderSea, riseUp,
  roomUnder, spotBox, spotPlan, stand, svg, waving, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Point, Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type PartyVariant = ShuffleVariant<'party'>;
export type PartyPlan = ScenePlan<PartyVariant>;

const GREETING = 'Happy New Year!';
const COLORS = ['#ffd257', '#ff6fa8', '#5ec8f2', '#ffffff', '#a98bff', '#6fdc9a'] as const;
const LINE = '#1c1a3a';
const pick = (index: number): string => COLORS[index % COLORS.length]!;

/** A paper hat between the ears of the sitting cat, 50 x 64. */
const partyHat = (index: number): string =>
  `<g stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"><path d="M15.4 9.4 L25 -15 L34.6 9.4 C29 12.2 21 12.2 15.4 9.4 Z" fill="${pick(index)}"/><circle cx="25" cy="-15.6" r="3.6" fill="${pick(index + 3)}"/></g><g fill="${pick(index + 1)}"><circle cx="24" cy="-4.6" r="1.7"/><circle cx="28" cy="1.6" r="1.7"/><circle cx="21" cy="4.6" r="1.7"/><circle cx="29.4" cy="8" r="1.5"/></g>`;

/** A party horn at the mouth: its paper rolls out to our right when it is blown. */
const HORN = (coat: FaceCoat, index: number): string =>
  catHold(
    coat,
    `<g class="party-horn"><path d="M37 24.4 L61 20.6 C66.4 20 67.6 27.4 62.4 28 C59 28.2 58.6 24.4 61.4 24.2" fill="none" stroke="${LINE}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M37 24.4 L61 20.6 C66.4 20 67.6 27.4 62.4 28 C59 28.2 58.6 24.4 61.4 24.2" fill="none" stroke="${pick(index + 1)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M27.4 27.4 L39 22 L40 28 L28 29 Z" fill="${pick(index)}" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/>`,
    [[1, [35.4, 28.6], [42.4, 40]]],
  );

/** A glass of milk held up; the other paw waves. */
const TOAST = (coat: FaceCoat): string =>
  waving(coat) + catHold(
    coat,
    `<g stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"><path d="M46 38 V25" stroke="#dfeaf7" stroke-width="3"/><path d="M40.4 7 H51.6 C52 18 50 25 46 25 C42 25 40 18 40.4 7 Z" fill="#dff1ff" fill-opacity="0.85"/><path d="M40.8 12 H51.2 C51 19.6 49.4 23.6 46 23.6 C42.6 23.6 41 19.6 40.8 12 Z" fill="#ffffff" stroke="none"/><path d="M41.4 38.6 C43 36.8 49 36.8 50.6 38.6 Z" fill="#dff1ff"/></g>`,
    [[1, [44.4, 32]]],
  );

/** Three cats in a line, 178 x 88, their hats and their horns within it. */
export const LINE_ASPECT = 88 / 178;
export function partyLineSvg(paint: number): string {
  const cat = (x: number, index: number) =>
    `<g class="party-cat"><svg x="${x}" y="22" width="50" height="64" viewBox="0 0 50 64" overflow="visible">${dressedCat(paint + index, partyHat(paint + index) + HORN(catCoat(paint + index), paint + index), 'happy', 'up', { front: 'left' })}</svg></g>`;
  return svg('0 0 178 88', cat(2, 0) + cat(56, 1) + cat(110, 2));
}

/** A party popper with its mouth up, 40 x 60. */
const popper = (index: number): string =>
  svg('0 0 40 60', `<g stroke="${LINE}" stroke-width="2" stroke-linejoin="round"><path d="M4 9 L36 9 L23 54 H17 Z" fill="${pick(index)}"/><ellipse cx="20" cy="9" rx="16" ry="5" fill="#2a2650"/><path d="M20 54 V60" stroke-linecap="round"/></g><path d="M9 24 L33 17 M12.4 36 L29.6 30 M15.4 46.6 L26.4 42.6" stroke="${pick(index + 3)}" stroke-width="3.4"/>`);

const POP_WAIT = 320;

export function planParty(stage: SceneStage, random: Random = Math.random, variant: PartyVariant = 'poppers'): PartyPlan {
  if (variant === 'party-line') {
    return crossingPlan(stage, random, variant, { aspect: LINE_ASPECT, widest: 0.74, ms: 2800, every: 1800 }, ({ enterAt, exitAt }) => [0.16, 0.38, 0.6, 0.8].map((share, index): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: index % 2 ? 'squeak' : 'trumpet' })), 0.5);
  }
  const plan = spotPlan(stage, random, variant, { count: 11, per: 6, reach: 2.4, wait: POP_WAIT }, 'pop');
  // It is heard when it bursts.
  return { ...plan, sounds: plan.sounds.map(({ at, sound }) => ({ at: at + POP_WAIT, sound })) };
}

/** Paper that bursts out of a popper toward `to`, spreads and comes down. */
function burst(layer: HTMLElement, from: Point, to: Point, size: number, first: number, at: number): void {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const turn = Math.atan2(dy, dx);
  const reach = Math.hypot(dx, dy);
  const bits = 13;
  for (let bit = 0; bit < bits; bit += 1) {
    const long = bit % 4 === 0;
    const wide = size * (long ? 0.12 : 0.2);
    const piece = fixedBox('season-spot party-bit', from.x, from.y, wide, long ? size * 0.7 : wide);
    piece.style.background = pick(first + bit);
    layer.append(piece);
    const angle = turn + lerp(-0.62, 0.62, bit / (bits - 1));
    const far = reach * (0.9 + ((bit * 5) % 7) * 0.17);
    const [x, y] = [Math.cos(angle) * far, Math.sin(angle) * far];
    animate(piece, [
      { opacity: 0, transform: 'scale(0.4)' },
      { opacity: 1, offset: 0.06 },
      { opacity: 1, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${bit * 70}deg)`, offset: 0.4, easing: 'ease-in' },
      { opacity: 0, transform: `translate(${(x * 1.12).toFixed(1)}px, ${(y + size * 2.4).toFixed(1)}px) rotate(${bit * 70 + 260}deg)` },
    ], at, 1350, 'cubic-bezier(0.1, 0.8, 0.4, 1)');
  }
}

/** The horns of a line of cats roll out and in again, one after another. */
function blowHorns(root: ParentNode, from: number, ms: number): void {
  for (const [index, horn] of [...root.querySelectorAll('.party-horn')].entries()) {
    animate(horn, [{ transform: 'scaleX(0.3)' }, { transform: 'scaleX(1)', offset: 0.3 }, { transform: 'scaleX(1)', offset: 0.6 }, { transform: 'scaleX(0.3)' }], from + index * 150, 760, 'ease-out', Math.ceil(ms / 760));
  }
}

export function playParty(layer: HTMLElement, plan: PartyPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'poppers' ? 'toss' : 'follow');
  const size = stage.tiles[0]?.size ?? 30;
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const side = index % 2 ? 1 : -1;
    const wide = clamp(size * 1.15, 26, 60);
    const from = { x: x + side * size * 1.5, y: y + size * 1.5 };
    spotBox(layer, 'party-popper', from.x, from.y, wide, wide * 1.5, `<div class="season-fill" style="transform:rotate(${-side * 45}deg)">${popper(index)}</div>`, at, 1300);
    const mouth = { x: from.x - side * wide * 0.42, y: from.y - wide * 0.42 };
    burst(layer, mouth, { x: x - side * size * 0.4, y: y - size * 0.4 }, size, index, at + POP_WAIT);
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'party-line', partyLineSvg(plan.paint + turn * 3));
    march(box, pass.enterAt, span, 300);
    blowHorns(box, pass.enterAt, span);
    for (const [index, cat] of [...box.querySelectorAll('.party-cat')].entries()) {
      animate(cat, [{ transform: 'rotate(-4deg)' }, { transform: 'translateY(-5px) rotate(0deg)' }, { transform: 'rotate(4deg)' }, { transform: 'translateY(-5px) rotate(0deg)' }, { transform: 'rotate(-4deg)' }], pass.enterAt + index * 90, 1200, 'ease-in-out', Math.ceil(span / 1200));
    }
  }
  return taken;
}

/* ---------- The wins ---------- */

export const DROP_MS = 8800;
export const CLOCK_MS = 8600;
/** When the new year begins, in both. */
export const TWELVE = 4300;

/** A hat stands this much over its cat, for a height of one. */
const HAT_OVER = 0.31;

/** The ball of yarn that comes down: gold thread wound round it, with glass beads that glitter. */
const YARN_BALL = svg('0 0 100 100', `<circle cx="50" cy="50" r="46" fill="#f4bf3f" stroke="${LINE}" stroke-width="3"/><g fill="none" stroke="#a8721a" stroke-width="2.6" stroke-linecap="round"><path d="M8 38 C30 14 66 10 90 30 M5 50 C32 24 72 22 95 46 M7 63 C34 38 72 36 94 60 M14 77 C38 54 70 52 88 74 M28 90 C44 72 64 70 76 86"/><path d="M34 7 C18 34 20 66 38 94 M50 4 C36 34 38 66 54 96 M66 7 C56 32 58 66 70 91"/></g><path d="M20 30 C28 18 40 12 50 12" fill="none" stroke="#fff3c4" stroke-width="5" stroke-linecap="round" opacity="0.85"/>`);
const BEADS = [[30, 30], [52, 24], [73, 34], [22, 52], [44, 48], [66, 54], [84, 56], [34, 70], [56, 74], [74, 76]] as const;

export interface DropPlan {
  tower: { x: number; width: number; height: number };
  ball: { size: number; from: number; to: number };
  /** The cats on the roofs beside the tower, and how high their roofs are. */
  cats: { x: number; height: number }[];
  roof: number;
  rockets: { x: number; y: number; size: number; at: number; color: string }[];
}

export function planDrop(view: Size, floor: number, random: Random = Math.random): DropPlan {
  const room = roomUnder(floor);
  const top = floor - room;
  const size = clamp(Math.min(room * 0.24, view.width * 0.22), 26, 120);
  const height = clamp(Math.min(room * 0.36, view.width * 0.27), 30, 150);
  const roof = room * 0.14;
  const tower = { x: view.width / 2, width: size * 1.15, height: room * 0.4 };
  // Two cats on a phone; more where there is room, the same number on each side.
  const aside = clamp(Math.floor((view.width / 2 - tower.width / 2) / (height * 1.05)), 1, 3);
  const gap = Math.min((view.width / 2 - tower.width / 2) / aside, height * 1.25);
  const cats = [-1, 1].flatMap((side) => Array.from({ length: aside }, (_, index) => ({ x: view.width / 2 + side * (tower.width / 2 + gap * (index + 0.5)), height })));
  const spots = [0.2, 0.8, 0.36, 0.66, 0.12, 0.88, 0.5];
  return {
    tower,
    roof,
    cats,
    ball: { size, from: top + size / 2, to: floor - tower.height - size / 2 },
    rockets: spots.map((share, index) => ({
      x: view.width * share, y: top + room * lerp(0.14, 0.4, random()), size: clamp(Math.min(room * 0.5, view.width * 0.42), 60, 260), at: TWELVE + 100 + index * 500, color: pick(index),
    })),
  };
}

/** The roofs of a town at night, as wide as the page: far ones, and the two rows of near ones the cats sit on. */
function townSvg(view: Size, room: number, { tower, roof }: DropPlan, random: Random): string {
  const parts: string[] = [];
  const count = clamp(Math.round(view.width / 62), 6, 24);
  const wide = view.width / count;
  for (let index = 0; index < count; index += 1) {
    const tall = room * lerp(0.2, 0.44, random());
    parts.push(`<path d="M${(index * wide).toFixed(1)} ${room.toFixed(1)} V${(room - tall).toFixed(1)} H${((index + 1) * wide + 1).toFixed(1)} V${room.toFixed(1)} Z" fill="${index % 2 ? '#2b2a5c' : '#242350'}"/>`);
    for (let y = room - tall + 9; y < room - roof - 8; y += 15) for (let x = index * wide + 9; x < (index + 1) * wide - 10; x += 14) if (random() < 0.45) parts.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="5" height="7" fill="#ffd98a" opacity="0.75"/>`);
  }
  const [left, right] = [tower.x - tower.width / 2, tower.x + tower.width / 2];
  parts.push(`<path d="M0 ${(room - roof).toFixed(1)} H${view.width.toFixed(1)} V${room.toFixed(1)} H0 Z" fill="#17163a"/><path d="M0 ${(room - roof).toFixed(1)} H${view.width.toFixed(1)}" stroke="#5a559c" stroke-width="4"/>`);
  const high = room - tower.height;
  parts.push(`<path d="M${left.toFixed(1)} ${room.toFixed(1)} V${high.toFixed(1)} H${right.toFixed(1)} V${room.toFixed(1)} Z" fill="#37346f" stroke="#17163a" stroke-width="3"/><path d="M${(left - 5).toFixed(1)} ${high.toFixed(1)} H${(right + 5).toFixed(1)}" stroke="#ffd257" stroke-width="5" stroke-linecap="round"/>`);
  for (let y = high + 14; y < room - 10; y += 18) for (let step = 0; step < 3; step += 1) parts.push(`<rect x="${(lerp(left, right, (step + 1) / 4) - 4).toFixed(1)}" y="${y.toFixed(1)}" width="8" height="10" fill="#ffd98a"/>`);
  // The pole goes up to where the ball starts.
  parts.push(`<path d="M${tower.x.toFixed(1)} ${high.toFixed(1)} V2" stroke="#c9cbe4" stroke-width="4" stroke-linecap="round"/>`);
  return `<svg viewBox="0 0 ${view.width.toFixed(1)} ${room.toFixed(1)}" aria-hidden="true" focusable="false">${parts.join('')}</svg>`;
}

const confetti = (index: number) => ({ className: 'party-paper', color: pick(index) });

export function playDrop(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-midnight', DROP_MS, (scene, view, floor) => {
    const plan = planDrop(view, floor, random);
    const room = roomUnder(floor);
    const { ball, cats, rockets, roof } = plan;
    for (const { x, y, size, at, color } of rockets) firework(scene, x, y, floor, size, color, at);
    stand(scene, 'midnight-town', view.width / 2, floor, view.width, room, townSvg(view, room, plan, random));
    const glow = fixedBox('season-glow', view.width / 2, ball.to, ball.size * 3.4, ball.size * 3.4);
    scene.append(glow);
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], TWELVE, 600);
    // Down it comes, a step for each second that is counted.
    const yarn = fixedBox('season-prop midnight-ball', view.width / 2, ball.to, ball.size, ball.size);
    yarn.innerHTML = `<div class="season-fill">${YARN_BALL}</div>${BEADS.map(([x, y], index) => `<i class="midnight-bead" style="left:${x}%;top:${y}%;background:${pick(index)}"></i>`).join('')}`;
    scene.append(yarn);
    const up = ball.from - ball.to;
    const seconds = 4;
    const start = TWELVE - seconds * 1000;
    animate(yarn, [0, 1, 2, 3].flatMap((step) => [{ transform: `translateY(${lerp(up, 0, step / seconds).toFixed(1)}px)`, offset: step / seconds, easing: 'ease-in-out' }, { transform: `translateY(${lerp(up, 0, (step + 1) / seconds).toFixed(1)}px)`, offset: (step + 0.72) / seconds }]).concat({ transform: 'translateY(0.0px)', offset: 1 }), start, seconds * 1000);
    animate(yarn.firstElementChild!, [{ transform: 'rotate(-160deg)' }, { transform: 'none' }], start, seconds * 1000, 'ease-in-out');
    for (const [index, bead] of [...yarn.querySelectorAll('.midnight-bead')].entries()) animate(bead, [{ opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }], (index * 310) % 1400, 1400, 'ease-in-out', 7);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'midnight-cat', x, floor - roof + 2, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, partyHat(paint + index) + HORN(catCoat(paint + index), paint + index), 'happy', 'up', { front: 'left' })}</div>`);
      animate(cat, [{ opacity: 0, transform: 'translateY(16%)' }, { opacity: 1, transform: 'none' }], 250 + index * 110, 450, 'ease-out');
      // They blow their horns when it is midnight, and not before.
      for (const horn of cat.querySelectorAll('.party-horn')) animate(horn, [{ transform: 'scaleX(0.3)' }, { transform: 'scaleX(0.3)' }], 0, TWELVE);
      blowHorns(cat, TWELVE + 100 + index * 90, 3600);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-9%) rotate(-4deg)' }, { transform: 'none' }, { transform: 'translateY(-9%) rotate(4deg)' }, { transform: 'none' }], TWELVE + index * 90, 900, 'ease-in-out', 4);
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 14), 24, 80), size: [6, 11], from: TWELVE + 100, to: TWELVE + 2200, ms: 2200 }, confetti);
    for (const [index, count] of ['3', '2', '1'].entries()) showWords(scene, WORDS_Y, count, '', TWELVE - (3 - index) * 1000, TWELVE - (2 - index) * 1000 - 80, 'is-first-night');
    showWords(scene, WORDS_Y, GREETING, '', TWELVE + 60, DROP_MS - 300, 'is-first-night');
    return [
      ...[3, 2, 1].map((each): SoundCue => ({ at: TWELVE - each * 1000, sound: 'tok' })),
      { at: TWELVE, sound: 'jingle' } as SoundCue,
      ...[250, 1300, 2500].map((at): SoundCue => ({ at: TWELVE + at, sound: 'trumpet' })),
      ...rockets.map(({ at }): SoundCue => ({ at, sound: 'pop' })),
    ].sort((a, b) => a.at - b.at);
  });
}

/** The ballroom clock without its hands, 200 x 200; its middle is at (100, 100). */
const CLOCK = `<circle cx="100" cy="100" r="96" fill="#d79a2b" stroke="${LINE}" stroke-width="4"/><circle cx="100" cy="100" r="82" fill="#fff8e4" stroke="${LINE}" stroke-width="3"/>${Array.from({ length: 12 }, (_, hour) => `<path d="M100 ${hour % 3 ? 27 : 24} V${hour % 3 ? 36 : 42}" stroke="${LINE}" stroke-width="${hour % 3 ? 4 : 7}" stroke-linecap="round" transform="rotate(${hour * 30} 100 100)"/>`).join('')}${Array.from({ length: 12 }, (_, hour) => `<circle cx="100" cy="11" r="3" fill="#fff3c4" transform="rotate(${hour * 30 + 15} 100 100)"/>`).join('')}`;
const CLOCK_SVG = svg('0 0 200 200', `${CLOCK}<g class="midnight-hand is-hour"><path d="M100 108 L93 96 L100 54 L107 96 Z" fill="${LINE}"/></g><g class="midnight-hand is-minute"><path d="M100 112 L95 98 L100 32 L105 98 Z" fill="#a81c4a" stroke="${LINE}" stroke-width="1.5"/></g><circle cx="100" cy="100" r="7" fill="#d79a2b" stroke="${LINE}" stroke-width="2.4"/>`);
const balloon = (index: number): string => svg('0 0 40 54', `<path d="M20 2 C32 2 38 11 37 21 C36 32 27 40 20 42 C13 40 4 32 3 21 C2 11 8 2 20 2 Z" fill="${pick(index)}" stroke="${LINE}" stroke-width="2"/><path d="M20 42 L16 48 H24 Z" fill="${pick(index)}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 13 C12 10 14 8 17 7.4" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`);

export interface ClockPlan {
  clock: { x: number; y: number; size: number };
  cats: { x: number; height: number; at: number }[];
}

export function planClock(view: Size, floor: number): ClockPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.4, view.width * 0.28), 34, 180);
  const size = clamp(Math.min(room * 0.66, view.width * 0.66), 70, 380);
  const count = clamp(Math.floor((view.width * 0.96) / (height * 1.1)), 2, 6);
  const gap = Math.min((view.width * 0.96) / count, height * 1.5);
  return {
    clock: { x: view.width / 2, y: floor - room + size / 2, size },
    cats: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * gap, height, at: 350 + index * 140 })),
  };
}

export function playClock(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-ballroom', CLOCK_MS, (scene, view, floor) => {
    const { clock, cats } = planClock(view, floor);
    const { x, y, size } = clock;
    const glow = fixedBox('season-glow', x, y, size * 1.9, size * 1.9);
    scene.append(glow);
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], TWELVE, 700);
    const face = fixedBox('season-prop midnight-clock', x, y, size, size);
    face.innerHTML = CLOCK_SVG;
    scene.append(face);
    animate(face, [{ opacity: 0, transform: 'scale(0.8)' }, { opacity: 1, transform: 'none' }], 0, 600, 'ease-out');
    animate(face, [{ rotate: '0deg' }, { rotate: '-2deg' }, { rotate: '2deg' }, { rotate: '0deg' }], TWELVE, 500, 'ease-in-out', 3);
    // The last minutes go by, tick by tick.
    const ticks = 5;
    const from = TWELVE - ticks * 700;
    const minutes = Array.from({ length: ticks }, (_, tick) => [{ transform: `rotate(${(tick - ticks) * 6}deg)`, offset: tick / ticks }, { transform: `rotate(${(tick - ticks) * 6}deg)`, offset: (tick + 0.75) / ticks }]).flat();
    animate(face.querySelector('.is-minute')!, [...minutes, { transform: 'rotate(0deg)', offset: 1 }], from, ticks * 700);
    animate(face.querySelector('.is-hour')!, [{ transform: 'rotate(-2.5deg)' }, { transform: 'rotate(0deg)' }], from, ticks * 700);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x: place, height, at }] of cats.entries()) {
      const cat = stand(scene, 'midnight-cat', place, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, partyHat(paint + index) + TOAST(catCoat(paint + index)), 'happy', 'up', BEARING)}</div>`);
      riseUp(cat, at, 600, HAT_OVER);
      const lean = index % 2 ? -6 : 6;
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `translateY(-7%) rotate(${lean}deg)` }, { transform: 'none' }], TWELVE + 100 + index * 80, 800, 'ease-in-out', 5);
    }
    const count = clamp(Math.round(view.width / 26), 14, 46);
    const wide = clamp(size * 0.13, 22, 46);
    fall(scene, floor, random, { count, size: [wide * 0.8, wide * 1.25], from: TWELVE + 50, to: TWELVE + 1500, ms: 2700, drift: 50, turn: 24 }, (index) => ({ className: 'party-balloon', html: balloon(index) }));
    fall(scene, floor, random, { count, size: [6, 10], from: TWELVE, to: TWELVE + 1900, ms: 2000 }, confetti);
    showWords(scene, WORDS_Y, GREETING, '', TWELVE + 60, CLOCK_MS - 300, 'is-first-night');
    return [
      ...Array.from({ length: ticks }, (_, tick): SoundCue => ({ at: from + (tick + 0.75) * 700, sound: 'tok' })),
      ...[0, 500, 1000].map((at): SoundCue => ({ at: TWELVE + at, sound: 'jingle' })),
      ...[1500, 1950, 2500, 3100].map((at): SoundCue => ({ at: TWELVE + at, sound: 'pop' })),
    ].sort((a, b) => a.at - b.at);
  });
}

/* ---------- Under the sea ---------- */

const PEARL_LANDS = 3400;

export function playFirstNightSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-first-night',
    hat: paintedHat('hat-cone'),
    // The ball of the sea is a great pearl that sinks on its own. When it is down, feather stars open wide above it, slowly, as
    // fireworks do up there, and plankton glows between them.
    more: ({ scene, view, floor, room }) => {
      const size = clamp(Math.min(room * 0.24, view.width * 0.2), 34, 130);
      const [from, to] = [floor - room + size * 0.5, floor - room * 0.52];
      const glow = fixedBox('season-glow', view.width / 2, to, size * 3, size * 3);
      scene.append(glow);
      animate(glow, [{ opacity: 0 }, { opacity: 0.9 }], PEARL_LANDS - 200, 1200);
      const pearl = fixedBox('season-prop sea-prop', view.width / 2, to, size, size);
      pearl.innerHTML = '<img class="sea-art" src="sprites/fourth/pearl-moon.webp" alt="" draggable="false" style="display:block;width:100%;height:100%">';
      scene.append(pearl);
      animate(pearl, [{ opacity: 0 }, { opacity: 1 }], 200, 700);
      animate(pearl, [{ transform: `translateY(${(from - to).toFixed(1)}px)` }, { transform: `translate(${(size * 0.14).toFixed(1)}px, ${((from - to) * 0.6).toFixed(1)}px)`, offset: 0.4 }, { transform: `translate(${(-size * 0.1).toFixed(1)}px, ${((from - to) * 0.25).toFixed(1)}px)`, offset: 0.75 }, { transform: 'none' }], 400, PEARL_LANDS - 400, 'ease-in-out');
      const wide = clamp(Math.min(room * 0.34, view.width * 0.27), 44, 190);
      const tints = ['', 'filter:hue-rotate(45deg) saturate(1.3) brightness(1.5)', 'filter:hue-rotate(200deg) brightness(1.4)', 'filter:hue-rotate(290deg) brightness(1.3)', 'filter:hue-rotate(130deg) brightness(1.3)'];
      for (const [index, [x, y]] of ([[0.18, 0.82], [0.82, 0.78], [0.17, 0.46], [0.83, 0.44], [0.5, 0.86]] as const).entries()) {
        const star = fixedBox('season-prop sea-prop', view.width * x, floor - room * y, wide * artWide('feather-rosette'), wide);
        star.innerHTML = seaArt('feather-rosette', `transform-origin:50% 50%;${tints[index % tints.length]!}`);
        scene.append(star);
        const at = PEARL_LANDS + index * 420;
        animate(star, [{ opacity: 0, transform: 'scale(0.1) rotate(-50deg)' }, { opacity: 1, transform: 'scale(1.06) rotate(0deg)', offset: 0.45 }, { opacity: 1, transform: 'scale(1) rotate(6deg)' }], at, 1700, 'ease-out');
      }
      seaDrift(scene, view, floor, room, random, [{ name: 'plankton-star' }], { count: 14, size: [0.03, 0.05], band: [0.36, 0.9], light: '255 214 130' });
    },
    sounds: [{ at: 1200, sound: 'bubble' }, { at: PEARL_LANDS, sound: 'jingle' }, ...[300, 1100, 1900].map((at) => ({ at: PEARL_LANDS + at, sound: 'bubble' as const }))],
  }, random);
}
