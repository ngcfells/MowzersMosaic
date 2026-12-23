/**
 * Keeps the season files of the versions before this one on the site.
 *
 * The app stays on the version a player has until Check for updates, but it fetches a season's file only when the season
 * is added. If the site had just the newest files, everyone on an older version would find the old names gone and could
 * add no season (found by TAF, 2026-12-23). `kept-seasons.json` on the site lists what each version had, newest first.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const KEPT_VERSIONS = 15;
const LIST = 'kept-seasons.json';
/** The other files a script needs, but for the main one, which every version has saved. */
const importsOf = (script) => [...script.matchAll(/from\s*["']\.\/([A-Za-z0-9_.-]+\.js)["']/g)].map(([, name]) => name).filter((name) => !name.startsWith('index-'));
const isSeason = (name) => /^season-[A-Za-z0-9_-]+\.(?:js|css)$/.test(name);

/**
 * `site` is the folder that will be published, with the new version in it. `live` is a git ref of what is published
 * now. Returns the names of the files that were brought over.
 */
export function keepSeasons({ root, site, live, version, most = KEPT_VERSIONS }) {
  const git = (...args) => execFileSync('git', args, { cwd: root, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
  const assets = path.join(site, 'assets');
  mkdirSync(assets, { recursive: true });
  const now = { version, files: readdirSync(assets).filter(isSeason) };

  let before = [];
  try {
    const all = git('ls-tree', '--name-only', live, 'assets/').toString().split('\n').map((name) => path.posix.basename(name.trim()));
    const names = all.filter(isSeason);
    const read = (file) => JSON.parse(git('show', `${live}:${file}`).toString());
    try {
      before = read(LIST);
    } catch {
      // The first time there is no list: all that is there belongs to the version that is live.
      before = [{ version: read('version.json').version, files: names }];
    }
    before = before.filter((each) => each.version !== version).map((each) => ({ version: each.version, files: each.files.filter((name) => all.includes(name)) }));
    // A season's script is no use without what it imports, whatever that is called.
    for (const each of before) {
      const needed = each.files.filter((name) => name.endsWith('.js')).flatMap((name) => importsOf(git('show', `${live}:assets/${name}`).toString()));
      each.files = [...new Set([...each.files, ...needed.filter((name) => all.includes(name))])];
    }
  } catch {
    // Nothing published yet, or not to be read: this version goes up alone.
    before = [];
  }

  const list = [now, ...before].slice(0, most);
  const brought = [];
  for (const name of new Set(list.flatMap(({ files }) => files))) {
    const file = path.join(assets, name);
    if (existsSync(file)) continue;
    writeFileSync(file, git('show', `${live}:assets/${name}`));
    brought.push(name);
  }
  writeFileSync(path.join(site, LIST), JSON.stringify(list));
  return brought;
}

/** What a site folder says it keeps. */
export const keptList = (site) => JSON.parse(readFileSync(path.join(site, LIST), 'utf8'));
