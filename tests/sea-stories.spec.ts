/** The wins under the sea: each holiday's own story plays to its end, on a phone and on a computer, with nothing wrong in it. */
import { TOUR } from '../src/ui/animation-tour';
import { expect, test } from './fixtures';

const STORIES = TOUR.map((stop, index) => ({ ...stop, number: index + 1 })).filter(({ variant, when }) => variant === 'under-the-sea' && when.includes('win'));
const EACH = 9;

test('there is a win under the sea for every holiday that has one', () => {
  expect(STORIES.length).toBeGreaterThan(50);
});

for (let from = 0; from < STORIES.length; from += EACH) {
  const some = STORIES.slice(from, from + EACH);
  test(`the stories under the sea play: #${some[0]!.number} to #${some.at(-1)!.number}`, async ({ page }) => {
    const wrong: string[] = [];
    page.on('pageerror', (error) => wrong.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' || message.text().includes('Invalid keyframe')) wrong.push(message.text());
    });
    await page.addInitScript(() => localStorage.setItem('mosaic-plus-developer-view-v1', 'true'));
    await page.goto('/');
    await expect(page.locator('.cell').first()).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('#board')).toHaveAttribute('aria-busy', 'false');
    await page.locator('#about-button').click();
    const field = page.locator('.animation-tour form input');
    for (const { number, title } of some) {
      const name = `#${number} ${title}`;
      await field.fill(String(number));
      await field.press('Enter');
      await expect(page.locator('.animation-tour-title')).toContainText(`#${number} `);
      const scene = page.locator('.celebration-layer.is-preview .season-scene.is-under-sea');
      await expect(scene, name).toBeAttached({ timeout: 15_000 });
      // A movement with one moment only goes back to nothing at once: a fish that should look left looks right.
      const short = await scene.evaluate((element) =>
        element.getAnimations({ subtree: true })
          .map(({ effect }) => effect as KeyframeEffect)
          .filter((effect) => effect.getKeyframes().length < 2)
          .map(({ target }) => (target as Element).outerHTML.slice(0, 120)),
      );
      expect(short, name).toEqual([]);
      expect(wrong, name).toEqual([]);
    }
  });
}
