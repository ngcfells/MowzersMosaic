import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkForUpdate, formatBuildDate, updateNotice, versionLabel } from '../src/ui/updates';

const answer = (body: unknown, status = 200) =>
  (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe('update check', () => {
  it('reports the latest version when the site has the same build', async () => {
    const result = await checkForUpdate('b4d376d', answer({ version: 'b4d376d', builtAt: '' }));
    expect(result.status).toBe('latest');
  });

  it('reports an update when the site has another build', async () => {
    const result = await checkForUpdate(
      'b4d376d',
      answer({ version: 'c0ffee1', builtAt: '2026-12-13T15:00:00Z' }),
    );
    expect(result).toEqual({
      status: 'available',
      remote: { version: 'c0ffee1', builtAt: '2026-12-13T15:00:00Z' },
    });
  });

  it('asks the server past every cache', async () => {
    let seen: { url: string; init?: RequestInit } | null = null;
    const spy = (async (url: string, init?: RequestInit) => {
      seen = { url, init };
      return new Response(JSON.stringify({ version: 'x' }));
    }) as unknown as typeof fetch;
    await checkForUpdate('x', spy);
    expect(seen!.url).toMatch(/^version\.json\?t=\d+$/);
    expect(seen!.init?.cache).toBe('no-store');
  });

  it('treats no connection, a missing file or a bad answer as unreachable', async () => {
    const offline = (async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof fetch;
    expect((await checkForUpdate('a', offline)).status).toBe('unreachable');
    expect((await checkForUpdate('a', answer({}, 404))).status).toBe('unreachable');
    expect((await checkForUpdate('a', answer({ nope: 1 }))).status).toBe('unreachable');
    expect((await checkForUpdate('a', answer({ version: '<script>' }))).status).toBe(
      'unreachable',
    );
    const notJson = (async () => new Response('<!doctype html>')) as unknown as typeof fetch;
    expect((await checkForUpdate('a', notJson)).status).toBe('unreachable');
  });

  it('marks the latest build for green and a download for amber', () => {
    const current = { version: 'b4d376d', builtAt: '' };
    expect(updateNotice({ status: 'latest', remote: current }, current)).toEqual({
      text: 'You have the latest version b4d376d.',
      state: 'latest',
    });
    expect(
      updateNotice(
        { status: 'available', remote: { version: 'c0ffee1', builtAt: '' } },
        current,
      ),
    ).toEqual({
      text: 'Downloading version c0ffee1… The app restarts when it is ready, and your puzzle stays.',
      state: 'downloading',
    });
    expect(updateNotice({ status: 'unreachable' }, current).state).toBe('idle');
  });

  it('labels versions with a readable date', () => {
    expect(formatBuildDate('not a date')).toBe('');
    expect(versionLabel({ version: 'dev', builtAt: '' })).toBe('version dev');
    expect(versionLabel({ version: 'abc1234', builtAt: '2026-12-13T12:00:00Z' })).toBe(
      'version abc1234, 13 Dec 2026',
    );
  });

  it('keeps the service worker fixed across builds so normal opens do not update', () => {
    const worker = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
    expect(worker).not.toContain('BUILD');
    expect(worker).toContain('if (url.pathname === VERSION_PATH) return;');
  });
});
