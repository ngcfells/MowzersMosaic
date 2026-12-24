/**
 * The Dragon Boat Festival, the fifth day of the fifth month of the Chinese calendar: races, drums and rice parcels in bamboo leaves.
 *
 * - New puzzle: dragon boats race over the board; or a great drum is beaten and the tiles jump to it.
 * - Win: the finish of a race; or a steamer full of rice parcels. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catBentArm, catCoat, catGrip, elbowOf, heldFrames, sitShoulder, strokeSwings, type HeldArm, type Spot } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { rockGently, seaDrift, seaPile, seaThing, standStill } from '../../ui/sea-art';
import {
  SITTING, WORDS_Y, crossingPlan, dressedCat, fall, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type RaceVariant = ShuffleVariant<'dragon-boats'>;
export type RacePlan = ScenePlan<RaceVariant>;

const LINE = '#0f2b26';
const HULLS = [['#c8302c', '#ffc83a'], ['#1f8a5c', '#ffd75e'], ['#2a5fb0', '#ffc83a']] as const;
const BOAT_ASPECT = 84 / 220;

/*
 * The crew. A paddler is the sitting cat (50 x 64) made smaller; the boat's side hides it from the chest down, and only its
 * arms come over the side. Both front paws are on the paddle, so it has no front leg beside them: the paw of the arm across
 * the chest is on the grip at the top of the shaft, the other holds the shaft lower down. The paddle turns about a point
 * between the two, and the arms bend at the elbow to stay with it. All of it in the cat's own numbers.
 */
const CREW = 0.68;
const CREW_TOP = 21;
const GRIP: Spot = [38.5, 31.5];
const HOLD: Spot = [38.5, 48];
const TURN: Spot = [38.5, 36.5];
const TOP_ARM: HeldArm = { shoulder: sitShoulder(-1), elbow: elbowOf(sitShoulder(-1), GRIP, 12.6, 14.6, 1), paw: GRIP };
const LOW_ARM: HeldArm = { shoulder: sitShoulder(1), elbow: elbowOf(sitShoulder(1), HOLD, 9.6, 8.2, -1), paw: HOLD };
/** One stroke: pulled back through the water, lifted out, swung forward. */
const PADDLING = heldFrames(TURN, strokeSwings(26, 3.2), [TOP_ARM, LOW_ARM]);
/** The drummer's arms, each with its stick: the shoulder's side, the paw, and where the stick meets the skin. */
const STICKS: readonly [1 | -1, Spot, Spot][] = [[1, [41, 40.5], [47.6, 45.6]], [-1, [30.5, 43], [41.6, 46.4]]];

/** A paddler's body in its vest and headband, and, to go over the boat's side, its arms on the paddle (`boat-paddle`, `boat-arm-top`, `boat-arm-low`). */
function paddler(paint: number, hull: string, trim: string): { body: string; arms: string } {
  const coat = catCoat(paint);
  const vest = `<path d="M15 30.5 C11.4 36 9.4 43 9 51 H41 C40.6 43 38.6 36 35 30.5 C31 33.8 19 33.8 15 30.5 Z" fill="${trim}" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>`;
  const band = `<path d="M8.5 15.5 C17.5 9.5 32.5 9.5 41.5 15.5" fill="none" stroke="${hull}" stroke-width="5.2"/>`;
  const paws = (draw: typeof catArm) => draw(coat, TOP_ARM.elbow, GRIP, { only: 'paw' }) + draw(coat, LOW_ARM.elbow, HOLD, { only: 'paw' });
  return {
    body: dressedCat(paint, band, 'happy', 'up', { front: 'none', tail: false, under: vest }),
    arms:
      catBentArm(coat, TOP_ARM.shoulder, TOP_ARM.elbow, GRIP, 'boat-arm-top') +
      catBentArm(coat, LOW_ARM.shoulder, LOW_ARM.elbow, HOLD, 'boat-arm-low') +
      `<g class="boat-paddle" style="transform-origin:${TURN[0]}px ${TURN[1]}px">${paws(catArm)}` +
      '<path d="M38.5 30 V68" stroke="#6b431c" stroke-width="4.4" stroke-linecap="round"/><path d="M35.6 29.6 H41.4" stroke="#6b431c" stroke-width="4.4" stroke-linecap="round"/>' +
      `<path d="M35 63 H42 L43.4 87 H33.6 Z" fill="#c98d4a" stroke="#6b431c" stroke-width="2" stroke-linejoin="round"/>${paws(catGrip)}</g>`,
  };
}

/** The drummer at the stern: its body, and its arms with a stick in each paw (`boat-drum-arm`), to go over the drum. */
function drummer(paint: number): { body: string; arms: string } {
  const coat = catCoat(paint);
  const arms = STICKS.map(([side, paw, tip]) => {
    const shoulder = sitShoulder(side);
    const along = Math.hypot(tip[0] - paw[0], tip[1] - paw[1]);
    const end: Spot = [paw[0] - ((tip[0] - paw[0]) / along) * 4.4, paw[1] - ((tip[1] - paw[1]) / along) * 4.4];
    return (
      `<g class="boat-drum-arm" style="transform-origin:${shoulder[0]}px ${shoulder[1]}px">${catArm(coat, shoulder, paw)}` +
      `<path d="M${end[0].toFixed(1)} ${end[1].toFixed(1)} L${tip[0]} ${tip[1]}" stroke="#6b431c" stroke-width="2.6" stroke-linecap="round"/><circle cx="${tip[0]}" cy="${tip[1]}" r="2.3" fill="#d1303a" stroke="${LINE}" stroke-width="1"/>` +
      `${catGrip(coat, shoulder, paw)}</g>`
    );
  });
  return { body: dressedCat(paint, '', 'happy', 'up', { front: 'none' }), arms: arms.join('') };
}

/** Under the sea the crew are fish (owner, 2026-12-23: no ordinary cats there): which picture, and its width for a height of one. */
const FISH_CREW = [[2, 1.85], [5, 1.29], [6, 1.57], [4, 1.76], [3, 1.81], [1, 2.48]] as const;
const fishCrew = (look: number): string =>
  [34, 74, 114]
    .map((x, index) => {
      const [fish, wide] = FISH_CREW[(look * 3 + index) % FISH_CREW.length]!;
      return `<image href="sprites/fish-${fish}.webp" x="${x}" y="${(44 - 19 / wide).toFixed(1)}" width="38" height="${(38 / wide).toFixed(1)}"/>`;
    })
    .join('');

/** The drummer's seat: a wooden box from under its paws down behind the boat's side, so that nothing shows between the two. */
const DRUM_SEAT = `<path d="M22 46.5 H54 V60 H22 Z" fill="#b57a3f" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/><path d="M21 46 H55 V50 H21 Z" fill="#d9a566" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>`;

/**
 * A dragon boat to our right with a drummer and three paddlers, 220 x 84. `pull` makes the paddlers pull together and the
 * drummer beat the time.
 */
function boatSvg(paint: number, look = 0, underSea = false): string {
  const [hull, trim] = HULLS[look % 3]!;
  const seat = (x: number, inside: string) => `<svg x="${x - 4}" y="${CREW_TOP}" width="${50 * CREW}" height="${(64 * CREW).toFixed(2)}" viewBox="0 0 50 64" overflow="visible">${inside}</svg>`;
  const crew = [52, 82, 112].map((x, index) => ({ x, ...paddler(paint + index * 2, hull, trim) }));
  const drum = drummer(paint + 5);
  const stern = (inside: string) => `<svg x="24" y="14" width="28" height="36" viewBox="0 0 50 64" overflow="visible">${inside}</svg>`;
  const scales = Array.from({ length: 9 }, (_, index) => `<path d="M${32 + index * 15} 60 a7.5 7 0 0 0 15 0" fill="none" stroke="${trim}" stroke-width="2.2"/>`).join('');
  return svg(
    '0 0 220 84',
    (underSea ? fishCrew(look) : `${crew.map(({ x, body }) => seat(x, body)).join('')}${DRUM_SEAT}${stern(drum.body)}<path d="M44 40 H56 V54 H44 Z" fill="#c8302c" stroke="${LINE}" stroke-width="1.6"/><ellipse cx="50" cy="40" rx="6" ry="2.6" fill="#fff3d6" stroke="${LINE}" stroke-width="1.4"/>${stern(drum.arms)}`) +
      `<path d="M4 42 C10 56 18 54 30 54 H164 C176 54 178 46 180 38 L196 46 C194 64 182 74 164 74 H40 C20 74 8 62 4 42 Z" fill="${hull}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>${scales}<path d="M4 42 C-2 34 0 22 8 18 C8 26 14 28 12 36 C18 32 20 40 16 46 Z" fill="${trim}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>` +
      // The dragon's head at the bow.
      `<path d="M178 44 C174 26 182 14 196 14 C206 14 212 20 218 22 C220 27 216 31 210 31 C214 34 210 40 202 38 C198 42 196 48 196 52 Z" fill="${hull}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/><path d="M186 16 C180 10 180 4 184 0 C186 6 192 8 194 13 Z M176 26 C168 24 166 18 168 12 C172 18 178 18 181 21 Z M176 36 C168 36 164 32 164 26 C170 30 174 28 178 30 Z" fill="${trim}" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/><path d="M202 38 C205 36 208 33 210 31 L218 30" fill="none" stroke="#fff6e6" stroke-width="2"/><circle cx="199" cy="22" r="4.4" fill="#ffffff" stroke="${LINE}" stroke-width="1.6"/><circle cx="200.5" cy="22" r="2" fill="${LINE}"/>` +
      (underSea ? '' : crew.map(({ x, arms }) => seat(x, arms)).join('')),
  );
}

const DRUM = svg('0 0 80 80', `<path d="M8 26 C4 40 4 50 10 64 C24 76 56 76 70 64 C76 50 76 40 72 26 Z" fill="#c8302c" stroke="${LINE}" stroke-width="2.6"/><ellipse cx="40" cy="26" rx="32" ry="12" fill="#fff3d6" stroke="${LINE}" stroke-width="2.6"/><ellipse cx="40" cy="26" rx="14" ry="5" fill="none" stroke="#c8302c" stroke-width="2"/><g fill="#ffc83a" stroke="${LINE}" stroke-width="0.8">${[12, 21, 31, 40, 49, 59, 68].map((x) => `<circle cx="${x}" cy="${38 + Math.sin(((x - 12) / 56) * Math.PI) * 6}" r="2.4"/>`).join('')}</g><g class="drum-stick"><path d="M58 -6 L44 20" stroke="#6b431c" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="22" r="4.6" fill="#d1303a" stroke="${LINE}" stroke-width="1.4"/></g><g class="drum-stick"><path d="M20 -4 L34 20" stroke="#6b431c" stroke-width="4" stroke-linecap="round"/><circle cx="35" cy="22" r="4.6" fill="#d1303a" stroke="${LINE}" stroke-width="1.4"/></g>`);

export function planRace(stage: SceneStage, random: Random = Math.random, variant: RaceVariant = 'race'): RacePlan {
  if (variant === 'drums') return spotPlan(stage, random, variant, { count: 11, per: 6, reach: 2.7, wait: 380 }, 'drum-low');
  // A drum beat and the splash of the paddles by turns: five sounds, the first a drum.
  return crossingPlan(stage, random, variant, { aspect: BOAT_ASPECT, widest: 0.8, ms: 2300, every: 1900 }, ({ enterAt, exitAt }) => [0, 0.5, 1, 1.5, 2].map((beat, index): SoundCue => ({ at: lerp(enterAt, exitAt, RACE_FIRST + beat * RACE_BEAT), sound: index % 2 === 0 ? 'drum-low' : 'oar' })), 0.48);
}

/** In the race the first drum beat comes at this share of a boat's way over the board, and the next ones this far apart. */
const RACE_FIRST = 0.12;
const RACE_BEAT = 0.3;

/**
 * The crew at work from `from`, the first drum beat, for `times` strokes of `beat` each. Every stroke begins on a beat:
 * the drummer's near stick comes down and all the paddles catch the water together. Until then they are held ready.
 */
function pull(box: Element, from: number, beat: number, times: number): void {
  const run = (selector: string, frames: Keyframe[]) => {
    for (const each of box.querySelectorAll(selector)) animate(each, frames, from, beat, 'linear', times);
  };
  run('.boat-paddle', PADDLING.thing);
  for (const [index, arm] of ['.boat-arm-top', '.boat-arm-low'].entries()) {
    run(arm, PADDLING.arms[index]!.upper);
    run(`${arm} > .pet-forearm`, PADDLING.arms[index]!.fore);
  }
  const sticks = [...box.querySelectorAll('.boat-drum-arm')];
  // The near stick on the beat, the other half way to the next.
  if (sticks[0]) animate(sticks[0], [{ rotate: '0deg', easing: 'ease-out' }, { rotate: '-20deg', offset: 0.35 }, { rotate: '-20deg', offset: 0.72, easing: 'ease-in' }, { rotate: '0deg' }], from, beat, 'linear', times);
  if (sticks[1]) animate(sticks[1], [{ rotate: '-16deg' }, { rotate: '-16deg', offset: 0.24, easing: 'ease-in' }, { rotate: '0deg', offset: 0.5, easing: 'ease-out' }, { rotate: '-16deg', offset: 0.84 }, { rotate: '-16deg' }], from, beat, 'linear', times);
}

export function playRace(layer: HTMLElement, plan: RacePlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'drums' ? 'toss' : 'knock');
  const size = stage.tiles[0]?.size ?? 30;
  for (const { x, y, at } of plan.spots) {
    const wide = size * 2.5;
    const drum = spotBox(layer, 'race-drum', x, y, wide, wide, DRUM, at, 1250);
    for (const [index, stick] of [...drum.querySelectorAll('.drum-stick')].entries()) animate(stick, [{ transform: 'translateY(-14px)' }, { transform: 'none' }, { transform: 'translateY(-14px)' }], at + 180 + index * 130, 260, 'ease-in', 3);
    const ring = fixedBox('season-spot race-ring', x, y, wide * 1.1, wide * 1.1);
    layer.append(ring);
    animate(ring, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 0.8, offset: 0.2 }, { opacity: 0, transform: 'scale(1.9)' }], at + 330, 640, 'ease-out');
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'dragon-boat', boatSvg(plan.paint + turn, turn), 5, 0.02);
    pull(box, lerp(pass.enterAt, pass.exitAt, RACE_FIRST), span * RACE_BEAT, Math.ceil((1 - RACE_FIRST) / RACE_BEAT));
    // Spray at the bow.
    for (let index = 0; index < 16; index += 1) {
      const share = lerp(0.05, 0.85, index / 15);
      const wide = pass.height * (0.1 + (index % 3) * 0.035);
      const bead = fixedBox('season-spot race-drop', lerp(pass.from, pass.to, share) + pass.way * pass.width * 0.4, pass.floor - pass.height * 0.12, wide, wide);
      layer.append(bead);
      animate(bead, [{ opacity: 0, transform: 'none' }, { opacity: 0.95, transform: `translate(${(-pass.way * wide * 2).toFixed(1)}px, ${(-wide * 3.4).toFixed(1)}px)`, offset: 0.45 }, { opacity: 0, transform: `translate(${(-pass.way * wide * 4).toFixed(1)}px, ${wide.toFixed(1)}px)` }], pass.enterAt + share * span, 560, 'ease-out');
    }
  }
  return taken;
}

/* ---------- The wins ---------- */

export const FINISH_MS = 7800;
/** The drum of the finish: its first beat, and the time from beat to beat. */
const FINISH_FIRST = 600;
const FINISH_BEAT = 470;
export const PARCELS_MS = 7800;
const GREETING = 'Happy Dragon Boat Festival!';

export interface FinishPlan {
  boats: { y: number; width: number; from: number; to: number; at: number; ms: number }[];
  water: number;
  post: { x: number; height: number };
}

export function planFinish(view: Size, floor: number): FinishPlan {
  const room = roomUnder(floor);
  const water = room * 0.62;
  const width = clamp(Math.min(view.width * 0.62, room * 1.15), 90, 460);
  const tall = width * BOAT_ASPECT;
  const post = { x: view.width * 0.78, height: Math.min(room * 0.92, water + tall * 0.9) };
  return {
    water,
    post,
    boats: [0, 1, 2].map((index) => {
      const wide = width * [0.72, 0.86, 1][index]!;
      // The nearest wins.
      return { y: floor - lerp(water - tall * 0.3, tall * 0.06, index / 2), width: wide, from: -wide, to: view.width + wide, at: 500 + (2 - index) * 260, ms: 6200 };
    }),
  };
}

export function playFinish(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-dragon-race', FINISH_MS, (scene, view, floor) => {
    const { boats, water, post } = planFinish(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const river = document.createElement('div');
    river.className = 'race-water';
    river.style.height = `${water.toFixed(1)}px`;
    scene.append(river);
    const wide = post.height * 0.34;
    const flag = stand(scene, 'race-post', post.x, floor, wide, post.height, `<svg viewBox="0 0 34 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M4 0 V100" stroke="${LINE}" stroke-width="3"/><path d="M5 2 H33 V24 H5 Z" fill="#ffffff" stroke="${LINE}" stroke-width="1"/>${Array.from({ length: 12 }, (_, index) => `<path d="M${5 + (index % 4) * 7} ${2 + Math.floor(index / 4) * 7.33} h7 v7.33 h-7 Z" fill="${(index + Math.floor(index / 4)) % 2 ? '#1a1a22' : '#ffffff'}"/>`).join('')}</svg>`);
    animate(flag, [{ transform: 'translateY(104%)' }, { transform: 'none' }], 150, 600, 'ease-out');
    for (const [index, { y, width, from, to, at, ms }] of boats.entries()) {
      const tall = width * BOAT_ASPECT;
      const boat = fixedBox('season-prop race-boat', 0, y - tall / 2, width, tall);
      boat.innerHTML = boatSvg(paint + index * 2, index);
      scene.append(boat);
      // They come on, hang in the middle for the look of it, and shoot over the line.
      animate(boat, [{ transform: `translateX(${from.toFixed(0)}px)`, easing: 'ease-out' }, { transform: `translateX(${lerp(from, to, 0.42 + index * 0.05).toFixed(0)}px)`, offset: 0.45, easing: 'ease-in-out' }, { transform: `translateX(${lerp(from, to, 0.56 + index * 0.06).toFixed(0)}px)`, offset: 0.72, easing: 'ease-in' }, { transform: `translateX(${to.toFixed(0)}px)` }], at, ms);
      animate(boat.firstElementChild!, [{ rotate: '-1.2deg' }, { rotate: '1.2deg' }, { rotate: '-1.2deg' }], at, 900 + index * 80, 'ease-in-out', 8);
      // One drum for all three boats, and a stroke to every beat of it.
      pull(boat, FINISH_FIRST, FINISH_BEAT, Math.ceil((at + ms - FINISH_FIRST) / FINISH_BEAT));
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 18), 18, 60), size: [5, 9], from: 3800, to: 5500, ms: 2000 }, (index) => ({ className: 'race-paper', color: ['#c8302c', '#ffc83a', '#1f8a5c', '#ffffff'][index % 4]! }));
    showWords(scene, WORDS_Y, GREETING, '', 2100, FINISH_MS - 300, 'is-dragon-boat');
    return Array.from({ length: 13 }, (_, beat): SoundCue => ({ at: FINISH_FIRST + beat * FINISH_BEAT, sound: beat % 4 === 3 ? 'splash' : 'drum-low' }));
  });
}

/** A rice parcel in bamboo leaves tied with thread, 60 x 56. */
export const PARCEL = svg('0 0 60 56', `<path d="M30 3 C36 8 56 40 57 49 C50 55 10 55 3 49 C4 40 24 8 30 3 Z" fill="#4f8f3f" stroke="#1f4a1c" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 4 C24 20 22 40 26 53 M30 4 C40 20 46 40 48 52 M30 4 C18 22 10 40 8 51" fill="none" stroke="#7fb85e" stroke-width="2"/><path d="M12 36 C24 42 38 42 49 36 M17 27 C26 32 36 32 44 27" fill="none" stroke="#c8302c" stroke-width="2.6"/><path d="M30 40 C24 46 20 50 22 55 M30 40 C36 46 40 50 38 55" fill="none" stroke="#c8302c" stroke-width="2"/>`);

export interface ParcelsPlan {
  steamer: { x: number; width: number; height: number };
  parcels: { x: number; y: number; size: number; at: number }[];
  cats: { x: number; height: number }[];
}

export function planParcels(view: Size, floor: number): ParcelsPlan {
  const room = roomUnder(floor);
  const width = clamp(Math.min(view.width * 0.5, room * 1.15), 100, 420);
  const height = width * 0.3;
  const size = Math.min(width * 0.27, (room - height) / 2.3);
  const step = size * 0.95;
  const parcels = [[-1.5, 0], [1.5, 0], [-0.5, 0], [0.5, 0], [-1, 1], [1, 1], [0, 1], [-0.5, 2], [0.5, 2]].filter(([, row]) => row! < 2 || room > height + size * 2.5).map(([column, row], index) => ({ x: view.width / 2 + column! * step * 0.86, y: floor - height * 0.8 - row! * size * 0.68, size, at: 1100 + index * 260 }));
  const cat = clamp(Math.min(room * 0.56, view.width * 0.24), 34, 170);
  const beside = width / 2 + cat * SITTING * 0.5;
  return { steamer: { x: view.width / 2, width, height }, parcels, cats: [-1, 1].map((side) => ({ x: view.width / 2 + side * Math.min(beside, view.width / 2 - cat * SITTING * 0.5), height: cat })) };
}

const STEAMER = svg('0 0 200 60', `<path d="M6 12 H194 V52 C194 58 6 58 6 52 Z" fill="#d9a85a" stroke="#6b431c" stroke-width="2.6"/><path d="M6 24 H194 M6 40 H194" stroke="#a87a34" stroke-width="3"/>${Array.from({ length: 13 }, (_, index) => `<path d="M${14 + index * 14.4} 13 V55" stroke="#b98a42" stroke-width="1.6"/>`).join('')}<ellipse cx="100" cy="12" rx="94" ry="8" fill="#f0cf8f" stroke="#6b431c" stroke-width="2.6"/>`);

export function playParcels(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-dragon-kitchen', PARCELS_MS, (scene, view, floor) => {
    const { steamer, parcels, cats } = planParcels(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const sounds: SoundCue[] = [{ at: 500, sound: 'thud' }];
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'parcel-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index * 3, '')}</div>`);
      riseUp(cat, 350 + index * 200);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-7%)' }, { transform: 'none' }], 3900 + index * 230, 480, 'ease-in-out', 5);
    }
    riseUp(stand(scene, 'steamer', steamer.x, floor, steamer.width, steamer.height, STEAMER), 200, 650);
    for (const { x, y, size, at } of parcels) {
      const parcel = stand(scene, 'rice-parcel', x, y, size, size * (56 / 60), PARCEL);
      animate(parcel, [{ opacity: 0, transform: `translateY(${(-size * 1.6).toFixed(0)}px) rotate(-20deg)` }, { opacity: 1, offset: 0.3 }, { transform: 'scale(1.08, 0.9)', offset: 0.78 }, { opacity: 1, transform: 'none' }], at, 520, 'ease-in');
      sounds.push({ at: at + 400, sound: 'tok' });
    }
    // Steam.
    for (let index = 0; index < 9; index += 1) {
      const wide = steamer.width * (0.14 + (index % 3) * 0.04);
      const puff = fixedBox('season-prop parcel-steam', steamer.x + (index / 8 - 0.5) * steamer.width * 0.8, floor - steamer.height, wide, wide);
      scene.append(puff);
      animate(puff, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 0.5, offset: 0.3 }, { opacity: 0, transform: `translate(${((index % 3) - 1) * 14}px, ${(-steamer.height * 2.6).toFixed(0)}px) scale(1.7)` }], 900 + index * 420, 2300, 'ease-out');
    }
    showWords(scene, WORDS_Y, GREETING, '', 2300, PARCELS_MS - 300, 'is-dragon-boat');
    return sounds.sort((a, b) => a.at - b.at);
  });
}

export function playDragonSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-dragon-boat',
    sounds: [1500, 1900, 2300, 2700, 3100, 3500].map((at) => ({ at, sound: 'drum-low' as const })),
    // The drums are the sea folk's own: red barrels with a skin and gold studs, each on a stone. The rice parcels of the
    // sea are three-cornered shells wrapped in weed and tied; two lie on stones, and more sink slowly.
    // The boats race by over their heads, with fish aboard.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [{ name: 'shell-parcel' }], { count: 9, size: [0.05, 0.075], band: [0.25, 0.62], sink: [0.05, 0.18], turn: 26 });
      const stands = standStill(scene, view, floor, room, [
        seaThing('drum-barrel', 0.12, 0.32),
        seaPile([{ name: 'sea-pillar', scale: 0.5 }, { name: 'shell-parcel' }], 0.36, 0.4),
        seaPile([{ name: 'sea-pillar', scale: 0.4 }, { name: 'shell-parcel', scale: 0.9 }], 0.64, 0.34),
        seaThing('drum-barrel', 0.9, 0.27),
      ]);
      rockGently(stands[0]!, 1, 3000);
      rockGently(stands[3]!, 1, 3300);
      const wide = clamp(view.width * 0.36, 90, 300);
      for (const index of [0, 1]) {
        const boat = fixedBox('season-prop race-boat', 0, floor - room + wide * 0.2 + index * wide * 0.12, wide, wide * BOAT_ASPECT);
        boat.innerHTML = boatSvg(0, index, true);
        scene.append(boat);
        animate(boat, [{ transform: `translateX(${-wide}px)` }, { transform: `translateX(${(view.width + wide).toFixed(0)}px)` }], 900 + index * 900, 4300);
      }
    },
  }, random);
}
