import {
  accessibleSoftColor,
  bestTextColor,
  contrastRatio,
  ensureContrast,
  mixHex,
  normalizeHex,
  relativeLuminance,
} from './contrast';

export interface Theme {
  page: string;
  board: string;
  filled: string;
  clear: string;
  grid: string;
  accent: string;
  numberMode: 'auto' | 'custom';
  numberColor: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  theme: Theme;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'paper',
    name: 'Paper',
    theme: {
      page: '#f4efe4',
      board: '#7a6a55',
      filled: '#171512',
      clear: '#fff9ec',
      grid: '#f4efe4',
      accent: '#a84b2a',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    id: 'night',
    name: 'Night',
    theme: {
      page: '#0b1220',
      board: '#52627a',
      filled: '#f5f7fa',
      clear: '#020617',
      grid: '#0b1220',
      accent: '#f2c14e',
      numberMode: 'auto',
      numberColor: '#000000',
    },
  },
  {
    id: 'contrast',
    name: 'High Contrast',
    theme: {
      page: '#000000',
      board: '#5a5a5a',
      filled: '#ffffff',
      clear: '#000000',
      grid: '#000000',
      accent: '#ffd400',
      numberMode: 'auto',
      numberColor: '#000000',
    },
  },
  {
    id: 'garden',
    name: 'Garden',
    theme: {
      page: '#eef3e8',
      board: '#7c8c6a',
      filled: '#16281e',
      clear: '#fbfdf8',
      grid: '#eef3e8',
      accent: '#a9512b',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    theme: {
      page: '#eaf3f4',
      board: '#4f6b72',
      filled: '#001a20',
      clear: '#f5fcfd',
      grid: '#eaf3f4',
      accent: '#0f5e70',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
];

export const DEFAULT_THEME: Theme = THEME_PRESETS[0]?.theme ?? {
  page: '#f4efe4',
  board: '#7a6a55',
  filled: '#171512',
  clear: '#fff9ec',
  grid: '#f4efe4',
  accent: '#a84b2a',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

export const HIGH_CONTRAST_THEME: Theme =
  THEME_PRESETS.find((preset) => preset.id === 'contrast')?.theme ?? DEFAULT_THEME;

export interface NumberColors {
  filled: string;
  clear: string;
  unknown: string;
}

export interface ThemeCheck {
  id: string;
  label: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
  pass: boolean;
  essential: boolean;
}

export function normalizeTheme(theme: Theme): Theme {
  const normalized: Theme = {
    page: normalizeHex(theme.page) ?? DEFAULT_THEME.page,
    board: normalizeHex(theme.board) ?? DEFAULT_THEME.board,
    filled: normalizeHex(theme.filled) ?? DEFAULT_THEME.filled,
    clear: normalizeHex(theme.clear) ?? DEFAULT_THEME.clear,
    grid: normalizeHex(theme.grid) ?? DEFAULT_THEME.grid,
    accent: normalizeHex(theme.accent) ?? DEFAULT_THEME.accent,
    numberMode: theme.numberMode === 'custom' ? 'custom' : 'auto',
    numberColor: normalizeHex(theme.numberColor) ?? DEFAULT_THEME.numberColor,
  };
  return normalized;
}

export function cloneTheme(theme: Theme): Theme {
  return { ...theme };
}

export function numberColors(theme: Theme): NumberColors {
  if (theme.numberMode === 'auto') {
    return {
      filled: bestTextColor(theme.filled),
      clear: bestTextColor(theme.clear),
      unknown: bestTextColor(theme.board),
    };
  }
  return {
    filled: theme.numberColor,
    clear: theme.numberColor,
    unknown: theme.numberColor,
  };
}

export function checkTheme(input: Theme): ThemeCheck[] {
  const theme = normalizeTheme(input);
  const numbers = numberColors(theme);
  const pageText = bestTextColor(theme.page);
  const buttonText = bestTextColor(theme.accent);

  const make = (
    id: string,
    label: string,
    foreground: string,
    background: string,
    required: number,
    essential = true,
  ): ThemeCheck => {
    const ratio = contrastRatio(foreground, background);
    return {
      id,
      label,
      foreground,
      background,
      ratio,
      required,
      pass: ratio >= required,
      essential,
    };
  };

  return [
    make('number-filled', 'Numbers on filled squares', numbers.filled, theme.filled, 4.5),
    make('number-clear', 'Numbers on clear squares', numbers.clear, theme.clear, 4.5),
    make('number-unknown', 'Numbers on unknown squares', numbers.unknown, theme.board, 4.5),
    make('filled-board', 'Filled squares vs unknown', theme.filled, theme.board, 3),
    make('clear-board', 'Clear squares vs unknown', theme.clear, theme.board, 3),
    make('filled-clear', 'Filled vs clear squares', theme.filled, theme.clear, 3),
    make('grid-board', 'Grid lines vs unknown squares', theme.grid, theme.board, 3),
    make('accent-page', 'Accent controls vs page', theme.accent, theme.page, 3),
    make('page-text', 'Page text vs page', pageText, theme.page, 4.5),
    make('button-text', 'Button text vs accent', buttonText, theme.accent, 4.5),
  ];
}

export function themeIsAccessible(theme: Theme): boolean {
  return checkTheme(theme)
    .filter((check) => check.essential)
    .every((check) => check.pass);
}

export function themePresetId(theme: Theme): string {
  const normalized = normalizeTheme(theme);
  for (const preset of THEME_PRESETS) {
    const candidate = normalizeTheme(preset.theme);
    if (
      candidate.page === normalized.page &&
      candidate.board === normalized.board &&
      candidate.filled === normalized.filled &&
      candidate.clear === normalized.clear &&
      candidate.grid === normalized.grid &&
      candidate.accent === normalized.accent &&
      candidate.numberMode === normalized.numberMode &&
      candidate.numberColor === normalized.numberColor
    ) {
      return preset.id;
    }
  }
  return 'custom';
}

export function themeVariables(input: Theme): Record<string, string> {
  const theme = normalizeTheme(input);
  const numbers = numberColors(theme);
  const ink = bestTextColor(theme.page);
  return {
    '--page': theme.page,
    '--board': theme.board,
    '--filled': theme.filled,
    '--clear': theme.clear,
    '--grid': theme.grid,
    '--accent': theme.accent,
    '--ink': ink,
    '--ink-soft': accessibleSoftColor(ink, theme.page, 4.5),
    '--button-ink': bestTextColor(theme.accent),
    '--update-latest': ensureContrast('#157f3c', [theme.page], 4.5),
    '--update-download': ensureContrast('#b45309', [theme.page], 4.5),
    '--number-filled': numbers.filled,
    '--number-clear': numbers.clear,
    '--number-unknown': numbers.unknown,
    '--focus': ink,
    '--focus-gap': theme.page,
    '--pattern': numbers.filled,
    '--line': mixHex(theme.page, ink, 0.18),
    '--line-strong': mixHex(theme.page, ink, 0.42),
    '--wash': mixHex(theme.page, ink, 0.045),
  };
}

export function applyTheme(input: Theme, root: HTMLElement = document.documentElement): void {
  const variables = themeVariables(input);
  for (const [name, value] of Object.entries(variables)) {
    root.style.setProperty(name, value);
  }
  const theme = normalizeTheme(input);
  root.style.colorScheme = relativeLuminance(theme.page) < 0.35 ? 'dark' : 'light';
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = theme.page;
}

/**
 * Adjust failing colors in place. Text colors are automatic, so the main work
 * is keeping the three square states and the grid apart. If a theme cannot be
 * repaired, the known High Contrast theme is the safe fallback.
 */
export function autoFixTheme(input: Theme): Theme {
  const theme = normalizeTheme(input);

  if (theme.numberMode === 'custom') {
    const numbers = numberColors(theme);
    const customPasses =
      contrastRatio(numbers.filled, theme.filled) >= 4.5 &&
      contrastRatio(numbers.clear, theme.clear) >= 4.5 &&
      contrastRatio(numbers.unknown, theme.board) >= 4.5;
    if (!customPasses) theme.numberMode = 'auto';
  }

  for (let pass = 0; pass < 3; pass += 1) {
    theme.filled = ensureContrast(theme.filled, [theme.board, theme.clear], 3);
    theme.clear = ensureContrast(theme.clear, [theme.board, theme.filled], 3);
    theme.grid = ensureContrast(theme.grid, [theme.board], 3);
    theme.accent = ensureContrast(theme.accent, [theme.page], 3);
  }

  if (themeIsAccessible(theme)) return theme;

  // If the page itself is a mid-tone, the text color may be the problem.
  const pageText = bestTextColor(theme.page);
  if (contrastRatio(pageText, theme.page) < 4.5) {
    theme.page = '#ffffff';
  }

  if (themeIsAccessible(theme)) return theme;

  return {
    ...HIGH_CONTRAST_THEME,
    numberMode: 'auto',
  };
}
