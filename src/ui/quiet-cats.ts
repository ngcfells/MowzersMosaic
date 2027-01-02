/**
 * Cats for the quiet screens: one curled up asleep beside "No finished mosaics yet", one sitting and
 * waiting beside "No scores yet", and a trail of paw prints while a board is being built. They are
 * decoration only: every drawing is hidden from screen readers, and the words beside it stay the message.
 * With motion reduced they are still pictures (the styles see to that). Original artwork, as SVG strings.
 */

import { catLookFace, type CatLook } from './cat-looks';
import { CAT_FACES, CREW_BADGES, catArm, catCoat, catSitSvg, type FaceCoat } from './pets';
import { patched, tailTip } from './coat-marks';
import { svgNumberFine as n } from '../math';
import { GREAT_NAP_RINGS, NAP_TAIL_TIP, frameOf, SIT_TAIL_LONG, napTailLong } from './hair';
import { STREAK, broken, tabbyCollar, tabbyTail, tailOnBody } from './tabby-marks';

/** How many drawings of its tail a cat that stirs has: the first lies still, in the last the tip is up. */
export const NAP_TAILS = 7;

/** The sitting cat's tail in pets.ts: both of its strokes get a class here, so the tip can swish. */
const SIT_TAIL = 'd="M38 60 C50 60 50 46 44 42"';

/** A "z" drawn in the corner of a box `size` wide, its top left at (x, y). */
const zed = (x: number, y: number, size: number, width: number) =>
  `<path class="cat-z" d="M${x} ${y} h${size} l${-size} ${size} h${size}" stroke-width="${width}"/>`;

/** The body of the sleeping cat as it was first drawn is too large for the cat that stands and sits in pets.ts: this makes it slimmer. */
const slim = (path: string): string =>
  path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `${n(13 + (Number(x) - 13) * 0.82)} ${n(53 + (Number(y) - 53) * 0.86)}`);

/** The body of the cat that lies, asleep or with its ribbon. Its lower left corner is round, for when a paw lifts and shows it (owner, 2026-12-29). */
export const NAP_BODY = `M27 53 C21.6 53 19.1 50.6 18.7 45.6 C18.3 34.1 24.4 21.8 40.1 20.8 ${slim('C73 13 95 27 93 44.5 C93 50 89.5 53 84 53')} Z`;
/** The white of the tabby's chest on that body. */
export const NAP_BIB = 'M42 27 C50 31 52 44 48 52 L27 52 Z';
/** Mowzer has all of his chest white, over to the side he looks to, which shows when his head goes up. */
const WIDE_BIB = 'M42 27 C50 31 52 44 48 52 L27 52 C22.4 52 20 50 19.7 45.6 C19.5 41 20.4 37 22 34 Z';
/** The dark streak down Mowzer's back, as he has it when he stands (owner, 2026-12-29): along the upper edge of the body, and thinner toward the tail. */
export const napBack = ({ tabby }: FaceCoat): string =>
  tabby?.own ? `<path d="M28.5 24.4 C31.6 22.2 35.4 21.1 40.1 20.8 ${slim('C73 13 95 27 93 44.5 C89.6 32.4 74 19.4 46 20.8')} C36 25.6 32 25.6 28.5 24.4 Z" fill="${tabby.stripe}" ${STREAK}/>` : '';
export const napBib = (coat: FaceCoat): string => (coat.legs ? WIDE_BIB : NAP_BIB);

/**
 * All of it then has the measure of that cat, head for head, and lies in the middle of the box. The front of the body stays behind
 * the head: no shoulder shows beside the face (owner, 2026-12-28).
 */
const LIE = 'translate(13 7.8) scale(0.87)';

/**
 * A cat curled up fast asleep, head on its paws and tail wrapped round to the front: 100 x 60, lying on
 * the bottom edge. The `cat-breath` group is its back, which rises and falls; the `cat-z` letters drift
 * off one after the other. The letters take the colour of the words around them.
 *
 * With `looks`, for a cat that stirs (pause-cat.ts): one `nap-look` for each, all in the `nap-head` group, the paws as
 * `nap-paw`, its tail in `NAP_TAILS` drawings (`nap-tail`), one shown at a time, and a foreleg stretched out to the left as `nap-arm`, in place of the first paw. The styles hide all but the cat asleep.
 */
export function catAsleepSvg(paint: number | FaceCoat, looks?: readonly CatLook[]): string {
  const coat = catCoat(paint);
  const { tabby } = coat;
  const line = `stroke="${coat.line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const foot = coat.muzzle ?? coat.fur;
  const paw = (x: number, y: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="3.4" fill="${foot}" stroke="${coat.line}" stroke-width="1.5"/>` +
    `<path d="M${x - 1.6} ${y - 0.4} v2.4 M${x + 1.6} ${y - 0.4} v2.4" fill="none" stroke="${coat.line}" stroke-width="0.8" stroke-linecap="round"/>`;
  /** The tail, its tip raised by `up`, from 0, on the ground, to 1. */
  const tailAt = (up: number) => {
    const to = (still: number, raised: number) => n(still + (raised - still) * up);
    return slim(`M90 44 C97 56 78 56.4 62 54.4 C${to(56, 54)} ${to(53.6, 53.4)} ${to(51, 47)} ${to(53.6, 48)} ${to(47, 54)} ${to(55, 40)}`);
  };
  const tail = (up: number) => (coat.hair === 'long' ? napPlume(coat, up) : thin(tailAt(up)));
  const thin = (path: string) =>
    tailOnBody(path, coat.hair === 'sleek' ? 5 : 7, coat.hair === 'sleek' ? 2.8 : 4.6, coat.line, coat.marks?.tail ?? coat.fur) +
    tailTip(path, coat.hair === 'sleek' ? 2.8 : 4.6, coat.marks?.tip) +
    (tabby ? tabbyTail(path, 4.6, tabby) : '');
  return (
    `<svg ${frameOf(coat, 100, 60, 59)} aria-hidden="true" focusable="false">` +
    `<g transform="${LIE}">` +
    '<g class="cat-breath">' +
    `<path d="${NAP_BODY}" fill="${coat.fur}" ${line}/>` +
    patched(NAP_BODY, coat.marks?.lie, line) +
    napBack(coat) +
    (coat.mark
      ? `<path d="${slim('M48 16.6 C47 22 48 26.6 50 31 M59.6 16.6 C59 22 60 26.6 62 31 M70.6 19 C70.6 24 71.6 27.6 73.6 31.6 M80.6 24.6 C81 28 82 30.6 84 33.4')}" fill="none" stroke="${coat.mark}" stroke-width="3.2" stroke-linecap="round"/>`
      : '') +
    (tabby
      ? `<path d="${slim('M42 17.4 Q38 21 38 25 M49 16.4 Q45.6 23 48 31 M56 16.4 Q53 24 55.6 34 M63 17.4 Q60.4 26 63 37 M70 19.6 Q68 27 69.6 36.4 M76.6 22.8 Q75 29 77 36 M82.6 27 Q81.6 31 83.6 37 M88 33 Q87 37 88.4 41 M55 40 Q56 44 55.6 48 M62 42 Q63 45 62 49 M74 44 Q78 42.6 82 44 M72.6 48.6 Q77 47 82 48.4')}" fill="none" stroke="${tabby.stripe}" stroke-width="2.2" stroke-linecap="round"${broken(tabby)}/>` +
        `<path d="${napBib(coat)}" fill="${tabby.white}"/>`
      : '') +
    `<path d="${slim('M67 53 C67 43.6 74 38.6 83 40')}" fill="none" stroke="${coat.line}" stroke-width="1.6" stroke-linecap="round"/>` +
    '</g>' +
    (looks
      ? Array.from({ length: NAP_TAILS }, (_, step) => `<g class="nap-tail"${step ? ' opacity="0"' : ''}>${tail(step / (NAP_TAILS - 1))}</g>`).join('')
      : tail(0)) +
    (tabby ? tabbyCollar('M45 40 C44.4 46 40.6 50 35 51.4', 44, 47, coat.line, tabby) : '') +
    (looks
      ? `<g class="nap-arm"><g transform="translate(28 47.5) scale(1.35)">${catArm(coat, [0, 0], [-14.5, 2.5], { elbow: [-8, 3.2] })}</g></g>` +
        `<g class="nap-head">${looks.map((look) => `<g class="nap-look" data-look="${look}">${catLookFace(30, 38.5, 14, coat, look)}</g>`).join('')}</g>` +
        `<g class="nap-paw">${paw(22.5, 52.6)}</g><g class="nap-paw">${paw(36.5, 53)}</g>`
      : catLookFace(30, 38.5, 14, coat, 'asleep') + paw(22.5, 52.6) + paw(36.5, 53)) +
    '<g class="cat-zzz" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
    zed(32, 11, 4.6, 1.6) +
    zed(21.6, 5.4, 6, 1.9) +
    zed(8.6, 1.6, 7.6, 2.2) +
    '</g></g></svg>'
  );
}

/** The tail of a cat with long fur that lies, its tip raised by `up` (0 to 1). */
export function napPlume(coat: FaceCoat, up = 0): string {
  const shape = slim(napTailLong(up));
  const line = `stroke="${coat.line}" stroke-width="2" stroke-linejoin="round"`;
  return `<path d="${shape}" fill="${coat.marks?.tail ?? coat.fur}" ${line}/>${coat.great && coat.tabby ? patched(shape, [[coat.tabby.stripe, slim(GREAT_NAP_RINGS)]], line) : ''}${coat.marks?.tip ? patched(shape, [[coat.marks.tip, slim(NAP_TAIL_TIP)]], line) : ''}`;
}

/** The sitting cat of pets.ts, calm, with its tail marked (`quiet-tail`) so that the tip can swish. 50 x 64. */
export function catWaitingSvg(paint: number): string {
  return catSitSvg(paint)
    .replaceAll(`<path ${SIT_TAIL}`, `<path class="quiet-tail" ${SIT_TAIL}`)
    .replace(`<g><path d="${SIT_TAIL_LONG}"`, `<g class="quiet-tail"><path d="${SIT_TAIL_LONG}"`);
}

/** Where each print of the trail falls, and how it is turned: left foot, right foot, walking to the right. */
const PAW_STEPS = [
  [14, 30, -16],
  [44, 14, 10],
  [76, 30, -10],
  [106, 14, 16],
] as const;

/**
 * Four paw prints walking off to the right, in place of a spinner: 120 x 44. Each `paw-step` lights up a
 * moment after the one before (its `--step` says which it is), and they take the colour of their box.
 */
export function pawStepsSvg(): string {
  return (
    '<svg viewBox="0 0 120 44" aria-hidden="true" focusable="false">' +
    PAW_STEPS.map(
      ([x, y, turn], step) =>
        `<g class="paw-step" style="--step:${step}" transform="translate(${x} ${y}) rotate(${90 + turn}) scale(0.15)" fill="currentColor">${CREW_BADGES.cat.paw}</g>`,
    ).join('') +
    '</svg>'
  );
}

/** The cats a quiet screen can show, by the name its slot asks for with `data-quiet-cat`. */
export const QUIET_CATS = {
  asleep: catAsleepSvg,
  waiting: catWaitingSvg,
} as const;

export type QuietCat = keyof typeof QUIET_CATS;

export const isQuietCat = (name: string | undefined): name is QuietCat =>
  name !== undefined && Object.hasOwn(QUIET_CATS, name);

/** Any one of the cats' coats. */
export function pickQuietCoat(random: () => number = Math.random): number {
  return Math.min(CAT_FACES.length - 1, Math.floor(random() * CAT_FACES.length));
}

/** Draws a cat in every `data-quiet-cat` slot under `root`: a different coat each time the screen opens. */
export function fillQuietCats(root: ParentNode, random: () => number = Math.random): void {
  for (const slot of root.querySelectorAll<HTMLElement>('[data-quiet-cat]')) {
    const name = slot.dataset.quietCat;
    if (isQuietCat(name)) slot.innerHTML = QUIET_CATS[name](pickQuietCoat(random));
  }
}
