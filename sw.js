// The worker script stays the same on every deploy, so opening the app does not
// install new files. Check for updates asks this worker to refresh its cache.

const CACHE = 'mosaic-plus-app';
const NEXT_CACHE = `${CACHE}-next`;

// Every path is relative to the folder this worker is served from, so the app
// works at a site root or under a sub-folder (such as GitHub Pages' /MowzersMosaic/).
const ROOT = new URL('./', self.location.href);
const at = (path) => new URL(path, ROOT).href;
const INDEX = at('index.html');
const MUSIC_PATH = new URL('music/', ROOT).pathname;
// The update check must always ask the server, never a saved copy.
const VERSION_PATH = new URL('version.json', ROOT).pathname;
const MANIFEST_PATH = new URL('manifest.webmanifest', ROOT).pathname;

const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icon.svg',
  'icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'fonts/atkinson-hyperlegible-400.woff2',
  'fonts/atkinson-hyperlegible-700.woff2',
  'sounds/cow-moo.mp3',
  'sounds/goat-bleat.mp3',
  'sounds/horse-neigh.mp3',
  'sounds/horses-gallop.mp3',
  'sounds/person-yell.mp3',
  'sounds/cat-yowl.mp3',
  'sounds/cat-purr.mp3',
  'sounds/mice-snicker.mp3',
  'sounds/biplane-engine.mp3',
  'sounds/paw-smack.mp3',
  'sounds/cat-meow-1.mp3',
  'sounds/cat-meow-2.mp3',
  'sounds/cat-meow-3.mp3',
  'sounds/cat-meow-4.mp3',
  'sounds/cat-meow-5.mp3',
  'sounds/cat-trill-1.mp3',
  'sounds/cat-trill-2.mp3',
  'sounds/kitten-mew-1.mp3',
  'sounds/kitten-mew-2.mp3',
  'sounds/cat-chitter.mp3',
  'sounds/fanfare.mp3',
  'sprites/grumpy-crab.webp',
  'sprites/pearl-crab.webp',
  'sprites/snail-cat.webp',
  'sprites/reef-weed.webp',
  'sprites/reef-coral-1.webp',
  'sprites/reef-coral-2.webp',
  'sprites/reef-coral-3.webp',
  'sprites/sea/fright-grumpy.webp',
  'sprites/sea/fright-pearl.webp',
  'sprites/sea/mood-snail-startled.webp',
  'sprites/sea/mood-snail-content.webp',
  'sprites/sea/mood-snail-sly.webp',
  'sprites/sea/mood-grumpy-soft.webp',
  'sprites/sea/mood-grumpy-smug.webp',
  'sprites/sea/mood-grumpy-asleep.webp',
  'sprites/sea/mood-grumpy-closed.webp',
  'sprites/sea/mood-pearl-pleased.webp',
  'sprites/sea/mood-pearl-closed.webp',
  'sprites/sea/mood-hermit-fright.webp',
  'sprites/sea/mood-hermit-glad.webp',
  'sprites/sea/mood-hermit-closed.webp',
  'sprites/sea/mood-octo-wide.webp',
  'sprites/sea/mood-octo-tender.webp',
  'sprites/fourth/mood-bar-brow.webp',
  'sprites/fourth/mood-puffer-panic.webp',
  'sprites/fourth/mood-cat-narrow.webp',
  'sprites/fourth/mood-cuttle-1-shock.webp',
  'sprites/fourth/mood-cuttle-2-shock.webp',
  'sprites/fourth/mood-cuttle-3-shock.webp',
  'sprites/fourth/mood-beagle-happy.webp',
  'sprites/fourth/mood-bulldog-happy.webp',
  'sprites/fourth/mood-corgi-happy.webp',
  'sprites/fourth/mood-captain-happy.webp',
  'sprites/fourth/mood-kitten-robe-unmoved.webp',
  'sprites/fourth/mood-kitten-robe-2-unmoved.webp',
  'sprites/fourth/mood-kitten-bat-unmoved.webp',
  'sprites/sea/mood-round-panic.webp',
  'sprites/yule-log.webp',
  'sprites/fourth/band-fiddle.webp',
  'sprites/fourth/band-fiddle-bow.webp',
  'sprites/fourth/band-horn.webp',
  'sprites/fourth/band-horn-2.webp',
  'sprites/fourth/bg-deep.webp',
  'sprites/fourth/bg-dunes.webp',
  'sprites/fourth/bg-hall.webp',
  'sprites/fourth/bg-space.webp',
  'sprites/fourth/bg-tavern.webp',
  'sprites/fourth/bg-throne.webp',
  'sprites/fourth/butler.webp',
  'sprites/fourth/cat-helmet.webp',
  'sprites/fourth/cat-helmet-arms.webp',
  'sprites/fourth/cat-tree-walker.webp',
  'sprites/fourth/cat-tree-walker-leg-far.webp',
  'sprites/fourth/cat-tree-walker-leg-near.webp',
  'sprites/fourth/cuttle-1.webp',
  'sprites/fourth/cuttle-2.webp',
  'sprites/fourth/cuttle-3.webp',
  'sprites/fourth/dog-beagle.webp',
  'sprites/fourth/dog-beagle-arms.webp',
  'sprites/fourth/dog-bulldog.webp',
  'sprites/fourth/dog-bulldog-arms.webp',
  'sprites/fourth/dog-captain.webp',
  'sprites/fourth/dog-captain-arms.webp',
  'sprites/fourth/dog-corgi.webp',
  'sprites/fourth/dog-corgi-arms.webp',
  'sprites/fourth/eel-blue.webp',
  'sprites/fourth/eel-blue-2.webp',
  'sprites/fourth/eel-red.webp',
  'sprites/fourth/eel-red-2.webp',
  'sprites/fourth/folk-emperor.webp',
  'sprites/fourth/folk-master.webp',
  'sprites/fourth/folk-princess.webp',
  'sprites/fourth/ink-puff.webp',
  'sprites/fourth/kitten-bat.webp',
  'sprites/fourth/kitten-bat-arm.webp',
  'sprites/fourth/kitten-robe.webp',
  'sprites/fourth/kitten-robe-2.webp',
  'sprites/fourth/kitten-robe-2-arms.webp',
  'sprites/fourth/kitten-robe-arms.webp',
  'sprites/fourth/manta-ship.webp',
  'sprites/fourth/manta-ship-wing-far.webp',
  'sprites/fourth/manta-ship-wing-near.webp',
  'sprites/fourth/mantis.webp',
  'sprites/fourth/mantis-arm.webp',
  'sprites/fourth/mantis-arm-out.webp',
  'sprites/fourth/mantis-eye-far.webp',
  'sprites/fourth/mantis-eye-near.webp',
  'sprites/fourth/medal.webp',
  'sprites/fourth/nautilus-ship.webp',
  'sprites/fourth/octo-barkeep.webp',
  'sprites/fourth/pearl-moon.webp',
  'sprites/fourth/puffer.webp',
  'sprites/fourth/puffer-puffed.webp',
  'sprites/fourth/seahorse.webp',
  'sprites/fourth/ship-1.webp',
  'sprites/fourth/ship-2.webp',
  'sprites/fourth/ship-3.webp',
  'sprites/fourth/storm-cloud.webp',
  'sprites/fourth/sun-big.webp',
  'sprites/fourth/sun-small.webp',
  'sprites/fourth/throne.webp',
  'sprites/fourth/urchin-moon.webp',
  'sprites/fourth/urchin-spine.webp',
  'sprites/fourth/yarn-moon.webp',
  'sprites/anemone-foot.webp',
  'sprites/anemone-arm-1.webp',
  'sprites/anemone-arm-2.webp',
  'sprites/anemone-arm-3.webp',
  'sprites/fish-1.webp',
  'sprites/fish-2.webp',
  'sprites/fish-3.webp',
  'sprites/fish-4.webp',
  'sprites/fish-5.webp',
  'sprites/fish-6.webp',
  'sprites/sea/anemone-plume.webp',
  'sprites/sea/anemone-tube-tall.webp',
  'sprites/sea/ball-beach.webp',
  'sprites/sea/bead-ring.webp',
  'sprites/sea/bean.webp',
  'sprites/sea/bean-box.webp',
  'sprites/sea/biscuit-pie.webp',
  'sprites/sea/blue-button.webp',
  'sprites/sea/catfish-black.webp',
  'sprites/sea/catfish.webp',
  'sprites/sea/clam-asleep.webp',
  'sprites/sea/coin-gold.webp',
  'sprites/sea/conch.webp',
  'sprites/sea/wrestle-grumpy-hold.webp',
  'sprites/sea/wrestle-grumpy-lean.webp',
  'sprites/sea/wrestle-grumpy-slam.webp',
  'sprites/sea/wrestle-hermit-hold.webp',
  'sprites/sea/wrestle-hermit-lean.webp',
  'sprites/sea/wrestle-hermit-slam.webp',
  'sprites/sea/wrestle-pearl-hold.webp',
  'sprites/sea/wrestle-pearl-lean.webp',
  'sprites/sea/wrestle-pearl-slam.webp',
  'sprites/sea/wrestle-rock.webp',
  'sprites/sea/wrestle-shrimp-grumpy-hold.webp',
  'sprites/sea/wrestle-shrimp-grumpy-lean.webp',
  'sprites/sea/wrestle-shrimp-grumpy-slam.webp',
  'sprites/sea/wrestle-shrimp-hermit-hold.webp',
  'sprites/sea/wrestle-shrimp-hermit-lean.webp',
  'sprites/sea/wrestle-shrimp-hermit-slam.webp',
  'sprites/sea/wrestle-shrimp-pearl-hold.webp',
  'sprites/sea/wrestle-shrimp-pearl-lean.webp',
  'sprites/sea/wrestle-shrimp-pearl-slam.webp',
  'sprites/sea/wrestle-shrimp-wins.webp',
  'sprites/sea/xenia-a-closed.webp',
  'sprites/sea/xenia-a-open.webp',
  'sprites/sea/xenia-b-closed.webp',
  'sprites/sea/xenia-b-open.webp',
  'sprites/sea/xenia-c-closed.webp',
  'sprites/sea/xenia-c-open.webp',
  'sprites/sea/xenia-d-closed.webp',
  'sprites/sea/xenia-d-open.webp',
  'sprites/sea/xenia-e-closed.webp',
  'sprites/sea/xenia-e-open.webp',
  'sprites/sea/xenia-stalks.webp',
  'sprites/sea/cowfish.webp',
  'sprites/sea/crown-midsummer.webp',
  'sprites/sea/dragon-cloth.webp',
  'sprites/sea/dragon-head.webp',
  'sprites/sea/dragon-tail.webp',
  'sprites/sea/dreidel.webp',
  'sprites/sea/drum-barrel.webp',
  'sprites/sea/drum-djembe.webp',
  'sprites/sea/drum-star.webp',
  'sprites/sea/duster-fan.webp',
  'sprites/sea/duster-tubes-tall.webp',
  'sprites/sea/egg-cowrie.webp',
  'sprites/sea/egg-sponge.webp',
  'sprites/sea/egg-urchin.webp',
  'sprites/sea/envelope-red.webp',
  'sprites/sea/face-brain.webp',
  'sprites/sea/face-sponge.webp',
  'sprites/sea/face-urchin.webp',
  'sprites/sea/feather-rosette.webp',
  'sprites/sea/feather-star-perch.webp',
  'sprites/sea/flag-pole.webp',
  'sprites/sea/garden-eel.webp',
  'sprites/sea/hat-bunny.webp',
  'sprites/sea/hat-cap.webp',
  'sprites/sea/hat-cone.webp',
  'sprites/sea/hat-green.webp',
  'sprites/sea/hat-horns.webp',
  'sprites/sea/hat-jester.webp',
  'sprites/sea/hat-straw.webp',
  'sprites/sea/hat-stripes.webp',
  'sprites/sea/hat-tricorn.webp',
  'sprites/sea/hat-witch.webp',
  'sprites/sea/heart-urchin.webp',
  'sprites/sea/hermit.webp',
  'sprites/sea/jelly-blossom.webp',
  'sprites/sea/jelly-bone.webp',
  'sprites/sea/jelly-flowerhat.webp',
  'sprites/sea/jelly-ghost.webp',
  'sprites/sea/jelly-gold.webp',
  'sprites/sea/jelly-heart.webp',
  'sprites/sea/jelly-lantern.webp',
  'sprites/sea/jelly-moon.webp',
  'sprites/sea/jelly-parasol.webp',
  'sprites/sea/jelly-pinata.webp',
  'sprites/sea/jelly-skull.webp',
  'sprites/sea/jelly-star.webp',
  'sprites/sea/kelp-blade.webp',
  'sprites/sea/kelp-strand.webp',
  'sprites/sea/marigold-anemone.webp',
  'sprites/sea/marigold-coral.webp',
  'sprites/sea/marigold-star.webp',
  'sprites/sea/marigold-worms.webp',
  'sprites/sea/nudibranch.webp',
  'sprites/sea/octo-rock.webp',
  'sprites/sea/octopus.webp',
  'sprites/sea/plankton-star.webp',
  'sprites/sea/pot-gold.webp',
  'sprites/sea/puffer-plain.webp',
  'sprites/sea/puffer-round.webp',
  'sprites/sea/pumpkin-anemone.webp',
  'sprites/sea/pumpkin-brain.webp',
  'sprites/sea/pumpkin-cups.webp',
  'sprites/sea/pumpkin-sponge.webp',
  'sprites/sea/pumpkin-urchin.webp',
  'sprites/sea/ray-wing.webp',
  'sprites/sea/ray.webp',
  'sprites/sea/rose-anemone.webp',
  'sprites/sea/sand-dollar.webp',
  'sprites/sea/sand-tower.webp',
  'sprites/sea/sea-fan.webp',
  'sprites/sea/sea-lily.webp',
  'sprites/sea/sea-pen.webp',
  'sprites/sea/sea-pillar.webp',
  'sprites/sea/sea-star.webp',
  'sprites/sea/seadragon.webp',
  'sprites/sea/seagrass-tuft.webp',
  'sprites/sea/seahorse-plain.webp',
  'sprites/sea/shell-bowl.webp',
  'sprites/sea/shell-candy.webp',
  'sprites/sea/shell-float.webp',
  'sprites/sea/shell-moon.webp',
  'sprites/sea/shell-open.webp',
  'sprites/sea/shell-parcel.webp',
  'sprites/sea/shell-top.webp',
  'sprites/sea/shell-whelk.webp',
  'sprites/sea/shrimp.webp',
  'sprites/sea/snow-sponge.webp',
  'sprites/sea/sponge-tulip.webp',
  'sprites/sea/sulk-grumpy.webp',
  'sprites/sea/sulk-hermit.webp',
  'sprites/sea/sulk-pearl.webp',
  'sprites/sea/table-coral.webp',
  'sprites/sea/torpedo.webp',
  'sprites/sea/torpedo-cradle.webp',
  'sprites/sea/torpedo-prop.webp',
  'sprites/sea/toy-fish.webp',
  'sprites/sea/turtle-body.webp',
  'sprites/sea/turtle-flipper.webp',
  'sprites/sea/turtle.webp',
  'sprites/sea/weed-clover.webp',
  'sprites/sea/weed-dulse.webp',
  'sprites/sea/whale.webp',
].map(at);

const DOCS = [
  'LICENSE.txt',
  'NOTICE.txt',
  'THIRD_PARTY_NOTICES.txt',
  'music/CREDITS.txt',
  'sounds/CC0-1.0.txt',
  'sounds/CREDITS.txt',
].map(at);


/** What the build says about its files: a fingerprint for each path (vite.config.ts). Empty when the site has no such list. */
const LIST = at('files.json');
const pathOf = (url) => url.slice(ROOT.href.length);

async function siteList() {
  try {
    const response = await fetch(`${LIST}?t=${Date.now()}`, { cache: 'no-store' });
    const list = response.ok ? await response.json() : null;
    return list && typeof list === 'object' ? list : {};
  } catch {
    return {};
  }
}

async function savedList(cache) {
  try {
    return (await (await cache.match(LIST))?.json()) ?? {};
  } catch {
    return {};
  }
}

async function fingerprint(response) {
  const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', await response.arrayBuffer()));
  return Array.from(sum.subarray(0, 6), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Whether the live cache has this file as the site has it now. A copy from before there was a list is measured. */
async function isSaved(live, url, mark, saved) {
  if (!mark) return false;
  const known = saved[pathOf(url)];
  if (known && known !== mark) return false;
  const response = await live.match(url);
  if (!response) return false;
  if (known) return true;
  try {
    return (await fingerprint(response)) === mark;
  } catch {
    return false;
  }
}

/**
 * Brings the files of the site's version into `cache`, but for those that `live` has already: an update fetches what
 * changed, and not 200 files each time (owner, 2026-12-24: it took 17 seconds). Returns every address the version uses.
 */
async function precacheInto(cache, live, own = null) {
  const [list, saved] = await Promise.all([siteList(), savedList(live)]);
  const wanted = new Set([ROOT.href, INDEX, LIST]);
  const bring = async (url) => {
    wanted.add(url);
    const mark = list[pathOf(url)];
    if (await isSaved(live, url, mark, saved)) return;
    // The fingerprint in the address gets past every copy of the old file on the way.
    const response = await (mark ? fetch(`${url}?v=${mark}`) : fetch(url, { cache: 'no-cache' }));
    if (!response.ok) throw new Error(`Could not load ${url}: ${response.status}`);
    await cache.put(url, response);
  };
  const page = (async () => {
    if (own) return own;
    const response = await fetch(INDEX, { cache: 'reload' });
    if (!response.ok) throw new Error(`Could not load ${INDEX}: ${response.status}`);
    return response;
  })();
  // Music is not part of the first download. Each track is saved when the
  // player first plays it, so the install stays small on a phone connection.
  const [response] = await Promise.all([
    page,
    ...SHELL.filter((url) => !wanted.has(url)).map(bring),
    // Keep the license and credit files offline when the host provides them.
    ...DOCS.map((url) =>
      bring(url).catch(() => {
        // A missing legal file must not block the app. It is asked for again next time.
        delete list[pathOf(url)];
      }),
    ),
  ]);
  const html = await response.clone().text();

  // Vite writes asset links as "./assets/..." (relative build) or "/assets/...". Their names change with what is in them.
  const assets = Array.from(
    html.matchAll(/(?:src|href)="((?:\.\/|\/)?assets\/[^"]+)"/g),
    (match) => match[1],
  )
    .filter(Boolean)
    .map((path) => (path.startsWith('/') ? new URL(path, self.location.origin).href : at(path)));
  const bringAsset = async (url) => {
    wanted.add(url);
    if (!(await live.match(url))) await cache.add(url);
  };

  await Promise.all(
    assets.map(async (url) => {
      try {
        await bringAsset(url);
        if (!url.endsWith('.js')) return;
        // Vite hashes the worker filename. It is referenced by the main bundle, not
        // index.html, so read the bundle and keep that file for offline play.
        const script = await ((await cache.match(url)) ?? (await live.match(url))).text();
        for (const worker of script.matchAll(/puzzle\.worker-[A-Za-z0-9_-]+\.js/g)) await bringAsset(new URL(worker[0], url).href);
      } catch {
        // One missing asset should not stop the rest of the cache.
      }
    }),
  );
  // The page and the list come last: they say that all the others are there.
  await cache.put(LIST, new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } }));
  await cache.put(ROOT.href, response.clone());
  await cache.put(INDEX, response);
  return wanted;
}

/**
 * The page of the version this device has, when the site has gone on since: a phone may have stopped the first save half-way,
 * and what is saved now must be the version the player has, not the newest (src/ui/own-version.ts notes it).
 */
async function ownPage() {
  try {
    const note = await (await caches.open('mosaic-plus-own')).match(at('own-version'));
    const version = note ? await note.text() : '';
    if (!/^[0-9A-Za-z._-]{1,40}$/.test(version)) return null;
    const response = await fetch(at(`version-${version}.html`), { cache: 'reload' });
    // Some servers answer a missing file with their front page.
    return response.ok && (await response.clone().text()).includes(`name="app-version" content="${version}"`) ? response : null;
  } catch {
    return null;
  }
}

/** The files of a season's piece (src/seasons/load.ts), and what the seasons share, found by name in the main script. */
function seasonFiles(script, base, id) {
  const names = script.match(/season-[A-Za-z0-9_-]+\.(?:js|css)/g) ?? [];
  return [...new Set(names)].filter((name) => name.startsWith(`season-${id}-`) || name.startsWith('season-kit-')).map((name) => new URL(name, base).href);
}

/** Saves a season for offline play. The main scripts are already in the cache. */
async function saveSeason(cache, id) {
  for (const request of await cache.keys()) {
    if (!/\/assets\/index-[^/]+\.js$/.test(new URL(request.url).pathname)) continue;
    const script = await (await cache.match(request)).text();
    for (const url of seasonFiles(script, request.url, id)) {
      if (!(await cache.match(url))) await cache.add(url);
    }
  }
}

/** The seasons a cache holds. */
async function savedSeasons(cache) {
  const ids = (await cache.keys()).map(({ url }) => /\/assets\/season-(.+)-[A-Za-z0-9_-]{8}\.js$/.exec(new URL(url).pathname)?.[1]);
  return [...new Set(ids.filter((id) => id && id !== 'kit'))];
}

async function refreshCache() {
  await caches.delete(NEXT_CACHE);
  const next = await caches.open(NEXT_CACHE);
  const live = await caches.open(CACHE);
  let wanted;
  try {
    wanted = await precacheInto(next, live);
    // A season the player has saved comes along in its new version, or it would be gone offline.
    const ids = await savedSeasons(live);
    for (const main of [...wanted].filter((url) => /\/assets\/index-[^/]+\.js$/.test(url))) {
      const saved = (await next.match(main)) ?? (await live.match(main));
      const script = saved ? await saved.text() : '';
      for (const url of new Set(ids.flatMap((id) => seasonFiles(script, main, id)))) {
        wanted.add(url);
        if (!(await live.match(url))) await next.add(url);
      }
    }
  } catch (error) {
    await caches.delete(NEXT_CACHE);
    throw error;
  }
  const move = async (request) => {
    const response = await next.match(request);
    if (response) await live.put(request, response);
  };
  const last = [LIST, ROOT.href, INDEX];
  await Promise.all((await next.keys()).filter(({ url }) => !last.includes(url)).map(move));
  for (const url of last) await move(url);
  // Drop files the new version no longer uses, such as the old version's
  // hashed bundles, so the cache does not grow with every update. Music
  // tracks are saved on first play, not at install, so they stay, but not
  // those from before the tracks were changed (MUSIC_VERSION).
  await Promise.all(
    (await live.keys()).map(async (request) => {
      if (wanted.has(request.url)) return;
      const { pathname, search } = new URL(request.url);
      if (pathname.startsWith(MUSIC_PATH) && (search === MUSIC_VERSION || !pathname.endsWith('.m4a'))) return;
      await live.delete(request);
    }),
  );
  await caches.delete(NEXT_CACHE);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // A newer worker on a device that has the app fetches nothing: the saved version stays whole until Check for updates.
      if (await cache.match(INDEX)) return;
      await precacheInto(cache, cache, await ownPage());
    })(),
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'SKIP_WAITING') {
    event.waitUntil(self.skipWaiting());
    return;
  }
  if (data.type === 'SEASON' && typeof data.id === 'string') {
    event.waitUntil(caches.open(CACHE).then((cache) => saveSeason(cache, data.id)).catch(() => undefined));
    return;
  }
  if (data.type === 'UPDATE') {
    event.waitUntil(
      refreshCache().then(
        () => event.ports[0]?.postMessage({ ok: true }),
        () => event.ports[0]?.postMessage({ ok: false }),
      ),
    );
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

// A new number when the tracks themselves change, or a device keeps what it has saved. 2: all of them equally loud. 3: only music made
// for the game; what a device has saved of the tracks before goes. 4: other takes of both titles of summer.
const MUSIC_VERSION = '?v=4';
const musicDownloads = new Map();

function musicCacheKey(url) {
  const parsed = new URL(url);
  return `${parsed.origin}${parsed.pathname}${MUSIC_VERSION}`;
}

async function downloadMusic(key, cache) {
  let pending = musicDownloads.get(key);
  if (!pending) {
    pending = (async () => {
      const response = await fetch(key, { cache: 'reload' });
      // Some servers answer a missing file with their front page and status 200.
      const isPage = response.headers.get('Content-Type')?.startsWith('text/html');
      if (!response.ok || response.status !== 200 || isPage) {
        throw new Error(`Music download failed: ${response.status}`);
      }
      await cache.put(key, response.clone());
    })().finally(() => musicDownloads.delete(key));
    musicDownloads.set(key, pending);
  }
  return pending;
}

function parseRange(value, size) {
  if (!/^bytes=\d*-\d*$/.test(value)) return null;
  const [rawStart = '', rawEnd = ''] = value.slice(6).split('-');
  if (!rawStart && !rawEnd) return null;

  let start;
  let end;
  if (!rawStart) {
    const suffix = Number(rawEnd);
    if (!Number.isInteger(suffix) || suffix <= 0) return null;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(rawStart);
    if (!Number.isInteger(start) || start < 0) return null;
    end = rawEnd ? Number(rawEnd) : size - 1;
    if (!Number.isInteger(end)) return null;
    end = Math.min(end, size - 1);
  }

  if (size <= 0 || start >= size || start > end) return null;
  return { start, end };
}

async function rangeResponse(response, request) {
  const range = request.headers.get('range');
  if (!range) return response;

  const blob = await response.blob();
  const parsed = parseRange(range, blob.size);
  if (!parsed) {
    return new Response(null, {
      status: 416,
      headers: {
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-store',
        'Content-Range': `bytes */${blob.size}`,
      },
    });
  }

  const body = blob.slice(parsed.start, parsed.end + 1);
  return new Response(body, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store',
      'Content-Length': String(body.size),
      'Content-Range': `bytes ${parsed.start}-${parsed.end}/${blob.size}`,
      'Content-Type': response.headers.get('Content-Type') ?? 'audio/mpeg',
    },
  });
}

async function musicResponse(request) {
  const key = musicCacheKey(request.url);
  const cache = await caches.open(CACHE);
  let cached = await cache.match(key, { ignoreVary: true });

  if (!cached) {
    try {
      await downloadMusic(key, cache);
      cached = await cache.match(key, { ignoreVary: true });
    } catch {
      return fetch(request);
    }
  }

  return cached ? rangeResponse(cached, request) : fetch(request);
}

function offlinePage() {
  return new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Mowzer’s Mosaic</title><body style="font-family:system-ui;padding:2rem;background:#efe2c6;color:#2a1b0e"><h1>Mowzer’s Mosaic is offline</h1><p>Open the app once while online, then this page will be ready without a connection.</p></body></html>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === VERSION_PATH) return;

  // The phone finds a new app icon or name in this file, so the site answers first (owner, 2026-12-31). Without a connection, the saved one.
  if (url.pathname === MANIFEST_PATH) {
    const saved = () => caches.match(request, { ignoreVary: true });
    event.respondWith(
      fetch(request.url, { cache: 'no-cache' })
        .then(async (response) => (response.ok ? response : ((await saved()) ?? response)))
        .catch(async () => (await saved()) ?? Response.error()),
    );
    return;
  }

  if (url.pathname.startsWith(MUSIC_PATH)) {
    event.respondWith(musicResponse(request));
    return;
  }

  if (request.mode === 'navigate') {
    // Normal opens use the saved app until Check for updates refreshes it.
    event.respondWith(
      caches
        .match(INDEX, { ignoreVary: true })
        .then((cached) => {
          if (cached) return cached;
          return fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(INDEX, copy));
            }
            return response;
          });
        })
        .catch(async () => {
          const cached = await caches.match(at('./'), { ignoreVary: true });
          return cached ?? offlinePage();
        }),
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
