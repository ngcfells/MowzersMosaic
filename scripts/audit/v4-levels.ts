/**
 * Version 4 test (owner, 2026-12-21; approach B in docs/hint-mode-tester-thoughtful.md): make Thoughtful boards the way
 * benchmark 3 does (makeTypicalBoard, recipe `ease`), but a board passes only when SHARE of the 16 ordinary players finish
 * within the range (default 15 of 16 instead of 12 of 16). Nothing in src changes: the maker is copied here with the share
 * as a setting.
 *
 * Each board is then measured like the random-hint test: the game's first-pick hint, 16 runs of the proposed random hint
 * (random one-clue steps, random overlaps, touching first), and the ordinary players at 3 in 4 and at SHARE. The benchmark 3
 * board from the same start seed is made and timed too, for comparison.
 *
 *   node_modules/.bin/rolldown scripts/audit/v4-levels.ts --file test-results/v4-levels.mjs --format esm --platform node
 *   LEVEL=insane SHARE=0.9375 node test-results/v4-levels.mjs 10 16 100 out.csv
 */
import { writeFileSync } from 'node:fs';
import { fnv1a } from '../../src/game/hash';
import { findNextHint } from '../../src/game/hint';
import { makeBoardFromSeedText, seedFromText, seedWords } from '../../src/game/mosaic-maker';
import { compareClues, type OverlapStep } from '../../src/game/overlaps';
import { generatePremiumBoard } from '../../src/game/premium';
import { mulberry32, sfc32, shuffle } from '../../src/game/random';
import { nextSeedText, seedTextFromNumber } from '../../src/game/seeds';
import { CLEAR, FILLED, UNKNOWN, buildNeighborhoods, type Neighborhoods } from '../../src/game/solver';
import { CELL_CLEAR, CELL_FILLED, GameState } from '../../src/game/state';
import { playOnce, typicalOverlaps, type TypicalOverlaps } from '../../src/game/typical';
import { presetIdForSize, type Puzzle } from '../../src/game/types';

const W = Number(process.argv[2] ?? 10);
const H = Number(process.argv[3] ?? 16);
const N = Number(process.argv[4] ?? 100);
const CSV = process.argv[5];
const SHARE = Number(process.env.SHARE ?? 15 / 16);
const RUNS = 16;
const PLAYERS = 16;
/** LEVEL=thoughtful|challenging|extreme|insane; benchmark 3's ranges (TYPICAL_RANGES in src/game/overlaps.ts). */
const LEVEL = (process.env.LEVEL ?? 'thoughtful') as 'thoughtful' | 'challenging' | 'extreme' | 'insane';
const RANGE = { thoughtful: [1, 2, 0], challenging: [3, 4, 0], extreme: [3, 6, 1], insane: [3, 10, 2] }[LEVEL];
const LOW = RANGE[0] as number;
const HIGH = RANGE[1] as number;
const GAP = RANGE[2] as number;
const MAX_ATTEMPTS = Number(process.env.MAX_ATTEMPTS ?? 5000);
/** FLOOR=0.5: at least half the players must need the level's lowest count (touching and gap). 0 = no floor. */
const FLOOR = Number(process.env.FLOOR ?? 0);
/** What the lower players (the FLOOR share) finish within, from the last call of typicalShare. */
let lastLow: TypicalOverlaps = { touching: 0, gap: 0 };
const startNumber = (index: number) => Number(process.env.START_BASE ?? 910_000) + index * 7919;
const hood = buildNeighborhoods(W, H);

/* ---------- ordinary players with the share as a setting (as typicalOverlaps in src/game/typical.ts) ---------- */

interface Pair {
  a: number;
  b: number;
  gap: boolean;
}
function cluePairs(clues: readonly number[]): Pair[] {
  const shown: number[] = [];
  for (let index = 0; index < clues.length; index += 1) if ((clues[index] ?? -1) >= 0) shown.push(index);
  const pairs: Pair[] = [];
  for (let i = 0; i < shown.length; i += 1) {
    for (let j = i + 1; j < shown.length; j += 1) {
      const a = shown[i] as number;
      const b = shown[j] as number;
      const apart = Math.max(Math.abs(Math.floor(a / W) - Math.floor(b / W)), Math.abs((a % W) - (b % W)));
      if (apart === 1 || apart === 2) pairs.push({ a, b, gap: apart === 2 });
    }
  }
  return pairs;
}
function within(counts: number[], share: number): number {
  const sorted = counts.slice().sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(share * sorted.length) - 1)] ?? 0;
}
function typicalShare(
  clues: readonly number[],
  neighborhoods: Neighborhoods,
  share: number,
  most: TypicalOverlaps = { touching: Infinity, gap: Infinity },
): TypicalOverlaps | null {
  const pairs = cluePairs(clues);
  const random = mulberry32(fnv1a(clues.map((clue) => (clue < 0 ? '.' : String(clue))).join('')));
  const touching: number[] = [];
  const gap: number[] = [];
  const allowedOver = PLAYERS - Math.ceil(share * PLAYERS);
  let over = 0;
  for (let player = 0; player < PLAYERS; player += 1) {
    const result = playOnce(clues, neighborhoods, pairs as never, random);
    if (!result) return null;
    touching.push(result.touching);
    gap.push(result.gap);
    if (result.touching > most.touching || result.gap > most.gap) {
      over += 1;
      if (over > allowedOver) return null;
    }
  }
  lastLow = { touching: within(touching, FLOOR || 0.5), gap: within(gap, FLOOR || 0.5) };
  return { touching: within(touching, share), gap: within(gap, share) };
}

/* ---------- the maker (as makeTypicalBoard in src/game/overlaps.ts, with the share as a setting) ---------- */

function makeV4(seedText: string): { clues: number[]; filled: number[] } | null {
  const base = makeBoardFromSeedText(seedText, { width: W, height: H, aggressive: true }, hood);
  const [a, b, c, d] = seedWords(seedText);
  const random = sfc32(a ^ 0x7c3e9d15, b, c, d);
  const clues = base.clues.slice();
  let typical: TypicalOverlaps = { touching: 0, gap: 0 };
  let low: TypicalOverlaps = { touching: 0, gap: 0 };
  const hide = (index: number, wanted: (now: TypicalOverlaps) => boolean): void => {
    const old = clues[index] as number;
    clues[index] = -1;
    const now = typicalShare(clues, hood, SHARE, { touching: HIGH, gap: GAP });
    if (now && wanted(now)) {
      typical = now;
      low = lastLow;
    }
    else clues[index] = old;
  };
  const order = shuffle(clues.flatMap((clue, at) => (clue >= 0 ? [at] : [])), random);
  // The gap overlaps come first, as in the game's maker.
  for (const index of order) {
    if (typical.gap === GAP) break;
    hide(index, (now) => now.gap > typical.gap);
  }
  for (const index of order) {
    // With a floor, keep hiding while the ceiling holds, so most players get the chance to reach the floor.
    if (!FLOOR && typical.gap === GAP && typical.touching === HIGH) break;
    if ((clues[index] as number) >= 0) hide(index, (now) => now.gap === GAP || GAP === 0);
  }
  if (typical.gap !== GAP || typical.touching < LOW) return null;
  if (FLOOR && (low.touching < LOW || low.gap < GAP)) return null;
  return { clues, filled: base.filled };
}

/* ---------- the hint players (as hint-random-tester.ts, MODE=design) ---------- */

function chebyshev(a: number, b: number): number {
  return Math.max(Math.abs(Math.floor(a / W) - Math.floor(b / W)), Math.abs((a % W) - (b % W)));
}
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
  bad: number;
}
function solve(puzzle: Puzzle, random: (() => number) | null): Solve {
  const game = new GameState(puzzle);
  const out: Solve = { touching: 0, gap: 0, bad: 0 };
  const set = (cell: number, filled: boolean) => {
    if ((puzzle.solution[cell] === 1) !== filled) out.bad += 1;
    game.setCell(cell, filled ? CELL_FILLED : CELL_CLEAR);
  };
  let guard = W * H + 50;
  while (!game.isComplete() && guard-- > 0) {
    if (random) {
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
      const state = new Int8Array(W * H).fill(UNKNOWN);
      for (let index = 0; index < W * H; index += 1) {
        const cell = game.cellAt(index);
        if (cell === CELL_FILLED) state[index] = FILLED;
        else if (cell === CELL_CLEAR) state[index] = CLEAR;
      }
      const steps = allOverlaps(puzzle.clues, state);
      const step = steps[Math.floor(random() * steps.length)];
      if (!step) {
        out.bad += 1000;
        break;
      }
      if (step.tier === 2) out.gap += 1;
      else out.touching += 1;
      for (const cell of step.filled) set(cell, true);
      for (const cell of step.clear) set(cell, false);
      continue;
    }
    const hint = findNextHint(game);
    if (!hint) break;
    if (hint.kind === 'overlap') {
      if (hint.text.includes('one square between them')) out.gap += 1;
      else out.touching += 1;
    } else if (hint.kind === 'trial') out.bad += 1000;
    const filled = hint.filledCells ? new Set(hint.filledCells) : null;
    for (const cell of hint.cells) set(cell, filled ? filled.has(cell) : hint.value === 1);
  }
  if (!game.isComplete()) out.bad += 1000;
  return out;
}

/* ---------- run ---------- */

interface Measured {
  clues: number;
  typ34: TypicalOverlaps | null;
  typShare: TypicalOverlaps | null;
  first: Solve;
  runs: Solve[];
}
interface Row {
  start: number;
  seed: string;
  attempts: number;
  ms: number;
  v3ms: number;
  v4: Measured;
  v3: Measured;
}

function measure(puzzle: Puzzle, seed: string): Measured {
  const first = solve(puzzle, null);
  const random = mulberry32(fnv1a(`hint-random:${seed}`));
  const runs: Solve[] = [];
  for (let run = 0; run < RUNS; run += 1) runs.push(solve(puzzle, random));
  for (const r of [first, ...runs]) problems += r.bad;
  return {
    clues: puzzle.clues.filter((c) => c >= 0).length,
    typ34: typicalOverlaps(puzzle.clues, W, hood),
    typShare: typicalShare(puzzle.clues, hood, SHARE),
    first,
    runs,
  };
}

const rows: Row[] = [];
let failures = 0;
let problems = 0;
let sameAsV3 = 0;
for (let index = 0; index < N; index += 1) {
  const start = startNumber(index);
  const t3 = performance.now();
  const v3 = generatePremiumBoard({ level: LEVEL, width: W, height: H, seed: seedTextFromNumber(start), timeBudgetMs: 600_000 });
  const v3ms = performance.now() - t3;
  const t0 = performance.now();
  let seed = seedTextFromNumber(start);
  let made: { clues: number[]; filled: number[] } | null = null;
  let attempts = 0;
  for (attempts = 1; attempts <= MAX_ATTEMPTS; attempts += 1) {
    try {
      made = makeV4(seed);
    } catch {
      made = null;
    }
    if (made) break;
    seed = nextSeedText(seed);
  }
  const ms = performance.now() - t0;
  if (!made) {
    failures += 1;
    continue;
  }
  const puzzle: Puzzle = {
    width: W,
    height: H,
    clues: made.clues,
    solution: made.filled,
    seed: seedFromText(seed),
    difficulty: presetIdForSize(W, H),
    clueRatio: made.clues.filter((c) => c >= 0).length / (W * H),
    generatedAt: 0,
  };
  if (made.clues.join(',') === v3.puzzle.clues.join(',')) sameAsV3 += 1;
  rows.push({
    start,
    seed,
    attempts,
    ms,
    v3ms,
    v4: measure(puzzle, seed),
    v3: measure(v3.puzzle, v3.seed),
  });
}

const runText = (runs: Solve[]) => runs.map((r) => (r.gap ? `${r.touching}+${r.gap}g` : String(r.touching))).join(' ');
if (CSV) {
  const head =
    'start,seed,attempts,ms,v3_ms,clues,v3_clues,players_3_in_4,players_share,v3_players_3_in_4,v3_players_share,' +
    'first_pick,v3_first_pick,runs,v3_runs';
  const t = (o: TypicalOverlaps | null) => (o ? `${o.touching}+${o.gap}g` : 'none');
  writeFileSync(
    CSV,
    [
      head,
      ...rows.map((r) =>
        [
          r.start,
          r.seed,
          r.attempts,
          r.ms.toFixed(1),
          r.v3ms.toFixed(1),
          r.v4.clues,
          r.v3.clues,
          t(r.v4.typ34),
          t(r.v4.typShare),
          t(r.v3.typ34),
          t(r.v3.typShare),
          `${r.v4.first.touching}+${r.v4.first.gap}g`,
          `${r.v3.first.touching}+${r.v3.first.gap}g`,
          runText(r.v4.runs),
          runText(r.v3.runs),
        ].join(','),
      ),
    ].join('\n') + '\n',
  );
}

const avg = (f: (r: Row) => number) => rows.reduce((s, r) => s + f(r), 0) / rows.length;
/** Harder than the level: more touching overlaps than the range, or more gap overlaps. */
const harder = (s: Solve) => s.touching > HIGH || s.gap > GAP;
const easier = (s: Solve) => !harder(s) && (s.touching < LOW || s.gap < GAP);
const inLevel = (s: Solve) => !harder(s) && !easier(s);
function sideStats(pick: (r: Row) => Measured) {
  const runs = rows.flatMap((r) => pick(r).runs);
  const sorted = (f: (s: Solve) => number, m: Measured) => m.runs.map(f).sort((a, b) => a - b);
  // The unlucky run of a board: what 3 runs in 4 finish within (touching and gap apart).
  const unlucky = (m: Measured): Solve => ({
    touching: sorted((s) => s.touching, m)[11] ?? 0,
    gap: sorted((s) => s.gap, m)[11] ?? 0,
    bad: 0,
  });
  return {
    cluesAvg: avg((r) => pick(r).clues),
    players34Touching: avg((r) => pick(r).typ34?.touching ?? 0),
    players34Gap: avg((r) => pick(r).typ34?.gap ?? 0),
    firstPickTouching: avg((r) => pick(r).first.touching),
    firstPickHarder: rows.filter((r) => harder(pick(r).first)).length,
    randomTouching: runs.reduce((s, x) => s + x.touching, 0) / runs.length,
    randomGap: runs.reduce((s, x) => s + x.gap, 0) / runs.length,
    runs: runs.length,
    runsHarder: runs.filter(harder).length,
    runsEasier: runs.filter(easier).length,
    runsInLevel: runs.filter(inLevel).length,
    boardsUnluckyRunInLevel: rows.filter((r) => inLevel(unlucky(pick(r)))).length,
    boardsEveryRunNotHarder: rows.filter((r) => !pick(r).runs.some(harder)).length,
  };
}
const sortedMs = rows.map((r) => r.ms).sort((a, b) => a - b);
const sortedV3 = rows.map((r) => r.v3ms).sort((a, b) => a - b);
console.log(
  JSON.stringify(
    {
      size: `${W}x${H}`,
      level: LEVEL,
      share: SHARE,
      floor: FLOOR,
      boards: rows.length,
      failures,
      sameAsV3,
      problems,
      make: {
        attemptsAvg: avg((r) => r.attempts),
        attemptsMost: Math.max(...rows.map((r) => r.attempts)),
        msAvg: avg((r) => r.ms),
        msMedian: sortedMs[Math.floor(sortedMs.length / 2)],
        msSlowest: sortedMs[sortedMs.length - 1],
        v3msAvg: avg((r) => r.v3ms),
        v3msMedian: sortedV3[Math.floor(sortedV3.length / 2)],
        v3msSlowest: sortedV3[sortedV3.length - 1],
      },
      v4: sideStats((r) => r.v4),
      v3: sideStats((r) => r.v3),
    },
    null,
    2,
  ),
);
