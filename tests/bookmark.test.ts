import { beforeEach, describe, expect, it } from 'vitest';
import {
  CELL_CLEAR,
  CELL_FILLED,
  CELL_UNKNOWN,
  GameState,
  desiredStateForHold,
  desiredStateForTap,
} from '../src/game/state';
import { MAX_SAVED_STEPS, loadGame, saveGame } from '../src/game/storage';
import type { Puzzle } from '../src/game/types';
import { sanitizeSettings } from '../src/ui/settings';

function puzzle(width = 5, height = 5): Puzzle {
  const size = width * height;
  return {
    width,
    height,
    clues: new Array<number>(size).fill(-1),
    solution: new Array<number>(size).fill(0),
    seed: 1,
    difficulty: 'gentle',
    clueRatio: 0.3,
    generatedAt: 0,
  };
}

describe('tap fills, hold clears', () => {
  it('a tap fills, a tap on filled clears, a tap on clear goes back to unknown', () => {
    expect(desiredStateForTap(CELL_UNKNOWN, 'natural')).toBe(CELL_FILLED);
    expect(desiredStateForTap(CELL_FILLED, 'natural')).toBe(CELL_CLEAR);
    expect(desiredStateForTap(CELL_CLEAR, 'natural')).toBe(CELL_UNKNOWN);
  });

  it('a hold steps the other way: unknown to clear, clear to filled, filled to unknown', () => {
    expect(desiredStateForHold(CELL_UNKNOWN, 'natural')).toBe(CELL_CLEAR);
    expect(desiredStateForHold(CELL_CLEAR, 'natural')).toBe(CELL_FILLED);
    expect(desiredStateForHold(CELL_FILLED, 'natural')).toBe(CELL_UNKNOWN);
  });

  it('other tap actions treat a hold like a tap', () => {
    expect(desiredStateForHold(CELL_UNKNOWN, 'fill')).toBe(CELL_FILLED);
    expect(desiredStateForHold(CELL_UNKNOWN, 'cycle')).toBe(CELL_FILLED);
  });

  it('moves old saves from the cycle default to the new default once', () => {
    expect(sanitizeSettings({ tapAction: 'cycle' }).tapAction).toBe('natural');
    expect(sanitizeSettings({}).tapAction).toBe('natural');
    expect(sanitizeSettings({ tapAction: 'fill' }).tapAction).toBe('fill');
    // Chosen after the change: kept.
    expect(sanitizeSettings({ tapAction: 'cycle', tapRules: 2 }).tapAction).toBe('cycle');
  });
});

describe('bookmark', () => {
  it('starts on the beginning board and reads on, past and before the bookmark', () => {
    const game = new GameState(puzzle());
    expect(game.bookmarkPosition()).toBe('at');
    game.setCell(0, CELL_FILLED);
    expect(game.bookmarkPosition()).toBe('past');
    game.setBookmark();
    expect(game.bookmarkPosition()).toBe('at');

    game.setCell(1, CELL_FILLED);
    expect(game.bookmarkPosition()).toBe('past');
    game.undo();
    expect(game.bookmarkPosition()).toBe('at');
    game.undo();
    expect(game.bookmarkPosition()).toBe('before');
    game.redo();
    expect(game.bookmarkPosition()).toBe('at');
    game.redo();
    expect(game.bookmarkPosition()).toBe('past');
  });

  it('returns to the empty beginning until the bookmark is moved', () => {
    const game = new GameState(puzzle());
    game.setCell(0, CELL_FILLED);
    game.setCell(1, CELL_CLEAR);
    expect(game.bookmarkPosition()).toBe('past');
    expect(game.restoreBookmark().sort()).toEqual([0, 1]);
    expect(game.cellAt(0)).toBe(CELL_UNKNOWN);
    expect(game.cellAt(1)).toBe(CELL_UNKNOWN);
    expect(game.bookmarkPosition()).toBe('at');
    game.undo();
    expect(game.bookmarkPosition()).toBe('past');
  });

  it('counts a different line of play from the same depth as past', () => {
    const game = new GameState(puzzle());
    game.setCell(0, CELL_FILLED);
    game.setBookmark();
    game.undo();
    game.setCell(2, CELL_CLEAR);
    expect(game.bookmarkPosition()).toBe('past');
  });

  it('goes back to the bookmark as one undo step', () => {
    const game = new GameState(puzzle());
    game.setCell(0, CELL_FILLED);
    game.setBookmark();
    game.setCell(1, CELL_FILLED);
    game.setCell(2, CELL_CLEAR);
    const changed = game.restoreBookmark();
    expect(changed.sort()).toEqual([1, 2]);
    expect(game.cellAt(1)).toBe(CELL_UNKNOWN);
    expect(game.bookmarkPosition()).toBe('at');

    game.undo();
    expect(game.cellAt(1)).toBe(CELL_FILLED);
    expect(game.cellAt(2)).toBe(CELL_CLEAR);
    expect(game.bookmarkPosition()).toBe('past');
  });

  it('can be moved to a later board', () => {
    const game = new GameState(puzzle());
    game.setBookmark();
    game.setCell(3, CELL_FILLED);
    game.setBookmark();
    expect(game.bookmarkPosition()).toBe('at');
    game.undo();
    expect(game.bookmarkPosition()).toBe('before');
  });
});

describe('saved play history', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    (globalThis as { localStorage?: Storage }).localStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
      clear: () => store.clear(),
      key: () => null,
      length: 0,
    } as Storage;
  });

  it('keeps undo, redo and the bookmark across a reload', () => {
    const game = new GameState(puzzle());
    game.setCell(0, CELL_FILLED);
    game.setBookmark();
    game.setCell(1, CELL_CLEAR);
    game.setCell(2, CELL_FILLED);
    game.undo();
    saveGame(game.puzzle, game.cells, 0, undefined, {
      history: game.history,
      future: game.future,
      bookmark: game.bookmark,
    });

    const saved = loadGame();
    expect(saved).not.toBeNull();
    const again = new GameState(saved!.puzzle, saved!.cells);
    again.history = saved!.play.history;
    again.future = saved!.play.future;
    again.bookmark = saved!.play.bookmark;
    expect(again.bookmarkPosition()).toBe('past');
    again.redo();
    expect(again.cellAt(2)).toBe(CELL_FILLED);
    again.undo();
    again.undo();
    expect(again.bookmarkPosition()).toBe('at');
  });

  it('keeps a saved board with a phone preset difficulty', () => {
    const game = new GameState({ ...puzzle(), difficulty: 'large' });
    game.setCell(0, CELL_FILLED);
    saveGame(game.puzzle, game.cells, 0, undefined, {
      history: game.history,
      future: game.future,
      bookmark: game.bookmark,
    });
    const saved = loadGame();
    expect(saved).not.toBeNull();
    expect(saved!.puzzle.difficulty).toBe('large');
    expect(saved!.cells[0]).toBe(CELL_FILLED);
    expect(saved!.play.bookmark).not.toBeNull();
  });

  it('drops damaged history instead of failing to load', () => {
    const game = new GameState(puzzle());
    saveGame(game.puzzle, game.cells);
    const raw = JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!);
    raw.history = [[{ index: 999, from: 0, to: 1 }]];
    raw.bookmark = { cells: [9], depth: 0 };
    localStorage.setItem('mosaic-plus-game-v1', JSON.stringify(raw));
    const saved = loadGame();
    expect(saved?.play).toEqual({ history: [], future: [], bookmark: null });
  });

  it('keeps play statistics and marks old saves as untracked', () => {
    const game = new GameState(puzzle());
    saveGame(game.puzzle, game.cells, 0, {
      timerTracked: true,
      scoreSaved: false,
      hintsUsed: 2,
      checksUsed: 1,
      mistakes: 3,
      moves: 40,
    });
    const saved = loadGame()!;
    expect(saved.hintsUsed).toBe(2);
    expect(saved.checksUsed).toBe(1);
    expect(saved.mistakes).toBe(3);
    expect(saved.moves).toBe(40);
    expect(saved.statsTracked).toBe(true);

    const raw = JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!);
    delete raw.hintsUsed;
    delete raw.checksUsed;
    delete raw.mistakes;
    delete raw.moves;
    localStorage.setItem('mosaic-plus-game-v1', JSON.stringify(raw));
    const old = loadGame()!;
    expect(old.statsTracked).toBe(false);
    expect(old.hintsUsed).toBe(0);
    expect(old.moves).toBe(0);
  });

  it('keeps the newest steps and shifts the bookmark with them', () => {
    const game = new GameState(puzzle(30, 30));
    game.setBookmark();
    for (let step = 0; step < MAX_SAVED_STEPS + 5; step += 1) {
      const index = step % 900;
      game.setCell(index, game.cellAt(index) === CELL_FILLED ? CELL_CLEAR : CELL_FILLED);
    }
    const depth = game.history.length;
    game.bookmark!.depth = depth - 3;
    saveGame(game.puzzle, game.cells, 0, undefined, {
      history: game.history,
      future: game.future,
      bookmark: game.bookmark,
    });
    const saved = loadGame()!;
    expect(saved.play.history).toHaveLength(MAX_SAVED_STEPS);
    expect(saved.play.bookmark!.depth).toBe(MAX_SAVED_STEPS - 3);
  });
});
