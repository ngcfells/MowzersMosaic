/**
 * The win effects of Easter:
 *
 * - Hatching: painted eggs on the win sheet rock, crack and open, and out come chicks, and one kitten.
 * - The parade: daffodils come up, and a bunny hops by with chicks behind it and a cat in bunny ears at the end.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catHeadSvg } from '../../ui/pets';
import { animate, fixedBox, showWords } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';
import { BUNNY_ASPECT, BUNNY_COATS, EGG_ASPECT, bunnySvg, eggSvg, hopAlong } from './eggs';
import { BUNNY_EARS } from './hats';
import { dressedCat, openScene } from '../../ui/season-kit';

type Random = () => number;

export const HATCH_MS = 7800;
export const FIRST_CRACK = 1300;
export const CRACK_EVERY = 430;
export const PARADE_MS = 8000;
/** The words take this much height. */
const WORDS = 44;
const CAT_ASPECT = 50 / 64;
/** How much a pair of bunny ears stands over its cat, for a height of one. */
export const EARS_OVER = 0.3;
const GREETING = 'Happy Easter!';

export interface HatchPlan {
  wordsY: number;
  height: number;
  /** How far the top of an egg, and who was in it, go up. */
  rise: number;
  eggs: { x: number; design: number; opens: number; kitten: boolean }[];
}

export function planHatching(view: Size, floor: number, random: Random = Math.random): HatchPlan {
  const wordsY = WORDS / 2 + 4;
  const room = floor - WORDS - 10;
  const height = clamp(Math.min(room * 0.56, view.width * 0.3), 40, 170);
  const wide = height * EGG_ASPECT;
  const count = clamp(Math.floor((view.width * 0.96) / (wide * 1.22)), 3, 9);
  const lane = Math.min((view.width * 0.96) / count, wide * 1.7);
  const design = Math.floor(random() * 5);
  // One of the middle ones, so that it is seen.
  const kitten = clamp(Math.floor(count / 2) + (random() < 0.5 ? 0 : -1), 0, count - 1);
  // From one side to the other in two rounds, and the kitten's last of all.
  const order = Array.from({ length: count }, (_, index) => index).filter((index) => index !== kitten);
  const turns = [...order.filter((index) => index % 2 === 0), ...order.filter((index) => index % 2 === 1), kitten];
  const every = Math.min(CRACK_EVERY, 2600 / count);
  return {
    wordsY,
    height,
    rise: Math.min(room - height, height * 0.62),
    eggs: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * lane, design: design + index, opens: FIRST_CRACK + turns.indexOf(index) * every, kitten: index === kitten })),
  };
}

/** A chick from the front, 40 x 44. */
const CHICK =
  '<svg viewBox="0 0 40 44" aria-hidden="true" focusable="false"><g stroke="#8a5a0c" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M17 5 C16 2 18 0 20 3 C22 0 25 1 23 5" fill="#ffd84d"/><path d="M20 4 C30 4 34 12 33 19 C38 25 38 43 20 43 C2 43 2 25 7 19 C6 12 10 4 20 4 Z" fill="#ffe064"/>' +
  '<path d="M5.5 26 C1 28 1 34 4 37 C7 35 9 31 8.5 27 Z M34.5 26 C39 28 39 34 36 37 C33 35 31 31 31.5 27 Z" fill="#f8c93b"/><path d="M16.5 18.5 L20 16.5 L23.5 18.5 L20 22.5 Z" fill="#ef8b2c" stroke-width="1.2"/></g><g fill="#22160c"><circle cx="14" cy="15" r="2"/><circle cx="26" cy="15" r="2"/></g><g fill="#ffffff"><circle cx="14.7" cy="14.3" r="0.7"/><circle cx="26.7" cy="14.3" r="0.7"/></g><g fill="#f7a35e" opacity="0.6"><circle cx="10.5" cy="19" r="2"/><circle cx="29.5" cy="19" r="2"/></g></svg>';

/** A chick from the side, facing right, 40 x 40. Its `chick-leg` groups step. */
const CHICK_SIDE =
  '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g fill="none" stroke="#c96f16" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="chick-leg" d="M16 31 V38 H20"/><path class="chick-leg" d="M22 31 V38 H26"/></g>' +
  '<g stroke="#8a5a0c" stroke-width="1.6" stroke-linejoin="round"><path d="M4 19 L8 22 C10 18 15 18 18 18 C16 9 20 4 26 4 C33 4 36 9 35 15 C34 19 32 21 32 24 C31 31 25 34 18 34 C10 34 5 28 4 19 Z" fill="#ffe064"/><path d="M12 23 C15 20 22 21 23 25 C20 30 13 29 12 23 Z" fill="#f8c93b"/><path d="M35 11 L40 13 L34.7 15.5 Z" fill="#ef8b2c" stroke-width="1.2"/></g><circle cx="29.5" cy="11" r="1.8" fill="#22160c"/></svg>';

const TUFT = '<svg viewBox="0 0 60 20" aria-hidden="true" focusable="false"><path d="M2 20 L6 6 L11 20 L16 2 L21 20 L27 7 L32 20 L38 1 L42 20 L48 6 L52 20 L57 9 L58 20 Z" fill="#6fb563" stroke="#3c7d3b" stroke-width="1.2" stroke-linejoin="round"/></svg>';

export function playHatching(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-hatching', HATCH_MS, (scene, view, floor) => {
    const plan = planHatching(view, floor, random);
    const { height, rise } = plan;
    const wide = height * EGG_ASPECT;
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, design, opens, kitten }] of plan.eggs.entries()) {
      const nest = fixedBox('hatch-egg', x, floor - height / 2 + 2, wide, height);
      const layer = (className: string, html: string) => {
        const part = document.createElement('div');
        part.className = className;
        part.innerHTML = html;
        nest.append(part);
        return part;
      };
      // Who is in it sits between the back of the shell and its front, and shows once the top is off.
      const inside = layer(kitten ? 'hatch-in is-kitten' : 'hatch-in', kitten ? catHeadSvg(paint, 'happy') : CHICK);
      const lower = layer('hatch-part', eggSvg(design, 'bottom'));
      const upper = layer('hatch-part', eggSvg(design, 'top'));
      // Whole until it cracks, at its first rock.
      const whole = layer('hatch-part', eggSvg(design));
      animate(whole, [{ opacity: 1 }, { opacity: 0 }], opens - 480, 60);
      scene.append(nest);
      const arrive = 100 + index * 70;
      animate(nest, [{ transform: 'translateY(110%)' }, { transform: 'translateY(-7%)', offset: 0.7 }, { transform: 'none' }], arrive, 550, 'ease-out');
      animate(nest, [0, -8, 7, -9, 8, -5, 0].map((lean) => ({ rotate: `${lean}deg` })), opens - 620, 620, 'ease-in-out');
      // The top flies off to the side, and lies down on nothing: it fades on the way.
      const side = index % 2 === 0 ? 1 : -1;
      animate(
        upper,
        [
          { transform: 'none', opacity: 1, easing: 'ease-out' },
          { transform: `translate(${(side * wide * 0.3).toFixed(1)}px, ${(-rise).toFixed(1)}px) rotate(${side * 60}deg)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
          { transform: `translate(${(side * wide * 0.62).toFixed(1)}px, ${(height * 0.35).toFixed(1)}px) rotate(${side * 170}deg)`, opacity: 0 },
        ],
        opens,
        900,
      );
      animate(inside, [{ opacity: 0, transform: 'translateY(34%) scale(0.8)' }, { opacity: 1, transform: 'translateY(20%) scale(0.9)', offset: 0.15 }, { opacity: 1, transform: 'translateY(-14%)', offset: 0.6 }, { opacity: 1, transform: 'none' }], opens, 620, 'ease-out');
      animate(inside, [{ rotate: '0deg' }, { rotate: '7deg' }, { rotate: '-7deg' }, { rotate: '0deg' }], opens + 800 + (index % 3) * 130, 1100, 'ease-in-out', 4);
      animate(lower, [{ rotate: '0deg' }, { rotate: `${side * 2}deg` }, { rotate: '0deg' }], opens + 200, 700, 'ease-in-out', 3);
    }
    const tufts = Math.ceil(view.width / 70);
    for (let index = 0; index < tufts; index += 1) {
      const wideTuft = clamp(height * 0.5, 26, 66);
      const tuft = fixedBox('hatch-grass', ((index + 0.5) / tufts) * view.width, floor - wideTuft / 6 + 1, wideTuft, wideTuft / 3);
      tuft.innerHTML = TUFT;
      scene.append(tuft);
    }
    const open = Math.max(...plan.eggs.map(({ opens }) => opens));
    showWords(scene, plan.wordsY, GREETING, '', Math.min(open + 300, HATCH_MS - 3300), HATCH_MS - 300, 'is-easter');
    return plan.eggs.flatMap(({ opens, kitten }): SoundCue[] => [{ at: opens, sound: 'tok' }, { at: opens + 260, sound: kitten ? 'squeak' : 'cheep' }]).sort((a, b) => a.at - b.at);
  });
}

export interface ParadePlan {
  wordsY: number;
  bunny: { width: number; hops: number; from: number; to: number };
  /** Behind the bunny. */
  chicks: { behind: number; size: number }[];
  cat: { behind: number; height: number };
  flowers: { x: number; height: number; at: number }[];
}

export function planParade(view: Size, floor: number, random: Random = Math.random): ParadePlan {
  const wordsY = WORDS / 2 + 4;
  const room = floor - WORDS - 10;
  // A hop goes up by a quarter of its width, and the ears stand over the box.
  const width = clamp(Math.min(room / (BUNNY_ASPECT + 0.36), view.width * 0.34), 50, 190);
  const size = width * 0.36;
  const chicks = [0, 1, 2].map((index) => ({ behind: width * 0.78 + index * size * 1.25, size }));
  const catHeight = Math.min(width * 0.8, room / (1 + EARS_OVER + 0.08));
  const cat = { behind: chicks.at(-1)!.behind + size * 0.7 + catHeight * 0.5, height: catHeight };
  const from = -width * 0.6;
  const to = view.width + cat.behind + catHeight * 0.6;
  const count = clamp(Math.round(view.width / 62), 5, 20);
  return {
    wordsY,
    bunny: { width, from, to, hops: Math.max(5, Math.round((to - from) / (width * 1.15))) },
    chicks,
    cat,
    flowers: Array.from({ length: count }, (_, index) => ({ x: ((index + 0.5) / count) * view.width, height: clamp(room * lerp(0.36, 0.62, random()), 34, 150), at: 200 + random() * 1100 })),
  };
}

/** A daffodil, 40 x 100. */
const DAFFODIL =
  '<svg viewBox="0 0 40 100" aria-hidden="true" focusable="false"><path d="M20 22 C22 50 19 76 20 101" fill="none" stroke="#35733a" stroke-width="3.6"/><path d="M19 101 C10 84 8 66 10 52 C15 64 19 80 20 101 C22 84 26 70 32 60 C32 76 27 90 21 101 Z" fill="#58a457" stroke="#35733a" stroke-width="1.3" stroke-linejoin="round"/>' +
  `<g stroke="#b98a12" stroke-width="1.2" stroke-linejoin="round" fill="#ffe873">${[0, 60, 120, 180, 240, 300].map((turn) => `<path transform="rotate(${turn} 20 19)" d="M20 19 C13 13 14 5 20 1 C26 5 27 13 20 19 Z"/>`).join('')}</g><circle cx="20" cy="19" r="6.6" fill="#f7a427" stroke="#a85f0c" stroke-width="1.4"/><circle cx="20" cy="19" r="3" fill="#cf6f12"/></svg>`;

export function playParade(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-parade', PARADE_MS, (scene, view, floor) => {
    const plan = planParade(view, floor, random);
    for (const { x, height, at } of plan.flowers) {
      const flower = fixedBox('daffodil', x, floor - height / 2 + 2, height * 0.4, height);
      flower.innerHTML = DAFFODIL;
      scene.append(flower);
      animate(flower, [{ transform: 'scale(0.4, 0)' }, { transform: 'scale(1.04, 1.06)', offset: 0.75 }, { transform: 'none' }], at, 900, 'ease-out');
      animate(flower, [{ rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-3deg' }], at, 2300, 'ease-in-out', 4);
    }
    const start = 1100;
    const span = PARADE_MS - 300 - start;
    const { bunny, cat } = plan;
    const tall = bunny.width * BUNNY_ASPECT;
    const hopper = fixedBox('egg-bunny', 0, floor - tall / 2 + 1, bunny.width, tall);
    hopper.innerHTML = bunnySvg(Math.floor(random() * BUNNY_COATS.length));
    scene.append(hopper);
    hopAlong(hopper, { ...bunny, way: 1, enterAt: start, exitAt: start + span });
    const follow = (element: HTMLElement, behind: number) =>
      animate(element, [{ transform: `translateX(${(bunny.from - behind).toFixed(1)}px)` }, { transform: `translateX(${(bunny.to - behind).toFixed(1)}px)` }], start, span);
    for (const [index, { behind, size }] of plan.chicks.entries()) {
      const chick = fixedBox('parade-chick', 0, floor - size / 2 + 1, size, size);
      chick.innerHTML = CHICK_SIDE;
      scene.append(chick);
      follow(chick, behind);
      const step = 260;
      const times = Math.ceil(span / step);
      const body = chick.firstElementChild!;
      animate(body, [{ transform: 'none' }, { transform: 'translateY(-9%) rotate(-5deg)' }, { transform: 'none' }], start + index * 70, step, 'ease-in-out', times);
      for (const [side, leg] of [...chick.querySelectorAll('.chick-leg')].entries()) {
        const swing = side === 0 ? 26 : -26;
        animate(leg, [{ rotate: `${swing}deg` }, { rotate: `${-swing}deg` }, { rotate: `${swing}deg` }], start + index * 70, step, 'linear', times);
      }
    }
    const last = fixedBox('parade-cat', 0, floor - cat.height / 2 + 1, cat.height * CAT_ASPECT, cat.height);
    const body = document.createElement('div');
    body.className = 'parade-body';
    body.innerHTML = dressedCat(Math.floor(random() * CAT_FACES.length), BUNNY_EARS);
    last.append(body);
    scene.append(last);
    follow(last, cat.behind);
    // It hops along as best it can.
    animate(body, [{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-7%) rotate(5deg)', offset: 0.45, easing: 'ease-in' }, { transform: 'none', offset: 0.85 }, { transform: 'scaleY(0.95)' , offset: 0.92 }, { transform: 'none' }], start, 520, 'linear', Math.ceil(span / 520));
    showWords(scene, plan.wordsY, GREETING, '', 1700, PARADE_MS - 300, 'is-easter');
    return [
      ...Array.from({ length: bunny.hops - 1 }, (_, hop): SoundCue => ({ at: start + (span * (hop + 1)) / bunny.hops, sound: 'hop' })),
      ...[0.32, 0.5, 0.66, 0.8].map((share): SoundCue => ({ at: start + span * share, sound: 'cheep' })),
    ].sort((a, b) => a.at - b.at);
  });
}
