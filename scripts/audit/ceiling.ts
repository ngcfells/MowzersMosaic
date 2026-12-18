/**
 * Ceiling search (scripts only): how hard can a board of a given size get while still solvable by Simple + Tier 1 + Tier 2?
 * For each base board, hide clues greedily until none can be hidden without breaking the closure, steering toward
 * the most Tier 1 ("t1") or the most Tier 2 ("t2"). The final board is audited (3 cycles, FRONTIER_CAP in env).
 * Env: SIZE (default 6x10), BASES (default 1000), BASE seed offset.
 */
import { makeBoardFromSeedText, seedWords } from '../../src/game/mosaic-maker';
import { sfc32, shuffle } from '../../src/game/random';
import { seedTextFromNumber } from '../../src/game/seeds';
import { buildNeighborhoods } from '../../src/game/solver';
import { auditBoard } from './mimic';

const [W, H] = (process.env.SIZE ?? '6x10').split('x').map(Number) as [number, number];
const N = W * H;
const nb = buildNeighborhoods(W, H);
const BASES = Number(process.env.BASES ?? 1000);
const BASE = Number(process.env.BASE ?? 400000);

function closure(clues: number[], solution: number[]): { solved: boolean; t1: number; t2: number } {
  const st = new Int8Array(N).fill(-1);
  let resolved = 0;
  let t1 = 0;
  let t2 = 0;
  const put = (cells: number[], v: 0 | 1): void => {
    for (const c of cells) {
      if (st[c] !== -1) continue;
      if ((solution[c] === 1 ? 1 : 0) !== v) throw new Error('logic slip');
      st[c] = v;
      resolved += 1;
    }
  };
  const open = (c: number): number[] => (nb[c] ?? []).filter((x) => st[x] === -1);
  const blacks = (c: number): number => (nb[c] ?? []).filter((x) => st[x] === 1).length;
  const cells: number[] = [];
  for (let i = 0; i < N; i += 1) if ((clues[i] ?? -1) >= 0) cells.push(i);
  const simple = (): void => {
    let ch = true;
    while (ch) {
      ch = false;
      for (const c of cells) {
        const unk = open(c);
        if (!unk.length) continue;
        const need = (clues[c] ?? 0) - blacks(c);
        if (need === 0) {
          put(unk, 0);
          ch = true;
        } else if (need === unk.length) {
          put(unk, 1);
          ch = true;
        }
      }
    }
  };
  const cheb = (a: number, b: number): number =>
    Math.max(Math.abs(Math.floor(a / W) - Math.floor(b / W)), Math.abs((a % W) - (b % W)));
  const overlap = (fr: number[], d: number): boolean => {
    for (let i = 0; i < fr.length; i += 1)
      for (let j = i + 1; j < fr.length; j += 1) {
        const a = fr[i] as number;
        const b = fr[j] as number;
        if (cheb(a, b) !== d) continue;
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
    return false;
  };
  simple();
  while (resolved < N) {
    const fr = cells.filter((c) => open(c).length > 0 && (nb[c] ?? []).some((x) => st[x] !== -1));
    if (overlap(fr, 1)) t1 += 1;
    else if (overlap(fr, 2)) t2 += 1;
    else break;
    simple();
  }
  return { solved: resolved === N, t1, t2 };
}

interface Out {
  mode: string;
  clues: number;
  avgT1: number;
  avgT2: number;
  maxCycleT1: number;
  maxCycleT2: number;
  minCycleT2: number;
  rank: string;
  stalled: boolean;
}

function run(mode: 't1' | 't2'): Out[] {
  const outs: Out[] = [];
  for (let i = 0; i < BASES; i += 1) {
    const seedText = seedTextFromNumber(BASE + i * 17);
    const base = makeBoardFromSeedText(seedText, { width: W, height: H, aggressive: true }, nb);
    const solution = base.filled;
    const [a, b, c, d] = seedWords(seedText);
    const rnd = sfc32(a ^ 0x5bd1e995, b, c, d);
    const clues = base.clues.slice();
    const score = (cl: { t1: number; t2: number }): number => (mode === 't1' ? cl.t1 * 10 + cl.t2 : cl.t2 * 10 + cl.t1);
    let cur = { solved: true, t1: 0, t2: 0 };
    for (;;) {
      const visible = shuffle(clues.map((v, idx) => (v >= 0 ? idx : -1)).filter((x) => x >= 0), rnd);
      let best: { idx: number; cl: typeof cur } | null = null;
      for (const idx of visible) {
        const old = clues[idx] as number;
        clues[idx] = -1;
        const cl = closure(clues, solution);
        clues[idx] = old;
        if (!cl.solved) continue;
        if (!best || score(cl) > score(best.cl)) best = { idx, cl };
      }
      if (!best) break;
      clues[best.idx] = -1;
      cur = best.cl;
    }
    const audit = auditBoard(clues, solution, W, H);
    const cy = audit.cycles;
    outs.push({
      mode,
      clues: clues.filter((v) => v >= 0).length,
      avgT1: audit.avg.t1,
      avgT2: audit.avg.t2,
      maxCycleT1: Math.max(cy.A.t1, cy.B.t1, cy.C.t1),
      maxCycleT2: Math.max(cy.A.t2, cy.B.t2, cy.C.t2),
      minCycleT2: Math.min(cy.A.t2, cy.B.t2, cy.C.t2),
      rank: audit.anyStall ? 'STALL' : audit.rank,
      stalled: audit.anyStall,
    });
  }
  return outs;
}

const q = (a: number[], p: number): number => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(p * a.length))] as number;
for (const mode of ['t1', 't2'] as const) {
  const t0 = performance.now();
  const o = run(mode);
  const ranks: Record<string, number> = {};
  for (const r of o) ranks[r.rank] = (ranks[r.rank] ?? 0) + 1;
  const t1 = o.map((x) => x.avgT1);
  const t2 = o.map((x) => x.avgT2);
  console.log(
    JSON.stringify({
      size: `${W}x${H}`,
      steer: mode,
      bases: o.length,
      seconds: Math.round((performance.now() - t0) / 1000),
      clueMean: Math.round((o.reduce((s, x) => s + x.clues, 0) / o.length) * 10) / 10,
      ranks,
      avgT1: { median: q(t1, 0.5), p90: q(t1, 0.9), max: Math.max(...t1) },
      avgT2: { median: q(t2, 0.5), p90: q(t2, 0.9), max: Math.max(...t2) },
      maxCycleT1: Math.max(...o.map((x) => x.maxCycleT1)),
      maxCycleT2: Math.max(...o.map((x) => x.maxCycleT2)),
      boardsEveryCycleT2AtLeast: [1, 2, 3, 4].map((n) => [n, o.filter((x) => x.minCycleT2 >= n).length]),
      boardsAvgT1AtLeast: [5.7, 8, 10, 12].map((n) => [n, o.filter((x) => x.avgT1 >= n).length]),
    }),
  );
}
