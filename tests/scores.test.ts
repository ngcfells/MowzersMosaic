import { describe, expect, it } from 'vitest';
import {
  MAX_SCORES_PER_BOARD,
  addScore,
  boardKey,
  boardLabel,
  cleanHandle,
  formatScoreTime,
  loadScores,
  normalizeScores,
  qualifiesForBoard,
  saveScores,
  scoreGroups,
  scoresForBoard,
  type ScoreEntry,
} from '../src/game/scores';

const board = {
  difficulty: 'custom' as const,
  width: 7,
  height: 7,
  clueCount: 27,
};

function entry(
  name: string,
  timeMs: number,
  createdAt: number,
  overrides: Partial<ScoreEntry> = {},
): ScoreEntry {
  return {
    id: `${createdAt}-${name}`,
    name,
    timeMs,
    createdAt,
    ...board,
    ...overrides,
  };
}

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}

describe('speed scores', () => {
  it('cleans and limits a name or handle', () => {
    expect(cleanHandle('  Ada   Lovelace  ')).toBe('Ada Lovelace');
    expect(cleanHandle('   ')).toBe('');
    expect(cleanHandle('abcdefghijklmnopqrstuvwxyz')).toHaveLength(24);
  });

  it('formats fast and long times', () => {
    expect(formatScoreTime(42_340)).toBe('0:42.3');
    expect(formatScoreTime(42_340, false)).toBe('0:42');
    expect(formatScoreTime(3_600_000)).toBe('1:00:00');
  });

  it('compares scores only on the same board', () => {
    expect(boardKey(board)).toBe('custom:7x7:27');
    expect(boardLabel(board)).toBe('Custom · 7 × 7 · 27 clues');
  });

  it('sorts, limits and qualifies times', () => {
    const scores = Array.from({ length: MAX_SCORES_PER_BOARD }, (_, index) =>
      entry(`Player ${index}`, (index + 1) * 1000, 1000 + index),
    );
    expect(scoresForBoard(scores, board)[0]?.name).toBe('Player 0');
    expect(qualifiesForBoard(scores, board, 500)).toBe(true);
    expect(qualifiesForBoard(scores, board, 9500)).toBe(true);
    expect(qualifiesForBoard(scores, board, 10_000)).toBe(false);
    expect(qualifiesForBoard(scores, board, 11_000)).toBe(false);

    const next = addScore(scores, { ...board, name: 'Fast Ada', timeMs: 500 }, 2000);
    expect(next).toHaveLength(MAX_SCORES_PER_BOARD);
    expect(scoresForBoard(next, board)[0]?.name).toBe('Fast Ada');
    expect(next.some((score) => score.name === 'Player 9')).toBe(false);
  });

  it('groups scores by board and keeps the newest board first', () => {
    const scores = [
      entry('Ada', 20_000, 1000),
      entry('Grace', 30_000, 2000, { difficulty: 'custom', width: 10, height: 10, clueCount: 45 }),
    ];
    const groups = scoreGroups(scores);
    expect(groups).toHaveLength(2);
    expect(groups[0]?.label).toContain('10 × 10');
  });

  it('round trips valid scores and ignores bad entries', () => {
    const storage = memoryStorage();
    const scores = [entry('Ada', 12_345, 5000)];
    expect(saveScores(scores, storage)).toBe(true);
    expect(loadScores(storage)).toHaveLength(1);
    expect(loadScores(storage)[0]?.name).toBe('Ada');

    expect(
      normalizeScores([
        { ...entry('Bad', 0, 5000) },
        { ...entry('Slow', -1, 5000) },
        { ...entry('', 1000, 5000) },
        '<script>alert(1)</script>',
      ]),
    ).toEqual([]    );
  });

  it('reports a local write that did not happen', () => {
    const fullStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('Storage is full');
      },
    };
    expect(saveScores([entry('Ada', 12_345, 5000)], fullStorage)).toBe(false);
  });

  it('keeps level boards apart by size and level, whatever their clue count', () => {
    const small = { difficulty: 'small' as const, width: 6, height: 10, clueCount: 24 };
    let scores = addScore([], { ...small, level: 'extreme', name: 'Ada', timeMs: 9000 }, 1);
    scores = addScore(scores, { ...small, clueCount: 26, level: 'extreme', name: 'Bo', timeMs: 8000 }, 2);
    scores = addScore(scores, { ...small, level: 'relaxing', name: 'Cy', timeMs: 3000 }, 3);
    const extreme = scoresForBoard(scores, { ...small, clueCount: 30, level: 'extreme' });
    expect(extreme.map((score) => score.name)).toEqual(['Bo', 'Ada']);
    expect(boardLabel({ ...small, level: 'extreme' })).toBe('Small · Extreme · 6 × 10');
    expect(scoreGroups(scores)).toHaveLength(2);
    const reloaded = normalizeScores(JSON.parse(JSON.stringify(scores)));
    expect(reloaded.filter((score) => score.level === 'extreme')).toHaveLength(2);
    expect(normalizeScores([{ ...reloaded[0], level: 'nope' }])).toEqual([]);
  });
});
