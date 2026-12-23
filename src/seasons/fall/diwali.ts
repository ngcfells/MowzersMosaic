/**
 * Diwali, the festival of lights, kept by Hindus, Sikhs, Jains and some Buddhists, each for reasons of their own. So: lights,
 * color and sweets, and no god or goddess and no holy sign. Nothing touches a lit lamp, and nobody walks over a rangoli.
 *
 * - New puzzle: a rangoli grows over the board, ring by ring, and the tiles go as it does; or rows of lamps are lit and the
 *   tiles float up in their light.
 * - Win: rows of lamps round a rangoli; or fireworks over lit roofs. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import {
  GOING_MS, MOST_TILES, PLAN_MS, SITTING, WORDS_Y, boardOf, byTime, dressedCat, firework, openScene, playHits, playUnderSea, roomUnder, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { DIYA, marigold } from './drawings';

export type RangoliVariant = ShuffleVariant<'rangoli'>;

export interface RangoliPlan extends ScenePlan<RangoliVariant> {
  center: { x: number; y: number };
  /** The rings, the inner one first: their radius and when they are drawn. */
  rings: { radius: number; at: number }[];
  /** Lamps that are lit in rows. */
  lamps: { x: number; y: number; at: number; size: number }[];
}

export function planRangoli(stage: SceneStage, random: Random = Math.random, variant: RangoliVariant = 'rangoli'): RangoliPlan {
  const box = boardOf(stage);
  const center = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 };
  const plan: RangoliPlan = { variant, duration: PLAN_MS, paint: 0, passes: [], spots: [], hits: [], sounds: [], center, rings: [], lamps: [] };
  const share = Math.min(0.62, MOST_TILES / Math.max(1, stage.tiles.length));
  if (variant === 'rangoli') {
    const far = Math.hypot(box.width, box.height) / 2;
    const count = 7;
    plan.rings = Array.from({ length: count }, (_, index) => ({ radius: far * ((index + 0.75) / count), at: 300 + index * 640 }));
    for (const [tile, { x, y }] of stage.tiles.entries()) {
      if (random() >= share) continue;
      const away = Math.hypot(x - center.x, y - center.y);
      const ring = plan.rings.find(({ radius }) => away <= radius + far / count / 2) ?? plan.rings.at(-1)!;
      plan.hits.push({ tile, at: Math.min(ring.at + 380 + random() * 260, PLAN_MS - GOING_MS), fromX: center.x, way: x < center.x ? -1 : 1 });
    }
    plan.sounds = plan.rings.map(({ at }): SoundCue => ({ at, sound: 'pluck' }));
  } else {
    const rows = 5;
    const size = clamp(Math.min(box.width / 5.2, (box.height / rows) * 0.8), 34, 90);
    const across = clamp(Math.floor(box.width / (size * 1.3)), 3, 8);
    for (let row = 0; row < rows; row += 1) {
      // From the lowest row up, each from the other side than the one before.
      for (let place = 0; place < across; place += 1) {
        const column = row % 2 === 0 ? place : across - 1 - place;
        plan.lamps.push({ x: box.left + (box.width * (column + 0.5)) / across, y: box.bottom - (box.height * (row + 0.5)) / rows, at: 350 + row * 850 + place * (650 / across), size });
      }
    }
    for (const [tile, { x, y }] of stage.tiles.entries()) {
      if (random() >= share) continue;
      const lamp = plan.lamps.reduce((best, each) => (Math.hypot(each.x - x, each.y - y) < Math.hypot(best.x - x, best.y - y) ? each : best));
      plan.hits.push({ tile, at: Math.min(lamp.at + 350 + random() * 300, PLAN_MS - GOING_MS), fromX: lamp.x, way: x < lamp.x ? -1 : 1 });
    }
    plan.sounds = plan.lamps.filter((_, index) => index % 2 === 0).map(({ at }): SoundCue => ({ at, sound: 'candle' }));
  }
  byTime(plan.hits);
  plan.hits.length = Math.min(plan.hits.length, MOST_TILES);
  return plan;
}

const POWDER = ['#ff4f9a', '#ffb02e', '#7a4fd0', '#23b59a', '#ff6b3d', '#ffe06a', '#3f8fe0'] as const;

/** One ring of a rangoli about (0, 0): petals with dots between them, in colored powder. */
function ring(radius: number, thick: number, index: number): string {
  const petals = Math.max(8, Math.round((radius * 2 * Math.PI) / (thick * 1.35) / 4) * 4);
  const color = POWDER[index % POWDER.length]!;
  const other = POWDER[(index + 2) % POWDER.length]!;
  return Array.from({ length: petals }, (_, petal) => {
    const turn = (petal / petals) * 360;
    const r = radius;
    const w = thick * 0.42;
    const h = thick * 0.5;
    const shape =
      index % 2 === 0
        ? `<path d="M0 ${(-r - h).toFixed(1)} C${w.toFixed(1)} ${(-r - h * 0.2).toFixed(1)} ${w.toFixed(1)} ${(-r + h * 0.5).toFixed(1)} 0 ${(-r + h).toFixed(1)} C${(-w).toFixed(1)} ${(-r + h * 0.5).toFixed(1)} ${(-w).toFixed(1)} ${(-r - h * 0.2).toFixed(1)} 0 ${(-r - h).toFixed(1)} Z" fill="${color}"/><circle cy="${(-r + h * 0.15).toFixed(1)}" r="${(w * 0.34).toFixed(1)}" fill="${other}"/>`
        : `<path d="M0 ${(-r - h).toFixed(1)} L${w.toFixed(1)} ${(-r).toFixed(1)} L0 ${(-r + h).toFixed(1)} L${(-w).toFixed(1)} ${(-r).toFixed(1)} Z" fill="${color}"/>`;
    return `<g transform="rotate(${turn.toFixed(2)})">${shape}<circle transform="rotate(${(180 / petals).toFixed(2)})" cy="${(-r - h * 0.35).toFixed(1)}" r="${(w * 0.3).toFixed(1)}" fill="#fffaf0"/></g>`;
  }).join('');
}

export function lightLamp(lamp: Element, at: number, until: number, index: number): void {
  const flame = lamp.querySelector('.lamp-flame');
  if (!flame) return;
  animate(flame, [{ opacity: 0, scale: '0.2' }, { opacity: 1, scale: '1.250', offset: 0.6 }, { opacity: 1, scale: '1' }], at, 420, 'ease-out');
  animate(flame, [{ transform: 'none' }, { transform: 'scaleY(1.120) skewX(4deg)' }, { transform: 'scaleY(0.940) skewX(-3deg)' }, { transform: 'none' }], at, 560 + ((index * 83) % 240), 'ease-in-out', Math.ceil((until - at) / 560));
}

export function playRangoli(layer: HTMLElement, plan: RangoliPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'lift');
  const box = boardOf(stage);
  if (plan.variant === 'rangoli') {
    // It lies on the board, under the tiles that rise from it, and ends where the board does.
    const cloth = document.createElement('div');
    cloth.className = 'rangoli-window';
    cloth.style.cssText = `left:${box.left.toFixed(1)}px;top:${box.top.toFixed(1)}px;width:${box.width.toFixed(1)}px;height:${box.height.toFixed(1)}px`;
    const thick = plan.rings[1]!.radius - plan.rings[0]!.radius;
    const [cx, cy] = [plan.center.x - box.left, plan.center.y - box.top];
    cloth.innerHTML = `<svg width="${box.width.toFixed(1)}" height="${box.height.toFixed(1)}" aria-hidden="true" focusable="false"><g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})">${plan.rings.map(({ radius }, index) => `<g class="rangoli-ring">${ring(radius, thick, index)}</g>`).join('')}<circle class="rangoli-ring" r="${(thick * 0.24).toFixed(1)}" fill="#fffaf0"/></g></svg>`;
    layer.prepend(cloth);
    for (const [index, part] of [...cloth.querySelectorAll('.rangoli-ring')].entries()) {
      const at = plan.rings[index]?.at ?? 150;
      animate(part, [{ opacity: 0, transform: 'scale(0.75) rotate(-14deg)' }, { opacity: 0.95, transform: 'none' }], at, 700, 'ease-out');
    }
    animate(cloth, [{ opacity: 1 }, { opacity: 0 }], PLAN_MS - 600, 600);
    return taken;
  }
  for (const [index, { x, y, at, size }] of plan.lamps.entries()) {
    const glow = fixedBox('season-glow season-spot', x, y, size * 2.6, size * 2.6);
    const lamp = fixedBox('season-spot board-lamp', x, y, size, size * (44 / 60));
    lamp.innerHTML = DIYA;
    layer.append(glow, lamp);
    animate(glow, [{ opacity: 0 }, { opacity: 0.8, offset: 0.12 }, { opacity: 0.8, offset: 0.9 }, { opacity: 0 }], at, PLAN_MS - at);
    animate(lamp, [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, transform: 'none', offset: 0.06 }, { opacity: 1, transform: 'none', offset: 0.94 }, { opacity: 0, transform: 'none' }], 0, PLAN_MS, 'ease-out');
    lightLamp(lamp, at, PLAN_MS, index);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const LAMPS_MS = 7800;
export const FIRST_LAMP = 1100;
export const ROOFS_MS = 7800;
const GREETING = 'Happy Diwali!';

export interface LampRowsPlan {
  lamps: { x: number; y: number; size: number; at: number }[];
  /** The rangoli on the floor, seen from the side: wider than it is deep. */
  rangoli: { x: number; y: number; width: number; height: number };
  garland: { y: number; sag: number; count: number; size: number };
}

export function planLampRows(view: Size, floor: number): LampRowsPlan {
  const room = roomUnder(floor);
  const size = clamp(Math.min(room * 0.24, view.width * 0.17), 26, 100);
  const width = Math.min(view.width * 0.62, room * 1.15, 460);
  const height = width * 0.36;
  const rangoli = { x: view.width / 2, y: floor - height / 2 - size * 0.16, width, height };
  const lamps: LampRowsPlan['lamps'] = [];
  // Round the back of it, along its sides, and a row in front to either side of the page.
  for (const turn of [-160, -125, -90, -55, -20]) {
    const angle = (turn * Math.PI) / 180;
    lamps.push({ x: rangoli.x + Math.cos(angle) * (width / 2 + size * 0.42), y: rangoli.y + Math.sin(angle) * (height / 2 + size * 0.3) + size * 0.36, size: size * 0.8, at: 0 });
  }
  const edge = width / 2 + size * 0.95;
  for (let away = edge; away < view.width / 2 - size * 0.4; away += size * 1.25) for (const side of [-1, 1]) lamps.push({ x: rangoli.x + side * away, y: floor, size, at: 0 });
  lamps.sort((a, b) => a.x - b.x);
  const every = Math.min(260, 2600 / lamps.length);
  for (const [index, lamp] of lamps.entries()) lamp.at = FIRST_LAMP + index * every;
  return { lamps, rangoli, garland: { y: floor - room, sag: room * 0.1, count: clamp(Math.round(view.width / 24), 14, 60), size: clamp(room * 0.07, 12, 26) } };
}

function garlandInto(scene: HTMLElement, view: Size, { y, sag, count, size }: LampRowsPlan['garland']): void {
  for (let index = 0; index < count; index += 1) {
    const share = (index + 0.5) / count;
    const swag = (share * 3) % 1;
    const flower = fixedBox('season-prop diwali-garland', view.width * share, y + 4 * sag * swag * (1 - swag) + size / 2, size, size);
    flower.innerHTML = marigold(index % 2 === 0);
    scene.append(flower);
    animate(flower, [{ opacity: 0, transform: 'translateY(-30px)' }, { opacity: 1, transform: 'none' }], 100 + index * 12, 500, 'ease-out');
  }
}

export function playLampRows(ctx: CelebrationContext): void {
  openScene(ctx, 'is-diwali', LAMPS_MS, (scene, view, floor) => {
    const plan = planLampRows(view, floor);
    const { rangoli } = plan;
    garlandInto(scene, view, plan.garland);
    const ground = document.createElement('div');
    ground.className = 'diwali-floor';
    ground.style.height = `${(rangoli.height * 1.35 + 14).toFixed(1)}px`;
    scene.append(ground);
    const picture = fixedBox('floor-rangoli', rangoli.x, rangoli.y, rangoli.width, rangoli.height);
    const rings = [0.13, 0.27, 0.41].map((share, index) => `<g class="rangoli-ring">${ring(share * 100, 14, index)}</g>`).join('');
    picture.innerHTML = `<svg viewBox="-50 -50 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">${rings}<circle class="rangoli-ring" r="5" fill="#fffaf0"/></svg>`;
    scene.append(picture);
    for (const [index, part] of [...picture.querySelectorAll('.rangoli-ring')].entries()) animate(part, [{ opacity: 0, transform: 'scale(0.7) rotate(-16deg)' }, { opacity: 1, transform: 'none' }], 300 + (index % 3) * 330, 600, 'ease-out');
    // The far ones first, so that the near ones stand in front.
    for (const [index, { x, y, size, at }] of [...plan.lamps].sort((a, b) => a.y - b.y).entries()) {
      const glow = fixedBox('season-glow', x, y - size * 0.6, size * 3.2, size * 3);
      scene.append(glow);
      animate(glow, [{ opacity: 0 }, { opacity: 0.85 }], at, 700);
      lightLamp(stand(scene, 'diwali-lamp', x, y, size, size * (44 / 60), DIYA), at, LAMPS_MS, index);
    }
    const last = Math.max(...plan.lamps.map(({ at }) => at));
    showWords(scene, WORDS_Y, GREETING, '', last + 200, LAMPS_MS - 300, 'is-diwali');
    return plan.lamps.map(({ at }): SoundCue => ({ at, sound: 'candle' }));
  });
}

export interface RoofsPlan {
  houses: { x: number; width: number; height: number; look: number }[];
  rockets: { x: number; y: number; size: number; at: number; color: string }[];
  cats: { x: number; y: number; height: number }[];
}

export function planRoofs(view: Size, floor: number, random: Random = Math.random): RoofsPlan {
  const room = roomUnder(floor);
  const width = clamp(Math.min(view.width * 0.3, room * 0.6), 60, 220);
  const count = Math.ceil(view.width / (width * 0.96)) + 1;
  const cat = clamp(room * 0.2, 22, 76);
  const houses = Array.from({ length: count }, (_, index) => ({ x: (index + 0.5) * width * 0.96 - width * 0.2, width, height: room * [0.38, 0.27, 0.45, 0.32][index % 4]!, look: index }));
  const inside = houses.filter(({ x }) => x > width * 0.4 && x < view.width - width * 0.4);
  const size = clamp(Math.min(room * 0.6, view.width * 0.5), 60, 320);
  return {
    houses,
    cats: inside.filter((_, index) => index % 2 === 0).map(({ x, height }) => ({ x, y: floor - height, height: cat })),
    rockets: Array.from({ length: 8 }, (_, index) => ({ x: view.width * lerp(0.1, 0.9, ((index * 3) % 8) / 7), y: floor - room * lerp(0.62, 0.86, random()), size: size * lerp(0.7, 1, random()), at: 1400 + index * 610, color: ['#ffd75e', '#ff7ac0', '#8fe0c8', '#ff9a5a'][index % 4]! })),
  };
}

function houseSvg(look: number, width: number, height: number): string {
  const wall = ['#8a4a7a', '#a8603f', '#4f5a9a', '#7a6a3f'][look % 4]!;
  const columns = 3;
  const rows = Math.max(1, Math.floor(height / (width * 0.42)));
  const panes = Array.from({ length: rows * columns }, (_, index) => {
    const x = width * (0.2 + (index % columns) * 0.3);
    const y = height * 0.2 + Math.floor(index / columns) * width * 0.4;
    return `<path d="M${(x - width * 0.07).toFixed(1)} ${(y + width * 0.2).toFixed(1)} V${(y + width * 0.06).toFixed(1)} C${(x - width * 0.07).toFixed(1)} ${(y - width * 0.04).toFixed(1)} ${(x + width * 0.07).toFixed(1)} ${(y - width * 0.04).toFixed(1)} ${(x + width * 0.07).toFixed(1)} ${(y + width * 0.06).toFixed(1)} V${(y + width * 0.2).toFixed(1)} Z" fill="#ffd36b" stroke="#2a1238" stroke-width="1.8"/>`;
  }).join('');
  return `<svg width="${width.toFixed(1)}" height="${height.toFixed(1)}" aria-hidden="true" focusable="false"><path d="M0 8 H${width.toFixed(1)} V${(height + 3).toFixed(1)} H0 Z" fill="${wall}" stroke="#2a1238" stroke-width="2.4"/><path d="M-3 0 H${(width + 3).toFixed(1)} V9 H-3 Z" fill="#e9c9a0" stroke="#2a1238" stroke-width="2"/>${panes}</svg>`;
}

export function playRoofs(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-diwali', ROOFS_MS, (scene, view, floor) => {
    const plan = planRoofs(view, floor, random);
    for (const { x, y, size, at, color } of plan.rockets) firework(scene, x, y, floor, size, color, at);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, y, height }] of plan.cats.entries()) {
      const cat = stand(scene, 'diwali-cat', x, y + 1, height * SITTING, height, dressedCat(paint + index * 2, ''));
      animate(cat, [{ rotate: '0deg' }, { rotate: `${index % 2 === 0 ? 4 : -4}deg` }, { rotate: '0deg' }], 1200, 1800, 'ease-in-out', 3);
    }
    let lamp = 0;
    for (const { x, width, height, look } of plan.houses) {
      const house = fixedBox('diwali-house', x, floor - height / 2, width, height);
      house.innerHTML = houseSvg(look, width, height);
      scene.append(house);
      // Lamps along the edge of every roof, but not where a cat sits.
      const small = width * 0.15;
      for (const share of [0.1, 0.28, 0.72, 0.9]) {
        const light = stand(scene, 'diwali-lamp', x + (share - 0.5) * width, floor - height + 1, small, small * (44 / 60), DIYA);
        lightLamp(light, 500 + lamp * 70, ROOFS_MS, lamp);
        lamp += 1;
      }
    }
    showWords(scene, WORDS_Y, GREETING, '', 1900, ROOFS_MS - 300, 'is-diwali');
    return plan.rockets.flatMap(({ at }): SoundCue[] => [{ at: at - 480, sound: 'whoosh' }, { at, sound: 'pop' }]);
  });
}

/** A paper lantern in the shape of a star, 60 x 84, hung in the water. */
const STAR_LANTERN = svg('0 0 60 84', '<path d="M30 -60 V6" stroke="#7a5a1c" stroke-width="2"/><g stroke="#7a2458" stroke-width="2" stroke-linejoin="round"><path d="M30 4 L37 20 L54 14 L46 30 L58 42 L41 44 L38 61 L30 47 L22 61 L19 44 L2 42 L14 30 L6 14 L23 20 Z" fill="#ff5fa2"/><path d="M30 14 L34.5 25 L46 22 L40 32 L48 40 L36.5 40.5 L35 51 L30 41 L25 51 L23.5 40.5 L12 40 L20 32 L14 22 L25.5 25 Z" fill="#ffd75e"/></g><path d="M24 60 L22 80 M30 52 V84 M36 60 L38 80" stroke="#ffb02e" stroke-width="2.4" stroke-linecap="round"/>');

/** Lights and flowers in the water, and nothing on anybody's head. */
export function playDiwaliSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-diwali',
    props: [
      { html: STAR_LANTERN, at: 0.14, height: 0.34, wide: 60 / 84, up: 0.58, className: 'is-bright' },
      { html: STAR_LANTERN, at: 0.38, height: 0.27, wide: 60 / 84, up: 0.68, className: 'is-bright' },
      { html: STAR_LANTERN, at: 0.64, height: 0.27, wide: 60 / 84, up: 0.66, className: 'is-bright' },
      { html: STAR_LANTERN, at: 0.87, height: 0.34, wide: 60 / 84, up: 0.57, className: 'is-bright' },
    ],
    drift: { count: 22, size: [13, 22], make: (index) => ({ className: 'sea-marigold', html: marigold(index % 2 === 0) }) },
    sounds: [1700, 2400, 3100, 3800, 4500].map((at) => ({ at, sound: 'candle' as const })),
  }, random);
}

