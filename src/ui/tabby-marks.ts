/**
 * The marks of a brown tabby with white, for a coat with `tabby` (pets.ts): narrow stripes down the brow and on the cheeks,
 * a white face under the eyes with a blaze between them, a ringed tail with a dark tip, and a collar. Bare SVG shapes.
 */
import { svgNumberFine as n } from '../math';

export interface TabbyMarks {
  /** The stripes, the rings of the tail and its tip. */
  stripe: string;
  white: string;
  /** The warm smudge over the nose. */
  bridge: string;
  /** Only Mowzer has a collar, with a tag. */
  collar?: string;
  tag?: string;
  /** Mowzer's own marks, as in the photos of him and the snail cat, who is him too (owner, 2026-12-29). A brown tabby without them is any other one. */
  own?: {
    /** The fur round his eyes. */
    pale: string;
  };
}

/**
 * Mowzer's face: a dark cap on the crown that ends in stripes, a pale rim round the eyes, a tan nose with fur of that color beside it,
 * white cheeks and chin, and the small white smudge on his forehead, a little to his left (our right).
 */
function mowzerFace(cx: number, cy: number, r: number, marks: TabbyMarks, pale: string): string {
  const p = (dx: number, dy: number) => `${n(cx + dx * r)} ${n(cy + dy * r)}`;
  const sides = (draw: (side: 1 | -1) => string) => draw(-1) + draw(1);
  const lines = (d: string, width: number) =>
    `<path d="${d}" fill="none" stroke="${marks.stripe}" stroke-width="${n(r * width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return (
    // White from the cheeks down, with a point up beside the nose on either side.
    `<path d="M${p(0, 0.3)} L${p(0.2, 0.26)} L${p(0.36, 0.08)} C${p(0.42, 0.26)} ${p(0.6, 0.36)} ${p(0.9, 0.3)} Q${p(0.68, 0.84)} ${p(0, 0.85)} ` +
    `Q${p(-0.68, 0.84)} ${p(-0.9, 0.3)} C${p(-0.6, 0.36)} ${p(-0.42, 0.26)} ${p(-0.36, 0.08)} L${p(-0.2, 0.26)} Z" fill="${marks.white}"/>` +
    sides((side) => `<ellipse cx="${n(cx + side * r * 0.345)}" cy="${n(cy - r * 0.045)}" rx="${n(r * 0.215)}" ry="${n(r * 0.26)}" fill="${pale}"/>`) +
    // The nose, wider toward its tip, and the fur the whiskers grow from.
    sides((side) => `<ellipse cx="${n(cx + side * r * 0.17)}" cy="${n(cy + r * 0.36)}" rx="${n(r * 0.17)}" ry="${n(r * 0.12)}" fill="${pale}"/>`) +
    `<path d="M${p(-0.08, -0.16)} C${p(-0.08, 0.02)} ${p(-0.17, 0.1)} ${p(-0.16, 0.22)} L${p(0, 0.34)} L${p(0.16, 0.22)} C${p(0.17, 0.1)} ${p(0.08, 0.02)} ${p(0.08, -0.16)} Z" fill="${marks.bridge}"/>` +
    `<path d="M${p(-0.46, -0.75)} Q${p(0, -0.94)} ${p(0.46, -0.75)} L${p(0.36, -0.64)} Q${p(0, -0.76)} ${p(-0.36, -0.64)} Z" fill="${marks.stripe}"/>` +
    lines(`M${p(0, -0.72)} L${p(0, -0.52)} ${[-1, 1].map((side) => `M${p(side * 0.19, -0.7)} L${p(side * 0.15, -0.4)} M${p(side * 0.38, -0.66)} L${p(side * 0.34, -0.42)}`).join(' ')}`, 0.1) +
    // From the corner of the eye to the cheek, and one under it.
    lines([-1, 1].map((side) => `M${p(side * 0.62, -0.04)} Q${p(side * 0.76, 0.02)} ${p(side * 0.9, -0.06)} M${p(side * 0.66, 0.16)} Q${p(side * 0.78, 0.2)} ${p(side * 0.88, 0.14)}`).join(' '), 0.08) +
    `<path class="one-sided" d="M${p(0.08, -0.5)} Q${p(0.1, -0.38)} ${p(0.17, -0.34)} Q${p(0.1, -0.28)} ${p(0.07, -0.14)} Q${p(0.05, -0.28)} ${p(-0.01, -0.34)} Q${p(0.06, -0.38)} ${p(0.08, -0.5)} Z" fill="${marks.white}"/>`
  );
}

/** The dark streak down Mowzer's back lets his fur show through, or it looks like a shadow behind him (owner, 2026-12-29). */
export const STREAK = 'opacity="0.45"';
/** Mowzer's stripes are broken here and there: for a path of stripes. */
export const broken = (marks: TabbyMarks): string => (marks.own ? ' stroke-dasharray="5.4 3.4"' : '');

/** On the head, centred on (cx, cy) with radius r: over its fur, and under the eyes, nose and mouth. */
export function tabbyFace(cx: number, cy: number, r: number, marks: TabbyMarks): string {
  if (marks.own) return mowzerFace(cx, cy, r, marks, marks.own.pale);
  const p = (dx: number, dy: number) => `${n(cx + dx * r)} ${n(cy + dy * r)}`;
  const both = (from: readonly [number, number], to: readonly [number, number]) =>
    [-1, 1].map((side) => `M${p(side * from[0], from[1])} L${p(side * to[0], to[1])}`).join(' ');
  const lines = (d: string, width: number) =>
    `<path d="${d}" fill="none" stroke="${marks.stripe}" stroke-width="${n(r * width)}" stroke-linecap="round"/>`;
  return (
    `<path d="M${p(0, -0.36)} C${p(0.1, -0.16)} ${p(0.1, 0.06)} ${p(0.22, 0.16)} C${p(0.5, 0.18)} ${p(0.74, 0.3)} ${p(0.62, 0.6)} ` +
    `Q${p(0.36, 0.84)} ${p(0, 0.84)} Q${p(-0.36, 0.84)} ${p(-0.62, 0.6)} C${p(-0.74, 0.3)} ${p(-0.5, 0.18)} ${p(-0.22, 0.16)} ` +
    `C${p(-0.1, 0.06)} ${p(-0.1, -0.16)} ${p(0, -0.36)} Z" fill="${marks.white}"/>` +
    `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.17)}" rx="${n(r * 0.14)}" ry="${n(r * 0.11)}" fill="${marks.bridge}"/>` +
    lines(`M${p(0, -0.8)} L${p(0, -0.5)} ${both([0.19, -0.79], [0.14, -0.42])} ${both([0.4, -0.72], [0.3, -0.36])}`, 0.1) +
    lines(`${both([0.9, -0.04], [0.7, 0.04])} ${both([0.88, 0.2], [0.72, 0.22])}`, 0.08)
  );
}

/** Over a tail drawn along `path` from the body to its tip, `width` wide inside its outline. */
export function tabbyTail(path: string, width: number, marks: TabbyMarks, name = ''): string {
  const stroke = `${name ? `class="${name}" ` : ''}d="${path}" pathLength="100" fill="none" stroke="${marks.stripe}" stroke-width="${width}"`;
  // Mowzer's is darker: wide rings, and black toward the tip.
  if (marks.own) return `<path ${stroke} stroke-dasharray="7.5 5" stroke-dashoffset="-10"/><path ${stroke} stroke-dasharray="26 200" stroke-dashoffset="-74" stroke-linecap="round"/>`;
  return (
    `<path ${stroke} stroke-dasharray="5 7.5" stroke-dashoffset="-9"/>` +
    `<path ${stroke} stroke-dasharray="17 200" stroke-dashoffset="-83" stroke-linecap="round"/>`
  );
}

/** The collar along `path`, under the chin. */
export function tabbyBand(path: string, line: string, marks: TabbyMarks): string {
  if (!marks.collar) return '';
  return (
    `<path d="${path}" fill="none" stroke="${line}" stroke-width="4.4" stroke-linecap="round"/>` +
    `<path d="${path}" fill="none" stroke="${marks.collar}" stroke-width="3" stroke-linecap="round"/>`
  );
}

/** The silver tag on its ring. It always hangs straight down from (x, y) on the collar's lower edge (owner, 2026-12-29). */
export function tabbyTag(x: number, y: number, line: string, marks: TabbyMarks): string {
  if (!marks.tag) return '';
  return (
    `<circle cx="${n(x)}" cy="${n(y + 0.3)}" r="0.8" fill="none" stroke="${line}" stroke-width="0.7"/>` +
    `<circle cx="${n(x)}" cy="${n(y + 2.8)}" r="1.9" fill="${marks.tag}" stroke="${line}" stroke-width="0.8"/>`
  );
}

/** The collar with its tag. */
export const tabbyCollar = (path: string, x: number, y: number, line: string, marks: TabbyMarks): string =>
  tabbyBand(path, line, marks) + tabbyTag(x, y, line, marks);

/**
 * A tail grows out of its body: nothing closes it off at its base (owner, 2026-12-29). For a tail that is drawn before the body, along
 * `path` from the body to its tip: the start of its fur once more, to lie over the body's outline. `share` is how much of the tail
 * that is, in percent; it has to end outside the body. A tail of another color than the body starts at the body’s edge, `from` percent of the way (owner, 2027-01-01). The same classes and style as the tail's own let it move along.
 */
export const tailRoot = (path: string, width: number, fur: string, share = 21, more = '', from = 0): string =>
  `<path ${more ? `${more} ` : ''}d="${path}" pathLength="100" fill="none" stroke="${fur}" stroke-width="${width}" stroke-dasharray="${from ? `0 ${from} ${share - from}` : share} 200"/>`;

/**
 * The same for a tail that lies on the body, starting at its edge along the body's own outline: both strokes start without a round
 * end, and only the side of the tail that is on the body gets one, `side` of the way (1 is right of it, -1 left, 0 both, where it starts further in).
 */
export function tailOnBody(path: string, wide: number, width: number, line: string, fur: string, side: 1 | -1 | 0 = 1): string {
  const at = path.match(/-?[\d.]+/g)!.map(Number);
  const [x, y, toX, toY] = at as [number, number, number, number];
  const [tipX, tipY] = at.slice(-2) as [number, number];
  const long = Math.hypot(toX - x, toY - y);
  const [off, thick] = [(wide + width) / 4, (wide - width) / 2];
  const stroke = (color: string, by: number) =>
    `<path d="${path}" fill="none" stroke="${color}" stroke-width="${by}"/><circle cx="${tipX}" cy="${tipY}" r="${n(by / 2)}" fill="${color}"/>`;
  return (
    stroke(line, wide) +
    stroke(fur, width) +
    // A little of the fur goes back over the start, or a hair of the outline would show there.
    `<path d="M${n(x - (0.7 * (toX - x)) / long)} ${n(y - (0.7 * (toY - y)) / long)}L${n(x + (0.7 * (toX - x)) / long)} ${n(y + (0.7 * (toY - y)) / long)}" stroke="${fur}" stroke-width="${width}"/>` +
    (side ? [side] : [1, -1])
      .map((one) => `<circle cx="${n(x - (one * off * (toY - y)) / long)}" cy="${n(y + (one * off * (toX - x)) / long)}" r="${n(thick / 2)}" fill="${line}"/>`)
      .join('')
  );
}
