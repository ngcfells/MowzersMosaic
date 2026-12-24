/**
 * The flags of Pride, drawn 100 x 62. The Ally flag has black and white stripes and a rainbow "A" (owner asked for it by
 * name, 2026-12-23); checked, through a search, against <https://www.colorado.edu/cisc/pride-flag-guide> and
 * <https://symbolsage.com/?p=1847>.
 */
export const RAINBOW = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#1f55d8', '#750787'] as const;
export const FLAG_INK = '#2a1f3a';

/** Stripes from the top down. One that is twice as broad is in the list twice. */
export const STRIPES = {
  rainbow: RAINBOW,
  progress: RAINBOW,
  ally: ['#17151c', '#ffffff', '#17151c', '#ffffff', '#17151c', '#ffffff'],
  trans: ['#5bcefa', '#f5a9b8', '#ffffff', '#f5a9b8', '#5bcefa'],
  bi: ['#d60270', '#d60270', '#9b4f96', '#0038a8', '#0038a8'],
  lesbian: ['#d52d00', '#ff9a56', '#ffffff', '#d362a4', '#a30262'],
  pan: ['#ff218c', '#ffd800', '#21b1ff'],
  nonbinary: ['#fcf434', '#ffffff', '#9c59d1', '#2c2c2c'],
  ace: ['#17151c', '#a3a3a3', '#ffffff', '#800080'],
} as const satisfies Record<string, readonly string[]>;

export type PrideFlag = keyof typeof STRIPES;
export const PRIDE_FLAGS = Object.keys(STRIPES) as PrideFlag[];

const n = (value: number): string => value.toFixed(1);

/** The rainbow "A" of the Ally flag, in bands: two legs from one point, that part from `INNER` down. */
const [HIGH, INNER, SPREAD, GAP] = [62, 30, 38, 19] as const;
export function allyLetter(): string {
  const outer = (y: number) => (SPREAD * y) / HIGH;
  const inner = (y: number) => Math.max(0, (GAP * (y - INNER)) / (HIGH - INNER));
  return RAINBOW.map((color, index) => {
    const [top, bottom] = [(HIGH * index) / 6, (HIGH * (index + 1)) / 6];
    const bends = [top, ...(top < INNER && bottom > INNER ? [INNER] : []), bottom];
    const leg = (side: 1 | -1) =>
      `M${[...bends.map((y) => `${n(50 + side * inner(y))} ${n(y)}`), ...[bottom, top].map((y) => `${n(50 + side * outer(y))} ${n(y)}`)].join(' L')} Z`;
    return `<path d="${leg(-1)} ${leg(1)}" fill="${color}" stroke="${color}" stroke-width="0.5"/>`;
  }).join('');
}

/**
 * The five chevrons of the Progress flag, the outermost first; the last is the triangle at the pole. Order, shape and colors
 * as in the published drawing (checked 2026-12-24): <https://commons.wikimedia.org/wiki/File:LGBTQ%2B_rainbow_flag_Quasar_%22Progress%22_variant.svg>.
 * Each is parallel to the last, 8 nearer to the pole, and as steep as the first: 47.7 along for 46.6 up.
 */
const CHEVRONS = ['#17151c', '#613915', '#74d7ee', '#ffafc8', '#ffffff'] as const;
function chevron(color: string, index: number): string {
  const tip = 47.7 - index * 7.95;
  const half = (tip * 46.6) / 47.7;
  // One that is higher than the flag is cut off by its top and its foot.
  const cut = Math.max(0, tip * (1 - 31 / half));
  const top = Math.max(0, 31 - half);
  return `<path d="M0 ${n(top)} H${n(cut)} L${n(tip)} 31 L${n(cut)} ${n(62 - top)} H0 Z" fill="${color}"/>`;
}

function flagBody(kind: PrideFlag): string {
  const stripes = STRIPES[kind];
  const high = 62 / stripes.length;
  const bands = stripes.map((color, index) => `<path d="M0 ${n(index * high)} H100 V62 H0 Z" fill="${color}"/>`).join('');
  const more =
    kind === 'ally' ? allyLetter()
    : kind === 'progress' ? CHEVRONS.map(chevron).join('')
    : '';
  return `${bands}${more}<path d="M1 1 H99 V61 H1 Z" fill="none" stroke="${FLAG_INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
}

/** A flag, `wide` by 0.62 of it, with the pole's end of its top at (x, y). It flies to our right, or to our left. */
export function prideFlag(kind: PrideFlag, x: number, y: number, wide: number, way: 1 | -1 = 1): string {
  return `<g data-flag="${kind}" transform="translate(${n(x)} ${n(y)}) scale(${((way * wide) / 100).toFixed(3)} ${(wide / 100).toFixed(3)})">${flagBody(kind)}</g>`;
}

/**
 * Stripes that billow: the waves run along them. It fills a box that cuts off what is outside, and `runBillow` in pride.ts
 * moves the wide picture in it by one wave, over and over. Three waves show.
 */
export function billow(stripes: readonly string[]): string {
  const wave = (way: 1 | -1) => `q${way * 25} ${way * -7} ${way * 50} 0 t${way * 50} 0 ${`t${way * 50} 0 `.repeat(6)}`;
  const at = (index: number) => 5 + (90 * index) / stripes.length;
  const bands = stripes.map((color, index) => `<path d="M0 ${n(at(index))} ${wave(1)} V${n(at(index + 1))} q-25 7 -50 0 ${'t-50 0 '.repeat(7)}Z" fill="${color}" stroke="${color}" stroke-width="0.4"/>`).join('');
  const all = `M0 5 ${wave(1)} V95 q-25 7 -50 0 ${'t-50 0 '.repeat(7)}Z`;
  // The folds lean, and still repeat after 100 along the flag, as the waves do: (98.6² + 11.75²) / 98.6 = 100.
  const folds = '<defs><linearGradient id="pride-folds" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="98.6" y2="11.75" spreadMethod="repeat"><stop offset="0" stop-color="#ffffff" stop-opacity="0.05"/><stop offset="0.25" stop-color="#ffffff" stop-opacity="0.3"/><stop offset="0.6" stop-color="#1a0a2a" stop-opacity="0.2"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.05"/></linearGradient></defs>';
  return `<div class="pride-billow"><svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">${folds}${bands}<path d="${all}" fill="url(#pride-folds)"/></svg></div>`;
}

/**
 * A flag of the sea folk: blades of seaweed side by side on a stalk of kelp, with a barnacle on its top. Its foot is at
 * (0, 0), and it is 150 wide and 190 high.
 */
export function weedPrideFlag(kind: PrideFlag, x: number, y: number, size = 1): string {
  const stripes = STRIPES[kind];
  const high = 84 / stripes.length;
  const blades = stripes
    .map((color, index) => {
      const top = -184 + index * high;
      const end = 132 + ((index * 37) % 19);
      const dark = color === '#17151c' || color === '#2c2c2c';
      return `<path d="M2 ${n(top)} C36 ${n(top - 9)} 74 ${n(top + 9)} ${end} ${n(top - 2)} L${end + 9} ${n(top + high * 0.5)} L${end - 3} ${n(top + high)} C74 ${n(top + high + 9)} 36 ${n(top + high - 9)} 2 ${n(top + high)} Z" fill="${color}" stroke="#1d2f33" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 ${n(top + high * 0.5)} C36 ${n(top + high * 0.5 - 8)} 74 ${n(top + high * 0.5 + 8)} ${end - 4} ${n(top + high * 0.5 - 1)}" fill="none" stroke="${dark ? '#ffffff' : '#1d2f33'}" stroke-width="1.2" opacity="0.4"/>`;
    })
    .join('');
  const letter = kind === 'ally' ? `<g transform="translate(4 -184) scale(1.3 1.355)">${allyLetter()}<path d="M50 0 L12 62 H31 L50 30 L69 62 H88 Z" fill="none" stroke="#1d2f33" stroke-width="1.4" stroke-linejoin="round"/></g>` : '';
  return (
    `<g data-flag="${kind}" transform="translate(${n(x)} ${n(y)}) scale(${size})"><path d="M0 4 C-4 -56 4 -128 0 -188" fill="none" stroke="#1d1410" stroke-width="9" stroke-linecap="round"/><path d="M-1 2 C-5 -56 2 -128 -1 -184" fill="none" stroke="#7a5a44" stroke-width="4" stroke-linecap="round"/>` +
    `<g class="pride-weed">${blades}${letter}</g>` +
    '<g transform="translate(0 -196)"><path d="M-11 11 L-5 -6 C-2.4 -9 2.4 -9 5 -6 L11 11 C5 14 -5 14 -11 11 Z" fill="#e9e2d0" stroke="#5d5342" stroke-width="1.6" stroke-linejoin="round"/><path d="M-6 11 L-3 -5 M0 12 V-5 M6 11 L3 -5" stroke="#a89c84" stroke-width="1.5"/><ellipse cy="-6.4" rx="4.6" ry="2.3" fill="#4b4257"/></g></g>'
  );
}
