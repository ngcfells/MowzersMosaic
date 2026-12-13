import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const source = await readFile(path.join(root, 'public', 'icon.svg'), 'utf8');
const iconsDir = path.join(root, 'public', 'icons');
await mkdir(iconsDir, { recursive: true });

const browser = await chromium.launch();

async function render(target, size, maskable) {
  const page = await browser.newPage({
    viewport: { width: size, height: size },
    deviceScaleFactor: 1,
  });
  const innerSize = maskable ? Math.round(size * 0.72) : size;
  const html = `<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;display:grid;place-items:center;background:#f4efe4;overflow:hidden">
    <div style="width:${innerSize}px;height:${innerSize}px">${source}</div>
  </body></html>`;
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: target, omitBackground: false });
  await page.close();
}

await render(path.join(iconsDir, 'icon-192.png'), 192, false);
await render(path.join(iconsDir, 'icon-512.png'), 512, false);
await render(path.join(iconsDir, 'icon-maskable-512.png'), 512, true);
await render(path.join(root, 'public', 'icon-180.png'), 180, false);

await browser.close();
console.log('Wrote 192, 512, maskable 512 and 180px app icons.');
