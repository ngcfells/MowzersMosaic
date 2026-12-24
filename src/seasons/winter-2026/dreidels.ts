/**
 * Hanukkah's new-puzzle animation: dreidels spin over the board and bump the tiles off, until they slow down, show a
 * letter and fall over.
 *
 * Variants: three of them cross the board on their own, or two kittens at the bottom bat two of them to each other.
 *
 * A dreidel comes to a win too (`gimel`): it spins on the win sheet between two kittens and stops at gimel, "take all",
 * so chocolate coins fly.
 *
 * The planner is pure (tile centres and a random source in, timings out) so it can be tested. Reduced motion never gets
 * here: the app skips the shuffle.
 */
import type { SoundCue, VoiceCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import { CAT_FACES, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, knockTile, scaleOf, type SceneStage, showWords, whenSheetOpens } from '../../ui/scenes';
import { flyShards } from '../../ui/shards';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

type Random = () => number;
export type DreidelVariant = ShuffleVariant<'dreidels'>;

export const DREIDELS_MS = 6400;
/** The most tiles that fly: more would be slow on a phone. */
export const MOST_TILES = 66;
const STEP_MS = 40;
/** One full turn, four letters. */
const TURN_MS = 520;
const SLOW_MS = 650;
const FALL_MS = 420;
/** From one kitten to the other. */
const LEG_MS = 1000;
const DREIDEL_ASPECT = 60 / 92;

/** In the order they are met as it turns: the first letters of "a great miracle happened there" in Hebrew. */
export const LETTERS = ['nun', 'gimel', 'hey', 'shin'] as const;

export interface Dreidel {
  height: number;
  /** Where its tip is. */
  path: { at: number; x: number; y: number }[];
  /** When it stops, and the letter it shows then. */
  stopAt: number;
  letter: number;
  falls: 1 | -1;
}

export interface Kitten {
  paint: number;
  /** The middle of its feet, and its height. */
  x: number;
  y: number;
  height: number;
  /** The paw it bats with is on this side. */
  side: 1 | -1;
  bats: number[];
}

export interface DreidelPlan {
  variant: DreidelVariant;
  duration: number;
  dreidels: Dreidel[];
  kittens: Kitten[];
  hits: { tile: number; at: number; fromX: number }[];
  sounds: SoundCue[];
  voices: VoiceCue[];
}

export function planDreidels(stage: SceneStage, random: Random = Math.random, variant: DreidelVariant = 'three-tops'): DreidelPlan {
  const box = stage.board ?? stage.table;
  const { table } = stage;
  const width = box.right - box.left;
  const tall = box.bottom - box.top;
  const scale = scaleOf(stage);
  const short = Math.min(width, tall);
  const height = Math.min(short * 0.32, clamp(short * 0.24 * scale, 58 * scale, 120 * scale));
  const half = (height * DREIDEL_ASPECT) / 2;
  const left = Math.max(box.left, table.left) + half;
  const right = Math.min(box.right, table.right) - half;
  const top = Math.max(box.top, table.top) + height * 0.6;
  const bottom = Math.min(box.bottom, table.bottom) - 4;
  const dreidels: Dreidel[] = [];
  const kittens: Kitten[] = [];
  const add = (from: number, to: number, stopAt: number, curve: (time: number) => { x: number; y: number }) => {
    const path: Dreidel['path'] = [];
    for (let at = from; at <= to; at += STEP_MS) {
      const { x, y } = curve(at);
      path.push({ at, x: clamp(x, left, right), y: clamp(y, top, bottom) });
    }
    dreidels.push({ height, path, stopAt, letter: Math.floor(random() * LETTERS.length), falls: path.at(-1)!.x > (left + right) / 2 ? -1 : 1 });
  };

  if (variant === 'kittens') {
    const sit = Math.min(short * 0.42, height * 1.25);
    const paint = Math.floor(random() * CAT_FACES.length);
    const inset = (sit * 50) / 64 / 2;
    kittens.push(
      { paint, x: left - half + inset, y: bottom + 4, height: sit, side: 1, bats: [] },
      { paint: paint + 3, x: right + half - inset, y: bottom + 4, height: sit, side: -1, bats: [] },
    );
    const paw = (kitten: Kitten) => ({ x: kitten.x + kitten.side * (inset + half * 0.9), y: kitten.y - sit * 0.12 });
    for (const index of [0, 1] as const) {
      const first = 950 + index * (LEG_MS / 2);
      const places = [{ x: lerp(left, right, 0.35 + random() * 0.3), y: top - height * 0.4, over: 0 }];
      for (let bat = 0; bat < 4; bat += 1) {
        const kitten = kittens[(index + bat) % 2]!;
        kitten.bats.push(first + bat * LEG_MS);
        places.push({ ...paw(kitten), over: 0 });
      }
      // The last one goes out onto the board and stops there.
      places.push({ x: lerp(left, right, index === 0 ? 0.38 : 0.62), y: lerp(top, bottom, 0.5 + random() * 0.2), over: 0 });
      // How high each leg swings up over the board, as a share of its height: high and low by turns.
      const swing = places.map((_, leg) => (leg === 0 ? 0 : (leg + index) % 2 === 0 ? 0.92 : 0.5) + random() * 0.06);
      const start = first - 650;
      const last = first + 4 * LEG_MS;
      add(start, last, last, (at) => {
        const leg = at < first ? 0 : Math.min(4, 1 + Math.floor((at - first) / LEG_MS));
        const t = leg === 0 ? (at - start) / 650 : clamp((at - first - (leg - 1) * LEG_MS) / LEG_MS, 0, 1);
        const from = places[leg]!;
        const to = places[leg + 1]!;
        const rise = leg === 4 ? 0.35 : swing[leg]!;
        // Out to the side it comes from first and past the other one, so it gets to the edges of the board too.
        const wide = leg === 0 ? 0 : Math.sign(to.x - from.x) * (right - left) * (leg === 4 ? 0.1 : 0.27) * Math.sin(2 * Math.PI * t);
        return { x: lerp(from.x, to.x, t) - wide, y: lerp(from.y, to.y, t) - (bottom - top) * rise * 4 * t * (1 - t) * (leg === 0 ? 0 : 1) };
      });
    }
    for (const kitten of kittens) kitten.bats.sort((a, b) => a - b);
  } else {
    // One down the board and one up it, swinging from side to side, and one that goes around the middle.
    const sway = random() * Math.PI * 2;
    const middle = { x: (left + right) / 2, y: (top + bottom) / 2 };
    const across = (right - left) / 2;
    for (const index of [0, 1, 2]) {
      const from = 150 + index * 260;
      const to = 5000 + index * 220;
      add(from, to, to, (at) => {
        const t = (at - from) / (to - from);
        const along = 1 - (1 - t) ** 1.4;
        if (index === 2) {
          const turn = sway + along * Math.PI * 3.4;
          return { x: middle.x + Math.cos(turn) * across * 0.62, y: middle.y + Math.sin(turn) * (bottom - top) * 0.4 };
        }
        const way = index === 0 ? along : 1 - along;
        return { x: middle.x + Math.sin(sway + index * 2 + along * Math.PI * 4.6) * across, y: lerp(top, bottom, 0.04 + way * 0.9) };
      });
    }
  }

  // Every tile a dreidel spins over, the first time one does.
  const met = new Map<number, { at: number; fromX: number }>();
  for (const { path } of dreidels) {
    for (const [step, { at, x, y }] of path.entries()) {
      for (const [tile, spot] of stage.tiles.entries()) {
        const reach = half * 0.75 + spot.size * 0.3;
        if (Math.hypot(spot.x - x, spot.y - (y - height * 0.12)) > reach) continue;
        const before = met.get(tile);
        if (!before || at < before.at) met.set(tile, { at, fromX: path[Math.max(0, step - 1)]!.x });
      }
    }
  }
  const all = [...met].map(([tile, hit]) => ({ tile, ...hit })).sort((a, b) => a.at - b.at || a.tile - b.tile);
  const every = Math.max(1, all.length / MOST_TILES);
  const hits = all.filter((_, index) => Math.floor(index / every) !== Math.floor((index - 1) / every)).slice(0, MOST_TILES);

  const sounds: SoundCue[] = [
    ...dreidels.flatMap(({ path, stopAt }) => [
      ...Array.from({ length: 4 }, (_, index): SoundCue => ({ at: path[0]!.at + index * 1150, sound: 'spin' })),
      { at: stopAt + FALL_MS, sound: 'tok' } as const,
    ]),
    ...kittens.flatMap(({ bats }) => bats.map((at): SoundCue => ({ at, sound: 'tok' }))),
  ].sort((a, b) => a.at - b.at);
  // Each of the two is heard once, just after it has batted one.
  const voices = kittens.flatMap(({ bats }, index): VoiceCue[] => {
    const at = bats[index === 0 ? 0 : Math.floor(bats.length / 2)];
    return at === undefined ? [] : [{ at: at + 160, voice: 'kitten', rate: 1 + index * 0.06, level: 0.45 }];
  });
  return { variant, duration: DREIDELS_MS, dreidels, kittens, hits, sounds, voices };
}

/** The letters, drawn as strokes in a face of 48 x 44, so they look the same whatever fonts a device has. */
export const LETTER_PATHS = {
  nun: 'M20 11 H28 V32 H17',
  gimel: 'M19 11 H26 L28.5 33 M27 23 L18 33',
  hey: 'M14 11 H33 V33 M17 20 V33',
  shin: 'M12 11 L15 32 H28 C33 30 35 22 35 11 M24 11 V19 L15 25',
} as const;
const FACE = 48;
const FACE_PAINTS = { nun: '#2f58b8', gimel: '#3c6bd0', hey: '#2f58b8', shin: '#3c6bd0' } as const;

/**
 * A dreidel, 60 x 92. Its faces lie side by side in a strip behind a window: moving the strip to the right turns the
 * dreidel, nun, gimel, hey, shin and nun again.
 */
function dreidelSvg(): string {
  const strip = ['nun', 'shin', 'hey', 'gimel', 'nun'] as const;
  const faces = strip
    .map(
      (letter, place) =>
        `<g transform="translate(${place * FACE} 0)"><rect width="${FACE + 0.5}" height="44" fill="${FACE_PAINTS[letter]}"/>` +
        `<path d="${LETTER_PATHS[letter]}" fill="none" stroke="#ffd45e" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/>` +
        '<path d="M0 0 V44" stroke="#16306f" stroke-width="2"/></g>',
    )
    .join('');
  return (
    '<svg viewBox="0 0 60 92" aria-hidden="true" focusable="false"><g stroke="#16306f" stroke-width="2" stroke-linejoin="round">' +
    '<path d="M26 24 V6 C26 2 34 2 34 6 V24 Z" fill="#f2c14e"/><path d="M6 66 H54 C50 76 38 82 30 91 C22 82 10 76 6 66 Z" fill="#274a9e"/></g>' +
    `<svg x="6" y="22" width="${FACE}" height="44" viewBox="0 0 ${FACE} 44" style="overflow:hidden"><g class="dreidel-faces">${faces}</g>` +
    // Darker towards both edges, so it looks round as it turns.
    '<path d="M0 0 H8 V44 H0 Z M40 0 H48 V44 H40 Z" fill="#0d1f52" opacity="0.28"/></svg>' +
    '<rect x="6" y="22" width="48" height="44" rx="2" fill="none" stroke="#16306f" stroke-width="2"/></svg>'
  );
}

const faceAt = (letter: number) => `translateX(${-(4 - letter) * FACE}px)`;

/** Spins the faces from `from` until it stops at `stopAt` with the letter in front. */
function spin(element: HTMLElement, from: number, stopAt: number, letter: number): void {
  const faces = element.querySelector('.dreidel-faces');
  if (!faces) return;
  const slowAt = stopAt - SLOW_MS;
  const turns = Math.max(1, Math.round((slowAt - from) / TURN_MS));
  animate(faces, [{ transform: faceAt(0) }, { transform: 'translateX(0px)' }], from, (slowAt - from) / turns, 'linear', turns);
  animate(faces, [{ transform: faceAt(0) }, { transform: faceAt(letter || 4) }], slowAt, SLOW_MS, 'ease-out', 1, 'forwards');
}

export function playDreidels(
  layer: HTMLElement,
  plan: DreidelPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const { tile: index, at, fromX } of plan.hits) {
    const tile = stage.tiles[index];
    const cell = cells[index];
    if (!tile || !cell) continue;
    taken.add(cell);
    knockTile(layer, cell, tile, fromX, at, stage.table.bottom, index);
  }
  for (const kitten of plan.kittens) drawKitten(layer, kitten, plan.duration);
  for (const { height, path, stopAt, letter, falls } of plan.dreidels) {
    const width = height * DREIDEL_ASPECT;
    // The box is moved by the tip, and leans and falls about it.
    const mover = fixedBox('dreidel', 0, -height / 2, width, height);
    const body = document.createElement('div');
    body.className = 'dreidel-body';
    body.innerHTML = dreidelSvg();
    mover.append(body);
    layer.append(mover);
    const start = path[0]!.at;
    const end = path.at(-1)!;
    animate(
      mover,
      path.map(({ at, x, y }) => ({ offset: clamp((at - start) / (end.at - start), 0, 1), transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` })),
      start,
      end.at - start,
    );
    animate(mover, [{ opacity: 0 }, { opacity: 1 }], start, 200);
    const sways = Math.max(1, Math.round((stopAt - start) / 420));
    animate(body, [{ rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '-6deg' }], start, (stopAt - start) / sways, 'ease-in-out', sways);
    animate(body, [{ rotate: '-6deg' }, { rotate: `${falls * 16}deg`, offset: 0.4 }, { rotate: `${falls * 88}deg`, offset: 0.85 }, { rotate: `${falls * 80}deg` }], stopAt, FALL_MS, 'ease-in', 1, 'forwards');
    animate(mover, [{ opacity: 1 }, { opacity: 0 }], plan.duration - 280, 280, 'linear', 1, 'forwards');
    spin(mover, start, stopAt, letter);
  }
  return taken;
}

/** A kitten that comes up, bats at its times and goes down again. */
function drawKitten(layer: HTMLElement, kitten: Kitten, duration: number): HTMLElement {
  const { x, y, height } = kitten;
  const box = fixedBox('dreidel-kitten', x, y - height / 2, (height * 50) / 64, height);
  // The drawing has its loose paw on our right; the kitten on the right side is its mirror image.
  box.innerHTML = `<div class="dreidel-cat" style="transform:scaleX(${kitten.side})">${catSitSvg(kitten.paint, 'happy')}</div>`;
  layer.append(box);
  const at = (time: number) => clamp(time / duration, 0, 1);
  animate(
    box,
    [
      { offset: 0, opacity: 0, transform: 'translateY(30%) scale(0.7)', easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.3)' },
      { offset: at(450), opacity: 1, transform: 'none' },
      { offset: at(duration - 450), opacity: 1, transform: 'none', easing: 'ease-in' },
      { offset: 1, opacity: 0, transform: 'translateY(30%) scale(0.7)' },
    ],
    0,
    duration,
  );
  const paw = box.querySelector('.pet-paw');
  if (paw && kitten.bats.length > 0) {
    const frames: Keyframe[] = [{ offset: 0, rotate: '0deg' }];
    for (const when of kitten.bats) {
      frames.push({ offset: at(when - 170), rotate: '0deg' }, { offset: at(when - 60), rotate: '-20deg', easing: 'ease-in' }, { offset: at(when + 40), rotate: '-105deg' }, { offset: at(when + 230), rotate: '0deg' });
    }
    frames.push({ offset: 1, rotate: '0deg' });
    animate(paw, frames, 0, duration);
  }
  return box;
}

export const GIMEL_MS = 7600;
const GIMEL_STOPS = 3300;
const GIMEL = LETTERS.indexOf('gimel');

export interface GimelPlan {
  x: number;
  floor: number;
  height: number;
  kittens: Kitten[];
  wordsY: number;
}

/** `floor` is the top of the win sheet: the dreidel spins on it between two kittens. */
export function planGimel(view: Size, floor: number, random: Random = Math.random): GimelPlan {
  const height = clamp(Math.min(floor * 0.46, view.width * 0.42), 80, 210);
  const sit = height * 0.62;
  const paint = Math.floor(random() * CAT_FACES.length);
  const apart = Math.min(view.width / 2 - (sit * 50) / 64 / 2 - 2, height * 0.85);
  const x = view.width / 2;
  return {
    x,
    floor,
    height,
    wordsY: Math.max(28, floor - height - 62),
    kittens: ([1, -1] as const).map((side, index) => ({ paint: paint + index * 3, x: x - side * apart, y: floor + 1, height: sit, side, bats: [500 + index * 900, 2100 + index * 500] })),
  };
}

export function playGimel(layer: HTMLElement, view: Size, sound: (name: SoundCue['sound']) => void, random: Random = Math.random): void {
  whenSheetOpens(layer, (sheet) => {
    const { x, floor, height, kittens, wordsY } = planGimel(view, sheet ? sheet.top : view.height * 0.75, random);
    const width = height * DREIDEL_ASPECT;
    for (const kitten of kittens) {
      const box = drawKitten(layer, kitten, GIMEL_MS);
      // They jump for joy when it stops.
      const cat = box.querySelector('.dreidel-cat');
      if (cat) animate(cat, [{ translate: '0 0', easing: 'ease-out' }, { translate: '0 -34%', easing: 'ease-in' }, { translate: '0 0' }], GIMEL_STOPS + 150, 460, 'linear', 4, 'none');
    }
    const mover = fixedBox('dreidel', x, floor - height / 2 + 2, width, height);
    const body = document.createElement('div');
    body.className = 'dreidel-body';
    body.innerHTML = dreidelSvg();
    mover.append(body);
    layer.append(mover);
    const drift = height * 0.16;
    animate(mover, [{ opacity: 0, transform: `translateY(${-height * 0.5}px)` }, { opacity: 1, transform: 'none', offset: 0.05 }, { opacity: 1, transform: 'none', offset: 0.94 }, { opacity: 0, transform: 'none' }], 0, GIMEL_MS, 'ease-in');
    animate(body, [{ transform: 'translateX(0)' }, { transform: `translateX(${-drift}px)` }, { transform: `translateX(${drift}px)` }, { transform: 'translateX(0)' }], 400, GIMEL_STOPS - 700, 'ease-in-out');
    animate(body, [{ rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '-5deg' }], 0, GIMEL_STOPS / 8, 'ease-in-out', 8);
    animate(body, [{ rotate: '-5deg' }, { rotate: '11deg', offset: 0.5 }, { rotate: '7deg' }], GIMEL_STOPS, 420, 'ease-out', 1, 'forwards');
    spin(mover, 0, GIMEL_STOPS, GIMEL);
    // Chocolate coins in gold foil, in three goes.
    for (const [index, at] of [GIMEL_STOPS + 120, GIMEL_STOPS + 750, GIMEL_STOPS + 1450].entries()) {
      const coins = Array.from({ length: 11 }, () => ({
        dx: (random() - 0.5) * Math.min(view.width * 0.95, height * 4),
        rise: height * (0.5 + random() * 0.75),
        size: clamp(height * (0.1 + random() * 0.05), 12, 26),
        turn: (random() - 0.5) * 700,
        ms: 1700 + random() * 900,
      }));
      flyShards(layer, 'gelt', '--gelt', index === 1 ? '#c9d2de' : '#f2c14e', { x, y: floor - height * 0.5 }, coins, height * 0.5, at);
    }
    const group = document.createElement('div');
    layer.append(group);
    showWords(group, wordsY, 'Gimel: take all!', '', GIMEL_STOPS + 200, GIMEL_MS - 300, 'is-hanukkah');
    const variant = layer.dataset.variant;
    const cues: SoundCue[] = [
      { at: 0, sound: 'spin' },
      { at: 1100, sound: 'spin' },
      { at: 2200, sound: 'spin' },
      { at: GIMEL_STOPS, sound: 'tok' },
      { at: GIMEL_STOPS + 150, sound: 'jingle' },
      { at: GIMEL_STOPS + 900, sound: 'jingle' },
    ];
    for (const cue of cues) {
      window.setTimeout(() => {
        if (layer.isConnected && layer.dataset.variant === variant) sound(cue.sound);
      }, cue.at);
    }
  });
}
