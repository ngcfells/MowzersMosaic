import { readFileSync } from 'node:fs';

const size = process.argv[2] ?? '6x10';
const runPath = process.argv[3];
const run = JSON.parse(readFileSync(runPath, 'utf8'));
const L = ['relaxing', 'thoughtful', 'challenging', 'extreme', 'insane'];
const m = (a) => a.reduce((x, y) => x + y, 0) / a.length;
console.log('| level | boards | bases | yield | clues | Simple | T1 | T2 | hidden | zeros | nines | openers | ranks R/T/C/E | simple-solvable | cycles disagree | per-cycle T1 | per-cycle T2 |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const l of L) {
  const rows = readFileSync(`scripts/audit/out/lv-${size}-${l}.jsonl`, 'utf8').trim().split('\n').map((x) => JSON.parse(x));
  const r = run.find((x) => x.level === l && x.size === size);
  const g = (k) => m(rows.map((x) => x[k])).toFixed(2);
  const rk = ['Relaxing', 'Thoughtful', 'Challenging', 'Extreme'].map((k) => rows.filter((x) => x.rank === k).length).join('/');
  const dis = rows.filter((x) => new Set(['A', 'B', 'C'].map((k) => x.cycles[k].t1 * 100 + x.cycles[k].t2)).size > 1).length;
  const t1 = rows.flatMap((x) => ['A', 'B', 'C'].map((k) => x.cycles[k].t1));
  const t2 = rows.flatMap((x) => ['A', 'B', 'C'].map((k) => x.cycles[k].t2));
  console.log(
    `| ${l} | ${rows.length} | ${r.basesTried} | ${Math.round((100 * rows.length) / r.basesTried)}% | ${g('clueCount')} | ${g('avgSimple')} | ${g('avgT1')} | ${g('avgT2')} | ${g('hiddenExtra')} | ${g('zeros')} | ${g('nines')} | ${g('openingMoves')} | ${rk} | ${rows.filter((x) => x.simpleSolvable).length} | ${dis} | ${Math.min(...t1)}-${Math.max(...t1)} | ${Math.min(...t2)}-${Math.max(...t2)} |`,
  );
}
