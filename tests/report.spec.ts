import { expect, test, type Page } from './fixtures';

async function openGame(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.cell').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#generating-overlay')).toBeHidden();
}

test('a missed key release does not fold later moves into one Undo', async ({ page }) => {
  await openGame(page);
  const cell = (index: number) => page.locator(`.cell[data-index="${index}"]`);
  await cell(0).focus();
  await page.keyboard.down('f');
  await cell(5).click();
  await cell(7).click();
  await page.locator('#undo-button').click();
  await expect(cell(0)).toHaveAttribute('aria-label', /, filled/);
  await expect(cell(5)).toHaveAttribute('aria-label', /, filled/);
});

test('the win report drops away to show the whole mosaic', async ({ page }) => {
  await openGame(page);
  const solution: number[] = await page.evaluate(
    () => JSON.parse(localStorage.getItem('mosaic-plus-game-v1') ?? '{}').puzzle.solution,
  );
  for (let index = 0; index < solution.length; index += 1) {
    if (await page.locator('#win-dialog').isVisible()) break;
    const cell = page.locator(`.cell[data-index="${index}"]`);
    const target = solution[index] === 1 ? 'filled' : 'clear';
    for (let tries = 0; tries < 3; tries += 1) {
      if ((await cell.getAttribute('aria-label'))?.includes(`, ${target}`)) break;
      await cell.evaluate((element) => (element as HTMLElement).click());
    }
  }
  await expect(page.locator('#win-dialog')).toBeVisible({ timeout: 10_000 });
  await page.locator('#win-collapse').click();
  await expect(page.locator('#play-again-button')).toBeHidden();
  const sheet = await page.locator('#win-dialog').boundingBox();
  // A row to fold it out, and one with what the cat can play.
  expect(sheet?.height).toBeLessThan(120);
  await page.locator('#win-collapse').click();
  await expect(page.locator('#play-again-button')).toBeVisible();
});
