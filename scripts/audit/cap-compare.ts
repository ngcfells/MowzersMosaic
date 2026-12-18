/** Re-audit stored boards under the FRONTIER_CAP in the environment. Usage: node cap-compare.mjs <size> */
import { readFileSync } from 'node:fs';
import { makeBoardFromSeedText } from '../../src/game/mosaic-maker';
import { buildNeighborhoods } from '../../src/game/solver';
import { auditBoard } from './mimic';

const size = process.argv[2] ?? '12x19';
const [W, H] = size.split('x').map(Number) as [number, number];
const nb = buildNeighborhoods(W, H);
const ranks: Record<string, number> = {};
let t1 = 0;
let t2 = 0;
let avoid = 0;
let stalled = 0;
let boards = 0;
let cyclesDiffer = 0;
for (const level of ['thoughtful', 'challenging', 'extreme', 'insane']) {
  for (const line of readFileSync(`scripts/audit/out/lv-${size}-${level}.jsonl`, 'utf8').trim().split('\n')) {
    const row = JSON.parse(line);
    const solution = makeBoardFromSeedText(row.seedText, { width: W, height: H, aggressive: true }, nb).filled;
    const a = auditBoard(row.clues, solution, W, H);
    boards += 1;
    t1 += a.sum.t1;
    t2 += a.sum.t2;
    for (const k of ['A', 'B', 'C'] as const) avoid += a.cycles[k].avoidableT1 + a.cycles[k].avoidableT2;
    if (a.anyStall) stalled += 1;
    if (new Set(['A', 'B', 'C'].map((k) => (a.cycles as any)[k].t1 * 100 + (a.cycles as any)[k].t2)).size > 1) cyclesDiffer += 1;
    ranks[a.rank] = (ranks[a.rank] ?? 0) + 1;
  }
}
console.log(JSON.stringify({ cap: process.env.FRONTIER_CAP ?? '12 (default)', boards, ranks, t1, t2, avoidable: avoid, stalled, cyclesDiffer }));
