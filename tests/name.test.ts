import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..');

/** Every file with text a player can read. */
const FILES = [
  'index.html',
  'README.md',
  'NOTICE',
  'THIRD_PARTY_NOTICES.md',
  'public/manifest.webmanifest',
  'public/NOTICE.txt',
  'public/THIRD_PARTY_NOTICES.txt',
  ...readdirSync(join(ROOT, 'src'), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.ts'))
    .map((file) => join('src', file)),
];

describe('the name of the game', () => {
  it('is never the old one, also when it runs over a line end', () => {
    // Storage keys (mosaic-plus-…) keep the old name on purpose: they hold the players' saves.
    const old = /mosaic(\s|&nbsp;)*(\+|&plus;|&#43;)|(mosaic|mosiac)(\s|&nbsp;)*plus/i;
    const found = FILES.filter((file) => old.test(readFileSync(join(ROOT, file), 'utf8')));
    expect(found).toEqual([]);
  });
});
