/**
 * Fleas Navipaws (owner, 2026-12-26): a Christmas win. Cats in Santa hats sit in the snow and scratch, and the fleas they
 * have, in Santa hats of their own, hop from one hat to the next and wish everybody a merry one.
 */
import type { SoundCue, VoiceCue } from '../../audio/engine';
import { clamp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, sitShoulder, type FaceCoat } from '../../ui/pets';
import { animate, fixedBox, showWords } from '../../ui/scenes';
import { SITTING, WORDS, WORDS_Y, dressedCat, openScene, roomUnder, stand, svg, type Random } from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import { addSnow } from './christmas';

export const FLEAS_MS = 8200;
export const FLEAS_GREETING = 'Fleas Navipaws!';
/** How much a Santa hat stands over its cat, for a height of one. */
export const SANTA_OVER = 0.16;
const HOP_MS = 620;

const RED = 'fill="#d3202c" stroke="#5a0d14" stroke-width="1.5" stroke-linejoin="round"';
const FUR = 'fill="#fffaf0" stroke="#8b8078" stroke-width="1.2"';
/** For the sitting cat, 50 x 64. The tip hangs over to our right. */
const SANTA_HAT = `<path d="M12.6 9 C15 -3 27 -11 38 -6 C43 -3.6 45 1 44.6 5.4 C41 1.6 38.4 1.6 36.6 3 L37.4 9 Z" ${RED}/><circle cx="44.6" cy="7" r="3.5" ${FUR}/><rect x="10.6" y="6.4" width="28.8" height="6.4" rx="3.2" ${FUR}/>`;

/** A flea that means no harm, 50 x 44, facing right: long hind legs to hop with, a big eye, and a Santa hat. */
const FLEA = svg(
  '0 0 50 44',
  '<g fill="none" stroke="#3d1d0e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 30 L6 22 L3 41 H8 M22 33 L15 28 L14 41 H18 M29 34 V41 H33 M34 32 L39 41 H42"/><path d="M41 19 C44 15 46 14 48 14"/></g>' +
    '<path d="M5 24 C6 12 20 8 31 12 C41 14 46 21 44 27 C42 34 32 36 22 35 C11 35 4 31 5 24 Z" fill="#a8582a" stroke="#3d1d0e" stroke-width="2"/>' +
    '<path d="M13 14.6 C10 21 11 28 15 33.6 M21 11.6 C18.4 19 19 28 22.6 34.6" fill="none" stroke="#6f3515" stroke-width="2" stroke-linecap="round"/>' +
    '<circle cx="35" cy="21" r="5" fill="#fffbe8" stroke="#3d1d0e" stroke-width="1.4"/><circle cx="36.6" cy="21.4" r="2.2" fill="#1d1412"/><path d="M34 29.6 C37 31.6 40 31 41.6 28.6" fill="none" stroke="#3d1d0e" stroke-width="1.6" stroke-linecap="round"/>' +
    `<path d="M25 11.4 C24 3 14 -3 7 2 C5 4 5 6.6 6 8.4 C9 5.6 13 6.4 15.6 11 Z" ${RED}/><circle cx="6.4" cy="9" r="3.1" ${FUR}/><path d="M14.6 11.6 C20 8.4 29 9 35.6 13" fill="none" stroke="#8b8078" stroke-width="6" stroke-linecap="round"/><path d="M14.6 11.6 C20 8.4 29 9 35.6 13" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>`,
);

/** One paw is up behind the ear on that side, and goes to and fro there. */
function scratching(coat: FaceCoat, side: 1 | -1): string {
  const [x, y] = sitShoulder(side);
  return `<g class="flea-scratch" style="transform-origin:${x}px ${y}px">${catArm(coat, [x, y], [25 + side * 15.4, 17.5], { elbow: [25 + side * 21.5, 32] })}</g>`;
}

export interface Hop {
  at: number;
  x: number;
  y: number;
}

export interface FleasPlan {
  cats: { x: number; height: number; side: 1 | -1 }[];
  flea: number;
  /** Where each flea lands, and when: in from one side of the page, over the hats, and out at the other. */
  fleas: { hops: Hop[]; way: 1 | -1 }[];
  /** How high a hop goes over the place it comes from. */
  high: number;
}

export function planFleas(view: Size, floor: number): FleasPlan {
  const room = roomUnder(floor);
  // Under the words there is room for the cat, its hat, and a flea in the air over that.
  const height = clamp(Math.min(room * 0.52, view.width * 0.32), 40, 190);
  const count = clamp(Math.floor(view.width / (height * 1.15)), 3, 5);
  const gap = view.width / count;
  const cats = Array.from({ length: count }, (_, index) => ({ x: gap * (index + 0.5), height, side: (index % 2 === 0 ? 1 : -1) as 1 | -1 }));
  const flea = clamp(height * 0.34, 18, 56);
  const hat = floor - height * (1 + SANTA_OVER * 0.55);
  const high = Math.max(6, Math.min(height * 0.5, hat - flea * 0.9 - (WORDS + 10)));
  const fleas = Array.from({ length: 5 }, (_, index) => {
    const way = (index % 2 === 0 ? 1 : -1) as 1 | -1;
    // Out of step with each other, so that no two are in one place.
    const start = 700 + index * 840;
    // From hat to hat, and between two cats once on the ground.
    const places = cats.flatMap(({ x }, at) => [{ x, y: hat }, ...(at < count - 1 ? [{ x: x + gap / 2, y: floor - 2 }] : [])]);
    const all = [{ x: -flea * 1.5, y: floor - 2 }, ...places, { x: view.width + flea * 1.5, y: floor - 2 }];
    const hops = (way === 1 ? all : all.reverse()).map(({ x, y }, hop) => ({ at: start + hop * HOP_MS, x, y }));
    return { hops, way };
  });
  return { cats, flea, fleas, high };
}

function hopAlong(scene: HTMLElement, { hops, way }: FleasPlan['fleas'][number], size: number, high: number): void {
  const box = fixedBox('season-prop flea', 0, 0, size, size * 0.88);
  box.innerHTML = `<div class="season-fill">${FLEA}</div>`;
  if (way === -1) box.firstElementChild!.setAttribute('style', 'transform:scaleX(-1)');
  scene.append(box);
  const [first, last] = [hops[0]!, hops.at(-1)!];
  const long = last.at - first.at;
  const frames: Keyframe[] = [];
  const steps = 8;
  for (const [index, to] of hops.entries()) {
    const from = hops[index - 1];
    if (!from) continue;
    // The arc is as high over the higher of the two places.
    const top = Math.min(from.y, to.y) - high;
    for (let step = index === 1 ? 0 : 1; step <= steps; step += 1) {
      const share = step / steps;
      const base = from.y + (to.y - from.y) * share;
      const bend = (from.y + to.y) / 2 - top;
      const y = base - 4 * share * (1 - share) * bend;
      const squash = step === steps || step === 0 ? 'scale(1.15, 0.75)' : `rotate(${(way * (share - 0.5) * 50).toFixed(0)}deg)`;
      frames.push({
        offset: clamp((from.at + (to.at - from.at) * share - first.at) / long, 0, 1),
        transform: `translate(${(from.x + (to.x - from.x) * share).toFixed(1)}px, ${(y - size * 0.44).toFixed(1)}px) ${squash}`,
      });
    }
  }
  animate(box, frames, first.at, long);
}

/** The cats, their hats and the fleas, without the words: also the Daily Puzzle's win on December 25 (src/daily/12/12-25.ts). */
export function drawFleas(scene: HTMLElement, view: Size, floor: number, random: Random = Math.random): (SoundCue | VoiceCue)[] {
  const plan = planFleas(view, floor);
  addSnow(scene, { width: view.width, height: floor }, FLEAS_MS + 2600, clamp(Math.round(view.width / 14), 26, 70), random);
  const paint = Math.floor(random() * CAT_FACES.length);
  for (const [index, { x, height, side }] of plan.cats.entries()) {
    const coat = catCoat(paint + index * 3);
    const cat = stand(scene, 'flea-cat', x, floor, height * SITTING, height, dressedCat(paint + index * 3, SANTA_HAT + scratching(coat, side), 'happy', 'up', { front: side === 1 ? 'left' : 'right' }));
    const paw = cat.querySelector('.flea-scratch');
    if (paw) animate(paw, [{ rotate: `${side * 5}deg` }, { rotate: `${side * -9}deg` }, { rotate: `${side * 5}deg` }], 900 + index * 180, 190, 'ease-in-out', 46);
    animate(cat, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${side * 2.6}deg)` }, { transform: 'rotate(0deg)' }], 900 + index * 180, 380, 'ease-in-out', 23);
  }
  for (const flea of plan.fleas) hopAlong(scene, flea, plan.flea, plan.high);
  const landings = plan.fleas.slice(0, 2).flatMap(({ hops }) => hops.slice(1, -1).map(({ at }): SoundCue => ({ at, sound: 'jingle' })));
  const cues: (SoundCue | VoiceCue)[] = [...landings, { at: 1100, sound: 'scuttle' }, { at: 2900, sound: 'scuttle' }, { at: 4700, sound: 'scuttle' }, { at: 1600, voice: 'meow', rate: 1, level: 0.5 }, { at: 5200, voice: 'trill', rate: 1, level: 0.5 }];
  return cues.sort((a, b) => a.at - b.at);
}

export function playFleas(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-fleas', FLEAS_MS, (scene, view, floor) => {
    const cues = drawFleas(scene, view, floor, random);
    showWords(scene, WORDS_Y, FLEAS_GREETING, '', 1500, FLEAS_MS - 300, 'is-christmas');
    return cues;
  });
}
