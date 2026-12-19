import { describe, expect, it } from 'vitest';
import { measureDepth } from '../src/game/depth';
import {
  LEVEL_TARGETS,
  THOUGHTFUL_SEARCH,
  TAF_LEVELS,
  TAF_LEVEL_NAMES,
  generatePremiumBoard,
} from '../src/game/premium';
import {
  HEIGHT,
  TAF_CUSTOM_CLUES,
  TAF_PREMIUM_CLUES,
  TAF_PREMIUM_SEED,
  TAF_CUSTOM_SEED,
  WIDTH,
} from './fixtures/taf-boards';

const BATCH = 4;

function row(
  label: string,
  seed: string,
  mix: number[],
  clues: number,
  fill: string,
  actions: number,
  fit: string,
): string {
  return [
    label.padEnd(12),
    seed.padEnd(20),
    `${mix[0] ?? 0}`.padStart(6),
    `${mix[1] ?? 0}`.padStart(6),
    `${mix[2] ?? 0}`.padStart(6),
    `${mix[3] ?? 0}`.padStart(6),
    `${clues}`.padStart(6),
    fill.padStart(5),
    `${actions}`.padStart(6),
    fit.padStart(4),
  ].join(' ');
}

describe('premium level report', () => {
  it('prints the measured mix for a batch of boards per level', () => {
    const lines: string[] = [
      'Logical steps by plain counting: 1 = one clue alone, 2 and 3 = the steps of the',
      'cells a clue rests on, 4+ = four or more steps. Every board is plain counting.',
      'board        seed 10x16#              d1     d2     d3    d4+  clues  fill  acts  fit',
    ];

    for (const [name, clues, seed, fill] of [
      ['hers prem', TAF_PREMIUM_CLUES, TAF_PREMIUM_SEED, '48'],
      ['hers custm', TAF_CUSTOM_CLUES, TAF_CUSTOM_SEED, '55'],
    ] as const) {
      const report = measureDepth(clues, WIDTH, HEIGHT);
      lines.push(
        row(
          name,
          String(seed),
          report.bandPercent,
          clues.filter((clue) => clue >= 0).length,
          fill,
          report.actions,
          'n/a',
        ),
      );
    }

    let misses = 0;

    for (const level of TAF_LEVELS) {
      lines.push('');
      let levelMisses = 0;
      for (let index = 0; index < BATCH; index += 1) {
        const seed = `${(
          0xa1000000 +
          TAF_LEVELS.indexOf(level) * 0x10000 +
          index * 0x100
        )
          .toString(16)
          .padStart(8, '0')}7f5c1d9b2e4f60a8c6d2e4`;
        const board = generatePremiumBoard({ level, seed, timeBudgetMs: 8000 });
        const report = board.report;
        const fill = Math.round(
          (board.puzzle.solution.filter((value) => value === 1).length /
            board.puzzle.solution.length) *
            100,
        );
        // True when the band search (Relaxing, Thoughtful) or the overlap audit (the rest) accepts the board.
        const inLevel = board.fits;
        if (!inLevel) {
          misses += 1;
          levelMisses += 1;
        }
        lines.push(
          row(
            TAF_LEVEL_NAMES[level],
            board.seedText.replace('10x16#', ''),
            report.bandPercent,
            board.clueCount,
            String(fill),
            report.actions,
            inLevel ? 'yes' : 'NO',
          ),
        );
      }
      lines.push(
        `${TAF_LEVEL_NAMES[level]}: ${BATCH - levelMisses} of ${BATCH} boards inside the band.`,
      );
    }

    console.log(`\n${lines.join('\n')}\n`);
    expect(misses).toBe(0);
  }, 900_000);

  it('keeps the counting bands in order, with no gap between them', () => {
    const { relaxing, thoughtful } = LEVEL_TARGETS;
    expect(relaxing.oneMin).toBeCloseTo(thoughtful.oneMax + 0.1, 5);
    expect(THOUGHTFUL_SEARCH.oneMax).toBeLessThanOrEqual(thoughtful.oneMax);
  });
});
