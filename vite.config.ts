import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** The build's version: the commit on GitHub Actions, else the local commit, else "dev". */
function buildVersion(): string {
  const fromCi = process.env.GITHUB_SHA?.slice(0, 7);
  if (fromCi) return fromCi;
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'dev';
  }
}

const APP_VERSION = buildVersion();
const BUILT_AT = new Date().toISOString();

/**
 * Stamp each build so Check for updates can compare versions: write version.json
 * next to the page. The service worker is not tied to a build, so a normal open
 * keeps the saved version until the player presses Check for updates.
 */
function versionStamp(): Plugin {
  return {
    name: 'mosaic-version-stamp',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: `${JSON.stringify({ version: APP_VERSION, builtAt: BUILT_AT })}\n`,
      });
    },
    // The page itself knows its version too: see the first script in index.html.
    transformIndexHtml: (html) => html.replace('__APP_VERSION__', APP_VERSION),
  };
}

/** A fingerprint of every file in public but the music, so that an update fetches only what changed (public/sw.js). */
function fileList(): Plugin {
  return {
    name: 'mosaic-file-list',
    apply: 'build',
    generateBundle() {
      const list: Record<string, string> = {};
      const names = readdirSync('public', { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/').replace(/^public\//, ''))
        .filter((name) => name !== 'sw.js' && !name.endsWith('.m4a'))
        .sort();
      for (const name of names) list[name] = createHash('sha256').update(readFileSync(`public/${name}`)).digest('hex').slice(0, 12);
      this.emitFile({ type: 'asset', fileName: 'files.json', source: JSON.stringify(list) });
    },
  };
}

/** Drops the page's indentation, which is about a quarter of its size. Line breaks stay. */
function unindentPage(): Plugin {
  return {
    name: 'mosaic-unindent-page',
    apply: 'build',
    transformIndexHtml: { order: 'post', handler: (html) => html.replace(/\n\s+/g, '\n') },
  };
}

export default defineConfig({
  // Relative paths, so the build works at a site root or under a folder such as /MowzersMosaic/.
  base: './',
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(APP_VERSION),
    'import.meta.env.VITE_APP_BUILT_AT': JSON.stringify(BUILT_AT),
  },
  plugins: [versionStamp(), fileList(), unindentPage()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        // Whatever the seasons share is called season-kit, however the build divides it: the service worker and
        // scripts/keep-seasons.mjs know a season's files by their names. (Named after sea-art.ts, one was not kept offline.)
        chunkFileNames: (chunk) => (chunk.isDynamicEntry ? 'assets/[name]-[hash].js' : 'assets/season-kit-[hash].js'),
      },
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // A zone behind UTC, so the daily tests can tell the player's day from the UTC day.
    env: { TZ: 'America/New_York' },
    // The slowest ones take four seconds, and over twenty while the machine has other work (2026-12-30).
    testTimeout: 60_000,
  },
});
