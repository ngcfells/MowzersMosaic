import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TIP_SCENES } from '../src/ui/tip-scenes';
import { FEWEST, MOST, TIPS, nextTip, tipAfter, tipForNewPuzzle, tipText, tipsFor, type TipRoom } from '../src/ui/tips';

const ALL: TipRoom = { ownColors: true, hints: true, check: true, timer: true, gallery: true, touch: true };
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

  it('is with each tip once before any comes back, and never the same twice in a row', () => {
    const shown = play(TIPS.length * 4, Math.random, true);
    for (const round of [0, 1, 2, 3]) expect(new Set(shown.slice(round * TIPS.length, (round + 1) * TIPS.length)).size).toBe(TIPS.length);
    shown.forEach((id, index) => expect(id).not.toBe(shown[index + 1]));
  });

  it('leaves out what is turned off', () => {
    const ids = tipsFor({ ownColors: false, hints: false, check: false, timer: false, gallery: false, touch: false }).map(({ id }) => id);
    for (const id of ['follow', 'hint', 'check', 'pause', 'gallery', 'zoom']) expect(ids).not.toContain(id);
    expect(ids).toContain('guess');
  });

  it('goes on with a memory that is broken', () => {
    for (const bad of ['', 'x', 'null', '[]', '{"wait":"no","seen":7}', '{"wait":-4,"seen":["gone",{}]}', '{"wait":1e999}']) {
      store.set(KEY, bad);
      expect(play(MOST).some((id) => id !== null), bad).toBe(true);
    }
  });

  it('gives another at once to who looks through them, without a change to when the next comes', () => {
    store.set(KEY, '{"wait":3,"seen":[]}');
    expect(new Set(TIPS.map(() => tipAfter(ALL).id)).size).toBe(TIPS.length);
    expect(JSON.parse(store.get(KEY)!).wait).toBe(3);
    expect(nextTip(ALL, TIPS.map(({ id }) => id)).id).not.toBe(TIPS.at(-1)!.id);
  });
});

describe('the words of the tips', () => {
  const texts = TIPS.flatMap((tip) => [tipText(tip, true), tipText(tip, false)]);

  it('are short, and in the words of the game', () => {
    for (const text of texts) {
      // The two in the owner's own words are the longest.
      expect(text.length, text).toBeLessThanOrEqual(150);
      expect(text).not.toMatch(/\b(squares?|blocks?|tap(s|ped|ping)?|long press|theme)\b/i);
      expect(text).not.toMatch(/['"]/);
    }
    expect(TIPS.filter(({ text }) => text.length > 100).map(({ id }) => id)).toEqual(['music', 'meditation']);
  });

  it('speak of touch only where there is a finger', () => {
    for (const tip of tipsFor({ ...ALL, touch: false })) expect(tipText(tip, false)).not.toMatch(/\b(touch|finger)/i);
  });

  it('have one scene each, and no scene is left over', () => {
    expect(new Set(TIPS.map(({ id }) => id)).size).toBe(TIPS.length);
    expect(TIPS.map(({ scene }) => scene).sort()).toEqual(Object.keys(TIP_SCENES).sort());
  });

  it('are in the backup', () => expect(readFileSync('src/game/backup.ts', 'utf8')).toContain(KEY));
});
