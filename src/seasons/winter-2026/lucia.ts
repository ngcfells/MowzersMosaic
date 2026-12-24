/**
 * Saint Lucia's Day, December 13, in Sweden and its neighbors: a girl with a crown of candles leads a procession in white through the dark
 * morning, with star boys in pointed hats; then there are saffron buns and gingerbread.
 *
 * - New puzzle: the procession goes by and the tiles rise in its light; or stars on wands touch the tiles.
 * - Win: the crown of candles is lit at a dark window; or a tray of saffron buns. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { glowSlowly, paintedHat, seaDrift, seaGlow, seaPile } from '../../ui/sea-art';
import {
  SITTING, crossingPlan, dressedCat, fall, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  type Random, type ScenePlan, type SeaProp,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { catCoat, catHold, type FaceCoat } from '../../ui/pets';

export type LuciaVariant = ShuffleVariant<'lucia-lights'>;
export type LuciaPlan = ScenePlan<LuciaVariant>;

/** What they wear, for the sitting cat: the white gown with its red sash; the crown with its candles; the star boy's hat. */
const gown = (sash: boolean) => `<g stroke="#7a86a3" stroke-width="1.3" stroke-linejoin="round"><path d="M15 31 C8 40 5 52 6 62 H44 C45 52 42 40 35 31 C31 36 19 36 15 31 Z" fill="#ffffff"/>${sash ? '<path d="M10 46 C18 50 32 50 40 46 L41 51 C32 55 18 55 9 51 Z" fill="#c8242c" stroke="#7a1218"/><path d="M29 52 L31 63 H37 L34 51 Z" fill="#c8242c" stroke="#7a1218"/>' : '<path d="M12 60 V52 M20 61 V50 M30 61 V50 M38 60 V52" fill="none"/>'}</g>`;
const CANDLES = [10, 17.5, 25, 32.5, 40] as const;
/** Flames are in groups `lucia-flame`, from our left to our right. */
const CROWN = `${CANDLES.map((x, index) => { const y = [6, 3, 2, 3, 6][index]!; return `<path d="M${x - 2} ${y} V${y - 12} H${x + 2} V${y} Z" fill="#fffaf0" stroke="#a8986a" stroke-width="0.9"/><path class="lucia-flame" d="M${x} ${y - 22} C${x + 3} ${y - 18} ${x + 3.6} ${y - 13} ${x} ${y - 12.5} C${x - 3.6} ${y - 13} ${x - 3} ${y - 18} ${x} ${y - 22} Z" fill="#ffb52e"/>`; }).join('')}<path d="M6 11 C14 3 36 3 44 11 C36 8 14 8 6 11 Z" fill="#2f8a3f" stroke="#14521f" stroke-width="1.3"/><g fill="#3fa050" stroke="#14521f" stroke-width="0.9">${[9, 16, 23, 30, 37, 42].map((x, index) => `<path d="M${x} ${[9, 6, 5, 5, 6.5, 9][index]!} l4 -4 l2 5 Z"/>`).join('')}</g><g fill="#d1242c"><circle cx="14" cy="8" r="1.5"/><circle cx="25" cy="6.5" r="1.5"/><circle cx="36" cy="8" r="1.5"/></g>`;
const CONE = '<path d="M9 13 L25 -26 L41 13 C32 9 18 9 9 13 Z" fill="#ffffff" stroke="#7a86a3" stroke-width="1.6" stroke-linejoin="round"/><g fill="#f2b92e"><path d="M25 -10 l1.8 4 4.4 .4 -3.3 2.9 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -2.9 4.4 -.4 Z"/><path d="M17 4 l1 2.2 2.4 .2 -1.8 1.6 .5 2.3 -2.1 -1.2 -2.1 1.2 .5 -2.3 -1.8 -1.6 2.4 -.2 Z M33 4 l1 2.2 2.4 .2 -1.8 1.6 .5 2.3 -2.1 -1.2 -2.1 1.2 .5 -2.3 -1.8 -1.6 2.4 -.2 Z"/></g>';
const TINSEL = '<path d="M8 13 C16 6 34 6 42 13" fill="none" stroke="#c9d3e3" stroke-width="4" stroke-dasharray="2 1.2"/><path d="M8 13 C16 6 34 6 42 13" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="1.5 2"/>';
/** A candle in both front paws, which come out of the sleeves of the gown: for a cat with no front leg on the ground. */
const HELD = (coat: FaceCoat) =>
  catHold(
    coat,
    '<path d="M23 39 H27 V54 H23 Z" fill="#fffaf0" stroke="#a8986a" stroke-width="1"/><path class="lucia-flame" d="M25 28 C28.5 33 29 38 25 38.5 C21 38 21.5 33 25 28 Z" fill="#ffb52e"/>',
    [[-1, [22.2, 49.6], [14.4, 47]], [1, [27.8, 49.6], [35.6, 47]]],
    { sleeve: { fill: '#ffffff', line: '#7a86a3' } },
  );
const STAR = 'M30 4 L37.5 21 L56 23 L42 35 L46.5 53 L30 43.5 L13.5 53 L18 35 L4 23 L22.5 21 Z';
/** A star on a stick, 60 x 110. */
const WAND = svg('0 0 60 110', `<path d="M30 50 V108" stroke="#8a5a2c" stroke-width="4.6" stroke-linecap="round"/><path d="${STAR}" fill="#ffd75e" stroke="#8a5c10" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 24 C26 20 28 16 30 13" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" fill="none"/>`);

export function planLucia(stage: SceneStage, random: Random = Math.random, variant: LuciaVariant = 'procession'): LuciaPlan {
  if (variant === 'star-wands') return spotPlan(stage, random, variant, { count: 15, per: 5, reach: 2.2, wait: 480 }, 'jingle');
  return crossingPlan(stage, random, variant, { aspect: 96 / 210, widest: 0.8, ms: 3300, every: 1500 }, ({ enterAt, exitAt }) => [0.2, 0.55].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'candle' })), 0.44);
}

const flicker = (box: Element, from: number, times: number): void => {
  for (const [index, flame] of [...box.querySelectorAll('.lucia-flame')].entries()) animate(flame, [{ transform: 'none' }, { transform: 'scaleY(1.160) skewX(5deg)' }, { transform: 'scaleY(0.920) skewX(-4deg)' }, { transform: 'none' }], from, 380 + index * 37, 'ease-in-out', times);
};

export function playLucia(layer: HTMLElement, plan: LuciaPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'lift');
  const size = stage.tiles[0]?.size ?? 30;
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const tall = size * 3;
    const side = index % 2 ? 1 : -1;
    const wand = spotBox(layer, 'lucia-wand', x, y + tall * 0.24, tall * (60 / 110), tall, WAND, at, 1500);
    wand.style.transformOrigin = '50% 90%';
    animate(wand, [{ rotate: `${side * 34}deg` }, { rotate: `${-side * 10}deg`, offset: 0.34 }, { rotate: '0deg', offset: 0.5 }, { rotate: `${side * 26}deg` }], at, 1500, 'ease-in-out');
    for (let spark = 0; spark < 7; spark += 1) {
      const turn = (spark / 7) * Math.PI * 2;
      const piece = fixedBox('season-spot lucia-spark', x, y, size * 0.2, size * 0.2);
      layer.append(piece);
      animate(piece, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: `translate(${(Math.cos(turn) * size * 1.9).toFixed(1)}px, ${(Math.sin(turn) * size * 1.9).toFixed(1)}px)` }], at + 480, 760, 'ease-out');
    }
  }
  for (const pass of plan.passes) {
    const span = pass.exitAt - pass.enterAt;
    // One with a candle holds it in its front paws.
    const one = (x: number, extra: string, index: number, candle = false) =>
      `<g class="lucia-step"><svg x="${x}" y="32" width="50" height="64" overflow="visible">${dressedCat(plan.paint + index, extra + (candle ? HELD(catCoat(plan.paint + index)) : ''), 'happy', 'up', candle ? { front: 'none' } : undefined)}</svg></g>`;
    // Lucia goes first; what is drawn to our right leads.
    const box = passBox(layer, pass, 'lucia-row', svg('0 0 210 96', one(2, gown(false) + CONE, 3) + one(54, gown(false) + TINSEL, 2, true) + one(106, gown(false) + TINSEL, 1, true) + one(158, gown(true) + CROWN, 0)));
    for (const [index, step] of [...box.querySelectorAll('.lucia-step')].entries()) animate(step, [{ transform: 'none' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], pass.enterAt - index * 130, 560, 'ease-in-out', Math.ceil(span / 560) + 1);
    flicker(box, pass.enterAt, Math.ceil(span / 380));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const CROWN_MS = 8400;
export const BUNS_MS = 8000;

export interface CrownPlan {
  lucia: { x: number; height: number };
  /** When each of the five candles is lit, from the middle out. */
  lit: number[];
  maids: { x: number; height: number; at: number; cone: boolean }[];
  window: { x: number; y: number; width: number; height: number };
}

export function planCrown(view: Size, floor: number): CrownPlan {
  const room = roomUnder(floor);
  // The crown stands a third of a cat over its ears.
  const height = clamp(Math.min((room * 0.94) / 1.32, view.width * 0.5), 44, 300);
  const small = height * 0.62;
  const wide = small * SITTING;
  const free = view.width / 2 - height * SITTING * 0.5;
  const each = clamp(Math.floor(free / (wide * 1.12)), 1, 4);
  return {
    lucia: { x: view.width / 2, height },
    lit: [2, 1, 3, 0, 4].map((_, index, order) => 1500 + order.indexOf(index) * 460),
    maids: ([-1, 1] as const).flatMap((side) => Array.from({ length: each }, (_, index) => ({ x: view.width / 2 + side * (height * SITTING * 0.5 + (free * (index + 0.5)) / each), height: small, at: 600 + index * 220, cone: (index + (side > 0 ? 1 : 0)) % 2 === 1 }))),
    window: { x: view.width / 2, y: floor - room * 0.5, width: Math.min(view.width * 0.86, room * 1.3), height: room },
  };
}

export function playCrown(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-lucia', CROWN_MS, (scene, view, floor) => {
    const { lucia, lit, maids, window: pane } = planCrown(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const glass = fixedBox('lucia-window', pane.x, pane.y, pane.width, pane.height);
    scene.append(glass);
    fall(glass, pane.height, random, { count: clamp(Math.round(pane.width / 14), 16, 60), size: [3, 6], from: 0, to: 5200, ms: 4200, drift: 26 }, () => ({ className: 'lucia-snow' }));
    const glow = fixedBox('season-glow', lucia.x, floor - lucia.height * 1.080, lucia.height * 2.6, lucia.height * 2);
    scene.append(glow);
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], lit[2]!, 2600);
    for (const [index, { x, height, at, cone }] of maids.entries()) {
      const cat = stand(scene, 'lucia-maid', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index + 1, gown(false) + (cone ? CONE : TINSEL + HELD(catCoat(paint + index + 1))), 'happy', 'up', cone ? undefined : { front: 'none' })}</div>`);
      riseUp(cat, at);
      flicker(cat, at, 18);
      animate(cat, [{ rotate: '-2deg' }, { rotate: '2deg' }, { rotate: '-2deg' }], at, 2300, 'ease-in-out', 4);
    }
    const cat = stand(scene, 'lucia-self', lucia.x, floor, lucia.height * SITTING, lucia.height, `<div class="season-fill">${dressedCat(paint, gown(true) + CROWN)}</div>`);
    riseUp(cat, 200, 700, 0.35);
    for (const [index, flame] of [...cat.querySelectorAll('.lucia-flame')].entries()) {
      animate(flame, [{ opacity: 0, scale: '0.2' }, { opacity: 1, scale: '1.2', offset: 0.6 }, { opacity: 1, scale: '1' }], lit[index]!, 420, 'ease-out');
      animate(flame, [{ transform: 'none' }, { transform: 'scaleY(1.140) skewX(4deg)' }, { transform: 'none' }], lit[index]!, 460 + index * 40, 'ease-in-out', 12);
    }
    return lit.map((at): SoundCue => ({ at, sound: 'candle' })).sort((a, b) => a.at - b.at);
  });
}

/** A saffron bun, rolled into an S with a raisin in each end, 60 x 40. */
const BUN = svg('0 0 60 40', '<path d="M48 10 C36 0 16 4 16 14 C16 24 44 16 44 27 C44 37 22 38 12 29" fill="none" stroke="#8a4a08" stroke-width="14" stroke-linecap="round"/><path d="M48 10 C36 0 16 4 16 14 C16 24 44 16 44 27 C44 37 22 38 12 29" fill="none" stroke="#f0ac24" stroke-width="10.5" stroke-linecap="round"/><path d="M44 8 C34 2 20 5 19 12 M40 33 C34 36 24 35 17 30" fill="none" stroke="#ffd98a" stroke-width="2.6" stroke-linecap="round"/><circle cx="48" cy="11" r="3" fill="#3a1a14"/><circle cx="12" cy="29" r="3" fill="#3a1a14"/>');
/** A gingerbread heart with icing, 50 x 46. */
const GINGER = svg('0 0 50 46', '<path d="M25 43 C10 32 3 24 4 14 C5 4 18 1 25 11 C32 1 45 4 46 14 C47 24 40 32 25 43 Z" fill="#a8622c" stroke="#5e2f10" stroke-width="2.2"/><path d="M25 37 C13 28 8 22 9 15 C10 8 19 7 25 16 C31 7 40 8 41 15 C42 22 37 28 25 37 Z" fill="none" stroke="#fff6e6" stroke-width="2" stroke-dasharray="3 2"/>');

export interface BunsPlan {
  tray: { x: number; width: number; height: number };
  bakes: { x: number; y: number; width: number; at: number; bun: boolean }[];
  cats: { x: number; height: number; cone: boolean }[];
}

export function planBuns(view: Size, floor: number): BunsPlan {
  const room = roomUnder(floor);
  const width = clamp(Math.min(view.width * 0.62, room * 1.5), 120, 520);
  const height = width * 0.1;
  const bun = Math.min(width * 0.23, room * 0.26);
  const top = floor - height * 0.8;
  const rows = [4, 3, 2].filter((_, row) => row * bun * 0.52 + bun * 0.67 + height < room * 0.98);
  const bakes = rows.flatMap((count, row) => Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * bun * 1.02, y: top - row * bun * 0.52, width: bun, bun: (index + row) % 3 !== 1, at: 0 })));
  for (const [index, bake] of bakes.entries()) bake.at = 1000 + index * 270;
  const cat = clamp(Math.min(room * 0.5, view.width * 0.17), 28, 160);
  return { tray: { x: view.width / 2, width, height }, bakes, cats: [-1, 1].map((side) => ({ x: view.width / 2 + side * Math.min(width / 2 + cat * 0.44, view.width / 2 - cat * SITTING * 0.5), height: cat, cone: side > 0 })) };
}

export function playBuns(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-lucia is-lucia-kitchen', BUNS_MS, (scene, view, floor) => {
    const { tray, bakes, cats } = planBuns(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const sounds: SoundCue[] = [];
    for (const [index, { x, height, cone }] of cats.entries()) {
      const cat = stand(scene, 'lucia-maid', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, gown(!cone) + (cone ? CONE : CROWN))}</div>`);
      riseUp(cat, 300 + index * 200, 600, 0.45);
      flicker(cat, 300, 18);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-6%)' }, { transform: 'none' }], 4200 + index * 260, 520, 'ease-in-out', 4);
    }
    riseUp(stand(scene, 'lucia-tray', tray.x, floor, tray.width, tray.height, ''), 150, 500);
    for (const { x, y, width, at, bun } of bakes) {
      const bake = stand(scene, 'lucia-bake', x, y, bun ? width : width * 0.72, width * 0.667, bun ? BUN : GINGER);
      animate(bake, [{ opacity: 0, transform: 'translateY(-120%)' }, { opacity: 1, offset: 0.35 }, { transform: 'scale(1.070, 0.9)', offset: 0.8 }, { opacity: 1, transform: 'none' }], at, 480, 'ease-in');
      sounds.push({ at: at + 370, sound: 'tok' });
    }
    return sounds;
  });
}

/**
 * The star wand of the sea: a sea star that glows, on the tip of a slender pale sea pen. The star's own light lies over
 * it and comes and goes slowly.
 */
function starOnPen(at: number, height: number): SeaProp {
  const light = seaGlow('255 232 150', 'left:-30%;top:-30%;width:160%;height:160%', 0.45);
  return {
    ...seaPile([{ name: 'sea-pen', style: 'filter:saturate(0.25) brightness(1.35)' }, { name: 'sea-star', scale: 0.62, shift: 0.15, over: light }], at, height),
    live: (element) => glowSlowly(element, 3000),
  };
}

export function playLuciaSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    hat: paintedHat('hat-cone'),
    // Where the star wands stood, sea stars glow on sea pens. Where the stars and the ginger hearts fell, stars of
    // plankton and the heart-shaped shells of heart urchins sink slowly.
    props: [0.07, 0.36, 0.64, 0.93].map((at, index) => starOnPen(at, 0.52 - (index % 2) * 0.1)),
    more: ({ scene, view, floor, room }) => {
      const gold = 'filter:sepia(1) saturate(2.6) brightness(1.04)';
      seaDrift(scene, view, floor, room, random, [{ name: 'heart-urchin' }, { name: 'plankton-star', style: gold }, { name: 'plankton-star', style: gold }, { name: 'plankton-star' }], { count: 18, size: [0.04, 0.07], band: [0.4, 0.95], sink: [0.05, 0.18], turn: 26 });
    },
    sounds: [1700, 2300, 2900, 3500].map((at) => ({ at, sound: 'jingle' as const })),
  }, random);
}
