/** The daily specials of the days that move (../load.ts). A day that is not here yet gets the usual animations, and its name. */
import type { DailyPiece } from '../season-kit-daily';
import chineseNewYear from './chinese-new-year';
import dragonBoat from './dragon-boat';
import easter from './easter';
import eidAlAdha from './eid-al-adha';
import eidAlFitr from './eid-al-fitr';
import fathersDay from './fathers-day';
import galungan from './galungan';
import holi from './holi';
import lanternFestival from './lantern-festival';
import mardiGras from './mardi-gras';
import memorialDay from './memorial-day';
import mothersDay from './mothers-day';
import passover from './passover';
import presidentsDay from './presidents-day';
import ramadan from './ramadan';
import saveTheFloridaPanther from './save-the-florida-panther';
import vesak from './vesak';

const days: DailyPiece = {
  'chinese-new-year': chineseNewYear,
  'dragon-boat': dragonBoat,
  easter,
  'eid-al-adha': eidAlAdha,
  'eid-al-fitr': eidAlFitr,
  'fathers-day': fathersDay,
  galungan,
  holi,
  'lantern-festival': lanternFestival,
  'mardi-gras': mardiGras,
  'memorial-day': memorialDay,
  'mothers-day': mothersDay,
  passover,
  'presidents-day': presidentsDay,
  ramadan,
  'save-the-florida-panther': saveTheFloridaPanther,
  vesak,
};
export default days;
