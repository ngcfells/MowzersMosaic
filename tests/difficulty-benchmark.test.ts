import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { requiredOverlaps } from '../scripts/audit/required';
import { LEVEL_RECIPES } from '../src/game/overlaps';
import { LEVEL_TARGETS, TAF_LEVELS, generatePremiumBoard, replayPremiumBoard } from '../src/game/premium';
import { seedTextFromNumber } from '../src/game/seeds';
import { buildNeighborhoods } from '../src/game/solver';

/**
 * The owner's difficulty benchmark (2026-12-19, docs/difficulty-benchmark.md). If one of these fails, the levels no
 * longer make the benchmark boards. Do not update the file to make it pass unless the owner has set a new benchmark.
 */
const [, ...lines] = readFileSync(new URL('../docs/difficulty-benchmark-small.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/);
const rows = lines.map((line) => {
  const parts = line.split(',');
  const [touching, gap, any] = parts.slice(10, 13).map(Number);
  return { level: parts[0]!, start: Number(parts[1]), seed: parts[2]!, needed: { touching, gap, any }, board: parts.at(-1)! };
});
const text = (clues: number[]) => clues.map((clue) => (clue < 0 ? '.' : clue)).join('');

describe('the difficulty benchmark', () => {
  it('keeps the rule of every level', () => {
    expect(LEVEL_RECIPES).toEqual({ thoughtful: 'light', challenging: 'steady', extreme: 'heavy', insane: 'gap' });
    expect(LEVEL_TARGETS.relaxing).toEqual({ oneMin: 12.5, oneMax: 100 });
  });

  it('rebuilds all 500 boards from their seeds, needing the same overlaps', () => {
    const neighborhoods = buildNeighborhoods(6, 10);
    expect(rows).toHaveLength(500);
    for (const { seed, board, needed } of rows) {
      const { clues, solution } = replayPremiumBoard(seed).puzzle;
      expect(text(clues), seed).toBe(board);
      expect(requiredOverlaps(clues, solution, 6, neighborhoods), seed).toEqual(needed);
    }
  }, 120_000);

  for (const level of TAF_LEVELS) {
    it(`still picks the same ${level} boards`, () => {
      const sample = rows.filter((row) => row.level === level).slice(0, 10);
      expect(sample).toHaveLength(10);
      for (const { start, seed } of sample) {
        const made = generatePremiumBoard({ level, width: 6, height: 10, seed: seedTextFromNumber(start), timeBudgetMs: 60_000 });
        expect(made.seedText).toBe(seed);
        expect(made.level).toBe(level);
      }
    }, 120_000);
  }
});
