/**
 * Nowruz, the new year at the first day of spring, kept from Iran to Central Asia and by families all over the world.
 * Calm and bright: the haft-sin table is never knocked over, and no cat is on it.
 *
 * - New puzzle: cats leap over small fires, as people do on the last Wednesday of the old year; or goldfish swim by with
 *   blossom around them.
 * - Win: the haft-sin table is laid, one thing after another; or a spring garden opens. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSideSvg, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { seaDrift, seaGrowth, seaPile, standStill } from '../../ui/sea-art';
import {
  SITTING, crossingPlan, fall, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, stand, svg, swing,
  type Pass, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type LeapVariant = ShuffleVariant<'leaping'>;
export type LeapPlan = ScenePlan<LeapVariant>;


/** A small fire on crossed sticks, 60 x 60. Its `leap-flame` groups flicker. */
const FIRE = svg(
  '0 0 60 60',
  '<g stroke="#3f2411" stroke-width="7" stroke-linecap="round"><path d="M10 54 L50 46 M50 54 L10 46"/></g><g stroke="#8a5a2c" stroke-width="3.6" stroke-linecap="round"><path d="M10 54 L50 46 M50 54 L10 46"/></g><g class="leap-flame"><path d="M30 6 C34 18 48 24 46 38 C45 48 38 51 30 51 C22 51 15 48 14 38 C13 28 22 24 22 14 C26 17 27 21 27 24 C30 20 31 13 30 6 Z" fill="#f0752a"/></g><g class="leap-flame"><path d="M31 24 C33 31 41 34 39 42 C38 48 34 50 30 50 C25 50 21 47 21 42 C21 36 26 34 27 28 C29 30 30 32 30 33 C31 31 31 28 31 24 Z" fill="#ffd05a"/></g>',
);

/** A goldfish to our right, 60 x 40, with a `gold-tail`. */
const GOLDFISH = svg(
  '0 0 60 40',
  '<g class="gold-tail"><path d="M20 20 C12 10 4 8 1 9 C4 14 5 17 5 20 C5 23 4 27 1 32 C6 32 14 29 20 20 Z" fill="#ffb14e" stroke="#9a3d0c" stroke-width="1.8" stroke-linejoin="round"/></g><path d="M30 9 C34 1 44 2 46 9 Z M32 31 C34 38 42 38 42 31 Z" fill="#ffb14e" stroke="#9a3d0c" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 20 C22 8 42 4 56 18 C57 20 57 21 56 22 C42 36 22 32 16 20 Z" fill="#f2711c" stroke="#9a3d0c" stroke-width="1.8"/><path d="M22 18 C30 11 40 10 47 13" fill="none" stroke="#ffc27a" stroke-width="2.6" stroke-linecap="round"/><path d="M44 12 C40 17 40 23 44 28" fill="none" stroke="#9a3d0c" stroke-width="1.6"/><circle cx="50" cy="17" r="2.6" fill="#ffffff"/><circle cx="50.6" cy="17" r="1.5" fill="#1d120a"/>',
);

/** A blossom from the front, 40 x 40. */
export const blossom = (color: string): string =>
  svg('0 0 40 40', `<g fill="${color}" stroke="#a84a6b" stroke-width="1.2">${[0, 72, 144, 216, 288].map((turn) => `<path transform="rotate(${turn} 20 20)" d="M20 20 C12 14 13 3 18 3 L20 6 L22 3 C27 3 28 14 20 20 Z"/>`).join('')}</g><circle cx="20" cy="20" r="3.8" fill="#ffe08a" stroke="#a8761f" stroke-width="1"/>`);
const PINKS = ['#ffd3e0', '#ffb9cf', '#fff1f5'] as const;

export function planLeaps(stage: SceneStage, random: Random = Math.random, variant: LeapVariant = 'over-the-fire'): LeapPlan {
  if (variant === 'goldfish') {
    return crossingPlan(stage, random, variant, { aspect: 80 / 170, widest: 0.62, ms: 2900, every: 1750, order: 'sides' }, ({ enterAt, exitAt }) => [0.2, 0.5, 0.8].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'bubble' })), 0.42);
  }
  return crossingPlan(stage, random, variant, { aspect: 0.6, widest: 0.42, fill: 0.62, ms: 2600, every: 1900 }, (pass) => leapsOf(pass).map(({ up }): SoundCue => ({ at: lerp(pass.enterAt, pass.exitAt, up), sound: 'hop' })), 0.4);
}

/** How high a cat goes over a fire, for a height of one; the fire is FIRE_TALL high. */
export const LEAP_UP = 1.25;
export const FIRE_TALL = 0.58;

/** The moment each leap begins and ends, as shares of the way: the middle of it is over a fire. */
export function leapsOf(pass: Pick<Pass, 'from' | 'to' | 'width'>): { up: number; over: number; down: number }[] {
  const way = Math.max(1, Math.abs(pass.to - pass.from));
  // A narrow board has fewer fires, so that there is ground to run on between them.
  const count = clamp(Math.round(way / (pass.width * 2.6)), 1, 3);
  // Long enough for the whole cat to be past the flames before it comes down.
  const half = Math.min(0.4 / count, (pass.width * 1.08) / way);
  return Array.from({ length: count }, (_, leap) => (leap + 0.5) / count).map((over) => ({ up: over - half, over, down: over + half }));
}

/** A cat that runs up to each fire, leaps right over it, stretched out, and runs on (owner, 2026-12-23). */
function leapingCat(layer: HTMLElement, pass: Pass, paint: number): void {
  const { way, from, to, enterAt, exitAt, floor, width, height } = pass;
  const span = exitAt - enterAt;
  const box = fixedBox('season-pass leaping-cat', 0, floor - height / 2, width, height);
  box.innerHTML = catSideSvg(paint);
  layer.append(box);
  const leaps = leapsOf(pass);
  const at = (share: number, up = 0, turn = 0, low = 1): Keyframe => ({
    offset: share,
    transform: `translate(${lerp(from, to, share).toFixed(1)}px, ${(-height * up).toFixed(1)}px) scaleX(${way}) rotate(${turn.toFixed(1)}deg) scaleY(${low})`,
  });
  const frames = [at(0)];
  for (const { up, down } of leaps) {
    // It ducks, springs, is level at the top, and lands on its front paws.
    frames.push(at(up - (down - up) * 0.09), at(up, 0, 0, 0.84));
    for (let step = 1; step < 10; step += 1) {
      const u = step / 5 - 1;
      frames.push(at(lerp(up, down, step / 10), LEAP_UP * (1 - u * u), 58 * u * (1 - u * u)));
    }
    frames.push(at(down, 0, 0, 0.88), at(down + (down - up) * 0.09));
  }
  frames.push(at(1));
  animate(box, frames, enterAt, span);
  animate(box, [{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.94 }, { opacity: 0 }], enterAt, span);
  for (const [index, leg] of [...box.querySelectorAll('.pet-leg')].entries()) {
    const hind = index % 2 === 0;
    const near = index > 1 ? 1 : -1;
    const turns: Keyframe[] = [];
    const run = (start: number, end: number) => {
      const steps = Math.max(1, Math.round(((end - start) * span) / 120));
      for (let step = 0; step < steps; step += 1) turns.push({ offset: lerp(start, end, step / steps), rotate: `${(step % 2 === 0 ? 1 : -1) * (hind ? 1 : -1) * 26 + near * 5}deg`, easing: 'ease-in-out' });
    };
    let ground = 0;
    for (const { up, down } of leaps) {
      run(ground, up);
      turns.push({ offset: up, rotate: `${hind ? 34 : -14}deg` });
      // In the air the legs do not walk: the front ones reach ahead, the hind ones trail.
      turns.push({ offset: lerp(up, down, 0.22), rotate: `${(hind ? 58 : -52) + near * 5}deg` }, { offset: lerp(up, down, 0.62), rotate: `${(hind ? 52 : -56) + near * 5}deg` });
      turns.push({ offset: down, rotate: `${hind ? -12 : -8}deg` });
      ground = Math.min(1, down + 0.002);
    }
    run(ground, 1);
    turns.push({ offset: 1, rotate: '0deg' });
    animate(leg, turns, enterAt, span);
  }
}

function flicker(fire: Element, from: number, ms: number): void {
  for (const [index, flame] of [...fire.querySelectorAll('.leap-flame')].entries()) {
    const beat = 230 + index * 70;
    animate(flame, [{ transform: 'none' }, { transform: 'scaleY(1.140) skewX(5deg)' }, { transform: 'scaleY(0.9) skewX(-4deg)' }, { transform: 'none' }], from, beat, 'ease-in-out', Math.ceil(ms / beat));
  }
}

export function playLeaps(layer: HTMLElement, plan: LeapPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const fish = plan.variant === 'goldfish';
  const taken = playHits(layer, stage, cells, plan.hits, fish ? 'follow' : 'toss');
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    if (fish) {
      const one = (x: number, y: number, wide: number) => `<svg x="${x}" y="${y}" width="${wide}" height="${(wide * 2) / 3}" overflow="visible">${GOLDFISH}</svg>`;
      const box = passBox(layer, pass, 'gold-school', svg('0 0 170 80', one(88, 14, 78) + one(28, 0, 56) + one(34, 42, 54)), 2, 0.05);
      swing(box.querySelectorAll('.gold-tail'), pass.enterAt, span, 340, 16);
      // Blossom in their wake.
      for (let index = 0; index < 8; index += 1) {
        const share = lerp(0.12, 0.86, index / 7);
        const size = pass.height * (0.24 + (index % 3) * 0.05);
        const flower = fixedBox('season-spot', lerp(pass.from, pass.to, share), pass.floor - pass.lane * (0.25 + ((index * 5) % 7) / 12), size, size);
        flower.innerHTML = blossom(PINKS[index % 3]!);
        layer.append(flower);
        animate(flower, [{ opacity: 0, transform: 'scale(0.2) rotate(-60deg)' }, { opacity: 1, transform: 'scale(1) rotate(10deg)', offset: 0.35 }, { opacity: 0, transform: `translateY(${(size * 1.4).toFixed(1)}px) rotate(90deg)` }], pass.enterAt + share * span, 1300, 'ease-out');
      }
      continue;
    }
    // A fire under the top of every leap.
    for (const { over } of leapsOf(pass)) {
      const x = lerp(pass.from, pass.to, over);
      const size = pass.height * FIRE_TALL;
      const fire = fixedBox('season-spot leap-fire', x, pass.floor - size / 2, size, size);
      fire.innerHTML = FIRE;
      layer.append(fire);
      const from = pass.enterAt - 250;
      animate(fire, [{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 1, transform: 'none', offset: 0.12 }, { opacity: 1, transform: 'none', offset: 0.86 }, { opacity: 0, transform: 'scale(0.5)' }], from, span + 500);
      flicker(fire, from, span + 500);
    }
    leapingCat(layer, pass, plan.paint + turn);
  }
  return taken;
}

/* ---------- The wins ---------- */

export const TABLE_SEVEN_MS = 8800;
export const GARDEN_MS = 7800;

/** The seven things whose names begin with the letter sin, 60 x 60 each, standing on the lower edge. */
const dish = (color: string, body: string) => `${body}<path d="M8 36 H52 C52 50 44 57 30 57 C16 57 8 50 8 36 Z" fill="${color}" stroke="#1f3a4a" stroke-width="2"/><path d="M12 42 C24 46 36 46 48 42" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.7"/>`;
const SABZEH = svg('0 0 60 60', dish('#2f8fa3', `<g stroke-linecap="round" fill="none" stroke-width="2.6">${Array.from({ length: 15 }, (_, index) => `<path d="M${11 + index * 2.7} 37 C${10 + index * 2.7} 26 ${9 + index * 3} 18 ${7 + index * 3.3} ${9 + ((index * 7) % 5)}" stroke="${index % 2 ? '#3f9b45' : '#62bb52'}"/>`).join('')}</g><path d="M9 31 H51" stroke="#d1353c" stroke-width="3.6"/><path d="M30 31 L22 25 V37 Z M30 31 L38 25 V37 Z" fill="#d1353c"/>`));
const SAMANU = svg('0 0 60 60', dish('#c8553f', '<ellipse cx="30" cy="36" rx="21" ry="5" fill="#8a5222" stroke="#1f3a4a" stroke-width="2"/><g fill="#f3e2b8"><circle cx="24" cy="35" r="2"/><circle cx="31" cy="37" r="2"/><circle cx="37" cy="35" r="2"/></g>'));
const SENJED = svg('0 0 60 60', dish('#e0a93a', '<g fill="#b9541f" stroke="#5e2408" stroke-width="1.6"><ellipse cx="18" cy="32" rx="7" ry="5"/><ellipse cx="42" cy="32" rx="7" ry="5"/><ellipse cx="30" cy="33" rx="7" ry="5"/><ellipse cx="24" cy="25" rx="7" ry="5"/><ellipse cx="36" cy="25" rx="7" ry="5"/><ellipse cx="30" cy="18" rx="7" ry="5"/></g>'));
const SIR = svg('0 0 60 60', '<path d="M30 8 C31 18 35 22 42 27 C52 35 50 55 30 56 C10 55 8 35 18 27 C25 22 28 18 28 8 Z" fill="#fbf4ec" stroke="#8a7a86" stroke-width="2.2" stroke-linejoin="round"/><path d="M29 20 C20 30 19 44 27 55 M31 20 C40 30 41 44 33 55" fill="none" stroke="#c9a9c4" stroke-width="2"/>');
const SIB = svg('0 0 60 60', '<path d="M30 20 C22 12 8 16 8 33 C8 47 18 57 25 56 C28 55 32 55 35 56 C42 57 52 47 52 33 C52 16 38 12 30 20 Z" fill="#d1303a" stroke="#5e0f16" stroke-width="2.2"/><path d="M30 20 C30 13 32 9 36 6" fill="none" stroke="#5e3410" stroke-width="3" stroke-linecap="round"/><path d="M33 12 C38 6 46 7 48 10 C44 15 37 16 33 12 Z" fill="#4f9b46" stroke="#1f5a1f" stroke-width="1.6"/><path d="M15 32 C15 26 18 22 22 22" fill="none" stroke="#ff9a94" stroke-width="3.2" stroke-linecap="round"/>');
const SOMAQ = svg('0 0 60 60', dish('#3f9b8a', '<path d="M12 36 C18 22 42 22 48 36 Z" fill="#8a1f3a" stroke="#4a0c1c" stroke-width="2"/><g fill="#c23a58"><circle cx="24" cy="31" r="1.8"/><circle cx="32" cy="28" r="1.8"/><circle cx="38" cy="33" r="1.8"/></g>'));
const SERKEH = svg('0 0 60 60', '<path d="M24 6 H36 V18 C36 22 45 26 45 34 V52 C45 55 43 57 40 57 H20 C17 57 15 55 15 52 V34 C15 26 24 22 24 18 Z" fill="#e8f2ee" stroke="#1f3a4a" stroke-width="2.2" stroke-linejoin="round"/><path d="M17 36 H43 V52 C43 54 42 55 40 55 H20 C18 55 17 54 17 52 Z" fill="#c8862c"/><path d="M23 2 H37 V9 H23 Z" fill="#a8703a" stroke="#4a2c10" stroke-width="2"/><path d="M20 34 V48" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>');
const SEVEN = [SABZEH, SENJED, SIR, SAMANU, SIB, SOMAQ, SERKEH] as const;

/** A mirror in a gold frame, 60 x 80; a candle, 20 x 60, with its flame in `sin-flame`; a bowl with a goldfish, 60 x 60. */
const MIRROR = svg('0 0 60 80', '<path d="M30 2 C50 2 56 22 56 42 C56 62 46 74 30 74 C14 74 4 62 4 42 C4 22 10 2 30 2 Z" fill="#e0a93a" stroke="#6b4a08" stroke-width="2.4"/><ellipse cx="30" cy="40" rx="19" ry="27" fill="#d6eef4" stroke="#6b4a08" stroke-width="1.8"/><path d="M20 46 L34 22 M28 54 L42 30" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/><path d="M16 74 H44 L48 80 H12 Z" fill="#b9822a" stroke="#6b4a08" stroke-width="2"/>');
const TAPER = svg('0 0 20 60', '<g class="sin-flame"><path d="M10 1 C13 7 15 10 14 14 C13 18 7 18 6 14 C5 10 8 7 10 1 Z" fill="#ffc04a"/></g><path d="M7 18 H13 V50 H7 Z" fill="#fdf6e6" stroke="#8a7a5a" stroke-width="1.6"/><path d="M3 50 H17 L14 59 H6 Z" fill="#e0a93a" stroke="#6b4a08" stroke-width="1.6"/>');
const FISH_BOWL = svg('0 0 60 60', `<path d="M14 10 C0 20 0 46 16 56 H44 C60 46 60 20 46 10 Z" fill="#cfeaf4" stroke="#3f6f86" stroke-width="2.2"/><path d="M6 27 C14 23 22 31 30 27 C38 23 46 31 54 27 C57 40 52 50 43 54 H17 C8 50 3 40 6 27 Z" fill="#8fcbe0"/><g class="bowl-fish"><svg x="14" y="31" width="30" height="20" overflow="visible">${GOLDFISH}</svg></g><ellipse cx="30" cy="10" rx="17" ry="3.6" fill="none" stroke="#3f6f86" stroke-width="2.2"/>`);

export interface SevenPlan {
  cloth: { width: number; height: number };
  /** The seven in front, from our right to our left, as they are read. */
  seven: { x: number; size: number; at: number }[];
  back: { x: number; width: number; height: number; kind: 'mirror' | 'taper' | 'fish' | 'flower' }[];
  /** Where the things behind stand, and those in front. */
  backFoot: number;
  frontFoot: number;
}

export function planSeven(view: Size, floor: number): SevenPlan {
  const room = roomUnder(floor);
  const width = Math.min(view.width * 0.96, room * 3);
  const size = Math.min((width * 0.94) / 7, room * 0.3);
  const height = clamp(room * 0.2, 16, 90);
  const gap = (width * 0.94) / 7;
  const tall = Math.min(room * 0.98 - height - size * 0.42, size * 2.3);
  const frontFoot = floor - height + size * 0.1;
  const backFoot = frontFoot - size * 0.4;
  const middle = view.width / 2;
  return {
    cloth: { width, height },
    seven: Array.from({ length: 7 }, (_, index) => ({ x: middle + (3 - index) * gap, size, at: 1500 + index * 420 })),
    back: [
      { x: middle, width: tall * 0.75, height: tall, kind: 'mirror' },
      { x: middle - gap * 1.25, width: tall * 0.27, height: tall * 0.82, kind: 'taper' },
      { x: middle + gap * 1.25, width: tall * 0.27, height: tall * 0.82, kind: 'taper' },
      { x: middle - gap * 2.5, width: tall * 0.62, height: tall * 0.62, kind: 'fish' },
      { x: middle + gap * 2.5, width: tall * 0.46, height: tall * 0.82, kind: 'flower' },
    ],
    backFoot,
    frontFoot,
  };
}

/** A hyacinth in a pot, 46 x 82: its scent belongs to the table. */
const hyacinth = (color: string): string =>
  svg('0 0 46 82', `<path d="M23 62 V22" stroke="#3f8a3c" stroke-width="4"/><path d="M22 62 C8 54 6 36 8 26 C16 34 22 46 23 60 Z M24 62 C38 54 40 36 38 26 C30 34 24 46 23 60 Z" fill="#58a84c" stroke="#24602a" stroke-width="1.6"/><g fill="${color}" stroke="#3a2a6b" stroke-width="0.9">${Array.from({ length: 17 }, (_, index) => `<circle cx="${23 + [-7, 0, 7][index % 3]!}" cy="${7 + Math.floor(index / 3) * 6 + (index % 3 === 1 ? -2 : 1)}" r="4.6"/>`).join('')}</g><path d="M9 60 H37 L33 81 H13 Z" fill="#c8653a" stroke="#5e2408" stroke-width="2"/><path d="M7 58 H39 V65 H7 Z" fill="#dd7d4c" stroke="#5e2408" stroke-width="2"/>`);

export function playSeven(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-nowruz', TABLE_SEVEN_MS, (scene, view, floor) => {
    const plan = planSeven(view, floor);
    const sounds: SoundCue[] = [];
    const cloth = stand(scene, 'nowruz-cloth', view.width / 2, floor, plan.cloth.width, plan.cloth.height, '');
    riseUp(cloth, 150, 600);
    for (const [index, { x, width, height, kind }] of plan.back.entries()) {
      const html = { mirror: MIRROR, taper: TAPER, fish: FISH_BOWL, flower: hyacinth('#8f7ae0') }[kind];
      const thing = stand(scene, `nowruz-back is-${kind}`, x, plan.backFoot, width, height, html);
      const at = 700 + index * 130;
      animate(thing, [{ opacity: 0, transform: 'translateY(-24%)' }, { opacity: 1, transform: 'none' }], at, 420, 'ease-out');
      const flame = thing.querySelector('.sin-flame');
      if (flame) {
        const lit = 4700 + index * 260;
        animate(flame, [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'none' }], lit, 380, 'ease-out');
        animate(flame, [{ rotate: '-4deg' }, { rotate: '5deg' }, { rotate: '-4deg' }], lit, 520 + index * 40, 'ease-in-out', 8);
        const glow = fixedBox('season-glow', x, plan.backFoot - height * 0.86, height * 1.7, height * 1.7);
        scene.append(glow);
        animate(glow, [{ opacity: 0 }, { opacity: 0.8 }], lit, 500);
        sounds.push({ at: lit, sound: 'candle' });
      }
      const fish = thing.querySelector('.bowl-fish');
      if (fish) animate(fish, [{ transform: 'translateX(-4px)' }, { transform: 'translate(5px, -3px)' }, { transform: 'translateX(-4px)' }], at, 2100, 'ease-in-out', 4);
    }
    for (const [index, { x, size, at }] of plan.seven.entries()) {
      const thing = stand(scene, 'nowruz-seven', x, plan.frontFoot, size, size, SEVEN[index]!);
      animate(thing, [{ opacity: 0, transform: 'translateY(-34%) scale(0.86)' }, { opacity: 1, offset: 0.4 }, { transform: 'scale(1.040, 0.960)', offset: 0.8 }, { opacity: 1, transform: 'none' }], at, 480, 'ease-in');
      sounds.push({ at: at + 380, sound: 'pluck' });
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 40), 9, 26), size: [11, 20], from: 1200, to: 5600, ms: 3300 }, (index) => ({ className: 'nowruz-blossom', html: blossom(PINKS[index % 3]!) }));
    return sounds.sort((a, b) => a.at - b.at);
  });
}

export interface GardenPlan {
  flowers: { x: number; height: number; at: number; kind: number }[];
  cats: { x: number; height: number }[];
  sun: { x: number; y: number; size: number };
}

export function planGarden(view: Size, floor: number, random: Random): GardenPlan {
  const room = roomUnder(floor);
  const tall = clamp(Math.min(room * 0.5, view.width * 0.27), 34, 210);
  const step = tall * 0.4;
  const count = clamp(Math.floor(view.width / step), 6, 40);
  const cat = clamp(Math.min(room * 0.5, view.width * 0.2), 34, 170);
  const size = clamp(Math.min(room * 0.44, view.width * 0.34), 40, 200);
  const cats = [0.24, 0.76].map((share) => ({ x: view.width * share, height: cat }));
  return {
    // None in front of a cat.
    flowers: Array.from({ length: count }, (_, index) => {
      const x = (view.width * (index + 0.5)) / count;
      return { x, height: tall * lerp(0.7, 1, random()), at: 500 + (Math.abs(x - view.width / 2) / view.width) * 2600 + random() * 200, kind: index % 4 };
    }).filter(({ x }) => cats.every((each) => Math.abs(each.x - x) > cat * 0.4 + step * 0.36)),
    cats,
    sun: { x: view.width / 2, y: floor - room + size * 0.52, size },
  };
}

const TULIP = (color: string, edge: string): string => svg('0 0 40 100', `<path d="M20 98 V38" stroke="#3f8a3c" stroke-width="4"/><path d="M19 96 C6 84 3 66 5 54 C14 62 19 78 20 92 Z M21 96 C34 86 37 72 35 62 C27 68 22 80 20 92 Z" fill="#58a84c" stroke="#24602a" stroke-width="1.6"/><path d="M6 8 C10 12 12 14 13 16 C15 10 18 5 20 2 C22 5 25 10 27 16 C28 14 30 12 34 8 C38 24 34 40 20 40 C6 40 2 24 6 8 Z" fill="${color}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/><path d="M13 16 C12 24 14 32 18 37 M27 16 C28 24 26 32 22 37" fill="none" stroke="${edge}" stroke-width="1.4"/>`);
const TULIPS = [TULIP('#d1303a', '#5e0f16'), TULIP('#ffd05a', '#8a5c10'), TULIP('#f48ab0', '#8a2c52')] as const;

export function playGarden(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-nowruz-garden', GARDEN_MS, (scene, view, floor) => {
    const { flowers, cats, sun } = planGarden(view, floor, random);
    const paint = Math.floor(random() * CAT_FACES.length);
    const disc = fixedBox('nowruz-sun', sun.x, sun.y, sun.size, sun.size);
    scene.append(disc);
    animate(disc, [{ opacity: 0, transform: `translateY(${(sun.size * 0.9).toFixed(0)}px)` }, { opacity: 1, transform: 'none' }], 100, 2600, 'ease-out');
    const sounds: SoundCue[] = [];
    for (const [index, { x, height }] of cats.entries()) {
      const cat = stand(scene, 'garden-cat', x, floor, height * SITTING, height, catSitSvg(paint + index * 2, 'happy'));
      riseUp(cat, 500 + index * 250);
      animate(cat, [{ rotate: '0deg' }, { rotate: `${index ? -4 : 4}deg` }, { rotate: '0deg' }], 1500, 1700, 'ease-in-out', 3);
    }
    for (const [index, { x, height, at, kind }] of flowers.entries()) {
      const wide = kind === 3 ? height * (46 / 82) * 0.8 : height * 0.4;
      const flower = stand(scene, 'garden-flower', x, floor, wide, kind === 3 ? height * 0.8 : height, kind === 3 ? hyacinth('#8f7ae0') : TULIPS[kind]!);
      flower.style.transformOrigin = '50% 100%';
      animate(flower, [{ opacity: 0, transform: 'scale(0.6, 0.050)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: 'scale(1.040, 1.060)', offset: 0.8 }, { opacity: 1, transform: 'none' }], at, 900, 'ease-out');
      animate(flower, [{ rotate: '-2.500deg' }, { rotate: '2.500deg' }, { rotate: '-2.500deg' }], at + 900, 1900 + (index % 5) * 120, 'ease-in-out', 3);
      if (index % 3 === 0) sounds.push({ at: at + 200, sound: 'pluck' });
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 30), 12, 36), size: [11, 20], from: 1400, to: 5000, ms: 3000 }, (index) => ({ className: 'nowruz-blossom', html: blossom(PINKS[index % 3]!) }));
    return sounds.sort((a, b) => a.at - b.at);
  });
}

export function playNowruzSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    // The tulips of the sea are tube sponges on their stalks, with cups of three points, in red, yellow and pink.
    props: [
      seaGrowth('sponge-tulip', 0.05, 0.46, 0),
      seaGrowth('sponge-tulip', 0.36, 0.42, 2, 'filter:hue-rotate(48deg) saturate(1.25) brightness(1.75)'),
      seaGrowth('sponge-tulip', 0.63, 0.44, 3, 'filter:hue-rotate(-28deg) saturate(0.85) brightness(1.2)'),
      seaGrowth('sponge-tulip', 0.95, 0.4, 5),
    ],
    // The sprouts are a tuft of sea grass with its red ribbon, the apple a round red anemone that has closed up; both stand
    // on stones. Where the blossom fell, small pink jellies drift.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [
        { name: 'jelly-gold', pulse: 2000, style: 'filter:hue-rotate(-58deg) saturate(0.8) brightness(1.15)' },
        { name: 'jelly-gold', pulse: 2300, style: 'filter:hue-rotate(-66deg) saturate(0.5) brightness(1.3)' },
      ], { count: 12, size: [0.04, 0.065], band: [0.42, 0.9], sink: [-0.03, 0.06] });
      standStill(scene, view, floor, room, [
        seaPile([{ name: 'sea-pillar', scale: 0.5 }, { name: 'seagrass-tuft' }], 0.2, 0.4),
        seaPile([{ name: 'sea-pillar', scale: 0.6 }, { name: 'pumpkin-anemone', scale: 0.8, style: 'filter:hue-rotate(-20deg) saturate(1.25)' }], 0.8, 0.38),
      ]);
    },
    sounds: [1800, 2300, 2800, 3300].map((at) => ({ at, sound: 'pluck' as const })),
  }, random);
}
