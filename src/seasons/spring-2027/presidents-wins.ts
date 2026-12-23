/**
 * The win effects of Presidents' Day:
 *
 * - Fife and drum: bunting comes down, and a small band of cats in three-cornered hats marches along the win sheet.
 * - The monument: evening at the Washington Monument with the cherry trees in flower, and two cats who look on, one in a
 *   three-cornered hat and one in a stovepipe hat.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catGrip, catHold, sitShoulder, type FaceCoat, type Spot } from '../../ui/pets';
import { animate, fixedBox, showWords } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';
import { flagSvg } from './flag';
import { STOVEPIPE, TRICORN } from './hats';
import { dressedCat, march, openScene } from '../../ui/season-kit';

type Random = () => number;

export const BAND_MS = 8000;
export const BEAT_MS = 460;
export const MONUMENT_MS = 7800;
/** The words take this much height. */
const WORDS = 44;
const CAT_ASPECT = 50 / 64;
/** How much a stovepipe hat stands over its cat, for a height of one. */
export const HAT_OVER = 0.27;
const GREETING = 'Happy Presidents’ Day!';

export type Player = 'flag' | 'fife' | 'drum';

export interface BandPlan {
  bunting: { swag: number; count: number; height: number };
  wordsY: number;
  /** The height of a cat, and of what stands over it. */
  height: number;
  flagOver: number;
  players: { part: Player; paint: number; behind: number }[];
  from: number;
  to: number;
}

export function planBand(view: Size, floor: number, random: Random = Math.random): BandPlan {
  const height = clamp(Math.min(floor * 0.4, view.width * 0.27), 44, 150);
  const count = clamp(Math.round(view.width / 130), 3, 12);
  const hangs = clamp(floor * 0.13, 16, 64);
  const paint = Math.floor(random() * CAT_FACES.length);
  const step = height * 0.98;
  const parts: Player[] = ['flag', 'fife', 'drum', 'drum', 'fife'];
  // The flag may be as high as the words are low.
  const wordsY = hangs + WORDS / 2 + 2;
  return {
    bunting: { swag: view.width / count, count, height: hangs },
    wordsY,
    height,
    flagOver: clamp(floor - height - wordsY - WORDS / 2 - 4, 0, height * 0.55),
    players: parts.map((part, index) => ({ part, paint: paint + index * 3, behind: index * step })),
    from: -height * 0.6,
    to: view.width + height * 0.6 + step * (parts.length - 1),
  };
}

/** Half-round swags in red, white and blue, one after another. */
function buntingSvg({ swag, count, height }: BandPlan['bunting']): string {
  const half = (share: number, color: string) =>
    Array.from({ length: count }, (_, index) => {
      const middle = swag * (index + 0.5);
      const rx = (swag / 2) * share;
      return `<path d="M${(middle - rx).toFixed(1)} 0 A${rx.toFixed(1)} ${(height * share).toFixed(1)} 0 0 0 ${(middle + rx).toFixed(1)} 0 Z" fill="${color}"/>`;
    }).join('');
  const folds = Array.from({ length: count }, (_, index) => {
    const middle = swag * (index + 0.5);
    return [-0.62, -0.32, 0, 0.32, 0.62].map((at) => `M${middle.toFixed(1)} 0 L${(middle + (at * swag) / 2).toFixed(1)} ${(height * Math.sqrt(1 - at * at)).toFixed(1)}`).join(' ');
  }).join(' ');
  const knots = Array.from({ length: count + 1 }, (_, index) => `<circle cx="${(swag * index).toFixed(1)}" cy="3" r="5" fill="#f4ead2" stroke="#22356b" stroke-width="1.6"/>`).join('');
  return (
    `<svg width="${(swag * count).toFixed(1)}" height="${height.toFixed(1)}" aria-hidden="true" focusable="false">${half(1, '#b8332e')}${half(0.7, '#fbf6ea')}${half(0.4, '#22356b')}` +
    `<path d="${folds}" stroke="#14182a" stroke-width="1" opacity="0.18"/>${knots}</svg>`
  );
}

/**
 * What a player has: 50 x 64 as the cat, and drawn over it. Its front legs are its arms, in the sleeves of the coat (the
 * flag bearer keeps one on the ground). The parts that move are `band-stick` groups, each in its `band-arm`.
 */
function kit(part: Player, flagOver: number, fur: FaceCoat): string {
  const sleeve = { fill: '#2f4378', line: '#141b33' };
  // A blue coat with buff facings, short enough to leave the paws free.
  const coat =
    '<path d="M14 33 C10 40 9 48 10 54 C18 57.5 32 57.5 40 54 C41 48 40 40 36 33 C30 36.5 20 36.5 14 33 Z" fill="#2f4378" stroke="#141b33" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M20 35.4 L23.6 55.8 H26.4 L30 35.4 C27 36.2 23 36.2 20 35.4 Z" fill="#f0dfb8"/><path d="M18.5 41 h0.1 M18.9 46 h0.1 M19.4 51 h0.1 M31.5 41 h0.1 M31.1 46 h0.1 M30.6 51 h0.1" stroke="#e8bd4f" stroke-width="2.2" stroke-linecap="round"/>';
  if (part === 'fife') {
    const fife =
      '<path d="M21 28.6 L49 28.6" stroke="#33200f" stroke-width="3.6" stroke-linecap="round"/><path d="M21 28.6 L49 28.6" stroke="#c07f3c" stroke-width="1.9" stroke-linecap="round"/><path d="M29 28.5 h0.1 M34 28.5 h0.1 M39 28.5 h0.1 M44 28.5 h0.1" stroke="#33200f" stroke-width="1.3" stroke-linecap="round"/>';
    return `${coat}${TRICORN}<g class="band-fife">${catHold(fur, fife, [[-1, [31.5, 31.4], [21.5, 42.5]], [1, [43.5, 31.4], [44.5, 41]]], { sleeve })}</g>`;
  }
  if (part === 'drum') {
    // An arm with a stick over the drum, elbow out. The stick turns in the paw.
    const drummer = (side: 1 | -1) => {
      const x = (dx: number) => 25 + side * dx;
      const shoulder = sitShoulder(side);
      const paw: Spot = [x(10.8), 39.2];
      const look = { sleeve, elbow: [x(17.2), 41.8] as Spot };
      return (
        `<g class="band-arm" style="transform-origin:${shoulder[0]}px ${shoulder[1]}px">${catArm(fur, shoulder, paw, look)}` +
        `<g class="band-stick${side > 0 ? ' is-right' : ''}" style="transform-origin:${paw[0]}px ${paw[1]}px"><path d="M${x(13.6)} 36.8 L${x(1.6)} 46.6" stroke="#7a4d22" stroke-width="2" stroke-linecap="round"/></g>` +
        `${catGrip(fur, shoulder, paw, look)}</g>`
      );
    };
    return (
      `${coat}${TRICORN}<path d="M15 34 L34 45" stroke="#fbf6ea" stroke-width="3"/>` +
      '<g stroke="#33200f" stroke-width="1.5" stroke-linejoin="round"><path d="M10 45 V59 C10 63.5 40 63.5 40 59 V45 Z" fill="#b8332e"/><ellipse cx="25" cy="45" rx="15" ry="4" fill="#fdf8ea"/></g>' +
      '<path d="M10 58 L15 48.5 L20 61 L25 49.3 L30 61 L35 48.5 L40 58" fill="none" stroke="#fbf6ea" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 47.5 C14 51.5 36 51.5 40 47.5 M10 58 C14 62 36 62 40 58" fill="none" stroke="#e8bd4f" stroke-width="2"/>' +
      drummer(-1) +
      drummer(1)
    );
  }
  const top = -(flagOver * 64) + 2;
  const flag =
    `<path d="M43 60 V${top.toFixed(1)}" stroke="#33200f" stroke-width="3.2" stroke-linecap="round"/><path d="M43 60 V${top.toFixed(1)}" stroke="#c89455" stroke-width="1.5" stroke-linecap="round"/>` +
    `<svg class="band-flag" x="4" y="${(top + 1).toFixed(1)}" width="39" height="26" overflow="visible">${flagSvg(true)}</svg>${TRICORN}`;
  return coat + catHold(fur, flag, [[1, [43, 39.6], [38.4, 46.2]]], { sleeve });
}

export function playBand(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-band', BAND_MS, (scene, view, floor) => {
    const plan = planBand(view, floor, random);
    const { bunting, height } = plan;
    const cloth = fixedBox('band-bunting', view.width / 2, bunting.height / 2, view.width, bunting.height);
    cloth.innerHTML = buntingSvg(bunting);
    scene.append(cloth);
    animate(cloth, [{ transform: 'translateY(-110%)' }, { transform: 'translateY(6%)', offset: 0.75 }, { transform: 'none' }], 100, 900, 'ease-out');
    const beats = Math.floor((BAND_MS - 500) / BEAT_MS);
    for (const { part, paint, behind } of plan.players) {
      const player = fixedBox('band-player', 0, floor - height / 2 + 1, height * CAT_ASPECT, height);
      const body = document.createElement('div');
      body.className = 'band-body';
      // The flag stays behind the cat's face when there is no room over it.
      body.innerHTML = dressedCat(paint, kit(part, plan.flagOver / height, catCoat(paint)), 'happy', 'up', { front: part === 'flag' ? 'left' : 'none' });
      player.append(body);
      scene.append(player);
      const x = (share: number) => (lerp(plan.from, plan.to, share) - behind).toFixed(1);
      animate(player, [{ transform: `translateX(${x(0)}px)` }, { transform: `translateX(${x(1)}px)` }], 300, BAND_MS - 500);
      // One step to a beat: left, right.
      animate(
        body,
        [
          { transform: 'none', easing: 'ease-out' },
          { transform: 'translateY(-6%) rotate(-4deg)', offset: 0.25, easing: 'ease-in' },
          { transform: 'none', offset: 0.5, easing: 'ease-out' },
          { transform: 'translateY(-6%) rotate(4deg)', offset: 0.75, easing: 'ease-in' },
          { transform: 'none' },
        ],
        300,
        BEAT_MS * 2,
        'linear',
        Math.ceil(beats / 2),
      );
      // A stick comes up from the wrist, and its arm lifts a little with it: one side, then the other.
      for (const [name, lift] of [['.band-stick', 34], ['.band-arm', -7]] as const) {
        for (const [side, piece] of [...body.querySelectorAll(name)].entries()) {
          animate(piece, [{ rotate: '0deg' }, { rotate: `${side === 0 ? -lift : lift}deg` }, { rotate: '0deg' }], 300 + side * (BEAT_MS / 2), BEAT_MS, 'ease-in-out', beats);
        }
      }
      march(body, 300, beats * BEAT_MS, BEAT_MS);
      const flag = body.querySelector('.band-flag');
      if (flag) animate(flag, [{ transform: 'skewY(-4deg)' }, { transform: 'skewY(5deg)' }, { transform: 'skewY(-4deg)' }], 0, 700, 'ease-in-out', 12);
    }
    showWords(scene, plan.wordsY, GREETING, '', 1500, BAND_MS - 300, 'is-presidents');
    // Two bars of a roll-off, and then the beat with a fife over it.
    return Array.from({ length: beats - 2 }, (_, beat) => beat).flatMap((beat): SoundCue[] => {
      const at = 400 + beat * BEAT_MS;
      return [{ at, sound: 'snare' }, ...(beat % 2 === 1 ? [{ at: at + BEAT_MS / 2, sound: 'snare' } as const] : []), ...(beat % 4 === 2 ? [{ at, sound: 'fife' } as const] : [])];
    });
  });
}

export interface MonumentPlan {
  wordsY: number;
  monument: { x: number; height: number; width: number };
  cats: { x: number; height: number; tall: boolean }[];
  trees: { x: number; size: number; flip: boolean }[];
}

export function planMonument(view: Size, floor: number): MonumentPlan {
  const wordsY = WORDS / 2 + 4;
  const room = floor - WORDS - 10;
  const height = Math.min(room, 460);
  const cat = clamp(Math.min(room * 0.36, view.width * 0.2), 34, 130);
  const size = clamp(Math.min(room * 0.8, view.width * 0.46), 50, 330);
  const apart = Math.min(view.width * 0.22, cat * 1.25);
  const trees = [
    { x: size * 0.3, size, flip: false },
    { x: view.width - size * 0.3, size, flip: true },
  ];
  // A wide page has a few more, smaller towards the middle.
  if (view.width > size * 3.4) trees.push({ x: view.width * 0.3, size: size * 0.7, flip: true }, { x: view.width * 0.7, size: size * 0.7, flip: false });
  return {
    wordsY,
    monument: { x: view.width / 2, height, width: height * 0.13 },
    cats: [-1, 1].map((side) => ({ x: view.width / 2 + side * apart, height: cat, tall: side === 1 })),
    trees,
  };
}

/** The obelisk, 13 x 100: two tones of stone where the marble changed, and its small windows. */
const MONUMENT_SVG =
  '<svg viewBox="0 0 13 100" aria-hidden="true" focusable="false"><path d="M2 100 L3.2 8 L6.5 0.5 L9.8 8 L11 100 Z" fill="#f3ede2" stroke="#7f7a86" stroke-width="0.5" stroke-linejoin="round"/>' +
  '<path d="M2 100 L2.360 72 H10.640 L11 100 Z" fill="#e7dece"/><path d="M6.5 0.5 L9.8 8 L11 100 H8.2 L7.7 8 Z" fill="#c9c0cd" opacity="0.6"/><path d="M3.2 8 H9.8" stroke="#a49caa" stroke-width="0.4"/><path d="M5.4 9.6 h0.7 M7.2 9.6 h0.7" stroke="#4a4458" stroke-width="0.7"/></svg>';

/** A cherry tree in flower, 100 x 100. */
const TREE_SVG = (() => {
  const puffs: [number, number, number][] = [[28, 44, 17], [48, 30, 20], [70, 42, 18], [40, 52, 15], [60, 55, 15], [18, 56, 11], [82, 56, 11], [50, 44, 16]];
  const puff = (dx: number, dy: number, r: number, fill: string) => puffs.map(([x, y, size]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${size * r}" fill="${fill}"/>`).join('');
  return (
    '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M44 101 C47 84 46 76 33 60 M49 101 C50 84 52 74 66 58 M48 80 L49 50" fill="none" stroke="#4a2c2a" stroke-width="5" stroke-linecap="round"/>' +
    `<g class="tree-crown">${puff(0, 1.4, 1.07, '#c9688a')}${puff(0, 0, 1, '#f3a9c0')}${puff(-2.5, -3.5, 0.66, '#fcd3de')}</g></svg>`
  );
})();

export function playMonument(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-monument', MONUMENT_MS, (scene, view, floor) => {
    const plan = planMonument(view, floor);
    const { monument } = plan;
    const glow = fixedBox('monument-glow', monument.x, floor, monument.height * 1.9, monument.height * 1.9);
    const stone = fixedBox('monument', monument.x, floor - monument.height / 2, monument.width, monument.height);
    stone.innerHTML = MONUMENT_SVG;
    scene.append(glow, stone);
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], 600, 1800, 'ease-in-out');
    animate(stone, [{ transform: 'translateY(101%)' }, { transform: 'none' }], 200, 1700, 'cubic-bezier(0.2, 0.7, 0.3, 1)');
    for (const [index, { x, size, flip }] of [...plan.trees.entries()].reverse()) {
      const tree = fixedBox('cherry-tree', x, floor - size / 2 + 2, size, size);
      tree.innerHTML = TREE_SVG;
      const crown = tree.querySelector('.tree-crown');
      if (flip) tree.style.scale = '-1 1';
      scene.append(tree);
      animate(tree, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 500 + index * 160, 1000, 'ease-out');
      // It comes into flower.
      if (crown) animate(crown, [{ transform: 'scale(0.15)' }, { transform: 'scale(1.05)', offset: 0.8 }, { transform: 'none' }], 1300 + index * 200, 1200, 'ease-out');
    }
    const petals = clamp(Math.round(view.width / 18), 18, 60);
    for (let index = 0; index < petals; index += 1) {
      const petal = document.createElement('i');
      const size = 5 + random() * 6;
      petal.className = 'cherry-petal';
      petal.style.cssText = `left:${(((index + random()) / petals) * 100).toFixed(1)}%;width:${size.toFixed(1)}px;height:${(size * 0.75).toFixed(1)}px`;
      scene.append(petal);
      const from = floor * (0.12 + random() * 0.4);
      const drift = 40 + random() * 90;
      animate(
        petal,
        [
          { transform: `translate(0, ${from.toFixed(0)}px) rotate(0deg)`, opacity: 0 },
          { opacity: 0.95, offset: 0.15 },
          { opacity: 0.95, offset: 0.85 },
          { transform: `translate(${drift.toFixed(0)}px, ${(floor + 6).toFixed(0)}px) rotate(${(180 + random() * 300).toFixed(0)}deg)`, opacity: 0 },
        ],
        2100 + random() * 2500,
        2400 + random() * 600,
      );
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height, tall }] of plan.cats.entries()) {
      const cat = fixedBox('monument-cat', x, floor - height / 2 + 1, height * CAT_ASPECT, height);
      cat.innerHTML = dressedCat(paint + index * 3, tall ? STOVEPIPE : TRICORN);
      scene.append(cat);
      const at = 900 + index * 250;
      animate(cat, [{ transform: `translateY(${((1 + HAT_OVER) * 100).toFixed(0)}%)` }, { transform: 'translateY(-5%)', offset: 0.75 }, { transform: 'none' }], at, 650, 'ease-out');
      const lean = index === 0 ? 4 : -4;
      animate(cat, [{ rotate: '0deg' }, { rotate: `${lean}deg` }, { rotate: '0deg' }], at + 1500, 1900, 'ease-in-out', 2);
    }
    showWords(scene, plan.wordsY, GREETING, '', 2700, MONUMENT_MS - 300, 'is-presidents');
    return [1300, 1600, 1900, 2200, 2700].map((at): SoundCue => ({ at, sound: 'pluck' }));
  });
}
