import type { Settings } from './settings';
import { HOLIDAY_2026_THEME, THEME_PRESETS, themePresetId, type Theme } from './theme';

/** One set of colors the game can wear. The player's own mix has the id 'custom'. */
export interface ColorSet {
  id: string;
  theme: Theme;
}

export type ColorSettings = Pick<
  Settings,
  'holidayTheme' | 'standardToo' | 'rotateColors' | 'rotatedTo' | 'theme'
>;

const HOLIDAY_COLORS: ColorSet = { id: 'holiday-2026', theme: HOLIDAY_2026_THEME };

/** The colors without any rotation: the holiday theme's, or the player's own choice. */
function chosenColors(settings: ColorSettings): ColorSet {
  if (settings.holidayTheme) return HOLIDAY_COLORS;
  return { id: themePresetId(settings.theme), theme: settings.theme };
}

/**
 * What the colors rotate through, in order: the holiday theme that is on, then every preset and the
 * player's own mix. With a holiday theme on, the standard ones take part only while `standardToo`.
 */
export function rotationColors(settings: ColorSettings): ColorSet[] {
  const holiday = settings.holidayTheme ? [HOLIDAY_COLORS] : [];
  if (settings.holidayTheme && !settings.standardToo) return holiday;
  const own = themePresetId(settings.theme) === 'custom' ? [{ id: 'custom', theme: settings.theme }] : [];
  return [...holiday, ...THEME_PRESETS, ...own];
}

/** The colors on screen now. */
export function shownColors(settings: ColorSettings): ColorSet {
  const chosen = chosenColors(settings);
  if (!settings.rotateColors) return chosen;
  return rotationColors(settings).find(({ id }) => id === settings.rotatedTo) ?? chosen;
}

/** The id of the colors for the next puzzle, back to the first after the last. */
export function nextColors(settings: ColorSettings): string {
  const list = rotationColors(settings);
  const now = list.findIndex(({ id }) => id === shownColors(settings).id);
  return list[(now + 1) % list.length]!.id;
}
