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
  collar: string;
  tag: string;
}

/** On the head, centred on (cx, cy) with radius r: over its fur, and under the eyes, nose and mouth. */
export function tabbyFace(cx: number, cy: number, r: number, marks: TabbyMarks): string {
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
  return (
    `<path ${stroke} stroke-dasharray="5 7.5" stroke-dashoffset="-9"/>` +
    `<path ${stroke} stroke-dasharray="17 200" stroke-dashoffset="-83" stroke-linecap="round"/>`
  );
}

/** The collar along `path`, under the chin, with its tag at (x, y). */
export function tabbyCollar(path: string, x: number, y: number, line: string, marks: TabbyMarks): string {
  return (
    `<path d="${path}" fill="none" stroke="${line}" stroke-width="4.4" stroke-linecap="round"/>` +
    `<path d="${path}" fill="none" stroke="${marks.collar}" stroke-width="3" stroke-linecap="round"/>` +
    `<circle cx="${x}" cy="${y}" r="1.7" fill="${marks.tag}" stroke="${line}" stroke-width="0.8"/>`
  );
}
