/**
 * Holi, the Hindu festival of colors: spring, play and forgiveness. Everyone ends up in every color, the cats too, and that is
 * the point of it. No gods in it.
 *
 * - New puzzle: clouds of colored powder burst over the board; or cats run by with water squirters.
 * - Win: a throng that starts out white and gets every color; or bands of powder rise into a rainbow. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat, catHold } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { seaGrowth } from '../../ui/sea-art';
import {
  SITTING, crossingPlan, dressedCat, fall, march, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type PowderVariant = ShuffleVariant<'powder'>;
export type PowderPlan = ScenePlan<PowderVariant>;

export const GULAL = ['#f0328c', '#ffc31f', '#1fa7e0', '#35b34a', '#8a4be0', '#ff7a1f'] as const;

/** A cloud of powder: soft puffs that open from one point. */
export function cloud(layer: HTMLElement, x: number, y: number, size: number, color: string, at: number, ms = 1500, className = 'season-spot'): void {
  for (let puff = 0; puff < 6; puff += 1) {
    const turn = (puff / 6) * Math.PI * 2 + 0.4;
    const wide = size * (0.62 + (puff % 3) * 0.12);
    const piece = fixedBox(`${className} holi-puff`, x, y, wide, wide);
    piece.style.setProperty('--gulal', color);
    layer.append(piece);
    const far = size * 0.36;
    animate(piece, [
      { opacity: 0, transform: 'scale(0.150)' },
      { opacity: 0.950, transform: `translate(${(Math.cos(turn) * far * 0.8).toFixed(1)}px, ${(Math.sin(turn) * far * 0.8).toFixed(1)}px) scale(0.9)`, offset: 0.2 },
      { opacity: 0, transform: `translate(${(Math.cos(turn) * far * 1.5).toFixed(1)}px, ${(Math.sin(turn) * far * 1.2 - size * 0.3).toFixed(1)}px) scale(1.5)` },
    ], at, ms, 'ease-out');
  }
}

export function planPowder(stage: SceneStage, random: Random = Math.random, variant: PowderVariant = 'powder'): PowderPlan {
  if (variant === 'squirters') {
    return crossingPlan(stage, random, variant, { aspect: 60 / 130, widest: 0.56, ms: 2500, every: 1850 }, ({ enterAt, exitAt }) => [0.14, 0.38, 0.62].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'splash' })), 0.75);
  }
  return spotPlan(stage, random, variant, { count: 14, per: 5, reach: 2.2, wait: 60 }, 'thud');
}

/** A cat that sits up with a brass squirter in both front paws, held out before it: 130 x 60, to our right. */
const squirterCat = (paint: number): string => {
  // The squirter where it always was in the picture, moved into the cat's own drawing: a paw on its handle, one on its barrel.
  const squirter =
    '<g transform="translate(-52 4)" stroke="#5e3f08" stroke-width="1.8" stroke-linejoin="round"><path d="M84 40 H112 V49 H84 Z" fill="#e0a93a"/><path d="M112 42 L122 43.5 V45.5 L112 47 Z" fill="#c98a1e"/><path d="M78 43 H84 V46 H78 Z M74 39 H78 V50 H74 Z" fill="#c98a1e"/><path d="M90 40 V49 M96 40 V49" fill="none"/></g>';
  const held = catHold(catCoat(paint), squirter, [[-1, [23.6, 48.6], [12.4, 44.6]], [1, [41, 49.6], [42.6, 41.4]]]);
  return svg('0 0 130 60', `<svg x="52" y="-4" width="50" height="64" overflow="visible">${dressedCat(paint, held, 'happy', 'up', { front: 'none' })}</svg>`);
};

export function playPowder(layer: HTMLElement, plan: PowderPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const size = stage.tiles[0]?.size ?? 30;
  if (plan.variant === 'powder') {
    const taken = playHits(layer, stage, cells, plan.hits, 'toss');
    for (const [index, { x, y, at }] of plan.spots.entries()) cloud(layer, x, y, size * 3.1, GULAL[(index * 5) % 6]!, at);
    return taken;
  }
  const taken = playHits(layer, stage, cells, plan.hits, 'knock');
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'squirter-cat', squirterCat(plan.paint + turn), 3, 0.05);
    march(box, pass.enterAt, span, 230);
    // A jet of colored water ahead of it, drop after drop.
    for (let drop = 0; drop < 26; drop += 1) {
      const share = lerp(0.04, 0.8, drop / 25);
      const at = pass.enterAt + share * span;
      const wide = pass.height * (0.13 + (drop % 3) * 0.040);
      const piece = fixedBox('season-spot holi-drop', lerp(pass.from, pass.to, share) + pass.way * pass.width * 0.45, pass.floor - pass.height * 0.27, wide, wide);
      piece.style.background = GULAL[(drop + turn) % 6]!;
      layer.append(piece);
      const far = pass.way * pass.width * lerp(0.35, 0.6, (drop % 5) / 4);
      animate(piece, [
        { opacity: 0, transform: 'scale(0.5)' },
        { opacity: 1, transform: `translate(${(far * 0.5).toFixed(1)}px, ${(-pass.height * 0.34).toFixed(1)}px)`, offset: 0.4, easing: 'ease-in' },
        { opacity: 0, transform: `translate(${far.toFixed(1)}px, ${(pass.height * 0.2).toFixed(1)}px) scale(2.2, 1.4)` },
      ], at, 620, 'ease-out');
    }
  }
  return taken;
}

/* ---------- The wins ---------- */

export const THRONG_MS = 7800;
export const BANDS_MS = 7600;

export interface ThrongPlan {
  cats: { x: number; height: number }[];
  bursts: { x: number; y: number; size: number; at: number; cat: number }[];
}

export function planThrong(view: Size, floor: number, random: Random): ThrongPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.62, view.width * 0.31), 40, 190);
  const count = clamp(Math.floor(view.width / (height * 0.86)), 3, 10);
  const cats = Array.from({ length: count }, (_, index) => ({ x: (view.width * (index + 0.5)) / count, height }));
  const total = Math.max(9, count * 2);
  return {
    cats,
    bursts: Array.from({ length: total }, (_, index) => {
      const cat = (index * 3 + Math.floor(index / count)) % count;
      const size = Math.min(height * 1.2, room * 0.7);
      return { x: cats[cat]!.x + (random() - 0.5) * height * 0.5, y: Math.max(floor - height * lerp(0.35, 0.9, random()), floor - room + size * 0.3), size, at: 1100 + index * (3600 / total), cat };
    }),
  };
}

/** Patches of color on the sitting cat, 50 x 64, one for each time it is hit. */
const PATCHES = ['M15 34 C20 30 26 34 24 40 C21 46 13 44 13 40 Z', 'M29 10 C35 8 39 13 37 17 C33 20 27 17 28 13 Z', 'M29 44 C36 41 41 47 38 53 C33 58 27 54 27 49 Z', 'M13 17 C16 12 22 13 21 18 C20 23 13 23 12 20 Z'] as const;

export function playThrong(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-holi', THRONG_MS, (scene, view, floor) => {
    const { cats, bursts } = planThrong(view, floor, random);
    const drawn = cats.map(({ x, height }, index) => {
      const marks = PATCHES.map((path, place) => `<path class="holi-mark" d="${path}" fill="${GULAL[(index * 2 + place) % 6]!}" opacity="0.850"/>`).join('');
      // White to begin with, as people dress for it.
      const cat = stand(scene, 'holi-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(4, marks)}</div>`);
      riseUp(cat, 200 + ((index * 5) % cats.length) * 90);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-13%) rotate(-4deg)' }, { transform: 'none' }, { transform: 'translateY(-13%) rotate(4deg)' }, { transform: 'none' }], 900 + index * 70, 980, 'ease-in-out', 6);
      return [...cat.querySelectorAll('.holi-mark')];
    });
    const hit = cats.map(() => 0);
    for (const [index, { x, y, size, at, cat }] of bursts.entries()) {
      cloud(scene, x, y, size, GULAL[(index * 5) % 6]!, at, 1700, 'season-prop');
      for (const mark of drawn[cat]!.slice(hit[cat]!, hit[cat]! + 2)) animate(mark, [{ opacity: 0 }, { opacity: 0.850 }], at + 180, 260);
      hit[cat]! += 2;
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 12), 28, 90), size: [4, 8], from: 1200, to: 5000, ms: 2300 }, (index) => ({ className: 'holi-grain', color: GULAL[index % 6]! }));
    return [...bursts.filter((_, index) => index % 2 === 0).map(({ at }): SoundCue => ({ at, sound: 'thud' })), ...Array.from({ length: 12 }, (_, beat): SoundCue => ({ at: 700 + beat * 480, sound: beat % 3 === 0 ? 'drum-low' : 'drum-slap' }))].sort((a, b) => a.at - b.at);
  });
}

export interface BandsPlan {
  bands: { radius: number; thick: number; at: number }[];
  center: { x: number; y: number };
  cats: { x: number; height: number }[];
}

export function planBands(view: Size, floor: number): BandsPlan {
  const room = roomUnder(floor);
  const outer = Math.min(room * 0.98, view.width * 0.47);
  const thick = outer * 0.095;
  const cat = clamp(Math.min(room * 0.42, view.width * 0.2), 30, 140);
  return {
    bands: GULAL.map((_, index) => ({ radius: outer - thick * (index + 0.5), thick, at: 700 + index * 260 })),
    center: { x: view.width / 2, y: floor },
    cats: [-1, 1].map((side) => ({ x: view.width / 2 + side * outer * 0.155, height: Math.min(cat, outer * 0.31) })),
  };
}

export function playBands(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-holi', BANDS_MS, (scene, view, floor) => {
    const { bands, center, cats } = planBands(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    // Each band is laid by puffs that go up one side and down the other.
    for (const [index, { radius, thick, at }] of bands.entries()) {
      const puffs = clamp(Math.round((radius * Math.PI) / (thick * 0.62)), 14, 46);
      for (let puff = 0; puff < puffs; puff += 1) {
        const turn = Math.PI * (1 - puff / (puffs - 1));
        const wide = thick * lerp(1.7, 2.2, random());
        const piece = fixedBox('season-prop holi-puff', center.x + Math.cos(turn) * radius, center.y - Math.sin(turn) * radius, wide, wide);
        piece.style.setProperty('--gulal', GULAL[index]!);
        scene.append(piece);
        animate(piece, [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 0.950, transform: 'scale(1.250)', offset: 0.5 }, { opacity: 0.9, transform: 'none' }], at + (puff / puffs) * 1500, 520, 'ease-out');
      }
    }
    for (const [index, { x, height }] of cats.entries()) {
      const marks = PATCHES.map((path, place) => `<path d="${path}" fill="${GULAL[(index * 3 + place) % 6]!}" opacity="0.850"/>`).join('');
      const cat = stand(scene, 'holi-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, marks)}</div>`);
      riseUp(cat, 300 + index * 180);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-10%)' }, { transform: 'none' }], 2900 + index * 240, 560, 'ease-in-out', 6);
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 16), 20, 70), size: [4, 8], from: 2400, to: 5200, ms: 2200 }, (index) => ({ className: 'holi-grain', color: GULAL[index % 6]! }));
    return [...bands.map(({ at }): SoundCue => ({ at, sound: 'gust' })), { at: 3000, sound: 'drum-low' }, { at: 3300, sound: 'drum-slap' }, { at: 3600, sound: 'drum-slap' }, { at: 3900, sound: 'drum-low' }];
  });
}

/** The tube sponge is painted red: the turns that give it the other colors of the powder. */
const SPONGE_TINTS = ['filter:hue-rotate(-32deg) saturate(1.1)', 'filter:hue-rotate(48deg) saturate(1.25) brightness(1.75)', 'filter:hue-rotate(200deg) brightness(1.1)', 'filter:hue-rotate(115deg)', 'filter:hue-rotate(-95deg) brightness(1.1)'] as const;

export function playHoliSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    // Sponges of every color stand on the sea floor, and the colors come from them: clouds of colored plankton.
    props: [0.07, 0.29, 0.52, 0.74, 0.94].map((at, index) => seaGrowth('sponge-tulip', at, 0.4 - (index % 2) * 0.07, index, SPONGE_TINTS[index]!)),
    drift: { count: 34, size: [6, 13], up: true, make: (index) => ({ className: 'holi-grain', color: GULAL[index % 6]! }) },
    sounds: [1300, 2000, 2700, 3400, 4100].map((at) => ({ at, sound: 'thud' as const })),
    // The clouds open in the water as ink does.
    more: ({ scene, view, room, floor }) => {
      const count = clamp(Math.round(view.width / 130), 5, 11);
      for (let index = 0; index < count; index += 1) {
        const size = Math.min(room * 0.5, view.width * 0.42);
        cloud(scene, (view.width * (((index * 3) % count) + 0.5)) / count, floor - room * lerp(0.3, 0.75, random()), size, GULAL[index % 6]!, 1200 + index * (3400 / count), 2600, 'season-prop holi-ink');
      }
    },
  }, random);
}
