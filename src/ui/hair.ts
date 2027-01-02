/**
 * Cats with very short fur (owner, 2027-01-01): slim, with a wedge of a face, large ears and a thin tail; and cats with long fur, below. Any coat can have either, as `hair` of a `FaceCoat`.
 * Here are the outlines that differ from the average cat's, in the measure of each drawing; everything else is the average cat's.
 */
import { svgNumberFine as n } from '../math';

export type Hair = 'sleek' | 'long';

/** The outline of its head, about (cx, cy), for a head of radius r. */
export function sleekHead(cx: number, cy: number, r: number): string {
  const at = (x: number, y: number) => `${n(cx + x * r)} ${n(cy + y * r)}`;
  return `M${at(-0.97, -0.14)} C${at(-0.94, -0.64)} ${at(-0.5, -0.88)} ${at(0, -0.88)} C${at(0.5, -0.88)} ${at(0.94, -0.64)} ${at(0.97, -0.14)} C${at(1, 0.2)} ${at(0.72, 0.36)} ${at(0.56, 0.6)} C${at(0.42, 0.86)} ${at(-0.42, 0.86)} ${at(-0.56, 0.6)} C${at(-0.72, 0.36)} ${at(-1, 0.2)} ${at(-0.97, -0.14)} Z`;
}

/** An upright ear and the inside of it, on our left (-1) or right (1). */
export function sleekEar(cx: number, cy: number, r: number, side: 1 | -1, fill: string, inside: string, stroke: string): string {
  const at = (x: number, y: number) => `${n(cx + side * x * r)} ${n(cy + y * r)}`;
  return (
    `<path d="M${at(0.98, 0)} C${at(1.14, -0.5)} ${at(1.16, -1.02)} ${at(1.02, -1.4)} C${at(0.68, -1.3)} ${at(0.32, -1.08)} ${at(0.12, -0.78)} Z" fill="${fill}" ${stroke}/>` +
    `<path d="M${at(0.9, -0.34)} C${at(0.98, -0.66)} ${at(1, -0.98)} ${at(0.93, -1.18)} C${at(0.72, -1.1)} ${at(0.5, -0.96)} ${at(0.36, -0.78)} Z" fill="${inside}"/>`
  );
}

/** The body of the cat that sits (50 x 64), of the one that stands (100 x 60), and of the one from behind (100 x 130), with its head and an ear. */
export const SLEEK_SIT = 'M25 27 C19.6 27 17 31 15.4 36.4 C12 44 8.4 53 9.4 60 C12 63 38 63 40.6 60 C41.6 53 38 44 34.6 36.4 C33 31 30.4 27 25 27 Z';
export const SLEEK_SIDE = 'M17 31 C18 24 30 21.6 44 23.4 C58 24.6 68 24 72 31 C73 38 66 41 58 43.4 C48 46.8 36 46.4 28 42 C21 39 16.4 37 17 31 Z';
export const SLEEK_SIDE_TAIL = 'M20 31 C7 31 3 18 8 6';
export const SLEEK_BACK = 'M50 48 C42 48 37.6 56 34.4 66 C29 81 18 95 18 112 C18 124 28 129 50 129 C72 129 82 124 82 112 C82 95 71 81 65.6 66 C62.4 56 58 48 50 48 Z';
export const SLEEK_BACK_HEAD = 'M50 9 C66 9 75 20 75 32 C75 44 64 55 50 56 C36 55 25 44 25 32 C25 20 34 9 50 9 Z';
export const sleekBackEar = (side: 1 | -1): string => {
  const at = (x: number, y: number) => `${n(50 + side * x)} ${y}`;
  return `M${at(24.6, 31)} C${at(30, 20)} ${at(31, 5)} ${at(27.6, -6)} C${at(19, -3.6)} ${at(10, 2)} ${at(4, 12)} Z`;
};

/* ---------- Long fur (owner, 2027-01-01): soft outlines with a few tufts, a small ruff, a plume of a tail; no ruff on a cat that lies or from behind ---------- */

type Pt = readonly [number, number];
const p = ([x, y]: Pt): string => `${n(x)} ${n(y)}`;

/** A closed outline that is the same on both sides of `axis`: the left half, from the top down, as a start and the points of its curves. */
export function both(axis: number, half: readonly Pt[]): string {
  const right = half.map(([x, y]): Pt => [2 * axis - x, y]).reverse();
  const curves = (points: readonly Pt[]) => {
    let d = '';
    for (let i = 0; i + 2 < points.length; i += 3) d += ` C${p(points[i]!)} ${p(points[i + 1]!)} ${p(points[i + 2]!)}`;
    return d;
  };
  return `M${p(half[0]!)}${curves(half.slice(1))}${curves(right.slice(1))} Z`;
}

/** Round, with two soft tufts at each cheek. */
export function longHead(cx: number, cy: number, r: number): string {
  const at = (x: number, y: number): Pt => [cx + x * r, cy + y * r];
  return both(cx, ([[0, -0.9], [-0.56, -0.9], [-1, -0.52], [-1.01, -0.02], [-1.02, 0.14], [-1.08, 0.28], [-1.2, 0.4], [-1.1, 0.46], [-1, 0.47], [-0.92, 0.46], [-0.88, 0.55], [-0.88, 0.62], [-0.92, 0.72], [-0.7, 0.74], [-0.46, 1.02], [0, 1.02]] as const).map(([x, y]) => at(x, y)));
}

/** As the average cat's, with tufts in it. */
export function longEar(cx: number, cy: number, r: number, side: 1 | -1, fill: string, inside: string, tuft: string, stroke: string): string {
  const at = (x: number, y: number) => p([cx + side * x * r, cy + y * r]);
  return (
    `<path d="M${at(0.94, -0.18)} L${at(0.82, -1.2)} L${at(0.18, -0.82)} Z" fill="${fill}" ${stroke}/>` +
    `<path d="M${at(0.76, -0.42)} L${at(0.72, -0.96)} L${at(0.36, -0.78)} Z" fill="${inside}"/>` +
    `<path d="M${at(0.3, -0.72)} Q${at(0.52, -0.82)} ${at(0.66, -0.98)} Q${at(0.62, -0.78)} ${at(0.56, -0.7)} Q${at(0.66, -0.72)} ${at(0.74, -0.78)} Q${at(0.68, -0.56)} ${at(0.56, -0.5)} Z" fill="${tuft}"/>`
  );
}

/** Mane and body in one: the mane is wider than the head and ends in a tuft at the elbow. */
export const SIT_LONG = both(25, [[25, 24], [16, 24], [12, 27.6], [10.8, 32.4], [10.2, 34.8], [9.6, 36.6], [8.6, 38.4], [9.6, 38.8], [10.2, 38.8], [10.8, 38.6], [7.4, 43.6], [5.4, 50], [6.4, 56], [7.2, 60.6], [10, 62.6], [25, 62.6]]);
/** The long fur of its chest, which ends in a soft point between the front legs; and the edge of it. */
export const SIT_RUFF = both(25, [[25, 24], [20, 24], [17.4, 28], [17.4, 32], [17.6, 38], [20.6, 43.6], [25, 47.4]]);
export const SIT_RUFF_EDGE = 'M20.2 41.2 C21.4 43.8 23 45.8 25 47.4 C27 45.8 28.6 43.8 29.8 41.2';
export const SIT_TAIL_LONG = 'M36 62.2 C47 64.6 57.6 59.6 58 49.4 C58.2 42.4 54 36.6 47.4 33.6 C48 37.4 47 40.2 44.8 42.8 C41.6 46.6 42.6 51 38 54';
export const SIT_TAIL_TIP = 'M40 30 L62 30 L62 43 C56 45.6 50 45.4 43 42 Z';

export const SIDE_LONG = 'M73 30 L71 13.4 C67 18.2 62.6 20.9 55 20.7 C52 20.5 49 20.4 46 20.4 C29 20 15.6 21.6 15.2 33 C15 38 16 42.4 19 45 C23 46.6 27 46.4 31 45.8 C35 46.3 39 46.8 42.6 46.8 C42.6 47.8 42.2 48.7 41.4 49.6 C45.4 49.4 49.2 48.5 52.4 46.9 C52.4 47.8 52 48.6 51.2 49.4 C55 49 58.4 47.6 61 45.6 C69 42.6 73.4 39 73 30 Z';
/** The mane, and what of it is the chest. */
export const SIDE_RUFF = 'M72 26 L66 33 L65.8 39 L65.4 42.1 C67.2 42.5 69.2 42.9 71.2 43 C71 42.5 70.9 42 71 41.5 C73 41.7 75 41.7 77 41.4 C76.7 41 76.6 40.5 76.7 40 C80.9 38.6 84 35.2 85.2 30 L86 26 Z';
export const SIDE_RUFF_EDGE = 'M65.4 42.1 C67.2 42.5 69.2 42.9 71.2 43 C71 42.5 70.9 42 71 41.5 C73 41.7 75 41.7 77 41.4 C76.7 41 76.6 40.5 76.7 40 C80.9 38.6 84 35.2 85.2 30';
export const SIDE_CHEST = 'M70 28 C67.4 34 68 40 71 46 L94 46 L94 24 Z';
/** The long fur at the back of its thigh. */
export const SIDE_BREECH = 'M15.3 35 C15.2 39.6 15.4 43 16.4 47 C18.2 46.8 19.6 46.2 20.8 45.2';
export const SIDE_BREECH_FILL = `${SIDE_BREECH} L22.8 43.6 L22.6 40.6 L23.8 39 L23.8 35 Z`;
export const SIDE_TAIL_LONG = 'M22 33 C11.6 34 3.4 28.4 1.4 18.8 C-0.2 10.6 3.2 2.6 11 -2.4 C11.2 0.4 12.2 2.4 14 4.2 C18.4 9 16.8 15 18 19.6 C18.8 22.8 21 24.6 25 25';
export const SIDE_TAIL_TIP = 'M-4 -6 L24 -6 L22 9 C14 11.6 7 11 -2 7 Z';

/** The tail of the cat that lies, its tip raised by `up`, from 0, on the ground, to 1. */
export const napTailLong = (up = 0): string =>
  `M93.6 41 C99.6 50 93.4 59.4 81 60 C68 60.6 ${n(56 + up)} ${n(60 - 5 * up)} ${n(42 + 3 * up)} ${n(57.6 - 14 * up)} C${n(47 + 3 * up)} ${n(55.6 - 9 * up)} ${n(49 + 3 * up)} ${n(53.6 - 5 * up)} ${n(52 + 2 * up)} ${n(51.6 - 2 * up)} C58 48.2 65 47.4 72 47.8 C78 48.1 83.6 47 86 42.6 C88 40.4 91.4 39.4 93.6 41`;
export const NAP_TAIL_TIP = 'M34 38 L54 38 L58 44 C61 50 61 56 57 64 L34 64 Z';

/** One fall of fur from the head to the seat. A mane ends in front, so from here there is none. */
export const BACK_LONG = both(50, [[50, 40], [34, 40], [25, 48], [21, 59], [19.4, 63.6], [18, 66.6], [15.8, 69.6], [18, 70.4], [19.8, 70.4], [21.4, 69.8], [13.6, 84], [8.6, 99], [10.4, 113], [11.8, 124.6], [22, 129.6], [50, 129.6]]);
export const BACK_HEAD_LONG = longHead(50, 32.6, 27);
export const BACK_TAIL_LONG = 'M58 128.4 C78 133.6 100 128 105 110 C108 98 102 87.4 91.6 82.6 C92.4 89 90.6 93.6 86.6 98 C81 104.2 80.4 110.6 72 112.6 C66 114 62 114 58 115';
export const BACK_TAIL_TIP = 'M78 76 L112 76 L112 99 C102 102 94 101 84 96 Z';
/** The head from behind, without a line below: the fur of the head falls into that of the back. */
export const BACK_HEAD_EDGE = (() => {
  const way = BACK_HEAD_LONG.match(/-?[\d.]+/g)!.map(Number);
  const spots = Array.from({ length: way.length / 2 }, (_, i): Pt => [way[2 * i]!, way[2 * i + 1]!]);
  const curve = (points: readonly Pt[]) => points.slice(1).reduce((d, spot, i) => `${d}${i % 3 === 0 ? ' C' : ' '}${p(spot)}`, `M${p(points[0]!)}`);
  return `${curve(spots.slice(0, 13))} ${curve(spots.slice(18))}`;
})();

/** The outline of a head of this kind of fur, about (cx, cy), for a head of radius r. */
export const hairHead = (hair: Hair, cx: number, cy: number, r: number): string => (hair === 'long' ? longHead : sleekHead)(cx, cy, r);

/* ---------- The great cat (a Maine Coon): larger, with tall tufted ears, a full mane and a ringed plume ---------- */

/** So much larger than another cat. */
const GREAT = 1.22;
/**
 * The frame of a drawing, `wide` x `high` with the ground at `foot`. That of the great cat is smaller, so that all of it, with what it wears and holds,
 * is larger from the ground up. What does not fit into the box of another cat shows outside it: a plume, and the great cat.
 */
export function frameOf({ hair, great }: { hair?: Hair; great?: unknown }, wide: number, high: number, foot: number): string {
  if (!great) return `viewBox="0 0 ${wide} ${high}"${hair === 'long' ? ' overflow="visible"' : ''}`;
  return `viewBox="${n((wide - wide / GREAT) / 2)} ${n(foot - foot / GREAT)} ${n(wide / GREAT)} ${n(high / GREAT)}" overflow="visible"`;
}

/** Its ear: taller, with a dark brush at the tip. */
export function greatEar(cx: number, cy: number, r: number, side: 1 | -1, fill: string, inside: string, tuft: string, dark: string, stroke: string): string {
  const at = (x: number, y: number) => p([cx + side * x * r, cy + y * r]);
  return (
    `<path d="M${at(0.78, -1.28)} C${at(0.82, -1.44)} ${at(0.87, -1.54)} ${at(0.96, -1.64)} C${at(0.97, -1.5)} ${at(0.97, -1.38)} ${at(0.95, -1.24)} Z" fill="${dark}" stroke="${dark}" stroke-width="${n(r * 0.06)}" stroke-linejoin="round"/>` +
    `<path d="M${at(0.95, -0.14)} C${at(1.02, -0.6)} ${at(1, -1.04)} ${at(0.9, -1.4)} C${at(0.62, -1.26)} ${at(0.32, -1.04)} ${at(0.14, -0.8)} Z" fill="${fill}" ${stroke}/>` +
    `<path d="M${at(0.8, -0.4)} C${at(0.86, -0.7)} ${at(0.84, -0.94)} ${at(0.79, -1.14)} C${at(0.62, -1.04)} ${at(0.46, -0.92)} ${at(0.34, -0.78)} Z" fill="${inside}"/>` +
    `<path d="M${at(0.9, -1.36)} L${at(0.74, -1.24)} Q${at(0.84, -1.16)} ${at(0.94, -1.16)} Z" fill="${dark}"/>` +
    `<path d="M${at(0.26, -0.72)} Q${at(0.52, -0.84)} ${at(0.72, -1.1)} Q${at(0.68, -0.84)} ${at(0.6, -0.72)} Q${at(0.72, -0.76)} ${at(0.82, -0.88)} Q${at(0.76, -0.58)} ${at(0.6, -0.48)} Z" fill="${tuft}"/>`
  );
}

export const GREAT_SIT = both(25, [[25, 22], [14, 22], [9.4, 25.4], [8.6, 30.6], [8.2, 33.4], [7.6, 35.6], [6.4, 37.8], [7.8, 38.2], [9, 38.2], [10, 37.8], [6.8, 43], [5, 50], [6.2, 56], [7, 60.6], [10, 62.6], [25, 62.6]]);
/** The mane on the chest: its fur, the white in the middle, and its lower edge with two locks a side. */
export const GREAT_MANE = both(25, [[25, 22], [14, 22], [10.4, 27], [10.4, 32], [10.4, 36], [12.4, 39.6], [15.4, 42], [15.8, 41.2], [16, 40.6], [16.2, 39.8], [17.4, 43.4], [20.8, 48], [25, 51.4]]);
export const GREAT_MANE_EDGE = 'M12.2 38.8 C13 40.2 14.2 41.2 15.4 42 C15.8 41.2 16 40.6 16.2 39.8 C17.4 43.4 20.8 48 25 51.4 C29.2 48 32.6 43.4 33.8 39.8 C34 40.6 34.2 41.2 34.6 42 C35.8 41.2 37 40.2 37.8 38.8';
export const GREAT_BIB = 'M16.8 24 C16.6 34 18.6 44 25 54 C31.4 44 33.4 34 33.2 24 Z';
export const GREAT_SIT_RINGS = 'M39 50 C41.6 54 42.4 58.6 41.6 66 L47.4 66 C47.6 58 46.4 52.6 43.4 47.6 Z M43.6 46.4 C48.6 49.4 52.6 53.4 56 60 L62 54 C57 47.4 52 44 46 42.6 Z M40 28 L62 28 L64 48 C58 42.4 52 39.8 44 39.4 Z';
export const GREAT_SIT_LEGS = 'M18.4 50.4 H22.4 M18.4 54.4 H22.4 M27.6 50.4 H31.6 M27.6 54.4 H31.6';

export const GREAT_SIDE_MANE = 'M72 24 L60 28 C57.4 32 57.4 38 56.4 44.8 C59.4 45.6 62.2 45.2 64.6 44 C64.8 45.6 64.6 47 63.8 48.6 C67.6 48.4 71.2 47.2 74 45.2 C74.4 46 74.4 46.8 74.2 47.8 C80.4 45 86 39 87.6 30 L87.6 24 Z';
export const GREAT_SIDE_EDGE = 'M57.4 37.6 C57.2 40.2 56.8 42.4 56.4 44.8 C59.4 45.6 62.2 45.2 64.6 44 C64.8 45.6 64.6 47 63.8 48.6 C67.6 48.4 71.2 47.2 74 45.2 C74.4 46 74.4 46.8 74.2 47.8 C80.4 45 86 39 87.6 30';
export const GREAT_SIDE_BIB = 'M71 26 C69 34 70 42 72.6 50 L96 50 L96 22 Z';
export const GREAT_SIDE_RINGS = 'M-4 24 Q10 27 24 19 L24 14.6 Q10 21.6 -4 18.4 Z M-4 14.6 Q9 17 22 11 L22 7 Q9 12.4 -4 10 Z M-4 -6 L24 -6 L22 3.4 Q9 8 -4 6 Z';
export const GREAT_SIDE_LEG = 'M60.4 50.6 H64.6 M60.4 54 H64.6';

export const GREAT_NAP_RINGS = 'M78 44 L84 62 L77 62 L72 46 Z M67 44 L71 62 L64 62 L61.6 46 Z M36 38 L55 38 L57 44 L59 64 L36 64 Z';
export const GREAT_BACK_RINGS = 'M70 108 L82 136 L90 134 L79 104 Z M84 100 L110 124 L112 114 L88 95 Z M78 76 L112 76 L112 94 L82 92 Z';

/** Its ear from behind, and the brush on it. */
export function greatBackEar(side: 1 | -1, fur: string, dark: string, line: string): string {
  const at = (x: number, y: number) => `${n(50 + side * x)} ${y}`;
  return (
    `<path d="M${at(21, -3)} C${at(22, -7.4)} ${at(23.6, -10.4)} ${at(26, -13)} C${at(26.4, -9)} ${at(26.4, -5.6)} ${at(25.8, -2)} Z" fill="${dark}" stroke="${dark}" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<path d="M${at(25, 29)} C${at(27.6, 16)} ${at(27, 4)} ${at(24.4, -6)} C${at(16, -2)} ${at(8, 4)} ${at(4, 12)} Z" fill="${fur}" ${line}/>`
  );
}
