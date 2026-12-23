import { describe, expect, it } from 'vitest';
import { findNextHint } from '../src/game/hint';
import { carefulOverlaps } from '../src/game/careful';
import {
  OVERLAP_LEVELS,
  compareClues,
  findOverlapStep,
  type OverlapLevel,
} from '../src/game/overlaps';
import { generatePremiumBoard, replayPremiumBoard, formatSeed, parseSeedText } from '../src/game/premium';
import { CELL_CLEAR, CELL_FILLED, GameState } from '../src/game/state';
import { buildNeighborhoods, CLEAR, FILLED, UNKNOWN } from '../src/game/solver';

const SEED = '3a7f5c1d9b2e4f60a8c6d2e4f0b1c3';
const CODES: Record<OverlapLevel, string> = { thoughtful: 'g', challenging: 'h', extreme: 'j', insane: 'k' };
/** The overlaps ordinary players need on a board of each level (benchmark 4, owner, 2026-12-21): 15 in 16 within
 * `high` touching and `gap` gap overlaps, and at least half needing `low` touching and `gap` gap overlaps. */
const NEEDS: Record<OverlapLevel, { low: number; high: number; gap: number }> = {
  thoughtful: { low: 1, high: 2, gap: 0 },
  challenging: { low: 3, high: 4, gap: 0 },
  extreme: { low: 3, high: 6, gap: 1 },
  insane: { low: 3, high: 10, gap: 2 },
};
const SIZES: [number, number][] = [
  [6, 10],
  [8, 13],
  [10, 16],
  [12, 19],
];

describe('seed recipe codes', () => {
  it('writes and reads a recipe code, and reads seeds with none', () => {
    expect(formatSeed(10, 16, SEED)).toBe(`10x16#${SEED}`);
    expect(formatSeed(10, 16, SEED, 'jolt')).toBe(`10x16j#${SEED}`);
    expect(parseSeedText(`10x16j#${SEED}`)).toEqual({ width: 10, height: 16, seed: SEED, recipe: 'jolt' });
    expect(parseSeedText(`6x10k#${SEED}`)?.recipe).toBe('knot');
    expect(formatSeed(8, 13, SEED, 'glide')).toBe(`8x13g#${SEED}`);
    expect(parseSeedText(`10x16#${SEED}`)).toEqual({ width: 10, height: 16, seed: SEED });
    expect(parseSeedText(`10x16z#${SEED}`)).toBeNull();
  });
});

describe('comparing two clues', () => {
  // A 4x1 strip, answer [filled, filled, clear, clear]. The clue at square 1 is a 2 and the one at square 2 is a 1.
  const clues = [-1, 2, 1, -1];
  const neighborhoods = buildNeighborhoods(4, 1);

  it('proves the squares only one clue touches', () => {
    const state = new Int8Array(4).fill(UNKNOWN);
    const step = compareClues(clues, neighborhoods, state, 1, 2, 1);
    expect(step).not.toBeNull();
    expect(step!.filled).toEqual([0]);
    expect(step!.clear).toEqual([3]);
    expect(step!.shared).toEqual([1, 2]);
    expect(step!.tier).toBe(1);
    expect(findOverlapStep(clues, 4, 1, state, neighborhoods)?.filled).toEqual([0]);
  });

  it('says nothing when the counts do not force it', () => {
    const state = new Int8Array(4).fill(UNKNOWN);
    expect(compareClues([-1, 1, 1, -1], neighborhoods, state, 1, 2, 1)).toBeNull();
  });

  it('uses the squares already marked', () => {
    const state = new Int8Array(4).fill(UNKNOWN);
    state[0] = FILLED;
    state[3] = CLEAR;
    expect(compareClues(clues, neighborhoods, state, 1, 2, 1)).toBeNull();
  });
});

describe('overlap levels on every size', () => {
  for (const level of OVERLAP_LEVELS) {
    for (const [width, height] of SIZES) {
      it(`makes a ${level} board at ${width}x${height} that needs overlaps and replays from its seed`, () => {
        const board = generatePremiumBoard({
          level,
          width,
          height,
          seed: `${(width * 100 + height).toString(16).padStart(8, '0')}7f5c1d9b2e4f60a8c6d2e4`,
          timeBudgetMs: 20_000,
        });
        expect(board.fits).toBe(true);
        expect(board.level).toBe(level);
        expect(board.seedText).toMatch(new RegExp(`^${width}x${height}${CODES[level]}#[0-9a-f]{30}$`));
        // Plain one-clue counting cannot finish it, and ordinary players need the overlaps its level promises.
        expect(board.report.solved).toBe(false);
        const { low, high, gap } = NEEDS[level];
        const { clues } = board.puzzle;
        const careful = carefulOverlaps(clues, width, buildNeighborhoods(width, height));
        expect(careful?.ceiling.gap).toBe(gap);
        expect(careful?.ceiling.touching).toBeLessThanOrEqual(high);
        expect(careful?.floor.gap).toBe(gap);
        expect(careful?.floor.touching).toBeGreaterThanOrEqual(low);
        const replay = replayPremiumBoard(board.seedText);
        expect(replay.puzzle.clues).toEqual(board.puzzle.clues);
        expect(replay.puzzle.solution).toEqual(board.puzzle.solution);
        expect(replay.level).toBe(level);
      }, 60_000);
    }
  }

  it('makes Extreme and Insane boards on the smallest custom board, with no least number of touching overlaps', () => {
    for (const level of ['extreme', 'insane'] as const) {
      const board = generatePremiumBoard({ level, width: 6, height: 6, seed: SEED, timeBudgetMs: 20_000 });
      const { high, gap } = NEEDS[level];
      const { clues } = board.puzzle;
      expect(board.fits).toBe(true);
      const careful = carefulOverlaps(clues, 6, buildNeighborhoods(6, 6));
      expect(careful?.ceiling.gap).toBe(gap);
      expect(careful?.floor.gap).toBe(gap);
      expect(careful?.ceiling.touching).toBeLessThanOrEqual(high);
      expect(replayPremiumBoard(board.seedText).puzzle.clues).toEqual(clues);
    }
  }, 60_000);

});

describe('a player who follows only hints', () => {
  for (const level of OVERLAP_LEVELS) {
    it(`finishes a ${level} board, never stuck and never wrong`, () => {
      const board = generatePremiumBoard({
        level,
        width: 8,
        height: 13,
        seed: '5c1d9b2e4f60a8c6d2e43a7f0b1c3a',
        timeBudgetMs: 20_000,
      });
      const game = new GameState(board.puzzle);
      let kinds = 0;
      for (let guard = 0; !game.isComplete() && guard < 200; guard += 1) {
        const hint = findNextHint(game);
        expect(hint, 'a hint is always available on a solvable board').not.toBeNull();
        if (hint!.kind === 'overlap') kinds += 1;
        // It never speaks of no squares at all.
        expect(hint!.text).not.toMatch(/\b0 (more|unknown|squares)/);
        const filled = hint!.filledCells ? new Set(hint!.filledCells) : null;
        for (const cell of hint!.cells) {
          const wantFilled = filled ? filled.has(cell) : hint!.value === 1;
          expect(board.puzzle.solution[cell] === 1).toBe(wantFilled);
          game.setCell(cell, wantFilled ? CELL_FILLED : CELL_CLEAR);
        }
      }
      expect(game.isComplete()).toBe(true);
      // The overlap levels exist because some step needs two clues.
      expect(kinds).toBeGreaterThan(0);
    }, 60_000);
  }
});
