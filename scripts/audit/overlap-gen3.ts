/**
 * PROTOTYPE 3, "Insane Mode" (scripts only, src untouched).
 * A board qualifies only if: unique solution; not Simple-solvable; all 3 audit cycles solve it (no stall);
 * EVERY cycle needs at least MIN_T2 Tier 2 actions. Tier 1 is allowed (up to CAP1 per cycle in the closure).
 *
 * Hiding is steepest ascent on Tier 2: each round tries hiding every visible clue, keeps those where the
 * Simple + Tier 1 + Tier 2 closure still finishes, and takes the one that raises Tier 2 most.
 * Env: MIN_T2 (default 2), CAP1 (default 8), AUDIT_COUNT, AUDIT_BASE, AUDIT_MAX_BASE, AUDIT_MAX_SECONDS.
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
const MIN_T2 = Number(process.env.MIN_T2 ?? 2);
const CAP1 = Number(process.env.CAP1 ?? 8);
const WANT = Number(process.env.AUDIT_COUNT ?? 100);
const BASE = Number(process.env.AUDIT_BASE ?? 110000);
const MAX_BASE = Number(process.env.AUDIT_MAX_BASE ?? 20000);
const MAX_SECONDS = Number(process.env.AUDIT_MAX_SECONDS ?? 900);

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
const file = `scripts/audit/out/insane-${MIN_T2}.jsonl`;
writeFileSync(file, '');
const reasons: Record<string, number> = {};
const bump = (k: string): void => {
  reasons[k] = (reasons[k] ?? 0) + 1;
};
let accepted = 0;
let bases = 0;
const t0 = performance.now();

for (let i = 0; i < MAX_BASE && accepted < WANT; i += 1) {
  if ((performance.now() - t0) / 1000 > MAX_SECONDS) {
    bump('stopped at time limit');
    break;
  }
  bases += 1;
  const seedText = seedTextFromNumber(BASE + i * 13);
  const base = makeBoardFromSeedText(seedText, { width: W, height: H, aggressive: true }, nb);
  const solution = base.filled;
  const [a, b, c, d] = seedWords(seedText);
  const rnd = sfc32(a ^ 0x5bd1e995, b, c, d);
  const target = MIN_T2 + Math.floor(rnd() * 2); // aim a little above the minimum: the audit reads under the closure
  const clues = base.clues.slice();
  let cur: Closure = { solved: true, t1: 0, t2: 0, simpleOnly: true };
  let hiddenExtra = 0;
  for (let round = 0; round < 60 && cur.t2 < target; round += 1) {
    const visible = shuffle(
      clues.map((v, idx) => (v >= 0 ? idx : -1)).filter((idx) => idx >= 0),
      rnd,
    );
    let best: { idx: number; cl: Closure } | null = null;
    let neutral: { idx: number; cl: Closure } | null = null;
    for (const idx of visible) {
      const old = clues[idx] as number;
      clues[idx] = -1;
      const cl = closure(clues, solution, CAP1, target + 2);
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
  const uniq = countSolutions(clues, W, H, { limit: 2, neighborhoods: nb });
  if (uniq.timedOut || uniq.count !== 1) {
    bump('not unique');
    continue;
  }
  const audit = auditBoard(clues, solution, W, H);
  const cy = audit.cycles;
  if (audit.anyStall) {
    bump('audit stalled');
    continue;
  }
  const minT2 = Math.min(cy.A.t2, cy.B.t2, cy.C.t2);
  if (minT2 < MIN_T2) {
    bump(`a cycle had fewer than ${MIN_T2} Tier 2`);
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
      ...facts,
      moves: (audit.sum.simple + audit.sum.t1 + audit.sum.t2) / 3,
      avgSimple: audit.avg.simple,
      avgT1: audit.avg.t1,
      avgT2: audit.avg.t2,
      sumT1: audit.sum.t1,
      sumT2: audit.sum.t2,
      rank: audit.rank,
      cycles: cy,
      clues,
    })}\n`,
  );
}
console.log(
  JSON.stringify({
    minT2: MIN_T2,
    cap1: CAP1,
    accepted,
    basesTried: bases,
    rejected: reasons,
    seconds: Math.round((performance.now() - t0) / 1000),
  }),
);
