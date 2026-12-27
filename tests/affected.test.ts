import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, with no types
import { CORE, affected as pick, testsAt, withoutTutorial } from '../scripts/affected.mjs';

const affected = pick as (changed: string[]) => string;
/** Would Playwright play a test with this title of this file? */
const plays = (changed: string[], file: string, title: string) => affected(changed) !== '' && new RegExp(affected(changed)).test(`phone ${file}.spec.ts ${title}`);

describe('which browser tests a change could have affected', () => {
  it('words and notes need none, and a part of the game needs its own', () => {
    expect(affected(['HANDOFF.md', 'docs/training-seeds.md', 'tests/daily.test.ts'])).toBe('');
    expect(affected(['src/daily/03/03-11.ts'])).toBe('daily-scenes\\.spec\\.ts ');
    expect(affected(['src/seasons/fall/lamp-sea.ts', 'public/sprites/sea/ray.webp'])).toBe('sea-stories\\.spec\\.ts ');
    expect(plays(['src/ui/tutorial-kit.ts'], 'welcome', 'the board and its words fit a small phone')).toBe(true);
    expect(plays(['src/ui/tutorial-kit.ts'], 'welcome', 'the first board is Medium')).toBe(false);
    expect(plays(['src/ui/tutorial-kit.ts'], 'fit', 'all of it on a small phone')).toBe(false);
  });

  it('what is not known, and the page itself, play the core', () => {
    for (const file of ['src/ui/app.ts', 'index.html', 'some-new-file.xyz']) expect(affected([file]).split('|')).toEqual(CORE);
  });

  it('a file that is played whole is not played in part as well', () => {
    expect(affected(['src/ui/tour.ts', 'src/ui/tutorial.ts', 'tests/welcome.spec.ts:page 2'])).toBe('welcome\\.spec\\.ts ');
  });

  it('a changed test is played, and no other of its file', () => {
    expect(plays(['tests/welcome.spec.ts:page .* of it'], 'welcome', 'page 2 of it')).toBe(true);
    expect(plays(['tests/welcome.spec.ts:page .* of it'], 'welcome', 'the tour')).toBe(false);
    expect(plays(['tests/welcome.spec.ts:page .* of it'], 'fit', 'page 2 of it')).toBe(false);
  });

  it('knows when only the tutorial changed in the style sheet', () => {
    const css = ".cell { color: red; } .tutorial-tile .cell, .tutorial-board .cell { color: blue; } @media (width < 9px) { .tutorial-page { top: 0; } } @keyframes tutorial-pop { from { top: 0; } to { top: 1px; } }";
    const same = (other: string) => withoutTutorial(other) === withoutTutorial(css);
    expect(same(css.replace('blue', 'green').replace('1px', '2px').replace('top: 0', 'top: 5px'))).toBe(true);
    expect(same(`${css}\n/* A note. */\n.tutorial-new {\n  top: 0;\n}\n`)).toBe(true);
    expect(same(css.replace('red', 'green'))).toBe(false);
    expect(same(css.replace('.tutorial-board .cell', '.win'))).toBe(false);
    expect(same(`${css} .win { top: 0; }`)).toBe(false);
  });

  it('finds the test that a line is in', () => {
    const text = ["import x from 'x';", '', "test('one', () => {", '  a();', '});', '', 'for (const n of [1]) {', '  test(`two ${n}`, () => {', '    b();', '  });', '}'].join('\n');
    expect(testsAt('a.spec.ts', text, [4, 6, 9])).toEqual(['a.spec.ts:one', 'a.spec.ts:two .*']);
    expect(testsAt('a.spec.ts', text, [1, 4])).toEqual(['a.spec.ts']);
  });

  it('the core and the files it names are there', () => {
    const specs = readdirSync('tests').filter((name) => name.endsWith('.spec.ts'));
    const all = specs.map((name) => readFileSync(`tests/${name}`, 'utf8')).join('\n');
    for (const title of CORE) expect(all).toContain(title);
    for (const [, name] of readFileSync('scripts/affected.mjs', 'utf8').matchAll(/spec\('([a-z-]+)'\)/g)) expect(specs).toContain(`${name}.spec.ts`);
  });
});
