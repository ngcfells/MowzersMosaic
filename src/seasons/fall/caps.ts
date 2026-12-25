/** What the cats of Veterans Day and First Responders Day wear. All fits the sitting cat of ui/pets.ts, 50 x 64 with its face about (25, 20). */
import { catArm, sitShoulder, type FaceCoat, type Spot } from '../../ui/pets';

const INK = '#161b26';
const lines = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;

/** The hats stand this much over the cat, for a height of one. */
export const CAP_OVER = 9 / 64;

/** A side cap, that folds flat. */
export const sideCap = (color: string, edge: string): string =>
  `<g ${lines}><path d="M11.5 10.6 C15 -1 26 -8 38 -4.4 L38.8 9.6 C30 6.4 20 6.8 11.5 10.6 Z" fill="${color}"/><path d="M11.5 10.6 C15 4.6 26 -0.4 38.5 1.4 L38.8 9.6 C30 6.4 20 6.8 11.5 10.6 Z" fill="${color}"/></g><path d="M12.8 8.8 C17 4.4 27 0.9 38.4 2.6" fill="none" stroke="${edge}" stroke-width="1.2"/><circle cx="33" cy="5.4" r="1.7" fill="#f0c64c" stroke="${INK}" stroke-width="0.7"/>`;

/** A sailor's white cap with its brim turned up. */
export const SAILOR_CAP = `<g ${lines}><path d="M14 2 C15 -7.5 35 -7.5 36 2 Z" fill="#f4f6f9"/><path d="M11 10.6 L12.6 0.6 C20 -2.2 30 -2.2 37.4 0.6 L39 10.6 C30 7 20 7 11 10.6 Z" fill="#ffffff"/></g><path d="M14 7.2 C21 4.4 29 4.4 36 7.2" fill="none" stroke="#b9c2d0" stroke-width="1"/>`;

/** A field cap in the colors of leaves and earth. */
export const FIELD_CAP =
  `<g ${lines}><path d="M13 8 L14.4 -5.2 C21 -8 29 -8 35.6 -5.2 L37 8 C29 5 21 5 13 8 Z" fill="#7f8a58"/></g><path d="M16 -4 q4 3 8 0 q-2 5 -7 4 Z M27 -5.6 q5 1 7 4 q-5 2 -8 -1 Z M22 1 q5 -1 7 3 q-5 1 -8 0 Z" fill="#56623a"/><path d="M15.2 2 q3 -1 4 2 q-3 1.4 -4.4 1 Z M31 2 q3 -1 4.6 1.6 l0.4 2 q-4 -0.6 -5 -3.6 Z" fill="#a58c5c"/>` +
  `<path d="M12 9.4 C19 4.6 31 4.6 38 9.4 C40 12.6 39.6 13.6 38 13.6 C31 10.4 19 10.4 12 13.6 C10.4 13.6 10 12.6 12 9.4 Z" fill="#6c7748" ${lines}/>`;

/** A peaked cap for dress or for duty, with a badge. */
export const peakedCap = (crown: string, band: string): string =>
  `<g ${lines}><path d="M7.4 -0.6 C13 -9.4 37 -9.4 42.6 -0.6 C42 3 38 5 36 6 H14 C12 5 8 3 7.4 -0.6 Z" fill="${crown}"/><path d="M13.4 3.6 C21 1.4 29 1.4 36.6 3.6 L36.8 8.6 C29 6 21 6 13.2 8.6 Z" fill="${band}"/><path d="M12.6 8.8 C20 5.4 30 5.4 37.4 8.8 C38.6 11.6 37.6 12.8 36 12.6 C29 10.2 21 10.2 14 12.6 C12.4 12.8 11.4 11.6 12.6 8.8 Z" fill="#11141c"/></g><path d="M25 -5.6 L28.4 -4 C28.4 0 27 2 25 3.2 C23 2 21.6 0 21.6 -4 Z" fill="#f0c64c" stroke="${INK}" stroke-width="0.9"/>`;

/** A firefighter's helmet, with its comb, its shield and a long brim. */
export const FIRE_HELMET =
  `<g ${lines}><path d="M12.6 8.4 C12 -10 38 -10 37.4 8.4 Z" fill="#cf2a2a"/><path d="M22.8 5.6 C22 -4 22.6 -9 25 -11.4 C27.4 -9 28 -4 27.2 5.6 Z" fill="#a81e22"/><path d="M5 9.8 C14 3.4 36 3.4 45 9.8 C45.6 13 43 14 40.6 13 C31 9.6 19 9.6 9.4 13 C7 14 4.4 13 5 9.8 Z" fill="#cf2a2a"/><path d="M19.4 -3 C22 -2.4 24 -3.4 25 -4.6 C26 -3.4 28 -2.4 30.6 -3 C31.4 3 29 7 25 9 C21 7 18.6 3 19.4 -3 Z" fill="#f3c33d"/></g><path d="M25 2.2 C27 2.2 28.2 4 27.6 5 C27 5.9 26 5.4 25 5.4 C24 5.4 23 5.9 22.4 5 C21.8 4 23 2.2 25 2.2 Z" fill="#a81e22"/><path d="M22.3 1.4 h0.01 M24.1 0 h0.01 M25.9 0 h0.01 M27.7 1.4 h0.01" stroke="#a81e22" stroke-width="1.7" stroke-linecap="round"/>`;

/** A cap with a bill, as ambulance crews wear. */
export const crewCap = (color: string): string =>
  `<g ${lines}><path d="M12.6 8.4 C11.6 -7.6 38.4 -7.6 37.4 8.4 C29 5.4 21 5.4 12.6 8.4 Z" fill="${color}"/><path d="M11.6 9.4 C19 4.8 31 4.8 38.4 9.4 C40.4 12.4 39.6 13.6 38 13.4 C31 10.4 19 10.4 12 13.4 C10.4 13.6 9.6 12.4 11.6 9.4 Z" fill="${color}"/></g><path d="M25 3.4 C20 0 20.6 -4 23 -4 C24.4 -4 25 -2.8 25 -2.2 C25 -2.8 25.6 -4 27 -4 C29.4 -4 30 0 25 3.4 Z" fill="#ffffff"/>`;

/** The headset of one who answers the calls: a band over the head, and a microphone. */
export const HEADSET = `<path d="M11.4 18 C10 -4 40 -4 38.6 18" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M11.4 18 C10 -4 40 -4 38.6 18" fill="none" stroke="#5a6b86" stroke-width="1.6" stroke-linecap="round"/><g ${lines}><path d="M8 15 h5 v9 h-5 q-2 -4.5 0 -9 Z M42 15 h-5 v9 h5 q2 -4.5 0 -9 Z" fill="#3a4a66"/></g><path d="M10 24 C11 31 16 32 19.5 30.5" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/><circle cx="20" cy="30.4" r="1.9" fill="${INK}"/>`;

export interface Outfit {
  fill: string;
  line: string;
  /** What is on the coat: bands, buttons, a badge. */
  on?: string;
}

/** A coat short enough to leave the hind paws free. Its sleeves go with the arms. */
export const coatOf = ({ fill, line, on = '' }: Outfit): string =>
  `<path d="M14 33 C10 40 9 48 10 54 C18 57.5 32 57.5 40 54 C41 48 40 40 36 33 C30 36.5 20 36.5 14 33 Z" fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>${on}`;

export const TURNOUT: Outfit = { fill: '#c9a462', line: '#4a3516', on: '<path d="M10.4 47 C19 50.4 31 50.4 39.6 47 L39.9 50.6 C31 54 19 54 10.1 50.6 Z" fill="#f4ef62" stroke="#7d8590" stroke-width="0.9"/><path d="M25 36 V55" stroke="#4a3516" stroke-width="1.3"/>' };
export const POLICE: Outfit = { fill: '#2b3a63', line: '#121a30', on: '<path d="M25 36 V56" stroke="#121a30" stroke-width="1.2"/><path d="M31.5 39.5 l2.9 1.2 c0 3 -1 4.6 -2.9 5.6 c-1.9 -1 -2.9 -2.6 -2.9 -5.6 Z" fill="#f0c64c" stroke="#121a30" stroke-width="0.8"/><path d="M10.4 50.4 C19 53.8 31 53.8 39.6 50.4" fill="none" stroke="#11141c" stroke-width="2.4"/>' };
export const MEDIC: Outfit = { fill: '#e9f1f6', line: '#2c4257', on: '<path d="M18 35.5 C17 44 24 45 25 47 C26 45 33 44 32 35.5" fill="none" stroke="#2c4257" stroke-width="1.7"/><circle cx="25" cy="48.6" r="2.3" fill="#9fb2c4" stroke="#2c4257" stroke-width="1.1"/><path d="M10.4 51 C19 54.4 31 54.4 39.6 51" fill="none" stroke="#e2632f" stroke-width="2.2"/>' };
export const VEST: Outfit = { fill: '#e2632f', line: '#5a2410', on: '<path d="M18 35.6 L19.5 56 M32 35.6 L30.5 56" stroke="#f4ef62" stroke-width="3"/><path d="M25 36 V56" stroke="#5a2410" stroke-width="1.2"/>' };
export const OLIVE: Outfit = { fill: '#6f7a4a', line: '#2c321a', on: '<path d="M25 36 V56" stroke="#2c321a" stroke-width="1.2"/><path d="M28.5 41 h6 v4.5 h-6 Z M15.5 41 h6 v4.5 h-6 Z" fill="#7f8a58" stroke="#2c321a" stroke-width="1"/>' };

const sleeve = ({ fill, line }: Outfit) => ({ sleeve: { fill, line } });

/** Two arms: the one on our left goes to `paw` over `elbow`, the other hangs at the side. */
function arms(coat: FaceCoat, paw: Spot, elbow: Spot, outfit?: Outfit): string {
  const look = outfit ? sleeve(outfit) : {};
  return catArm(coat, sitShoulder(1), [39.6, 48.4], { ...look, elbow: [38.4, 42] }) + catArm(coat, sitShoulder(-1), paw, { ...look, elbow });
}
/** The right paw at the brim, as those salute who have served. */
export const salute = (coat: FaceCoat, outfit?: Outfit): string => arms(coat, [13.4, 14.6], [3.6, 27.6], outfit);
export const pawOnHeart = (coat: FaceCoat, outfit?: Outfit): string => arms(coat, [30, 41.4], [15.4, 46.4], outfit);
export const wave = (coat: FaceCoat, outfit?: Outfit): string => arms(coat, [3.4, 15], [6, 29], outfit);
