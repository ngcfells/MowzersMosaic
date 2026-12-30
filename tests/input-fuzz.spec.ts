/**
 * Nothing that is typed, pasted, opened as a file or sent as a link may run as code or become part of the page (owner,
 * 2026-12-29). The fields are found on the page, so a new one is tried by itself.
 */
import { expect, test, type Page } from './fixtures';

/** Each would set `window.hit`, or leave an element with `data-fuzz` in the page, if it were taken as code. */
const HOSTILE = [
  '<img data-fuzz src=x onerror="window.hit=1">',
  '"><script data-fuzz>window.hit=1</script>',
  '" onfocus="window.hit=1" autofocus data-fuzz="',
  "');window.hit=1;('",
  '#fff;background:url(https://example.invalid/x)',
  '</style><svg data-fuzz onload=window.hit=1>',
  'javascript:window.hit=1',
  '${window.hit=1}{{constructor.constructor("window.hit=1")()}}',
  '%3Cimg%20data-fuzz%20src=x%20onerror=window.hit=1%3E',
  '{"__proto__":{"hit":1}}',
  '__proto__',
  'constructor#1',
  '10x16#<svg data-fuzz onload=window.hit=1>',
  '10x16#3a7f5c1d9b2e4f60a8c6d2e4f0b1c3"><b data-fuzz>',
  '99x99#3a7f5c1d9b2e4f60a8c6d2e4f0b1c3',
  '٣x٣#3a7f5c1d9b2e4f60a8c6d2e4f0b1c3',
  'daily#2026-02-31',
  'cats#0',
  '-1',
  '1e999',
  '٠١٢٣',
  '\u0000\u202e\ufeff\ud800',
  '😺'.repeat(500),
  'a'.repeat(100_000),
];

const TYPED = 'input:not([type]), input[type=text], input[type=password], input[type=search], input[type=number], input[type=url], input[type=email], input[type=tel], textarea';

/** Watches the page; what comes back checks that nothing got through. */
async function guard(page: Page): Promise<() => Promise<void>> {
  const wrong: string[] = [];
  page.on('pageerror', (error) => wrong.push(`error: ${error.message}`));
  page.on('dialog', (dialog) => {
    wrong.push(`dialog: ${dialog.message()}`);
    void dialog.dismiss();
  });
  page.on('request', (request) => {
    const { protocol, hostname } = new URL(request.url());
    if (protocol.startsWith('http') && hostname !== '127.0.0.1' && hostname !== 'localhost') wrong.push(`request: ${request.url().slice(0, 100)}`);
  });
  return async () => {
    expect(wrong).toEqual([]);
    expect(await page.evaluate(() => (window as { hit?: number }).hit)).toBeUndefined();
    await expect(page.locator('[data-fuzz]')).toHaveCount(0);
  };
}

async function open(page: Page, saved: Record<string, string> = {}, path = '/'): Promise<void> {
  await page.addInitScript((items) => {
    if (localStorage.getItem('fuzz-ready')) return;
    localStorage.setItem('fuzz-ready', '1');
    for (const [key, value] of Object.entries(items)) localStorage.setItem(key, value);
  }, saved);
  await page.goto(path);
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
}

test('no field on the page takes code: seeds, colors, the name and the developer PIN', async ({ page }) => {
  test.setTimeout(120_000);
  const clean = await guard(page);
  await open(page);
  const board = () => page.locator('#board').getAttribute('aria-label');
  const before = await board();
  const fields = await page.locator(TYPED).evaluateAll((all) => all.filter((field) => !(field as HTMLInputElement).readOnly).map((field) => field.id));
  // Without an id a field could not be named here.
  expect(fields).not.toContain('');
  for (const known of ['developer-code', 'theme-number-hex', 'theme-page-hex', 'score-name', 'taf-seed', 'share-paste']) expect(fields).toContain(known);

  for (const id of fields) {
    await page.evaluate(async (id) => {
      for (const other of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) other.close();
      // A dialog says a moment later that it closed, and Settings then puts the PIN question away.
      await new Promise((done) => setTimeout(done, 100));
      const field = document.getElementById(id)!;
      for (let around = field.parentElement; around; around = around.parentElement) {
        if (around instanceof HTMLDetailsElement) around.open = true;
        if (around instanceof HTMLFormElement) around.hidden = false;
        if (around instanceof HTMLDialogElement && !around.open) around.showModal();
      }
    }, id);
    const button = { 'share-paste': '#share-paste-open', 'taf-seed': '#taf-seed-start' }[id];
    for (const text of HOSTILE) {
      // Set in full, as a script could: the length limit of a field holds back only what is typed or pasted.
      await page.evaluate(
        ({ id, text, button }) => {
          const field = document.getElementById(id) as HTMLInputElement;
          field.value = text;
          field.dispatchEvent(new Event('input', { bubbles: true }));
          field.dispatchEvent(new Event('change', { bubbles: true }));
          if (button) document.querySelector<HTMLButtonElement>(button)!.click();
          else field.form?.requestSubmit();
        },
        { id, text, button },
      );
      if (button) await expect(page.locator(`#${id}-status`), `${id}: ${text.slice(0, 40)}`).toContainText('That seed is not right');
      // One PIN is checked at a time, in the background, and others are ignored meanwhile: wait for each answer.
      if (id === 'developer-code') await expect(page.locator('#developer-status'), text.slice(0, 40)).toHaveText('That code is not right.');
    }
  }
  expect(await page.evaluate(() => localStorage.getItem('mosaic-plus-developer-view-v1'))).not.toBe('true');
  expect(await board()).toBe(before);
  await clean();

  // What was saved of it does no harm either when the game is opened again.
  await page.reload();
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await clean();
});

test('the number field of the animation tour takes no code', async ({ page }) => {
  const clean = await guard(page);
  await open(page, { 'mosaic-plus-developer-view-v1': 'true' });
  await page.locator('#about-button').click();
  const field = page.locator('.animation-tour form input');
  await expect(field).toBeVisible();
  for (const text of HOSTILE) {
    await field.evaluate((input: HTMLInputElement, value) => {
      input.value = value;
      input.form!.requestSubmit();
    }, text);
    await expect(page.locator('.animation-tour'), text.slice(0, 40)).toContainText('Type a number from 1 to');
  }
  await clean();
});

test('a backup file full of code is only text', async ({ page }) => {
  test.setTimeout(90_000);
  const clean = await guard(page);
  await open(page);
  const [image, script, attribute, , css] = HOSTILE as [string, string, string, string, string];
  // Sound in shape, so that it is taken, with code in every text there is.
  const game = await page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-game-v1')!) as { puzzle: Record<string, unknown> });
  Object.assign(game.puzzle, { daily: image, pack: attribute, picture: script, pictureName: image, seedText: script, levelName: image, tafLevel: attribute });
  const score = (name: string, timeMs: number) => ({
    id: `"><b data-fuzz>${timeMs}`, name, timeMs, createdAt: 1, difficulty: 'custom', width: 12, height: 8, clueCount: 30, level: 'relaxing',
  });
  const hostileSettings = Object.fromEntries(
    Object.entries(await page.evaluate(() => JSON.parse(localStorage.getItem('mosaic-plus-settings-v1') ?? '{}') as Record<string, unknown>)).map(
      ([key, value]) => [key, typeof value === 'string' ? image : Array.isArray(value) ? HOSTILE.slice(0, 8) : value],
    ),
  );
  const mosaic = (thumbnail: string, id: string) => ({
    id, label: image, difficulty: 'custom', width: 12, height: 8, clueCount: 30, timeMs: 1000, completedAt: 1000, thumbnail,
  });
  const pixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const file = {
    app: 'mowzers-mosaic',
    format: 1,
    savedAt: 1000,
    saved: {
      'mosaic-plus-game-v1': JSON.stringify(game),
      'mosaic-plus-settings-v1': JSON.stringify({
        ...hostileSettings,
        theme: { page: css, board: attribute, filled: image, clear: script, grid: css, accent: css, numberMode: 'custom', numberColor: css },
      }),
      'mosaic-plus-scores-v1': JSON.stringify([score(image, 1000), score(script, 2000), score(attribute, 3000)]),
      'mosaic-plus-handle-v1': image,
      'mosaic-plus-pack-progress-v2': JSON.stringify({ [attribute]: [image], cats: [image, script] }),
      'mosaic-plus-daily-days-v1': JSON.stringify([image, script]),
      'mosaic-plus-daily-complete-v1': image,
      'mosaic-plus-welcome-v1': image,
      'mosaic-plus-developer-view-v1': 'true',
    },
    mosaics: [
      mosaic(pixel, 'one'),
      mosaic(pixel, attribute),
      mosaic('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" onload="window.hit=1"/>', 'two'),
      mosaic('https://example.invalid/x.png', 'three'),
      mosaic(`${pixel}" onerror="window.hit=1`, 'four'),
    ],
  };
  await page.locator('#restore-file').setInputFiles({ name: '<img data-fuzz>.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await expect(page.locator('#confirm-dialog')).toBeVisible();
  await clean();
  const opened = page.waitForEvent('load');
  await page.locator('#confirm-ok').click();
  await opened;
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await clean();
  expect(await page.evaluate(() => localStorage.getItem('mosaic-plus-developer-view-v1'))).toBeNull();
  // Every screen that shows some of it, by the button that opens it.
  const doors = await page.locator('button[id]').evaluateAll((all) =>
    all.map((button) => button.id).filter((id) => /score|gallery|pack|share|settings|difficulty|details|info|theme/.test(id) && !/open|save|copy|clear|delete|reset|undo/.test(id)),
  );
  for (const id of doors) {
    await page.evaluate(async (id) => {
      for (const other of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) other.close();
      // A dialog says a moment later that it closed, and Settings then puts the PIN question away.
      await new Promise((done) => setTimeout(done, 100));
      document.getElementById(id)?.click();
    }, id);
    await clean();
  }
  // The names are there, as the text that they are.
  const shown = await page.evaluate(() => document.body.textContent ?? '');
  expect(shown).toContain('<img data-fuzz src=x');
});

test('a link takes no code', async ({ page }) => {
  const clean = await guard(page);
  await open(page);
  for (const text of HOSTILE.filter((each) => each.length < 1000)) {
    const asText = [...text].map((letter) => (/[\ud800-\udfff]/.test(letter) && letter.length === 1 ? '' : letter)).join('');
    await page.goto(`/?p=${encodeURIComponent(asText)}#${encodeURIComponent(asText)}`);
    await expect(page.locator('.cell').first(), text.slice(0, 40)).toBeVisible({ timeout: 30_000 });
  }
  await clean();
});
