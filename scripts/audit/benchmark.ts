/**
 * The difficulty benchmark: 100 boards of every level at one size, from fixed start seeds. See
 * docs/difficulty-benchmark-4.md (and -3, -2, -1) for the results and what each number means.
 *
 *   node_modules/.bin/rolldown scripts/audit/benchmark.ts --file test-results/benchmark.mjs --format esm --platform node
 *   node test-results/benchmark.mjs 6 10 100 test-results/benchmark.csv
 *
 * Run it with nothing else busy: it also times the maker. Same code, same seeds, same boards every time.
 */
import { writeFileSync } from 'node:fs';
import { auditBoard, compareClues } from '../../src/game/overlaps';
import { TAF_LEVELS, generatePremiumBoard } from '../../src/game/premium';
import { seedTextFromNumber } from '../../src/game/seeds';
import { CLEAR, FILLED, UNKNOWN, buildNeighborhoods, countSolutions } from '../../src/game/solver';
import { requiredOverlaps } from './required';
import { typicalOverlaps } from '../../src/game/typical';
import { carefulOverlaps } from '../../src/game/careful';

const W = Number(process.argv[2] ?? 6);
const H = Number(process.argv[3] ?? 10);
const N = Number(process.argv[4] ?? 100);
const CSV = process.argv[5];
const cells = W * H;
const hood = buildNeighborhoods(W, H);
/** The tests rebuild boards from these too (tests/difficulty-benchmark.test.ts). */
const startNumber = (index: number) => 910_000 + index * 7919;

/**
 * Plays a board and adds up the looks a player needs. With A clues still open and k of them giving a move, finding
 * one takes (A + 1) / (k + 1) looks on average. With none, all A were looked at for nothing, and pairs of clues are
 * looked at the same way: touching pairs first, then pairs one square apart. It knows nothing of the level rules.
 */
function play(clues: readonly number[]) {
  const state = new Int8Array(cells).fill(UNKNOWN);
  let looks = 0;
  let pairLooks = 0;
  let overlaps = 0;
  let opening = -1;
  const mark = (squares: readonly number[], value: number): void => {
    for (const square of squares) state[square] = value;
  };
  for (;;) {
    const active: number[] = [];
    const moves: Array<{ open: number[]; value: number }> = [];
    for (let clue = 0; clue < cells; clue += 1) {
      const wanted = clues[clue] ?? -1;
      if (wanted < 0) continue;
      const area = hood[clue] ?? [];
      const open = area.filter((square) => state[square] === UNKNOWN);
      if (open.length === 0) continue;
      active.push(clue);
      const need = wanted - area.filter((square) => state[square] === FILLED).length;
      if (need === 0) moves.push({ open, value: CLEAR });
      else if (need === open.length) moves.push({ open, value: FILLED });
    }
    if (opening < 0) opening = moves.length;
    if (active.length === 0) break;
    const move = moves[0];
    if (move) {
      looks += (active.length + 1) / (moves.length + 1);
      mark(move.open, move.value);
      continue;
    }
    looks += active.length;
    let step: ReturnType<typeof compareClues> = null;
    for (const tier of [1, 2] as const) {
      let pairs = 0;
      let hits = 0;
      active.forEach((a, index) => {
        for (const b of active.slice(index + 1)) {
          const apart = Math.max(Math.abs(Math.floor(a / W) - Math.floor(b / W)), Math.abs((a % W) - (b % W)));
          if (apart !== tier) continue;
          pairs += 1;
          const found = compareClues(clues, hood, state, a, b, tier);
          if (!found) continue;
          hits += 1;
          step ??= found;
        }
      });
      pairLooks += hits > 0 ? (pairs + 1) / (hits + 1) : pairs;
      if (hits > 0) break;
    }
    const found = step as ReturnType<typeof compareClues>;
    if (!found) break;
    overlaps += 1;
    mark(found.filled, FILLED);
    mark(found.clear, CLEAR);
  }
  return { effort: looks + pairLooks, effort3: looks + 3 * pairLooks, overlaps, opening, finished: !state.includes(UNKNOWN) };
}

const groups = TAF_LEVELS.map((level) => ({
  level,
  rows: Array.from({ length: N }, (_, index) => {
    const startedAt = performance.now();
    const board = generatePremiumBoard({ level, width: W, height: H, seed: seedTextFromNumber(startNumber(index)) });
    const ms = performance.now() - startedAt;
    const { clues, solution } = board.puzzle;
    const audit = auditBoard(clues, solution, W, H, hood);
    const { A, B, C } = audit.cycles;
    const required = requiredOverlaps(clues, solution, W, hood);
    if (!required) throw new Error(`The search for the fewest overlaps was too big: ${board.seedText}`);
    const typical = typicalOverlaps(clues, W, hood);
    if (!typical) throw new Error(`Ordinary players could not finish: ${board.seedText}`);
    const careful = carefulOverlaps(clues, W, hood) as NonNullable<ReturnType<typeof carefulOverlaps>>;
    return {
      needTouching: required.touching,
      needGap: required.gap,
      needAny: required.any,
      typTouching: typical.touching,
      typGap: typical.gap,
      ceilTouching: careful.ceiling.touching,
      ceilGap: careful.ceiling.gap,
      floorTouching: careful.floor.touching,
      floorGap: careful.floor.gap,
      ...play(clues),
      start: startNumber(index),
      seed: board.seedText,
      fits: board.fits,
      // Too slow at Large and up (benchmark 2 skipped it too): a board that overlaps finish has only one answer.
      unique: cells > 104 ? true : countSolutions(clues, W, H, { limit: 2, neighborhoods: hood }).count === 1,
      clues: board.clueCount,
      fill: (100 * solution.filter((value) => value === 1).length) / cells,
      easy: board.report.bandPercent[0],
      t1: (A.t1 + B.t1 + C.t1) / 3,
      t2: (A.t2 + B.t2 + C.t2) / 3,
      tries: board.attempts,
      ms,
      board: clues.map((clue) => (clue < 0 ? '.' : clue)).join(''),
    };
  }),
}));

type Row = (typeof groups)[number]['rows'][number];
type NumberKey = { [K in keyof Row]: Row[K] extends number ? K : never }[keyof Row];
const mean = (rows: Row[], key: NumberKey) => rows.reduce((sum, row) => sum + row[key], 0) / rows.length;
const at = (rows: Row[], key: NumberKey, part: number) =>
  rows.map((row) => row[key]).sort((a, b) => a - b)[Math.min(rows.length - 1, Math.floor(part * rows.length))] ?? 0;
/** How often a random board of `high` takes more effort than one of `low`, in percent. 50 is no difference. */
const harder = (low: Row[], high: Row[], key: 'effort' | 'effort3') => {
  let wins = 0;
  for (const a of low) for (const b of high) wins += b[key] > a[key] ? 1 : b[key] === a[key] ? 0.5 : 0;
  return ((100 * wins) / (low.length * high.length)).toFixed(0);
};

console.log(`${W} x ${H}, ${N} boards a level\n`);
console.log('| Level | Fit its level | One answer | Solved by logic | Different |\n|---|---|---|---|---|');
for (const { level, rows } of groups) {
  const count = (test: (row: Row) => boolean) => rows.filter(test).length;
  console.log(`| ${level} | ${count((r) => r.fits)} | ${count((r) => r.unique)} | ${count((r) => r.finished)} | ${new Set(rows.map((r) => r.board)).size} |`);
}
console.log('\n| Level | Clues | Filled % | Easy starts % | Starting moves | Comparisons | Tier 1 | Tier 2 |\n|---|---|---|---|---|---|---|---|');
for (const { level, rows } of groups)
  console.log(`| ${level} | ${mean(rows, 'clues').toFixed(1)} | ${mean(rows, 'fill').toFixed(1)} | ${mean(rows, 'easy').toFixed(1)} | ${mean(rows, 'opening').toFixed(1)} | ${mean(rows, 'overlaps').toFixed(1)} | ${mean(rows, 't1').toFixed(2)} | ${mean(rows, 't2').toFixed(2)} |`);
const spread = (rows: Row[], key: NumberKey) => `${at(rows, key, 0)} to ${at(rows, key, 1)}`;
console.log('\n| Level | Touching needed | Range | Gap needed | Range | Boards that need a gap | Fewest of any kind | Range |\n|---|---|---|---|---|---|---|---|');
for (const { level, rows } of groups)
  console.log(`| ${level} | ${mean(rows, 'needTouching').toFixed(2)} | ${spread(rows, 'needTouching')} | ${mean(rows, 'needGap').toFixed(2)} | ${spread(rows, 'needGap')} | ${rows.filter((r) => r.needGap > 0).length} | ${mean(rows, 'needAny').toFixed(2)} | ${spread(rows, 'needAny')} |`);
console.log('\n| Level | Touching, 3 players in 4 | Range | Gap, 3 players in 4 | Range |\n|---|---|---|---|---|');
for (const { level, rows } of groups)
  console.log(`| ${level} | ${mean(rows, 'typTouching').toFixed(2)} | ${spread(rows, 'typTouching')} | ${mean(rows, 'typGap').toFixed(2)} | ${spread(rows, 'typGap')} |`);
console.log('\n| Level | Touching, 15 players in 16 | Range | Gap, 15 in 16 | Range | Touching, half the players | Range | Gap, half | Range |\n|---|---|---|---|---|---|---|---|---|');
for (const { level, rows } of groups)
  console.log(`| ${level} | ${mean(rows, 'ceilTouching').toFixed(2)} | ${spread(rows, 'ceilTouching')} | ${mean(rows, 'ceilGap').toFixed(2)} | ${spread(rows, 'ceilGap')} | ${mean(rows, 'floorTouching').toFixed(2)} | ${spread(rows, 'floorTouching')} | ${mean(rows, 'floorGap').toFixed(2)} | ${spread(rows, 'floorGap')} |`);
for (const [name, key] of [['touching', 'needTouching'], ['gap', 'needGap'], ['of any kind', 'needAny'], ['touching, 3 players in 4', 'typTouching'], ['gap, 3 players in 4', 'typGap'], ['touching, 15 players in 16', 'ceilTouching'], ['touching, half the players', 'floorTouching']] as const) {
  const most = Math.max(...groups.flatMap(({ rows }) => rows.map((row) => row[key])));
  const counts = Array.from({ length: most + 1 }, (_, count) => count);
  console.log(`\n| Boards by overlaps needed, ${name} | ${counts.join(' | ')} |\n|---|${counts.map(() => '---|').join('')}`);
  for (const { level, rows } of groups) console.log(`| ${level} | ${counts.map((count) => rows.filter((row) => row[key] === count).length).join(' | ')} |`);
}
console.log('\n| Level | Effort | Easiest tenth | Middle | Hardest tenth | Effort, comparisons x3 | Seeds tried | Time ms | Slowest ms |\n|---|---|---|---|---|---|---|---|---|');
for (const { level, rows } of groups)
  console.log(`| ${level} | ${mean(rows, 'effort').toFixed(0)} | ${at(rows, 'effort', 0.1).toFixed(0)} | ${at(rows, 'effort', 0.5).toFixed(0)} | ${at(rows, 'effort', 0.9).toFixed(0)} | ${mean(rows, 'effort3').toFixed(0)} | ${mean(rows, 'tries').toFixed(1)} | ${mean(rows, 'ms').toFixed(0)} | ${at(rows, 'ms', 1).toFixed(0)} |`);
console.log('\n| Step | Harder | Harder, comparisons x3 |\n|---|---|---|');
groups.forEach((high, index) => {
  const low = groups[index - 1];
  if (low) console.log(`| ${low.level} to ${high.level} | ${harder(low.rows, high.rows, 'effort')}% | ${harder(low.rows, high.rows, 'effort3')}% |`);
});

if (CSV) {
  const head = 'level,start,seed,clues,easy_percent,tier1,tier2,comparisons,effort,effort_x3,need_touching,need_gap,need_any,typical_touching,typical_gap,ceiling_touching,ceiling_gap,floor_touching,floor_gap,board';
  const lines = groups.flatMap(({ level, rows }) =>
    rows.map((r) => [level, r.start, r.seed, r.clues, r.easy, r.t1.toFixed(2), r.t2.toFixed(2), r.overlaps, r.effort.toFixed(1), r.effort3.toFixed(1), r.needTouching, r.needGap, r.needAny, r.typTouching, r.typGap, r.ceilTouching, r.ceilGap, r.floorTouching, r.floorGap, r.board].join(',')),
  );
  writeFileSync(CSV, `${[head, ...lines].join('\n')}\n`);
}
