/**
 * `node scripts/live.mjs <site> <dist>`: waits until a player's device can get this build from the site, and only then says LIVE
 * (owner, 2026-12-27). It asks as the game does: the version, the page at its plain address (a copy that the network keeps would
 * be the old one), the worker, and every script and style of the build.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const [site, dist] = process.argv.slice(2);
const EVERY = 5_000;
const MOST = 8 * 60_000;
const read = (name) => readFileSync(path.join(dist, name));
const { version } = JSON.parse(read('version.json').toString());
const same = async (name) => {
  const response = await fetch(site + name, { cache: 'no-store' });
  return response.ok && Buffer.from(await response.arrayBuffer()).equals(read(name));
};

/** What is not there yet, or nothing. */
async function missing(assets) {
  const answer = await fetch(`${site}version.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!answer.ok || (await answer.json()).version !== version) return 'version.json';
  // The deploy writes the list of kept versions into the page, so it is not the same byte for byte.
  const page = await (await fetch(site, { cache: 'no-store' })).text();
  if (!page.includes(`name="app-version" content="${version}"`)) return 'the page';
  if (!(await same('sw.js'))) return 'sw.js';
  while (assets.length) {
    const some = assets.slice(0, 16);
    const there = await Promise.all(some.map(same));
    if (there.includes(false)) return some[there.indexOf(false)];
    assets.splice(0, 16);
  }
  return '';
}

const started = Date.now();
const assets = readdirSync(path.join(dist, 'assets')).filter((name) => /\.(js|css)$/.test(name)).map((name) => `assets/${name}`);
for (let last = ''; ; await new Promise((go) => setTimeout(go, EVERY))) {
  const wants = await missing(assets).catch((error) => String(error));
  const seconds = Math.round((Date.now() - started) / 1000);
  if (!wants) {
    console.log(`LIVE: ${version}, a device can get all of it (after ${seconds} s)`);
    break;
  }
  if (wants !== last) console.log(`${seconds} s: waiting for ${wants}`);
  last = wants;
  if (Date.now() - started > MOST) {
    console.log(`not live yet: ${wants}`);
    process.exit(1);
  }
}
