/**
 * Markings of a cat's coat that are more than stripes and a white muzzle: patches, points, spots (owner, 2027-01-01: "some more of the common
 * cat colors and markings", in the same plain style as the others). One pattern has its shapes for each drawing of the whole cat, in that
 * drawing's own measure, and takes its colors from the coat. Bare SVG shapes, cut to the outline they lie in.
 */
import { svgNumberFine as n } from '../math';

export type Patch = readonly [color: string, d: string];

export interface CoatMarks {
  /** On the cat that lies (quiet-cats.ts, ribbon-pose.ts), stands (`catSideSvg`) and sits (`catSitSvg`). */
  lie?: readonly Patch[];
  side?: readonly Patch[];
  sit?: readonly Patch[];
  /** On the long back of the cat seen from above (`catTopSvg`), from its shoulders at 120 down. */
  top?: readonly Patch[];
  /** On the head, about its middle, with its radius as 1. */
  face?: readonly Patch[];
  /** The color of each ear, left and right as we see them. */
  ears?: readonly [string | null, string | null];
  /** The haunches of the sitting cat, left and right. */
  haunches?: readonly [string | null, string | null];
  tail?: string;
  tip?: string;
  /** The fur round the eyes, where that is not the coat's: a shut eye is a line that has to show on it. */
  around?: string;
  /** The muzzle's color is on the paws too, but not on the chest. */
  noBib?: boolean;
}

let clips = 0;

/** Patches inside the outline `shape`, and the outline once more over their edges. `place`: how patches in another measure come to lie there. */
export function patched(shape: string, patches: readonly Patch[] | undefined, line: string, place = ''): string {
  if (!patches?.length) return '';
  clips += 1;
  const id = `coat-clip-${clips}`;
  return (
    `<clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${place ? `<g transform="${place}">` : ''}${patches.map(([color, d]) => `<path d="${d}" fill="${color}"/>`).join('')}${place ? '</g>' : ''}</g>` +
    `<path d="${shape}" fill="none" ${line}/>`
  );
}

/** The same on a head centred on (cx, cy) with radius r, which is a little wider than high. */
export function patchedFace(cx: number, cy: number, r: number, patches: readonly Patch[] | undefined, line: string): string {
  if (!patches?.length) return '';
  const head = `M${n(cx - r)} ${n(cy)} a${n(r)} ${n(r * 0.9)} 0 1 0 ${n(2 * r)} 0 a${n(r)} ${n(r * 0.9)} 0 1 0 ${n(-2 * r)} 0 Z`;
  const placed = patches.map(([color, d]): Patch => [color, d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `${n(cx + Number(x) * r)} ${n(cy + Number(y) * r)}`)]);
  return patched(head, placed, line);
}

/** The same on the back of a head about (cx, cy), `wide` and `high` from its middle, ears and all: a mask is on the face only, and its ears are dark. */
export function patchedBack(shape: string, marks: CoatMarks | undefined, line: string, [cx, cy, wide, high]: readonly [number, number, number, number]): string {
  const [left, right] = marks?.ears ?? [null, null];
  const masked: Patch[] = [[left ?? 'none', 'M-1.2 -2 L-0.34 -2 L-0.34 -0.86 L-1.2 -0.5 Z'], [right ?? 'none', 'M1.2 -2 L0.34 -2 L0.34 -0.86 L1.2 -0.5 Z']];
  return patched(shape, marks?.around ? masked : marks?.face, line, `translate(${cx} ${cy}) scale(${wide} ${high})`);
}

/** The tip of a tail drawn along `path`, `width` wide inside its outline. */
export const tailTip = (path: string, width: number, color: string | undefined, name = ''): string =>
  color ? `<path ${name ? `class="${name}" ` : ''}d="${path}" pathLength="100" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="26 200" stroke-dashoffset="-75" stroke-linecap="round"/>` : '';

/* ---------- The patterns, in any colors ---------- */

/** Patches down a long back, left and right in turn, in each of the colors in turn. */
const downTheBack = (...colors: readonly string[]): Patch[] =>
  [0, 1, 2, 3, 4, 5, 6, 7].map((index): Patch => {
    const [side, y] = [index % 2 ? 1 : -1, 132 + index * 38];
    const x = (dx: number) => n(50 + side * dx);
    return [colors[index % colors.length]!, `M${x(50)} ${y} C${x(26)} ${y - 8} ${x(-4)} ${y} ${x(-2)} ${y + 18} C${x(4)} ${y + 38} ${x(28)} ${y + 32} ${x(50)} ${y + 44} Z`];
  });

/** A calico: patches of two colors on white, no two alike. */
export const calico = (warm: string, dark: string): CoatMarks => ({
  lie: [
    [warm, 'M44 16 C58 14 65 22 62 31 C57 38 47 37 43 30 Z'],
    [dark, 'M67 22 C78 24 84 34 81 43 C74 46 65 41 64.6 33 Z'],
    [dark, 'M47 43 C51 39.6 57 41 57 45.6 C55 50 47.6 49.6 47 43 Z'],
  ],
  side: [
    [warm, 'M39 17 C52 17 59 23 55.6 30.6 C50 36 42 33 38.6 27.6 Z'],
    [dark, 'M14 18 C26 15 34 20 32 26 C27 30.6 20 29 14 31 Z'],
    [dark, 'M44.6 38.6 C48 34.8 55 36.4 55 40 C53 45 46 45 44.6 38.6 Z'],
  ],
  top: downTheBack(dark, warm),
  sit: [[dark, 'M4 28 C14 24 20 31 15.6 40 C11.6 47 6 45 4 42 Z'], [warm, 'M34 26 C42 28 46 38 43 46 C38 46 33.6 38 34 26 Z']],
  haunches: [null, warm],
  face: [
    [dark, 'M-1.1 -1 L-0.12 -1 C-0.08 -0.66 -0.3 -0.36 -0.62 -0.32 C-0.84 -0.3 -0.98 -0.16 -1.1 -0.1 Z'],
    [warm, 'M0.14 -1 L1.1 -1 L1.1 0.16 C0.86 0.34 0.5 0.34 0.34 0.12 C0.16 -0.2 0.06 -0.6 0.14 -1 Z'],
  ],
  ears: [dark, warm],
  tail: warm,
  tip: dark,
});

/** A tortoiseshell: blotches of another color all over, and no white. */
export const tortie = (warm: string, mid: string): CoatMarks => ({
  lie: [
    [warm, 'M45 18 C52 16 56 22 53 27 C48 31 42 27 45 18 Z M62 30 C68 27 73 32 71 37 C66 41 59 37 62 30 Z M48 40 C52 37 57 40 55 45 C51 48 46 46 48 40 Z'],
    [mid, 'M58 19 C65 18 70 22 67 26 C62 29 56 25 58 19 Z M49 31 C53 29 58 32 56 36 C52 38 48 36 49 31 Z M74 30 C80 31 81 38 78 42 C74 41 71 35 74 30 Z'],
  ],
  side: [
    [warm, 'M36 18 C43 17 47 22 44 27 C39 31 33 26 36 18 Z M52 29 C57 26 62 30 60 35 C55 39 50 35 52 29 Z M17 24 C22 21 26 24 24 29 C20 31 16 30 17 24 Z'],
    [mid, 'M50 19 C57 19 61 23 58 26 C53 28 49 25 50 19 Z M40 34 C45 31 49 35 47 40 C43 43 38 39 40 34 Z M26 20 C30 18 33 21 31 25 C28 27 25 24 26 20 Z'],
  ],
  top: downTheBack(warm, mid, mid, warm),
  sit: [[warm, 'M6 30 C13 26 18 31 14 37 C10 41 5 38 6 30 Z'], [mid, 'M36 30 C42 30 45 37 41 42 C37 42 33 36 36 30 Z']],
  haunches: [null, warm],
  face: [
    [warm, 'M0.02 -1 L0.62 -1 C0.9 -0.6 0.8 -0.34 0.5 -0.3 C0.2 -0.3 0.1 -0.5 0.02 -1 Z M-1.1 0.1 C-0.8 0 -0.56 0.24 -0.6 0.5 C-0.7 0.74 -0.9 0.7 -1.1 0.7 Z'],
    [mid, 'M-0.66 -0.9 C-0.4 -0.9 -0.3 -0.6 -0.46 -0.42 C-0.66 -0.34 -0.9 -0.5 -0.66 -0.9 Z M0.6 0.3 C0.8 0.14 1.1 0.24 1.1 0.5 C0.9 0.74 0.6 0.66 0.6 0.3 Z'],
  ],
  ears: [null, warm],
  tip: warm,
});

/** Patches of one color on white, with a cap to match. */
export const pied = (color: string): CoatMarks => ({
  lie: [[color, 'M42 15 C56 12 67 19 65 29 C60 38 49 36 44 31 Z M71 25 C82 27 86 40 80 46 C72 46 67 35 71 25 Z M48 43 C52 40 58 42 57 46 C54 50 48 49 48 43 Z']],
  side: [[color, 'M37 16 C50 15 60 21 57 29 C51 36 41 33 37 27 Z M12 18 C25 16 30 21 28 27 C23 31 17 30 12 32 Z M46 39 C49 36 55 37 54 41 C52 45 47 44 46 39 Z']],
  top: downTheBack(color),
  sit: [[color, 'M33 26 C43 27 47 38 43 46 C37 45 32.6 37 33 26 Z']],
  haunches: [color, null],
  face: [[color, 'M-1.1 -1 L1.1 -1 L1.1 0 C0.94 -0.16 0.8 -0.34 0.56 -0.36 C0.3 -0.38 0.14 -0.6 0 -0.72 C-0.14 -0.6 -0.3 -0.38 -0.56 -0.36 C-0.8 -0.34 -0.94 -0.16 -1.1 0 Z']],
  ears: [color, color],
  tail: color,
});

/** A van cat: all white but for the cap, the ears and the tail. */
export const van = (color: string): CoatMarks => {
  const { face, ears, tail } = pied(color);
  return { face, ears, tail };
};

/** A pointed cat, as a Siamese: dark mask, ears, paws (the coat's `muzzle`) and tail. */
export const points = (color: string): CoatMarks => ({
  face: [[color, 'M0 -0.5 C0.3 -0.44 0.66 -0.3 0.7 0.1 C0.72 0.5 0.5 0.82 0 0.84 C-0.5 0.82 -0.72 0.5 -0.7 0.1 C-0.66 -0.3 -0.3 -0.44 0 -0.5 Z']],
  ears: [color, color],
  tail: color,
  around: color,
  noBib: true,
});

/** Round spots, from `[x, y, size]` each. */
const dots = (all: readonly (readonly [number, number, number])[]): string =>
  all.map(([x, y, r]) => `M${n(x - r * 1.25)} ${n(y)} C${n(x - r * 1.25)} ${n(y - r * 1.1)} ${n(x + r * 1.25)} ${n(y - r * 1.1)} ${n(x + r * 1.25)} ${n(y)} C${n(x + r * 1.25)} ${n(y + r * 1.1)} ${n(x - r * 1.25)} ${n(y + r * 1.1)} ${n(x - r * 1.25)} ${n(y)} Z`).join(' ');

/** A spotted tabby. */
export const spotted = (color: string): CoatMarks => ({
  lie: [[color, dots([[45, 24, 1.9], [53, 23.4, 2], [61, 25, 2], [69, 29, 2], [49, 30.6, 2], [57, 31, 2.1], [65, 34, 2.1], [74, 36, 1.9], [52, 38, 2], [60, 39, 2], [49, 45, 1.8], [57, 46, 1.7]])]],
  side: [[color, dots([[24, 25, 1.8], [32, 24, 1.9], [40, 24.4, 2], [48, 24.6, 2], [56, 25.4, 1.9], [44, 30.6, 2], [52, 31, 2], [60, 31.6, 1.8], [41, 37, 1.8], [49, 37.6, 1.9], [56, 38, 1.7]])]],
  top: [[color, dots([0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((row) => [20, 40, 60, 80].map((x) => [x + (row % 2 ? 4 : -4), 136 + row * 26, 5.4] as const)))]],
  sit: [[color, dots([[13, 36, 1.5], [37, 36, 1.5], [11, 42, 1.5], [39, 42, 1.5]])]],
  face: [[color, 'M-0.06 -0.84 L0.06 -0.84 L0.04 -0.46 L-0.04 -0.46 Z M-0.4 -0.76 L-0.27 -0.8 L-0.2 -0.44 L-0.28 -0.42 Z M0.4 -0.76 L0.27 -0.8 L0.2 -0.44 L0.28 -0.42 Z M-0.98 -0.02 L-0.7 0.06 L-0.7 0.14 L-0.98 0.1 Z M0.98 -0.02 L0.7 0.06 L0.7 0.14 L0.98 0.1 Z']],
  tip: color,
});
