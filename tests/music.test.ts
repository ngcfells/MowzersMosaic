import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MUSIC_TRACK_IDS,
  MUSIC_TRACKS,
  EVERYDAY_TRACK_IDS,
  holidayTrackIds,
  seasonOfTrack,
  canPlayTrack,
  musicQueue,
  nextTrack,
  normalizeMusicTrackId,
  normalizeMusicTrackIds,
  pickRandomTrack,
} from '../src/audio/music';
import { loudnessOf } from '../src/audio/music-player';
import { SEASONS } from '../src/seasons';

const WEB = 'https://raw.githubusercontent.com/ngcfells/MowzersMosaic';

/** A holiday's track, for the rules on them while the game has none (docs/music-to-make.md). */
const STAND_IN = { ...MUSIC_TRACKS[0]!, id: 'stand-in', title: 'Stand-in', holiday: 'christmas' as const };
const withStandIn = (check: () => void) => {
  MUSIC_TRACKS.push(STAND_IN);
  try {
    check();
  } finally {
    MUSIC_TRACKS.pop();
  }
};

describe('music catalog', () => {
  it('has only music made for the game, the title music first', () => {
    expect(MUSIC_TRACKS.slice(0, 2).map(({ id, title }) => [id, title])).toEqual([['main-title', 'Main Title'], ['alternate-title', 'Alternate Title']]);
    expect(EVERYDAY_TRACK_IDS).toEqual(expect.arrayContaining(['main-title', 'alternate-title']));
    expect(new Set(MUSIC_TRACKS.map(({ id }) => id)).size).toBe(MUSIC_TRACKS.length);
    for (const track of MUSIC_TRACKS) {
      expect(track).toMatchObject({
        file: `music/mowzers-mosaic-${track.id}-opus.m4a`,
        aacUrl: `${WEB}/music-aac/music/mowzers-mosaic-${track.id}.m4a`,
        mp3Url: `${WEB}/music-mp3-seasons/music/mowzers-mosaic-${track.id}.mp3`,
        artist: 'Mowzer’s Mosaic',
        license: 'CC BY-SA 4.0',
      });
    }
    // No file is left over from the music the game had before.
    expect(readdirSync('public/music').filter((name) => name.endsWith('.m4a')).sort()).toEqual(MUSIC_TRACKS.map(({ file }) => file.slice(6)).sort());
  });

  it('plays its own tracks a little louder in the middle of the slider, and never past the end', () => {
    expect([0, 0.5, 1].map((place) => loudnessOf(place, 'opus'))).toEqual([0, 0.75, 1]);
    expect(loudnessOf(0.5, 'aac')).toBe(0.5);
    for (let place = 0; place < 1; place += 0.01) expect(loudnessOf(place + 0.01, 'opus')).toBeGreaterThan(loudnessOf(place, 'opus'));
  });

  it('queues a holiday’s tracks only while it is checked', () => withStandIn(() => {
    const checked = ['main-title', 'stand-in'];
    // A holiday on: its music only, or the standard tracks too.
    expect(holidayTrackIds(['christmas'])).toEqual(['winter-title', 'winter-alternate-title', 'fireside-nap', 'window-seat', 'snowfall-by-the-fire', 'warm-living-room', 'country-winter', 'holiday-shopping', 'stand-in']);
    expect(musicQueue(checked, ['christmas'], false)).toEqual(['stand-in']);
    expect(musicQueue(checked, ['christmas'], true)).toEqual(checked);
    // None on: never a holiday track, whatever the other box says.
    expect(musicQueue(checked, [], false)).toEqual(['main-title']);
    expect(musicQueue(checked, [], true)).toEqual(['main-title']);
    // Nothing checked that may play: every track that may.
    expect(musicQueue(['stand-in'], [], false)).toEqual(EVERYDAY_TRACK_IDS);
    expect(musicQueue(['main-title'], ['christmas'], false)).toEqual(['winter-title', 'winter-alternate-title', 'fireside-nap', 'window-seat', 'snowfall-by-the-fire', 'warm-living-room', 'country-winter', 'holiday-shopping', 'stand-in']);
    // Another holiday, without a track of its own, leaves the standard music to play.
    expect(musicQueue(checked, ['ramadan'], false)).toEqual(['main-title']);
    expect(canPlayTrack('main-title', ['ramadan'], false)).toBe(true);
    expect(canPlayTrack('main-title', ['ramadan', 'christmas'], false)).toBe(false);
  }));

  it('has title music for each season, which plays while any of its holidays is checked', () => {
    const of = (id: string) => MUSIC_TRACKS.filter((track) => seasonOfTrack(track) === id).map((track) => track.id);
    expect(Object.fromEntries(SEASONS.map(({ id }) => [id, of(id)]))).toEqual({
      'winter-2026': ['winter-title', 'winter-alternate-title', 'fireside-nap', 'window-seat', 'snowfall-by-the-fire', 'warm-living-room', 'country-winter', 'holiday-shopping'],
      'spring-2027': ['spring-title', 'spring-alternate-title', 'fairies-waking-up', 'spring-morning', 'morning-dew', 'forest-path'],
      summer: ['summer-title', 'summer-alternate-title', 'lazy-afternoon', 'tropical-beach', 'exploring-the-ocean', 'italian-sunset', 'summer-bells'],
      fall: ['fall-title', 'fall-alternate-title', 'sweeping-the-path', 'autumn-night', 'a-hint-of-spooky', 'leaves-falling'],
      ramadan: [],
    });
    const all = MUSIC_TRACKS.map(({ id }) => id);
    for (const season of SEASONS) {
      for (const { id } of season.holidays) {
        expect(musicQueue(all, [id], false), id).toEqual(of(season.id).length ? of(season.id) : EVERYDAY_TRACK_IDS);
        expect(musicQueue(all, [id], true), id).toEqual([...EVERYDAY_TRACK_IDS, ...of(season.id)]);
      }
    }
    expect(musicQueue(all, [], true)).toEqual(EVERYDAY_TRACK_IDS);
    // With all music, every season's, but for what the player unchecked.
    expect(musicQueue(all, [], true, true)).toEqual(all);
    expect(musicQueue(['alternate-title', 'winter-title'], ['ramadan'], false, true)).toEqual(['alternate-title', 'winter-title']);
  });

  it('never queues the track of a holiday that is not checked', () => withStandIn(() => {
    for (const track of MUSIC_TRACKS.filter((each) => each.holiday)) {
      const others = SEASONS.flatMap((season) => season.holidays.map(({ id }) => id)).filter((id) => id !== track.holiday);
      const all = MUSIC_TRACKS.map(({ id }) => id);
      expect(musicQueue(all, others, true), track.id).not.toContain(track.id);
      expect(musicQueue(all, others, false), track.id).not.toContain(track.id);
    }
  }));

  it('normalizes checked tracks and keeps one valid choice', () => {
    expect(normalizeMusicTrackIds(['main-title', 'not-a-track', 'main-title'])).toEqual([
      'main-title',
    ]);
    expect(normalizeMusicTrackIds([])).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackIds(undefined)).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackIds('main-title')).toEqual(DEFAULT_MUSIC_TRACK_IDS);
    expect(normalizeMusicTrackId('gone', ['main-title'])).toBe('main-title');
    expect(normalizeMusicTrackId('main-title', ['main-title', 'alternate-title'])).toBe(
      'main-title',
    );
  });

  it('goes from one checked track to the next in the order of the list, and round', () => withStandIn(() => {
    // As it is saved, a track that was new to the player is last.
    const checked = ['stand-in', 'main-title', 'alternate-title'];
    const round = ['main-title'];
    for (let step = 0; step < 3; step += 1) round.push(nextTrack(checked, round.at(-1)!)!.id);
    expect(round).toEqual(['main-title', 'alternate-title', 'stand-in', 'main-title']);
    // From one that is not checked, on from its place; a lone track is its own next.
    expect(nextTrack(['main-title', 'stand-in'], 'alternate-title')?.id).toBe('stand-in');
    expect(nextTrack(['main-title'], 'main-title')?.id).toBe('main-title');
    expect(nextTrack([], 'main-title')).toBeNull();
  }));

  it('picks random tracks only from the checked list', () => {
    expect(pickRandomTrack(['main-title', 'alternate-title'], 'main-title', () => 0)?.id).toBe(
      'alternate-title',
    );
    expect(
      pickRandomTrack(['main-title', 'alternate-title'], 'main-title', () => 0.999)?.id,
    ).toBe('alternate-title');
    expect(pickRandomTrack(['main-title'], 'main-title', () => 0.5)?.id).toBe(
      'main-title',
    );
    expect(pickRandomTrack(['main-title', 'alternate-title'], undefined, () => 0)?.id).toBe(
      'main-title',
    );
    expect(
      pickRandomTrack(['main-title', 'alternate-title'], undefined, () => 1)?.id,
    ).toBe('alternate-title');
  });
});
