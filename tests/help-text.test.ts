import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { TAF_LEVEL_NAMES } from '../src/game/taf-levels';
import { DIFFICULTY_PRESETS } from '../src/game/types';
import { SHUFFLE_EFFECT_LABELS, WIN_EFFECT_LABELS } from '../src/ui/settings';

/** Game Information names things by what the buttons and switches say: a renamed or removed one must not linger there. */
const words = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

async function page(): Promise<{ html: string; help: string; rest: string }> {
  const html = await readFile(path.join(process.cwd(), 'index.html'), 'utf8');
  const start = html.indexOf('id="help-dialog"');
  const end = html.indexOf('</dialog>', start);
  return { html, help: html.slice(start, end), rest: words(html.slice(0, start) + html.slice(end)) };
}

describe('Game Information', () => {
  it('names only buttons, menu items and settings that are there', async () => {
    const { help, rest } = await page();
    const app = await readFile(path.join(process.cwd(), 'src/ui/app.ts'), 'utf8');
    // Not names of the game's own: opening words, sample values, and what browsers call their menus.
    const other = new Set([
      'You’ll never be forced to guess.', 'Install app', 'Add to Home screen', 'Add to Home Screen', 'Share',
      'File &gt; Add to Dock', 'Android:', 'iPhone or iPad:',
    ]);
    const named = [...help.matchAll(/<strong(?: class="thing")?(?: id="([^"]*)")?>([^<]*)<\/strong>/g)]
      .filter(([, id]) => !id)
      .map(([, , name]) => name!.replace(/\s+/g, ' ').trim())
      .filter((name) => !other.has(name));
    expect(named.length).toBeGreaterThan(15);
    const editor = await readFile(path.join(process.cwd(), 'src/ui/theme-editor.ts'), 'utf8');
    const tour = await readFile(path.join(process.cwd(), 'src/ui/tour.ts'), 'utf8');
    for (const name of named) {
      expect(rest.includes(name) || app.includes(name) || editor.includes(name) || tour.includes(name), name).toBe(true);
    }
  });

  it('lists every size and level by name', async () => {
    const text = words((await page()).help);
    for (const { name } of DIFFICULTY_PRESETS) expect(text).toContain(name);
    for (const name of Object.values(TAF_LEVEL_NAMES)) expect(text).toContain(name);
  });

  it('has the order for a new player on a phone (owner, 2026-12-31), and what the tutorial covers on a page of its own', async () => {
    const { html, help } = await page();
    const heads = [...help.matchAll(/<h3>([^<]*)<\/h3>/g)].map(([, name]) => name);
    expect(heads).toEqual([
      'Choosing a puzzle', 'Zoom', 'Hint', 'Check', 'Bookmark', 'Music and sound', 'Colors and seasons', 'Make it comfortable', 'High scores', 'Winning', 'Sharing', 'More information',
    ]);
    expect(help.indexOf('never be forced to guess')).toBeGreaterThan(help.indexOf('<h3>Zoom<'));
    expect(help.indexOf('never be forced to guess')).toBeLessThan(help.indexOf('<h3>Hint<'));
    const start = html.indexOf('id="rules-dialog"');
    const rules = html.slice(start, html.indexOf('</dialog>', start));
    expect([...rules.matchAll(/<h3>([^<]*)<\/h3>/g)].map(([, name]) => name)).toEqual(['The goal', 'Marking tiles', 'Computer/desktop']);
    for (const head of ['The goal', 'Marking tiles', 'Computer/desktop']) expect(heads).not.toContain(head);
  });

  it('does not bring back what was taken out', async () => {
    const text = words((await page()).help);
    for (const gone of ['logic rating', 'Logic', 'Enter score', 'Speed scores', 'simplest', 'Show me again', 'Hide top bar', 'fastest 10', 'Restart this puzzle', 'Select Tracks', 'Looking back']) expect(text).not.toContain(gone);
  });
});

describe('the effect menus', () => {
  it('offer only effects the game can play, under their own names', async () => {
    const { html } = await page();
    const menu = (id: string) => {
      const start = html.indexOf(`<select id="${id}"`);
      expect(start).toBeGreaterThan(0);
      const list = html.slice(start, html.indexOf('</select>', start));
      return [...list.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)</g)].map(([, value, label]) => [value!, label!.trim()] as const);
    };
    for (const [id, labels] of [['win-effect', WIN_EFFECT_LABELS], ['shuffle-effect', SHUFFLE_EFFECT_LABELS]] as const) {
      const options = menu(id);
      expect(options.length).toBeGreaterThan(5);
      for (const [value, label] of options) expect((labels as Record<string, string>)[value], `${id}: ${label}`).toBeDefined();
    }
  });
});
