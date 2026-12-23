/** Drawings that more than one holiday of Fall uses. */
import { svg } from '../../ui/season-kit';

const LINE = '#3a2412';

/** Maple, oak and beech, 40 x 40, in the colors of fall. */
const LEAVES = [
  ['M20 2 L24 11 L31 7 L30 16 L38 17 L31 23 L33 30 L24 28 L20 34 L16 28 L7 30 L9 23 L2 17 L10 16 L9 7 L16 11 Z', '#d9542b'],
  ['M20 2 C25 5 24 9 23 10 C29 9 30 15 26 17 C32 18 31 25 25 25 C27 31 22 33 20 32 C18 33 13 31 15 25 C9 25 8 18 14 17 C10 15 11 9 17 10 C16 9 15 5 20 2 Z', '#b9722c'],
  ['M20 2 C32 8 32 26 20 34 C8 26 8 8 20 2 Z', '#e3a92f'],
  ['M20 2 L24 11 L31 7 L30 16 L38 17 L31 23 L33 30 L24 28 L20 34 L16 28 L7 30 L9 23 L2 17 L10 16 L9 7 L16 11 Z', '#a8322b'],
] as const;
export const leaf = (index: number): string => {
  const [d, color] = LEAVES[index % LEAVES.length]!;
  return svg('0 0 40 40', `<path d="${d}" fill="${color}" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 8 V39" stroke="${LINE}" stroke-width="1.6" stroke-linecap="round"/>`);
};

/** A pumpkin, 60 x 50, plain or with a face that glows. */
export const pumpkin = (face = false): string =>
  svg(
    '0 0 60 50',
    `<g stroke="#6b2f08" stroke-width="2" stroke-linejoin="round"><path d="M28 12 C27 6 29 2 34 1 L36 5 C33 6 33 9 34 12 Z" fill="#5d7a32"/><ellipse cx="14" cy="30" rx="12" ry="17" fill="#e07a1f"/><ellipse cx="46" cy="30" rx="12" ry="17" fill="#e07a1f"/><ellipse cx="22" cy="30" rx="12" ry="19" fill="#ee8a2c"/><ellipse cx="38" cy="30" rx="12" ry="19" fill="#ee8a2c"/><ellipse cx="30" cy="30" rx="11" ry="19.5" fill="#f79a3c"/></g>` +
      (face ? '<g class="pumpkin-face" fill="#ffe27a" stroke="#6b2f08" stroke-width="1.4" stroke-linejoin="round"><path d="M15 26 L20 18 L25 26 Z M35 26 L40 18 L45 26 Z M28 31 L30 27 L32 31 Z M13 33 C20 37 40 37 47 33 C45 43 38 45 34 45 V41 H29 V45 C22 45 15 43 13 33 Z"/></g>' : ''),
  );

/** A marigold's head from the front, 40 x 40. */
export const marigold = (warm = true): string => {
  const [outer, middle, inner] = warm ? ['#e8790f', '#f79a1e', '#ffbf3a'] : ['#d9a514', '#f2c230', '#ffe06a'];
  const ring = (count: number, far: number, size: number, color: string) =>
    Array.from({ length: count }, (_, index) => {
      const turn = (index / count) * Math.PI * 2;
      return `<circle cx="${(20 + Math.sin(turn) * far).toFixed(1)}" cy="${(20 - Math.cos(turn) * far).toFixed(1)}" r="${size}" fill="${color}"/>`;
    }).join('');
  return svg('0 0 40 40', `<g stroke="#8a4205" stroke-width="0.9">${ring(12, 13.5, 5, outer!)}${ring(9, 8.5, 4.4, middle!)}${ring(6, 4, 3.4, inner!)}</g>`);
};

/** A clay lamp, 60 x 44, with its flame in a group `lamp-flame`. */
export const DIYA = svg(
  '0 0 60 44',
  '<g class="lamp-flame"><path d="M46 2 C50 9 53 12 52 17 C51 22 41 22 40 17 C39 12 43 9 46 2 Z" fill="#ffb02e"/><path d="M46 9 C48 13 49.5 14 49 17 C48.5 20 43.5 20 43 17 C42.5 14 44.5 13 46 9 Z" fill="#fff3b8"/></g>' +
    '<g stroke="#5e2410" stroke-width="2" stroke-linejoin="round"><path d="M4 20 C14 25 40 25 55 18 C56 32 44 42 28 42 C13 42 3 34 4 20 Z" fill="#c0562a"/><path d="M4 20 C14 14 40 14 55 18 C40 25 14 25 4 20 Z" fill="#7a3014"/></g><path d="M11 29 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0" fill="none" stroke="#ffd36b" stroke-width="2" stroke-linecap="round"/><path d="M40 19 L46 17" stroke="#fff6e0" stroke-width="2.2" stroke-linecap="round"/>',
);
