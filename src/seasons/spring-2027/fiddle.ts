/**
 * A fiddle and the two arms that play it, for the sitting cat of ui/pets.ts (50 x 64): the jig of St. Patrick's Day and
 * the mariachi of Cinco de Mayo.
 *
 * The fiddle lies under the chin on the cat's left shoulder (our right), scroll outward and a little up. One paw is round
 * its neck. The other holds the bow, which lies across the strings between bridge and fingerboard and slides along its
 * own length; that arm turns at the shoulder to go with it.
 */
import { catArm, catGrip, sitShoulder, type ArmLook, type FaceCoat, type SitPose } from '../../ui/pets';
import { animate } from '../../ui/scenes';

const way = (degrees: number) => [Math.cos((degrees * Math.PI) / 180), -Math.sin((degrees * Math.PI) / 180)] as const;
/** The middle of the fiddle's body. */
const MIDDLE = [35, 37.2] as const;
/** How far the strings, and the bow, are turned up from level: 71 degrees between them. */
const STRINGS = 5;
const BOW = 76;
const along = (far: number, down = 0) => [MIDDLE[0] + way(STRINGS)[0] * far, MIDDLE[1] + way(STRINGS)[1] * far + down] as const;
/** Where the bow crosses the strings: between the bridge (0.8 from the middle) and the end of the fingerboard (4.4). */
const CROSS = along(2.6);
/** The paw is this far down the bow from the strings at the middle of a stroke, and goes this far either way. */
const HOLD = 11.5;
const STROKE = 4;
/** The paw on the bow, `far` along the bow from the middle of a stroke. */
const hold = (far: number) => [CROSS[0] + way(BOW)[0] * (far - HOLD), CROSS[1] + way(BOW)[1] * (far - HOLD)] as const;
/** The elbow of the arm with the bow, at the middle of a stroke: the forearm passes under the fiddle. */
const BOW_ELBOW = [21.5, 46.5] as const;
/** The paw round the neck, and the elbow of that arm, which shows under the fiddle. */
const NECK = along(13.9, 0.5);
const NECK_ELBOW = [43, 46] as const;
const EBONY = '#2b1a10';

export interface FiddlerLook {
  /** The wood of the fiddle and its outline. */
  wood: string;
  edge: string;
  /** The class of the group with the bow, and of the arm that moves it. */
  bow: string;
  arm: string;
  /** Sleeves, for a cat in a jacket. */
  sleeve?: ArmLook['sleeve'];
}

/** The fiddle seen from the front, its strings along x: body with waist, f-holes, bridge, chin rest and tailpiece, neck, pegs and scroll. */
function fiddle(wood: string, edge: string): string {
  return (
    `<g transform="translate(${MIDDLE[0]} ${MIDDLE[1]}) rotate(${-STRINGS})" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M17.6 -3.4 V0 M19.8 -3.4 V0 M18.7 3.4 V0 M20.9 3.4 V0" stroke="${EBONY}" stroke-width="1.4"/>` +
    `<path d="M10.6 -1.5 L16.5 -1.3 L20.8 -1.4 C24.2 -2.2 24.7 2 21.8 1.7 L16.5 1.3 L10.6 1.5 Z" fill="${wood}" stroke="${edge}" stroke-width="1.1"/>` +
    `<circle cx="22.1" cy="0.1" r="0.6" fill="${edge}"/>` +
    `<path d="M-11.5 0 C-11.5 -4.8 -9.3 -7 -6.2 -7 C-4 -7 -2.3 -6.2 -1.5 -5.2 Q1.2 -2.9 4 -4.8 C5.4 -5.9 7.8 -6 9.4 -4.9 C10.9 -3.9 11.5 -2.2 11.5 0 C11.5 2.2 10.9 3.9 9.4 4.9 C7.8 6 5.4 5.9 4 4.8 Q1.2 2.9 -1.5 5.2 C-2.3 6.2 -4 7 -6.2 7 C-9.3 7 -11.5 4.8 -11.5 0 Z" fill="${wood}" stroke="${edge}" stroke-width="1.5"/>` +
    `<path d="M-3.4 -4.3 c0.8 -0.9 1.7 0.2 2.6 -0.2 s1.7 0.4 2.4 -0.6 M-3.4 4.3 c0.8 0.9 1.7 -0.2 2.6 0.2 s1.7 -0.4 2.4 0.6" fill="none" stroke="${edge}" stroke-width="0.9"/>` +
    `<ellipse cx="-8.9" cy="-3.6" rx="1.9" ry="2.3" fill="${EBONY}"/>` +
    `<path d="M-11.1 -0.7 L-4.6 -1.6 V1.6 L-11.1 0.7 Z" fill="${EBONY}" stroke="${EBONY}" stroke-width="0.5"/>` +
    `<path d="M4.4 -1.7 L16.5 -1.15 V1.15 L4.4 1.7 Z" fill="${EBONY}" stroke="${EBONY}" stroke-width="0.5"/>` +
    '<path d="M-4.6 -1.1 L16.5 -0.7 M-4.6 0 H16.5 M-4.6 1.1 L16.5 0.7" fill="none" stroke="#f4e3c0" stroke-width="0.42"/>' +
    `<path d="M0.8 -2.8 V2.8" stroke="${edge}" stroke-width="2"/><path d="M0.8 -2.6 V2.6" stroke="#f1dfb5" stroke-width="0.95"/>` +
    '</g>'
  );
}

/** The bow, its hair through the place where it crosses the strings: frog at the paw's end, a point at the other. */
const BOW_SHAPES =
  `<g transform="translate(${CROSS[0].toFixed(2)} ${CROSS[1].toFixed(2)}) rotate(${-BOW})" stroke-linejoin="round" stroke-linecap="round">` +
  `<path d="M-14.5 1.6 V-0.5 H-9.4 L-8.6 1.6 Z" fill="${EBONY}"/>` +
  '<path d="M-13.5 0 H16.6" stroke="#fbf3df" stroke-width="1.05"/>' +
  '<path d="M-16.4 1.6 H16.2 L17.7 0.9 L17.2 -0.6" fill="none" stroke="#3d1d0a" stroke-width="1.6"/></g>';

/**
 * What the fiddler needs besides the sitting cat: a `pose` for it (no front legs; the fiddle and the paw on its neck
 * go under the chin) and the shapes to draw over it (the bow, the paw on it and the arm of that paw).
 */
export function fiddler(coat: FaceCoat, look: FiddlerLook): { pose: SitPose; over: string } {
  const sleeve = look.sleeve;
  const [bowArm, neckArm] = [sitShoulder(-1), sitShoulder(1)];
  const reach: ArmLook = { sleeve, elbow: NECK_ELBOW };
  const bowing: ArmLook = { sleeve, elbow: BOW_ELBOW };
  return {
    pose: {
      front: 'none',
      under: catArm(coat, neckArm, NECK, reach) + fiddle(look.wood, look.edge) + catGrip(coat, neckArm, NECK, reach),
    },
    // The paw goes with the bow. The arm runs on under it, so the two stay joined as the arm turns.
    over:
      `<g class="${look.arm}" style="transform-origin:${bowArm[0]}px ${bowArm[1]}px">${catArm(coat, bowArm, hold(0), { ...bowing, only: 'limb' })}</g>` +
      `<g class="${look.bow}">${BOW_SHAPES}${catArm(coat, bowArm, hold(0), { ...bowing, only: 'paw' })}</g>`,
  };
}

/** Plays it: the bow slides to and fro along its own length, hair on the strings, and the arm goes with it from the shoulder. */
export function bowFiddle(cat: Element, look: Pick<FiddlerLook, 'bow' | 'arm'>, from: number, ms: number, times: number): void {
  const [bow, arm] = [cat.querySelector(`.${look.bow}`), cat.querySelector(`.${look.arm}`)];
  const shoulder = sitShoulder(-1);
  const lift = (at: readonly [number, number]) => Math.atan2(at[1] - shoulder[1], at[0] - shoulder[0]);
  const ends = [-STROKE, STROKE].map((far) => ({
    slide: `translate(${(way(BOW)[0] * far).toFixed(2)}px, ${(way(BOW)[1] * far).toFixed(2)}px)`,
    swing: `${(((lift(hold(far)) - lift(hold(0))) * 180) / Math.PI).toFixed(2)}deg`,
  }));
  if (bow) animate(bow, [0, 1, 0].map((end) => ({ transform: ends[end]!.slide })), from, ms, 'ease-in-out', times);
  if (arm) animate(arm, [0, 1, 0].map((end) => ({ rotate: ends[end]!.swing })), from, ms, 'ease-in-out', times);
}
