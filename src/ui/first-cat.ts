/**
 * The first cat a player meets (owner, 2026-12-28): asleep on page 1 of the tutorial, and its paw does the showing on the
 * pages after that. A brown tabby with a white face, chest and paws, and a blue collar. It is not one of CAT_FACES, so
 * no other scene picks it.
 */
import type { HelperCat } from './helper-cat';

const FUR = '#9d8f7e';
const STRIPE = '#41372f';
const WHITE = '#fbf8f2';
const LINE = '#33291f';

export const FIRST_CAT: HelperCat = {
  paint: {
    fur: FUR,
    line: LINE,
    muzzle: WHITE,
    tabby: { stripe: STRIPE, white: WHITE, bridge: '#e6bd9c', collar: '#2f55c4', tag: '#d5d8dc' },
  },
  arm: { id: 'brown-tabby', pattern: 'tabby', fur: FUR, stripe: STRIPE, sock: WHITE, line: LINE, toeLine: '#8f8272' },
};
