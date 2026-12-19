/**
 * The cats, dogs and mice that crew and visit the scenes. Original artwork, drawn as SVG
 * strings. The face helpers return bare SVG elements, to be put inside another drawing
 * (the pilot of a plane, the driver of a tank); the others return a whole <svg>.
 */

const INK = '#2b2420';

export interface FaceCoat {
  fur: string;
  line: string;
  /** Muzzle and chin; the fur when not given. */
  muzzle?: string;
  /** A second colour: a cat's ear and brow patch, a dog's ears. */
  mark?: string;
}

/** Cats: ginger, grey, black, tuxedo, cream, calico, siamese. */
export const CAT_FACES: readonly FaceCoat[] = [
  { fur: '#e8964a', line: '#6b3a16', mark: '#c0661f' },
  { fur: '#b1b0ab', line: '#383735', mark: '#6c6b66' },
  { fur: '#2e2c2a', line: '#0c0c0b', muzzle: '#3a3836' },
  { fur: '#262524', line: '#0e0e0d', muzzle: '#f8f6f1' },
  { fur: '#f6e3cf', line: '#5d4231', mark: '#dba97c' },
  { fur: '#fbf7ef', line: '#5d4231', mark: '#de8a3d' },
  { fur: '#efe3cf', line: '#45322a', mark: '#5b4334' },
];

/** Dogs: brown, black-and-tan, golden, spotted white, grey. */
export const DOG_FACES: readonly FaceCoat[] = [
  { fur: '#9c6a3f', line: '#3e2814', muzzle: '#d9b48a', mark: '#5e3a1c' },
  { fur: '#2f2a26', line: '#0e0c0b', muzzle: '#b7773e', mark: '#1b1816' },
  { fur: '#e0b263', line: '#6b4a1a', muzzle: '#f3dcae', mark: '#b98536' },
  { fur: '#f4efe6', line: '#5d544a', muzzle: '#fbf8f2', mark: '#3c3530' },
  { fur: '#8f939a', line: '#34373b', muzzle: '#c9ccd1', mark: '#5c6066' },
];

export function catCoat(paint: number): FaceCoat {
  return CAT_FACES[((paint % CAT_FACES.length) + CAT_FACES.length) % CAT_FACES.length]!;
}

export function dogCoat(paint: number): FaceCoat {
  return DOG_FACES[((paint % DOG_FACES.length) + DOG_FACES.length) % DOG_FACES.length]!;
}

const n = (value: number) => Number(value.toFixed(2)).toString();

/**
 * A cat's face looking at us, centred on (cx, cy) with head radius r: pointed ears, eyes,
 * a pink nose and whiskers. `mood` 'scared' gives wide eyes and an open mouth, 'happy'
 * closed, smiling eyes.
 */
export function catFace(
  cx: number,
  cy: number,
  r: number,
  coat: FaceCoat,
  mood: 'calm' | 'scared' | 'happy' = 'calm',
): string {
  const p = (dx: number, dy: number) => `${n(cx + dx * r)} ${n(cy + dy * r)}`;
  const stroke = `stroke="${coat.line}" stroke-width="${n(Math.max(0.6, r * 0.12))}" stroke-linejoin="round"`;
  const ear = (side: 1 | -1) =>
    `<path d="M${p(side * 0.92, -0.2)} L${p(side * 0.78, -1.25)} L${p(side * 0.18, -0.82)} Z" fill="${side === 1 && coat.mark ? coat.mark : coat.fur}" ${stroke}/>` +
    `<path d="M${p(side * 0.74, -0.42)} L${p(side * 0.7, -1.0)} L${p(side * 0.36, -0.78)} Z" fill="#f2a9b0"/>`;
  const eyeY = -0.05;
  const eyes =
    mood === 'happy'
      ? `<path d="M${p(-0.52, eyeY + 0.05)} Q${p(-0.34, eyeY - 0.18)} ${p(-0.16, eyeY + 0.05)} M${p(0.16, eyeY + 0.05)} Q${p(0.34, eyeY - 0.18)} ${p(0.52, eyeY + 0.05)}" fill="none" stroke="${INK}" stroke-width="${n(r * 0.11)}" stroke-linecap="round"/>`
      : mood === 'scared'
        ? `<circle cx="${n(cx - r * 0.36)}" cy="${n(cy + r * eyeY)}" r="${n(r * 0.24)}" fill="#fffbe8" stroke="${INK}" stroke-width="${n(r * 0.06)}"/>` +
          `<circle cx="${n(cx + r * 0.36)}" cy="${n(cy + r * eyeY)}" r="${n(r * 0.24)}" fill="#fffbe8" stroke="${INK}" stroke-width="${n(r * 0.06)}"/>` +
          `<circle cx="${n(cx - r * 0.36)}" cy="${n(cy + r * eyeY)}" r="${n(r * 0.08)}" fill="${INK}"/>` +
          `<circle cx="${n(cx + r * 0.36)}" cy="${n(cy + r * eyeY)}" r="${n(r * 0.08)}" fill="${INK}"/>`
        : `<ellipse cx="${n(cx - r * 0.34)}" cy="${n(cy + r * eyeY)}" rx="${n(r * 0.15)}" ry="${n(r * 0.2)}" fill="#c9d64a"/>` +
          `<ellipse cx="${n(cx + r * 0.34)}" cy="${n(cy + r * eyeY)}" rx="${n(r * 0.15)}" ry="${n(r * 0.2)}" fill="#c9d64a"/>` +
          `<ellipse cx="${n(cx - r * 0.34)}" cy="${n(cy + r * eyeY)}" rx="${n(r * 0.06)}" ry="${n(r * 0.17)}" fill="${INK}"/>` +
          `<ellipse cx="${n(cx + r * 0.34)}" cy="${n(cy + r * eyeY)}" rx="${n(r * 0.06)}" ry="${n(r * 0.17)}" fill="${INK}"/>`;
  const mouth =
    mood === 'scared'
      ? `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.52)}" rx="${n(r * 0.14)}" ry="${n(r * 0.17)}" fill="#7a2320"/>`
      : `<path d="M${p(-0.18, 0.42)} Q${p(-0.09, 0.52)} ${p(0, 0.4)} Q${p(0.09, 0.52)} ${p(0.18, 0.42)}" fill="none" stroke="${INK}" stroke-width="${n(r * 0.07)}" stroke-linecap="round"/>`;
  const whiskers = `<path d="M${p(-0.3, 0.3)} L${p(-1.15, 0.18)} M${p(-0.3, 0.38)} L${p(-1.1, 0.46)} M${p(0.3, 0.3)} L${p(1.15, 0.18)} M${p(0.3, 0.38)} L${p(1.1, 0.46)}" stroke="${coat.line}" stroke-width="${n(r * 0.05)}" stroke-linecap="round" opacity="0.8"/>`;
  const muzzle = coat.muzzle
    ? `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.38)}" rx="${n(r * 0.48)}" ry="${n(r * 0.36)}" fill="${coat.muzzle}"/>`
    : '';
  const patch = coat.mark
    ? `<path d="M${p(-0.2, -0.95)} Q${p(0, -0.6)} ${p(0.2, -0.95)} Z" fill="${coat.mark}"/>`
    : '';
  return (
    `<g class="pet-cat-face">${ear(-1)}${ear(1)}` +
    `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r)}" ry="${n(r * 0.9)}" fill="${coat.fur}" ${stroke}/>` +
    patch +
    muzzle +
    eyes +
    `<path d="M${p(-0.1, 0.22)} L${p(0.1, 0.22)} L${p(0, 0.34)} Z" fill="#e88a93"/>` +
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
 * of the crew's pictures on it, a different one from machine to machine.
 */
export function crewBadge(
  cx: number,
  cy: number,
  r: number,
  crew: 'cat' | 'dog',
  random: () => number = Math.random,
): string {
  const pictures = Object.entries(CREW_BADGES[crew]);
  const [name, picture] = pictures[Math.floor(random() * pictures.length)] ?? pictures[0]!;
  return (
    `<g class="crew-badge crew-badge-${crew}" data-badge="${name}">` +
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${crew === 'cat' ? '#fff6e3' : '#ffd66b'}" stroke="${INK}" stroke-width="1"/>` +
    `<g transform="translate(${n(cx)} ${n(cy)}) scale(${(r / 84).toFixed(4)})" fill="${INK}" stroke="none">` +
    picture +
    '</g></g>'
  );
}

/**
 * A frightened cat facing us, fur on end, legs splayed and flailing (the `critter-limb`
 * parts): the one a saucer beams up. 40 x 50.
 */
export function catRiderSvg(paint: number): string {
  const coat = catCoat(paint);
  const fill = `fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.3" stroke-linejoin="round"`;
  const leg = (d: string) => `<path class="critter-limb" d="${d}" ${fill}/>`;
  return (
    '<svg viewBox="0 0 40 50" aria-hidden="true" focusable="false">' +
    `<path d="M28 36 C38 34 40 22 36 14" fill="none" stroke="${coat.line}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M28 36 C38 34 40 22 36 14" fill="none" stroke="${coat.fur}" stroke-width="3.2" stroke-linecap="round"/>` +
    leg('M13 38 L7 47 L11 49 L17 40 Z') +
    leg('M27 38 L33 47 L29 49 L23 40 Z') +
    leg('M12 28 L2 22 L1 26 L11 33 Z') +
    leg('M28 28 L38 22 L39 26 L29 33 Z') +
    // Fur standing up along the back.
    `<path d="M11 26 L9 22 L13 24 L14 20 L17 23 L20 19 L23 23 L26 20 L27 24 L31 22 L29 26 L29 40 C29 44 11 44 11 40 Z" ${fill}/>` +
    (coat.muzzle ? `<ellipse cx="20" cy="35" rx="5.5" ry="6.5" fill="${coat.muzzle}"/>` : '') +
    catFace(20, 13, 10, coat, 'scared') +
    '</svg>'
  );
}

/**
 * A cat seen from the side, facing right, ready to run and pounce: 100 x 60, paws at the
 * bottom. The legs are `pet-leg` groups that swing about their tops.
 */
export function catSideSvg(paint: number): string {
  const coat = catCoat(paint);
  const fill = `fill="${coat.fur}" stroke="${coat.line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const leg = (x: number) =>
    `<path class="pet-leg" d="M${x - 4} 36 L${x + 4} 36 L${x + 3} 57 L${x - 4} 57 Z" ${fill}/>`;
  const head = catFace(78, 22, 12, coat);
  return (
    '<svg viewBox="0 0 100 60" aria-hidden="true" focusable="false">' +
    `<path class="pet-tail" d="M20 32 C6 30 4 14 12 6" fill="none" stroke="${coat.line}" stroke-width="7" stroke-linecap="round"/>` +
    `<path class="pet-tail" d="M20 32 C6 30 4 14 12 6" fill="none" stroke="${coat.fur}" stroke-width="4.4" stroke-linecap="round"/>` +
    leg(35) +
    leg(68) +
    `<path d="M16 32 C16 22 30 20 46 21 C60 22 70 24 72 32 C72 42 64 44 46 44 C28 44 16 42 16 32 Z" ${fill}/>` +
    (coat.mark ? `<path d="M36 22 L40 30 M46 21 L49 30 M56 22 L58 30" stroke="${coat.mark}" stroke-width="3" stroke-linecap="round"/>` : '') +
    (coat.muzzle ? `<path d="M58 30 C62 38 70 40 72 34 L72 30 Z" fill="${coat.muzzle}"/>` : '') +
    `<path class="pet-leg" d="M${24} 36 L${32} 36 L${32} 57 L${25} 57 Z" ${fill}/>` +
    `<path class="pet-leg" d="M${58} 36 L${66} 36 L${67} 57 L${60} 57 Z" ${fill}/>` +
    head +
    '</svg>'
  );
}

/**
 * A cat seen from above, facing up, for the hungry-cat game: 100 x 140 with
 * a body that runs on far below, so it still reaches the edge of the screen on a long lunge,
 * and a `hippo-snout` that folds back to open the mouth. We look down on its back: nose in front, ears and stripes behind.
 */
export function catTopSvg(paint: number): string {
  const coat = catCoat(paint);
  const pale = coat.muzzle ?? coat.fur;
  const stroke = `stroke="${coat.line}" stroke-width="2.4" stroke-linejoin="round"`;
  const stripes = (d: string, width: number) =>
    coat.mark
      ? `<path d="${d}" fill="none" stroke="${coat.mark}" stroke-width="${width}" stroke-linecap="round"/>`
      : '';
  const ear = (side: 1 | -1) => {
    const x = (dx: number) => 50 + side * dx;
    return (
      `<path d="M${x(40)} 88 L${x(50)} 128 L${x(14)} 114 Z" fill="${coat.mark ?? coat.fur}" ${stroke}/>` +
      `<path d="M${x(37)} 98 L${x(43)} 120 L${x(23)} 112 Z" fill="#e9a3ad"/>`
    );
  };
  const eye = (x: number) =>
    `<ellipse cx="${x}" cy="82" rx="9" ry="10" fill="#b9d25a" ${stroke}/>` +
    `<ellipse cx="${x}" cy="79" rx="2.8" ry="6.4" fill="${INK}"/>`;
  let back = '';
  for (let y = 146; y < 420; y += 24) back += `M22 ${y + 8} Q36 ${y} 44 ${y + 2} M78 ${y + 8} Q64 ${y} 56 ${y + 2} `;
  return (
    '<svg viewBox="0 0 100 140" aria-hidden="true" focusable="false">' +
    `<path d="M22 104 C8 130 5 170 5 220 L5 1500 L95 1500 L95 220 C95 170 92 130 78 104 Z" fill="${coat.fur}" ${stroke}/>` +
    stripes(back.trim(), 6) +
    `<path d="M17 78 L17 34 C17 14 34 8 50 8 C66 8 83 14 83 34 L83 78 Z" fill="${pale}" ${stroke}/>` +
    '<path d="M24 76 L24 35 C24 20 37 14 50 14 C63 14 76 20 76 35 L76 76 Z" fill="#8e2f43"/>' +
    '<path d="M35 76 L35 42 C35 29 65 29 65 42 L65 76 Z" fill="#f08a9b"/>' +
    `<path d="M29 28 L33 13 L39 23 Z M61 23 L67 13 L71 28 Z" fill="#fffdf2" stroke="${coat.line}" stroke-width="1.4" stroke-linejoin="round"/>` +
    '<g class="hippo-snout">' +
    `<path d="M26 25 L-6 14 M25 31 L-9 29 M26 37 L-6 43 M74 25 L106 14 M75 31 L109 29 M74 37 L106 43" stroke="${coat.line}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M11 86 L13 44 C14 18 32 6 50 6 C68 6 86 18 87 44 L89 86 Z" fill="${coat.fur}" ${stroke}/>` +
    `<ellipse cx="37" cy="27" rx="15" ry="14" fill="${pale}"/><ellipse cx="63" cy="27" rx="15" ry="14" fill="${pale}"/>` +
    `<path d="M41 10 C44 6 56 6 59 10 L50 20 Z" fill="#e88a93" stroke="${coat.line}" stroke-width="1.6" stroke-linejoin="round"/>` +
    stripes('M38 58 L38 48 M50 60 L50 44 M62 58 L62 48', 5) +
    '</g>' +
    ear(-1) +
    ear(1) +
    `<path d="M11 82 C11 66 89 66 89 82 L86 106 C84 126 16 126 14 106 Z" fill="${coat.fur}" ${stroke}/>` +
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

const TABARDS = [
  ['#b3202c', '#f4d35e'],
  ['#1f4e9c', '#f1f1ea'],
  ['#1f7a4d', '#f7c548'],
  ['#5d3a8e', '#e9e3f5'],
] as const;

/**
 * A capybara in its colours, one of the cat knights' steeds: 150 x 120, facing right, its
 * short legs the `mount-leg` parts that gallop.
 */
export function capybaraSvg(paint: number): string {
  const [one, two] = TABARDS[((paint % TABARDS.length) + TABARDS.length) % TABARDS.length]!;
  const fur = '#9a6a43';
  const dark = '#6e4a2c';
  const stroke = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const leg = (x: number, shade: string) =>
    `<path class="mount-leg" d="M${x - 6} 88 L${x + 6} 88 L${x + 5} 114 L${x - 6} 114 Z" fill="${shade}" ${stroke}/>`;
  return (
    '<svg viewBox="0 0 150 120" aria-hidden="true" focusable="false">' +
    leg(34, dark) +
    leg(96, dark) +
    `<path d="M18 74 C16 52 40 42 72 42 C104 42 118 54 118 74 C118 94 100 100 70 100 C40 100 20 96 18 74 Z" fill="${fur}" ${stroke}/>` +
    `<path d="M40 46 C52 42 92 42 100 48 L102 84 L38 84 Z" fill="${one}" ${stroke}/>` +
    `<path d="M48 46 L48 84 M70 44 L70 84 M92 46 L92 84" stroke="${two}" stroke-width="5"/>` +
    leg(46, fur) +
    leg(106, fur) +
    `<path d="M104 52 C108 38 128 36 140 42 C148 46 150 58 148 68 C146 78 136 80 124 78 C112 76 104 66 104 52 Z" fill="${fur}" ${stroke}/>` +
    `<ellipse cx="114" cy="40" rx="5" ry="4" fill="${dark}" ${stroke}/>` +
    `<circle cx="130" cy="52" r="2.4" fill="${INK}"/>` +
    `<path d="M144 60 L147 61 M143 66 L146 67" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` +
    '</svg>'
  );
}

/**
 * A robot vacuum dressed for the joust, the cat knights' other steed: 150 x 120, facing right,
 * with a saddle, a striped cloth in the knight's colours and a sweeping brush out in front
 * (`vacuum-brush`). The rider sits `VACUUM_SEAT` lower than on a capybara.
 */
export function joustVacuumSvg(paint: number): string {
  const [one, two] = TABARDS[((paint % TABARDS.length) + TABARDS.length) % TABARDS.length]!;
  const stroke = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  return (
    '<svg viewBox="0 0 150 120" aria-hidden="true" focusable="false">' +
    `<g class="vacuum-brush"><path d="M128 108 L146 116 M128 108 L150 110 M128 108 L138 118" ${stroke}/></g>` +
    `<svg x="4" y="68" width="138" height="47" viewBox="0 0 100 34">${robotVacuumShapes(paint)}</svg>` +
    `<path d="M38 72 C50 68 92 68 104 72 L107 96 L98 103 L89 96 L80 103 L71 96 L62 103 L53 96 L44 103 L35 96 Z" fill="${one}" ${stroke}/>` +
    `<path d="M50 72 L48 96 M71 70 L71 94 M92 72 L94 96" stroke="${two}" stroke-width="5"/>` +
    `<path d="M48 70 C46 60 54 62 58 65 L82 65 C88 60 94 60 92 70 Z" fill="#7a4a2a" ${stroke}/>` +
    '</svg>'
  );
}

/** How much lower a knight sits on a vacuum than on a capybara, as a share of the drawing's height. */
export const VACUUM_SEAT = 16 / 120;

/** The knights' coats, one for each tabard, so no two in a joust look alike. */
const KNIGHT_COATS = [1, 0, 5, 3] as const;

/**
 * A cat knight on the same 150 x 120 as its steed: a plumed helm between its ears, a
 * shield, and for a lance a very long pole with a feather toy dangling from the end (the
 * `knight-lance` group; the feathers are `knight-lance-tip`).
 */
export function catKnightSvg(paint: number): string {
  const pick = ((paint % TABARDS.length) + TABARDS.length) % TABARDS.length;
  const [one, two] = TABARDS[pick]!;
  const coat = catCoat(KNIGHT_COATS[pick]!);
  const stroke = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  return (
    '<svg viewBox="0 0 150 120" aria-hidden="true" focusable="false">' +
    `<path d="M58 30 C40 34 40 52 52 52" fill="none" stroke="${coat.line}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M58 30 C40 34 40 52 52 52" fill="none" stroke="${coat.fur}" stroke-width="3.6" stroke-linecap="round"/>` +
    `<path d="M62 46 L76 50 L80 70 L88 74 L86 78 L74 76 L66 56 Z" fill="${coat.fur}" ${stroke}/>` +
    `<path d="M56 14 C62 10 78 10 82 16 L80 50 L56 50 Z" fill="${one}" ${stroke}/>` +
    `<path d="M68 12 L68 50 M57 30 L81 30" stroke="${two}" stroke-width="4"/>` +
    catFace(69, 2, 12, coat) +
    `<path d="M58 -4 C62 -12 76 -12 80 -4 L80 -1 C74 -6 64 -6 58 -1 Z" fill="#c9ced6" ${stroke}/>` +
    `<path d="M69 -10 C66 -20 74 -26 80 -22 C74 -20 72 -16 71 -10 Z" fill="${two}" ${stroke}/>` +
    '<g class="knight-lance">' +
    `<path d="M38 34 L196 26" stroke="#8a5a2e" stroke-width="3.4" stroke-linecap="round"/>` +
    `<path d="M196 26 C200 30 202 36 200 42" fill="none" stroke="#3b3b3b" stroke-width="1" />` +
    '<g class="knight-lance-tip">' +
    '<path d="M200 42 C192 50 192 60 198 66 C200 58 202 50 200 42 Z" fill="#e24a6a"/>' +
    '<path d="M200 42 C206 50 210 58 206 66 C202 58 200 50 200 42 Z" fill="#3fb7c9"/>' +
    '<path d="M200 42 C198 52 200 62 202 70 C203 60 203 50 200 42 Z" fill="#f2c230"/>' +
    '<circle cx="200" cy="42" r="2.2" fill="#3b3b3b"/></g>' +
    `<circle cx="78" cy="34" r="4" fill="${coat.fur}" ${stroke}/></g>` +
    `<path d="M74 24 L96 24 C97 42 90 52 85 56 C79 52 73 42 74 24 Z" fill="${one}" ${stroke}/>` +
    `<path d="M85 25 L85 54 M75 36 L95 36" stroke="${two}" stroke-width="4"/>` +
    '</svg>'
  );
}

/**
 * A cat sitting up and looking straight at us, tail curled round: 50 x 64, paws at the
 * bottom. Its right paw (on our right) is the `pet-paw` group, which swats sideways.
 */
export function catSitSvg(paint: number): string {
  const coat = catCoat(paint);
  const fill = `fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
  const chest = coat.muzzle ?? coat.fur;
  return (
    '<svg viewBox="0 0 50 64" aria-hidden="true" focusable="false">' +
    `<path d="M38 60 C50 60 50 46 44 42" fill="none" stroke="${coat.line}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M38 60 C50 60 50 46 44 42" fill="none" stroke="${coat.fur}" stroke-width="3.8" stroke-linecap="round"/>` +
    `<path d="M14 30 C8 40 6 52 9 60 C12 63 38 63 41 60 C44 52 42 40 36 30 Z" ${fill}/>` +
    `<path d="M19 34 C17 44 18 54 25 58 C32 54 33 44 31 34 Z" fill="${chest}" opacity="0.9"/>` +
    (coat.mark ? `<path d="M10 46 L15 47 M9 52 L14 52 M40 46 L35 47 M41 52 L36 52" stroke="${coat.mark}" stroke-width="2.4" stroke-linecap="round"/>` : '') +
    `<ellipse cx="19" cy="61" rx="4.6" ry="3" fill="${chest}" stroke="${coat.line}" stroke-width="1.4"/>` +
    `<g class="pet-paw"><path d="M29 40 L33 40 L34 58 L29 58 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<ellipse cx="31.6" cy="60.6" rx="4.6" ry="3" fill="${chest}" stroke="${coat.line}" stroke-width="1.4"/></g>` +
    catFace(25, 20, 13, coat) +
    '</svg>'
  );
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
  return (
    '<svg viewBox="0 0 40 56" aria-hidden="true" focusable="false">' +
    `<path d="M14 50 C4 50 2 40 6 36" fill="none" stroke="${coat.line}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M14 50 C4 50 2 40 6 36" fill="none" stroke="${coat.fur}" stroke-width="3.2" stroke-linecap="round"/>` +
    `<rect x="12" y="30" width="16" height="22" rx="6" fill="#5f7fb8" stroke="#33466e" stroke-width="1"/>` +
    `<g class="alien-arm"><path d="M27 36 L35 27" fill="none" stroke="#5f7fb8" stroke-width="3.6" stroke-linecap="round"/>` +
    `<circle cx="35.5" cy="26" r="2.8" fill="${coat.fur}" stroke="${coat.line}" stroke-width="0.8"/></g>` +
    `<path d="M13 36 L7 45" fill="none" stroke="#5f7fb8" stroke-width="3.6" stroke-linecap="round"/>` +
    `<circle cx="7" cy="45.5" r="2.6" fill="${coat.fur}" stroke="${coat.line}" stroke-width="0.8"/>` +
    catFace(20, 19, 11.5, coat) +
    '</svg>'
  );
}
