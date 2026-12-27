/** The daily specials of the days that move (../load.ts). A day that is not here yet gets the usual animations, and its name. */
import type { DailyPiece } from '../season-kit-daily';
import chineseNewYear from './chinese-new-year';
import eidAlFitr from './eid-al-fitr';
import galungan from './galungan';
import lanternFestival from './lantern-festival';
import mardiGras from './mardi-gras';
import presidentsDay from './presidents-day';
import ramadan from './ramadan';
import saveTheFloridaPanther from './save-the-florida-panther';

const days: DailyPiece = {
  'chinese-new-year': chineseNewYear,
  'eid-al-fitr': eidAlFitr,
  galungan,
  'lantern-festival': lanternFestival,
  'mardi-gras': mardiGras,
  'presidents-day': presidentsDay,
  ramadan,
  'save-the-florida-panther': saveTheFloridaPanther,
};
export default days;
