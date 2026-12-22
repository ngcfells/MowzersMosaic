import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CAT_FACES, catHeadSvg } from '../src/ui/pets';
import { WIN_LINES, pickOther, pickWinGreeting, winDescription, type WinGreeting } from '../src/ui/win-greeting';

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

describe('the lines of the win sheet', () => {
  it('are a few friendly sentences, and the old one is still among them', () => {
    expect(WIN_LINES[0]).toBe('Take a quiet bow.');
    expect(WIN_LINES.length).toBeGreaterThanOrEqual(4);
    expect(WIN_LINES.length).toBeLessThanOrEqual(8);
    expect(new Set(WIN_LINES).size).toBe(WIN_LINES.length);
    for (const line of WIN_LINES) {
      // One short sentence each: they share a line of the sheet with "You cleared the mosaic."
      expect(line).toMatch(/^[A-Z][^.!?]*\.$/);
      expect(line.length).toBeLessThanOrEqual(46);
    }
  });

  it('follow "You cleared the mosaic."', () => {
    expect(winDescription({ coat: 0, line: 0 })).toBe('You cleared the mosaic. Take a quiet bow.');
    for (const [line, words] of WIN_LINES.entries()) {
      expect(winDescription({ coat: 3, line })).toBe(`You cleared the mosaic. ${words}`);
    }
    // A line that is not there falls back on the old one.
    expect(winDescription({ coat: 0, line: 99 })).toBe('You cleared the mosaic. Take a quiet bow.');
  });

  it('start, in the page itself, with the old line, and the sheet has a place for the cat', async () => {
    const html = await readFile(path.join(process.cwd(), 'index.html'), 'utf8');
    const description = /<p id="win-description"[^>]*>([^<]*)<\/p>/.exec(html);
    expect(description?.[1]?.trim()).toBe(winDescription({ coat: 0, line: 0 }));
    // One cat beside the trophy, one after the title for a phone, and neither is read out.
    const cats = html.match(/<span class="win-cat"[^>]*>/g) ?? [];
    expect(cats.length).toBe(2);
    for (const cat of cats) expect(cat).toContain('aria-hidden="true"');
    expect(html).toMatch(/<span class="win-badge">\s*<span class="win-trophy[^>]*><\/span>\s*<span class="win-cat"/);
    expect(html).toMatch(/<div class="win-title-row">\s*<h2 id="win-title">[^<]*<\/h2>\s*<span class="win-cat"/);
  });
});

describe('picking another than the one before', () => {
  it('picks any of them the first time, evenly', () => {
    const seen = new Array<number>(7).fill(0);
    for (let step = 0; step < 700; step += 1) seen[pickOther(7, null, (step + 0.5) / 700)]! += 1;
    expect(seen).toEqual([100, 100, 100, 100, 100, 100, 100]);
  });

  it('never picks the one before, and picks the others evenly', () => {
    for (let last = 0; last < 7; last += 1) {
      const seen = new Array<number>(7).fill(0);
      for (let step = 0; step < 600; step += 1) seen[pickOther(7, last, (step + 0.5) / 600)]! += 1;
      expect(seen[last]).toBe(0);
      expect(seen.filter((count) => count === 100).length).toBe(6);
    }
  });

  it('holds for any roll, and for a last one that is no place at all', () => {
    for (const roll of [0, 0.999999, 1, 1.5, -0.2]) {
      for (let last = 0; last < 6; last += 1) {
        const pick = pickOther(6, last, roll);
        expect(Number.isInteger(pick)).toBe(true);
        expect(pick).toBeGreaterThanOrEqual(0);
        expect(pick).toBeLessThan(6);
        expect(pick).not.toBe(last);
      }
    }
    for (const last of [-1, 6, 2.5, Number.NaN]) {
      expect(pickOther(6, last, 0)).toBe(0);
      expect(pickOther(6, last, 0.999)).toBe(5);
    }
    // One thing only: that one, whatever came before.
    expect(pickOther(1, 0, 0.7)).toBe(0);
    expect(pickOther(1, null, 0.7)).toBe(0);
  });
});

describe('the greeting of the win sheet', () => {
  it('has another coat and another line each win, and comes round to all of them', () => {
    const random = seeded(2026);
    const coats = new Set<number>();
    const lines = new Set<number>();
    let last: WinGreeting | null = null;
    for (let win = 0; win < 400; win += 1) {
      const greeting = pickWinGreeting(random, last);
      expect(Number.isInteger(greeting.coat)).toBe(true);
      expect(greeting.coat).toBeGreaterThanOrEqual(0);
      expect(greeting.coat).toBeLessThan(CAT_FACES.length);
      expect(greeting.line).toBeGreaterThanOrEqual(0);
      expect(greeting.line).toBeLessThan(WIN_LINES.length);
      if (last) {
        expect(greeting.coat).not.toBe(last.coat);
        expect(greeting.line).not.toBe(last.line);
      }
      // Every coat draws as a happy head.
      expect(catHeadSvg(greeting.coat, 'happy')).toContain('<svg');
      coats.add(greeting.coat);
      lines.add(greeting.line);
      last = greeting;
    }
    expect(coats.size).toBe(CAT_FACES.length);
    expect(lines.size).toBe(WIN_LINES.length);
  });

  it('changes even when the random source is held still, as a test holds it', () => {
    for (const held of [0, 0.3, 0.5, 0.875, 0.999]) {
      let last: WinGreeting | null = null;
      for (let win = 0; win < 12; win += 1) {
        const greeting = pickWinGreeting(() => held, last);
        if (last) {
          expect(greeting.coat).not.toBe(last.coat);
          expect(greeting.line).not.toBe(last.line);
        }
        last = greeting;
      }
    }
  });

  it('takes two numbers from the source: the coat, then the line', () => {
    const numbers = [0.5, 0];
    const greeting = pickWinGreeting(() => numbers.shift() ?? 0.99, null);
    expect(numbers).toEqual([]);
    expect(greeting).toEqual({ coat: Math.floor(0.5 * CAT_FACES.length), line: 0 });
  });
});
