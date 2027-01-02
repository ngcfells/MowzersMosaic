/**
 * The cat that helps out while a board is in play: at a hint, a check, a replay, asleep beside the board, or in the pause. Each time
 * it is another one, and all of them come before any comes again (owner, 2026-12-28). Within one hint it stays the same.
 */

import { CAT_COATS, type CatCoat } from './cat-arm';
import { CAT_FACES, type FaceCoat } from './pets';

/** The arm coat (cat-arm.ts) that goes with each face coat (pets.ts), in the order of CAT_FACES. */
export const HELPER_ARMS = [
  'ginger', 'grey-tabby', 'black', 'tuxedo', 'cream', 'calico', 'siamese', 'mowzer', 'brown-tabby',
  'black-and-white', 'lilac', 'tortoiseshell', 'ginger-and-white', 'silver-tabby', 'chocolate', 'ginger-van', 'blue',
  'flame-point', 'dilute-tortoiseshell', 'dilute-calico', 'gray-and-white', 'blue-point', 'spotted-tabby', 'white',
] as const;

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

/** The things of `all` in a random order, and then again, never one twice in a row. */
export function* inTurn<Thing>(all: readonly Thing[], random: () => number = Math.random): Generator<Thing, never, void> {
  let last: Thing | undefined;
  for (;;) {
    const bag = [...all];
    while (bag.length > 0) {
      const from = bag.length === all.length && all.length > 1 ? bag.filter((thing) => thing !== last) : bag;
      const thing = from[Math.min(from.length - 1, Math.floor(random() * from.length))]!;
      bag.splice(bag.indexOf(thing), 1);
      last = thing;
      yield thing;
    }
  }
}

export function* helperCats(random: () => number = Math.random): Generator<HelperCat<number>, never, void> {
  for (const paint of inTurn([...CAT_FACES.keys()], random)) yield helperCat(paint);
  throw new Error('There is always another cat.');
}

export function pickHelperCat(random: () => number = Math.random): HelperCat<number> {
  return helperCat(Math.min(CAT_FACES.length - 1, Math.floor(random() * CAT_FACES.length)));
}
