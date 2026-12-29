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
  // Nothing of the machine's own settings, and no upkeep: each start of git is slow on Windows when all tests run.
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(base, 'no-config') };
  const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', ...args], { cwd: site, stdio: 'ignore', env });
  git('init', '-q', '--template=');
  git('add', '-A');
  git('commit', '-q', '-m', 'x');
}

// What is checked is what the site keeps, not how fast git starts.
describe('the season files of earlier versions', { timeout: 90_000 }, () => {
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

  it('come with the page and the main files of each version, and index.html says which there are', () => {
    const release = (version: string) => {
      const site = folder(version, [`season-fall-${version}0000.js`, `index-${version}.js`, `index-${version}.css`, `puzzle.worker-${version}.js`]);
      writeFileSync(path.join(site, 'assets', `index-${version}.js`), `new Worker("./puzzle.worker-${version}.js")`);
      writeFileSync(path.join(site, 'index.html'), `<meta name="app-version" content="${version}"/><meta name="kept-versions" content=""/><script src="./assets/index-${version}.js"></script><link href="./assets/index-${version}.css">`);
      return site;
    };
    let before = release('p0');
    keepSeasons({ root: base, site: before, live: 'no-such-ref', version: 'p0', most: 3 });
    publish(before);
    for (const version of ['p1', 'p2', 'p3']) {
      const site = release(version);
      keepSeasons({ root: before, site, live: 'HEAD', version, most: 3 });
      publish(site);
      before = site;
    }
    expect(readFileSync(path.join(before, 'index.html'), 'utf8')).toContain('name="kept-versions" content="p3 p2 p1"');
    const names = [...readdirSync(before), ...readdirSync(path.join(before, 'assets'))];
    for (const version of ['p1', 'p2', 'p3']) for (const name of [`version-${version}.html`, `index-${version}.js`, `index-${version}.css`, `puzzle.worker-${version}.js`]) expect(names).toContain(name);
    expect(names.filter((name) => name.includes('p0'))).toEqual([]);
    expect(readFileSync(path.join(before, 'version-p1.html'), 'utf8')).toContain('index-p1.js');
  });

  it('do not stop a first release', () => {
    const site = folder('first', ['season-fall-aaaaaaaa.js']);
    expect(keepSeasons({ root: base, site, live: 'no-such-ref', version: 'first' })).toEqual([]);
  });
});
