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
  paths.filter((path) => path.includes('/music/') && path.endsWith('.mp3'));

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

  test('saves both puzzle workers for offline play', async () => {
    const files = new Map([
      ['/index.html', '<script src="./assets/index-abc.js"></script>'],
      [
        '/assets/index-abc.js',
        'new Worker("./assets/generator.worker-AAA.js"); new Worker("./assets/taf.worker-BBB.js");',
      ],
    ]);
    const paths = await install(audio, '/', (path) => new Response(files.get(path) ?? 'ok'));
    expect(paths).toContain('/assets/generator.worker-AAA.js');
    expect(paths).toContain('/assets/taf.worker-BBB.js');
  });

  test('keeps every path inside the folder it is served from', async () => {
    const paths = await install(audio, '/MosaicPlus/');
    expect(paths).toContain('/MosaicPlus/');
    expect(paths).toContain('/MosaicPlus/index.html');
    expect(paths).toContain('/MosaicPlus/LICENSE.txt');
    expect(paths.every((path) => path.startsWith('/MosaicPlus/'))).toBe(true);
  });
});
