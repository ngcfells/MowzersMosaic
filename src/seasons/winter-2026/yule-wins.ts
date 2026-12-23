/**
 * Yule's win effects:
 *
 * - The sun returns: on the longest night the Yule log burns on the win sheet, with a cat beside it. The stars go out, the
 *   sky turns gold and the sun comes up behind the evergreens as the fire burns down.
 * - The log at the bottom of the sea: the sea folk sing around it. Fire does not burn there, so its flames are the arms
 *   of a sea anemone.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp } from '../../math';
import { CAT_FACES, catSitSvg } from '../../ui/pets';
import { SEA_FOLK, aboveSheet, cheerPaths, placeFolk, seaOverView, treeRow, walk } from '../../ui/reef';
import { animate, fixedBox, lightFlame, showWords, whenSheetOpens } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';
import { logSvg } from './yule-log';

type Random = () => number;
type PlaySound = (name: SoundCue['sound']) => void;

export const SUN_RETURNS_MS = 9000;
/** The first light, and when the sun is up. */
export const DAWN_AT = 3600;
export const SUN_UP_AT = 7000;
export const SEA_LOG_MS = 7600;

function cue(layer: HTMLElement, cues: readonly SoundCue[], sound: PlaySound): void {
  const variant = layer.dataset.variant;
  for (const { at, sound: name } of cues) {
    window.setTimeout(() => {
      if (layer.isConnected && layer.dataset.variant === variant) sound(name);
    }, at);
  }
}

export interface SunPlan {
  /** The sun's middle once it is up, where it starts, and its size. */
  sun: { x: number; y: number; from: number; size: number };
  log: { x: number; size: number };
  cat: { x: number; height: number };
  trees: { x: number; height: number }[];
  wordsY: number;
}

export function planSunReturns(view: Size, floor: number, random: Random = Math.random): SunPlan {
  const size = clamp(Math.min(floor * 0.4, view.width * 0.32), 64, 190);
  const tallest = floor * 0.42;
  const gap = clamp(view.width / 9, 38, 90);
  const count = Math.ceil(view.width / gap) + 1;
  // The sun has the right-hand side to itself: only low trees stand before it.
  const x = view.width * 0.68;
  const trees = Array.from({ length: count }, (_, index) => {
    const at = index * gap;
    const low = Math.abs(at - x) < size * 0.8;
    return { x: at, height: tallest * (low ? 0.4 : 0.66) * (0.8 + random() * 0.4) };
  });
  const log = clamp(Math.min(floor * 0.26, view.width * 0.19), 44, 110);
  return {
    sun: { x, y: floor - tallest * 0.5 - size * 0.42, from: floor + size * 1.1, size },
    log: { x: view.width * 0.42, size: log },
    cat: { x: view.width * 0.42 - log * 1.55, height: log * 1.15 },
    trees,
    wordsY: Math.max(34, floor * 0.2),
  };
}

/** An evergreen, 60 x 100. */
const TREE_SVG =
  '<svg viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M26 86 H34 V100 H26 Z" fill="#3b2614"/>' +
  '<path d="M30 0 L44 28 H37 L50 56 H41 L58 88 H2 L19 56 H10 L23 28 H16 Z" fill="#143524"/><path d="M30 0 L37 14 C32 12 28 14 25 10 Z M23 28 L30 34 L37 28 L42 38 C34 42 25 40 18 38 Z" fill="#2c5a40"/></svg>';

export function playSunReturns(layer: HTMLElement, view: Size, sound: PlaySound, random: Random = Math.random): void {
  whenSheetOpens(layer, (sheet) => {
    const floor = sheet ? sheet.top : view.height * 0.75;
    const plan = planSunReturns(view, floor, random);
    const scene = document.createElement('div');
    scene.className = 'yule-scene';
    // It ends at the sheet, so the sun and the trees come from behind it.
    scene.style.height = `${(floor + 2).toFixed(1)}px`;
    layer.append(scene);
    animate(scene, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], 0, SUN_RETURNS_MS);
    const sky = (className: string) => {
      const element = document.createElement('div');
      element.className = `yule-sky ${className}`;
      scene.append(element);
      return element;
    };
    sky('is-night');
    const stars = clamp(Math.round(view.width / 14), 24, 70);
    for (let index = 0; index < stars; index += 1) {
      const star = document.createElement('i');
      const size = 1.5 + random() * 2.2;
      star.className = 'night-star';
      star.style.cssText = `left:${(((index + random()) / stars) * 100).toFixed(1)}%;top:${(random() * 66).toFixed(1)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px`;
      scene.append(star);
      animate(star, [{ opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }], random() * 900, 1300, 'ease-in-out', 2);
      animate(star, [{ opacity: 0.6 }, { opacity: 0 }], DAWN_AT - 300 + random() * 1200, 900, 'linear', 1, 'forwards');
    }
    animate(sky('is-dawn'), [{ opacity: 0 }, { opacity: 1 }], DAWN_AT, 1900, 'ease-in-out');
    animate(sky('is-day'), [{ opacity: 0 }, { opacity: 1 }], DAWN_AT + 1700, 1900, 'ease-in-out');
    const place = (element: HTMLElement) => {
      scene.append(element);
      return element;
    };
    const { sun, log, cat } = plan;
    const disc = place(fixedBox('yule-sun', sun.x, sun.y, sun.size, sun.size));
    disc.innerHTML = '<i></i>';
    animate(disc, [{ transform: `translateY(${(sun.from - sun.y).toFixed(1)}px)` }, { transform: 'none' }], DAWN_AT + 300, SUN_UP_AT - DAWN_AT - 300, 'ease-out');
    animate(disc.firstElementChild!, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(60deg)' }], DAWN_AT, SUN_RETURNS_MS - DAWN_AT);
    for (const tree of plan.trees) place(fixedBox('yule-tree', tree.x, floor - tree.height / 2 + 3, tree.height * 0.62, tree.height)).innerHTML = TREE_SVG;

    const middle = floor - log.size / 2;
    const glow = place(fixedBox('season-glow', log.x, middle - log.size * 0.5, log.size * 5, log.size * 4));
    animate(glow, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0.8, offset: 0.5 }, { opacity: 0.1 }], 300, SUN_UP_AT - 300);
    // The fire: behind the log and in front of it, and lower and lower towards the morning.
    const fire = (from: number, to: number) => {
      const flames = document.createElement('div');
      flames.className = 'yule-fire';
      flames.style.cssText = `left:${(log.x - log.size).toFixed(1)}px;top:${(middle - log.size).toFixed(1)}px;width:${(log.size * 2).toFixed(1)}px;height:${(log.size * 1.05).toFixed(1)}px`;
      scene.append(flames);
      for (let index = from; index < to; index += 1) {
        const tall = log.size * [0.8, 1.05, 0.9, 0.5, 0.42][index]!;
        const flame = document.createElement('div');
        flame.className = 'season-flame';
        const spot = [0.45, 0.74, 1.02, 0.4, 0.66][index]! * log.size;
        flame.style.cssText = `position:absolute;left:${(spot - tall * 0.29).toFixed(1)}px;bottom:0;width:${(tall * 0.58).toFixed(1)}px;height:${tall.toFixed(1)}px`;
        flames.append(flame);
        lightFlame(flame, 250 + index * 160, SUN_RETURNS_MS, index);
      }
      animate(flames, [{ transform: 'none' }, { transform: 'none', offset: 0.45 }, { transform: 'scaleY(0.38)' }], 0, SUN_UP_AT + 600, 'ease-in-out');
    };
    fire(0, 3);
    place(fixedBox('yule-log is-lying', log.x, middle, log.size, log.size)).innerHTML = logSvg(60);
    fire(3, 5);
    const watcher = place(fixedBox('winter-cat', cat.x, floor - cat.height / 2 + 1, (cat.height * 50) / 64, cat.height));
    watcher.innerHTML = catSitSvg(Math.floor(random() * CAT_FACES.length), 'happy');
    // It gets up to greet the sun.
    animate(watcher, [{ translate: '0 0', easing: 'ease-out' }, { translate: '0 -22%', easing: 'ease-in' }, { translate: '0 0' }], SUN_UP_AT, 520, 'linear', 2, 'none');
    showWords(scene, plan.wordsY, 'Good Yule!', '', SUN_UP_AT - 300, SUN_RETURNS_MS - 400, 'is-yule');
    cue(layer, [
      ...[300, 1300, 2300, 3300, 4300].map((at): SoundCue => ({ at, sound: 'crackle' })),
      ...[DAWN_AT + 1200, SUN_UP_AT - 1100, SUN_UP_AT].map((at): SoundCue => ({ at, sound: 'candle' })),
    ], sound);
  });
}

/** The painted log is this many pixels wide; everything of the fire is measured on it. */
const LOG_WIDE = 640;
const LOG_TALL = 318;
/** The ground is at this height of its picture, and the anemone's foot has its middle here. */
const LOG_GROUND = 303;
const FOOT = { x: 316, left: 190, top: -40, wide: 252, tall: 154 } as const;
/** The three arms: their size, and how far down their root is. */
const ARMS = [{ wide: 70, tall: 336, root: 304 }, { wide: 94, tall: 329, root: 301 }, { wide: 76, tall: 326, root: 299 }] as const;
/** The arms from the back to the front: which one, how far from the middle of the foot, how big, how it leans, and mirrored or not. */
const FIRE: readonly [arm: number, dx: number, scale: number, lean: number, mirrored: boolean][] = [
  [1, -80, 0.6, -31, true], [1, 80, 0.62, 30, false], [0, -42, 0.86, -12, false], [2, 44, 0.84, 13, true], [0, 0, 1, 1, true],
  [2, -64, 0.66, -23, false], [2, 62, 0.68, 21, true], [1, -22, 0.74, -7, true], [1, 24, 0.72, 8, false], [0, 3, 0.52, 3, false],
];
/** From the ground to the tallest tip, for a log one wide. */
const FIRE_TALL = 604 / LOG_WIDE;

/** The Yule log of the sea, with an anemone for its fire: painted, as the sea folk are (owner, 2026-12-23). */
function seaLog(wide: number): HTMLElement {
  const k = wide / LOG_WIDE;
  const box = document.createElement('div');
  const picture = (name: string, left: number, top: number, width: number, height: number, className = '') => {
    const image = document.createElement('img');
    image.src = `sprites/${name}.webp`;
    image.alt = '';
    image.draggable = false;
    image.className = className;
    image.style.cssText = `left:${(left * k).toFixed(1)}px;top:${(top * k).toFixed(1)}px;width:${(width * k).toFixed(1)}px;height:${(height * k).toFixed(1)}px`;
    box.append(image);
    return image;
  };
  picture('yule-log', 0, 0, LOG_WIDE, LOG_TALL);
  for (const [index, [arm, dx, scale, lean, mirrored]] of FIRE.entries()) {
    const { wide: across, tall, root } = ARMS[arm]!;
    // The roots are behind the rim of the foot, which curves.
    const y = FOOT.top + 41 - 12 * (dx / 100) ** 2;
    const image = picture(`anemone-arm-${arm + 1}`, FOOT.x + dx - (across * scale) / 2, y - root * scale, across * scale, tall * scale, 'anemone-arm');
    image.style.transformOrigin = `50% ${((root / tall) * 100).toFixed(1)}%`;
    const side = mirrored ? -1 : 1;
    const sway = (turn: number, stretch: number) => ({ transform: `rotate(${(lean + turn).toFixed(1)}deg) scale(${side}, ${stretch})` });
    animate(image, [sway(-6, 0.96), sway(6, 1.05), sway(-6, 0.96)], 0, 1100 + ((index * 131) % 520), 'ease-in-out', 8);
  }
  picture('anemone-foot', FOOT.left, FOOT.top, FOOT.wide, FOOT.tall);
  return box;
}

export function playSeaLog(layer: HTMLElement, view: Size, sound: PlaySound, random: Random = Math.random): void {
  aboveSheet(layer, view, (sea) => {
    const duration = SEA_LOG_MS;
    seaOverView(layer, sea, duration, random, true);
    const cast = cheerPaths(['grumpy', 'snail', 'pearl'], sea, random, duration, false);
    const row = treeRow(sea, cast[0]!.width / SEA_FOLK[cast[0]!.folk].width);
    const ground = sea.height - 8;
    // As wide as the room the others leave it, and no higher than the crabs' eyes will bear.
    const wide = clamp(Math.min(row.treeWidth * 0.92, row.unit * 1.12), 54, Math.max(54, (sea.height * 0.62) / FIRE_TALL));
    const tall = (wide * LOG_TALL) / LOG_WIDE;
    const log = fixedBox('sea-log', row.treeX, ground + ((LOG_TALL - LOG_GROUND) * wide) / LOG_WIDE - tall / 2, wide, tall);
    log.append(...seaLog(wide).childNodes);
    const glow = fixedBox('season-glow', row.treeX, ground - wide * 0.62, wide * 2.4, wide * 2);
    layer.append(glow, log);
    for (const element of [glow, log]) {
      animate(element, [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, transform: 'none', offset: 0.09 }, { opacity: 1, transform: 'none', offset: 0.94 }, { opacity: 0, transform: 'none' }], 0, duration, 'ease-out');
    }
    for (const one of cast) {
      one.width = row.unit * SEA_FOLK[one.folk].width;
      const spot = row.spots[one.folk];
      const enter = one.folk === 'pearl' ? sea.width + one.width : -one.width;
      if (one.folk === 'snail') one.facing = 1;
      const hop = one.width * (one.folk === 'snail' ? 0.03 : 0.14);
      const stops = [{ x: enter, y: ground }, { x: spot, y: ground, pause: 200 }];
      for (let count = 0; count < 5; count += 1) stops.push({ x: spot, y: ground - hop, pause: 60 }, { x: spot, y: ground, pause: 140 });
      stops.push({ x: enter, y: ground });
      one.path = walk(stops, 200, duration - 300);
      placeFolk(layer, one, duration);
      // They sing: notes rise like bubbles.
      for (let note = 0; note < 5; note += 1) {
        const mark = fixedBox('reef-note', spot + (random() - 0.5) * one.width * 0.3, ground - one.width * SEA_FOLK[one.folk].aspect, 26, 30);
        mark.textContent = note % 2 === 0 ? '♪' : '♫';
        layer.append(mark);
        animate(mark, [{ transform: 'translate(0, 0) scale(0.6)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${((random() - 0.5) * 60).toFixed(0)}px, ${(-sea.height * 0.3).toFixed(0)}px) scale(1.1)`, opacity: 0 }], 2100 + note * 620 + (one.folk === 'snail' ? 200 : one.folk === 'pearl' ? 400 : 0), 1800, 'ease-out');
      }
    }
    cue(layer, [{ at: 0, sound: 'splash' }, { at: 700, sound: 'bubble' }, { at: 2400, sound: 'bubble' }, { at: 4200, sound: 'bubble' }], sound);
  });
}
