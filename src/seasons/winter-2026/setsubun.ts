/**
 * Setsubun, the day before spring in the old Japanese calendar, about February 3: people throw roasted beans to drive the ogres out and
 * call good luck in. Someone in the family wears the ogre's mask, and here it is a cat: it is a game, and nobody is hurt.
 *
 * - New puzzle: handfuls of beans hit the board; or a cat in an ogre's mask runs, with beans after it.
 * - Win: the ogres are chased from the house; or everyone eats a long roll, all facing one way and without a word. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSideSvg } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { artWide, glide, paintedHat, seaDrift, seaThing, standStill } from '../../ui/sea-art';
import {
  SITTING, crossingPlan, dressedCat, fall, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotPlan, stand, svg, trot,
  type Pass, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Point, Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { catCoat, catHold, type FaceCoat } from '../../ui/pets';

export type BeanVariant = ShuffleVariant<'beans'>;
export type BeanPlan = ScenePlan<BeanVariant>;

const SKINS = [['#e0473a', '#7a120e'], ['#3f7fd1', '#143a78'], ['#4fa85a', '#174f24']] as const;

/** An ogre's paper mask with two horns, drawn round (0, 0), some 30 wide. */
const mask = (index: number): string => {
  const [skin, line] = SKINS[index % 3]!;
  return `<g stroke="${line}" stroke-width="1.5" stroke-linejoin="round"><path d="M-9 -9 L-12 -21 L-3 -12 Z M9 -9 L12 -21 L3 -12 Z" fill="#ffd75e"/><path d="M-15 -6 C-18 -12 -12 -16 -8 -13 C-4 -17 4 -17 8 -13 C12 -16 18 -12 15 -6 Z" fill="#2a1a14"/><path d="M-14 -7 C-15 8 -8 15 0 15 C8 15 15 8 14 -7 C8 -11 -8 -11 -14 -7 Z" fill="${skin}"/><path d="M-11 -5 L-3 -2 M11 -5 L3 -2" stroke="#2a1a14" stroke-width="2.6" stroke-linecap="round"/></g><circle cx="-6" cy="1" r="3.3" fill="#ffffff"/><circle cx="6" cy="1" r="3.3" fill="#ffffff"/><circle cx="-5.5" cy="1.5" r="1.5" fill="#1a100c"/><circle cx="5.5" cy="1.5" r="1.5" fill="#1a100c"/><path d="M-7 8 C-3 11 3 11 7 8 L5 12 H-5 Z" fill="#5e0c10"/><path d="M-6 8.5 L-4.5 5 L-3 9.5 Z M6 8.5 L4.5 5 L3 9.5 Z" fill="#ffffff"/>`;
};
/** The mask on a cat from the side (its head is at (78, 22)), and on the sitting cat (at (25, 20)). */
const runner = (paint: number, index: number): string => svg('0 0 104 70', `<svg x="0" y="10" width="100" height="60" overflow="visible">${catSideSvg(paint)}</svg><g transform="translate(80 32) rotate(6)">${mask(index)}</g>`);

/** One roasted bean, 20 x 18. */
export const BEAN = svg('0 0 20 18', '<ellipse cx="10" cy="9" rx="8.6" ry="7.4" fill="#e8c07a" stroke="#7a5218" stroke-width="1.7"/><path d="M6 6 C7 4 9 3.5 11 3.6" fill="none" stroke="#fff3d0" stroke-width="1.8" stroke-linecap="round"/><path d="M12 12.5 h2.6" stroke="#7a5218" stroke-width="1.7" stroke-linecap="round"/>');

/** A bean that flies in an arc and bounces off. */
function throwBean(layer: HTMLElement, from: { x: number; y: number }, to: { x: number; y: number }, size: number, high: number, at: number, ms: number, className = 'season-spot'): void {
  const bean = fixedBox(`${className} setsubun-bean`, from.x, from.y, size, size * 0.9);
  bean.innerHTML = BEAN;
  layer.append(bean);
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const back = -Math.sign(dx || 1) * size * 2.2;
  animate(bean, [
    { opacity: 0, transform: 'none' },
    { opacity: 1, transform: `translate(${(dx * 0.2).toFixed(1)}px, ${(dy * 0.2 - high * 0.64).toFixed(1)}px) rotate(90deg)`, offset: 0.14 },
    { opacity: 1, transform: `translate(${(dx * 0.5).toFixed(1)}px, ${(dy * 0.5 - high).toFixed(1)}px) rotate(200deg)`, offset: 0.36 },
    { opacity: 1, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(380deg)`, offset: 0.68, easing: 'ease-out' },
    { opacity: 0, transform: `translate(${(dx + back).toFixed(1)}px, ${(dy + size * 2.4).toFixed(1)}px) rotate(560deg)` },
  ], at, ms);
}

export interface BeanThrow {
  from: Point;
  to: Point;
  high: number;
  at: number;
  /** How long it is in the air. */
  fly: number;
}

/**
 * The beans after a cat that runs. Whoever throws them is off the page, on the side the cat came from, and stays there
 * (owner, 2026-12-24: they came out of the air, from a place that ran along behind the cat). So the farther the cat has
 * run, the longer and the higher they fly, and each is thrown early enough to come down where the cat is by then.
 */
export function beanThrows(pass: Pass, view: Size, count = 26): BeanThrow[] {
  const { way, from, to, enterAt, exitAt, floor, width, height } = pass;
  const source = way === 1 ? -height * 0.3 : view.width + height * 0.3;
  return Array.from({ length: count }, (_, bean) => {
    const share = lerp(0.2, 0.9, bean / (count - 1));
    const target = { x: lerp(from, to, share) - way * width * (0.2 + (bean % 3) * 0.12), y: floor - height * lerp(0.25, 0.75, (bean % 5) / 4) };
    const far = Math.abs(target.x - source);
    const fly = clamp(300 + far * 0.5, 320, 800);
    return {
      from: { x: source, y: floor - height * lerp(0.3, 0.8, ((bean * 2) % 5) / 4) },
      to: target,
      high: height * 0.25 + Math.min(far * 0.16, height * 0.9),
      at: Math.max(0, lerp(enterAt, exitAt, share) - fly),
      fly,
    };
  });
}

/** One of those beans: it flies in a true arc, hits, and drops. */
function throwFar(layer: HTMLElement, { from, to, high, at, fly }: BeanThrow, size: number): void {
  const bean = fixedBox('season-spot setsubun-bean', from.x, from.y, size, size * 0.9);
  bean.innerHTML = BEAN;
  layer.append(bean);
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const ms = fly + 280;
  const steps = 10;
  const arc = Array.from({ length: steps + 1 }, (_, step) => {
    const share = step / steps;
    return { opacity: 1, transform: `translate(${(dx * share).toFixed(1)}px, ${(dy * share - high * 4 * share * (1 - share)).toFixed(1)}px) rotate(${Math.round(400 * share)}deg)`, offset: (share * fly) / ms };
  });
  animate(bean, [...arc, { opacity: 0, transform: `translate(${(dx - Math.sign(dx) * size * 2.2).toFixed(1)}px, ${(dy + size * 2.4).toFixed(1)}px) rotate(560deg)`, offset: 1 }], at, ms);
}

export function planBeans(stage: SceneStage, random: Random = Math.random, variant: BeanVariant = 'bean-throw'): BeanPlan {
  if (variant === 'ogre-run') {
    return crossingPlan(stage, random, variant, { aspect: 70 / 104, widest: 0.46, ms: 2100, every: 1900 }, ({ enterAt, exitAt }) => [0.12, 0.34, 0.56, 0.76].map((share, index): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: index % 2 ? 'rattle' : 'scuttle' })), 0.4);
  }
  return spotPlan(stage, random, variant, { count: 13, per: 5, reach: 2.2, wait: 470 }, 'rattle');
}

export function playBeans(layer: HTMLElement, plan: BeanPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'knock');
  const size = stage.tiles[0]?.size ?? 30;
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const side = index % 2 ? 1 : -1;
    for (let bean = 0; bean < 9; bean += 1) {
      const turn = bean * 2.4;
      const far = size * (0.3 + (bean % 4) * 0.32);
      throwBean(layer, { x: x + side * size * 6, y: y + size * 2.4 }, { x: x + Math.cos(turn) * far, y: y + Math.sin(turn) * far }, size * 0.42, size * 2.6, at + bean * 24, 700);
    }
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'ogre-cat', runner(plan.paint + turn, turn), 6, 0.09);
    trot(box, pass.enterAt, span, 170);
    for (const bean of beanThrows(pass, stage.view)) throwFar(layer, bean, pass.height * 0.12);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const CHASE_MS = 8200;
export const ROLLS_MS = 8200;

export interface ChasePlan {
  house: { x: number; width: number; height: number };
  throwers: { x: number; height: number }[];
  ogres: { height: number; at: number }[];
  /** Where the ogres start, at the door, and where they are gone. */
  from: number;
  to: number;
}

export function planChase(view: Size, floor: number): ChasePlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.86, view.width * 0.62), 70, 420);
  const width = height * 0.9;
  const cat = clamp(Math.min(room * 0.42, view.width * 0.2), 30, 150);
  const x = Math.max(width * 0.5 - width * 0.12, view.width * 0.5 - room * 1.1);
  return {
    house: { x, width, height },
    throwers: [0.24, 0.62].map((share) => ({ x: x - width / 2 + width * share + width * 0.06, height: cat })),
    ogres: [0, 1, 2].map((index) => ({ height: cat * 0.86, at: 1500 + index * 620 })),
    from: x + width * 0.3,
    to: view.width + cat * 2,
  };
}

/** A house with paper doors that stand open, 180 x 200. */
const HOUSE = svg('0 0 180 200', `<path d="M14 74 H166 V200 H14 Z" fill="#f3e6cc" stroke="#4a2c18" stroke-width="3"/><path d="M-6 78 C16 66 40 40 52 20 H128 C140 40 164 66 186 78 Z" fill="#4a5a78" stroke="#1f2a40" stroke-width="3" stroke-linejoin="round"/><path d="M12 66 C34 54 52 34 60 22 M168 66 C146 54 128 34 120 22 M36 70 C52 58 66 38 72 22 M144 70 C128 58 114 38 108 22 M64 74 C74 60 82 40 84 22 M116 74 C106 60 98 40 96 22" fill="none" stroke="#2f3c58" stroke-width="2.4"/><path d="M34 96 H146 V200 H34 Z" fill="#ffcf7a" stroke="#4a2c18" stroke-width="4"/><g><path d="M34 98 H58 V200 H34 Z M122 98 H146 V200 H122 Z" fill="#fffaf0" stroke="#4a2c18" stroke-width="2.6"/><path d="M46 98 V200 M134 98 V200 M34 124 H58 M34 150 H58 M34 176 H58 M122 124 H146 M122 150 H146 M122 176 H146" stroke="#4a2c18" stroke-width="1.6"/></g><path d="M10 190 H170 V200 H10 Z" fill="#8a5a34" stroke="#4a2c18" stroke-width="2.4"/>`);
/** A square wooden cup of beans in the front paws of the sitting cat, one under each corner. */
const CUP = (coat: FaceCoat) =>
  catHold(
    coat,
    '<g stroke="#5e3a14" stroke-width="1.4" stroke-linejoin="round"><g fill="#e8c07a" stroke-width="0.9"><circle cx="19" cy="38" r="3"/><circle cx="25" cy="36.5" r="3"/><circle cx="31" cy="38" r="3"/><circle cx="22" cy="35.5" r="2.6"/><circle cx="28" cy="35.5" r="2.6"/></g><path d="M14 38 H36 L34 51 H16 Z" fill="#d9a866"/><path d="M15 44 H35" fill="none"/></g>',
    [[-1, [16.6, 49.6], [9.6, 45.4]], [1, [33.4, 49.6], [40.4, 45.4]]],
  );

export function playChase(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-setsubun', CHASE_MS, (scene, view, floor) => {
    const { house, throwers, ogres, from, to } = planChase(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const sounds: SoundCue[] = [];
    riseUp(stand(scene, 'setsubun-house', house.x, floor, house.width, house.height, HOUSE), 0, 650);
    for (const [index, { height, at }] of ogres.entries()) {
      const wide = height * (104 / 70);
      const ogre = stand(scene, 'setsubun-ogre', 0, floor, wide, height, runner(paint + 3 + index, index));
      const run = 2900;
      animate(ogre, [{ transform: `translateX(${from.toFixed(0)}px)` }, { transform: `translateX(${to.toFixed(0)}px)` }], at, run, 'ease-in');
      animate(ogre, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1 }], at, run);
      animate(ogre, [{ translate: '0 0' }, { translate: `0 ${(-height * 0.12).toFixed(1)}px` }, { translate: '0 0' }], at, 300, 'ease-in-out', Math.ceil(run / 300));
      trot(ogre, at, run, 180);
      sounds.push({ at: at + 200, sound: 'scuttle' });
      for (let bean = 0; bean < 13; bean += 1) {
        const share = lerp(0.1, 0.72, bean / 12);
        const start = throwers[bean % 2]!;
        // Eased in as the run is.
        const x = lerp(from, to, share ** 1.7);
        throwBean(scene, { x: start.x + start.height * 0.3, y: floor - start.height * 0.6 }, { x: x - wide * 0.1, y: floor - height * lerp(0.2, 0.8, (bean % 5) / 4) }, clamp(height * 0.13, 6, 16), house.height * 0.34, at + run * share - 440, 720, 'season-prop');
      }
      sounds.push({ at: at + 700, sound: 'rattle' });
    }
    for (const [index, { x, height }] of throwers.entries()) {
      const cat = stand(scene, 'setsubun-cat', x, floor - house.height * 0.045, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, CUP(catCoat(paint + index)), 'happy', 'up', { front: 'none' })}</div>`);
      animate(cat, [{ opacity: 0, transform: 'translateY(20%)' }, { opacity: 1, transform: 'none' }], 700 + index * 160, 420, 'ease-out');
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(9deg)' }, { transform: 'none' }], 1300 + index * 220, 520, 'ease-in-out', 8);
    }
    const last = ogres.at(-1)!.at + 2900;
    const glow = fixedBox('season-glow', house.x, floor - house.height * 0.3, house.width * 2, house.height * 1.4);
    scene.append(glow);
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], last - 400, 900);
    sounds.push({ at: last - 200, sound: 'jingle' });
    return sounds.sort((a, b) => a.at - b.at);
  });
}

export interface RollsPlan {
  cats: { x: number; height: number; at: number }[];
  /** Which way all of them face. */
  way: 1 | -1;
}

export function planRolls(view: Size, floor: number, random: Random): RollsPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.6, view.width * 0.34), 42, 210);
  const count = clamp(Math.floor(view.width / (height * 1.02)), 2, 8);
  return { way: random() < 0.5 ? 1 : -1, cats: Array.from({ length: count }, (_, index) => ({ x: (view.width * (index + 0.5)) / count, height, at: 350 + index * 170 })) };
}

/**
 * A whole roll in dark seaweed, held to the mouth in both front paws and pointing to our right: it goes from its far end.
 * The paws are at the near end, so they have something to hold until the last bites.
 */
const ROLL = (coat: FaceCoat) =>
  catHold(
    coat,
    '<g class="setsubun-roll"><path d="M30 24 L62 17 L65 28 L32 34 Z" fill="#1f3a2a" stroke="#0a1a10" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="63.5" cy="22.5" rx="3.6" ry="5.9" transform="rotate(-12 63.5 22.5)" fill="#ffffff" stroke="#0a1a10" stroke-width="1.3"/><circle cx="63" cy="20.5" r="1.4" fill="#e0473a"/><circle cx="64.5" cy="23.5" r="1.4" fill="#f0b93a"/><circle cx="62.8" cy="25.5" r="1.3" fill="#4fa85a"/></g>',
    [[-1, [35, 33.4], [23.6, 42.6]], [1, [43.4, 31.8], [43.6, 41]]],
  );

export function playRolls(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-setsubun is-rolls', ROLLS_MS, (scene, view, floor) => {
    const { cats, way } = planRolls(view, floor, random);
    const paint = Math.floor(random() * CAT_FACES.length);
    const sounds: SoundCue[] = [];
    const bites = 5;
    for (const [index, { x, height, at }] of cats.entries()) {
      const cat = stand(scene, 'setsubun-cat', x, floor, height * SITTING, height, `<div class="season-fill" style="transform:scaleX(${way})">${dressedCat(paint + index, ROLL(catCoat(paint + index)), 'happy', 'up', { front: 'none' })}</div>`);
      riseUp(cat, at);
      const roll = cat.querySelector('.setsubun-roll');
      if (roll) {
        // Bite by bite, all together, until it is gone.
        animate(roll, Array.from({ length: bites * 2 + 1 }, (_, step) => ({ transform: `scaleX(${Math.max(0.001, 1 - Math.ceil(step / 2) / bites).toFixed(3)})` })), 2000, 4300);
      }
      animate(cat, Array.from({ length: bites * 2 + 1 }, (_, step) => ({ rotate: `${step % 2 ? way * 4 : 0}deg` })), 2000, 4300, 'ease-in-out');
    }
    for (let bite = 0; bite < bites; bite += 1) sounds.push({ at: 2100 + (bite * 4300) / bites, sound: 'chomp' });
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 30), 12, 40), size: [9, 15], from: 5000, to: 6000, ms: 1700 }, () => ({ className: 'setsubun-fall', html: BEAN }));
    return sounds;
  });
}


export function playSetsubunSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    hat: paintedHat('hat-horns'),
    // The ogres of the sea are cowfish: boxes of fish with two horns and a scowl, one red and one blue, where the masks
    // hung. The boxes of beans are the sea folk's own, and the beans they threw sink slowly.
    more: ({ scene, view, floor, room }) => {
      standStill(scene, view, floor, room, [seaThing('bean-box', 0.12, 0.2), seaThing('bean-box', 0.9, 0.17)]);
      seaDrift(scene, view, floor, room, random, [{ name: 'bean' }], { count: 22, size: [0.024, 0.036], band: [0.3, 0.92], sink: [0.08, 0.24], turn: 70 });
      const size = Math.min(room * 0.2, (view.width * 0.3) / artWide('cowfish'));
      // The picture looks to the left: the red one is turned, so that the two look at each other.
      glide(scene, [
        { name: 'cowfish', x: view.width * 0.3, y: floor - room * 0.56, size, dx: view.width * 0.04, dy: -8, at: 500, style: 'transform:scaleX(-1)' },
        { name: 'cowfish', x: view.width * 0.7, y: floor - room * 0.5, size: size * 0.9, dx: -view.width * 0.04, dy: 6, at: 800, style: 'filter:hue-rotate(215deg) saturate(1.1)' },
      ]);
    },
    sounds: [1500, 2100, 2700, 3300, 3900].map((at) => ({ at, sound: 'rattle' as const })),
  }, random);
}
