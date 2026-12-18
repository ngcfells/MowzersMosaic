import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const sd = (a) => Math.sqrt(mean(a.map((v) => (v - mean(a)) ** 2)));
const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : 'n/a');
const out = [];
const log = (s = '') => out.push(s);
const sets = [];
for (const n of [2, 3, 4]) {
  const p = `scripts/audit/out/insane-${n}.jsonl`;
  if (!existsSync(p)) continue;
  const txt = readFileSync(p, 'utf8').trim();
  sets.push([n, txt ? txt.split('\n').map((l) => JSON.parse(l)) : []]);
}
const cell = (rows, k) => (rows.length ? `${f(mean(rows.map((x) => x[k])))} (${f(sd(rows.map((x) => x[k])))}; ${f(Math.min(...rows.map((x) => x[k])), 1)}-${f(Math.max(...rows.map((x) => x[k])), 1)})` : 'n/a');

log('# Insane Mode prototype: every cycle needs at least N Tier 2 (Tier 1 allowed, up to 8 per cycle)\n');
log('Every board: unique solution, not Simple-solvable, all 3 audit cycles solved, no stall.\n');
log(`| metric | ${sets.map(([n, r]) => `N=${n} (n=${r.length})`).join(' | ')} |`);
log(`|---|${sets.map(() => '---|').join('')}`);
for (const [l, k] of [['clues', 'clueCount'], ['moves', 'moves'], ['Simple', 'avgSimple'], ['Tier 1 avg', 'avgT1'], ['Tier 2 avg', 'avgT2'], ['extra clues hidden', 'hiddenExtra'], ['zeros', 'zeros'], ['nines', 'nines'], ['opening moves', 'openingMoves'], ['app one-step %', 'oneShare']])
  log(`| ${l} | ${sets.map(([, r]) => cell(r, k)).join(' | ')} |`);
log(`| spec rank | ${sets.map(([, r]) => ['Thoughtful', 'Challenging', 'Extreme'].map((k) => `${k[0]}${r.filter((x) => x.rank === k).length}`).join(' ')).join(' | ')} |`);
log(`| cycles disagree on Tier 2 total | ${sets.map(([, r]) => r.filter((x) => new Set(['A', 'B', 'C'].map((k) => x.cycles[k].t2)).size > 1).length).join(' | ')} |`);
log(`| avoidable overlaps | ${sets.map(([, r]) => r.reduce((s, x) => s + ['A', 'B', 'C'].reduce((q, k) => q + x.cycles[k].avoidableT1 + x.cycles[k].avoidableT2, 0), 0)).join(' | ')} |`);
log(`| boards with Tier 1 = 0 in all cycles | ${sets.map(([, r]) => r.filter((x) => x.sumT1 === 0).length).join(' | ')} |`);
const text = out.join('\n');
writeFileSync('scripts/audit/out/insane-summary.md', text + '\n');
console.log(text);
