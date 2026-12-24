import { describe, expect, it } from 'vitest';
import { boardSeed, parseNamedSeed } from '../src/game/named-seeds';
import { PUZZLE_PACKS, buildPackPuzzle } from '../src/game/packs';
import { parseSeedText } from '../src/game/seeds';
import { dailyLabel } from '../src/game/share';

describe('the seeds of dailies and pack pictures', () => {
  it('go there and back for every everyday picture, without its name', () => {
    for (const pack of PUZZLE_PACKS) {
      for (const [index, picture] of pack.pictures.entries()) {
        const seed = boardSeed(buildPackPuzzle(pack, picture));
        expect(seed).toBe(`${pack.id}#${index + 1}`);
        expect(parseNamedSeed(seed)).toEqual({ kind: 'pack', pack: pack.id, number: index + 1 });
        expect(parseSeedText(seed)).toBeNull();
      }
    }
  });

  it('are the date for a daily', () => {
    const date = new Date(2026, 11, 24);
    const puzzle = { ...buildPackPuzzle(PUZZLE_PACKS[0]!, PUZZLE_PACKS[0]!.pictures[0]!), pack: undefined, picture: undefined, daily: dailyLabel(date) };
    expect(boardSeed(puzzle)).toBe('daily#2026-12-24');
    expect(parseNamedSeed(' Daily#2026-12-24 ')).toEqual({ kind: 'daily', date });
  });

  it('are nothing else', () => {
    for (const text of ['', 'daily', 'daily#', 'daily#2026-02-30', 'daily#2026-13-01', 'cats#0', 'cats#100', 'cats#-1', '#5', 'cats 5', '10x16#3a7f5c1d9b2e4f60a8c6d2e4f0b1c3']) {
      expect(parseNamedSeed(text), text).toBeNull();
    }
  });
});
