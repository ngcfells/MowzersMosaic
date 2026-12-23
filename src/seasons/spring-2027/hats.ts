/** Hats for the cats of this season. Each fits the sitting cat of ui/pets.ts, 50 x 64 with its face about (25, 20). */
import { catSitSvg } from '../../ui/pets';

const INK = '#141820';

/** A three-cornered hat with its brim turned up, white tape along the edge and a cockade. */
export const TRICORN =
  '<g stroke-linejoin="round" stroke-linecap="round">' +
  `<path d="M13.5 11 C13.5 1.5 36.5 1.5 36.5 11 Z" fill="#26314f" stroke="${INK}" stroke-width="1.5"/>` +
  `<path d="M3.5 3.5 C10 7.5 18 5.5 25 10.5 C32 5.5 40 7.5 46.5 3.5 C45 11 37 14.5 25 14.5 C13 14.5 5 11 3.5 3.5 Z" fill="#1d2743" stroke="${INK}" stroke-width="1.5"/>` +
  '<path d="M5.2 5.7 C11.5 9 18.5 7.3 25 12 C31.5 7.3 38.5 9 44.8 5.7" fill="none" stroke="#f4ead2" stroke-width="1.3"/>' +
  '<circle cx="35" cy="10.2" r="2.5" fill="#b8382f" stroke="#f4ead2" stroke-width="0.9"/></g>';

/** A stovepipe hat, tall and plain. */
export const STOVEPIPE =
  `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M15.5 10 L14.5 -14 C20 -16 30 -16 35.5 -14 L34.5 10 Z" fill="#2b2b33"/>` +
  '<path d="M15.3 5 C21 7 29 7 34.7 5 L34.5 10 H15.5 Z" fill="#4b4b57" stroke="none"/>' +
  '<path d="M9 9.5 C17 13.5 33 13.5 41 9.5 C41 13.5 33 15 25 15 C17 15 9 13.5 9 9.5 Z" fill="#23232b"/>' +
  '<path d="M18.5 -11 L19 3" fill="none" stroke="#6a6a78" stroke-width="1.6" stroke-linecap="round"/></g>';

/** A green hat with a buckle on its band. */
export const GREEN_HAT =
  `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M15.5 9 L14 -5.5 C20 -7.5 30 -7.5 36 -5.5 L34.5 9 Z" fill="#2f9149"/><path d="M15 3.5 C21 5.5 29 5.5 35 3.5 L34.5 10 H15.5 Z" fill="#17301f" stroke="none"/>` +
  '<path d="M7 8.5 C16 12.5 34 12.5 43 8.5 C43 13 34 15 25 15 C16 15 7 13 7 8.5 Z" fill="#267a3d"/></g><path d="M21.5 3.8 H28.5 V10 H21.5 Z" fill="none" stroke="#f3c33d" stroke-width="2"/>';

/** A band with two long ears, one of them folded. */
export const BUNNY_EARS =
  '<g stroke="#6a5a55" stroke-width="1.5" stroke-linejoin="round"><path d="M17 8 C9 -4 9 -17 14 -19 C20 -18 23 -5 22 7 Z" fill="#fbf7f0"/><path d="M28 7 C27 -6 31 -17 37 -18 C41 -16 42 -10 40 -6 C38 -1 34 3 33 8 Z" fill="#fbf7f0"/></g>' +
  '<path d="M17.5 3 C13.5 -5 13 -12 14.6 -14.5 C18 -12 19.5 -4 19.6 3 Z" fill="#f2a9b0"/><path d="M30.5 3 C30.3 -5 33 -12 36.5 -13.5 C38 -9 34.5 -4 32.8 3 Z" fill="#f2a9b0"/>' +
  '<path d="M12.5 11 C17 5.5 33 5.5 37.5 11" fill="none" stroke="#7657b8" stroke-width="3" stroke-linecap="round"/>';

/** The sitting cat with something on or in front of it. It may stand out of the box. */
export const dressedCat = (paint: number, extra: string): string => catSitSvg(paint, 'happy').replace(/<\/svg>$/, `${extra}</svg>`);
