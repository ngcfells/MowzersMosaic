/**
 * Cinco de Mayo, May 5: the battle of Puebla in 1862, and Mexican and Mexican-American culture. It is not Independence Day. No
 * sombreros, mustaches or drinking for a joke.
 *
 * - New puzzle: star piñatas come down over the board and burst; or dancers go by with swirling skirts.
 * - Win: cut-paper banners over a tiled house front in Puebla; or a mariachi of three. And under the sea.
 */
import type { SoundCue } from '../../audio/engine';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { CAT_FACES, catArm, catCoat, catHold, sitShoulder, type ArmLook, type FaceCoat } from '../../ui/pets';
import { bowFiddle, fiddler, type FiddlerLook } from './fiddle';
import { animate, fixedBox, showWords, type SceneStage } from '../../ui/scenes';
import { hangLanterns, seaDrift } from '../../ui/sea-art';
import {
  SITTING, WORDS_Y, crossingPlan, dressedCat, fall, firework, openScene, passBox, playHits, playUnderSea, riseUp, roomUnder, spotPlan, stand, svg,
  type Random, type ScenePlan,
} from '../../ui/season-kit';
import type { Size } from '../../ui/sweep';
import type { ShuffleVariant } from '../../ui/variants';

export type PinataVariant = ShuffleVariant<'pinata'>;
export type PinataPlan = ScenePlan<PinataVariant>;

const BRIGHT = ['#1f8a4c', '#fff6e6', '#d1303a', '#f0488c', '#ffc31f', '#1fa3b8'] as const;

/** A star piñata with seven points and paper tails, 80 x 80, and its cord up to y -400. */
export const PINATA = svg(
  '0 0 80 80',
  `<path d="M40 -400 V40" stroke="#8a6a3a" stroke-width="2"/><g stroke="#4a1a2c" stroke-width="1.6" stroke-linejoin="round">${Array.from({ length: 7 }, (_, index) => `<g transform="rotate(${(index * 360) / 7} 40 40)"><path d="M30 24 L40 0 L50 24 Z" fill="${['#f0488c', '#ffc31f', '#1fa3b8', '#35b34a', '#ff7a1f', '#8a4be0', '#d1303a'][index]!}"/><path d="M40 1 L36 -9 M40 1 L40 -11 M40 1 L44 -9" stroke="${['#ffc31f', '#f0488c', '#35b34a'][index % 3]!}" stroke-width="2.4" stroke-linecap="round"/></g>`).join('')}<circle cx="40" cy="40" r="20" fill="#ffffff"/></g>` +
    [[19, '#f0488c'], [15, '#ffc31f'], [11, '#1fa3b8'], [7, '#d1303a']].map(([r, color]) => `<circle cx="40" cy="40" r="${r}" fill="${color}" stroke="#ffffff" stroke-width="1" stroke-dasharray="2.2 1.6"/>`).join(''),
);

/** A wrapped sweet, 40 x 24. */
const sweet = (index: number): string => svg('0 0 40 24', `<g stroke="#4a1a2c" stroke-width="1.6" stroke-linejoin="round"><path d="M12 12 L2 4 V20 Z M28 12 L38 4 V20 Z" fill="${BRIGHT[(index + 3) % 6]!}"/><ellipse cx="20" cy="12" rx="10" ry="8.5" fill="${BRIGHT[(index + 3) % 6]!}"/></g><path d="M15 7 C19 10 19 14 16 18 M22 5 C26 9 26 14 23 19" fill="none" stroke="#ffffff" stroke-width="1.8"/>`);

export function planPinata(stage: SceneStage, random: Random = Math.random, variant: PinataVariant = 'pinata'): PinataPlan {
  if (variant === 'dancers') {
    return crossingPlan(stage, random, variant, { aspect: 70 / 120, widest: 0.5, ms: 3000, every: 1700 }, ({ enterAt, exitAt }) => Array.from({ length: 6 }, (_, beat): SoundCue => ({ at: lerp(enterAt, exitAt, 0.1 + beat * 0.13), sound: beat % 3 === 0 ? 'stomp' : 'tok' })), 0.35);
  }
  return spotPlan(stage, random, variant, { count: 9, per: 8, reach: 2.7, wait: 850 }, 'whoosh');
}

/** Two dancers to our right, 120 x 70: sitting cats in wide skirts with bands of ribbon, each in a group `dance-skirt`. */
function dancersSvg(paint: number): string {
  const one = (x: number, coat: number, colors: readonly [string, string, string]) =>
    `<svg x="${x}" y="0" width="58" height="70" viewBox="-8 -4 66 70" overflow="visible">${dressedCat(coat, `<g class="dance-skirt"><path d="M16 38 C6 44 -6 54 -10 62 C6 68 44 68 60 62 C56 54 44 44 34 38 Z" fill="${colors[0]}" stroke="#4a1a2c" stroke-width="1.6" stroke-linejoin="round"/><path d="M-2 54 C14 60 36 60 52 54" fill="none" stroke="${colors[1]}" stroke-width="3.4"/><path d="M-7 60 C12 66 38 66 57 60" fill="none" stroke="${colors[2]}" stroke-width="3"/><path d="M7 46 C18 51 32 51 43 46" fill="none" stroke="${colors[2]}" stroke-width="2.6"/></g><path d="M16 32 C20 37 30 37 34 32 L36 38 C30 42 20 42 14 38 Z" fill="#fff6e6" stroke="#4a1a2c" stroke-width="1.3"/><g stroke="#4a1a2c" stroke-width="0.9"><circle cx="12" cy="11" r="3.6" fill="${colors[1]}"/><circle cx="17" cy="7.5" r="3.6" fill="#ff5a78"/><circle cx="22.5" cy="6" r="3.2" fill="${colors[2]}"/></g>`).replace('viewBox="0 0 50 64"', 'x="0" y="0" width="50" height="64" viewBox="0 0 50 64" overflow="visible"')}</svg>`;
  return svg('0 0 120 70', one(0, paint, ['#f0488c', '#ffc31f', '#1fa3b8']) + one(60, paint + 3, ['#1f8a4c', '#fff6e6', '#d1303a']));
}

export function playPinata(layer: HTMLElement, plan: PinataPlan, stage: SceneStage, cells: readonly HTMLElement[]): Set<HTMLElement> {
  if (plan.variant === 'dancers') {
    const taken = playHits(layer, stage, cells, plan.hits, 'follow');
    for (const pass of plan.passes) {
      const span = pass.exitAt - pass.enterAt;
      const box = passBox(layer, pass, 'cinco-dancers', dancersSvg(plan.paint), 6, 0.05);
      for (const [index, skirt] of [...box.querySelectorAll('.dance-skirt')].entries()) animate(skirt, [{ transform: 'skewX(-13deg) scaleX(1.060)' }, { transform: 'skewX(13deg) scaleX(1.160)' }, { transform: 'skewX(-13deg) scaleX(1.060)' }], pass.enterAt - index * 200, 560, 'ease-in-out', Math.ceil(span / 560) + 1);
    }
    return taken;
  }
  const taken = playHits(layer, stage, cells, plan.hits, 'toss');
  const size = stage.tiles[0]?.size ?? 30;
  for (const [index, { x, y, at }] of plan.spots.entries()) {
    const wide = size * 2.9;
    const box = fixedBox('season-spot cinco-pinata', x, y, wide, wide);
    box.innerHTML = PINATA;
    layer.append(box);
    // Down on its cord, a swing, and it bursts.
    animate(box, [
      { opacity: 0, transform: `translateY(${(-size * 5).toFixed(1)}px) rotate(-16deg)`, easing: 'ease-out' },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, transform: 'rotate(14deg)', offset: 0.42, easing: 'ease-in-out' },
      { opacity: 1, transform: 'rotate(-8deg)', offset: 0.76, easing: 'ease-in-out' },
      { opacity: 1, transform: 'scale(1.150)', offset: 0.88 },
      { opacity: 0, transform: 'scale(1.7)' },
    ], at, 1000);
    for (let piece = 0; piece < 13; piece += 1) {
      const turn = (piece / 13) * Math.PI * 2 + index;
      const candy = piece % 2 === 0;
      const part = fixedBox(`season-spot ${candy ? 'cinco-sweet' : 'cinco-paper'}`, x, y, size * (candy ? 0.62 : 0.24), size * (candy ? 0.38 : 0.24));
      if (candy) part.innerHTML = sweet(piece + index);
      else part.style.background = BRIGHT[(piece + index) % 6]!;
      layer.append(part);
      const far = size * lerp(1.4, 2.8, (piece % 4) / 3);
      animate(part, [
        { opacity: 0, transform: 'scale(0.3)' },
        { opacity: 1, offset: 0.08 },
        { opacity: 1, transform: `translate(${(Math.cos(turn) * far * 0.7).toFixed(1)}px, ${(Math.sin(turn) * far * 0.6 - size).toFixed(1)}px) rotate(${piece * 60}deg)`, offset: 0.4, easing: 'ease-in' },
        { opacity: 0, transform: `translate(${(Math.cos(turn) * far).toFixed(1)}px, ${(Math.sin(turn) * far + size * 2.4).toFixed(1)}px) rotate(${piece * 130}deg)` },
      ], at + 850, 1050, 'ease-out');
    }
  }
  return taken;
}

/* ---------- The wins ---------- */

export const PUEBLA_MS = 7800;
export const MARIACHI_MS = 8000;
const GREETING = '¡Feliz Cinco de Mayo!';

/** A banner of cut paper, 60 x 48. */
const cutPaper = (color: string): string =>
  svg('0 0 60 48', `<path fill-rule="evenodd" d="M2 0 H58 V40 L53.3 46 L48.7 40 L44 46 L39.3 40 L34.7 46 L30 40 L25.3 46 L20.7 40 L16 46 L11.3 40 L6.7 46 L2 40 Z M30 9 L33 16 L40.5 16.5 L34.7 21.3 L36.6 28.5 L30 24.5 L23.4 28.5 L25.3 21.3 L19.5 16.5 L27 16 Z M9 8 L13 13 L9 18 L5 13 Z M51 8 L55 13 L51 18 L47 13 Z M9 24 L13 29 L9 34 L5 29 Z M51 24 L55 29 L51 34 L47 29 Z" fill="${color}"/>`);

export interface PueblaPlan {
  rows: { y: number; height: number; count: number }[];
  houses: { x: number; width: number; height: number; kind: number }[];
  bursts: { x: number; y: number; size: number; at: number }[];
}

export function planPuebla(view: Size, floor: number, random: Random): PueblaPlan {
  const room = roomUnder(floor);
  const top = floor - room;
  const height = clamp(Math.min(room * 0.15, view.width * 0.13), 14, 64);
  const tall = clamp(room * 0.52, 44, 250);
  const wide = tall * 0.84;
  const count = Math.max(3, Math.ceil(view.width / wide) + 1);
  const houses = Array.from({ length: count }, (_, index) => ({ x: view.width / 2 + (index - (count - 1) / 2) * wide, width: wide, height: tall * [1, 0.84, 0.94][index % 3]!, kind: index % 3 }));
  const size = clamp(room * 0.3, 34, 150);
  return {
    rows: [{ y: top, height, count: Math.max(5, Math.round(view.width / (height * 1.3))) }],
    houses,
    bursts: Array.from({ length: 6 }, (_, index) => ({ x: view.width * lerp(0.12, 0.88, ((index * 2) % 5) / 4), y: top + height + size * 0.5 + random() * Math.max(0, room * 0.36 - height - size * 0.6), size, at: 2300 + index * 560 })),
  };
}

/** A house front of Puebla, 84 x 100: brick and painted tile, a balcony, a door with an arch. */
const houseFront = (kind: number): string => {
  const wall = ['#c8553f', '#e8b04a', '#3f8fa8'][kind]!;
  const tiles = Array.from({ length: 24 }, (_, index) => `<path d="M${7 + (index % 8) * 10} ${22 + Math.floor(index / 8) * 10} l4 4 l-4 4 l-4 -4 Z" fill="${index % 2 ? '#fff6e6' : '#1f4f9b'}"/>`).join('');
  const pane = (x: number) => `<path d="M${x} 72 V56 C${x} 49 ${x + 15} 49 ${x + 15} 56 V72 Z" fill="#ffd98a" stroke="#fff6e6" stroke-width="2.6"/><path d="M${x + 7.5} 51 V72" stroke="#7a4a2c" stroke-width="1.4"/><path d="M${x - 3} 65 H${x + 18} V73 H${x - 3} Z M${x + 1} 65 V73 M${x + 5} 65 V73 M${x + 9} 65 V73 M${x + 13} 65 V73" fill="none" stroke="#2c1a14" stroke-width="1.3"/>`;
  return svg('0 0 84 100', `<path d="M0 12 H84 V100 H0 Z" fill="${wall}"/>${tiles}<path d="M-1 6 H85 V14 H-1 Z M-1 50 H85" fill="#fff6e6" stroke="#fff6e6" stroke-width="1"/><path d="M6 6 C6 -3 18 -3 18 6 M36 6 C36 -5 48 -5 48 6 M66 6 C66 -3 78 -3 78 6" fill="#fff6e6"/>${pane(8)}${pane(61)}<path d="M31 100 V74 C31 60 53 60 53 74 V100 Z" fill="#5e3420" stroke="#fff6e6" stroke-width="3"/><path d="M42 65 V100" stroke="#2c1a14" stroke-width="1.6"/>`);
};

export function playPuebla(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-cinco', PUEBLA_MS, (scene, view, floor) => {
    const { rows, houses, bursts } = planPuebla(view, floor, random);
    for (const [index, { x, y, size, at }] of bursts.entries()) firework(scene, x, y, floor, size, ['#35c46a', '#ffffff', '#ff4a5a'][index % 3]!, at);
    for (const [index, { x, width, height, kind }] of houses.entries()) riseUp(stand(scene, 'cinco-house', x, floor, width + 1, height, houseFront(kind)), 150 + (index % 3) * 120, 700);
    for (const { y, height, count } of rows) {
      const cord = fixedBox('cinco-cord', view.width / 2, y, view.width, 2);
      scene.append(cord);
      const gap = view.width / count;
      for (let index = 0; index < count; index += 1) {
        const paper = fixedBox('season-prop cinco-banner', gap * (index + 0.5), y + height / 2, gap * 0.94, height);
        paper.innerHTML = cutPaper(['#22a45a', '#ffffff', '#e8404c', '#ff5fa0', '#ffc83a', '#35b8cc'][index % 6]!);
        scene.append(paper);
        animate(paper, [{ opacity: 0, transform: 'rotateX(90deg)' }, { opacity: 1, transform: 'none' }], 500 + index * (900 / count), 420, 'ease-out');
        animate(paper, [{ rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '-4deg' }], 900, 1300 + (index % 4) * 140, 'ease-in-out', 5);
      }
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 18), 18, 60), size: [5, 9], from: 1600, to: 5000, ms: 2500 }, (index) => ({ className: 'cinco-paper', color: BRIGHT[index % 6]! }));
    showWords(scene, WORDS_Y, GREETING, '', 1700, PUEBLA_MS - 300, 'is-cinco');
    return bursts.map(({ at }): SoundCue => ({ at, sound: 'boom' }));
  });
}

export interface MariachiPlan {
  players: { x: number; height: number; at: number }[];
}

export function planMariachi(view: Size, floor: number): MariachiPlan {
  const room = roomUnder(floor);
  const height = clamp(Math.min(room * 0.74, view.width * 0.36), 50, 250);
  const gap = Math.min(view.width * 0.32, height * 1.15);
  return { players: [0, -1, 1].map((place, index) => ({ x: view.width / 2 + place * gap, height, at: 300 + index * 260 })) };
}

/** A short black jacket with silver, and a bow in the colors of the flag. */
const JACKET = '<path d="M15 31 C10 36 8 42 8 50 L18 51 L19 36 L25 44 L31 36 L32 51 L42 50 C42 42 40 36 35 31 C31 35 19 35 15 31 Z" fill="#1c1a24" stroke="#0b0a10" stroke-width="1.3" stroke-linejoin="round"/><g fill="#e3e8ee"><circle cx="12" cy="41" r="1.3"/><circle cx="11.5" cy="46" r="1.3"/><circle cx="38" cy="41" r="1.3"/><circle cx="38.5" cy="46" r="1.3"/></g><path d="M25 35 L15 30 V41 Z" fill="#1f8a4c" stroke="#0b0a10" stroke-width="1"/><path d="M25 35 L35 30 V41 Z" fill="#d1303a" stroke="#0b0a10" stroke-width="1"/><circle cx="25" cy="35.5" r="2.6" fill="#ffffff" stroke="#0b0a10" stroke-width="1"/>';
const SLEEVES: ArmLook = { sleeve: { fill: '#1c1a24', line: '#0b0a10' } };
/** The guitar across the lap: one paw round its neck, and the other arm (`cinco-strum`) over the strings. */
const GUITAR = (coat: FaceCoat) => {
  const shoulder = sitShoulder(-1);
  return (
    catHold(
      coat,
      '<g class="cinco-play"><path d="M38 47 L62 33" stroke="#5e3410" stroke-width="4.4" stroke-linecap="round"/><path d="M60 30 L67 27 L69 32 L62 36 Z" fill="#3a200a"/><path d="M12 52 C10 44 18 40 24 43 C28 45 31 40 36 42 C42 45 41 53 36 56 C31 58 30 62 24 63 C16 64 12 60 12 52 Z" fill="#d98a3a" stroke="#5e3410" stroke-width="1.8"/><circle cx="29" cy="51" r="4" fill="#3a200a"/><path d="M18 57 L62 32" stroke="#fff6e6" stroke-width="0.9"/></g>',
      [[1, [52.4, 39], [43.6, 46.4]]],
      SLEEVES,
    ) + `<g class="cinco-strum" style="transform-origin:${shoulder[0]}px ${shoulder[1]}px">${catArm(coat, shoulder, [25.6, 51.2], { ...SLEEVES, elbow: [12.8, 46.6] })}</g>`
  );
};
/** The trumpet at the mouth, a paw under it either side. It turns about the mouth. */
const HORN = (coat: FaceCoat) =>
  '<g class="cinco-play" style="transform-box:view-box;transform-origin:30px 27px">' +
  catHold(
    coat,
    '<path d="M30 27 H56 M34 27 C34 37 50 37 50 27" fill="none" stroke="#6d480c" stroke-width="5"/><path d="M30 27 H56 M34 27 C34 37 50 37 50 27" fill="none" stroke="#f0b93a" stroke-width="2.8"/><path d="M54 27 L68 17 V37 Z" fill="#f0b93a" stroke="#6d480c" stroke-width="1.6" stroke-linejoin="round"/><path d="M39 27 V21 M44 27 V21" stroke="#6d480c" stroke-width="2"/>',
    [[-1, [35.4, 31.6], [22.5, 42.5]], [1, [48.4, 31.6], [44.5, 41.5]]],
    SLEEVES,
  ) +
  '</g>';
/** The violin and its bow come from fiddle.ts; the bow is its `cinco-play`. */
const VIOLIN: FiddlerLook = { wood: '#b9541f', edge: '#4a1c08', bow: 'cinco-play', arm: 'cinco-arm', sleeve: SLEEVES.sleeve };

export function playMariachi(ctx: CelebrationContext, random: Random = Math.random): void {
  openScene(ctx, 'is-cinco-night', MARIACHI_MS, (scene, view, floor) => {
    const { players } = planMariachi(view, floor);
    const paint = Math.floor(random() * CAT_FACES.length);
    const bulbs = Math.max(7, Math.round(view.width / 46));
    const drape = Math.min(26, roomUnder(floor) * 0.07);
    for (let index = 0; index < bulbs; index += 1) {
      const x = (view.width * (index + 0.5)) / bulbs;
      const bulb = fixedBox('season-prop cinco-bulb', x, floor - roomUnder(floor) + 6 + Math.sin(((index % 5) / 4) * Math.PI) * drape, 11, 11);
      bulb.style.setProperty('--bulb', BRIGHT[(index % 5) + 1 === 2 ? 0 : (index % 5) + 1]!);
      scene.append(bulb);
      animate(bulb, [{ opacity: 0.450 }, { opacity: 1 }, { opacity: 0.450 }], (index % 3) * 300, 900, 'ease-in-out', 9);
    }
    for (const [index, { x, height, at }] of players.entries()) {
      // Each plays with its front legs: none of them is on the ground. The fiddle goes under the chin, and the jacket with it.
      const coat = catCoat(paint + index * 2);
      const fiddle = index === 2 ? fiddler(coat, VIOLIN) : undefined;
      const dressed =
        fiddle
          ? dressedCat(paint + index * 2, fiddle.over, 'happy', 'up', { ...fiddle.pose, under: JACKET + (fiddle.pose.under ?? '') })
          : dressedCat(paint + index * 2, JACKET + [GUITAR, HORN][index]!(coat), 'happy', 'up', { front: 'none' });
      const cat = stand(scene, 'cinco-player', x, floor, height * SITTING, height, `<div class="season-fill">${dressed}</div>`);
      riseUp(cat, at);
      animate(cat.firstElementChild!, [{ transform: 'none' }, { transform: 'translateY(-3%) rotate(-2.500deg)' }, { transform: 'none' }, { transform: 'translateY(-3%) rotate(2.500deg)' }, { transform: 'none' }], at + 700, 960, 'ease-in-out', 7);
      const played = cat.querySelector('.cinco-play');
      const move = [['rotate(0deg)', 'rotate(-3deg)'], ['rotate(0deg)', 'rotate(-7deg)']][index];
      if (played && move) animate(played, [{ transform: move[0] }, { transform: move[1] }, { transform: move[0] }], at + 700, 480, 'ease-in-out', 13);
      else bowFiddle(cat, VIOLIN, at + 700, 480, 13);
      const strum = cat.querySelector('.cinco-strum');
      if (strum) animate(strum, [{ rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '-4deg' }], at + 700, 240, 'ease-in-out', 26);
    }
    fall(scene, floor, random, { count: clamp(Math.round(view.width / 24), 14, 46), size: [5, 9], from: 1800, to: 5200, ms: 2500 }, (index) => ({ className: 'cinco-paper', color: BRIGHT[index % 6]! }));
    showWords(scene, WORDS_Y, GREETING, '', 1700, MARIACHI_MS - 300, 'is-cinco');
    return Array.from({ length: 15 }, (_, beat): SoundCue => ({ at: 1000 + beat * 380, sound: beat % 3 === 0 ? 'twang' : beat % 6 === 4 ? 'trumpet' : 'pluck' }));
  });
}

export function playCincoSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playUnderSea(ctx, {
    greeting: GREETING,
    words: 'is-cinco',
    // The pinatas of the sea are jellies: a star of seven points in bright bands, with a streamer on every point. In place
    // of the sweets, small bright things of the sea sink slowly: sea slugs and striped shells, each in three colors.
    more: ({ scene, view, floor, room }) => {
      seaDrift(scene, view, floor, room, random, [
        { name: 'nudibranch' },
        { name: 'shell-candy' },
        { name: 'nudibranch', style: 'filter:hue-rotate(150deg)' },
        { name: 'shell-candy', style: 'filter:hue-rotate(110deg)' },
        { name: 'nudibranch', style: 'filter:hue-rotate(-80deg)' },
        { name: 'shell-candy', style: 'filter:hue-rotate(205deg)' },
      ], { count: 14, size: [0.04, 0.065], band: [0.2, 0.6], sink: [0.05, 0.2], turn: 24 });
      hangLanterns(scene, view, floor, room, [0.14, 0.5, 0.86].map((at, index) => ({ name: 'jelly-pinata', at, up: 0.5 - (index % 2) * 0.1, height: 0.4, light: '255 232 190', style: ['', 'filter:hue-rotate(40deg)', 'filter:hue-rotate(-40deg)'][index]! })));
    },
    sounds: [1700, 2080, 2460, 3200, 3580, 3960].map((at, index) => ({ at, sound: index % 3 === 0 ? ('twang' as const) : ('pluck' as const) })),
  }, random);
}
