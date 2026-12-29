import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REMIND_STEP_MS, REMIND_TIMES, RemindWatch, planMouseRun } from '../src/ui/hint-remind';
import { CAT_COATS } from '../src/ui/cat-arm';
import { BROWN_TABBY, CAT_FACES, catSideSvg, catSitSvg } from '../src/ui/pets';
import { catAsleepSvg } from '../src/ui/quiet-cats';
import { TOY_MOUSE, WIND_UP_MOUSE } from '../src/ui/toy-mouse';

describe('the wait of the Hint reminders', () => {
  const watching = () => {
    const state = { allowed: true };
    const calls: string[] = [];
    const watch = new RemindWatch({
      stepMs: () => REMIND_STEP_MS,
      allowed: () => state.allowed,
      step: (count) => calls.push(`step ${count}`),
      wake: () => calls.push('wake'),
      clear: () => calls.push('clear'),
    });
    return { watch, state, calls };
  };

  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('takes a step each minute, and goes on', () => {
    const { watch, calls } = watching();
    watch.poke();
    vi.advanceTimersByTime(59_999);
    expect(calls).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(calls).toEqual(['step 1']);
    vi.advanceTimersByTime(6 * 60_000);
    expect(calls).toEqual([1, 2, 3, 4, 5, 6, 7].map((count) => `step ${count}`));
  });

  it('starts from the first minute again at a tap, and wakes only what is there', () => {
    const { watch, calls } = watching();
    watch.poke();
    vi.advanceTimersByTime(30_000);
    watch.poke();
    vi.advanceTimersByTime(2 * 60_000);
    watch.poke();
    vi.advanceTimersByTime(60_000);
    expect(calls).toEqual(['step 1', 'step 2', 'wake', 'step 1']);
  });

  it('takes all of it away when something opens over the board, and counts from the start', () => {
    const { watch, state, calls } = watching();
    watch.poke();
    vi.advanceTimersByTime(3 * 60_000);
    state.allowed = false;
    vi.advanceTimersByTime(60_000);
    state.allowed = true;
    vi.advanceTimersByTime(60_000);
    expect(calls).toEqual(['step 1', 'step 2', 'step 3', 'clear', 'step 1']);
  });

  it('is done with each step before the next', () => {
    const { shine, rise, stay, sink, wind, race } = REMIND_TIMES;
    for (const long of [shine, rise + stay + sink, wind + race + 1100]) expect(long).toBeLessThan(REMIND_STEP_MS / 6);
  });
});

describe('the way of the mouse', () => {
  const button = { left: 10, top: 100, right: 130, bottom: 144 };
  const mouse = { width: 30, height: 16 };
  const way = planMouseRun(button, mouse, 70, 2);

  it('stays inside the button, wheels to its edge', () => {
    for (const { x, y, turn } of way) {
      const upright = Math.abs(turn % 180) < 1;
      const [across, up] = upright ? [15, 8] : [8, 15];
      expect(x - across).toBeGreaterThanOrEqual(button.left);
      expect(x + across).toBeLessThanOrEqual(button.right);
      expect(y - up).toBeGreaterThanOrEqual(button.top);
      expect(y + up).toBeLessThanOrEqual(button.bottom);
    }
  });

  it('ends where it began, on its wheels, and never goes back in time', () => {
    const [first, last] = [way[0]!, way.at(-1)!];
    expect([last.x, last.y, Math.abs(last.turn % 360)]).toEqual([first.x, first.y, 0]);
    expect([first.at, last.at]).toEqual([0, 1]);
    for (let index = 1; index < way.length; index += 1) expect(way[index]!.at).toBeGreaterThanOrEqual(way[index - 1]!.at);
  });

  it('is run by the mouse of the pause, with a key', () => {
    expect(TOY_MOUSE).not.toContain('wind-key');
    expect(WIND_UP_MOUSE).toContain('wind-key');
  });
});

describe('Mowzer', () => {
  it('is the only large cat with a collar, and a little browner than he was', () => {
    const { fur, tabby } = CAT_FACES[BROWN_TABBY]!;
    expect(fur).toBe('#9b866d');
    expect(CAT_COATS.find(({ id }) => id === 'brown-tabby')!.fur).toBe(fur);
    for (const paint of CAT_FACES.keys()) {
      for (const cat of [catAsleepSvg(paint), catSitSvg(paint), catSideSvg(paint)]) {
        expect(cat.includes(tabby!.collar), `coat ${paint}`).toBe(paint === BROWN_TABBY);
      }
    }
  });
});
