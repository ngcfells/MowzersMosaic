/**
 * What cats eat out of the paw at a fair, a cookout or a tourney (owner, 2027-01-01): a smoked turkey leg and a grilled fish on
 * a stick, whole or with a bite or two out of them.
 */
import { catHold, type FaceCoat, type Spot } from './pets';
import { animate } from './scenes';

const INK = '#2b2420';
export const TREATS = ['turkey-leg', 'grilled-fish'] as const;
export type Treat = (typeof TREATS)[number];
/** The most bites that are drawn. */
const MOST_BITES = 2;

let meals = 0;

/** Where a bite is taken out of what it eats: teeth marks side by side. */
type Bite = readonly (readonly [x: number, y: number, r: number])[];

/** What it eats with bites out of it: nothing is left in them, and the meat shows along their edge. `shape` is its outline. */
function bitten(shape: string, drawing: string, bites: readonly Bite[], flesh: string): string {
  if (bites.length === 0) return drawing;
  meals += 1;
  const id = `treat-bite-${meals}`;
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
const turkeyLeg = (bites: number) =>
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
  );

const FISH = 'M0 -70 C7 -66 13.4 -56 13.4 -45 C13.4 -34 8 -25 3.4 -18 C5 -13 9 -9 12 -4 C7 -5.6 3.4 -5.4 0 -7.6 C-3.4 -5.4 -7 -5.6 -12 -4 C-9 -9 -5 -13 -3.4 -18 C-8 -25 -12.4 -34 -12.4 -45 C-12.4 -56 -7 -66 0 -70 Z';
/** The last mark of each takes the fin with it. */
const FISH_BITES: readonly Bite[] = [
  [[15.6, -47, 5.4], [14.6, -39, 5.6], [10.6, -31.6, 4.8], [27, -41, 14]],
  [[-14.4, -40, 4.8], [-12, -33, 5], [-8, -27, 3.8], [-21.6, -32, 12]],
];
/** A whole fish off the grill, on a stick: crisp skin, the marks of the bars, and a white eye. */
const grilledFish = (bites: number) =>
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
  );

/** One of them, upright, with the paw that holds it at 0, 0: about 40 wide, and 80 tall over the paw. */
export const treatArt = (treat: Treat, bites = 0): string => (treat === 'turkey-leg' ? turkeyLeg(bites) : grilledFish(bites));

/** One by itself in a box of 60 x 110. */
export const treatSvg = (treat: Treat, bites = 0): string => `<svg viewBox="-30 -82 60 110" aria-hidden="true" focusable="false">${treatArt(treat, bites)}</svg>`;

/** Shown from one time to another, both in ms. */
export function shownBetween(element: Element, from: number, to: number, until: number): void {
  const frames: Keyframe[] = [{ offset: 0, opacity: from <= 0 ? 1 : 0, easing: 'step-end' }];
  if (from > 0 && from < until) frames.push({ offset: from / until, opacity: 1, easing: 'step-end' });
  if (to < until) frames.push({ offset: to / until, opacity: 0, easing: 'step-end' });
  animate(element, [...frames, { offset: 1, opacity: to >= until ? 1 : 0 }], 0, until);
}

/* ---------- In the paw of the sitting cat, 50 x 64, which faces us ---------- */

/** Its size there. */
const IN_PAW = 0.42;
const MOUTH: Spot = [26, 25.5];
/** Beside its cheek, over a table that it sits at. */
export const AT_TABLE: Spot = [43.5, 31];
/** A little lower, for a cat that sits in the open. */
export const IN_OPEN: Spot = [43, 37];

/** The arm on our right with a treat in its paw, for `extra` of a cat whose `pose` leaves that leg out (`{ front: 'left' }`). `lean` is how it is held, in degrees. */
export function treatInPaw(coat: FaceCoat, treat: Treat, paw: Spot = IN_OPEN, lean = 0): string {
  // Turned over, so that the first bite is on the side of the mouth.
  const steps = Array.from({ length: MOST_BITES + 1 }, (_, bites) => `<g class="treat-step"${bites ? ' opacity="0"' : ''}><g transform="scale(${-IN_PAW} ${IN_PAW})">${treatArt(treat, bites)}</g></g>`).join('');
  return catHold(coat, `<g transform="translate(${paw[0]} ${paw[1]})"><g class="treat-held" data-lean="${lean}" data-paw="${paw.join(' ')}" style="transform: rotate(${lean}deg)">${steps}</g></g>`, [[1, paw]]);
}

const TO_MOUTH = 260;
const AT_MOUTH = 420;

/** The cat leans its treat to its mouth at each of these times and has a bite, two in all. It has it from `from` on. */
export function eatTreat(cat: Element, bites: readonly number[], until: number, from = 0): void {
  const held = cat.querySelector<SVGGElement>('.treat-held');
  if (!held) return;
  const lean = Number(held.dataset.lean);
  const [x = 0, y = 0] = held.dataset.paw!.split(' ').map(Number);
  const near = (Math.atan2(MOUTH[0] - x, y - MOUTH[1]) * 180) / Math.PI;
  const at = (ms: number, turn: number): Keyframe => ({ offset: ms / until, transform: `rotate(${turn.toFixed(1)}deg)`, easing: 'ease-in-out' });
  animate(held, [at(0, lean), ...bites.flatMap((bite) => [at(bite - TO_MOUTH, lean), at(bite, near), at(bite + AT_MOUTH / 2, near + 5), at(bite + AT_MOUTH, near), at(bite + AT_MOUTH + TO_MOUTH, lean)]), at(until, lean)], 0, until);
  const eaten = [from, ...bites.map((bite) => bite + AT_MOUTH / 2)];
  for (const [index, step] of Array.from(held.querySelectorAll('.treat-step')).entries()) {
    if (eaten[index] === undefined) continue;
    shownBetween(step, eaten[index], eaten[index + 1] ?? until, until);
  }
}

/** When the bites of `eatTreat` are heard. */
export const bitesHeard = (bites: readonly number[]): number[] => bites.map((bite) => bite + AT_MOUTH / 2);
