import { describe, expect, test } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { beanThrows, planBeans } from '../src/seasons/winter-2026/setsubun';
import { SEA_HATS, paintedHat } from '../src/ui/sea-art';

for (const view of [{ width: 390, height: 844 }, { width: 1280, height: 720 }]) {
  describe(`the beans after the running cat, on a page ${view.width} wide`, () => {
    const left = view.width * 0.1;
    const wide = view.width * 0.8;
    const tiles = Array.from({ length: 100 }, (_, index) => ({ x: left + (((index % 10) + 0.5) * wide) / 10, y: 100 + (Math.floor(index / 10) + 0.5) * 50, size: wide / 10 }));
    const box = { left, right: left + wide, top: 100, bottom: 600, width: wide, height: 500 };
    const { passes } = planBeans({ table: box, board: box, tiles, view }, mulberry32(3), 'ogre-run');

    test('all are thrown from one place off the page, behind the cat', () => {
      expect(passes.length).toBeGreaterThan(1);
      for (const pass of passes) {
        const beans = beanThrows(pass, view);
        expect(new Set(beans.map(({ from }) => from.x)).size).toBe(1);
        const x = beans[0]!.from.x;
        // A bean is 0.12 of the cat's height wide.
        if (pass.way === 1) expect(x).toBeLessThan(-pass.height * 0.06);
        else expect(x).toBeGreaterThan(view.width + pass.height * 0.06);
      }
    });

    test('each comes down where the cat is by then', () => {
      for (const pass of passes) {
        for (const { to, at, fly } of beanThrows(pass, view)) {
          expect(at).toBeGreaterThanOrEqual(0);
          const share = (at + fly - pass.enterAt) / (pass.exitAt - pass.enterAt);
          const cat = pass.from + (pass.to - pass.from) * share;
          expect(Math.abs(to.x - cat)).toBeLessThan(pass.width * 0.62);
        }
      }
    });
  });
}

test('a painted hat lies in its place in the box of the hats', () => {
  expect(SEA_HATS).toHaveLength(10);
  expect(paintedHat('hat-straw')).toContain('left:-10.00%;top:15.38%;width:120.00%;height:92.31%');
});
