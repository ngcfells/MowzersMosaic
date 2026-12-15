import { describe, expect, it } from 'vitest';
import { measureDepth } from '../src/game/depth';
import {
  LEVEL_TARGETS,
  SEED_DIGITS,
  TAF_LEVELS,
  formatSeed,
  generatePremiumBoard,
  generatePremiumBoardFromSeed,
  levelForReport,
  levelFromSeed,
  mixFitsLevel,
  parseSeedText,
  randomLevelSeed,
  seedNumber,
} from '../src/game/premium';
import { buildNeighborhoods, countSolutions } from '../src/game/solver';

const SEEDS = [11, 12];

describe('premium seeds', () => {
  it('reads and writes the app seed text', () => {
    const text = formatSeed(10, 16, 618184324877093);
    expect(text).toBe('10x16#618184324877093');
    expect(parseSeedText(text)).toEqual({ width: 10, height: 16, seed: 618184324877093 });
    expect(parseSeedText('618184324877093')).toEqual({
      width: 10,
      height: 16,
      seed: 618184324877093,
    });
    expect(parseSeedText('nonsense')).toBeNull();
    expect(parseSeedText('10x16#1234567890123456')).toBeNull();
  });

  it('keeps the level in the first digit of a made seed', () => {
    for (const level of TAF_LEVELS) {
      const seed = randomLevelSeed(level);
      expect(String(seed)).toHaveLength(SEED_DIGITS);
      expect(levelFromSeed(seed)).toBe(level);
      expect(seedNumber(seed)).toBe(seedNumber(seed));
    }
    expect(levelFromSeed(618184324877093)).toBeNull();
  });
});

describe('premium generator', () => {
  for (const level of TAF_LEVELS) {
    it(`makes ${level} boards that fit the measured band`, () => {
      const neighborhoods = buildNeighborhoods(10, 16);
      for (const seed of SEEDS) {
        const board = generatePremiumBoard({ level, seed, maxAttempts: 24 });
        const report = board.report;
        const mix = mixFitsLevel(report, LEVEL_TARGETS[level]);

        // Printed so the test log shows the numbers per level.
        console.log(
          `${level} seed ${board.seedText}: ${report.bandPercent.join('/')} clues ${board.clueCount} radius ${board.radius}`,
        );

        expect(mix.fits, mix.reason).toBe(true);
        expect(board.fits).toBe(true);
        expect(levelForReport(report)).toBe(level);
        expect(board.puzzle.width).toBe(10);
        expect(board.puzzle.height).toBe(16);
        expect(board.puzzle.clues).toHaveLength(160);
        expect(report.solvedByCounting).toBe(true);
        expect(report.unsolved).toBe(0);
        expect(board.clueCount).toBeGreaterThanOrEqual(32);
        expect(board.clueCount).toBeLessThanOrEqual(109);

        const fill = board.puzzle.solution.filter((value) => value === 1).length / 160;
        expect(fill).toBeGreaterThan(0.4);
        expect(fill).toBeLessThan(0.55);

        const unique = countSolutions(board.puzzle.clues, 10, 16, { limit: 2, neighborhoods });
        expect(unique.timedOut).toBe(false);
        expect(unique.count).toBe(1);
      }
    }, 180_000);
  }

  it('replays one exact board from its seed text alone', () => {
    // A seed made here starts with the level number, so the text is enough.
    const seeds: Record<string, number> = {
      relaxing: 177000000000001,
      thoughtful: 277000000000001,
      challenging: 377000000000001,
      extreme: 477000000000001,
    };
    for (const level of TAF_LEVELS) {
      const board = generatePremiumBoard({ level, seed: seeds[level] });
      const replay = generatePremiumBoardFromSeed(board.seedText);
      expect(replay.level).toBe(level);
      expect(replay.puzzle.clues).toEqual(board.puzzle.clues);
      expect(replay.puzzle.solution).toEqual(board.puzzle.solution);
      expect(replay.report.bandPercent).toEqual(board.report.bandPercent);
    }
  }, 240_000);

  it('makes different boards for different seeds', () => {
    const first = generatePremiumBoard({ level: 'challenging', seed: 424242 });
    const second = generatePremiumBoard({ level: 'challenging', seed: 848484 });
    expect(first.puzzle.clues).not.toEqual(second.puzzle.clues);
  }, 120_000);

  it('measures every level mix from the same measurement code', () => {
    const board = generatePremiumBoard({ level: 'thoughtful', seed: 99 });
    expect(measureDepth(board.puzzle.clues, 10, 16).bandPercent).toEqual(
      board.report.bandPercent,
    );
  });
});
