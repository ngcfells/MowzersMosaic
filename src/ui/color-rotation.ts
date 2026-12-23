import { activeHolidays, findHoliday } from '../seasons';
import type { Settings } from './settings';
import { THEME_PRESETS, themePresetId, type Theme } from './theme';

/** One set of colors the game can wear. The player's own mix has the id 'custom'. */
export interface ColorSet {
  id: string;
  theme: Theme;
}

export type ColorSettings = Pick<
  Settings,
  'seasons' | 'standardToo' | 'rotateColors' | 'rotatedTo' | 'theme'
>;

/** The colors of every checked holiday, the newest choice first. */
function holidayColors(settings: ColorSettings): ColorSet[] {
  return activeHolidays(settings.seasons)
    .reverse()
    .flatMap((id) => findHoliday(id) ?? [])
    .map(({ id, theme }) => ({ id, theme }));
}

/** The colors without any rotation: those of the holiday checked last, or the player's own choice. */
function chosenColors(settings: ColorSettings): ColorSet {
  const [newest] = holidayColors(settings);
  if (newest) return newest;
  return { id: themePresetId(settings.theme), theme: settings.theme };
}

/**
 * What the colors rotate through, in order: the checked holidays, then every preset and the
 * player's own mix. With a season on, the standard ones take part only while `standardToo`.
 */
export function rotationColors(settings: ColorSettings): ColorSet[] {
  const holidays = holidayColors(settings);
  if (holidays.length > 0 && !settings.standardToo) return holidays;
  const own = themePresetId(settings.theme) === 'custom' ? [{ id: 'custom', theme: settings.theme }] : [];
  return [...holidays, ...THEME_PRESETS, ...own];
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
