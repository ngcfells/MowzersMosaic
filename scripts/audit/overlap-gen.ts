/**
 * PROTOTYPE (scripts only, src untouched): make 10x16 boards that need 1 to 3 Tier 1 overlaps and stay solvable.
 *
 * 1. Base board: the app's own maker (aggressive hiding), which is the Simple-only minimum.
 * 2. Phase 2: hide more clues in random order. A hide is kept only if the Simple + Tier 1 closure still
 *    finishes the board with at most `target` Tier 1 actions (target drawn from 1..3) and no Tier 2.
 * 3. Final gate: the real Human-Mimic audit. All three cycles must solve it, each with 1..3 Tier 1 and 0 Tier 2.
 * 4. Also required: exactly one solution (app solver) and NOT solvable by Simple alone (an overlap really is needed).
 * Env: AUDIT_COUNT accepted boards wanted (default 100), AUDIT_BASE seed offset, AUDIT_MAX_BASE cap on base boards.
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { makeBoardFromSeedText, seedWords } from '../../src/game/mosaic-maker';
import { sfc32, shuffle } from '../../src/game/random';
import { seedTextFromNumber } from '../../src/game/seeds';
import { buildNeighborhoods, countSolutions } from '../../src/game/solver';
import { measureDepth } from '../../src/game/depth';
import { levelForReport } from '../../src/game/premium';
import { auditBoard, boardFacts } from './mimic';

const W = 10;
const H = 16;
const N = W * H;
const nb = buildNeighborhoods(W, H);
const WANT = Number(process.env.AUDIT_COUNT ?? 100);
const BASE = Number(process.env.AUDIT_BASE ?? 70000);
const MAX_BASE = Number(process.env.AUDIT_MAX_BASE ?? 20000);

interface Closure {
  solved: boolean;
  t1: number;
  /** True when Simple closure alone finished the board. */
  simpleOnly: boolean;
}

/** Simple closure to a fixpoint, then Tier 1 steps (first valid pair in board order), repeated. Order-light, not the audit. */
function closure(clues: number[], solution: number[], maxT1: number): Closure {
  const st = new Int8Array(N).fill(-1);
  let resolved = 0;
  let t1 = 0;
  const put = (cells: number[], v: 0 | 1): void => {
    for (const c of cells) {
      if (st[c] !== -1) continue;
      if ((solution[c] === 1 ? 1 : 0) !== v) throw new Error('logic slip in closure');
      st[c] = v;
      resolved += 1;
    }
  };
  const open = (c: number): number[] => (nb[c] ?? []).filter((x) => st[x] === -1);
  const blacks = (c: number): number => (nb[c] ?? []).filter((x) => st[x] === 1).length;
  const clueCells: number[] = [];
  for (let i = 0; i < N; i += 1) if ((clues[i] ?? -1) >= 0) clueCells.push(i);

  const simple = (): void => {
    let changed = true;
    while (changed) {
      changed = false;
      for (const c of clueCells) {
        const unk = open(c);
        if (unk.length === 0) continue;
        const need = (clues[c] ?? 0) - blacks(c);
        if (need === 0) {
          put(unk, 0);
          changed = true;
        } else if (need === unk.length) {
          put(unk, 1);
          changed = true;
        }
      }
    }
  };
  simple();
  const simpleOnly = resolved === N;
  while (resolved < N) {
    const fr = clueCells.filter((c) => open(c).length > 0 && (nb[c] ?? []).some((x) => st[x] !== -1));
    let fired = false;
    for (let i = 0; i < fr.length && !fired; i += 1) {
      for (let j = i + 1; j < fr.length && !fired; j += 1) {
        const a = fr[i] as number;
        const b = fr[j] as number;
        if (Math.max(Math.abs(Math.floor(a / W) - Math.floor(b / W)), Math.abs((a % W) - (b % W))) !== 1) continue;
        const ua = open(a);
        const ub = open(b);
        const sb = new Set(ub);
        const sa = new Set(ua);
        if (!ua.some((x) => sb.has(x))) continue;
        const exA = ua.filter((x) => !sb.has(x));
        const exB = ub.filter((x) => !sa.has(x));
        if (exA.length + exB.length === 0) continue;
        const diff = (clues[a] ?? 0) - blacks(a) - ((clues[b] ?? 0) - blacks(b));
        if (diff === exA.length) {
          put(exA, 1);
          put(exB, 0);
          fired = true;
        } else if (-diff === exB.length) {
          put(exB, 1);
          put(exA, 0);
          fired = true;
        }
      }
    }
    if (!fired) break;
    t1 += 1;
    if (t1 > maxT1) return { solved: false, t1, simpleOnly: false };
    simple();
  }
  return { solved: resolved === N, t1, simpleOnly };
}

mkdirSync('scripts/audit/out', { recursive: true });
const file = 'scripts/audit/out/overlap-gen.jsonl';
writeFileSync(file, '');
const reasons: Record<string, number> = {};
const bump = (k: string): void => {
  reasons[k] = (reasons[k] ?? 0) + 1;
};
let accepted = 0;
let bases = 0;
const t0 = performance.now();

for (let i = 0; i < MAX_BASE && accepted < WANT; i += 1) {
  bases += 1;
  const seedNum = BASE + i * 13;
  const seedText = seedTextFromNumber(seedNum);
  const base = makeBoardFromSeedText(seedText, { width: W, height: H, aggressive: true }, nb);
  const solution = base.filled;
  const [a, b, c, d] = seedWords(seedText);
  const rnd = sfc32(a ^ 0x5bd1e995, b, c, d); // separate stream for phase 2
  const target = 1 + Math.floor(rnd() * 3);
  const clues = base.clues.slice();
  const order = shuffle(
    clues.map((v, idx) => (v >= 0 ? idx : -1)).filter((idx) => idx >= 0),
    rnd,
  );
  let hiddenExtra = 0;
  let lastT1 = 0;
  for (const idx of order) {
    const old = clues[idx] as number;
    clues[idx] = -1;
    const cl = closure(clues, solution, target);
    if (cl.solved && !cl.simpleOnly && cl.t1 <= target) {
      hiddenExtra += 1;
      lastT1 = cl.t1;
      if (cl.t1 === target) break; // reached the target overlap budget
    } else if (cl.solved && cl.simpleOnly) {
      hiddenExtra += 1; // still Simple-only: hiding it is free, keep going
    } else {
      clues[idx] = old;
    }
  }
  if (lastT1 === 0) {
    bump('no overlap reachable');
    continue;
  }
  // Solvable and unique?
  const uniq = countSolutions(clues, W, H, { limit: 2, neighborhoods: nb });
  if (uniq.timedOut || uniq.count !== 1) {
    bump('not unique');
    continue;
  }
  const audit = auditBoard(clues, solution, W, H);
  const cy = audit.cycles;
  const ok = (['A', 'B', 'C'] as const).every((k) => cy[k].solved && cy[k].t1 >= 1 && cy[k].t1 <= 3 && cy[k].t2 === 0);
  if (!ok) {
    bump(audit.anyStall ? 'audit stalled' : cy.A.t2 + cy.B.t2 + cy.C.t2 > 0 ? 'audit used Tier 2' : 'audit Tier 1 outside 1-3');
    continue;
  }
  accepted += 1;
  const facts = boardFacts(clues, W, H);
  const depth = measureDepth(clues, W, H, nb);
  appendFileSync(
    file,
    `${JSON.stringify({
      index: accepted - 1,
      seedText,
      target,
      hiddenExtra,
      simpleSolvable: depth.solved,
      oneShare: depth.bandPercent[0],
      appLevelIfAny: levelForReport(depth),
      ...facts,
      moves: (audit.sum.simple + audit.sum.t1 + audit.sum.t2) / 3,
      avgSimple: audit.avg.simple,
      avgT1: audit.avg.t1,
      avgT2: audit.avg.t2,
      sumT1: audit.sum.t1,
      sumT2: audit.sum.t2,
      rank: audit.rank,
      tableGap: audit.tableGap,
      cycles: cy,
      clues,
    })}\n`,
  );
}
console.log(
  JSON.stringify({ accepted, basesTried: bases, rejected: reasons, seconds: Math.round((performance.now() - t0) / 1000) }),
);
