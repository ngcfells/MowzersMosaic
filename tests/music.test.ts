import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MUSIC_TRACK_IDS,
  MUSIC_TRACKS,
  normalizeMusicMode,
  normalizeMusicTrackId,
  normalizeMusicTrackIds,
  pickRandomTrack,
} from '../src/audio/music';

const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

const EXPECTED = [
  ['happy-clappy-ukulele', 'Happy Clappy Ukulele', 'Ukulele'],
  ['the-cutest-bunny', 'The Cutest Bunny', 'Sweet'],
  ['what-a-wonderful-day', 'What a Wonderful Day', 'Sunny'],
  ['outdoors-in-summer', 'Outdoors in Summer', 'Acoustic'],
  ['le-croissant', 'Le Croissant', 'Parisian'],
  ['rendezvous', 'Rendezvous', 'Café jazz'],
  ['la-pompe-du-trompe', 'La Pompe du Trompe', 'Gypsy jazz'],
  ['streetlight-serenade', 'Streetlight Serenade', 'Smooth jazz'],
];

describe('music catalog', () => {
  it('has eight distinct tracks with their CC BY credits', () => {
    expect(MUSIC_TRACKS).toHaveLength(8);
    expect(new Set(MUSIC_TRACKS.map((track) => track.id)).size).toBe(8);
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
        file: `music/shane-ivers-${id}.mp3`,
        artist: 'Shane Ivers',
        source: `https://www.silvermansound.com/free-music/${id}`,
        license: 'CC BY 4.0',
        licenseUrl: LICENSE_URL,
        credit: `Music: ${title} by Shane Ivers - https://www.silvermansound.com`,
      })),
    );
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
