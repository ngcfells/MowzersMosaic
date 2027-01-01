import { activeHolidays, SEASONS, type SeasonOn } from '../src/seasons';
import { betterSize, customTimeBudgetFor, timeBudgetFor } from '../src/game/taf-levels';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_MUSIC_TRACK_IDS,
  MUSIC_TRACKS,
  musicQueue,
} from '../src/audio/music';
import {
  defaultSettings,
  difficultyLabel,
  generationParams,
  normalizeTextSize,
  pickRandomShuffleEffect,
  TEXT_SIZES,
  pickRandomWinEffect,
  sanitizeSettings,
  chooseShuffleEffect,
  chooseWinEffect,
  RANDOM_BOARD_SHUFFLE_EFFECTS,
  RANDOM_SHUFFLE_EFFECTS,
  RANDOM_WIN_EFFECTS,
  SHUFFLE_GROUPS,
  WIN_GROUPS,
  type ShuffleGroup,
  type WinGroup,
} from '../src/ui/settings';

const EVERYDAY_SHUFFLES = [
  'paws',
  'ufo',
  'mechs',
  'gust',
  'fish',
  'robot',
  'crab',
  'hippos',
  'hotair',
  'biplanes',
  'helicopters',
  'battle',
  'joust',
  'roomba',
  'perch',
  'toys',
  'reef',
];

const WINTER: SeasonOn[] = [{ id: 'winter-2026', on: ['christmas'], off: [] }];

// A first start depends on the time of year: here it is always December. Only Date is changed, not the timers.
beforeAll(() => {
  vi.setSystemTime(new Date(2026, 11, 20));
});
afterAll(() => {
  vi.useRealTimers();
});

describe('first board', () => {
  it('starts on a Medium board at the Relaxing level, and a size that cannot be read is Large', () => {
    expect(generationParams(defaultSettings())).toMatchObject({
      width: 8,
      height: 13,
      difficulty: 'medium',
      taf: { level: 'relaxing' },
    });
    expect(sanitizeSettings({}).difficulty).toBe('large');
    expect(sanitizeSettings({}).level).toBe('relaxing');
  });
});

describe('phone board sizes', () => {
  it('uses the 10:16 shape for Small, Medium, Large and Extra large', () => {
    const expected = {
      small: { label: 'Small', width: 6, height: 10 },
      medium: { label: 'Medium', width: 8, height: 13 },
      large: { label: 'Large', width: 10, height: 16 },
      'extra-large': { label: 'Extra large', width: 12, height: 19 },
    } as const;
    for (const [difficulty, size] of Object.entries(expected)) {
      const settings = sanitizeSettings({ difficulty });
      expect(generationParams(settings)).toMatchObject({
        width: size.width,
        height: size.height,
        difficulty,
        taf: { level: 'relaxing' },
      });
      expect(difficultyLabel(settings)).toBe(`${size.label} · Relaxing`);
      expect(Math.abs(size.width / size.height - 10 / 16)).toBeLessThan(0.03);
    }
  });

});

describe('size and level', () => {
  it('pairs any size with any level', () => {
    const small = sanitizeSettings({ difficulty: 'small', level: 'extreme' });
    expect(generationParams(small)).toMatchObject({
      width: 6,
      height: 10,
      difficulty: 'small',
      taf: { level: 'extreme' },
    });
    expect(difficultyLabel(small)).toBe('Small · Extreme');
    const big = sanitizeSettings({ difficulty: 'extra-large', level: 'relaxing' });
    expect(generationParams(big)).toMatchObject({ width: 12, height: 19, taf: { level: 'relaxing' } });
    expect(difficultyLabel(big)).toBe('Extra large · Relaxing');
  });

  it('gives bigger boards a longer search and falls back to Relaxing', () => {
    const large = generationParams(sanitizeSettings({ difficulty: 'large' }));
    const huge = generationParams(
      sanitizeSettings({ difficulty: 'custom', level: 'extreme', customWidth: 30, customHeight: 30 }),
    );
    expect(huge.timeBudgetMs).toBeGreaterThan(large.timeBudgetMs);
    expect(sanitizeSettings({ level: 'impossible' }).level).toBe('relaxing');
  });
});

describe('bookmark icon', () => {
  it('starts on the ribbon and keeps a known choice', () => {
    expect(sanitizeSettings({}).bookmarkIcon).toBe('bookmark');
    expect(sanitizeSettings({ bookmarkIcon: 'star' }).bookmarkIcon).toBe('star');
    expect(sanitizeSettings({ bookmarkIcon: 'flag' }).bookmarkIcon).toBe('flag');
    expect(sanitizeSettings({ bookmarkIcon: 'book' }).bookmarkIcon).toBe('bookmark');
    expect(sanitizeSettings({ galleryLimit: 100 }).galleryLimit).toBe(100);
    expect(sanitizeSettings({ galleryLimit: 0 }).galleryLimit).toBe(0);
    expect(sanitizeSettings({ galleryLimit: 7 }).galleryLimit).toBe(24);
  });
});

describe('custom board settings', () => {
  it('keeps width and height separate, and makes the size at a level', () => {
    const settings = sanitizeSettings({ difficulty: 'custom', level: 'extreme', customWidth: 12, customHeight: 8 });
    expect(generationParams(settings)).toMatchObject({ width: 12, height: 8, difficulty: 'custom', taf: { level: 'extreme' } });
    expect(difficultyLabel(settings)).toBe('Custom 12×8 · Extreme');
  });

  it('gives a level to who had set the clue amount by hand in an older version', () => {
    const old = { difficulty: 'custom', level: 'thoughtful', customWidth: 12, customHeight: 8, customCluePercent: 55, customClueOverride: true };
    const settings = sanitizeSettings(old as Parameters<typeof sanitizeSettings>[0]);
    expect(generationParams(settings).taf).toEqual({ level: 'thoughtful' });
    expect(settings).not.toHaveProperty('customClueOverride');
    expect(settings).not.toHaveProperty('customCluePercent');
  });

  it('gives a custom size more time than the menu’s own, and offers one that comes sooner', () => {
    expect(customTimeBudgetFor(20, 20)).toBeGreaterThan(2 * timeBudgetFor(20, 20));
    expect(betterSize(30, 30)).toEqual({ width: 21, height: 21 });
    expect(betterSize(30, 6)).toBeNull();
    expect(betterSize(6, 6)).toEqual({ width: 11, height: 12 });
    expect(betterSize(11, 12)).toBeNull();
    for (let width = 6; width <= 30; width += 1) {
      for (let height = 6; height <= 30; height += 1) {
        // Asked again and again it comes to an end.
        let size: { width: number; height: number } | null = { width, height };
        for (let turn = 0; turn < 5 && size; turn += 1) {
          expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(6);
          expect(Math.max(size.width, size.height)).toBeLessThanOrEqual(30);
          size = betterSize(size.width, size.height);
        }
        expect(size, `${width}x${height}`).toBeNull();
      }
    }
  });

  it('clamps each custom dimension', () => {
    const settings = sanitizeSettings({ customWidth: 1, customHeight: 99 });
    expect(settings.customWidth).toBe(5);
    expect(settings.customHeight).toBe(30);
  });
});

describe('music settings', () => {
  it('defaults to all tracks checked, calm and no autoplay', () => {
    const settings = sanitizeSettings({});
    expect(settings.music).toBe(false);
    expect(settings.musicTrack).toBe('main-title');
    expect(settings.musicTracks).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(settings).toMatchObject({ newMusicEach: true, allMusic: false });
    expect(settings.musicVolume).toBeCloseTo(0.5);
  });

  it('opens the first time as the owner set it, and leaves who has played before alone', () => {
    expect(defaultSettings()).toMatchObject({
      highScores: true, hintsEnabled: true, mistakeCheck: true, keepScreenOn: true,
      bookmarkIcon: 'bookmark', winEffect: 'random', shuffleEffect: 'random', keyboardSelection: true,
      shareEnabled: true, galleryEnabled: true, galleryLimit: 24, randomAll: false, standardToo: true,
      music: false, musicVolume: 0.5, sound: true, soundVolume: 1, textSize: 'device', textSizeMet: true, patterns: false, tileMarks: false,
      sceneCaptions: false, clueFeedback: 'fade', showZoomButtons: false, lockedColors: 'tabby',
    });
    const before = { ...defaultSettings(), difficulty: 'large', highScores: false, mistakeCheck: false, music: false, musicVolume: 0.26, soundVolume: 0.48 } as const;
    expect(sanitizeSettings(before)).toMatchObject({ difficulty: 'large', highScores: false, mistakeCheck: false, music: false, musicVolume: 0.26, soundVolume: 0.48 });
  });

  it('starts with the title music, whatever the season, and keeps what a player had', () => {
    expect(defaultSettings()).toMatchObject({ musicTrack: 'main-title' });
    expect(sanitizeSettings({ seasons: WINTER })).toMatchObject({ musicTrack: 'main-title' });
    expect(sanitizeSettings({ musicTrack: 'alternate-title', newMusicEach: false })).toMatchObject({ musicTrack: 'alternate-title', newMusicEach: false });
    // Who had chosen how a track ends, before that went, gets new music with each puzzle.
    expect(sanitizeSettings({ musicMode: 'loop' } as never)).toMatchObject({ newMusicEach: true });
    // A track of another season stays with all music, and gives way without.
    const winter = { seasons: [], musicTrack: 'winter-title', musicTracks: ['winter-title'], tracksMet: DEFAULT_MUSIC_TRACK_IDS };
    expect(sanitizeSettings({ ...winter, allMusic: true })).toMatchObject({ musicTrack: 'winter-title', musicTracks: ['winter-title'] });
    expect(sanitizeSettings(winter)).toMatchObject({ musicTrack: 'main-title' });
  });

  it('gives who had the music from before the title music in its place (owner, 2026-12-29)', () => {
    for (const standardToo of [true, false]) {
      const saved = { seasons: WINTER, standardToo, music: true, musicTrack: 'le-croissant', musicTracks: ['le-croissant', 'galway'], tracksMet: ['le-croissant', 'galway', 'rendezvous'] } as const;
      expect(sanitizeSettings(saved as never)).toMatchObject({ music: true, musicTrack: standardToo ? 'main-title' : 'winter-title', musicTracks: DEFAULT_MUSIC_TRACK_IDS });
    }
  });

  it('plays normal animations, holiday ones, or both', () => {
    expect(sanitizeSettings({}).standardToo).toBe(true);
    expect(sanitizeSettings({ standardToo: false }).standardToo).toBe(false);
    const rolls = Array.from({ length: 300 }, (_, index) => (index + 0.5) / 300);
    const wins = (options: object) =>
      rolls.map((roll) => chooseWinEffect({ seasons: [], standardToo: false, winEffect: 'random', ...options }, () => roll));
    const news = (options: object) =>
      rolls.map((roll) => chooseShuffleEffect({ seasons: [], standardToo: false, shuffleEffect: 'random', ...options }, false, () => roll));
    const share = (list: readonly string[], name: string) => list.filter((each) => each === name).length / list.length;
    // Normal only, whatever the box was left at.
    for (const standardToo of [false, true]) {
      expect(share(wins({ standardToo }), 'holiday')).toBe(0);
      expect(share(news({ standardToo }), 'sleigh')).toBe(0);
    }
    // Holiday only, even over a choice of None, as before.
    expect(share(wins({ seasons: WINTER, winEffect: 'none' }), 'holiday')).toBe(1);
    expect(share(news({ seasons: WINTER }), 'sleigh')).toBe(1);
    // Both: a third are the holiday's, and the rest are the player's own choice.
    const both = { seasons: WINTER, standardToo: true };
    expect(share(wins(both), 'holiday')).toBeCloseTo(1 / 3, 2);
    expect(share(news(both), 'sleigh')).toBeCloseTo(1 / 3, 2);
    expect(share(wins({ ...both, winEffect: 'sea' }), 'reef')).toBeCloseTo(2 / 3, 2);
    expect(share(wins({ ...both, winEffect: 'none' }), 'none')).toBe(1);
    expect(share(news({ ...both, shuffleEffect: 'none' }), 'none')).toBe(1);
  });

  it('keeps a checked current track and clamps the volume', () => {
    const settings = sanitizeSettings({ musicTrack: 'alternate-title', musicTracks: ['alternate-title'], tracksMet: DEFAULT_MUSIC_TRACK_IDS, seasons: [], musicVolume: 4 });
    expect(settings).toMatchObject({ musicTrack: 'alternate-title', musicTracks: ['alternate-title'], musicVolume: 1 });
  });

  it('moves an unchecked current track to a checked one', () => {
    const settings = sanitizeSettings({ musicTrack: 'main-title', musicTracks: ['alternate-title'], tracksMet: DEFAULT_MUSIC_TRACK_IDS, seasons: [] });
    expect(settings).toMatchObject({ musicTrack: 'alternate-title', musicTracks: ['alternate-title'] });
  });

  it('checks a song that is new to the player once, and then leaves it as they want it', () => {
    const met = DEFAULT_MUSIC_TRACK_IDS.filter((id) => id !== 'alternate-title');
    const first = sanitizeSettings({ musicTracks: ['main-title'], tracksMet: met });
    expect(first.musicTracks).toEqual(['main-title', 'alternate-title']);
    expect(sanitizeSettings({ ...first, musicTracks: ['main-title'] }).musicTracks).toEqual(['main-title']);
    // The title music of the season is no exception, unless only the season's music may play.
    const left = { ...first, seasons: WINTER, musicTracks: ['main-title'] };
    expect(sanitizeSettings(left).musicTracks).toEqual(['main-title']);
    expect(sanitizeSettings({ ...left, standardToo: false }).musicTracks).toEqual(['main-title', ...MUSIC_TRACKS.filter(({ season }) => season === 'winter-2026').map(({ id }) => id)]);
    // Saved before settings said which tracks a player has met.
    expect(sanitizeSettings({ musicTracks: ['main-title'] }).musicTracks).toEqual(DEFAULT_MUSIC_TRACK_IDS);
  });

  it('repairs empty or unknown track lists', () => {
    const settings = sanitizeSettings({ musicTracks: ['gone', 3] });
    expect(settings.musicTracks).toEqual(MUSIC_TRACKS.map((track) => track.id));
  });


});

describe('feedback settings', () => {
  it('defaults to faded numbers and a random win effect', () => {
    const settings = sanitizeSettings({});
    expect(settings.clueFeedback).toBe('fade');
    expect(settings.winEffect).toBe('random');
    expect(settings.shuffleEffect).toBe('random');
  });

  it('keeps high scores off unless they were turned on', () => {
    expect(sanitizeSettings({}).highScores).toBe(false);
    expect(sanitizeSettings({ highScores: false }).highScores).toBe(false);
    expect(sanitizeSettings({ highScores: 'on' }).highScores).toBe(false);
    expect(sanitizeSettings({ highScores: true }).highScores).toBe(true);
  });

  it('keeps valid feedback choices', () => {
    const settings = sanitizeSettings({
      clueFeedback: 'fade',
      winEffect: 'fireworks',
      tileMarks: true,
    });
    expect(settings.clueFeedback).toBe('fade');
    expect(settings.winEffect).toBe('lights');
    expect(settings.tileMarks).toBe(true);
  });

  it('has every animation in one group, and moves a saved one to its group (owner, 2027-01-01)', () => {
    for (const [groups, all, key] of [[WIN_GROUPS, RANDOM_WIN_EFFECTS, 'winEffect'], [SHUFFLE_GROUPS, RANDOM_BOARD_SHUFFLE_EFFECTS, 'shuffleEffect']] as const) {
      expect(Object.values(groups).flat().sort()).toEqual([...all].sort());
      for (const [group, members] of Object.entries(groups)) {
        for (const saved of [group, ...members]) expect(sanitizeSettings({ [key]: saved })[key]).toBe(group);
      }
    }
    // The picture reveal is for pack pictures only: a saved choice of it becomes Random.
    expect(sanitizeSettings({ winEffect: 'reveal' }).winEffect).toBe('random');
  });

  it('plays all of a group, and on a small board only what fits there', () => {
    const rolls = Array.from({ length: 60 }, (_, index) => (index + 0.5) / 60);
    const base = { seasons: [], standardToo: true };
    for (const [group, members] of Object.entries(SHUFFLE_GROUPS)) {
      const news = (large: boolean) => new Set<string>(rolls.map((roll) => chooseShuffleEffect({ ...base, shuffleEffect: group as ShuffleGroup }, large, () => roll)));
      expect(news(true)).toEqual(new Set(members));
      expect(news(false)).toEqual(new Set(members.filter((each) => (RANDOM_SHUFFLE_EFFECTS as readonly string[]).includes(each))));
      expect(news(false).size).toBeGreaterThan(0);
    }
    for (const [group, members] of Object.entries(WIN_GROUPS)) {
      expect(new Set<string>(rolls.map((roll) => chooseWinEffect({ ...base, winEffect: group as WinGroup }, () => roll)))).toEqual(new Set(members));
    }
  });

  it('moves a saved effect that was removed over to Random', () => {
    expect(sanitizeSettings({ winEffect: 'wave' }).winEffect).toBe('random');
    expect(sanitizeSettings({ winEffect: 'splat' }).winEffect).toBe('random');
    expect(sanitizeSettings({ shuffleEffect: 'tiles' }).shuffleEffect).toBe('random');
  });

  it('has no choice about the timer or the stats page any more', () => {
    const defaults = sanitizeSettings({});
    // It always waits (owner, 2026-12-27), whatever an earlier version saved.
    expect(sanitizeSettings({ pauseTimer: false })).not.toHaveProperty('pauseTimer');
    // Always in the menu (owner, 2026-12-29).
    expect(sanitizeSettings({ statsEnabled: false })).not.toHaveProperty('statsEnabled');
    expect('clueColors' in defaults).toBe(false);
  });

  it('defaults tile marks off and accepts a random win effect', () => {
    const defaults = sanitizeSettings({});
    expect(defaults.tileMarks).toBe(false);
    expect(sanitizeSettings({ winEffect: 'random' }).winEffect).toBe('random');
  });

  it('keeps zoom buttons optional and off by default', () => {
    expect(sanitizeSettings({}).showZoomButtons).toBe(false);
    expect(sanitizeSettings({ showZoomButtons: false }).showZoomButtons).toBe(false);
    expect(sanitizeSettings({ showZoomButtons: 'on' }).showZoomButtons).toBe(false);
    expect(sanitizeSettings({ showZoomButtons: true }).showZoomButtons).toBe(true);
  });

  it('picks only an everyday effect for random wins', () => {
    const everyday = [
      'confetti',
      'stars',
      'fireworks',
      'stamp',
      'balloons',
      'saucers',
      'airshow',
      'reef',
    ];
    for (const [index, effect] of everyday.entries()) {
      expect(pickRandomWinEffect(() => (index + 0.5) / everyday.length)).toBe(effect);
    }
  });

  it('keeps the text size on the offered steps', () => {
    expect(TEXT_SIZES).toEqual([85, 100, 115, 130, 150, 175, 200]);
    expect(sanitizeSettings({}).textSize).toBe('device');
    expect(sanitizeSettings({ textSize: 'device' }).textSize).toBe('device');
    // Standard was what everyone had before the device could decide; chosen since, it stays.
    expect(sanitizeSettings({ textSize: 100 }).textSize).toBe('device');
    expect(sanitizeSettings({ textSize: 100, textSizeMet: true }).textSize).toBe(100);
    expect(sanitizeSettings({ textSize: 150 }).textSize).toBe(150);
    expect(normalizeTextSize(140)).toBe(130);
    expect(normalizeTextSize(400)).toBe(200);
    expect(normalizeTextSize(10)).toBe(85);
    expect(normalizeTextSize('big')).toBe('device');
  });

  it('picks only an everyday effect for random new puzzles', () => {
    for (const [index, effect] of EVERYDAY_SHUFFLES.entries()) {
      expect(pickRandomShuffleEffect(() => (index + 0.5) / EVERYDAY_SHUFFLES.length)).toBe(effect);
    }
  });

  it('adds checkers and chess to random new puzzles only on a large board', () => {
    const all = [...EVERYDAY_SHUFFLES, 'checkers', 'chess'];
    for (const [index, effect] of all.entries()) {
      expect(pickRandomShuffleEffect(() => (index + 0.5) / all.length, true)).toBe(effect);
    }
  });

  it('repairs unknown feedback choices', () => {
    const settings = sanitizeSettings({ clueFeedback: 'sparkle', winEffect: 'loud' });
    expect(settings.clueFeedback).toBe('fade');
    expect(settings.winEffect).toBe('random');
  });

  it('keeps optional extras on unless they are turned off', () => {
    const defaults = sanitizeSettings({});
    expect(defaults.hintsEnabled).toBe(true);
    expect(defaults.shareEnabled).toBe(true);
    expect(defaults.galleryEnabled).toBe(true);
    expect(defaults.keyboardSelection).toBe(true);
    expect(defaults.shuffleEffect).toBe('random');

    const off = sanitizeSettings({
      hintsEnabled: false,
      // An old saved Logic score choice is ignored: the Logic score is gone (owner, 2026-12-21).
      ratingEnabled: false,
      // So is the choice to have no daily mosaic: its button is always there (owner, 2026-12-25).
      dailyEnabled: false,
      shareEnabled: false,
      galleryEnabled: false,
      keyboardSelection: false,
      // The next puzzle is always prepared (owner, 2026-12-27).
      backgroundPuzzle: false,
    });
    expect(off.hintsEnabled).toBe(false);
    expect(off).not.toHaveProperty('dailyEnabled');
    expect(off.shareEnabled).toBe(false);
    expect(off.galleryEnabled).toBe(false);
    expect(off.keyboardSelection).toBe(false);
    expect(off).not.toHaveProperty('backgroundPuzzle');
  });

  it('accepts every new puzzle animation and repairs other values', () => {
    expect(sanitizeSettings({ shuffleEffect: 'loud' }).shuffleEffect).toBe('random');
    // Seasonal is one choice for each menu, kept as it is; a holiday's own, which could be chosen once, becomes it (owner, 2026-12-30).
    expect(sanitizeSettings({ shuffleEffect: 'season', winEffect: 'season' })).toMatchObject({ shuffleEffect: 'season', winEffect: 'season' });
    for (const { win, shuffle } of SEASONS.flatMap(({ holidays }) => holidays)) {
      expect(sanitizeSettings({ winEffect: win, shuffleEffect: shuffle })).toMatchObject({ winEffect: 'season', shuffleEffect: 'season' });
    }
    const seasonal = { seasons: WINTER, standardToo: true, winEffect: 'season', shuffleEffect: 'season' } as const;
    const wins = SEASONS.flatMap(({ holidays }) => holidays.map(({ win }) => win));
    const news = SEASONS.flatMap(({ holidays }) => holidays.map(({ shuffle }) => shuffle));
    for (const roll of [0, 0.3, 0.6, 0.99]) {
      expect(wins).toContain(chooseWinEffect(seasonal, () => roll));
      expect(news).toContain(chooseShuffleEffect(seasonal, false, () => roll));
      // No holiday checked, or none here yet: an everyday one plays.
      expect(RANDOM_WIN_EFFECTS).toContain(chooseWinEffect({ ...seasonal, seasons: [] }, () => roll));
      expect(RANDOM_SHUFFLE_EFFECTS).toContain(chooseShuffleEffect(seasonal, false, () => roll, () => false));
    }
    expect(sanitizeSettings({ shuffleEffect: 4 }).shuffleEffect).toBe('random');
  });
});

describe('the seasons that are on', () => {
  it('are the one of the day at a first start, and what was saved after that', () => {
    const winter = sanitizeSettings({});
    const musicOf = ({ musicTracks, seasons }: typeof winter) => musicQueue(musicTracks, activeHolidays(seasons), true);
    expect(winter).toMatchObject({ seasons: [{ id: 'winter-2026' }] });
    vi.setSystemTime(new Date(2027, 3, 20));
    expect(sanitizeSettings({})).toMatchObject({ seasons: [{ id: 'spring-2027' }] });
    expect(sanitizeSettings({ seasons: [] }).seasons).toEqual([]);
    // The season of the day goes on with the date, for older saves too, and its music with it.
    const { seasonOfDay, ...older } = winter;
    expect(seasonOfDay).toBe('winter-2026');
    for (const saved of [winter, older]) expect(sanitizeSettings({ ...saved, musicTrack: 'winter-title' })).toMatchObject({ seasons: [{ id: 'spring-2027' }], seasonOfDay: 'spring-2027' });
    expect(musicOf(sanitizeSettings(winter))).toContain('spring-title');
    expect(musicOf(sanitizeSettings(winter))).not.toContain('winter-title');
    // Older saves had a list of the seasons that were added; every season is there now.
    expect(sanitizeSettings({ seasons: [], ownSeasons: ['spring-2027'] } as never)).not.toHaveProperty('ownSeasons');
    vi.setSystemTime(new Date(2026, 11, 20));
  });
});
