import { readFileSync } from 'node:fs';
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
  const cached = new Set<string>();
  const handlers = new Map<string, (event: unknown) => void>();
  const path = (url: string) => new URL(url, ORIGIN).pathname;
  const fetch = async (url: string) =>
    path(url).startsWith(`${base}music/`) ? serveMusic(path(url)) : serveFile(path(url));
  const cache = {
    async addAll(urls: string[]) {
      const responses = await Promise.all(urls.map(fetch));
      if (responses.some((response) => !response.ok)) throw new TypeError('Request failed');
      urls.forEach((url) => cached.add(path(url)));
    },
    async add(url: string) {
      await this.addAll([url]);
    },
    async put(url: string) {
      cached.add(path(url));
    },
  };

  runInNewContext(source, {
    URL,
    Response,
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
  return [...cached];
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
    expect(paths).toContain('/music/CC-BY-4.0.txt');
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
  let skipped = false;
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
        return entries.delete(path(request));
      },
    };
  };
  const fetch = async (url: string) => {
    networkCalls += 1;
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
    networkCalls: () => networkCalls,
    skipped: () => skipped,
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
        ['/music/shane-ivers-rendezvous-opus.m4a', new Response('track')],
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
    expect(entries.has('/music/shane-ivers-rendezvous-opus.m4a')).toBe(true);
    expect(entries.has('/music/shane-ivers-rendezvous.m4a')).toBe(false);
    expect(entries.has('/index.html')).toBe(true);
  });
});
