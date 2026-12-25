/**
 * Memorial Day, for those who died in military service. It is quiet: nobody jumps for joy and nothing bursts.
 *
 * - New puzzle: poppies open on the board and the tiles rise from them; or white doves fly over it.
 * - Win: the flag is at half-staff in the morning, and at noon it is raised to the top; or lights in a field at dusk, round a
 *   wreath of poppies. Under the sea pale jellies hang like lights.
 *
 * The flag goes by the Flag Code (4 U.S.C. 7(m)): on this day at half-staff until noon only, and then at the top. A flag that
 * goes to half-staff is hoisted to the top first, so the scene begins with it already there. Nothing flies over it or into it.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, sitShoulder } from '../../ui/pets';
import { animate, fixedBox, lightFlame, showWords, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, flagPole, flagTop, lineUp, openScene, passBox, planFlagPole, playHits, playUnderSea, roomUnder, spotBox,
  spotPlan, stand, svg, type FlagPole, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type RemembranceVariant = ShuffleVariant<'remembrance'>;
export type RemembrancePlan = ScenePlan<RemembranceVariant>;

const THANKS = 'Thank you for your service';
const REMEMBER = 'We remember you';
const LINE = '#4a1016';

/** A poppy seen from the front, 60 x 60. */
export const POPPY = svg(
  '0 0 60 60',
  `<g stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"><path d="M30 31 C10 34 0 20 9 9 C18 0 42 0 51 9 C60 20 50 34 30 31 Z" fill="#c9242b"/><path d="M30 29 C12 24 0 34 5 45 C10 57 25 60 31 50 Z" fill="#dc3a38"/><path d="M30 29 C48 24 60 34 55 45 C50 57 35 60 29 50 Z" fill="#d22f31"/></g>` +
    `<path d="M14 14 q6 6 12 11 M46 14 q-6 6 -12 11 M12 46 q8 -5 14 -12 M48 46 q-8 -5 -14 -12" fill="none" stroke="${LINE}" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>` +
    `<circle cx="30" cy="30" r="8.4" fill="#2a1a22"/><circle cx="30" cy="30" r="4" fill="#7f9a52"/>${Array.from({ length: 10 }, (_, index) => {
      const turn = (index / 10) * Math.PI * 2;
      return `<circle cx="${(30 + Math.sin(turn) * 10.6).toFixed(1)}" cy="${(30 - Math.cos(turn) * 10.6).toFixed(1)}" r="1.3" fill="#2a1a22"/>`;
    }).join('')}`,
);

/** A poppy on its stem from the side, 30 x 60. */
const STEM_POPPY = svg('0 0 30 60', `<path d="M15 60 C13 44 17 34 15 20 M14.6 44 C8 42 6 38 5 33 M15.4 50 C21 47 23 44 24 39" fill="none" stroke="#4c7a3a" stroke-width="2.4" stroke-linecap="round"/><path d="M15 23 C3 24 0 13 5 6 C9 9 12 4 15 4 C18 4 21 9 25 6 C30 13 27 24 15 23 Z" fill="#d22f31" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>`);

/** A white dove in flight to our right with a sprig of olive, 120 x 84. Its `dove-wing` groups beat. */
const DOVE = svg(
  '0 0 120 84',
  '<g stroke="#5d6b80" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' +
    '<g class="dove-wing"><path d="M58 46 C62 30 76 12 96 6 C94 22 86 40 72 50 Z" fill="#dfe6ef"/></g>' +
    '<path d="M34 52 C24 48 12 50 2 46 C6 54 4 58 0 62 C12 66 24 64 34 60 Z" fill="#eef2f7"/>' +
    '<path d="M28 54 C38 42 58 38 74 42 C80 32 94 32 98 41 C99 45 98 49 95 52 C88 64 66 72 48 67 C38 64 32 60 28 54 Z" fill="#ffffff"/>' +
    '<path d="M98 41 L107 44 L97.6 47 Z" fill="#e2a15a"/>' +
    '<path d="M106 44 C110 50 112 55 112 62" fill="none" stroke="#5c7a3c" stroke-width="1.8"/><path d="M109 49 q6 -3 9 1 q-5 4 -9 -1 M111 55 q-7 -2 -9 3 q6 3 9 -3 M112 60 q5 -2 7 2 q-4 3 -7 -2" fill="#7ea04f" stroke="#4d6a30" stroke-width="1"/>' +
    '<g class="dove-wing"><path d="M46 50 C36 34 34 14 44 0 C52 8 68 24 70 46 C64 54 52 56 46 50 Z" fill="#ffffff"/><path d="M45 14 C50 24 56 36 58 48 M40 24 C44 34 48 42 52 50" fill="none" stroke-width="1.3" opacity="0.6"/></g></g>' +
    '<circle cx="90" cy="41" r="1.9" fill="#2b3446"/>',
);
/** Three of them, one ahead: 240 x 130. */
export const DOVES_ASPECT = 130 / 240;
const DOVES = svg('0 0 240 130', ([[0, 0, 78], [14, 76, 72], [96, 24, 140]] as const).map(([x, y, wide]) => `<svg x="${x}" y="${y}" width="${wide}" height="${(wide * 0.7).toFixed(1)}">${DOVE}</svg>`).join(''));

const OPEN_MS = 520;

export function planRemembrance(stage: SceneStage, random: Random = Math.random, variant: RemembranceVariant = 'poppies'): RemembrancePlan {
  if (variant === 'doves') {
    return crossingPlan(stage, random, variant, { aspect: DOVES_ASPECT, widest: 0.66, ms: 3000, every: 1650 }, ({ enterAt, exitAt }) => [0.25, 0.6].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'swish' })), 0.4);
  }
  return spotPlan(stage, random, variant, { count: 12, per: 6, reach: 2.4, wait: OPEN_MS }, 'pluck');
}

export function playRemembrance(layer: HTMLElement, plan: RemembrancePlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'lift');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2.1, 44, 118);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const box = spotBox(layer, 'memorial-poppy', x, y, wide, wide, `<div class="season-fill">${POPPY}</div>`, at, 2000);
    animate(box.firstElementChild!, [{ transform: `rotate(${index % 2 ? 50 : -50}deg) scale(0.5)` }, { transform: 'none' }], at, OPEN_MS + 380, 'ease-out');
  }
  for (const pass of plan.passes) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'memorial-doves', DOVES, 2, 0.05);
    for (const [index, wing] of [...box.querySelectorAll('.dove-wing')].entries()) {
      animate(wing, [{ transform: 'none' }, { transform: 'scaleY(-0.55)' }, { transform: 'none' }], pass.enterAt - (index >> 1) * 110, 560, 'ease-in-out', Math.ceil(span / 560) + 1);
    }
  }
  return taken;
}

/* ---------- The wins ---------- */

export const NOON_MS = 10400;
/** Until now the flag is at half-staff. */
export const NOON_AT = 3000;
const RAISE_MS = 2600;
export const DUSK_MS = 9200;

/** A paw on the heart, the other at its side. */
const pawOnHeart = (paint: number): string => {
  const coat = catCoat(paint);
  return dressedCat(paint, catArm(coat, sitShoulder(1), [39.4, 48.4], { elbow: [38, 42] }) + catArm(coat, sitShoulder(-1), [30, 41.4], { elbow: [15.4, 46.4] }), 'calm', 'up', BEARING);
};

export interface NoonPlan {
  pole: FlagPole;
  clock: { x: number; height: number };
  cats: { x: number; height: number }[];
}

export function planNoon(view: Size, floor: number): NoonPlan {
  const height = clamp(roomUnder(floor), 60, 470);
  const pole = planFlagPole(0, floor, height, view.width * 0.4);
  const cat = clamp(Math.min(height * 0.33, view.width * 0.19), 26, 130);
  const tall = height * 0.62;
  // The flag flies to our right, and the clock stands clear of it.
  const reach = pole.flag.width + tall * 0.26;
  pole.x = clamp(view.width / 2 - reach * 0.42, cat, view.width);
  const clock = { x: Math.min(pole.x + reach + cat * 0.35, view.width - tall * 0.2), height: tall };
  return { pole, clock, cats: [...lineUp(pole.x - 7, 0, cat, 4), ...lineUp(pole.x + 7, clock.x - tall * 0.06, cat, 4)] };
}

/** A clock on a post, 60 x 160, with its hands at noon. */
const CLOCK = svg(
  '0 0 60 160',
  '<g stroke="#1d2a22" stroke-width="2" stroke-linejoin="round"><path d="M26 58 H34 L36 146 H24 Z" fill="#2f4a3a"/><path d="M14 160 C14 150 22 146 30 146 C38 146 46 150 46 160 Z" fill="#2f4a3a"/><circle cx="30" cy="30" r="27" fill="#2f4a3a"/><circle cx="30" cy="30" r="21.5" fill="#fffdf2"/></g>' +
    `<path d="${Array.from({ length: 12 }, (_, hour) => {
      const turn = (hour / 12) * Math.PI * 2;
      const [dx, dy] = [Math.sin(turn), -Math.cos(turn)];
      return `M${(30 + dx * 18.6).toFixed(1)} ${(30 + dy * 18.6).toFixed(1)}L${(30 + dx * (hour % 3 ? 16.6 : 14.4)).toFixed(1)} ${(30 + dy * (hour % 3 ? 16.6 : 14.4)).toFixed(1)}`;
    }).join('')}" stroke="#1d2a22" stroke-width="1.7" stroke-linecap="round"/>` +
    '<path class="noon-hour" d="M30 32 V19" stroke="#1d2a22" stroke-width="3.4" stroke-linecap="round"/><path class="noon-minute" d="M30 33 V13.6" stroke="#1d2a22" stroke-width="2" stroke-linecap="round"/><circle cx="30" cy="30" r="2.2" fill="#b0202a"/>',
);

/** Poppies in the grass, over the whole width. */
function meadow(scene: HTMLElement, view: Size, floor: number, room: number, random: Random): void {
  const size = clamp(room * 0.12, 12, 40);
  const count = Math.round(view.width / (size * 1.5));
  for (let index = 0; index < count; index += 1) {
    const tall = size * lerp(0.7, 1.1, random());
    const flower = stand(scene, 'memorial-stem', ((index + 0.2 + random() * 0.6) / count) * view.width, floor + size * 0.1, tall / 2, tall, STEM_POPPY);
    animate(flower, [{ rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '-4deg' }], -random() * 1500, 2600 + (index % 4) * 240, 'ease-in-out', 5);
  }
}

function ground(scene: HTMLElement, floor: number, room: number, className: string): void {
  const grass = document.createElement('div');
  grass.className = `memorial-ground ${className}`;
  grass.style.top = `${(floor - room * 0.15).toFixed(1)}px`;
  scene.append(grass);
}

export function playNoon(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-memorial-morning', NOON_MS, (scene, view, floor) => {
    const plan = planNoon(view, floor);
    const { pole, clock } = plan;
    const room = roomUnder(floor);
    const noon = document.createElement('div');
    noon.className = 'memorial-noon';
    scene.append(noon);
    animate(noon, [{ opacity: 0 }, { opacity: 1 }], 600, NOON_AT, 'ease-in-out');
    ground(scene, floor, room, 'is-day');
    const post = stand(scene, 'memorial-clock', clock.x, floor, (clock.height * 60) / 160, clock.height, CLOCK);
    for (const [name, from] of [['.noon-minute', -90], ['.noon-hour', -7.5]] as const) animate(post.querySelector(name)!, [{ rotate: `${from}deg` }, { rotate: '0deg' }], 300, NOON_AT - 300);
    flagPole(scene, pole, flagTop(pole, 'half'), flagTop(pole, 'peak'), NOON_AT + 350, RAISE_MS);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of plan.cats.entries()) stand(scene, 'memorial-cat', x, floor, height * SITTING, height, pawOnHeart(paint + index));
    meadow(scene, view, floor, room, random);
    showWords(scene, WORDS_Y, THANKS, REMEMBER, NOON_AT + 350 + RAISE_MS, NOON_MS - 200, 'is-memorial');
    return [0, 900, 1800].map((at): SoundCue => ({ at: NOON_AT + at, sound: 'candle' }));
  });
}

export interface DuskPlan {
  wreath: { x: number; height: number };
  cats: { x: number; height: number }[];
  /** The lights, the far ones first: the foot of each, how tall, and when it is lit. */
  lights: { x: number; foot: number; height: number; at: number }[];
}

export function planDusk(view: Size, floor: number): DuskPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.72, view.width * 0.56), 50, 330);
  const cat = clamp(Math.min(room * 0.36, view.width * 0.19), 26, 150);
  const lights: DuskPlan['lights'] = [];
  for (let row = 0; row < 3; row += 1) {
    const tall = clamp(room * 0.17, 16, 54) * lerp(0.5, 1, row / 2);
    const count = Math.min(Math.round(view.width / (tall * 1.9)), 13);
    for (let index = 0; index < count; index += 1) {
      const x = (view.width * (index + (row === 1 ? 0.25 : 0.5))) / count;
      lights.push({ x, foot: floor - room * [0.27, 0.16, 0.015][row]!, height: tall, at: 500 + row * 850 + Math.abs(x / view.width - 0.5) * 1500 });
    }
  }
  const edge = height * 0.36;
  return { wreath: { x: view.width / 2, height }, cats: [-1, 1].flatMap((way) => lineUp(view.width / 2 + way * edge, way < 0 ? 0 : view.width, cat, 3)), lights };
}

/** A wreath of poppies on its stand, 100 x 140. */
const WREATH = svg(
  '0 0 100 140',
  `<path d="M50 20 L20 138 M50 20 L80 138 M30 104 H70" fill="none" stroke="#5a4030" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="52" r="33" fill="none" stroke="#2f5a34" stroke-width="20"/>${Array.from({ length: 14 }, (_, index) => {
    const turn = (index / 14) * 360;
    return `<path transform="rotate(${turn} 50 52)" d="M50 6 q9 5 6 15 q-9 -3 -6 -15 M50 32 q-9 3 -8 -8 q8 0 8 8" fill="#5a8a48" stroke="#234526" stroke-width="1"/>`;
  }).join('')}${Array.from({ length: 11 }, (_, index) => {
    const turn = (index / 11) * Math.PI * 2;
    return `<svg x="${(50 + Math.sin(turn) * 33 - 10).toFixed(1)}" y="${(52 - Math.cos(turn) * 33 - 10).toFixed(1)}" width="20" height="20">${POPPY}</svg>`;
  }).join('')}<path d="M44 88 L32 122 L41 118 L46 126 L52 94 Z M56 88 L68 122 L59 118 L54 126 L48 94 Z" fill="#f7f3e8" stroke="#6b6250" stroke-width="1.5" stroke-linejoin="round"/>`,
);
/** A light in a jar, 40 x 50; its flame is put in. */
const JAR = svg('0 0 40 50', '<path d="M9 8 H31 V13 C37 16 37 20 37 26 V44 C37 48 34 49 30 49 H10 C6 49 3 48 3 44 V26 C3 20 3 16 9 13 Z" fill="#ffe9b0" fill-opacity="0.34" stroke="#d9d2c0" stroke-width="2" stroke-linejoin="round"/><path d="M14 47 V34 H26 V47 Z" fill="#fff8e6"/><path d="M9 20 V38" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.6"/>');

export function playDusk(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-memorial-dusk', DUSK_MS, (scene, view, floor) => {
    const plan = planDusk(view, floor);
    const room = roomUnder(floor);
    ground(scene, floor, room * 2.3, 'is-dusk');
    const paint = Math.floor(random() * CAT_FACES.length);
    // All the glow lies behind the wreath and the cats.
    for (const { x, foot, height, at } of plan.lights) {
      const glow = fixedBox('season-glow', x, foot - height * 0.45, height * 3, height * 2.4);
      scene.append(glow);
      animate(glow, [{ opacity: 0 }, { opacity: 0.85 }], at, 800);
    }
    const light = ({ x, foot, height, at }: DuskPlan['lights'][number], index: number) => {
      const jar = stand(scene, 'memorial-jar', x, foot, height * 0.8, height, JAR);
      const flame = fixedBox('season-flame', x, foot - height * 0.45, height * 0.24, height * 0.42);
      scene.append(flame);
      lightFlame(flame, at, DUSK_MS, index);
      animate(jar, [{ opacity: 0.6 }, { opacity: 1 }], at, 500);
    };
    const near = plan.lights.filter(({ foot }) => foot > floor - room * 0.1);
    for (const [index, each] of plan.lights.filter((one) => !near.includes(one)).entries()) light(each, index);
    stand(scene, 'memorial-wreath', plan.wreath.x, floor - room * 0.05, (plan.wreath.height * 100) / 140, plan.wreath.height, WREATH);
    for (const [index, { x, height }] of plan.cats.entries()) stand(scene, 'memorial-cat', x, floor - room * 0.05, height * SITTING, height, pawOnHeart(paint + index));
    for (const [index, each] of near.entries()) light(each, index + 20);
    showWords(scene, WORDS_Y, THANKS, REMEMBER, 3300, DUSK_MS - 200, 'is-memorial');
    return [500, 1350, 2200, 3000].map((at): SoundCue => ({ at, sound: 'candle' }));
  });
}

/* ---------- Under the sea ---------- */

export function playMemorialSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: THANKS,
    line: REMEMBER,
    words: 'is-memorial',
    // No hats, and red sea lilies in place of poppies.
    props: [
      seaGrowth('sea-lily', 0.1, 0.56, 0, 'filter:hue-rotate(-14deg) saturate(1.5)'),
      seaGrowth('sea-lily', 0.3, 0.42, 1, 'filter:hue-rotate(-14deg) saturate(1.5)'),
      seaGrowth('sea-lily', 0.7, 0.44, 2, 'filter:hue-rotate(-14deg) saturate(1.5)'),
      seaGrowth('sea-lily', 0.9, 0.58, 3, 'filter:hue-rotate(-14deg) saturate(1.5)'),
    ],
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, ([[0.2, 0.62], [0.42, 0.7], [0.62, 0.62], [0.82, 0.7]] as const).map(([at, up]) => ({ name: 'jelly-moon' as const, at, up, height: 0.17, light: '255 246 214', round: true })));
    },
    sounds: [{ at: 1500, sound: 'candle' }, { at: 2600, sound: 'candle' }],
  }, random);
}
