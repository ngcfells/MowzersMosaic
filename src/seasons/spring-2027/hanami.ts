/**
 * Hanami, the viewing of the cherry blossom in Japan: friends and family picnic under the trees by day, and look at the blossom by
 * lantern light at night.
 *
 * - New puzzle: a wind full of petals takes the tiles along; or a great stick of dumplings rolls over the board.
 * - Win: a picnic under the trees; or the blossom at night. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { seaDrift, seaPile, standStill, swayTop } from '../../ui/sea-art';
import {
  SITTING, WORDS_Y, crossingPlan, fall, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { blossom } from './nowruz';

export type BlossomVariant = ShuffleVariant<'blossom-wind'>;
export type BlossomPlan = ScenePlan<BlossomVariant>;

const PINKS = ['#ffd3e0', '#ffb9cf', '#fff1f5', '#ff9ebd'] as const;
/** One petal with the notch that cherry petals have, 20 x 20. */
const petal = (index: number): string => svg('0 0 20 20', `<path d="M10 19 C2 14 1 6 6 1 L10 5 L14 1 C19 6 18 14 10 19 Z" fill="${PINKS[index % 4]!}" stroke="#c8557f" stroke-width="0.9"/>`);

/** Three dumplings on a stick, 150 x 50: pink, white and green. */
const DANGO = svg('0 0 150 50', '<path d="M4 25 H146" stroke="#8a5a2c" stroke-width="5" stroke-linecap="round"/><g stroke="#5e4a3a" stroke-width="2.2"><circle cx="34" cy="25" r="21" fill="#a8cf7a"/><circle cx="75" cy="25" r="21" fill="#fffaf2"/><circle cx="116" cy="25" r="21" fill="#ff9ebd"/></g><g fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity="0.750"><path d="M22 17 C25 12 29 10 33 9 M104 17 C107 12 111 10 115 9"/></g><path d="M63 17 C66 12 70 10 74 9" fill="none" stroke="#e3d6c4" stroke-width="3" stroke-linecap="round"/>');

export function planBlossom(stage: SceneStage, random: Random = Math.random, variant: BlossomVariant = 'petal-wind'): BlossomPlan {
  if (variant === 'rolling-dango') {
    return crossingPlan(stage, random, variant, { aspect: 1, widest: 0.44, fill: 0.92, ms: 2300, every: 1900 }, ({ enterAt, exitAt }) => [0.15, 0.4, 0.65].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'thud' })), 0.42);
  }
  return crossingPlan(stage, random, variant, { aspect: 0.55, widest: 0.66, ms: 2700, every: 1700 }, ({ enterAt }) => [{ at: enterAt + 200, sound: 'gust' }], 0.36);
}

export function playBlossom(layer: HTMLElement, plan: BlossomPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const rolling = plan.variant === 'rolling-dango';
  const taken = playHits(layer, stage, cells, plan.hits, rolling ? 'knock' : 'lift');
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    if (rolling) {
      const box = passBox(layer, pass, 'dango-roll', `<div class="season-fill dango-turn">${svg('0 0 150 150', `<svg x="0" y="50" width="150" height="50" overflow="visible">${DANGO}</svg>`)}</div>`);
      // End over end, twice and a bit.
      animate(box.firstElementChild!, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(900deg)' }], pass.enterAt, span);
      continue;
    }
    // A ribbon of petals that waves as it goes by.
    const count = 46;
    for (let index = 0; index < count; index += 1) {
      const share = index / count;
      const size = pass.height * lerp(0.11, 0.2, ((index * 7) % 10) / 9);
      const back = pass.way * pass.width * (0.5 - share * 1.15);
      const high = pass.floor - pass.lane * lerp(0.12, 0.88, ((index * 0.618) % 1));
      const piece = fixedBox('season-spot hanami-petal', 0, high, size, size);
      piece.innerHTML = index % 5 === 0 ? blossom(PINKS[index % 4]!) : petal(index);
      layer.append(piece);
      animate(piece, Array.from({ length: 7 }, (_, step) => ({ transform: `translate(${(lerp(pass.from, pass.to, step / 6) + back).toFixed(1)}px, ${(Math.sin(step * 1.5 + share * 7 + turn) * pass.lane * 0.16).toFixed(1)}px) rotate(${pass.way * step * (70 + (index % 5) * 24)}deg)` })), pass.enterAt, span);
      animate(piece, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], pass.enterAt, span);
    }
  }
  return taken;
}

/* ---------- The wins ---------- */

export const PICNIC_MS = 8200;
export const NIGHT_MS = 8200;
const GREETING = 'Happy Hanami!';

/** A cherry tree in flower, 200 x 200. */
const tree = (dark: boolean): string => {
  const colors = dark ? ['#e88fb0', '#f7b3ca', '#ffd0df'] : ['#ffb3c9', '#ffc9d9', '#ffe3ec'];
  const puffs = [[52, 78, 34], [148, 78, 34], [100, 46, 42], [76, 58, 36], [126, 56, 36], [32, 100, 24], [168, 100, 24], [100, 84, 34], [68, 98, 25], [134, 98, 25]];
  return svg(
    '0 0 200 200',
    `<path d="M86 200 C92 170 90 150 84 128 C74 116 58 110 46 100 M88 140 C98 120 100 104 100 80 M94 150 C108 132 126 122 150 100 M112 200 C108 172 108 158 112 138" fill="none" stroke="#4a2c22" stroke-width="13" stroke-linecap="round"/><path d="M84 200 H116 L110 150 H92 Z" fill="#4a2c22"/>${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${colors[0]!}"/>`).join('')}${puffs.map(([x, y, r]) => `<circle cx="${x! - 4}" cy="${y! - 6}" r="${r! * 0.8}" fill="${colors[1]!}"/>`).join('')}` +
      `<g fill="${colors[2]!}">${Array.from({ length: 44 }, (_, index) => { const [x, y, r] = puffs[index % puffs.length]!; const turn = index * 2.4; const far = r! * (0.3 + ((index * 3) % 5) / 8); return `<circle cx="${(x! + Math.cos(turn) * far).toFixed(1)}" cy="${(y! + Math.sin(turn) * far).toFixed(1)}" r="${3 + (index % 3)}"/>`; }).join('')}</g>`,
  );
};

export interface GrovePlan {
  trees: { x: number; size: number }[];
  cats: { x: number; height: number; at: number }[];
  mat: { x: number; width: number; height: number };
  lamps: { x: number; y: number; size: number; at: number }[];
}

export function planGrove(view: Size, floor: number): GrovePlan {
  const room = roomUnder(floor);
  const size = clamp(Math.min(room * 0.98, view.width * 0.74), 70, 520);
  const count = clamp(Math.round(view.width / (size * 0.72)), 2, 7);
  const cat = clamp(Math.min(room * 0.34, view.width * 0.19), 28, 130);
  const width = Math.min(view.width * 0.94, room * 2.2);
  const guests = clamp(Math.floor(width / (cat * 1.35)), 2, 6);
  const height = clamp(cat * 0.3, 10, 40);
  const lamp = clamp(room * 0.09, 12, 38);
  const lamps = clamp(Math.round(view.width / (lamp * 2.4)), 5, 26);
  return {
    trees: Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * size * 0.74, size: size * (index % 2 ? 0.86 : 1) })),
    cats: Array.from({ length: guests }, (_, index) => ({ x: view.width / 2 + (index - (guests - 1) / 2) * (width / guests), height: cat, at: 700 + index * 170 })),
    mat: { x: view.width / 2, width, height },
    lamps: Array.from({ length: lamps }, (_, index) => ({ x: (view.width * (index + 0.5)) / lamps, y: floor - room * 0.46 + Math.sin(((index % 6) / 5) * Math.PI) * room * 0.05, size: lamp, at: 900 + index * Math.min(170, 2600 / lamps) })),
  };
}

function grove(scene: HTMLElement, plan: GrovePlan, floor: number, dark: boolean): void {
  for (const [index, { x, size }] of plan.trees.entries()) {
    const box = stand(scene, 'hanami-tree', x, floor, size, size, tree(dark));
    animate(box, [{ opacity: 0, transform: 'scale(0.860)' }, { opacity: 1, transform: 'none' }], index * 120, 800, 'ease-out');
    animate(box, [{ rotate: '-0.800deg' }, { rotate: '0.800deg' }, { rotate: '-0.800deg' }], 0, 3000 + index * 190, 'ease-in-out', 3);
  }
}

/** A box with lunch in it, 70 x 46, and a stick of dumplings on a plate. */
const LUNCH = svg('0 0 70 46', '<path d="M3 14 H67 V42 H3 Z" fill="#a3201c" stroke="#3f0a0c" stroke-width="2.4" stroke-linejoin="round"/><path d="M7 18 H63 V30 H7 Z" fill="#2a1410"/><g stroke="#3f2a1c" stroke-width="1"><path d="M10 30 L16 18 L23 30 Z M24 30 L30 18 L37 30 Z" fill="#ffffff"/><path d="M13 30 h7 v-5 h-7 Z M27 30 h7 v-5 h-7 Z" fill="#1f3a2c"/><circle cx="43" cy="25" r="5" fill="#f0b93a"/><path d="M50 30 C50 20 61 20 61 30 Z" fill="#ff8a6b"/></g><path d="M8 37 H62" stroke="#ffc83a" stroke-width="2"/>');

export function playPicnic(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-hanami', PICNIC_MS, (scene, view, floor) => {
    const plan = planGrove(view, floor);
    const { cats, mat } = plan;
    const paint = Math.floor(random() * CAT_FACES.length);
    const ground = document.createElement('div');
    ground.className = 'hanami-grass';
    ground.style.height = `${(mat.height * 2.1).toFixed(1)}px`;
    scene.append(ground);
    grove(scene, plan, floor - mat.height * 0.9, false);
    const sheet = stand(scene, 'hanami-mat', mat.x, floor, mat.width, mat.height, '');
    animate(sheet, [{ opacity: 0, transform: 'scaleX(0.1)' }, { opacity: 1, transform: 'none' }], 300, 600, 'ease-out');
    const sounds: SoundCue[] = [{ at: 300, sound: 'swish' }];
    for (const [index, { x, height, at }] of cats.entries()) {
      const cat = stand(scene, 'hanami-cat', x, floor - mat.height * 0.4, height * SITTING, height, catSitSvg(paint + index, 'happy'));
      animate(cat, [{ opacity: 0, transform: 'translateY(-30%)' }, { opacity: 1, transform: 'none' }], at, 460, 'ease-in');
      animate(cat, [{ rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-3deg' }], at + 460, 1900 + index * 90, 'ease-in-out', 4);
      sounds.push({ at: at + 380, sound: 'tok' });
    }
    // Lunch between them.
    for (let index = 0; index + 1 < cats.length; index += 1) {
      const x = (cats[index]!.x + cats[index + 1]!.x) / 2;
      const wide = cats[0]!.height * 0.5;
      const at = 2100 + index * 260;
      const dish = stand(scene, 'hanami-lunch', x, floor - mat.height * 0.14, wide, index % 2 ? wide / 3 : wide * 0.657, index % 2 ? DANGO : LUNCH);
      animate(dish, [{ opacity: 0, transform: 'translateY(-90%)' }, { opacity: 1, transform: 'none' }], at, 380, 'ease-in');
      sounds.push({ at: at + 320, sound: 'pluck' });
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 11), 30, 100), size: [7, 14], from: 300, to: 5600, ms: 3300 }, (index) => ({ className: 'hanami-petal', html: petal(index) }));
    showWords(scene, WORDS_Y, GREETING, '', 2400, PICNIC_MS - 300, 'is-hanami-words');
    return sounds.sort((a, b) => a.at - b.at);
  });
}

export function playNight(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-hanami-night', NIGHT_MS, (scene, view, floor) => {
    const plan = planGrove(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const ground = document.createElement('div');
    ground.className = 'hanami-grass is-dark';
    ground.style.height = `${(plan.mat.height * 1.2).toFixed(1)}px`;
    scene.append(ground);
    grove(scene, plan, floor - plan.mat.height * 0.4, true);
    for (const [index, { x, y, size, at }] of plan.lamps.entries()) {
      const glow = fixedBox('season-glow', x, y, size * 4, size * 4);
      scene.append(glow);
      animate(glow, [{ opacity: 0 }, { opacity: 0.7 }], at, 600);
      const lamp = fixedBox('season-prop hanami-lamp', x, y, size, size * 1.3);
      scene.append(lamp);
      animate(lamp, [{ opacity: 0.3 }, { opacity: 1 }], at, 500);
      animate(lamp, [{ rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '-5deg' }], 0, 2000 + (index % 4) * 150, 'ease-in-out', 4);
    }
    for (const [index, { x, height }] of plan.cats.entries()) riseUp(stand(scene, 'hanami-cat', x, floor, height * SITTING, height, catSitSvg(paint + index * 2, 'happy')), 400 + index * 150);
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 13), 26, 90), size: [7, 14], from: 300, to: 5600, ms: 3600 }, (index) => ({ className: 'hanami-petal', html: petal(index) }));
    showWords(scene, WORDS_Y, GREETING, '', 2600, NIGHT_MS - 300, 'is-hanami-words');
    return plan.lamps.filter((_, index) => index % 3 === 0).map(({ at }): SoundCue => ({ at, sound: 'candle' }));
  });
}

export function playHanamiSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-hanami-words',
    // The cherry trees of the sea are soft corals that branch like small trees, every tip a puff of pink polyps. They stand
    // on stones, so that their blossom shows over the sea folk. The lunch is a shell heaped with sea grapes, sponges and
    // weed; and where the petals fell, small pink jellies drift.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [
        { name: 'jelly-gold', pulse: 2000, style: 'filter:hue-rotate(-58deg) saturate(0.8) brightness(1.15)' },
        { name: 'jelly-gold', pulse: 2300, style: 'filter:hue-rotate(-66deg) saturate(0.5) brightness(1.3)' },
        { name: 'jelly-gold', pulse: 1800, style: 'filter:hue-rotate(-50deg) brightness(1.05)' },
      ], { count: 16, size: [0.035, 0.06], band: [0.36, 0.94], sink: [-0.02, 0.08] });
      const stands = standStill(scene, view, floor, room, [
        seaPile([{ name: 'sea-pillar', scale: 0.52 }, { name: 'coral-blossom' }], 0.13, 0.62),
        seaPile([{ name: 'sea-pillar', scale: 0.58 }, { name: 'shell-bowl', scale: 0.9 }], 0.5, 0.42),
        seaPile([{ name: 'sea-pillar', scale: 0.42 }, { name: 'coral-blossom', scale: 0.92 }], 0.87, 0.56),
      ]);
      swayTop(stands[0]!, 1.6, 3200);
      swayTop(stands[2]!, 1.6, 3600);
    },
    sounds: [1700, 2300, 2900, 3500].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}
