import { expect, type Locator, type Page } from './fixtures';
import { MUSIC_TRACKS } from '../src/audio/music';
import { SHUFFLE_VARIANTS, WIN_VARIANTS } from '../src/ui/variants';
import { SHUFFLE_GROUPS } from '../src/ui/settings';

/** Share, Your mosaics, Credits, High scores and Puzzle size live in the ☰ menu. */
export async function openMenu(page: Page): Promise<void> {
  const menu = page.locator('#app-menu');
  if (await menu.isVisible()) return;
  await page.locator('#menu-button').click();
  await expect(menu).toBeVisible();
}

/** Opens the ☰ menu and picks one of its items. */
export async function clickMenuItem(page: Page, id: string): Promise<void> {
  await openMenu(page);
  await page.locator(`#${id}`).click();
}

/** Picks a pack in the Puzzle packs window: from the drop-down on a phone, from the list elsewhere. */
export async function choosePack(page: Page, id: string): Promise<void> {
  await expect(page.locator('#packs-dialog')).toBeVisible();
  const select = page.locator('#pack-select');
  if (await select.isVisible()) await select.selectOption(id);
  else await page.locator(`#pack-list [data-pack="${id}"]`).click();
}

/** Whether a menu item is offered (shown in the menu when it is open). */
export async function expectMenuItem(locator: Locator, shown: boolean): Promise<void> {
  if (shown) await expect(locator).not.toHaveAttribute('hidden', /.*/);
  else await expect(locator).toHaveAttribute('hidden', /.*/);
}

/**
 * Opens the puzzle size dialog: the header chip on wide screens, the menu item where the
 * chip is hidden to give the board more room (phones).
 */
export async function openPuzzleSize(page: Page): Promise<void> {
  const chip = page.locator('#difficulty-button');
  if (await chip.isVisible()) await chip.click();
  else await clickMenuItem(page, 'menu-puzzle-button');
  await expect(page.locator('#difficulty-dialog')).toBeVisible();
}

export const SETTINGS_SECTIONS = [
  'settings-play-title',
  'settings-computer-title',
  'settings-extras-title',
  'settings-theme-title',
  'settings-palette-title',
  'settings-sound-title',
  'settings-format-title',
  'settings-access-title',
  'settings-backup-title',
  'settings-app-title',
] as const;

/** Opens one folded Settings section, if it is not open already. */
export async function openSettingsSection(page: Page, id: string): Promise<void> {
  // A fold at the end of About and updates (owner, 2026-12-31).
  if (id === 'settings-backup-title') await openSettingsSection(page, 'settings-app-title');
  const details = page.locator(`#settings-dialog details:has(> summary #${id})`);
  if ((await details.getAttribute('open')) === null) {
    await details.locator(':scope > summary').click();
  }
  await expect(details).toHaveAttribute('open', /.*/);
}

/** Opens the list of tracks, inside Music and sound. */
export async function openSelectTracks(page: Page): Promise<void> {
  await openSettingsSection(page, 'settings-sound-title');
  await page.locator('#music-track-choices > summary').click();
  await expect(page.locator('#music-track-list')).toBeVisible();
}

/** The track that plays, or would with the music on. */
export async function currentTrack(page: Page): Promise<string> {
  const src = await page.locator('#music-audio').getAttribute('src');
  return MUSIC_TRACKS.find(({ file, aacUrl, mp3Url }) => [file, aacUrl, mp3Url].includes(src ?? ''))?.id ?? '';
}

/** The tracks that Select Tracks lists now, whether it is open or not. */
export const listedTracks = (page: Page): Promise<string[]> =>
  page.locator('.music-choice:not([hidden]) input').evaluateAll((list) => list.map((each) => (each as HTMLInputElement).value));

/** Opens every Settings section for checks that are not about folding, in one trip: seven real clicks take over a second. */
export async function openAllSettingsSections(page: Page): Promise<void> {
  const missing = await page.locator('#settings-dialog').evaluate((dialog, ids) => {
    const folded = ids.map((id) => dialog.querySelector(`#${id}`)?.closest('details'));
    dialog.querySelector<HTMLDetailsElement>('#music-track-choices')!.open = true;
    for (const details of folded) if (details && !details.open) details.querySelector('summary')!.click();
    return ids.filter((_, index) => !folded[index]?.open);
  }, SETTINGS_SECTIONS);
  expect(missing, 'sections that did not open').toEqual([]);
}

/**
 * Makes the next animation play one variant. Math.random is held at the value that picks it
 * until the layer names its variant, and is random again from there on. `last` is the variant
 * that animation played before, which the app leaves out.
 */
async function pinVariant(
  page: Page,
  layer: string,
  variants: readonly string[],
  variant: string,
  last?: string,
): Promise<void> {
  const pool = variants.filter((name) => name !== last);
  const index = pool.indexOf(variant);
  expect(index, `${variant} is a variant`).toBeGreaterThanOrEqual(0);
  await page.evaluate(
    ({ value, selector }) => {
      const real = Math.random;
      Math.random = () => value;
      // A pinned animation is the one that plays: no laughing mice instead of it.
      (window as { mowzerMice?: number }).mowzerMice = 0;
      const target = document.querySelector(selector);
      if (!target) throw new Error(`${selector} not found`);
      const observer = new MutationObserver(() => {
        if (!target.hasAttribute('data-variant')) return;
        observer.disconnect();
        Math.random = real;
      });
      observer.observe(target, { attributes: true, attributeFilter: ['data-variant'] });
    },
    { value: (index + 0.5) / pool.length, selector: layer },
  );
}

/**
 * Has the game play `effect`, also after a reload. For a new puzzle it chooses the group that it is in, in the open Settings. A win has no
 * setting: there it takes the place of every everyday one, and 'season' plays only those of the seasons that are on.
 */
export async function choosePlay(page: Page, menu: 'shuffle' | 'win', effect: string): Promise<void> {
  const ask = ([key, value]: readonly [string, string]) => {
    const own = window as { mowzerPlay?: Record<string, string> };
    own.mowzerPlay = { ...own.mowzerPlay, [key]: value };
  };
  await page.addInitScript(ask, [menu, effect] as const);
  await page.evaluate(ask, [menu, effect] as const);
  if (menu === 'win') return;
  const groups: Record<string, readonly string[]> = SHUFFLE_GROUPS;
  const group = Object.keys(groups).find((each) => groups[each]!.includes(effect));
  if (!group) throw new Error(`No group has ${effect}.`);
  await page.locator('#shuffle-effect').selectOption(group);
}

export async function pinShuffle<K extends keyof typeof SHUFFLE_VARIANTS>(
  page: Page,
  kind: K,
  variant: (typeof SHUFFLE_VARIANTS)[K][number],
  last?: (typeof SHUFFLE_VARIANTS)[K][number],
): Promise<void> {
  await pinVariant(page, '#paw-shuffle-layer', SHUFFLE_VARIANTS[kind], variant, last);
}

export async function pinWin<K extends keyof typeof WIN_VARIANTS>(
  page: Page,
  kind: K,
  variant: (typeof WIN_VARIANTS)[K][number],
): Promise<void> {
  await pinVariant(page, '#celebration-layer', WIN_VARIANTS[kind], variant);
}

/** What window.mowzerCat takes: see catPinOf in src/ui/sheet-cat.ts. */
export type CatPinValue =
  | boolean
  | number
  | {
      comes?: boolean;
      temper?: 'gentle' | 'playful' | 'wild';
      coat?: number;
      breaks?: boolean;
      parade?: boolean;
    };

/**
 * Settles the sheet cat for the wins that follow, until the page is loaded again: `true` brings it to every win
 * that can have one, `false` keeps it away, an object says what it is like as well. A pinned win (pinWin) has no
 * cat unless it is asked for here.
 */
export async function pinCat(page: Page, cat: CatPinValue): Promise<void> {
  await page.evaluate((value) => {
    (window as { mowzerCat?: unknown }).mowzerCat = value;
  }, cat);
}

/**
 * Clicks every square until it is as the solution has it, and stops when the board is won. All of it is one trip to the
 * page: square by square from here took hundreds, some seven seconds a board.
 */
export async function clickSolution(page: Page, solution: readonly number[]): Promise<void> {
  const wrong = await page.evaluate(async (squares) => {
    const won = () => (document.getElementById('win-dialog') as HTMLDialogElement).open || Boolean(document.querySelector('.celebration-layer.is-loose'));
    const missed: number[] = [];
    for (const [index, square] of squares.entries()) {
      if (won()) break;
      const target = square === 1 ? ', filled' : ', clear';
      const right = () => Boolean(document.querySelector(`.cell[data-index="${index}"]`)?.getAttribute('aria-label')?.includes(target));
      for (let tries = 0; tries < 3 && !right(); tries += 1) {
        document.querySelector<HTMLElement>(`.cell[data-index="${index}"]`)!.click();
        // The page gets its turn after each click, as it does after a player's.
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      if (!right() && !won()) missed.push(index);
    }
    return missed;
  }, [...solution]);
  expect(wrong, 'squares that did not take their mark').toEqual([]);
}
