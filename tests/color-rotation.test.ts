import { describe, expect, it } from 'vitest';
import { nextColors, rotationColors, shownColors, type ColorSettings } from '../src/ui/color-rotation';
import { sanitizeSettings } from '../src/ui/settings';
import { DEFAULT_THEME, CHRISTMAS_THEME, THEME_PRESETS } from '../src/ui/theme';

const PRESETS = THEME_PRESETS.map(({ id }) => id);
const WINTER: ColorSettings['seasons'] = [{ id: 'winter-2026', on: ['christmas'], off: [] }];
const base: ColorSettings = {
  seasons: [],
  standardToo: true,
  rotateColors: true,
  rotatedTo: '',
  theme: DEFAULT_THEME,
};

/** The colors of the next puzzles, one after another. */
function turns(settings: ColorSettings, count: number): string[] {
  const seen: string[] = [];
  let now = settings;
  for (let turn = 0; turn < count; turn += 1) {
    now = { ...now, rotatedTo: nextColors(now) };
    expect(shownColors(now).id).toBe(now.rotatedTo);
    seen.push(now.rotatedTo);
  }
  return seen;
}

describe('rotating colors', () => {
  it('is off at first, and then the colors are the chosen ones', () => {
    expect(sanitizeSettings({}).rotateColors).toBe(false);
    expect(shownColors({ ...base, rotateColors: false, rotatedTo: 'night' }).id).toBe('paper');
    expect(shownColors({ ...base, rotateColors: false, seasons: WINTER }).theme).toBe(CHRISTMAS_THEME);
  });

  it('goes through every preset and starts over', () => {
    expect(turns(base, PRESETS.length)).toEqual([...PRESETS.slice(1), 'paper']);
  });

  it('takes the colors the player made too', () => {
    const own = { ...DEFAULT_THEME, accent: '#1c66a6' };
    const settings = { ...base, theme: own };
    expect(shownColors(settings)).toEqual({ id: 'custom', theme: own });
    expect(turns(settings, PRESETS.length + 1)).toEqual([...PRESETS, 'custom']);
  });

  it('takes the holiday colors with the presets, or stays on them without the standard ones', () => {
    const holiday = { ...base, seasons: WINTER };
    expect(shownColors(holiday).id).toBe('christmas');
    expect(turns(holiday, PRESETS.length + 1)).toEqual([...PRESETS, 'christmas']);
    const only = { ...holiday, standardToo: false, rotatedTo: 'night' };
    expect(shownColors(only).id).toBe('christmas');
    expect(rotationColors(only)).toHaveLength(1);
    expect(turns(only, 2)).toEqual(['christmas', 'christmas']);
  });

  it('keeps the chosen colors when the saved turn is unknown', () => {
    expect(shownColors({ ...base, rotatedTo: 'gone' }).id).toBe('paper');
    expect(sanitizeSettings({ rotateColors: true, rotatedTo: 7 }).rotatedTo).toBe('');
  });
});
