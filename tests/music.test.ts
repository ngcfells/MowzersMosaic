import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MUSIC_TRACK_IDS,
  MUSIC_TRACKS,
  normalizeMusicMode,
  normalizeMusicTrackId,
  normalizeMusicTrackIds,
  pickRandomTrack,
} from '../src/audio/music';

describe('music catalog', () => {
  it('has six distinct tracks with their Bensound credits', () => {
    expect(MUSIC_TRACKS).toHaveLength(6);
    expect(new Set(MUSIC_TRACKS.map((track) => track.id)).size).toBe(6);
    expect(
      MUSIC_TRACKS.map((track) => ({
        title: track.title,
        genre: track.genre,
        file: track.file,
        artist: track.artist,
        code: track.licenseCode,
        credit: track.creditLine,
      })),
    ).toEqual([
      {
        title: 'Jazzy Frenchy',
        genre: 'Jazzy',
        file: '/music/bensound-jazzyfrenchy.mp3',
        artist: 'Benjamin Tissot',
        code: 'PSBE97PTSUHSLAJX',
        credit: 'Music by: Bensound.com/royalty-free-music',
      },
      {
        title: 'Going Higher',
        genre: 'Upbeat',
        file: '/music/bensound-goinghigher.mp3',
        artist: 'Benjamin Tissot',
        code: 'VEPTZSPWHQP8QQRP',
        credit: 'Music: Bensound',
      },
      {
        title: 'Cute',
        genre: 'Playful',
        file: '/music/bensound-cute.mp3',
        artist: 'Benjamin Tissot',
        code: 'ALPG44USXLUUSHVI',
        credit: 'Music: Bensound',
      },
      {
        title: 'Moonlight Drive',
        genre: 'Chill',
        file: '/music/bensound-moonlightdrive.mp3',
        artist: 'Yunior Arronte',
        code: 'NNX8I9S6QSYIERGQ',
        credit: 'Music I use: Bensound',
      },
      {
        title: 'Don’t Go Away',
        genre: 'Indie',
        file: '/music/bensound-dontgoaway.mp3',
        artist: 'Indie Box',
        code: 'QF6FH5QIWRZ1CXRY',
        credit: 'Music I Use: Bensound.com/free-music-for-videos',
      },
      {
        title: 'New Frontier',
        genre: 'Cinematic',
        file: '/music/bensound-newfrontier.mp3',
        artist: 'Lunar Years',
        code: 'SDNOXCJ7GPXEIEFR',
        credit: 'Music by: Bensound',
      },
    ]);
  });

  it('normalizes checked tracks and keeps one valid choice', () => {
    expect(normalizeMusicTrackIds(['cute', 'not-a-track', 'cute'])).toEqual(['cute']);
    expect(normalizeMusicTrackIds([])).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackIds(undefined)).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackIds('cute')).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackId('moonlight-drive', ['cute'])).toBe('cute');
    expect(normalizeMusicTrackId('cute', ['cute', 'new-frontier'])).toBe('cute');
    expect(normalizeMusicMode('loop')).toBe('loop');
    expect(normalizeMusicMode('shuffle')).toBe('shuffle');
    expect(normalizeMusicMode('other')).toBe('shuffle');
  });

  it('picks random tracks only from the checked list', () => {
    expect(pickRandomTrack(['cute', 'new-frontier'], 'cute', () => 0)?.id).toBe(
      'new-frontier',
    );
    expect(pickRandomTrack(['cute', 'new-frontier'], 'cute', () => 0.999)?.id).toBe(
      'new-frontier',
    );
    expect(pickRandomTrack(['cute'], 'cute', () => 0.5)?.id).toBe('cute');
    expect(pickRandomTrack(['cute', 'new-frontier'], undefined, () => 0)?.id).toBe('cute');
    expect(pickRandomTrack(['cute', 'new-frontier'], undefined, () => 1)?.id).toBe(
      'new-frontier',
    );
  });
});
