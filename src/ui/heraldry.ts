/**
 * The coats of arms of the ten cat knights. Each is drawn twice: as low pixel art on a heater
 * shield, small enough to carry, and in full on a tournament banner. Original artwork, as
 * SVG strings.
 */
import { CREW_BADGES, coatNamed } from './pets';
import { tailOnBody, tailRoot } from './tabby-marks';

const INK = '#2b2420';

/** How the steed's cloth is patterned, in the two main colours of the arms. */
export type ClothPattern =
  | 'halved'
  | 'bends'
  | 'lozenges'
  | 'checks'
  | 'bars'
  | 'pales'
  | 'quarters'
  | 'chevrons'
  | 'roundels'
  | 'trellis';

export interface Livery {
  name: string;
  /** The colour of the shield. */
  field: string;
  /** The main colour of the picture on it. */
  charge: string;
  /** A third colour, for small things: a sword, a crown, a band. */
  accent: string;
  /** The cloth's pattern, and the colour that goes with the field on it. */
  cloth: ClothPattern;
  clothColor: string;
  /** The knight's coat, an index of `CAT_FACES`. No two alike. */
  coat: number;
}

export const LIVERIES: readonly Livery[] = [
  { name: 'The Mouse Rampant', field: '#b3202c', charge: '#c3c7cf', accent: '#f2c230', cloth: 'halved', clothColor: '#c3c7cf', coat: 1 },
  { name: 'The Cat\u2019s Paw Sinister', field: '#2447b3', charge: '#f2c230', accent: '#fff3c4', cloth: 'bends', clothColor: '#f2c230', coat: 0 },
  { name: 'The Catnip Leaf', field: '#236b3a', charge: '#eef0ea', accent: '#b57be6', cloth: 'lozenges', clothColor: '#eef0ea', coat: 5 },
  { name: 'The Snarling Cougar', field: '#dfa32c', charge: '#b5692a', accent: '#4a2a12', cloth: 'checks', clothColor: '#96521f', coat: 3 },
  { name: 'The Classic Lion', field: '#701a2e', charge: '#f0bf2e', accent: '#3f7fe0', cloth: 'bars', clothColor: '#f0bf2e', coat: 4 },
  { name: 'The Pouncing Lynx', field: '#1d1b1f', charge: '#e6e8ec', accent: '#e8b730', cloth: 'pales', clothColor: '#e6e8ec', coat: coatNamed('spotted tabby') },
  { name: 'The Sleeping Tabby', field: '#79c1ea', charge: '#e8852e', accent: '#f2c230', cloth: 'quarters', clothColor: '#e8852e', coat: coatNamed('silver tabby') },
  { name: 'The Crossed Fishbones', field: '#3d4046', charge: '#f4f2ea', accent: '#f2c230', cloth: 'chevrons', clothColor: '#f4f2ea', coat: coatNamed('blue') },
  { name: 'The Ball of Yarn & Needles', field: '#4a2378', charge: '#f0bf2e', accent: '#c9ced6', cloth: 'roundels', clothColor: '#f0bf2e', coat: 6 },
  { name: 'The Cheshire Crescent', field: '#141c4a', charge: '#d9dee8', accent: '#ffe27a', cloth: 'trellis', clothColor: '#d9dee8', coat: 2 },
];

/** Any whole number as an index of `LIVERIES`. */
export function liveryIndex(livery: number): number {
  const count = LIVERIES.length;
  return ((Math.trunc(livery) % count) + count) % count;
}

export function liveryOf(livery: number): Livery {
  return LIVERIES[liveryIndex(livery)]!;
}

/* ---------------------------------------------------------------- the shields, in pixels */

/** The shield is this many squares across and down. */
export const SHIELD_COLS = 15;
export const SHIELD_ROWS = 18;

/** How many squares each row of the heater is short of the full width, on either side. */
const SHIELD_INSET = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 3, 4, 5, 6] as const;

interface PixelArms {
  /** What each letter of the map paints; a dot is the field. */
  colors: Record<string, string>;
  /** Eighteen rows of fifteen squares. The rim is inked over the outermost ones. */
  map: readonly string[];
}

const PIXEL_ARMS: readonly PixelArms[] = [
  {
    // A mouse on its hind legs, a sword held up before it.
    colors: { m: '#c3c7cf', w: '#eceef2', p: '#f2a7b8', g: '#f2c230', k: INK },
    map: [
      '...............',
      '..g............',
      '..g....mm.mm...',
      '..g...mpmmppm..',
      '..g...mmmmppm..',
      '..g..mmmmmmm...',
      '..g.pmkmmmm....',
      '..g..mmmmmm..p.',
      '.ggg..mmmmm..p.',
      '..gmmmmwwmmm.p.',
      '..g...mwwmmm.p.',
      '......mwwmmmp..',
      '.....mmmmmmp...',
      '.....mm.mmm....',
      '....mmm.mm.....',
      '...............',
      '...............',
      '...............',
    ],
  },
  {
    // A paw print leaning to the left, claws out.
    colors: { g: '#f2c230', w: '#fff3c4' },
    map: [
      '...............',
      '.......w.......',
      '........w......',
      '...w....gg..w..',
      '....w...gg..w..',
      '....gg..gg.gg..',
      '....gg.....gg..',
      '.w..gg.....gg..',
      '..w............',
      '..gg...gggg....',
      '..gg..gggggg...',
      '..gg..gggggg...',
      '......gggggg...',
      '.......gggg....',
      '...............',
      '...............',
      '...............',
      '...............',
    ],
  },
  {
    // A saw-edged leaf between three blossoms.
    colors: { w: '#eef0ea', s: '#a9c1a2', p: '#b57be6', y: '#f6e27a' },
    map: [
      '...............',
      '..p.........p..',
      '.pyp...w...pyp.',
      '..p...www...p..',
      '....wwwswww....',
      '.....wwsww.....',
      '...wwswswsww...',
      '...wwwssswww...',
      '..wwswwswwsww..',
      '...wwswswsww...',
      '..wwwwssswwww..',
      '....wwwswww....',
      '......wsw......',
      '.......s.......',
      '.......p.......',
      '......pyp......',
      '.......p.......',
      '...............',
    ],
  },
  {
    // A cougar's head, looking at us and snarling.
    colors: { t: '#b5692a', d: '#4a2a12', p: '#e9b48a', w: '#fbf3e2', r: '#c22a2e', y: '#ffe04a', k: INK },
    map: [
      '...............',
      '...............',
      '..dd.......dd..',
      '.dttd.....dttd.',
      '.dtptdddddtptd.',
      '.dtttttttttttd.',
      '.dkkktttttkkkd.',
      '.dtykktttkkytd.',
      '.dttttwkwttttd.',
      '.dtttwwkwwtttd.',
      '..dtwwwkwwwtd..',
      '..dtwkkkkkwtd..',
      '...dwwrrrwwd...',
      '....dwrrrwd....',
      '.....dwwwd.....',
      '......ddd......',
      '...............',
      '...............',
    ],
  },
  {
    // A lion rampant, its claws and tongue blue.
    colors: { g: '#f0bf2e', d: '#b98414', b: '#3f7fe0', k: INK },
    map: [
      '...............',
      '.....ggg...gg..',
      '...ggkggd...gg.',
      '..bb.gggg...g..',
      '....ggggd...g..',
      '.....ggggg..g..',
      '.bgggggggg.g...',
      '......gggg.g...',
      '.bgggggggg..g..',
      '.......ggg..g..',
      '......gggggg...',
      '....ggggggg....',
      '..bggg..ggg....',
      '........gg.....',
      '.......ggg.....',
      '.....bggg......',
      '...............',
      '...............',
    ],
  },
  {
    // A lynx leaping over a gold band.
    colors: { w: '#e6e8ec', s: '#9aa0aa', g: '#e8b730', k: INK },
    map: [
      '...............',
      '...............',
      '.............g.',
      '...w..w.....gg.',
      '...ww.ww...ggg.',
      '..wwwwww..gggw.',
      '.wwkwwwwwwwwww.',
      '.wwwwwwswwwsww.',
      '..w.wwwwwswwww.',
      '...ww.ggg..ww..',
      '..ww.ggg....ww.',
      '..w.ggg.....w..',
      '...ggg.........',
      '...gg..........',
      '...............',
      '...............',
      '...............',
      '...............',
    ],
  },
  {
    // An orange tabby asleep on a gold cushion.
    colors: { o: '#e8852e', d: '#b85a14', w: '#fbead2', p: '#f2a7b8', g: '#f2c230', s: '#c0901a', k: INK },
    map: [
      '...............',
      '...........www.',
      '............w..',
      '.o...o.....www.',
      '.oo.oo.oooo....',
      '.oooooodoodoo..',
      '.ooooooodoodoo.',
      '.okkokkodooooo.',
      '.oowpwoodooooo.',
      '..owwwoddddddo.',
      '.ggggggggggggg.',
      '..gggggsggggg..',
      '..sgggggggggs..',
      '...s.......s...',
      '...............',
      '...............',
      '...............',
      '...............',
    ],
  },
  {
    // Two fish skeletons crossed, under a crown.
    colors: { w: '#f4f2ea', g: '#f2c230', r: '#d8343a', k: INK },
    map: [
      '...............',
      '.....g.g.g.....',
      '.....ggggg.....',
      '.....grgrg.....',
      '...............',
      '.ww.........ww.',
      '.wkw.......wkw.',
      '..www.....www..',
      '...www...www...',
      '.....w...w.....',
      '....www.www....',
      '......w.w......',
      '.......w.......',
      '......w.w......',
      '....ww...ww....',
      '.....w...w.....',
      '...............',
      '...............',
    ],
  },
  {
    // A ball of yarn run through by two crossed knitting needles.
    colors: { g: '#f0bf2e', d: '#b98414', s: '#dfe3ea', f: '#e24a6a' },
    map: [
      '...............',
      '.ff.........ff.',
      '.ffs.......sff.',
      '...s.......s...',
      '....sgggggs....',
      '....ggdggdg....',
      '...gdggdggdg...',
      '...ggdggdggg...',
      '...gdggdggdg...',
      '...ggdggdggg...',
      '....gdggdgg....',
      '....sgggggs....',
      '...s...g...s...',
      '..s.....g...s..',
      '.......g.......',
      '...............',
      '...............',
      '...............',
    ],
  },
  {
    // A crescent moon that is a wide grin full of teeth.
    colors: { w: '#eef1f6', d: '#8f9ab8', y: '#ffe27a' },
    map: [
      '...............',
      '...............',
      '...............',
      '...y.......y...',
      '..yyy.....yyy..',
      '...y.......y...',
      '...............',
      '.w...........w.',
      '.ww.........ww.',
      '.wdw.......wdw.',
      '..wdwd...dwdw..',
      '..wwdwdwdwdww..',
      '...wwwwwwwww...',
      '.....wwwww.....',
      '...............',
      '...............',
      '...............',
      '...............',
    ],
  },
];

/** Whether a square is part of the shield. */
function onShield(col: number, row: number): boolean {
  const inset = SHIELD_INSET[row];
  return inset !== undefined && col >= inset && col < SHIELD_COLS - inset;
}

/** One path of unit squares, row by row, for every run of the wanted squares. */
function pixelPath(wanted: (col: number, row: number) => boolean): string {
  let d = '';
  for (let row = 0; row < SHIELD_ROWS; row += 1) {
    let start = -1;
    for (let col = 0; col <= SHIELD_COLS; col += 1) {
      const on = col < SHIELD_COLS && wanted(col, row);
      if (on && start < 0) start = col;
      if (!on && start >= 0) {
        d += `M${start} ${row}h${col - start}v1h${start - col}z`;
        start = -1;
      }
    }
  }
  return d;
}

/**
 * The shield of a livery as bare shapes: its top left corner at (x, y), each square `cell`
 * wide. `turned` flips the picture to face right, for a knight riding that way.
 */
export function shieldShapes(livery: number, x: number, y: number, cell: number, turned = false): string {
  const arms = liveryOf(livery);
  const pixels = PIXEL_ARMS[liveryIndex(livery)]!;
  const rim = (col: number, row: number) =>
    onShield(col, row) &&
    !(onShield(col - 1, row) && onShield(col + 1, row) && onShield(col, row - 1) && onShield(col, row + 1));
  const letter = (col: number, row: number) => (rim(col, row) ? '#' : (pixels.map[row]?.[col] ?? '.'));
  const place = turned
    ? `translate(${x + SHIELD_COLS * cell} ${y}) scale(${-cell} ${cell})`
    : `translate(${x} ${y}) scale(${cell})`;
  return (
    `<g class="herald-shield" transform="${place}" shape-rendering="crispEdges">` +
    `<path d="${pixelPath(onShield)}" fill="${arms.field}"/>` +
    Object.entries(pixels.colors)
      .map(([key, color]) => `<path d="${pixelPath((col, row) => onShield(col, row) && letter(col, row) === key)}" fill="${color}"/>`)
      .join('') +
    `<path d="${pixelPath(rim)}" fill="${INK}"/>` +
    '</g>'
  );
}

/** A heater shield with its arms in low pixels, on its own: 30 x 36. */
export function heraldShieldSvg(livery: number): string {
  return (
    `<svg viewBox="0 0 ${SHIELD_COLS * 2} ${SHIELD_ROWS * 2}" aria-hidden="true" focusable="false">` +
    shieldShapes(livery, 0, 0, 2) +
    '</svg>'
  );
}

/* ------------------------------------------------------------- the banners, drawn in full */

const LINE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
const FINE = `fill="none" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round" stroke-linecap="round"`;
const GOLD = '#f2c230';
const GOLD_DARK = '#c08f14';
const GOLD_LIGHT = '#ffe680';

const r1 = (value: number) => String(Math.round(value * 10) / 10);

/** Two hex colours mixed: 0 gives the first, 1 the second. */
export function mix(from: string, to: string, amount: number): string {
  const part = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
  return `#${[1, 3, 5]
    .map((at) => Math.round(part(from, at) + (part(to, at) - part(from, at)) * amount).toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Shapes drawn for the right half of the banner, and again mirrored for the left. */
const bothSides = (half: string) => `${half}<g transform="translate(100 0) scale(-1 1)">${half}</g>`;

/** A line drawn twice, so that it has an ink edge: a tail, a bone, a thread. */
const cord = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(width + 2.2)}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${r1(width)}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** A mouse standing on its hind legs, a little golden sword held up in both paws. */
function mouseRampant(): string {
  const [fur, shade, belly, pink] = ['#c3c7cf', '#9aa0ab', '#eceef2', '#f2a7b8'];
  return (
    '<g transform="translate(7 9.2) scale(0.9)">' +
    cord('M68 88 C82 91 87 77 79 69 C72 62 75 52 83 53', pink, 2.6) +
    `<circle cx="49" cy="27" r="8.5" fill="${shade}" ${LINE}/><circle cx="49" cy="27.6" r="5" fill="${pink}"/>` +
    `<path d="M53 51 C45 52 35 55 26 57.4 L27 62.4 C36 61 47 59 54 57.6 Z" fill="${shade}" ${LINE}/>` +
    `<path d="M52 85 C46 85 40 88 35 92 C32 94.6 31.6 98 34 100 L47 100 C51 98 55 94 57 90 Z" fill="${shade}" ${LINE}/>` +
    // The sword.
    `<path d="M23 13 L26.6 22 L25.8 55 L20.2 55 L19.4 22 Z" fill="${GOLD}" ${LINE}/>` +
    `<path d="M23 18 L23 54" ${FINE}/>` +
    `<path d="M14.6 54.6 L31.4 54.6 L31.4 58.4 L14.6 58.4 Z" fill="${GOLD}" ${LINE}/>` +
    `<path d="M21.2 58.4 L24.8 58.4 L24.8 68 L21.2 68 Z" fill="${GOLD_DARK}" ${LINE}/>` +
    `<circle cx="23" cy="70.4" r="2.8" fill="${GOLD}" ${LINE}/>` +
    `<circle cx="24.6" cy="60.6" r="3.2" fill="${shade}" ${LINE}/>` +
    // Body, belly and the near leg.
    `<path d="M48 50 C41 60 41 80 48 92 C55 99 69 98 73 88 C77 76 73 58 64 48 C60 44 52 44 48 50 Z" fill="${fur}" ${LINE}/>` +
    `<path d="M49.6 58 C45.6 68 46.6 82 52 90 C56 92.6 60 90 61 84 C62 74 60 64 56 57 Z" fill="${belly}"/>` +
    `<path d="M56 80 C50 84 50 94 54 98 C50 99 46 101 44.4 104 L44.4 106.4 L64 106.4 C69 103 72 96 70 89 C68 83 62 79 56 80 Z" fill="${fur}" ${LINE}/>` +
    `<path d="M48 103 L48 106 M52 102.4 L52 106" ${FINE}/>` +
    // Head: a pointed nose, a bright eye, whiskers.
    `<path d="M24 44 C28 36 37 28 47 28 C55 28 61 33 61 41 C61 49 54 54 46 53 C37 52 29 48 24 44 Z" fill="${fur}" ${LINE}/>` +
    `<circle cx="24.8" cy="43.8" r="2.4" fill="${pink}" ${LINE}/>` +
    `<circle cx="41" cy="38.6" r="2.5" fill="${INK}"/><circle cx="41.8" cy="37.8" r="0.8" fill="#fff"/>` +
    `<path d="M30 47.4 C33 49 36 49 38.4 48 M29.6 45.4 L19 48.4 M30.6 46.8 L21.6 52.6 M30 44 L19.6 43" ${FINE}/>` +
    `<circle cx="57.6" cy="26.6" r="10" fill="${fur}" ${LINE}/><circle cx="58" cy="27.4" r="6.2" fill="${pink}"/>` +
    `<path d="M54 56 C47 58 37 60 27 60.6 L27 66 C36 66.6 49 65.6 57 63 Z" fill="${fur}" ${LINE}/>` +
    `<circle cx="25.4" cy="64" r="3.5" fill="${fur}" ${LINE}/>` +
    '</g>'
  );
}

/** The cat's paw of the app's own badge, tipped to the left, with every claw out. */
function pawSinister(): string {
  const toes = [
    [-52, -8, 20, -24],
    [-20, -36, 22, -8],
    [20, -36, 22, 8],
    [52, -8, 20, 24],
  ] as const;
  const claws = toes
    .map(
      ([cx, cy, ry, turn]) =>
        `<path transform="translate(${cx} ${cy}) rotate(${turn})" d="M-5.4 ${-(ry - 3)} C-5.4 ${-(ry + 8)} -2 ${-(ry + 17)} 3.4 ${-(ry + 22)} C4.6 ${-(ry + 13)} 5.4 ${-(ry + 5)} 5.4 ${-(ry - 3)} Z" fill="#fff6d6"/>`,
    )
    .join('');
  const glints = toes
    .map(([cx, cy, , turn]) => `<ellipse transform="translate(${cx} ${cy}) rotate(${turn})" cx="-5" cy="-7" rx="3.4" ry="6.4"/>`)
    .join('');
  return (
    `<g transform="translate(54 70) rotate(-24) scale(0.42)" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round">` +
    claws +
    `<g fill="${GOLD}">${CREW_BADGES.cat.paw}</g>` +
    `<path d="M-43 38 C-37 51 -20 53 0 45 C20 53 37 51 43 38 L44 44 C39 60 20 62 0 54 C-20 62 -39 60 -44 44 Z" fill="${GOLD_DARK}" stroke="none"/>` +
    `<g fill="${GOLD_LIGHT}" stroke="none">${glints}<ellipse cx="-14" cy="12" rx="9" ry="6" transform="rotate(-30 -14 12)"/></g>` +
    '</g>'
  );
}

/** A saw-edged catnip leaf, and three small blossoms about it. */
function catnipLeaf(): string {
  const [leaf, shade, vein, petal, petalLine] = ['#f2f4ee', '#dbe3d5', '#8fae8a', '#b57be6', '#4f2a80'];
  const [top, length, teeth] = [22, 64, 10];
  const width = (t: number) =>
    t < 0.62 ? 29 * Math.sin((Math.PI / 2) * (t / 0.62)) ** 1.3 : 29 * Math.cos((Math.PI / 2) * ((t - 0.62) / 0.38)) ** 0.55;
  // Down the right-hand edge from the tip: each tooth a point, then a notch.
  let edge = '';
  let veins = '';
  for (let tooth = 1; tooth <= teeth; tooth += 1) {
    const at = (tooth - 0.35) / (teeth + 0.5);
    const notch = (tooth + 0.3) / (teeth + 0.5);
    const [x, y] = [50 + width(at) + 1.4, top + at * length - 1.8];
    edge += `L${r1(x)} ${r1(y)}L${r1(50 + width(notch) * 0.87)} ${r1(top + notch * length)}`;
    if (tooth % 2 === 0 && tooth < teeth) {
      veins += `M50 ${r1(y + 9)} Q${r1(50 + (x - 50) * 0.55)} ${r1(y + 2.6)} ${r1(x - 3.4)} ${r1(y + 1)}`;
    }
  }
  const half = `M50 ${top}${edge}L50 ${top + length - 3}Z`;
  const blossom = (x: number, y: number) =>
    `<g transform="translate(${x} ${y})" stroke="${petalLine}" stroke-width="0.8">` +
    [0, 72, 144, 216, 288].map((turn) => `<ellipse cx="0" cy="-4.3" rx="2.7" ry="3.5" fill="${petal}" transform="rotate(${turn})"/>`).join('') +
    `<circle r="2" fill="${GOLD_LIGHT}"/></g>`;
  return (
    cord(`M50 ${top + length - 6} C50 ${top + length + 4} 48.6 ${top + length + 9} 45.4 ${top + length + 13}`, vein, 1.8) +
    `<path d="${half}" fill="${leaf}" ${LINE}/>` +
    `<path d="${half}" fill="${shade}" ${LINE} transform="translate(100 0) scale(-1 1)"/>` +
    `<path d="M50 ${top + 5} L50 ${top + length - 4}" fill="none" stroke="${vein}" stroke-width="1.7" stroke-linecap="round"/>` +
    bothSides(`<path d="${veins}" fill="none" stroke="${vein}" stroke-width="1.1" stroke-linecap="round"/>`) +
    blossom(25.4, 31) +
    blossom(74.6, 31) +
    blossom(59.6, 101.6)
  );
}

/** A cougar's head looking straight at us, ears back, snarling. */
function snarlingCougar(fur: string): string {
  const [dark, cream, nose, mouth, tongue, eye] = ['#4a2a12', '#fbf1dc', '#b9605a', '#74141e', '#e4667a', '#ecd84c'];
  const side = 'M50 29 C57 29 62 31 66 35 C74 40 80 47 81 56 C81.6 61 80.4 64.6 83 69.6 L78.4 71.6 L80 77 L75 78.6 C70 89 60 97 50 98';
  const half =
    // Ear, then this side of the head.
    `<path d="M61 36 C62 25 72 19 79 25 C83.4 31 81 42 75 47.6 Z" fill="${mix(fur, dark, 0.45)}" ${LINE}/>` +
    `<path d="M65.6 36 C67 29 73 25.6 76.6 29 C78.6 33.6 77 40 73 43.6 Z" fill="#eab88c"/>` +
    `<path d="${side} L49.6 98 L49.6 29 Z" fill="${fur}"/>` +
    `<path d="${side}" fill="none" ${LINE}/>` +
    `<path d="M53.4 32 L52.8 41 M58.6 33.6 C58.4 37 57.4 40 56 42.6 M70 41 C72 43.6 73.6 46 74.6 49" fill="none" stroke="${dark}" stroke-width="1.5" stroke-linecap="round"/>` +
    // White muzzle and chin, with the dark patch the whiskers grow from.
    `<path d="M49.6 58 C55 58 62 60 67 66 C71 72 68 82 61 88 C57 92 53 94.6 49.6 94.6 Z" fill="${cream}"/>` +
    `<path d="M55 60.6 C61 60 67 63 69.6 68.6 C65 65.6 60 65 55.6 66.6 Z" fill="${dark}"/>` +
    `<path d="M66 72 L82 69.6 M66 75 L82.6 77 M64.6 78 L79 84.6" fill="none" stroke="${cream}" stroke-width="0.9" stroke-linecap="round"/>` +
    // A fierce eye under a heavy brow, the nose wrinkled.
    `<path d="M57 48.6 C61 44.8 67 44.6 71.4 47.2 C68 51.8 61 52.6 57 48.6 Z" fill="${eye}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<circle cx="64" cy="48" r="2.4" fill="${INK}"/><circle cx="64.9" cy="47.2" r="0.7" fill="#fff"/>` +
    `<path d="M54.4 47.4 C59 43 66 41.6 73.6 43.6" fill="none" stroke="${dark}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M53 49.6 C54.6 51.4 55 53.2 54.6 55 M57 53.4 C58.2 54.4 59 55.8 59.4 57.2" ${FINE}/>` +
    // The open mouth: tongue and two fangs a side.
    `<path d="M49.6 69.6 C54 69.6 60 70 64 73.6 C63 81 57 88 49.6 89 Z" fill="${mouth}"/>` +
    `<path d="M50 69.6 C54 69.6 60 70 64 73.6 C63 81 57 88 50 89" fill="none" ${LINE}/>` +
    `<path d="M49.6 79 C54 79 57 81 56.6 84 C55 87.4 52 88.4 49.6 88.4 Z" fill="${tongue}"/>` +
    `<path d="M56 70.2 L61.4 72.2 L58.6 81.4 Z M52.6 88.6 L57.4 86 L55.4 79.4 Z" fill="#fff" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>` +
    `<path d="M49.6 56 C53.6 56 56.6 56.8 57.4 58.8 C56.6 62 53.4 64.8 49.6 65.2 Z" fill="${nose}"/>` +
    `<path d="M50 56 C53.6 56 56.6 56.8 57.4 58.8 C56.6 62 53.4 64.8 50 65.2" fill="none" ${LINE}/>`;
  return `<g transform="translate(6 9.4) scale(0.88)">${bothSides(half)}<path d="M50 65.2 L50 69.8" ${FINE}/></g>`;
}

/** The lion of the old rolls of arms: upright, clawing the air, its tail curled over its back. */
function lionRampant(gold: string, blue: string): string {
  const far = mix(gold, '#8a5a00', 0.32);
  const mane = mix(gold, '#b06a00', 0.42);
  // Three claws on the end of a paw, turned to point along `turn` degrees.
  const claws = (x: number, y: number, turn: number) =>
    `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0.6 -3.2 L-5.2 -3.4 L-1 -1.2 L-6 0.2 L-1 1.2 L-5 3.6 L0.6 3.2 Z" fill="${blue}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`;
  return (
    '<g transform="translate(6 10.4) scale(0.9)">' +
    cord('M65 87 C74 89 80 81 79 71 C78 63 70 58 71 50 C72 44 78 41 77.6 34', gold, 3.2) +
    `<path d="M77.6 37 C83 34 84.4 26.6 79.6 22 C80 26 77 28.4 73.6 26.4 C71.6 30.6 73.4 36.6 77.6 37 Z" fill="${gold}" ${LINE}/>` +
    `<path d="M77.4 34.6 C78.6 31.6 78.8 29 78 26.6" ${FINE}/>` +
    // The far legs.
    `<path d="M58 76 C50 74 42 76 37 80 C33 83 29 84 25 84.6 L24 91 C30 92.6 36 91.6 40 89.6 C46 88.6 53 88 58 86 Z" fill="${far}" ${LINE}/>` +
    claws(24.2, 87.8, 6) +
    `<path d="M47 47.6 C42 46 36 46 31 47.4 C28 47 25 47.2 22.4 48.6 L21.6 54.8 C25 56 28 55.6 31 54.6 C37 55 43 56.4 49 58 Z" fill="${far}" ${LINE}/>` +
    claws(21.8, 51.7, 6) +
    // Body: deep chest, a narrow waist, strong haunch.
    `<path d="M45 45 C41 49 40.6 55 43 59 C46 62.6 50 66 52 70 C53 73 52 76 52 79 C51 86 54 92 60 93.6 C66 95 72 91 73 84 C73.6 78 71 73 67.6 68.6 C64.6 64.6 63 58 61 52 C59 46 55 42 50 42 Z" fill="${gold}" ${LINE}/>` +
    tailRoot('M65 87 C74 89 80 81 79 71 C78 63 70 58 71 50 C72 44 78 41 77.6 34', 3.2, gold, 15) +
    `<path d="M58.6 75.6 C55.6 80 56 86.6 59.6 90.4 M46 52.6 C49.6 52.6 52.6 55 53.6 58.6" ${FINE}/>` +
    // The near hind leg, standing.
    `<path d="M57 86 C54 90 51 94 47.6 96.8 L40.4 98.8 C37.6 99.6 36.6 102.4 38.4 105 L53 105 C54.6 103.4 55.6 101.6 56.4 99.8 C60 98 65 95.6 67.6 91 Z" fill="${gold}" ${LINE}/>` +
    claws(37.8, 102.2, 0) +
    // The near foreleg.
    `<path d="M46 54 C41 57.6 35 59.6 30 60.6 C27 60 24.4 60.2 22 62 L21.6 68.4 C25 69.8 28.4 69.2 31 68 C37 67.6 44 65.6 50 62 Z" fill="${gold}" ${LINE}/>` +
    claws(21.6, 65.2, -4) +
    // Mane, in locks.
    `<path d="M52 20 C58 22 62 28 61 34 C65 36 66 41 63 45 C66 49 63 54 58 54 C58 58 53 60 49 57 C46 60 41 58 41 54 C38 52 38 48 41 46 C44 42 47 38 48 34 L50 26 Z" fill="${mane}" ${LINE}/>` +
    `<path d="M55 30 C57 34 57 38 55 42 M52 38 C53 42 52 46 50 49 M58 44 C58 47 57 50 55 52" ${FINE}/>` +
    // Head: jaws wide, the tongue out.
    `<path d="M33.4 40 C29 38.8 26 39.4 23.4 42 C22.4 43.4 23.2 44.8 24.6 44.4 C27.4 43 30 42.6 33.6 42.4 Z" fill="${blue}" ${LINE}/>` +
    `<path d="M52 22 C48 17 40 17 34 20 C30 22 26.6 26.6 24.6 30.6 C23.6 32.4 24.2 34.4 26 34.8 L30 35.6 L33.6 39.4 L29.6 42.2 L27.4 42.4 C26.4 43.4 26.6 44.8 27.6 45.6 C31 48.4 37 48.8 42 47 C48 45 52 40 52 34 Z" fill="${gold}" ${LINE}/>` +
    `<path d="M28.4 35.4 L30 38.8 L31.6 36.2 Z M29.6 42.2 L31 39.4 L32.6 41.4 Z" fill="#fff" stroke="${INK}" stroke-width="0.7" stroke-linejoin="round"/>` +
    `<path d="M34.6 27.4 C36.4 25.8 39.4 25.8 41.2 27.2 C39.4 28.8 36.4 28.8 34.6 27.4 Z" fill="${INK}"/>` +
    `<path d="M33 25.4 C36 23.2 39.6 23.2 42.6 24.6 M25 31.2 C26 30.2 27.4 30.4 28 31.6" ${FINE}/>` +
    `<path d="M44 20 C44 15 48 13 51 15 C52.6 18 51.6 21.6 49 23.6 Z" fill="${mane}" ${LINE}/>` +
    '</g>'
  );
}

/** A lynx in full stretch, leaping across a gold band. */
function pouncingLynx(band: string): string {
  const [fur, shade, spot, edge, tuft] = ['#eceef2', '#c3c8d0', '#8a909b', '#2c2e35', '#3b3e46'];
  const line = `stroke="${edge}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"`;
  const fine = `fill="none" stroke="${edge}" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"`;
  return (
    `<path d="M88 21 L88 44 L12 113 L12 90 Z" fill="${band}"/>` +
    `<path d="M88 25 L12 94 M88 40 L12 109" fill="none" stroke="${mix(band, '#6b4a00', 0.5)}" stroke-width="1.1"/>` +
    '<g transform="translate(4 1) rotate(22 50 64) translate(7 9) scale(0.86)">' +
    // Hind legs flung back, and the bobbed tail.
    `<path d="M63 62 C72 62 80 65 89 70 C90.6 72 90 75 87.6 76 C79 74 70 72.6 62 72.6 Z" fill="${shade}" ${line}/>` +
    `<path d="M70 56.4 C74 52 79 50 82.4 51 C83.4 54 80.6 57.4 76 59.6 Z" fill="${fur}" ${line}/>` +
    `<path d="M78.4 51.6 C80 50.6 81.6 50.6 82.4 51 C83 52.6 82.4 54.4 81 55.8 Z" fill="${tuft}"/>` +
    // The far foreleg.
    `<path d="M36 61 C29 64 20 66.6 10.6 67 C8.6 68 8.6 71.4 10.6 72.4 C20 72.6 30 70.6 38 67 Z" fill="${shade}" ${line}/>` +
    // Body.
    `<path d="M29 56 C33 47.6 48 45.6 60 49.6 C70 52 77 58 75 66 C72 72.6 58 74.6 46 72.6 C38 71.6 30 68 28 62 Z" fill="${fur}" ${line}/>` +
    `<path d="M61 66 C69 69.6 76 75.6 82.6 82 C83 84.6 81 86.6 78.6 86 C72 80.6 64 76.6 57 74.6 Z" fill="${fur}" ${line}/>` +
    `<path d="M38 63 C32 67 24 71 16 72.4 C14 73.6 14.4 77 16.6 77.8 C25 77.6 34 75 42 70 Z" fill="${fur}" ${line}/>` +
    `<path d="M14 73.6 L11.6 75 M14.6 76 L12.4 77.8 M86 78 L88.6 79 M84.6 81 L87 82.6" ${fine}/>` +
    ['46 55 2.2 1.5', '54 53.6 2.4 1.6', '62 56 2.4 1.7', '50 62 2 1.5', '58 63 2.4 1.6', '67 62 2.2 1.6', '70 69 1.8 1.3', '42 66 1.7 1.3', '75 78 1.6 1.2', '27 70 1.6 1.1']
      .map((each) => {
        const [x, y, rx, ry] = each.split(' ');
        return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${spot}"/>`;
      })
      .join('') +
    // Head: tufted ears, a ruff at the cheek, a keen eye.
    `<path d="M19.6 44.6 L20 33 L26.4 43 Z" fill="${shade}" ${line}/>` +
    `<path d="M20 33.6 L19 26.6" fill="none" stroke="${spot}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M13 54 C13 48 17.6 43 24 42 C31 41 37 46 37 53 C37 59 32 63.4 25.6 63 C19.4 62.8 14 59.6 13 54 Z" fill="${fur}" ${line}/>` +
    `<path d="M35.4 55 L40.6 57.6 L36.4 59.4 L39.6 63.4 L33 62.6" fill="${fur}" ${line}/>` +
    `<path d="M27.4 43.6 L31.4 32 L35.4 46 Z" fill="${fur}" ${line}/>` +
    `<path d="M29.6 42 L31.4 36.6 L33 43 Z" fill="#f2a7b8"/>` +
    `<path d="M31.4 32.6 L32.6 25.4" fill="none" stroke="${spot}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M19.6 50 C21.6 48 24.6 48 26.4 49.6 C24.6 51.6 21.6 51.8 19.6 50 Z" fill="#d7b93a" stroke="${edge}" stroke-width="0.8"/>` +
    `<circle cx="22.8" cy="50" r="1.2" fill="${edge}"/>` +
    `<path d="M13 53.6 L15.6 53 L14.6 55.4 Z" fill="#f2a7b8" stroke="${edge}" stroke-width="0.7" stroke-linejoin="round"/>` +
    `<path d="M14.6 56 C16 58 18.6 58.4 20.6 57.4 M18 55 L10 56.6 M18.4 56.4 L11.6 60" ${fine}/>` +
    '</g>'
  );
}

/** An orange tabby curled up asleep on a plump gold cushion. */
function sleepingTabby(fur: string): string {
  const [stripe, cream, pink] = [mix(fur, '#7a3200', 0.5), '#fdf0dc', '#f2a7b8'];
  const tassel = (x: number) =>
    `<path d="M${x} 99 l-3.4 8 l2.4 0.6 l1 -3.4 l1 3.6 l2.4 -0.6 l-1.4 -8.2 Z" fill="${GOLD_DARK}" ${LINE}/>` +
    `<circle cx="${x}" cy="99" r="2.2" fill="${GOLD}" ${LINE}/>`;
  return (
    '<g transform="translate(3 4.6) scale(0.94)">' +
    tassel(18.4) +
    tassel(81.6) +
    `<path d="M17 86 C16 79 22 77 30 77.6 L70 77.6 C78 77 84 79 83 86 C84 93 83 99 81 101 C70 105.6 30 105.6 19 101 C17 99 16 93 17 86 Z" fill="${GOLD}" ${LINE}/>` +
    `<path d="M17.4 93 C30 99.6 70 99.6 82.6 93 C83 97 82.6 99.6 81 101 C70 105.6 30 105.6 19 101 C17.4 99.6 17 97 17.4 93 Z" fill="${GOLD_DARK}"/>` +
    `<path d="M19 89 C34 95 66 95 81 89" ${FINE}/>` +
    // The cat: a round back in stripes.
    `<path d="M27 80 C23 66 33 53 52 52 C69 51 81 61 80 74 C80 78 78 80 75 80 Z" fill="${fur}" ${LINE}/>` +
    `<path d="M46.6 53 C45.6 58 46 62 47.6 66 M55.6 52.4 C55 57.6 55.6 62 57 66 M64 54 C64 58.6 65 62 67 65.6 M72 58.4 C72.4 61.6 73.4 64 75.4 66.6" fill="none" stroke="${stripe}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M61 80 C61 72 67 67 75 68" ${FINE}/>` +
    // Tail, wrapped round to the front.
    tailOnBody('M78 73 C83 84 70 87.6 58 85.4 C53 84.6 49 84.6 46 86', 6.8, 4.6, INK, fur) +
    `<path d="M78.6 78 L74.6 80 M71.6 83.6 L70.4 87.6 M63.6 83.4 L63 87.6" fill="none" stroke="${stripe}" stroke-width="2" stroke-linecap="round"/>` +
    // Head on its paws: ears up, eyes shut.
    `<path d="M24.6 64 L24 53 L33 59.4 Z M40 59 L48.4 52.6 L48.6 64 Z" fill="${fur}" ${LINE}/>` +
    `<path d="M26.4 61 L26 56.6 L29.6 59.4 Z M43.6 59.6 L46.6 56.6 L46.6 61 Z" fill="${pink}"/>` +
    `<path d="M22 71 C22 63 28 58 36 58 C44 58 50 63 50 71 C50 78 44 82 36 82 C28 82 22 78 22 71 Z" fill="${fur}" ${LINE}/>` +
    `<path d="M33 59.6 L33.6 63.6 M36 58.8 L36 63.4 M39 59.6 L38.4 63.6" fill="none" stroke="${stripe}" stroke-width="1.7" stroke-linecap="round"/>` +
    `<ellipse cx="36" cy="76.4" rx="6.4" ry="4.4" fill="${cream}"/>` +
    `<path d="M26.6 69.6 C28.6 72 31.6 72 33.6 69.6 M38.6 69.6 C40.6 72 43.6 72 45.6 69.6" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>` +
    `<path d="M34.4 73.4 L37.6 73.4 L36 75.4 Z" fill="${pink}" stroke="${INK}" stroke-width="0.7" stroke-linejoin="round"/>` +
    `<path d="M33.6 77 C34.6 78.4 35.6 78.4 36 77 C36.4 78.4 37.4 78.4 38.4 77 M30 76 L20.4 74.6 M30 77.6 L21 79.8 M42 76 L51.6 74.6 M42 77.6 L51 79.8" ${FINE}/>` +
    `<ellipse cx="30" cy="83" rx="5.2" ry="3" fill="${cream}" ${LINE}/><ellipse cx="41.6" cy="83" rx="5.2" ry="3" fill="${cream}" ${LINE}/>` +
    // Fast asleep.
    `<path d="M60 31 L68 31 L60 41 L68 41 M72.6 20 L78.6 20 L72.6 27.4 L78.6 27.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`
  );
}

/** Two fish skeletons crossed under a little crown. */
function crossedFishbones(field: string): string {
  const bone = '#f6f4ec';
  let ribs = 'M-17 0 L27 0';
  for (const [index, x] of [-12, -5, 2, 9, 16, 22].entries()) {
    const reach = 12.4 - index * 1.5;
    for (const side of [-1, 1]) {
      ribs += `M${x} 0 C${x + 1} ${r1(side * reach * 0.5)} ${x + 3} ${r1(side * reach * 0.85)} ${r1(x + 5.6)} ${r1(side * reach)}`;
    }
  }
  const fish =
    cord(ribs, bone, 1.7) +
    `<path d="M27 0 L38.6 -10.4 C36.6 -4 36.6 4 38.6 10.4 Z" fill="${bone}" ${LINE}/>` +
    `<path d="M-36 0.6 C-34 -6.6 -27 -10.4 -18 -8.6 C-15.6 -3 -15.6 3 -18 8.6 C-25 10.2 -32 7 -34.6 3.6 L-28.6 1.6 Z" fill="${bone}" ${LINE}/>` +
    `<circle cx="-25.6" cy="-3.2" r="2.5" fill="${field}" stroke="${INK}" stroke-width="0.9"/>` +
    `<path d="M-21 -7 C-19.6 -3 -19.6 3 -21 7" ${FINE}/>`;
  return (
    `<g transform="translate(50 79) scale(-0.9 0.9) rotate(42)">${fish}</g>` +
    // The upper fish keeps a gap of bare cloth about its bones, so the two do not tangle.
    `<g transform="translate(50 79) scale(0.9) rotate(42)"><path d="${ribs}" fill="none" stroke="${field}" stroke-width="11" stroke-linecap="round"/>${fish}</g>` +
    // The crown.
    '<g transform="translate(5 6.4) scale(0.9)">' +
    `<path d="M34.6 40 L32.6 25.6 L41.6 32.6 L50 21.6 L58.4 32.6 L67.4 25.6 L65.4 40 Z" fill="${GOLD}" ${LINE}/>` +
    `<path d="M34.2 39.6 L65.8 39.6 L65.8 45.4 L34.2 45.4 Z" fill="${GOLD_DARK}" ${LINE}/>` +
    `<circle cx="32.6" cy="24.6" r="2.2" fill="#fff6d6" ${LINE}/><circle cx="50" cy="20.6" r="2.2" fill="#fff6d6" ${LINE}/><circle cx="67.4" cy="24.6" r="2.2" fill="#fff6d6" ${LINE}/>` +
    `<circle cx="50" cy="42.5" r="1.7" fill="#d8343a"/><circle cx="41.6" cy="42.5" r="1.3" fill="#3f7fe0"/><circle cx="58.4" cy="42.5" r="1.3" fill="#3f7fe0"/>` +
    '</g>'
  );
}

/** A ball of golden yarn with two knitting needles stuck through it, crossed: knobs up, points out below. */
function yarnAndNeedles(gold: string, silver: string): string {
  const strand = mix(gold, '#7a4a00', 0.45);
  const needle =
    // The shaft, tapering to its point, with a light along it.
    `<path d="M22.6 36 L25.6 33.8 L68 90.2 L72.6 99.4 L65 92.4 Z" fill="${silver}" ${LINE}/>` +
    `<path d="M26 37 L67.4 92" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity="0.9"/>` +
    // The knob on its end.
    `<circle cx="23.4" cy="33.4" r="4.5" fill="#e24a6a" ${LINE}/>` +
    `<path d="M20.9 33 C21.1 31.6 22.2 30.7 23.6 30.7" fill="none" stroke="#ffc2cd" stroke-width="1.5" stroke-linecap="round"/>`;
  return (
    `<g transform="translate(100 0) scale(-1 1)">${needle}</g>` +
    needle +
    '<g transform="translate(0 5)">' +
    cord('M50 84 C56 89 44 92 49 97 C52 100 57 98 56.4 94.4', gold, 1.9) +
    `<circle cx="50" cy="65" r="21.5" fill="${gold}" ${LINE}/>` +
    `<path d="M30.6 58 C40 47.6 57 45.6 69 53.6 M29 66 C39 54.6 58 52.6 71 62 M31 74.6 C41 63 59 61 70.4 71 M36 81.6 C44 72 58 70.6 66.6 78.6 M41 45.6 C36.6 57 40 73 49 85.6 M50.6 43.6 C46 56 49.6 72 59 84 M59.6 45.6 C56.6 55.6 60 67.6 67.6 76.6" fill="none" stroke="${strand}" stroke-width="1.2" stroke-linecap="round"/>` +
    `<path d="M33 60 C34.6 54 38 50 42.6 47.6" fill="none" stroke="${GOLD_LIGHT}" stroke-width="2" stroke-linecap="round"/>` +
    // Where the needles go in.
    `<path d="M34.6 50 C35.4 47.6 37.6 45.8 40 45.6 M60 45.6 C62.4 45.8 64.6 47.6 65.4 50" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>` +
    '</g>'
  );
}

/** A crescent moon lying on its back: a grin, all teeth, under two stars. */
function cheshireCrescent(silver: string, gold: string): string {
  const gap = '#7c88ad';
  const outer = (x: number) => 48 + Math.sqrt(34 * 34 - (x - 50) ** 2);
  const inner = (x: number) => 34 + Math.sqrt(31 * 31 - (x - 50) ** 2);
  const bite = (x: number) => 41 + Math.sqrt(32.5 * 32.5 - (x - 50) ** 2);
  const moon = 'M19 34 A34 34 0 1 0 81 34 A31 31 0 0 1 19 34 Z';
  // Upper and lower teeth, set like bricks either side of the line where they meet.
  const gaps =
    [26, 34, 42, 50, 58, 66, 74].map((x) => `M${x} ${r1(inner(x) + 0.4)} L${x} ${r1(bite(x))}`).join('') +
    [30, 38, 46, 54, 62, 70].map((x) => `M${x} ${r1(bite(x))} L${x} ${r1(outer(x) - 0.4)}`).join('');
  const fangs = bothSides(
    `<path d="M58 ${r1(inner(58))} L66 ${r1(inner(66))} L61.6 ${r1(bite(61.6) + 6.6)} Z M70 ${r1(outer(70))} L78 ${r1(outer(78))} L73.4 ${r1(bite(73.4) - 5)} Z" fill="#fff" stroke="${gap}" stroke-width="1" stroke-linejoin="round"/>`,
  );
  const glow = (size: number, opacity: number) =>
    `<path d="${moon}" fill="#9fb4ff" opacity="${opacity}" transform="translate(50 58) scale(${size}) translate(-50 -58)"/>`;
  const star = (x: number, y: number, size: number) =>
    `<path transform="translate(${x} ${y}) scale(${size})" d="M0 -8 C0.8 -2.4 2.4 -0.8 8 0 C2.4 0.8 0.8 2.4 0 8 C-0.8 2.4 -2.4 0.8 -8 0 C-2.4 -0.8 -0.8 -2.4 0 -8 Z" fill="${gold}"/>`;
  return (
    '<g transform="translate(8.5 12) scale(0.83)">' +
    glow(1.13, 0.14) +
    glow(1.06, 0.2) +
    `<path d="${moon}" fill="${silver}"/>` +
    `<path d="${gaps}M22 ${r1(bite(22))} A32.5 32.5 0 0 0 78 ${r1(bite(78))}" fill="none" stroke="${gap}" stroke-width="1.1" stroke-linecap="round"/>` +
    fangs +
    star(37, 35, 0.95) +
    star(63, 35, 0.95) +
    '</g>' +
    [[23, 26], [77, 24], [50, 23.6], [21, 80], [79, 84], [31, 101], [70, 99], [50, 104]]
      .map(([x, y], index) => `<circle cx="${x}" cy="${y}" r="${index % 2 ? 0.8 : 1.1}" fill="#fff" opacity="0.8"/>`)
      .join('')
  );
}

/** What the border and tassels of each banner are sewn in. */
const BANNER_TRIM = ['#f2c230', '#f2c230', '#eef0ea', '#6b3a14', '#f0bf2e', '#e8b730', '#f2c230', '#f2c230', '#f0bf2e', '#d9dee8'] as const;

/**
 * The arms in full on a hanging tournament banner: 100 x 140, hung by loops from a bar at
 * the top, with a swallow tail and a tassel on each point.
 */
export function heraldBannerSvg(livery: number): string {
  const index = liveryIndex(livery);
  const arms = LIVERIES[index]!;
  const trim = BANNER_TRIM[index]!;
  const charge = [
    () => mouseRampant(),
    () => pawSinister(),
    () => catnipLeaf(),
    () => snarlingCougar(arms.charge),
    () => lionRampant(arms.charge, arms.accent),
    () => pouncingLynx(arms.accent),
    () => sleepingTabby(arms.charge),
    () => crossedFishbones(arms.field),
    () => yarnAndNeedles(arms.charge, arms.accent),
    () => cheshireCrescent(arms.charge, arms.accent),
  ][index]!;
  const loops = [14.6, 30.4, 46.2, 62, 77.8]
    .map((x) => `<path d="M${x} 16 L${x} 6.6 C${x} 4.6 ${r1(x + 7.6)} 4.6 ${r1(x + 7.6)} 6.6 L${r1(x + 7.6)} 16 Z" fill="${mix(arms.field, INK, 0.28)}" ${LINE}/>`)
    .join('');
  const tassel = (x: number) =>
    `<path d="M${x} 131 l-2.6 7.4 l1.8 0.5 l0.8 -3.2 l0.8 3.2 l1.8 -0.5 l-2.6 -7.4 Z" fill="${trim}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>` +
    `<circle cx="${x}" cy="131" r="1.9" fill="${trim}" stroke="${INK}" stroke-width="1"/>`;
  return (
    '<svg viewBox="0 0 100 140" aria-hidden="true" focusable="false">' +
    `<path d="M22 9 L50 2 L78 9" fill="none" stroke="#7a5a34" stroke-width="1.2" stroke-linejoin="round"/>` +
    cord('M5 10 L95 10', '#b07a44', 3) +
    loops +
    `<circle cx="5" cy="10" r="3.2" fill="${GOLD}" ${LINE}/><circle cx="95" cy="10" r="3.2" fill="${GOLD}" ${LINE}/>` +
    `<path d="M12 15 L88 15 L88 131 L50 113 L12 131 Z" fill="${arms.field}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M13 16 L87 16 L87 20 L13 20 Z" fill="#000" opacity="0.2"/>` +
    charge() +
    `<path d="M15.6 18.6 L84.4 18.6 L84.4 125.6 L50 109.2 L15.6 125.6 Z" fill="none" stroke="${trim}" stroke-width="1.5" stroke-linejoin="round"/>` +
    tassel(12) +
    tassel(88) +
    '</svg>'
  );
}

/** What is still rolled up of a banner, seen from the front: 100 x 16, as wide as the banner. */
export function bannerRollSvg(livery: number): string {
  const index = liveryIndex(livery);
  const field = LIVERIES[index]!.field;
  const end = (x: number) => `<ellipse cx="${x}" cy="8" rx="2.6" ry="6.4" fill="${mix(field, INK, 0.35)}" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${x}" cy="8" rx="1" ry="2.8" fill="${BANNER_TRIM[index]!}"/>`;
  return (
    '<svg viewBox="0 0 100 16" aria-hidden="true" focusable="false">' +
    `<rect x="10" y="1.6" width="80" height="12.8" fill="${mix(field, INK, 0.14)}" stroke="${INK}" stroke-width="2"/>` +
    `<rect x="11" y="3.4" width="78" height="2.6" fill="#fff" opacity="0.28"/>` +
    `<rect x="11" y="10.4" width="78" height="3" fill="#000" opacity="0.2"/>` +
    end(10) +
    end(90) +
    '</svg>'
  );
}
