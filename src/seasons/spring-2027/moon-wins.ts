/**
 * The win effects of Ramadan and Eid:
 *
 * - The new moon: the sun has just set, the sky darkens and the thin new crescent comes into sight, which is how the month
 *   begins. Then the lanterns on the win sheet are lit one by one. The crescent is lit on its right and from below, where
 *   the sun went down, as the first evening's really is, and no star stands inside it.
 * - Eid: a string of lanterns over a bright sky, gold paper stars coming down, and two cats sitting below.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp } from '../../math';
import { viewOf, type CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, showWords, whenSheetOpens } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';
import { LANTERN_ASPECT, lanternElement, lanternString } from './lanterns';

type Random = () => number;

export const NEW_MOON_MS = 8200;
export const MOON_AT = 1100;
export const FIRST_LANTERN = 2700;
export const LANTERN_EVERY = 420;
export const EID_MS = 7600;
/** The words take this much height. */
const WORDS = 44;

export interface NewMoonPlan {
  wordsY: number;
  moon: { x: number; y: number; size: number };
  lanterns: { x: number; height: number }[];
}

/** `floor` is the top of the win sheet, which the lanterns stand on. */
export function planNewMoon(view: Size, floor: number): NewMoonPlan {
  const wordsY = Math.max(WORDS / 2 + 4, floor * 0.12);
  const under = wordsY + WORDS / 2 + 6;
  const room = floor - under;
  const size = clamp(room * 0.42, 40, 150);
  const tallest = clamp(Math.min(room * 0.48, view.width * 0.24), 44, 190);
  const count = clamp(Math.round((view.width * 0.94) / (tallest * LANTERN_ASPECT * 1.7)), 3, 9);
  const lane = (view.width * 0.94) / count;
  return {
    wordsY,
    moon: { x: view.width * 0.66, y: under + size / 2, size },
    lanterns: Array.from({ length: count }, (_, index) => ({
      x: view.width * 0.03 + lane * (index + 0.5),
      height: tallest * [1, 0.76, 0.9][index % 3]!,
    })),
  };
}

/** 100 x 100: the thin lit edge, and the rest of the disc just showing. */
const MOON_SVG =
  '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="40" fill="#3a4a86" opacity="0.5"/>' +
  '<path transform="rotate(32 50 50)" d="M50 10 A40 40 0 0 1 50 90 A43.5 43.5 0 0 0 50 10 Z" fill="#fff6d6"/></svg>';

function cue(layer: HTMLElement, cues: readonly SoundCue[], sound: (name: SoundCue['sound']) => void): void {
  const variant = layer.dataset.variant;
  for (const { at, sound: name } of cues) {
    window.setTimeout(() => {
      if (layer.isConnected && layer.dataset.variant === variant) sound(name);
    }, at);
  }
}

function skyScene(layer: HTMLElement, floor: number, look: string, ms: number): HTMLElement {
  const scene = document.createElement('div');
  scene.className = `moon-scene ${look}`;
  // It ends at the win sheet.
  scene.style.height = `${(floor + 2).toFixed(1)}px`;
  layer.append(scene);
  animate(scene, [{ opacity: 0 }, { opacity: 1, offset: 0.07 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], 0, ms);
  return scene;
}

export function playNewMoon(ctx: CelebrationContext, random: Random = Math.random): void {
  const { layer } = ctx;
  const view = viewOf(ctx);
  whenSheetOpens(layer, (sheet) => {
    const floor = sheet ? sheet.top : view.height * 0.75;
    const plan = planNewMoon(view, floor);
    const scene = skyScene(layer, floor, 'is-dusk', NEW_MOON_MS);
    const night = document.createElement('div');
    night.className = 'moon-night';
    scene.append(night);
    animate(night, [{ opacity: 0 }, { opacity: 1 }], 500, 3600, 'ease-in-out');
    const { moon } = plan;
    const stars = clamp(Math.round(view.width / 16), 20, 60);
    for (let index = 0; index < stars; index += 1) {
      const x = ((index + random()) / stars) * view.width;
      const y = random() * 0.62 * floor;
      // The dark part of the moon is still the moon: no star shows through it.
      if (Math.hypot(x - moon.x, y - moon.y) < moon.size * 0.5) continue;
      const star = document.createElement('i');
      const size = 1.4 + random() * 2;
      star.className = 'moon-star';
      star.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px`;
      scene.append(star);
      animate(star, [{ opacity: 0 }, { opacity: 0.55 + random() * 0.45 }], 2000 + random() * 2400, 900, 'ease-out');
    }
    const glow = fixedBox('moon-glow', moon.x, moon.y, moon.size * 2.4, moon.size * 2.4);
    const crescent = fixedBox('moon-crescent', moon.x, moon.y, moon.size, moon.size);
    crescent.innerHTML = MOON_SVG;
    scene.append(glow, crescent);
    for (const part of [glow, crescent]) animate(part, [{ opacity: 0 }, { opacity: 1 }], MOON_AT, 1500, 'ease-in-out');
    for (const [index, { x, height }] of plan.lanterns.entries()) {
      const stand = fixedBox('lantern-stand', x, floor - height * 0.37, height * LANTERN_ASPECT, height);
      stand.append(lanternElement(height, index, FIRST_LANTERN + index * LANTERN_EVERY));
      scene.append(stand);
    }
    const lit = FIRST_LANTERN + plan.lanterns.length * LANTERN_EVERY;
    showWords(scene, plan.wordsY, 'Ramadan Mubarak!', '', Math.min(lit, NEW_MOON_MS - 2700), NEW_MOON_MS - 300, 'is-ramadan');
    cue(layer, plan.lanterns.map((_, index) => ({ at: FIRST_LANTERN + index * LANTERN_EVERY, sound: 'candle' })), (name) => ctx.audio.playEffect(name));
  });
}

export interface EidPlan {
  wordsY: number;
  string: { left: number; width: number; y: number; sag: number; height: number; count: number; glass: number };
  cats: { x: number; height: number }[];
}

export function planEid(view: Size, floor: number, random: Random = Math.random): EidPlan {
  const height = clamp(Math.min(floor * 0.3, view.width * 0.2), 40, 130);
  const count = clamp(Math.round(view.width / (height * LANTERN_ASPECT * 2.1)), 3, 9);
  const sag = clamp(floor * 0.07, 6, 40);
  const hangs = 4 + sag + height;
  // Low enough to be under the lanterns, and clear of the cats.
  const tall = clamp(Math.min(floor - hangs - WORDS - 14, floor * 0.36, view.width * 0.24), 30, 150);
  return {
    wordsY: hangs + WORDS / 2 + 4,
    string: { left: -6, width: view.width + 12, y: 2, sag, height, count, glass: Math.floor(random() * 5) },
    cats: [0.36, 0.64].map((share) => ({ x: view.width / 2 + (share - 0.5) * Math.min(view.width, tall * 6), height: tall })),
  };
}

export function playEid(ctx: CelebrationContext, random: Random = Math.random): void {
  const { layer } = ctx;
  const view = viewOf(ctx);
  whenSheetOpens(layer, (sheet) => {
    const floor = sheet ? sheet.top : view.height * 0.75;
    const plan = planEid(view, floor, random);
    const scene = skyScene(layer, floor, 'is-eid', EID_MS);
    const { string } = plan;
    const lit = (index: number) => 700 + index * 260;
    const hung = lanternString(string, lit);
    scene.append(hung);
    animate(hung, [{ transform: `translateY(${(-string.height - string.sag - 10).toFixed(1)}px)` }, { transform: 'none' }], 0, 700, 'ease-out');
    const stars = clamp(Math.round(view.width / 24), 16, 44);
    for (let index = 0; index < stars; index += 1) {
      const star = document.createElement('i');
      const size = 9 + random() * 10;
      star.className = 'eid-star';
      star.style.cssText = `left:${(((index + random()) / stars) * 100).toFixed(1)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px`;
      scene.append(star);
      const drift = (random() - 0.5) * 60;
      animate(
        star,
        [
          { transform: 'translate(0, -20px) rotate(0deg)', opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { opacity: 1, offset: 0.85 },
          { transform: `translate(${drift.toFixed(0)}px, ${(floor + 10).toFixed(0)}px) rotate(${(random() * 360 - 180).toFixed(0)}deg)`, opacity: 0 },
        ],
        1000 + random() * 2600,
        2800 + random() * 900,
      );
    }
    const first = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of plan.cats.entries()) {
      const cat = fixedBox('eid-cat', x, floor - height / 2 + 1, (height * 50) / 64, height);
      cat.innerHTML = catSitSvg(first + index * 2, 'happy');
      scene.append(cat);
      const lean = index === 0 ? 3 : -3;
      animate(cat, [{ rotate: '0deg' }, { rotate: `${lean}deg` }, { rotate: '0deg' }], 900, 1500, 'ease-in-out', 4);
    }
    showWords(scene, plan.wordsY, 'Eid Mubarak!', '', 1900, EID_MS - 300, 'is-eid');
    cue(
      layer,
      Array.from({ length: Math.ceil(string.count / 2) }, (_, index) => ({ at: lit(index * 2), sound: 'candle' })),
      (name) => ctx.audio.playEffect(name),
    );
  });
}
