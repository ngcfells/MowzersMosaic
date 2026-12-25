/**
 * Labor Day: for everyone who works, and a day off for them.
 *
 * - New puzzle: a crew in hard hats wheels the tiles away; or hammers knock them loose.
 * - Win: workers of many trades stand together in front of what they are building; or they hang up their hats and rest by the
 *   lake. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catHeadSvg, catHold, sitShoulder } from '../../ui/pets';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { hangLanterns, paintedHat, seaPile, standStill } from '../../ui/sea-art';
import {
  BEARING, SITTING, WORDS_Y, crossingPlan, dressedCat, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotBox, spotPlan, stand, svg,
  march, type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';
import { VEST, coatOf, crewCap, wave, type Outfit } from './caps';

export type WorkVariant = ShuffleVariant<'at-work'>;
export type WorkPlan = ScenePlan<WorkVariant>;

const GREETING = 'Happy Labor Day!';
const INK = '#1c222b';

/** What the trades wear on their heads, for the sitting cat of 50 x 64. */
const hardHat = (color: string): string =>
  `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M12 9 C11 -10 39 -10 38 9 Z" fill="${color}"/><path d="M21.6 6.6 C21 -5 22.4 -8 25 -8 C27.6 -8 29 -5 28.4 6.6 Z" fill="${color}"/><path d="M7 11 C14 5 36 5 43 11 C44 13.6 42 14 40 13.6 C31 10.6 19 10.6 10 13.6 C8 14 6 13.6 7 11 Z" fill="${color}"/></g><path d="M16 1 C17 -3 19 -4.6 20 -5" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>`;
const CHEF_HAT = `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M14 4 C4 2 5 -12 15 -11 C18 -19 32 -19 35 -11 C45 -12 46 2 36 4 Z" fill="#ffffff"/><path d="M13.6 2 H36.4 V10.4 C29 7.4 21 7.4 13.6 10.4 Z" fill="#f2f4f7"/></g><path d="M20 -8 V0 M30 -8 V0" stroke="#b9c2d0" stroke-width="1.2" stroke-linecap="round"/>`;
const STRAW_HAT = `<g stroke="#4a3310" stroke-width="1.5" stroke-linejoin="round"><path d="M14 7 C14 -9 36 -9 36 7 Z" fill="#ecc968"/><path d="M1 9.6 C12 2.6 38 2.6 49 9.6 C38 14 12 14 1 9.6 Z" fill="#f4d987"/></g><path d="M14.4 3.6 C21 1.6 29 1.6 35.6 3.6" fill="none" stroke="#b4442e" stroke-width="2.6"/>`;

const WHITES: Outfit = { fill: '#f7f8fa', line: '#3a4454', on: '<path d="M20.6 40 h0.01 M20.6 45 h0.01 M20.6 50 h0.01 M29.4 40 h0.01 M29.4 45 h0.01 M29.4 50 h0.01" stroke="#3a4454" stroke-width="2.4" stroke-linecap="round"/>' };
const OVERALLS: Outfit = { fill: '#b8443a', line: '#3c1410', on: '<path d="M17 37 L18 44 H32 L33 37 M18 44 V56.4 C22 57 28 57 32 56.4 V44 Z" fill="#4a6ea8" stroke="#1a2a48" stroke-width="1.5" stroke-linejoin="round"/><path d="M22 47 h6 v4 h-6 Z" fill="#6f92c8" stroke="#1a2a48" stroke-width="1"/>' };
const SCRUBS: Outfit = { fill: '#58b0a4', line: '#164540', on: '<path d="M20 35.6 L25 42 L30 35.6" fill="none" stroke="#164540" stroke-width="1.6"/><path d="M29 44 h6 v5 h-6 Z" fill="#7cc8bd" stroke="#164540" stroke-width="1"/>' };
const COVERALL: Outfit = { fill: '#3f5f94', line: '#14233f', on: '<path d="M25 36 V56" stroke="#14233f" stroke-width="1.3"/><path d="M15 40 h7 v4 h-7 Z" fill="#f4ead2" stroke="#14233f" stroke-width="0.9"/>' };
/** A builder, a cook, a farmer, a nurse and a mechanic. */
export const TRADES: readonly { hat: string; outfit: Outfit }[] = [
  { hat: hardHat('#f3c22e'), outfit: VEST },
  { hat: CHEF_HAT, outfit: WHITES },
  { hat: STRAW_HAT, outfit: OVERALLS },
  { hat: crewCap('#3f9488'), outfit: SCRUBS },
  { hat: crewCap('#33507f'), outfit: COVERALL },
];
/** The tallest of the hats stands this much over its cat, for a height of one. */
export const HAT_OVER = 17 / 64;

/** A cat in a hard hat that walks behind a wheelbarrow, to our right, both paws round its handles: 176 x 92. */
export const CREW_ASPECT = 92 / 176;
/** The handles, one beyond the other, as the cat's own drawing has them: from behind its paws to the barrow. */
const handle = (y: number): string => `<path d="M41 ${y + 0.6} L84 ${y - 4}" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M41 ${y + 0.6} L84 ${y - 4}" stroke="#a87444" stroke-width="2.8" stroke-linecap="round"/>`;
function crewSvg(paint: number, color: string): string {
  const bricks = [[118, 30], [138, 30], [158, 30], [127, 19], [148, 19], [138, 8]].map(([x, y]) => `<path d="M${x} ${y} h19 v10 h-19 Z" fill="#c4583c" stroke="${INK}" stroke-width="1.6"/>`).join('');
  const sleeve = { sleeve: { fill: VEST.fill, line: VEST.line } };
  const far = catHold(catCoat(paint), handle(39.5), [[1, [49, 39.5], [42, 41]]], sleeve);
  const near = catHold(catCoat(paint), handle(47), [[-1, [47, 47], [27, 49]]], sleeve);
  const cat = dressedCat(paint, far + coatOf(VEST) + hardHat(color) + near, 'happy', 'up', BEARING);
  return svg(
    '24 0 176 92',
    `${bricks}<svg x="32" y="20" width="54.7" height="70" viewBox="0 0 50 64" overflow="visible">${cat}</svg><g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M120 60 L168 76 M124 62 L130 88" fill="none" stroke="#6b4a2c" stroke-width="4.4"/><path d="M110 40 H188 L170 66 H124 Z" fill="#3f8f5c"/></g><g class="barrow-wheel" style="transform-origin:174px 78px"><circle cx="174" cy="78" r="12" fill="#2a2d34" stroke="#0e1016" stroke-width="2"/><circle cx="174" cy="78" r="5.6" fill="#cfd6df"/><path d="M164 78 H184 M174 68 V88" stroke="#cfd6df" stroke-width="2"/></g>`,
  );
}
/** A hammer that strikes to our left, 80 x 80. It turns about the end of its handle. */
const HAMMER = svg('0 0 80 80', `<g class="labor-hammer" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"><path d="M34 20 L72 64 C74 68 70 74 65 72 L27 27 Z" fill="#c98a4a"/><path d="M52 41 L72 64 C74 68 70 74 65 72 L45 49 Z" fill="#c23b34"/><path d="M12 36 L6 28 L24 10 L32 14 L44 10 L46 14 L36 24 L20 42 Z" fill="#aab4c0"/><path d="M20 42 L12 36 L6 28 L2 32 L16 48 Z" fill="#7f8a98"/></g>`);

const SWING_MS = 420;

export function planWork(stage: SceneStage, random: Random = Math.random, variant: WorkVariant = 'crew'): WorkPlan {
  if (variant === 'hammers') {
    const plan = spotPlan(stage, random, variant, { count: 12, per: 5, reach: 2.2, wait: SWING_MS }, 'clank');
    return { ...plan, sounds: plan.sounds.map(({ at, sound }) => ({ at: at + SWING_MS, sound })) };
  }
  return crossingPlan(stage, random, variant, { aspect: CREW_ASPECT, widest: 0.66, ms: 2800, every: 1750 }, ({ enterAt, exitAt }) => [0.2, 0.5, 0.75].map((share, index): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: index === 1 ? 'clank' : 'rumble' })), 0.48);
}

export function playWork(layer: HTMLElement, plan: WorkPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, plan.variant === 'hammers' ? 'knock' : 'follow');
  const wide = clamp((stage.tiles[0]?.size ?? 30) * 2.2, 46, 124);
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    // The head comes down on the spot itself.
    const box = spotBox(layer, 'labor-tool', x + wide * 0.34, y - wide * 0.04, wide, wide, HAMMER, at, 1250);
    animate(box.querySelector('.labor-hammer')!, [{ transform: 'rotate(62deg)' }, { transform: 'rotate(74deg)', offset: 0.45, easing: 'ease-in' }, { transform: 'rotate(0deg)' }], at, SWING_MS);
    animate(box.querySelector('.labor-hammer')!, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(17deg)', offset: 0.4 }, { transform: 'rotate(0deg)' }], at + SWING_MS, 420, 'ease-out');
    for (let bit = 0; bit < 5; bit += 1) {
      const spark = fixedBox('season-spot labor-spark', x, y, wide * 0.1, wide * 0.1);
      layer.append(spark);
      const turn = lerp(-2.9, -0.3, bit / 4) + index * 0.1;
      animate(spark, [{ opacity: 0, transform: 'none' }, { opacity: 1, transform: 'none', offset: 0.03 }, { opacity: 0, transform: `translate(${(Math.cos(turn) * wide * 0.8).toFixed(1)}px, ${(Math.sin(turn) * wide * 0.8).toFixed(1)}px) scale(0.4)` }], at + SWING_MS, 480, 'ease-out');
    }
  }
  for (const [turn, pass] of plan.passes.entries()) {
    const span = pass.exitAt - pass.enterAt;
    const box = passBox(layer, pass, 'labor-crew', crewSvg(plan.paint + turn, ['#f3c22e', '#f4f6f9', '#ef7f34'][turn % 3]!));
    march(box, pass.enterAt, span, 400);
    animate(box.querySelector('.barrow-wheel')!, [{ rotate: '0deg' }, { rotate: '360deg' }], pass.enterAt, 720, 'linear', Math.ceil(span / 720));
  }
  return taken;
}

/* ---------- The wins ---------- */

export const TRADES_MS = 8800;
export const LAKE_MS = 9400;

export interface TradesPlan {
  site: { width: number; height: number };
  crew: { x: number; height: number; at: number }[];
}

export function planTrades(view: Size, floor: number): TradesPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.6, view.width * 0.245), 32, 210);
  const step = Math.min(height * SITTING * 1.1, (view.width * 0.98) / TRADES.length);
  const tall = Math.min(room, view.width * 0.7);
  return { site: { width: tall * 1.4, height: tall }, crew: TRADES.map((_, index) => ({ x: view.width / 2 + (index - (TRADES.length - 1) / 2) * step, height, at: 500 + index * 420 })) };
}

/** A tower that is being built, and its crane with a load that swings: 280 x 200. */
const SITE = (() => {
  const floors = [0, 1, 2, 3, 4].map((level) => {
    const y = 168 - level * 30;
    const wall = level < 3 ? `<path d="M50 ${y} h100 v30 h-100 Z" fill="${level % 2 ? '#d99a6c' : '#cf8a5c'}"/>${[60, 84, 108, 132].map((x) => `<path d="M${x} ${y + 8} h11 v15 h-11 Z" fill="#cfe8f5"/>`).join('')}` : `<path d="M50 ${y} V${y + 30} M83 ${y} V${y + 30} M117 ${y} V${y + 30} M150 ${y} V${y + 30}" fill="none" stroke="#b8563a" stroke-width="5"/>`;
    return `${wall}<path d="M44 ${y - 3} h112 v6 h-112 Z" fill="#8b939d"/>`;
  }).join('');
  const truss = (from: number, to: number, step: number, up: boolean) => Array.from({ length: Math.floor((to - from) / step) }, (_, index) => (up ? `M206 ${from + index * step} L220 ${from + (index + 1) * step} M220 ${from + index * step} L206 ${from + (index + 1) * step}` : `M${from + index * step} 26 L${from + (index + 0.5) * step} 14 L${from + (index + 1) * step} 26`)).join(' ');
  return svg(
    '0 0 280 200',
    `<g stroke="${INK}" stroke-width="1.8" stroke-linejoin="round">${floors}</g><g fill="none" stroke="#e0a21c" stroke-linecap="round"><path d="M206 200 V26 M220 200 V26 M60 26 H268 M72 14 H262 M60 26 L72 14 M268 26 L262 14 M206 26 L213 2 L220 26" stroke-width="3.4"/><path d="${truss(32, 200, 14, true)} ${truss(76, 262, 14, false)}" stroke-width="1.6"/></g><path d="M246 26 h20 v18 h-20 Z" fill="#8b939d" stroke="${INK}" stroke-width="1.8"/>` +
      `<g class="crane-load"><path d="M98 26 V62 M98 62 L78 74 M98 62 L118 74" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M70 74 H126 V82 H70 Z" fill="#b8563a" stroke="${INK}" stroke-width="1.8"/></g>`,
  );
})();

export function playTrades(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-labor-site', TRADES_MS, (scene, view, floor) => {
    const { site, crew } = planTrades(view, floor);
    const back = stand(scene, 'labor-site', view.width / 2, floor, site.width, site.height, SITE);
    animate(back.querySelector('.crane-load')!, [{ transform: 'rotate(-3.5deg)' }, { transform: 'rotate(3.5deg)' }, { transform: 'rotate(-3.5deg)' }], 0, 3200, 'ease-in-out', 3);
    const street = document.createElement('div');
    street.className = 'labor-street';
    street.style.top = `${(floor - site.height * 0.06).toFixed(1)}px`;
    scene.append(street);
    const paint = Math.floor(random() * CAT_FACES.length);
    const places = [2, 1, 3, 0, 4];
    for (const [index, { hat, outfit }] of TRADES.entries()) {
      const { x, height } = crew[places[index]!]!;
      const coat = catCoat(paint + index);
      const cat = stand(scene, 'labor-cat', x, floor, height * SITTING, height, `<div class="season-fill">${dressedCat(paint + index, coatOf(outfit) + hat + wave(coat, outfit), 'happy', 'up', BEARING)}</div>`);
      riseUp(cat, crew[index]!.at, 560, HAT_OVER);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: `translateY(-5%) rotate(${index % 2 ? 2.5 : -2.5}deg)` }, { transform: 'none' }], 3200 + index * 120, 760, 'ease-in-out', 6);
    }
    showWords(scene, WORDS_Y, GREETING, 'Thank you for all you do', 2900, TRADES_MS - 200, 'is-labor');
    return [...crew.map(({ at }, index): SoundCue => ({ at, sound: index % 2 ? 'hop' : 'clank' })), { at: 2900, sound: 'horn' }];
  });
}

export interface LakePlan {
  hammock: { x: number; width: number; height: number };
  guests: { x: number; height: number; at: number }[];
}

/** The hammock with its two trees is 260 x 150. */
export function planLake(view: Size, floor: number): LakePlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.86, (view.width * 0.98 * 150) / 260), 50, 330);
  const width = (height * 260) / 150;
  const cat = height * 0.5;
  const step = cat * SITTING * 1.1;
  const free = (view.width - width) / 2;
  const aside = clamp(Math.floor(free / step), 0, 2);
  return {
    hammock: { x: view.width / 2, width, height },
    guests: [-1, 1].flatMap((way) => Array.from({ length: aside }, (_, index) => ({ x: view.width / 2 + way * (width / 2 + step * (index + 0.5)), height: cat, at: 500 + index * 300 + (way === 1 ? 150 : 0) }))),
  };
}

/** Two pines, the hats of the trades hung on them, and a hammock that swings with a cat in it. */
function hammockSvg(paint: number): string {
  const coat = catCoat(paint);
  const pine = (x: number) => `<path d="M${x - 7} 150 L${x - 5} 20 H${x + 5} L${x + 7} 150 Z" fill="#7a4e2c"/><path d="M${x} -2 L${x - 30} 40 H${x - 13} L${x - 36} 74 H${x + 36} L${x + 13} 40 H${x + 30} Z" fill="#3f7a4a"/>`;
  const hung = (x: number, y: number, turn: number, hat: string) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(0.56) translate(-25 -4)">${hat}</g>`;
  return svg(
    '0 0 260 150',
    `<g stroke="#2a2416" stroke-width="2.2" stroke-linejoin="round">${pine(36)}${pine(224)}</g>${hung(50, 92, 24, hardHat('#f3c22e'))}${hung(210, 90, -22, CHEF_HAT)}${hung(212, 116, -18, STRAW_HAT)}` +
      `<g class="hammock"><path d="M42 82 L78 96 M218 82 L182 96" stroke="#4a3a24" stroke-width="2.4"/><path d="M166 104 C178 96 186 100 192 112" fill="none" stroke="${coat.line}" stroke-width="7" stroke-linecap="round"/><path d="M166 104 C178 96 186 100 192 112" fill="none" stroke="${coat.fur}" stroke-width="4.4" stroke-linecap="round"/><path d="M90 106 C96 88 156 86 172 104 L166 124 H98 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2"/><svg x="76" y="68" width="48" height="41.6" viewBox="0 0 30 26">${catHeadSvg(paint, 'happy')}</svg>` +
      `<path d="M74 94 C96 112 164 112 186 94 C184 126 158 138 130 138 C102 138 76 126 74 94 Z" fill="#f4ead2" stroke="#2a2416" stroke-width="2.2" stroke-linejoin="round"/><path d="M80 111 C104 126 156 126 180 111 M92 127 C112 135 148 135 168 127" fill="none" stroke="#c2543c" stroke-width="4"/><ellipse cx="146" cy="101" rx="7" ry="5.4" fill="${coat.muzzle ?? coat.fur}" stroke="${coat.line}" stroke-width="1.8"/></g>`,
  );
}
/** A cat with a glass of lemonade. */
function sipper(paint: number): string {
  const coat = catCoat(paint);
  const glass = '<path d="M37 28 H50 L48 43 H39 Z" fill="#ffe680" stroke="#3a4454" stroke-width="1.4" stroke-linejoin="round"/><path d="M45 28 L49 17" stroke="#e2453c" stroke-width="1.8" stroke-linecap="round"/><circle cx="38" cy="28" r="3.6" fill="#ffd23c" stroke="#3a4454" stroke-width="1"/>';
  return dressedCat(paint, catArm(coat, sitShoulder(-1), [11, 48], { elbow: [11.5, 42] }) + catHold(coat, glass, [[1, [42.6, 38]]]), 'happy', 'up', BEARING);
}

export function playLake(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-labor-lake', LAKE_MS, (scene, view, floor) => {
    const { hammock, guests } = planLake(view, floor);
    const room = roomUnder(floor);
    const sun = fixedBox('labor-sun', view.width * 0.5, floor - room * 0.44, clamp(room * 0.3, 34, 130), clamp(room * 0.3, 34, 130));
    scene.append(sun);
    animate(sun, [{ transform: `translateY(${(-room * 0.16).toFixed(1)}px)` }, { transform: 'none' }], 0, LAKE_MS);
    for (const [name, share] of [['labor-water', 0.42], ['labor-shore', 0.17]] as const) {
      const band = document.createElement('div');
      band.className = name;
      band.style.top = `${(floor - room * share).toFixed(1)}px`;
      scene.append(band);
    }
    const paint = Math.floor(random() * CAT_FACES.length);
    const box = stand(scene, 'labor-hammock', hammock.x, floor, hammock.width, hammock.height, hammockSvg(paint));
    animate(box.querySelector('.hammock')!, [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }], 0, 2700, 'ease-in-out', 4);
    for (const [index, { x, height, at }] of guests.entries()) {
      const cat = stand(scene, 'labor-cat', x, floor, height * SITTING, height, `<div class="season-fill">${sipper(paint + index + 1)}</div>`);
      riseUp(cat, at, 600);
      animate(cat.firstElementChild!, [{ transform: 'rotate(-1.6deg)' }, { transform: 'rotate(1.6deg)' }, { transform: 'rotate(-1.6deg)' }], 1300, 2100 + index * 110, 'ease-in-out', 4);
    }
    showWords(scene, WORDS_Y, GREETING, 'Time to put your paws up', 2300, LAKE_MS - 200, 'is-labor');
    return [{ at: 300, sound: 'gust' }, { at: 2300, sound: 'pluck' }, { at: 2800, sound: 'pluck' }, { at: 4600, sound: 'gust' }];
  });
}

/* ---------- Under the sea ---------- */

export function playLaborSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    line: 'Thank you for all you do',
    words: 'is-labor',
    // The painted cap in the yellow of a hard hat.
    hat: `<div style="position:absolute;inset:0;filter:hue-rotate(48deg) brightness(1.7)">${paintedHat('hat-cap')}</div>`,
    // The sea folk build towers of stone and shell.
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, ([[0.3, 0.68], [0.7, 0.68]] as const).map(([at, up]) => ({ name: 'jelly-lantern' as const, at, up, height: 0.19, light: '255 206 110' })));
      standStill(scene, view, floor, room, [seaPile([{ name: 'sea-pillar' }, { name: 'shell-open', scale: 0.7 }], 0.12, 0.56), seaPile([{ name: 'sea-pillar', scale: 0.8 }, { name: 'sand-dollar', scale: 0.8 }], 0.9, 0.46)]);
    },
    sounds: [{ at: 1500, sound: 'clank' }, { at: 2300, sound: 'clank' }],
  }, random);
}
