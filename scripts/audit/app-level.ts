/** The app's own band for a transcribed board (depth.ts + premium.ts level bands). */
import { readFileSync } from 'node:fs';
import { measureDepth } from '../../src/game/depth';
import { levelForReport } from '../../src/game/premium';

const grid = readFileSync(process.argv[2] ?? 'board.txt', 'utf8')
  .trim()
  .split('\n')
  .map((r) => r.trim().split(/\s+/));
const clues = grid.flat().map((t) => (t === '.' ? -1 : Number(t)));
const report = measureDepth(clues, 10, 16);
console.log(
  JSON.stringify({
    bandPercent: report.bandPercent,
    solved: report.solved,
    conflict: report.conflict,
    level: levelForReport(report),
  }),
);
