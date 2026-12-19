import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MUSIC_TRACK_IDS,
  MUSIC_TRACKS,
  EVERYDAY_TRACK_IDS,
  HOLIDAY_TRACK_IDS,
  musicQueue,
  normalizeMusicMode,
  normalizeMusicTrackId,
  normalizeMusicTrackIds,
  pickRandomTrack,
} from '../src/audio/music';

const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

const EXPECTED = [
  ['happy-clappy-ukulele', 'Happy Clappy Ukulele', 'Ukulele'],
  ['the-cutest-bunny', 'The Cutest Bunny', 'Sweet'],
  ['outdoors-in-summer', 'Outdoors in Summer', 'Acoustic'],
  ['le-croissant', 'Le Croissant', 'Parisian'],
  ['rendezvous', 'Rendezvous', 'Café jazz'],
  ['la-pompe-du-trompe', 'La Pompe du Trompe', 'Gypsy jazz'],
  ['streetlight-serenade', 'Streetlight Serenade', 'Smooth jazz'],
  ['merry-christmas', 'Merry Christmas', 'Holiday'],
  ['what-a-wonderful-day', 'What a Wonderful Day', 'Holiday'],
  ['christmas-spirit', 'Christmas Spirit', 'Holiday'],
  ['magic-of-the-season', 'Magic Of The Season', 'Holiday'],
  ['frosty-forest', 'Frosty Forest', 'Winter'],
  ['festv-frlix', 'FeSTV FRLiX', 'Holiday'],
  ['march-of-the-elves', 'March of The Elves', 'Holiday'],
  ['ding-dong', 'Ding Dong', 'Bells'],
];

describe('music catalog', () => {
  it('has fifteen distinct tracks with their CC BY credits', () => {
    expect(MUSIC_TRACKS).toHaveLength(15);
    expect(new Set(MUSIC_TRACKS.map((track) => track.id)).size).toBe(15);
    expect(EVERYDAY_TRACK_IDS).toHaveLength(7);
    expect(HOLIDAY_TRACK_IDS).toEqual(EXPECTED.slice(7).map(([id]) => id));
    expect(
      MUSIC_TRACKS.map((track) => ({
        id: track.id,
        title: track.title,
        genre: track.genre,
        file: track.file,
        artist: track.artist,
        source: track.sourceUrl,
        license: track.license,
        licenseUrl: track.licenseUrl,
        credit: track.creditLine,
      })),
    ).toEqual(
      EXPECTED.map(([id, title, genre]) => ({
        id,
        title,
        genre,
        file: `music/shane-ivers-${id}.m4a`,
        artist: 'Shane Ivers',
        source: `https://www.silvermansound.com/free-music/${id}`,
        license: 'CC BY 4.0',
        licenseUrl: LICENSE_URL,
        credit: `Music: ${title} by Shane Ivers - https://www.silvermansound.com`,
      })),
    );
  });


  it('queues holiday tracks only while Holiday 2026 Theming is on', () => {
    const checked = ['le-croissant', 'merry-christmas', 'ding-dong'];
    // The theme on: holiday music only, or both with normal music switched on.
    expect(musicQueue(checked, true, false)).toEqual(['merry-christmas', 'ding-dong']);
    expect(musicQueue(checked, true, true)).toEqual(checked);
    // The theme off: never a holiday track, whatever the other switch says.
    expect(musicQueue(checked, false, false)).toEqual(['le-croissant']);
    expect(musicQueue(checked, false, true)).toEqual(['le-croissant']);
    // Nothing checked that may play: every track that may.
    expect(musicQueue(['merry-christmas'], false, false)).toEqual(EVERYDAY_TRACK_IDS);
    expect(musicQueue(['le-croissant'], true, false)).toEqual(HOLIDAY_TRACK_IDS);
  });

  it('normalizes checked tracks and keeps one valid choice', () => {
    expect(normalizeMusicTrackIds(['le-croissant', 'not-a-track', 'le-croissant'])).toEqual([
      'le-croissant',
    ]);
    expect(normalizeMusicTrackIds([])).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackIds(undefined)).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackIds('le-croissant')).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackId('rendezvous', ['le-croissant'])).toBe('le-croissant');
    expect(normalizeMusicTrackId('le-croissant', ['le-croissant', 'streetlight-serenade'])).toBe(
      'le-croissant',
    );
    expect(normalizeMusicMode('loop')).toBe('loop');
    expect(normalizeMusicMode('shuffle')).toBe('shuffle');
    expect(normalizeMusicMode('other')).toBe('shuffle');
  });

  it('picks random tracks only from the checked list', () => {
    expect(pickRandomTrack(['le-croissant', 'streetlight-serenade'], 'le-croissant', () => 0)?.id).toBe(
      'streetlight-serenade',
    );
    expect(
      pickRandomTrack(['le-croissant', 'streetlight-serenade'], 'le-croissant', () => 0.999)?.id,
    ).toBe('streetlight-serenade');
    // Two mixes of one recording do not follow each other while another track is in the queue.
    for (const roll of [0, 0.2, 0.3, 0.6, 0.99]) {
      expect(pickRandomTrack(HOLIDAY_TRACK_IDS, 'merry-christmas', () => roll)?.id).not.toBe('what-a-wonderful-day');
      expect(pickRandomTrack(HOLIDAY_TRACK_IDS, 'what-a-wonderful-day', () => roll)?.id).not.toBe('merry-christmas');
    }
    expect(
      pickRandomTrack(['merry-christmas', 'what-a-wonderful-day'], 'merry-christmas', () => 0)?.id,
    ).toBe('what-a-wonderful-day');
    expect(pickRandomTrack(['le-croissant'], 'le-croissant', () => 0.5)?.id).toBe(
      'le-croissant',
    );
    expect(pickRandomTrack(['le-croissant', 'streetlight-serenade'], undefined, () => 0)?.id).toBe(
      'le-croissant',
    );
    expect(
      pickRandomTrack(['le-croissant', 'streetlight-serenade'], undefined, () => 1)?.id,
    ).toBe('streetlight-serenade');
  });
});
