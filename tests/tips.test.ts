import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hasIcon, namesIn, plainWords } from '../src/ui/named';
import { PONDER_BOARD, THINK_BOARD, TIP_SCENES, ZOOM_BOARD } from '../src/ui/tip-scenes';
import { FEWEST, MOST, TIPS, nextTip, tipAfter, tipForNewPuzzle, tipText, tipsFor, tipsShownEnough, type TipRoom } from '../src/ui/tips';

const ALL: TipRoom = { ownColors: true, follows: false, hints: true, check: true, timer: true, gallery: true, touch: true };
const KEY = 'mosaic-plus-tips-v1';
const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  });
});

/** The tips of so many new puzzles, null where none came. */
const play = (puzzles: number, random = Math.random, every = false, room = ALL) => Array.from({ length: puzzles }, () => tipForNewPuzzle(room, random, every)?.id ?? null);

describe('when a tip comes', () => {
  it('is before every new puzzle while the owner is testing', () => {
    expect(play(TIPS.length, Math.random, true)).not.toContain(null);
  });

  it('is once in every four to eight new puzzles after that, the first one too', () => {
    for (const [random, every] of [[() => 0, FEWEST], [() => 0.999, MOST]] as const) {
      store.clear();
      expect(play(MOST * 3, random).flatMap((id, index) => (id ? [index + 1] : []))).toEqual([1, 2, 3, 4, 5, 6].map((one) => one * every).filter((at) => at <= MOST * 3));
    }
  });

  it('begins with the one that asks for the colors, and goes on at random', () => {
    const orders = Array.from({ length: 5 }, () => {
      store.clear();
      return play(TIPS.length, Math.random, true);
    });
    for (const order of orders) expect(order[0]).toBe('follow');
    expect(new Set(orders.map((order) => order.join())).size).toBeGreaterThan(1);
  });

  it('speaks of a lock when the colors follow the seasons already (TAF, 2027-01-02)', () => {
    expect(plainWords(tipText(TIPS[0]!, ALL))).toMatch(/to take turns with the Seasonal themes\?$/);
    expect(plainWords(tipText(TIPS[0]!, { ...ALL, follows: true }))).toBe('Your color palette takes turns with the Seasonal themes. Would you like to lock it instead?');
    for (const tip of TIPS.slice(1)) expect(tipText(tip, { ...ALL, follows: true })).toBe(tipText(tip, ALL));
  });

  it('is with each tip once before any comes back, and never the same twice in a row', () => {
    const shown = play(TIPS.length * 4, Math.random, true);
    for (const round of [0, 1, 2, 3]) expect(new Set(shown.slice(round * TIPS.length, (round + 1) * TIPS.length)).size).toBe(TIPS.length);
    shown.forEach((id, index) => expect(id).not.toBe(shown[index + 1]));
  });

  it('leaves out what is turned off', () => {
    const ids = tipsFor({ ownColors: false, follows: false, hints: false, check: false, timer: false, gallery: false, touch: false }).map(({ id }) => id);
    for (const id of ['follow', 'hint', 'check', 'pause', 'gallery', 'zoom']) expect(ids).not.toContain(id);
    expect(ids).toContain('guess');
  });

  it('speaks of nothing that Random everything! hides or has on already (owner, 2027-01-02)', () => {
    const ids = (ownColors: boolean) => tipsFor({ ...ALL, ownColors }).map(({ id }) => id);
    const left = ids(true).filter((id) => !ids(false).includes(id));
    expect(left.sort()).toEqual(['colors', 'follow', 'holidays', 'random', 'seasons', 'tracks']);
    // Everything in those parts of Settings is meant.
    for (const tip of tipsFor({ ...ALL, ownColors: false })) expect(`${tip.text} ${tip.where ?? ''}`).not.toMatch(/Color palette and themes|Seasonal themes|Select Tracks|Random everything/);
  });

  it('goes on with a memory that is broken', () => {
    for (const bad of ['', 'x', 'null', '[]', '{"wait":"no","seen":7}', '{"wait":-4,"seen":["gone",{}]}', '{"wait":1e999}', '{"times":7}', '{"times":{"nine":"x","zero":-3},"enough":"yes"}']) {
      store.set(KEY, bad);
      expect(play(MOST).some((id) => id !== null), bad).toBe(true);
    }
  });

  it('can be turned off in the tip itself only after every tip has been there twice (owner, 2027-01-02)', () => {
    const enough = (count: number, room = ALL) => Array.from({ length: count }, (_, at) => ((at % 2 ? tipAfter(room) : tipForNewPuzzle(room, Math.random, true)), tipsShownEnough()));
    expect(tipsShownEnough()).toBe(false);
    expect(enough(TIPS.length * 2)).not.toContain(true);
    expect(enough(TIPS.length * 2)).not.toContain(false);
    // What is turned off is not waited for, and the box stays when it is turned on later.
    store.clear();
    const less = { ...ALL, hints: false, check: false };
    const some = tipsFor(less).length * 2;
    expect(enough(some, less)).not.toContain(true);
    expect(enough(1, less)).toEqual([true]);
    expect(enough(TIPS.length, ALL)).not.toContain(false);
    // A memory from before the counting began: its round was the first.
    store.set(KEY, JSON.stringify({ wait: 1, seen: TIPS.map(({ id }) => id) }));
    expect(enough(TIPS.length)).not.toContain(true);
    expect(enough(1)).toEqual([true]);
  });

  it('gives another at once to who looks through them, without a change to when the next comes', () => {
    store.set(KEY, '{"wait":3,"seen":[]}');
    expect(new Set(TIPS.map(() => tipAfter(ALL).id)).size).toBe(TIPS.length);
    expect(JSON.parse(store.get(KEY)!).wait).toBe(3);
    expect(nextTip(ALL, TIPS.map(({ id }) => id)).id).not.toBe(TIPS.at(-1)!.id);
  });
});

describe('the words of the tips', () => {
  it('call the boxes for the colors what the first page and Settings call them (owner, 2027-01-02)', () => {
    const page = readFileSync('index.html', 'utf8');
    const label = (id: string) => page.match(new RegExp(`<input id="${id}"[^>]*>\\s*<span[^>]*>\\s*(?:<strong>)?([^<(]+?)\\s*[(<]`))![1];
    for (const ids of [['first-follow', 'tip-follow-toggle', 'color-follow-toggle'], ['first-random', 'tip-random-toggle'], ['tip-lock-toggle', 'color-lock-toggle']]) {
      expect(new Set(ids.map(label)).size, ids.join()).toBe(1);
    }
    expect(page).toContain(`<span class="switch-title">${label('first-random')}</span>`);
  });

  const texts = TIPS.flatMap((tip) => [tipText(tip, ALL), tipText(tip, { ...ALL, touch: false })]).map(plainWords);

  it('are short, and in the words of the game', () => {
    for (const text of texts) {
      // The three in the owner's own words are the longest.
      expect(text.length, text).toBeLessThanOrEqual(150);
      expect(text).not.toMatch(/\b(squares?|blocks?|tap(s|ped|ping)?|long press|theme)\b/i);
      expect(text).not.toMatch(/['"]/);
    }
    expect(TIPS.filter(({ text }) => plainWords(text).length > 100).map(({ id }) => id)).toEqual(['logic', 'music', 'meditation']);
  });

  it('speak of touch only where there is a finger', () => {
    for (const tip of tipsFor({ ...ALL, touch: false })) expect(tipText(tip, { ...ALL, touch: false })).not.toMatch(/\b(touch|finger)/i);
  });

  it('speak of a hint only while hints are on (owner, 2026-12-30)', () => {
    const guess = TIPS.find(({ id }) => id === 'guess')!;
    expect(plainWords(tipText(guess, ALL))).toMatch(/somewhere\. Try using a Hint if you can’t find it\.$/);
    for (const tip of tipsFor({ ...ALL, hints: false })) expect(plainWords(tipText(tip, { ...ALL, hints: false }))).not.toMatch(/\bhint/i);
  });

  it('name things as they are on the screen, each with its mark (owner, 2026-12-30)', () => {
    const page = readFileSync('index.html', 'utf8');
    const app = readFileSync('src/ui/app.ts', 'utf8');
    const things = new Set<string>();
    for (const tip of TIPS) {
      for (const text of [tip.text, tip.mouse ?? '', tip.withHints ?? '', tip.where ?? '']) {
        const names = namesIn(text);
        for (const name of [...names.things, ...names.areas]) expect(page.includes(name) || app.includes(name), name).toBe(true);
        for (const area of names.areas) expect(page, area).toMatch(new RegExp(`<(h2|h3|legend)[^>]*>${area}<`));
        for (const icon of names.icons) expect(hasIcon(icon), icon).toBe(true);
        for (const name of names.things) things.add(name);
        // A name without its mark.
        const bare = text.replace(/\[[^\]]+\]|\*[^*]+\*|\{\w+\}/g, '');
        for (const name of ['Settings', 'Puzzle packs', 'Choose puzzle', 'Hint', 'Check', 'Paws Pause', 'Your mosaics', 'Accessibility']) expect(bare).not.toContain(name);
      }
      // What is in the menu or in Settings says where.
      if (/menu|colors|seasons|random|text|packs|gallery|levels|daily|follow|again|holidays|tracks|replay|solve|stats/.test(tip.id)) expect(tip.where, tip.id).toBeTruthy();
    }
    expect(things.size).toBeGreaterThan(8);
  });

  it('mark the title of an app, and only that (owner, 2026-12-31)', () => {
    for (const { text } of TIPS) {
      expect(text.replace(/_[^_]+_/g, '')).not.toContain('Mowzer');
      for (const [, title] of text.matchAll(/_([^_]+)_/g)) expect(['Mowzer’s Mosaic', 'Mowzer’s Meditation Music']).toContain(title);
    }
    expect(texts).toContain('If you like Mowzer’s Mosaic music, you might want to check out Mowzer’s Meditation Music for relaxing and bedtime.');
  });

  it('have one scene each, and no scene is left over', () => {
    expect(new Set(TIPS.map(({ id }) => id)).size).toBe(TIPS.length);
    expect(TIPS.map(({ scene }) => scene).sort()).toEqual(Object.keys(TIP_SCENES).sort());
  });

  it('are in the backup', () => expect(readFileSync('src/game/backup.ts', 'utf8')).toContain(KEY));
});

describe('the boards of the animations', () => {
  const area = (rows: readonly string[], tile: number): number[] => {
    const across = rows[0]!.length;
    const [x, y] = [tile % across, Math.floor(tile / across)];
    return Array.from({ length: across * rows.length }, (_, each) => each).filter((each) => Math.abs((each % across) - x) <= 1 && Math.abs(Math.floor(each / across) - y) <= 1);
  };

  it('are solved as the game is: each clue proves all of its marks, and the board is full at the end', () => {
    const { rows, steps } = THINK_BOARD;
    const marks = new Map<number, boolean>();
    for (const { clue, marks: tiles, filled } of steps) {
      const number = Number(rows.join('')[clue]);
      const around = area(rows, clue);
      const open = around.filter((tile) => !marks.has(tile));
      const left = number - around.filter((tile) => marks.get(tile)).length;
      expect([...tiles].sort((a, b) => a - b)).toEqual(open);
      expect(left).toBe(filled ? open.length : 0);
      for (const tile of tiles) marks.set(tile, filled);
    }
    expect(marks.size).toBe(rows.join('').length);
  });

  it('has two clues that settle its tiles only together (logic)', () => {
    const { rows, filled, clear } = PONDER_BOARD;
    const clues = [...rows.join('')].flatMap((clue, tile) => (clue === '.' ? [] : [{ number: Number(clue), around: area(rows, tile) }]));
    const all = rows.join('').length;
    const settled = (some: typeof clues) => {
      const boards = Array.from({ length: 2 ** all }, (_, bits) => bits).filter((bits) => some.every(({ number, around }) => around.filter((tile) => (bits >> tile) & 1).length === number));
      const tiles = Array.from({ length: all }, (_, tile) => tile);
      return { filled: tiles.filter((tile) => boards.every((bits) => (bits >> tile) & 1)), clear: tiles.filter((tile) => boards.every((bits) => !((bits >> tile) & 1))) };
    };
    for (const clue of clues) expect(settled([clue])).toEqual({ filled: [], clear: [] });
    expect(settled(clues)).toEqual({ filled, clear });
  });

  it('have clues that are met', () => {
    const { rows, filled } = ZOOM_BOARD;
    for (const [tile, clue] of [...rows.join('')].entries()) {
      if (clue !== '.') expect(area(rows, tile).filter((each) => (filled as readonly number[]).includes(each)).length, `tile ${tile}`).toBe(Number(clue));
    }
  });
});
