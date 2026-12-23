/**
 * Midsummer, the longest day.
 *
 * - New puzzle: cats dance round a maypole, and its ribbons draw the tiles in; or fireflies come out and carry them off.
 * - Win: the midnight sun, that goes low and does not set; or a bonfire with cats in flower crowns.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES } from '../../ui/pets';
import { animate, fixedBox, lightFlame, showWords, type SceneStage } from '../../ui/scenes';
import { featherDusters, glide, seaArt, seaGrowth, type Glider } from '../../ui/sea-art';
import {
  GOING_MS, MOST_TILES, PLAN_MS, SITTING, WORDS_Y, boardOf, byTime, dressedCat, fall, openScene, playHits, playUnderSea, riseUp, roomUnder, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type MaypoleVariant = ShuffleVariant<'maypole'>;

export interface MaypolePlan extends ScenePlan<MaypoleVariant> {
  /** The pole: its top and its foot; and the ring the cats go round on. */
  pole: { x: number; top: number; foot: number } | null;
  ring: { rx: number; ry: number; y: number };
  dancers: number;
  /** A dancer's height, and how long one round takes. */
  height: number;
  round: number;
}

export function planMaypole(stage: SceneStage, random: Random = Math.random, variant: MaypoleVariant = 'maypole'): MaypolePlan {
  const none = { pole: null, ring: { rx: 0, ry: 0, y: 0 }, dancers: 0, height: 0, round: 1 };
  if (variant === 'fireflies') return { ...spotPlan(stage, random, variant, { count: 22, per: 3, reach: 2, wait: 350, last: PLAN_MS - GOING_MS }, 'pluck'), ...none };
  const box = boardOf(stage);
  const height = clamp(Math.min(box.width * 0.24, box.height * 0.19), 44, 130);
  const x = (box.left + box.right) / 2;
  const foot = box.top + box.height * 0.8;
  const pole = { x, top: box.top + box.height * 0.08, foot };
  const ring = { rx: box.width / 2 - height * 0.42, ry: Math.min(box.height * 0.13, height * 0.9), y: foot };
  const plan: MaypolePlan = { variant, duration: PLAN_MS, paint: Math.floor(random() * CAT_FACES.length), passes: [], spots: [], hits: [], sounds: [], pole, ring, dancers: 5, height, round: 3300 };
  const share = Math.min(0.62, MOST_TILES / Math.max(1, stage.tiles.length));
  const far = Math.hypot(box.width / 2, box.height);
  for (const [tile, spot] of stage.tiles.entries()) {
    if (random() >= share) continue;
    // The far ones first, and in towards the pole: as the ribbons wind up.
    const near = 1 - Math.hypot(spot.x - x, spot.y - pole.top) / far;
    plan.hits.push({ tile, at: clamp(700 + near * 3900 + random() * 500, 700, PLAN_MS - GOING_MS), fromX: x, way: spot.x < x ? -1 : 1, to: { x, y: pole.top + box.height * 0.04 } });
  }
  byTime(plan.hits);
  plan.hits.length = Math.min(plan.hits.length, MOST_TILES);
  plan.sounds = Array.from({ length: 11 }, (_, beat): SoundCue => ({ at: 500 + beat * 480, sound: beat % 3 === 0 ? 'fiddle' : 'hop' }));
  return plan;
}

const RIBBONS = ['#e8505b', '#f6c945', '#4f9fd8', '#ffffff', '#e58ac0'] as const;
const flower = (x: number, y: number, r: number, petal: string, heart = '#f6c945') =>
  `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((turn) => `<circle cy="${(-r * 0.95).toFixed(1)}" r="${(r * 0.72).toFixed(1)}" transform="rotate(${turn})" fill="${petal}" stroke="#7a7060" stroke-width="0.5"/>`).join('')}<circle r="${(r * 0.62).toFixed(1)}" fill="${heart}"/></g>`;
/** A wreath of flowers on a cat's head, over the sitting cat. */
export const FLOWER_CROWN = `<path d="M11 12 C17 5 33 5 39 12" fill="none" stroke="#4b8b46" stroke-width="3.5" stroke-linecap="round"/>${flower(12, 10, 3.2, '#ffffff')}${flower(18.5, 6.8, 3, '#f4a3c4')}${flower(25, 5.6, 3.5, '#ffffff')}${flower(31.5, 6.8, 3, '#8fb8f0')}${flower(38, 10, 3.2, '#ffffff')}`;

const POLE_TOP = svg('0 0 120 40', `<path d="M60 0 V40" stroke="#8a5f36" stroke-width="5"/><path d="M8 14 C30 24 90 24 112 14" fill="none" stroke="#3f7f3c" stroke-width="8" stroke-linecap="round"/><circle cx="14" cy="28" r="11" fill="none" stroke="#3f7f3c" stroke-width="6"/><circle cx="106" cy="28" r="11" fill="none" stroke="#3f7f3c" stroke-width="6"/>${flower(24, 17, 4, '#ffffff')}${flower(44, 20, 4, '#f4a3c4')}${flower(60, 21, 4.5, '#ffffff')}${flower(76, 20, 4, '#8fb8f0')}${flower(96, 17, 4, '#ffffff')}${flower(14, 17, 3.5, '#f6c945', '#c9801c')}${flower(106, 17, 3.5, '#f6c945', '#c9801c')}`);

export function playMaypole(layer: HTMLElement, plan: MaypolePlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.pole ? 'gather' : 'lift');
  const size = stage.tiles[0]?.size ?? 30;
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const fly = fixedBox('season-spot firefly', 0, 0, size * 0.34, size * 0.34);
    layer.append(fly);
    const side = index % 2 === 0 ? 1 : -1;
    const path = [[-side * 2.4, 1.6], [-side * 0.8, -0.5], [0, 0], [side * 0.5, -1.8], [-side * 0.4, -3.6]] as const;
    animate(fly, path.map(([dx, dy]) => ({ transform: `translate(${(x + dx * size).toFixed(1)}px, ${(y + dy * size).toFixed(1)}px)`, easing: 'ease-in-out' })), at - 500, 1900);
    animate(fly, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0.4, offset: 0.35 }, { opacity: 1, offset: 0.5 }, { opacity: 0.7, offset: 0.75 }, { opacity: 0 }], at - 500, 1900);
  }
  const { pole, ring } = plan;
  if (!pole) return taken;
  const tall = pole.foot - pole.top;
  const post = fixedBox('season-spot maypole-post', pole.x, (pole.top + pole.foot) / 2, clamp(tall * 0.025, 6, 14), tall);
  const wreath = fixedBox('season-spot maypole-top', pole.x, pole.top + 6, plan.height * 1.5, plan.height * 0.5);
  wreath.innerHTML = POLE_TOP;
  layer.append(post, wreath);
  for (const part of [post, wreath]) animate(part, [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none', offset: 0.07 }, { opacity: 1, transform: 'none', offset: 0.93 }, { opacity: 0, transform: 'none' }], 0, plan.duration, 'ease-out');
  const steps = 56;
  const way = plan.paint % 2 === 0 ? 1 : -1;
  for (let index = 0; index < plan.dancers; index += 1) {
    const cat = fixedBox('season-spot season-cat', 0, 0, plan.height * SITTING, plan.height);
    cat.innerHTML = dressedCat(plan.paint + index, FLOWER_CROWN);
    const ribbon = document.createElement('i');
    ribbon.className = 'maypole-ribbon';
    ribbon.style.cssText = `left:${pole.x.toFixed(1)}px;top:${pole.top.toFixed(1)}px;background:${RIBBONS[index % RIBBONS.length]}`;
    layer.append(ribbon, cat);
    const cats: Keyframe[] = [];
    const ribbons: Keyframe[] = [];
    for (let step = 0; step <= steps; step += 1) {
      const time = (step / steps) * plan.duration;
      const turn = (index / plan.dancers + (way * time) / plan.round) * Math.PI * 2;
      // The ring draws in as the ribbons wind round the pole.
      const wide = lerp(1, 0.52, step / steps);
      const x = pole.x + Math.cos(turn) * ring.rx * wide;
      const y = ring.y + Math.sin(turn) * ring.ry - Math.abs(Math.sin((time / 480) * Math.PI)) * plan.height * 0.12;
      const near = 0.86 + 0.14 * Math.sin(turn);
      cats.push({ transform: `translate(${x.toFixed(1)}px, ${(y - plan.height * 0.32).toFixed(1)}px) scale(${near.toFixed(3)})`, zIndex: String(Math.sin(turn) > 0 ? 9 : 4) });
      const [dx, dy] = [x - pole.x, y - plan.height * 0.3 - pole.top];
      ribbons.push({ transform: `rotate(${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(2)}deg) scaleX(${(Math.hypot(dx, dy) / 100).toFixed(3)})`, zIndex: String(Math.sin(turn) > 0 ? 8 : 3) });
    }
    // Angles run on, and never jump round the other way.
    animate(cat, cats, 0, plan.duration);
    animate(ribbon, ribbons, 0, plan.duration);
    for (const part of [cat, ribbon]) animate(part, [{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.94 }, { opacity: 0 }], 0, plan.duration);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const MIDNIGHT_MS = 7800;
export const BONFIRE_MS = 7800;
const GREETING = 'Happy Midsummer!';

export interface MidnightPlan {
  land: number;
  sun: { size: number; x: [number, number]; high: number; low: number };
  flowers: { x: number; height: number; look: number; at: number }[];
  cats: { x: number; height: number }[];
}

export function planMidnight(view: Size, floor: number, random: Random = Math.random): MidnightPlan {
  const room = roomUnder(floor);
  const land = floor - room * 0.26;
  const size = clamp(Math.min(room * 0.36, view.width * 0.3), 34, 170);
  const cat = clamp(Math.min(room * 0.46, view.width * 0.26), 36, 170);
  const count = clamp(Math.round(view.width / 34), 9, 34);
  return {
    land,
    // It touches the land and goes up again.
    sun: { size, x: [view.width * 0.12, view.width * 0.88], high: floor - room + size / 2, low: land - size * 0.42 },
    flowers: Array.from({ length: count }, (_, index) => ({ x: ((index + 0.5) / count) * view.width + (random() - 0.5) * 12, height: clamp(room * lerp(0.13, 0.3, random()), 22, 100), look: index % 4, at: 200 + random() * 900 })),
    cats: [-1, 1].map((side) => ({ x: view.width / 2 + side * cat * 0.52, height: cat })),
  };
}

const MEADOW = [['#ffffff', '#f6c945'], ['#6f9be8', '#fff3b0'], ['#e8505b', '#3a1f1f'], ['#f6c945', '#c9801c']] as const;
const bloom = ([petal, heart]: readonly [string, string]) => svg('0 0 30 80', `<path d="M15 14 C17 40 13 60 15 81" fill="none" stroke="#3b7a3a" stroke-width="2.6"/><path d="M15 58 C8 50 4 50 2 44 C10 44 14 50 15 58 Z M15 66 C22 58 26 58 28 52 C20 52 16 58 15 66 Z" fill="#58a457"/>${flower(15, 13, 7, petal, heart)}`);

export function playMidnightSun(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-midnight', MIDNIGHT_MS, (scene, view, floor) => {
    const plan = planMidnight(view, floor, random);
    const { sun, land } = plan;
    const night = document.createElement('div');
    night.className = 'season-fill midnight-dusk';
    scene.append(night);
    animate(night, [{ opacity: 0 }, { opacity: 0.95, offset: 0.5 }, { opacity: 0 }], 300, 7000, 'ease-in-out');
    const disc = fixedBox('midnight-sun', 0, 0, sun.size, sun.size);
    scene.append(disc);
    animate(
      disc,
      Array.from({ length: 13 }, (_, step) => {
        const t = step / 12;
        const y = lerp(sun.low, sun.high, (2 * t - 1) ** 2);
        return { transform: `translate(${lerp(sun.x[0], sun.x[1], t).toFixed(1)}px, ${y.toFixed(1)}px)` };
      }),
      200,
      7200,
    );
    const meadow = document.createElement('div');
    meadow.className = 'midnight-land';
    meadow.style.cssText = `left:-6%;right:-6%;top:${land.toFixed(1)}px;height:${((floor - land) * 2).toFixed(1)}px`;
    scene.append(meadow);
    for (const { x, height, look, at } of plan.flowers) {
      const stalk = stand(scene, 'midnight-flower', x, floor, height * 0.375, height, bloom(MEADOW[look]!));
      animate(stalk, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.06)', offset: 0.8 }, { transform: 'none' }], at, 800, 'ease-out');
      animate(stalk, [{ rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '-4deg' }], at, 2100, 'ease-in-out', 4);
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of plan.cats.entries()) {
      const cat = stand(scene, 'midnight-cat', x, floor, height * SITTING, height, dressedCat(paint + index * 3, FLOWER_CROWN));
      riseUp(cat, 700 + index * 180);
      animate(cat, [{ rotate: '0deg' }, { rotate: `${index === 0 ? 5 : -5}deg` }, { rotate: '0deg' }], 1900, 2000, 'ease-in-out', 2);
    }
    showWords(scene, WORDS_Y, GREETING, '', 2200, MIDNIGHT_MS - 300, 'is-midsummer');
    return [500, 1300, 2300, 3700, 5000].map((at): SoundCue => ({ at, sound: 'pluck' }));
  });
}

export interface BonfirePlan {
  fire: { x: number; width: number; height: number };
  cats: { x: number; height: number }[];
  hop: number;
}

export function planBonfire(view: Size, floor: number): BonfirePlan {
  const room = roomUnder(floor);
  const height = Math.min(room * 0.92, view.width * 0.62, 360);
  const cat = clamp(Math.min(room * 0.44, view.width * 0.23), 34, 160);
  const side = Math.min(view.width / 2 - cat * 0.45, height * 0.3 + cat * 0.62);
  const cats = [-1, 1].map((way) => ({ x: view.width / 2 + way * side, height: cat }));
  if (view.width > side * 2 + cat * 3.2) cats.push(...[-1, 1].map((way) => ({ x: view.width / 2 + way * (side + cat * 1.05), height: cat * 0.9 })));
  return { fire: { x: view.width / 2, width: height * 0.56, height }, cats, hop: cat * 0.16 };
}

const LOGS = svg('0 0 100 30', '<g stroke="#33200f" stroke-width="2.2" stroke-linejoin="round"><path d="M6 20 L88 6 L92 15 L10 30 Z" fill="#7d5432"/><path d="M12 6 L94 20 L90 30 L8 15 Z" fill="#94683f"/></g><ellipse cx="91.5" cy="25" rx="4" ry="5.5" fill="#d9a96c" stroke="#33200f" stroke-width="1.8"/><ellipse cx="8.5" cy="25" rx="4" ry="5.5" fill="#d9a96c" stroke="#33200f" stroke-width="1.8"/>');

export function playBonfire(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-bonfire', BONFIRE_MS, (scene, view, floor) => {
    const { fire, cats, hop } = planBonfire(view, floor);
    const glow = fixedBox('season-glow', fire.x, floor - fire.height * 0.4, fire.height * 3, fire.height * 2.4);
    scene.append(glow);
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], 500, 1200);
    const base = floor - fire.width * 0.14;
    const flames = [[0, 1, 0], [-0.26, 0.72, 1], [0.27, 0.68, 2], [-0.13, 0.52, 3], [0.14, 0.46, 4]] as const;
    for (const [shift, tall, index] of flames) {
      const height = fire.height * tall * 0.92;
      const flame = fixedBox('season-flame', fire.x + shift * fire.width, base - height / 2, height * 0.56, height);
      scene.append(flame);
      lightFlame(flame, 400 + index * 170, BONFIRE_MS, index);
    }
    stand(scene, 'bonfire-logs', fire.x, floor, fire.width * 1.15, fire.width * 0.345, LOGS);
    fall(scene, floor * 0.96, random, { count: clamp(Math.round(view.width / 26), 14, 40), size: [3, 6], from: 900, to: 5000, ms: 2400, up: true, drift: 60 }, () => ({ className: 'bonfire-spark' }));
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'bonfire-cat', x, floor, height * SITTING, height, dressedCat(paint + index * 2, FLOWER_CROWN));
      riseUp(cat, 800 + index * 170);
      const lean = index % 2 === 0 ? 6 : -6;
      animate(cat, [{ translate: '0 0', rotate: '0deg' }, { translate: `0 ${(-hop).toFixed(1)}px`, rotate: `${lean}deg` }, { translate: '0 0', rotate: '0deg' }, { translate: `0 ${(-hop).toFixed(1)}px`, rotate: `${-lean}deg` }, { translate: '0 0', rotate: '0deg' }], 1900 + (index % 2) * 260, 1040, 'ease-in-out', 5);
    }
    showWords(scene, WORDS_Y, GREETING, '', 2200, BONFIRE_MS - 300, 'is-midsummer');
    return [
      ...[500, 1700, 2900, 4100, 5300].map((at): SoundCue => ({ at, sound: 'crackle' })),
      ...[2000, 2520, 3040, 3560, 4600, 5120].map((at): SoundCue => ({ at, sound: 'fiddle' })),
    ].sort((a, b) => a.at - b.at);
  });
}

export function playMidsummerSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-midsummer',
    // The flower crown of the sea: a band of weed with five small anemones, white, pink and blue as on the meadow's.
    hat: seaArt('crown-midsummer'),
    // The flowers of the sea are animals, and each stands on what is its own: a sea pen, a tube anemone, feather duster worms
    // in their tubes, a sea lily on its stalk, a feather star up on a vase sponge and a plumose anemone on its column.
    // They are tall, as the meadow's flowers were, so that their crowns show over the sea folk on a narrow page too.
    props: [
      seaGrowth('sea-pen', 0.05, 0.34, 0),
      seaGrowth('anemone-tube-tall', 0.16, 0.37, 1),
      featherDusters(0.36, 0.4),
      seaGrowth('sea-lily', 0.63, 0.46, 3),
      seaGrowth('feather-star-perch', 0.84, 0.38, 4),
      seaGrowth('anemone-plume', 0.95, 0.4, 5),
    ],
    // What drifts there: blue buttons, which float just under the surface, and flower hat jellies, which pulse along lower down.
    more: ({ scene, view, floor, room }) => {
      const count = clamp(Math.round(view.width / 150), 3, 8);
      const drifters: Glider[] = [];
      for (let index = 0; index < count; index += 1) {
        const x = (view.width * (index + 0.2 + random() * 0.6)) / count;
        const way = random() < 0.5 ? 1 : -1;
        drifters.push({ name: 'blue-button', x, y: floor - room * lerp(0.76, 0.9, random()), size: clamp(room * lerp(0.055, 0.08, random()), 16, 46), dx: way * lerp(14, 40, random()), dy: lerp(-6, 6, random()) });
        drifters.push({ name: 'jelly-flowerhat', x: x + view.width / count / 2, y: floor - room * lerp(0.5, 0.7, random()), size: clamp(room * lerp(0.085, 0.115, random()), 24, 66), dx: -way * lerp(8, 26, random()), dy: -lerp(16, 44, random()), pulse: 1500 + (index % 3) * 260 });
      }
      glide(scene, drifters);
    },
    sounds: [2000, 2700, 3400, 4100, 4800].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}
