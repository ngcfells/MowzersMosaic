import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { describe, expect, test } from 'vitest';

const ORIGIN = 'https://example.test';
const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

/** Runs the service worker's install step against a fake server and returns the cached paths. */
async function install(
  serveMusic: (path: string) => Response,
  base = '/',
  serveFile: (path: string) => Response = () => new Response('ok'),
): Promise<string[]> {
  const cached = new Map<string, Response>();
  const handlers = new Map<string, (event: unknown) => void>();
  const path = (url: string) => new URL(url, ORIGIN).pathname;
  const fetch = async (url: string) =>
    path(url).startsWith(`${base}music/`) ? serveMusic(path(url)) : serveFile(path(url));
  const cache = {
    async addAll(urls: string[]) {
      const responses = await Promise.all(urls.map(fetch));
      if (responses.some((response) => !response.ok)) throw new TypeError('Request failed');
      urls.forEach((url, index) => cached.set(path(url), responses[index]!));
    },
    async add(url: string) {
      await this.addAll([url]);
    },
    async put(url: string, response: Response) {
      cached.set(path(url), response);
    },
    async match(url: string) {
      return cached.get(path(url))?.clone();
    },
  };

  runInNewContext(source, {
    URL,
    Response,
    crypto: webcrypto,
    Uint8Array,
    fetch,
    caches: { open: async () => cache },
    self: {
      location: { origin: ORIGIN, href: `${ORIGIN}${base}sw.js` },
      addEventListener: (name: string, handler: (event: unknown) => void) =>
        handlers.set(name, handler),
      skipWaiting: async () => {},
    },
  });

  let done: Promise<unknown> = Promise.resolve();
  handlers.get('install')?.({ waitUntil: (promise: Promise<unknown>) => (done = promise) });
  await done;
  return [...cached.keys()];
}

const audio = () => new Response('sound', { headers: { 'Content-Type': 'audio/mpeg' } });
const music = (paths: string[]) =>
  paths.filter((path) => path.includes('/music/') && path.endsWith('.m4a'));

describe('service worker install', () => {
  test('saves the app shell and the legal files', async () => {
    const paths = await install(audio);
    expect(paths).toContain('/index.html');
    expect(paths).toContain('/LICENSE.txt');
    expect(paths).toContain('/NOTICE.txt');
    expect(paths).toContain('/music/CREDITS.txt');
  });

  test('does not download the music at install', async () => {
    const paths = await install(audio);
    expect(music(paths)).toEqual([]);
  });

  test('finishes when the server has no music files', async () => {
    const paths = await install(() => new Response('Not found', { status: 404 }));
    expect(paths).toContain('/index.html');
    expect(music(paths)).toEqual([]);
  });

  test('saves the puzzle worker for offline play', async () => {
    const files = new Map([
      ['/index.html', '<script src="./assets/index-abc.js"></script>'],
      ['/assets/index-abc.js', 'new Worker("./assets/puzzle.worker-AAA.js");'],
    ]);
    const paths = await install(audio, '/', (path) => new Response(files.get(path) ?? 'ok'));
    expect(paths).toContain('/assets/puzzle.worker-AAA.js');
  });

  test('keeps every path inside the folder it is served from', async () => {
    const paths = await install(audio, '/MowzersMosaic/');
    expect(paths).toContain('/MowzersMosaic/');
    expect(paths).toContain('/MowzersMosaic/index.html');
    expect(paths).toContain('/MowzersMosaic/LICENSE.txt');
    expect(paths.every((path) => path.startsWith('/MowzersMosaic/'))).toBe(true);
  });
});

function workerHarness(initial?: Map<string, Response>) {
  const stores = new Map<string, Map<string, Response>>();
  if (initial) stores.set('mosaic-plus-app', initial);
  const handlers = new Map<string, (event: any) => void>();
  const path = (value: string | Request) =>
    new URL(typeof value === 'string' ? value : value.url, ORIGIN).pathname;
  let networkCalls = 0;
  const asked: string[] = [];
  const site = new Map<string, string>();
  let skipped = false;
  let offline = false;
  let freshHtml = '<p>new app</p>';
  const open = async (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const entries = stores.get(name)!;
    return {
      async addAll(urls: string[]) {
        const responses = await Promise.all(urls.map((url) => fetch(url)));
        if (responses.some((response) => !response.ok)) throw new TypeError('Request failed');
        urls.forEach((url, index) => entries.set(path(url), responses[index]!));
      },
      async add(url: string) {
        const response = await fetch(url);
        if (!response.ok) throw new TypeError('Request failed');
        entries.set(path(url), response);
      },
      async put(request: string | Request, response: Response) {
        entries.set(path(request), response.clone());
      },
      async match(request: string | Request) {
        return entries.get(path(request))?.clone();
      },
      async keys() {
        return [...entries.keys()].map((entry) => new Request(`${ORIGIN}${entry}`));
      },
      async delete(request: string | Request) {
        // As in a browser, the same path with another ?v= is another entry.
        const { pathname, search } = new URL(typeof request === 'string' ? request : request.url, ORIGIN);
        return entries.delete(pathname + search);
      },
    };
  };
  const fetch = async (url: string) => {
    networkCalls += 1;
    if (offline) throw new TypeError('Failed to fetch');
    asked.push(path(url));
    if (site.has(path(url))) return new Response(site.get(path(url)));
    if (path(url) === '/index.html') {
      return new Response(freshHtml, { headers: { 'Content-Type': 'text/html' } });
    }
    return new Response('fresh asset', {
      headers: { 'Content-Type': 'application/javascript' },
    });
  };
  const caches = {
    open,
    async delete(name: string) {
      return stores.delete(name);
    },
    async keys() {
      return [...stores.keys()];
    },
    async match(request: string | Request) {
      for (const entries of stores.values()) {
        const found = entries.get(path(request));
        if (found) return found.clone();
      }
      return undefined;
    },
  };
  runInNewContext(source, {
    URL,
    Response,
    crypto: webcrypto,
    Uint8Array,
    Request,
    Headers,
    fetch,
    caches,
    self: {
      location: { origin: ORIGIN, href: `${ORIGIN}/sw.js` },
      addEventListener: (name: string, handler: (event: any) => void) =>
        handlers.set(name, handler),
      skipWaiting: async () => {
        skipped = true;
      },
      clients: { claim: async () => {} },
    },
  });
  return {
    handlers,
    stores,
    asked,
    site,
    networkCalls: () => networkCalls,
    skipped: () => skipped,
    goOffline: () => {
      offline = true;
    },
    setFreshHtml: (html: string) => {
      freshHtml = html;
    },
  };
}

describe('service worker updates', () => {
  test('install waits for an explicit update instead of taking over', async () => {
    const harness = workerHarness();
    let done: Promise<unknown> = Promise.resolve();
    harness.handlers.get('install')?.({ waitUntil: (promise: Promise<unknown>) => (done = promise) });
    await done;
    expect(harness.skipped()).toBe(false);
  });

  test('the first save is of the version the device has, not of a newer one on the site', async () => {
    const run = async (page: string) => {
      const harness = workerHarness();
      harness.stores.set('mosaic-plus-own', new Map([['/own-version', new Response('aaaaaaa')]]));
      harness.site.set('/version-aaaaaaa.html', page);
      let done: Promise<unknown> = Promise.resolve();
      harness.handlers.get('install')?.({ waitUntil: (promise: Promise<unknown>) => (done = promise) });
      await done;
      return harness.stores.get('mosaic-plus-app')!;
    };
    const own = await run('<meta name="app-version" content="aaaaaaa" /><script src="./assets/index-old.js"></script>');
    expect(await own.get('/index.html')!.text()).toContain('index-old.js');
    expect(await own.get('/')!.text()).toContain('index-old.js');
    expect(own.has('/assets/index-old.js')).toBe(true);
    // A server that answers with its front page instead.
    expect(await (await run('<p>new app</p>')).get('/index.html')!.text()).toBe('<p>new app</p>');
  });

  test('a normal open serves the saved page and does not fetch a newer one', async () => {
    const harness = workerHarness(
      new Map([
        ['/index.html', new Response('<p>old app</p>')],
      ]),
    );
    let pending: Promise<Response> | undefined;
    harness.handlers.get('fetch')?.({
      request: {
        method: 'GET',
        url: `${ORIGIN}/`,
        mode: 'navigate',
        headers: new Headers(),
      },
      respondWith: (promise: Promise<Response>) => {
        pending = promise;
      },
    });
    expect(pending).toBeDefined();
    expect(await (await pending!).text()).toBe('<p>old app</p>');
    expect(harness.networkCalls()).toBe(0);
  });

  test('the manifest comes from the site, so that a phone sees a new app icon, and from the saved files without a connection', async () => {
    const ask = async (online: boolean) => {
      const harness = workerHarness(new Map([['/manifest.webmanifest', new Response('old icon')]]));
      if (online) harness.site.set('/manifest.webmanifest', 'new icon');
      else harness.goOffline();
      let pending: Promise<Response> | undefined;
      harness.handlers.get('fetch')?.({
        request: { method: 'GET', url: `${ORIGIN}/manifest.webmanifest`, mode: 'cors', headers: new Headers() },
        respondWith: (promise: Promise<Response>) => (pending = promise),
      });
      return (await pending!).text();
    };
    expect(await ask(true)).toBe('new icon');
    expect(await ask(false)).toBe('old icon');
  });

  test('Check for updates refreshes the saved files on request', async () => {
    const harness = workerHarness(
      new Map([['/index.html', new Response('<p>old app</p>')]]),
    );
    harness.setFreshHtml('<script src="./assets/index-new.js"></script>');
    let reply: unknown = null;
    let done: Promise<unknown> = Promise.resolve();
    harness.handlers.get('message')?.({
      data: { type: 'UPDATE' },
      ports: [{ postMessage: (value: unknown) => (reply = value) }],
      waitUntil: (promise: Promise<unknown>) => (done = promise),
    });
    await done;
    expect(reply).toEqual({ ok: true });
    const entries = harness.stores.get('mosaic-plus-app')!;
    expect(await entries.get('/index.html')!.text()).toContain('index-new.js');
    expect(entries.has('/assets/index-new.js')).toBe(true);
    expect(harness.stores.has('mosaic-plus-app-next')).toBe(false);
  });

  test('an update drops the old version files but keeps saved music', async () => {
    const harness = workerHarness(
      new Map([
        ['/index.html', new Response('<script src="./assets/index-old.js"></script>')],
        ['/assets/index-old.js', new Response('old bundle')],
        ['/assets/puzzle.worker-OLD.js', new Response('old worker')],
        ['/music/shane-ivers-rendezvous.m4a', new Response('old track')],
        ['/music/shane-ivers-rendezvous-opus.m4a', new Response('track of another loudness')],
        ['/music/shane-ivers-rendezvous-opus.m4a?v=2', new Response('track the game no longer has')],
        ['/music/mowzers-mosaic-main-title-opus.m4a?v=4', new Response('track')],
      ]),
    );
    harness.setFreshHtml('<script src="./assets/index-new.js"></script>');
    let done: Promise<unknown> = Promise.resolve();
    harness.handlers.get('message')?.({
      data: { type: 'UPDATE' },
      ports: [{ postMessage: () => {} }],
      waitUntil: (promise: Promise<unknown>) => (done = promise),
    });
    await done;
    const entries = harness.stores.get('mosaic-plus-app')!;
    expect(entries.has('/assets/index-new.js')).toBe(true);
    expect(entries.has('/assets/index-old.js')).toBe(false);
    expect(entries.has('/assets/puzzle.worker-OLD.js')).toBe(false);
    expect(entries.has('/music/mowzers-mosaic-main-title-opus.m4a?v=4')).toBe(true);
    expect(entries.has('/music/shane-ivers-rendezvous-opus.m4a?v=2')).toBe(false);
    expect(entries.has('/music/shane-ivers-rendezvous-opus.m4a')).toBe(false);
    expect(entries.has('/music/shane-ivers-rendezvous.m4a')).toBe(false);
    expect(entries.has('/index.html')).toBe(true);
  });

  const update = async (harness: ReturnType<typeof workerHarness>) => {
    let done: Promise<unknown> = Promise.resolve();
    let reply: unknown = null;
    harness.asked.length = 0;
    harness.handlers.get('message')?.({ data: { type: 'UPDATE' }, ports: [{ postMessage: (value: unknown) => (reply = value) }], waitUntil: (promise: Promise<unknown>) => (done = promise) });
    await done;
    expect(reply).toEqual({ ok: true });
  };
  const mark = (text: string) => createHash('sha256').update(text).digest('hex').slice(0, 12);

  test('an update fetches only the files that changed', async () => {
    const files = [...source.matchAll(/^ {2}'([\w./-]+\.\w+)',$/gm)].map(([, name]) => name!).filter((name) => name !== 'index.html');
    expect(files.length).toBeGreaterThan(150);
    // The device has an app from before there was a list: its files are measured, not fetched again.
    const harness = workerHarness(new Map([['/index.html', new Response('old')], ...files.map((name) => [`/${name}`, new Response('fresh asset')] as const)]));
    const list = Object.fromEntries(files.map((name) => [name, mark('fresh asset')]));
    harness.site.set('/files.json', JSON.stringify(list));
    await update(harness);
    expect([...harness.asked].sort()).toEqual(['/files.json', '/index.html']);

    // One picture is painted anew.
    list['icon.svg'] = mark('new icon');
    harness.site.set('/files.json', JSON.stringify(list));
    harness.site.set('/icon.svg', 'new icon');
    await update(harness);
    expect([...harness.asked].sort()).toEqual(['/files.json', '/icon.svg', '/index.html']);
    const entries = harness.stores.get('mosaic-plus-app')!;
    expect(await entries.get('/icon.svg')!.clone().text()).toBe('new icon');
    expect(files.every((name) => entries.has(`/${name}`))).toBe(true);
    await update(harness);
    expect([...harness.asked].sort()).toEqual(['/files.json', '/index.html']);
  });

  test('a newer worker fetches nothing by itself on a device that has the app', async () => {
    const harness = workerHarness(new Map([['/index.html', new Response('old app')]]));
    let done: Promise<unknown> = Promise.resolve();
    harness.handlers.get('install')?.({ waitUntil: (promise: Promise<unknown>) => (done = promise) });
    await done;
    expect(harness.networkCalls()).toBe(0);
  });
});
