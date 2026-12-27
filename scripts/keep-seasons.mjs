/**
 * Keeps the versions before this one on the site: the page of each, its main files and its season files.
 *
 * The app stays on the version a player has until Check for updates, but it fetches a season's file only when the season
 * is added. If the site had just the newest files, everyone on an older version would find the old names gone and could
 * add no season (found by TAF, 2026-12-23). `kept-seasons.json` on the site lists what each version had, newest first.
 *
 * And a browser that has not saved the game, as an iPhone that was closed too early, loads it from the site each time: it gets
 * `version-<version>.html` there, the page of the version it has (owner, 2026-12-25). index.html lists the pages there are.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** With several releases on some days this is a few weeks. A device that is farther behind gets the newest. */
export const KEPT_VERSIONS = 40;
const LIST = 'kept-seasons.json';
/** The other files a script needs, but for the main one, which every version has saved. */
const importsOf = (script) => [...script.matchAll(/from\s*["']\.\/([A-Za-z0-9_.-]+\.js)["']/g)].map(([, name]) => name).filter((name) => !name.startsWith('index-'));
const pageOf = (version) => `version-${version}.html`;
/** The main script and style of a page, and the worker its script starts. */
const mainOf = (html) => [...html.matchAll(/(?:src|href)="(?:\.\/|\/)?assets\/([^"]+)"/g)].map(([, name]) => name);
const workersOf = (script) => [...new Set(script.match(/puzzle\.worker-[A-Za-z0-9_-]+\.js/g) ?? [])];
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
  const index = path.join(site, 'index.html');
  const html = existsSync(index) ? readFileSync(index, 'utf8') : '';
  // Only a page that knows its version can be gone back to.
  if (html.includes(`name="app-version" content="${version}"`)) {
    writeFileSync(path.join(site, pageOf(version)), html);
    const main = mainOf(html).filter((name) => existsSync(path.join(assets, name)));
    const workers = main.filter((name) => name.endsWith('.js')).flatMap((name) => workersOf(readFileSync(path.join(assets, name), 'utf8')));
    now.files = [...new Set([...now.files, ...main, ...workers])];
    now.page = true;
  }

  /** Files of what is live, all read by one git: one for each file took minutes on Windows. */
  const contents = new Map();
  const load = (files) => {
    const wanted = [...new Set(files)].filter((file) => !contents.has(file));
    if (!wanted.length) return;
    const out = execFileSync('git', ['cat-file', '--batch'], { cwd: root, input: wanted.map((file) => `${live}:${file}\n`).join(''), maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'ignore'] });
    let at = 0;
    for (const file of wanted) {
      const end = out.indexOf(10, at);
      const [, kind, size] = out.subarray(at, end).toString().split(' ');
      at = end + 1;
      // "<name> missing" has nothing after it.
      if (kind !== 'blob') continue;
      contents.set(file, out.subarray(at, at + Number(size)));
      at += Number(size) + 1;
    }
  };
  const content = (file) => {
    load([file]);
    const found = contents.get(file);
    if (!found) throw new Error(`${file} is not in ${live}`);
    return found;
  };

  let before = [];
  try {
    const all = git('ls-tree', '--name-only', live, 'assets/').toString().split('\n').map((name) => path.posix.basename(name.trim()));
    const names = all.filter(isSeason);
    const read = (file) => JSON.parse(content(file).toString());
    try {
      before = read(LIST);
    } catch {
      // The first time there is no list: all that is there belongs to the version that is live.
      before = [{ version: read('version.json').version, files: names }];
    }
    before = before.filter((each) => each.version !== version).map((each) => ({ ...each, files: each.files.filter((name) => all.includes(name)) }));
    load(before.flatMap(({ version: old, files, page }) => [...files.map((name) => `assets/${name}`), ...(page ? [pageOf(old)] : [])]));
    // A season's script is no use without what it imports, whatever that is called.
    for (const each of before) {
      const needed = each.files.filter((name) => name.endsWith('.js') && isSeason(name)).flatMap((name) => importsOf(content(`assets/${name}`).toString()));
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
    writeFileSync(file, content(`assets/${name}`));
    brought.push(name);
  }
  for (const each of list.slice(1).filter(({ page }) => page)) {
    try {
      writeFileSync(path.join(site, pageOf(each.version)), content(pageOf(each.version)));
    } catch {
      each.page = false;
    }
  }
  if (now.page) writeFileSync(index, html.replace('name="kept-versions" content=""', `name="kept-versions" content="${list.filter(({ page }) => page).map((each) => each.version).join(' ')}"`));
  writeFileSync(path.join(site, LIST), JSON.stringify(list));
  return brought;
}

/** What a site folder says it keeps. */
export const keptList = (site) => JSON.parse(readFileSync(path.join(site, LIST), 'utf8'));
