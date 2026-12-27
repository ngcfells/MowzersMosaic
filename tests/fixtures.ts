/**
 * What every browser test starts from. Two things make a run short (owner, 2026-12-25: five minutes at most):
 *
 * - No offline copy. A new page otherwise saves all of the game's files for playing offline, for each test anew. Tests
 *   about offline play, updates and the saved copy ask for it with the tag `@offline`.
 * - Quick animations. They run `QUICK` times as fast, and so do the timers that wait for them; the game is the same
 *   otherwise. Tests that look at something halfway through, or at how long it takes, ask for real time with `@realtime`.
 */
import { test as base } from '@playwright/test';

export { expect, type Locator, type Page } from '@playwright/test';

const QUICK = 4;

function quicken(times: number): void {
  // Shorter timers are for fingers (a double tap, a press and hold), longer ones only give up on something. The longest
  // scenes (the grumpy crab with its catfish) take a little over ten seconds.
  const [shortest, longest] = [600, 14_999];
  const real = window.setTimeout.bind(window);
  window.setTimeout = ((handler: TimerHandler, delay = 0, ...rest: unknown[]) =>
    real(handler, delay >= shortest && delay <= longest ? delay / times : delay, ...rest)) as typeof window.setTimeout;

  // The game sets rates of its own and reads them back, so the quick rate stays out of its sight.
  const rate = Object.getOwnPropertyDescriptor(Animation.prototype, 'playbackRate')!;
  Object.defineProperty(Animation.prototype, 'playbackRate', {
    configurable: true,
    get(this: Animation) {
      return (rate.get!.call(this) as number) / times;
    },
    set(this: Animation, value: number) {
      rate.set!.call(this, value * times);
    },
  });
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (this: Element, ...args: Parameters<Element['animate']>) {
    const animation = animate.apply(this, args);
    animation.playbackRate = 1;
    return animation;
  };
}

export const test = base.extend<{ quick: void }>({
  serviceWorkers: async ({}, use, info) => {
    await use(info.tags.includes('@offline') ? 'allow' : 'block');
  },
  quick: [
    async ({ context }, use, info) => {
      if (!info.tags.includes('@realtime')) await context.addInitScript(quicken, QUICK);
      await use();
    },
    { auto: true },
  ],
});
