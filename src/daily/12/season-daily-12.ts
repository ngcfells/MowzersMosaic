/** December's daily specials (../load.ts). A day that is not here yet gets the usual animations, and its name. */
import type { DailyPiece } from '../season-kit-daily';
import d27 from './12-27';
import d28 from './12-28';
import d29 from './12-29';
import d30 from './12-30';
import d31 from './12-31';

const days: DailyPiece = {
  '12-27': d27,
  '12-28': d28,
  '12-29': d29,
  '12-30': d30,
  '12-31': d31,
};
export default days;
