import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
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
 * Stamp each build so the app can check for updates: write version.json next to
 * the page, and put the version into the service worker so every deploy is a
 * new worker that saves the new files.
 */
function versionStamp(): Plugin {
  let outDir = 'dist';
  return {
    name: 'mosaic-version-stamp',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: `${JSON.stringify({ version: APP_VERSION, builtAt: BUILT_AT })}\n`,
      });
    },
    closeBundle() {
      const worker = path.join(outDir, 'sw.js');
      const source = readFileSync(worker, 'utf8');
      const stamped = source.replace("const BUILD = 'dev';", `const BUILD = '${APP_VERSION}';`);
      if (stamped === source) throw new Error('sw.js has no BUILD line to stamp');
      writeFileSync(worker, stamped);
    },
  };
}

export default defineConfig({
  // Relative paths, so the build works at a site root or under a folder such as /MosaicPlus/.
  base: './',
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(APP_VERSION),
    'import.meta.env.VITE_APP_BUILT_AT': JSON.stringify(BUILT_AT),
  },
  plugins: [versionStamp()],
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
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
