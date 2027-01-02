import { describe, expect, it } from 'vitest';
import { helperCats, inTurn } from '../src/ui/helper-cat';
import { PAUSE_ACTS, PAUSE_WAIT, sleepAfter } from '../src/ui/pause-cat';
import { LATER_COATS, MORE_COATS } from '../src/ui/more-coats';
import { WASH } from '../src/ui/pause-poses';
import { MOWZER, CAT_FACES, allowOnlyCat, catCoat, catRiderSvg, catSideSvg, catSitSvg, catTopSvg } from '../src/ui/pets';
import { catAsleepSvg } from '../src/ui/quiet-cats';
import { RIBBON, ribbonColor } from '../src/ui/ribbon-pose';

describe('the cat of the pause', () => {
  it('does each thing once before any comes again, and never one twice in a row', () => {
    for (const random of [Math.random, () => 0, () => 0.999]) {
      const order = inTurn(PAUSE_ACTS, random);
      const done = Array.from({ length: PAUSE_ACTS.length * 5 }, () => order.next().value);
      for (let round = 0; round < 5; round += 1) {
        expect(new Set(done.slice(round * PAUSE_ACTS.length, (round + 1) * PAUSE_ACTS.length)).size).toBe(PAUSE_ACTS.length);
      }
      done.forEach((act, index) => expect(act).not.toBe(done[index + 1]));
    }
  });

  it('is another cat each time, and all of them come before any comes again', () => {
    const cats = helperCats();
    const paints = Array.from({ length: CAT_FACES.length * 4 }, () => cats.next().value.paint);
    const all = CAT_FACES.length;
    for (let round = 0; round < 4; round += 1) expect(new Set(paints.slice(round * all, round * all + all)).size).toBe(all);
    paints.forEach((paint, index) => expect(paint).not.toBe(paints[index + 1]));
  });

  it('washes and is teased in every coat, whole at the start and at the end', () => {
    for (const pose of [WASH, RIBBON]) {
      const drawn = CAT_FACES.map((_, paint) => pose.svg(paint).replace(/coat-clip-\d+/g, 'clip'));
      expect(new Set(drawn).size).toBe(CAT_FACES.length);
      for (const svg of drawn) expect(svg).not.toMatch(/NaN|undefined/);
      // Stands in for the page: every part that is asked for is in the drawing.
      const find = (name: string) => {
        const found = drawn[0]!.split(`class="${name.slice(1)}"`).slice(1).map(() => ({}));
        expect(found, name).not.toHaveLength(0);
        return found;
      };
      const root = { querySelector: (name: string) => find(name)[0], querySelectorAll: find } as unknown as HTMLElement;
      const total = pose.move(root, (target, frames, duration) => {
        expect(target).toBeTruthy();
        expect(duration).toBeLessThanOrEqual(8000);
        // Frames without any offset are spread evenly by the browser.
        const even = frames.every(({ offset }) => offset === undefined);
        const offsets = frames.map(({ offset }, index) => (even ? index / (frames.length - 1) : (offset as number)));
        expect([offsets[0], offsets.at(-1)]).toEqual([0, 1]);
        expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
        expect(JSON.stringify(frames)).not.toMatch(/NaN|undefined|null/);
      });
      expect(total).toBeGreaterThan(4000);
    }
  });

  it('comes in many coats, each whole in every pose, and one of them is Mowzer', () => {
    // The first nine keep their places, since the days of the calendar name them by number; every other coat comes after them, once.
    expect(CAT_FACES[MOWZER]!.tabby?.collar).toBeDefined();
    expect(CAT_FACES.slice(9)).toEqual(LATER_COATS);
    expect(new Set(CAT_FACES).size).toBe(24);
    for (const coat of Object.values(MORE_COATS)) expect(CAT_FACES).toContain(coat);
    for (const draw of [(paint: number) => catAsleepSvg(paint, ['asleep', 'awake']), catSideSvg, catSitSvg, catTopSvg, catRiderSvg, WASH.svg, RIBBON.svg]) {
      // The number of each clip is another one every time.
      const drawn = [...CAT_FACES.keys()].map((paint) => draw(paint).replace(/coat-clip-\d+/g, 'clip'));
      expect(new Set(drawn).size).toBe(CAT_FACES.length);
      for (const svg of drawn) expect(svg).not.toMatch(/NaN|undefined/);
    }
  });

  it('cuts every patch to an outline of its own', () => {
    const svg = Object.values(MORE_COATS).map((coat) => catSideSvg(coat) + catSitSvg(coat)).join('');
    const made = [...svg.matchAll(/<clipPath id="([^"]+)"/g)].map(([, id]) => id);
    expect(new Set(made).size).toBe(made.length);
    expect([...svg.matchAll(/url\(#([^)]+)\)/g)].map(([, id]) => id)).toEqual(made);
  });

  it('gives way to the one cat of the tutorial', () => {
    allowOnlyCat(MOWZER);
    expect(catCoat(MORE_COATS.calico)).toBe(CAT_FACES[MOWZER]);
    allowOnlyCat(null);
    expect(catCoat(MORE_COATS.calico)).toBe(MORE_COATS.calico);
  });

  it('has a ribbon of its own, and only Mowzer’s is pink', () => {
    const ribbons = CAT_FACES.map((_, paint) => ribbonColor(paint).fill);
    expect(new Set(ribbons).size).toBe(9);
    ribbons.forEach((fill, paint) => {
      const [red, green, blue] = [1, 3, 5].map((at) => Number.parseInt(fill.slice(at, at + 2), 16)) as [number, number, number];
      // Pink: red leads, and blue is over green.
      expect(red > 200 && blue > green, `coat ${paint}`).toBe(paint === MOWZER);
    });
  });

  it('washes with one arm at a time', () => {
    const svg = WASH.svg(0);
    const arms = (half: string) => svg.split(`class="pose-${half}"`).length - 1;
    expect(arms('upper')).toBe(20);
    expect(arms('fore')).toBe(20);
    const shown: Keyframe[][] = [];
    const root = { querySelector: () => null, querySelectorAll: (name: string) => (name === '.pose-fore' ? Array.from({ length: 20 }, () => ({})) : []) };
    const total = WASH.move(root as unknown as HTMLElement, (target, frames) => {
      if (target) shown.push(frames);
    });
    expect(shown).toHaveLength(20);
    for (let ms = 5; ms < total; ms += 10) {
      const now = shown.filter((frames) => [...frames].reverse().find((frame) => (frame.offset as number) * total <= ms)!.opacity === 1);
      expect(now, `${ms} ms`).toHaveLength(1);
    }
  });

  it('does something every 10 to 20 seconds, and sleeps in between', () => {
    expect(sleepAfter(0, () => 0)).toBe(10_000);
    expect(sleepAfter(0, () => 1)).toBe(20_000);
    expect(3000 + sleepAfter(3000, () => 0.5)).toBe(15_000);
    expect(sleepAfter(9000, () => 0)).toBe(PAUSE_WAIT.sleep);
  });
});
