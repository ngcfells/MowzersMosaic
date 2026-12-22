import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MUSIC_TRACK_IDS,
  EVERYDAY_TRACK_IDS,
  HOLIDAY_TRACK_IDS,
  MUSIC_TRACKS,
} from '../src/audio/music';
import {
  defaultSettings,
  difficultyLabel,
  generationParams,
  initialPuzzleParams,
  normalizeTextSize,
  pickRandomShuffleEffect,
  TEXT_SIZES,
  pickRandomWinEffect,
  sanitizeSettings,
  chooseShuffleEffect,
  chooseWinEffect,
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

describe('first board', () => {
  it('starts on a Large board at the Relaxing level', () => {
    expect(initialPuzzleParams()).toEqual({
      width: 10,
      height: 16,
      clueRatio: 0.4,
      difficulty: 'large',
      timeBudgetMs: 12_000,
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

  it('moves old square presets to the nearest phone size', () => {
    expect(sanitizeSettings({ difficulty: 'gentle' }).difficulty).toBe('small');
    expect(sanitizeSettings({ difficulty: 'easy' }).difficulty).toBe('medium');
    expect(sanitizeSettings({ difficulty: 'hard' }).difficulty).toBe('extra-large');
    expect(sanitizeSettings({ difficulty: 'expert' }).difficulty).toBe('extra-large');
    expect(sanitizeSettings({ difficulty: 'master' }).difficulty).toBe('extra-large');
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
  });
});

describe('custom board settings', () => {
  it('keeps width and height separate', () => {
    const settings = sanitizeSettings({
      difficulty: 'custom',
      customWidth: 12,
      customHeight: 8,
      customCluePercent: 40,
    });
    expect(settings.customWidth).toBe(12);
    expect(settings.customHeight).toBe(8);
    expect(generationParams(settings)).toMatchObject({
      width: 12,
      height: 8,
      difficulty: 'custom',
    });
    // Saved before levels existed: a custom board keeps its clue amount.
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

  it('migrates an old square custom size', () => {
    const settings = sanitizeSettings({ customSize: 9 });
    expect(settings.customWidth).toBe(9);
    expect(settings.customHeight).toBe(9);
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
    expect(settings.musicVolume).toBeCloseTo(0.26);
  });

  it('picks a random start track from the default list', () => {
    // The holiday theme is on by default, with holiday music only.
    expect(defaultSettings(() => 0).musicTrack).toBe(HOLIDAY_TRACK_IDS[0]);
    expect(defaultSettings(() => 0.999).musicTrack).toBe(HOLIDAY_TRACK_IDS[HOLIDAY_TRACK_IDS.length - 1]);
  });

  it('plays normal music with the holiday theme only when asked', () => {
    expect(sanitizeSettings({}).everydayMusic).toBe(false);
    const saved = { holidayTheme: true, musicTrack: 'le-croissant' };
    expect(HOLIDAY_TRACK_IDS).toContain(sanitizeSettings(saved).musicTrack);
    const both = sanitizeSettings({ ...saved, everydayMusic: true });
    expect(both.everydayMusic).toBe(true);
    expect(both.musicTrack).toBe('le-croissant');
  });

  it('plays normal animations, holiday ones, or both', () => {
    expect(sanitizeSettings({}).everydayEffects).toBe(false);
    expect(sanitizeSettings({ everydayEffects: true }).everydayEffects).toBe(true);
    const rolls = Array.from({ length: 300 }, (_, index) => (index + 0.5) / 300);
    const wins = (options: object) =>
      rolls.map((roll) => chooseWinEffect({ holidayTheme: false, everydayEffects: false, winEffect: 'random', ...options }, () => roll));
    const news = (options: object) =>
      rolls.map((roll) => chooseShuffleEffect({ holidayTheme: false, everydayEffects: false, shuffleEffect: 'random', ...options }, false, () => roll));
    const share = (list: readonly string[], name: string) => list.filter((each) => each === name).length / list.length;
    // Normal only, whatever the second switch was left at.
    for (const everydayEffects of [false, true]) {
      expect(share(wins({ everydayEffects }), 'holiday')).toBe(0);
      expect(share(news({ everydayEffects }), 'sleigh')).toBe(0);
    }
    // Holiday only, even over a choice of None, as before.
    expect(share(wins({ holidayTheme: true, winEffect: 'none' }), 'holiday')).toBe(1);
    expect(share(news({ holidayTheme: true }), 'sleigh')).toBe(1);
    // Both: a third are the holiday's, and the rest are the player's own choice.
    const both = { holidayTheme: true, everydayEffects: true };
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
      holidayTheme: false,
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
      holidayTheme: false,
      musicMode: 'unknown',
    });
    expect(settings.musicTrack).toBe('le-croissant');
    expect(settings.musicTracks).toEqual(['le-croissant', 'streetlight-serenade']);
    expect(settings.musicMode).toBe('shuffle');
  });

  it('repairs empty or unknown track lists from older saves', () => {
    const settings = sanitizeSettings({ musicTracks: ['gone', 3] });
    expect(settings.musicTracks).toEqual(MUSIC_TRACKS.map((track) => track.id));
  });

  it('restores regular tracks when holiday music is off and none is checked', () => {
    const settings = sanitizeSettings({
      holidayTheme: false,
      musicTracks: [...HOLIDAY_TRACK_IDS],
      musicTrack: HOLIDAY_TRACK_IDS[0],
    });
    expect(settings.musicTracks).toEqual(
      expect.arrayContaining([...HOLIDAY_TRACK_IDS, ...EVERYDAY_TRACK_IDS]),
    );
    expect(EVERYDAY_TRACK_IDS).toContain(settings.musicTrack);
  });

  it('moves an old holiday music choice into the Holiday 2026 switch', () => {
    const old = sanitizeSettings({ musicTracks: ['le-croissant'], holidayMusic: true });
    expect(old.holidayTheme).toBe(true);
    expect(old.musicTracks).toEqual([
      'le-croissant',
      ...MUSIC_TRACKS.filter((track) => track.holiday).map((track) => track.id),
    ]);
    const chosen = sanitizeSettings({ musicTracks: ['le-croissant'], holidayMusic: false });
    expect(chosen.holidayTheme).toBe(false);
    expect(chosen.musicTracks).toEqual(['le-croissant']);
    expect(sanitizeSettings({}).holidayTheme).toBe(true);
    expect(sanitizeSettings({ holidayTheme: false }).holidayTheme).toBe(false);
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

  it('pauses the timer by default and turns the stats page on', () => {
    const defaults = sanitizeSettings({});
    expect(defaults.pauseTimer).toBe(true);
    expect(defaults.statsEnabled).toBe(true);
    expect(sanitizeSettings({ pauseTimer: false }).pauseTimer).toBe(false);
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
    expect(defaults.dailyEnabled).toBe(true);
    expect(defaults.shareEnabled).toBe(true);
    expect(defaults.galleryEnabled).toBe(true);
    expect(defaults.keyboardSelection).toBe(true);
    expect(defaults.backgroundPuzzle).toBe(true);
    expect(defaults.shuffleEffect).toBe('random');

    const off = sanitizeSettings({
      hintsEnabled: false,
      // An old saved Logic score choice is ignored: the Logic score is gone (owner, 2026-12-21).
      ratingEnabled: false,
      dailyEnabled: false,
      shareEnabled: false,
      galleryEnabled: false,
      keyboardSelection: false,
      backgroundPuzzle: false,
    });
    expect(off.hintsEnabled).toBe(false);
    expect(off.dailyEnabled).toBe(false);
    expect(off.shareEnabled).toBe(false);
    expect(off.galleryEnabled).toBe(false);
    expect(off.keyboardSelection).toBe(false);
    expect(off.backgroundPuzzle).toBe(false);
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
      'sleigh',
      'random',
      'none',
    ] as const;
    for (const effect of effects) {
      expect(sanitizeSettings({ shuffleEffect: effect }).shuffleEffect).toBe(effect);
    }
    expect(sanitizeSettings({ shuffleEffect: 'loud' }).shuffleEffect).toBe('random');
    expect(sanitizeSettings({ shuffleEffect: 4 }).shuffleEffect).toBe('random');
  });
});
