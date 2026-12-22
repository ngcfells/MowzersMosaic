/**
 * Plays every animation at every board size on a phone and a computer, measures what is in it against the squares and
 * takes a picture of each, to review how they are sized.
 *
 *   npx vite preview --host 127.0.0.1 --port 4173 --strictPort      (after a build)
 *   node scripts/audit/animation-sizes.mjs OUT_DIR [phone|desktop] [name filter]
 *
 * It uses the animation tour (Developer View). Chance is seeded, so the same run gives the same pictures. Writes
 * OUT_DIR/sizes.json and OUT_DIR/<screen>/<number>-<kind>-<variant>-<columns>.jpg.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [out, onlyScreen, filter] = process.argv.slice(2);
if (!out) throw new Error('Give a folder for the results.');
const BASE = process.env.BASE ?? 'http://127.0.0.1:4173/';
const SCREENS = {
  phone: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1280, height: 960 } },
};
const BOARDS = [
  ['small', 6],
  ['medium', 8],
  ['large', 10],
  ['extra-large', 12],
];
/** How far through the animation it is held to be measured. The picture is the one with the most in it. */
const MOMENTS = [0.15, 0.27, 0.38, 0.5, 0.62, 0.75];

async function review(browser, screen, board, columns) {
  const context = await browser.newContext({ ...SCREENS[screen], deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.addInitScript((size) => {
    localStorage.setItem('mosaic-plus-welcome-v1', 'seen');
    localStorage.setItem('mosaic-plus-developer-view-v1', 'true');
    localStorage.setItem(
      'mosaic-plus-settings-v1',
      JSON.stringify({ holidayTheme: false, difficulty: size, sound: false, music: false }),
    );
  }, board);
  await page.goto(BASE);
  await page.locator('.cell').first().waitFor({ timeout: 60_000 });
  // The very first board is always Large: pick the size in Choose puzzle.
  await page.evaluate((size) => {
    document.querySelector(`[data-difficulty="${size}"]`).click();
    document.querySelector('#start-puzzle-button').click();
  }, board);
  await page.waitForTimeout(400);
  await page.waitForFunction(
    (width) =>
      !document.querySelector('#new-puzzle-button').disabled &&
      document.querySelector('#board').style.getPropertyValue('--cols') === String(width),
    columns,
    { timeout: 60_000 },
  );
  await page.waitForTimeout(700);
  const cells = await page.locator('.cell').count();
  const rows = [];
  let total = Infinity;
  for (let number = 1; number <= total; number += 1) {
    // Seeded by the animation's number: the same dice at every board size.
    const stop = await page.evaluate((seed) => {
      let value = seed * 7919 + 17;
      Math.random = () => {
        value = (value * 16807) % 2147483647;
        return value / 2147483647;
      };
      document.querySelector('#about-button').click();
      const title = document.querySelector('.animation-tour-title');
      return { title: title.querySelector('strong').textContent, detail: title.querySelector('span').textContent };
    }, number);
    total = Number(/(\d+) in all/.exec(stop.detail)?.[1] ?? 0);
    if (!total) throw new Error(`${screen} ${board} #${number}: ${stop.detail}`);
    const win = stop.detail.includes('· win ·');
    const name = `${stop.title.replace(/^#\d+ /, '')} ${stop.detail.split(' · ')[0]}`;
    if ((win && board !== 'large') || (filter && !name.toLowerCase().includes(filter.toLowerCase()))) continue;
    await page.waitForTimeout(120);
    const found = await page.evaluate(
      ({ moments, win }) => {
        const layer = win
          ? document.querySelector('.celebration-layer.is-preview')
          : document.querySelector('#paw-shuffle-layer');
        const game = document.querySelector('.game-card') ?? document.body;
        const running = () => [
          ...new Set([...layer.getAnimations({ subtree: true }), ...game.getAnimations({ subtree: true })]),
        ];
        const ends = running()
          .map((animation) => Number(animation.effect?.getComputedTiming().endTime))
          .filter(Number.isFinite);
        const length = Math.max(1, ...ends);
        const hold = (at) => {
          for (const animation of running()) {
            animation.pause();
            animation.currentTime = at;
          }
        };
        const tile = document.querySelector('.cell').getBoundingClientRect().width;
        const seen = {};
        let best = { count: -1, at: 0 };
        for (const moment of moments) {
          hold(length * moment);
          let count = 0;
          for (const element of layer.querySelectorAll('*')) {
            if (!(element instanceof HTMLElement) || !element.className) continue;
            const box = element.getBoundingClientRect();
            if (box.width < 2 || box.right < 0 || box.left > innerWidth || box.bottom < 0 || box.top > innerHeight) continue;
            if (!element.checkVisibility({ opacityProperty: true })) continue;
            const kind = String(element.className).split(' ')[0];
            const area = (Math.min(box.right, innerWidth) - Math.max(box.left, 0)) * (Math.min(box.bottom, innerHeight) - Math.max(box.top, 0));
            if (area > tile * tile) count += 1;
            const had = (seen[kind] ??= { most: 0, w: 0, h: 0 });
            had.w = Math.max(had.w, element.offsetWidth);
            had.h = Math.max(had.h, element.offsetHeight);
            had.now = (had.now ?? 0) + 1;
          }
          for (const had of Object.values(seen)) {
            had.most = Math.max(had.most, had.now ?? 0);
            delete had.now;
          }
          if (count > best.count) best = { count, at: length * moment };
        }
        hold(best.at);
        return { tile, length: Math.round(length), seen };
      },
      { moments: MOMENTS, win },
    );
    const file = `${String(number).padStart(3, '0')}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${columns}.jpg`;
    await page.screenshot({ path: `${out}/${screen}/${file}`, type: 'jpeg', quality: 70 });
    rows.push({ screen, board, columns, number, name, win, file, ...found });
  }
  await context.close();
  console.log(`${screen} ${board}: ${rows.length} animations, ${cells} squares`);
  return rows;
}

const jobs = [];
for (const screen of Object.keys(SCREENS)) {
  if (onlyScreen && onlyScreen !== screen) continue;
  mkdirSync(`${out}/${screen}`, { recursive: true });
  for (const [board, columns] of BOARDS) jobs.push([screen, board, columns]);
}
const browser = await chromium.launch();
const results = [];
await Promise.all(
  [0, 1, 2].map(async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) results.push(...(await review(browser, ...job)));
  }),
);
await browser.close();
writeFileSync(`${out}/sizes.json`, JSON.stringify(results));
