// Still pictures of daily specials, to look at before a release: a phone in the dark theme and a wide page in the light one.
//
//   node node_modules/vite/bin/vite.js build
//   node scripts/daily-shots.mjs 03-11 03-12 2027-03-22
//
// A day that moves needs the year: 2027-03-22 is what that very date has. The build in dist/ is served by the script itself.
// In shots/daily/ (not in git): sheet-phone-1.png, sheet-wide-1.png and so on, one row a day with the new-puzzle scene
// on the left and the win on the right, and every frame on its own, <day>-<view>-<reload|win><n>.png.
// It ends with an error if a scene did not play or the page reported anything.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const FRAMES = 7;
const DAYS_A_SHEET = 5;
const AT_ONCE = 5;
const VIEWS = [
  // `top` and `tall` are the part of the page that goes on the sheet; `shown` is which of the frames do.
  { name: 'phone', width: 375, height: 812, colorScheme: 'dark', across: 138, top: 50, tall: 650, shown: [0, 1, 2, 3, 4, 5, 6] },
  { name: 'wide', width: 1280, height: 800, colorScheme: 'light', across: 322, top: 0, tall: 800, shown: [1, 3, 5] },
];

const days = process.argv.slice(2);
if (!days.length || days.some((day) => !/^(\d{4}-)?\d\d-\d\d$/.test(day))) {
  console.error('Which days? For example: node scripts/daily-shots.mjs 03-11 2027-03-22');
  process.exit(1);
}
const root = fileURLToPath(new URL('../', import.meta.url));
const out = `${root}shots/daily/`;
mkdirSync(out, { recursive: true });
const storageState = JSON.parse(readFileSync(`${root}tests/storage-state.json`, 'utf8'));

const server = await preview({ root, logLevel: 'error', preview: { host: '127.0.0.1', port: 4183 } });
const address = server.resolvedUrls.local[0];
// The game's saved settings belong to an address: they have to be given to this one.
const state = { ...storageState, origins: (storageState.origins ?? []).map((one) => ({ ...one, origin: new URL(address).origin })) };
const browser = await chromium.launch();
let failed = 0;

/** Stops every animation of the page and photographs it at even steps. */
async function shoot(page, layer, longest, name) {
  await page.waitForTimeout(150);
  const total = await page.evaluate((selector) => {
    const box = document.querySelector(selector);
    const all = document.getAnimations().filter(({ effect }) => effect?.target);
    window.__all = all;
    for (const one of all) one.pause();
    const ends = all.filter(({ effect }) => box.contains(effect.target)).map(({ effect }) => effect.getComputedTiming()).map(({ delay, duration, iterations }) => delay + duration * (iterations === Infinity ? 1 : iterations));
    return Math.max(...ends);
  }, layer);
  for (let index = 0; index < FRAMES; index += 1) {
    await page.evaluate((at) => {
      for (const one of window.__all) try { one.currentTime = at; } catch { /* one that is gone */ }
    }, (Math.min(total, longest) * (index + 0.6)) / FRAMES);
    await page.screenshot({ path: `${out}${name}${index}.png` });
  }
  return Math.round(total);
}

async function photograph(day, { name, width, height, colorScheme }) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, storageState: state, serviceWorkers: 'block' });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', ({ message }) => problems.push(message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type()) && !message.text().includes('Service Worker')) problems.push(message.text());
  });
  let times = '';
  try {
    await page.addInitScript(() => {
      localStorage.setItem('mosaic-plus-developer-view-v1', 'true');
      // While frames are taken, the timers that would end the scene wait.
      const real = window.setTimeout.bind(window);
      const held = [];
      window.setTimeout = (run, delay = 0, ...rest) => (window.__hold && delay >= 2500 ? 9e6 + held.push(() => run(...rest)) : real(run, delay, ...rest));
      window.__release = () => {
        window.__hold = false;
        for (const run of held.splice(0)) run();
      };
    });
    await page.goto(address);
    await page.locator('.cell').first().waitFor();
    await page.waitForTimeout(500);
    await page.locator('#about-button').click();
    await page.waitForTimeout(100);
    await page.waitForFunction(() => !document.querySelector('.is-shuffling'), null, { timeout: 5000 }).catch(() => {});
    await page.evaluate(() => { window.__hold = true; });
    const field = page.locator('.animation-tour form input');
    await field.fill(day.length > 5 ? day : day.replace('-', '/'));
    await field.press('Enter');
    await page.locator('.daily-tile').first().waitFor({ state: 'attached', timeout: 15000 });
    const reload = await shoot(page, '#paw-shuffle-layer', 6500, `${day}-${name}-reload`);
    await page.evaluate(() => {
      for (const one of window.__all) try { one.finish(); } catch { /* one that never ends */ }
      window.__release();
    });
    await page.locator('.celebration-layer.is-preview .daily-prop').first().waitFor({ state: 'attached', timeout: 15000 });
    times = `new puzzle ${reload} ms, win and finale ${await shoot(page, '.celebration-layer.is-preview', 9500, `${day}-${name}-win`)} ms`;
  } catch (error) {
    problems.push(String(error.message).split('\n')[0]);
  }
  await context.close();
  if (problems.length) failed += 1;
  console.log(day, name, times, problems.length ? `\n  ${problems.join('\n  ')}` : 'ok');
  return times !== '';
}

const jobs = days.flatMap((day) => VIEWS.map((view) => ({ day, view })));
const done = new Set();
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  for (let job; (job = jobs.shift()); ) if (await photograph(job.day, job.view)) done.add(`${job.day} ${job.view.name}`);
}));

for (const { name, width, across, top, tall, shown } of VIEWS) {
  const rows = days.filter((day) => done.has(`${day} ${name}`));
  const scale = across / width;
  for (let sheet = 0; sheet * DAYS_A_SHEET < rows.length; sheet += 1) {
    const frame = (file) => `<div style="width:${across}px;height:${Math.round(tall * scale)}px;overflow:hidden"><img src="${file}" style="width:${across}px;margin-top:${-top * scale}px"></div>`;
    const html = rows.slice(sheet * DAYS_A_SHEET, (sheet + 1) * DAYS_A_SHEET)
      .map((day) => `<div style="display:flex;margin-bottom:4px">${['reload', 'win'].flatMap((part) => shown.map((index) => frame(`${day}-${name}-${part}${index}.png`))).join('')}</div>`).join('');
    writeFileSync(`${out}sheet.html`, `<!DOCTYPE html><body style="margin:0;background:#fff">${html}`);
    const page = await browser.newPage({ viewport: { width: across * shown.length * 2, height: 200 } });
    await page.goto(pathToFileURL(`${out}sheet.html`).href);
    await page.screenshot({ path: `${out}sheet-${name}-${sheet + 1}.png`, fullPage: true });
    await page.close();
    console.log(`shots/daily/sheet-${name}-${sheet + 1}.png`);
  }
}
await browser.close();
await server.close();
process.exit(failed ? 1 : 0);
