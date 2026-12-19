import { afterEach, describe, expect, it, vi } from 'vitest';
import { replayPremiumBoard } from '../src/game/premium';
import { formatSeed, parseSeedText } from '../src/game/seeds';
import { loadScores, saveScores } from '../src/game/scores';
import { loadGame, saveGame } from '../src/game/storage';

/**
 * On 2026-12-19 the boards called Thoughtful became Challenging, and the ones called Challenging became Extreme.
 * What a player saved before then must follow its boards.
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

const oldTime = (name: string, level?: string) => ({
  id: name,
  name,
  timeMs: 60_000,
  createdAt: 1,
  difficulty: 'large',
  width: 10,
  height: 16,
  clueCount: 66,
  ...(level ? { level } : {}),
});

afterEach(() => vi.unstubAllGlobals());

describe('data saved before the levels moved', () => {
  it('moves best times with their boards, once only', () => {
    const storage = memoryStorage();
    storage.setItem(
      SCORES_KEY,
      JSON.stringify([
        oldTime('none'),
        oldTime('relaxing', 'relaxing'),
        oldTime('thoughtful', 'thoughtful'),
        oldTime('challenging', 'challenging'),
        oldTime('extreme', 'extreme'),
        oldTime('insane', 'insane'),
      ]),
    );
    const want = {
      none: undefined,
      relaxing: 'relaxing',
      thoughtful: 'challenging',
      challenging: 'extreme',
      extreme: 'extreme',
      insane: 'insane',
    };
    const levels = () => Object.fromEntries(loadScores(storage).map((entry) => [entry.name, entry.level]));
    expect(levels()).toEqual(want);
    // Saving and loading again, twice, must not move them a second time.
    saveScores(loadScores(storage), storage);
    expect(levels()).toEqual(want);
    saveScores(loadScores(storage), storage);
    expect(levels()).toEqual(want);
  });

  it('shows a saved overlap board under the level its seed has now', () => {
    vi.stubGlobal('localStorage', memoryStorage());
    const { puzzle, seedText } = replayPremiumBoard('6x10t#878b96cff9fa66bac18fd8f4f353ee');
    const cells = puzzle.clues.map(() => 0 as const);
    saveGame({ ...puzzle, seedText, tafLevel: 'thoughtful', levelName: 'Thoughtful' }, cells);
    const loaded = loadGame();
    expect(loaded?.puzzle.tafLevel).toBe('challenging');
    expect(loaded?.puzzle.levelName).toBe('Challenging');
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
