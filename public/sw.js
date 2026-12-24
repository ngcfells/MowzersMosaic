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
  'sprites/grumpy-crab.webp',
  'sprites/pearl-crab.webp',
  'sprites/snail-cat.webp',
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
  'sprites/fourth/eel-blue.webp',
  'sprites/fourth/eel-blue-2.webp',
  'sprites/fourth/eel-red.webp',
  'sprites/fourth/eel-red-2.webp',
  'sprites/fourth/folk-emperor.webp',
  'sprites/fourth/folk-master.webp',
  'sprites/fourth/folk-princess.webp',
  'sprites/fourth/kitten-bat.webp',
  'sprites/fourth/kitten-bat-arm.webp',
  'sprites/fourth/kitten-robe.webp',
  'sprites/fourth/kitten-robe-2.webp',
  'sprites/fourth/kitten-robe-2-arms.webp',
  'sprites/fourth/kitten-robe-arms.webp',
  'sprites/fourth/manta-ship.webp',
  'sprites/fourth/manta-ship-wing-far.webp',
  'sprites/fourth/manta-ship-wing-near.webp',
  'sprites/fourth/medal.webp',
  'sprites/fourth/nautilus-ship.webp',
  'sprites/fourth/pearl-moon.webp',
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
  'sprites/sea/coin-gold.webp',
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
  'sprites/sea/plankton-star.webp',
  'sprites/sea/pot-gold.webp',
  'sprites/sea/pumpkin-anemone.webp',
  'sprites/sea/pumpkin-brain.webp',
  'sprites/sea/pumpkin-cups.webp',
  'sprites/sea/pumpkin-sponge.webp',
  'sprites/sea/pumpkin-urchin.webp',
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
  'sprites/sea/shell-bowl.webp',
  'sprites/sea/shell-candy.webp',
  'sprites/sea/shell-open.webp',
  'sprites/sea/shell-parcel.webp',
  'sprites/sea/snow-sponge.webp',
  'sprites/sea/sponge-tulip.webp',
  'sprites/sea/table-coral.webp',
  'sprites/sea/torpedo.webp',
  'sprites/sea/torpedo-cradle.webp',
  'sprites/sea/torpedo-prop.webp',
  'sprites/sea/toy-fish.webp',
  'sprites/sea/weed-clover.webp',
  'sprites/sea/weed-dulse.webp',
].map(at);

const DOCS = [
  'LICENSE.txt',
  'NOTICE.txt',
  'THIRD_PARTY_NOTICES.txt',
  'music/CC-BY-4.0.txt',
  'music/CREDITS.txt',
  'sounds/CC0-1.0.txt',
  'sounds/CREDITS.txt',
].map(at);


async function precacheInto(cache) {
  await cache.addAll(SHELL);
  // Keep the license and credit files offline when the host provides them.
  await Promise.all(
    DOCS.map(async (path) => {
      try {
        await cache.add(path);
      } catch {
        // A missing legal file must not block the app.
      }
    }),
  );
  // Music is not part of the first download. Each track is saved when the
  // player first plays it, so the install stays small on a phone connection.

  const response = await fetch(INDEX, { cache: 'reload' });
  if (!response.ok) throw new Error(`Could not load ${INDEX}: ${response.status}`);
  const html = await response.clone().text();
  await cache.put(INDEX, response);

  // Vite writes asset links as "./assets/..." (relative build) or "/assets/...".
  const assets = Array.from(
    html.matchAll(/(?:src|href)="((?:\.\/|\/)?assets\/[^"]+)"/g),
    (match) => match[1],
  )
    .filter(Boolean)
    .map((path) => (path.startsWith('/') ? new URL(path, self.location.origin).href : at(path)));

  await Promise.all(
    assets.map(async (url) => {
      try {
        await cache.add(url);
      } catch {
        // One missing asset should not stop the rest of the cache.
      }
    }),
  );

  // Vite hashes the worker filename. It is referenced by the main bundle, not
  // index.html, so read the bundle and keep that file for offline play.
  await Promise.all(
    assets
      .filter((url) => url.endsWith('.js'))
      .map(async (url) => {
        try {
          const script = await (await fetch(url)).text();
          for (const worker of script.matchAll(/puzzle\.worker-[A-Za-z0-9_-]+\.js/g)) {
            await cache.add(new URL(worker[0], url).href);
          }
        } catch {
          // The worker is only needed when the player starts a new puzzle.
        }
      }),
  );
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
  try {
    await precacheInto(next);
  } catch (error) {
    await caches.delete(NEXT_CACHE);
    throw error;
  }
  const live = await caches.open(CACHE);
  // A season the player has saved comes along in its new version, or it would be gone offline.
  for (const id of await savedSeasons(live)) await saveSeason(next, id);
  const keys = await next.keys();
  for (const request of keys) {
    const response = await next.match(request);
    if (response) await live.put(request, response);
  }
  // Drop files the new version no longer uses, such as the old version's
  // hashed bundles, so the cache does not grow with every update. Music
  // tracks are saved on first play, not at install, so they stay, but not
  // the AAC ones from before the music was Opus.
  const fresh = new Set(keys.map((request) => request.url));
  for (const request of await live.keys()) {
    if (fresh.has(request.url)) continue;
    const { pathname } = new URL(request.url);
    if (pathname.startsWith(MUSIC_PATH) && (pathname.endsWith('-opus.m4a') || !pathname.endsWith('.m4a'))) continue;
    await live.delete(request);
  }
  await caches.delete(NEXT_CACHE);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => precacheInto(cache)),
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

const musicDownloads = new Map();

function musicCacheKey(url) {
  const parsed = new URL(url);
  return `${parsed.origin}${parsed.pathname}`;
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
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Mowzer’s Mosaic</title><body style="font-family:system-ui;padding:2rem;background:#f4efe4;color:#171512"><h1>Mowzer’s Mosaic is offline</h1><p>Open the app once while online, then this page will be ready without a connection.</p></body></html>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === VERSION_PATH) return;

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
