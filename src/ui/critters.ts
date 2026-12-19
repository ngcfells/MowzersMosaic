/**
 * Drawings used by more than one scene: the animals and people the saucers beam up, and the
 * balloons, biplanes and hippos of their own scenes. Original artwork. Everything
 * faces right unless it says otherwise. `critter-limb` parts swing about their top.
 */

import { catCoat, catFace, pawBadge } from './pets';

const INK = '#2b2420';

export const GOAT_SVG =
  '<svg viewBox="0 0 60 50" aria-hidden="true" focusable="false">' +
  `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">` +
  '<rect class="critter-limb" x="13" y="30" width="4.5" height="17" rx="2" fill="#d8cdbb"/>' +
  '<rect class="critter-limb" x="20" y="31" width="4.5" height="16" rx="2" fill="#efe7da"/>' +
  '<rect class="critter-limb" x="33" y="31" width="4.5" height="16" rx="2" fill="#d8cdbb"/>' +
  '<rect class="critter-limb" x="39" y="30" width="4.5" height="17" rx="2" fill="#efe7da"/>' +
  '<path d="M10 20 L3 11 L12 15 Z" fill="#efe7da"/>' +
  '<rect x="8" y="16" width="37" height="18" rx="8" fill="#f6f0e6"/>' +
  '<path d="M36 22 L42 6 L51 10 L45 28 Z" fill="#f6f0e6"/>' +
  '<path d="M42 5 C45 1 52 2 54 8 L59 15 C58 19 53 19 50 16 L42 13 Z" fill="#f6f0e6"/>' +
  '<path d="M45 4 C42 -3 36 -5 31 -2 C36 -1 39 3 41 7 Z" fill="#a08a6c"/>' +
  '<path d="M41 8 L33 10 L40 13 Z" fill="#e3d6c2"/>' +
  '<path d="M52 18 L52 26 L49 18 Z" fill="#d8cdbb"/></g>' +
  `<circle cx="50" cy="8.5" r="1.5" fill="${INK}"/>` +
  '</svg>';

export const HORSE_SVG =
  '<svg viewBox="0 0 76 62" aria-hidden="true" focusable="false">' +
  `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">` +
  '<path d="M10 24 C1 26 1 38 4 46 C8 40 8 34 14 30 Z" fill="#4a3020"/>' +
  '<path class="critter-limb" d="M14 36 L21 36 L19 59 L14 59 Z" fill="#80512f"/>' +
  '<path class="critter-limb" d="M22 38 L28 38 L27 59 L22 59 Z" fill="#9c683f"/>' +
  '<path class="critter-limb" d="M40 38 L46 38 L46 59 L41 59 Z" fill="#80512f"/>' +
  '<path class="critter-limb" d="M47 36 L53 36 L54 59 L49 59 Z" fill="#9c683f"/>' +
  '<rect x="10" y="19" width="44" height="22" rx="10" fill="#a8734a"/>' +
  '<path d="M42 26 L52 5 L62 9 L54 32 Z" fill="#a8734a"/>' +
  '<path d="M52 4 C57 0 63 3 65 8 L73 17 C73 22 67 23 64 19 L55 14 Z" fill="#a8734a"/>' +
  '<path d="M55 3 L54 -4 L60 2 Z" fill="#a8734a"/>' +
  '<path d="M54 1 C45 3 39 14 39 24 C44 21 47 15 52 9 Z" fill="#4a3020"/>' +
  '<path d="M68 14 L73 18 C72 22 67 23 64 19 Z" fill="#e8cfb4"/></g>' +
  `<circle cx="61" cy="8.5" r="1.6" fill="${INK}"/>` +
  '</svg>';

const LOOKS = [
  { skin: '#f0c49c', hair: '#4a3020', top: '#c8453b', legs: '#35506e', hat: '' },
  { skin: '#8d5a3a', hair: '#1f1713', top: '#f0b429', legs: '#4b4b55', hat: '' },
  { skin: '#e3ab7e', hair: '#b5651d', top: '#3c8d7d', legs: '#5a4636', hat: 'straw' },
  { skin: '#c98e62', hair: '#2b2420', top: '#7b5ea7', legs: '#2f4858', hat: '' },
  { skin: '#f3d1b0', hair: '#d9d4cc', top: '#4f86c6', legs: '#6b6459', hat: '' },
  { skin: '#6e4630', hair: '#15100d', top: '#e07a3f', legs: '#3d405b', hat: 'straw' },
] as const;
export const PERSON_LOOKS = LOOKS.length;

/** Someone facing us, mouth open, arms and legs flailing. */
export function personSvg(look: number): string {
  const { skin, hair, top, legs, hat } = LOOKS[look % LOOKS.length] ?? LOOKS[0];
  return (
    '<svg viewBox="0 0 36 60" aria-hidden="true" focusable="false">' +
    `<g stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">` +
    `<path class="critter-limb" d="M12 36 L17.6 36 L16 57 L10 57 Z" fill="${legs}"/>` +
    `<path class="critter-limb" d="M18.4 36 L24 36 L26 57 L20 57 Z" fill="${legs}"/>` +
    `<path class="critter-limb is-arm" d="M12 22 L3 9 L-1 11 L9 28 Z" fill="${skin}"/>` +
    `<path class="critter-limb is-arm" d="M24 22 L33 9 L37 11 L27 28 Z" fill="${skin}"/>` +
    `<rect x="10" y="19" width="16" height="20" rx="5" fill="${top}"/>` +
    `<circle cx="18" cy="10" r="8.4" fill="${skin}"/>` +
    `<path d="M9.4 10 C8 -1 28 -1 26.6 10 C23 5 13 5 9.4 10 Z" fill="${hair}"/>` +
    (hat === 'straw'
      ? '<path d="M3 5 C12 1 24 1 33 5 C24 8 12 8 3 5 Z M11 3 C12 -6 24 -6 25 3 Z" fill="#e6c46a"/>'
      : '') +
    '</g>' +
    `<circle cx="14.8" cy="9.6" r="1.4" fill="${INK}"/><circle cx="21.2" cy="9.6" r="1.4" fill="${INK}"/>` +
    '<ellipse cx="18" cy="14.6" rx="2.2" ry="2.6" fill="#7a2320"/>' +
    '</svg>'
  );
}

/* ---------------------------------------------------------------- balloons */

const ENVELOPES = [
  ['#e4572e', '#ffc145'],
  ['#2a7f9e', '#f2f4e8'],
  ['#7b4fa3', '#ff8fa3'],
  ['#2f9e6b', '#ffe08a'],
  ['#d7263d', '#f7f2ea'],
  ['#23518f', '#f4a340'],
] as const;

const ENVELOPE = 'M40 2 C64 2 78 20 78 41 C78 60 62 72 53 84 L27 84 C18 72 2 60 2 41 C2 20 16 2 40 2 Z';

/** A plain envelope in one colour, with a pattern on it and the outline over the pattern's ends. */
function envelope(fill: string, pattern: string): string {
  return (
    `<path d="${ENVELOPE}" fill="${fill}"/>${pattern}` +
    `<path d="${ENVELOPE}" fill="none" stroke="${INK}" stroke-width="1.5"/>`
  );
}

/** Bold stripes from top to bottom. */
function stripes(one: string, two: string): string {
  return (
    `<path d="M40 2 C52 8 57 22 57 41 C57 60 51 72 47 84 L33 84 C29 72 23 60 23 41 C23 22 28 8 40 2 Z" fill="${two}"/>` +
    `<path d="M40 2 C45 10 47 24 47 41 C47 60 45 72 43 84 L37 84 C35 72 33 60 33 41 C33 24 35 10 40 2 Z" fill="${one}"/>`
  );
}

/** A balloon in the shape of a cat's head, ears and all. */
function catHeadEnvelope(paint: number): string {
  const coat = catCoat(paint);
  return (
    `<path d="M14 62 L27 84 L53 84 L66 62 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2" stroke-linejoin="round"/>` +
    catFace(40, 44, 35, coat)
  );
}

/** The cat balloons: two heads, a paw print, tabby and calico fur, and a ball of yarn. */
const CAT_ENVELOPES: readonly (() => string)[] = [
  () => catHeadEnvelope(0),
  () => envelope('#2a7f9e', stripes('#2a7f9e', '#f2f4e8') + pawBadge(40, 41, 25, 'cat')),
  () =>
    envelope(
      '#b1b0ab',
      '<path d="M34 3 L36 22 L40 5 L44 22 L46 3 Z M6 26 L27 32 L3 36 Z M2 43 L25 46 L5 53 Z M9 59 L28 60 L17 69 Z ' +
        'M74 26 L53 32 L77 36 Z M78 43 L55 46 L75 53 Z M71 59 L52 60 L63 69 Z M33 84 L36 70 L40 82 L44 70 L47 84 Z" fill="#5d5c57"/>',
    ),
  () => catHeadEnvelope(3),
  () =>
    envelope(
      '#fbf7ef',
      '<path d="M40 2 C58 2 70 12 75 26 C66 38 52 34 47 24 C43 16 34 12 40 2 Z M5 53 C16 46 28 54 27 66 L22 76 C14 69 8 62 5 53 Z" fill="#de8a3d"/>' +
        '<path d="M3 32 C6 20 14 10 24 6 C32 14 30 26 20 32 C14 36 8 36 3 32 Z M76 52 C66 46 50 50 50 62 C50 70 56 74 60 75 C68 67 74 61 76 52 Z" fill="#3a3532"/>',
    ),
  () =>
    envelope(
      '#e0567e',
      '<path d="M8 24 C28 12 54 12 72 24 M3 36 C26 22 56 22 77 36 M3 48 C26 34 54 34 77 48 M14 12 C34 26 48 50 48 83 M6 24 C26 36 38 56 38 83 M3 44 C16 52 26 66 28 83 ' +
        'M66 12 C70 34 64 60 52 82" fill="none" stroke="#a83258" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M66 66 C76 72 66 80 74 88 C80 95 70 100 75 108" fill="none" stroke="#e0567e" stroke-width="2.4" stroke-linecap="round"/>',
    ),
];

/**
 * A hot-air balloon with a basket; 80 x 120, the basket's floor at the bottom. `index` is its
 * place among those in the air: every other one, the first included, is a cat balloon, and no
 * two of those are alike.
 */
export function hotAirSvg(paint: number, index: number): string {
  const [one, two] = ENVELOPES[paint % ENVELOPES.length] ?? ENVELOPES[0];
  const cat = index % 2 === 0 ? CAT_ENVELOPES[(paint - index / 2) % CAT_ENVELOPES.length] : undefined;
  return (
    `<svg ${cat ? 'class="cat-balloon" ' : ''}viewBox="0 0 80 120" aria-hidden="true" focusable="false">` +
    `<path d="M27 82 L32 103 M53 82 L48 103 M36 84 L36 103 M44 84 L44 103" stroke="${INK}" stroke-width="1" fill="none"/>` +
    '<path class="balloon-flame" d="M40 76 C34 86 37 94 40 95 C43 94 46 86 40 76 Z" fill="#ffb627"/>' +
    (cat
      ? cat()
      : envelope(one, stripes(one, two)) +
        '<path d="M12 34 C13 20 22 11 31 8" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="3" stroke-linecap="round"/>') +
    `<rect x="26" y="81" width="28" height="4.5" rx="2" fill="${two}" stroke="${INK}" stroke-width="1"/>` +
    '<circle cx="36" cy="100" r="3.4" fill="#e3ab7e"/><circle cx="45" cy="99.4" r="3.4" fill="#8d5a3a"/>' +
    `<path d="M30 103 L50 103 L48 118 C48 120 32 120 32 118 Z" fill="#a4703f" stroke="${INK}" stroke-width="1.4"/>` +
    '<path d="M31 108 L49 108 M31.5 113 L48.5 113" stroke="#704823" stroke-width="1.2"/>' +
    '</svg>'
  );
}

export const SANDBAG_SVG =
  '<svg viewBox="0 0 24 28" aria-hidden="true" focusable="false">' +
  `<path d="M9 7 C2 12 1 26 5 27 L19 27 C23 26 22 12 15 7 Z" fill="#c9a56b" stroke="${INK}" stroke-width="1.5"/>` +
  `<path d="M8 7 L16 7 L18 2 L12 4 L6 2 Z" fill="#b08a50" stroke="${INK}" stroke-width="1.3"/>` +
  '<path d="M8 7 L16 7" stroke="#7a2320" stroke-width="2.4"/></svg>';

/* ---------------------------------------------------------------- biplanes */

const PLANES = [
  ['#c8312b', '#f5e6c8'],
  ['#2f6db3', '#ffd34f'],
  ['#e8a11c', '#39424e'],
  ['#3b8f5a', '#f7f2ea'],
] as const;
export const PLANE_PAINTS = PLANES.length;

/** A biplane with a cat pilot in a scarf and goggles; 120 x 60. */
export function biplaneSvg(paint: number): string {
  const [body, wing] = PLANES[paint % PLANES.length] ?? PLANES[0];
  return (
    '<svg viewBox="0 0 120 60" aria-hidden="true" focusable="false">' +
    `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round">` +
    `<path d="M4 12 L14 12 L24 28 L6 30 Z" fill="${wing}"/>` +
    '<path class="plane-scarf" d="M52 17 C44 13 38 20 30 15 L31 20 C39 24 45 19 52 21 Z" fill="#fff"/>' +
    catFace(54, 17, 6.4, catCoat(paint)) +
    `<path d="M47.6 13.4 L60.4 13.4" stroke="#5a3a22" stroke-width="1.6"/>` +
    '<circle cx="51.8" cy="13.4" r="1.9" fill="#bfe3f2" stroke="#5a3a22" stroke-width="0.8"/>' +
    '<circle cx="56.2" cy="13.4" r="1.9" fill="#bfe3f2" stroke="#5a3a22" stroke-width="0.8"/>' +
    `<path d="M6 30 L48 22 L92 21 C102 21 106 26 106 31 C106 37 102 41 92 41 L50 41 Z" fill="${body}"/>` +
    `<path d="M92 21 C102 21 106 26 106 31 C106 37 102 41 92 41 Z" fill="#59616b"/>` +
    '<path d="M66 10 L62 40 M86 10 L82 40" fill="none" stroke-width="2"/>' +
    `<rect x="56" y="5" width="40" height="6" rx="3" fill="${wing}"/>` +
    `<rect x="50" y="38" width="42" height="6" rx="3" fill="${wing}"/>` +
    '<path d="M74 44 L70 52 M78 44 L82 52" fill="none" stroke-width="2"/>' +
    '<circle cx="76" cy="54" r="5" fill="#33302d"/><circle cx="76" cy="54" r="1.8" fill="#bbb"/></g>' +
    pawBadge(73.3, 29.8, 7.4, 'cat') +
    '<ellipse class="plane-prop" cx="109" cy="31" rx="2.6" ry="20" fill="rgba(60,60,60,0.35)"/>' +
    `<circle cx="108" cy="31" r="3" fill="${INK}"/>` +
    '</svg>'
  );
}

/* ------------------------------------------------------------- helicopters */

const HELICOPTERS = [
  ['#5f7f4e', '#3f5a33'],
  ['#d7423a', '#f4efe4'],
  ['#3f74b5', '#f2c230'],
  ['#e08b2c', '#54423a'],
] as const;

/** A helicopter with a glass nose and skids, a cat in the cockpit; 120 x 60. */
export function helicopterSvg(paint: number): string {
  const [body, trim] = HELICOPTERS[paint % HELICOPTERS.length] ?? HELICOPTERS[0];
  return (
    '<svg viewBox="0 0 120 60" aria-hidden="true" focusable="false">' +
    `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M2 12 L12 10 L18 24 L9 27 Z" fill="${trim}"/>` +
    `<path d="M8 22 L58 18 L58 34 L12 28 Z" fill="${body}"/>` +
    '<path d="M62 46 L60 54 M88 46 L92 54 M50 55 L100 55 C104 55 106 53 106 51" fill="none" stroke-width="2.4"/>' +
    `<path d="M50 18 C56 12 84 11 94 18 C104 24 110 32 108 38 C106 46 96 47 84 47 L64 47 C52 47 46 38 46 28 Z" fill="${body}"/>` +
    '<path d="M82 16 C92 16 106 27 107 35 L84 35 Z" fill="#bfe3f2"/>' +
    '</g>' +
    catFace(91.6, 28, 5.6, catCoat(paint + 2)) +
    `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M49 38 L107 38" stroke="${trim}" stroke-width="4"/>` +
    '<rect x="70" y="4" width="5" height="11" fill="#59616b"/></g>' +
    pawBadge(65, 26.4, 8.4, 'cat') +
    `<rect class="heli-rotor" x="16" y="1" width="113" height="4" rx="2" fill="rgba(45,45,45,0.75)"/>` +
    '<ellipse class="heli-tail-rotor" cx="9" cy="19" rx="10" ry="10" fill="rgba(60,60,60,0.35)"/>' +
    '</svg>'
  );
}

/* ---------------------------------------------------------------- hippos */

const HIPPOS = [
  ['#e8639b', '#c2477c'],
  ['#f2a33a', '#cc7f1d'],
  ['#54b56a', '#36904b'],
  ['#4e9bd9', '#2f76b0'],
] as const;

/**
 * A hippo from above, facing up; 100 x 140 with a body that runs on far below, so it still
 * reaches the edge of the screen on a long lunge. The snout folds back to open the mouth.
 */
export function hippoSvg(paint: number): string {
  const [skin, shade] = HIPPOS[paint % HIPPOS.length] ?? HIPPOS[0];
  return (
    '<svg viewBox="0 0 100 140" aria-hidden="true" focusable="false">' +
    `<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">` +
    `<path d="M22 104 C6 130 2 170 2 220 L2 1500 L98 1500 L98 220 C98 170 94 130 78 104 Z" fill="${skin}"/>` +
    `<path d="M14 78 L14 26 C14 6 32 0 50 0 C68 0 86 6 86 26 L86 78 Z" fill="${shade}"/>` +
    '<path d="M21 76 L21 28 C21 13 35 8 50 8 C65 8 79 13 79 28 L79 76 Z" fill="#8e2f43"/>' +
    '<path d="M34 76 L34 42 C34 30 66 30 66 42 L66 76 Z" fill="#f08a9b" stroke-width="1.6"/>' +
    '<path d="M24 24 L31 14 L35 25 Z M65 25 L69 14 L76 24 Z M43 18 L49 10 L49 19 Z M51 19 L51 10 L57 18 Z" fill="#fffdf2" stroke-width="1.4"/>' +
    '<g class="hippo-snout">' +
    `<path d="M12 84 L12 34 C10 10 28 4 50 4 C72 4 90 10 88 34 L88 84 Z" fill="${skin}"/>` +
    `<ellipse cx="34" cy="20" rx="5" ry="7" fill="${shade}"/><ellipse cx="66" cy="20" rx="5" ry="7" fill="${shade}"/></g>` +
    `<ellipse cx="17" cy="112" rx="9" ry="12" fill="${shade}"/><ellipse cx="83" cy="112" rx="9" ry="12" fill="${shade}"/>` +
    `<path d="M16 80 C16 66 84 66 84 80 L84 108 C84 128 16 128 16 108 Z" fill="${skin}"/>` +
    '<circle cx="33" cy="84" r="10" fill="#fff"/><circle cx="67" cy="84" r="10" fill="#fff"/></g>' +
    `<circle cx="34" cy="80" r="4.6" fill="${INK}"/><circle cx="66" cy="80" r="4.6" fill="${INK}"/>` +
    '</svg>'
  );
}
