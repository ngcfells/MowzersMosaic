import { readFileSync, writeFileSync } from 'node:fs';

const R = ['thoughtful', 'challenging', 'extreme'];
const data = Object.fromEntries(R.map((r) => [r, readFileSync(`scripts/audit/out/gen-${r}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l))]));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const sd = (a) => Math.sqrt(mean(a.map((v) => (v - mean(a)) ** 2)));
const f = (v, d = 2) => v.toFixed(d);
const out = [];
const log = (s = '') => out.push(s);
const cell = (rows, k) => {
  const a = rows.map((x) => x[k]);
  return `${f(mean(a))} (${f(sd(a))}; ${f(Math.min(...a), 1)}-${f(Math.max(...a), 1)})`;
};

log('# Generating Thoughtful, Challenging, Extreme overlap boards (prototype, 10x16, 100 each)\n');
log('Every board: unique solution, not solvable by Simple alone, all 3 audit cycles solve it (no stall), audit rank = target.\n');
log('Cells: mean (sd; min-max).\n');
log('| metric | Thoughtful | Challenging | Extreme |');
log('|---|---|---|---|');
for (const [l, k] of [['clues', 'clueCount'], ['moves (S+T1+T2)', 'moves'], ['Simple', 'avgSimple'], ['Tier 1 (3-cycle avg)', 'avgT1'], ['Tier 2 (3-cycle avg)', 'avgT2'], ['extra clues hidden vs Simple-minimum', 'hiddenExtra'], ['zeros', 'zeros'], ['nines', 'nines'], ['opening moves', 'openingMoves'], ['app one-step %', 'oneShare']])
  log(`| ${l} | ${R.map((r) => cell(data[r], k)).join(' | ')} |`);

log('\n## Variant mix and what drove the rank\n');
log('| rank | variant A (Tier 1 only) | variant B (Tier 2 aimed) | boards with any Tier 2 | boards with 0 Tier 2 |');
log('|---|---|---|---|---|');
for (const r of R) {
  const d = data[r];
  log(`| ${r} | ${d.filter((x) => x.variant === 'A').length} | ${d.filter((x) => x.variant === 'B').length} | ${d.filter((x) => x.sumT2 > 0).length} | ${d.filter((x) => x.sumT2 === 0).length} |`);
}

log('\n## What made each Extreme board Extreme\n');
const ex = data.extreme;
log(`- by Tier 1 alone (avg >= 5.7, Tier 2 under 1.7): ${ex.filter((x) => x.sumT1 >= 17 && x.sumT2 < 5).length}`);
log(`- by Tier 2 alone (avg >= 1.7, Tier 1 under 5.7): ${ex.filter((x) => x.sumT2 >= 5 && x.sumT1 < 17).length}`);
log(`- both: ${ex.filter((x) => x.sumT1 >= 17 && x.sumT2 >= 5).length}`);

log('\n## Cycle behaviour\n');
log('| rank | boards where the 3 cycles disagree on Tier 1 or Tier 2 total | avoidable overlaps (Simple still existed) | Cycle B minus Cycle A, mean overlaps |');
log('|---|---|---|---|');
for (const r of R) {
  const d = data[r];
  const tot = (x, k) => x.cycles[k].t1 + x.cycles[k].t2;
  log(`| ${r} | ${d.filter((x) => new Set(['A', 'B', 'C'].map((k) => tot(x, k))).size > 1).length} | ${d.reduce((s, x) => s + ['A', 'B', 'C'].reduce((q, k) => q + x.cycles[k].avoidableT1 + x.cycles[k].avoidableT2, 0), 0)} | ${f(mean(d.map((x) => tot(x, 'B') - tot(x, 'A'))))} |`);
}

log('\n## The app\u2019s own depth bands for these boards (percent of squares by step cost)\n');
log('| rank | 1 step | 2 | 3 | 4+ (incl. never settled by single clues) |');
log('|---|---|---|---|---|');
for (const r of R) log(`| ${r} | ${[0, 1, 2, 3].map((i) => f(mean(data[r].map((x) => x.bandPercent[i])), 1)).join(' | ')} |`);

const text = out.join('\n');
writeFileSync('scripts/audit/out/gen2-summary.md', text + '\n');
console.log(text);
