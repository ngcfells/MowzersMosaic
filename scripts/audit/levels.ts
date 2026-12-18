/**
 * PROTOTYPE 4 (scripts only, src untouched): the proposed generation method for every level, any size.
 * The Daily is not involved (daily-frozen.ts is not imported).
 *
 *   relaxing   : the app maker's Simple-only minimum. Gate: every cycle 0 Tier 1, 0 Tier 2.
 *   thoughtful : Prototype 1. Hide extra clues while Simple+Tier1 closure finishes within a drawn budget 1..3.
 *                Gate: every cycle solved, 1..3 Tier 1, 0 Tier 2.
 *   challenging: Prototype 2. Variant A: Tier 1 budget 4..6. Variant B: Tier 1 up to 5 and Tier 2 budget 1..2.
 *                Gate: audit rank Challenging, no stall.
 *   extreme    : Prototype 2. Variant A: Tier 1 budget 7..13. Variant B: Tier 1 up to 8 and Tier 2 budget 3..5.
 *                Gate: audit rank Extreme, no stall.
 *   insane     : steepest ascent on Tier 2 (target 1 or 2), Tier 1 allowed up to 8.
 *                Gate: every cycle solved with 1..2 Tier 2.
 * Every level also needs: exactly one solution (app solver AND an independent DFS), and for the overlap levels
 * not solvable by Simple alone.
 * Env: SIZES (default 8x13,10x16), LEVELS, AUDIT_COUNT (100), AUDIT_BASE, AUDIT_MAX_SECONDS (per run, 300).
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { makeBoardFromSeedText, seedWords } from '../../src/game/mosaic-maker';
import { sfc32, shuffle, type Random } from '../../src/game/random';
import { seedTextFromNumber } from '../../src/game/seeds';
import { buildNeighborhoods, countSolutions } from '../../src/game/solver';
import { measureDepth } from '../../src/game/depth';
import { auditBoard, boardFacts, type BoardAudit } from './mimic';

type Level = 'relaxing' | 'thoughtful' | 'challenging' | 'extreme' | 'insane';
const ALL_LEVELS: Level[] = ['relaxing', 'thoughtful', 'challenging', 'extreme', 'insane'];
const SIZES = (process.env.SIZES ?? '8x13,10x16').split(',').map((s) => s.split('x').map(Number) as [number, number]);
const LEVELS = (process.env.LEVELS ?? ALL_LEVELS.join(',')).split(',') as Level[];
const WANT = Number(process.env.AUDIT_COUNT ?? 100);
const BASE = Number(process.env.AUDIT_BASE ?? 130000);
const MAX_SECONDS = Number(process.env.AUDIT_MAX_SECONDS ?? 300);
const VERIFY_MS = Number(process.env.VERIFY_MS ?? 5000);

interface Plan {
  variant: string;
  tgt1: number;
  cap1: number;
  tgt2: number;
  cap2: number;
}
const between = (r: Random, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));

function planFor(level: Level, r: Random): Plan {
  const b = r() < 0.5;
  switch (level) {
    case 'relaxing':
      return { variant: '-', tgt1: 0, cap1: 0, tgt2: 0, cap2: 0 };
    case 'thoughtful': {
      const t = between(r, 1, 3);
      return { variant: 'A', tgt1: t, cap1: t, tgt2: 0, cap2: 0 };
    }
    case 'challenging':
      if (!b) {
        const t = between(r, 4, 6);
        return { variant: 'A', tgt1: t, cap1: t, tgt2: 0, cap2: 0 };
      } else {
        const t2 = between(r, 1, 2);
        return { variant: 'B', tgt1: 0, cap1: 5, tgt2: t2, cap2: t2 };
      }
    case 'extreme':
      if (!b) {
        const t = between(r, 7, 13);
        return { variant: 'A', tgt1: t, cap1: t, tgt2: 0, cap2: 0 };
      } else {
        const t2 = between(r, 3, 5);
        return { variant: 'B', tgt1: 0, cap1: 8, tgt2: t2, cap2: t2 };
      }
    case 'insane': {
      const t2 = between(r, 1, 2);
      return { variant: 'T2', tgt1: 0, cap1: 8, tgt2: t2, cap2: t2 };
    }
  }
}

interface Closure {
  solved: boolean;
  t1: number;
  t2: number;
  simpleOnly: boolean;
}

function makeClosure(W: number, H: number, nb: number[][]) {
  const N = W * H;
  return (clues: number[], solution: number[], cap1: number, cap2: number): Closure => {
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
  };
}

/** Independent check: own DFS, counts solutions (cap 2) and returns the first. */
function independentSolve(
  clues: number[],
  W: number,
  H: number,
  nb: number[][],
  deadline = Number.POSITIVE_INFINITY,
): { count: number; first: number[] | null; timedOut: boolean } {
  let timedOut = false;
  const N = W * H;
  const sols: number[][] = [];
  const propagate = (st: Int8Array): boolean => {
    let changed = true;
    while (changed) {
      changed = false;
      for (let c = 0; c < N; c += 1) {
        const v = clues[c] ?? -1;
        if (v < 0) continue;
        let b = 0;
        const unk: number[] = [];
        for (const x of nb[c] ?? []) {
          if (st[x] === 1) b += 1;
          else if (st[x] === -1) unk.push(x);
        }
        const need = v - b;
        if (need < 0 || need > unk.length) return false;
        if (unk.length > 0 && (need === 0 || need === unk.length)) {
          for (const x of unk) st[x] = need === 0 ? 0 : 1;
          changed = true;
        }
      }
    }
    return true;
  };
  const dfs = (st: Int8Array): void => {
    if (timedOut || sols.length >= 2) return;
    if (performance.now() > deadline) {
      timedOut = true;
      return;
    }
    if (!propagate(st)) return;
    // Branch on an open cell of the clue with the fewest open cells: far fewer dead ends than the first open cell.
    let i = -1;
    let fewest = 99;
    for (let c = 0; c < N; c += 1) {
      if ((clues[c] ?? -1) < 0) continue;
      const unk = (nb[c] ?? []).filter((x) => st[x] === -1);
      if (unk.length > 0 && unk.length < fewest) {
        fewest = unk.length;
        i = unk[0] as number;
      }
    }
    if (i < 0) i = st.indexOf(-1);
    if (i < 0) {
      sols.push(Array.from(st));
      return;
    }
    for (const v of [1, 0]) {
      const next = st.slice();
      next[i] = v;
      dfs(next);
    }
  };
  dfs(new Int8Array(N).fill(-1));
  return { count: sols.length, first: sols[0] ?? null, timedOut };
}

function gate(level: Level, audit: BoardAudit): string | null {
  const cy = audit.cycles;
  const all = (['A', 'B', 'C'] as const).map((k) => cy[k]);
  if (audit.anyStall) return 'audit stalled';
  switch (level) {
    case 'relaxing':
      return all.every((c) => c.t1 === 0 && c.t2 === 0) ? null : 'relaxing board used overlaps';
    case 'thoughtful':
      return all.every((c) => c.t1 >= 1 && c.t1 <= 3 && c.t2 === 0) ? null : 'cycle Tier 1 outside 1-3 / Tier 2 used';
    case 'challenging':
      return audit.rank === 'Challenging' ? null : `audit rank ${audit.rank}`;
    case 'extreme':
      return audit.rank === 'Extreme' ? null : `audit rank ${audit.rank}`;
    case 'insane':
      return all.every((c) => c.t2 >= 1 && c.t2 <= 2) ? null : 'a cycle outside 1-2 Tier 2';
  }
}

mkdirSync('scripts/audit/out', { recursive: true });
const summary: unknown[] = [];

for (const [W, H] of SIZES) {
  const nb = buildNeighborhoods(W, H);
  const closure = makeClosure(W, H, nb);
  for (const level of LEVELS) {
    const file = `scripts/audit/out/lv-${W}x${H}-${level}.jsonl`;
    writeFileSync(file, '');
    const reasons: Record<string, number> = {};
    const bump = (k: string): void => {
      reasons[k] = (reasons[k] ?? 0) + 1;
    };
    let accepted = 0;
    let bases = 0;
    const t0 = performance.now();
    const levelIdx = ALL_LEVELS.indexOf(level);
    for (let i = 0; accepted < WANT; i += 1) {
      if ((performance.now() - t0) / 1000 > MAX_SECONDS) {
        bump('stopped at time limit');
        break;
      }
      bases += 1;
      const seedText = seedTextFromNumber(BASE + levelIdx * 1_000_000 + i * 13);
      let base;
      try {
        base = makeBoardFromSeedText(seedText, { width: W, height: H, aggressive: true }, nb);
      } catch {
        bump('base maker failed');
        continue;
      }
      const solution = base.filled;
      const [a, b, c, d] = seedWords(seedText);
      const rnd = sfc32(a ^ 0x5bd1e995, b, c, d);
      const plan = planFor(level, rnd);
      const clues = base.clues.slice();
      let hiddenExtra = 0;
      if (level !== 'relaxing') {
        if (level === 'insane') {
          let cur: Closure = { solved: true, t1: 0, t2: 0, simpleOnly: true };
          for (let round = 0; round < 60 && cur.t2 < plan.tgt2; round += 1) {
            const visible = shuffle(clues.map((v, idx) => (v >= 0 ? idx : -1)).filter((idx) => idx >= 0), rnd);
            let best: { idx: number; cl: Closure } | null = null;
            let neutral: { idx: number; cl: Closure } | null = null;
            for (const idx of visible) {
              const old = clues[idx] as number;
              clues[idx] = -1;
              const cl = closure(clues, solution, plan.cap1, plan.cap2);
              clues[idx] = old;
              if (!cl.solved) continue;
              if (cl.t2 > cur.t2 && (!best || cl.t2 > best.cl.t2 || (cl.t2 === best.cl.t2 && cl.t1 < best.cl.t1))) best = { idx, cl };
              else if (cl.t2 === cur.t2 && !neutral) neutral = { idx, cl };
            }
            const pick = best ?? neutral;
            if (!pick) break;
            clues[pick.idx] = -1;
            cur = pick.cl;
            hiddenExtra += 1;
          }
          if (cur.t2 === 0) {
            bump('no Tier 2 reachable');
            continue;
          }
        } else {
          const order = shuffle(clues.map((v, idx) => (v >= 0 ? idx : -1)).filter((idx) => idx >= 0), rnd);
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
        }
      }
      // The audit finishes the board with sound deductions only, which already proves exactly one solution.
      const audit = auditBoard(clues, solution, W, H);
      const why = gate(level, audit);
      if (why) {
        bump(why);
        continue;
      }
      // Belt and braces: a search check under a time limit. Overlap boards can take minutes to search at large sizes.
      const deadline = performance.now() + VERIFY_MS;
      const uniq = countSolutions(clues, W, H, { limit: 2, neighborhoods: nb, deadline });
      if (!uniq.timedOut && uniq.count !== 1) {
        bump('SEARCH FOUND MORE THAN ONE SOLUTION');
        continue;
      }
      const ind = independentSolve(clues, W, H, nb, performance.now() + VERIFY_MS);
      if (!ind.timedOut && !(ind.count === 1 && (ind.first ?? []).every((v, k) => v === (solution[k] === 1 ? 1 : 0)))) {
        bump('INDEPENDENT CHECK FAILED');
        continue;
      }
      const verification = !uniq.timedOut && !ind.timedOut ? 'both searches' : uniq.timedOut && ind.timedOut ? 'logic proof only' : 'one search + logic proof';
      const depth = measureDepth(clues, W, H, nb);
      accepted += 1;
      appendFileSync(
        file,
        `${JSON.stringify({
          level,
          size: `${W}x${H}`,
          seedText,
          variant: plan.variant,
          hiddenExtra,
          verification,
          simpleSolvable: depth.solved,
          oneShare: depth.bandPercent[0],
          ...boardFacts(clues, W, H),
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
    const row = { size: `${W}x${H}`, level, accepted, basesTried: bases, rejected: reasons, seconds: Math.round((performance.now() - t0) / 1000) };
    summary.push(row);
    console.log(JSON.stringify(row));
  }
}
writeFileSync('scripts/audit/out/lv-run.json', JSON.stringify(summary, null, 1));
