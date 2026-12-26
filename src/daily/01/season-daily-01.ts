/** January's daily specials (../load.ts). A day that is not here yet gets the usual animations, and its name. */
import type { DailyPiece } from '../season-kit-daily';
import d01 from './01-01';
import d02 from './01-02';
import d03 from './01-03';
import d04 from './01-04';
import d05 from './01-05';
import d06 from './01-06';
import d07 from './01-07';
import d08 from './01-08';
import d09 from './01-09';

const days: DailyPiece = { '01-01': d01, '01-02': d02, '01-03': d03, '01-04': d04, '01-05': d05, '01-06': d06, '01-07': d07, '01-08': d08, '01-09': d09 };
export default days;
