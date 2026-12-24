/**
 * Loy Krathong, under the full moon of the twelfth Thai month: people float a small basket of banana leaf with a flower and a candle. In
 * the north it is Yi Peng too, with lanterns that rise into the sky. Calm: the baskets are never knocked over. No Buddha images
 * and no monks.
 *
 * - New puzzle: baskets float over the board and the tiles rise with their light; or sky lanterns carry tiles up.
 * - Win: a river full of lights; or a sky full of lanterns, seen from a platform over the rooftops. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catSitSvg } from '../../ui/pets';
import { animate, fixedBox, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaDrift } from '../../ui/sea-art';
import {
  SITTING, SKY_MS, crossingPlan, lanternSky, openScene, passBox, playHits, playRiver, playUnderSea, riseUp, roomUnder, skyLantern, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type KrathongVariant = ShuffleVariant<'krathongs'>;
export type KrathongPlan = ScenePlan<KrathongVariant>;

/** A basket of folded banana leaves with lotus, marigolds and a candle, 80 x 70. Its flame is in `krathong-flame`. */
export const krathong = (index = 0): string => {
  const flower = ['#f48ab8', '#ffffff', '#c89af0', '#ffb0cc'][index % 4]!;
  const leaf = (x: number, high: number) => `<path d="M${x - 9} 52 C${x - 8} ${52 - high * 0.6} ${x - 2} ${52 - high} ${x} ${50 - high} C${x + 2} ${52 - high} ${x + 8} ${52 - high * 0.6} ${x + 9} 52 Z" fill="#5fae46" stroke="#1f5a24" stroke-width="1.7" stroke-linejoin="round"/>`;
  const petal = (turn: number) => `<path transform="rotate(${turn} 40 40)" d="M40 41 C32 34 34 22 40 17 C46 22 48 34 40 41 Z" fill="${flower}" stroke="#8a2c5e" stroke-width="1.4"/>`;
  return svg(
    '0 0 80 70',
    `<path d="M39 26 V8 H42 V26 Z" fill="#fff6dc" stroke="#a8843a" stroke-width="1.2"/><path class="krathong-flame" d="M40.5 -6 C44 0 46 3 45 6 C44 10 37 10 36 6 C35 3 37 0 40.5 -6 Z" fill="#ffc04a"/>${[-62, 62, -34, 34, 0].map(petal).join('')}` +
      `<g fill="#ff9a1f" stroke="#a8500c" stroke-width="1.1"><circle cx="18" cy="44" r="6"/><circle cx="62" cy="44" r="6"/></g>${[11, 25, 40, 55, 69].map((x, place) => leaf(x, [20, 14, 11, 14, 20][place]!)).join('')}${[4, 18, 33, 48, 62, 76].map((x, place) => leaf(x, [12, 10, 9, 9, 10, 12][place]!)).join('')}` +
      '<path d="M-4 50 H84 L76 66 H4 Z" fill="#3f8f3a" stroke="#1f5a24" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 56 C10 62 20 62 30 56 C40 62 50 62 60 56 C68 61 74 61 80 56" fill="none" stroke="#a8dc7a" stroke-width="2.4"/>',
  );
};

export function planKrathongs(stage: SceneStage, random: Random = Math.random, variant: KrathongVariant = 'floating-baskets'): KrathongPlan {
  if (variant === 'sky-lanterns') return spotPlan(stage, random, variant, { count: 14, per: 5, reach: 2.2, wait: 420 }, 'candle');
  return crossingPlan(stage, random, variant, { aspect: 78 / 200, widest: 0.8, ms: 3300, every: 1500 }, ({ enterAt, exitAt }) => [0.2, 0.55].map((share): SoundCue => ({ at: lerp(enterAt, exitAt, share), sound: 'bubble' })), 0.42);
}

/** Sky lanterns that come up under tiles and take them along. */
export function playLifts(layer: HTMLElement, plan: { spots: readonly { x: number; y: number; at: number }[] }, size: number, lantern: (index: number) => string): void {
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const tall = size * 2.6;
    const box = fixedBox('season-spot lift-lantern', x, y, tall * 0.75, tall);
    box.innerHTML = lantern(index);
    layer.append(box);
    const lean = index % 2 ? 6 : -6;
    animate(box, [
      { opacity: 0, transform: `translateY(${(size * 2.6).toFixed(1)}px) rotate(${lean}deg)`, easing: 'ease-out' },
      { opacity: 1, transform: 'none', offset: 0.3 },
      { opacity: 1, transform: `translateY(${(-size * 1.4).toFixed(1)}px) rotate(${-lean}deg)`, offset: 0.62, easing: 'ease-in' },
      { opacity: 0, transform: `translateY(${(-size * 5).toFixed(1)}px) rotate(${lean}deg)` },
    ], at, 1900);
  }
}

export function playKrathongs(layer: HTMLElement, plan: KrathongPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  const taken = playHits(layer, stage, cells, plan.hits, 'lift');
  playLifts(layer, plan, stage.tiles[0]?.size ?? 30, () => skyLantern());
  for (const [turn, pass] of plan.passes.entries()) {
    const one = (x: number, y: number, wide: number, index: number) => `<g class="lantern-bob"><svg x="${x}" y="${y}" width="${wide}" height="${wide * 0.875}" overflow="visible">${krathong(index)}</svg></g>`;
    const box = passBox(layer, pass, 'krathong-row', svg('0 0 200 78', one(4, 26, 58, turn) + one(70, 10, 74, turn + 1) + one(144, 30, 52, turn + 2)), 3, 0.03);
    for (const [index, bob] of [...box.querySelectorAll('.lantern-bob')].entries()) animate(bob, [{ translate: '0 0' }, { translate: '0 -4px' }, { translate: '0 0' }], pass.enterAt - index * 300, 1200, 'ease-in-out', 4);
    for (const flame of box.querySelectorAll('.krathong-flame')) animate(flame, [{ transform: 'none' }, { transform: 'scaleY(1.160) skewX(6deg)' }, { transform: 'none' }], pass.enterAt, 420, 'ease-in-out', 9);
  }
  return taken;
}

/* ---------- The wins ---------- */


export function playKrathongRiver(ctx: CelebrationContext, random: Random = Math.random): void {
  playRiver(ctx, {
    look: 'is-krathong',
    light: krathong,
    wide: 80 / 70,
    sounds: [600, 1600, 2600, 3600, 4600].map((at, index) => ({ at, sound: index % 2 ? ('bubble' as const) : ('candle' as const) })),
    more: (scene, view, { shore }, room) => {
      const size = Math.min(room * 0.3, view.width * 0.3);
      const moon = fixedBox('krathong-moon', view.width * 0.74, shore - room * 0.44 + size * 0.5, size, size);
      scene.append(moon);
      animate(moon, [{ opacity: 0, transform: 'translateY(30%)' }, { opacity: 1, transform: 'none' }], 0, 1900, 'ease-out');
      const tall = room * 0.2;
      const palms = fixedBox('river-hills', view.width / 2, shore - tall / 2 + 1, view.width, tall);
      const count = clamp(Math.round(view.width / 90), 4, 16);
      palms.innerHTML = `<svg viewBox="0 0 ${count * 50} 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 40 V34 H${count * 50} V40 Z" fill="#101c38"/>${Array.from({ length: count }, (_, index) => { const x = index * 50 + 14 + (index % 3) * 9; const y = 10 + (index % 3) * 5; return `<path d="M${x} 36 C${x + 1} 28 ${x - 1} 20 ${x} ${y}" stroke="#101c38" stroke-width="2.4" fill="none"/><path d="M${x} ${y} C${x - 8} ${y - 7} ${x - 14} ${y - 2} ${x - 16} ${y + 5} C${x - 10} ${y} ${x - 5} ${y} ${x} ${y} C${x + 8} ${y - 7} ${x + 14} ${y - 2} ${x + 16} ${y + 5} C${x + 10} ${y} ${x + 5} ${y} ${x} ${y} C${x - 2} ${y - 9} ${x + 2} ${y - 9} ${x} ${y} Z" fill="#101c38" stroke="#101c38" stroke-width="1.6"/>`; }).join('')}</svg>`;
      scene.append(palms);
    },
  }, random);
}

export interface PengPlan {
  roofs: { x: number; width: number; height: number }[];
  /** A wooden deck on posts, higher than every roof: the cats sat on the spikes of the roofs before (owner, 2026-12-24). */
  deck: { x: number; width: number; y: number };
  cats: { x: number; y: number; height: number }[];
}

export function planPeng(view: Size, floor: number): PengPlan {
  const room = roomUnder(floor);
  const width = clamp(Math.min(view.width * 0.46, room * 0.8), 80, 300);
  const count = Math.ceil(view.width / (width * 0.9)) + 1;
  const roofs = Array.from({ length: count }, (_, index) => {
    const wide = Math.min(width, room * 0.51) * [0.84, 1][index % 2]!;
    return { x: view.width / 2 + (index - (count - 1) / 2) * width * 0.9, width: wide, height: (wide * 2) / 3 };
  });
  const cat = clamp(room * 0.22, 24, 86);
  const deck = { x: view.width / 2, width: Math.min(view.width * 0.8, room * 1.5), y: floor - Math.max(...roofs.map(({ height }) => height)) - cat * 0.24 };
  const guests = clamp(Math.floor(deck.width / (cat * 1.25)), 2, 5);
  const cats = Array.from({ length: guests }, (_, index) => ({ x: deck.x + ((index + 0.5) / guests - 0.5) * deck.width * 0.88, y: deck.y + cat * 0.03, height: cat }));
  return { roofs, deck, cats };
}

/** A house of the north with a stepped roof and lit windows, 120 x 80. */
const HOUSE = svg('0 0 120 80', '<path d="M14 46 H106 V80 H14 Z" fill="#3a2440"/><path d="M60 4 L112 44 L120 40 L116 50 H4 L0 40 L8 44 Z" fill="#241530"/><path d="M60 0 L60 8 M2 36 L6 44 M118 36 L114 44" stroke="#e0a93a" stroke-width="2.6" stroke-linecap="round"/><g fill="#ffc85a"><path d="M26 54 H40 V72 H26 Z M80 54 H94 V72 H80 Z"/><path d="M52 52 H68 V80 H52 Z"/></g><path d="M33 54 V72 M87 54 V72 M60 52 V80" stroke="#3a2440" stroke-width="2"/>');

/** The platform, in pixels: `wide` and `tall` from the ground to the deck, with a rail behind the cats, which are `cat` high. */
function platformSvg(wide: number, tall: number, cat: number): string {
  const rail = cat * 0.46;
  const thick = cat * 0.17;
  const top = rail + cat * 0.3;
  const line = (cat * 0.03).toFixed(1);
  const bar = (x: number, y: number, width: number, height: number, fill: string) => `<path d="M${x.toFixed(1)} ${y.toFixed(1)} h${width.toFixed(1)} v${height.toFixed(1)} h${(-width).toFixed(1)} Z" fill="${fill}"/>`;
  const every = (count: number, from: number, to: number, draw: (x: number) => string) => Array.from({ length: count }, (_, index) => draw(lerp(from, to, index / (count - 1)))).join('');
  const post = cat * 0.12;
  const legs = Math.max(3, Math.round(wide / (cat * 1.7)) + 1);
  const step = (wide * 0.9) / (legs - 1);
  const braces = Array.from({ length: legs - 1 }, (_, index) => {
    const x = wide * 0.05 + index * step;
    return `<path d="M${x.toFixed(1)} ${(top + thick).toFixed(1)} L${(x + step).toFixed(1)} ${(top + tall).toFixed(1)} M${(x + step).toFixed(1)} ${(top + thick).toFixed(1)} L${x.toFixed(1)} ${(top + tall).toFixed(1)}" fill="none" stroke="#5a3a3a" stroke-width="${(cat * 0.06).toFixed(1)}"/>`;
  }).join('');
  const lamp = (x: number) => `<g transform="translate(${x.toFixed(1)} ${(top - rail - cat * 0.13).toFixed(1)}) scale(${(cat / 64).toFixed(3)})"><circle r="15" fill="#ffc85a" opacity="0.28"/><path d="M-6 -6 C-9 -3 -9 5 -6 8 H6 C9 5 9 -3 6 -6 Z" fill="#ffd98a" stroke="#8a4a1c" stroke-width="1.6"/><path d="M-5 -8 H5 V-5 H-5 Z M-4 8 H4 V10.500 H-4 Z" fill="#8a4a1c"/></g>`;
  return svg(
    `0 0 ${wide.toFixed(1)} ${(top + tall).toFixed(1)}`,
    `${braces}<g stroke="#2a1626" stroke-width="${line}" stroke-linejoin="round">` +
      every(legs, wide * 0.05, wide * 0.95, (x) => bar(x - post / 2, top, post, tall, '#6b4440')) +
      every(Math.max(6, Math.round(wide / (cat * 0.34))), wide * 0.03, wide * 0.97, (x) => bar(x - cat * 0.025, top - rail, cat * 0.05, rail, '#8a5a3c')) +
      bar(wide * 0.02, top - rail - cat * 0.03, wide * 0.96, cat * 0.08, '#b27a4a') +
      bar(wide * 0.01, top - rail - cat * 0.08, post, rail + cat * 0.08, '#b27a4a') +
      bar(wide * 0.99 - post, top - rail - cat * 0.08, post, rail + cat * 0.08, '#b27a4a') +
      bar(0, top, wide, thick, '#c08a56') +
      `</g><path d="M${(wide * 0.01).toFixed(1)} ${(top + thick * 0.36).toFixed(1)} H${(wide * 0.99).toFixed(1)}" stroke="#e2b27c" stroke-width="${(cat * 0.03).toFixed(1)}"/>` +
      lamp(wide * 0.01 + post / 2) + lamp(wide * 0.99 - post / 2),
  );
}

export function playPeng(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-yi-peng', SKY_MS, (scene, view, floor) => {
    const { roofs, deck, cats } = planPeng(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    lanternSky(scene, view, floor, random, (index) => skyLantern(['#ffd9a0', '#ffe3b4', '#ffcf8a'][index % 3]!));
    const tall = floor - deck.y;
    const size = cats[0]!.height;
    const over = size * 0.76;
    riseUp(stand(scene, 'peng-deck', deck.x, floor, deck.width, tall + over, platformSvg(deck.width, tall, size)), 0, 480);
    for (const [index, { x, y, height }] of cats.entries()) {
      const cat = stand(scene, 'peng-cat', x, y, height * SITTING, height, catSitSvg(paint + index, 'happy'));
      animate(cat, [{ opacity: 0 }, { opacity: 1 }], 420 + index * 90, 400);
      animate(cat, [{ rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-3deg' }], index * 200, 2600, 'ease-in-out', 3);
    }
    for (const [index, { x, width, height }] of roofs.entries()) riseUp(stand(scene, 'peng-house', x, floor, width, height, HOUSE), 60 + (index % 2) * 90, 420);
    return [500, 1400, 2300, 3200, 4100].map((at): SoundCue => ({ at, sound: 'candle' }));
  });
}

/** The blossom jelly is painted pink; white, violet and rose come from it, as the lotus of the baskets had them. */
const BLOSSOM_TINTS = ['', 'filter:saturate(0.25) brightness(1.18)', 'filter:hue-rotate(-52deg)', 'filter:hue-rotate(14deg) saturate(1.1)'] as const;

export function playKrathongSea(ctx: CelebrationContext, random: Random = Math.random): void {
  // Where the baskets floated, jellies like lotus blossoms glow near the surface, above the sea folk: they lie bell down
  // with their frilled arms up. Where the petals fell, small jellies drift in the petals' colors.
  playUnderSea(ctx, {
    more: ({ scene, view, floor, room }) => {
      hangLanterns(scene, view, floor, room, [0.1, 0.3, 0.5, 0.7, 0.9].map((at, index) => ({ name: 'jelly-blossom', at, up: 0.74 - (index % 2) * 0.05, height: 0.18, light: '255 226 150', style: BLOSSOM_TINTS[index % BLOSSOM_TINTS.length]! })), 0.015);
      seaDrift(scene, view, floor, room, random, [
        { name: 'jelly-gold', pulse: 2100, style: 'filter:hue-rotate(-64deg) saturate(1.1)' },
        { name: 'jelly-gold', pulse: 2400, style: 'filter:saturate(0.15) brightness(1.35)' },
        { name: 'jelly-gold', pulse: 1900 },
      ], { count: 11, size: [0.04, 0.065], band: [0.3, 0.7], sink: [-0.03, 0.05] });
    },
    sounds: [1500, 2500, 3500].map((at) => ({ at, sound: 'candle' as const })),
  }, random);
}
