import { describe, expect, it } from 'vitest';
import {
  HOLIDAY_2026_THEME,
  STAMP_INKS,
  THEME_PRESETS,
  autoFixTheme,
  checkTheme,
  clueMetColors,
  clueWarningColors,
  numberColors,
  stampInk,
  themeIsAccessible,
  themeVariables,
  warningBackground,
} from '../src/ui/theme';
import { contrastRatio, hexToHsl } from '../src/ui/contrast';

describe('themes', () => {
  it('makes every preset accessible', () => {
    for (const preset of THEME_PRESETS) {
      const checks = checkTheme(preset.theme);
      const failing = checks.filter((check) => check.essential && !check.pass);
      expect(failing, preset.name).toEqual([]);
      expect(themeIsAccessible(preset.theme), preset.name).toBe(true);
    }
  });

  it('computes readable automatic numbers for every state', () => {
    for (const preset of THEME_PRESETS) {
      const numbers = numberColors(preset.theme);
      expect(contrastRatio(numbers.filled, preset.theme.filled)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(numbers.clear, preset.theme.clear)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(numbers.unknown, preset.theme.board)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('stamps the win in an ink that stands out on dark and light squares, its hue far from the theme', () => {
    for (const ink of STAMP_INKS) {
      for (const square of ['#ffffff', '#000000']) expect(contrastRatio(square, ink), ink).toBeGreaterThanOrEqual(4);
    }
    for (const theme of [...THEME_PRESETS.map((preset) => preset.theme), HOLIDAY_2026_THEME]) {
      const { h } = hexToHsl(stampInk(theme));
      for (const color of [theme.board, theme.accent]) {
        const own = hexToHsl(color);
        if (own.s < 8) continue;
        expect(180 - Math.abs(180 - Math.abs(h - own.h)), `${color} ${stampInk(theme)}`).toBeGreaterThan(45);
      }
    }
  });

  it('keeps the Holiday 2026 palette accessible', () => {
    expect(themeIsAccessible(HOLIDAY_2026_THEME)).toBe(true);
    expect(checkTheme(HOLIDAY_2026_THEME)).toHaveLength(19);
  });

  it('checks faded clue text and warning colours on every square state', () => {
    for (const preset of THEME_PRESETS) {
      expect(checkTheme(preset.theme), preset.name).toHaveLength(19);
      const met = clueMetColors(preset.theme);
      const warning = clueWarningColors(preset.theme);
      const states = [
        ['filled', preset.theme.filled, warning.borderFilled],
        ['clear', preset.theme.clear, warning.borderClear],
        ['unknown', preset.theme.board, warning.borderUnknown],
      ] as const;
      for (const [state, background, border] of states) {
        expect(
          contrastRatio(met[state], background),
          `${preset.name} ${state} faded`,
        ).toBeGreaterThanOrEqual(4.5);
        const wash = warningBackground(background);
        expect(
          contrastRatio(warning[state], wash),
          `${preset.name} ${state} warning`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(border, wash),
          `${preset.name} ${state} warning border`,
        ).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('publishes the faded and warning colours as CSS variables', () => {
    const variables = themeVariables(THEME_PRESETS[0]!.theme);
    for (const name of [
      '--clue-met-filled',
      '--clue-met-clear',
      '--clue-met-unknown',
      '--clue-warning-filled',
      '--clue-warning-clear',
      '--clue-warning-unknown',
      '--clue-warning-border-filled',
      '--clue-warning-border-clear',
      '--clue-warning-border-unknown',
    ]) {
      expect(variables[name], name).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('repairs a low-contrast custom theme', () => {
    const bad = {
      ...THEME_PRESETS[0]!.theme,
      board: '#808080',
      filled: '#777777',
      clear: '#888888',
      grid: '#808080',
      accent: '#7a7a7a',
      numberMode: 'custom' as const,
      numberColor: '#808080',
    };
    expect(themeIsAccessible(bad)).toBe(false);
    const fixed = autoFixTheme(bad);
    expect(themeIsAccessible(fixed)).toBe(true);
  });

  it('creates CSS variables for the board and text', () => {
    const variables = themeVariables(THEME_PRESETS[0]!.theme);
    expect(variables['--page']).toBe(THEME_PRESETS[0]!.theme.page);
    expect(variables['--number-filled']).toBe('#ffffff');
    expect(variables['--focus']).toBe('#000000');
  });

  it('keeps both update result colours readable on every theme', () => {
    for (const preset of THEME_PRESETS) {
      const variables = themeVariables(preset.theme);
      expect(
        contrastRatio(variables['--update-latest']!, preset.theme.page),
        preset.name,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(variables['--update-download']!, preset.theme.page),
        preset.name,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});
