/**
 * The cat that helps out while a board is in play. One cat is picked when the game opens and it stays the
 * same until the page is closed, so the paw that taps a hint belongs to the cat that later comes to sleep
 * beside the board.
 */

import { CAT_COATS, type CatCoat } from './cat-arm';
import { CAT_FACES, type FaceCoat } from './pets';

/** The arm coat (cat-arm.ts) that goes with each face coat (pets.ts), in the order of CAT_FACES. */
export const HELPER_ARMS = ['ginger', 'grey-tabby', 'black', 'tuxedo', 'cream', 'calico', 'siamese'] as const;

export interface HelperCat<Paint = number | FaceCoat> {
  /** Its coat among CAT_FACES, or a coat of its own: for a whole cat, or its face. */
  paint: Paint;
  /** The same coat for one of its arms. */
  arm: CatCoat;
}

export function helperCat(paint: number): HelperCat<number> {
  const index = ((Math.trunc(paint) % CAT_FACES.length) + CAT_FACES.length) % CAT_FACES.length;
  const arm = CAT_COATS.find((coat) => coat.id === HELPER_ARMS[index]) ?? CAT_COATS[0]!;
  return { paint: index, arm };
}

export function pickHelperCat(random: () => number = Math.random): HelperCat<number> {
  return helperCat(Math.min(CAT_FACES.length - 1, Math.floor(random() * CAT_FACES.length)));
}
