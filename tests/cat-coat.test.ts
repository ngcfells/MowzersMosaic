import { describe, expect, it } from 'vitest';
import { CAT_COATS, HELPER_ARMS, SNEAK_TIMELINE, catArmSvg, pickCatCoat, planCatArms, planSneakyPaw } from '../src/ui/cat-arm';
import { TOUR } from '../src/ui/animation-tour';
import type { SweepActor } from '../src/ui/sweep';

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
    // The coats of the ring of `CAT_FACES` come in its order, the common ones more than once.
    expect(pickCatCoat(0.9999999).id).toBe(HELPER_ARMS.at(-1));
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
      expect(sock.length > 0).toBe(coat.sock !== undefined);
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

describe('the sneaky paw', () => {
  const pawAt = (arm: SweepActor, t: number) => {
    const pose = arm.pose(t - arm.start);
    const heading = (arm.heading * Math.PI) / 180;
    const angle = heading + (pose.swing * Math.PI) / 180;
    const reach = arm.length - arm.thickness * 0.47;
    return {
      x: arm.edge.x + Math.cos(heading) * pose.pivot + Math.cos(angle) * reach,
      y: arm.edge.y + Math.sin(heading) * pose.pivot + Math.sin(angle) * reach,
    };
  };
  const boards = [
    { area: { left: 20, top: 90, right: 370, bottom: 480 }, view: { width: 390, height: 780 } },
    { area: { left: 520, top: 70, right: 880, bottom: 700 }, view: { width: 1400, height: 800 } },
  ];

  it('creeps slowly, and is smacked just before it has its tile', () => {
    for (const { area, view } of boards) {
      for (const direction of ['left', 'right', 'top', 'bottom'] as const) {
        for (let roll = 0.02; roll < 1; roll += 0.09) {
          const plan = planSneakyPaw({ direction, area, view, random: () => roll });
          const [sneak, other] = plan.actors;
          const gap = (t: number) => {
            const a = pawAt(sneak, t);
            const b = pawAt(other, t);
            return Math.hypot(a.x - b.x, a.y - b.y);
          };
          const toTarget = (t: number) => {
            const paw = pawAt(sneak, t);
            return Math.hypot(paw.x - plan.target.x, paw.y - plan.target.y);
          };
          // Never near the other paw before the strike, and touching it at the smack.
          for (let t = 0; t < plan.smackAt - 100; t += 20) {
            expect(gap(t)).toBeGreaterThan(sneak.thickness * 0.95);
          }
          expect(gap(plan.smackAt)).toBeLessThan(sneak.thickness * 1.05);
          // It gets close, never there, and is knocked well clear.
          expect(toTarget(plan.smackAt)).toBeLessThan(sneak.thickness);
          expect(toTarget(plan.smackAt)).toBeGreaterThan(sneak.thickness * 0.6);
          expect(toTarget(plan.smackAt + 250)).toBeGreaterThan(sneak.thickness * 1.4);
          // Slow: more than five seconds for the way in, less than half a second for the way out.
          expect(plan.smackAt).toBeGreaterThan(5000);
          expect(sneak.pose(SNEAK_TIMELINE.retreat[1]).pivot + sneak.length).toBeLessThan(0);
          expect(sneak.svg()).not.toBe(other.svg());
          for (const arm of plan.actors) {
            for (let t = 0; t <= arm.duration; t += 50) {
              expect(arm.pose(t).pivot).toBeLessThan(-arm.thickness * 0.5);
            }
            expect(arm.pose(arm.duration).pivot + arm.length).toBeLessThan(0);
          }
        }
      }
    }
  });

  it('comes last in the tour but for the paw-print stamp, so the earlier numbers stay as they were', () => {
    expect(TOUR).toHaveLength(436);
    expect(TOUR[129]).toMatchObject({ kind: 'paws', variant: 'sneak' });
    expect(TOUR[130]).toMatchObject({ when: 'win', kind: 'stamp', variant: 'paw-print' });
    // Then the holidays, each where it was put when it came.
    expect(TOUR.slice(131).map((stop) => stop.kind)).toEqual(['drums', 'drums', 'kwanzaa', 'kwanzaa', 'snowballs', 'snowballs', 'winter', 'winter', 'dreidels', 'dreidels', 'hanukkah', 'hanukkah', 'yulelog', 'yulelog', 'yule', 'yule', 'lanterns', 'lanterns', 'ramadan', 'ramadan', 'cupid', 'cupid', 'valentine', 'valentine', 'crossing', 'crossing', 'presidents', 'presidents', 'gold', 'gold', 'patrick', 'patrick', 'eggs', 'eggs', 'easter', 'easter', 'lions', 'lions', 'chinese-new-year', 'chinese-new-year', 'beach', 'beach', 'summer', 'summer', 'second-line', 'second-line', 'juneteenth', 'juneteenth', 'juneteenth', 'maypole', 'maypole', 'midsummer', 'midsummer', 'midsummer', 'rockets', 'rockets', 'independence', 'independence', 'independence', 'boxes', 'boxes', 'cat-day', 'cat-day', 'cat-day', 'leaf-pile', 'leaf-pile', 'fall', 'fall', 'fall', 'trick-or-treat', 'trick-or-treat', 'halloween', 'halloween', 'halloween', 'marigolds', 'marigolds', 'muertos', 'muertos', 'muertos', 'rangoli', 'rangoli', 'diwali', 'diwali', 'diwali', 'clearing', 'clearing', 'thanksgiving', 'thanksgiving', 'thanksgiving', 'winter', 'hanukkah', 'kwanzaa', 'chinese-new-year', 'valentine', 'presidents', 'patrick', 'easter', 'ramadan', 'floats', 'floats', 'mardi-gras', 'mardi-gras', 'mardi-gras', 'leaping', 'leaping', 'nowruz', 'nowruz', 'nowruz', 'powder', 'powder', 'holi', 'holi', 'holi', 'water-fight', 'water-fight', 'songkran', 'songkran', 'songkran', 'pinata', 'pinata', 'cinco', 'cinco', 'cinco', 'dragon-boats', 'dragon-boats', 'dragon-boat', 'dragon-boat', 'dragon-boat', 'wishes', 'wishes', 'tanabata', 'tanabata', 'tanabata', 'river-lanterns', 'river-lanterns', 'obon', 'obon', 'obon', 'moon-rabbits', 'moon-rabbits', 'mid-autumn', 'mid-autumn', 'mid-autumn', 'krathongs', 'krathongs', 'loy-krathong', 'loy-krathong', 'loy-krathong', 'riddles', 'riddles', 'lantern-festival', 'lantern-festival', 'lantern-festival', 'lucia-lights', 'lucia-lights', 'lucia', 'lucia', 'lucia', 'blossom-wind', 'blossom-wind', 'hanami', 'hanami', 'hanami', 'beans', 'beans', 'setsubun', 'setsubun', 'setsubun', 'juneteenth', 'midsummer', 'rockets', 'pride-march', 'pride-march', 'pride', 'pride', 'pride', 'space-saga', 'space-saga', 'space-saga', 'space-saga', 'space-saga', 'fourth', 'fourth', 'fourth', 'fourth', 'fourth', 'fourth', 'space-saga', 'space-saga', 'space-saga', 'fourth', 'party', 'party', 'new-year', 'new-year', 'new-year', 'penjors', 'penjors', 'galungan', 'galungan', 'galungan', 'luck', 'luck', 'friday-13', 'friday-13', 'friday-13', 'presents', 'presents', 'birthday', 'birthday', 'birthday', 'remembrance', 'remembrance', 'memorial', 'memorial', 'memorial', 'yellow-ribbon', 'yellow-ribbon', 'veterans', 'veterans', 'veterans', 'to-the-rescue', 'to-the-rescue', 'responders', 'responders', 'responders', 'bouquets', 'bouquets', 'mothers', 'mothers', 'mothers', 'paper-planes', 'paper-planes', 'fathers', 'fathers', 'fathers', 'at-work', 'at-work', 'labor', 'labor', 'labor', 'pranks', 'pranks', 'april', 'april', 'april', 'parting', 'parting', 'passover', 'passover', 'passover', 'growing', 'growing', 'earth-day', 'earth-day', 'earth-day', 'vesak-lights', 'vesak-lights', 'vesak', 'vesak', 'vesak', 'sweet-year', 'sweet-year', 'rosh-hashanah', 'rosh-hashanah', 'rosh-hashanah', 'sharing', 'sharing', 'eid-al-adha', 'eid-al-adha', 'eid-al-adha', 'garba', 'garba', 'navratri', 'navratri', 'navratri', 'songpyeon', 'songpyeon', 'chuseok', 'chuseok', 'chuseok', 'star-road', 'star-road', 'tres-reyes', 'tres-reyes', 'tres-reyes', 'crackers', 'crackers', 'boxing-day', 'boxing-day', 'boxing-day', 'holiday', 'long-pole', 'long-pole', 'festivus', 'festivus', 'joust', 'parlor', 'parlor', 'parlor', 'parlor', 'parlor', 'parlor', 'parlor', 'joust']);
    // The stamps of before keep their numbers, and nothing else moved.
    expect(TOUR.filter((stop) => stop.kind === 'stamp').map((stop) => stop.variant)).toEqual([
      'solved',
      'bravo',
      'double',
      'paw-print',
    ]);
    expect(TOUR[128]).toMatchObject({ when: 'win', kind: 'holiday', variant: 'reef-carols' });
    expect(TOUR[4]).toMatchObject({ kind: 'gust' });
    expect(TOUR[61]).toMatchObject({ kind: 'joust', variant: 'two-passes' });
  });
});
