/**
 * Looks the helper cats need that `catFace` in pets.ts does not draw. Same head, same proportions, so a
 * cat keeps its face from one screen to the next. Original artwork, as bare SVG shapes to put inside
 * another drawing.
 */

import { relativeLuminance } from './contrast';
import type { FaceCoat } from './pets';

const INK = '#2b2420';
const PALE = '#ece5d8';

/** 'asleep': eyes shut in two low curves, ears up. */
export type CatLook = 'asleep';

const n = (value: number) => Number(value.toFixed(2)).toString();

/** A line drawn on fur of this colour: dark, or pale on a black cat, where a dark line would be lost. */
export function lineOn(fur: string): string {
  return relativeLuminance(fur) < 0.12 ? PALE : INK;
}

/** A cat's face looking at us, centred on (cx, cy) with head radius r. */
export function catLookFace(cx: number, cy: number, r: number, coat: FaceCoat, look: CatLook): string {
  const p = (dx: number, dy: number) => `${n(cx + dx * r)} ${n(cy + dy * r)}`;
  const stroke = `stroke="${coat.line}" stroke-width="${n(Math.max(0.6, r * 0.12))}" stroke-linejoin="round"`;
  const fine = (on: string, width: number) =>
    `fill="none" stroke="${lineOn(on)}" stroke-width="${n(r * width)}" stroke-linecap="round"`;
  const ear = (side: 1 | -1) =>
    `<path d="M${p(side * 0.92, -0.2)} L${p(side * 0.78, -1.25)} L${p(side * 0.18, -0.82)} Z" fill="${side === 1 && coat.mark ? coat.mark : coat.fur}" ${stroke}/>` +
    `<path d="M${p(side * 0.74, -0.42)} L${p(side * 0.7, -1.0)} L${p(side * 0.36, -0.78)} Z" fill="#f2a9b0"/>`;
  const eyes: Record<CatLook, string> = {
    asleep: `<path d="M${p(-0.54, -0.02)} Q${p(-0.35, 0.2)} ${p(-0.16, -0.02)} M${p(0.16, -0.02)} Q${p(0.35, 0.2)} ${p(0.54, -0.02)}" ${fine(coat.fur, 0.11)}/>`,
  };
  const mouths: Record<CatLook, string> = {
    asleep: `<path d="M${p(-0.18, 0.42)} Q${p(-0.09, 0.52)} ${p(0, 0.4)} Q${p(0.09, 0.52)} ${p(0.18, 0.42)}" ${fine(coat.muzzle ?? coat.fur, 0.07)}/>`,
  };
  const whiskers = `<path d="M${p(-0.3, 0.3)} L${p(-1.15, 0.18)} M${p(-0.3, 0.38)} L${p(-1.1, 0.46)} M${p(0.3, 0.3)} L${p(1.15, 0.18)} M${p(0.3, 0.38)} L${p(1.1, 0.46)}" stroke="${coat.line}" stroke-width="${n(r * 0.05)}" stroke-linecap="round" opacity="0.8"/>`;
  return (
    `<g class="pet-cat-face" data-look="${look}">${ear(-1)}${ear(1)}` +
    `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r)}" ry="${n(r * 0.9)}" fill="${coat.fur}" ${stroke}/>` +
    (coat.mark ? `<path d="M${p(-0.2, -0.95)} Q${p(0, -0.6)} ${p(0.2, -0.95)} Z" fill="${coat.mark}"/>` : '') +
    (coat.muzzle
      ? `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.38)}" rx="${n(r * 0.48)}" ry="${n(r * 0.36)}" fill="${coat.muzzle}"/>`
      : '') +
    eyes[look] +
    `<path d="M${p(-0.1, 0.22)} L${p(0.1, 0.22)} L${p(0, 0.34)} Z" fill="#e88a93"/>` +
    mouths[look] +
    whiskers +
    '</g>'
  );
}
