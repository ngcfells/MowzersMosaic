/**
 * The win effects of St. Patrick's Day:
 *
 * - The rainbow: it is drawn across the page, and at its end sit a pot of gold and a cat in a green hat.
 * - The jig: a cat plays the fiddle while two others dance, and shamrocks come down.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat } from '../../ui/pets';
import { animate, burst, fixedBox, showWords } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';
import { COIN_SVG, POT_SVG } from './gold';
import { GREEN_HAT } from './hats';
import { dressedCat, openScene } from '../../ui/season-kit';

type Random = () => number;

export const RAINBOW_MS = 7800;
export const DRAWN_AT = 2400;
export const JIG_MS = 7800;
export const JIG_BEAT = 340;
/** The words take this much height. */
const WORDS = 44;
const CAT_ASPECT = 50 / 64;
/** How much the green hat stands over its cat, for a height of one. */
export const HAT_OVER = 0.12;
const GREETING = 'Happy St. Patrick’s Day!';
const BANDS = ['#d8433c', '#ee8a2f', '#f5cf3f', '#4aa257', '#3b7cc4', '#6f55ab'] as const;

export interface RainbowPlan {
  wordsY: number;
  /** The outer edge: half an ellipse that stands on the win sheet. */
  arc: { x: number; rx: number; ry: number; band: number };
  pot: { x: number; width: number };
  cat: { x: number; height: number };
}

export function planRainbow(view: Size, floor: number): RainbowPlan {
  const wordsY = WORDS / 2 + 4;
  const room = floor - WORDS - 10;
  const cat = clamp(Math.min(room * 0.42, view.width * 0.24), 36, 140);
  const width = cat * 0.86;
  const potX = view.width - width * 0.62;
  const ry = Math.min(room, view.width * 0.75);
  // It starts off the page and comes down in the pot.
  const from = -view.width * 0.06;
  const band = clamp(Math.min(ry * 0.062, view.width * 0.03), 4, 17);
  const rx = (potX + band * 3 - from) / 2;
  return { wordsY, arc: { x: from + rx, rx, ry, band }, pot: { x: potX, width }, cat: { x: potX - width * 0.5 - cat * 0.42, height: cat } };
}

function bubbles(scene: HTMLElement, view: Size, floor: number): void {
  for (const [x, y, size] of [[0.12, 0.3, 0.2], [0.44, 0.16, 0.15], [0.7, 0.42, 0.18]] as const) {
    const wide = clamp(view.width * size, 60, 240);
    const cloud = fixedBox('patrick-cloud', view.width * x, floor * y + WORDS, wide, wide * 0.4);
    cloud.innerHTML = '<svg viewBox="0 0 100 40" aria-hidden="true" focusable="false"><path d="M14 38 C2 38 2 24 14 23 C15 11 31 8 37 16 C44 3 66 5 67 19 C78 13 90 20 86 29 C96 30 95 38 86 38 Z" fill="#ffffff" opacity="0.85"/></svg>';
    scene.append(cloud);
    animate(cloud, [{ transform: 'translateX(-14px)' }, { transform: 'translateX(22px)' }], 0, RAINBOW_MS);
  }
}

export function playRainbow(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-rainbow', RAINBOW_MS, (scene, view, floor) => {
    const plan = planRainbow(view, floor);
    const { arc, pot, cat } = plan;
    bubbles(scene, view, floor);
    const sky = document.createElement('div');
    sky.className = 'patrick-rainbow';
    sky.innerHTML =
      `<svg width="${view.width.toFixed(1)}" height="${floor.toFixed(1)}" aria-hidden="true" focusable="false">` +
      BANDS.map((color, index) => {
        const inset = arc.band * (index + 0.5);
        const [rx, ry] = [arc.rx - inset, arc.ry - inset];
        // In two quarters: a half in one piece is moved a long way by the smallest rounding.
        const quarter = `A${rx.toFixed(2)} ${ry.toFixed(2)} 0 0 1`;
        return `<path pathLength="100" d="M${(arc.x - rx).toFixed(2)} ${floor.toFixed(2)} ${quarter} ${arc.x.toFixed(2)} ${(floor - ry).toFixed(2)} ${quarter} ${(arc.x + rx).toFixed(2)} ${floor.toFixed(2)}" fill="none" stroke="${color}" stroke-width="${(arc.band + 0.6).toFixed(1)}" stroke-dasharray="100 101"/>`;
      }).join('') +
      '</svg>';
    scene.append(sky);
    for (const band of sky.querySelectorAll('path')) animate(band, [{ strokeDashoffset: '100' }, { strokeDashoffset: '0' }], 500, DRAWN_AT - 500, 'ease-in-out');
    const gold = fixedBox('patrick-pot', pot.x, floor - (pot.width * 56) / 120 + 1, pot.width, (pot.width * 56) / 60);
    gold.innerHTML = POT_SVG;
    const friend = fixedBox('patrick-cat', cat.x, floor - cat.height / 2 + 1, cat.height * CAT_ASPECT, cat.height);
    friend.innerHTML = dressedCat(Math.floor(random() * CAT_FACES.length), GREEN_HAT);
    scene.append(friend, gold);
    animate(gold, [{ transform: 'translateY(120%)' }, { transform: 'translateY(-6%)', offset: 0.7 }, { transform: 'none' }], DRAWN_AT - 500, 650, 'ease-out');
    animate(friend, [{ transform: 'translateY(125%)' }, { transform: 'translateY(-8%)', offset: 0.7 }, { transform: 'none' }], DRAWN_AT + 150, 600, 'ease-out');
    animate(friend, [0, -7, 0, -7, 0].map((y) => ({ translate: `0 ${y}%` })), DRAWN_AT + 900, 1100, 'ease-in-out', 2);
    // Coins jump out of the pot and fall back into it.
    for (let index = 0; index < 9; index += 1) {
      const size = clamp(pot.width * 0.2, 9, 24);
      const coin = fixedBox('patrick-coin', pot.x, floor - pot.width * 0.8, size, size);
      coin.innerHTML = COIN_SVG;
      scene.insertBefore(coin, gold);
      const dx = (random() - 0.5) * pot.width * 0.7;
      const up = pot.width * (0.6 + random() * 0.6);
      animate(
        coin,
        [
          { transform: 'none', easing: 'ease-out' },
          { transform: `translate(${(dx * 0.5).toFixed(1)}px, ${(-up).toFixed(1)}px) rotate(180deg)`, offset: 0.45, easing: 'ease-in' },
          { transform: `translate(${dx.toFixed(1)}px, ${(pot.width * 0.2).toFixed(1)}px) rotate(400deg)` },
        ],
        DRAWN_AT + 250 + index * 330,
        950,
      );
      animate(coin, [{ opacity: 0 }, { opacity: 1, offset: 0.05 }, { opacity: 1, offset: 0.95 }, { opacity: 0 }], DRAWN_AT + 250 + index * 330, 950);
    }
    for (let index = 0; index < 6; index += 1) {
      burst(scene, 'patrick-glint', { x: pot.x + (random() - 0.5) * pot.width, y: floor - pot.width * (0.7 + random() * 0.4) }, clamp(pot.width * 0.22, 10, 26), DRAWN_AT + 300 + index * 520, 620, [0.2, 1, 0.5]);
    }
    showWords(scene, plan.wordsY, GREETING, '', DRAWN_AT + 300, RAINBOW_MS - 300, 'is-patrick');
    return [
      ...[600, 950, 1300, 1650, 2000].map((at): SoundCue => ({ at, sound: 'pluck' })),
      ...[0, 2, 4, 6, 8].map((index): SoundCue => ({ at: DRAWN_AT + 1200 + index * 330, sound: 'coin' })),
    ];
  });
}

export interface JigPlan {
  wordsY: number;
  height: number;
  /** How high a dancer hops. */
  hop: number;
  fiddler: number;
  dancers: { x: number; way: 1 | -1 }[];
}

export function planJig(view: Size, floor: number): JigPlan {
  const wordsY = WORDS / 2 + 4;
  const room = floor - WORDS - 10;
  const height = clamp(Math.min((room / (1 + HAT_OVER)) * 0.76, view.width * 0.29), 40, 190);
  const hop = Math.min(room - height * (1 + HAT_OVER), height * 0.3);
  const apart = Math.min(view.width * 0.33, height * 1.35);
  return { wordsY, height, hop, fiddler: view.width / 2, dancers: ([-1, 1] as const).map((way) => ({ x: view.width / 2 + way * apart, way })) };
}

/** A shamrock, 40 x 44. */
export const shamrock = (fill: string) => {
  const leaf = 'M20 21 C10 20 7 14 10 9 C12 5 18 5 20 10 C22 5 28 5 30 9 C33 14 30 20 20 21 Z';
  return (
    `<svg viewBox="0 0 40 44" aria-hidden="true" focusable="false"><path d="M20 21 C20 30 22 36 27 42" fill="none" stroke="#1d5a30" stroke-width="3" stroke-linecap="round"/><g fill="${fill}" stroke="#1d5a30" stroke-width="1.4" stroke-linejoin="round">` +
    [0, 112, -112].map((turn) => `<path transform="rotate(${turn} 20 21)" d="${leaf}"/>`).join('') +
    '</g></svg>'
  );
};

/** The fiddle under the chin, and the paw with the bow (`jig-bow`). Drawn over the sitting cat, 50 x 64. */
function fiddle(paint: number): string {
  const coat = catCoat(paint);
  const arm = (d: string) => `<path d="${d}" fill="none" stroke="${coat.line}" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${coat.fur}" stroke-width="4.6" stroke-linecap="round"/>`;
  return (
    `${arm('M36 40 C44 42 49 39 51 35')}` +
    '<g transform="translate(25 35.5) rotate(-12)" stroke="#3d1d0a" stroke-linejoin="round"><path d="M12 -1.5 H31 L34 -3 V3 L31 1.5 H12 Z" fill="#2b1a10" stroke-width="1"/>' +
    '<path d="M-9 0 C-9 -7 -2 -7.5 1 -4.5 C4 -7 13 -6 13 0 C13 6 4 7 1 4.5 C-2 7.5 -9 7 -9 0 Z" fill="#b5602a" stroke-width="1.6"/><path d="M-6 0 H30" stroke="#f4e3c0" stroke-width="0.9"/><path d="M2 -2.8 V2.8" stroke-width="1.6"/></g>' +
    `<g class="jig-bow">${arm('M14 41 C15 46 21 47 25 44')}<path d="M9 47 L42 24" stroke="#3d1d0a" stroke-width="2.2" stroke-linecap="round"/><path d="M11 48.5 L43 26" stroke="#fbf3df" stroke-width="1"/></g>`
  );
}

export function playJig(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-jig', JIG_MS, (scene, view, floor) => {
    const plan = planJig(view, floor);
    const { height, hop } = plan;
    const count = clamp(Math.round(view.width / 30), 12, 36);
    for (let index = 0; index < count; index += 1) {
      const size = 13 + random() * 14;
      const leaf = document.createElement('div');
      leaf.className = 'jig-shamrock';
      leaf.style.cssText = `left:${(((index + random()) / count) * 100).toFixed(1)}%;width:${size.toFixed(1)}px;height:${(size * 1.1).toFixed(1)}px`;
      leaf.innerHTML = shamrock(['#3f9b52', '#64b56a', '#2f7f43'][index % 3]!);
      scene.append(leaf);
      const drift = (random() - 0.5) * 90;
      const turn = (random() - 0.5) * 500;
      animate(leaf, [{ transform: 'translate(0, -30px) rotate(0deg)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.86 }, { transform: `translate(${drift.toFixed(0)}px, ${(floor + 8).toFixed(0)}px) rotate(${turn.toFixed(0)}deg)`, opacity: 0 }], 500 + random() * 3400, 2800 + random() * 900);
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    const put = (x: number, coat: number, extra: string, at: number) => {
      const cat = fixedBox('jig-cat', x, floor - height / 2 + 1, height * CAT_ASPECT, height);
      const body = document.createElement('div');
      body.className = 'jig-body';
      body.innerHTML = dressedCat(coat, extra);
      cat.append(body);
      scene.append(cat);
      animate(cat, [{ transform: 'translateY(125%)' }, { transform: 'none' }], at, 500, 'ease-out');
      return body;
    };
    const player = put(plan.fiddler, paint, GREEN_HAT + fiddle(paint), 200);
    const beats = Math.floor((JIG_MS - 1200) / JIG_BEAT);
    animate(player, [{ rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-3deg' }], 700, JIG_BEAT * 2, 'ease-in-out', Math.ceil(beats / 2));
    const bow = player.querySelector('.jig-bow');
    if (bow) animate(bow, [{ transform: 'translate(-4px, 3px)' }, { transform: 'translate(5px, -3.500px)' }, { transform: 'translate(-4px, 3px)' }], 700, JIG_BEAT, 'ease-in-out', beats);
    for (const [index, { x, way }] of plan.dancers.entries()) {
      const dancer = put(x, paint + 2 + index * 2, GREEN_HAT, 350 + index * 120);
      const up = `${(-hop).toFixed(1)}px`;
      const half = `${(-hop * 0.45).toFixed(1)}px`;
      // Hop on one side, hop on the other, and a high one with a turn: the two are each other's mirror.
      const steps: [number, string, number, number][] = [[0, '0px', 0, 1], [0.125, half, way * 9, 1], [0.25, '0px', 0, 1], [0.375, half, -way * 9, 1], [0.5, '0px', 0, 1], [0.625, up, way * 4, 0.1], [0.75, '0px', 0, -1], [0.875, half, 0, 0.1], [1, '0px', 0, 1]];
      animate(
        dancer,
        steps.map(([offset, y, lean, face], step) => ({ offset, transform: `translateY(${y}) rotate(${lean}deg) scaleX(${face})`, easing: step % 2 === 0 ? 'ease-out' : 'ease-in' })),
        900,
        JIG_BEAT * 8,
        'linear',
        Math.floor(beats / 8) + 1,
      );
    }
    showWords(scene, plan.wordsY, GREETING, '', 1500, JIG_MS - 300, 'is-patrick');
    return Array.from({ length: beats }, (_, beat): SoundCue => ({ at: 900 + beat * JIG_BEAT, sound: beat % 2 === 0 ? 'fiddle' : 'tok' }));
  });
}
