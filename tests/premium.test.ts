import { describe, expect, it } from 'vitest';
import { measureDepth } from '../src/game/depth';
import {
  LEVEL_TARGETS,
  TAF_LEVELS,
  formatSeed,
  generatePremiumBoard,
  levelForReport,
  mixFitsLevel,
  nextSeedText,
  parseSeedText,
  replayPremiumBoard,
} from '../src/game/premium';
import { buildNeighborhoods, countSolutions } from '../src/game/solver';

const SEEDS = ['314159265358979', '271828182845904'];

describe('premium seeds', () => {
  it('reads and writes the app seed text', () => {
    expect(formatSeed(10, 16, '618184324877093')).toBe('10x16#618184324877093');
    expect(parseSeedText('10x16#618184324877093')).toEqual({
      width: 10,
      height: 16,
      seed: '618184324877093',
    });
    expect(parseSeedText('618184324877093')).toEqual({
      width: 10,
      height: 16,
      seed: '618184324877093',
    });
    expect(parseSeedText('nonsense')).toBeNull();
    expect(parseSeedText('10x16#1234567890123456')).toBeNull();
  });

  it('steps a seed forward and keeps 15 digits', () => {
    expect(nextSeedText('100000000000000')).toBe('100000000000001');
    expect(nextSeedText('999999999999999')).toBe('100000000000000');
  });
});

describe('premium generator', () => {
  for (const level of TAF_LEVELS) {
    it(`makes ${level} boards that fit the measured band`, () => {
      const neighborhoods = buildNeighborhoods(10, 16);
      for (const base of SEEDS) {
        const board = generatePremiumBoard({ level, seed: base, timeBudgetMs: 8000 });
        const mix = mixFitsLevel(board.report, LEVEL_TARGETS[level]);
        console.log(
          `${level} ${board.seedText}: ${board.report.bandPercent.join('/')} clues ${board.clueCount} tries ${board.attempts}`,
        );
        expect(mix.fits, mix.reason).toBe(true);
        expect(board.fits).toBe(true);
        expect(board.level).toBe(level);
        expect(levelForReport(board.report)).toBe(level);
        expect(board.puzzle.width).toBe(10);
        expect(board.puzzle.height).toBe(16);
        expect(board.puzzle.clues).toHaveLength(160);
        expect(board.report.solvedByCounting).toBe(true);
        expect(board.report.unsolved).toBe(0);
        expect(board.clueCount).toBeGreaterThanOrEqual(50);
        expect(board.clueCount).toBeLessThanOrEqual(90);
        const fill = board.puzzle.solution.filter((value) => value === 1).length / 160;
        expect(fill).toBeGreaterThan(0.4);
        expect(fill).toBeLessThan(0.6);
        const unique = countSolutions(board.puzzle.clues, 10, 16, { limit: 2, neighborhoods });
        expect(unique.count).toBe(1);
      }
    }, 120_000);
  }

  it('replays one exact board from its seed text alone', () => {
    for (const level of TAF_LEVELS) {
      const board = generatePremiumBoard({ level, seed: '424242424242424' });
      const replay = replayPremiumBoard(board.seedText);
      expect(replay.puzzle.clues).toEqual(board.puzzle.clues);
      expect(replay.puzzle.solution).toEqual(board.puzzle.solution);
      expect(replay.report.bandPercent).toEqual(board.report.bandPercent);
      expect(replay.seedText).toBe(board.seedText);
    }
  }, 120_000);

  it('makes different boards for different seeds', () => {
    const first = replayPremiumBoard('314159265358979');
    const second = replayPremiumBoard('271828182845904');
    expect(first.puzzle.clues).not.toEqual(second.puzzle.clues);
  });

  it('measures every level mix from the same measurement code', () => {
    const board = generatePremiumBoard({ level: 'thoughtful', seed: '997997997997997' });
    expect(measureDepth(board.puzzle.clues, 10, 16).bandPercent).toEqual(
      board.report.bandPercent,
    );
  });
});
