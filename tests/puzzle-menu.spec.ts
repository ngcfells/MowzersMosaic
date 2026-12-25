import { expect, test } from '@playwright/test';

/** Text used to run out of the sides of its button in Choose puzzle on a computer. */
for (const [width, height, textSize] of [
  [1920, 1000, ''],
  [1280, 720, ''],
  [1024, 768, ''],
  [760, 900, ''],
  [390, 780, ''],
  [320, 640, ''],
  [1280, 800, '24px'],
] as const) {
  test(`every choice in Choose puzzle holds its text at ${width}x${height} ${textSize}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => {
      localStorage.setItem('mosaic-plus-welcome-v1', 'seen');
    });
    await page.goto('/');
    // Five sizes, five difficulties and the daily.
    await expect(page.locator('.choice-option')).toHaveCount(11);
    const result = await page.evaluate((size) => {
      if (size) document.documentElement.style.fontSize = size;
      document.querySelector<HTMLDialogElement>('#difficulty-dialog')!.showModal();
      const over: string[] = [];
      for (const option of document.querySelectorAll('.choice-option')) {
        const box = option.getBoundingClientRect();
        for (const text of option.querySelectorAll('.choice-name, .choice-meta')) {
          const range = document.createRange();
          range.selectNodeContents(text);
          for (const line of range.getClientRects()) {
            if (line.right > box.right - 4 || line.left < box.left || line.bottom > box.bottom) {
              over.push(text.textContent ?? '');
            }
          }
        }
      }
      const tops = [...document.querySelectorAll('#taf-level-list .choice-option')].map((each) =>
        Math.round(each.getBoundingClientRect().top),
      );
      return { over, rows: new Set(tops).size };
    }, textSize);
    expect(result.over).toEqual([]);
    // On a computer all five difficulties stand side by side.
    if (width >= 1024 && !textSize) expect(result.rows).toBe(1);
  });
}
