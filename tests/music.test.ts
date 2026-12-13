import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MUSIC_TRACK_IDS,
  MUSIC_TRACKS,
  normalizeMusicMode,
  normalizeMusicTrackId,
  normalizeMusicTrackIds,
  pickRandomTrack,
} from '../src/audio/music';

const PACK_URL = 'https://opengameart.org/content/indie-meditations-free-music-pack';
const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';
const CREDIT = 'Music by Yanni Ziangos a.k.a. YannZ, CC BY 4.0';

describe('music catalog', () => {
  it('has six distinct tracks with their CC BY credits', () => {
    expect(MUSIC_TRACKS).toHaveLength(6);
    expect(new Set(MUSIC_TRACKS.map((track) => track.id)).size).toBe(6);
    expect(
      MUSIC_TRACKS.map((track) => ({
        title: track.title,
        genre: track.genre,
        file: track.file,
        artist: track.artist,
        source: track.sourceUrl,
        license: track.license,
        licenseUrl: track.licenseUrl,
        credit: track.creditLine,
      })),
    ).toEqual([
      {
        title: 'lvl 0 – the tutorial',
        genre: 'Minimal',
        file: '/music/yannz-lvl-0-the-tutorial.mp3',
        artist: 'YannZ',
        source: PACK_URL,
        license: 'CC BY 4.0',
        licenseUrl: LICENSE_URL,
        credit: CREDIT,
      },
      {
        title: 'lvl 1 – the royal palace',
        genre: 'Bright',
        file: '/music/yannz-lvl-1-the-royal-palace.mp3',
        artist: 'YannZ',
        source: PACK_URL,
        license: 'CC BY 4.0',
        licenseUrl: LICENSE_URL,
        credit: CREDIT,
      },
      {
        title: 'lvl 2 – the village',
        genre: 'Cozy',
        file: '/music/yannz-lvl-2-the-village.mp3',
        artist: 'YannZ',
        source: PACK_URL,
        license: 'CC BY 4.0',
        licenseUrl: LICENSE_URL,
        credit: CREDIT,
      },
      {
        title: 'lvl 3 – the grassland',
        genre: 'Open',
        file: '/music/yannz-lvl-3-the-grassland.mp3',
        artist: 'YannZ',
        source: PACK_URL,
        license: 'CC BY 4.0',
        licenseUrl: LICENSE_URL,
        credit: CREDIT,
      },
      {
        title: 'lvl 5 – the oasis',
        genre: 'Calm',
        file: '/music/yannz-lvl-5-the-oasis.mp3',
        artist: 'YannZ',
        source: PACK_URL,
        license: 'CC BY 4.0',
        licenseUrl: LICENSE_URL,
        credit: CREDIT,
      },
      {
        title: 'lvl 6 – the beach',
        genre: 'Sunny',
        file: '/music/yannz-lvl-6-the-beach.mp3',
        artist: 'YannZ',
        source: PACK_URL,
        license: 'CC BY 4.0',
        licenseUrl: LICENSE_URL,
        credit: CREDIT,
      },
    ]);
  });

  it('normalizes checked tracks and keeps one valid choice', () => {
    expect(normalizeMusicTrackIds(['the-village', 'not-a-track', 'the-village'])).toEqual([
      'the-village',
    ]);
    expect(normalizeMusicTrackIds([])).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackIds(undefined)).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackIds('the-village')).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackId('the-oasis', ['the-village'])).toBe('the-village');
    expect(normalizeMusicTrackId('the-village', ['the-village', 'the-beach'])).toBe(
      'the-village',
    );
    expect(normalizeMusicMode('loop')).toBe('loop');
    expect(normalizeMusicMode('shuffle')).toBe('shuffle');
    expect(normalizeMusicMode('other')).toBe('shuffle');
  });

  it('picks random tracks only from the checked list', () => {
    expect(pickRandomTrack(['the-village', 'the-beach'], 'the-village', () => 0)?.id).toBe(
      'the-beach',
    );
    expect(
      pickRandomTrack(['the-village', 'the-beach'], 'the-village', () => 0.999)?.id,
    ).toBe('the-beach');
    expect(pickRandomTrack(['the-village'], 'the-village', () => 0.5)?.id).toBe(
      'the-village',
    );
    expect(pickRandomTrack(['the-village', 'the-beach'], undefined, () => 0)?.id).toBe(
      'the-village',
    );
    expect(
      pickRandomTrack(['the-village', 'the-beach'], undefined, () => 1)?.id,
    ).toBe('the-beach');
  });
});
