import { describe, expect, it } from 'vitest';
import {
  bestTextColor,
  contrastRatio,
  ensureContrast,
  formatRatio,
  hexToRgb,
  mixHex,
  normalizeHex,
  relativeLuminance,
} from '../src/ui/contrast';

describe('contrast', () => {
  it('knows black and white are 21 to 1', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 5);
  });

  it('normalizes short hex values', () => {
    expect(normalizeHex('#fff')).toBe('#ffffff');
    expect(normalizeHex('ABC')).toBe('#aabbcc');
    expect(normalizeHex('not a color')).toBeNull();
    expect(hexToRgb('#ff0000')).toEqual({ r: 255, g: 0, b: 0 });
  });

  it('chooses readable text', () => {
    expect(bestTextColor('#ffffff')).toBe('#000000');
    expect(bestTextColor('#111111')).toBe('#ffffff');
    expect(bestTextColor('#777777')).toBe('#000000');
  });

  it('mixes colors and reports a ratio', () => {
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(formatRatio(4.567)).toBe('4.57:1');
  });

  it('repairs a low-contrast color', () => {
    const fixed = ensureContrast('#777777', ['#ffffff'], 3);
    expect(contrastRatio(fixed, '#ffffff')).toBeGreaterThanOrEqual(3);
  });
});
