import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const file = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url));

// A phone looks at an app icon again only when its address is new: the address ends in the fingerprint of the picture.
test('each app icon has the fingerprint of its picture in its address', () => {
  const manifest = JSON.parse(file('public/manifest.webmanifest').toString()) as { icons: { src: string }[] };
  const links = [...file('index.html').toString().matchAll(/<link rel="(?:icon|apple-touch-icon)" href="\.\/([^"]+)"/g)];
  const addresses = [...manifest.icons.map(({ src }) => src), ...links.map(([, href]) => href!)];
  expect(addresses).toHaveLength(5);
  const right = addresses.map((address) => {
    const path = address.split('?')[0]!;
    // Git may give a text file other line ends on another machine.
    const bytes = path.endsWith('.svg') ? file(`public/${path}`).toString().replace(/\r\n/g, '\n') : file(`public/${path}`);
    return `${path}?v=${createHash('sha256').update(bytes).digest('hex').slice(0, 8)}`;
  });
  expect(addresses).toEqual(right);
});
