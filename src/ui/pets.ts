/**
 * The cats, dogs and mice that crew and visit the scenes. Original artwork, drawn as SVG
 * strings. The face helpers return bare SVG elements, to be put inside another drawing
 * (the pilot of a plane, the driver of a tank); the others return a whole <svg>.
 */

import { svgNumberFine as n } from '../math';
import { STREAK, broken, tabbyCollar, tabbyFace, tabbyTail, type TabbyMarks, tailRoot } from './tabby-marks';
import { lineOn } from './cat-looks';
import { patched, patchedFace, tailTip, type CoatMarks } from './coat-marks';
import {
  GREAT_BIB, GREAT_MANE, GREAT_MANE_EDGE, GREAT_SIDE_BIB, GREAT_SIDE_EDGE, GREAT_SIDE_LEG, GREAT_SIDE_MANE, GREAT_SIDE_RINGS, GREAT_SIT, GREAT_SIT_LEGS, GREAT_SIT_RINGS, frameOf, greatEar,
  SIDE_BREECH, SIDE_BREECH_FILL, SIDE_CHEST, SIDE_LONG, SIDE_RUFF, SIDE_RUFF_EDGE, SIDE_TAIL_LONG, SIDE_TAIL_TIP, SIT_LONG, SIT_RUFF, SIT_RUFF_EDGE, SIT_TAIL_LONG, SIT_TAIL_TIP,
  SLEEK_SIDE, SLEEK_SIDE_TAIL, SLEEK_SIT, hairHead, longEar, sleekEar, type Hair,
} from './hair';
import { LATER_COATS, MORE_COATS } from './more-coats';
import { contrastRatio, mixHex } from './contrast';

const INK = '#2b2420';

export interface FaceCoat {
  fur: string;
  line: string;
  /** Muzzle and chin; the fur when not given. */
  muzzle?: string;
  /** A second colour: a cat's ear and brow patch, a dog's ears. */
  mark?: string;
  /** A brown tabby's stripes, white and collar, in place of `mark`. */
  tabby?: TabbyMarks;
  /** Eyes, nose and the inside of the ears, where they are not those of the other cats. */
  eyes?: string;
  nose?: string;
  ears?: string;
  /** The front legs, where they are not of the fur's color down to the paw. */
  legs?: string;
  /** Patches, points or spots (coat-marks.ts). */
  marks?: CoatMarks;
  /** Very short or long fur (hair.ts), where it is not that of the average cat. */
  hair?: Hair;
  /** The ruff of long fur, where it is not of the muzzle's color or the fur's. */
  ruff?: string;
  /** The Maine Coon: long-haired and larger, with a full mane of this color, tufted ears, a ringed plume and one white paw. */
  great?: { mane: string };
  /** Which ribbon is its own in the pause, for the cats of more-coats.ts. */
  ribbon?: number;
}

/** The eyes of a cat that has no others of its own. */
export const EYE_GREEN = '#c9d64a';
/** A coat as its front legs have it. */
export const legCoat = (coat: FaceCoat): FaceCoat => (coat.legs ? { ...coat, fur: coat.legs } : coat);

/** Ginger, grey, black, tuxedo, cream, calico, siamese, Mowzer, and a brown tabby with white. The days of the calendar name these nine by number. */
const FIRST_COATS: readonly FaceCoat[] = [
  { fur: '#e8964a', line: '#6b3a16', mark: '#c0661f' },
  { fur: '#b1b0ab', line: '#383735', mark: '#6c6b66' },
  { fur: '#2e2c2a', line: '#0c0c0b', muzzle: '#3a3836' },
  { fur: '#262524', line: '#0e0e0d', muzzle: '#f8f6f1' },
  { fur: '#f6e3cf', line: '#5d4231', mark: '#dba97c' },
  MORE_COATS.calico,
  MORE_COATS['seal point'],
  {
    // From the photos of him (owner, 2026-12-29). The brown tabby he was before is in docs/cats/brown-tabby.
    fur: '#8f7a63',
    line: '#2d241c',
    muzzle: '#fbf8f2',
    eyes: '#a9cb82',
    nose: '#d0705f',
    ears: '#dba894',
    legs: '#fbf8f2',
    tabby: { stripe: '#382e27', white: '#fbf8f2', bridge: '#a87d54', collar: '#2f55c4', tag: '#d5d8dc', own: { pale: '#c9b08c' } },
  },
  // Mowzer as he was drawn before, without the collar: a cat of its own (owner, 2026-12-29).
  { fur: '#9b866d', line: '#33291f', muzzle: '#fbf8f2', tabby: { stripe: '#41372f', white: '#fbf8f2', bridge: '#e6bd9c' } },
];

/**
 * The cats as scenes take them, by number: one of these at random, and often those that come after it. So this is also how often each kind is seen
 * (owner, 2027-01-01): of forty places the very short-haired have three (under 10%), the long-haired seven (under 20%), the Maine Coon one
 * and Mowzer one. Those two are half the way round from each other, and a scene that takes cats in a row has neither twice.
 * In an animation the Maine Coon does not go by its place, or a crowd would nearly always have it: see `castAnimation`.
 * The first nine keep their places; five of them come a second time, as a number among the later ones.
 */
export const CAT_FACES: readonly FaceCoat[] = [...FIRST_COATS, ...LATER_COATS.map((coat) => (typeof coat === 'number' ? FIRST_COATS[coat]! : coat))];

/**
 * Mowzer's place in CAT_FACES: a brown tabby (owner, 2026-12-29), the cat of the game's name, and the first cat a player
 * meets (first-cat.ts). The blue collar with the tag is his alone, and no other of the large cats has a collar of any kind.
 */
export const MOWZER = 7;
/** The place of the Maine Coon. */
export const MAINE_COON = CAT_FACES.findIndex((coat) => coat.great);

/** How often the Maine Coon is in an animation, however many cats that has (owner, 2027-01-01: "in any animation is only 5%"). */
export const GREAT_CHANCE = 0.05;
/** Who has the Maine Coon's place in an animation: a seal point, whose own place is far from it. */
const STAND_IN = 6;
/** The scenes of the calendar name these by number, so none of them becomes another cat. */
const NAMED = FIRST_COATS.length;
/** Outside an animation it has its own place; in one it is away, or about to come, or has the place of one of the others. */
let great: 'own place' | 'away' | 'coming' | number = 'own place';

/** An animation begins: one roll says whether the Maine Coon is in it. It then takes the place of the first cat that no scene names, and of no second one. */
export function castAnimation(roll: number): void {
  // Tests can set window.mowzerGreat to the chance they want (0 or 1).
  const chance = (globalThis as { mowzerGreat?: number }).mowzerGreat ?? GREAT_CHANCE;
  great = roll < chance ? 'coming' : 'away';
}

/** For a scene that shows one cat twice at once, such as a player and its piece: the Maine Coon is not in it. */
export function withoutGreat(): void {
  if (great !== 'own place') great = 'away';
}

/** The animation is over: the cats beside the board and in the pause take turns, the Maine Coon among them. */
export function endCast(): void {
  great = 'own place';
}

/** Whether a crowd may have the cat of that place once only. */
export const onlyOne = (place: number): boolean => place === MOWZER || place === MAINE_COON || place === great;

function coatAt(place: number): FaceCoat {
  if (great === 'own place') return CAT_FACES[place]!;
  if (great === 'coming' && place >= NAMED) great = place;
  if (place === great) return CAT_FACES[MAINE_COON]!;
  return CAT_FACES[place === MAINE_COON ? STAND_IN : place]!;
}

/** The place of a coat of more-coats.ts. */
export const coatNamed = (name: keyof typeof MORE_COATS): number => CAT_FACES.indexOf(MORE_COATS[name]);

/** So many cats, no two alike, as often as their places in `CAT_FACES` say; `without` are not among them. */
export function castOf(count: number, random: () => number, without: readonly number[] = []): number[] {
  const left = [...CAT_FACES.keys()].filter((paint) => (great === 'own place' || paint !== MAINE_COON) && !without.some((other) => CAT_FACES[other] === CAT_FACES[paint]));
  const cast: number[] = [];
  while (cast.length < count && left.length > 0) {
    const paint = left.splice(Math.min(left.length - 1, Math.floor(random() * left.length)), 1)[0]!;
    if (!cast.some((other) => CAT_FACES[other] === CAT_FACES[paint])) cast.push(paint);
  }
  return cast;
}

/** Where a row of `count` cats starts that come after each other in `CAT_FACES`, for a scene that has Mowzer in a part of his own: he is not in the row. */
export const besideMowzer = (count: number, random: () => number): number => MOWZER + 1 + Math.floor(random() * Math.max(1, CAT_FACES.length - count));

/**
 * The cat that is `behind` places after the first of a long row. A crowd may be longer than `CAT_FACES`, and then the coats
 * come again, but not the two of whom there is only one: Mowzer and the Maine Coon.
 */
export const inLongRow = (first: number, behind: number): number => {
  const place = (first + behind) % CAT_FACES.length;
  return behind >= CAT_FACES.length && onlyOne(place) ? place + 1 : place;
};

/** Who leads when one cat after another goes by: Mowzer is the first, and the others are all different. */
export const leadOf = (paint: number, turn: number): number => (turn === 0 ? MOWZER : MOWZER + 1 + ((paint + turn) % (CAT_FACES.length - 1)));

let onlyCat: number | null = null;

/** While the tutorial is open every cat is this one, also in the win animations there (owner, 2026-12-28). `null`: all of them again. */
export function allowOnlyCat(paint: number | null): void {
  onlyCat = paint;
}

/** Dogs: brown, black-and-tan, golden, spotted white, grey. */
export const DOG_FACES: readonly FaceCoat[] = [
  { fur: '#9c6a3f', line: '#3e2814', muzzle: '#d9b48a', mark: '#5e3a1c' },
  { fur: '#2f2a26', line: '#0e0c0b', muzzle: '#b7773e', mark: '#1b1816' },
  { fur: '#e0b263', line: '#6b4a1a', muzzle: '#f3dcae', mark: '#b98536' },
  { fur: '#f4efe6', line: '#5d544a', muzzle: '#fbf8f2', mark: '#3c3530' },
  { fur: '#8f939a', line: '#34373b', muzzle: '#c9ccd1', mark: '#5c6066' },
];

/** The coat of that number, or the coat itself. */
export function catCoat(paint: number | FaceCoat): FaceCoat {
  // The cats of the pause give way to that one cat as well.
  if (onlyCat !== null && (typeof paint === 'number' || paint.ribbon !== undefined)) return CAT_FACES[onlyCat]!;
  if (typeof paint !== 'number') return paint;
  return coatAt(((paint % CAT_FACES.length) + CAT_FACES.length) % CAT_FACES.length);
}

export function dogCoat(paint: number): FaceCoat {
  return DOG_FACES[((paint % DOG_FACES.length) + DOG_FACES.length) % DOG_FACES.length]!;
}

/** The pink of a nose, and two more for fur on which that is lost: a deeper one, and a paler one. */
const NOSES = ['#e88a93', '#b5404e', '#f8bcc1'] as const;

/** A cat's nose, pink as long as that shows on the fur behind it (TAF, 2027-01-02: on the ginger cats it could not be seen). */
export function noseOf(coat: FaceCoat): string {
  if (coat.nose) return coat.nose;
  const behind = coat.tabby?.bridge ?? coat.muzzle ?? coat.marks?.around ?? coat.fur;
  const shows = (nose: string) => contrastRatio(nose, behind);
  return shows(NOSES[0]) >= 1.6 ? NOSES[0] : NOSES.reduce((best, nose) => (shows(nose) > shows(best) ? nose : best));
}

/** Whiskers have the color of the outline, and are pale on a black cat. */
export const whisker = (coat: FaceCoat): string => (lineOn(coat.fur) === lineOn('#000000') ? lineOn(coat.fur) : coat.line);

/**
 * A cat's face looking at us, centred on (cx, cy) with head radius r: pointed ears, eyes,
 * a pink nose and whiskers. Closed eyes, mouth and whiskers are pale on dark fur (`lineOn`), or a black cat has no face
 * (owner, 2026-12-24); the mouth goes by the muzzle, so the tuxedo's stays dark on its white one. `mood` 'scared' gives wide eyes and an open mouth, 'happy'
 * closed, smiling eyes. `ears` 'flat' lays the ears out sideways and back, as a cat does at a
 * noise it does not like.
 */
export function catFace(
  cx: number,
  cy: number,
  r: number,
  coat: FaceCoat,
  mood: 'calm' | 'scared' | 'happy' = 'calm',
  ears: 'up' | 'flat' = 'up',
): string {
  const p = (dx: number, dy: number) => `${n(cx + dx * r)} ${n(cy + dy * r)}`;
  const stroke = `stroke="${coat.line}" stroke-width="${n(Math.max(0.6, r * 0.12))}" stroke-linejoin="round"`;
  const ear = (side: 1 | -1) =>
    coat.great && ears === 'up'
      ? greatEar(cx, cy, r, side, coat.fur, coat.ears ?? '#f2a9b0', coat.great.mane, coat.tabby?.stripe ?? coat.line, stroke)
      : coat.hair === 'sleek' && ears === 'up'
      ? sleekEar(cx, cy, r, side, coat.marks?.ears?.[side === 1 ? 1 : 0] ?? coat.fur, coat.ears ?? '#f2a9b0', stroke)
      : coat.hair === 'long' && ears === 'up'
      ? longEar(cx, cy, r, side, coat.marks?.ears?.[side === 1 ? 1 : 0] ?? (side === 1 && coat.mark ? coat.mark : coat.fur), coat.ears ?? '#f2a9b0', mixHex(coat.fur, '#ffffff', 0.45), stroke)
      : ears === 'flat'
      ? `<path d="M${p(side * 0.98, -0.05)} L${p(side * 1.5, -0.52)} L${p(side * 0.3, -0.84)} Z" fill="${coat.marks?.ears?.[side === 1 ? 1 : 0] ?? (side === 1 && coat.mark ? coat.mark : coat.fur)}" ${stroke}/>` +
        `<path d="M${p(side * 0.9, -0.3)} L${p(side * 1.26, -0.5)} L${p(side * 0.52, -0.76)} Z" fill="${coat.ears ?? '#f2a9b0'}"/>`
      : `<path d="M${p(side * 0.92, -0.2)} L${p(side * 0.78, -1.25)} L${p(side * 0.18, -0.82)} Z" fill="${coat.marks?.ears?.[side === 1 ? 1 : 0] ?? (side === 1 && coat.mark ? coat.mark : coat.fur)}" ${stroke}/>` +
        `<path d="M${p(side * 0.74, -0.42)} L${p(side * 0.7, -1.0)} L${p(side * 0.36, -0.78)} Z" fill="${coat.ears ?? '#f2a9b0'}"/>`;
  const eyeY = -0.05;
  const eyes =
    mood === 'happy'
      ? `<path d="M${p(-0.52, eyeY + 0.05)} Q${p(-0.34, eyeY - 0.18)} ${p(-0.16, eyeY + 0.05)} M${p(0.16, eyeY + 0.05)} Q${p(0.34, eyeY - 0.18)} ${p(0.52, eyeY + 0.05)}" fill="none" stroke="${lineOn(coat.marks?.around ?? coat.fur)}" stroke-width="${n(r * 0.11)}" stroke-linecap="round"/>`
      : mood === 'scared'
        ? `<circle cx="${n(cx - r * 0.36)}" cy="${n(cy + r * eyeY)}" r="${n(r * 0.24)}" fill="#fffbe8" stroke="${INK}" stroke-width="${n(r * 0.06)}"/>` +
          `<circle cx="${n(cx + r * 0.36)}" cy="${n(cy + r * eyeY)}" r="${n(r * 0.24)}" fill="#fffbe8" stroke="${INK}" stroke-width="${n(r * 0.06)}"/>` +
          `<circle cx="${n(cx - r * 0.36)}" cy="${n(cy + r * eyeY)}" r="${n(r * 0.08)}" fill="${INK}"/>` +
          `<circle cx="${n(cx + r * 0.36)}" cy="${n(cy + r * eyeY)}" r="${n(r * 0.08)}" fill="${INK}"/>`
        : `<ellipse cx="${n(cx - r * 0.34)}" cy="${n(cy + r * eyeY)}" rx="${n(r * 0.15)}" ry="${n(r * 0.2)}" fill="${coat.eyes ?? EYE_GREEN}"/>` +
          `<ellipse cx="${n(cx + r * 0.34)}" cy="${n(cy + r * eyeY)}" rx="${n(r * 0.15)}" ry="${n(r * 0.2)}" fill="${coat.eyes ?? EYE_GREEN}"/>` +
          `<ellipse cx="${n(cx - r * 0.34)}" cy="${n(cy + r * eyeY)}" rx="${n(r * 0.06)}" ry="${n(r * 0.17)}" fill="${INK}"/>` +
          `<ellipse cx="${n(cx + r * 0.34)}" cy="${n(cy + r * eyeY)}" rx="${n(r * 0.06)}" ry="${n(r * 0.17)}" fill="${INK}"/>`;
  const mouth =
    mood === 'scared'
      ? `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.52)}" rx="${n(r * 0.14)}" ry="${n(r * 0.17)}" fill="#7a2320"/>`
      : `<path d="M${p(-0.18, 0.42)} Q${p(-0.09, 0.52)} ${p(0, 0.4)} Q${p(0.09, 0.52)} ${p(0.18, 0.42)}" fill="none" stroke="${lineOn(coat.muzzle ?? coat.fur)}" stroke-width="${n(r * 0.07)}" stroke-linecap="round"/>`;
  const whiskers = `<path d="M${p(-0.3, 0.3)} L${p(-1.15, 0.18)} M${p(-0.3, 0.38)} L${p(-1.1, 0.46)} M${p(0.3, 0.3)} L${p(1.15, 0.18)} M${p(0.3, 0.38)} L${p(1.1, 0.46)}" stroke="${whisker(coat)}" stroke-width="${n(r * 0.05)}" stroke-linecap="round" opacity="0.8"/>`;
  const muzzle = coat.tabby
    ? tabbyFace(cx, cy, r, coat.tabby)
    : coat.muzzle
    ? `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.38)}" rx="${n(r * 0.48)}" ry="${n(r * 0.36)}" fill="${coat.muzzle}"/>`
    : '';
  const patch = coat.mark
    ? `<path d="M${p(-0.2, -0.95)} Q${p(0, -0.6)} ${p(0.2, -0.95)} Z" fill="${coat.mark}"/>`
    : '';
  return (
    `<g class="pet-cat-face">${ear(-1)}${ear(1)}` +
    (coat.hair
      ? `<path d="${hairHead(coat.hair, cx, cy, r)}" fill="${coat.fur}" ${stroke}/>` + patched(hairHead(coat.hair, cx, cy, r), coat.marks?.face, stroke, `translate(${n(cx)} ${n(cy)}) scale(${n(r)})`)
      : `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r)}" ry="${n(r * 0.9)}" fill="${coat.fur}" ${stroke}/>` +
        patchedFace(cx, cy, r, coat.marks?.face, stroke)) +
    patch +
    muzzle +
    eyes +
    `<path d="M${p(-0.1, 0.22)} L${p(0.1, 0.22)} L${p(0, 0.34)} Z" fill="${noseOf(coat)}"${coat.nose ? ` stroke="${coat.line}" stroke-width="${n(r * 0.035)}" stroke-linejoin="round"` : ''}/>` +
    mouth +
    whiskers +
    '</g>'
  );
}

/** A dog's face looking at us: floppy ears, a muzzle, a big black nose and a tongue. */
export function dogFace(cx: number, cy: number, r: number, coat: FaceCoat): string {
  const p = (dx: number, dy: number) => `${n(cx + dx * r)} ${n(cy + dy * r)}`;
  const stroke = `stroke="${coat.line}" stroke-width="${n(Math.max(0.6, r * 0.12))}" stroke-linejoin="round"`;
  const ear = (side: 1 | -1) =>
    `<path d="M${p(side * 0.55, -0.8)} C${p(side * 1.25, -0.85)} ${p(side * 1.35, 0.1)} ${p(side * 1.05, 0.55)} C${p(side * 0.9, 0.7)} ${p(side * 0.7, 0.4)} ${p(side * 0.72, 0.0)} Z" fill="${coat.mark ?? coat.fur}" ${stroke}/>`;
  return (
    `<g class="pet-dog-face">` +
    `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r * 0.92)}" ry="${n(r)}" fill="${coat.fur}" ${stroke}/>` +
    ear(-1) +
    ear(1) +
    `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.42)}" rx="${n(r * 0.52)}" ry="${n(r * 0.4)}" fill="${coat.muzzle ?? coat.fur}"/>` +
    `<circle cx="${n(cx - r * 0.34)}" cy="${n(cy - r * 0.12)}" r="${n(r * 0.14)}" fill="${INK}"/>` +
    `<circle cx="${n(cx + r * 0.34)}" cy="${n(cy - r * 0.12)}" r="${n(r * 0.14)}" fill="${INK}"/>` +
    `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.26)}" rx="${n(r * 0.2)}" ry="${n(r * 0.14)}" fill="${INK}"/>` +
    `<path d="M${p(-0.08, 0.6)} Q${p(0, 0.95)} ${p(0.08, 0.6)} Z" fill="#e5707e"/>` +
    '</g>'
  );
}

/* Paw prints, about 130 across and centred on 0,0. The cat's is the one on the app icon. */
const CAT_PAW =
  '<path d="M0 -4 C-30 -4 -50 24 -44 44 C-39 60 -20 62 0 54 C20 62 39 60 44 44 C50 24 30 -4 0 -4 Z"/>' +
  '<ellipse cx="-52" cy="-8" rx="14" ry="20" transform="rotate(-24 -52 -8)"/>' +
  '<ellipse cx="-20" cy="-36" rx="15" ry="22" transform="rotate(-8 -20 -36)"/>' +
  '<ellipse cx="20" cy="-36" rx="15" ry="22" transform="rotate(8 20 -36)"/>' +
  '<ellipse cx="52" cy="-8" rx="14" ry="20" transform="rotate(24 52 -8)"/>';

/** Longer than the cat's, with a three-cornered pad and the claws showing. */
const DOG_PAW =
  '<path d="M0 6 C-14 6 -20 22 -34 34 C-48 47 -38 66 -20 62 C-8 59 8 59 20 62 C38 66 48 47 34 34 C20 22 14 6 0 6 Z"/>' +
  '<ellipse cx="-43" cy="2" rx="13" ry="21" transform="rotate(-18 -43 2)"/>' +
  '<ellipse cx="-17" cy="-25" rx="13.5" ry="24" transform="rotate(-4 -17 -25)"/>' +
  '<ellipse cx="17" cy="-25" rx="13.5" ry="24" transform="rotate(4 17 -25)"/>' +
  '<ellipse cx="43" cy="2" rx="13" ry="21" transform="rotate(18 43 2)"/>' +
  '<path d="M-58 -21 L-57 -38 L-47 -24 Z M-25 -52 L-20 -70 L-13 -52 Z M13 -52 L20 -70 L25 -52 Z M47 -24 L57 -38 L58 -21 Z"/>';

/** Three red slashes, each coming to a point at both ends. */
const CLAW_MARK = [-18, 14, 46]
  .map(
    (x) =>
      `<path d="M${x} -62 C${x + 20} -22 ${x + 4} 24 ${x - 28} 58 C${x - 18} 22 ${x - 16} -20 ${x} -62 Z" fill="#d3202c" stroke="#7d0f18" stroke-width="4" stroke-linejoin="round"/>`,
  )
  .join('');

/** A black panther's head, snarling. */
const PANTHER =
  '<path d="M-47 -60 C-34 -62 -24 -53 -18 -45 L18 -45 C24 -53 34 -62 47 -60 C55 -45 54 -30 50 -16 C58 4 50 24 39 36 L27 60 C14 70 -14 70 -27 60 L-39 36 C-50 24 -58 4 -50 -16 C-54 -30 -55 -45 -47 -60 Z"/>' +
  '<path d="M-42 -24 L-10 -7 C-15 6 -34 4 -42 -24 Z M42 -24 L10 -7 C15 6 34 4 42 -24 Z" fill="#ffd23c"/>' +
  '<path d="M-12 7 L12 7 L0 19 Z" fill="#e98a94"/>' +
  '<path d="M-29 27 C-12 17 12 17 29 27 L19 55 C8 62 -8 62 -19 55 Z" fill="#d3202c"/>' +
  '<path d="M-25 25 L-9 20 L-14 44 Z M25 25 L9 20 L14 44 Z M-16 57 L-5 60 L-9 46 Z M16 57 L5 60 L9 46 Z" fill="#fff"/>';

const BONE =
  '<path transform="rotate(-32)" d="M-34 -11 C-28 -36 -62 -38 -59 -14 C-76 -10 -74 14 -59 14 C-62 38 -28 36 -34 11 L34 11 C28 36 62 38 59 14 C74 14 76 -10 59 -14 C62 -38 28 -36 34 -11 Z" fill="#fff" stroke="#2b2623" stroke-width="7" stroke-linejoin="round"/>';

/** A pile left on the lawn, in three coils. */
const POO_PILE =
  '<g fill="#8a5427" stroke="#3d220c" stroke-width="6" stroke-linejoin="round">' +
  '<path d="M-44 26 C-66 30 -64 58 -42 58 L42 58 C64 58 66 30 44 26 Z"/>' +
  '<path d="M-28 0 C-48 4 -48 28 -30 28 L30 28 C48 28 48 4 28 0 Z"/>' +
  '<path d="M-18 2 C-34 -18 4 -24 -4 -54 C22 -44 34 -16 20 2 Z"/></g>' +
  '<path d="M-38 38 C-30 34 -20 34 -10 35 M-24 10 C-18 7 -10 7 -4 8" fill="none" stroke="#c58d58" stroke-width="6" stroke-linecap="round"/>';

/** What each crew paints on the side of its machines. */
export const CREW_BADGES = {
  cat: { paw: CAT_PAW, claws: CLAW_MARK, panther: PANTHER },
  dog: { paw: DOG_PAW, bone: BONE, poo: POO_PILE },
} as const;

/**
 * The crew's badge, painted on the side of whatever they drive: a disc of radius r with one
 * of the crew's pictures on it. Machines that fight wear their side's `picture` (see
 * `sideBadges`); without one it differs from machine to machine.
 */
export function crewBadge(
  cx: number,
  cy: number,
  r: number,
  crew: 'cat' | 'dog',
  picture = Math.floor(Math.random() * 3),
): string {
  const pictures = Object.entries(CREW_BADGES[crew]);
  const [name, drawing] = pictures[picture % pictures.length]!;
  return (
    `<g class="crew-badge crew-badge-${crew}" data-badge="${name}">` +
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${crew === 'cat' ? '#fff6e3' : '#ffd66b'}" stroke="${INK}" stroke-width="1"/>` +
    `<g transform="translate(${n(cx)} ${n(cy)}) scale(${(r / 84).toFixed(4)})" fill="${INK}" stroke="none">` +
    drawing +
    '</g></g>'
  );
}

/**
 * One badge for each of two sides, never the same, so nobody fires on their own mark. The
 * two crews' paws share a number too: a cat's paw does not face a dog's.
 */
export function sideBadges(random: () => number): [number, number] {
  const first = Math.floor(random() * 3) % 3;
  return [first, (first + 1 + (Math.floor(random() * 2) % 2)) % 3];
}

const RIDER_BODY = 'M11 26 L9 22 L13 24 L14 20 L17 23 L20 19 L23 23 L26 20 L27 24 L31 22 L29 26 L29 40 C29 44 11 44 11 40 Z';

/**
 * A frightened cat facing us, fur on end, legs splayed and flailing (the `critter-limb`
 * parts): the one a saucer beams up. 40 x 50.
 */
export function catRiderSvg(paint: number): string {
  const coat = catCoat(paint);
  const fill = `fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.3" stroke-linejoin="round"`;
  const wide = coat.hair === 'long' ? 7 : coat.hair === 'sleek' ? 2.2 : 3.2;
  const leg = (d: string) => `<path class="critter-limb" d="${d}" ${fill.replace(coat.fur, legCoat(coat).fur)}/>`;
  return (
    '<svg viewBox="0 0 40 50" aria-hidden="true" focusable="false">' +
    `<path d="M28 36 C38 34 40 22 36 14" fill="none" stroke="${coat.line}" stroke-width="${n(wide + 1.8)}" stroke-linecap="round"/>` +
    `<path d="M28 36 C38 34 40 22 36 14" fill="none" stroke="${coat.marks?.tail ?? coat.fur}" stroke-width="${wide}" stroke-linecap="round"/>` +
    tailTip('M28 36 C38 34 40 22 36 14', wide, coat.marks?.tip) +
    // Each limb ends in a round paw.
    leg('M13.3 37.8 L8.6 44.5 A2.8 2.8 0 1 0 12 46.9 L16.7 40.2 Z') +
    leg('M26.7 37.8 L31.4 44.5 A2.8 2.8 0 1 1 28 46.9 L23.3 40.2 Z') +
    leg('M12.8 28.8 L6 23.8 A2.8 2.8 0 1 0 3.5 27.2 L10.3 32.2 Z') +
    leg('M27.2 28.8 L34 23.8 A2.8 2.8 0 1 1 36.5 27.2 L29.7 32.2 Z') +
    // Fur standing up along the back.
    `<path d="${RIDER_BODY}" ${fill}/>` +
    // The patches of the sitting cat, on this smaller body.
    patched(RIDER_BODY, coat.marks?.sit, fill.replace(/^fill="[^"]*" /, ''), 'translate(4.4 4.6) scale(0.62)') +
    (coat.muzzle && !coat.marks?.noBib ? `<ellipse cx="20" cy="35" rx="5.5" ry="6.5" fill="${coat.muzzle}"/>` : '') +
    (coat.tabby
      ? tabbyTail('M28 36 C38 34 40 22 36 14', wide, coat.tabby) +
        `<path d="M12.2 29.4 L15 30.4 M12.2 34 L14.6 34.6 M12.4 38.4 L15 38.4 M27.8 29.4 L25 30.4 M27.8 34 L25.4 34.6 M27.6 38.4 L25 38.4" fill="none" stroke="${coat.tabby.stripe}" stroke-width="1.6" stroke-linecap="round"/>` +
        tabbyCollar('M13.6 21 C16 25 24 25 26.4 21', 20, 25.2, coat.line, coat.tabby)
      : '') +
    catFace(20, 13, 10, coat, 'scared') +
    '</svg>'
  );
}

/**
 * A cat's leg, as steps from where its outline starts, so that one shape serves the near leg
 * and the far one, the left and the right.
 */
interface LegShape {
  /** Where the outline starts, from the top centre of the leg. */
  start: readonly [number, number];
  /** Down the back of the leg to the paw. */
  down: string;
  /** Where the paw starts, from the start of the outline. */
  pawAt: readonly [number, number];
  /** Round the paw: heel, sole, toes and over the top of the foot. */
  paw: string;
  /** Up the front of the leg. */
  up: string;
  /** Over the top and back to the start: the part that is lost in the body. */
  top: string;
  /** Lines between the toes, from the start of the paw. */
  toes: string;
  /** A tabby's bands across the thigh, from the start of the outline. */
  bands?: string;
}

/**
 * The shapes of one leg, its top centre at (x, y), outlined `width` wide: fur, a sock where the
 * coat has a muzzle colour, a tabby's bands, the outline and the toes. A leg in front of the
 * body has no outline over its top, so that it runs into the body with no seam; a `far` one,
 * behind the body, is outlined all round, a shade darker and plain.
 */
function catLeg(shape: LegShape, x: number, y: number, coat: FaceCoat, width: number, far = false): string {
  const shade = (color: string) => (far ? mixHex(color, coat.line, 0.22) : color);
  const from = `M${n(x + shape.start[0])} ${n(y + shape.start[1])}`;
  const paw = `M${n(x + shape.start[0] + shape.pawAt[0])} ${n(y + shape.start[1] + shape.pawAt[1])}`;
  const outline = `${from}${shape.down}${shape.paw}${shape.up}`;
  const stroke = `fill="none" stroke="${coat.line}" stroke-linecap="round" stroke-linejoin="round"`;
  return (
    `<path d="${outline}${shape.top}z" fill="${shade(coat.fur)}"/>` +
    (coat.muzzle ? `<path d="${paw}${shape.paw}z" fill="${shade(coat.muzzle)}"/>` : '') +
    (coat.mark && shape.bands && !far
      ? `<path d="${from}${shape.bands}" fill="none" stroke="${coat.mark}" stroke-width="${n(width * 1.2)}" stroke-linecap="round"/>`
      : '') +
    `<path d="${outline}${far ? `${shape.top}z` : ''}" ${stroke} stroke-width="${width}"/>` +
    `<path d="${paw}${shape.toes}" ${stroke} stroke-width="${n(width * 0.45)}"/>`
  );
}

/** The walking cat's front leg: slim and straight, with a round paw that points forward. 21 tall. */
const FRONT_LEG: LegShape = {
  start: [-3, 3],
  down: 'c-0.2 5 0.3 9 0.3 12.4',
  pawAt: [0.3, 12.4],
  paw: 'c-0.9 1 -1.1 3 -0.8 4.1c0.3 1.1 1.3 1.5 2.5 1.5h3.4c2 0 2.8 -1.1 2.6 -2.7c-0.2 -1.8 -1.4 -2.7 -2.3 -3.1',
  up: 'c0.1 -4.2 0.5 -8.2 0.3 -12.2',
  top: 'c0 -4 -6 -4 -6 0',
  toes: 'm4.4 3.5l-0.1 1.7m1.8 -1.9v1.6',
};

/**
 * Its hind leg: a round thigh with the knee in front, the hock behind, and a flat foot. 24
 * tall. The outline starts as a crease inside the rump and leaves the body under it, about
 * as far from the hip as the body's own outline is, so the two stay joined as the leg swings.
 */
const HIND_LEG: LegShape = {
  start: [-5.4, 4.6],
  down: 'c-0.8 0.6 -1.5 1.5 -1.6 2.5c-0.1 2 1.1 4.2 0.9 6.4c-0.1 1.2 -2.4 1.5 -2.5 3c-0.1 1.3 1.5 1.7 1.9 2.8',
  pawAt: [-1.3, 14.7],
  paw: 'c0.2 1.4 0.1 2.4 0.2 3.4c0.1 1.1 0.9 1.6 2.1 1.6h6.3c1.8 0 2.6 -1 2.4 -2.3c-0.2 -1.6 -2.8 -2.5 -5.1 -2.4',
  up: 'c-0.2 -1 -0.1 -1.8 0.3 -2.6c0.6 -2.1 4.6 -2.5 7.2 -5.1c3.2 -3.4 2.2 -9 -2.2 -11',
  top: 'c-4 -1.8 -9.6 -1.2 -9.9 3.7',
  toes: 'm7.3 2.8l0.1 1.8m1.7 -1.9l0.1 1.7',
  bands: 'm-0.9 3.3q2.6 -1.5 5.6 -1.3m-4.9 5.1q2.3 -1.2 4.9 -1',
};

const SIDE_BODY = 'M16 32 C16 22 30 20 46 21 C60 22 70 24 72 32 C72 42 64 44 46 44 C28 44 16 42 16 32 Z';

/**
 * A cat seen from the side, facing right, ready to run and pounce: 100 x 60, paws at the
 * bottom. The legs are `pet-leg` groups that swing about their top centres, in the order far
 * hind, far front, near hind, near front. Scenes that swing the even ones one way and the odd
 * ones the other get a bounding run, hind legs together and front legs together; a walk pairs
 * the first with the last. The last one is the paw that bats.
 */
export function catSideSvg(paint: number | FaceCoat): string {
  const coat = catCoat(paint);
  const { tabby, marks, great } = coat;
  // A tabby with white has white front legs and stripes on its thighs.
  const front: FaceCoat = tabby && !great ? { ...coat, fur: tabby.white } : coat;
  const long = coat.hair === 'long';
  const hind: FaceCoat = great ? coat : tabby ? { ...coat, mark: tabby.stripe } : long ? { ...coat, mark: undefined } : coat;
  const line = `stroke="${coat.line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  // What is on a leg is in its group, and swings with it.
  const leg = (shape: LegShape, x: number, y: number, far = false, marked = '') =>
    `<g class="pet-leg">${catLeg(shape, x, y, shape === FRONT_LEG ? front : great && !far ? { ...hind, muzzle: tabby?.white } : hind, 2, far)}${marked}</g>`;
  const head = catFace(78, 22, 12, coat);
  const sleek = coat.hair === 'sleek';
  const body = long ? SIDE_LONG : sleek ? SLEEK_SIDE : SIDE_BODY;
  const ruff = coat.ruff ?? (coat.muzzle && !marks?.noBib ? coat.muzzle : coat.fur);
  const tail = sleek ? SLEEK_SIDE_TAIL : 'M20 32 C6 30 4 14 12 6';
  const wide = sleek ? 2.6 : 4.4;
  return (
    `<svg ${frameOf(coat, 100, 60, 59)} aria-hidden="true" focusable="false">` +
    (long
      ? `<g class="pet-tail"><path d="${SIDE_TAIL_LONG}" fill="${marks?.tail ?? coat.fur}" ${line}/>${great && tabby ? patched(SIDE_TAIL_LONG, [[tabby.stripe, GREAT_SIDE_RINGS]], line) : ''}${marks?.tip ? patched(SIDE_TAIL_LONG, [[marks.tip, SIDE_TAIL_TIP]], line) : ''}</g>`
      : `<path class="pet-tail" d="${tail}" fill="none" stroke="${coat.line}" stroke-width="${n(wide + 2.6)}" stroke-linecap="round"/>` +
        `<path class="pet-tail" d="${tail}" fill="none" stroke="${marks?.tail ?? coat.fur}" stroke-width="${wide}" stroke-linecap="round"/>` +
        tailTip(tail, wide, marks?.tip, 'pet-tail')) +
    (tabby && !long ? tabbyTail(tail, wide, tabby, 'pet-tail') : '') +
    leg(HIND_LEG, 35, 32.7, true) +
    leg(FRONT_LEG, 67, 36, true) +
    `<path d="${body}" fill="${coat.fur}" ${line}/>` +
    patched(body, marks?.side, line) +
    tailRoot(tail, wide, marks?.tail ?? coat.fur, 21, 'class="pet-tail"', marks?.tail ? 9 : 0) +
    (coat.mark ? `<path d="M36 22 L40 30 M46 21 L49 30 M56 22 L58 30" stroke="${coat.mark}" stroke-width="3" stroke-linecap="round"/>` : '') +
    (tabby
      ? `<path d="M24 24.4 Q22 30 24 36 M30 22.8 Q28 30 30 37 M36 22.2 Q34.4 29 36 36 M42 22 Q40.6 29 42 35.4 M48 22.2 Q47 28 48.4 34.4 M54 22.8 Q53.2 28 54.6 33 M60 23.6 Q59.4 27 60.6 31" fill="none" stroke="${tabby.stripe}" stroke-width="2" stroke-linecap="round"${broken(tabby)}/>` +
        (tabby.own ? `<path d="M22 24.8 C29 22.6 38 22.7 47 23.2 C55 23.6 61 24.4 65 26" fill="none" stroke="${tabby.stripe}" stroke-width="2.4" stroke-linecap="round" ${STREAK}/>` : '') +
        (great ? '' : `<path d="M71 30 C71.4 40 64 43 46 43 C41 43 38 42.9 35 42.6 C46 41.6 56 40.4 60 36 C62.6 33 63 30 65 26 Z" fill="${tabby.white}"/>`)
      : '') +
    // A bib down the front of the chest.
    (coat.muzzle && !tabby && !long && !marks?.noBib ? `<path d="M71 31 L71 34 C70.6 37.4 68.8 39.6 65.4 40.8 C64.4 38 64.6 34 66 31 Z" fill="${coat.muzzle}"/>` : '') +
    leg(HIND_LEG, 27.5, 32.7) +
    (long ? `<path d="${SIDE_BREECH_FILL}" fill="${coat.fur}"/><path d="${SIDE_BREECH}" fill="none" ${line}/>` : '') +
    leg(FRONT_LEG, 62, 36, false, great && tabby ? `<path d="${GREAT_SIDE_LEG}" fill="none" stroke="${tabby.stripe}" stroke-width="1.9" stroke-linecap="round"/>` : '') +
    (great && tabby
      ? `<path d="${GREAT_SIDE_MANE}" fill="${great.mane}"/>${patched(GREAT_SIDE_MANE, [[ruff, GREAT_SIDE_BIB]], 'stroke="none"')}<path d="${GREAT_SIDE_EDGE}" fill="none" ${line}/>`
      : long ? `<path d="${SIDE_RUFF}" fill="${coat.fur}"/>${patched(SIDE_RUFF, [[ruff, SIDE_CHEST]], 'stroke="none"')}<path d="${SIDE_RUFF_EDGE}" fill="none" ${line}/>` : '') +
    (tabby ? tabbyCollar('M66.6 27.4 C68 32.4 72 34.6 77.4 34.4', 74.4, 35.6, coat.line, tabby) : '') +
    head +
    '</svg>'
  );
}

/**
 * A dog seen from the side, facing right, 100 x 60, built as the cat is: a thigh, a hock and paws, legs that run into the body
 * with no line over their tops (owner, 2026-12-30), and `pet-leg` groups in the same order, so that it walks as the cat does.
 */
export function dogSideSvg(paint: number): string {
  const { fur, line, ...face } = dogCoat(paint);
  const plain: FaceCoat = { fur, line };
  const leg = (shape: LegShape, x: number, y: number, far = false) => `<g class="pet-leg">${catLeg(shape, x, y, plain, 2, far)}</g>`;
  const tail = 'M18 30 C8 28 6 18 10 12';
  return (
    '<svg viewBox="0 0 100 60" aria-hidden="true" focusable="false">' +
    `<path d="${tail}" fill="none" stroke="${line}" stroke-width="7" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${fur}" stroke-width="4" stroke-linecap="round"/>` +
    leg(HIND_LEG, 34, 32.7, true) +
    leg(FRONT_LEG, 67, 36, true) +
    `<path d="M14 32 C14 20 30 19 46 20 C62 21 72 24 72 33 C72 43 62 44 46 44 C26 44 14 43 14 32 Z" fill="${fur}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
    tailRoot(tail, 4, fur, 34) +
    leg(HIND_LEG, 25.5, 32.7) +
    leg(FRONT_LEG, 61, 36) +
    dogFace(78, 21, 13, { fur, line, ...face }) +
    '</svg>'
  );
}

const TOP_BACK = 'M22 104 C8 130 5 170 5 220 L5 1500 L95 1500 L95 220 C95 170 92 130 78 104 Z';
/** With long fur: two locks at each shoulder. */
const TOP_BACK_LONG = 'M22 104 C9 122 2 142 0 160 C-1 166 -3 171 -7 176 C-3 177 0 177 3 175 C2 190 0 200 -1 208 C-2 214 -4 219 -8 224 C-4 225 -1 225 2 223 C2 236 3 246 4 262 L5 1500 L95 1500 L96 262 C97 246 98 236 98 223 C101 225 104 225 108 224 C104 219 102 214 101 208 C100 200 98 190 97 175 C100 177 103 177 107 176 C103 171 101 166 100 160 C98 142 91 122 78 104 Z';
const TOP_HEAD = 'M11 82 C11 66 89 66 89 82 L86 106 C84 126 16 126 14 106 Z';

/**
 * A cat seen from above, facing up, for the hungry-cat game: 100 x 140 with
 * a body that runs on far below, so it still reaches the edge of the screen on a long lunge,
 * and a `hippo-snout` that folds back to open the mouth. We look down on its back: nose in front, ears and stripes behind.
 */
export function catTopSvg(paint: number): string {
  const coat = catCoat(paint);
  const shape = coat.hair === 'long' ? TOP_BACK_LONG : TOP_BACK;
  const pale = coat.muzzle ?? coat.fur;
  const mark = coat.mark ?? coat.tabby?.stripe;
  const stroke = `stroke="${coat.line}" stroke-width="2.4" stroke-linejoin="round"`;
  const stripes = (d: string, width: number) =>
    mark
      ? `<path d="${d}" fill="none" stroke="${mark}" stroke-width="${width}" stroke-linecap="round"/>`
      : '';
  const ear = (side: 1 | -1) => {
    const x = (dx: number) => 50 + side * dx;
    return (
      `<path d="M${x(40)} 88 L${x(50)} 128 L${x(14)} 114 Z" fill="${coat.marks?.ears?.[side === 1 ? 1 : 0] ?? coat.mark ?? coat.fur}" ${stroke}/>` +
      `<path d="M${x(37)} 98 L${x(43)} 120 L${x(23)} 112 Z" fill="#e9a3ad"/>`
    );
  };
  const eye = (x: number) =>
    `<ellipse cx="${x}" cy="82" rx="9" ry="10" fill="${coat.eyes ?? '#b9d25a'}" ${stroke}/>` +
    `<ellipse cx="${x}" cy="79" rx="2.8" ry="6.4" fill="${INK}"/>`;
  let back = '';
  for (let y = 146; y < 420; y += 24) back += `M22 ${y + 8} Q36 ${y} 44 ${y + 2} M78 ${y + 8} Q64 ${y} 56 ${y + 2} `;
  return (
    '<svg viewBox="0 0 100 140" aria-hidden="true" focusable="false">' +
    `<path d="${shape}" fill="${coat.fur}" ${stroke}/>` +
    patched(shape, coat.marks?.top, stroke) +
    stripes(back.trim(), 6) +
    `<path d="M17 78 L17 34 C17 14 34 8 50 8 C66 8 83 14 83 34 L83 78 Z" fill="${pale}" ${stroke}/>` +
    '<path d="M24 76 L24 35 C24 20 37 14 50 14 C63 14 76 20 76 35 L76 76 Z" fill="#8e2f43"/>' +
    '<path d="M35 76 L35 42 C35 29 65 29 65 42 L65 76 Z" fill="#f08a9b"/>' +
    `<path d="M29 28 L33 13 L39 23 Z M61 23 L67 13 L71 28 Z" fill="#fffdf2" stroke="${coat.line}" stroke-width="1.4" stroke-linejoin="round"/>` +
    '<g class="hippo-snout">' +
    `<path d="M26 25 L-6 14 M25 31 L-9 29 M26 37 L-6 43 M74 25 L106 14 M75 31 L109 29 M74 37 L106 43" stroke="${coat.line}" stroke-width="${whisker(coat) === coat.line ? 1.6 : 3}" stroke-linecap="round"/>` +
    // A black cat's are pale, with a dark edge: they lie over dark tiles and light ones.
    (whisker(coat) === coat.line ? '' : `<path d="M26 25 L-6 14 M25 31 L-9 29 M26 37 L-6 43 M74 25 L106 14 M75 31 L109 29 M74 37 L106 43" stroke="${whisker(coat)}" stroke-width="1.5" stroke-linecap="round"/>`) +
    `<path d="M11 86 L13 44 C14 18 32 6 50 6 C68 6 86 18 87 44 L89 86 Z" fill="${coat.fur}" ${stroke}/>` +
    `<ellipse cx="37" cy="27" rx="15" ry="14" fill="${pale}"/><ellipse cx="63" cy="27" rx="15" ry="14" fill="${pale}"/>` +
    `<path d="M41 10 C44 6 56 6 59 10 L50 20 Z" fill="#e88a93" stroke="${coat.line}" stroke-width="1.6" stroke-linejoin="round"/>` +
    stripes('M38 58 L38 48 M50 60 L50 44 M62 58 L62 48', 5) +
    '</g>' +
    ear(-1) +
    ear(1) +
    `<path d="${TOP_HEAD}" fill="${coat.fur}" ${stroke}/>` +
    // The markings of its face, which is the other way up here.
    patched(TOP_HEAD, coat.marks?.face, stroke, 'translate(50 94) scale(39 -30)') +
    stripes('M38 100 L38 114 M50 96 L50 117 M62 100 L62 114', 5) +
    eye(31) +
    eye(69) +
    '</svg>'
  );
}

/**
 * A wind-up mouse seen from above, facing right: tin body, round ears, a curl of a tail and a
 * key on its back (`mouse-key`) that turns as it runs. 44 x 26.
 */
export function clockworkMouseSvg(tint: number): string {
  const tins = ['#b8bec7', '#c9a46a', '#a7b8a0', '#c4a9b8', '#9fb3c8'] as const;
  const body = tins[((tint % tins.length) + tins.length) % tins.length]!;
  return (
    '<svg viewBox="0 0 44 26" aria-hidden="true" focusable="false">' +
    `<path d="M8 13 C2 13 1 20 5 22 C8 24 10 20 7 18" fill="none" stroke="#5c534a" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M8 13 C8 5 22 3 32 8 C38 10 42 12 42 13 C42 14 38 16 32 18 C22 23 8 21 8 13 Z" fill="${body}" stroke="#4a4f57" stroke-width="1.4" stroke-linejoin="round"/>` +
    '<path d="M14 8 L14 18 M21 6.5 L21 19.5" stroke="#7b828c" stroke-width="1" opacity="0.7"/>' +
    `<circle cx="30" cy="6" r="4" fill="${body}" stroke="#4a4f57" stroke-width="1.2"/>` +
    `<circle cx="30" cy="20" r="4" fill="${body}" stroke="#4a4f57" stroke-width="1.2"/>` +
    '<circle cx="30" cy="6" r="2" fill="#e9a3ad"/><circle cx="30" cy="20" r="2" fill="#e9a3ad"/>' +
    '<circle cx="36" cy="10.5" r="1.3" fill="#1d1b19"/><circle cx="36" cy="15.5" r="1.3" fill="#1d1b19"/>' +
    '<circle cx="42.2" cy="13" r="1.5" fill="#d8707e"/>' +
    '<g class="mouse-key"><rect x="16.6" y="12" width="2.8" height="2" fill="#7a6232"/>' +
    '<path d="M18 13 L12 7 C10 5 8 7 10 9 Z M18 13 L24 19 C26 21 28 19 26 17 Z" fill="#d9b34a" stroke="#7a6232" stroke-width="0.9"/></g>' +
    '</svg>'
  );
}

/** A cat's jingle ball: a slotted plastic ball with the bell showing through. 40 x 40. */
export function jingleBallSvg(tint: number): string {
  const colors = ['#e2574c', '#3f8fd2', '#8e5bc0', '#3fa66b', '#e08a2c'] as const;
  const color = colors[((tint % colors.length) + colors.length) % colors.length]!;
  const slot = (turn: number) =>
    `<path d="M20 5 C25 8 25 13 20 15 C15 13 15 8 20 5 Z" fill="#3a2a22" transform="rotate(${turn} 20 20)"/>`;
  return (
    '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
    `<circle cx="20" cy="20" r="18" fill="${color}" stroke="#33271f" stroke-width="2"/>` +
    [0, 72, 144, 216, 288].map(slot).join('') +
    '<circle cx="20" cy="20" r="5.5" fill="#f2c14b" stroke="#7a5a14" stroke-width="1.4"/>' +
    '<path d="M16.5 20 L23.5 20" stroke="#7a5a14" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path d="M7 14 C9 9 12 6 15 5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>' +
    '</svg>'
  );
}

/**
 * The cat knights' other steed, a robot vacuum: 150 x 120, facing right, with a sweeping brush
 * lying flat on the floor under its front edge. The brush is drawn from above and squashed, and
 * `vacuum-brush` turns about its own middle, so it spins like the real thing. The rider sits
 * straight on the shell, `VACUUM_SEAT` lower than on a capybara.
 */
export function joustVacuumSvg(paint: number): string {
  // Each tuft is a spray of thin black bristles that bend back as they turn, with arcs in their wake.
  const tuft = (turn: number) =>
    `<g transform="rotate(${turn})" fill="none" stroke="#17130f" stroke-linecap="round">` +
    '<path d="M20.2 -15.8 A25.6 25.6 0 0 0 7 -24.6 M13.6 -13.6 A19.2 19.2 0 0 0 5 -18.5" stroke-width="1.2" opacity="0.4"/>' +
    '<path d="' +
    [-24, -16, -8, 0, 8, 16, 24]
      .map((spread, index) => {
        const tip = ((spread - 10) * Math.PI) / 180;
        const bend = ((spread * 0.8 + 3) * Math.PI) / 180;
        const reach = index % 2 === 0 ? 26 : 23.5;
        return `M3 ${n(spread * 0.06)} Q${n(Math.cos(bend) * 15)} ${n(Math.sin(bend) * 15)} ${n(Math.cos(tip) * reach)} ${n(Math.sin(tip) * reach)}`;
      })
      .join('') +
    '" stroke-width="1.3"/></g>';
  return (
    '<svg viewBox="0 0 150 120" aria-hidden="true" focusable="false">' +
    '<g transform="translate(127 111) scale(1 0.42)"><circle r="26" fill="#fff" opacity="0.22"/>' +
    `<g class="vacuum-brush">${tuft(0)}${tuft(120)}${tuft(240)}</g>` +
    `<circle r="4.5" fill="#3a3f47" stroke="${INK}" stroke-width="2"/></g>` +
    `<svg x="4" y="68" width="138" height="47" viewBox="0 0 100 34">${robotVacuumShapes(paint)}</svg>` +
    '</svg>'
  );
}

/** How much lower a knight sits on a vacuum than on a capybara, as a share of the drawing's height. */
export const VACUUM_SEAT = 22 / 120;

/** The sitting cat's front leg, seen from the front: straight, with a round paw. 23 tall. */
const SITTING_LEG: LegShape = {
  start: [-3, 3],
  down: 'c-0.1 5 0.1 10 0.2 13.6',
  pawAt: [0.2, 13.6],
  paw: 'c-1.4 0.8 -1.8 3 -1.4 4.6c0.3 1.2 1.6 1.8 3.2 1.8h2c1.6 0 2.9 -0.6 3.2 -1.8c0.4 -1.6 0 -3.8 -1.4 -4.6',
  up: 'c0.1 -3.6 0.3 -8.6 0.2 -13.6',
  top: 'c0 -4 -6 -4 -6 0',
  toes: 'm1.4 4v1.7m2.8 -1.7v1.7',
};

/** The body of the sitting cat. Its shoulders are round, for when the head bows and shows them (owner, 2026-12-29). */
export const SIT_BODY =
  'M25 26.5 C17 26.5 13 31 10.9 36.2 C7.4 44.6 6.6 53.6 9 60 C12 63 38 63 41 60 C43.4 53.6 42.6 44.6 39.1 36.2 C37 31 33 26.5 25 26.5 Z';

/** How the sitting cat holds its front legs, for one that carries or plays something. */
export interface SitPose {
  /**
   * The front legs that stand on the ground, as we see them: both unless given. One that is
   * left out is for the caller to draw as an arm (`catArm`), so the cat keeps four limbs.
   */
  front?: 'both' | 'left' | 'right' | 'none';
  /** `false` leaves the tail out, for a cat behind something that the tail's curl would show over. */
  tail?: boolean;
  /** Shapes that go under the chin: over the chest and behind the face. */
  under?: string;
  /** Another face in place of the one that `mood` and `ears` give: centred on (25, 20), with radius 13. */
  face?: string;
}

/**
 * A cat sitting up and looking straight at us, tail curled round: 50 x 64, paws at the
 * bottom, haunches either side. Its right front leg (on our right) is the `pet-paw` group,
 * which swings up from the shoulder to swat sideways. `mood` is the face's: calm unless given;
 * `ears` 'flat' lays its ears back. With a `pose` the front legs can be left out, and each
 * hind paw is a `pet-foot` group that can step and its left front leg a `pet-leg-left` group.
 */
export function catSitSvg(
  paint: number | FaceCoat,
  mood: 'calm' | 'scared' | 'happy' = 'calm',
  ears: 'up' | 'flat' = 'up',
  pose?: SitPose,
): string {
  const coat = catCoat(paint);
  const { tabby, marks, great } = coat;
  const mark = coat.mark ?? tabby?.stripe;
  const line = `stroke="${coat.line}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
  const foot = coat.muzzle ?? coat.fur;
  const step = (paw: string) => (pose ? `<g class="pet-foot">${paw}</g>` : paw);
  // A haunch and the hind paw in front of it, on our left (-1) or right (1).
  const haunch = (side: 1 | -1) => {
    const x = (dx: number) => n(25 + side * dx);
    return (
      `<path d="M${x(14)} 45.6 C${x(18.4)} 46 ${x(20.4)} 51 ${x(20)} 55.6 C${x(19.7)} 59.6 ${x(17)} 62.2 ${x(13)} 62.2 C${x(9)} 62.2 ${x(6.4)} 59.4 ${x(6.4)} 55 C${x(6.4)} 50.4 ${x(9.6)} 45.4 ${x(14)} 45.6 Z" fill="${marks?.haunches?.[side === 1 ? 1 : 0] ?? coat.fur}" ${line}/>` +
      (mark ? `<path d="M${x(18.4)} 51 L${x(14)} 51.8 M${x(18.8)} 56 L${x(14.2)} 56.2" stroke="${mark}" stroke-width="2.4" stroke-linecap="round"/>` : '') +
      step(
        `<ellipse cx="${x(13.4)}" cy="61.3" rx="4.2" ry="2.3" fill="${great && tabby && side === 1 ? tabby.white : foot}" stroke="${coat.line}" stroke-width="1.4"/>` +
          `<path d="M${x(12.1)} 61 v1.5 M${x(14.7)} 61 v1.5" fill="none" stroke="${coat.line}" stroke-width="0.8" stroke-linecap="round"/>`,
      )
    );
  };
  const leg = (x: number) => catLeg(SITTING_LEG, x, 39.6, legCoat(coat), 1.6);
  const front = pose?.front ?? 'both';
  const sleek = coat.hair === 'sleek';
  const long = coat.hair === 'long';
  const body = great ? GREAT_SIT : long ? SIT_LONG : sleek ? SLEEK_SIT : SIT_BODY;
  const ruff = coat.ruff ?? (coat.muzzle && !marks?.noBib ? coat.muzzle : coat.fur);
  const wide = sleek ? 2.4 : 3.8;
  return (
    `<svg class="cat-sit" ${frameOf(coat, 50, 64, 63)} aria-hidden="true" focusable="false">` +
    (pose?.tail === false
      ? ''
      : long
      ? `<g><path d="${SIT_TAIL_LONG}" fill="${marks?.tail ?? coat.fur}" ${line}/>${great && tabby ? patched(SIT_TAIL_LONG, [[tabby.stripe, GREAT_SIT_RINGS]], line) : ''}${marks?.tip ? patched(SIT_TAIL_LONG, [[marks.tip, SIT_TAIL_TIP]], line) : ''}</g>`
      : `<path d="M38 60 C50 60 50 46 44 42" fill="none" stroke="${coat.line}" stroke-width="${n(wide + 2.2)}" stroke-linecap="round"/>` +
        `<path d="M38 60 C50 60 50 46 44 42" fill="none" stroke="${marks?.tail ?? coat.fur}" stroke-width="${wide}" stroke-linecap="round"/>` +
        tailTip('M38 60 C50 60 50 46 44 42', wide, marks?.tip) +
        (tabby ? tabbyTail('M38 60 C50 60 50 46 44 42', wide, tabby) : '')) +
    `<path d="${body}" fill="${coat.fur}" ${line}/>` +
    patched(body, marks?.sit, line) +
    (tabby && !great ? `<path d="M12.6 35.6 Q15 35.8 16.8 37.4 M10.6 40.4 Q13.4 40.6 15.6 42.4 M37.4 35.6 Q35 35.8 33.2 37.4 M39.4 40.4 Q36.6 40.6 34.4 42.4" fill="none" stroke="${tabby.stripe}" stroke-width="1.9" stroke-linecap="round"/>` : '') +
    (coat.legs ? `<path d="M17.4 30 C15.8 36 17 42 17.6 46 L17.8 60.6 L32.2 60.6 L32.4 46 C33 42 34.2 36 32.6 30 Z" fill="${coat.legs}"/>` : '') +
    haunch(-1) +
    haunch(1) +
    (front === 'both' || front === 'left' ? (pose ? `<g class="pet-leg-left">${leg(20.5)}</g>` : leg(20.5)) : '') +
    (front === 'both' || front === 'right' ? `<g class="pet-paw">${leg(29.5)}</g>` : '') +
    // The bib lies over the tops of the front legs.
    (great && tabby
      ? (front === 'both' ? `<path d="${GREAT_SIT_LEGS}" fill="none" stroke="${tabby.stripe}" stroke-width="1.8" stroke-linecap="round"/>` : '') +
        `<path d="${GREAT_MANE}" fill="${great.mane}"/>${patched(GREAT_MANE, [[ruff, GREAT_BIB]], 'stroke="none"')}<path d="${GREAT_MANE_EDGE}" fill="none" stroke="${coat.line}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/>`
      : long ? `<path d="${SIT_RUFF}" fill="${ruff}"/><path d="${SIT_RUFF_EDGE}" fill="none" stroke="${coat.line}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/>` : '') +
    (coat.muzzle && !long && !marks?.noBib ? `<path d="M19 30.6 C17.6 37 20 45.4 25 50 C30 45.4 32.4 37 31 30.6 Z" fill="${coat.muzzle}"/>` : '') +
    (tabby ? tabbyCollar('M15.6 30.4 C19 35 31 35 34.4 30.4', 25, 35, coat.line, tabby) : '') +
    (pose?.under ?? '') +
    (pose?.face ?? catFace(25, 20, 13, coat, mood, ears)) +
    '</svg>'
  );
}

/** A place in a drawing: x and y. */
export type Spot = readonly [number, number];

/** Where a front leg of the sitting cat joins its chest, on our left (-1) or right (1). */
export const sitShoulder = (side: 1 | -1): Spot => [25 + side * 8.6, 34.6];

/** How an arm of the sitting cat looks. */
export interface ArmLook {
  /** Where the elbow is. It hangs a little under the line from shoulder to paw unless given. */
  elbow?: Spot;
  /** A sleeve down to the wrist in these colors. The paw stays fur. */
  sleeve?: { fill: string; line: string };
  /** Behind the body or what it holds: a shade darker, and outlined all round. */
  far?: boolean;
  /**
   * Only the limb, or only the paw, for a paw that is drawn or moved apart from its arm (it
   * goes with what it holds, and the limb follows from the shoulder). The limb then runs on
   * under the paw, so the two stay joined when one moves a little against the other.
   */
  only?: 'limb' | 'paw';
  /** Half the width where the limb starts and where it ends, for one half of an arm that bends (`catBentArm`). */
  taper?: readonly [number, number];
}

/** The parts of one arm as path text: down one side, round the end, up the other and over the top; the paw, its toes, its far half. */
function armShape(shoulder: Spot, paw: Spot, look: ArmLook) {
  const [sx, sy] = shoulder;
  const [px, py] = paw;
  const reach = Math.hypot(px - sx, py - sy) || 1;
  let [ex, ey] = look.elbow ?? [0, 0];
  if (!look.elbow) {
    // Under the line from shoulder to paw; outward when that line stands upright.
    let [nx, ny] = [-(py - sy) / reach, (px - sx) / reach];
    if (ny < -0.2 || (Math.abs(ny) <= 0.2 && nx * (sx - 25) < 0)) [nx, ny] = [-nx, -ny];
    [ex, ey] = [(sx + px) / 2 + nx * reach * 0.2, (sy + py) / 2 + ny * reach * 0.2];
  }
  const unit = (x: number, y: number): Spot => {
    const length = Math.hypot(x, y) || 1;
    return [x / length, y / length];
  };
  const upper = unit(ex - sx, ey - sy);
  const fore = unit(px - ex, py - ey);
  const bend = unit(upper[0] + fore[0], upper[1] + fore[1]);
  // Half the width at the shoulder, the elbow and the wrist (a sleeve is a little wider), and the paw's half length and width.
  const wide = look.sleeve ? 0.3 : 0;
  const [first, last] = look.taper ?? [4, 2.6];
  const [atShoulder, atElbow, atWrist, long, across] = [first + wide, (look.taper ? (first + last) / 2 : 3.3) + wide, last + wide, 4, 3.8];
  // The limb ends where the paw's outline takes over; a sleeve a little before; a limb alone at the middle of the paw.
  const heel = look.only === 'limb' ? (look.sleeve ? 2.2 : 0) : long * Math.sqrt(1 - (2.6 / across) ** 2) + (look.sleeve ? 0.9 : 0);
  const wrist: Spot = [px - fore[0] * heel, py - fore[1] * heel];
  const at = (from: Spot, way: Spot, side: number, far: number): Spot => [from[0] - way[1] * side * far, from[1] + way[0] * side * far];
  const p = ([x, y]: Spot) => `${n(x)} ${n(y)}`;
  // A curve that leaves and arrives along the limb. Short handles at the elbow keep the bend there.
  const curve = (from: Spot, leave: Spot, to: Spot, arrive: Spot, first = 1, last = 1) => {
    const third = Math.hypot(to[0] - from[0], to[1] - from[1]) / 3;
    return `C${p([from[0] + leave[0] * third * first, from[1] + leave[1] * third * first])} ${p([to[0] - arrive[0] * third * last, to[1] - arrive[1] * third * last])} ${p(to)}`;
  };
  const back = (way: Spot): Spot => [-way[0], -way[1]];
  const [a0, a1, a2] = [at(shoulder, upper, 1, atShoulder), at([ex, ey], bend, 1, atElbow), at(wrist, fore, 1, atWrist)];
  const [b0, b1, b2] = [at(shoulder, upper, -1, atShoulder), at([ex, ey], bend, -1, atElbow), at(wrist, fore, -1, atWrist)];
  const turn = n((Math.atan2(fore[1], fore[0]) * 180) / Math.PI);
  const [heelA, heelB] = [1, -1].map((side) => p(at([px - fore[0] * long * 0.73, py - fore[1] * long * 0.73], fore, side, 2.6)));
  return {
    down: `M${p(a0)}${curve(a0, upper, a1, bend, 1, 0.55)}${curve(a1, bend, a2, fore, 0.55)}`,
    // Round the paw; straight across the cuff of a sleeve; a round stub for a limb alone.
    end: look.sleeve ? `L${p(b2)}` : look.only === 'limb' ? `A${atWrist} ${atWrist} 0 0 0 ${p(b2)}` : `A${long} ${across} ${turn} 1 0 ${p(b2)}`,
    from: `M${p(b2)}`,
    up: `${curve(b2, back(fore), b1, back(bend), 1, 0.55)}${curve(b1, back(bend), b0, back(upper), 0.55)}`,
    top: `A${n(atShoulder)} ${n(atShoulder)} 0 0 0 ${p(a0)}z`,
    paw: `<ellipse cx="${n(px)}" cy="${n(py)}" rx="${long}" ry="${across}" transform="rotate(${turn} ${n(px)} ${n(py)})"`,
    // The paw's outline from one side of the wrist round the toes to the other.
    round: `M${heelA}A${long} ${across} ${turn} 1 0 ${heelB}`,
    toes: [-1.4, 1.4].map((side) => `M${p(at([px + fore[0] * 3.55, py + fore[1] * 3.55], fore, side, 1))}L${p(at([px + fore[0] * 1.7, py + fore[1] * 1.7], fore, side, 1))}`).join(''),
    // The far half of the paw.
    grip: `M${p(at([px, py], fore, 1, across))}A${long} ${across} ${turn} 0 0 ${p(at([px, py], fore, -1, across))}`,
  };
}

/**
 * A front leg of the sitting cat raised as an arm, to go with a `pose` that leaves that leg
 * out: from the shoulder over the elbow to a round paw at `paw`, wider at the shoulder than at
 * the wrist. Fur and outline of the coat, a sock where the coat has a muzzle color, and toes.
 * Its top has no outline, so it runs into the chest (or the garment a sleeve belongs to) with
 * no seam. Bare SVG shapes, for the 50 x 64 drawing. Draw what the paw holds over it, and
 * `catGrip` over that, and the paw closes round it.
 */
export function catArm(coat: FaceCoat, shoulder: Spot, paw: Spot, look: ArmLook = {}): string {
  const shape = armShape(shoulder, paw, look);
  const { fur } = legCoat(coat);
  const shade = (color: string) => (look.far ? mixHex(color, coat.line, 0.22) : color);
  const stroke = (line: string) => `fill="none" stroke="${line}" stroke-linecap="round" stroke-linejoin="round"`;
  const sock = shade(coat.muzzle ?? coat.fur);
  const toes = `<path d="${shape.toes}" ${stroke(coat.line)} stroke-width="0.72"/>`;
  // The paw by itself: all its outline where it comes out of a sleeve, open at the wrist where it is bare.
  const pawShapes = look.sleeve
    ? `${shape.paw} fill="${sock}" stroke="${coat.line}" stroke-width="1.5"/>${toes}`
    : `${shape.paw} fill="${sock}"/><path d="${shape.round}" ${stroke(coat.line)} stroke-width="1.6"/>${toes}`;
  if (look.only === 'paw') return pawShapes;
  const outline = `${shape.down}${shape.end}${shape.up}`;
  // A limb alone has no line across its end, which lies under its paw.
  const lines = look.only === 'limb' && !look.sleeve ? `${shape.down}${shape.from}${shape.up}` : outline;
  if (look.sleeve) {
    return (
      (look.only === 'limb' ? '' : pawShapes) +
      `<path d="${outline}${shape.top}" fill="${shade(look.sleeve.fill)}"/>` +
      `<path d="${lines}${look.far ? shape.top : ''}" ${stroke(look.sleeve.line)} stroke-width="1.5"/>`
    );
  }
  return (
    `<path d="${outline}${shape.top}" fill="${shade(fur)}"/>` +
    (coat.muzzle && look.only !== 'limb' ? `${shape.paw} fill="${sock}"/>` : '') +
    `<path d="${lines}${look.far && look.only !== 'limb' ? shape.top : ''}" ${stroke(coat.line)} stroke-width="1.6"/>` +
    (look.only === 'limb' ? '' : toes)
  );
}

/** The toes of the same arm alone, to draw over what the paw holds. */
export function catGrip(coat: FaceCoat, shoulder: Spot, paw: Spot, look: ArmLook = {}): string {
  const shape = armShape(shoulder, paw, look);
  const fur = coat.muzzle ?? coat.fur;
  return (
    `<path d="${shape.grip}z" fill="${look.far ? mixHex(fur, coat.line, 0.22) : fur}"/>` +
    `<path d="${shape.grip}" fill="none" stroke="${coat.line}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="${shape.toes}" fill="none" stroke="${coat.line}" stroke-width="0.72" stroke-linecap="round"/>`
  );
}

/** One arm of the sitting cat: the side its shoulder is on as we see it (-1 left, 1 right), the paw, and the elbow if it is not the usual one. */
export type Reach = readonly [side: 1 | -1, paw: Spot, elbow?: Spot];

/** Arms round what they hold: the arms, the thing, then the toes that close over it. */
export function catHold(coat: FaceCoat, thing: string, arms: readonly Reach[], look: ArmLook = {}): string {
  const each = (draw: typeof catArm) => arms.map(([side, paw, elbow]) => draw(coat, sitShoulder(side), paw, { ...look, elbow })).join('');
  return each(catArm) + thing + each(catGrip);
}

/* ---------- Arms that bend, for what is held and moves: a paddle, an oar ---------- */

/** The half widths of an arm at the shoulder, the elbow and the wrist. */
const ARM_WIDE = [4, 3.3, 2.6] as const;

const turnOf = (from: Spot, to: Spot): number => Math.atan2(to[1] - from[1], to[0] - from[0]);
const far = (from: Spot, to: Spot): number => Math.hypot(to[0] - from[0], to[1] - from[1]);
const degrees = (angle: number): number => {
  const turn = ((((angle * 180) / Math.PI + 180) % 360) + 360) % 360 - 180;
  return Math.abs(turn) < 1e-9 ? 0 : turn;
};

/**
 * Where the elbow is, for an upper arm and a forearm of these lengths between `shoulder` and `paw`. `side` 1 puts it on
 * the right of the way from shoulder to paw (for an arm that points down: on our left), -1 on the left of it.
 */
export function elbowOf(shoulder: Spot, paw: Spot, upper: number, fore: number, side: 1 | -1 = 1): Spot {
  const reach = Math.min(Math.max(far(shoulder, paw), Math.abs(upper - fore) + 1e-6), upper + fore - 1e-6);
  const open = Math.acos((upper * upper + reach * reach - fore * fore) / (2 * upper * reach));
  const way = turnOf(shoulder, paw) + side * open;
  return [shoulder[0] + upper * Math.cos(way), shoulder[1] + upper * Math.sin(way)];
}

/**
 * An arm of the sitting cat in two halves that bend at the elbow: the upper arm turns at the shoulder (the group with
 * `className`), and the forearm at the elbow (the `pet-forearm` group inside it). Limbs only: the paw is drawn with what it
 * holds (`catArm` with `only: 'paw'` from the elbow, and `catGrip` over the thing), and `heldFrames` says how the halves
 * turn to stay with it.
 */
export function catBentArm(coat: FaceCoat, shoulder: Spot, elbow: Spot, paw: Spot, className: string, look: ArmLook = {}): string {
  const half = (from: Spot, to: Spot, taper: readonly [number, number]) =>
    catArm(coat, from, to, { ...look, only: 'limb', elbow: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], taper });
  const origin = ([x, y]: Spot) => `style="transform-origin:${n(x)}px ${n(y)}px"`;
  const line = look.sleeve?.line ?? coat.line;
  const fill = look.sleeve?.fill ?? coat.fur;
  // The joint: a round of the limb's color with its outline, under both halves, so that the bend has no gap.
  const joint = `<circle cx="${n(elbow[0])}" cy="${n(elbow[1])}" r="${ARM_WIDE[1] + (look.sleeve ? 0.3 : 0)}" fill="${look.far ? mixHex(fill, coat.line, 0.22) : fill}" stroke="${line}" stroke-width="1.6"/>`;
  return (
    `<g class="${className}" ${origin(shoulder)}>${joint}${half(shoulder, elbow, [ARM_WIDE[0], ARM_WIDE[1]])}` +
    `<g class="pet-forearm" ${origin(elbow)}>${half(elbow, paw, [ARM_WIDE[1], ARM_WIDE[2]])}</g></g>`
  );
}

/**
 * How far the halves of a bent arm turn for its paw to be at `to`, in degrees: the upper arm about the shoulder, and
 * the forearm about the elbow on top of that. The elbow stays on the side it is drawn on. A place out of reach gets
 * the arm stretched toward it.
 */
export function armTurns(shoulder: Spot, elbow: Spot, paw: Spot, to: Spot): { upper: number; fore: number } {
  const [upper, fore] = [far(shoulder, elbow), far(elbow, paw)];
  const cross = (paw[0] - shoulder[0]) * (elbow[1] - shoulder[1]) - (paw[1] - shoulder[1]) * (elbow[0] - shoulder[0]);
  const now = elbowOf(shoulder, to, upper, fore, cross < 0 ? -1 : 1);
  const turned = turnOf(shoulder, now) - turnOf(shoulder, elbow);
  return { upper: degrees(turned), fore: degrees(turnOf(now, to) - turnOf(elbow, paw) - turned) };
}

/** One moment of something held that swings: turned by `turn` degrees about its pivot (clockwise as we see it), and lifted by `lift`. */
export interface Swing {
  turn: number;
  lift?: number;
}

/** Where a point of the thing is at that moment. */
export function swung(pivot: Spot, point: Spot, { turn, lift = 0 }: Swing): Spot {
  const angle = (turn * Math.PI) / 180;
  const [dx, dy] = [point[0] - pivot[0], point[1] - pivot[1]];
  return [pivot[0] + dx * Math.cos(angle) - dy * Math.sin(angle), pivot[1] + dx * Math.sin(angle) + dy * Math.cos(angle) - lift];
}

/**
 * One stroke of a paddle or an oar as moments, from the catch: the blade is pulled back through the water (the turn goes
 * from `-reach` to `reach`), then it is lifted out by `lift` and swung forward again, which takes the smaller part of the time.
 */
export function strokeSwings(reach: number, lift: number, steps = 20, pull = 0.55): Swing[] {
  const ease = (share: number) => (1 - Math.cos(Math.PI * share)) / 2;
  return Array.from({ length: steps + 1 }, (_, step) => {
    const share = step / steps;
    if (share <= pull) return { turn: -reach + 2 * reach * ease(share / pull), lift: 0 };
    const back = (share - pull) / (1 - pull);
    return { turn: reach - 2 * reach * ease(back), lift: Math.sin(Math.PI * back) * lift };
  });
}

/** A bent arm whose paw is on something that swings: where it is drawn. */
export interface HeldArm {
  shoulder: Spot;
  elbow: Spot;
  paw: Spot;
}

/**
 * Keyframes for something held that swings about `pivot` through `moments`, and for the bent arms whose paws are on it:
 * the thing's own (its `transform-origin` has to be the pivot), and for each arm its upper half's and its forearm's.
 * All have the same number of frames, to run side by side.
 */
export function heldFrames(pivot: Spot, moments: readonly Swing[], arms: readonly HeldArm[]): { thing: Keyframe[]; arms: { upper: Keyframe[]; fore: Keyframe[] }[] } {
  const turn = (by: number): Keyframe => ({ transform: `rotate(${n(by)}deg)` });
  return {
    thing: moments.map(({ turn: by, lift = 0 }) => ({ transform: `translateY(${n(-lift)}px) rotate(${n(by)}deg)` })),
    arms: arms.map(({ shoulder, elbow, paw }) => {
      const turns = moments.map((moment) => armTurns(shoulder, elbow, paw, swung(pivot, paw, moment)));
      return { upper: turns.map(({ upper }) => turn(upper)), fore: turns.map(({ fore }) => turn(fore)) };
    }),
  };
}

/** A round robot vacuum seen from the side, with a little light and wheels: 100 x 34. */
export function robotVacuumSvg(tint: number): string {
  return `<svg viewBox="0 0 100 34" aria-hidden="true" focusable="false">${robotVacuumShapes(tint)}</svg>`;
}

function robotVacuumShapes(tint: number): string {
  const shells = ['#3a3f47', '#e9e9e4', '#5b6f8a', '#8a4b5b'] as const;
  const shell = shells[((tint % shells.length) + shells.length) % shells.length]!;
  return (
    `<g stroke="${INK}" stroke-width="1.6" stroke-linejoin="round">` +
    '<circle cx="22" cy="29" r="4.4" fill="#232323"/><circle cx="78" cy="29" r="4.4" fill="#232323"/>' +
    `<path d="M4 14 C4 6 96 6 96 14 L96 24 C96 30 4 30 4 24 Z" fill="${shell}"/>` +
    '<path d="M4 20 L96 20 L96 24 C96 30 4 30 4 24 Z" fill="#2a2d33"/>' +
    '<ellipse cx="50" cy="10" rx="20" ry="2.6" fill="rgba(255,255,255,0.35)" stroke="none"/></g>' +
    '<circle class="vacuum-light" cx="88" cy="15" r="2.2" fill="#6be38a"/>'
  );
}

/**
 * A mouse popping up out of a clue, laughing at us: big ears, eyes squeezed shut, a wide
 * grin, a paw over its tummy and one pointing. 40 x 40, its chin at the bottom.
 */
export function snickerMouseSvg(tint: number): string {
  const furs = [
    ['#a9a39b', '#e9b8bf'],
    ['#c8b39a', '#f0c3c8'],
    ['#8e8a86', '#e2a9b2'],
    ['#d9d2c7', '#f2c9ce'],
  ] as const;
  const [fur, pink] = furs[((tint % furs.length) + furs.length) % furs.length]!;
  const stroke = `stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"`;
  return (
    '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
    `<circle cx="9" cy="11" r="8" fill="${fur}" ${stroke}/><circle cx="9" cy="11" r="4.6" fill="${pink}"/>` +
    `<circle cx="31" cy="11" r="8" fill="${fur}" ${stroke}/><circle cx="31" cy="11" r="4.6" fill="${pink}"/>` +
    `<path d="M8 40 C8 30 12 24 20 24 C28 24 32 30 32 40 Z" fill="${fur}" ${stroke}/>` +
    `<ellipse cx="20" cy="22" rx="11" ry="10" fill="${fur}" ${stroke}/>` +
    `<path d="M13 19 Q15.5 16.5 18 19 M22 19 Q24.5 16.5 27 19" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>` +
    `<path d="M14 25 Q20 32 26 25 Z" fill="#7a2320" ${stroke}/>` +
    `<path d="M17 26 L17 27.6 M23 26 L23 27.6" stroke="#fff" stroke-width="1.6"/>` +
    `<circle cx="20" cy="23" r="1.6" fill="${pink}" ${stroke}/>` +
    `<path d="M13 24 L5 23 M13 26 L6 28 M27 24 L35 23 M27 26 L34 28" stroke="${INK}" stroke-width="0.7" opacity="0.7"/>` +
    `<ellipse cx="14" cy="35" rx="4" ry="3" fill="${fur}" ${stroke}/>` +
    `<path class="mouse-point" d="M28 35 L36 29" stroke="${fur}" stroke-width="4" stroke-linecap="round"/>` +
    '</svg>'
  );
}

/** A cat's head over the rim of a saucer's dome, happy and purring: 30 x 26. */
export function catHeadSvg(paint: number, mood: 'calm' | 'scared' | 'happy' = 'happy'): string {
  return `<svg viewBox="0 0 30 26" aria-hidden="true" focusable="false">${catFace(15, 15, 10, catCoat(paint), mood)}</svg>`;
}

/**
 * A cat pilot standing in a flight suit, waving: the saucers' crew, peeking out of the dome
 * or climbing out after a landing. 40 x 56; the `alien-arm` group is the one that waves.
 */
export function catPilotSvg(paint: number): string {
  const coat = catCoat(paint);
  const wide = coat.hair === 'long' ? 6.4 : coat.hair === 'sleek' ? 2.2 : 3.2;
  return (
    '<svg viewBox="0 0 40 56" aria-hidden="true" focusable="false">' +
    `<path d="M14 50 C4 50 2 40 6 36" fill="none" stroke="${coat.line}" stroke-width="${n(wide + 1.8)}" stroke-linecap="round"/>` +
    `<path d="M14 50 C4 50 2 40 6 36" fill="none" stroke="${coat.marks?.tail ?? coat.fur}" stroke-width="${wide}" stroke-linecap="round"/>` +
    tailTip('M14 50 C4 50 2 40 6 36', wide, coat.marks?.tip) +
    `<rect x="12" y="30" width="16" height="22" rx="6" fill="#5f7fb8" stroke="#33466e" stroke-width="1"/>` +
    `<g class="alien-arm"><path d="M27 36 L35 27" fill="none" stroke="#5f7fb8" stroke-width="3.6" stroke-linecap="round"/>` +
    `<circle cx="35.5" cy="26" r="2.8" fill="${coat.muzzle ?? coat.fur}" stroke="${coat.line}" stroke-width="0.8"/></g>` +
    `<path d="M13 36 L7 45" fill="none" stroke="#5f7fb8" stroke-width="3.6" stroke-linecap="round"/>` +
    `<circle cx="7" cy="45.5" r="2.6" fill="${coat.muzzle ?? coat.fur}" stroke="${coat.line}" stroke-width="0.8"/>` +
    catFace(20, 19, 11.5, coat) +
    '</svg>'
  );
}
