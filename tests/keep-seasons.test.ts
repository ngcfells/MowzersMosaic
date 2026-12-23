import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, with no types
import { keepSeasons, keptList } from '../scripts/keep-seasons.mjs';

const base = mkdtempSync(path.join(tmpdir(), 'mosaic-keep-'));
afterAll(() => rmSync(base, { recursive: true, force: true }));

/** A published folder of one version, with a git commit of its own as gh-pages has. */
function folder(version: string, files: string[]): string {
  const site = path.join(base, version);
  mkdirSync(path.join(site, 'assets'), { recursive: true });
  for (const name of files) writeFileSync(path.join(site, 'assets', name), `${version} ${name}`);
  writeFileSync(path.join(site, 'version.json'), JSON.stringify({ version }));
  return site;
}
function publish(site: string): void {
  const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid', ...args], { cwd: site, stdio: 'ignore' });
  git('init', '-q');
  git('add', '-A');
  git('commit', '-q', '-m', 'x');
}

describe('the season files of earlier versions', () => {
  it('stay with what they import, whatever that is called', () => {
    const before = folder('w0', ['season-fall-00000000.js', 'sea-art-00000000.js', 'other-00000000.js', 'index-00000000.js']);
    writeFileSync(path.join(before, 'assets', 'season-fall-00000000.js'), 'import{a}from"./index-00000000.js";import{b}from"./sea-art-00000000.js";');
    publish(before);
    const site = folder('w1', ['season-fall-00000001.js']);
    keepSeasons({ root: before, site, live: 'HEAD', version: 'w1' });
    expect(readdirSync(path.join(site, 'assets')).sort()).toEqual(['sea-art-00000000.js', 'season-fall-00000000.js', 'season-fall-00000001.js']);
  });

  it('stay on the site, version after version, up to a limit', () => {
    let before = folder('v0', ['season-fall-00000000.js', 'season-kit-00000000.js', 'index-00000000.js']);
    publish(before);
    for (let index = 1; index <= 3; index += 1) {
      const name = `season-fall-${String(index).padStart(8, '0')}.js`;
      const site = folder(`v${index}`, [name]);
      keepSeasons({ root: before, site, live: 'HEAD', version: `v${index}`, most: 3 });
      if (index === 1) {
        expect(readdirSync(path.join(site, 'assets')).sort()).toEqual(['season-fall-00000000.js', 'season-fall-00000001.js', 'season-kit-00000000.js']);
        expect(readFileSync(path.join(site, 'assets', 'season-fall-00000000.js'), 'utf8')).toBe('v0 season-fall-00000000.js');
      }
      publish(site);
      before = site;
    }
    expect(keptList(before)).toHaveLength(3);
    const names = readdirSync(path.join(before, 'assets'));
    expect(names).toHaveLength(3);
    expect(names).not.toContain('season-fall-00000000.js');
  });

  it('do not stop a first release', () => {
    const site = folder('first', ['season-fall-aaaaaaaa.js']);
    expect(keepSeasons({ root: base, site, live: 'no-such-ref', version: 'first' })).toEqual([]);
  });
});
