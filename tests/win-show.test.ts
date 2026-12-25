import { describe, expect, it } from 'vitest';
import { SEASONS } from '../src/seasons';
import { WIN_VARIANTS } from '../src/ui/variants';
import { FINALE_LEAD, FINALE_MS, OPENING_MS, WIN_SHOWS, planCannons, showOf, waveDelays } from '../src/ui/win-show';
import { mulberry32 } from '../src/game/random';

const FAITH = ['ramadan', 'rosh-hashanah', 'passover', 'eid-al-adha', 'vesak', 'navratri', 'galungan', 'lucia', 'loy-krathong', 'obon'];
const REMEMBRANCE = ['memorial', 'veterans'];
const SEA_ONLY = ['bubble', 'pearl', 'fish'];

describe('the show round every win', () => {
  it('has a finale for every win effect, and each holiday has its own', () => {
    expect(Object.keys(WIN_SHOWS).sort()).toEqual(Object.keys(WIN_VARIANTS).sort());
    for (const { holidays } of SEASONS) for (const { win } of holidays) {
      const { shapes, colors } = WIN_SHOWS[win];
      expect(shapes.length, win).toBeGreaterThan(0);
      expect(colors.length, win).toBeGreaterThan(1);
    }
  });

  it('makes every win longer, by a finale that starts before the scene is over', () => {
    expect(OPENING_MS).toBeGreaterThanOrEqual(1000);
    expect(FINALE_MS - FINALE_LEAD).toBeGreaterThanOrEqual(2500);
  });

  it('is quiet on holidays of faith and of remembrance', () => {
    for (const id of [...FAITH, ...REMEMBRANCE] as (keyof typeof WIN_SHOWS)[]) {
      expect(WIN_SHOWS[id].calm, id).toBe(true);
      expect(WIN_SHOWS[id].fire, id).toBeUndefined();
      expect(WIN_SHOWS[id].shapes, id).not.toContain('paper');
    }
  });

  it('lets nothing rise or fly where a flag is on its pole on Memorial Day and Veterans Day', () => {
    for (const id of REMEMBRANCE as (keyof typeof WIN_SHOWS)[]) expect(WIN_SHOWS[id].still, id).toBe(true);
  });

  it('has no paper and no fire under water, and keeps the mood of the holiday there', () => {
    for (const [effect, variants] of Object.entries(WIN_VARIANTS)) {
      for (const variant of variants) {
        const sea = variant === 'under-the-sea' || variant === 'urchin-moon' || variant === 'sea-log' || variant.startsWith('reef-') || effect === 'reef';
        if (!sea) continue;
        const show = showOf(effect, variant);
        expect(show.fire, `${effect} ${variant}`).toBeUndefined();
        for (const shape of show.shapes) expect(SEA_ONLY, `${effect} ${variant}`).toContain(shape);
        expect(Boolean(show.calm), `${effect} ${variant}`).toBe(Boolean(WIN_SHOWS[effect as keyof typeof WIN_SHOWS].calm));
      }
    }
  });

  it('runs its wave over the board from the last square, which goes first', () => {
    const delays = waveDelays(10, 16, 34, 600);
    expect(delays).toHaveLength(160);
    expect(delays[34]).toBe(0);
    expect(Math.max(...delays)).toBeLessThanOrEqual(600);
    expect(Math.max(...delays)).toBeGreaterThan(500);
    expect(delays[35]!).toBeLessThan(delays[39]!);
  });

  it('fires from both corners over the whole page, with no more pieces than a phone can move', () => {
    for (const [width, height, floor] of [[320, 568, 260], [375, 812, 470], [812, 375, 150], [1366, 768, 420], [2560, 1400, 900]] as const) {
      const shots = planCannons(width, height, floor, mulberry32(7));
      expect(shots.length).toBeGreaterThanOrEqual(40);
      expect(shots.length).toBeLessThanOrEqual(78);
      expect(new Set(shots.map(({ side }) => side)).size).toBe(2);
      for (const { reach, peak, at, ms } of shots) {
        expect(reach).toBeGreaterThan(0);
        expect(reach).toBeLessThanOrEqual(width);
        // None leaves by the top of the page.
        expect(peak).toBeLessThanOrEqual(floor);
        expect(at + ms).toBeLessThan(FINALE_MS + 1200);
      }
    }
  });
});
