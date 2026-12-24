/**
 * Thanksgiving: food, family and thanks. No Pilgrims, and nobody dressed up as a Native American.
 *
 * - New puzzle: cats clear the table, with a cart, and the tiles go along; or a turkey is on the run, with a cat after it.
 * - Win: a long table fills up as the cats sit down; or the parade, with balloons as big as houses. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catHeadSvg, catSideSvg } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { seaPile, standStill } from '../../ui/sea-art';
import {
  SITTING, WORDS_Y, crossingPlan, dressedCat, fall, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, stand, svg, swing, trot,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { pumpkin } from './drawings';
import { driftFallSea } from './fall-sea';

export type ClearingVariant = ShuffleVariant<'clearing'>;
export type ClearingPlan = ScenePlan<ClearingVariant>;

/** The cart and its cat: 180 x 100. The turkey and the cat after it: 200 x 90. */
const CART_ASPECT = 100 / 180;
const TURKEY_ASPECT = 90 / 200;

export function planClearing(stage: SceneStage, random: Random = Math.random, variant: ClearingVariant = 'clearing'): ClearingPlan {
  if (variant === 'turkey-trot') {
    return crossingPlan(stage, random, variant, { aspect: TURKEY_ASPECT, widest: 0.78, ms: 2100, every: 1950 }, ({ enterAt, exitAt }) => [0.2, 0.45, 0.7].map((share, index): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: index === 1 ? 'scuttle' : 'gobble' })), 0.46);
  }
  return crossingPlan(stage, random, variant, { aspect: CART_ASPECT, widest: 0.7, ms: 2600, every: 1900 }, ({ enterAt, exitAt }) => [0.2, 0.42, 0.64].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'clank' })), 0.46);
}

/** A turkey from the side, on the run to our right, 90 x 84. Its `turkey-leg` groups step. */
const TURKEY = svg(
  '0 0 90 84',
  '<g stroke="#3a1d0a" stroke-width="2" stroke-linejoin="round">' +
    [-62, -38, -14, 10, 34].map((turn, index) => `<path transform="rotate(${turn} 32 48)" d="M32 48 C22 30 22 10 32 2 C42 10 42 30 32 48 Z" fill="${['#8a3f1c', '#c8702e', '#e8b04a', '#c8702e', '#8a3f1c'][index]}"/>`).join('') +
    '<g class="turkey-leg"><path d="M34 66 V80 H42" fill="none" stroke="#c98a1e" stroke-width="4" stroke-linecap="round"/></g><g class="turkey-leg"><path d="M46 66 V80 H54" fill="none" stroke="#c98a1e" stroke-width="4" stroke-linecap="round"/></g>' +
    '<path d="M18 50 C18 34 36 30 50 36 C58 38 60 30 60 22 C60 12 74 10 76 20 C77 28 72 32 71 42 C70 60 56 70 42 70 C28 70 18 62 18 50 Z" fill="#7a4622"/><path d="M30 46 C40 42 52 48 50 56 C44 64 32 60 30 46 Z" fill="#a8642f"/><path d="M75 19 L86 22 L75 26 Z" fill="#f0b93a"/><path d="M75 26 C79 28 79 36 75 38 C72 35 72 29 75 26 Z" fill="#d1353c"/></g><circle cx="69.5" cy="19" r="2" fill="#1b110a"/>',
);

function trotSvg(paint: number): string {
  return svg('0 0 200 90', `<svg x="0" y="30" width="100" height="60" overflow="visible">${catSideSvg(paint)}</svg><svg x="104" y="6" width="90" height="84" overflow="visible">${TURKEY}</svg>`);
}

/** Plates, a pie and a pot on a cart, pushed by a cat: to our right. */
function cartSvg(paint: number): string {
  const plate = (y: number) => `<path d="M96 ${y} H134 C132 ${y + 5} 98 ${y + 5} 96 ${y} Z" fill="#fbf6ea" stroke="#4a3a2a" stroke-width="1.6"/>`;
  const wheel = (x: number) => `<circle cx="${x}" cy="93" r="6" fill="#4a3a2a"/><circle cx="${x}" cy="93" r="2" fill="#d8c8a8"/>`;
  return svg(
    '0 0 180 100',
    `<svg x="0" y="42" width="96" height="57.6" overflow="visible">${catSideSvg(paint)}</svg><g stroke="#4a3a2a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M84 50 L92 56 V88 M172 56 V88" fill="none" stroke-width="4"/><path d="M86 56 H178 V62 H86 Z M88 80 H176 V86 H88 Z" fill="#b9814a"/></g>${wheel(98)}${wheel(166)}` +
      `<g class="cart-load">${[52, 47, 42, 37, 32, 27].map(plate).join('')}<path d="M138 56 C137 44 175 44 174 56 Z" fill="#e0a04a" stroke="#6b3f10" stroke-width="1.8"/><path d="M144 48 L154 56 M156 46 L166 55 M168 48 L158 56 M156 46 L146 55" stroke="#6b3f10" stroke-width="1.3"/><path d="M104 80 V68 H128 V80 Z M104 71 H98 M128 71 H134" fill="#6f7a86" stroke="#2c333b" stroke-width="2"/><path d="M142 80 C140 70 166 70 164 80 Z" fill="#8a3f1c" stroke="#3a1d0a" stroke-width="1.8"/></g>`,
  );
}

export function playClearing(layer: HTMLElement, plan: ClearingPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const trotting = plan.variant === 'turkey-trot';
  const taken = playHits(layer, stage, cells, plan.hits, trotting ? 'knock' : 'follow');
  for (const pass of plan.passes) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, trotting ? 'turkey-trot' : 'table-cart', trotting ? trotSvg(plan.paint) : cartSvg(plan.paint), trotting ? 5 : 0, 0.05);
    trot(box, pass.enterAt, span, trotting ? 190 : 340);
    swing(box.querySelectorAll('.turkey-leg'), pass.enterAt, span, 170, 34);
    const load = box.querySelector('.cart-load');
    if (load) animate(load, [{ transform: 'none' }, { transform: 'translateY(-1.500px) rotate(0.800deg)' }, { transform: 'rotate(-0.800deg)' }, { transform: 'none' }], pass.enterAt, 260, 'ease-in-out', Math.ceil(span / 260));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const TABLE_MS = 7800;
export const BALLOONS_MS = 8200;
const GREETING = 'Happy Thanksgiving!';

export interface TablePlan {
  table: { width: number; height: number };
  cats: { x: number; height: number; at: number }[];
  /** What is on the table, its middle and its width, and when it is put there. */
  dishes: { x: number; width: number; at: number }[];
}

export function planTable(view: Size, floor: number): TablePlan {
  const room = roomUnder(floor);
  const cat = clamp(Math.min(room * 0.72, view.width * 0.3), 40, 210);
  const height = cat * 0.5;
  const width = view.width * 0.96;
  const count = clamp(Math.floor((width * 0.94) / (cat * 0.86)), 3, 9);
  const gap = (width * 0.94) / count;
  // The middle ones first, and then to both ends.
  const order = Array.from({ length: count }, (_, index) => index).sort((a, b) => Math.abs(a - (count - 1) / 2) - Math.abs(b - (count - 1) / 2));
  const dish = Math.min(gap * 0.8, height * 1.1);
  // Between the cats, so that no dish hides a face.
  const plates = count - 1;
  return {
    table: { width, height },
    cats: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * gap, height: cat, at: 500 + order.indexOf(index) * Math.min(330, 2200 / count) })),
    dishes: Array.from({ length: plates }, (_, index) => ({ x: view.width / 2 + (index - (plates - 1) / 2) * gap, width: dish, at: 2700 + index * Math.min(260, 1500 / plates) })),
  };
}

const ROAST = svg('0 0 80 44', '<path d="M4 36 C4 42 76 42 76 36 Z" fill="#fbf6ea" stroke="#4a3a2a" stroke-width="2"/><g stroke="#5b2a0c" stroke-width="2" stroke-linejoin="round"><path d="M14 36 C10 20 26 8 42 10 C58 10 68 22 66 36 Z" fill="#c8702e"/><path d="M50 34 C46 26 54 20 60 24 L70 17 C73 14 78 17 76 20 C80 21 78 26 74 25 L64 33 C60 38 53 38 50 34 Z" fill="#dc8a42"/></g><path d="M22 24 C26 17 34 14 40 15" fill="none" stroke="#f3b878" stroke-width="3" stroke-linecap="round"/><g fill="#5d8a3a"><circle cx="10" cy="35" r="4"/><circle cx="72" cy="36" r="3.5"/></g><circle cx="16" cy="37" r="3" fill="#c8232c"/><circle cx="66" cy="38" r="2.6" fill="#c8232c"/>');
const PIE = svg('0 0 80 44', '<g stroke="#6b3f10" stroke-width="2" stroke-linejoin="round"><path d="M8 26 H72 L64 41 H16 Z" fill="#d8c8a8"/><path d="M4 27 C6 14 74 14 76 27 q-6 5 -12 0 q-6 5 -12 0 q-6 5 -12 0 q-6 5 -12 0 q-6 5 -12 0 q-6 5 -12 0 Z" fill="#e8b868"/><path d="M14 21 C20 14 60 14 66 21 C58 25 22 25 14 21 Z" fill="#d9772a"/></g><path d="M34 16 C32 10 38 6 41 9 C45 6 50 10 46 16 Z" fill="#ffffff" stroke="#b9b0a0" stroke-width="1.4"/>');
const BOWL = svg('0 0 80 44', '<path d="M12 20 C14 8 66 8 68 20 Z" fill="#f6ecc4" stroke="#8a7a3a" stroke-width="2"/><path d="M30 13 C36 9 44 9 48 13 L44 17 H34 Z" fill="#ffd75e" stroke="#b98a12" stroke-width="1.4"/><path d="M6 19 H74 C74 34 58 41 40 41 C22 41 6 34 6 19 Z" fill="#a83c2c" stroke="#4a160e" stroke-width="2"/><path d="M12 26 q7 6 14 0 q7 6 14 0 q7 6 14 0 q7 6 14 0" fill="none" stroke="#f3c46a" stroke-width="2.4" stroke-linecap="round"/>');
const DISHES = [PIE, ROAST, BOWL, svg('0 0 80 44', `<svg x="16" y="-1" width="50" height="42" overflow="visible">${pumpkin()}</svg>`)] as const;

export function playTable(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-thanks', TABLE_MS, (scene, view, floor) => {
    const plan = planTable(view, floor);
    const { table } = plan;
    const paint = Math.floor(random() * CAT_FACES.length);
    const sounds: SoundCue[] = [];
    for (const [index, { x, height, at }] of plan.cats.entries()) {
      const cat = stand(scene, 'thanks-cat', x, floor, height * SITTING, height, dressedCat(paint + index, ''));
      riseUp(cat, at);
      animate(cat, [{ rotate: '0deg' }, { rotate: `${index % 2 === 0 ? 5 : -5}deg` }, { rotate: '0deg' }], at + 900, 1500, 'ease-in-out', 4);
      sounds.push({ at: at + 200, sound: 'tok' });
    }
    const cloth = stand(scene, 'thanks-table', view.width / 2, floor, table.width, table.height, '');
    riseUp(cloth, 200, 600);
    const middle = Math.floor(plan.dishes.length / 2);
    for (const [index, { x, width, at }] of plan.dishes.entries()) {
      // The roast is in the middle, where it belongs.
      const look = index === middle ? 1 : [0, 2, 3][Math.abs(index - middle) % 3]!;
      const dish = stand(scene, 'thanks-dish', x, floor - table.height * 0.86, width, width * 0.55, DISHES[look]!);
      animate(dish, [{ opacity: 0, transform: 'translateY(-60%)' }, { opacity: 1, transform: 'none', offset: 0.7 }, { transform: 'scale(1.060, 0.9)', offset: 0.85 }, { opacity: 1, transform: 'none' }], at, 480, 'ease-in');
      sounds.push({ at: at + 330, sound: 'thud' });
    }
    const served = plan.dishes.at(-1)!.at;
    showWords(scene, WORDS_Y, GREETING, '', served + 300, TABLE_MS - 300, 'is-thanks');
    return [...sounds.sort((a, b) => a.at - b.at), { at: served + 700, voice: 'meow', rate: 1, level: 0.5 }];
  });
}

export interface BalloonsPlan {
  balloons: { behind: number; width: number; y: number; kind: number }[];
  handlers: number;
  from: number;
  to: number;
}

export function planBalloons(view: Size, floor: number): BalloonsPlan {
  const room = roomUnder(floor);
  const handlers = clamp(room * 0.24, 26, 84);
  const width = clamp(Math.min(room * 0.52, view.width * 0.46), 48, 230);
  const balloons = [0, 1, 2].map((index) => ({ behind: index * width * 1.5, width, y: floor - room + width * 0.5 + (index % 2) * room * 0.05, kind: index }));
  return { balloons, handlers, from: -width * 0.7, to: view.width + balloons.at(-1)!.behind + width * 0.7 };
}

/** The balloons of the parade, 100 x 100 each: a cat's head, a fish and a pumpkin. */
const FISH_BALLOON = svg('0 0 100 100', '<g stroke="#1f4a6b" stroke-width="2.6" stroke-linejoin="round"><path d="M70 50 L98 26 V74 Z" fill="#4fa3d1"/><path d="M4 52 C12 22 56 16 80 50 C56 84 12 80 4 52 Z" fill="#79c3e8"/><path d="M42 30 C50 14 62 16 66 24 L58 34 Z M42 72 C50 86 60 84 64 76 L56 68 Z" fill="#4fa3d1"/></g><path d="M34 32 C42 44 42 58 34 70" fill="none" stroke="#1f4a6b" stroke-width="2.2"/><circle cx="22" cy="46" r="6" fill="#ffffff" stroke="#1f4a6b" stroke-width="2"/><circle cx="21" cy="46" r="2.6" fill="#14202b"/><path d="M8 58 C12 62 17 62 20 60" fill="none" stroke="#1f4a6b" stroke-width="2.2" stroke-linecap="round"/><path d="M20 34 C28 27 40 25 50 27" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>');

export function playBalloons(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-parade-day', BALLOONS_MS, (scene, view, floor) => {
    const plan = planBalloons(view, floor);
    const { handlers } = plan;
    // A street of houses behind, far off.
    const street = document.createElement('div');
    street.className = 'parade-street';
    street.style.height = `${(roomUnder(floor) * 0.42).toFixed(1)}px`;
    scene.append(street);
    const paint = Math.floor(random() * CAT_FACES.length);
    const start = 300;
    const span = BALLOONS_MS - 400 - start;
    for (const [index, { behind, width, y, kind }] of plan.balloons.entries()) {
      const along = (element: Element) => animate(element, [{ transform: `translateX(${(plan.from - behind).toFixed(1)}px)` }, { transform: `translateX(${(plan.to - behind).toFixed(1)}px)` }], start, span);
      const foot = floor - handlers * 0.55;
      const low = y + width * 0.3;
      const ropes = fixedBox('parade-ropes', 0, (low + foot) / 2, width * 1.1, foot - low);
      ropes.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M34 0 L8 100 M50 6 V100 M66 0 L92 100" fill="none" stroke="#4a3a2a" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>`;
      scene.append(ropes);
      along(ropes);
      const balloon = fixedBox('season-prop parade-balloon', 0, y, width, width);
      const picture = kind === 0 ? catHeadSvg(paint + 1, 'happy') : kind === 1 ? FISH_BALLOON : `<div class="season-fill" style="padding:8% 0">${pumpkin(false)}</div>`;
      balloon.innerHTML = `<div class="season-fill">${picture}</div>`;
      scene.append(balloon);
      along(balloon);
      animate(balloon.firstElementChild!, [{ transform: 'rotate(-4deg)' }, { transform: 'translateY(-4%) rotate(4deg)' }, { transform: 'rotate(-4deg)' }], index * 200, 1900, 'ease-in-out', 5);
      for (const [place, share] of [-0.46, 0, 0.46].entries()) {
        const wide = handlers / 0.6;
        const cat = stand(scene, 'parade-handler', share * width * 1.1, floor, wide, handlers, `<div class="season-fill">${catSideSvg(paint + index * 3 + place)}</div>`);
        along(cat);
        trot(cat, start, span, 380);
      }
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 24), 16, 50), size: [5, 9], from: 600, to: 4700, ms: 2900 }, (index) => ({ className: 'parade-paper', color: ['#e08a2c', '#a83c2c', '#fff3d6', '#5d8a3a'][index % 4]! }));
    showWords(scene, WORDS_Y, GREETING, '', 1700, BALLOONS_MS - 300, 'is-thanks');
    return Array.from({ length: 12 }, (_, beat): SoundCue => ({ at: 600 + beat * 520, sound: beat % 4 === 1 ? 'horn' : 'snare' }));
  });
}

/** A cook's hat, 60 x 52, for the sea folk. */
const COOK_HAT = svg('0 0 60 52', '<path d="M12 30 C-2 26 0 6 16 8 C20 -4 40 -4 44 8 C60 6 62 26 48 30 L47 44 H13 Z" fill="#ffffff" stroke="#8f98a8" stroke-width="2" stroke-linejoin="round"/><path d="M13 36 H47 M22 30 V20 M30 30 V18 M38 30 V20" fill="none" stroke="#c3cad6" stroke-width="2" stroke-linecap="round"/>');

export function playThanksSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-thanks',
    hat: COOK_HAT,
    // A table of the sea. The pie is a sea biscuit on a table coral, the bowl an empty shell heaped with sea grapes, round
    // sponges and weed: nothing on it is an animal. Both stand on stones, so that they show over the heads of the sea folk.
    more: ({ scene, view, floor, room }) => {
      standStill(scene, view, floor, room, [
        seaPile([{ name: 'pumpkin-cups' }, { name: 'pumpkin-urchin', scale: 0.72 }, { name: 'pumpkin-anemone', scale: 0.44 }], 0.08, 0.42),
        seaPile([{ name: 'sea-pillar', scale: 0.62 }, { name: 'table-coral' }, { name: 'biscuit-pie', scale: 0.8 }], 0.34, 0.5),
        seaPile([{ name: 'sea-pillar', scale: 0.8 }, { name: 'shell-bowl' }], 0.68, 0.5),
        seaPile([{ name: 'pumpkin-brain' }, { name: 'pumpkin-sponge', scale: 0.64 }], 0.93, 0.38),
      ]);
      driftFallSea(scene, view, floor, room, random, 1);
    },
    sounds: [{ at: 1900, sound: 'thud' }, { at: 3300, sound: 'thud' }],
  }, random);
}
