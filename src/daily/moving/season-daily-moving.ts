/** The daily specials of the days that move (../load.ts). A day that is not here yet gets the usual animations, and its name. */
import type { DailyPiece } from '../season-kit-daily';
import chineseNewYear from './chinese-new-year';
import diwali from './diwali';
import dragonBoat from './dragon-boat';
import easter from './easter';
import eidAlAdha from './eid-al-adha';
import eidAlFitr from './eid-al-fitr';
import fathersDay from './fathers-day';
import friday13 from './friday-13';
import galungan from './galungan';
import hairball from './hairball';
import hanukkah from './hanukkah';
import holi from './holi';
import laborDay from './labor-day';
import lanternFestival from './lantern-festival';
import loyKrathong from './loy-krathong';
import mardiGras from './mardi-gras';
import memorialDay from './memorial-day';
import midAutumn from './mid-autumn';
import mothersDay from './mothers-day';
import navratri from './navratri';
import passover from './passover';
import presidentsDay from './presidents-day';
import ramadan from './ramadan';
import roshHashanah from './rosh-hashanah';
import saveTheFloridaPanther from './save-the-florida-panther';
import takeYourCatToWork from './take-your-cat-to-work';
import thanksgiving from './thanksgiving';
import vesak from './vesak';

const days: DailyPiece = {
  'chinese-new-year': chineseNewYear,
  diwali,
  'dragon-boat': dragonBoat,
  easter,
  'eid-al-adha': eidAlAdha,
  'eid-al-fitr': eidAlFitr,
  'fathers-day': fathersDay,
  'friday-13': friday13,
  galungan,
  hairball,
  hanukkah,
  holi,
  'labor-day': laborDay,
  'lantern-festival': lanternFestival,
  'loy-krathong': loyKrathong,
  'mardi-gras': mardiGras,
  'memorial-day': memorialDay,
  'mid-autumn': midAutumn,
  'mothers-day': mothersDay,
  navratri,
  passover,
  'presidents-day': presidentsDay,
  ramadan,
  'rosh-hashanah': roshHashanah,
  'save-the-florida-panther': saveTheFloridaPanther,
  'take-your-cat-to-work': takeYourCatToWork,
  thanksgiving,
  vesak,
};
export default days;
