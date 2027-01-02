/**
 * The crowd at the tourney (owner, 2027-01-01): rows of cats on a grass bank in the foreground, seen from behind as they watch
 * the field. Their heads go with the knight, they cheer when it salutes, and some have brought a smoked turkey
 * leg or a grilled fish and shake it, at times with a bite or two taken out. Now and then one hits its neighbor with it, who
 * takes it, has a bite, and waves it in its turn.
 *
 * The planner is pure, so the timing can be tested.
 */
import type { SoundCue, VoiceCue } from '../audio/engine';
import { clamp, lerp, svgNumber as n } from '../math';
import { liveryOf, mix } from './heraldry';
import { GREAT_BACK_RINGS, frameOf, greatBackEar, BACK_HEAD_EDGE, BACK_HEAD_LONG, BACK_LONG, BACK_TAIL_LONG, BACK_TAIL_TIP, SLEEK_BACK, SLEEK_BACK_HEAD, sleekBackEar } from './hair';
import { MORE_COATS } from './more-coats';
import { CAT_FACES, catCoat, onlyOne, type FaceCoat } from './pets';
import { animate, fixedBox } from './scenes';

const INK = '#2b2420';
/** A cat of the crowd is this much taller than it is wide. */
const CAT_ASPECT = 1.3;
const TREATS = ['turkey-leg', 'grilled-fish'] as const;
type Treat = (typeof TREATS)[number];
/** How many of each there are: two at most (owner, 2027-01-01). */
const TREAT_COUNTS = [0, 0, 1, 2] as const;
/** How often one with something to eat hits its neighbor with it, who takes it. */
const SQUABBLE_CHANCE = 0.5;
/** How far apart those two sit, in widths of a cat: what is in the one's raised paw is then in the other's too. */
const REACH = 0.912;
/** The squabble, in ms from its start. */
const SQUABBLE = { hit: 170, reach: 450, takes: 900, eats: 1350, bite: 1750, eaten: 2250, waves: 2600 } as const;
/** As often whole as with one bite or two taken out. */
const BITES = [0, 0, 1, 2] as const;

/** What a coat has from behind, apart from stripes: patches on the back and the head, and its own color on each ear (left, right), the paws and the tip of the tail. */
interface BackMarks {
  back?: readonly (readonly [color: string, d: string])[];
  head?: readonly (readonly [color: string, d: string])[];
  ears?: readonly [string | null, string | null];
  paw?: string;
  /** A band of color round the arm. */
  sleeve?: string;
  tail?: string;
  tip?: string;
}

/** The cap of a cat with patches, as it is on the back of its head. */
const CAP = 'M50 4 C74 4 82 24 78 36 C68 34 64 42 56 40 C48 38 44 46 36 42 C30 38 24 40 20 34 C18 18 28 4 50 4 Z';

/** Two colors on white, no two patches alike. */
const calico = (warm: string, dark: string): BackMarks => ({
  back: [
    [warm, 'M50 54 C66 54 74 66 78 78 C72 88 62 84 56 76 C52 70 46 66 50 54 Z'],
    [dark, 'M12 84 C22 78 36 82 38 92 C40 102 28 112 12 110 Z'],
    [warm, 'M40 104 C48 98 58 104 56 114 C54 122 44 122 40 116 Z'],
    [dark, 'M70 96 C78 92 88 96 88 106 C80 114 70 110 70 96 Z'],
  ],
  head: [
    [dark, 'M18 10 C30 4 44 8 44 20 C44 32 32 36 20 34 Z'],
    [warm, 'M58 6 C72 6 82 20 80 36 C74 44 62 40 58 30 C54 22 54 12 58 6 Z'],
  ],
  ears: [dark, warm],
  sleeve: warm,
  tail: warm,
  tip: dark,
});
const tortie = (warm: string, mid: string): BackMarks => ({
  back: [
    [warm, 'M30 62 C40 58 46 66 42 74 C36 82 26 82 24 74 Z'],
    [mid, 'M56 70 C66 66 74 74 72 84 C64 90 54 84 56 70 Z'],
    [warm, 'M18 96 C26 90 38 94 36 104 C32 112 20 112 16 106 Z M62 98 C72 94 82 100 80 110 C72 116 60 110 62 98 Z'],
    [mid, 'M42 92 C50 88 56 94 52 102 C46 106 40 100 42 92 Z'],
  ],
  head: [
    [warm, 'M50 8 C60 6 66 16 62 26 C56 32 48 26 50 8 Z M24 32 C32 28 38 36 34 44 C28 48 22 42 24 32 Z'],
    [mid, 'M62 36 C70 32 78 36 74 46 C68 52 60 46 62 36 Z'],
  ],
  ears: [null, warm],
  sleeve: warm,
  tip: warm,
});
const points = (color: string): BackMarks => ({ ears: [color, color], paw: color, tail: color });
const van = (color: string): BackMarks => ({ head: [[color, CAP]], ears: [color, color], tail: color });
const WHITE = '#fbf7ef';

/** A cap, a patch down one side of the back and one on the flank. */
const pied = (color: string): BackMarks => ({
  ...van(color),
  back: [
    [color, 'M34 58 C50 52 62 62 58 76 C52 88 34 86 28 74 C26 68 28 62 34 58 Z'],
    [color, 'M64 88 C76 82 90 92 88 106 C78 116 62 108 64 88 Z M14 104 C24 98 34 104 32 114 C28 124 16 122 14 116 Z'],
  ],
});

/** The cats with patches or other ends as they are from behind (owner, 2027-01-01). The others have their stripes, or nothing. */
const FROM_BEHIND = new Map<FaceCoat, BackMarks>([
  [CAT_FACES[3]!, { paw: '#f8f6f1', tip: '#f8f6f1' }],
  [MORE_COATS.calico, calico('#e0893a', '#3a322d')],
  [MORE_COATS['dilute calico'], calico('#eec79a', '#949ba8')],
  [MORE_COATS.tortoiseshell, tortie('#cf7a34', '#8f5a34')],
  [MORE_COATS['dilute tortoiseshell'], tortie('#ecc9a0', '#b9aaa4')],
  [MORE_COATS['black and white'], pied('#35302d')],
  [MORE_COATS['sleek white and gray'], pied('#8d8f9a')],
  [MORE_COATS['long calico'], calico('#e0893a', '#3a322d')],
  [MORE_COATS['long black and white'], { paw: '#f8f6f1' }],
  [MORE_COATS['long seal point'], points('#5b4334')],
  [MORE_COATS['ginger van'], van('#e8964a')],
  [MORE_COATS['ginger and white'], { paw: WHITE, tip: WHITE }],
  [MORE_COATS['gray and white'], { paw: WHITE, tip: WHITE }],
  [
    MORE_COATS['spotted tabby'],
    {
      back: [['#7c4c20', [[38, 68], [50, 66], [62, 68], [30, 82], [43, 80], [57, 80], [70, 82], [26, 97], [39, 95], [52, 95], [65, 96], [77, 98], [32, 111], [45, 110], [57, 111]].map(([x, y]) => `M${x! - 3.4} ${y} a3.4 3 0 1 0 6.8 0 a3.4 3 0 1 0 -6.8 0 Z`).join(' ')]],
      head: [['#7c4c20', 'M48 11 H52 L51.4 29 H48.6 Z M40.4 13 L43.6 12 L43 25 H40.6 Z M59.6 13 L56.4 12 L57 25 H59.4 Z']],
      tip: '#7c4c20',
    },
  ],
  [MORE_COATS['seal point'], points('#5b4334')],
  [MORE_COATS['blue point'], points('#8892a0')],
  [MORE_COATS['flame point'], points('#e6a468')],
]);

export type CrowdHat = 'none' | 'cone' | 'hood' | 'cap';
export type CrowdHold = 'nothing' | 'pennant' | Treat;
const isTreat = (holds: CrowdHold): holds is Treat => (TREATS as readonly string[]).includes(holds);

export interface CrowdCat {
  /** The middle of it. */
  x: number;
  y: number;
  width: number;
  /** 0 is the row at the field, and each after that is nearer to us. */
  row: number;
  /** Its place in `CAT_FACES`. */
  coat: number;
  hat: CrowdHat;
  holds: CrowdHold;
  /** How many bites are out of what it eats. */
  bites?: number;
  /** What it takes from its neighbor, as that one had it. */
  takes?: { holds: Treat; bites: number };
  /** The side its raised paw is on. */
  side: 1 | -1;
  /** When it begins to cheer, and whether a paw goes up then. */
  cheerAt: number;
  paw: boolean;
}

export interface CrowdPlan {
  cats: CrowdCat[];
  /** The top of the grass bank. */
  grass: number;
  /** When the knight is where, for the heads that go with it: from 0 (the left edge) to 1. */
  watched: { at: number; along: number }[];
  /** The arms on the pennants: those of the knight. */
  livery: number;
  /** One hits the other with what it holds, and loses it. */
  squabble?: { waver: CrowdCat; taker: CrowdCat; at: number };
}

interface CrowdSpace {
  view: { width: number; height: number };
  /** Where the ears of the first row come to. */
  top: number;
  /** The width of a cat in the first row. */
  width: number;
  cheerAt: number;
  livery: number;
  watched: CrowdPlan['watched'];
}

export function planCrowd(space: CrowdSpace, random: () => number): CrowdPlan {
  const { view, top, cheerAt, livery, watched } = space;
  const cats: CrowdCat[] = [];
  let width = space.width;
  let ears = top;
  let before = -1;
  // All the places of `CAT_FACES` in a random order, and then again without the two that come once only.
  let places: number[] = [];
  const next = (): number => {
    if (places.length === 0) places = [...CAT_FACES.keys()].filter((paint) => cats.length === 0 || !onlyOne(paint));
    return places.splice(Math.min(places.length - 1, Math.floor(random() * places.length)), 1)[0]!;
  };
  // Row behind row, each nearer and larger, down to the lower edge of the screen.
  for (let row = 0; row < 4 && ears < view.height - width * 0.3; row += 1) {
    const gap = width * 0.86;
    const count = Math.ceil(view.width / gap) + 1;
    const from = (view.width - (count - 1) * gap) / 2 + (row % 2 ? gap / 2 : 0);
    for (let seat = 0; seat < count; seat += 1) {
      // No two alike side by side, and there is one Mowzer and one Maine Coon at most.
      let coat = next();
      while (catCoat(coat) === catCoat(before) && before >= 0) coat = next();
      before = coat;
      const dress = random();
      const holds: CrowdHold = random() < 0.2 ? 'pennant' : 'nothing';
      cats.push({
        x: from + seat * gap + (random() - 0.5) * width * 0.08,
        y: ears + (width * CAT_ASPECT) / 2 + (random() - 0.5) * width * 0.08,
        width: width * (0.94 + random() * 0.12),
        row,
        coat,
        hat: dress < 0.1 ? 'cone' : dress < 0.2 ? 'hood' : dress < 0.3 ? 'cap' : 'none',
        holds,
        side: random() < 0.5 ? 1 : -1,
        cheerAt: Math.round(cheerAt + random() * 420),
        paw: holds !== 'nothing' || random() < 0.45,
      });
    }
    ears += width * 0.74;
    width *= 1.16;
  }
  const pick = <T>(from: readonly T[]): T => from[Math.min(from.length - 1, Math.floor(random() * from.length))]!;
  const nextTo = (cat: CrowdCat, far: number) => cats.filter((other) => other !== cat && other.row === cat.row && Math.abs(other.x - cat.x) < cat.width * far);
  const eaters: CrowdCat[] = [];
  for (const holds of TREATS.flatMap((treat) => Array<Treat>(pick(TREAT_COUNTS)).fill(treat))) {
    // Well on the screen, in the first two rows, apart from each other, and in the first row not where the knight halts.
    const free = cats.filter(({ row, x }) => {
      const aside = Math.abs(x / view.width - 0.5);
      return row < 2 && aside < 0.4 && (row > 0 || aside > 0.14) && eaters.every((eater) => Math.abs(eater.x - x) > space.width * 1.8);
    });
    if (free.length === 0) break;
    const eater = pick(free);
    // Nothing of its neighbors comes before it.
    for (const cat of nextTo(eater, 1.2)) if (!eaters.includes(cat)) Object.assign(cat, { hat: 'none', holds: 'nothing', paw: false });
    Object.assign(eater, { holds, bites: pick(BITES), paw: true, cheerAt });
    eaters.push(eater);
  }
  // One hits its neighbor with it, who takes it.
  let squabble: CrowdPlan['squabble'];
  const pairs = eaters.flatMap((waver) =>
    nextTo(waver, 1.2)
      .filter((taker) => !eaters.includes(taker) && Math.abs(taker.x / view.width - 0.5) < 0.42 && !catCoat(waver.coat).great && !catCoat(taker.coat).great)
      .map((taker) => [waver, taker] as const),
  );
  if (pairs.length > 0 && random() < SQUABBLE_CHANCE) {
    const [waver, taker] = pick(pairs);
    const side = taker.x > waver.x ? 1 : -1;
    Object.assign(waver, { side, hat: 'none', bites: Math.min(1, waver.bites!) });
    // Side by side so that what the one holds is in the paw of the other when both lean in.
    Object.assign(taker, { x: waver.x + side * waver.width * REACH, y: waver.y, width: waver.width, side: -side, hat: 'none', paw: true, cheerAt, takes: { holds: waver.holds as Treat, bites: waver.bites! } });
    // The one who hits is drawn over the other.
    cats.splice(cats.indexOf(waver), 1);
    cats.splice(cats.indexOf(taker) + 1, 0, waver);
    squabble = { waver, taker, at: cheerAt + 1000 };
  }
  return { cats, grass: top + space.width * 0.9, watched, livery, ...(squabble && { squabble }) };
}

/* ----------------------------------------------------------------------------- the art: 100 x 130, seen from behind */

let clips = 0;

/** Where a bite is taken out of what it eats: teeth marks side by side. */
type Bite = readonly (readonly [x: number, y: number, r: number])[];

/** What it eats with bites out of it: nothing is left in them, and the meat shows along their edge. `shape` is its outline. */
function bitten(shape: string, drawing: string, bites: readonly Bite[], flesh: string): string {
  if (bites.length === 0) return drawing;
  clips += 1;
  const id = `crowd-bite-${clips}`;
  const marks = bites.flat().map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return (
    `<clipPath id="${id}-in"><path d="${shape}"/></clipPath>` +
    `<mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-100" width="80" height="140"><rect x="-40" y="-100" width="80" height="140" fill="#fff"/><g fill="#000">${marks}</g></mask>` +
    `<g mask="url(#${id})">${drawing}<g clip-path="url(#${id}-in)" fill="none"><g stroke="${INK}" stroke-width="10.4">${marks}</g><g stroke="${flesh}" stroke-width="8">${marks}</g><g stroke="${INK}" stroke-width="3">${marks}</g></g></g>`
  );
}

const LEG = 'M-4.4 -13 C-5 -21 -9.6 -27 -13.6 -35 C-18.6 -45 -16.4 -58 -6 -62.6 C4 -67 16.4 -62 18.4 -50.6 C20 -41.6 12.6 -33 8.4 -25.6 C6 -21.4 5.2 -17 4.8 -12.6 L2 -15 L0 -11.6 L-2 -15 Z';
const LEG_BITES: readonly Bite[] = [
  [[13, -64, 6], [19, -56, 6.4], [20.6, -47, 5.6]],
  [[-18, -49, 5], [-17.4, -41, 5.2], [-13.6, -34, 4.4]],
];
/** A turkey's drumstick, held by the bone: a long bare bone with its two knobs, and smoked meat that swells from a thin shank to a thick, lopsided end. */
const turkeyLeg = (bites: number, turned = false) =>
  `<g transform="translate(88.6 32) rotate(-9) scale(${turned ? -1.24 : 1.24} 1.24)">` +
  `<path d="M0 -20 L0 15" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M-3.6 18.6 h0 M3.8 17.4 h0" stroke="${INK}" stroke-width="10.6" stroke-linecap="round"/>` +
  '<path d="M0 -20 L0 15" stroke="#f3e6cb" stroke-width="5" stroke-linecap="round"/><path d="M-3.6 18.6 h0 M3.8 17.4 h0" stroke="#f3e6cb" stroke-width="7.4" stroke-linecap="round"/>' +
  bitten(
    LEG,
    `<path d="${LEG}" fill="#9a4f20" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
      // The far side in shadow, the shine of the skin, and its folds at the shank.
      '<path d="M17 -52 C18.6 -42.6 11 -34 7 -26.6 C5 -22.6 4.2 -18.6 4 -15 C2 -23 6 -30 9.6 -37 C12.6 -43 13.6 -50 11 -58 C14.4 -56.6 16.6 -54.4 17 -52 Z" fill="#6f3413"/>' +
      '<path d="M-11.8 -40 C-14 -48 -11.6 -55.6 -5 -58.4" fill="none" stroke="#dc9a55" stroke-width="3.6" stroke-linecap="round"/>' +
      '<path d="M-7.4 -28 C-4 -25.6 -1 -25.4 1.6 -26.6 M-5.4 -22 C-3 -20.4 -0.6 -20.2 1.4 -21 M-4 -37 C-1 -34.8 2.6 -35 5 -37 M0 -47 C2.4 -45.4 5.4 -45.6 7.4 -47.4" fill="none" stroke="#5e2c10" stroke-width="1.5" stroke-linecap="round"/>',
    LEG_BITES.slice(0, bites),
    '#e9b08a',
  ) +
  '</g>';

const FISH = 'M0 -70 C7 -66 13.4 -56 13.4 -45 C13.4 -34 8 -25 3.4 -18 C5 -13 9 -9 12 -4 C7 -5.6 3.4 -5.4 0 -7.6 C-3.4 -5.4 -7 -5.6 -12 -4 C-9 -9 -5 -13 -3.4 -18 C-8 -25 -12.4 -34 -12.4 -45 C-12.4 -56 -7 -66 0 -70 Z';
/** The last mark of each takes the fin with it. */
const FISH_BITES: readonly Bite[] = [
  [[15.6, -47, 5.4], [14.6, -39, 5.6], [10.6, -31.6, 4.8], [27, -41, 14]],
  [[-14.4, -40, 4.8], [-12, -33, 5], [-8, -27, 3.8], [-21.6, -32, 12]],
];
/** A whole fish off the grill, on a stick: crisp skin, the marks of the bars, and a white eye. */
const grilledFish = (bites: number, turned = false) =>
  `<g transform="translate(88.6 32) rotate(-9) scale(${turned ? -1.2 : 1.2} 1.2)">` +
  `<path d="M0 18 L0 -77" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M0 18 L0 -77" stroke="#d9ab6c" stroke-width="2.6" stroke-linecap="round"/>` +
  bitten(
    FISH,
    `<path d="M11 -54 C17 -50 19.6 -43 18 -35 C14.6 -36 11.6 -35 9.6 -32 Z M-11 -40 C-16 -38 -17.6 -33 -16.6 -28.6 C-13 -30 -10 -29.6 -7.6 -28 Z" fill="#8a5a2c" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="${FISH}" fill="#c98f4e" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
      // The pale belly, the bars of the grill, the gill and the eye.
      '<path d="M-3 -63 C-9 -58 -10.8 -51 -10.6 -45 C-10.4 -36 -6.6 -27.6 -2.6 -21 C-4.6 -32 -6.4 -48 -3 -63 Z" fill="#f0cf9a"/>' +
      '<path d="M-10 -44 L11.6 -50 M-9 -36 L12 -42 M-6 -28.4 L8.6 -32.6" fill="none" stroke="#5a2f14" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M-9.6 -53 C-4 -50.6 4 -50.8 10.4 -54.6" fill="none" stroke="#5a2f14" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M0 -16 L0 -10 M-3 -13 L-6.6 -7.6 M3 -13 L6.6 -7.6" fill="none" stroke="#7a4a22" stroke-width="1.3" stroke-linecap="round"/>' +
      `<circle cx="4.4" cy="-58.6" r="2.7" fill="#fffaf0" stroke="${INK}" stroke-width="1.3"/>`,
    FISH_BITES.slice(0, bites),
    '#fff3dc',
  ) +
  '</g>';

const TREAT_ART: Record<Treat, (bites: number, turned?: boolean) => string> = { 'turkey-leg': turkeyLeg, 'grilled-fish': grilledFish };

const pennant = (livery: number) => {
  const arms = liveryOf(livery);
  return (
    `<path d="M88 26 L91 -34" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M88 26 L91 -34" stroke="#c9955a" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M91 -33 L124 -24 L90.2 -13 Z" fill="${arms.field}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M90.9 -27 L109 -23 L90.4 -19 Z" fill="${arms.clothColor}"/>`
  );
};

/** What it has on its head, over the crown. */
function hatOf(hat: CrowdHat, color: string): string {
  const line = `stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`;
  if (hat === 'cone') {
    return (
      `<path d="M50 -28 C61 -22 70 2 72 34 C66 26 58 10 50 -24 Z" fill="#fdf8ec" opacity="0.85" ${line}/>` +
      `<path d="M37 17 L50 -29 L63 17 C55 21 45 21 37 17 Z" fill="${color}" ${line}/><path d="M37.6 15 C45 19 55 19 62.4 15" fill="none" stroke="#f2c230" stroke-width="3"/>`
    );
  }
  if (hat === 'cap') {
    return (
      `<path d="M33 19 C33 6 67 6 67 19 C58 24 42 24 33 19 Z" fill="${color}" ${line}/>` +
      `<path d="M62 12 C72 6 80 -6 77 -15 C70 -10 62 -2 59 9 Z" fill="#fdf8ec" ${line}/>`
    );
  }
  if (hat === 'hood') {
    return (
      `<path d="M30 30 C28 12 40 7 50 7 C60 7 72 12 70 30 C72 44 66 54 50 55 C34 54 28 44 30 30 Z" fill="${color}" ${line}/>` +
      `<path d="M50 7 C58 10 60 30 56 55" fill="none" stroke="#000" opacity="0.18" stroke-width="2"/>` +
      `<path d="M30 52 C38 60 62 60 70 52 L76 66 L65 62 L58 70 L50 63 L42 70 L35 62 L24 66 Z" fill="${mix(color, '#ffffff', 0.25)}" ${line}/>`
    );
  }
  return '';
}

const HAT_COLORS = ['#a8324a', '#2f5f9e', '#3d7a48', '#7a4a9a'];

// The body has round shoulders, as the cat that sits has (`SIT_BODY`), for when the head turns (owner, 2027-01-01).
const [BODY, HEAD] = ['M50 46 C36 46 30 58 25 69 C18 83.6 13.8 98 15 112 C16 124 26 129 50 129 C74 129 84 124 85 112 C86.2 98 82 83.6 75 69 C70 58 64 46 50 46 Z', 'M50 8 C68 8 77 20 77 34 C77 49 66 57 50 57 C34 57 23 49 23 34 C23 20 32 8 50 8 Z'];
/** Where a tail of another color grows out of the back. */
const TAIL_ROOT = 'M72 114 C63 111.6 56.6 115 56.6 119.6 C56.6 124.4 63 127 72 126 Z';

export function crowdCatSvg(cat: Pick<CrowdCat, 'coat' | 'hat' | 'holds' | 'bites' | 'takes' | 'side' | 'paw'>, livery = 0): string {
  const coat = catCoat(cat.coat);
  const own = FROM_BEHIND.get(coat) ?? {};
  const sleek = coat.hair === 'sleek';
  const long = coat.hair === 'long';
  const [body, head, wide] = long ? [BACK_LONG, BACK_HEAD_LONG, 0] : sleek ? [SLEEK_BACK, SLEEK_BACK_HEAD, 5.4] : [BODY, HEAD, 8.8];
  // A cat with colors of its own from behind has no stripes there.
  const stripe = coat.tabby?.stripe ?? (own.back || own.ears ? undefined : coat.mark);
  const limbFur = coat.legs ?? coat.fur;
  /** Patches inside an outline, and the outline again over their edges. */
  const patches = (shape: string, all: BackMarks['back'], edge = true) => {
    if (!all) return '';
    clips += 1;
    const id = `crowd-clip-${clips}`;
    return `<clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${all.map(([color, d]) => `<path d="${d}" fill="${color}"/>`).join('')}</g>${edge ? `<path d="${shape}" fill="none" ${line}/>` : ''}`;
  };
  const line = `stroke="${coat.line}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  const limb = 'M70 78 C80 68 86 52 87.6 34';
  const arm =
    '<g class="crowd-arm">' +
    (isTreat(cat.holds) ? `<g class="crowd-treat">${TREAT_ART[cat.holds](cat.bites ?? 0)}</g>` : cat.holds === 'pennant' ? pennant(livery) : '') +
    // What it takes keeps its sides, though this cat is mirrored: as it was, and with one more bite out of it.
    (cat.takes ? [0, 1].map((more) => `<g class="crowd-treat">${TREAT_ART[cat.takes!.holds](cat.takes!.bites + more, true)}</g>`).join('') : '') +
    `<path d="${limb}" fill="none" stroke="${coat.line}" stroke-width="17" stroke-linecap="round"/><path d="${limb}" fill="none" stroke="${limbFur}" stroke-width="12.8" stroke-linecap="round"/>` +
    (own.sleeve ? `<path d="M77.4 70 C81.4 64.4 83.4 58 85 51" fill="none" stroke="${own.sleeve}" stroke-width="12.8"/>` : '') +
    (own.paw ? `<path d="M86.4 44 C87 41 87.3 38 87.6 34" fill="none" stroke="${own.paw}" stroke-width="12.8" stroke-linecap="round"/>` : '') +
    `<path d="M84.6 27 L84.4 31 M90 27.4 L89.6 31.4" fill="none" stroke="${coat.line}" stroke-width="1.5" stroke-linecap="round"/>` +
    '</g>';
  const marks = (d: string, width: number) => (stripe ? `<path d="${d}" fill="none" stroke="${stripe}" stroke-width="${n(width)}" stroke-linecap="round"/>` : '');
  const tail = 'M66 121 C84 126 98 118 95 104 C93.6 97 86 97 85 103';
  const ear = (side: 1 | -1) => {
    if (coat.great) return greatBackEar(side, coat.fur, coat.tabby?.stripe ?? coat.line, line);
    const p = (x: number, y: number) => `${n(50 + side * x)} ${y}`;
    return `<path d="${sleek ? sleekBackEar(side) : `M${p(23, 27)} L${p(25, 1)} L${p(5, 13)} Z`}" fill="${own.ears?.[side === 1 ? 1 : 0] ?? coat.fur}" ${line}/>`;
  };
  const thinTail = () =>
    `<path d="${tail}" fill="none" stroke="${coat.line}" stroke-width="${n(wide + 4.2)}" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${own.tail ?? coat.fur}" stroke-width="${wide}" stroke-linecap="round"/>` +
    (own.tip ? `<path d="M95.2 106 C95 97 86 97 85 103" fill="none" stroke="${own.tip}" stroke-width="${wide}" stroke-linecap="round"/>` : '') +
    marks('M84 121.6 L86 117 M92 113 L96.6 114', 3) +
    // The seam of the outline where the tail leaves the body goes under fur again.
    `<path d="${sleek ? 'M58 118 C64 117.4 70 118.4 72 121 C70 124.4 64 124 58 122.6 Z' : own.tail ? TAIL_ROOT : 'M58 112 C64 110 70 114 70 119 C70 124 64 127 58 126 Z'}" fill="${own.tail ?? coat.fur}"/>`;
  return (
    `<svg ${frameOf(coat, 100, 130, 129)} aria-hidden="true" focusable="false"${cat.side === -1 ? ' style="transform: scaleX(-1)"' : ''}>` +
    (cat.paw ? arm : '') +
    // The body: narrow shoulders and a broad seat, with the spine in shadow.
    `<path d="${body}" fill="${coat.fur}" ${line}/>` +
    patches(body, own.back) +
    marks('M50 64 L50 114', 5) +
    marks('M30.6 72 C34 75.6 38 76.6 41 75.6 M69.4 72 C66 75.6 62 76.6 59 75.6 M22 87 C27 91.4 32 92.6 36.6 91.4 M78 87 C73 91.4 68 92.6 63.4 91.4 M17.6 103 C23 107 28 108 33 106.6 M82.4 103 C77 107 72 108 67 106.6', 4) +
    `<path d="M27 127 C22 118 23 106 31 99 M73 127 C78 118 77 106 69 99" fill="none" stroke="${coat.line}" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>` +
    (long ? `<path d="${BACK_TAIL_LONG}" fill="${own.tail ?? coat.fur}" ${line}/>${coat.great && coat.tabby ? patches(BACK_TAIL_LONG, [[coat.tabby.stripe, GREAT_BACK_RINGS]]) : ''}${patches(BACK_TAIL_LONG, own.tip ? [[own.tip, BACK_TAIL_TIP]] : undefined)}` : thinTail()) +
    (coat.tabby?.collar ? `<path d="M33 56 C42 62 58 62 67 56" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="M33 56 C42 62 58 62 67 56" fill="none" stroke="${coat.tabby.collar}" stroke-width="5" stroke-linecap="round"/>` : '') +
    '<g class="crowd-head">' +
    ear(1) + ear(-1) +
    // Long fur of the head falls into that of the back, so there is no line under it.
    `<path d="${head}" fill="${coat.fur}" ${long ? '' : line}/>` +
    patches(head, own.head, !long) +
    (long ? `<path d="${BACK_HEAD_EDGE}" fill="none" ${line}/>` : '') +
    marks('M50 11 L50 29 M42 12.6 L41.4 25 M58 12.6 L58.6 25 M26 36 C31 39 34 39 37 38 M74 36 C69 39 66 39 63 38 M30 46 C35 48 39 48 41 46.6 M70 46 C65 48 61 48 59 46.6', 3.6) +
    hatOf(cat.hat, HAT_COLORS[cat.coat % HAT_COLORS.length]!) +
    '</g></svg>'
  );
}

/* ------------------------------------------------------------------------------------------------------- the play */

export const CROWD_IN_MS = 650;
const CROWD_OUT_MS = 500;

/** Runs through poses at given times, and keeps the last. */
function poses(element: Element | null, keys: readonly (readonly [at: number, pose: Keyframe])[], easing = 'ease-in-out'): void {
  const [from, to] = [keys[0]![0], keys.at(-1)![0]];
  if (element) animate(element, keys.map(([at, pose]) => ({ easing, ...pose, offset: (at - from) / (to - from) })), from, to - from);
}

const BONK = `<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false"><path d="M30 2 L35 17 L48 7 L44 22 L58 24 L46 32 L56 44 L41 41 L40 57 L30 45 L19 56 L19 41 L4 44 L14 32 L2 23 L17 22 L12 7 L25 17 Z" fill="#ffd94a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 17 L33 25 L41 23 L36 30 L42 37 L33 36 L30 44 L27 36 L18 38 L24 30 L18 23 L27 25 Z" fill="#fff8e0"/></svg>`;

/** The one waves what it eats and hits the other on the head; that one takes it, has a bite, and waves it in its turn. */
function playSquabble(stand: HTMLElement, element: HTMLElement, cat: CrowdCat, squabble: NonNullable<CrowdPlan['squabble']>, until: number): void {
  const { waver, taker, at } = squabble;
  const [arm, head] = [element.querySelector('.crowd-arm'), element.querySelector('.crowd-head')];
  const treats = [...element.querySelectorAll('.crowd-treat')];
  const turn = (degrees: number, x = 0, y = 0): Keyframe => ({ transform: `translate(${x}px, ${y}px) rotate(${degrees}deg)` });
  /** Shown from one time to another. */
  const shown = (treat: Element | undefined, from: number, to: number) => {
    if (treat) animate(treat, [0, from, to].flatMap((when, index) => (when >= until ? [] : [{ offset: when / until, opacity: index === 1 || (index === 0 && from === 0) ? 1 : 0, easing: 'step-end' }])).concat({ offset: 1, opacity: to >= until ? 1 : 0, easing: 'linear' }), 0, until);
  };
  const waves = (from: number, count: number, beat: number) => Array.from({ length: count }, (_, index) => [from + index * beat, turn(index % 2 ? -14 : 20)] as const);
  if (cat === waver) {
    poses(arm, [
      [cat.cheerAt, turn(6)],
      ...waves(cat.cheerAt + 150, 5, 160),
      [at, { ...turn(-16), easing: 'ease-in' }],
      [at + SQUABBLE.hit, { ...turn(36), easing: 'ease-out' }],
      [at + SQUABBLE.hit + 130, turn(25)],
      [at + SQUABBLE.reach + 250, turn(9)],
      [at + SQUABBLE.takes + 300, turn(9)],
      [at + SQUABBLE.takes + 800, turn(128)],
    ]);
    // It looks after it.
    poses(head, [[at + SQUABBLE.takes, { rotate: '0deg' }], [at + SQUABBLE.takes + 250, { rotate: '9deg' }], [at + SQUABBLE.eaten, { rotate: '9deg' }], [at + SQUABBLE.waves, { rotate: '0deg' }]]);
    shown(treats[0], 0, at + SQUABBLE.takes);
    return;
  }
  poses(arm, [
    [at, turn(128)],
    [at + SQUABBLE.reach, turn(128)],
    [at + SQUABBLE.takes - 60, turn(9)],
    [at + SQUABBLE.takes + 60, turn(9)],
    // In front of its face, so behind its head for us.
    [at + SQUABBLE.eats, turn(-12, -16, 46)],
    [at + SQUABBLE.eaten, turn(-12, -16, 46)],
    ...waves(at + SQUABBLE.waves, 7, 190),
    [at + SQUABBLE.waves + 7 * 190, turn(6)],
  ]);
  poses(head, [
    [at + SQUABBLE.hit - 20, { rotate: '0deg', translate: '0 0', easing: 'ease-out' }],
    [at + SQUABBLE.hit + 90, { rotate: '-15deg', translate: '-2px 3px' }],
    [at + SQUABBLE.reach, { rotate: '8deg', translate: '0 0' }],
    [at + SQUABBLE.takes, { rotate: '8deg', translate: '0 0' }],
    ...[0, 1, 2, 3, 4].map((nod) => [at + SQUABBLE.eats + nod * 180, { rotate: '0deg', translate: `0 ${nod % 2 ? 4 : 0}px` }] as const),
    [at + SQUABBLE.eaten, { rotate: '0deg', translate: '0 0' }],
  ]);
  shown(treats[0], at + SQUABBLE.takes, at + SQUABBLE.bite);
  shown(treats[1], at + SQUABBLE.bite, until);
  const star = fixedBox('crowd-bonk', taker.x + taker.side * taker.width * 0.1, taker.y - taker.width * 0.54, taker.width * 0.56, taker.width * 0.56);
  star.innerHTML = BONK;
  stand.append(star);
  animate(star, [{ opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1.15, offset: 0.2 }, { opacity: 1, scale: 1, offset: 0.7 }, { opacity: 0, scale: 1.1 }], at + SQUABBLE.hit - 30, 520);
}

/** What is heard of a squabble: the blow, a word about it, and two bites. */
export function squabbleSounds({ squabble }: CrowdPlan): { sounds: SoundCue[]; voices: VoiceCue[] } {
  if (!squabble) return { sounds: [], voices: [] };
  const { at } = squabble;
  return {
    sounds: [{ at: at + SQUABBLE.hit, sound: 'tok' }, { at: at + SQUABBLE.bite - 200, sound: 'chomp' }, { at: at + SQUABBLE.bite + 160, sound: 'chomp' }],
    voices: [{ at: at + SQUABBLE.hit + 130, voice: 'trill', rate: 1.2, level: 0.5 }],
  };
}

export function playCrowd(layer: HTMLElement, crowd: CrowdPlan, view: { width: number; height: number }, until: number): void {
  const stand = document.createElement('div');
  stand.className = 'scene-actor tourney-crowd';
  stand.style.width = `${view.width.toFixed(0)}px`;
  stand.style.height = `${view.height.toFixed(0)}px`;
  const grass = document.createElement('div');
  grass.className = 'tourney-grass';
  grass.style.top = `${crowd.grass.toFixed(1)}px`;
  stand.append(grass);
  layer.append(stand);
  const down = `translateY(${Math.max(0, view.height - crowd.grass + 160).toFixed(0)}px)`;
  animate(
    stand,
    [
      { transform: down, easing: 'cubic-bezier(0.2, 0.8, 0.4, 1)' },
      { transform: 'translateY(0)', offset: CROWD_IN_MS / until, easing: 'linear' },
      { transform: 'translateY(0)', offset: 1 - CROWD_OUT_MS / until, easing: 'ease-in' },
      { transform: down },
    ],
    0,
    until,
  );
  for (const cat of crowd.cats) {
    const element = fixedBox('crowd-cat', cat.x, cat.y, cat.width, cat.width * CAT_ASPECT);
    element.innerHTML = crowdCatSvg(cat, crowd.livery);
    stand.append(element);
    const head = element.querySelector('.crowd-head');
    const last = crowd.watched.at(-1)!.at;
    const along = cat.x / view.width;
    if (head) {
      animate(
        head,
        crowd.watched.map(({ at, along: knight }) => {
          // A mirrored cat leans the other way in its own picture.
          const lean = clamp((knight - along) * 22, -12, 12) * cat.side;
          return { offset: at / last, transform: `translateX(${(lean * 0.35).toFixed(1)}px) rotate(${lean.toFixed(1)}deg)`, easing: 'ease-in-out' };
        }),
        0,
        last,
      );
    }
    // Up and down with joy, each in its own time.
    const hop = lerp(3, 6, cat.paw ? 1 : 0.3);
    const squabbles = cat === crowd.squabble?.waver || cat === crowd.squabble?.taker;
    animate(element, [{ transform: 'translateY(0)' }, { transform: `translateY(-${hop.toFixed(1)}%)`, offset: 0.4 }, { transform: 'translateY(0)' }], cat.cheerAt, 420, 'ease-in-out', squabbles ? 2 : 4);
    if (squabbles) {
      playSquabble(stand, element, cat, crowd.squabble!, until);
      continue;
    }
    const arm = element.querySelector('.crowd-arm');
    if (!arm) continue;
    const held = cat.holds !== 'nothing';
    const cheer = held ? 2700 : 1900;
    // Down behind its back, then up, and waved. What it holds is up all the while.
    const treat = isTreat(cat.holds);
    const low = treat ? 6 : held ? 26 : 128;
    const [out, back] = treat ? [20, -14] : [12, -9];
    const beats = treat ? 12 : 8;
    const shakes = Array.from({ length: beats }, (_, index) => ({
      offset: 0.14 + (0.72 * index) / beats,
      transform: `rotate(${index % 2 ? back : out}deg)`,
      easing: 'ease-in-out',
    }));
    animate(arm, [{ transform: `rotate(${low}deg)`, easing: 'ease-out' }, ...shakes, { offset: 0.88, transform: 'rotate(0deg)', easing: 'ease-in' }, { transform: `rotate(${low}deg)` }], cat.cheerAt, cheer);
  }
}
