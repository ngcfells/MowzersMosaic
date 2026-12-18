/**
 * PROTOTYPE 2 (scripts only, src untouched): make 10x16 boards of a chosen spec rank that stay solvable.
 * Env: RANK = thoughtful | challenging | extreme, AUDIT_COUNT (default 100), AUDIT_BASE, AUDIT_MAX_BASE.
 *
 * Base board: the app's maker (Simple-only minimum). Phase 2 hides more clues in random order and keeps a hide only
 * if Simple + Tier 1 + Tier 2 closure (Tier 1 tried before Tier 2, like the spec) still finishes the board within the
 * drawn caps. Final gate: unique solution, not Simple-solvable, all 3 audit cycles solve it, and the audit rank matches.
 *
 * Variants per rank (drawn per board):
 *   thoughtful : A  t1 1..3, t2 0
 *   challenging: A  t1 4..6, t2 0        B  t1 free up to 5, t2 1..2
 *   extreme    : A  t1 7..13, t2 0       B  t1 free up to 8, t2 3..5
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { makeBoardFromSeedText, seedWords } from '../../src/game/mosaic-maker';
import { sfc32, shuffle } from '../../src/game/random';
import { seedTextFromNumber } from '../../src/game/seeds';
import { buildNeighborhoods, countSolutions } from '../../src/game/solver';
import { measureDepth } from '../../src/game/depth';
import { auditBoard, boardFacts } from './mimic';

const W = 10;
const H = 16;
const N = W * H;
const nb = buildNeighborhoods(W, H);
const RANK = (process.env.RANK ?? 'challenging') as 'thoughtful' | 'challenging' | 'extreme';
const WANT = Number(process.env.AUDIT_COUNT ?? 100);
const BASE = Number(process.env.AUDIT_BASE ?? 90000);
const MAX_BASE = Number(process.env.AUDIT_MAX_BASE ?? 30000);
const WANT_RANK = RANK[0]?.toUpperCase() + RANK.slice(1);

interface Plan {
  variant: string;
  tgt1: number;
  cap1: number;
  tgt2: number;
  cap2: number;
}
const between = (r: () => number, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
function planFor(r: () => number): Plan {
  const b = r() < 0.5;
  if (RANK === 'thoughtful') {
    const t = between(r, 1, 3);
    return { variant: 'A', tgt1: t, cap1: t, tgt2: 0, cap2: 0 };
  }
  if (RANK === 'challenging') {
    if (!b) {
      const t = between(r, 4, 6);
      return { variant: 'A', tgt1: t, cap1: t, tgt2: 0, cap2: 0 };
    }
    const t2 = between(r, 1, 2);
    return { variant: 'B', tgt1: 0, cap1: 5, tgt2: t2, cap2: t2 };
  }
  if (!b) {
    const t = between(r, 7, 13);
    return { variant: 'A', tgt1: t, cap1: t, tgt2: 0, cap2: 0 };
  }
  const t2 = between(r, 3, 5);
  return { variant: 'B', tgt1: 0, cap1: 8, tgt2: t2, cap2: t2 };
}

interface Closure {
  solved: boolean;
  t1: number;
  t2: number;
  simpleOnly: boolean;
}

function closure(clues: number[], solution: number[], cap1: number, cap2: number): Closure {
  const st = new Int8Array(N).fill(-1);
  let resolved = 0;
  let t1 = 0;
  let t2 = 0;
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
  const cheb = (a: number, b: number): number =>
    Math.max(Math.abs(Math.floor(a / W) - Math.floor(b / W)), Math.abs((a % W) - (b % W)));
  const overlap = (fr: number[], dist: number): boolean => {
    for (let i = 0; i < fr.length; i += 1) {
      for (let j = i + 1; j < fr.length; j += 1) {
        const a = fr[i] as number;
        const b = fr[j] as number;
        if (cheb(a, b) !== dist) continue;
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
          return true;
        }
        if (-diff === exB.length) {
          put(exB, 1);
          put(exA, 0);
          return true;
        }
      }
    }
    return false;
  };
  simple();
  const simpleOnly = resolved === N;
  while (resolved < N) {
    const fr = clueCells.filter((c) => open(c).length > 0 && (nb[c] ?? []).some((x) => st[x] !== -1));
    if (overlap(fr, 1)) {
      t1 += 1;
      if (t1 > cap1) return { solved: false, t1, t2, simpleOnly: false };
    } else if (overlap(fr, 2)) {
      t2 += 1;
      if (t2 > cap2) return { solved: false, t1, t2, simpleOnly: false };
    } else break;
    simple();
  }
  return { solved: resolved === N, t1, t2, simpleOnly };
}

mkdirSync('scripts/audit/out', { recursive: true });
const file = `scripts/audit/out/gen-${RANK}.jsonl`;
writeFileSync(file, '');
const reasons: Record<string, number> = {};
const bump = (k: string): void => {
  reasons[k] = (reasons[k] ?? 0) + 1;
};
const variantTried: Record<string, number> = {};
const variantOk: Record<string, number> = {};
let accepted = 0;
let bases = 0;
const t0 = performance.now();

for (let i = 0; i < MAX_BASE && accepted < WANT; i += 1) {
  bases += 1;
  const seedText = seedTextFromNumber(BASE + i * 13);
  const base = makeBoardFromSeedText(seedText, { width: W, height: H, aggressive: true }, nb);
  const solution = base.filled;
  const [a, b, c, d] = seedWords(seedText);
  const rnd = sfc32(a ^ 0x5bd1e995, b, c, d);
  const plan = planFor(rnd);
  variantTried[plan.variant] = (variantTried[plan.variant] ?? 0) + 1;
  const clues = base.clues.slice();
  const order = shuffle(
    clues.map((v, idx) => (v >= 0 ? idx : -1)).filter((idx) => idx >= 0),
    rnd,
  );
  let hiddenExtra = 0;
  let last = { t1: 0, t2: 0 };
  for (const idx of order) {
    const old = clues[idx] as number;
    clues[idx] = -1;
    const cl = closure(clues, solution, plan.cap1, plan.cap2);
    if (cl.solved) {
      hiddenExtra += 1;
      last = { t1: cl.t1, t2: cl.t2 };
      if (cl.t1 >= plan.tgt1 && cl.t2 >= plan.tgt2 && (plan.tgt1 > 0 || plan.tgt2 > 0)) break;
    } else clues[idx] = old;
  }
  if (last.t1 + last.t2 === 0) {
    bump('no overlap reachable');
    continue;
  }
  const uniq = countSolutions(clues, W, H, { limit: 2, neighborhoods: nb });
  if (uniq.timedOut || uniq.count !== 1) {
    bump('not unique');
    continue;
  }
  const audit = auditBoard(clues, solution, W, H);
  if (audit.anyStall) {
    bump('audit stalled');
    continue;
  }
  if (audit.rank !== WANT_RANK) {
    bump(`audit rank ${audit.rank}`);
    continue;
  }
  accepted += 1;
  variantOk[plan.variant] = (variantOk[plan.variant] ?? 0) + 1;
  const facts = boardFacts(clues, W, H);
  const depth = measureDepth(clues, W, H, nb);
  appendFileSync(
    file,
    `${JSON.stringify({
      index: accepted - 1,
      seedText,
      variant: plan.variant,
      plan,
      hiddenExtra,
      simpleSolvable: depth.solved,
      oneShare: depth.bandPercent[0],
      bandPercent: depth.bandPercent,
      ...facts,
      moves: (audit.sum.simple + audit.sum.t1 + audit.sum.t2) / 3,
      avgSimple: audit.avg.simple,
      avgT1: audit.avg.t1,
      avgT2: audit.avg.t2,
      sumT1: audit.sum.t1,
      sumT2: audit.sum.t2,
      rank: audit.rank,
      tableGap: audit.tableGap,
      cycles: audit.cycles,
      clues,
    })}\n`,
  );
}
console.log(
  JSON.stringify({
    rank: RANK,
    accepted,
    basesTried: bases,
    variantTried,
    variantOk,
    rejected: reasons,
    seconds: Math.round((performance.now() - t0) / 1000),
  }),
);
