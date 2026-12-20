// Contact sheet of pack pictures, for review by eye.
//   node scripts/pack-sheet.mjs <out.html> [pack ...]          HTML only
//   node scripts/pack-sheet.mjs <out.png> [pack ...]           PNG (Playwright's Chromium)
// With no pack named, every file in src/game/packs (but types.ts) is drawn.
// The rows are read straight from the .ts files, so a picture can be checked before it is wired in.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packDir = join(root, 'src', 'game', 'packs');
const [out, ...wanted] = process.argv.slice(2);
if (!out) {
  console.error('usage: node scripts/pack-sheet.mjs <out.html|out.png> [pack ...]');
  process.exit(1);
}

function readPack(file) {
  const text = readFileSync(join(packDir, file), 'utf8');
  const name = /name:\s*'([^']+)'/.exec(text)?.[1] ?? file;
  const pictures = [];
  const re = /id:\s*'([^']+)',\s*name:\s*'([^']+)',\s*rows:\s*\[([^\]]*)\]/g;
  for (let match; (match = re.exec(text)); ) {
    const rows = [...match[3].matchAll(/'([.#]+)'/g)].map((row) => row[1]);
    pictures.push({ id: match[1], name: match[2], rows });
  }
  return { id: file.replace(/\.ts$/, ''), name, pictures };
}

const files = readdirSync(packDir).filter((file) => file.endsWith('.ts') && file !== 'types.ts');
const packs = files
  .map(readPack)
  .filter((pack) => wanted.length === 0 || wanted.includes(pack.id));

const cell = 9;
const html = `<!doctype html><meta charset="utf-8"><style>
body{font:13px system-ui,sans-serif;margin:16px;background:#fff;color:#222}
h2{margin:18px 0 6px}
.row{display:flex;flex-wrap:wrap;gap:14px}
figure{margin:0;text-align:center}
.grid{display:grid;gap:1px;background:#ccc;border:1px solid #999}
.grid i{display:block;width:${cell}px;height:${cell}px;background:#fff}
.grid i.f{background:#1d2b3a}
figcaption{margin-top:4px}
</style>${packs
  .map(
    (pack) =>
      `<h2>${pack.name}</h2><div class="row">${pack.pictures
        .map((picture, index) => {
          const width = picture.rows[0]?.length ?? 0;
          const cells = picture.rows
            .join('')
            .split('')
            .map((c) => (c === '#' ? '<i class="f"></i>' : '<i></i>'))
            .join('');
          return `<figure><div class="grid" style="grid-template-columns:repeat(${width},${cell}px)">${cells}</div><figcaption>${index + 1}. ${picture.name}</figcaption></figure>`;
        })
        .join('')}</div>`,
  )
  .join('')}`;

if (out.endsWith('.png')) {
  const htmlPath = out.replace(/\.png$/, '.html');
  writeFileSync(htmlPath, html);
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1180, height: 400 } });
  await page.goto(pathToFileURL(resolve(htmlPath)).href);
  await page.screenshot({ path: out, fullPage: true });
  await browser.close();
} else {
  writeFileSync(out, html);
}
console.log(`${packs.reduce((n, p) => n + p.pictures.length, 0)} pictures from ${packs.length} packs -> ${out}`);
