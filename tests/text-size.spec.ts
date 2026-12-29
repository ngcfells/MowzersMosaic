import { expect, test } from './fixtures';

const rootSize = () => getComputedStyle(document.documentElement).fontSize;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('mosaic-plus-welcome-v1', 'seen'));
});

/** An iPhone, as far as the game can tell: Apple's font names work, and the body text of the device has this size. */
async function onAnIphone(page: import('@playwright/test').Page, body: number): Promise<void> {
  await page.addInitScript((size) => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = ((name: string, value?: string) =>
      value === '-apple-system-body' || name === '-webkit-touch-callout' || (value === undefined ? supports(name) : supports(name, value))) as typeof CSS.supports;
    // Before the scripts of the game, which run before DOMContentLoaded.
    document.addEventListener('readystatechange', () => {
      if (document.querySelector('#device')) return;
      const style = document.createElement('style');
      style.id = 'device';
      style.textContent = `.device-text-probe { font-size: ${size}px !important }`;
      document.head.append(style);
    });
  }, body);
}

test('text is as large as on the device, unless the player chose a size @phone', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="text-scale"]')).toHaveAttribute('content', 'scale');
  await expect(page.locator('#text-size')).toHaveValue('device');
  expect(await page.evaluate(rootSize)).toBe('16px');
  expect(await page.evaluate(() => document.documentElement.style.fontSize)).toBe('');
  const choose = (value: string) => page.evaluate((to) => {
    const select = document.querySelector<HTMLSelectElement>('#text-size')!;
    select.value = to;
    select.dispatchEvent(new Event('change'));
  }, value);
  await choose('130');
  expect(await page.evaluate(rootSize)).toBe('20.8px');
  // Standard is a choice of its own now, and is kept.
  await choose('100');
  await page.reload();
  await expect(page.locator('#text-size')).toHaveValue('100');
  expect(await page.evaluate(() => document.documentElement.style.fontSize)).toBe('16px');
  await choose('device');
  expect(await page.evaluate(() => document.documentElement.style.fontSize)).toBe('');
});

for (const [body, root] of [[17, 16], [25.5, 24], [53, 32]] as const) {
  test(`on an iPhone with text of ${body} px the game has ${root} px`, async ({ page }) => {
    await onAnIphone(page, body);
    await page.goto('/');
    await expect.poll(() => page.evaluate(rootSize)).toBe(`${root}px`);
    await expect(page.locator('.device-text-probe')).toHaveCount(0);
  });
}

test('a new text size of the iPhone shows when the player comes back to the game', async ({ page }) => {
  await onAnIphone(page, 17);
  await page.goto('/');
  await expect.poll(() => page.evaluate(rootSize)).toBe('16px');
  await page.evaluate(() => {
    document.querySelector('#device')!.textContent = '.device-text-probe { font-size: 34px !important }';
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(await page.evaluate(rootSize)).toBe('32px');
});

test('with the largest text the first page and the bottom bar hold their words on the smallest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await onAnIphone(page, 53);
  await page.goto('/');
  await expect.poll(() => page.evaluate(rootSize)).toBe('32px');
  await page.evaluate(() => document.fonts.ready);
  const over = await page.evaluate(() => {
    document.querySelector<HTMLDialogElement>('#first-dialog')!.showModal();
    const found: string[] = [];
    let seen = 0;
    for (const part of document.querySelectorAll<HTMLElement>('#first-title, #first-presets .preset-button, #hint-button, #check-button, #new-puzzle-button, #level-tag')) {
      if (!part.checkVisibility()) continue;
      seen += 1;
      const range = document.createRange();
      range.selectNodeContents(part);
      const [words, box] = [range.getBoundingClientRect(), part.getBoundingClientRect()];
      if (words.left < box.left - 1 || words.right > box.right + 1 || box.right > innerWidth) found.push(part.id || part.textContent!.trim());
    }
    return { found, seen };
  });
  expect(over.found).toEqual([]);
  // The title, sixteen palettes and what the bar shows.
  expect(over.seen).toBeGreaterThan(18);
});
