import { describe, expect, it } from 'vitest';
import {
  dailyLabel,
  dailySeed,
  decodePuzzle,
  encodePuzzle,
  readSharedPuzzle,
  shareUrl,
} from '../src/game/share';
import { DIFFICULTY_IDS, type Puzzle } from '../src/game/types';

function samplePuzzle(width = 10, height = 10): Puzzle {
  const total = width * height;
  const clues: number[] = [];
  const solution: number[] = [];
  for (let index = 0; index < total; index += 1) {
    clues.push(index % 9 === 0 ? -1 : index % 10);
    solution.push(index % 3 === 0 ? 1 : 0);
  }
  return {
    width,
    height,
    clues,
    solution,
    seed: 123456789,
    difficulty: 'medium',
    clueRatio: 0.345,
    generatedAt: 1_766_000_000_000,
  };
}

describe('share codes', () => {
  it('round trips a puzzle with 0, 9 and hidden clues', () => {
    const puzzle = samplePuzzle();
    const code = encodePuzzle(puzzle);
    expect(code).not.toContain('=');
    expect(code).not.toMatch(/[+/]/);
    expect(decodePuzzle(code)).toEqual(puzzle);
  });

  it('round trips every difficulty and a 5 by 5 board', () => {
    for (const difficulty of DIFFICULTY_IDS) {
      const puzzle = { ...samplePuzzle(5, 5), difficulty };
      expect(decodePuzzle(encodePuzzle(puzzle)), difficulty).toEqual(puzzle);
    }
  });

  it('round trips the phone presets, including the Large default and the daily', () => {
    for (const difficulty of ['small', 'medium', 'large', 'extra-large'] as const) {
      const puzzle = { ...samplePuzzle(10, 16), difficulty };
      expect(decodePuzzle(encodePuzzle(puzzle)), difficulty).toEqual(puzzle);
    }
  });

  it('keeps the difficulty byte of links made before the phone presets', () => {
    const old = ['gentle', 'easy', 'medium', 'hard', 'expert', 'master', 'custom'] as const;
    old.forEach((difficulty, index) => {
      const code = encodePuzzle({ ...samplePuzzle(5, 5), difficulty });
      const bytes = Uint8Array.from(
        atob(code.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(code.length / 4) * 4, '=')),
        (char) => char.charCodeAt(0),
      );
      expect(bytes[3], difficulty).toBe(index);
    });
  });

  it('keeps a 30 by 30 code under 900 characters', () => {
    const code = encodePuzzle(samplePuzzle(30, 30));
    expect(code.length).toBeLessThan(900);
    expect(decodePuzzle(code)?.width).toBe(30);
  });

  it('rejects bad input without throwing', () => {
    const code = encodePuzzle(samplePuzzle());
    const bad = [
      '',
      ' ',
      '!',
      '!!!!',
      'A',
      'not base64 at all',
      `${code}=`,
      `${code} `,
      `${code}A`,
      `${code}AA`,
      code.slice(0, code.length - 3),
      `B${code.slice(1)}`,
    ];
    for (const value of bad) {
      expect(decodePuzzle(value), value).toBeNull();
    }
    expect(decodePuzzle(123 as unknown as string)).toBeNull();
  });

  it('builds a share link and drops an old query and hash', () => {
    const puzzle = samplePuzzle();
    const url = shareUrl(puzzle, 'https://example.com/mosaic?old=1#top');
    expect(url.startsWith('https://example.com/mosaic?p=')).toBe(true);
    expect(url).not.toContain('old=1');
    expect(url).not.toContain('#');

    const search = new URL(url).search;
    expect(readSharedPuzzle(search)).toEqual(puzzle);
    expect(readSharedPuzzle(search.slice(1))).toEqual(puzzle);
  });

  it('ignores a search string without a puzzle or with junk', () => {
    expect(readSharedPuzzle('')).toBeNull();
    expect(readSharedPuzzle('?')).toBeNull();
    expect(readSharedPuzzle('?p=!!!!')).toBeNull();
    expect(readSharedPuzzle('?other=1')).toBeNull();
  });
});

describe('daily puzzle seed', () => {
  it('uses the player\'s calendar day, changing at their midnight', () => {
    const seed = dailySeed(new Date(2026, 11, 13, 0, 0, 0));
    expect(dailySeed(new Date(2026, 11, 13, 23, 59, 59))).toBe(seed);
    expect(seed).not.toBe(20261213);
    expect(Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff).toBe(true);
    expect(Math.abs(dailySeed(new Date(2026, 11, 14, 0, 0, 0)) - seed)).toBeGreaterThan(1000);
    // 22:00 in New York is the next UTC day, but the board is still the 13th's.
    expect(dailySeed(new Date('2026-12-13T22:00:00-05:00'))).toBe(seed);
  });

  it('writes a readable date label for the player\'s day', () => {
    expect(dailyLabel(new Date(2026, 11, 13, 0, 0, 0))).toBe('13 December 2026');
    expect(dailyLabel(new Date(2026, 11, 13, 23, 59, 59))).toBe('13 December 2026');
    expect(dailyLabel(new Date(2026, 11, 14, 0, 0, 0))).toBe('14 December 2026');
    expect(dailyLabel(new Date(2026, 0, 1, 0, 0, 0))).toBe('1 January 2026');
    expect(dailyLabel(new Date('2026-12-13T22:00:00-05:00'))).toBe('13 December 2026');
  });
});
