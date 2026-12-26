/** The daily specials of the days that move (../load.ts). A day that is not here yet gets the usual animations, and its name. */
import type { DailyPiece } from '../season-kit-daily';
import chineseNewYear from './chinese-new-year';
import galungan from './galungan';
import mardiGras from './mardi-gras';
import ramadan from './ramadan';

const days: DailyPiece = {
  'chinese-new-year': chineseNewYear,
  galungan,
  'mardi-gras': mardiGras,
  ramadan,
};
export default days;
