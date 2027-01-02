import { describe, expect, it } from 'vitest';
import { catLookFace, lineOn } from '../src/ui/cat-looks';
import { MORE_COATS } from '../src/ui/more-coats';
import { CAT_FACES, catCoat, catSitSvg } from '../src/ui/pets';
import {
  QUIET_CATS,
  catAsleepSvg,
  catWaitingSvg,
  fillQuietCats,
  isQuietCat,
  pawStepsSvg,
  pickQuietCoat,
} from '../src/ui/quiet-cats';

const count = (text: string, part: string) => text.split(part).length - 1;

describe('quiet cats', () => {
  it('draws every coat asleep, hidden from screen readers, with a back that breathes and three z', () => {
    for (const [paint, coat] of CAT_FACES.entries()) {
      const svg = catAsleepSvg(paint);
      // A long tail and the Maine Coon may reach out of the box.
      expect(svg).toMatch(coat.great ? /^<svg viewBox="[^"]+"[^>]* aria-hidden="true"/ : /^<svg viewBox="0 0 100 60"[^>]* aria-hidden="true"/);
      if (coat.hair !== 'long') expect(svg.startsWith('<svg viewBox="0 0 100 60" aria-hidden="true" focusable="false">')).toBe(true);
      expect(count(svg, 'class="cat-breath"')).toBe(1);
      expect(count(svg, 'class="cat-z"')).toBe(3);
      expect(svg).toContain('data-look="asleep"');
      expect(svg).toContain(`fill="${coat.fur}"`);
      // The z's take the colour of the words beside the cat.
      expect(svg).toContain('stroke="currentColor"');
      expect(svg).not.toMatch(/NaN|undefined/);
    }
  });

  it('shuts the eyes in a line that shows on the fur: pale on a dark cat, dark on the others', () => {
    for (const coat of CAT_FACES) {
      const dark = ['#2e2c2a', '#262524', MORE_COATS.tortoiseshell.fur, MORE_COATS.chocolate.fur].includes(coat.fur);
      expect(lineOn(coat.fur)).toBe(dark ? '#ece5d8' : '#2b2420');
    }
    // A tuxedo's mouth is on its white muzzle, so that line stays dark.
    const tuxedo = catLookFace(15, 15, 10, catCoat(3), 'asleep');
    expect(tuxedo).toContain('stroke="#ece5d8"');
    expect(tuxedo).toContain('stroke="#2b2420"');
  });

  it('marks both strokes of the sitting cat’s tail and changes nothing else', () => {
    for (const paint of CAT_FACES.keys()) {
      const svg = catWaitingSvg(paint);
      // The brown tabby's has its rings and its tip as well, and some others have a tip. The long-haired have one shape for all of it.
      expect(count(svg, 'class="quiet-tail"'), `coat ${paint}`).toBe(CAT_FACES[paint]!.hair === 'long' ? 1 : CAT_FACES[paint]!.tabby ? 4 : CAT_FACES[paint]!.marks?.tip ? 3 : 2);
      // The number of each clip is another one every time.
      const plain = (text: string) => text.replaceAll(' class="quiet-tail"', '').replace(/coat-clip-\d+/g, 'clip');
      expect(plain(svg)).toBe(plain(catSitSvg(paint)));
      expect(svg).toContain('aria-hidden="true"');
    }
  });

  it('walks four paw prints across the card, each a step after the one before', () => {
    const svg = pawStepsSvg();
    expect(svg.startsWith('<svg viewBox="0 0 120 44" aria-hidden="true" focusable="false">')).toBe(true);
    expect(count(svg, 'class="paw-step"')).toBe(4);
    for (const step of [0, 1, 2, 3]) expect(svg).toContain(`style="--step:${step}"`);
    // Left to right, and every print inside the box: a print is about 20 across at this scale.
    const places = [...svg.matchAll(/translate\(([\d.]+) ([\d.]+)\)/g)].map((match) => [Number(match[1]), Number(match[2])]);
    expect(places).toHaveLength(4);
    for (const [index, [x, y]] of places.entries()) {
      expect(x! - 10).toBeGreaterThanOrEqual(0);
      expect(x! + 10).toBeLessThanOrEqual(120);
      expect(y! - 10).toBeGreaterThanOrEqual(0);
      expect(y! + 10).toBeLessThanOrEqual(44);
      if (index > 0) expect(x!).toBeGreaterThan(places[index - 1]![0]!);
    }
  });

  it('picks any coat and never one that is not there', () => {
    const seen = new Set<number>();
    for (let roll = 0; roll < 1; roll += 0.01) seen.add(pickQuietCoat(() => roll));
    expect([...seen].sort((a, b) => a - b)).toEqual([...CAT_FACES.keys()]);
    expect(pickQuietCoat(() => 1)).toBe(CAT_FACES.length - 1);
    expect(pickQuietCoat(() => 0)).toBe(0);
  });

  it('fills the slots a screen has, by name, and leaves a slot it does not know alone', () => {
    const slot = (name: string) => ({ dataset: { quietCat: name }, innerHTML: '' });
    const slots = [slot('asleep'), slot('waiting'), slot('dancing')];
    const root = { querySelectorAll: () => slots } as unknown as ParentNode;
    fillQuietCats(root, () => 0);
    expect(slots[0]!.innerHTML).toBe(catAsleepSvg(0));
    expect(slots[1]!.innerHTML).toBe(catWaitingSvg(0));
    expect(slots[2]!.innerHTML).toBe('');
    // Another opening, another cat.
    fillQuietCats(root, () => 0.99);
    expect(slots[0]!.innerHTML).toBe(catAsleepSvg(CAT_FACES.length - 1));
    expect(Object.keys(QUIET_CATS)).toEqual(['asleep', 'waiting']);
    expect([isQuietCat('asleep'), isQuietCat('toString'), isQuietCat(undefined)]).toEqual([true, false, false]);
  });
});
