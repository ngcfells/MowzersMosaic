/**
 * Human-Mimic auditor: a literal implementation of mosaic-human-mimic-auditing-spec-v2.
 * Three independent cycles on a fresh board, Simple / Tier 1 / Tier 2 action counts, rank.
 * Every forced cell is checked against the known solution, so a logic slip throws.
 */
import { buildNeighborhoods } from '../../src/game/solver';

export type Rank = 'Relaxing' | 'Thoughtful' | 'Challenging' | 'Extreme';
type Order = 'TLBR' | 'BRTL' | 'MID';

export interface CycleResult {
  solved: boolean;
  resolved: number;
  simple: number;
  t1: number;
  t2: number;
  /** Overlaps taken while a Simple action still existed somewhere (cap / priority artifact). */
  avoidableT1: number;
  avoidableT2: number;
  /** Times Phase F was entered. */
  resets: number;
}

export interface BoardAudit {
  cycles: { A: CycleResult; B: CycleResult; C: CycleResult };
  sum: { simple: number; t1: number; t2: number };
  avg: { simple: number; t1: number; t2: number };
  anyStall: boolean;
  rank: Rank;
  /** True for the one combination the spec table does not cover (T1 0.0 with T2 0.3). */
  tableGap: boolean;
}

export interface BoardFacts {
  clueCount: number;
  zeros: number;
  nines: number;
  cornerFours: number;
  edgeSixes: number;
  /** Clues that can act on the empty board: a 0, or a clue equal to its area size. */
  openingMoves: number;
}

const round1 = (value: number): number => Math.round(value * 10) / 10;

export function boardFacts(clues: number[], width: number, height: number): BoardFacts {
  const nb = buildNeighborhoods(width, height);
  const facts: BoardFacts = {
    clueCount: 0,
    zeros: 0,
    nines: 0,
    cornerFours: 0,
    edgeSixes: 0,
    openingMoves: 0,
  };
  for (let i = 0; i < clues.length; i += 1) {
    const v = clues[i] ?? -1;
    if (v < 0) continue;
    facts.clueCount += 1;
    const area = nb[i]?.length ?? 0;
    if (v === 0) facts.zeros += 1;
    if (v === 9) facts.nines += 1;
    if (area === 4 && v === 4) facts.cornerFours += 1;
    if (area === 6 && v === 6) facts.edgeSixes += 1;
    if (v === 0 || v === area) facts.openingMoves += 1;
  }
  return facts;
}

function buildRanks(width: number, height: number): Record<Order, Int32Array> {
  const total = width * height;
  const make = (key: (r: number, c: number) => number[]): Int32Array => {
    const idx = Array.from({ length: total }, (_, i) => i);
    idx.sort((a, b) => {
      const ka = key(Math.floor(a / width), a % width);
      const kb = key(Math.floor(b / width), b % width);
      for (let n = 0; n < ka.length; n += 1) {
        const d = (ka[n] ?? 0) - (kb[n] ?? 0);
        if (d !== 0) return d;
      }
      return 0;
    });
    const rank = new Int32Array(total);
    idx.forEach((cell, position) => {
      rank[cell] = position;
    });
    return rank;
  };
  const mid = (height - 1) / 2;
  return {
    TLBR: make((r, c) => [r, c]),
    BRTL: make((r, c) => [-r, -c]),
    // R8/R9 first on 16 rows (R8 then R9), then R7/R10, and so on; left to right in a row.
    MID: make((r, c) => [Math.abs(r - mid), r, c]),
  };
}

const CYCLE_ORDERS: Record<'A' | 'B' | 'C', Order[]> = {
  A: ['TLBR', 'BRTL'],
  B: ['BRTL', 'TLBR'],
  C: ['TLBR', 'BRTL', 'MID'],
};

// Spec value is 8. The owner reset it to 12 on 2026-12-17; FRONTIER_CAP=8 in the environment gives the spec value back.
const FRONTIER_CAP = Number(process.env.FRONTIER_CAP ?? 12);

export function runCycle(
  clues: number[],
  solution: number[],
  width: number,
  height: number,
  which: 'A' | 'B' | 'C',
  nb = buildNeighborhoods(width, height),
  ranks = buildRanks(width, height),
): CycleResult {
  const total = width * height;
  const state = new Int8Array(total).fill(-1); // -1 open, 0 white, 1 black
  const clueCells: number[] = [];
  for (let i = 0; i < total; i += 1) if ((clues[i] ?? -1) >= 0) clueCells.push(i);
  const orders = CYCLE_ORDERS[which];
  let orderIdx = 0;
  const rank = (): Int32Array => ranks[orders[orderIdx % orders.length] as Order];
  const res: CycleResult = {
    solved: false,
    resolved: 0,
    simple: 0,
    t1: 0,
    t2: 0,
    avoidableT1: 0,
    avoidableT2: 0,
    resets: 0,
  };
  const pending = new Set<number>();

  const open = (c: number): number[] => (nb[c] ?? []).filter((x) => state[x] === -1);
  const blacks = (c: number): number => (nb[c] ?? []).filter((x) => state[x] === 1).length;

  const set = (cells: number[], value: 0 | 1): void => {
    for (const cell of cells) {
      if (state[cell] !== -1) continue;
      if ((solution[cell] === 1 ? 1 : 0) !== value) {
        throw new Error(`Logic slip: cell ${cell} forced ${value}, solution ${solution[cell]}`);
      }
      state[cell] = value;
      res.resolved += 1;
      for (const near of nb[cell] ?? []) if ((clues[near] ?? -1) >= 0) pending.add(near);
    }
  };

  /** A single clue's forced cells, or null. */
  const simpleOf = (c: number): { cells: number[]; value: 0 | 1 } | null => {
    const unk = open(c);
    if (unk.length === 0) return null;
    const need = (clues[c] ?? 0) - blacks(c);
    if (need === 0) return { cells: unk, value: 0 };
    if (need === unk.length) return { cells: unk, value: 1 };
    return null;
  };

  const activeClues = (): number[] => clueCells.filter((c) => open(c).length > 0);
  const byRank = (list: number[]): number[] => {
    const r = rank();
    return list.slice().sort((a, b) => (r[a] ?? 0) - (r[b] ?? 0));
  };
  const frontier = (): number[] =>
    byRank(
      activeClues().filter((c) => (nb[c] ?? []).some((x) => state[x] !== -1)),
    );
  const anySimple = (): boolean => activeClues().some((c) => simpleOf(c) !== null);

  /** Phase B: check clues touching newly resolved cells before looking elsewhere. */
  const ripple = (): void => {
    for (;;) {
      const candidates = byRank([...pending]);
      pending.clear();
      let acted = false;
      for (let i = 0; i < candidates.length; i += 1) {
        const c = candidates[i] as number;
        const s = simpleOf(c);
        if (s) {
          // Clues not yet looked at stay pending for the next round.
          for (let j = i + 1; j < candidates.length; j += 1) pending.add(candidates[j] as number);
          set(s.cells, s.value);
          res.simple += 1;
          acted = true;
          break;
        }
      }
      if (!acted) return;
    }
  };

  const cheb = (a: number, b: number): number =>
    Math.max(
      Math.abs(Math.floor(a / width) - Math.floor(b / width)),
      Math.abs((a % width) - (b % width)),
    );

  const tryOverlap = (fr: number[], dist: 1 | 2): boolean => {
    for (let i = 0; i < fr.length; i += 1) {
      for (let j = i + 1; j < fr.length; j += 1) {
        const a = fr[i] as number;
        const b = fr[j] as number;
        if (cheb(a, b) !== dist) continue;
        const ua = open(a);
        const ub = open(b);
        const sb = new Set(ub);
        const shared = ua.filter((x) => sb.has(x));
        if (shared.length === 0) continue;
        const sa = new Set(ua);
        const exA = ua.filter((x) => !sb.has(x));
        const exB = ub.filter((x) => !sa.has(x));
        if (exA.length + exB.length === 0) continue;
        const diff = (clues[a] ?? 0) - blacks(a) - ((clues[b] ?? 0) - blacks(b));
        if (diff === exA.length) {
          set(exA, 1);
          set(exB, 0);
          return true;
        }
        if (-diff === exB.length) {
          set(exB, 1);
          set(exA, 0);
          return true;
        }
      }
    }
    return false;
  };

  // Phase A: opening anchor sweep, unassisted clues only, in the first direction.
  for (const c of byRank(clueCells)) {
    if ((nb[c] ?? []).some((x) => state[x] !== -1)) continue;
    const s = simpleOf(c);
    if (!s) continue;
    set(s.cells, s.value);
    res.simple += 1;
    ripple();
  }

  while (res.resolved < total) {
    // Phase C: capped frontier scan.
    const fr = frontier();
    let did = false;
    for (const c of fr.slice(0, FRONTIER_CAP)) {
      const s = simpleOf(c);
      if (s) {
        set(s.cells, s.value);
        res.simple += 1;
        did = true;
        break;
      }
    }
    if (did) {
      ripple();
      continue;
    }
    // Phase D and E: overlaps. Note whether a Simple action existed elsewhere.
    const avoidable = anySimple();
    if (tryOverlap(fr, 1)) {
      res.t1 += 1;
      if (avoidable) res.avoidableT1 += 1;
      ripple();
      continue;
    }
    if (tryOverlap(fr, 2)) {
      res.t2 += 1;
      if (avoidable) res.avoidableT2 += 1;
      ripple();
      continue;
    }
    // Phase F: full-board reset, next scan direction.
    res.resets += 1;
    orderIdx += 1;
    for (const c of byRank(activeClues())) {
      const s = simpleOf(c);
      if (s) {
        set(s.cells, s.value);
        res.simple += 1;
        did = true;
        break;
      }
    }
    if (!did) break; // stall
    ripple();
  }
  res.solved = res.resolved === total;
  return res;
}

export function rankFromSums(t1: number, t2: number, anyStall: boolean): { rank: Rank; gap: boolean } {
  // Sums over three cycles: avg 0.3 = 1, 3.3 = 10, 3.7 = 11, 5.3 = 16, 5.7 = 17; T2 0.3 = 1, 1.3 = 4, 1.7 = 5.
  if (anyStall || t1 >= 17 || t2 >= 5) return { rank: 'Extreme', gap: false };
  if (t1 === 0 && t2 === 0) return { rank: 'Relaxing', gap: false };
  if (t1 === 0 && t2 === 1) return { rank: 'Thoughtful', gap: true };
  if (t1 >= 1 && t1 <= 10 && t2 <= 1) return { rank: 'Thoughtful', gap: false };
  return { rank: 'Challenging', gap: false };
}

export function auditBoard(clues: number[], solution: number[], width: number, height: number): BoardAudit {
  const nb = buildNeighborhoods(width, height);
  const ranks = buildRanks(width, height);
  const A = runCycle(clues, solution, width, height, 'A', nb, ranks);
  const B = runCycle(clues, solution, width, height, 'B', nb, ranks);
  const C = runCycle(clues, solution, width, height, 'C', nb, ranks);
  const sum = {
    simple: A.simple + B.simple + C.simple,
    t1: A.t1 + B.t1 + C.t1,
    t2: A.t2 + B.t2 + C.t2,
  };
  const anyStall = !(A.solved && B.solved && C.solved);
  const { rank, gap } = rankFromSums(sum.t1, sum.t2, anyStall);
  return {
    cycles: { A, B, C },
    sum,
    avg: { simple: round1(sum.simple / 3), t1: round1(sum.t1 / 3), t2: round1(sum.t2 / 3) },
    anyStall,
    rank,
    tableGap: gap,
  };
}
