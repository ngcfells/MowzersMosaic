import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const LEVELS = ['relaxing', 'thoughtful', 'challenging', 'extreme', 'insane'];
const SIZES = ['8x13', '10x16'];
const run = existsSync('scripts/audit/out/lv-run.json') ? JSON.parse(readFileSync('scripts/audit/out/lv-run.json', 'utf8')) : [];
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const sd = (a) => Math.sqrt(mean(a.map((v) => (v - mean(a)) ** 2)));
const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : 'n/a');
const out = [];
const log = (s = '') => out.push(s);

log('# Proposed level methods, tested at Medium (8x13) and Large (10x16), 100 boards per level\n');
log('Every accepted board: unique (app solver and an independent DFS agreeing with the stored solution), all three audit cycles solved, no stall; overlap levels also need an overlap (not Simple-solvable).\n');
for (const size of SIZES) {
  log(`## ${size}\n`);
  log('| level | boards | bases tried | yield | seconds | clues | Simple | T1 avg | T2 avg | hidden extra | zeros | nines | openers | spec ranks (R/T/C/E) | Simple-solvable |');
  log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const level of LEVELS) {
    const p = `scripts/audit/out/lv-${size}-${level}.jsonl`;
    if (!existsSync(p)) continue;
    const txt = readFileSync(p, 'utf8').trim();
    const rows = txt ? txt.split('\n').map((l) => JSON.parse(l)) : [];
    const r = run.find((x) => x.size === size && x.level === level);
    const m = (k) => `${f(mean(rows.map((x) => x[k])))}`;
    const ranks = ['Relaxing', 'Thoughtful', 'Challenging', 'Extreme'].map((k) => rows.filter((x) => x.rank === k).length).join('/');
    log(`| ${level} | ${rows.length} | ${r?.basesTried ?? '?'} | ${r ? f((100 * rows.length) / r.basesTried, 0) + '%' : '?'} | ${r?.seconds ?? '?'} | ${m('clueCount')} | ${m('avgSimple')} | ${m('avgT1')} | ${m('avgT2')} | ${m('hiddenExtra')} | ${m('zeros')} | ${m('nines')} | ${m('openingMoves')} | ${ranks} | ${rows.filter((x) => x.simpleSolvable).length} |`);
  }
  log('');
  log('Rejections:');
  for (const r of run.filter((x) => x.size === size)) log(`- ${r.level}: ${JSON.stringify(r.rejected)}`);
  log('');
}

log('## Per-cycle checks\n');
log('| size | level | per-cycle Tier 1 range | per-cycle Tier 2 range | cycles disagree on T1 or T2 total |');
log('|---|---|---|---|---|');
for (const size of SIZES)
  for (const level of LEVELS) {
    const p = `scripts/audit/out/lv-${size}-${level}.jsonl`;
    if (!existsSync(p)) continue;
    const txt = readFileSync(p, 'utf8').trim();
    const rows = txt ? txt.split('\n').map((l) => JSON.parse(l)) : [];
    if (!rows.length) continue;
    const t1 = rows.flatMap((x) => ['A', 'B', 'C'].map((k) => x.cycles[k].t1));
    const t2 = rows.flatMap((x) => ['A', 'B', 'C'].map((k) => x.cycles[k].t2));
    const dis = rows.filter((x) => new Set(['A', 'B', 'C'].map((k) => x.cycles[k].t1 * 100 + x.cycles[k].t2)).size > 1).length;
    log(`| ${size} | ${level} | ${Math.min(...t1)}-${Math.max(...t1)} | ${Math.min(...t2)}-${Math.max(...t2)} | ${dis} |`);
  }
const text = out.join('\n');
writeFileSync('scripts/audit/out/lv-summary.md', text + '\n');
console.log(text);
