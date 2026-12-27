import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, with no types
import { CORE, affected as pick, testsAt } from '../scripts/affected.mjs';

const affected = pick as (changed: string[]) => { files: string[]; grep: string }[];
const filesOf = (changed: string[]) => affected(changed).flatMap(({ files }) => files);

describe('which browser tests a change could have affected', () => {
  it('words and notes need none, and a part of the game needs its own', () => {
    expect(affected(['HANDOFF.md', 'docs/training-seeds.md', 'tests/daily.test.ts'])).toEqual([]);
    expect(filesOf(['src/daily/03/03-11.ts'])).toEqual(['tests/daily-scenes.spec.ts']);
    expect(filesOf(['src/seasons/fall/lamp-sea.ts', 'public/sprites/sea/ray.webp'])).toEqual(['tests/sea-stories.spec.ts']);
    expect(affected(['src/ui/tutorial-kit.ts'])).toEqual([{ files: ['tests/welcome.spec.ts'], grep: 'tutorial|Show me again|small phone' }]);
  });

  it('what is not known, and the page itself, play the core', () => {
    for (const file of ['src/ui/app.ts', 'index.html', 'some-new-file.xyz']) expect(affected([file]).at(-1)!.grep.split('|')).toEqual(CORE);
  });

  it('a file that is played whole is not played in part as well', () => {
    expect(affected(['src/ui/tour.ts', 'src/ui/tutorial.ts', 'tests/welcome.spec.ts:12'])).toEqual([{ files: ['tests/welcome.spec.ts'], grep: '' }]);
  });

  it('finds the test that a line is in', () => {
    const text = ["import x from 'x';", '', "test('one', () => {", '  a();', '});', '', 'for (const n of [1]) {', '  test(`two ${n}`, () => {', '    b();', '  });', '}'].join('\n');
    expect(testsAt('a.spec.ts', text, [4, 6, 9])).toEqual(['a.spec.ts:3', 'a.spec.ts:8']);
    expect(testsAt('a.spec.ts', text, [1, 4])).toEqual(['a.spec.ts']);
  });

  it('the core and the files it names are there', () => {
    const specs = readdirSync('tests').filter((name) => name.endsWith('.spec.ts'));
    const all = specs.map((name) => readFileSync(`tests/${name}`, 'utf8')).join('\n');
    for (const title of CORE) expect(all).toContain(title);
    for (const [, name] of readFileSync('scripts/affected.mjs', 'utf8').matchAll(/spec\('([a-z-]+)'\)/g)) expect(specs).toContain(`${name}.spec.ts`);
  });
});
