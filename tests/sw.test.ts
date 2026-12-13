import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, test } from 'vitest';

const ORIGIN = 'https://example.test';
const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

/** Runs the service worker's install step against a fake server and returns the cached paths. */
async function install(serveMusic: (path: string) => Response): Promise<string[]> {
  const cached = new Set<string>();
  const handlers = new Map<string, (event: unknown) => void>();
  const path = (url: string) => new URL(url, ORIGIN).pathname;
  const fetch = async (url: string) =>
    path(url).startsWith('/music/') ? serveMusic(path(url)) : new Response('ok');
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
      location: { origin: ORIGIN },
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
  paths.filter((path) => path.startsWith('/music/') && path.endsWith('.mp3'));

describe('service worker install', () => {
  test('saves every track that is there', async () => {
    const paths = await install(audio);
    expect(music(paths)).toHaveLength(6);
  });

  test('finishes when the server has no music files', async () => {
    const paths = await install(() => new Response('Not found', { status: 404 }));
    expect(paths).toContain('/index.html');
    expect(music(paths)).toEqual([]);
  });

  test('skips only the track that is missing', async () => {
    const paths = await install((path) =>
      path.endsWith('the-beach.mp3') ? new Response('Not found', { status: 404 }) : audio(),
    );
    expect(music(paths)).toHaveLength(5);
    expect(paths).not.toContain('/music/yannz-lvl-6-the-beach.mp3');
  });

  test('does not save a web page a server sends in place of a missing track', async () => {
    const paths = await install(
      () => new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }),
    );
    expect(music(paths)).toEqual([]);
  });
});
