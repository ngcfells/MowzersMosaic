import { expect, type Locator, type Page } from '@playwright/test';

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
  'settings-extras-title',
  'settings-theme-title',
  'settings-sound-title',
  'settings-access-title',
  'settings-app-title',
] as const;

/** Opens one folded Settings section, if it is not open already. */
export async function openSettingsSection(page: Page, id: string): Promise<void> {
  const details = page.locator('#settings-dialog details').filter({
    has: page.locator(`#${id}`),
  });
  if ((await details.getAttribute('open')) === null) {
    await details.locator('summary').click();
  }
  await expect(details).toHaveAttribute('open', /.*/);
}

/** Opens every Settings section for checks that are not about folding. */
export async function openAllSettingsSections(page: Page): Promise<void> {
  for (const id of SETTINGS_SECTIONS) await openSettingsSection(page, id);
}
