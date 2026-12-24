/**
 * Summer itself.
 *
 * - New puzzle: the tide comes in three times, a cat in a swim ring on top of it, and washes the tiles off; or two cats bat a
 *   beach ball over the board.
 * - Win: sunset at the beach; or the sea folk on holiday, in straw hats.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { claimNearest } from '../../ui/flight';
import { CAT_FACES, catArm, catCoat, sitShoulder } from '../../ui/pets';
import { animate, fixedBox, showWords, tileCopy, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaArt } from '../../ui/sea-art';
import {
  GOING_MS, MOST_TILES, PLAN_MS, SITTING, WORDS_Y, boardOf, byTime, dressedCat, openScene, playHits, playUnderSea, riseUp, roomUnder, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type BeachVariant = ShuffleVariant<'beach'>;

export interface Tide {
  /** When it is highest, and how far down the page its edge is then. */
  at: number;
  y: number;
}

export interface BeachPlan extends ScenePlan<BeachVariant> {
  tides: Tide[];
  cats: { x: number; y: number; height: number }[];
  /** Where the ball is at each bounce, a cat's bat among them. */
  ball: { x: number; y: number; at: number; cat: number | null }[];
  ballSize: number;
}

export const TIDE_IN = 1250;
const TIDE_OUT = 850;

export function planBeach(stage: SceneStage, random: Random = Math.random, variant: BeachVariant = 'tide'): BeachPlan {
  const box = boardOf(stage);
  const plan: BeachPlan = { variant, duration: PLAN_MS, paint: Math.floor(random() * CAT_FACES.length), passes: [], spots: [], hits: [], sounds: [], tides: [], cats: [], ball: [], ballSize: 0 };
  if (variant === 'tide') {
    // Each comes farther up than the one before.
    plan.tides = [0.62, 0.33, 0.06].map((share, index) => ({ at: TIDE_IN + index * (TIDE_IN + TIDE_OUT - 200) - 100, y: box.top + box.height * share }));
    const share = Math.min(0.62, MOST_TILES / Math.max(1, stage.tiles.length));
    for (const [tile, { x, y }] of stage.tiles.entries()) {
      if (random() >= share) continue;
      const tide = plan.tides.findIndex((each) => y > each.y);
      if (tide < 0) continue;
      // The water takes it on its way out: the highest first.
      const high = plan.tides[tide]!;
      const at = Math.min(high.at + 80 + ((y - high.y) / box.height) * 700, PLAN_MS - GOING_MS);
      plan.hits.push({ tile, at, fromX: x, way: random() < 0.5 ? 1 : -1 });
    }
    plan.sounds = plan.tides.map(({ at }): SoundCue => ({ at: at - 500, sound: 'splash' }));
  } else {
    const height = clamp(Math.min(box.width * 0.34, box.height * 0.24), 60, 150);
    plan.ballSize = height * 0.5;
    plan.cats = [-1, 1].map((side) => ({ x: (box.left + box.right) / 2 + side * (box.width / 2 - height * 0.36), y: box.bottom - height / 2, height }));
    const taken = new Set<number>();
    let side = random() < 0.5 ? 0 : 1;
    let at = 600;
    const paw = (cat: number) => ({ x: plan.cats[cat]!.x + (cat === 0 ? 1 : -1) * height * 0.35, y: plan.cats[cat]!.y - height * 0.45 });
    plan.ball.push({ ...paw(side), at, cat: side });
    // Up from one cat, twice off the board, and down to the other.
    for (let turn = 0; turn < 6; turn += 1) {
      const from = paw(side);
      const to = paw(1 - side);
      for (const share of [0.32, 0.72]) {
        const x = lerp(from.x, to.x, share) + (random() - 0.5) * box.width * 0.3;
        const y = lerp(box.top, box.bottom - height, clamp(((turn * 2 + (share < 0.5 ? 0 : 1)) * 5) % 12 / 11 + (random() - 0.5) * 0.12, 0.02, 0.98));
        at += 285;
        const spot = { x: clamp(x, box.left + 10, box.right - 10), y };
        plan.ball.push({ ...spot, at, cat: null });
        for (let count = 0; count < 5 && taken.size < MOST_TILES; count += 1) {
          const tile = claimNearest(stage.tiles, taken, spot.x, spot.y, plan.ballSize * 1.7);
          if (tile < 0) break;
          plan.hits.push({ tile, at: Math.min(at + count * 30, PLAN_MS - GOING_MS), fromX: spot.x, way: stage.tiles[tile]!.x < spot.x ? -1 : 1 });
        }
        plan.sounds.push({ at, sound: 'squeak' });
      }
      at += 285;
      side = 1 - side;
      plan.ball.push({ ...paw(side), at, cat: side });
      plan.sounds.push({ at, sound: 'swish' });
    }
  }
  byTime(plan.hits);
  plan.hits.length = Math.min(plan.hits.length, MOST_TILES);
  plan.sounds.sort((a, b) => a.at - b.at);
  return plan;
}

const SHADES = '<g stroke="#15171c" stroke-width="1.5" stroke-linejoin="round"><path d="M13.5 16.5 H36.5 L35 23 C33 26 27.5 26 26.5 20 H23.5 C22.5 26 17 26 15 23 Z" fill="#20242e"/></g><path d="M16.5 18.3 L19 18.3 M29 18.3 L31.5 18.3" stroke="#9fb4d0" stroke-width="1.4" stroke-linecap="round"/>';
const BALL = svg('0 0 60 60', '<g stroke="#2b3a55" stroke-width="2"><circle cx="30" cy="30" r="27" fill="#fffdf5"/><path d="M30 30 C20 22 20 8 30 3 C40 8 40 22 30 30 Z" fill="#e8505b"/><path d="M30 30 C41 25 54 31 55.6 40 C47 47 34 43 30 30 Z" fill="#2f8fc9"/><path d="M30 30 C26 43 13 47 4.4 40 C6 31 19 25 30 30 Z" fill="#f6c945"/><circle cx="30" cy="30" r="4" fill="#fffdf5"/></g><path d="M12 20 C15 14 19 11 23 9.5" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>');
/** The swim ring, on the sitting cat's 50 x 64, seen a little from above: all of it, and the half in front of the cat. */
const RING_EDGE = 'fill="none" stroke="#7a1f2a" stroke-width="1.5" stroke-linecap="round"';
const RING_BACK =
  '<path fill-rule="evenodd" d="M-3 47 A28 12 0 1 1 53 47 A28 12 0 1 1 -3 47 Z M8 43.5 A17 6.5 0 1 0 42 43.5 A17 6.5 0 1 0 8 43.5 Z" fill="#f1e4d4"/><path d="M18.5 35.4 H31.5 L30 37.3 H20 Z M0 41 L6 37.6 L12 39.6 L8.6 42.4 Z M50 41 L44 37.6 L38 39.6 L41.4 42.4 Z" fill="#c9434e"/>' +
  `<path d="M-3 47 A28 12 0 0 1 53 47 M8 43.5 A17 6.5 0 0 1 42 43.5" ${RING_EDGE}/>`;
const RING_FRONT =
  '<clipPath id="swim-ring-front"><path d="M-3 47 A28 12 0 0 0 53 47 L42 43.5 A17 6.5 0 0 1 8 43.5 Z"/></clipPath><g clip-path="url(#swim-ring-front)"><path d="M-4 40 H54 V60 H-4 Z" fill="#fff7ee"/><path d="M18.5 47 H31.5 L35 61 H15 Z M-5 47 L8 43 L12 48.4 L3 60 H-5 Z M55 47 L42 43 L38 48.4 L47 60 H55 Z" fill="#e8505b"/><path d="M0 53 C10 60.4 40 60.4 50 53 V62 H0 Z" fill="#7a1f2a" opacity="0.16"/></g>' +
  `<path d="M-3 47 A28 12 0 0 0 53 47 M8 43.5 A17 6.5 0 0 0 42 43.5" ${RING_EDGE}/><path d="M4 51.4 C10 55 16 56.4 22 56.8" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.75"/>`;

/** A cat in its swim ring: the ring goes round it, its belly shows in the hole, and both paws lie on the ring (owner, 2026-12-23). */
function ringCat(paint: number): string {
  const coat = catCoat(paint);
  const belly = `<ellipse cx="25" cy="42" rx="8.4" ry="8" fill="${coat.muzzle ?? '#ffffff'}" opacity="${coat.muzzle ? 1 : 0.42}"/>`;
  const arms = ([-1, 1] as const).map((side) => catArm(coat, sitShoulder(side), [25 + side * 17.4, 48.6])).join('');
  return dressedCat(paint, RING_FRONT + arms + SHADES, 'happy', 'up', { front: 'none', under: belly }).replace(/(<svg[^>]*>)/, `$1${RING_BACK}`);
}

function water(width: number, height: number): string {
  const row = (y: number, color: string) => `<path d="M-80 ${y} ${'q14 -11 28 0 t28 0 '.repeat(Math.ceil((width + 160) / 56))}V${height.toFixed(0)} H-80 Z" fill="${color}"/>`;
  return `<svg width="${width.toFixed(1)}" height="${height.toFixed(1)}" aria-hidden="true" focusable="false">${row(14, '#eafaff')}${row(21, '#6cc3dc')}${row(40, '#3f9fc6')}</svg>`;
}

export function playBeach(layer: HTMLElement, plan: BeachPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const box = boardOf(stage);
  if (plan.variant === 'beach-ball') {
    const taken = playHits(layer, stage, cells, plan.hits, 'knock');
    for (const [index, { x, y, height }] of plan.cats.entries()) {
      const cat = fixedBox('season-spot season-cat', x, y, height * SITTING, height);
      cat.innerHTML = dressedCat(plan.paint + index * 3, SHADES);
      layer.append(cat);
      animate(cat, [{ opacity: 0, transform: 'translateY(40%)' }, { opacity: 1, transform: 'none', offset: 0.07 }, { opacity: 1, transform: 'none', offset: 0.93 }, { opacity: 0, transform: 'translateY(40%)' }], 0, plan.duration, 'ease-out');
      for (const bat of plan.ball.filter((each) => each.cat === index)) animate(cat, [{ translate: '0 0' }, { translate: '0 -14%', offset: 0.5 }, { translate: '0 0' }], bat.at - 200, 400, 'ease-out', 1, 'none');
    }
    const ball = fixedBox('season-spot beach-ball', 0, 0, plan.ballSize, plan.ballSize);
    ball.innerHTML = BALL;
    layer.append(ball);
    const start = plan.ball[0]!.at;
    const span = plan.ball.at(-1)!.at - start;
    const frames: Keyframe[] = [];
    for (let hop = 1; hop < plan.ball.length; hop += 1) {
      const from = plan.ball[hop - 1]!;
      const to = plan.ball[hop]!;
      for (let step = hop === 1 ? 0 : 1; step <= 5; step += 1) {
        const t = step / 5;
        frames.push({
          offset: clamp((lerp(from.at, to.at, t) - start) / span, 0, 1),
          transform: `translate(${lerp(from.x, to.x, t).toFixed(1)}px, ${(lerp(from.y, to.y, t) - plan.ballSize * 0.9 * 4 * t * (1 - t)).toFixed(1)}px) rotate(${((hop - 1 + t) * 130).toFixed(0)}deg)`,
        });
      }
    }
    animate(ball, frames, start, span);
    animate(ball, [{ opacity: 0 }, { opacity: 1 }], start - 250, 250);
    animate(ball, [{ opacity: 1 }, { opacity: 0 }], start + span, 250, 'linear', 1, 'forwards');
    return taken;
  }

  const taken = new Set<HTMLElement>();
  // The sea stays inside the board, so it comes up from under its edge.
  const sea = document.createElement('div');
  sea.className = 'tide-window';
  sea.style.cssText = `left:${box.left.toFixed(1)}px;top:${box.top.toFixed(1)}px;width:${box.width.toFixed(1)}px;height:${box.height.toFixed(1)}px`;
  layer.append(sea);
  const wave = document.createElement('div');
  wave.className = 'tide';
  wave.innerHTML = water(box.width, box.height + 60);
  sea.append(wave);
  const down = box.height + 30;
  const frames: Keyframe[] = [{ offset: 0, transform: `translateY(${down.toFixed(0)}px)`, easing: 'ease-out' }];
  for (const [index, { at, y }] of plan.tides.entries()) {
    frames.push({ offset: at / PLAN_MS, transform: `translateY(${(y - box.top).toFixed(0)}px)`, easing: 'ease-in-out' });
    // It does not go all the way out before the next one comes.
    const low = index === plan.tides.length - 1 ? down : lerp(y - box.top, down, 0.62);
    frames.push({ offset: Math.min(1, (at + TIDE_OUT + (index === 2 ? 900 : 0)) / PLAN_MS), transform: `translateY(${low.toFixed(0)}px)`, easing: 'ease-out' });
  }
  frames.push({ offset: 1, transform: `translateY(${down.toFixed(0)}px)` });
  animate(wave, frames, 0, PLAN_MS);
  animate(wave.firstElementChild!, [{ transform: 'none' }, { transform: 'translateX(-56px)' }], 0, 1300, 'linear', Math.ceil(PLAN_MS / 1300));
  const height = clamp(Math.min(box.width * 0.3, box.height * 0.22), 52, 130);
  const swimmer = document.createElement('div');
  swimmer.className = 'tide-cat';
  swimmer.style.cssText = `width:${(height * SITTING).toFixed(1)}px;height:${height.toFixed(1)}px;top:${(-height * 0.74).toFixed(1)}px;left:${(box.width * (plan.paint % 2 === 0 ? 0.62 : 0.24)).toFixed(1)}px`;
  swimmer.innerHTML = ringCat(plan.paint);
  wave.prepend(swimmer);
  animate(swimmer, [{ rotate: '-7deg', translate: '0 0' }, { rotate: '7deg', translate: `${(box.width * 0.05).toFixed(0)}px -6%` }, { rotate: '-7deg', translate: '0 0' }], 0, 1300, 'ease-in-out', 6);
  for (const { tile: index, at, way } of plan.hits) {
    const tile = stage.tiles[index];
    const cell = cells[index];
    if (!tile || !cell) continue;
    taken.add(cell);
    const copy = tileCopy(cell, tile);
    layer.append(copy);
    const { size } = tile;
    animate(copy, [{ transform: 'none', opacity: 1 }, { transform: `translate(${(way * size * 0.3).toFixed(1)}px, ${(size * 0.4).toFixed(1)}px) rotate(${way * 14}deg)`, opacity: 1, offset: 0.3 }, { transform: `translate(${(-way * size * 0.4).toFixed(1)}px, ${(size * 3.2).toFixed(1)}px) rotate(${way * 40}deg) scale(0.8)`, opacity: 0 }], at, GOING_MS, 'ease-in');
  }
  return taken;
}

/* ---------- The wins ---------- */

export const SUNSET_MS = 7800;
const GREETING = 'Happy summer!';

export interface SunsetPlan {
  /** Where the sea begins, and the sand. */
  sea: number;
  sand: number;
  sun: { x: number; size: number; from: number; to: number };
  parasol: { x: number; height: number };
  cat: { x: number; height: number };
  castle: { x: number; width: number };
}

export function planSunset(view: Size, floor: number): SunsetPlan {
  const room = roomUnder(floor);
  const size = clamp(Math.min(room * 0.44, view.width * 0.32), 40, 190);
  const sea = floor - room * 0.42;
  const height = clamp(Math.min(room * 0.86, view.width * 0.52), 60, 330);
  const cat = height * 0.42;
  const middle = view.width / 2 - Math.min(view.width * 0.2, height * 0.5);
  return {
    sea,
    sand: floor - room * 0.16,
    sun: { x: view.width * 0.64, size, from: sea - size * 0.62, to: sea + size * 0.05 },
    parasol: { x: middle, height },
    cat: { x: middle + height * 0.12, height: cat },
    castle: { x: Math.min(view.width - cat * 0.7, middle + height * 0.78), width: cat * 1.1 },
  };
}

const PARASOL = svg('0 0 100 100', '<path d="M52 14 L46 100" stroke="#7a5433" stroke-width="4" stroke-linecap="round"/><g stroke="#8a2431" stroke-width="1.6" stroke-linejoin="round"><path d="M4 42 C8 12 34 2 55 6 C80 10 98 28 97 50 C90 44 82 44 77 49 C70 41 60 40 53 45 C45 38 34 37 27 42 C20 37 10 37 4 42 Z" fill="#fff7ee"/><path d="M27 42 C28 24 38 10 55 6 C52 20 52 34 53 45 C45 38 34 37 27 42 Z M77 49 C79 32 70 14 55 6 C76 8 98 28 97 50 C90 44 82 44 77 49 Z" fill="#e8505b"/></g><circle cx="55" cy="5" r="3" fill="#7a5433"/>');
const CASTLE = svg('0 0 100 90', '<g stroke="#8d6428" stroke-width="2" stroke-linejoin="round"><path d="M50 14 V-6 L66 0 L50 6" fill="#e8505b"/><path d="M38 24 V12 H44 V17 H48 V12 H53 V17 H57 V12 H63 V24 L66 60 H34 Z" fill="#edc67d"/><path d="M6 46 V34 H12 V39 H17 V34 H23 V39 H28 V34 H34 V46 L37 90 H2 Z M66 46 V34 H72 V39 H77 V34 H83 V39 H88 V34 H94 V46 L98 90 H63 Z" fill="#f3d391"/><path d="M34 60 H66 V90 H34 Z" fill="#e6bb6d"/></g><path d="M42 90 V76 C42 66 58 66 58 76 V90 Z" fill="#7c5722"/><path d="M15 56 V64 M83 56 V64 M50 34 V42" stroke="#7c5722" stroke-width="4" stroke-linecap="round"/>');

export function playSunset(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-sunset', SUNSET_MS, (scene, view, floor) => {
    const plan = planSunset(view, floor);
    const { sun, sea, sand } = plan;
    const dusk = document.createElement('div');
    dusk.className = 'season-fill sunset-dusk';
    scene.append(dusk);
    animate(dusk, [{ opacity: 0 }, { opacity: 0.9 }], 1500, 5000, 'ease-in');
    const disc = fixedBox('sunset-sun', sun.x, sun.from, sun.size, sun.size);
    scene.append(disc);
    animate(disc, [{ transform: 'none' }, { transform: `translateY(${(sun.to - sun.from).toFixed(1)}px)` }], 300, 6400, 'ease-in-out');
    const band = (className: string, top: number, bottom: number) => {
      const strip = document.createElement('div');
      strip.className = className;
      strip.style.cssText = `left:0;right:0;top:${top.toFixed(1)}px;height:${(bottom - top + 2).toFixed(1)}px`;
      scene.append(strip);
      return strip;
    };
    const water = band('sunset-sea', sea, floor);
    // The sun's path on the water: short strokes that come and go.
    for (let index = 0; index < 12; index += 1) {
      const glint = document.createElement('i');
      const share = (index + 0.5) / 12;
      const wide = sun.size * lerp(0.75, 0.3, share) * lerp(0.7, 1.2, random());
      glint.className = 'sunset-glint';
      glint.style.cssText = `left:${(sun.x - wide / 2 + (random() - 0.5) * sun.size * 0.3).toFixed(1)}px;top:${(share * (sand - sea)).toFixed(1)}px;width:${wide.toFixed(1)}px`;
      water.append(glint);
      animate(glint, [{ opacity: 0.25, transform: 'scaleX(0.7)' }, { opacity: 0.95, transform: 'none' }, { opacity: 0.25, transform: 'scaleX(0.7)' }], random() * 500, 900 + random() * 700, 'ease-in-out', 8);
    }
    band('sunset-sand', sand, floor);
    const { parasol, cat, castle } = plan;
    riseUp(stand(scene, 'sunset-castle', castle.x, floor, castle.width, castle.width * 0.9, CASTLE), 900, 600, 0.1);
    const umbrella = stand(scene, 'sunset-parasol', parasol.x, floor, parasol.height, parasol.height, PARASOL);
    animate(umbrella, [{ transform: 'scale(0.1, 0.9)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'scale(1.05, 1)', offset: 0.75 }, { transform: 'none', opacity: 1 }], 350, 800, 'ease-out');
    const sitter = stand(scene, 'sunset-cat', cat.x, floor, cat.height * SITTING, cat.height, dressedCat(Math.floor(random() * CAT_FACES.length), SHADES));
    riseUp(sitter, 700);
    animate(sitter, [{ rotate: '0deg' }, { rotate: '4deg' }, { rotate: '0deg' }], 1800, 2200, 'ease-in-out', 2);
    // Two gulls go home.
    for (const [index, y] of [0.18, 0.3].entries()) {
      const gull = fixedBox('sunset-gull', 0, floor - roomUnder(floor) * (1 - y), 34, 14);
      gull.innerHTML = svg('0 0 34 14', '<path d="M2 9 C7 1 13 3 17 9 C21 3 27 1 32 9" fill="none" stroke="#3b2440" stroke-width="2.6" stroke-linecap="round"/>');
      scene.append(gull);
      animate(gull, [{ transform: 'translateX(-40px)' }, { transform: `translate(${(view.width + 60).toFixed(0)}px, -18px)` }], 1400 + index * 700, 5200);
    }
    showWords(scene, WORDS_Y, GREETING, '', 2200, SUNSET_MS - 300, 'is-summer');
    return [{ at: 500, sound: 'splash' }, { at: 2900, sound: 'splash' }, { at: 5200, sound: 'splash' }];
  });
}

/** A straw hat, 60 x 52 like the Santa hat it takes the place of. */
const STRAW_HAT = '<svg viewBox="0 0 60 52" aria-hidden="true" focusable="false"><g stroke="#7c5722" stroke-width="2" stroke-linejoin="round"><path d="M14 40 C12 18 20 10 30 10 C40 10 48 18 46 40 Z" fill="#f0cd84"/><path d="M13.5 31 C22 36 38 36 46.5 31 L46.5 40 H13.5 Z" fill="#e8505b"/><path d="M-4 41 C8 34 14 38 30 38 C46 38 52 34 64 41 C58 50 44 52 30 52 C16 52 2 50 -4 41 Z" fill="#f6da9c"/></g><path d="M20 20 L24 26 M30 16 V24 M40 20 L36 26 M8 44 H18 M42 45 H52" stroke="#c99a4b" stroke-width="1.6" stroke-linecap="round"/></svg>';

export function playBeachSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-summer',
    hat: STRAW_HAT,
    sounds: [{ at: 2000, sound: 'squeak' }, { at: 3440, sound: 'squeak' }, { at: 4880, sound: 'squeak' }],
    // The parasols of the sea are big striped jellies: a wide bell, and the arms in one straight bundle down to the sand,
    // like the pole. One is red and white, one blue and white. And the sea folk keep a beach ball in the water.
    more: ({ scene, view, floor, room, cast }) => {
      hangLanterns(scene, view, floor, room, [
        { name: 'jelly-parasol', at: 0.13, up: 0.03, height: 0.7, light: '255 240 224' },
        { name: 'jelly-parasol', at: 0.87, up: 0.03, height: 0.56, light: '224 240 255', style: 'filter:hue-rotate(215deg)' },
      ], 0.01);
      const size = clamp(room * 0.17, 24, 70);
      const ball = fixedBox('sea-ball', 0, 0, size, size);
      ball.innerHTML = seaArt('ball-beach');
      scene.append(ball);
      const spots = cast.map(({ path }) => path[Math.floor(path.length / 2)]!.x).sort((a, b) => a - b);
      const high = floor - Math.min(room * 0.72, cast[0]!.width * 1.75);
      const low = floor - Math.min(room * 0.5, cast[0]!.width * 1.15);
      const order = [0, 1, 2, 1, 0, 1, 2];
      const start = 2000;
      const span = 720 * (order.length - 1);
      const at = (x: number, y: number, turn: number, easing: string): Keyframe => ({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn}deg)`, easing });
      animate(
        ball,
        order.flatMap((place, index) => {
          const x = spots[place]!;
          const next = spots[order[index + 1] ?? place]!;
          return index < order.length - 1 ? [at(x, low, index * 150, 'ease-out'), at((x + next) / 2, high, index * 150 + 75, 'ease-in')] : [at(x, low, index * 150, 'linear')];
        }),
        start,
        span,
      );
      animate(ball, [{ opacity: 0 }, { opacity: 1, offset: 0.05 }, { opacity: 1, offset: 0.95 }, { opacity: 0 }], start - 200, span + 400);
    },
  }, random);
}
