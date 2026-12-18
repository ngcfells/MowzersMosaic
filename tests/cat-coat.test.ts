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

  const area = { left: 0, top: 0, right: 600, bottom: 600 };
  const view = { width: 600, height: 800 };
  const coatOf = (arm: { svg(): string }): string | undefined => arm.svg().match(/data-coat="([^"]+)"/)?.[1];
  const sideOf = (arm: { heading: unknown }): string => JSON.stringify(arm.heading);

  it('gives arms from opposite sides different cats with different fur', () => {
    for (let roll = 0; roll < 1; roll += 0.05) {
      const arms = planCatArms({ direction: 'left', area, view, random: () => roll, variant: 'ambush' });
      expect(arms).toHaveLength(2);
      expect(sideOf(arms[0]!)).not.toBe(sideOf(arms[1]!));
      expect(coatOf(arms[0]!)).not.toBe(coatOf(arms[1]!));
    }
  });

  it('never sends three arms from one side: two from one, one from the other, in another coat', () => {
    for (const direction of ['left', 'right', 'top', 'bottom'] as const) {
      for (let roll = 0.02; roll < 1; roll += 0.07) {
        const arms = planCatArms({ direction, area, view, random: () => roll, variant: 'three-paws' });
        if (arms.length !== 3) continue;
        const sides = arms.map(sideOf);
        expect(new Set(sides).size).toBe(2);
        expect(sides[0]).toBe(sides[2]);
        expect(sides[1]).not.toBe(sides[0]);
        expect(coatOf(arms[1]!)).not.toBe(coatOf(arms[0]!));
        expect(coatOf(arms[0]!)).toBe(coatOf(arms[2]!));
      }
    }
  });

  it('keeps the paws of a mixed-side three-paw run clear of each other', () => {
    const tipAt = (arm: ReturnType<typeof planCatArms>[number], t: number) => {
      const pose = arm.pose(t - arm.start);
      const turn = (pose.swing * Math.PI) / 180;
      const heading = (arm.heading * Math.PI) / 180;
      const d = pose.pivot + arm.length;
      const x = d * Math.cos(turn);
      const y = d * Math.sin(turn);
      return {
        x: arm.edge.x + x * Math.cos(heading) - y * Math.sin(heading),
        y: arm.edge.y + x * Math.sin(heading) + y * Math.cos(heading),
      };
    };
    for (const direction of ['left', 'right', 'top', 'bottom'] as const) {
      for (let roll = 0.02; roll < 1; roll += 0.07) {
        const arms = planCatArms({ direction, area, view, random: () => roll, variant: 'three-paws' });
        for (let a = 0; a < arms.length; a++) {
          for (let b = a + 1; b < arms.length; b++) {
            for (let t = 0; t < 3200; t += 30) {
              const p = tipAt(arms[a]!, t);
              const q = tipAt(arms[b]!, t);
              const reach = arms[a]!.thickness * 0.46 + arms[b]!.thickness * 0.46;
              expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan(reach);
            }
          }
        }
      }
    }
  });
});
