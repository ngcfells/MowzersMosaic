import { SEASONS, type SeasonOn } from '../src/seasons';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_MUSIC_TRACK_IDS,
  EVERYDAY_TRACK_IDS,
  HOLIDAY_TRACK_IDS,
  holidayTrackIds,
  MUSIC_TRACKS,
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
  RANDOM_SHUFFLE_EFFECTS,
  RANDOM_WIN_EFFECTS,
  seasonsOfEffects,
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
  it('keeps width and height separate', () => {
    const settings = sanitizeSettings({
      difficulty: 'custom',
      customWidth: 12,
      customHeight: 8,
      customCluePercent: 40,
      customClueOverride: true,
    });
    expect(settings.customWidth).toBe(12);
    expect(settings.customHeight).toBe(8);
    expect(generationParams(settings)).toMatchObject({
      width: 12,
      height: 8,
      difficulty: 'custom',
    });
    expect(settings.customClueOverride).toBe(true);
    expect(generationParams(settings).taf).toBeUndefined();
    expect(difficultyLabel(settings)).toBe('Custom 12×8 · 40% clues');
  });

  it('makes a custom size at a level unless the clue amount is set by hand', () => {
    const settings = sanitizeSettings({
      difficulty: 'custom',
      level: 'extreme',
      customWidth: 12,
      customHeight: 8,
      customClueOverride: false,
    });
    expect(generationParams(settings)).toMatchObject({
      width: 12,
      height: 8,
      difficulty: 'custom',
      taf: { level: 'extreme' },
    });
    expect(difficultyLabel(settings)).toBe('Custom 12×8 · Extreme');
    const byHand = sanitizeSettings({ ...settings, customClueOverride: true, customCluePercent: 55 });
    expect(generationParams(byHand)).toMatchObject({ clueRatio: 0.55, difficulty: 'custom' });
    expect(generationParams(byHand).taf).toBeUndefined();
  });

  it('clamps each custom dimension and keeps at least 40 percent clues', () => {
    const settings = sanitizeSettings({
      customWidth: 1,
      customHeight: 99,
      customCluePercent: 15,
    });
    expect(settings.customWidth).toBe(5);
    expect(settings.customHeight).toBe(30);
    expect(settings.customCluePercent).toBe(40);
  });
});

describe('music settings', () => {
  it('defaults to all tracks checked, calm and no autoplay', () => {
    const settings = sanitizeSettings({});
    expect(settings.music).toBe(false);
    expect(DEFAULT_MUSIC_TRACK_IDS).toContain(settings.musicTrack);
    expect(settings.musicTracks).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(settings.musicMode).toBe('shuffle');
    expect(settings.musicVolume).toBeCloseTo(0.5);
  });

  it('opens the first time as the owner set it, and leaves who has played before alone', () => {
    expect(defaultSettings()).toMatchObject({
      highScores: true, hintsEnabled: true, mistakeCheck: true, keepScreenOn: true,
      bookmarkIcon: 'bookmark', winEffect: 'random', shuffleEffect: 'random', keyboardSelection: true,
      statsEnabled: true, shareEnabled: true, galleryEnabled: true, galleryLimit: 24, randomAll: false, standardToo: true,
      music: false, musicVolume: 0.5, sound: true, soundVolume: 1, textSize: 100, patterns: false, tileMarks: false,
      sceneCaptions: false, clueFeedback: 'fade', showZoomButtons: false, lockedColors: 'tabby',
    });
    const before = { ...defaultSettings(), difficulty: 'large', highScores: false, mistakeCheck: false, music: false, musicVolume: 0.26, soundVolume: 0.48 } as const;
    expect(sanitizeSettings(before)).toMatchObject({ difficulty: 'large', highScores: false, mistakeCheck: false, music: false, musicVolume: 0.26, soundVolume: 0.48 });
  });

  it('picks a random start track from the default list', () => {
    // The holiday theme is on by default, and starts with one of its own tracks.
    expect(defaultSettings(() => 0).musicTrack).toBe(holidayTrackIds(SEASONS[0]!.holidays.map(({ id }) => id))[0]);
    expect(defaultSettings(() => 0.999).musicTrack).toBe(holidayTrackIds(SEASONS[0]!.holidays.map(({ id }) => id)).at(-1));
  });

  it('plays everyday music beside the holiday tracks, unless only the theme is to play', () => {
    const saved = { seasons: WINTER, musicTrack: 'le-croissant' };
    expect(sanitizeSettings(saved).musicTrack).toBe('le-croissant');
    // The other holidays of the season are new to this player, and come checked.
    expect(holidayTrackIds(SEASONS[0]!.holidays.map(({ id }) => id))).toContain(sanitizeSettings({ ...saved, standardToo: false }).musicTrack);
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
    expect(share(wins({ ...both, winEffect: 'stamp' }), 'stamp')).toBeCloseTo(2 / 3, 2);
    expect(share(wins({ ...both, winEffect: 'none' }), 'none')).toBe(1);
    expect(share(news({ ...both, shuffleEffect: 'none' }), 'none')).toBe(1);
  });

  it('keeps a checked current track and clamps the volume', () => {
    const settings = sanitizeSettings({
      musicTrack: 'le-croissant',
      musicTracks: ['le-croissant', 'streetlight-serenade'],
      tracksMet: DEFAULT_MUSIC_TRACK_IDS,
      seasons: [],
      musicMode: 'loop',
      musicVolume: 4,
    });
    expect(settings.musicTrack).toBe('le-croissant');
    expect(settings.musicTracks).toEqual(['le-croissant', 'streetlight-serenade']);
    expect(settings.musicMode).toBe('loop');
    expect(settings.musicVolume).toBe(1);
  });

  it('moves an unchecked current track to a checked one', () => {
    const settings = sanitizeSettings({
      musicTrack: 'rendezvous',
      musicTracks: ['le-croissant', 'streetlight-serenade'],
      tracksMet: DEFAULT_MUSIC_TRACK_IDS,
      seasons: [],
      musicMode: 'unknown',
    });
    expect(settings.musicTrack).toBe('le-croissant');
    expect(settings.musicTracks).toEqual(['le-croissant', 'streetlight-serenade']);
    expect(settings.musicMode).toBe('shuffle');
  });

  it('checks a song that is new to the player once, and then leaves it as they want it', () => {
    const three = ['in-your-arms', 'with-regards', 'crossing-the-divide'];
    // Saved before settings said which tracks a player has met.
    const first = sanitizeSettings({ musicTracks: ['le-croissant', 'galway'] });
    expect(first.musicTracks).toEqual(expect.arrayContaining(['le-croissant', 'galway', ...three]));
    expect(first.musicTracks).not.toContain('rendezvous');
    const unchecked = sanitizeSettings({ ...first, musicTracks: ['le-croissant', 'galway', 'la-pompe-du-trompe', 'cortosis'] });
    expect(three.some((id) => unchecked.musicTracks.includes(id))).toBe(false);
    // Any track added later on comes the same way.
    const later = sanitizeSettings({ ...unchecked, tracksMet: DEFAULT_MUSIC_TRACK_IDS.filter((id) => id !== 'space-jazz') });
    expect(later.musicTracks).toContain('space-jazz');
  });

  it('repairs empty or unknown track lists', () => {
    const settings = sanitizeSettings({ musicTracks: ['gone', 3] });
    expect(settings.musicTracks).toEqual(MUSIC_TRACKS.map((track) => track.id));
  });

  it('restores regular tracks when holiday music is off and none is checked', () => {
    const settings = sanitizeSettings({
      seasons: [],
      musicTracks: [...HOLIDAY_TRACK_IDS],
      musicTrack: HOLIDAY_TRACK_IDS[0],
    });
    expect(settings.musicTracks).toEqual(
      expect.arrayContaining([...HOLIDAY_TRACK_IDS, ...EVERYDAY_TRACK_IDS]),
    );
    expect(EVERYDAY_TRACK_IDS).toContain(settings.musicTrack);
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
    expect(settings.winEffect).toBe('fireworks');
    expect(settings.tileMarks).toBe(true);
  });

  it('keeps the rubber stamp and the leaf gust', () => {
    expect(sanitizeSettings({ winEffect: 'stamp' }).winEffect).toBe('stamp');
    // The picture reveal is for pack pictures only: a saved choice of it becomes Random.
    expect(sanitizeSettings({ winEffect: 'reveal' }).winEffect).toBe('random');
    expect(sanitizeSettings({ winEffect: 'balloons' }).winEffect).toBe('balloons');
    expect(sanitizeSettings({ shuffleEffect: 'gust' }).shuffleEffect).toBe('gust');
    expect(sanitizeSettings({ shuffleEffect: 'fish' }).shuffleEffect).toBe('fish');
    expect(sanitizeSettings({ shuffleEffect: 'robot' }).shuffleEffect).toBe('robot');
    expect(sanitizeSettings({ shuffleEffect: 'crab' }).shuffleEffect).toBe('crab');
  });

  it('moves a saved effect that was removed over to Random', () => {
    expect(sanitizeSettings({ winEffect: 'wave' }).winEffect).toBe('random');
    expect(sanitizeSettings({ winEffect: 'splat' }).winEffect).toBe('random');
    expect(sanitizeSettings({ shuffleEffect: 'tiles' }).shuffleEffect).toBe('random');
  });

  it('has no choice about the timer any more, and turns the stats page on', () => {
    const defaults = sanitizeSettings({});
    expect(defaults.statsEnabled).toBe(true);
    // It always waits (owner, 2026-12-27), whatever an earlier version saved.
    expect(sanitizeSettings({ pauseTimer: false })).not.toHaveProperty('pauseTimer');
    expect(sanitizeSettings({ statsEnabled: false }).statsEnabled).toBe(false);
    expect(sanitizeSettings({ statsEnabled: true }).statsEnabled).toBe(true);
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
    expect(sanitizeSettings({}).textSize).toBe(100);
    expect(sanitizeSettings({ textSize: 150 }).textSize).toBe(150);
    expect(normalizeTextSize(140)).toBe(130);
    expect(normalizeTextSize(400)).toBe(200);
    expect(normalizeTextSize(10)).toBe(85);
    expect(normalizeTextSize('big')).toBe(100);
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
    const effects = [
      'paws',
      'gust',
      'fish',
      'robot',
      'ufo',
      'mechs',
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
      'checkers',
      'chess',
      'random',
      'none',
    ] as const;
    for (const effect of effects) {
      expect(sanitizeSettings({ shuffleEffect: effect }).shuffleEffect).toBe(effect);
    }
    expect(sanitizeSettings({ shuffleEffect: 'loud' }).shuffleEffect).toBe('random');
    // Any holiday's own may be chosen, on any day, with its season off too (owner, 2026-12-26).
    for (const { win, shuffle } of SEASONS.flatMap(({ holidays }) => holidays)) {
      const chosen = sanitizeSettings({ seasons: [], winEffect: win, shuffleEffect: shuffle });
      expect(chosen).toMatchObject({ winEffect: win, shuffleEffect: shuffle });
      expect(chooseWinEffect(chosen)).toBe(win);
      expect(chooseShuffleEffect(chosen, false)).toBe(shuffle);
      expect(seasonsOfEffects(chosen)).toHaveLength(1);
      // Not here yet: an everyday one plays.
      expect(RANDOM_WIN_EFFECTS).toContain(chooseWinEffect(chosen, Math.random, () => false));
      expect(RANDOM_SHUFFLE_EFFECTS).toContain(chooseShuffleEffect(chosen, false, Math.random, () => false));
    }
    // The season's animations come with its switch; they are not kept as a choice.
    expect(sanitizeSettings({ shuffleEffect: 'season', winEffect: 'season' })).toMatchObject({ shuffleEffect: 'random', winEffect: 'random' });
    expect(sanitizeSettings({ shuffleEffect: 4 }).shuffleEffect).toBe('random');
  });
});

describe('the seasons that are on', () => {
  it('are the one of the day at a first start, and what was saved after that', () => {
    expect(sanitizeSettings({})).toMatchObject({ seasons: [{ id: 'winter-2026' }] });
    vi.setSystemTime(new Date(2027, 3, 20));
    expect(sanitizeSettings({})).toMatchObject({ seasons: [{ id: 'spring-2027' }] });
    expect(sanitizeSettings({ seasons: [] }).seasons).toEqual([]);
    // Older saves had a list of the seasons that were added; every season is there now.
    expect(sanitizeSettings({ seasons: [], ownSeasons: ['spring-2027'] } as never)).not.toHaveProperty('ownSeasons');
    vi.setSystemTime(new Date(2026, 11, 20));
  });
});
