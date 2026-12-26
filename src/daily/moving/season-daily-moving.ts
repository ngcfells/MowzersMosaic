/** The daily specials of the days that move (../load.ts). A day that is not here yet gets the usual animations, and its name. */
import type { DailyPiece } from '../season-kit-daily';
import galungan from './galungan';

const days: DailyPiece = {
  galungan,
};
export default days;
