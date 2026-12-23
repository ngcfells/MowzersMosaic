/**
 * Fall itself.
 *
 * - New puzzle: a cat pushes a heap of leaves over the board with a rake; or geese fly over, and the tiles go with them.
 * - Win: the harvest moon over a field; or a hedgehog family crosses under falling leaves. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catGrip, sitShoulder, type Spot } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { seaPile, standStill } from '../../ui/sea-art';
import {
  SITTING, WORDS_Y, crossingPlan, dressedCat, fall, march, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, stand, svg, swing,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { leaf, pumpkin } from './drawings';
import { driftFallSea } from './fall-sea';

export type LeafVariant = ShuffleVariant<'leaf-pile'>;
export type LeafPlan = ScenePlan<LeafVariant>;

/** The cat, its rake and the heap: 180 x 76. The geese: 170 x 90. */
const RAKE_ASPECT = 76 / 180;
const GEESE_ASPECT = 90 / 170;

export function planLeaves(stage: SceneStage, random: Random = Math.random, variant: LeafVariant = 'leaf-pile'): LeafPlan {
  if (variant === 'geese') {
    return crossingPlan(stage, random, variant, { aspect: GEESE_ASPECT, widest: 0.7, ms: 2500, every: 1900, order: 'sides' }, ({ enterAt, exitAt }) => [0.2, 0.5, 0.75].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'honk' })), 0.3);
  }
  return crossingPlan(stage, random, variant, { aspect: RAKE_ASPECT, widest: 0.8, ms: 2600, every: 1900 }, ({ enterAt, exitAt }) => [0.2, 0.42, 0.64].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'gust' })), 0.42);
}

/**
 * The rake in the sitting cat's own drawing (50 x 64). Its handle goes from over one hip, in front of the belly and well
 * under the chin, down to the ground ahead, where the head stands on its tines. A paw holds it at each of two places.
 */
const RAKE_WAY = [0.965, 0.262] as const;
const rakeAt = (far: number): Spot => [14 + RAKE_WAY[0] * far, 43 + RAKE_WAY[1] * far];
const RAKE_PAWS = [rakeAt(0), rakeAt(25)] as const;
/** The rake goes this far along its handle, to and fro. */
const RAKE_STROKE = 2.6;

const heapSpots: readonly [number, number, number, number][] = [[118, 60, 0, 20], [132, 50, 1, 60], [146, 58, 2, -30], [126, 40, 3, 100], [140, 36, 2, 10], [154, 46, 0, -70], [160, 62, 1, 40], [134, 62, 3, -10], [148, 28, 1, 150], [164, 52, 3, 80], [122, 50, 2, 200]];
/**
 * The cat sits up and rakes: both front paws are on the handle, and it has no front leg on the ground. Each arm is a
 * `rake-arm` that turns at its shoulder, and the rake with the paws on it is the `rake-tool`.
 */
function rakeSvg(paint: number): string {
  const heap = heapSpots.map(([x, y, kind, turn]) => `<g transform="translate(${x - 14} ${y - 14}) rotate(${turn} 14 14)"><svg width="28" height="28" overflow="visible">${leaf(kind)}</svg></g>`).join('');
  const coat = catCoat(paint);
  const [top, neck] = [rakeAt(-9.5), rakeAt(47.4)];
  const p = ([x, y]: Spot) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const elbows: readonly Spot[] = [[8.4, 39.6], [39.8, 42]];
  const arm = (index: number, only: 'limb' | 'paw') => catArm(coat, sitShoulder(index ? 1 : -1), RAKE_PAWS[index]!, { elbow: elbows[index], only });
  const limbs = [0, 1].map((index) => `<g class="rake-arm" style="transform-origin:${sitShoulder(index ? 1 : -1).join('px ')}px">${arm(index, 'limb')}</g>`).join('');
  // The head: a fan of tines from the end of the handle, and the wire that holds them.
  const head =
    `<g transform="translate(${p(neck)}) rotate(15.2)" fill="none" stroke="#5b5f68" stroke-linecap="round"><path d="M0 0 L13.6 -7.4 M0 0 L15.2 -2.8 M0 0 L15.4 2 M0 0 L13.6 6.2" stroke-width="2.2"/><path d="M8 -4.4 Q10 -0.4 8 3.6" stroke-width="1.5"/></g>`;
  const tool =
    `<g class="rake-tool">${arm(0, 'paw')}${arm(1, 'paw')}<path d="M${p(top)} L${p(neck)}" stroke="#3a2412" stroke-width="5" stroke-linecap="round"/><path d="M${p(top)} L${p(neck)}" stroke="#c89455" stroke-width="2.6" stroke-linecap="round"/>` +
    `${head}${[0, 1].map((index) => catGrip(coat, sitShoulder(index ? 1 : -1), RAKE_PAWS[index]!, { elbow: elbows[index] })).join('')}</g>`;
  return svg('0 0 180 76', `<svg x="30" y="12" width="50" height="64" overflow="visible">${dressedCat(paint, limbs + tool, 'happy', 'up', { front: 'none' })}</svg><g class="leaf-heap">${heap}</g>`);
}

/** The rake goes to and fro along its handle, and each arm turns at its shoulder to stay with its paw. */
function rake(box: Element, from: number, ms: number, times: number): void {
  const ends = [-RAKE_STROKE, RAKE_STROKE];
  const tool = box.querySelector('.rake-tool');
  if (tool) animate(tool, [0, 1, 0].map((end) => ({ transform: `translate(${(RAKE_WAY[0] * ends[end]!).toFixed(2)}px, ${(RAKE_WAY[1] * ends[end]!).toFixed(2)}px)` })), from, ms, 'ease-in-out', times);
  for (const [index, arm] of [...box.querySelectorAll('.rake-arm')].entries()) {
    const [shoulder, paw] = [sitShoulder(index ? 1 : -1), RAKE_PAWS[index]!];
    const lift = (far: number) => Math.atan2(paw[1] + RAKE_WAY[1] * far - shoulder[1], paw[0] + RAKE_WAY[0] * far - shoulder[0]);
    animate(arm, [0, 1, 0].map((end) => ({ rotate: `${(((lift(ends[end]!) - lift(0)) * 180) / Math.PI).toFixed(2)}deg` })), from, ms, 'ease-in-out', times);
  }
}

/** Five geese in a wedge. Their `goose-wing` groups beat. */
function geeseSvg(): string {
  const goose = (x: number, y: number) =>
    `<g transform="translate(${x} ${y})"><path class="goose-wing" d="M18 14 C14 2 6 -6 -4 -8 C0 2 6 12 16 17 Z" fill="#8c7a66" stroke="#2b2119" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 18 C10 10 24 11 32 15 C40 15 44 11 50 11 C54 10 57 12 57 14 L62 15.5 L56 17 C52 18 46 18 42 21 C34 27 14 26 2 18 Z" fill="#b7a58e" stroke="#2b2119" stroke-width="1.5" stroke-linejoin="round"/><path d="M42 20 C46 13 50 10.5 54 10.5 C57 11 57.5 13 57 14.5 C52 15 48 18 42 20 Z" fill="#26201b"/><path d="M52 14.5 C54 13 56 13.5 56.5 15.5 C55 17 53 16.5 52 14.5 Z" fill="#ffffff"/><path class="goose-wing" d="M22 16 C20 3 12 -4 2 -10 C3 2 8 13 18 20 Z" fill="#a08d77" stroke="#2b2119" stroke-width="1.5" stroke-linejoin="round"/></g>`;
  return svg('0 0 170 90', goose(104, 34) + goose(56, 14) + goose(56, 56) + goose(4, 0) + goose(4, 70));
}

export function playLeaves(layer: HTMLElement, plan: LeafPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const geese = plan.variant === 'geese';
  const taken = playHits(layer, stage, cells, plan.hits, geese ? 'follow' : 'knock');
  for (const pass of plan.passes) {
    const span = pass.exitAt - pass.enterAt;
    if (geese) {
      const flock = passBox(layer, pass, 'geese', geeseSvg());
      for (const [index, wing] of [...flock.querySelectorAll('.goose-wing')].entries()) animate(wing, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(-0.75)' }, { transform: 'scaleY(1)' }], pass.enterAt + (Math.floor(index / 2) * 70), 460, 'ease-in-out', Math.ceil(span / 460));
      continue;
    }
    const cat = passBox(layer, pass, 'raker', rakeSvg(plan.paint));
    // It rakes as it goes, and its hind paws walk.
    rake(cat, pass.enterAt, 640, Math.ceil(span / 640));
    march(cat, pass.enterAt, span, 320);
    const heap = cat.querySelector('.leaf-heap');
    if (heap) animate(heap, [{ transform: 'none' }, { transform: 'translateY(-4px) rotate(2deg)' }, { transform: 'none' }], pass.enterAt, 300, 'ease-in-out', Math.ceil(span / 300));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const HARVEST_MS = 7800;
export const HEDGEHOG_MS = 7800;
const GREETING = 'Happy fall!';

export interface HarvestPlan {
  moon: { x: number; y: number; size: number };
  field: number;
  pumpkins: { x: number; height: number }[];
  cat: { x: number; height: number };
}

export function planHarvest(view: Size, floor: number): HarvestPlan {
  const room = roomUnder(floor);
  const size = clamp(Math.min(room * 0.66, view.width * 0.56), 50, 330);
  const height = clamp(room * 0.17, 20, 80);
  const count = clamp(Math.round(view.width / (height * 2.1)), 3, 12);
  const cat = clamp(Math.min(room * 0.4, view.width * 0.24), 34, 150);
  return {
    moon: { x: view.width * 0.6, y: floor - room + size / 2, size },
    field: floor - room * 0.3,
    pumpkins: Array.from({ length: count }, (_, index) => ({ x: ((index + 0.5) / count) * view.width, height: height * (index % 3 === 1 ? 1.15 : index % 3 === 2 ? 0.8 : 1) })),
    cat: { x: view.width * 0.32, height: cat },
  };
}

export function playHarvest(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-harvest', HARVEST_MS, (scene, view, floor) => {
    const { moon, field, pumpkins, cat } = planHarvest(view, floor);
    const disc = fixedBox('harvest-moon', moon.x, moon.y, moon.size, moon.size);
    disc.innerHTML = svg('0 0 100 100', '<circle cx="50" cy="50" r="49" fill="#ffcf6e"/><g fill="#eeb04b" opacity="0.7"><circle cx="34" cy="36" r="9"/><circle cx="62" cy="28" r="6"/><circle cx="66" cy="60" r="12"/><circle cx="36" cy="68" r="7"/><circle cx="50" cy="48" r="4.5"/></g>');
    scene.append(disc);
    animate(disc, [{ transform: `translateY(${(field - moon.y + moon.size * 0.3).toFixed(1)}px)` }, { transform: 'none' }], 200, 3300, 'cubic-bezier(0.3, 0.6, 0.4, 1)');
    // Geese go over the moon.
    const wide = clamp(view.width * 0.2, 70, 200);
    const flock = fixedBox('harvest-geese', 0, moon.y - moon.size * 0.05, wide, wide * GEESE_ASPECT);
    flock.innerHTML = geeseSvg();
    scene.append(flock);
    animate(flock, [{ transform: `translateX(${-wide}px)` }, { transform: `translate(${(view.width + wide).toFixed(0)}px, ${(-moon.size * 0.16).toFixed(0)}px)` }], 2200, 5000);
    for (const [index, wing] of [...flock.querySelectorAll('.goose-wing')].entries()) animate(wing, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(-0.75)' }, { transform: 'scaleY(1)' }], Math.floor(index / 2) * 90, 560, 'ease-in-out', 14);
    const land = document.createElement('div');
    land.className = 'harvest-field';
    land.style.cssText = `left:-6%;right:-6%;top:${field.toFixed(1)}px;height:${((floor - field) * 2).toFixed(1)}px`;
    scene.append(land);
    for (const [index, { x, height }] of pumpkins.entries()) riseUp(stand(scene, 'harvest-pumpkin', x, floor, height * 1.2, height, pumpkin()), 300 + index * 90);
    const sitter = stand(scene, 'harvest-cat', cat.x, floor, cat.height * SITTING, cat.height, dressedCat(Math.floor(random() * CAT_FACES.length), SCARF));
    riseUp(sitter, 900);
    animate(sitter, [{ rotate: '0deg' }, { rotate: '4deg' }, { rotate: '0deg' }], 1900, 2100, 'ease-in-out', 3);
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 40), 9, 30), size: [12, 22], from: 900, to: 4300, ms: 3100, drift: 110 }, (index) => ({ className: 'fall-leaf', html: leaf(index) }));
    showWords(scene, WORDS_Y, GREETING, '', 2300, HARVEST_MS - 300, 'is-fall');
    return [{ at: 700, sound: 'gust' }, { at: 2700, sound: 'honk' }, { at: 3700, sound: 'honk' }, { at: 5000, sound: 'gust' }];
  });
}

/** A knitted scarf, over the sitting cat. */
export const SCARF = '<g stroke="#6b1f14" stroke-width="1.5" stroke-linejoin="round"><path d="M12.5 30.5 C18 35.5 32 35.5 37.5 30.5 L38.5 36.5 C31 41.5 19 41.5 11.5 36.5 Z" fill="#c8502e"/><path d="M30 37 L36 53 L29.5 55 L24.5 39 Z" fill="#c8502e"/></g><path d="M16 34.5 L17 39 M22 36 V40.5 M28 36 V40.5 M34 34.5 L33 39 M27 45 L33 43 M28.5 50 L34.5 48" stroke="#f3c46a" stroke-width="2" stroke-linecap="round"/>';

const HEDGEHOG = svg('0 0 80 50', '<g class="hog-leg"><path d="M26 40 V48 H31" fill="none" stroke="#3a2412" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g><g class="hog-leg"><path d="M52 40 V48 H57" fill="none" stroke="#3a2412" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M6 40 L2 32 L8 32 L4 22 L12 24 L10 13 L19 17 L20 6 L28 12 L33 2 L38 11 L46 4 L48 14 L56 11 L55 21 C60 26 60 34 56 42 H10 Z" fill="#6b4a30" stroke="#3a2412" stroke-width="2" stroke-linejoin="round"/><path d="M52 22 C62 20 70 26 76 34 C74 40 66 43 54 42 C48 38 47 28 52 22 Z" fill="#dcb98f" stroke="#3a2412" stroke-width="2" stroke-linejoin="round"/><circle cx="76.5" cy="34" r="3.2" fill="#22160c"/><circle cx="62.5" cy="30" r="2.2" fill="#22160c"/><path d="M66 38 C68 39 70 38.5 71 37.5" fill="none" stroke="#3a2412" stroke-width="1.5" stroke-linecap="round"/><circle cx="54" cy="25" r="4" fill="#c79b6c" stroke="#3a2412" stroke-width="1.6"/><path d="M16 30 L20 24 M26 32 L30 25 M36 31 L40 24 M22 38 L26 32 M34 39 L38 33 M44 36 L47 30" stroke="#a37a52" stroke-width="2" stroke-linecap="round"/>');

export interface HedgehogPlan {
  family: { behind: number; width: number }[];
  from: number;
  to: number;
  leaves: number;
}

export function planHedgehogs(view: Size, floor: number): HedgehogPlan {
  const room = roomUnder(floor);
  const width = clamp(Math.min(room * 0.95, view.width * 0.4), 60, 260);
  const small = width * 0.52;
  const family = [{ behind: 0, width }, ...[0, 1, 2].map((index) => ({ behind: width * 0.72 + index * small * 1.1, width: small * (1 - index * 0.06) }))];
  return { family, from: -width * 0.6, to: view.width + family.at(-1)!.behind + small, leaves: clamp(Math.round(view.width / 24), 16, 50) };
}

export function playHedgehogs(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-hedgehogs', HEDGEHOG_MS, (scene, view, floor) => {
    const plan = planHedgehogs(view, floor);
    const start = 700;
    const span = HEDGEHOG_MS - 300 - start;
    for (const [index, { behind, width }] of plan.family.entries()) {
      const hog = stand(scene, 'hedgehog', 0, floor, width, width * 0.625, `<div class="season-fill">${HEDGEHOG}</div>`);
      animate(hog, [{ transform: `translateX(${(plan.from - behind).toFixed(1)}px)` }, { transform: `translateX(${(plan.to - behind).toFixed(1)}px)` }], start, span);
      const step = index === 0 ? 460 : 300;
      animate(hog.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-4%) rotate(-2deg)' }, { transform: 'none' }], start + index * 60, step, 'ease-in-out', Math.ceil(span / step));
      swing(hog.querySelectorAll('.hog-leg'), start, span, step, 24);
    }
    // A bed of leaves along the sheet, and more coming down.
    const size = clamp(roomUnder(floor) * 0.16, 16, 40);
    const bed = Math.ceil(view.width / (size * 0.62));
    for (let index = 0; index < bed; index += 1) {
      const piece = stand(scene, 'fall-leaf', ((index + random() * 0.6) / bed) * view.width, floor + size * 0.3, size, size, leaf(index * 3 + (index % 4)));
      piece.style.rotate = `${(random() * 360).toFixed(0)}deg`;
    }
    fall(scene, floor, random, { count: plan.leaves, size: [14, 26], from: 200, to: 4300, ms: 3000, drift: 120 }, (index) => ({ className: 'fall-leaf', html: leaf(index) }));
    showWords(scene, WORDS_Y, GREETING, '', 1700, HEDGEHOG_MS - 300, 'is-fall');
    return [300, 1500, 2700, 3900, 5100].map((at, index): SoundCue => ({ at, sound: index % 2 === 0 ? 'gust' : 'scuttle' }));
  });
}

/** A knitted hat with a bobble, 60 x 52, for the sea folk. */
const BOBBLE_HAT = svg('0 0 60 52', '<g stroke="#6b1f14" stroke-width="2" stroke-linejoin="round"><path d="M9 38 C9 14 51 14 51 38 Z" fill="#e08a2c"/><path d="M6 34 H54 V44 H6 Z" fill="#c8502e"/><circle cx="30" cy="13" r="7" fill="#f3d9a4"/></g><path d="M15 29 L20 24 L25 29 L30 24 L35 29 L40 24 L45 29" fill="none" stroke="#fff0cf" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 36 V42 M21 36 V42 M29 36 V42 M37 36 V42 M45 36 V42" stroke="#8a2f18" stroke-width="2"/>');

export function playFallSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-fall',
    hat: BOBBLE_HAT,
    // Pumpkins of the sea, piled as they are at a door in fall, and weed in fall colors in place of the leaves.
    more: ({ scene, view, floor, room }) => {
      standStill(scene, view, floor, room, [
        seaPile([{ name: 'pumpkin-brain' }, { name: 'pumpkin-sponge', scale: 0.72 }, { name: 'pumpkin-urchin', scale: 0.58 }], 0.11, 0.5),
        seaPile([{ name: 'sea-pillar', scale: 0.75 }, { name: 'pumpkin-anemone', scale: 0.85 }], 0.37, 0.42),
        seaPile([{ name: 'sea-pillar', scale: 0.5 }, { name: 'pumpkin-sponge', scale: 0.8 }], 0.66, 0.36),
        seaPile([{ name: 'pumpkin-cups', scale: 1.05 }, { name: 'pumpkin-brain', scale: 0.62 }, { name: 'pumpkin-urchin', scale: 0.5 }], 0.9, 0.46),
      ]);
      driftFallSea(scene, view, floor, room, random);
    },
    sounds: [{ at: 1500, sound: 'gust' }, { at: 4000, sound: 'gust' }],
  }, random);
}
