/**
 * Hint mode tester, random pick (owner, 2026-12-21): the same hint-only player as hint-mode-tester.ts, but when the hint
 * would be an overlap it picks one of the working overlaps at random, as a person who uses the first one they notice
 * would, instead of the first in reading order. Touching pairs still come before gap pairs, as in the real hint. Only
 * this script changes; the game's hint is untouched.
 *
 * Each board is played RUNS times (default 16) with a random stream seeded by the board, so results repeat. For each board
 * it reports the first-pick hint (the game's own), the random runs (typical run = the median, unlucky run = what 3 runs in 4
 * finish within, and the worst), and the ordinary players of benchmark 3.
 *
 *   node_modules/.bin/rolldown scripts/audit/hint-random-tester.ts --file test-results/hint-random-tester.mjs --format esm --platform node
 *   node test-results/hint-random-tester.mjs 8 13 thoughtful 100 out.csv
 */
import { writeFileSync } from 'node:fs';
import { fnv1a } from '../../src/game/hash';
import { findNextHint } from '../../src/game/hint';
import { compareClues, type OverlapStep } from '../../src/game/overlaps';
import { generatePremiumBoard, type TafLevel } from '../../src/game/premium';
import { mulberry32 } from '../../src/game/random';
import { seedTextFromNumber } from '../../src/game/seeds';
import { CLEAR, FILLED, UNKNOWN, buildNeighborhoods } from '../../src/game/solver';
import { CELL_CLEAR, CELL_FILLED, GameState } from '../../src/game/state';
import { typicalOverlaps } from '../../src/game/typical';

const W = Number(process.argv[2] ?? 8);
const H = Number(process.argv[3] ?? 13);
const LEVEL = (process.argv[4] ?? 'thoughtful') as TafLevel;
const N = Number(process.argv[5] ?? 100);
const CSV = process.argv[6];
const RUNS = Number(process.env.RUNS ?? 16);
/** overlap: random overlaps only (first test); design: random one-clue steps too (the proposed hint); most: the overlap that settles most. */
const MODE = process.env.MODE ?? 'overlap';
/** The benchmark's start seeds (scripts/audit/benchmark.ts); START_BASE=5000000 for the fresh set. */
const startNumber = (index: number) => Number(process.env.START_BASE ?? 910_000) + index * 7919;
const hood = buildNeighborhoods(W, H);

/** Benchmark 3's ranges (touching, gap). */
const RANGES: Array<[string, number, number, number]> = [
  ['relaxing', 0, 0, 0],
  ['thoughtful', 1, 2, 0],
  ['challenging', 3, 4, 0],
  ['extreme', 3, 6, 1],
  ['insane', 3, 10, 2],
];
function reads(touching: number, gap: number): string {
  const hit = RANGES.find(([, lo, hi, g]) => touching >= lo && touching <= hi && gap === g);
  if (hit) return hit[0];
  return gap === 0 && touching > 4 ? 'above challenging' : 'other';
}

function chebyshev(a: number, b: number): number {
  return Math.max(Math.abs(Math.floor(a / W) - Math.floor(b / W)), Math.abs((a % W) - (b % W)));
}

/** Every working overlap in the current position: touching pairs if any work, else gap pairs. */
function allOverlaps(clues: readonly number[], state: Int8Array): OverlapStep[] {
  const active: number[] = [];
  for (let index = 0; index < W * H; index += 1) {
    if ((clues[index] ?? -1) < 0) continue;
    if ((hood[index] ?? []).some((x) => state[x] === UNKNOWN)) active.push(index);
  }
  for (const tier of [1, 2] as const) {
    const found: OverlapStep[] = [];
    for (let i = 0; i < active.length; i += 1) {
      for (let j = i + 1; j < active.length; j += 1) {
        const a = active[i] as number;
        const b = active[j] as number;
        if (chebyshev(a, b) !== tier) continue;
        const step = compareClues(clues, hood, state, a, b, tier);
        if (step) found.push(step);
      }
    }
    if (found.length) return found;
  }
  return [];
}

interface Solve {
  touching: number;
  gap: number;
  trial: number;
  wrong: number;
  done: boolean;
  /** Working overlaps on offer each time one was needed. */
  choices: number[];
}

/** One hint-only solve. With `random`, an overlap hint is replaced by a random working overlap. */
function solve(board: ReturnType<typeof generatePremiumBoard>, random: (() => number) | null): Solve {
  const { puzzle } = board;
  const game = new GameState(puzzle);
  const out: Solve = { touching: 0, gap: 0, trial: 0, wrong: 0, done: false, choices: [] };
  const set = (cell: number, filled: boolean) => {
    if ((puzzle.solution[cell] === 1) !== filled) out.wrong += 1;
    game.setCell(cell, filled ? CELL_FILLED : CELL_CLEAR);
  };
  let guard = W * H + 50;
  while (!game.isComplete() && guard-- > 0) {
    if (random && MODE !== 'overlap') {
      // The design: a random one-clue step when any exists (a clue already met clears the rest; a clue that needs every
      // square left fills them).
      const direct: Array<{ cells: number[]; filled: boolean }> = [];
      for (let clue = 0; clue < W * H; clue += 1) {
        const wanted = puzzle.clues[clue] ?? -1;
        if (wanted < 0) continue;
        const area = hood[clue] ?? [];
        const open = area.filter((x) => game.cellAt(x) !== CELL_FILLED && game.cellAt(x) !== CELL_CLEAR);
        if (!open.length) continue;
        const need = wanted - area.filter((x) => game.cellAt(x) === CELL_FILLED).length;
        if (need === 0) direct.push({ cells: open, filled: false });
        else if (need === open.length) direct.push({ cells: open, filled: true });
      }
      const pick = direct[Math.floor(random() * direct.length)];
      if (pick) {
        for (const cell of pick.cells) set(cell, pick.filled);
        continue;
      }
    }
    const hint = findNextHint(game);
    if (!hint) break;
    if (hint.kind === 'overlap' && random) {
      const state = new Int8Array(W * H).fill(UNKNOWN);
      for (let index = 0; index < W * H; index += 1) {
        const cell = game.cellAt(index);
        if (cell === CELL_FILLED) state[index] = FILLED;
        else if (cell === CELL_CLEAR) state[index] = CLEAR;
      }
      const steps = allOverlaps(puzzle.clues, state);
      out.choices.push(steps.length);
      let step = steps[Math.floor(random() * steps.length)];
      if (MODE === 'most') {
        // For comparison only: the overlap that settles the most squares, ties broken at random.
        const most = Math.max(...steps.map((s) => s.filled.length + s.clear.length));
        const best = steps.filter((s) => s.filled.length + s.clear.length === most);
        step = best[Math.floor(random() * best.length)];
      }
      if (!step) break;
      if (step.tier === 2) out.gap += 1;
      else out.touching += 1;
      for (const cell of step.filled) set(cell, true);
      for (const cell of step.clear) set(cell, false);
      continue;
    }
    if (hint.kind === 'overlap') {
      if (hint.text.includes('one square between them')) out.gap += 1;
      else out.touching += 1;
    } else if (hint.kind === 'trial') out.trial += 1;
    const filled = hint.filledCells ? new Set(hint.filledCells) : null;
    for (const cell of hint.cells) set(cell, filled ? filled.has(cell) : hint.value === 1);
  }
  out.done = game.isComplete();
  return out;
}

/** The value `share` of the sorted list finish within. */
function within(values: number[], share: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(share * sorted.length) - 1)] ?? 0;
}

interface Row {
  seed: string;
  first: number;
  median: number;
  unlucky: number;
  worst: number;
  best: number;
  runsInRange: number;
  gapRuns: number;
  typical: number;
  choices: number;
  runs: number[];
}

const rows: Row[] = [];
let wrong = 0;
let unsolved = 0;
let trials = 0;
for (let index = 0; index < N; index += 1) {
  const board = generatePremiumBoard({ level: LEVEL, width: W, height: H, seed: seedTextFromNumber(startNumber(index)) });
  const first = solve(board, null);
  const random = mulberry32(fnv1a(`hint-random:${board.seedText}`));
  const runs: Solve[] = [];
  for (let run = 0; run < RUNS; run += 1) runs.push(solve(board, random));
  for (const r of [first, ...runs]) {
    wrong += r.wrong;
    if (!r.done) unsolved += 1;
    trials += r.trial;
  }
  const touching = runs.map((r) => r.touching);
  const allChoices = runs.flatMap((r) => r.choices);
  const typical = typicalOverlaps(board.puzzle.clues, W, hood);
  rows.push({
    seed: board.seedText,
    first: first.touching,
    median: within(touching, 0.5),
    unlucky: within(touching, 0.75),
    worst: Math.max(...touching),
    best: Math.min(...touching),
    runsInRange: runs.filter((r) => reads(r.touching, r.gap) === LEVEL).length,
    gapRuns: runs.filter((r) => r.gap > 0).length,
    typical: typical?.touching ?? -1,
    choices: allChoices.length ? allChoices.reduce((s, x) => s + x, 0) / allChoices.length : 0,
    runs: touching,
  });
}

if (CSV) {
  const head = 'seed,first_pick,random_median,random_3_in_4,random_worst,random_best,runs_in_level,runs_with_gap,ordinary_players,choices_on_offer,runs';
  const lines = rows.map((r) =>
    [r.seed, r.first, r.median, r.unlucky, r.worst, r.best, r.runsInRange, r.gapRuns, r.typical, r.choices.toFixed(1), r.runs.join(' ')].join(','),
  );
  writeFileSync(CSV, [head, ...lines].join('\n') + '\n');
}

const avg = (f: (r: Row) => number) => rows.reduce((s, r) => s + f(r), 0) / rows.length;
const readsHist = (f: (r: Row) => number) =>
  rows.reduce<Record<string, number>>((h, r) => {
    const k = reads(f(r), 0);
    h[k] = (h[k] ?? 0) + 1;
    return h;
  }, {});
const allRuns = rows.flatMap((r) => r.runs);
const runReads = allRuns.reduce<Record<string, number>>((h, t) => {
  const k = reads(t, 0);
  h[k] = (h[k] ?? 0) + 1;
  return h;
}, {});
const runHist = allRuns.reduce<Record<number, number>>((h, t) => ((h[t] = (h[t] ?? 0) + 1), h), {});

console.log(
  JSON.stringify(
    {
      size: `${W}x${H}`,
      level: LEVEL,
      boards: rows.length,
      runsPerBoard: RUNS,
      wrongSquares: wrong,
      unsolvedSolves: unsolved,
      whatIfHints: trials,
      runsWithGap: rows.reduce((s, r) => s + r.gapRuns, 0),
      averages: {
        firstPick: avg((r) => r.first),
        randomAllRuns: allRuns.reduce((s, x) => s + x, 0) / allRuns.length,
        randomMedian: avg((r) => r.median),
        random3in4: avg((r) => r.unlucky),
        randomWorst: avg((r) => r.worst),
        ordinaryPlayers: avg((r) => r.typical),
        overlapsOnOffer: avg((r) => r.choices),
      },
      allRunsRead: runReads,
      allRunsTouchingHistogram: runHist,
      boardsRead: {
        firstPick: readsHist((r) => r.first),
        randomMedian: readsHist((r) => r.median),
        random3in4: readsHist((r) => r.unlucky),
        randomWorst: readsHist((r) => r.worst),
      },
      boardsWithEveryRunInLevel: rows.filter((r) => r.runsInRange === RUNS).length,
      worstBoards: [...rows]
        .sort((a, b) => b.unlucky - a.unlucky || b.worst - a.worst)
        .slice(0, 5)
        .map((r) => ({ seed: r.seed, first: r.first, median: r.median, unlucky: r.unlucky, worst: r.worst, typical: r.typical })),
      firstPickHardBoards: rows
        .filter((r) => r.first >= 5)
        .map((r) => ({ seed: r.seed, first: r.first, median: r.median, unlucky: r.unlucky, worst: r.worst, typical: r.typical })),
    },
    null,
    2,
  ),
);
