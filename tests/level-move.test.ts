import { afterEach, describe, expect, it, vi } from 'vitest';
import { replayPremiumBoard } from '../src/game/premium';
import { formatSeed, parseSeedText } from '../src/game/seeds';
import { loadScores, saveScores } from '../src/game/scores';
import { loadGame, saveGame } from '../src/game/storage';

/**
 * For part of 2026-12-19 the boards called Thoughtful were named Challenging, and the ones called Challenging were
 * named Extreme. What a player saved in that time must follow its boards back.
 */
const SCORES_KEY = 'mosaic-plus-scores-v1';

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    key: (index: number) => [...values.keys()][index] ?? null,
    removeItem: (key: string) => void values.delete(key),
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

/** After the move went live, and before it. */
const DURING = Date.parse('2026-12-19T22:00:00Z');
const BEFORE = Date.parse('2026-12-18T22:00:00Z');

const time = (name: string, level?: string, more: { createdAt?: number; bands?: number } = {}) => ({
  id: name,
  name,
  timeMs: 60_000,
  createdAt: DURING,
  difficulty: 'large',
  width: 10,
  height: 16,
  clueCount: 66,
  ...(level ? { level } : {}),
  ...more,
});

afterEach(() => vi.unstubAllGlobals());

describe('data saved while the levels were moved', () => {
  it('gives best times their names back, once only', () => {
    const storage = memoryStorage();
    storage.setItem(
      SCORES_KEY,
      JSON.stringify([
        time('none', undefined, { bands: 2 }),
        time('relaxing', 'relaxing', { bands: 2 }),
        time('thoughtful', 'thoughtful', { bands: 2 }),
        time('challenging', 'challenging', { bands: 2 }),
        time('extreme', 'extreme', { bands: 2 }),
        time('extreme, older', 'extreme', { bands: 2, createdAt: BEFORE }),
        time('insane', 'insane', { bands: 2 }),
        time('unmoved challenging', 'challenging'),
        time('unmoved extreme', 'extreme'),
      ]),
    );
    const want = {
      none: undefined,
      relaxing: 'relaxing',
      thoughtful: 'thoughtful',
      challenging: 'thoughtful',
      extreme: 'challenging',
      'extreme, older': 'extreme',
      insane: 'insane',
      'unmoved challenging': 'challenging',
      'unmoved extreme': 'extreme',
    };
    const levels = () => Object.fromEntries(loadScores(storage).map((entry) => [entry.name, entry.level]));
    expect(levels()).toEqual(want);
    // Saving and loading again, twice, must not move them a second time.
    saveScores(loadScores(storage), storage);
    expect(levels()).toEqual(want);
    saveScores(loadScores(storage), storage);
    expect(levels()).toEqual(want);
  });

  it('shows a saved overlap board under the level of its seed', () => {
    vi.stubGlobal('localStorage', memoryStorage());
    const { puzzle, seedText } = replayPremiumBoard('6x10t#878b96cff9fa66bac18fd8f4f353ee');
    const cells = puzzle.clues.map(() => 0 as const);
    saveGame({ ...puzzle, seedText, tafLevel: 'challenging', levelName: 'Challenging' }, cells);
    const loaded = loadGame();
    expect(loaded?.puzzle.tafLevel).toBe('thoughtful');
    expect(loaded?.puzzle.levelName).toBe('Thoughtful');
    expect(loaded?.puzzle.clues).toEqual(puzzle.clues);
  });

  it('keeps the recipe letter when a typed seed is read and written back', () => {
    for (const letter of ['', 't', 'c', 'e', 'i']) {
      const text = `10x16${letter}#3a7f5c1d9b2e4f60a8c6d2e4f0b1c3`;
      const parsed = parseSeedText(text)!;
      expect(formatSeed(parsed.width, parsed.height, parsed.seed, parsed.recipe)).toBe(text);
    }
  });
});
