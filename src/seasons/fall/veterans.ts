/**
 * Veterans Day: thanks to all who have served, in every branch.
 *
 * - New puzzle: yellow ribbons are tied on the board and the tiles rise from them; or two who served ride by in a jeep.
 * - Win: someone comes home, to a tree with a yellow ribbon and those who waited there; or the flag is raised at sunrise.
 *   Under the sea golden jellies hang like lights.
 *
 * The flag goes to the top and stays there: it is at half-staff on Memorial Day, not on this day. It is hoisted from over the
 * heads of the cats and touches neither the ground nor any of them, and nothing flies into it.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catCoat } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { hangLanterns, paintedHat, seaGrowth } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, flagPole, flagTop, lineUp, march, openScene, passBox, planFlagPole, playHits, playUnderSea,
  roomUnder, spotBox, spotPlan, stand, svg, type FlagPole, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { CAP_OVER, FIELD_CAP, OLIVE, SAILOR_CAP, coatOf, pawOnHeart, peakedCap, salute, sideCap, wave } from './caps';

export type RibbonVariant = ShuffleVariant<'yellow-ribbon'>;
export type RibbonPlan = ScenePlan<RibbonVariant>;

const THANKS = 'Thank you for your service';
const INK = '#2a2410';
/** Caps of every branch, one after the other. */
const CAPS = [FIELD_CAP, SAILOR_CAP, sideCap('#33456f', '#c9d3e6'), peakedCap('#f7f7f4', '#f7f7f4'), sideCap('#6f7a4a', '#e0c878'), peakedCap('#26355c', '#1a2440')] as const;
const capOf = (index: number): string => CAPS[index % CAPS.length]!;

/** A yellow ribbon tied in a bow, 80 x 84. Its ends are `ribbon-end` groups. */
const BOW = svg(
  '0 0 80 84',
  `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round"><g class="ribbon-end"><path d="M36 36 C28 50 22 62 12 76 L23 74 L29 82 C36 66 41 52 43 38 Z" fill="#e8ac1c"/></g><g class="ribbon-end"><path d="M44 36 C52 50 58 62 68 76 L57 74 L51 82 C44 66 39 52 37 38 Z" fill="#f2bd2c"/></g>` +
    '<path d="M38 33 C26 12 6 6 4 20 C2 36 22 42 38 33 Z" fill="#fbd049"/><path d="M42 33 C54 12 74 6 76 20 C78 36 58 42 42 33 Z" fill="#fbd049"/><path d="M34 32 C26 22 14 18 12 23 C11 30 22 35 34 32 Z M46 32 C54 22 66 18 68 23 C69 30 58 35 46 32 Z" fill="#c98f12"/><path d="M33 27 C36 24 44 24 47 27 C49 32 49 36 47 41 C44 43 36 43 33 41 C31 36 31 32 33 27 Z" fill="#f2bd2c"/></g>',
);

/** The jeep with two who served, to our right: 200 x 120. */
export const JEEP_ASPECT = 120 / 200;
function jeepSvg(paint: number): string {
  const wheel = (x: number) =>
    `<circle cx="${x}" cy="100" r="18" fill="#23261c" stroke="#12140c" stroke-width="2"/><g class="jeep-wheel" style="transform-origin:${x}px 100px"><circle cx="${x}" cy="100" r="9" fill="#7c8752" stroke="#12140c" stroke-width="1.6"/><path d="M${x - 5} 100 H${x + 5} M${x} 95 V105" stroke="#12140c" stroke-width="2" stroke-linecap="round"/></g>`;
  const rider = (x: number, index: number) => {
    const coat = catCoat(paint + index);
    return `<svg x="${x}" y="8" width="50" height="64" viewBox="0 0 50 64">${dressedCat(paint + index, capOf(index * 4 + 1) + wave(coat), 'happy', 'up', BEARING)}</svg>`;
  };
  return svg(
    '0 0 200 120',
    `${rider(32, 0)}${rider(82, 1)}<g stroke="#23281a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M134 62 L126 28" fill="none" stroke-width="3.4"/><path d="M8 58 H30 L36 66 H122 L134 60 H176 C188 60 192 66 192 76 V94 H8 Z" fill="#76814c"/><path d="M8 94 H192 V101 H8 Z" fill="#59633a"/><path d="M134 61 V93 M60 67 V93 M108 67 V93" fill="none" stroke-width="1.5"/><path d="M0 64 H8 V88 H0 Z" fill="#23261c"/><circle cx="184" cy="72" r="5.4" fill="#fff3c0"/></g>` +
      `<path d="M84 70 L87.2 77 L94.6 77.8 L89 82.8 L90.7 90.2 L84 86.4 L77.3 90.2 L79 82.8 L73.4 77.8 L80.8 77 Z" fill="#ffffff"/>${wheel(42)}${wheel(158)}`,
  );
}

const TIE_MS = 460;

export function planRibbons(stage: SceneStage, random: Random = Math.random, variant: RibbonVariant = 'ribbons'): RibbonPlan {
  if (variant === 'jeep') {
    return crossingPlan(stage, random, variant, { aspect: JEEP_ASPECT, widest: 0.6, ms: 2700, every: 1750 }, ({ enterAt, exitAt }) => [{ at: lerp(enterAt, exitAt, 0.14), sound: 'rumble' } as SoundCue, { at: lerp(enterAt, exitAt, 0.5), sound: 'honk' } as SoundCue, { at: lerp(enterAt, exitAt, 0.7), sound: 'rumble' } as SoundCue], 0.48);
  }
  return spotPlan(stage, random, variant, { count: 12, per: 6, reach: 2.4, wait: TIE_MS }, 'pluck');
}

export function playRibbons(layer: HTMLElement, plan: RibbonPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'jeep' ? 'knock' : 'lift');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2.1, 44, 118);
  for (const { x, y, at } of plan.spots) {
    const box = spotBox(layer, 'veterans-bow', x, y, wide, wide * 1.05, BOW, at, 1900);
    for (const [index, end] of [...box.querySelectorAll('.ribbon-end')].entries()) animate(end, [{ transform: `rotate(${index ? -34 : 34}deg)` }, { transform: `rotate(${index ? 9 : -9}deg)` }, { transform: 'none' }], at, 1000, 'ease-out');
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'veterans-jeep', `<div class="season-fill">${jeepSvg(plan.paint + turn * 2)}</div>`);
    animate(box.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-2.4%) rotate(-0.7deg)' }, { transform: 'none' }], pass.enterAt, 300, 'ease-in-out', Math.ceil(span / 300));
    for (const wheel of box.querySelectorAll('.jeep-wheel')) animate(wheel, [{ rotate: '0deg' }, { rotate: '360deg' }], pass.enterAt, 620, 'linear', Math.ceil(span / 620));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const HOME_MS = 9400;
/** The one who comes home is there now. */
export const HOME_AT = 3500;
export const COLORS_MS = 9400;
/** The flag is hoisted from now on, and is at the top after that. */
export const HOIST_AT = 1100;
export const HOIST_MS = 3300;

export interface HomePlan {
  tree: { x: number; height: number };
  /** Those who wait, the kittens the nearest to the way. */
  family: { x: number; height: number }[];
  home: { x: number; height: number; from: number };
}

export function planHome(view: Size, floor: number): HomePlan {
  const room = roomUnder(floor);
  const tall = clamp(Math.min(room, view.width * 0.95), 60, 430);
  const cat = clamp(Math.min(room * 0.5, view.width * 0.25), 30, 200);
  const kitten = cat * 0.62;
  // The trunk, a cat, two kittens, the one who comes: together in the middle of the page.
  const wide = tall * 0.16 + (cat + kitten * 2) * SITTING + cat * 1.24;
  let x = Math.max(tall * 0.08, (view.width - wide) / 2);
  const tree = { x: x + tall * 0.08, height: tall };
  x += tall * 0.16;
  const family = [cat, kitten, kitten].map((height) => {
    const place = { x: x + (height * SITTING) / 2, height };
    x += height * SITTING;
    return place;
  });
  return { tree, family, home: { x: x + cat * 0.62, height: cat, from: view.width + cat } };
}

/** A tree in its fall colors with a yellow ribbon round its trunk, 160 x 200; the trunk is in the middle. */
const TREE = (() => {
  const puffs: readonly (readonly [number, number, number])[] = [[42, 62, 32], [80, 40, 38], [118, 62, 32], [60, 88, 28], [102, 88, 28], [26, 84, 20], [134, 84, 20]];
  const crown = (dx: number, dy: number, scale: number, fill: string) => puffs.map(([x, y, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${(r * scale).toFixed(1)}" fill="${fill}"/>`).join('');
  return svg(
    '0 0 160 200',
    '<path d="M68 202 C72 176 72 150 70 122 L54 92 M92 202 C88 176 88 150 90 122 L108 92" fill="none" stroke="#3e2614" stroke-width="5"/><path d="M64 202 C71 176 71 148 68 110 H92 C89 148 89 176 96 202 Z" fill="#7a4e2c" stroke="#3e2614" stroke-width="2.4" stroke-linejoin="round"/>' +
      `<g class="home-crown">${crown(0, 1.6, 1.06, '#8a3d12')}${crown(0, 0, 1, '#d9782a')}${crown(-4, -6, 0.64, '#f0a347')}</g>` +
      `<path d="M69.6 144 C76 148 84 148 90.4 144 L90.6 155 C84 159 76 159 69.4 155 Z" fill="#f2bd2c" stroke="${INK}" stroke-width="1.6"/><svg x="62" y="134" width="36" height="37.8">${BOW}</svg>`,
  );
})();

/** A long green bag over the shoulder, behind the cat of 50 x 64. */
const BAG = `<g stroke="#2c321a" stroke-width="1.6" stroke-linejoin="round"><path d="M34 26 C44 18 54 22 58 32 L64 50 C64 58 54 62 48 56 L36 40 Z" fill="#8a9560"/><path d="M56 27 L62 24 L64 32 L59 34 Z" fill="#6f7a4a"/><path d="M46 45 L60 38" fill="none"/></g>`;

export function playHome(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-veterans-home', HOME_MS, (scene, view, floor) => {
    const { tree, family, home } = planHome(view, floor);
    const room = roomUnder(floor);
    const lawn = document.createElement('div');
    lawn.className = 'veterans-lawn';
    lawn.style.top = `${(floor - room * 0.13).toFixed(1)}px`;
    scene.append(lawn);
    const trunk = stand(scene, 'veterans-tree', tree.x, floor, tree.height * 0.8, tree.height, TREE);
    animate(trunk.querySelector('.home-crown')!, [{ transform: 'rotate(-0.8deg)' }, { transform: 'rotate(0.8deg)' }, { transform: 'rotate(-0.8deg)' }], 0, 3200, 'ease-in-out', 4);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of family.entries()) {
      const coat = catCoat(paint + index + 1);
      const cat = stand(scene, 'veterans-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index + 1, wave(coat), 'happy', 'up', BEARING)}</div>`);
      // The kittens cannot wait.
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `translateY(${index ? -13 : -4}%)` }, { transform: 'none' }], 700 + index * 170, 560, 'ease-in-out', index ? 12 : 6);
    }
    const coat = catCoat(paint);
    const width = home.height * SITTING;
    const body = `<div class="season-fill">${dressedCat(paint, coatOf(OLIVE) + FIELD_CAP + wave(coat, OLIVE), 'happy', 'up', BEARING).replace(/^(<svg[^>]*>)/, `$1${BAG}`)}</div>`;
    const soldier = stand(scene, 'veterans-soldier', home.x, floor, width, home.height, body);
    const walk = HOME_AT - 500;
    animate(soldier, [{ transform: `translateX(${(home.from - home.x).toFixed(1)}px)` }, { transform: 'none' }], 500, walk, 'cubic-bezier(0.3, 0.3, 0.5, 1)');
    march(soldier, 500, walk, 380);
    for (let index = 0; index < 5; index += 1) {
      const size = clamp(home.height * 0.16, 9, 26);
      const heart = fixedBox('season-prop veterans-heart', home.x - width * 0.9 + (index - 2) * size * 1.3, floor - home.height * 1.02, size, size);
      heart.innerHTML = svg('0 0 24 24', '<path d="M12 21 C2 14 1 8 4 5 C7 2 11 4 12 8 C13 4 17 2 20 5 C23 8 22 14 12 21 Z" fill="#d8394a" stroke="#6b1420" stroke-width="1.6"/>');
      scene.append(heart);
      animate(heart, [{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 1, transform: 'none', offset: 0.25 }, { opacity: 0, transform: `translateY(${(-room * 0.26).toFixed(0)}px)` }], HOME_AT + 200 + index * 260, 1900, 'ease-out');
    }
    showWords(scene, WORDS_Y, 'Welcome home!', '', HOME_AT - 200, HOME_AT + 1900, 'is-veterans');
    showWords(scene, WORDS_Y, THANKS, '', HOME_AT + 2000, HOME_MS - 200, 'is-veterans');
    return [{ at: HOME_AT, sound: 'pluck' }, { at: HOME_AT + 350, sound: 'pluck' }, { at: HOME_AT + 700, sound: 'pluck' }, { at: HOME_AT + 2000, sound: 'candle' }];
  });
}

export interface ColorsPlan {
  pole: FlagPole;
  /** How far over the ground the flag is hoisted from: over every cap. */
  clear: number;
  cats: { x: number; height: number }[];
  sun: { x: number; size: number };
}

export function planColors(view: Size, floor: number): ColorsPlan {
  const height = clamp(roomUnder(floor), 60, 470);
  const pole = planFlagPole(0, floor, height, view.width * 0.44);
  pole.x = view.width / 2 - pole.flag.width * 0.3;
  const cat = clamp(Math.min(height * 0.33, view.width * 0.2), 26, 130);
  return {
    pole,
    clear: cat * (1 + CAP_OVER) + 4,
    cats: [...lineUp(pole.x - 7, 0, cat, 4), ...lineUp(pole.x + 7, view.width, cat, 4)],
    sun: { x: view.width * 0.8, size: clamp(height * 0.3, 40, 130) },
  };
}

export function playColors(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-veterans-sunrise', COLORS_MS, (scene, view, floor) => {
    const { pole, clear, cats, sun } = planColors(view, floor);
    const room = roomUnder(floor);
    const day = document.createElement('div');
    day.className = 'veterans-day';
    scene.append(day);
    animate(day, [{ opacity: 0 }, { opacity: 1 }], HOIST_AT, HOIST_MS, 'ease-in-out');
    const disc = fixedBox('veterans-sun', sun.x, floor - room * 0.36, sun.size, sun.size);
    scene.append(disc);
    animate(disc, [{ transform: `translateY(${(room * 0.4).toFixed(1)}px)` }, { transform: 'none' }], 200, HOIST_AT + HOIST_MS, 'ease-out');
    const lawn = document.createElement('div');
    lawn.className = 'veterans-lawn';
    lawn.style.top = `${(floor - room * 0.13).toFixed(1)}px`;
    scene.append(lawn);
    flagPole(scene, pole, flagTop(pole, 'low', clear), flagTop(pole, 'peak'), HOIST_AT, HOIST_MS);
    const paint = Math.floor(random() * CAT_FACES.length);
    for (const [index, { x, height }] of cats.entries()) {
      const coat = catCoat(paint + index);
      // Who served salutes. The last one on each side did not, and has a paw on the heart.
      const guest = index % 4 === 3;
      stand(scene, 'veterans-cat', x, floor, height * SITTING, height, dressedCat(paint + index, guest ? pawOnHeart(coat) : capOf(index) + salute(coat), 'calm', 'up', BEARING));
    }
    showWords(scene, WORDS_Y, THANKS, '', HOIST_AT + HOIST_MS + 200, COLORS_MS - 200, 'is-veterans');
    return [{ at: HOIST_AT - 200, sound: 'trumpet' }, { at: HOIST_AT + HOIST_MS, sound: 'candle' }];
  });
}

/* ---------- Under the sea ---------- */

export function playVeteransSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: THANKS,
    words: 'is-veterans',
    // The painted cap in blue.
    hat: `<div style="position:absolute;inset:0;filter:hue-rotate(222deg)">${paintedHat('hat-cap')}</div>`,
    props: [seaGrowth('sea-lily', 0.12, 0.54, 0, 'filter:hue-rotate(32deg) saturate(1.4) brightness(1.15)'), seaGrowth('sea-lily', 0.88, 0.54, 2, 'filter:hue-rotate(32deg) saturate(1.4) brightness(1.15)')],
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, ([[0.2, 0.66], [0.4, 0.56], [0.6, 0.66], [0.8, 0.56]] as const).map(([at, up]) => ({ name: 'jelly-star' as const, at, up, height: 0.2, light: '255 214 120' })));
    },
    sounds: [{ at: 1900, sound: 'pluck' }, { at: 2400, sound: 'pluck' }, { at: 2900, sound: 'pluck' }],
  }, random);
}
