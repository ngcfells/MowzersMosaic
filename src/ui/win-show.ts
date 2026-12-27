/**
 * The show round every win (owner, 2026-12-25: "more pizzaz... on the same level as the new puzzle animations or more").
 *
 * - The opening: the solved board itself celebrates. A wave runs out from the last square and the tiles leap and flip.
 * - The scene: what each win effect plays, as before.
 * - The finale: while the scene still stands, its cats jump, a great sunburst turns, cannons fire over the whole page in
 *   the holiday's own shapes and colors, and shapes burst open in rings or fireworks.
 *
 * Holidays of faith and of remembrance have a quiet one: the board glows, and lights rise slowly in a warm glow. No bang,
 * no jump, no paper. Under the sea there is no paper and no fire: bubbles, pearls and small fish.
 */
import type { SceneSound } from '../audio/engine';
import type { SeasonWin } from '../seasons';
import { clamp, lerp } from '../math';
import { animate, fixedBox, whenSheetOpens } from './scenes';
import type { RandomWinEffect } from './settings';

type Random = () => number;

/** How long the board celebrates before the win sheet opens. */
export const OPENING_MS = 1150;
/** How much longer a scene stands, for the finale. */
export const FINALE_MS = 3600;
/** The finale starts this long before a scene would have begun to fade. */
export const FINALE_LEAD = 700;

const SHAPES = {
  paper: '<rect x="5" y="2" width="14" height="20" rx="2" fill="currentColor"/>',
  dot: '<circle cx="12" cy="12" r="9" fill="currentColor"/>',
  star: '<path d="M12 1.5 L15.1 8.6 L22.8 9.3 L17 14.4 L18.7 22 L12 18 L5.3 22 L7 14.4 L1.2 9.3 L8.9 8.6 Z" fill="currentColor"/>',
  spark: '<path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z" fill="currentColor"/>',
  heart: '<path d="M12 22 C4 16 1 12 1 7.6 C1 4 3.6 2 6.4 2 C9 2 11 3.6 12 6 C13 3.6 15 2 17.6 2 C20.4 2 23 4 23 7.6 C23 12 20 16 12 22 Z" fill="currentColor"/>',
  petal: '<path d="M12 1 C20 6 21 15 12 23 C3 15 4 6 12 1 Z" fill="currentColor"/>',
  flower: '<g fill="currentColor"><circle cx="12" cy="5.6" r="4.6"/><circle cx="18.2" cy="10" r="4.6"/><circle cx="15.8" cy="17.2" r="4.6"/><circle cx="8.2" cy="17.2" r="4.6"/><circle cx="5.8" cy="10" r="4.6"/></g><circle cx="12" cy="12" r="3.6" fill="#fff3b8"/>',
  leaf: '<path d="M2 22 C1 9 9 2 22 2 C22 15 15 22 6 20 L2 22 Z" fill="currentColor"/><path d="M4 20 L17 7" stroke="#00000040" stroke-width="1.6"/>',
  clover: '<g fill="currentColor"><circle cx="8" cy="7" r="5"/><circle cx="16" cy="7" r="5"/><circle cx="6.6" cy="14" r="5"/><circle cx="17.4" cy="14" r="5"/><path d="M11 12 H13 L15 23 H12 Z"/></g>',
  coin: '<circle cx="12" cy="12" r="10" fill="currentColor"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#00000045" stroke-width="1.8"/>',
  flake: '<path d="M12 1 V23 M2.5 6.5 L21.5 17.5 M21.5 6.5 L2.5 17.5 M9 3 L12 6 L15 3 M9 21 L12 18 L15 21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  egg: '<path d="M12 1.5 C18 1.5 21 10 21 14.6 C21 19.6 17 22.5 12 22.5 C7 22.5 3 19.6 3 14.6 C3 10 6 1.5 12 1.5 Z" fill="currentColor"/><path d="M4 12 L8 9.6 L12 12 L16 9.6 L20 12" fill="none" stroke="#fff" stroke-width="2"/>',
  drop: '<path d="M12 1 C17 9 20 12 20 16 A8 7 0 0 1 4 16 C4 12 7 9 12 1 Z" fill="currentColor"/>',
  paw: '<g fill="currentColor"><ellipse cx="12" cy="16.4" rx="6.4" ry="5.2"/><circle cx="4.6" cy="10.4" r="2.7"/><circle cx="9.2" cy="5.8" r="2.8"/><circle cx="14.8" cy="5.8" r="2.8"/><circle cx="19.4" cy="10.4" r="2.7"/></g>',
  bubble: '<circle cx="12" cy="12" r="10" fill="#ffffff30" stroke="currentColor" stroke-width="1.6"/><path d="M6.4 10 C7 7.4 8.8 6 11 5.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  pearl: '<circle cx="12" cy="12" r="8.4" fill="currentColor"/><circle cx="9.2" cy="9" r="2.6" fill="#ffffffcc"/>',
  fish: '<path d="M1 12 C5 4 13 4 17 10.6 L23 5.4 V18.6 L17 13.4 C13 20 5 20 1 12 Z" fill="currentColor"/><circle cx="6" cy="10.8" r="1.4" fill="#10243c"/>',
  bone: '<path d="M7 9.4 H17 A3.2 3.2 0 1 1 21.4 12 A3.2 3.2 0 1 1 17 14.6 H7 A3.2 3.2 0 1 1 2.6 12 A3.2 3.2 0 1 1 7 9.4 Z" fill="currentColor"/>',
} as const;
export type FinaleShape = keyof typeof SHAPES;

export interface WinShow {
  /** Quiet: a holiday of faith or of remembrance. */
  calm?: boolean;
  /** Nothing rises or flies at all, only light: the holidays with a flag on its pole that nothing may touch. */
  still?: boolean;
  shapes: readonly FinaleShape[];
  colors: readonly string[];
  /** Fireworks too, for the holidays that have them. */
  fire?: boolean;
  /** Its own sounds, at the start of the finale. */
  sounds?: readonly SceneSound[];
}

const PARTY = ['#ffcf3f', '#ff5d73', '#36c5b0', '#7d6bf2', '#ff9f43', '#ffffff'] as const;
const SEA = ['#bfeaff', '#ffffff', '#8fe3e0', '#ffd6a8'] as const;

/** Every win's own finale. */
export const WIN_SHOWS: Record<RandomWinEffect | 'reveal' | SeasonWin, WinShow> = {
  confetti: { shapes: ['paper', 'dot', 'star'], colors: PARTY },
  stars: { shapes: ['star', 'spark'], colors: ['#ffe27a', '#ffffff', '#ffc14d', '#a9c8ff'] },
  fireworks: { shapes: ['spark', 'star'], colors: PARTY, fire: true },
  stamp: { shapes: ['paw', 'star', 'paper'], colors: PARTY },
  reveal: { shapes: ['star', 'paper', 'spark'], colors: PARTY },
  balloons: { shapes: ['heart', 'dot', 'star'], colors: PARTY },
  saucers: { shapes: ['star', 'spark', 'dot'], colors: ['#b7ff6a', '#7af0ff', '#ffffff', '#c79bff'] },
  airshow: { shapes: ['star', 'paper'], colors: ['#ff5d5d', '#ffffff', '#5aa2ff', '#ffcf3f'], fire: true },
  reef: { shapes: ['bubble', 'pearl', 'fish'], colors: SEA },
  holiday: { shapes: ['star', 'flake', 'spark'], colors: ['#ffd86b', '#ffffff', '#e5404f', '#43b06b'], sounds: ['jingle'] },
  kwanzaa: { shapes: ['spark', 'star', 'paper'], colors: ['#e23b3b', '#2f9e5b', '#ffc93c', '#ffffff'], sounds: ['drum-low'] },
  winter: { shapes: ['flake', 'spark', 'star'], colors: ['#ffffff', '#c9ecff', '#8fd0ff', '#d9ccff'], sounds: ['jingle'] },
  hanukkah: { shapes: ['coin', 'spark', 'star'], colors: ['#ffd25e', '#8cc4ff', '#ffffff', '#4c8df0'] },
  yule: { shapes: ['spark', 'leaf', 'star'], colors: ['#ffd25e', '#ff9a4a', '#5fae6b', '#ffffff'] },
  ramadan: { calm: true, shapes: ['spark', 'star'], colors: ['#ffe39a', '#fff7dc', '#ffd06b'] },
  valentine: { shapes: ['heart', 'petal', 'spark'], colors: ['#ff4f74', '#ff94ad', '#ffffff', '#e0264f'] },
  presidents: { shapes: ['star', 'paper'], colors: ['#e5404f', '#ffffff', '#4a7fe0'], fire: true, sounds: ['snare'] },
  patrick: { shapes: ['clover', 'coin', 'spark'], colors: ['#35b45f', '#ffcf3f', '#8be08f', '#ffffff'], sounds: ['fiddle'] },
  easter: { shapes: ['egg', 'flower', 'petal'], colors: ['#ff9fc6', '#9fd8ff', '#ffe27a', '#b9f0a8', '#cdb0ff'] },
  'chinese-new-year': { shapes: ['coin', 'flower', 'spark'], colors: ['#ffd24a', '#ff4d4d', '#ffffff', '#ff9f43'], fire: true, sounds: ['crackle'] },
  summer: { shapes: ['drop', 'star', 'flower'], colors: ['#ffcf3f', '#5cc8ff', '#ff7e67', '#ffffff'] },
  pride: { shapes: ['heart', 'star', 'paper'], colors: ['#e5404f', '#ff9f43', '#ffe14a', '#3bb273', '#4a7fe0', '#9b5de5'] },
  juneteenth: { shapes: ['star', 'spark', 'paper'], colors: ['#e5404f', '#4a7fe0', '#ffffff', '#ffcf3f'], fire: true, sounds: ['drum-low'] },
  midsummer: { shapes: ['flower', 'petal', 'leaf'], colors: ['#ffffff', '#ffe14a', '#7cc6ff', '#7ccf6d'], sounds: ['fiddle'] },
  independence: { shapes: ['star', 'spark'], colors: ['#e5404f', '#ffffff', '#4a7fe0'], fire: true },
  'cat-day': { shapes: ['paw', 'heart', 'fish'], colors: PARTY },
  fall: { shapes: ['leaf', 'petal'], colors: ['#e2622b', '#f2b134', '#b8432f', '#8f9b3a'], sounds: ['gust'] },
  halloween: { shapes: ['star', 'bone', 'spark'], colors: ['#ff8a1f', '#b06cff', '#ffffff', '#9be564'], sounds: ['spook'] },
  muertos: { shapes: ['flower', 'petal'], colors: ['#ff9a1f', '#ff4f9a', '#ffcf3f', '#b06cff'] },
  diwali: { shapes: ['spark', 'flower'], colors: ['#ffcf3f', '#ff8a3c', '#ff5aa0', '#ffffff'], fire: true, sounds: ['crackle'] },
  thanksgiving: { shapes: ['leaf', 'star'], colors: ['#e2622b', '#f2b134', '#b8432f', '#fff0c9'] },
  'mardi-gras': { shapes: ['coin', 'dot', 'star'], colors: ['#8e44cc', '#2fae5f', '#ffcf3f'], sounds: ['trumpet'] },
  nowruz: { shapes: ['flower', 'petal', 'spark'], colors: ['#ff8fb8', '#ffe27a', '#7ccf6d', '#b59bff'] },
  holi: { shapes: ['dot', 'drop', 'flower'], colors: ['#ff3d9a', '#ffd21f', '#22c1c3', '#7d4df2', '#6fdc4b'] },
  songkran: { shapes: ['drop', 'flower'], colors: ['#7fd8ff', '#ffffff', '#ffe27a', '#ff9fc6'], sounds: ['splash'] },
  fourth: { shapes: ['star', 'spark'], colors: ['#ffffff', '#9fd8ff', '#ffe27a', '#8be08f'], fire: true },
  cinco: { shapes: ['paper', 'flower', 'star'], colors: ['#2fae5f', '#ffffff', '#e5404f', '#ffcf3f', '#ff4f9a'], sounds: ['trumpet'] },
  'dragon-boat': { shapes: ['drop', 'star', 'paper'], colors: ['#ff5d5d', '#ffcf3f', '#5cc8ff', '#ffffff'], sounds: ['drum-low'] },
  tanabata: { shapes: ['star', 'paper', 'spark'], colors: ['#ffe27a', '#ff9fc6', '#9fd8ff', '#b9f0a8'] },
  obon: { calm: true, shapes: ['spark', 'dot'], colors: ['#ffe39a', '#ffb870', '#fff7dc'] },
  'mid-autumn': { shapes: ['flower', 'spark', 'star'], colors: ['#ffd86b', '#ffffff', '#ff9f43'] },
  'loy-krathong': { calm: true, shapes: ['spark', 'petal'], colors: ['#ffe39a', '#ffd0e0', '#fff7dc'] },
  'lantern-festival': { shapes: ['spark', 'coin'], colors: ['#ffcf3f', '#ff6b57', '#ffffff'], fire: true },
  lucia: { calm: true, shapes: ['spark', 'star'], colors: ['#ffe9a8', '#ffffff', '#ffd06b'] },
  hanami: { shapes: ['petal', 'flower'], colors: ['#ffc4dc', '#ffffff', '#ff9fc6'] },
  setsubun: { shapes: ['dot', 'flower', 'star'], colors: ['#f2c879', '#e5404f', '#ffffff', '#5aa2ff'], sounds: ['drum-low'] },
  'new-year': { shapes: ['star', 'paper', 'spark'], colors: ['#ffd86b', '#ffffff', '#c7d2e8', '#ff9fc6'], fire: true, sounds: ['trumpet'] },
  'tres-reyes': { calm: true, shapes: ['spark', 'star'], colors: ['#ffe27a', '#fff7dc', '#d9c2f4'] },
  'boxing-day': { shapes: ['paper', 'star', 'dot'], colors: ['#d8374a', '#3f9a62', '#2f7fbf', '#f0b429', '#ffffff'], sounds: ['pop'] },
  'rosh-hashanah': { calm: true, shapes: ['spark', 'dot'], colors: ['#ffd77a', '#fff4d0', '#ffbf5a'] },
  'eid-al-adha': { calm: true, shapes: ['spark', 'star'], colors: ['#ffe39a', '#fff7dc', '#bfe6d2'] },
  navratri: { calm: true, shapes: ['spark', 'petal'], colors: ['#ffcf5e', '#ff9ac0', '#fff0c0'] },
  chuseok: { shapes: ['leaf', 'flower', 'spark'], colors: ['#ffd86b', '#f08a5d', '#a9dcc0', '#ffffff'], sounds: ['drum-slap'] },
  april: { shapes: ['fish', 'star', 'paper'], colors: PARTY, sounds: ['honk'] },
  passover: { calm: true, shapes: ['spark', 'petal'], colors: ['#ffe39a', '#ffffff', '#cfe3ff'] },
  'earth-day': { shapes: ['leaf', 'flower', 'drop'], colors: ['#5fc36a', '#8fd6ff', '#ffe27a', '#ff9fc6'] },
  vesak: { calm: true, shapes: ['spark', 'petal'], colors: ['#ffe39a', '#ffffff', '#ffc9dc'] },
  mothers: { shapes: ['heart', 'flower', 'petal'], colors: ['#ff7fa6', '#ffffff', '#ffc4dc', '#ffe27a'] },
  fathers: { shapes: ['star', 'fish', 'heart'], colors: ['#5aa2ff', '#ffcf3f', '#ffffff', '#ff8a5c'] },
  labor: { shapes: ['star', 'paper'], colors: ['#ffcf3f', '#ff8a3c', '#5aa2ff', '#ffffff'], fire: true },
  memorial: { calm: true, still: true, shapes: ['spark'], colors: ['#fff1c9', '#ffffff'] },
  veterans: { calm: true, still: true, shapes: ['spark'], colors: ['#fff1c9', '#ffffff'] },
  responders: { calm: true, shapes: ['heart', 'spark'], colors: ['#ff9aa8', '#fff1c9', '#ffffff'] },
  galungan: { calm: true, shapes: ['petal', 'spark'], colors: ['#ffe39a', '#ffffff', '#ffc27a'] },
  'friday-13': { shapes: ['paw', 'clover', 'star'], colors: ['#b06cff', '#ffcf3f', '#9be564', '#ffffff'], sounds: ['spook'] },
 festivus: { shapes: ['spark', 'star', 'paw'], colors: ['#f6fafc', '#aeb8c2', '#c8434e', '#e8a92c'], sounds: ['clank'] },
  birthday: { shapes: ['paper', 'star', 'heart'], colors: PARTY, fire: true, sounds: ['trumpet'] },
};

const isShow = (effect: string | undefined): effect is keyof typeof WIN_SHOWS => effect !== undefined && Object.hasOwn(WIN_SHOWS, effect);

/** The show of the daily special in play (src/daily), which is not in the list above. */
let dayShow: WinShow | null = null;
export function setDayShow(show: WinShow): void {
  dayShow = show;
}
/** What the win layer is marked with while a daily special plays. */
export const DAY_WIN = 'daily';

/** The show of a win. In the sea it is the sea's, in the holiday's mood. */
export function showOf(effect: string | undefined, variant: string | undefined): WinShow {
  if (effect === DAY_WIN && dayShow) return dayShow;
  const show = isShow(effect) ? WIN_SHOWS[effect] : WIN_SHOWS.confetti;
  const sea = variant === 'under-the-sea' || variant === 'urchin-moon' || variant === 'sea-log' || variant?.startsWith('reef-');
  if (!sea) return show;
  return { ...(show.calm ? { calm: true } : {}), ...(show.still ? { still: true } : {}), shapes: show.calm ? ['bubble', 'pearl'] : ['bubble', 'pearl', 'fish'], colors: SEA, sounds: ['bubble'] };
}

/* ---------- The opening: the board celebrates ---------- */

/** When each square takes its turn, from the square the wave starts in, over `ms`. */
export function waveDelays(width: number, height: number, from: number, ms: number): number[] {
  const [x0, y0] = [from % width, Math.floor(from / width)];
  const far = Math.max(1, Math.hypot(Math.max(x0, width - 1 - x0), Math.max(y0, height - 1 - y0)));
  return Array.from({ length: width * height }, (_, index) => (Math.hypot((index % width) - x0, Math.floor(index / width) - y0) / far) * ms);
}

/** Boards with more squares than this only light up: so many leaping tiles would stutter on a phone. */
const MOST_LEAPING = 420;

export function playBoardWave(cells: readonly HTMLElement[], width: number, from: number, show: WinShow): void {
  if (cells.length === 0 || width < 1) return;
  const one = 520;
  const delays = waveDelays(width, Math.ceil(cells.length / width), clamp(from, 0, cells.length - 1), OPENING_MS - one);
  const leaps = !show.calm && cells.length <= MOST_LEAPING;
  for (const [index, cell] of cells.entries()) {
    const filled = cell.classList.contains('is-filled');
    // Only the picture's own squares light up on a big board.
    if (!leaps && !filled) continue;
    const frames: Keyframe[] = !leaps
      ? [{ filter: 'brightness(1)' }, { filter: 'brightness(1.5) saturate(1.2)', offset: 0.45 }, { filter: 'brightness(1)' }]
      : filled
        ? [
            { transform: 'perspective(400px) translateY(0) rotateY(0) scale(1)', filter: 'brightness(1)', zIndex: 2 },
            { transform: 'perspective(400px) translateY(-55%) rotateY(180deg) scale(1.25)', filter: 'brightness(1.5) saturate(1.2)', zIndex: 2, offset: 0.45 },
            { transform: 'perspective(400px) translateY(0) rotateY(360deg) scale(1)', filter: 'brightness(1)', zIndex: 2 },
          ]
        : [{ transform: 'scale(1)' }, { transform: 'scale(0.72)', offset: 0.4 }, { transform: 'scale(1)' }];
    animate(cell, frames, delays[index]!, one, 'ease-in-out', 1, 'none');
  }
}

/* ---------- The finale ---------- */

/** One firework: a rocket that climbs from `floor`, and a burst of sparks at `at`. */
export function firework(scene: HTMLElement, x: number, y: number, floor: number, size: number, color: string, at: number): void {
  const rocket = fixedBox('season-rocket', x, y, 3, 14);
  rocket.style.background = color;
  scene.append(rocket);
  const climb = 520;
  animate(rocket, [{ transform: `translateY(${(floor - y).toFixed(0)}px)`, opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: 'none', opacity: 1, offset: 0.98 }, { transform: 'none', opacity: 0 }], at - climb, climb, 'ease-out');
  const flash = fixedBox('season-flash', x, y, size * 1.3, size * 1.3);
  flash.style.setProperty('--spark', color);
  scene.append(flash);
  animate(flash, [{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 0.8, transform: 'scale(1)', offset: 0.15 }, { opacity: 0, transform: 'scale(1.1)' }], at, 900, 'ease-out');
  const rays = 14;
  for (let ray = 0; ray < rays; ray += 1) {
    const spark = fixedBox('season-spark', x, y, clamp(size * 0.06, 4, 10), clamp(size * 0.06, 4, 10));
    spark.style.background = ray % 2 === 0 ? color : '#fff3c4';
    scene.append(spark);
    const turn = (ray / rays) * Math.PI * 2;
    const far = (size / 2) * (ray % 2 === 0 ? 1 : 0.62);
    const [dx, dy] = [Math.cos(turn) * far, Math.sin(turn) * far];
    animate(
      spark,
      [
        { transform: 'scale(0.4)', opacity: 0 },
        { opacity: 1, offset: 0.04 },
        { transform: `translate(${(dx * 0.9).toFixed(1)}px, ${(dy * 0.9).toFixed(1)}px)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx.toFixed(1)}px, ${(dy + size * 0.16).toFixed(1)}px) scale(0.5)`, opacity: 0 },
      ],
      at,
      1250,
      'cubic-bezier(0.1, 0.8, 0.4, 1)',
    );
  }
}

export interface CannonShot {
  /** 0 is the cannon in the left corner, 1 the one in the right. */
  side: 0 | 1;
  reach: number;
  peak: number;
  size: number;
  at: number;
  ms: number;
}

/** Two cannons, three salvos. How many pieces depends on the page, and never more than a phone can move. */
export function planCannons(width: number, height: number, floor: number, random: Random): CannonShot[] {
  const each = clamp(Math.round(width / 28), 14, 26);
  return Array.from({ length: each * 3 }, (_, index) => ({
    side: (index % 2) as 0 | 1,
    reach: width * (0.08 + random() * 0.84),
    peak: Math.min(floor * (0.5 + random() * 0.48), height),
    size: clamp(Math.min(width, height) * 0.045, 14, 30) * (0.7 + random() * 0.7),
    at: Math.floor(index / each) * 620 + random() * 140,
    ms: 2100 + random() * 700,
  }));
}

const piece = (shape: FinaleShape, color: string, x: number, y: number, size: number): HTMLElement => {
  const element = fixedBox('finale-piece', x, y, size, size);
  element.style.color = color;
  element.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${SHAPES[shape]}</svg>`;
  return element;
};
const of = <T>(list: readonly T[], index: number): T => list[index % list.length]!;

/**
 * Plays the finale over the page from `at` ms on. `floor` is the top of the win sheet. The paper flies over the sheet too,
 * as the tiles of a new puzzle fly over the whole page.
 */
export function playFinale(layer: HTMLElement, view: { width: number; height: number }, floor: number, show: WinShow, at: number, sound: (name: SceneSound) => void, random: Random = Math.random): void {
  const stage = document.createElement('div');
  stage.className = 'win-finale';
  stage.style.setProperty('--glow', show.colors[0]!);
  layer.append(stage);
  const middle = { x: view.width / 2, y: floor * 0.56 };
  const wide = Math.hypot(view.width, floor) * 1.15;
  const say = (name: SceneSound, ms: number) => window.setTimeout(() => { if (stage.isConnected) sound(name); }, Math.max(0, ms));

  const glow = fixedBox('finale-glow', middle.x, middle.y, wide, wide);
  stage.append(glow);
  animate(glow, [{ opacity: 0, transform: 'scale(0.3)' }, { opacity: show.calm ? 0.75 : 0.6, transform: 'scale(1)', offset: 0.4 }, { opacity: 0, transform: 'scale(1.12)' }], at, FINALE_MS, 'ease-in-out');

  if (show.calm) {
    if (!show.still) {
      const count = clamp(Math.round(view.width / 22), 18, 44);
      for (let index = 0; index < count; index += 1) {
        const size = 9 + random() * 13;
        const mote = piece(of(show.shapes, index), of(show.colors, index), ((index + random()) / count) * view.width, floor + 10, size);
        stage.append(mote);
        const rise = floor * (0.55 + random() * 0.5);
        const sway = (random() - 0.5) * 60;
        animate(mote, [{ transform: 'none', opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { transform: `translate(${sway.toFixed(0)}px, ${(-rise * 0.6).toFixed(0)}px)`, opacity: 0.95, offset: 0.62 }, { transform: `translate(${(sway * 0.3).toFixed(0)}px, ${(-rise).toFixed(0)}px) scale(0.6)`, opacity: 0 }], at + random() * 900, FINALE_MS - 1000, 'ease-out');
      }
    }
    for (const name of show.sounds ?? []) say(name, at);
    return;
  }

  const rays = fixedBox('finale-rays', middle.x, middle.y, wide, wide);
  stage.append(rays);
  animate(rays, [{ opacity: 0, transform: 'scale(0.1) rotate(0deg)' }, { opacity: 0.5, transform: 'scale(1) rotate(26deg)', offset: 0.22 }, { opacity: 0.42, transform: 'scale(1) rotate(70deg)', offset: 0.72 }, { opacity: 0, transform: 'scale(1.1) rotate(96deg)' }], at, FINALE_MS);

  for (const [index, shot] of planCannons(view.width, view.height, floor, random).entries()) {
    const paper = piece(of(show.shapes, index), of(show.colors, index * 7 + (index % 3)), 0, 0, shot.size);
    stage.append(paper);
    const spin = (random() - 0.5) * 900;
    const frames: Keyframe[] = [];
    for (let step = 0; step <= 12; step += 1) {
      const along = step / 12;
      // Up fast and slowing, then down slowly: the air holds it back.
      const rise = along < 0.34 ? 1 - (1 - along / 0.34) ** 2 : 1 - ((along - 0.34) / 0.66) ** 1.6;
      const across = shot.reach * (1 - (1 - along) ** 2.2);
      const y = lerp(floor, view.height, along < 0.34 ? 0 : ((along - 0.34) / 0.66) ** 2 * 0.6) - shot.peak * rise;
      frames.push({ offset: along, opacity: along === 0 || along === 1 ? 0 : 1, transform: `translate(${(shot.side ? view.width - across : across).toFixed(0)}px, ${y.toFixed(0)}px) rotate(${(spin * along).toFixed(0)}deg)` });
    }
    animate(paper, frames, at + shot.at, shot.ms);
  }

  // Rings of shapes that open like flowers, one in the middle and one on each side.
  const blooms = [[0.5, 0.45, 1], [0.2, 0.34, 0.66], [0.8, 0.34, 0.66]] as const;
  for (const [index, [x, y, scale]] of blooms.entries()) {
    const start = at + 260 + index * 420;
    const reach = clamp(Math.min(view.width, floor) * 0.42, 70, 260) * scale;
    const spokes = index === 0 ? 14 : 10;
    for (let spoke = 0; spoke < spokes; spoke += 1) {
      const turn = (spoke / spokes) * Math.PI * 2;
      const petal = piece(of(show.shapes, index), of(show.colors, spoke), view.width * x, floor * y, clamp(reach * 0.2, 15, 38));
      stage.append(petal);
      const to = (share: number, drop = 0) => `translate(${(Math.cos(turn) * reach * share).toFixed(1)}px, ${(Math.sin(turn) * reach * share + drop).toFixed(1)}px) rotate(${(share * 200).toFixed(0)}deg)`;
      animate(petal, [{ transform: `${to(0)} scale(0.2)`, opacity: 0 }, { transform: `${to(0.8)} scale(1.25)`, opacity: 1, offset: 0.3 }, { transform: `${to(1)} scale(1)`, opacity: 1, offset: 0.65 }, { transform: `${to(1.06, 34)} scale(0.5)`, opacity: 0 }], start, 1700, 'ease-out');
    }
    say('pop', start);
  }
  if (show.fire) {
    // Rockets over the whole width, and the last and largest in the middle.
    const size = clamp(Math.min(view.width, floor) * 0.5, 110, 300);
    for (const [index, [x, y, scale]] of ([[0.16, 0.3, 0.8], [0.84, 0.24, 0.8], [0.34, 0.2, 0.9], [0.68, 0.32, 0.9], [0.5, 0.34, 1.35]] as const).entries()) {
      const bang = at + 700 + index * 330;
      firework(stage, view.width * x, floor * y, floor, size * scale, of(show.colors, index), bang);
      say(index === 4 ? 'boom' : 'crackle', bang);
    }
  }
  for (const name of show.sounds ?? []) say(name, at);
}

/** The cats of a scene jump for joy, one after another, twice. */
export function jumpCats(scene: HTMLElement, at: number): void {
  const cats = [...scene.querySelectorAll<SVGElement>('svg.cat-sit')].slice(0, 24);
  for (const [index, cat] of cats.entries()) {
    animate(cat, [{ translate: '0 0', scale: '1 1' }, { translate: '0 0', scale: '1.08 0.88', offset: 0.18 }, { translate: '0 -26%', scale: '0.95 1.08', offset: 0.5 }, { translate: '0 0', scale: '1.08 0.9', offset: 0.84 }, { translate: '0 0', scale: '1 1' }], at + index * 90, 620, 'ease-in-out', 3, 'none');
  }
}

/**
 * The finale of a win that keeps its own time: it comes when what is on the layer is nearly over. Those are the everyday
 * wins and a few of the first holidays; the scenes of season-kit.ts call `playFinale` themselves and stand till its end.
 */
export function finaleAfter(layer: HTMLElement, show: WinShow, sound: (name: SceneSound) => void): void {
  whenSheetOpens(layer, (sheet) => {
    // The effect waits for the sheet too, and may have been asked after this.
    window.requestAnimationFrame(() => {
      if (!layer.isConnected || layer.querySelector('.win-finale')) return;
      const view = { width: layer.clientWidth || window.innerWidth, height: layer.clientHeight || window.innerHeight };
      const ends = layer.getAnimations({ subtree: true }).map(({ effect }) => Number(effect?.getComputedTiming().endTime ?? 0)).filter(Number.isFinite);
      const last = clamp(Math.max(0, ...ends), 3200, 8600);
      playFinale(layer, view, sheet ? sheet.top : view.height * 0.75, show, last - 1500, sound);
    });
  });
}
