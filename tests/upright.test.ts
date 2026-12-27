import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { keepUpright } from '../src/ui/upright';

/** A device on which only these media queries match. */
const device = (...matching: string[]) => vi.stubGlobal('window', { matchMedia: (query: string) => ({ matches: matching.includes(query) }), screen: {} });
const INSTALLED = '(display-mode: standalone)';
const TOUCH = '(pointer: coarse)';

afterEach(() => vi.unstubAllGlobals());

it('an installed game stays upright', () => {
  expect(JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')).orientation).toBe('portrait');
  const lock = vi.fn(() => Promise.resolve());
  device(INSTALLED, TOUCH);
  keepUpright({ lock });
  expect(lock).toHaveBeenCalledExactlyOnceWith('portrait');
});

it('a tab and a computer are left alone, and a phone that refuses does no harm', async () => {
  const lock = vi.fn(() => Promise.reject(new Error('not here')));
  device(TOUCH);
  keepUpright({ lock });
  device(INSTALLED);
  keepUpright({ lock });
  expect(lock).not.toHaveBeenCalled();
  device(INSTALLED, TOUCH);
  keepUpright({ lock });
  keepUpright({});
  keepUpright(undefined);
  await Promise.resolve();
  expect(lock).toHaveBeenCalledOnce();
});
