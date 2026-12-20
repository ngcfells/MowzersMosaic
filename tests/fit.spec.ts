import { expect, test, type Page } from '@playwright/test';
import { clickMenuItem, openAllSettingsSections, openMenu, openPuzzleSize } from './helpers';

/**
 * Every screen and event on a phone keeps its parts inside their boxes: nothing hangs
 * out of a dialog, card or the screen, and the page itself never scrolls. Checked with
 * the default settings and with every setting that adds something to the screen.
 */

const ALL_ON = {
  highScores: true,
  mistakeCheck: true,
  hintsEnabled: true,
  ratingEnabled: true,
  dailyEnabled: true,
  shareEnabled: true,
  galleryEnabled: true,
  statsEnabled: true,
  tileMarks: true,
  sceneCaptions: true,
  shuffleEffect: 'fish',
  patterns: true,
  showZoomButtons: true,
  holidayTheme: true,
  music: true,
};

const SETTINGS: Array<[string, Record<string, unknown> | null]> = [
  ['default settings', null],
  ['every visible extra on', ALL_ON],
];

const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 360, height: 640 },
];

/** Problems in one root: parts outside the root, outside a framed parent, or text spilling out. */
async function fitProblems(page: Page, rootSelector: string): Promise<string[]> {
  return page.evaluate((selector) => {
    const root = document.querySelector(selector) as HTMLElement | null;
    if (!root) return [`${selector}: not found`];
    const problems: string[] = [];
    const tolerance = 1.5;
    const name = (el: Element) => {
      const id = el.id ? `#${el.id}` : '';
      const cls =
        typeof el.className === 'string' && el.className.trim()
          ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}`
          : '';
      const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 24);
      return `${el.tagName.toLowerCase()}${id}${cls}${text ? ` "${text}"` : ''}`;
    };
    const shown = (el: Element) => {
      if (el.closest('[hidden], [aria-hidden="true"], #board, .celebration-layer')) return false;
      // The inside of a closed section is not drawn, though it still reports a size.
      for (let up: Element | null = el; up; up = up.parentElement) {
        const section = up.parentElement;
        if (section instanceof HTMLDetailsElement && !section.open && up.tagName !== 'SUMMARY') return false;
      }
      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none') return false;
      if (style.position === 'absolute' && style.clip !== 'auto' && style.clip !== '') return false;
      const box = el.getBoundingClientRect();
      if (box.width <= 2 || box.height <= 2) return false;
      // Parked off the screen on purpose until it is needed, such as a skip link.
      const parked =
        (style.position === 'absolute' || style.position === 'fixed') &&
        (box.bottom <= 0 || box.top >= window.innerHeight || box.right <= 0 || box.left >= window.innerWidth);
      return !parked;
    };
    const outside = (inner: DOMRect, outer: DOMRect, axes: 'xy' | 'x') => {
      const sides: string[] = [];
      if (inner.left < outer.left - tolerance) sides.push(`left ${Math.round(outer.left - inner.left)}px`);
      if (inner.right > outer.right + tolerance) sides.push(`right ${Math.round(inner.right - outer.right)}px`);
      if (axes === 'xy') {
        if (inner.top < outer.top - tolerance) sides.push(`top ${Math.round(outer.top - inner.top)}px`);
        if (inner.bottom > outer.bottom + tolerance) {
          sides.push(`bottom ${Math.round(inner.bottom - outer.bottom)}px`);
        }
      }
      return sides;
    };
    const scrollsY = (el: Element) => /(auto|scroll)/.test(getComputedStyle(el).overflowY);
    const scrollsX = (el: Element) => /(auto|scroll)/.test(getComputedStyle(el).overflowX);
    const framed = (el: Element) => {
      const style = getComputedStyle(el);
      const border = ['Top', 'Right', 'Bottom', 'Left'].some(
        (side) =>
          parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0 &&
          style.getPropertyValue(`border-${side.toLowerCase()}-style`) !== 'none',
      );
      const fill = style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent';
      return border || fill;
    };

    // The root itself stays on the screen.
    const rootBox = root.getBoundingClientRect();
    const screen = new DOMRect(0, 0, window.innerWidth, window.innerHeight);
    for (const side of outside(rootBox, screen, 'xy')) problems.push(`${name(root)} off screen: ${side}`);

    for (const el of Array.from(root.querySelectorAll('*'))) {
      if (!shown(el)) continue;
      const box = el.getBoundingClientRect();
      // The nearest box that clips or scrolls, or the root.
      let clip: Element = root;
      let scrollY = false;
      let scrollX = false;
      for (let up = el.parentElement; up && up !== root; up = up.parentElement) {
        const style = getComputedStyle(up);
        if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
          clip = up;
          scrollY = scrollsY(up);
          scrollX = scrollsX(up);
          break;
        }
      }
      if (clip === root) {
        scrollY = scrollsY(root);
        scrollX = scrollsX(root);
      }
      if (!scrollX) {
        const sides = outside(box, clip.getBoundingClientRect(), scrollY ? 'x' : 'xy');
        if (sides.length) problems.push(`${name(el)} outside ${name(clip)}: ${sides.join(', ')}`);
      }
      // A part never pokes out of a parent drawn as a box (border or fill).
      const parent = el.parentElement;
      if (parent && parent !== clip && framed(parent) && shown(parent) && getComputedStyle(el).position !== 'absolute') {
        const sides = outside(box, parent.getBoundingClientRect(), 'xy');
        if (sides.length) problems.push(`${name(el)} pokes out of ${name(parent)}: ${sides.join(', ')}`);
      }
      // Block text that runs past its own box.
      const style = getComputedStyle(el);
      if (
        !style.display.startsWith('inline') &&
        style.overflowX === 'visible' &&
        el.scrollWidth > el.clientWidth + 1 &&
        el.clientWidth > 0
      ) {
        problems.push(`${name(el)} text runs ${el.scrollWidth - el.clientWidth}px past its box`);
      }
    }
    return [...new Set(problems)];
  }, rootSelector);
}

async function pageProblems(page: Page): Promise<string[]> {
  const scroll = await page.evaluate(() => {
    const doc = document.scrollingElement as HTMLElement;
    return { h: doc.scrollHeight - window.innerHeight, w: doc.scrollWidth - window.innerWidth };
  });
  const problems: string[] = [];
  if (scroll.h > 1) problems.push(`page scrolls ${scroll.h}px down`);
  if (scroll.w > 1) problems.push(`page scrolls ${scroll.w}px sideways`);
  return problems;
}

async function openGame(page: Page, settings: Record<string, unknown> | null): Promise<void> {
  if (settings) {
    await page.addInitScript((value) => {
      if (localStorage.getItem('mosaic-plus-fit-seeded') === null) {
        localStorage.setItem('mosaic-plus-settings-v1', JSON.stringify(value));
        localStorage.setItem('mosaic-plus-fit-seeded', '1');
      }
    }, settings);
  }
  // The animation tour borrows the corner icon; these tests open About with it.
  await page.addInitScript(() => {
    (window as { mowzerTour?: boolean }).mowzerTour = false;
  });
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
}

async function solveBoard(page: Page): Promise<void> {
  const solution: number[] = await page.evaluate(() => {
    const raw = localStorage.getItem('mosaic-plus-game-v1');
    return raw ? JSON.parse(raw).puzzle.solution : [];
  });
  expect(solution.length).toBeGreaterThan(0);
  for (let index = 0; index < solution.length; index += 1) {
    if (await page.locator('#win-dialog').evaluate((d) => (d as HTMLDialogElement).open)) break;
    const cell = page.locator(`.cell[data-index="${index}"]`);
    const target = solution[index] === 1 ? 'filled' : 'clear';
    for (let tries = 0; tries < 3; tries += 1) {
      const label = await cell.getAttribute('aria-label');
      if (label?.includes(`, ${target}`)) break;
      await cell.evaluate((element) => (element as HTMLElement).click());
    }
  }
  await expect(page.locator('#win-dialog')).toBeVisible({ timeout: 10_000 });
  // Let the sheet finish sliding in and the board refit above it.
  await page.waitForTimeout(900);
}

/** Opens a dialog from the ☰ menu, or the button if it is in the header. */
async function openFrom(page: Page, id: string): Promise<void> {
  const button = page.locator(`#${id}`);
  if (await button.isVisible()) await button.click();
  else await clickMenuItem(page, id);
}

async function openDialog(page: Page): Promise<string> {
  const id = await page.evaluate(() => {
    const dialogs = Array.from(document.querySelectorAll('dialog[open]'));
    return dialogs.length ? (dialogs[dialogs.length - 1] as HTMLElement).id : '';
  });
  expect(id, 'a dialog is open').not.toBe('');
  await page.waitForTimeout(350);
  return `#${id}`;
}

async function expectFits(page: Page, label: string, root?: string): Promise<void> {
  const problems = [...(await pageProblems(page)), ...(await fitProblems(page, root ?? 'body'))];
  expect.soft(problems, label).toEqual([]);
}

for (const viewport of VIEWPORTS) {
  test.describe(`fits a ${viewport.width}x${viewport.height} phone`, () => {
    test.skip(({ isMobile }) => !isMobile, 'phone screens only');
    test.use({ viewport });

    for (const [settingsName, settings] of SETTINGS) {
      test(`play screen, menu and dialogs, ${settingsName}`, async ({ page }) => {
        test.setTimeout(240_000);
        await openGame(page, settings);
        await expectFits(page, 'play screen');

        await openMenu(page);
        await expectFits(page, 'menu');
        await page.keyboard.press('Escape');

        await openPuzzleSize(page);
        await expectFits(page, 'puzzle menu', await openDialog(page));
        await page.locator('[data-difficulty="custom"]').click();
        await page.locator('#taf-seed-field > summary').click();
        await expectFits(page, 'puzzle menu, custom and seed open', await openDialog(page));
        await page.keyboard.press('Escape');

        await page.locator('#settings-button').click();
        await openAllSettingsSections(page);
        await expectFits(page, 'settings, all sections open', await openDialog(page));
        // Holiday Theming takes over the colors, so Custom colors is not offered then.
        const customize = page.locator('#customize-theme-button');
        if ((await customize.isVisible()) && (await customize.isEnabled())) {
          await customize.click();
          await expectFits(page, 'custom colors', await openDialog(page));
          await page.locator('#theme-cancel-button').click();
        }
        await page.keyboard.press('Escape');
        await expect(page.locator('dialog[open]')).toHaveCount(0);

        for (const id of [
          'help-button',
          'stats-button',
          'gallery-button',
          'share-button',
          'scores-button',
          'packs-button',
          'about-button',
          'credits-button',
        ]) {
          if (!(await page.locator(`#${id}`).count())) continue;
          const hiddenInSettings = await page.locator(`#${id}`).evaluate((el) => (el as HTMLElement).hidden);
          if (hiddenInSettings) continue;
          await openFrom(page, id);
          await expectFits(page, id.replace('-button', ''), await openDialog(page));
          await page.keyboard.press('Escape');
          await expect(page.locator('dialog[open]')).toHaveCount(0);
        }

        // A hint, then a mark, then Restart's question.
        if (await page.locator('#hint-button').isVisible()) {
          await page.locator('#hint-button').click();
          await expect(page.locator('#hint-panel')).toBeVisible();
          await expectFits(page, 'hint panel');
          await page.locator('#hint-show-button').click();
        }
        await page.locator('.cell[data-index="3"]').click();
        await expectFits(page, 'after the first move');
        if (await page.locator('#check-button').isVisible()) {
          await page.locator('#check-button').click();
          await page.waitForTimeout(300);
          await expectFits(page, 'after Check');
        }
        await clickMenuItem(page, 'restart-puzzle-button');
        await expect(page.locator('#confirm-dialog')).toBeVisible();
        await expectFits(page, 'restart question', '#confirm-dialog');
        await page.locator('#confirm-cancel').click();

        // Every step of the tour.
        await page.locator('#help-button').click();
        await page.locator('#tour-button').click();
        for (let step = 1; step <= 15 && (await page.locator('#tour').isVisible()); step += 1) {
          await page.waitForTimeout(450);
          await expectFits(page, `tour step ${step}`, '#tour-card');
          const next = page.locator('#tour-next');
          if (!(await next.isVisible())) break;
          await next.click();
        }
        if (await page.locator('#tour').isVisible()) await page.locator('#tour-skip').click();

        // A new-puzzle animation, described in a caption when that is on: the longest
        // description stays inside the board's frame.
        await page.locator('#new-puzzle-button').click();
        await expect(page.locator('#confirm-dialog')).toBeVisible();
        await page.locator('#confirm-ok').click();
        const layer = page.locator('#paw-shuffle-layer');
        await expect(layer).toBeVisible({ timeout: 15_000 });
        if (settings?.sceneCaptions) {
          await expect(page.locator('#scene-caption')).toBeVisible();
          await expectFits(page, 'animation caption', '.game-card');
        }
        await expect(layer).toBeHidden({ timeout: 15_000 });
        await expect(page.locator('#scene-caption')).toBeHidden();

        // The header folded away.
        await clickMenuItem(page, 'collapse-header-button');
        await page.waitForTimeout(300);
        await expectFits(page, 'play screen, header folded');
      });

      test(`win sheet, ${settingsName}`, async ({ page }) => {
        test.setTimeout(120_000);
        await openGame(page, settings);
        await solveBoard(page);
        await expectFits(page, 'win sheet', '#win-dialog');
        await expectFits(page, 'play screen under the win sheet');
        if (await page.locator('#score-name').isVisible()) {
          await page.locator('#score-name').fill('A rather long handle');
          await page.locator('#score-save-button').click();
          await page.waitForTimeout(300);
          await expectFits(page, 'win sheet, score saved', '#win-dialog');
        }
        await page.locator('#win-collapse').click();
        await page.waitForTimeout(400);
        await expectFits(page, 'win sheet folded', '#win-dialog');
        await page.keyboard.press('Escape');
        await expect(page.locator('#win-dialog')).toBeHidden();
        await page.waitForTimeout(400);
        await expectFits(page, 'play screen after closing the win sheet');
      });

      test(`play screen after a win with the score not yet entered, ${settingsName}`, async ({ page }) => {
        test.setTimeout(120_000);
        await openGame(page, settings);
        await solveBoard(page);
        await page.keyboard.press('Escape');
        await expect(page.locator('#win-dialog')).toBeHidden();
        await page.waitForTimeout(400);
        await expectFits(page, 'play screen with Enter score');
        // Settings still fits the screen afterwards.
        await page.locator('#settings-button').click();
        await expectFits(page, 'settings after a win', await openDialog(page));
      });

      test(`daily win sheet, ${settingsName}`, async ({ page }) => {
        test.setTimeout(150_000);
        await openGame(page, settings);
        await page.locator('#daily-header-button').click();
        await expect(page.locator('#difficulty-label')).toHaveText('Daily · 10×16', { timeout: 60_000 });
        await expect(page.locator('#generating-overlay')).toBeHidden();
        await solveBoard(page);
        await expectFits(page, 'daily win sheet', '#win-dialog');
      });
    }
  });
}

test.describe('fits a phone on the first visit', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone screens only');
  test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 360, height: 640 } });

  test('welcome', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#welcome-dialog')).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(400);
    await expectFits(page, 'welcome', '#welcome-dialog');
  });
});
