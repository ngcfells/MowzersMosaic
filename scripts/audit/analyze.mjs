import { readFileSync, writeFileSync } from 'node:fs';

const LEVELS = ['relaxing', 'thoughtful', 'challenging', 'extreme'];
const RANKS = ['Relaxing', 'Thoughtful', 'Challenging', 'Extreme'];
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const sd = (a) => {
  const m = mean(a);
  return Math.sqrt(mean(a.map((v) => (v - m) ** 2)));
};
const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : 'n/a');
const out = [];
const log = (s = '') => out.push(s);

const all = {};
for (const l of LEVELS) {
  all[l] = readFileSync(`scripts/audit/out/${l}.jsonl`, 'utf8').trim().split('\n').map((x) => JSON.parse(x));
}

log('# Human-Mimic audit: 100 boards per app level, 10x16\n');
log('## Per app level (all boards)\n');
log('| App level | n | fit band | clues | moves (S+T1+T2) | Simple | T1 | T2 | zeros | nines | opening moves | one-step % |');
log('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const l of LEVELS) {
  const r = all[l];
  const c = (k) => `${f(mean(r.map((x) => x[k])))} (sd ${f(sd(r.map((x) => x[k])))})`;
  log(
    `| ${l} | ${r.length} | ${r.filter((x) => x.fits).length} | ${c('clueCount')} | ${c('moves')} | ${c('simple')} | ${c('avgT1')} | ${c('avgT2')} | ${c('zeros')} | ${c('nines')} | ${c('openingMoves')} | ${c('oneShare')} |`,
  );
}

log('\n## Spec rank by app level (count of boards)\n');
log(`| App level | ${RANKS.join(' | ')} | stalls | table-gap boards |`);
log('|---|---|---|---|---|---|---|');
for (const l of LEVELS) {
  const r = all[l];
  const n = (rk) => r.filter((x) => x.rank === rk).length;
  log(`| ${l} | ${RANKS.map(n).join(' | ')} | ${r.filter((x) => x.anyStall).length} | ${r.filter((x) => x.tableGap).length} |`);
}

log('\n## Overlap diagnostics (every board is solvable by single-clue counting)\n');
log('| App level | boards with any overlap | total overlaps A+B+C | of which a Simple action still existed (avoidable) | worst board T1 sum / T2 sum |');
log('|---|---|---|---|---|');
for (const l of LEVELS) {
  const r = all[l];
  let tot = 0;
  let av = 0;
  for (const x of r) {
    for (const k of ['A', 'B', 'C']) {
      tot += x.cycles[k].t1 + x.cycles[k].t2;
      av += x.cycles[k].avoidableT1 + x.cycles[k].avoidableT2;
    }
  }
  const worst = r.reduce((a, b) => (b.sumT1 + b.sumT2 > a.sumT1 + a.sumT2 ? b : a));
  log(`| ${l} | ${r.filter((x) => x.sumT1 + x.sumT2 > 0).length} | ${tot} | ${av} | ${worst.sumT1} / ${worst.sumT2} |`);
}

log('\n## Cycle comparison (mean Simple / T1 / T2 per cycle, all 400 boards)\n');
log('| Cycle | Simple | T1 | T2 |');
log('|---|---|---|---|');
const flat = LEVELS.flatMap((l) => all[l]);
for (const k of ['A', 'B', 'C']) {
  log(`| ${k} | ${f(mean(flat.map((x) => x.cycles[k].simple)))} | ${f(mean(flat.map((x) => x.cycles[k].t1)))} | ${f(mean(flat.map((x) => x.cycles[k].t2)))} |`);
}

log('\n## Opening anchors by app level\n');
log('| App level | boards with 0 zeros | boards with 0 nines | boards with 0 opening moves | corner 4s (mean) | edge 6s (mean) | min opening moves |');
log('|---|---|---|---|---|---|---|');
for (const l of LEVELS) {
  const r = all[l];
  log(
    `| ${l} | ${r.filter((x) => x.zeros === 0).length} | ${r.filter((x) => x.nines === 0).length} | ${r.filter((x) => x.openingMoves === 0).length} | ${f(mean(r.map((x) => x.cornerFours)))} | ${f(mean(r.map((x) => x.edgeSixes)))} | ${Math.min(...r.map((x) => x.openingMoves))} |`,
  );
}

log('\n## Generation\n');
log('| App level | mean attempts | max attempts | mean ms | max ms | boards that missed the band |');
log('|---|---|---|---|---|---|');
for (const l of LEVELS) {
  const r = all[l];
  log(`| ${l} | ${f(mean(r.map((x) => x.attempts)), 1)} | ${Math.max(...r.map((x) => x.attempts))} | ${f(mean(r.map((x) => x.genMs)), 0)} | ${Math.max(...r.map((x) => x.genMs))} | ${r.filter((x) => !x.fits).length} |`);
}

// Correlation of one-step share with clue count / opening moves / moves, pooled.
const corr = (xs, ys) => {
  const mx = mean(xs);
  const my = mean(ys);
  let n = 0;
  let dx = 0;
  let dy = 0;
  xs.forEach((x, i) => {
    n += (x - mx) * (ys[i] - my);
    dx += (x - mx) ** 2;
    dy += (ys[i] - my) ** 2;
  });
  return dx && dy ? n / Math.sqrt(dx * dy) : 0;
};
log('\n## Pooled correlations (400 boards)\n');
log('| pair | r |');
log('|---|---|');
for (const [a, b] of [['oneShare', 'openingMoves'], ['oneShare', 'clueCount'], ['oneShare', 'zeros'], ['oneShare', 'nines'], ['oneShare', 'sumT1'], ['clueCount', 'sumT1'], ['openingMoves', 'sumT1']]) {
  log(`| ${a} vs ${b} | ${f(corr(flat.map((x) => x[a]), flat.map((x) => x[b])), 3)} |`);
}

const text = out.join('\n');
writeFileSync('scripts/audit/out/summary.md', text + '\n');
console.log(text);
