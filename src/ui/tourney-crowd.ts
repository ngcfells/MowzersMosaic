/**
 * The crowd at the tourney (owner, 2027-01-01): rows of cats on a grass bank in the foreground, seen from behind as they watch
 * the field. Their heads go with the knight, they cheer when it salutes, and once in a long while one of them has brought a
 * smoked turkey leg and shakes it.
 *
 * The planner is pure, so the timing can be tested.
 */
import { clamp, lerp, svgNumber as n } from '../math';
import { liveryOf, mix } from './heraldry';
import { CAT_FACES, MOWZER, catCoat } from './pets';
import { animate, fixedBox } from './scenes';

const INK = '#2b2420';
/** A cat of the crowd is this much taller than it is wide. */
const CAT_ASPECT = 1.3;
/** How often somebody has brought a turkey leg. */
export const TURKEY_LEG_CHANCE = 0.08;

export type CrowdHat = 'none' | 'cone' | 'hood' | 'cap';
export type CrowdHold = 'nothing' | 'pennant' | 'turkey-leg';

export interface CrowdCat {
  /** The middle of it. */
  x: number;
  y: number;
  width: number;
  /** 0 is the row at the field, and each after that is nearer to us. */
  row: number;
  coat: number;
  hat: CrowdHat;
  holds: CrowdHold;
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
  // Row behind row, each nearer and larger, down to the lower edge of the screen.
  for (let row = 0; row < 4 && ears < view.height - width * 0.3; row += 1) {
    const gap = width * 0.86;
    const count = Math.ceil(view.width / gap) + 1;
    const from = (view.width - (count - 1) * gap) / 2 + (row % 2 ? gap / 2 : 0);
    for (let seat = 0; seat < count; seat += 1) {
      let coat = Math.floor(random() * CAT_FACES.length);
      // No two alike side by side, and there is one Mowzer.
      while (coat === before || (coat === MOWZER && cats.some((cat) => cat.coat === MOWZER))) coat = (coat + 1) % CAT_FACES.length;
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
  if (random() < TURKEY_LEG_CHANCE) {
    // Well on the screen, off to one side of the knight, and in the first row, where it can be seen whole.
    const near = cats.filter(({ row, x }) => row === 0 && Math.abs(x / view.width - 0.5) > 0.14 && Math.abs(x / view.width - 0.5) < 0.36);
    const eater = near[Math.min(near.length - 1, Math.floor(random() * near.length))];
    if (eater) {
      // Nothing of its neighbors comes before it.
      for (const cat of cats) if (cat.row === 0 && Math.abs(cat.x - eater.x) < space.width * 1.2) Object.assign(cat, { hat: 'none', holds: 'nothing', paw: false });
      Object.assign(eater, { holds: 'turkey-leg', paw: true, cheerAt });
    }
  }
  return { cats, grass: top + space.width * 0.9, watched, livery };
}

/* ----------------------------------------------------------------------------- the art: 100 x 130, seen from behind */

const turkeyLeg =
  '<g transform="translate(87 24) scale(1.3) translate(-87 -24)">' +
  `<path d="M87 24 L90.6 9" stroke="${INK}" stroke-width="8.4" stroke-linecap="round"/><path d="M87 24 L90.6 9" stroke="#f3e6cb" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M84.6 13 C73 7 69.6 -9 77 -21 C84 -32 99 -32.6 105.6 -23 C112.6 -12.6 108 6 96 12.6 C92.6 14.6 88 14.8 84.6 13 Z" fill="#8f4a1f" stroke="${INK}" stroke-width="2"/>` +
  '<path d="M78 -12 C79.4 -20.6 85.6 -26 93 -25.6" fill="none" stroke="#d08a45" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M84 2 C88 5.6 94 5.6 98.6 2 M88 -9 C92 -5.6 97.6 -6 101.4 -9.6" fill="none" stroke="#5e2c10" stroke-width="1.8" stroke-linecap="round"/></g>';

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

export function crowdCatSvg(cat: Pick<CrowdCat, 'coat' | 'hat' | 'holds' | 'side' | 'paw'>, livery = 0): string {
  const coat = catCoat(cat.coat);
  const stripe = coat.tabby?.stripe ?? coat.mark;
  const line = `stroke="${coat.line}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  const limb = 'M70 78 C80 68 86 52 87.6 34';
  const arm =
    '<g class="crowd-arm">' +
    (cat.holds === 'turkey-leg' ? turkeyLeg : cat.holds === 'pennant' ? pennant(livery) : '') +
    `<path d="${limb}" fill="none" stroke="${coat.line}" stroke-width="17" stroke-linecap="round"/><path d="${limb}" fill="none" stroke="${coat.legs ?? coat.fur}" stroke-width="12.8" stroke-linecap="round"/>` +
    `<path d="M84.6 27 L84.4 31 M90 27.4 L89.6 31.4" fill="none" stroke="${coat.line}" stroke-width="1.5" stroke-linecap="round"/>` +
    '</g>';
  const marks = (d: string, width: number) => (stripe ? `<path d="${d}" fill="none" stroke="${stripe}" stroke-width="${n(width)}" stroke-linecap="round"/>` : '');
  const tail = 'M66 121 C84 126 98 118 95 104 C93.6 97 86 97 85 103';
  const ear = (side: 1 | -1) => {
    const p = (x: number, y: number) => `${n(50 + side * x)} ${y}`;
    return `<path d="M${p(23, 27)} L${p(25, 1)} L${p(5, 13)} Z" fill="${coat.fur}" ${line}/>`;
  };
  return (
    `<svg viewBox="0 0 100 130" aria-hidden="true" focusable="false"${cat.side === -1 ? ' style="transform: scaleX(-1)"' : ''}>` +
    (cat.paw ? arm : '') +
    // The body: narrow shoulders and a broad seat, with the spine in shadow.
    `<path d="M34 58 C22 72 13 92 15 112 C16 124 26 129 50 129 C74 129 84 124 85 112 C87 92 78 72 66 58 Z" fill="${coat.fur}" ${line}/>` +
    marks('M50 64 L50 114', 5) +
    marks('M30.6 72 C34 75.6 38 76.6 41 75.6 M69.4 72 C66 75.6 62 76.6 59 75.6 M22 87 C27 91.4 32 92.6 36.6 91.4 M78 87 C73 91.4 68 92.6 63.4 91.4 M17.6 103 C23 107 28 108 33 106.6 M82.4 103 C77 107 72 108 67 106.6', 4) +
    `<path d="M27 127 C22 118 23 106 31 99 M73 127 C78 118 77 106 69 99" fill="none" stroke="${coat.line}" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>` +
    `<path d="${tail}" fill="none" stroke="${coat.line}" stroke-width="13" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${coat.fur}" stroke-width="8.8" stroke-linecap="round"/>` +
    marks('M84 121.6 L86 117 M92 113 L96.6 114', 3) +
    // The seam of the outline where the tail leaves the body goes under fur again.
    `<path d="M58 112 C64 110 70 114 70 119 C70 124 64 127 58 126 Z" fill="${coat.fur}"/>` +
    (coat.tabby?.collar ? `<path d="M33 56 C42 62 58 62 67 56" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="M33 56 C42 62 58 62 67 56" fill="none" stroke="${coat.tabby.collar}" stroke-width="5" stroke-linecap="round"/>` : '') +
    '<g class="crowd-head">' +
    ear(1) + ear(-1) +
    `<path d="M50 8 C68 8 77 20 77 34 C77 49 66 57 50 57 C34 57 23 49 23 34 C23 20 32 8 50 8 Z" fill="${coat.fur}" ${line}/>` +
    marks('M50 11 L50 29 M42 12.6 L41.4 25 M58 12.6 L58.6 25 M26 36 C31 39 34 39 37 38 M74 36 C69 39 66 39 63 38 M30 46 C35 48 39 48 41 46.6 M70 46 C65 48 61 48 59 46.6', 3.6) +
    hatOf(cat.hat, HAT_COLORS[cat.coat % HAT_COLORS.length]!) +
    '</g></svg>'
  );
}

/* ------------------------------------------------------------------------------------------------------- the play */

export const CROWD_IN_MS = 650;
const CROWD_OUT_MS = 500;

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
    animate(element, [{ transform: 'translateY(0)' }, { transform: `translateY(-${hop.toFixed(1)}%)`, offset: 0.4 }, { transform: 'translateY(0)' }], cat.cheerAt, 420, 'ease-in-out', 4);
    const arm = element.querySelector('.crowd-arm');
    if (!arm) continue;
    const held = cat.holds !== 'nothing';
    const cheer = held ? 2700 : 1900;
    // Down behind its back, then up, and waved. What it holds is up all the while.
    const low = cat.holds === 'turkey-leg' ? 6 : held ? 26 : 128;
    const [out, back] = cat.holds === 'turkey-leg' ? [20, -14] : [12, -9];
    const beats = cat.holds === 'turkey-leg' ? 12 : 8;
    const shakes = Array.from({ length: beats }, (_, index) => ({
      offset: 0.14 + (0.72 * index) / beats,
      transform: `rotate(${index % 2 ? back : out}deg)`,
      easing: 'ease-in-out',
    }));
    animate(arm, [{ transform: `rotate(${low}deg)`, easing: 'ease-out' }, ...shakes, { offset: 0.88, transform: 'rotate(0deg)', easing: 'ease-in' }, { transform: `rotate(${low}deg)` }], cat.cheerAt, cheer);
  }
}
