/**
 * Hint mode tester (owner, 2026-12-21): a player who only presses Hint and "Show me" until the board is done, using the
 * game's own hint creator (`findNextHint`, default options, so overlaps before any what-if). It plays the benchmark's
 * boards (same start seeds as scripts/audit/benchmark.ts) and grades each against the level ranges of benchmark 3.
 *
 *   node_modules/.bin/rolldown scripts/audit/hint-mode-tester.ts --file test-results/hint-mode-tester.mjs --format esm --platform node
 *   node test-results/hint-mode-tester.mjs 8 13 thoughtful 100 out.csv docs/difficulty-benchmark-3-8x13.csv
 *
 * The last argument is optional: the benchmark's CSV, to check the seeds match and to compare board by board.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { findNextHint } from '../../src/game/hint';
import { generatePremiumBoard, type TafLevel } from '../../src/game/premium';
import { seedTextFromNumber } from '../../src/game/seeds';
import { CELL_CLEAR, CELL_FILLED, GameState } from '../../src/game/state';
import { buildNeighborhoods } from '../../src/game/solver';
import { typicalOverlaps } from '../../src/game/typical';

const W = Number(process.argv[2] ?? 8);
const H = Number(process.argv[3] ?? 13);
const LEVEL = (process.argv[4] ?? 'thoughtful') as TafLevel;
const N = Number(process.argv[5] ?? 100);
const CSV = process.argv[6];
const BENCH = process.argv[7];
/** The benchmark's start seeds (scripts/audit/benchmark.ts). */
const startNumber = (index: number) => Number(process.env.START_BASE ?? 910_000) + index * 7919;

interface BenchRow {
  seed: string;
  comparisons: number;
  needTouching: number;
  needGap: number;
  typTouching: number;
  typGap: number;
}
const bench = new Map<number, BenchRow>();
if (BENCH) {
  const [head, ...lines] = readFileSync(BENCH, 'utf8').trim().split(/\r?\n/);
  const cols = (head ?? '').split(',');
  const at = (name: string) => cols.indexOf(name);
  for (const line of lines) {
    const v = line.split(',');
    if (v[at('level')] !== LEVEL) continue;
    bench.set(Number(v[at('start')]), {
      seed: v[at('seed')] ?? '',
      comparisons: Number(v[at('comparisons')]),
      needTouching: Number(v[at('need_touching')]),
      needGap: Number(v[at('need_gap')]),
      typTouching: Number(v[at('typical_touching')]),
      typGap: Number(v[at('typical_gap')]),
    });
  }
}

/** Benchmark 3's ranges (touching, gap) for boards of Small size and up. */
const RANGES: Array<[string, number, number, number]> = [
  ['relaxing', 0, 0, 0],
  ['thoughtful', 1, 2, 0],
  ['challenging', 3, 4, 0],
  ['extreme', 3, 6, 1],
  ['insane', 3, 10, 2],
];
function levelsFor(touching: number, gap: number): string[] {
  return RANGES.filter(([, lo, hi, g]) => touching >= lo && touching <= hi && gap === g).map(([name]) => name);
}

interface Row {
  start: number;
  seed: string;
  hints: number;
  met: number;
  saturated: number;
  touching: number;
  gap: number;
  trial: number;
  wrong: number;
  done: boolean;
  fits: string;
  typTouching: number;
  typGap: number;
  bench?: BenchRow;
}

const rows: Row[] = [];
let seedMismatch = 0;
for (let index = 0; index < N; index += 1) {
  const start = startNumber(index);
  const board = generatePremiumBoard({ level: LEVEL, width: W, height: H, seed: seedTextFromNumber(start) });
  const game = new GameState(board.puzzle);
  const row: Row = {
    start,
    seed: board.seedText,
    hints: 0,
    met: 0,
    saturated: 0,
    touching: 0,
    gap: 0,
    trial: 0,
    wrong: 0,
    done: false,
    fits: '',
    typTouching: -1,
    typGap: -1,
  };
  let guard = W * H + 50;
  while (!game.isComplete() && guard-- > 0) {
    const hint = findNextHint(game);
    if (!hint) break;
    row.hints += 1;
    if (hint.kind === 'overlap') {
      // The hint text says when the two clues have one square between them (a gap overlap, tier 2).
      if (hint.text.includes('one square between them')) row.gap += 1;
      else row.touching += 1;
    } else if (hint.kind === 'met') row.met += 1;
    else if (hint.kind === 'saturated') row.saturated += 1;
    else if (hint.kind === 'trial') row.trial += 1;
    const filled = hint.filledCells ? new Set(hint.filledCells) : null;
    for (const cell of hint.cells) {
      const wantFilled = filled ? filled.has(cell) : hint.value === 1;
      if ((board.puzzle.solution[cell] === 1) !== wantFilled) row.wrong += 1;
      game.setCell(cell, wantFilled ? CELL_FILLED : CELL_CLEAR);
    }
  }
  row.done = game.isComplete();
  row.fits = row.trial > 0 ? 'needs what-if' : levelsFor(row.touching, row.gap).join('|') || 'none';
  // The level's own measure on the same board: what 3 of 16 ordinary players in 4 finish within.
  const typical = typicalOverlaps(board.puzzle.clues, W, buildNeighborhoods(W, H));
  row.typTouching = typical?.touching ?? -1;
  row.typGap = typical?.gap ?? -1;
  const b = bench.get(start);
  if (b) {
    row.bench = b;
    if (b.seed !== row.seed) seedMismatch += 1;
  }
  rows.push(row);
}

if (CSV) {
  const head =
    'start,seed,hints,met,saturated,touching_overlaps,gap_overlaps,what_if,wrong_squares,solved,fits_level,' +
    'bench_comparisons,typical_touching,typical_gap,cleverest_touching,cleverest_gap';
  const lines = rows.map((r) =>
    [
      r.start,
      r.seed,
      r.hints,
      r.met,
      r.saturated,
      r.touching,
      r.gap,
      r.trial,
      r.wrong,
      r.done,
      r.fits,
      r.bench?.comparisons ?? '',
      r.typTouching,
      r.typGap,
      r.bench?.needTouching ?? '',
      r.bench?.needGap ?? '',
    ].join(','),
  );
  writeFileSync(CSV, [head, ...lines].join('\n') + '\n');
}

const avg = (f: (r: Row) => number) => rows.reduce((s, r) => s + f(r), 0) / rows.length;
const median = (f: (r: Row) => number) => {
  const v = rows.map(f).sort((a, b) => a - b);
  return v[Math.floor(v.length / 2)] ?? 0;
};
const hist = (f: (r: Row) => number) => {
  const h: Record<number, number> = {};
  for (const r of rows) h[f(r)] = (h[f(r)] ?? 0) + 1;
  return h;
};
const count = (p: (r: Row) => boolean) => rows.filter(p).length;

const out = {
  size: `${W}x${H}`,
  level: LEVEL,
  boards: rows.length,
  seedsMatchingBenchmark: bench.size ? rows.length - seedMismatch : null,
  solved: count((r) => r.done),
  wrongSquares: rows.reduce((s, r) => s + r.wrong, 0),
  averages: {
    hints: avg((r) => r.hints),
    met: avg((r) => r.met),
    saturated: avg((r) => r.saturated),
    touching: avg((r) => r.touching),
    gap: avg((r) => r.gap),
    whatIf: avg((r) => r.trial),
  },
  medians: { hints: median((r) => r.hints), touching: median((r) => r.touching) },
  touchingHistogram: hist((r) => r.touching),
  gapHistogram: hist((r) => r.gap),
  whatIfBoards: count((r) => r.trial > 0),
  fitsHistogram: rows.reduce<Record<string, number>>((h, r) => ((h[r.fits] = (h[r.fits] ?? 0) + 1), h), {}),
  inOwnLevel: count((r) => r.fits.split('|').includes(LEVEL)),
  compare: {
    typicalTouchingAvg: avg((r) => r.typTouching),
    typicalTouchingHistogram: hist((r) => r.typTouching),
    typicalGapHistogram: hist((r) => r.typGap),
    typicalMatchesBenchmark: bench.size ? count((r) => r.bench?.typTouching === r.typTouching) : null,
    cleverestTouchingAvg: bench.size ? avg((r) => r.bench?.needTouching ?? 0) : null,
    benchComparisonsAvg: bench.size ? avg((r) => r.bench?.comparisons ?? 0) : null,
    hintsEqualBenchComparisons: bench.size ? count((r) => r.touching + r.gap === r.bench?.comparisons) : null,
    hintMoreThanTypical: count((r) => r.touching > r.typTouching),
    hintEqualTypical: count((r) => r.touching === r.typTouching),
    hintFewerThanTypical: count((r) => r.touching < r.typTouching),
    diffHistogram: hist((r) => r.touching - r.typTouching),
  },
  hardest: [...rows]
    .sort((a, b) => b.touching + b.gap * 2 - (a.touching + a.gap * 2))
    .slice(0, 5)
    .map((r) => ({ seed: r.seed, touching: r.touching, gap: r.gap, typical: r.typTouching })),
};
console.log(JSON.stringify(out, null, 2));
