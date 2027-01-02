/**
 * Looks the helper cats need that `catFace` in pets.ts does not draw. Same head, same proportions, so a
 * cat keeps its face from one screen to the next. Original artwork, as bare SVG shapes to put inside
 * another drawing.
 */

import { svgNumberFine as n } from '../math';
import { mixHex, relativeLuminance } from './contrast';
import { EYE_GREEN, whisker, type FaceCoat } from './pets';
import { patched, patchedFace } from './coat-marks';
import { greatEar, hairHead, longEar, sleekEar } from './hair';
import { tabbyFace } from './tabby-marks';

const INK = '#2b2420';
const PALE = '#ece5d8';

/**
 * 'asleep': eyes shut in two low curves. 'happy': eyes shut in two smiles, drawn so that they show on a
 * black cat too. 'worried': ears laid back and out to the sides, wide eyes, brows up in the middle and
 * a small frown. 'yawn': eyes shut, and the mouth wide open (`cat-yawn`). 'peek': asleep but for one eye. 'drowsy': both eyes half open.
 * 'blep': asleep with the tip of the tongue out (`cat-blep`). 'awake': eyes wide open (`cat-wide`), with pupils that can look about (`cat-pupils`).
 */
export type CatLook = 'asleep' | 'happy' | 'worried' | 'yawn' | 'peek' | 'drowsy' | 'blep' | 'awake';


/** A line drawn on fur of this colour: dark, or pale on a black cat, where a dark line would be lost. */
export function lineOn(fur: string): string {
  return relativeLuminance(fur) < 0.12 ? PALE : INK;
}

/**
 * A cat's face looking at us, centred on (cx, cy) with head radius r. With its ears back the face is
 * 1.5 r wide either side of the middle, not 1.15 r.
 */
export function catLookFace(cx: number, cy: number, r: number, coat: FaceCoat, look: CatLook): string {
  const p = (dx: number, dy: number) => `${n(cx + dx * r)} ${n(cy + dy * r)}`;
  const stroke = `stroke="${coat.line}" stroke-width="${n(Math.max(0.6, r * 0.12))}" stroke-linejoin="round"`;
  const fine = (on: string, width: number) =>
    `fill="none" stroke="${lineOn(on)}" stroke-width="${n(r * width)}" stroke-linecap="round"`;
  const earFill = (side: 1 | -1) => coat.marks?.ears?.[side === 1 ? 1 : 0] ?? (side === 1 && coat.mark ? coat.mark : coat.fur);
  /** The fur that the eyes lie on. */
  const around = coat.marks?.around ?? coat.fur;
  const ear = (side: 1 | -1) =>
    coat.great && look !== 'worried'
      ? greatEar(cx, cy, r, side, coat.fur, coat.ears ?? '#f2a9b0', coat.great.mane, coat.tabby?.stripe ?? coat.line, stroke)
      : coat.hair === 'sleek' && look !== 'worried'
      ? sleekEar(cx, cy, r, side, earFill(side), coat.ears ?? '#f2a9b0', stroke)
      : coat.hair === 'long' && look !== 'worried'
      ? longEar(cx, cy, r, side, earFill(side), coat.ears ?? '#f2a9b0', mixHex(coat.fur, '#ffffff', 0.45), stroke)
      : look === 'worried'
      ? `<path d="M${p(side * 0.98, -0.1)} L${p(side * 1.5, -0.56)} L${p(side * 0.44, -0.8)} Z" fill="${earFill(side)}" ${stroke}/>` +
        `<path d="M${p(side * 0.96, -0.32)} L${p(side * 1.28, -0.54)} L${p(side * 0.64, -0.7)} Z" fill="${coat.ears ?? '#f2a9b0'}"/>`
      : `<path d="M${p(side * 0.92, -0.2)} L${p(side * 0.78, -1.25)} L${p(side * 0.18, -0.82)} Z" fill="${earFill(side)}" ${stroke}/>` +
        `<path d="M${p(side * 0.74, -0.42)} L${p(side * 0.7, -1.0)} L${p(side * 0.36, -0.78)} Z" fill="${coat.ears ?? '#f2a9b0'}"/>`;
  const wideEye = (side: 1 | -1) =>
    `<circle cx="${n(cx + side * r * 0.36)}" cy="${n(cy - r * 0.02)}" r="${n(r * 0.22)}" fill="#fffbe8" stroke="${INK}" stroke-width="${n(r * 0.06)}"/>` +
    `<circle cx="${n(cx + side * r * 0.36)}" cy="${n(cy + r * 0.02)}" r="${n(r * 0.09)}" fill="${INK}"/>`;
  const shut = (side: 1 | -1) => `M${p(side * 0.54, -0.02)} Q${p(side * 0.35, 0.2)} ${p(side * 0.16, -0.02)}`;
  // The lower half of an eye, under a heavy lid.
  const halfEye = (side: 1 | -1) =>
    `<path d="M${p(side * 0.35 - 0.18, -0.02)} Q${p(side * 0.35 - 0.16, 0.2)} ${p(side * 0.35, 0.2)} Q${p(side * 0.35 + 0.16, 0.2)} ${p(side * 0.35 + 0.18, -0.02)} Z" fill="${coat.eyes ?? EYE_GREEN}"/>` +
    `<path d="M${p(side * 0.35 - 0.06, 0)} L${p(side * 0.35, 0.17)} L${p(side * 0.35 + 0.06, 0)} Z" fill="${INK}"/>` +
    `<path d="M${p(side * 0.35 - 0.22, 0)} L${p(side * 0.35 + 0.22, 0)}" ${fine(around, 0.1)}/>`;
  const openEye = (side: 1 | -1) =>
    `<ellipse cx="${n(cx + side * r * 0.36)}" cy="${n(cy - r * 0.04)}" rx="${n(r * 0.23)}" ry="${n(r * 0.26)}" fill="${coat.eyes ?? EYE_GREEN}" stroke="${lineOn(around)}" stroke-width="${n(r * 0.07)}"/>`;
  const pupil = (side: 1 | -1) =>
    `<ellipse cx="${n(cx + side * r * 0.36)}" cy="${n(cy - r * 0.04)}" rx="${n(r * 0.11)}" ry="${n(r * 0.18)}" fill="${INK}"/>` +
    `<circle cx="${n(cx + side * r * 0.36 + r * 0.04)}" cy="${n(cy - r * 0.13)}" r="${n(r * 0.04)}" fill="#fff"/>`;
  const asleep = `<path d="${shut(-1)} ${shut(1)}" ${fine(around, 0.11)}/>`;
  const eyes: Record<CatLook, string> = {
    asleep,
    blep: asleep,
    awake: `<g class="cat-wide">${openEye(-1)}${openEye(1)}<g class="cat-pupils">${pupil(-1)}${pupil(1)}</g></g>`,
    yawn: `<path d="M${p(-0.56, 0.02)} L${p(-0.18, -0.06)} M${p(0.18, -0.06)} L${p(0.56, 0.02)}" ${fine(around, 0.11)}/>`,
    peek: `<path d="${shut(-1)}" ${fine(around, 0.11)}/>${halfEye(1)}`,
    drowsy: halfEye(-1) + halfEye(1),
    happy: `<path d="M${p(-0.54, 0.02)} Q${p(-0.35, -0.24)} ${p(-0.16, 0.02)} M${p(0.16, 0.02)} Q${p(0.35, -0.24)} ${p(0.54, 0.02)}" ${fine(around, 0.12)}/>`,
    worried:
      wideEye(-1) +
      wideEye(1) +
      `<path d="M${p(-0.62, -0.36)} L${p(-0.2, -0.5)} M${p(0.2, -0.5)} L${p(0.62, -0.36)}" ${fine(around, 0.09)}/>`,
  };
  const smile = `M${p(-0.18, 0.42)} Q${p(-0.09, 0.52)} ${p(0, 0.4)} Q${p(0.09, 0.52)} ${p(0.18, 0.42)}`;
  const calm = `<path d="${smile}" ${fine(coat.muzzle ?? coat.fur, 0.07)}/>`;
  const mouths: Record<CatLook, string> = {
    asleep: calm,
    peek: calm,
    drowsy: calm,
    awake: calm,
    // Under the line of the mouth, so that it comes out of it.
    blep:
      `<path class="cat-blep" d="M${p(-0.11, 0.43)} C${p(-0.15, 0.76)} ${p(0.15, 0.76)} ${p(0.11, 0.43)} Z" fill="#ef8f9b" stroke="#a84f5b" stroke-width="${n(r * 0.05)}"/>` + calm,
    yawn:
      `<g class="cat-yawn"><path d="M${p(-0.28, 0.4)} Q${p(0, 0.3)} ${p(0.28, 0.4)} Q${p(0.34, 0.92)} ${p(0, 0.94)} Q${p(-0.34, 0.92)} ${p(-0.28, 0.4)} Z" fill="#7a2320" stroke="${coat.line}" stroke-width="${n(r * 0.06)}"/>` +
      `<path d="M${p(-0.17, 0.84)} Q${p(0, 0.56)} ${p(0.17, 0.84)} Q${p(0, 0.94)} ${p(-0.17, 0.84)} Z" fill="#ef8f9b"/>` +
      `<path d="M${p(-0.2, 0.38)} L${p(-0.15, 0.52)} L${p(-0.1, 0.36)} Z M${p(0.1, 0.36)} L${p(0.15, 0.52)} L${p(0.2, 0.38)} Z" fill="#fffdf5"/></g>`,
    happy: `<path d="${smile}" ${fine(coat.muzzle ?? coat.fur, 0.08)}/>`,
    worried: `<path d="M${p(-0.16, 0.54)} Q${p(0, 0.42)} ${p(0.16, 0.54)}" ${fine(coat.muzzle ?? coat.fur, 0.08)}/>`,
  };
  const whiskers = `<path d="M${p(-0.3, 0.3)} L${p(-1.15, 0.18)} M${p(-0.3, 0.38)} L${p(-1.1, 0.46)} M${p(0.3, 0.3)} L${p(1.15, 0.18)} M${p(0.3, 0.38)} L${p(1.1, 0.46)}" stroke="${whisker(coat)}" stroke-width="${n(r * 0.05)}" stroke-linecap="round" opacity="0.8"/>`;
  return (
    `<g class="pet-cat-face" data-look="${look}">${ear(-1)}${ear(1)}` +
    (coat.hair
      ? `<path d="${hairHead(coat.hair, cx, cy, r)}" fill="${coat.fur}" ${stroke}/>` + patched(hairHead(coat.hair, cx, cy, r), coat.marks?.face, stroke, `translate(${n(cx)} ${n(cy)}) scale(${n(r)})`)
      : `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r)}" ry="${n(r * 0.9)}" fill="${coat.fur}" ${stroke}/>` +
        patchedFace(cx, cy, r, coat.marks?.face, stroke)) +
    (coat.mark ? `<path d="M${p(-0.2, -0.95)} Q${p(0, -0.6)} ${p(0.2, -0.95)} Z" fill="${coat.mark}"/>` : '') +
    (coat.tabby
      ? tabbyFace(cx, cy, r, coat.tabby)
      : coat.muzzle
      ? `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.38)}" rx="${n(r * 0.48)}" ry="${n(r * 0.36)}" fill="${coat.muzzle}"/>`
      : '') +
    eyes[look] +
    `<path d="M${p(-0.1, 0.22)} L${p(0.1, 0.22)} L${p(0, 0.34)} Z" fill="${coat.nose ?? '#e88a93'}"${coat.nose ? ` stroke="${coat.line}" stroke-width="${n(r * 0.035)}" stroke-linejoin="round"` : ''}/>` +
    mouths[look] +
    whiskers +
    '</g>'
  );
}
