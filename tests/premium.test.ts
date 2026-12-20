import { describe, expect, it, vi } from 'vitest';
import { measureDepth } from '../src/game/depth';
import {
  LEVEL_TARGETS,
  TAF_LEVELS,
  formatSeed,
  BoardTookTooLong,
  generatePremiumBoard,
  generateTafBoard,
  levelForReport,
  mixFitsLevel,
  nextSeedText,
  parseSeedText,
  randomSeedText,
  replayPremiumBoard,
  timeBudgetFor,
} from '../src/game/premium';
import { buildNeighborhoods, countSolutions } from '../src/game/solver';
import { HEIGHT, TAF_PREMIUM_CLUES, WIDTH } from './fixtures/taf-boards';

const SEED_A = '3a7f5c1d9b2e4f60a8c6d2e4f0b1c3';
const SEED_B = '0f1e2d3c4b5a69788796a5b4c3d2e1';
const SEEDS = [SEED_A, SEED_B];

const isSeed = (text: string) => /^[0-9a-f]{30}$/.test(text);

describe('premium seeds', () => {
  it('reads and writes a 30 character hex seed', () => {
    expect(formatSeed(10, 16, SEED_A)).toBe(`10x16#${SEED_A}`);
    expect(parseSeedText(`10x16#${SEED_A}`)).toEqual({
      width: 10,
      height: 16,
      seed: SEED_A,
    });
    expect(parseSeedText(SEED_A)).toEqual({ width: 10, height: 16, seed: SEED_A });
    expect(parseSeedText(`10x16#${SEED_A.toUpperCase()}`)?.seed).toBe(SEED_A);
  });

  it('turns down seeds of the wrong shape', () => {
    expect(parseSeedText('nonsense')).toBeNull();
    expect(parseSeedText('618184324877093')).toBeNull();
    expect(parseSeedText(SEED_A.slice(1))).toBeNull();
    expect(parseSeedText(`${SEED_A}0`)).toBeNull();
    expect(parseSeedText(`10x16#${SEED_A.replace('a', 'g')}`)).toBeNull();
    expect(parseSeedText(`99x99#${SEED_A}`)).toBeNull();
    expect(parseSeedText(`4x16#${SEED_A}`)).toBeNull();
  });

  it('teases the next seed apart from the last one', () => {
    const next = nextSeedText(SEED_A);
    expect(isSeed(next)).toBe(true);
    expect(next).not.toBe(SEED_A);
    expect(nextSeedText(SEED_A)).toBe(next);
    let seed = SEED_A;
    const seen = new Set([seed]);
    for (let index = 0; index < 40; index += 1) {
      seed = nextSeedText(seed);
      expect(isSeed(seed)).toBe(true);
      seen.add(seed);
    }
    expect(seen.size).toBe(41);
  });

  it('makes a fresh seed that carries no pattern', () => {
    const first = randomSeedText();
    const second = randomSeedText();
    expect(isSeed(first)).toBe(true);
    expect(isSeed(second)).toBe(true);
    expect(first).not.toBe(second);
  });
});

describe('board generator', () => {
  it('keeps the 10x16 time budget and gives larger boards more time', () => {
    expect(timeBudgetFor(10, 16)).toBe(12_000);
    expect(timeBudgetFor(5, 5)).toBe(12_000);
    expect(timeBudgetFor(22, 22)).toBeGreaterThan(12_000);
    expect(timeBudgetFor(30, 30)).toBeGreaterThanOrEqual(100_000);
  });

  // Only Relaxing is still made by its one-step band. Thoughtful and up are overlap boards (see below).
  for (const level of ['relaxing'] as const) {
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
        // Every level is plain counting: no level ever needs a guess.
        expect(board.report.solved).toBe(true);
        expect(board.report.unsolved).toBe(0);
        expect(board.clueCount).toBeGreaterThanOrEqual(40);
        expect(board.clueCount).toBeLessThanOrEqual(90);
        const fill = board.puzzle.solution.filter((value) => value === 1).length / 160;
        expect(fill).toBeGreaterThan(0.4);
        expect(fill).toBeLessThan(0.6);
        const unique = countSolutions(board.puzzle.clues, 10, 16, { limit: 2, neighborhoods });
        expect(unique.count).toBe(1);
      }
    }, 120_000);
  }

  it('puts her premium board at the low (easier) end of Challenging', () => {
    const report = measureDepth(TAF_PREMIUM_CLUES, WIDTH, HEIGHT);
    expect(report.bandPercent[0]).toBe(7.5);
    expect(levelForReport(report)).toBe('challenging');
    expect(LEVEL_TARGETS.challenging.oneMax).toBe(7.5);
  });

  it('keeps the bands working on boards of different sizes', () => {
    const sizes: [number, number][] = [
      [5, 5],
      [5, 12],
      [7, 7],
      [8, 8],
      [10, 10],
      [14, 14],
      [18, 18],
    ];
    for (const [width, height] of sizes) {
      const neighborhoods = buildNeighborhoods(width, height);
      for (const [index, level] of (['relaxing'] as const).entries()) {
        const seed = `${((width * 1000 + height + index * 7) * 0x1000000)
          .toString(16)
          .padStart(8, '0')}7f5c1d9b2e4f60a8c6d2e4`.slice(0, 30);
        const board = generatePremiumBoard({
          level,
          width,
          height,
          seed,
          maxAttempts: 200,
          timeBudgetMs: 15000,
        });
        const mix = mixFitsLevel(board.report, LEVEL_TARGETS[level]);
        expect(mix.fits, `${level} ${width}x${height}: ${mix.reason}`).toBe(true);
        expect(levelForReport(board.report)).toBe(level);
        expect(board.report.solved).toBe(true);
        expect(board.report.unsolved).toBe(0);
        const unique = countSolutions(board.puzzle.clues, width, height, {
          limit: 2,
          neighborhoods,
        });
        expect(unique.count).toBe(1);
      }
    }
  }, 60_000);

  it('replays one exact board from its seed text alone', () => {
    for (const level of TAF_LEVELS) {
      const board = generatePremiumBoard({ level, seed: '424242424242424242424242424242' });
      const replay = replayPremiumBoard(board.seedText);
      expect(replay.puzzle.clues).toEqual(board.puzzle.clues);
      expect(replay.puzzle.solution).toEqual(board.puzzle.solution);
      expect(replay.report.bandPercent).toEqual(board.report.bandPercent);
      expect(replay.seedText).toBe(board.seedText);
    }
  }, 120_000);

  it('makes different boards for different seeds', () => {
    const first = replayPremiumBoard(SEED_A);
    const second = replayPremiumBoard(SEED_B);
    expect(first.puzzle.clues).not.toEqual(second.puzzle.clues);
  });

  it('says a board took too long instead of giving one of another level', () => {
    // A 6x6 Insane board is about 1 seed in 470, and this clock runs out after nine tries.
    let now = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => (now += 1000));
    try {
      const seed = '3a7f5c1d9b2e4f60a8c6d2e4f0b1c3';
      expect(() => generatePremiumBoard({ level: 'insane', width: 6, height: 6, seed })).toThrow(BoardTookTooLong);
    } finally {
      clock.mockRestore();
    }
  });

  it('names each board for its size, so a 6x10 Extreme is Small and 12x8 is Custom', () => {
    const small = generateTafBoard({ level: 'extreme', width: 6, height: 10, timeBudgetMs: 4000 });
    expect(small.puzzle.difficulty).toBe('small');
    expect(small.puzzle.tafLevel).toBe('extreme');
    expect(countSolutions(small.puzzle.clues, 6, 10, { limit: 2 }).count).toBe(1);
    const custom = generateTafBoard({ level: 'relaxing', width: 12, height: 8, timeBudgetMs: 4000 });
    expect(custom.puzzle.difficulty).toBe('custom');
    const replay = generateTafBoard({ level: 'thoughtful', seedText: small.puzzle.seedText });
    expect(replay.puzzle.difficulty).toBe('small');
    expect(replay.puzzle.clues).toEqual(small.puzzle.clues);
  });
});
