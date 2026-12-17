/**
 * The daily mosaic is locked in amber (owner, 2026-12-17). Every value here was
 * recorded from the maker as it was on that day. If a test in this file fails,
 * the daily changed: undo the change. Do not record new values.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DAILY_BOARD, dailySeed, generateDailyPuzzle } from '../src/game/daily-frozen';
import { countToFinish } from '../src/game/mosaic-maker';
import { countSolutions } from '../src/game/solver';

const sha = (text: string) => createHash('sha256').update(text).digest('hex').slice(0, 16);

const boardOn = (date: Date) => generateDailyPuzzle(dailySeed(date));
const content = (date: Date) => {
  const puzzle = boardOn(date);
  return JSON.stringify([puzzle.seed, puzzle.clues, puzzle.solution]);
};

describe('the frozen daily mosaic', () => {
  it('gives the recorded board on each recorded date', () => {
    const recorded = [
      [2026, 11, 13, 2040342785, 64, '9776a955f28bbc1c'],
      [2026, 11, 17, 1521128740, 64, '9223fbc5c8b149dd'],
      [2026, 11, 31, 572373238, 66, '249d06e563e26cee'],
      [2027, 0, 1, 2037538155, 74, '821af5cdd112200a'],
      [2028, 1, 29, 1173777386, 74, '53ea1cec7fb373c4'],
      [2030, 6, 4, 1197028249, 69, '9342d910b3c811eb'],
    ] as const;
    for (const [year, month, day, seed, clues, digest] of recorded) {
      const date = new Date(year, month, day, 12);
      const puzzle = boardOn(date);
      expect(puzzle.seed).toBe(seed);
      expect(puzzle.clues.filter((clue) => clue >= 0)).toHaveLength(clues);
      expect(sha(content(date))).toBe(digest);
    }
  });

  it('gives the recorded boards for every day of 2027', () => {
    let all = '';
    for (let day = 0; day < 365; day += 1) all += content(new Date(2027, 0, 1 + day, 12));
    expect(sha(all)).toBe('24ed1a77131ec1be');
  }, 60_000);

  it('is one board all day and another the next', () => {
    expect(content(new Date(2026, 11, 15, 23, 58))).toBe(content(new Date(2026, 11, 15, 0, 1)));
    expect(content(new Date(2026, 11, 16, 0, 1))).not.toBe(content(new Date(2026, 11, 15, 0, 1)));
  });

  it('is a 10x16 Large board with one answer that counting reaches', () => {
    const puzzle = boardOn(new Date(2026, 11, 17, 12));
    expect([puzzle.width, puzzle.height, puzzle.difficulty]).toEqual([10, 16, 'large']);
    expect(puzzle.targetClueRatio).toBe(DAILY_BOARD.clueRatio);
    expect(countSolutions(puzzle.clues, 10, 16, { limit: 2 }).count).toBe(1);
    expect(countToFinish(puzzle.clues, 10, 16).solved).toBe(true);
  });

  it('shares no running code with the other puzzle makers', () => {
    const source = readFileSync(new URL('../src/game/daily-frozen.ts', import.meta.url), 'utf8');
    const imports = source.match(/^\s*(import|export)\b.*\bfrom\b.*$|\bimport\(/gm) ?? [];
    expect(imports.filter((line) => !/^\s*import type\b/.test(line))).toEqual([]);
  });
});
