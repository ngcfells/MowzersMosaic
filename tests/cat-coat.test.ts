import { describe, expect, it } from 'vitest';
import { CAT_COATS, catArmSvg, pickCatCoat, planCatArms } from '../src/ui/cat-arm';

const shape = { thickness: 80, length: 600, unit: 0.8 };

describe('cat coats', () => {
  it('offers ginger, tuxedo, calico, white and more, each picked by its share of the roll', () => {
    const ids = CAT_COATS.map((coat) => coat.id);
    for (const id of ['ginger', 'tuxedo', 'calico', 'white', 'black', 'tortoiseshell', 'siamese']) {
      expect(ids).toContain(id);
    }
    const seen = new Set<string>();
    for (let roll = 0; roll < 1; roll += 0.01) seen.add(pickCatCoat(roll).id);
    expect(seen.size).toBe(CAT_COATS.length);
    expect(pickCatCoat(0.9999999).id).toBe(CAT_COATS[CAT_COATS.length - 1]!.id);
  });

  it('draws each coat its own way, and never shows the pink beans', () => {
    for (const coat of CAT_COATS) {
      const svg = catArmSvg(shape, coat);
      expect(svg).toContain(`data-coat="${coat.id}"`);
      expect(svg).toContain(`--cat-fur:${coat.fur}`);
      expect(svg).not.toContain('bean');
      const stripes = svg.match(/<g class="cat-stripe">(.*?)<\/g>/)?.[1] ?? '';
      expect(stripes.length > 0).toBe(coat.pattern === 'tabby');
      const sock = svg.match(/<g class="cat-sock">(.*?)<\/g>/)?.[1] ?? '';
      expect(sock.length > 0).toBe(coat.pattern === 'socks');
      expect(svg.includes('clip-path=')).toBe(coat.pattern === 'patches');
    }
  });

  it('gives both arms of a run the same coat', () => {
    const arms = planCatArms({
      direction: 'left',
      area: { left: 0, top: 0, right: 600, bottom: 600 },
      view: { width: 600, height: 800 },
      random: () => 0.05,
    });
    expect(arms.length).toBe(2);
    const coats = arms.map((arm) => arm.svg().match(/data-coat="([^"]+)"/)?.[1]);
    expect(coats[0]).toBe(coats[1]);
    expect(coats[0]).toBe(pickCatCoat(0.05).id);
  });
});
