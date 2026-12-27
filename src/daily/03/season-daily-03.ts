/** March's daily specials (../load.ts). A day that is not here yet gets the usual animations, and its name. */
import type { DailyPiece } from '../season-kit-daily';
import d01 from './03-01';
import d02 from './03-02';
import d03 from './03-03';
import d04 from './03-04';
import d05 from './03-05';
import d06 from './03-06';
import d07 from './03-07';
import d08 from './03-08';
import d09 from './03-09';
import d10 from './03-10';

const days: DailyPiece = {
  '03-01': d01,
  '03-02': d02,
  '03-03': d03,
  '03-04': d04,
  '03-05': d05,
  '03-06': d06,
  '03-07': d07,
  '03-08': d08,
  '03-09': d09,
  '03-10': d10,
};
export default days;
