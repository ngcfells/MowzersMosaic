/**
 * Chinese New Year. The lion dance is meant to be fun, and two cats dance it: one is the head, the other the back. There is
 * nothing in it that belongs to one year only: no animal of the year and no number.
 *
 * - New puzzle: the lion dances over the board and tosses the tiles; or strings of firecrackers go off, from the
 *   bottom up, and the tiles hop off.
 * - Win: red lanterns and fireworks; or the lion takes a red envelope, and a scroll with good wishes unrolls.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat, catFace } from '../../ui/pets';
import { animate, burst, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import {
  SITTING, WORDS_Y, boardOf, byTime, dressedCat, fall, firework, openScene, passBox, passHits, planPasses, playHits, riseUp, roomUnder, spotHits, stand, swing,
  type Hit, type Pass, type Random,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type LionVariant = ShuffleVariant<'lions'>;

export const LIONS_MS = 6700;
export const LION_ASPECT = 0.7;
const HOPS = 6;

export interface CrackerString {
  x: number;
  top: number;
  /** The height of one pair of crackers, and how many hang one under the other. */
  size: number;
  count: number;
  /** When each goes off, the lowest first. */
  pops: number[];
}

export interface LionPlan {
  variant: LionVariant;
  duration: number;
  paint: number;
  passes: Pass[];
  strings: CrackerString[];
  hits: Hit[];
  sounds: SoundCue[];
}

export function planLions(stage: SceneStage, random: Random = Math.random, variant: LionVariant = 'lion-dance'): LionPlan {
  const paint = Math.floor(random() * CAT_FACES.length);
  const plan: LionPlan = { variant, duration: LIONS_MS, paint, passes: [], strings: [], hits: [], sounds: [] };
  if (variant === 'firecrackers') {
    const box = boardOf(stage);
    const count = box.width > 520 ? 5 : 4;
    const lane = box.width / count;
    const size = clamp(Math.min(lane * 0.5, box.height / 13), 18, 46);
    const pairs = clamp(Math.floor((box.height * 0.86) / size), 6, 13);
    const taken = new Set<number>();
    for (let index = 0; index < count; index += 1) {
      const start = 800 + ((index * 2) % count) * 420;
      const every = (LIONS_MS - 1100 - 420 * (count - 1) - 800) / pairs;
      const string: CrackerString = { x: box.left + lane * (index + 0.5), top: box.top + box.height * 0.02, size, count: pairs, pops: Array.from({ length: pairs }, (_, pop) => start + pop * every) };
      plan.strings.push(string);
      for (const [pop, at] of string.pops.entries()) plan.sounds.push({ at, sound: pop % 3 === 0 ? 'pop' : 'tok' });
    }
    // In the order they go off, so that a string does not take what its neighbor's turn is for.
    const pops = plan.strings.flatMap((string) => string.pops.map((at, pop) => ({ at, x: string.x, y: string.top + string.size * (string.count - pop - 0.3) }))).sort((a, b) => a.at - b.at);
    for (const { at, x, y } of pops) plan.hits.push(...spotHits(stage, taken, { x: x + (random() - 0.5) * lane * 0.8, y }, random() < 0.45 ? 2 : 1, lane * 0.7, at));
  } else {
    plan.passes = planPasses(stage, random, { aspect: LION_ASPECT, widest: 0.6, ms: 2500, every: 1950 });
    plan.hits = passHits(stage, plan.passes, random, LIONS_MS);
    for (const { enterAt, exitAt } of plan.passes) {
      for (let hop = 0; hop < HOPS; hop += 1) plan.sounds.push({ at: lerp(enterAt, exitAt, (hop + 0.5) / HOPS), sound: hop % 2 === 0 ? 'drum-low' : 'drum-slap' });
    }
  }
  byTime(plan.hits);
  plan.sounds.sort((a, b) => a.at - b.at);
  return plan;
}

const LINE = '#5b0d12';
const GOLD = '#f6c945';

/** The lion, 160 x 112, dancing to our right. `lion-head` bobs, `lion-jaw` snaps and the `lion-leg` groups step. */
export function lionSvg(paint: number): string {
  const front = catCoat(paint);
  const back = catCoat(paint + 2);
  const leg = (x: number, coat: typeof front) =>
    `<g class="lion-leg"><path d="M${x - 8} 72 H${x + 8} L${x + 6} 100 H${x - 6} Z" fill="#e8482f" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M${x - 8} 94 q4 6 8 0 q4 6 8 0 v7 h-16 Z" fill="#fff6df" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x - 6} 111 C${x - 8} 103 ${x + 4} 101 ${x + 7} 105 C${x + 11} 107 ${x + 10} 111 ${x + 7} 111 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
  const scallop = (y: number) => `M16 ${y} ${'q8 9 16 0 '.repeat(6)}`;
  const mane = Array.from({ length: 13 }, (_, index) => {
    const turn = ((index * 360) / 13 + 100) * (Math.PI / 180);
    return `<circle cx="${(120 + Math.cos(turn) * 33).toFixed(1)}" cy="${(44 + Math.sin(turn) * 33).toFixed(1)}" r="8.5" fill="${index % 2 === 0 ? '#fff6df' : GOLD}" stroke="${LINE}" stroke-width="1.6"/>`;
  }).join('');
  const eye = (x: number) =>
    `<circle cx="${x}" cy="32" r="8.5" fill="#ffffff" stroke="${LINE}" stroke-width="2"/><circle cx="${x + 1.5}" cy="33" r="4.2" fill="#1b1414"/><circle cx="${x + 3}" cy="31.3" r="1.3" fill="#ffffff"/><path d="M${x - 9} 23 q9 -8 18 0" fill="none" stroke="#2f8f5b" stroke-width="4.5" stroke-linecap="round"/>`;
  return (
    '<svg viewBox="0 0 160 112" aria-hidden="true" focusable="false">' +
    `<path d="M14 62 C2 58 0 44 6 36" fill="none" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M14 62 C2 58 0 44 6 36" fill="none" stroke="#e8482f" stroke-width="5.5" stroke-linecap="round"/><circle cx="7" cy="33" r="8" fill="#fff6df" stroke="${LINE}" stroke-width="2"/>` +
    leg(28, back) + leg(50, back) + leg(86, front) + leg(106, front) +
    `<path d="M14 80 C8 50 26 36 54 37 C80 38 96 40 108 44 V82 Z" fill="#d9322b" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path d="M22 54 q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 12 0 M18 66 q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 12 0 q6 7 12 0" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="${scallop(78)} V86 ${'q-8 9 -16 0 '.repeat(6)}Z" fill="${GOLD}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<g class="lion-head">${mane}` +
    `<path d="M88 44 C86 18 102 6 122 6 C144 6 156 20 154 42 C153 50 148 54 142 55 H98 C92 54 89 50 88 44 Z" fill="#e8482f" stroke="${LINE}" stroke-width="2.5"/>` +
    // Inside the mouth: the cat that dances the head.
    `<path d="M97 52 H149 V68 C146 82 102 82 97 68 Z" fill="#4a1016" stroke="${LINE}" stroke-width="2"/>${catFace(123, 65, 11.5, front, 'happy')}` +
    `<path d="M94 50 C104 57 142 57 152 50 L150 57 C138 63 108 63 96 57 Z" fill="#fff6df" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>` +
    eye(108) + eye(137) +
    `<circle cx="123" cy="44" r="6" fill="${GOLD}" stroke="${LINE}" stroke-width="2"/><path d="M117 8 C118 -4 128 -4 129 8 Z" fill="${GOLD}" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/><circle cx="123" cy="16" r="5" fill="#bfe6f5" stroke="${LINE}" stroke-width="1.8"/>` +
    `<circle cx="93" cy="14" r="6.5" fill="#fff6df" stroke="${LINE}" stroke-width="1.8"/><circle cx="153" cy="14" r="6.5" fill="#fff6df" stroke="${LINE}" stroke-width="1.8"/>` +
    `<g class="lion-jaw"><path d="M98 74 C104 84 142 84 148 74 L146 82 C138 92 108 92 100 82 Z" fill="#e8482f" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/><path d="M104 86 q4 10 8 1 q5 11 11 1 q5 11 11 -1 q4 8 7 -3" fill="#fff6df" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/></g></g></svg>`
  );
}

/** The dance: the head up and down and from side to side, the mouth, and the steps. */
function dance(lion: Element, from: number, ms: number): void {
  const beat = 420;
  const times = Math.ceil(ms / beat);
  const head = lion.querySelector('.lion-head');
  if (head) animate(head, [{ transform: 'none' }, { transform: 'translateY(-7px) rotate(-9deg)' }, { transform: 'translateY(3px) rotate(6deg)' }, { transform: 'none' }], from, beat * 2, 'ease-in-out', Math.ceil(times / 2));
  const jaw = lion.querySelector('.lion-jaw');
  if (jaw) animate(jaw, [{ transform: 'none' }, { transform: 'translateY(7px)' }, { transform: 'none' }], from, beat, 'ease-in-out', times);
  swing(lion.querySelectorAll('.lion-leg'), from, ms, beat, 18);
}

/** One pair of firecrackers on its cord, 40 x 40. */
const CRACKERS =
  `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M20 0 V40" stroke="#7a5a1c" stroke-width="2.4"/><g stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"><path d="M19 8 L3 22 L10 32 L22 14 Z" fill="#e02e2e"/><path d="M21 8 L37 22 L30 32 L18 14 Z" fill="#c9202a"/><path d="M3 22 L10 32 L13 28 L6 19 Z M37 22 L30 32 L27 28 L34 19 Z" fill="${GOLD}"/></g></svg>`;
const SPARK = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M20 0 L24 13 L37 6 L28 18 L40 22 L27 25 L32 38 L20 29 L9 38 L13 25 L0 21 L12 17 L4 5 L16 12 Z" fill="#ffd75e" stroke="#e05a1f" stroke-width="2" stroke-linejoin="round"/></svg>';

export function playLions(layer: HTMLElement, plan: LionPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'firecrackers' ? 'knock' : 'toss');
  for (const pass of plan.passes) dance(passBox(layer, pass, 'lion', lionSvg(plan.paint), HOPS, 0.09), pass.enterAt, pass.exitAt - pass.enterAt);
  for (const [number, { x, top, size, count, pops }] of plan.strings.entries()) {
    const string = fixedBox('season-spot cracker-string', x, top + (size * count) / 2, size, size * count);
    layer.append(string);
    animate(string, [{ transform: 'translateY(-30%)', opacity: 0 }, { transform: 'none', opacity: 1 }], number * 70, 480, 'ease-out');
    animate(string, [{ rotate: '-1.5deg' }, { rotate: '1.5deg' }, { rotate: '-1.5deg' }], 0, 900 + number * 60, 'ease-in-out', 7);
    for (let place = 0; place < count; place += 1) {
      const pair = document.createElement('div');
      pair.className = 'cracker-pair';
      pair.style.cssText = `top:${(size * place).toFixed(1)}px;height:${size.toFixed(1)}px`;
      pair.innerHTML = CRACKERS;
      string.append(pair);
      const at = pops[count - 1 - place]!;
      animate(pair, [{ opacity: 1 }, { opacity: 0 }], at, 60);
      const y = top + size * (place + 0.6);
      const flash = fixedBox('season-spot cracker-spark', x + (place % 2 === 0 ? -0.3 : 0.3) * size, y, size * 1.7, size * 1.7);
      flash.innerHTML = SPARK;
      layer.append(flash);
      animate(flash, [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: `scale(1) rotate(${place * 40}deg)`, offset: 0.25 }, { opacity: 0, transform: `scale(1.2) rotate(${place * 40 + 20}deg)` }], at, 330, 'ease-out');
      if (place % 2 === 0) burst(layer, 'cracker-smoke', { x, y }, size * 2, at + 80, 700, [0.3, 0.9, 1.4]);
    }
  }
  return taken;
}

/* ---------- The wins ---------- */

export const LANTERNS_MS = 7800;
export const FIRST_ROCKET = 1500;
export const ENVELOPE_MS = 8000;
export const TAKEN_AT = 3300;
const GREETING = 'Happy Chinese New Year!';

/** A round red lantern with a gold cap and tassel, 60 x 84. */
export const LANTERN =
  `<svg viewBox="0 0 60 84" aria-hidden="true" focusable="false"><path d="M30 -30 V8" stroke="#6b4a12" stroke-width="2"/><g stroke="${LINE}" stroke-width="2" stroke-linejoin="round"><ellipse cx="30" cy="32" rx="27" ry="22" fill="#e02e2e"/><path d="M30 10 C20 18 20 46 30 54 M30 10 C40 18 40 46 30 54 M12 18 C6 26 6 38 12 46 M48 18 C54 26 54 38 48 46" fill="none" stroke="#a5161c" stroke-width="1.8"/><path d="M19 8 H41 V13 H19 Z M19 51 H41 V56 H19 Z" fill="${GOLD}"/></g>` +
  `<path d="M30 56 V64 M26 64 H34 M27 65 V82 M30 65 V84 M33 65 V82" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="22" cy="26" rx="5" ry="9" fill="#ffd9a0" opacity="0.5"/></svg>`;

export interface FestivalPlan {
  lanterns: { x: number; height: number; y: number }[];
  rockets: { x: number; y: number; size: number; at: number; color: string }[];
  cats: { x: number; height: number }[];
}

const COLORS = ['#ff6b5e', '#ffd75e', '#ff9ad0', '#9fe0ff', '#b7f09a'] as const;

export function planFestival(view: Size, floor: number, random: Random = Math.random): FestivalPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.3, view.width * 0.2), 34, 120);
  const count = clamp(Math.round(view.width / (height * 1.15)), 3, 11);
  const cat = clamp(Math.min(room * 0.4, view.width * 0.24), 34, 130);
  const size = clamp(Math.min(room * 0.62, view.width * 0.5), 60, 300);
  const under = floor - room;
  return {
    // Hung on a cord that dips in the middle.
    lanterns: Array.from({ length: count }, (_, index) => {
      const share = (index + 0.5) / count;
      return { x: view.width * share, height, y: under + height / 2 + 4 * room * 0.07 * share * (1 - share) };
    }),
    rockets: Array.from({ length: 7 }, (_, index) => ({
      x: view.width * lerp(0.14, 0.86, ((index * 3) % 7) / 6),
      y: clamp(under + room * lerp(0.28, 0.6, random()), under + size * 0.3, floor - cat * 0.7),
      size: size * lerp(0.75, 1, random()),
      at: FIRST_ROCKET + index * 640,
      color: COLORS[index % COLORS.length]!,
    })),
    cats: [-1, 1].map((side) => ({ x: view.width / 2 + side * cat * 0.55, height: cat })),
  };
}

export function playFestival(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-new-year', LANTERNS_MS, (scene, view, floor) => {
    const plan = planFestival(view, floor, random);
    for (const { x, y, size, at, color } of plan.rockets) firework(scene, x, y, floor, size, color, at);
    for (const [index, { x, height, y }] of plan.lanterns.entries()) {
      const lantern = fixedBox('year-lantern', x, y, (height * 60) / 84, height);
      lantern.innerHTML = LANTERN;
      scene.append(lantern);
      animate(lantern, [{ transform: `translateY(${(-y - height).toFixed(0)}px)` }, { transform: 'translateY(6%)', offset: 0.75 }, { transform: 'none' }], 100 + (index % 3) * 130, 850, 'ease-out');
      animate(lantern, [{ rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '-4deg' }], 0, 2100 + (index % 4) * 170, 'ease-in-out', 4);
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of plan.cats.entries()) {
      const cat = stand(scene, 'year-cat', x, floor, height * SITTING, height, dressedCat(paint + index * 3, ''));
      riseUp(cat, 600 + index * 160);
      animate(cat, [{ rotate: '0deg' }, { rotate: `${index === 0 ? 4 : -4}deg` }, { rotate: '0deg' }], 1700, 1700, 'ease-in-out', 3);
    }
    showWords(scene, WORDS_Y, GREETING, '', 1900, LANTERNS_MS - 300, 'is-new-year');
    return plan.rockets.flatMap(({ at }): SoundCue[] => [{ at: at - 480, sound: 'whoosh' }, { at, sound: 'pop' }]);
  });
}

export interface EnvelopePlan {
  lion: { width: number; from: number; at: number };
  /** The red envelope on its string, and how high the lion jumps for it. */
  envelope: { x: number; y: number; width: number };
  jump: number;
}

export function planEnvelope(view: Size, floor: number): EnvelopePlan {
  const room = roomUnder(floor);
  const width = clamp(Math.min((room * 0.62) / LION_ASPECT, view.width * 0.62), 70, 380);
  const height = width * LION_ASPECT;
  const jump = clamp(room - height * 1.06, 0, height * 0.4);
  const at = view.width / 2;
  const wide = clamp(width * 0.14, 14, 44);
  // It hangs where the mouth is at the top of the jump: the head is in the front of the lion.
  return { lion: { width, from: -width * 0.6, at }, envelope: { x: at + width * 0.28, y: floor - jump - height * 0.4, width: wide }, jump };
}

/** A red envelope with a coin on it, 40 x 56. */
export const ENVELOPE_CARD = `<svg viewBox="0 0 40 56" aria-hidden="true" focusable="false"><g stroke="${LINE}" stroke-width="2" stroke-linejoin="round"><path d="M3 2 H37 V54 H3 Z" fill="#e02e2e"/><path d="M3 2 H37 V12 C28 21 12 21 3 12 Z" fill="#c31f27"/><circle cx="20" cy="32" r="9" fill="${GOLD}"/></g><path d="M16.5 28.5 H23.5 V35.5 H16.5 Z" fill="none" stroke="${LINE}" stroke-width="1.8"/></svg>`;
const ENVELOPE = ENVELOPE_CARD.replace('focusable="false">', 'focusable="false"><path d="M20 -2400 V2" stroke="#6b4a12" stroke-width="2"/>');

export function playEnvelope(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-new-year', ENVELOPE_MS, (scene, view, floor) => {
    const { lion, envelope, jump } = planEnvelope(view, floor);
    const height = lion.width * LION_ASPECT;
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 24), 14, 44), size: [5, 9], from: 3500, to: 5200, ms: 2300 }, (index) => ({ className: 'year-paper', color: ['#e02e2e', GOLD, '#ff8d7a'][index % 3]! }));
    const tall = envelope.width * 1.4;
    const gift = fixedBox('year-envelope', envelope.x, envelope.y, envelope.width, tall);
    gift.innerHTML = ENVELOPE;
    animate(gift, [{ transform: `translateY(${(-envelope.y - tall).toFixed(0)}px)` }, { transform: 'none' }], 300, 900, 'ease-out');
    animate(gift, [{ rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '-6deg' }], 0, 1300, 'ease-in-out', 3);
    animate(gift, [{ opacity: 1 }, { opacity: 0 }], TAKEN_AT, 60);
    const box = stand(scene, 'year-lion', lion.at, floor, lion.width, height, lionSvg(Math.floor(random() * CAT_FACES.length)));
    // In front of the lion, to be seen until the mouth is on it.
    scene.append(gift);
    const arrive = 2300;
    animate(
      box,
      Array.from({ length: 13 }, (_, step) => ({
        transform: `translate(${(lerp(lion.from, lion.at, step / 12) - lion.at).toFixed(1)}px, ${step % 4 === 2 ? (-height * 0.08).toFixed(1) : 0}px)`,
      })),
      400,
      arrive - 400,
    );
    const up = `translateY(${(-jump).toFixed(1)}px) rotate(-5deg)`;
    animate(box, [{ transform: 'none' }, { transform: 'scaleY(0.93)', offset: 0.3 }, { transform: up, offset: 0.7, easing: 'ease-in' }, { transform: 'none' }], TAKEN_AT - 560, 800, 'ease-out');
    animate(box, [0, -5, 0, -5, 0].map((y) => ({ translate: `0 ${y}%` })), TAKEN_AT + 700, 1100, 'ease-in-out', 3);
    dance(box, 400, ENVELOPE_MS - 900);
    showWords(scene, WORDS_Y + 10, GREETING, 'Good luck, good health and happiness', TAKEN_AT + 350, ENVELOPE_MS - 300, 'is-new-year is-scroll');
    const card = scene.querySelector('.is-scroll');
    if (card) animate(card, [{ clipPath: 'inset(0 50%)' }, { clipPath: 'inset(0 0)' }], TAKEN_AT + 350, 900, 'ease-out');
    return [
      ...Array.from({ length: 15 }, (_, beat): SoundCue => ({ at: 500 + beat * 420, sound: beat % 2 === 0 ? 'drum-low' : 'drum-slap' })),
      { at: TAKEN_AT, sound: 'chomp' } as SoundCue,
    ].sort((a, b) => a.at - b.at);
  });
}
