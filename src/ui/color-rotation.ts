import { SEASONS, activeHolidays, findHoliday } from '../seasons';
import type { Settings } from './settings';
import { THEME_PRESETS, themePresetId, type Theme } from './theme';

/** One set of colors the game can wear. The player's own mix has the id 'custom'. */
export interface ColorSet {
  id: string;
  theme: Theme;
}

export type ColorSettings = Pick<
  Settings,
  'seasons' | 'standardToo' | 'randomAll' | 'rotatedTo' | 'theme'
>;

/** The colors of every checked holiday, the newest choice first. */
function holidayColors(settings: ColorSettings): ColorSet[] {
  return activeHolidays(settings.seasons)
    .reverse()
    .flatMap((id) => findHoliday(id) ?? [])
    .map(({ id, theme }) => ({ id, theme }));
}

/** The player's own choice: a preset, or a mix of their own. */
export function ownColors(settings: Pick<Settings, 'theme'>): ColorSet {
  return { id: themePresetId(settings.theme), theme: settings.theme };
}

/**
 * What the colors go through, one with each new puzzle (owner, 2026-12-23): the checked holidays and then the player's
 * own choice, or only the holidays while the standard music and animations are off. With no season on it is the
 * player's choice alone. Random everything! has every preset, every holiday and the player's own mix.
 */
export function rotationColors(settings: ColorSettings): ColorSet[] {
  const own = ownColors(settings);
  if (settings.randomAll) {
    const holidays = SEASONS.flatMap((season) => season.holidays).map(({ id, theme }) => ({ id, theme }));
    return [...THEME_PRESETS, ...holidays, ...(own.id === 'custom' ? [own] : [])];
  }
  const holidays = holidayColors(settings);
  return holidays.length > 0 && !settings.standardToo ? holidays : [...holidays, own];
}

/** The colors on screen now: those of the holiday checked last at first. */
export function shownColors(settings: ColorSettings): ColorSet {
  const list = rotationColors(settings);
  return list.find(({ id }) => id === settings.rotatedTo) ?? list[0]!;
}

/** The id of the colors for the next puzzle: the next in turn, or any others with Random everything! */
export function nextColors(settings: ColorSettings, random: () => number = Math.random): string {
  const list = rotationColors(settings);
  const now = list.findIndex(({ id }) => id === shownColors(settings).id);
  const step = settings.randomAll ? 1 + Math.min(list.length - 2, Math.floor(random() * (list.length - 1))) : 1;
  return list[(now + step) % list.length]!.id;
}
