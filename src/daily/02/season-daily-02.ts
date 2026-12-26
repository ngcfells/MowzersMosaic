/** February's daily specials (../load.ts). A day that is not here yet gets the usual animations, and its name. */
import type { DailyPiece } from '../season-kit-daily';
import d01 from './02-01';
import d02 from './02-02';
import d03 from './02-03';
import d04 from './02-04';
import d05 from './02-05';
import d06 from './02-06';
import d07 from './02-07';
import d08 from './02-08';
import d09 from './02-09';

const days: DailyPiece = {
  '02-01': d01,
  '02-02': d02,
  '02-03': d03,
  '02-04': d04,
  '02-05': d05,
  '02-06': d06,
  '02-07': d07,
  '02-08': d08,
  '02-09': d09,
};
export default days;
