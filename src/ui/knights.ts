/**
 * The jousting art: armoured capybaras in flowing cloth, and the cat knights who ride them,
 * each under one of the ten coats of arms. Original artwork, drawn as SVG strings on the same
 * 150 x 120, so a knight lies exactly over its steed.
 */
import { lerp, svgNumber as n } from '../math';
import { type ClothPattern, liveryOf, mix, shieldShapes } from './heraldry';
import { tailTip } from './coat-marks';
import { catCoat, catFace } from './pets';

export { LIVERIES, type Livery, bannerRollSvg, heraldBannerSvg, heraldShieldSvg } from './heraldry';

const INK = '#2b2420';
const STEEL = '#b4bdc9';
const STEEL_LIGHT = '#dfe5ec';
const STEEL_DARK = '#7f8996';
const MAIL = '#858c96';
const LINEN = '#f6eed8';
const LINEN_SHADE = '#d3c7a6';
const LEATHER = '#754527';
const LEATHER_WORN = '#a87a4f';
const BRASS = '#d9a93a';
const WOOD = '#c9955a';

const OUTLINE = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const DETAIL = `fill="none" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"`;

type Point = readonly [number, number];


/** A smooth curve through evenly spaced points, as a function of 0 to 1. */
function spline(points: readonly Point[]): (along: number) => Point {
  const last = points.length - 1;
  const at = (index: number): Point => {
    if (index < 0) return [2 * points[0]![0] - points[1]![0], 2 * points[0]![1] - points[1]![1]];
    if (index > last) {
      return [2 * points[last]![0] - points[last - 1]![0], 2 * points[last]![1] - points[last - 1]![1]];
    }
    return points[index]!;
  };
  return (along) => {
    const span = Math.min(last - 1, Math.max(0, Math.floor(along * last)));
    const t = along * last - span;
    const [a, b, c, d] = [at(span - 1), at(span), at(span + 1), at(span + 2)];
    const axis = (k: 0 | 1) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * t +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
    return [axis(0), axis(1)];
  };
}

/* ------------------------------------------------------------------ the capybara's cloth */

/**
 * The cloth hangs from the line of the back (rump first) to a wavy hem. A point on it is
 * given as (along, down), each 0 to 1, so a pattern drawn on the flat follows the drape.
 * It starts outside the rump: a strip of bare fur behind it looks like a tail.
 */
const CLOTH_TOP = spline([[7.4, 72], [9, 54.5], [22, 42.2], [42, 41.8], [62, 43], [80, 44], [95, 45.4], [105, 56], [112, 72]]);
const CLOTH_HEM = spline([[4, 89], [17, 97], [32, 91.5], [47, 97], [62, 92], [78, 97], [93, 92], [107, 97], [119, 91]]);

function onCloth(along: number, down: number): Point {
  const top = CLOTH_TOP(along);
  const hem = CLOTH_HEM(along);
  return [lerp(top[0], hem[0], down), lerp(top[1], hem[1], down)];
}

/** A line across the flat cloth, as points on the hanging one. */
function clothLine(from: Point, to: Point, skipFirst = false): string[] {
  const steps = Math.max(1, Math.ceil(Math.abs(to[0] - from[0]) * 28));
  const made: string[] = [];
  for (let step = skipFirst ? 1 : 0; step <= steps; step += 1) {
    const [x, y] = onCloth(lerp(from[0], to[0], step / steps), lerp(from[1], to[1], step / steps));
    made.push(`${n(x)} ${n(y)}`);
  }
  return made;
}

/** A shape on the flat cloth, as a closed path on the hanging one. */
function clothShape(shape: readonly Point[]): string {
  const points = shape.flatMap((corner, index) => clothLine(corner, shape[(index + 1) % shape.length]!, true));
  return points.length > 2 ? `M${points.join('L')}Z` : '';
}

/** Cuts a shape down to the cloth: what is left of it inside the unit square. */
function trimToCloth(shape: readonly Point[]): Point[] {
  let kept = [...shape];
  for (const [axis, limit] of [[0, 0], [0, 1], [1, 0], [1, 1]] as const) {
    const inside = (point: Point) => (limit === 0 ? point[axis] >= 0 : point[axis] <= 1);
    const next: Point[] = [];
    for (const [index, point] of kept.entries()) {
      const before = kept[(index + kept.length - 1) % kept.length]!;
      if (inside(point) !== inside(before)) {
        const share = (limit - before[axis]) / (point[axis] - before[axis]);
        next.push([lerp(before[0], point[0], share), lerp(before[1], point[1], share)]);
      }
      if (inside(point)) next.push(point);
    }
    kept = next;
  }
  return kept;
}

/** The shapes of each pattern in the second colour, on the flat cloth. */
const CLOTH_SHAPES: Record<ClothPattern, () => Point[][]> = {
  halved: () => [[[0, 0], [0.5, 0], [0.5, 1], [0, 1]]],
  bends: () =>
    [0, 1, 2, 3, 4, 5].map((stripe) => {
      const left = -0.4 + stripe * 0.26;
      return [[left, 0], [left + 0.13, 0], [left + 0.43, 1], [left + 0.3, 1]];
    }),
  lozenges: () => {
    const shapes: Point[][] = [];
    for (let row = 0; row <= 2; row += 1) {
      for (let column = 0; column <= 7; column += 1) {
        const [u, v] = [column / 7, row / 2];
        shapes.push([[u, v - 0.25], [u + 1 / 14, v], [u, v + 0.25], [u - 1 / 14, v]]);
      }
    }
    return shapes;
  },
  checks: () => {
    const shapes: Point[][] = [];
    for (let row = 0; row < 3; row += 1) {
      for (let column = row % 2; column < 8; column += 2) {
        shapes.push([[column / 8, row / 3], [(column + 1) / 8, row / 3], [(column + 1) / 8, (row + 1) / 3], [column / 8, (row + 1) / 3]]);
      }
    }
    return shapes;
  },
  bars: () => [0.2, 0.6].map((top) => [[0, top], [1, top], [1, top + 0.2], [0, top + 0.2]]),
  pales: () =>
    [1, 3, 5, 7, 9, 11].map((stripe) => [[stripe / 13, 0], [(stripe + 1) / 13, 0], [(stripe + 1) / 13, 1], [stripe / 13, 1]]),
  quarters: () => [
    [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]],
    [[0.5, 0.5], [1, 0.5], [1, 1], [0.5, 1]],
  ],
  chevrons: () =>
    [0.34, 0.78, 1.22].map((top) => {
      const peaks: Point[] = [[0, 0], [0.25, -0.3], [0.5, 0], [0.75, -0.3], [1, 0]];
      return [
        ...peaks.map(([u, rise]): Point => [u, top + rise]),
        ...peaks.map(([u, rise]): Point => [u, top + rise + 0.22]).reverse(),
      ];
    }),
  roundels: () => {
    const shapes: Point[][] = [];
    for (const [row, down] of [0.27, 0.73].entries()) {
      for (let column = 0; column < 6; column += 1) {
        const along = 0.09 + column * 0.185 + row * 0.09;
        shapes.push(
          Array.from({ length: 14 }, (_, corner): Point => {
            const angle = (corner / 14) * Math.PI * 2;
            return [along + Math.cos(angle) * 0.052, down + Math.sin(angle) * 0.13];
          }),
        );
      }
    }
    return shapes;
  },
  trellis: () => {
    const shapes: Point[][] = [];
    for (let line = 0; line < 12; line += 1) {
      const from = -0.34 + line * 0.125;
      shapes.push([[from, 0], [from + 0.03, 0], [from + 0.37, 1], [from + 0.34, 1]]);
      shapes.push([[from + 0.34, 0], [from + 0.37, 0], [from + 0.03, 1], [from, 1]]);
    }
    return shapes;
  },
};

/** The cloth over the capybara's back and sides, patterned in the two colours of the arms. */
function caparison(pattern: ClothPattern, field: string, second: string): string {
  const whole = clothShape([[0, 0], [1, 0], [1, 1], [0, 1]]);
  const shapes = CLOTH_SHAPES[pattern]()
    .map((shape) => clothShape(trimToCloth(shape)))
    .join('');
  // Folds, running down to the dips of the hem, and a shadow along it.
  const folds = [0.15, 0.4, 0.66, 0.9]
    .map((along) => `M${clothLine([along - 0.02, 0.4], [along, 1]).join('L')}`)
    .join('');
  const hemShade = clothShape([[0, 0.9], [1, 0.9], [1, 1], [0, 1]]);
  return (
    `<path d="${whole}" fill="${field}"/>` +
    `<path d="${shapes}" fill="${second}"/>` +
    `<path d="${hemShade}" fill="#000" opacity="0.16"/>` +
    `<path d="${folds}" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" opacity="0.2"/>` +
    `<path d="${whole}" fill="none" ${OUTLINE}/>`
  );
}

/* ------------------------------------------------------------------------- the capybara */

const FUR = '#a9703f';
const FUR_DARK = '#7b4c2b';
const FUR_FAR = '#5f3a21';
const FUR_LIGHT = '#c48e58';

/** One short leg, its hip in the middle of the top at (x, 76) and its webbed toes at 114. */
function capybaraLeg(x: number, fore: boolean, shade: string): string {
  const toes = (fore ? [1.2, 4.4, 7.6] : [2.6, 6.4])
    .map((toe) => `M${n(x + toe)} 110.6 L${n(x + toe)} 114`)
    .join('');
  return (
    '<g class="mount-leg">' +
    `<path d="M${n(x - 7)} 76 L${n(x + 7)} 76 L${n(x + 3.6)} 100 C${n(x + 5)} 105 ${n(x + 10)} 107 ${n(x + 10.5)} 111 L${n(x + 10.5)} 114 L${n(x - 5.5)} 114 L${n(x - 4.4)} 100 Z" fill="${shade}" ${OUTLINE}/>` +
    `<path d="${toes}" ${DETAIL}/>` +
    '</g>'
  );
}

const CAPYBARA_HEAD =
  'M103 55 C104 51 108 49.2 114 49.2 L142 51 C148 51.3 152 53.4 152.4 58.4 L152 69 C152 72.6 150.6 74.8 148.2 75.4 C149.2 78 147.4 80.6 143.2 81.6 L129 85 C123 86.6 118.6 88.6 116 92';

/**
 * A capybara in armour and a flowing cloth, a cat knight's steed: 150 x 120, facing right,
 * feet at 114. Its legs are the four `mount-leg` parts (far hind, far fore, near hind, near
 * fore), which swing about their tops under the cloth.
 */
export function capybaraSvg(livery: number): string {
  const arms = liveryOf(livery);
  const lining = mix(arms.field, INK, 0.5);
  return (
    '<svg viewBox="0 0 150 120" aria-hidden="true" focusable="false">' +
    // The far side of the cloth, seen under the belly.
    `<path d="M16 84 L116 84 L121 92 L109 98.5 L95 94 L80 99 L64 94 L49 99 L34 94 L21 98.5 L9 90 Z" fill="${lining}" ${OUTLINE}/>` +
    capybaraLeg(24, false, FUR_FAR) +
    capybaraLeg(91, true, FUR_FAR) +
    // Body: a barrel with a high round rump and no tail.
    `<path d="M100 45 L32 43 C18 43 9.5 54 9.5 68 C9.5 79 12 86 18 90 L112 90 L112 60 Z" fill="${FUR}" ${OUTLINE}/>` +
    // Head: a deep blunt brick carried low, the nose squared off.
    `<path d="${CAPYBARA_HEAD} L104 92 Z" fill="${FUR}"/>` +
    `<path d="M138.6 50.8 C136 59 136.6 72 141 82.1 L143.2 81.6 C147.4 80.6 149.2 78 148.2 75.4 C150.6 74.8 152 72.6 152 69 L152.4 58.4 C152 53.4 148 51.3 142 51 Z" fill="${FUR_DARK}"/>` +
    `<path d="M117 74 C121 79 128 81.4 135 80.6 L129 85 C123 86.6 119.4 88 117 90.4 Z" fill="${FUR_LIGHT}"/>` +
    `<path d="${CAPYBARA_HEAD}" fill="none" ${OUTLINE}/>` +
    // Mouth, nostril, and a calm half-shut eye.
    `<path d="M151.8 70.4 C147.6 72.8 142.8 73.2 139.4 71.4" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>` +
    `<path d="M146.4 55.8 C147.6 54.2 149.6 54.5 150 56.5" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>` +
    `<circle cx="123.4" cy="60" r="2.7" fill="${INK}"/>` +
    `<circle cx="124.3" cy="60.9" r="0.7" fill="#fff"/>` +
    `<path d="M120 59.6 C121.5 56.6 125.4 56.6 127 59.6 Z" fill="${FUR}"/>` +
    `<path d="M119.8 59.6 L127.2 59.6" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>` +
    capybaraLeg(33, false, FUR_DARK) +
    capybaraLeg(100, true, FUR_DARK) +
    caparison(arms.cloth, arms.field, arms.clothColor) +
    // Neck plates, and a steel plate down the brow that leaves the muzzle bare.
    [0, 1, 2]
      .map((plate) => {
        const x = 94.6 + plate * 3.6;
        const y = plate * 1.3;
        return `<path d="M${n(x)} ${n(48.6 + y)} C${n(x + 1)} ${n(44.8 + y)} ${n(x + 4)} ${n(43.6 + y)} ${n(x + 6.4)} ${n(44.6 + y)} L${n(x + 8)} ${n(56 + y)} C${n(x + 5.6)} ${n(58 + y)} ${n(x + 2.6)} ${n(58 + y)} ${n(x + 0.6)} ${n(56.4 + y)} Z" fill="${plate === 2 ? STEEL_LIGHT : STEEL}" ${OUTLINE}/>`;
      })
      .join('') +
    `<path d="M111.6 48.6 L143 50.7 C145.4 50.9 146.3 52.8 145.2 54.4 C143 57 138 56.8 132.4 56.2 C128.6 53.2 122 52.4 118.2 55.4 C116.4 56.8 115.2 59.4 114.8 62.2 C111 62.2 107.8 60.2 106.2 57 C105 53.8 107.4 49.4 111.6 48.6 Z" fill="${STEEL}" ${OUTLINE}/>` +
    `<path d="M119 51.2 L141 52.8" fill="none" stroke="${STEEL_LIGHT}" stroke-width="1.4" stroke-linecap="round"/>` +
    `<circle cx="110.6" cy="58.4" r="0.9" fill="${INK}"/><circle cx="139.6" cy="54.4" r="0.8" fill="${INK}"/>` +
    // A small round ear, far back, standing through the plate.
    `<path d="M108.4 50.2 C107.2 45.4 110.4 42.6 113.6 43.8 C116.2 44.8 117 48 115.6 50.8 C113.4 52 110.2 51.8 108.4 50.2 Z" fill="${FUR_DARK}" ${OUTLINE}/>` +
    `<path d="M110.8 49.2 C110.4 47 111.6 45.6 113.2 46 C114.2 46.8 114.2 48.4 113.6 49.6 Z" fill="${FUR_LIGHT}"/>` +
    // The saddle, with a high back and front.
    `<path d="M58 51 L85 51 L83 63 C75 66.5 66 66.5 60 63 Z" fill="${mix(LEATHER, INK, 0.25)}" ${OUTLINE}/>` +
    `<path d="M50.5 51 C49 43 54.4 40.4 57.6 44.6 L60 49 L80 49 C82 44 86 41 89 43 C91.4 45 90.4 50 88 53.4 L52 53.4 Z" fill="${LEATHER}" ${OUTLINE}/>` +
    `<path d="M61 51 L79.6 51" fill="none" stroke="${LEATHER_WORN}" stroke-width="1.3" stroke-linecap="round"/>` +
    '</svg>'
  );
}

/* --------------------------------------------------------------------------- the knight */

/** Where the shield's top left corner is, and how big its squares are. */
const SHIELD_AT = { x: 83, y: 15, cell: 1.9 } as const;

/** The helm, about a face of radius r at (cx, cy): `back` goes behind the face, `front` over it. */
function knightHelm(cx: number, cy: number, r: number): { back: string; front: string } {
  const p = (dx: number, dy: number) => `${n(cx + dx * r)} ${n(cy + dy * r)}`;
  return {
    back: `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.05)}" rx="${n(r * 1.24)}" ry="${n(r * 1.17)}" fill="${STEEL_DARK}" ${OUTLINE}/>`,
    front:
      // A skull over the brow, with an ear to either side.
      `<path d="M${p(-1.23, 0)} C${p(-1.28, -0.52)} ${p(-1.16, -0.92)} ${p(-0.97, -1.1)} L${p(-0.86, -1.6)} L${p(-0.25, -1.18)} C${p(-0.1, -1.23)} ${p(0.1, -1.23)} ${p(0.25, -1.18)} L${p(0.86, -1.6)} L${p(0.97, -1.1)} C${p(1.16, -0.92)} ${p(1.28, -0.52)} ${p(1.23, 0)} L${p(0.98, -0.03)} C${p(0.96, -0.26)} ${p(0.88, -0.39)} ${p(0.79, -0.47)} C${p(0.3, -0.64)} ${p(-0.3, -0.64)} ${p(-0.79, -0.47)} C${p(-0.88, -0.39)} ${p(-0.96, -0.26)} ${p(-0.98, -0.03)} Z" fill="${STEEL}" ${OUTLINE}/>` +
      `<path d="M${p(-0.78, -1.3)} L${p(-0.46, -1.1)} L${p(-0.76, -0.99)} Z M${p(0.78, -1.3)} L${p(0.46, -1.1)} L${p(0.76, -0.99)} Z" fill="${STEEL_DARK}"/>` +
      `<path d="M${p(0, -1.2)} L${p(0, -0.62)}" ${DETAIL}/>` +
      `<path d="M${p(-1, -0.66)} C${p(-0.83, -0.96)} ${p(-0.48, -1.08)} ${p(-0.22, -1.1)}" fill="none" stroke="${STEEL_LIGHT}" stroke-width="1.4" stroke-linecap="round"/>`,
  };
}

/** The near leg of a knight astride, in plate: thigh, shin, a pointed shoe with a spur, and the knee over them. */
const RIDING_LEG =
  `<path d="M61 47.6 C68 46.6 78 48.6 84.6 51 C88 52.6 89.4 55.6 88.4 58.6 L86.4 61.6 C79 61 70 59.6 63 57.6 Z" fill="${STEEL}" ${OUTLINE}/>` +
  `<path d="M70 51.4 C75 51.8 79.6 53 83 54.6" ${DETAIL}/>` +
  `<path d="M82.6 59 C81.6 64 82.4 69 83 74.4 L90.2 74.4 C90.8 69 91 64 91 59 Z" fill="${STEEL}" ${OUTLINE}/>` +
  `<path d="M82.6 79.6 L78.8 80.8" fill="none" ${OUTLINE}/><circle cx="78" cy="81" r="1.5" fill="${BRASS}" stroke="${INK}" stroke-width="1"/>` +
  `<path d="M82.4 73.8 L90.4 73.8 C94.4 75.8 98.8 78.8 101.4 82.2 L82.4 82.2 Z" fill="${STEEL}" ${OUTLINE}/>` +
  `<path d="M88.4 74.8 L88.4 82 M93 77 L93 82 M85.4 61.4 L85.8 73" ${DETAIL}/>` +
  `<ellipse cx="86.6" cy="56.8" rx="4.9" ry="4.7" fill="${STEEL_LIGHT}" ${OUTLINE}/>`;

/**
 * The legs of a knight sitting on its haunches, as a cat does, turned a little the way it rides: the far foot
 * peeping out, the round near haunch in plate, and the near foot flat in front of it.
 */
const SITTING_LEGS =
  `<path d="M78 51.6 L88 51.6 C93 52 97.4 54 98.6 57 L78 57 Z" fill="${STEEL_DARK}" ${OUTLINE}/>` +
  `<path d="M57 58.8 C54.6 49 61 42.8 69.4 43 C78 43.2 83.4 49.4 82 58.8 Z" fill="${STEEL}" ${OUTLINE}/>` +
  `<path d="M61.4 52.6 C62.6 48.4 65.6 46.2 69.6 46.2" fill="none" stroke="${STEEL_LIGHT}" stroke-width="1.6" stroke-linecap="round"/>` +
  `<path d="M74.4 47.6 C77.2 50.2 78 54 77.2 58" ${DETAIL}/>` +
  `<path d="M70 54.4 C75 52.8 82.6 52.8 87.4 54 C91 55 93.4 57 93.6 59.8 L69.4 59.8 C68.4 57.8 68.6 55.6 70 54.4 Z" fill="${STEEL_LIGHT}" ${OUTLINE}/>` +
  `<path d="M80.6 53.8 L80.6 59.2 M85.6 54.2 L85.8 59.2" ${DETAIL}/>`;

/**
 * A cat knight on the same 150 x 120 as its steed: steel plate under a plain linen tabard
 * and a worn belt, its face in an open helm with steel ears, its shield before it. Its lance
 * is a very long pole with a feather toy on the end (the `knight-lance` group, which turns
 * about the paw; the feathers are `knight-lance-tip`). It rides astride a saddle, or sits up on
 * its haunches on a vacuum's shell, where there is nothing to put a leg over.
 */
export function catKnightSvg(livery: number, seat: 'saddle' | 'shell' = 'saddle'): string {
  const arms = liveryOf(livery);
  const coat = catCoat(arms.coat);
  const tail =
    seat === 'saddle'
      ? 'M58 50 C45 54 37 45 40 34 C41.6 28 48 27.6 49.6 32'
      : 'M57 55.6 C44 59 36.6 48 40 34 C41.6 28 48 27.6 49.6 32';
  const helm = knightHelm(69.5, 0.5, 11);
  return (
    '<svg viewBox="0 0 150 120" aria-hidden="true" focusable="false">' +
    `<path d="${tail}" fill="none" stroke="${coat.line}" stroke-width="6.4" stroke-linecap="round"/>` +
    `<path d="${tail}" fill="none" stroke="${coat.marks?.tail ?? coat.fur}" stroke-width="4" stroke-linecap="round"/>` +
    tailTip(tail, 4, coat.marks?.tip) +
    (coat.mark ? `<path d="M40.2 33.2 C41.6 28 48 27.6 49.6 32" fill="none" stroke="${coat.mark}" stroke-width="4" stroke-linecap="round"/>` : '') +
    (seat === 'saddle' ? RIDING_LEG : '') +
    // The tabard: plain linen, belted, its skirt split at the side for the thigh.
    `<path d="M56.6 16 C60.6 13.6 78 13.6 81 16 L82 41.6 L55.6 41.6 Z" fill="${LINEN}" ${OUTLINE}/>` +
    (seat === 'saddle'
      ? `<path d="M55.8 45.2 L82.2 45.2 C82.8 47 82.8 49.4 82.2 51.6 C77 49.6 71.6 49.8 67.6 51.6 C67 54.6 66.2 57.6 65.2 60.4 L60 58.6 L54.6 60.4 C53.4 54.6 54 49 55.8 45.2 Z" fill="${LINEN}" ${OUTLINE}/>`
      : `<path d="M55.8 45.2 L82.2 45.2 C84.4 49.6 85.2 54 84.6 58.8 L51.6 58.8 C50.6 53.6 52.6 49 55.8 45.2 Z" fill="${LINEN}" ${OUTLINE}/>`) +
    `<path d="M71.6 22 L71.2 30 M78 24 L78.6 39 M67 39.6 L67.4 36 M59.4 47.4 L58.4 ${seat === 'saddle' ? '57 M63.6 47.4 L63 56.6 M76 47 L76.4 49' : '52'}" fill="none" stroke="${LINEN_SHADE}" stroke-width="1.3" stroke-linecap="round"/>` +
    `<path d="M55.4 40.8 L82.6 40.8 L82.6 46 L55.4 46 Z" fill="${LEATHER}" ${OUTLINE}/>` +
    `<path d="M57.4 42.4 L62 42.4 M64.4 44.4 L68 44.4" fill="none" stroke="${LEATHER_WORN}" stroke-width="1" stroke-linecap="round"/>` +
    `<path d="M70.6 46 L69.6 52.8 L72.4 53.4 L73.4 46 Z" fill="${LEATHER}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M72.6 40 L77.8 40 L77.8 46.8 L72.6 46.8 Z" fill="${BRASS}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
    (seat === 'shell' ? SITTING_LEGS : '') +
    // Mail at the throat.
    `<path d="M60 9 C58 13 57.6 17 59.4 19.4 C65 21.8 74 21.8 79.6 19.4 C81.4 17 81 13 79 9 Z" fill="${MAIL}" ${OUTLINE}/>` +
    `<path d="M60.6 16.4 q1.5 1.7 3 0 q1.5 1.7 3 0 q1.5 1.7 3 0 q1.5 1.7 3 0 q1.5 1.7 3 0 q1.5 1.7 3 0" fill="none" stroke="${INK}" stroke-width="0.8" opacity="0.6"/>` +
    helm.back +
    catFace(69.5, 0.5, 11, coat) +
    helm.front +
    // A plume in the colours of the arms.
    `<path d="M69.4 -12.6 C68 -20.4 61 -27 51.6 -24.8 C46 -23.4 43.4 -18.4 44.6 -13.8 C47.6 -18.4 53 -19.8 57.6 -17.4 C61.6 -15.4 65 -13.8 69.4 -12.6 Z" fill="${arms.field}" ${OUTLINE}/>` +
    `<path d="M65.6 -16 C61.6 -21 55 -23 49.6 -20.8" fill="none" stroke="${arms.clothColor}" stroke-width="1.6" stroke-linecap="round"/>` +
    // The lance: a pole, a cord and a bunch of feathers.
    '<g class="knight-lance">' +
    `<path d="M50 37.5 L196 25" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/>` +
    `<path d="M50 37.5 L196 25" fill="none" stroke="${WOOD}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M186 25.9 L192 25.4" fill="none" stroke="${BRASS}" stroke-width="2.6"/>` +
    `<path d="M196 25 C201.5 27 203.6 34 201.4 41.6" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>` +
    '<g class="knight-lance-tip">' +
    `<path d="M201 42 C191 49 189.6 61 195.4 69 C199.4 61 201.6 52 201 42 Z" fill="#e24a6a" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M201.6 42 C209.6 48.6 213 58.6 209 68 C204.4 61 201.8 52 201.6 42 Z" fill="#3fb7c9" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M201.2 42 C197.6 53 199 65 202.6 73.6 C205.6 64 205.4 52 201.2 42 Z" fill="#f2c230" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M201.3 46 L202.4 68" fill="none" stroke="${INK}" stroke-width="0.7" opacity="0.6"/>` +
    `<circle cx="201.3" cy="42" r="2.4" fill="${BRASS}" stroke="${INK}" stroke-width="1.1"/></g>` +
    '</g>' +
    // The near arm: shoulder, elbow, and a furry paw round the pole.
    `<path d="M56.8 24 L65.4 24 L64.4 33 L56.8 33 Z" fill="${STEEL}" ${OUTLINE}/>` +
    `<path d="M59.6 31.8 L74.8 32.6 L74.6 38.2 L59.6 38.6 Z" fill="${STEEL}" ${OUTLINE}/>` +
    `<path d="M56.4 35 C56.4 32.4 58.2 30.8 60.4 30.8 C62.8 30.8 64.4 32.6 64.4 35 C64.4 37.6 62.6 39.4 60.4 39.4 C58 39.4 56.4 37.4 56.4 35 Z" fill="${STEEL_LIGHT}" ${OUTLINE}/>` +
    `<path d="M55 21.4 L68.2 21.4 L67.4 25.2 C63.6 26.6 59.4 26.6 55.8 25.2 Z" fill="${STEEL}" ${OUTLINE}/>` +
    `<path d="M54.2 21.6 C53.8 16.4 57.4 13.2 61.6 13.2 C65.8 13.2 69.2 16.4 68.8 21.6 Z" fill="${STEEL_LIGHT}" ${OUTLINE}/>` +
    `<ellipse cx="78" cy="35.3" rx="4.5" ry="4.3" fill="${coat.muzzle ?? coat.fur}" stroke="${coat.line}" stroke-width="1.6"/>` +
    `<path d="M77 33 L77 37.6 M79.6 33.2 L79.6 37.4" fill="none" stroke="${coat.line}" stroke-width="0.9" stroke-linecap="round"/>` +
    shieldShapes(livery, SHIELD_AT.x, SHIELD_AT.y, SHIELD_AT.cell, true) +
    '</svg>'
  );
}
