import { describe, expect, it } from 'vitest';
import {
  CHRISTMAS_THEME,
  STAMP_INKS,
  THEME_PRESETS,
  autoFixTheme,
  checkTheme,
  clueMetColors,
  clueWarningColors,
  numberColors,
  stampInk,
  themeIsAccessible,
  themePresetId,
  themeVariables,
  warningBackground,
  type Theme,
} from '../src/ui/theme';
import * as themeModule from '../src/ui/theme';
import { contrastRatio, hexToHsl, hexToRgb, relativeLuminance } from '../src/ui/contrast';

describe('themes', () => {
  it('sets the tiles of the tutorial off from the page, in every palette', () => {
    const own = Object.entries(themeModule).flatMap(([name, value]) => (name.endsWith('_THEME') ? [value as Theme] : []));
    expect(own.length).toBeGreaterThan(50);
    for (const theme of [...own, ...THEME_PRESETS.map((preset) => preset.theme)]) {
      const { '--tile-edge': edge, '--line-strong': line } = themeVariables(theme) as { '--tile-edge': string; '--line-strong': string };
      for (const under of [theme.page, theme.grid, theme.clear]) expect(contrastRatio(edge, under), `${theme.page} on ${under}`).toBeGreaterThanOrEqual(3);
      // The border of a button too.
      expect(contrastRatio(line, theme.page), theme.page).toBeGreaterThanOrEqual(3);
    }
  });

  it('lists sixteen presets, each with its own id, name and colours', () => {
    expect(THEME_PRESETS.map((preset) => preset.id)).toEqual([
      'tabby',
      'tuxedo',
      'calico',
      'siamese',
      'green-t',
      'garden',
      'meadow',
      'pine',
      'ocean',
      'tide',
      'reef',
      'nord',
      'fjord',
      'paper',
      'night',
      'contrast',
    ]);
    expect(new Set(THEME_PRESETS.map((preset) => preset.name)).size).toBe(THEME_PRESETS.length);
    // A saved theme is matched to its preset by its colours, so no two presets may share them.
    for (const preset of THEME_PRESETS) expect(themePresetId(preset.theme), preset.name).toBe(preset.id);
  });

  it('has four cat coats, each a light theme with every check passed and the coat it is named for', () => {
    const coat = (id: string) => {
      const preset = THEME_PRESETS.find((candidate) => candidate.id === id);
      if (!preset) throw new Error(`no ${id} preset`);
      return preset;
    };
    const coats = ['tabby', 'tuxedo', 'calico', 'siamese'].map(coat);
    expect(coats.map((preset) => preset.name)).toEqual(['Tabby', 'Tuxedo', 'Calico', 'Siamese']);

    for (const { name, theme } of coats) {
      // Light use: a light page with black words, dark filled squares, light clear ones, the rest between.
      expect(relativeLuminance(theme.page), name).toBeGreaterThan(0.7);
      expect(themeVariables(theme)['--ink'], name).toBe('#000000');
      expect(relativeLuminance(theme.filled), name).toBeLessThan(relativeLuminance(theme.board));
      expect(relativeLuminance(theme.board), name).toBeLessThan(relativeLuminance(theme.clear));
      expect(theme.numberMode, name).toBe('auto');

      const checks = checkTheme(theme);
      expect(checks, name).toHaveLength(19);
      for (const check of checks) {
        expect(check.essential, `${name} ${check.id}`).toBe(true);
        expect(check.ratio, `${name} ${check.id}`).toBeGreaterThanOrEqual(check.required);
      }
      // The colours picked by hand (the others are worked out from them) keep some room to spare.
      const ratio = (id: string) => checks.find((check) => check.id === id)!.ratio;
      for (const id of ['filled-board', 'clear-board', 'grid-board', 'accent-page']) {
        expect(ratio(id), `${name} ${id}`).toBeGreaterThanOrEqual(3.2);
      }
      expect(ratio('filled-clear'), name).toBeGreaterThanOrEqual(13);
      expect(ratio('page-text'), name).toBeGreaterThanOrEqual(16);
      expect(ratio('button-text'), name).toBeGreaterThanOrEqual(5.5);
    }

    const hue = (color: string) => hexToHsl(color).h;
    // No hue to speak of: its red, green and blue are nearly level (the stamp ink's own rule, held tighter).
    const grey = (color: string) => {
      const { r, g, b } = hexToRgb(color);
      return Math.max(r, g, b) - Math.min(r, g, b) < 12;
    };
    // Tabby: brown bands and green eyes.
    expect(hue(coat('tabby').theme.board)).toBeGreaterThan(25);
    expect(hue(coat('tabby').theme.board)).toBeLessThan(50);
    expect(hue(coat('tabby').theme.accent)).toBeGreaterThan(65);
    expect(hue(coat('tabby').theme.accent)).toBeLessThan(110);
    // Tuxedo: black, white and grey, with a red bow tie.
    const tuxedo = coat('tuxedo').theme;
    for (const color of [tuxedo.page, tuxedo.board, tuxedo.clear]) expect(grey(color), color).toBe(true);
    expect(relativeLuminance(tuxedo.filled)).toBeLessThan(0.01);
    expect(tuxedo.clear).toBe('#ffffff');
    expect(hue(tuxedo.accent)).toBeGreaterThan(340);
    // Calico: white, orange and black.
    const calico = coat('calico').theme;
    expect(hue(calico.board)).toBeGreaterThan(15);
    expect(hue(calico.board)).toBeLessThan(40);
    expect(hexToHsl(calico.board).s).toBeGreaterThan(60);
    expect(relativeLuminance(calico.filled)).toBeLessThan(0.02);
    expect(relativeLuminance(calico.clear)).toBeGreaterThan(0.9);
    // Siamese: ivory and seal brown, with blue eyes.
    const siamese = coat('siamese').theme;
    expect(hue(siamese.filled)).toBeLessThan(30);
    expect(hue(siamese.accent)).toBeGreaterThan(195);
    expect(hue(siamese.accent)).toBeLessThan(225);
  });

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
    for (const theme of [...THEME_PRESETS.map((preset) => preset.theme), CHRISTMAS_THEME]) {
      const { h } = hexToHsl(stampInk(theme));
      for (const color of [theme.board, theme.accent]) {
        const own = hexToHsl(color);
        if (own.s < 8) continue;
        expect(180 - Math.abs(180 - Math.abs(h - own.h)), `${color} ${stampInk(theme)}`).toBeGreaterThan(45);
      }
    }
  });

  it('keeps the Christmas palette accessible', () => {
    expect(themeIsAccessible(CHRISTMAS_THEME)).toBe(true);
    expect(checkTheme(CHRISTMAS_THEME)).toHaveLength(19);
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
