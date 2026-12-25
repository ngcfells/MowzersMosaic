/**
 * Navratri: nine nights in September or October, kept with lamps, with the garba and dandiya dances, and in the south of India
 * with steps full of dolls. A holiday of faith: glad, but no joke in it, it greets nobody with words, and no goddess is drawn.
 *
 * - New puzzle: dancers go by with their sticks; or garbo, clay pots with holes and a light inside, lift the tiles.
 * - Win: pairs strike their sticks in time round a lamp pot; or the steps of dolls, where nine lamps are lit in nine colors, one
 *   for each night. Under the sea there are nine lights too.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catGrip, sitShoulder } from '../../ui/pets';
import { animate, fixedBox, lightFlame, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, crossingPlan, dressedCat, lineUp, march, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type GarbaVariant = ShuffleVariant<'garba'>;
export type GarbaPlan = ScenePlan<GarbaVariant>;

const LINE = '#3a1530';
/** A color for each night. */
export const NIGHTS = ['#f6c83a', '#4fae5a', '#9aa0ae', '#f0832c', '#fdfdfd', '#dc3440', '#3464d0', '#f07aa8', '#9a4cc0'] as const;

/* ---------- The dancers ---------- */

const DRESS = [['#e0308a', '#ffcf3a', '#1f9a8a'], ['#1f8ac0', '#ffd95a', '#e0308a'], ['#e8622c', '#fff0a0', '#7a3ac0'], ['#2f9a52', '#ffd23a', '#d8303c'], ['#7a3ac0', '#ffc84a', '#2fa0b0']] as const;

type Paws = readonly [readonly [number, number], readonly [number, number]];
/** One stick in each paw, with its bands: where the paw is, and which way the stick goes up from it. */
const stick = ([x, y]: readonly [number, number], turn: number, color: string): string =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M0 7 V-19" stroke="${LINE}" stroke-width="4.4" stroke-linecap="round"/><path d="M0 7 V-19" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/><path d="M-1.3 -5 H1.3 M-1.3 -10 H1.3 M-1.3 -15 H1.3" stroke="#fff6c4" stroke-width="1.5"/></g>`;

/** A dancer, with a wide skirt full of small mirrors or with a long shirt and a turban. The arms are `garba-arm`. */
function dancer(paint: number, index: number, paws: Paws, turns: readonly [number, number]): string {
  const [skirt, trim, sash] = DRESS[index % DRESS.length]!;
  const coat = catCoat(paint);
  const mirrors = [[12, 55], [19, 57.6], [25, 58.2], [31, 57.6], [38, 55]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#f4fbff" stroke="${LINE}" stroke-width="0.6"/>`).join('');
  const wear = index % 2 === 0
    ? `<path d="M16.4 40 H33.6 C42 45 48 53 48.6 60 C40 63.6 10 63.6 1.4 60 C2 53 8 45 16.4 40 Z" fill="${skirt}" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.4 53 C16 57 34 57 45.6 53 M2.2 58.4 C14 62 36 62 47.8 58.4" fill="none" stroke="${trim}" stroke-width="1.9"/>${mirrors}<path d="M15 33.4 C13.6 37 14 40 15.6 42 C22 44 28 44 34.4 42 C36 40 36.4 37 35 33.4 C29 36.6 21 36.6 15 33.4 Z" fill="${trim}" stroke="${LINE}" stroke-width="1.4"/><path d="M34 34.6 C29 42 22 46 15 47.4 L16.6 42.6 C22 41 27 38 30 35.6 Z" fill="${sash}" stroke="${LINE}" stroke-width="1"/>`
    : `<path d="M14.4 33 C10.4 41 8.6 50 8.8 57.4 C18 60.6 32 60.6 41.2 57.4 C41.4 50 39.6 41 35.6 33 C29 36.6 21 36.6 14.4 33 Z" fill="${skirt}" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/><path d="M25 36 V48" stroke="${trim}" stroke-width="2.4"/><path d="M8.9 54.6 C18 58 32 58 41.1 54.6" fill="none" stroke="${trim}" stroke-width="2"/><path d="M10.4 45 C20 48.6 30 48.6 39.6 45 L40.2 48.6 C30 52 20 52 9.8 48.6 Z" fill="${sash}" stroke="${LINE}" stroke-width="1"/>`;
  const turban = index % 2 === 0
    ? ''
    : `<g stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"><path d="M12 10.6 C9 -4 41 -4 38 10.6 C30 6 20 6 12 10.6 Z" fill="${sash}"/><path d="M12 10.6 C16 1 30 -3 38 6 L38 10.6 C30 6 20 6 12 10.6 Z" fill="${trim}"/></g><circle cx="25" cy="4.4" r="2.1" fill="#f4fbff" stroke="${LINE}" stroke-width="0.9"/>`;
  const arms = ([-1, 1] as const).map((side, at) => {
    const paw = paws[at]!;
    return `<g class="garba-arm" style="transform-origin:${sitShoulder(side).join('px ')}px">${catArm(coat, sitShoulder(side), [...paw])}${stick(paw, turns[at]!, at ? '#e0308a' : '#1f9a8a')}${catGrip(coat, sitShoulder(side), [...paw])}</g>`;
  }).join('');
  return dressedCat(paint, wear + turban + arms, 'happy', 'up', BEARING);
}

/** The pot of the garba, 80 x 84: clay with a pattern of holes, through which its light shines. */
const GARBO = (() => {
  const holes = [[24, 40], [32, 46], [40, 40], [48, 46], [56, 40], [20, 54], [30, 58], [40, 56], [50, 58], [60, 54], [30, 70], [40, 68], [50, 70]].map(([x, y], index) => (index % 2 ? `<circle cx="${x}" cy="${y}" r="2.9"/>` : `<path d="M${x} ${y! - 4.4} L${x! + 3.6} ${y} L${x} ${y! + 4.4} L${x! - 3.6} ${y} Z"/>`)).join('');
  return svg('0 0 80 84', `<path d="M26 22 C4 30 4 72 28 80 H52 C76 72 76 30 54 22 Z" fill="#b85a34" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/><path d="M12.6 34 C28 29 52 29 67.4 34" fill="none" stroke="#fff2d6" stroke-width="2.2" stroke-dasharray="3 3"/><path d="M11 63 C28 68 52 68 69 63" fill="none" stroke="#fff2d6" stroke-width="2.2" stroke-dasharray="3 3" opacity="0"/><g class="garba-holes" fill="#ffd75e" stroke="#ffeeb0" stroke-width="0.8">${holes}</g><path d="M22 14 H58 L55 24 H25 Z" fill="#cf6e42" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="40" cy="14" rx="18" ry="4.4" fill="#5a2414" stroke="${LINE}" stroke-width="2"/><path d="M27 19 H53" stroke="#ffd23a" stroke-width="2"/>`);
})();

/* ---------- The new puzzle ---------- */

export const DANDIYA_ASPECT = 82 / 210;
const UP: Paws = [[1, 28], [49, 28]];
const dancers = (paint: number): string => svg('0 0 210 82', [12, 80, 148].map((x, index) => `<g><svg x="${x}" y="17" width="50" height="64" viewBox="0 0 50 64" overflow="visible">${dancer(paint + index, paint + index, UP, [24, -24])}</svg></g>`).join(''));

export function planGarba(stage: SceneStage, random: Random = Math.random, variant: GarbaVariant = 'dandiya'): GarbaPlan {
  if (variant === 'lamp-pots') return spotPlan(stage, random, variant, { count: 9, per: 8, reach: 2.7, wait: 420 }, 'candle');
  return crossingPlan(stage, random, variant, { aspect: DANDIYA_ASPECT, widest: 0.82, ms: 3200, every: 1600 }, ({ enterAt, exitAt }) => [0.18, 0.34, 0.5, 0.66, 0.82].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'tok' })), 0.5);
}

/** The arms come in so that the sticks strike, and go out again, once in `beat`. */
function strike(box: Element, from: number, ms: number, beat: number): void {
  for (const [index, arm] of [...box.querySelectorAll('.garba-arm')].entries()) animate(arm, [{ transform: 'none' }, { transform: `rotate(${index % 2 ? -26 : 26}deg)`, offset: 0.5 }, { transform: 'none' }], from, beat, 'ease-in-out', Math.max(1, Math.floor(ms / beat)));
}

export function playGarba(layer: HTMLElement, plan: GarbaPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'lamp-pots' ? 'lift' : 'follow');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2.3, 52, 128);
  for (const { x, y, at } of plan.spots) {
    const box = spotBox(layer, 'garba-pot', x, y, wide, wide * 1.05, '<i class="garba-shine"></i>' + GARBO, at, 2100);
    animate(box.querySelector('.garba-shine')!, [{ opacity: 0 }, { opacity: 1 }], at + 300, 700);
    animate(box.querySelector('.garba-holes')!, [{ opacity: 0.12 }, { opacity: 1 }], at + 300, 700);
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'garba-dancers', dancers(plan.paint + turn * 3), 4, 0.04);
    march(box, pass.enterAt, span, 400);
    strike(box, pass.enterAt, span, 512);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const DANDIYA_MS = 8800;
export const DOLLS_MS = 9400;
const BEAT = 1040;

export interface DandiyaPlan {
  pot: { x: number; foot: number; height: number };
  /** In pairs: the one on our left and the one on our right meet between them. */
  dancers: { x: number; foot: number; height: number; way: 1 | -1 }[];
  strings: { left: number; width: number; top: number; sag: number; bulbs: number }[];
}

export function planDandiya(view: Size, floor: number): DandiyaPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.42, view.width * 0.24), 34, 200);
  const pair = height * 1.9;
  const pairs = clamp(Math.floor((view.width * 0.98) / pair), 2, 6);
  const step = pairs * pair > view.width * 0.98 ? (view.width * 0.98) / pairs : pair;
  const list: DandiyaPlan['dancers'] = [];
  for (let index = 0; index < pairs; index += 1) {
    const x = view.width / 2 + (index - (pairs - 1) / 2) * step;
    for (const side of [-1, 1] as const) list.push({ x: x + side * step * 0.235, foot: floor, height: Math.min(height, step / 1.9), way: side === -1 ? 1 : -1 });
  }
  const pot = clamp(Math.min(room * 0.3, view.width * 0.3), 34, 170);
  return {
    // It stands on its table behind the dancers, over their heads.
    pot: { x: view.width / 2, foot: floor - height * 1.28, height: Math.min(pot, room - height * 1.28 - room * 0.1) },
    dancers: list,
    strings: [0, 1].map((row) => ({ left: -8, width: view.width + 16, top: floor - room + row * room * 0.1, sag: room * 0.1, bulbs: clamp(Math.round(view.width / 34), 8, 40) })),
  };
}

export function playDandiya(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-navratri-night', DANDIYA_MS, (scene, view, floor) => {
    const plan = planDandiya(view, floor);
    for (const [row, { left, width, top, sag, bulbs }] of plan.strings.entries()) {
      const wire = fixedBox('garba-wire', left + width / 2, top + sag / 2, width, sag);
      wire.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 0 Q50 200 100 0" fill="none" stroke="#1c0c2c" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
      scene.append(wire);
      for (let index = 0; index < bulbs; index += 1) {
        const share = (index + 0.5) / bulbs;
        const bulb = fixedBox('garba-bulb', left + width * share, top + sag * 4 * share * (1 - share) + 5, 8, 10);
        bulb.style.setProperty('--night', NIGHTS[(index + row * 4) % NIGHTS.length]!);
        scene.append(bulb);
        animate(bulb, [{ opacity: 0.55 }, { opacity: 1 }, { opacity: 0.55 }], (index % 4) * 350, 2400, 'ease-in-out', 4);
      }
    }
    const { pot } = plan;
    const table = fixedBox('garba-stand', pot.x, (pot.foot + floor) / 2, pot.height * 1.5, floor - pot.foot);
    const glow = fixedBox('season-glow', pot.x, pot.foot - pot.height * 0.45, pot.height * 2.6, pot.height * 2.6);
    scene.append(glow, table);
    animate(glow, [{ opacity: 0.45 }, { opacity: 0.9 }, { opacity: 0.45 }], 0, 2600, 'ease-in-out', 4);
    stand(scene, 'garba-pot', pot.x, pot.foot, pot.height * (80 / 84), pot.height, GARBO);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, foot, height, way }] of plan.dancers.entries()) {
      // The stick nearer to the partner goes over to meet the other one.
      const paws: Paws = way === 1 ? [[3, 24], [52, 24]] : [[-2, 24], [47, 24]];
      const box = stand(scene, 'garba-dancer', x, foot, height * SITTING, height, `<div class="season-fill">${dancer(paint + index, index + (index >> 1), paws, way === 1 ? [10, 20] : [-20, -10])}</div>`);
      riseUp(box, 200 + (index >> 1) * 160, 800, 0.2);
      const body = box.firstElementChild!;
      const beats = Math.floor((DANDIYA_MS - 1700) / BEAT);
      animate(body, [{ transform: 'none' }, { transform: `translate(${way * 3}%, -5%) rotate(${way * 3}deg)`, offset: 0.5 }, { transform: 'none' }], 1300, BEAT, 'ease-in-out', beats);
      march(box, 1300, DANDIYA_MS - 1700, BEAT / 2);
      const arm = body.querySelectorAll('.garba-arm')[way === 1 ? 1 : 0];
      if (arm) animate(arm, [{ transform: `rotate(${way * -16}deg)` }, { transform: `rotate(${way * 2}deg)`, offset: 0.5 }, { transform: `rotate(${way * -16}deg)` }], 1300, BEAT, 'ease-in-out', beats);
    }
    return Array.from({ length: Math.floor((DANDIYA_MS - 1700) / BEAT) }, (_, beat): SoundCue[] => [{ at: 1300 + beat * BEAT, sound: 'drum-low' }, { at: 1300 + (beat + 0.5) * BEAT, sound: 'tok' }]).flat();
  });
}

export interface DollsPlan {
  /** The steps from the lowest up: the top of each, how wide it is, how tall what stands on it may be. */
  steps: { top: number; width: number; tall: number }[];
  lamps: { x: number; height: number; at: number }[];
  cats: { x: number; height: number }[];
}

export function planDolls(view: Size, floor: number): DollsPlan {
  const room = roomUnder(floor);
  // Always an odd number of steps.
  const count = 5;
  const widest = Math.min(view.width * 0.7, room * 1.25);
  const rise = Math.min((room * 0.86) / (count + 0.55), widest * 0.24);
  const steps = Array.from({ length: count }, (_, index) => ({ top: floor - rise * (0.62 + index), width: widest * (1 - index * 0.13), tall: rise * 0.86 }));
  // There is room for one at least on each side.
  const cat = Math.min(clamp(room * 0.36, 28, 170), (view.width / 2 - widest * 0.52) / (SITTING * 1.03));
  const span = Math.min(view.width * 0.96, widest * 1.06);
  const lamp = clamp(span / 26, 9, 26);
  return {
    steps,
    lamps: NIGHTS.map((_, index) => ({ x: view.width / 2 + ((index - 4) / 9) * span, height: lamp, at: 1300 + index * 560 })),
    cats: [...lineUp(view.width / 2 - widest * 0.52, 0, cat, 3), ...lineUp(view.width / 2 + widest * 0.52, view.width, cat, 3)],
  };
}

/** The dolls, each 40 x 44 with its foot at the bottom. No gods among them: animals, people of a village, pots and a tree. */
const DOLLS = (() => {
  const ink = `stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  const person = (shirt: string, skirt: string, hat: string) => `<g ${ink}><path d="M12 43 L15 26 H25 L28 43 Z" fill="${skirt}"/><path d="M13.6 17 H26.4 L27.6 29 H12.4 Z" fill="${shirt}"/><circle cx="20" cy="11.6" r="6" fill="#b9784c"/><path d="${hat}" fill="#2c1a22"/></g><circle cx="17.8" cy="12.4" r="0.9" fill="${LINE}"/><circle cx="22.2" cy="12.4" r="0.9" fill="${LINE}"/><path d="M17.8 15 Q20 16.4 22.2 15" fill="none" stroke="${LINE}" stroke-width="1"/><path d="M13 22 H27 M12.4 38 H27.6" stroke="#ffd23a" stroke-width="1.7"/>`;
  return [
    // An elephant with a cloth on its back.
    `<g ${ink}><path d="M10 43 V26 C10 14 30 13 33 23 C37 23 39 28 37 35 C36.6 39 33.6 39 33.8 35.6 C34 33 33 32 31 32 V43 H25 V35 H16.6 V43 Z" fill="#9aa4b8"/><path d="M13.4 18.4 C18 15.4 23 15.2 26 16.6 L25 28 H13 Z" fill="#dc3440"/><path d="M27 20 C22.6 20 22.6 30 28 30 C30.6 28 30.6 22 27 20 Z" fill="#b4bccc"/></g><circle cx="33" cy="25.6" r="1.1" fill="${LINE}"/><path d="M13.2 25.4 H25.2" stroke="#ffd23a" stroke-width="1.8"/>`,
    person('#e0308a', '#2f9a52', 'M13.4 11 C12 2 28 2 26.6 11 C23 7.6 17 7.6 13.4 11 Z'),
    // The pot with mango leaves and a coconut on it.
    `<g ${ink}><path d="M10 34 C6 24 14 21 14 21 H26 C26 21 34 24 30 34 C28 40 26 43 24 43 H16 C14 43 12 40 10 34 Z" fill="#e0a83a"/><path d="M20 21 C12 20 8 14 7 11 C14 11 19 15 20 21 C21 15 26 11 33 11 C32 14 28 20 20 21 Z" fill="#4fae5a"/><path d="M20 21 C13 15 14 6 20 2 C26 6 27 15 20 21 Z" fill="#8a5a34"/></g><path d="M10.6 31 H29.4" stroke="#dc3440" stroke-width="2.4"/>`,
    // A green parrot on its perch.
    `<g ${ink}><path d="M12 43 H28 M20 43 V34" fill="none"/><path d="M27 12 C28 3 12 3 12 15 C11 24 14 30 18 34 L16 41 L23 35 C29 31 30 21 27 12 Z" fill="#4fae5a"/><path d="M26.6 10.6 C33 10 33 16 29 18 C29 15 28 14 26.8 14 Z" fill="#dc3440"/><path d="M15 18 C15 26 19 30 22 31 C25 26 24 19 15 18 Z" fill="#2f8a48"/></g><circle cx="22.4" cy="11" r="1.3" fill="${LINE}"/>`,
    person('#3464d0', '#f0832c', 'M12.6 10 C11 0 29 0 27.4 10 C23 6 17 6 12.6 10 Z'),
    // A horse of painted wood.
    `<g ${ink}><path d="M9 43 L11 28 C9 26 8 22 6 21 C9 18 13 19 15 21 H23 C24 15 26 9 29 6 L30 9.6 C35 12 37 15 36 18 C33 19 31 17.6 30 17.6 C29 23 29 27 28 30 L30 43 H25 L23 32 H16 L14 43 Z" fill="#fdf0dc"/><path d="M15 20.6 H23.4 L23 28 H15 Z" fill="#9a4cc0"/></g><path d="M29 6.6 C24 9 22 14 22.6 19" fill="none" stroke="#dc3440" stroke-width="2.6"/><circle cx="31.4" cy="13" r="1" fill="${LINE}"/><path d="M15 24.4 H23.2" stroke="#ffd23a" stroke-width="1.6"/>`,
    // A drum with its ropes.
    `<g ${ink}><path d="M8 18 C16 12 24 12 32 18 V36 C24 42 16 42 8 36 Z" fill="#c8642c"/><ellipse cx="20" cy="17.6" rx="12" ry="4.4" fill="#fff0d0"/></g><circle cx="20" cy="17.6" r="2.4" fill="${LINE}"/><path d="M9 22 L14 38 L20 22 L26 38 L31 22" fill="none" stroke="#fff0d0" stroke-width="1.5"/>`,
  ].map((body) => svg('0 0 40 44', body));
})();

const LAMP = svg('0 0 40 20', `<path d="M3 6 C6 20 34 20 37 6 Z" fill="var(--night)" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="20" cy="6" rx="17" ry="4" fill="#e8b46a" stroke="${LINE}" stroke-width="1.6"/>`);

export function playDolls(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-navratri-steps', DOLLS_MS, (scene, view, floor) => {
    const { steps, lamps, cats } = planDolls(view, floor);
    // The highest first, so that each step stands before the one behind it.
    for (const [index, { top, width, tall }] of [...steps.entries()].reverse()) {
      const step = fixedBox('season-prop doll-step', view.width / 2, (top + floor) / 2, width, floor - top);
      step.classList.toggle('is-other', index % 2 === 1);
      scene.append(step);
      const count = Math.max(3, Math.floor(width / (tall * 1.18)));
      for (let place = 0; place < count; place += 1) {
        const x = view.width / 2 + ((place - (count - 1) / 2) / count) * width * 0.98;
        // The same on both sides, as they are set out.
        const kind = (Math.abs(place - (count - 1) / 2) * 2 + index * 2) % DOLLS.length;
        const doll = stand(scene, 'doll', x, top + 1, tall * (40 / 44), tall, DOLLS[Math.floor(kind)]!);
        animate(doll, [{ opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1, transform: 'none' }], 250 + index * 260 + place * 60, 480, 'ease-out');
      }
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of cats.entries()) riseUp(stand(scene, 'navratri-cat', x, floor, height * SITTING, height, dressedCat(paint + index, '', 'happy')), 400 + index * 170, 800);
    for (const [index, { x, height, at }] of lamps.entries()) {
      const glow = fixedBox('garba-light', x, floor - height * 1.2, height * 5.4, height * 5.4);
      glow.style.setProperty('--night', NIGHTS[index]!);
      scene.append(glow);
      animate(glow, [{ opacity: 0 }, { opacity: 0.75 }], at, 900);
      stand(scene, 'navratri-lamp', x, floor, height * 2, height, LAMP).style.setProperty('--night', NIGHTS[index]!);
      const flame = fixedBox('season-flame', x, floor - height * 1.32, height * 0.72, height * 1.2);
      scene.append(flame);
      lightFlame(flame, at, DOLLS_MS, index);
    }
    return lamps.map(({ at }): SoundCue => ({ at, sound: 'candle' })).concat([{ at: 6700, sound: 'pluck' }, { at: 7300, sound: 'pluck' }]);
  });
}

/* ---------- Under the sea ---------- */

export function playNavratriSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    props: [seaGrowth('rose-anemone', 0.1, 0.5, 0), seaGrowth('sea-lily', 0.3, 0.46, 1, 'filter:hue-rotate(-20deg) saturate(1.3)'), seaGrowth('sea-lily', 0.7, 0.46, 2, 'filter:hue-rotate(40deg) saturate(1.3)'), seaGrowth('rose-anemone', 0.9, 0.5, 3, 'filter:hue-rotate(60deg)')],
    more: ({ scene, view, floor, room }) => {
      // Nine lantern jellies, one for each night, in a bow over the sea floor.
      const turns = [30, 100, 180, 14, 0, -18, 210, -34, 270];
      const lights = ['255 206 90', '150 240 150', '200 210 230', '255 170 90', '255 245 230', '255 130 130', '130 170 255', '255 160 200', '210 150 255'];
      hangLanterns(scene, view, floor, room, turns.map((turn, index) => ({
        name: 'jelly-lantern' as const, at: 0.08 + index * 0.105, up: 0.5 + Math.sin((index / 8) * Math.PI) * 0.16, height: 0.17, light: lights[index]!,
        style: index === 2 ? 'filter:saturate(0.15) brightness(1.1);' : index === 4 ? 'filter:saturate(0.2) brightness(1.6);' : `filter:hue-rotate(${turn}deg) brightness(1.1);`,
      })));
    },
    sounds: Array.from({ length: 9 }, (_, index) => ({ at: 1100 + index * 420, sound: 'candle' as const })),
  }, random);
}
