import { describe, expect, it } from 'vitest';
import { MUSIC_TRACKS } from '../src/audio/music';
import { SEASONS, activeHolidays } from '../src/seasons';
import { nextColors, rotationColors, shownColors, type ColorSettings } from '../src/ui/color-rotation';
import { playedSettings, sanitizeSettings } from '../src/ui/settings';
import { DEFAULT_THEME, CHRISTMAS_THEME, THEME_PRESETS } from '../src/ui/theme';

const PRESETS = THEME_PRESETS.map(({ id }) => id);
const HOLIDAYS = SEASONS.flatMap((season) => season.holidays).map(({ id }) => id);
const WINTER: ColorSettings['seasons'] = [{ id: 'winter-2026', on: ['kwanzaa', 'christmas'], off: [] }];
const base: ColorSettings = { seasons: [], standardToo: true, randomAll: false, rotatedTo: '', lockedColors: '', theme: DEFAULT_THEME };

/** The colors of the next puzzles, one after another. */
function turns(settings: ColorSettings, count: number, random?: () => number): string[] {
  const seen: string[] = [];
  let now = settings;
  for (let turn = 0; turn < count; turn += 1) {
    now = { ...now, rotatedTo: nextColors(now, random) };
    expect(shownColors(now).id).toBe(now.rotatedTo);
    seen.push(now.rotatedTo);
  }
  return seen;
}

describe('the colors of each puzzle', () => {
  it('are the chosen ones while no season is on', () => {
    expect(shownColors(base).id).toBe('paper');
    expect(shownColors({ ...base, rotatedTo: 'night' }).id).toBe('paper');
    expect(turns(base, 3)).toEqual(['paper', 'paper', 'paper']);
  });

  it('take turns between every checked holiday and the player\u2019s own choice', () => {
    const holiday = { ...base, seasons: WINTER };
    expect(shownColors(holiday).theme).toBe(CHRISTMAS_THEME);
    expect(turns(holiday, 4)).toEqual(['kwanzaa', 'paper', 'christmas', 'kwanzaa']);
    const own = { ...DEFAULT_THEME, accent: '#1c66a6' };
    expect(turns({ ...holiday, theme: own }, 3)).toEqual(['kwanzaa', 'custom', 'christmas']);
  });

  it('are the holidays\u2019 alone when only the season\u2019s things play', () => {
    const only = { ...base, seasons: WINTER, standardToo: false, rotatedTo: 'paper' };
    expect(shownColors(only).id).toBe('christmas');
    expect(turns(only, 3)).toEqual(['kwanzaa', 'christmas', 'kwanzaa']);
  });

  it('are any at all with Random everything!, and never the same twice in a row', () => {
    const all = { ...base, randomAll: true };
    expect(rotationColors(all).map(({ id }) => id)).toEqual([...PRESETS, ...HOLIDAYS]);
    expect(new Set([...PRESETS, ...HOLIDAYS]).size).toBe(PRESETS.length + HOLIDAYS.length);
    for (const roll of [0, 0.3, 0.77, 0.9999]) {
      const seen = turns(all, 12, () => roll);
      for (const [index, id] of seen.entries()) expect(id).not.toBe(index === 0 ? 'paper' : seen[index - 1]);
    }
    expect(rotationColors({ ...all, theme: { ...DEFAULT_THEME, accent: '#1c66a6' } }).at(-1)!.id).toBe('custom');
  });
});

describe('locked colors', () => {
  it('stay through every puzzle, season and Random everything!', () => {
    const locked = { ...base, seasons: WINTER, rotatedTo: 'kwanzaa', lockedColors: 'kwanzaa' };
    for (const settings of [locked, { ...locked, randomAll: true }, { ...locked, standardToo: false }, { ...locked, seasons: [] }]) {
      expect(turns(settings, 3)).toEqual(['kwanzaa', 'kwanzaa', 'kwanzaa']);
    }
  });

  it('can be a preset or the player\u2019s own mix, and fall back on the player\u2019s choice', () => {
    expect(shownColors({ ...base, seasons: WINTER, lockedColors: 'night' }).id).toBe('night');
    const own = { ...DEFAULT_THEME, accent: '#1c66a6' };
    expect(shownColors({ ...base, seasons: WINTER, lockedColors: 'custom', theme: own }).theme).toEqual(own);
    expect(shownColors({ ...base, seasons: WINTER, lockedColors: 'gone' }).id).toBe('paper');
    expect(sanitizeSettings({}).lockedColors).toBe('');
    expect(sanitizeSettings({ lockedColors: 'night' }).lockedColors).toBe('night');
  });
});

describe('Random everything!', () => {
  it('is off at first, and changes nothing the player chose', () => {
    expect(sanitizeSettings({}).randomAll).toBe(false);
    const mine = sanitizeSettings({ seasons: [], winEffect: 'none', shuffleEffect: 'none', musicMode: 'loop' });
    expect(playedSettings(mine)).toBe(mine);
    const before = structuredClone(mine);
    const played = playedSettings({ ...mine, randomAll: true });
    expect(activeHolidays(played.seasons).sort()).toEqual([...HOLIDAYS].sort());
    expect(played).toMatchObject({ winEffect: 'random', shuffleEffect: 'random', musicMode: 'shuffle', standardToo: true });
    expect(played.musicTracks).toHaveLength(MUSIC_TRACKS.length);
    expect(mine).toEqual(before);
  });

  it('keeps the track that plays over a restart, of whichever holiday it is', () => {
    const track = MUSIC_TRACKS.find(({ holiday }) => holiday === 'halloween')!.id;
    expect(sanitizeSettings({ seasons: [], randomAll: true, musicTrack: track }).musicTrack).toBe(track);
    expect(sanitizeSettings({ seasons: [], musicTrack: track }).musicTrack).not.toBe(track);
  });
});
