/**
 * Juneteenth, June 19: the end of slavery, and a celebration with music, food and family. Never a joke, and nothing here shows
 * slavery.
 *
 * - New puzzle: a brass band goes by, playing a march, and the tiles dance off after it; or stars burst over the board and lift the tiles.
 * - Win: the star of Texas in a burst over the horizon, which stands for a new beginning, with the whole town looking on. The
 *   market and the party in the park are in june-fair.ts.
 */
import { TUNE_BEATS, tuneCue, type EngineCue, type SoundCue } from '../../audio/engine';
import { clamp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catHold, sitShoulder, type ArmLook, type FaceCoat, type Reach, type SitPose } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { artWide, glide, paintedHat, seaPile, standStill } from '../../ui/sea-art';
import {
  WORDS_Y, crossingPlan, dressedCat, fall, march, openScene, passBox, playHits, playUnderSea, roomUnder, spotBox, spotPlan, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { planCrowd, playCrowd, wave, type CrowdRow } from './june-crowd';

export type SecondLineVariant = ShuffleVariant<'second-line'>;
export type SecondLinePlan = ScenePlan<SecondLineVariant> & { engines?: EngineCue[] };

/** They step to the march they play. */
const BEAT = TUNE_BEATS.brassBand;
/** The band, three cats side by side: 170 x 84. */
export const BAND_ASPECT = 84 / 170;

export function planSecondLine(stage: SceneStage, random: Random = Math.random, variant: SecondLineVariant = 'brass-band'): SecondLinePlan {
  if (variant === 'stars') return spotPlan(stage, random, variant, { count: 15, per: 4, reach: 2.4, wait: 120 }, 'pluck');
  const plan = crossingPlan(stage, random, variant, { aspect: BAND_ASPECT, widest: 0.74, ms: 2700, every: 1850, start: 100 }, () => []);
  // The march goes on from the first of the band to the last.
  const from = Math.min(...plan.passes.map(({ enterAt }) => enterAt));
  const to = Math.max(...plan.passes.map(({ exitAt }) => exitAt));
  return { ...plan, engines: plan.passes.length > 0 ? [tuneCue('brassBand', from, to - from)] : [] };
}

const BRASS = 'fill="#f0b93a" stroke="#6d480c" stroke-width="1.6" stroke-linejoin="round"';
const INK = '#1d1d2b';
/** A band cat holds its horn or drum in its front legs, as arms in the sleeves of its jacket. Its hind paws march. */
const MARCHING: SitPose = { front: 'none' };
const sleeves = (color: string): ArmLook => ({ sleeve: { fill: color, line: INK } });
const carry = (coat: FaceCoat, color: string, thing: string, arms: readonly Reach[]) => catHold(coat, thing, arms, sleeves(color));
const tube = (d: string) => `<path d="${d}" fill="none" stroke="#6d480c" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f0b93a" stroke-width="2.6" stroke-linecap="round"/>`;
/** A band cap with a gold badge, and a sash. */
const CAP = (color: string) =>
  `<path d="M13 9 C13 -1 37 -1 37 9 L38 12 H12 Z" fill="${color}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 11 C20 8.5 36 8.5 43 13 C36 14.5 20 15 14 11 Z" fill="${INK}"/><circle cx="25" cy="5.5" r="2.4" fill="#f0b93a"/>`;
const VEST = (color: string) => `<path d="M14 33 C10 40 9 49 10 56 C18 59 32 59 40 56 C41 49 40 40 36 33 C30 36.5 20 36.5 14 33 Z" fill="${color}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M25 37 V57" stroke="#f0b93a" stroke-width="1.8" stroke-dasharray="1 4" stroke-linecap="round"/>`;
/** The trumpet at the mouth, a paw under it either side of the valves. */
const TRUMPET = (coat: FaceCoat) =>
  `${VEST('#b3202c')}${CAP('#b3202c')}<g class="band-horn">` +
  carry(
    coat,
    '#b3202c',
    `<path d="M36 30 V35 H47 V30" fill="none" stroke="#6d480c" stroke-width="1.8"/><path d="M29 26 H52 L66 17 V37 L52 30 H29 Z" ${BRASS}/><path d="M38 26 V21 M42 26 V21 M46 26 V21" stroke="#6d480c" stroke-width="2" stroke-linecap="round"/>`,
    [[-1, [33.6, 31.6], [22.5, 42.5]], [1, [46.6, 31.8], [43.5, 41.5]]],
  ) +
  '</g>';
/**
 * The trombone, mouthpiece at the mouth: the slide runs out ahead, the tube comes back under the chin, goes round behind
 * the head and ends in the bell beside it. One paw holds the tube under the chin, the other the bar of the slide.
 */
const TROMBONE_BELL = `<g class="band-horn">${tube('M30 33.6 H15.5 C6.5 33.6 6.5 17.5 15.5 17.5 H44')}<path d="M43 16 C48 16 52.5 14.6 57 9.6 V25.4 C52.5 20.4 48 19 43 19 Z" ${BRASS}/></g>`;
const TROMBONE = (coat: FaceCoat) =>
  `${VEST('#1f3f8f')}${CAP('#1f3f8f')}<g class="band-horn">` +
  carry(coat, '#1f3f8f', tube('M30 33.6 H16.5'), [[-1, [23.4, 36], [11.5, 44.5]]]) +
  carry(
    coat,
    '#1f3f8f',
    `${tube('M28 27 H60 C65.6 27 65.6 33.6 60 33.6 H30')}<path d="M46.4 27 V33.6" stroke="#6d480c" stroke-width="2.2"/><path d="M29.6 25.4 L26.4 24.4 V29.6 L29.6 28.6 Z" ${BRASS}/>`,
    [[1, [46.4, 30.4], [44, 41.5]]],
  ) +
  '</g>';
/** The big drum in front of the belly: one arm round its rim, the other swings the beater from the shoulder. */
const BASS_DRUM = (coat: FaceCoat) => {
  const [paw, elbow, shoulder] = [[7.4, 46.2], [6.6, 38.4], sitShoulder(-1)] as const;
  return (
    `${VEST('#b3202c')}${CAP('#b3202c')}<g stroke="${INK}" stroke-width="1.8"><circle cx="27" cy="48" r="13.5" fill="#fff8ea"/><circle cx="27" cy="48" r="13.5" fill="none" stroke="#1f3f8f" stroke-width="3.6"/></g>` +
    '<path d="M27 39.6 L29.2 45.5 L35.4 45.7 L30.4 49.5 L32.2 55.6 L27 52 L21.8 55.6 L23.6 49.5 L18.6 45.7 L24.8 45.5 Z" fill="#b3202c"/>' +
    catArm(coat, sitShoulder(1), [39.8, 50.6], { ...sleeves('#b3202c'), elbow: [45, 42.6] }) +
    `<g class="band-beat" style="transform-origin:${shoulder[0]}px ${shoulder[1]}px">` +
    carry(coat, '#b3202c', `<path d="M6.4 42 L11.2 54.2" stroke="#6b4522" stroke-width="2.6" stroke-linecap="round"/><circle cx="11.8" cy="55.6" r="3.5" fill="#d8c39a" stroke="#6b4522" stroke-width="1.4"/>`, [[-1, paw, elbow]]) +
    '</g>'
  );
};

/** The band to our right: drum, trombone and trumpet. */
export function bandSvg(paint: number): string {
  const cat = (x: number, coat: number, kit: (coat: FaceCoat) => string, index: number, under = '') =>
    `<g class="band-cat" style="--turn:${index}"><svg x="${x}" y="20" width="50" height="64" overflow="visible">${dressedCat(coat, kit(catCoat(coat)), 'happy', 'up', { ...MARCHING, under })}</svg></g>`;
  return svg('0 0 170 84', cat(0, paint, BASS_DRUM, 0) + cat(50, paint + 2, TROMBONE, 1, TROMBONE_BELL) + cat(106, paint + 4, TRUMPET, 2));
}

export function playMusicians(box: Element, from: number, ms: number): void {
  const steps = Math.ceil(ms / (BEAT * 2));
  for (const [index, cat] of [...box.querySelectorAll('.band-cat')].entries()) {
    animate(cat, [{ transform: 'none' }, { transform: 'translateY(-7px) rotate(-3deg)' }, { transform: 'none' }, { transform: 'translateY(-7px) rotate(3deg)' }, { transform: 'none' }], from + index * 70, BEAT * 2, 'ease-in-out', steps);
    march(cat, from + index * 70, ms, BEAT);
  }
  for (const horn of box.querySelectorAll('.band-horn')) animate(horn, [{ rotate: '3deg' }, { rotate: '-9deg' }, { rotate: '3deg' }], from, BEAT * 2, 'ease-in-out', steps);
  for (const beat of box.querySelectorAll('.band-beat')) animate(beat, [{ rotate: '0deg' }, { rotate: '-26deg' }, { rotate: '0deg' }], from, BEAT, 'ease-in-out', Math.ceil(ms / BEAT));
}

/** A star of five points in a burst of twelve, 60 x 60. */
export function starBurst(star: string, rays: string, line: string): string {
  const points = (count: number, far: number, near: number) =>
    Array.from({ length: count * 2 }, (_, index) => {
      const turn = (index * Math.PI) / count;
      const length = index % 2 === 0 ? far : near;
      return `${(30 + Math.sin(turn) * length).toFixed(1)} ${(30 - Math.cos(turn) * length).toFixed(1)}`;
    }).join(' L');
  return svg('0 0 60 60', `<path d="M${points(12, 29, 19)} Z" fill="${rays}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${points(5, 17, 7)} Z" fill="${star}" stroke="${line}" stroke-width="1.4" stroke-linejoin="round"/>`);
}

const STAR_LOOKS = [['#ffffff', '#c8232c', '#5c0d14'], ['#ffffff', '#1f3f8f', '#0f1f4c'], ['#c8232c', '#ffffff', '#5c0d14']] as const;

export function playSecondLine(layer: HTMLElement, plan: SecondLinePlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'stars' ? 'lift' : 'follow');
  for (const pass of plan.passes) playMusicians(passBox(layer, pass, 'second-line', bandSvg(plan.paint)), pass.enterAt, pass.exitAt - pass.enterAt);
  const size = (stage.tiles[0]?.size ?? 30) * 2.7;
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const [star, rays, line] = STAR_LOOKS[index % STAR_LOOKS.length]!;
    const box = spotBox(layer, 'june-star', x, y, size, size, starBurst(star, rays, line), at, 1150);
    animate(box, [{ rotate: '-30deg' }, { rotate: '20deg' }], at, 1150, 'ease-out');
  }
  return taken;
}

/* ---------- The wins ---------- */

export const HORIZON_MS = 7600;
export const JUNE_GREETING = 'Happy Juneteenth!';

export interface HorizonPlan {
  star: { x: number; y: number; size: number };
  /** The top of the curve of the land. */
  land: number;
  crowd: CrowdRow[];
}

export function planHorizon(view: Size, floor: number): HorizonPlan {
  const room = roomUnder(floor);
  const land = floor - room * 0.3;
  const size = clamp(Math.min(room * 0.78, view.width * 0.7), 60, 420);
  const front = clamp(Math.min(room * 0.26, view.width * 0.18), 30, 112);
  return {
    star: { x: view.width / 2, y: floor - room + size / 2, size },
    land,
    crowd: planCrowd(view.width, floor, front, 2, room * 0.085),
  };
}

export function playHorizon(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-horizon', HORIZON_MS, (scene, view, floor) => {
    const { star, land, crowd } = planHorizon(view, floor);
    const glow = fixedBox('june-glow', star.x, star.y, star.size * 1.9, star.size * 1.9);
    scene.append(glow);
    animate(glow, [{ opacity: 0 }, { opacity: 1 }], 900, 1400, 'ease-out');
    const rays = fixedBox('june-rays', star.x, star.y, star.size, star.size);
    rays.innerHTML = starBurst('#ffffff', '#ffffff', '#9fb4e6');
    scene.append(rays);
    // It comes up over the horizon, opens and turns slowly on.
    animate(rays, [{ transform: `translateY(${(land - star.y + star.size * 0.2).toFixed(1)}px) scale(0.12)` }, { transform: 'scale(1.06)', offset: 0.8 }, { transform: 'none' }], 500, 1700, 'cubic-bezier(0.3, 0.6, 0.3, 1)');
    animate(rays, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.15)' }, { filter: 'brightness(1)' }], 2300, 1500, 'ease-in-out', 3);
    const hill = document.createElement('div');
    hill.className = 'june-land';
    hill.style.cssText = `left:-10%;right:-10%;top:${land.toFixed(1)}px;height:${((floor - land) * 2.4).toFixed(1)}px`;
    scene.append(hill);
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 22), 16, 46), size: [6, 11], from: 1900, to: 4300, ms: 2800 }, (index) => ({ className: 'june-paper', color: ['#ffffff', '#f0b93a', '#c8232c'][index % 3]! }));
    playCrowd(scene, crowd, Math.floor(random() * CAT_FACES.length), 1300, HORIZON_MS, 3);
    wave(scene, HORIZON_MS);
    showWords(scene, WORDS_Y, JUNE_GREETING, '', 2300, HORIZON_MS - 300, 'is-juneteenth');
    return [700, 1100, 1500, 1900].map((at): SoundCue => ({ at, sound: 'pluck' })).concat([{ at: 2300, sound: 'horn' }]);
  });
}

export function playJuneSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: JUNE_GREETING,
    words: 'is-juneteenth',
    hat: paintedHat('hat-cap'),
    // The drums are the sea folk's own: a parade drum with its star, each up on stones. The bursts of stars are feather
    // stars with their arms out all round, in red, white and blue, that swim slowly.
    more: ({ scene, view, floor, room }) => {
      standStill(scene, view, floor, room, [
        seaPile([{ name: 'sea-pillar', scale: 0.5 }, { name: 'drum-star' }], 0.11, 0.48),
        seaPile([{ name: 'sea-pillar', scale: 0.36 }, { name: 'drum-star', scale: 0.86 }], 0.91, 0.38),
      ]);
      const size = Math.min(room * 0.26, (view.width * 0.28) / artWide('feather-rosette'));
      glide(scene, [
        { name: 'feather-rosette', x: view.width * 0.25, y: floor - room * 0.74, size, dx: 12, dy: -8, at: 500 },
        { name: 'feather-rosette', x: view.width * 0.5, y: floor - room * 0.6, size: size * 0.8, dx: -8, dy: -12, at: 700, style: 'filter:saturate(0) brightness(2.7) contrast(0.8)' },
        { name: 'feather-rosette', x: view.width * 0.76, y: floor - room * 0.78, size, dx: -12, dy: -6, at: 900, style: 'filter:hue-rotate(225deg) brightness(1.1)' },
      ]);
    },
    drift: { count: 24, size: [7, 13], up: true, make: (index) => ({ className: 'sea-bead', color: ['#ffffff', '#f0b93a', '#e8505b'][index % 3]! }) },
    sounds: [1900, 2320, 2740, 3160, 3580, 4000, 4420, 4840].map((at, index) => ({ at, sound: index % 4 === 0 ? 'horn' : index % 2 === 0 ? 'drum-low' : 'snare' })),
  }, random);
}
