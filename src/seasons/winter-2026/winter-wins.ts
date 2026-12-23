/**
 * Winter's win effects, both over falling snow:
 *
 * - Northern lights: the sky over the win sheet goes dark, stars come out and curtains of green and violet light sway
 *   across it, while a cat sits on the sheet and watches. Then it is day again, with the finished picture in view.
 * - Skating: the top of the win sheet is ice, and two cats skate over it from either side and pass; then one comes
 *   back and turns a somersault.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import { CAT_FACES, catSideSvg, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, whenSheetOpens } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';
import { addSnow } from './christmas';

type Random = () => number;
type PlaySound = (name: SoundCue['sound']) => void;

export const WINTER_WIN_MS = 8200;
const flakes = (view: Size) => clamp(Math.round(view.width / 13), 28, 80);

/** Plays each sound at its time, as long as the layer still shows this effect. */
function cue(layer: HTMLElement, cues: readonly SoundCue[], sound: PlaySound): void {
  const variant = layer.dataset.variant;
  for (const { at, sound: name } of cues) {
    window.setTimeout(() => {
      if (layer.isConnected && layer.dataset.variant === variant) sound(name);
    }, at);
  }
}

/** One curtain of light, 400 x 120: brightest along its wavy lower edge, and fading as it goes up from there. */
function curtain(index: number, color: string): string {
  const waves = [
    'M0 84 C50 60 90 112 150 88 S260 58 310 86 S380 104 400 78',
    'M0 70 C60 98 110 54 170 76 S270 104 320 74 S380 60 400 82',
    'M0 92 C40 72 100 92 140 70 S240 80 290 100 S370 74 400 92',
  ];
  const folds = 12;
  const lines = Array.from({ length: folds }, (_, fold) => {
    const share = (1 - fold / folds) ** 1.5;
    return `<path d="${waves[index % waves.length]}" transform="translate(0 ${-fold * 6})" stroke-opacity="${(share * 0.75).toFixed(2)}"/>`;
  }).join('');
  return `<svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g fill="none" stroke="${color}" stroke-width="7">${lines}</g></svg>`;
}

export function playNorthernLights(layer: HTMLElement, view: Size, sound: PlaySound, random: Random = Math.random): void {
  whenSheetOpens(layer, (sheet) => {
    const floor = sheet ? sheet.top : view.height * 0.75;
    const sky = document.createElement('div');
    sky.className = 'night-sky';
    sky.style.height = `${(floor + 30).toFixed(1)}px`;
    layer.append(sky);
    animate(sky, [{ opacity: 0 }, { opacity: 1, offset: 0.13 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], 0, WINTER_WIN_MS, 'ease-in-out');
    const stars = clamp(Math.round(view.width / 14), 24, 70);
    for (let index = 0; index < stars; index += 1) {
      const size = 1.5 + random() * 2.2;
      const star = document.createElement('i');
      star.className = 'night-star';
      star.style.cssText = `left:${(((index + random()) / stars) * 100).toFixed(1)}%;top:${(random() * 70).toFixed(1)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px`;
      sky.append(star);
      animate(star, [{ opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }], random() * 900, 1100 + random() * 900, 'ease-in-out', 5);
    }
    for (const [index, color] of ['#4df0a0', '#58d9e8', '#a77bff'].entries()) {
      const light = document.createElement('div');
      light.className = 'aurora';
      light.style.top = `${(floor * (0.02 + index * 0.13)).toFixed(1)}px`;
      light.style.height = `${(floor * 0.5).toFixed(1)}px`;
      light.innerHTML = curtain(index, color);
      sky.append(light);
      const way = index % 2 === 0 ? 1 : -1;
      animate(
        light,
        [
          { opacity: 0, transform: `translateX(${-6 * way}%) scaleY(0.6)` },
          { opacity: 0.95, transform: `translateX(${3 * way}%) scaleY(1.05) skewX(${4 * way}deg)`, offset: 0.3 },
          { opacity: 0.6, transform: `translateX(${-3 * way}%) scaleY(0.85) skewX(${-5 * way}deg)`, offset: 0.55 },
          { opacity: 1, transform: `translateX(${5 * way}%) scaleY(1.1) skewX(${3 * way}deg)`, offset: 0.78 },
          { opacity: 0, transform: `translateX(${-2 * way}%) scaleY(0.7)` },
        ],
        500 + index * 250,
        WINTER_WIN_MS - 1000 - index * 250,
        'ease-in-out',
      );
    }
    addSnow(layer, view, WINTER_WIN_MS, flakes(view), random);
    // The one who watches.
    const tall = clamp(Math.min(floor * 0.3, view.width * 0.3), 60, 130);
    const cat = fixedBox('winter-cat', view.width * (random() < 0.5 ? 0.24 : 0.76), floor - tall / 2 + 1, tall * (50 / 64), tall);
    cat.innerHTML = catSitSvg(Math.floor(random() * CAT_FACES.length), 'happy');
    layer.append(cat);
    animate(cat, [{ opacity: 0, transform: 'translateY(20%)' }, { opacity: 1, transform: 'none', offset: 0.09 }, { opacity: 1, transform: 'none', offset: 0.93 }, { opacity: 0, transform: 'translateY(20%)' }], 200, WINTER_WIN_MS - 200, 'ease-out');
    cue(layer, [700, 2300, 3900, 5500].map((at) => ({ at, sound: 'candle' })), sound);
  });
}

export interface Skater {
  paint: number;
  /** 1 skates to the right. */
  way: 1 | -1;
  from: number;
  to: number;
  enterAt: number;
  exitAt: number;
  /** When it leaps, or null. */
  leapAt: number | null;
}

export interface SkatePlan {
  floor: number;
  /** The cat's width, and how high a leap goes. */
  size: number;
  leap: number;
  skaters: Skater[];
}

export function planSkating(view: Size, floor: number, random: Random = Math.random): SkatePlan {
  const size = clamp(Math.min(view.width * 0.3, floor * 0.42), 80, 170);
  const paint = Math.floor(random() * CAT_FACES.length);
  const first: 1 | -1 = random() < 0.5 ? 1 : -1;
  const ends = (way: 1 | -1) => (way === 1 ? { from: -size, to: view.width + size } : { from: view.width + size, to: -size });
  const other = (first * -1) as 1 | -1;
  return {
    floor,
    size,
    leap: Math.min(size * 0.75, floor - size * 0.66),
    skaters: [
      { paint, way: first, ...ends(first), enterAt: 300, exitAt: 3700, leapAt: null },
      { paint: paint + 3, way: other, ...ends(other), enterAt: 900, exitAt: 4300, leapAt: null },
      // The first comes back for the leap, with the ice to itself.
      { paint, way: other, ...ends(other), enterAt: 4300, exitAt: 7700, leapAt: 5700 },
    ],
  };
}

export function playSkating(layer: HTMLElement, view: Size, sound: PlaySound, random: Random = Math.random): void {
  whenSheetOpens(layer, (sheet) => {
    const plan = planSkating(view, sheet ? sheet.top : view.height * 0.75, random);
    const { floor, size } = plan;
    const tall = size * 0.66;
    addSnow(layer, view, WINTER_WIN_MS, flakes(view), random);
    const left = sheet?.left ?? 0;
    const width = sheet?.width ?? view.width;
    const ice = fixedBox('winter-ice', left + width / 2, floor + 1, width - 16, 12);
    layer.append(ice);
    animate(ice, [{ opacity: 0, transform: 'scaleX(0.2)' }, { opacity: 1, transform: 'none', offset: 0.05 }, { opacity: 1, transform: 'none', offset: 0.93 }, { opacity: 0, transform: 'none' }], 0, WINTER_WIN_MS, 'ease-out');
    for (const skater of plan.skaters) {
      const cat = fixedBox('winter-cat', 0, floor - tall / 2 + 2, size, tall);
      // The side-on cat, 100 x 60, with a blade under each pair of paws.
      cat.innerHTML =
        catSideSvg(skater.paint) +
        '<svg class="skate-blades" viewBox="0 0 100 66" aria-hidden="true" focusable="false"><path d="M22 62 H44 C46 62 47 61 47 59 M56 62 H76 C78 62 79 61 79 59 M29 58 V62 M37 58 V62 M62 58 V62 M70 58 V62" fill="none" stroke="#5f7489" stroke-width="2" stroke-linecap="round"/></svg>';
      layer.append(cat);
      const span = skater.exitAt - skater.enterAt;
      const steps = 48;
      animate(
        cat,
        Array.from({ length: steps + 1 }, (_, step): Keyframe => {
          const t = step / steps;
          const time = skater.enterAt + t * span;
          const x = lerp(skater.from, skater.to, t);
          // It leans from side to side as it pushes off, and stretches out in the leap.
          let lift = 0;
          let tilt = Math.sin(t * Math.PI * 6) * 3;
          if (skater.leapAt !== null) {
            const air = (time - skater.leapAt) / 900;
            if (air > 0 && air < 1) {
              lift = plan.leap * 4 * air * (1 - air);
              // Once head over heels, and on its blades again.
              tilt = -360 * air;
            }
          }
          return { offset: t, transform: `translate(${x.toFixed(1)}px, ${(-lift).toFixed(1)}px) scaleX(${skater.way}) rotate(${tilt.toFixed(1)}deg)` };
        }),
        skater.enterAt,
        span,
      );
      for (const [index, leg] of [...cat.querySelectorAll('.pet-leg')].entries()) {
        const swing = index === 0 || index === 3 ? 13 : -13;
        animate(leg, [-swing, swing, -swing].map((turn) => ({ rotate: `${turn}deg`, easing: 'ease-in-out' })), skater.enterAt, span / 3, 'linear', 3);
      }
    }
    const glides = plan.skaters.flatMap(({ enterAt }) => [enterAt + 400, enterAt + 1500]);
    cue(layer, [...glides.map((at): SoundCue => ({ at, sound: 'skate' })), { at: 5700, sound: 'whoosh' }, { at: 6600, sound: 'skate' }], sound);
  });
}
