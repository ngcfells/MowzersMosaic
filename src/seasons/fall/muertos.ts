/**
 * Día de los Muertos, November 1 and 2: families remember those who died, and welcome them home. It is no Halloween: nothing
 * here is scary, nothing is knocked over, and no cat goes near the ofrenda.
 *
 * - New puzzle: marigolds open over the board and their petals lift the tiles away; or monarch butterflies, that come home to
 *   Mexico at this time of the year, carry them off.
 * - Win: an ofrenda, its candles lit row by row; or a path of petals with candles, for the way home. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES } from '../../ui/pets';
import { animate, fixedBox, lightFlame, type SceneStage } from '../../ui/scenes';
import { artWide, glide, glowSlowly, glowingGrowth, seaArt, seaGlow, type Glider } from '../../ui/sea-art';
import {
  GOING_MS, PLAN_MS, SEA_MS, SITTING, dressedCat, openScene, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { marigold } from './drawings';

export type MarigoldVariant = ShuffleVariant<'marigolds'>;
export type MarigoldPlan = ScenePlan<MarigoldVariant>;

export function planMarigolds(stage: SceneStage, random: Random = Math.random, variant: MarigoldVariant = 'marigolds'): MarigoldPlan {
  return variant === 'monarchs'
    ? spotPlan(stage, random, variant, { count: 20, per: 3, reach: 2.1, wait: 500, last: PLAN_MS - GOING_MS }, 'pluck')
    : spotPlan(stage, random, variant, { count: 14, per: 5, reach: 2.6, wait: 420 }, 'pluck');
}

/** A monarch from above, 60 x 50. Its `monarch-wing` groups fold. */
export const MONARCH = svg(
  '0 0 60 50',
  '<g class="monarch-wing" style="transform-origin:29px 25px"><path d="M28 22 C22 6 8 0 2 6 C0 14 8 24 27 26 Z M27 27 C14 26 6 32 8 40 C12 48 24 44 28 30 Z" fill="#f08a24" stroke="#1f140c" stroke-width="2.6" stroke-linejoin="round"/><path d="M27 24 L6 9 M27 25 L10 20 M27 28 L13 39" stroke="#1f140c" stroke-width="1.7"/><path d="M4 8 h0.1 M8 5 h0.1 M12 41 h0.1 M17 43 h0.1" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/></g>' +
    '<g class="monarch-wing" style="transform-origin:31px 25px"><path d="M32 22 C38 6 52 0 58 6 C60 14 52 24 33 26 Z M33 27 C46 26 54 32 52 40 C48 48 36 44 32 30 Z" fill="#f08a24" stroke="#1f140c" stroke-width="2.6" stroke-linejoin="round"/><path d="M33 24 L54 9 M33 25 L50 20 M33 28 L47 39" stroke="#1f140c" stroke-width="1.7"/><path d="M56 8 h0.1 M52 5 h0.1 M48 41 h0.1 M43 43 h0.1" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/></g>' +
    '<path d="M30 14 C32 18 32 32 30 40 C28 32 28 18 30 14 Z" fill="#1f140c"/><path d="M29.5 15 C28 9 26 7 24 6 M30.5 15 C32 9 34 7 36 6" fill="none" stroke="#1f140c" stroke-width="1.2" stroke-linecap="round"/>',
);

export function flutter(butterfly: Element, ms: number, beat = 300): void {
  for (const wing of butterfly.querySelectorAll('.monarch-wing')) animate(wing, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.35)' }, { transform: 'scaleX(1)' }], 0, beat, 'ease-in-out', Math.ceil(ms / beat));
}

export function playMarigolds(layer: HTMLElement, plan: MarigoldPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'lift');
  const tile = stage.tiles[0]?.size ?? 30;
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    if (plan.variant === 'monarchs') {
      const size = tile * 1.7;
      const butterfly = fixedBox('season-spot monarch', 0, 0, size, size * (50 / 60));
      butterfly.innerHTML = MONARCH;
      layer.append(butterfly);
      const side = index % 2 === 0 ? 1 : -1;
      // It comes in from the side, rests a moment and goes up with the tiles.
      const path = [[-side * 5, 2.5, -side * 30], [-side * 2, -0.6, -side * 20], [0, 0, 0], [0, 0, side * 8], [side * 1.2, -2.6, side * 24], [side * 0.3, -5.4, 0]] as const;
      animate(butterfly, path.map(([dx, dy, turn], step) => ({ transform: `translate(${(x + dx * tile).toFixed(1)}px, ${(y + dy * tile).toFixed(1)}px) rotate(${turn}deg)`, offset: [0, 0.22, 0.38, 0.5, 0.75, 1][step]!, easing: 'ease-in-out' })), at - 350, 2200);
      animate(butterfly, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], at - 350, 2200);
      flutter(butterfly, PLAN_MS, 280 + (index % 4) * 35);
      continue;
    }
    const size = tile * 2.5;
    const flower = spotBox(layer, 'marigold-bloom', x, y, size, size, marigold(index % 3 !== 2), at, 1500);
    animate(flower, [{ rotate: '-40deg' }, { rotate: '15deg' }], at, 1500, 'ease-out');
    for (let petal = 0; petal < 7; petal += 1) {
      const piece = fixedBox('season-spot season-petal marigold-petal', x, y, tile * 0.3, tile * 0.22);
      layer.append(piece);
      const turn = (petal / 7) * Math.PI * 2 + index;
      animate(piece, [{ opacity: 0, transform: 'none' }, { opacity: 1, offset: 0.1 }, { opacity: 0, transform: `translate(${(Math.cos(turn) * tile * 1.9).toFixed(1)}px, ${(Math.sin(turn) * tile * 1.2 - tile * 2.2).toFixed(1)}px) rotate(${petal * 80}deg)` }], at + 420, 1300, 'ease-out');
    }
  }
  return taken;
}

/* ---------- The wins ---------- */

export const OFRENDA_MS = 8200;
export const FIRST_CANDLE = 1500;
export const PATH_MS = 7800;

export interface OfrendaPlan {
  /** Three steps, the lowest first: how wide, and their top. */
  steps: { width: number; top: number; height: number }[];
  banner: { y: number; height: number; count: number };
  candles: { x: number; y: number; height: number; at: number }[];
  flowers: { x: number; y: number; size: number }[];
  frame: { x: number; y: number; width: number };
}

export function planOfrenda(view: Size, floor: number): OfrendaPlan {
  const room = roomUnder(floor);
  const top = floor - room;
  const banner = { y: top, height: clamp(room * 0.17, 20, 76), count: clamp(Math.round(view.width / 74), 5, 19) };
  const tall = Math.min(room * 0.8, view.width * 0.95, 380);
  const width = Math.min(view.width * 0.94, tall * 1.7);
  const step = tall * 0.21;
  const steps = [0, 1, 2].map((index) => ({ width: width * (1 - index * 0.25), top: floor - step * (index + 1), height: step }));
  const candle = tall * 0.17;
  const candles: OfrendaPlan['candles'] = [];
  const flowers: OfrendaPlan['flowers'] = [];
  for (const [index, { width: wide, top: y }] of steps.entries()) {
    // From the ends in, and clear of what the next step up needs.
    const inner = index === 2 ? wide * 0.32 : (steps[index + 1]!.width / 2);
    const spots = index === 2 ? [0.44] : [0.46, 0.395];
    for (const share of spots) for (const side of [-1, 1]) candles.push({ x: view.width / 2 + side * Math.max(wide * share, inner * 0.9), y, height: candle, at: 0 });
    const count = [7, 5, 0][index]!;
    for (let flower = 0; flower < count; flower += 1) flowers.push({ x: view.width / 2 + (flower - (count - 1) / 2) * ((wide * 0.86) / count), y: y + step * 0.5, size: step * 0.62 });
  }
  for (const [index, each] of candles.entries()) each.at = FIRST_CANDLE + index * 300;
  return { steps, banner, candles, flowers, frame: { x: view.width / 2, y: steps[2]!.top, width: tall * 0.24 } };
}

const PAPERS = ['#e0457b', '#2fa6b5', '#f2b01e', '#7a4fb0', '#e8622a'] as const;
/** One sheet of cut paper, 60 x 56: flowers and a scalloped edge, cut out so that what is behind shows. */
export const cutPaper = (color: string): string =>
  svg('0 0 60 56', `<path fill-rule="evenodd" d="M1 0 H59 V46 q-4.8 9 -9.6 0 q-4.8 9 -9.6 0 q-4.8 9 -9.8 0 q-4.8 9 -9.6 0 q-4.8 9 -9.6 0 q-4.8 9 -9.8 0 Z M30 13 C25 6 18 12 23 19 C16 19 16 29 23 28 C21 36 29 37 30 30 C31 37 39 36 37 28 C44 29 44 19 37 19 C42 12 35 6 30 13 Z M30 18.5 A4 4 0 1 0 30.1 18.5 Z M8 9 L13 14 L8 19 L3.5 14 Z M52 9 L56.5 14 L52 19 L47 14 Z M8 27 L13 32 L8 37 L3.5 32 Z M52 27 L56.5 32 L52 37 L47 32 Z" fill="${color}"/>`);

function bannerInto(scene: HTMLElement, view: Size, y: number, height: number, count: number): void {
  const wide = view.width / count;
  const cord = fixedBox('muertos-cord', view.width / 2, y + 1, view.width, 2);
  scene.append(cord);
  for (let index = 0; index < count; index += 1) {
    const sheet = fixedBox('cut-paper', wide * (index + 0.5), y + height / 2, Math.min(wide * 0.94, height * 1.25), height);
    sheet.innerHTML = cutPaper(PAPERS[index % PAPERS.length]!);
    scene.append(sheet);
    animate(sheet, [{ opacity: 0, transform: 'translateY(-60%)' }, { opacity: 1, transform: 'none' }], 150 + index * 50, 500, 'ease-out');
    animate(sheet, [{ rotate: '-2.500deg' }, { rotate: '2.500deg' }, { rotate: '-2.500deg' }], index * 90, 1900 + (index % 3) * 200, 'ease-in-out', 5);
  }
}

/** A tall candle in a glass, 24 x 60, without its flame. */
const CANDLE = svg('0 0 24 60', '<path d="M4 14 H20 V58 H4 Z" fill="#fff6e6" stroke="#6b4a2a" stroke-width="1.8"/><path d="M4 26 H20 V46 H4 Z" fill="#e0457b"/><path d="M12 29 L14 34 L19 35 L15 38.5 L16.5 43.5 L12 40.5 L7.5 43.5 L9 38.5 L5 35 L10 34 Z" fill="#ffd75e"/><path d="M12 14 V9" stroke="#3a2412" stroke-width="1.8" stroke-linecap="round"/>');
/** Whom they remember: in this house a cat, by its paw print. 60 x 76. */
const FRAME = svg('0 0 60 76', '<path d="M2 2 H58 V74 H2 Z" fill="#b9822c" stroke="#5b3a10" stroke-width="2.6"/><path d="M10 10 H50 V66 H10 Z" fill="#f7ecd6" stroke="#5b3a10" stroke-width="1.8"/><g fill="#6b4a2a"><path d="M20 46 C20 36 40 36 40 46 C40 54 34 52 30 52 C26 52 20 54 20 46 Z"/><ellipse cx="18" cy="34" rx="3.8" ry="5"/><ellipse cx="26" cy="27" rx="4" ry="5.5"/><ellipse cx="34" cy="27" rx="4" ry="5.5"/><ellipse cx="42" cy="34" rx="3.8" ry="5"/></g><g fill="#b9822c" stroke="#5b3a10" stroke-width="1"><circle cx="6" cy="6" r="3"/><circle cx="54" cy="6" r="3"/><circle cx="6" cy="70" r="3"/><circle cx="54" cy="70" r="3"/></g>');
/** The bread of the day and a cup of water, for those who come from far: 70 x 36 and 26 x 34. */
const BREAD = svg('0 0 70 36', '<g stroke="#7c4a14" stroke-width="2" stroke-linejoin="round"><path d="M3 34 C2 14 20 6 35 6 C50 6 68 14 67 34 Z" fill="#dc9a45"/><path d="M12 26 C20 22 26 14 33 9 L38 9 C44 14 50 22 58 26 L55 31 C46 27 40 21 35.5 16 C31 21 24 27 15 31 Z" fill="#edbb6e"/><circle cx="35.5" cy="7" r="5" fill="#edbb6e"/></g><path d="M14 20 h0.1 M22 14 h0.1 M48 14 h0.1 M57 20 h0.1 M30 26 h0.1 M42 27 h0.1" stroke="#fff6e6" stroke-width="2.4" stroke-linecap="round"/>');
const WATER = svg('0 0 26 34', '<path d="M3 3 H23 L20 32 H6 Z" fill="#dff1f7" stroke="#4d7f92" stroke-width="1.8" stroke-linejoin="round"/><path d="M4.2 12 H21.8 L20 32 H6 Z" fill="#8fcbe0"/>');

function candleInto(scene: HTMLElement, x: number, foot: number, height: number, at: number, until: number, index: number): void {
  const wide = height * 0.4;
  const glow = fixedBox('season-glow', x, foot - height * 0.9, height * 2.6, height * 2.6);
  scene.append(glow);
  animate(glow, [{ opacity: 0 }, { opacity: 0.75 }], at, 700);
  stand(scene, 'muertos-candle', x, foot, wide, height, CANDLE);
  const tall = height * 0.42;
  const flame = fixedBox('season-flame', x, foot - height * 0.84 - tall / 2, tall * 0.59, tall);
  scene.append(flame);
  lightFlame(flame, at, until, index);
}

export function playOfrenda(ctx: CelebrationContext): void {
  openScene(ctx, 'is-muertos', OFRENDA_MS, (scene, view, floor) => {
    const plan = planOfrenda(view, floor);
    bannerInto(scene, view, plan.banner.y, plan.banner.height, plan.banner.count);
    for (const [index, { width, top, height }] of [...plan.steps].reverse().entries()) {
      const step = fixedBox('ofrenda-step', view.width / 2, top + height / 2 + 1, width, height + 2);
      step.style.setProperty('--cloth', ['#7a4fb0', '#2fa6b5', '#e0457b'][index]!);
      scene.append(step);
    }
    for (const { x, y, size } of plan.flowers) {
      const flower = fixedBox('season-prop ofrenda-flower', x, y, size, size);
      flower.innerHTML = marigold(Math.round(x) % 2 === 0);
      scene.append(flower);
    }
    const { frame, steps } = plan;
    stand(scene, 'ofrenda-frame', frame.x, frame.y, frame.width, frame.width * (76 / 60), FRAME);
    const offer = steps[1]!;
    const bread = Math.min((offer.width - steps[2]!.width) * 0.26, offer.height * 1.05);
    if (bread > 14) for (const side of [-1, 1]) stand(scene, 'ofrenda-bread', view.width / 2 + side * (steps[2]!.width / 2 + bread * 0.1 - offer.width * 0.13), steps[2]!.top, bread, bread * (side === -1 ? 36 / 70 : 34 / 26), side === -1 ? BREAD : WATER);
    // It is there from the start, whole: only the lights come one by one.
    for (const [index, { x, y, height, at }] of plan.candles.entries()) candleInto(scene, x, y, height, at, OFRENDA_MS, index);
    return plan.candles.map(({ at }): SoundCue => ({ at, sound: 'candle' }));
  });
}

export interface PathPlan {
  candles: { x: number; y: number; height: number; at: number }[];
  petals: { x: number; y: number; size: number }[];
  cats: { x: number; height: number }[];
}

/** A path that comes from far, wide in front, with a candle on each side of it at every turn. */
export function planPath(view: Size, floor: number, random: Random = Math.random): PathPlan {
  const room = roomUnder(floor);
  const depth = room * 0.44;
  const wide = Math.min(view.width * 0.34, room * 0.6);
  const middle = (share: number) => view.width / 2 + Math.sin(share * 3.4) * view.width * 0.09 * (1 - share * 0.5);
  const at = (share: number) => ({ y: floor - depth * (1 - (1 - share) ** 1.6), half: wide * (1 - share * 0.84), x: middle(share) });
  const candles: PathPlan['candles'] = [];
  for (let row = 4; row >= 0; row -= 1) {
    const { x, y, half } = at(row / 4.6 + 0.04);
    for (const side of [-1, 1]) candles.push({ x: x + side * half, y, height: clamp(room * 0.2, 18, 84) * (1 - row * 0.15), at: 700 + (4 - row) * 520 + (side === 1 ? 200 : 0) });
  }
  const petals = Array.from({ length: 80 }, () => {
    const share = random() ** 1.3 * 0.98;
    const { x, y, half } = at(share);
    return { x: x + (random() - 0.5) * 2 * half * 0.86, y: y - 2, size: clamp(room * 0.05, 5, 16) * (1 - share * 0.65) };
  });
  const cat = clamp(Math.min(room * 0.4, view.width * 0.2), 30, 140);
  return { candles, petals, cats: [-1, 1].map((side) => ({ x: view.width / 2 + side * Math.min(view.width / 2 - cat * 0.42, wide + cat * 0.75), height: cat })) };
}

export function playPath(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-muertos is-path', PATH_MS, (scene, view, floor) => {
    const plan = planPath(view, floor, random);
    const room = roomUnder(floor);
    const ground = document.createElement('div');
    ground.className = 'muertos-ground';
    ground.style.height = `${(room * 0.46).toFixed(1)}px`;
    scene.append(ground);
    for (const { x, y, size } of plan.petals) {
      const petal = fixedBox('season-petal muertos-petal', x, y, size, size * 0.62);
      petal.style.rotate = `${(random() * 360).toFixed(0)}deg`;
      scene.append(petal);
    }
    for (const [index, { x, y, height, at }] of plan.candles.entries()) candleInto(scene, x, y, height, at, PATH_MS, index);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of plan.cats.entries()) riseUp(stand(scene, 'muertos-cat', x, floor, height * SITTING, height, dressedCat(paint + index * 3, '', 'happy')), 500 + index * 200);
    // The monarchs come home along it.
    const count = clamp(Math.round(view.width / 90), 6, 16);
    for (let index = 0; index < count; index += 1) {
      const wide = clamp(room * 0.12, 16, 46) * lerp(0.7, 1.15, random());
      const butterfly = fixedBox('season-prop monarch', 0, 0, wide, wide * (50 / 60));
      butterfly.innerHTML = MONARCH;
      scene.append(butterfly);
      const from = view.width * random();
      const to = from + (view.width / 2 - from) * lerp(0.2, 0.9, random());
      const start = 1100 + random() * 2600;
      animate(butterfly, Array.from({ length: 7 }, (_, step) => ({ transform: `translate(${(lerp(from, to, step / 6) + Math.sin(step * 2 + index) * 22).toFixed(0)}px, ${(floor - room * lerp(1.02, 0.42, step / 6) + Math.cos(step * 2.3) * 9).toFixed(0)}px) rotate(${(Math.sin(step + index) * 24).toFixed(0)}deg)` })), start, 3400);
      animate(butterfly, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], start, 3400);
      flutter(butterfly, PATH_MS, 300 + (index % 4) * 40);
    }
    return plan.candles.map(({ at }): SoundCue => ({ at, sound: 'candle' }));
  });
}

/**
 * The marigolds of the sea: animals as full, round and gold as a marigold's head. A feather star with its arms out all
 * round on a tube sponge, a small tree of sun coral, an anemone on its column, and a bunch of feather duster worms.
 * Each: where it stands, how tall, where its head is in its picture, and a tint for the second of its kind.
 */
const SEA_MARIGOLDS = [
  ['marigold-star', 0.05, 0.4, [71, 66], ''],
  ['marigold-coral', 0.17, 0.36, [112, 88], ''],
  ['marigold-anemone', 0.35, 0.46, [76, 76], ''],
  ['marigold-worms', 0.64, 0.44, [93, 72], ''],
  ['marigold-coral', 0.83, 0.33, [112, 88], 'filter:hue-rotate(9deg) saturate(1.1)'],
  ['marigold-anemone', 0.95, 0.38, [76, 76], 'filter:hue-rotate(-9deg) saturate(1.15)'],
] as const;

/** The sea fan is painted rose; the other colors of the cut paper come from it: turquoise, gold, purple and orange. */
const FAN_TINTS = [
  '',
  'filter:hue-rotate(205deg) saturate(0.9) brightness(1.15)',
  'filter:hue-rotate(64deg) saturate(1.3) brightness(1.25)',
  'filter:hue-rotate(-72deg)',
  'filter:hue-rotate(38deg) saturate(1.2) brightness(1.05)',
] as const;

/**
 * The garland of the sea, where the cut paper hung: lacy sea fans, whose net is like cut paper, hang by their feet from a
 * strand of kelp. They sway slowly.
 */
function garlandInto(scene: HTMLElement, view: Size, y: number, height: number, count: number): void {
  const wide = view.width / count;
  const thick = clamp(height * 0.42, 14, 30);
  // The stalk of the kelp lies at 28% of its picture's height.
  const cord = y + thick * 0.28;
  const strand = fixedBox('season-prop sea-prop', view.width / 2, y + thick / 2, view.width + 4, thick);
  strand.style.background = 'url("sprites/sea/kelp-strand.webp") left top / auto 100% repeat-x';
  scene.append(strand);
  animate(strand, [{ opacity: 0 }, { opacity: 1 }], 100, 500);
  for (let index = 0; index < count; index += 1) {
    const fan = fixedBox('season-prop sea-prop', wide * (index + 0.5), cord + height / 2, Math.min(wide * 0.98, height * artWide('sea-fan')), height);
    fan.style.transformOrigin = '50% 0';
    fan.innerHTML = seaArt('sea-fan', `transform:scaleY(-1);transform-origin:50% 50%;${FAN_TINTS[index % FAN_TINTS.length]!}`);
    scene.append(fan);
    animate(fan, [{ opacity: 0, transform: 'translateY(-60%)' }, { opacity: 1, transform: 'none' }], 150 + index * 50, 500, 'ease-out');
    const beat = 3000 + (index % 3) * 350;
    animate(fan, [{ rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-3deg' }], index * 130, beat, 'ease-in-out', Math.ceil(SEA_MS / beat) + 1);
  }
}

/** Where the petals fell, small gold jellies drift, each with a light of its own. They go where the water takes them; some rise. */
function goldDrifters(scene: HTMLElement, view: Size, floor: number, room: number, random: Random): void {
  const count = clamp(Math.round(view.width / 60), 6, 18);
  const tints = ['', 'filter:hue-rotate(-14deg) saturate(1.2)', 'filter:hue-rotate(8deg) brightness(1.08)'] as const;
  const gliders: Glider[] = [];
  for (let index = 0; index < count; index += 1) {
    gliders.push({
      name: 'jelly-gold',
      x: view.width * ((index + 0.2 + random() * 0.6) / count),
      y: floor - room * lerp(0.44, 0.8, random()),
      size: clamp(room * lerp(0.05, 0.085, random()), 16, 44),
      dx: (random() - 0.5) * 70,
      dy: lerp(-34, 10, random()),
      pulse: 1900 + (index % 4) * 230,
      at: 400 + index * 140,
      style: `position:relative;${tints[index % tints.length]!}`,
    });
  }
  for (const [index, box] of glide(scene, gliders).entries()) {
    box.insertAdjacentHTML('afterbegin', seaGlow('255 206 110', 'left:-45%;top:-40%;width:190%;height:150%', 0.4));
    glowSlowly(box, 2800 + (index % 5) * 300);
  }
}

/**
 * The sea keeps the day quietly, with what is its own: marigolds that are animals, a garland of sea fans, small gold
 * jellies, and the soft warm light that such animals give. The sea folk wear nothing on their heads, and nothing is said.
 */
export function playMuertosSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    props: SEA_MARIGOLDS.map(([name, at, height, head, tint], index) => glowingGrowth(name, at, height, index, '255 196 104', head, 1.05, tint)),
    more: ({ scene, view, floor, room }) => {
      const count = clamp(Math.round(view.width / 74), 5, 19);
      garlandInto(scene, view, floor - room, clamp(room * 0.19, 22, 84), count);
      goldDrifters(scene, view, floor, room, random);
    },
    sounds: [1800, 2700, 3600, 4500].map((at) => ({ at, sound: 'candle' as const })),
  }, random);
}

