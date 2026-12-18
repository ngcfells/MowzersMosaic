import { readFileSync, writeFileSync } from 'node:fs';

const rows = readFileSync('scripts/audit/out/old-extreme.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const sd = (a) => {
  const m = mean(a);
  return Math.sqrt(mean(a.map((v) => (v - m) ** 2)));
};
const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : 'n/a');
const ms = (a) => `${f(mean(a))} (sd ${f(sd(a))}, min ${f(Math.min(...a))}, max ${f(Math.max(...a))})`;
const out = [];
const log = (s = '') => out.push(s);

log(`# Old Extreme generator, Human-Mimic audit (${rows.length} boards, 10x16)\n`);
log('Called as the old routing did: 10x16, clueRatio 0.4, difficulty custom, 2.5 s budget, fixed seeds. No source changed.\n');

log('## Spec rank\n');
log('| Rank | boards |');
log('|---|---|');
for (const r of ['Relaxing', 'Thoughtful', 'Challenging', 'Extreme']) log(`| ${r} | ${rows.filter((x) => x.rank === r).length} |`);
const stalled = rows.filter((x) => x.anyStall);
log(`\nBoards where at least one cycle stalled: ${stalled.length}. Boards that all three cycles solved: ${rows.length - stalled.length}.`);
log(`Boards that single-clue counting alone solves (app's own test): ${rows.filter((x) => x.simpleSolvable).length}.`);
log(`Table-gap boards: ${rows.filter((x) => x.tableGap).length}.\n`);

const solved = rows.filter((x) => !x.anyStall);
const set = (name, r) => {
  log(`### ${name} (n=${r.length})\n`);
  if (!r.length) {
    log('none\n');
    return;
  }
  log('| metric | mean (sd, min, max) |');
  log('|---|---|');
  for (const [label, k] of [
    ['clues', 'clueCount'],
    ['moves (S+T1+T2, 3-cycle mean)', 'moves'],
    ['Simple', 'avgSimple'],
    ['Tier 1', 'avgT1'],
    ['Tier 2', 'avgT2'],
    ['zeros', 'zeros'],
    ['nines', 'nines'],
    ['opening moves', 'openingMoves'],
    ['corner 4s', 'cornerFours'],
    ['edge 6s', 'edgeSixes'],
    ['app one-step %', 'oneShare'],
  ]) log(`| ${label} | ${ms(r.map((x) => x[k]))} |`);
  log('');
};
set('All boards (stalled ones count only the cells they resolved)', rows);
set('Boards all three cycles solved', solved);
set('Boards with a stall', stalled);

log('## Stall detail\n');
log('| | mean cells resolved of 160 at the stall (worst cycle) | min | max |');
log('|---|---|---|---|');
log(`| stalled boards | ${f(mean(stalled.map((x) => x.resolvedMin)), 1)} | ${Math.min(...stalled.map((x) => x.resolvedMin))} | ${Math.max(...stalled.map((x) => x.resolvedMin))} |`);
const cyc = (k, field, set2) => f(mean(set2.map((x) => x.cycles[k][field])));
log('\n## Cycles on boards all three solved\n');
log('| Cycle | Simple | T1 | T2 | avoidable overlaps (Simple still existed) |');
log('|---|---|---|---|---|');
for (const k of ['A', 'B', 'C']) {
  log(`| ${k} | ${cyc(k, 'simple', solved)} | ${cyc(k, 't1', solved)} | ${cyc(k, 't2', solved)} | ${f(mean(solved.map((x) => x.cycles[k].avoidableT1 + x.cycles[k].avoidableT2)))} |`);
}
log('\n## Stalls per cycle (all boards)\n');
for (const k of ['A', 'B', 'C']) log(`- Cycle ${k}: ${rows.filter((x) => !x.cycles[k].solved).length} stalled`);

log('\n## Cycle divergence\n');
log(`Boards where the three cycles used different overlap totals: ${solved.filter((x) => new Set(['A', 'B', 'C'].map((k) => x.cycles[k].t1 + x.cycles[k].t2)).size > 1).length} of ${solved.length} solved.`);
log(`Cycle C had the lowest overlap total (ties included) on ${solved.filter((x) => { const t = (k) => x.cycles[k].t1 + x.cycles[k].t2; return t('C') <= Math.min(t('A'), t('B')); }).length} of ${solved.length}.`);

log('\n## Distribution of 3-cycle sum T1 and T2 (solved boards)\n');
const hist = (k) => {
  const h = {};
  for (const x of solved) h[x[k]] = (h[x[k]] ?? 0) + 1;
  return Object.entries(h).sort((a, b) => a[0] - b[0]).map(([v, n]) => `${v}:${n}`).join('  ');
};
log(`sumT1 -> ${hist('sumT1')}`);
log(`sumT2 -> ${hist('sumT2')}`);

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
  return dx && dy ? (n / Math.sqrt(dx * dy)).toFixed(3) : 'undefined (constant)';
};
log('\n## Correlations (all boards)\n');
log('| pair | r |');
log('|---|---|');
for (const [a, b] of [['openingMoves', 'resolvedMin'], ['openingMoves', 'sumT1'], ['zeros', 'resolvedMin'], ['clueCount', 'resolvedMin'], ['oneShare', 'sumT1'], ['oneShare', 'resolvedMin']]) {
  log(`| ${a} vs ${b} | ${corr(rows.map((x) => x[a]), rows.map((x) => x[b]))} |`);
}
log(`\nGeneration time: mean ${f(mean(rows.map((x) => x.genMs)), 0)} ms, max ${Math.max(...rows.map((x) => x.genMs))} ms.`);

const text = out.join('\n');
writeFileSync('scripts/audit/out/old-extreme-summary.md', text + '\n');
console.log(text);
