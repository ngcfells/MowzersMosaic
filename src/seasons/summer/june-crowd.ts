/** The crowd of Juneteenth: cats of every color in the colors of the day, some with the flag (owner, 2026-12-23). */
import { CAT_FACES, catCoat, inLongRow } from '../../ui/pets';
import { animate } from '../../ui/scenes';
import { BEARING, SITTING, bearing, dressedCat, riseUp, stand } from '../../ui/season-kit';

export const [RED, BLACK, GREEN, GOLD, BLUE, WHITE] = ['#c8232c', '#1d1d24', '#2f8a46', '#f0b93a', '#1f3f8f', '#fff8ea'] as const;
export const INK = '#1d1d2b';
const FESTIVE = [RED, GOLD, GREEN, BLACK, BLUE] as const;

export const starPath = (cx: number, cy: number, far: number, near: number, count = 5): string =>
  `M${Array.from({ length: count * 2 }, (_, index) => {
    const turn = (index * Math.PI) / count;
    const length = index % 2 === 0 ? far : near;
    return `${(cx + Math.sin(turn) * length).toFixed(1)} ${(cy - Math.cos(turn) * length).toFixed(1)}`;
  }).join(' L')} Z`;

/** The Juneteenth flag, `wide` by 0.62 of it, its corner at (x, y). */
export function juneFlag(x: number, y: number, wide: number): string {
  return `<svg x="${x}" y="${y}" width="${wide}" height="${(wide * 0.62).toFixed(1)}" viewBox="0 0 100 62"><path d="M0 0 H100 V62 H0 Z" fill="${BLUE}"/><path d="M0 38 C28 24 72 24 100 38 V62 H0 Z" fill="${RED}"/><path d="${starPath(50, 31, 21, 15, 12)}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"/><path d="${starPath(50, 31.5, 12, 4.8)}" fill="#ffffff"/><path d="M1 1 H99 V61 H1 Z" fill="none" stroke="${INK}" stroke-width="2"/></svg>`;
}

/* ---------- The crowd ---------- */

const SHIRT = (color: string, trim: string) =>
  `<path d="M14 33 C10 40 9 49 10 56 C18 59 32 59 40 56 C41 49 40 40 36 33 C30 36.5 20 36.5 14 33 Z" fill="${color}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M18 35 L25 44 L32 35" fill="none" stroke="${trim}" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 52.5 C19 55.4 31 55.4 39 52.5" fill="none" stroke="${trim}" stroke-width="2"/>`;
/** A cloth wound round the head, between the ears, with its knot on top. */
const WRAP = (color: string, trim: string) =>
  `<path d="M14.6 13 C14 2.6 36 2.6 35.4 13 C29 9.4 21 9.4 14.6 13 Z" fill="${color}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M17 9.6 C21 6.4 29 6.4 33 9.6" fill="none" stroke="${trim}" stroke-width="1.8"/><path d="M25 5 C20 -2 15 1 19.4 5 C15.6 6.4 20 9 25 5 C30 9 34.4 6.4 30.6 5 C35 1 30 -2 25 5 Z" fill="${trim}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
const SUN_HAT = (color: string) =>
  `<path d="M16 10 C16 -2 34 -2 34 10 Z" fill="#efd9a0" stroke="#8a6a2c" stroke-width="1.4" stroke-linejoin="round"/><path d="M15.6 7 H34.4 V11 H15.6 Z" fill="${color}"/><path d="M5 11.5 C15 8 35 8 45 11.5 C36 16 14 16 5 11.5 Z" fill="#e6cb87" stroke="#8a6a2c" stroke-width="1.4" stroke-linejoin="round"/>`;

/** One of the crowd, the `index`th: no two neighbors have the same coat or the same clothes. Some hold up a flag. */
export function townCat(paint: number, index: number, flag = false): string {
  const color = FESTIVE[index % FESTIVE.length]!;
  const trim = color === GOLD ? RED : GOLD;
  const other = FESTIVE[(index + 2) % FESTIVE.length]!;
  const head = [WRAP(other, other === GOLD ? GREEN : GOLD), '', SUN_HAT(other), ''][index % 4]!;
  if (!flag) return dressedCat(paint + index, SHIRT(color, trim) + head);
  const coat = catCoat(paint + index);
  const pole = `<g class="june-wave"><path d="M46 45 V-13" stroke="#6b4522" stroke-width="2.4" stroke-linecap="round"/>${juneFlag(46.6, -13, 34)}</g>`;
  return dressedCat(paint + index, SHIRT(color, trim) + head + bearing(coat, pole), 'happy', 'up', BEARING);
}

export const wave = (scene: HTMLElement, ms: number): void => {
  for (const [index, flag] of [...scene.querySelectorAll('.june-wave')].entries()) {
    animate(flag, [{ rotate: '-7deg' }, { rotate: '9deg' }, { rotate: '-7deg' }], 0, 900 + (index % 4) * 90, 'ease-in-out', Math.ceil(ms / 900));
  }
};

/** Rows of cats, the far one first: each its own size, close together, and never two of a coat side by side. */
export interface CrowdRow {
  foot: number;
  height: number;
  xs: number[];
}

export function planCrowd(width: number, floor: number, front: number, rows: number, rise: number): CrowdRow[] {
  return Array.from({ length: rows }, (_, index) => {
    const back = rows - 1 - index;
    const height = front * (1 - back * 0.13);
    const step = height * SITTING * 1.02;
    // The rows stand in each other's gaps, and run off both sides of the page: there are more than one can see.
    const count = Math.ceil(width / step) + 1;
    return { foot: floor - back * rise, height, xs: Array.from({ length: count }, (_, at) => width / 2 + (at - (count - 1) / 2 + (back % 2 ? 0.25 : -0.25)) * step) };
  });
}

export function playCrowd(scene: HTMLElement, rows: readonly CrowdRow[], paint: number, from: number, ms: number, flags: number, draw: typeof townCat = townCat, before = 0): void {
  let index = 0;
  for (const [row, { foot, height, xs }] of rows.entries()) {
    for (const [at, x] of xs.entries()) {
      const cat = stand(scene, 'june-cat', x, foot, height * SITTING, height, draw(inLongRow(paint - before, before + row * 3 + index) - index + CAT_FACES.length * 9, index, index % flags === 1));
      riseUp(cat, from + row * 140 + at * 45, 550, 0.9);
      // Everybody dances in time, each a little in its own way.
      const lean = (at % 2 === 0 ? 1 : -1) * (4 + (index % 3) * 2);
      const start = from + 900 + (at % 2) * 210;
      animate(cat, [{ rotate: '0deg', translate: '0 0' }, { rotate: `${lean}deg`, translate: '0 -8%' }, { rotate: '0deg', translate: '0 0' }, { rotate: `${-lean}deg`, translate: '0 -8%' }, { rotate: '0deg', translate: '0 0' }], start, 840, 'ease-in-out', Math.ceil((ms - start) / 840));
      index += 1;
    }
  }
}
