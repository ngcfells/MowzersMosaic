import { describe, expect, it } from 'vitest';
import { keptBottom } from '../src/ui/bottom-room';

describe('room for the phone navigation buttons after an update', () => {
  it('keeps the space when the phone stops reporting it', () => {
    expect(keptBottom({ width: 375, height: 812, bottom: 48 }, 375, 812)).toBe(48);
  });

  it('makes space when the page grew behind the buttons', () => {
    expect(keptBottom({ width: 375, height: 764, bottom: 0 }, 375, 812)).toBe(48);
  });

  it('adds nothing when the page already ends above the buttons', () => {
    expect(keptBottom({ width: 375, height: 764, bottom: 0 }, 375, 764)).toBe(0);
    expect(keptBottom({ width: 375, height: 812, bottom: 48 }, 375, 764)).toBe(0);
  });

  it('adds nothing after a turn, with the keyboard open, or for a much taller window', () => {
    expect(keptBottom({ width: 375, height: 812, bottom: 48 }, 812, 375)).toBe(0);
    expect(keptBottom({ width: 375, height: 812, bottom: 48 }, 375, 500)).toBe(0);
    expect(keptBottom({ width: 375, height: 400, bottom: 0 }, 375, 812)).toBe(0);
  });
});
