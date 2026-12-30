import { SEASONS, type HolidayId, type SeasonId } from '../seasons';

/** Opus comes with the app. AAC and MP3 play from GitHub, for a device that cannot play Opus, or by choice. */
export type MusicFormat = 'opus' | 'aac' | 'mp3';

export interface MusicTrack {
  id: string;
  title: string;
  genre: string;
  duration: string;
  /** The Opus copy that comes with the app. */
  file: string;
  /** The AAC copy, on GitHub. */
  aacUrl: string;
  /** The MP3 copy, on GitHub. */
  mp3Url: string;
  artist: string;
  creditLine: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  /** The holiday it belongs to: it plays only while that one is checked. None for a standard track. */
  holiday?: HolidayId;
  /** The season whose music it is: it plays while any holiday of that season is checked. */
  season?: SeasonId;
  /** A standard track that a holiday has for its own as well. */
  also?: HolidayId;
}

/** The branches of the public repo that hold the AAC and MP3 copies. */
const AAC_BASE = 'https://raw.githubusercontent.com/ngcfells/MowzersMosaic/music-aac/music/';
const MP3_BASE = 'https://raw.githubusercontent.com/ngcfells/MowzersMosaic/music-mp3-seasons/music/';

/** A track made for this game, under its own license. */
function ours(id: string, title: string, genre: string, duration: string, season?: SeasonId): MusicTrack {
  return {
    ...(season && { season }),
    id,
    title,
    genre,
    duration,
    file: `music/mowzers-mosaic-${id}-opus.m4a`,
    aacUrl: `${AAC_BASE}mowzers-mosaic-${id}.m4a`,
    mp3Url: `${MP3_BASE}mowzers-mosaic-${id}.mp3`,
    artist: 'Mowzer’s Mosaic',
    creditLine: `Music: ${title}, made for Mowzer’s Mosaic with ACE Music V1 Flash`,
    // Who uses the music credits Mowzer’s Mosaic and links here (owner, 2026-12-29).
    sourceUrl: 'https://mountainmowzer.com/',
    license: 'CC BY-NC-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  };
}

/** Only music made for the game (owner, 2026-12-29). What it had before, and what is still to make: docs/music-to-make.md. */
export const MUSIC_TRACKS: MusicTrack[] = [
  // The title music of the game, and the same with its tune an octave lower; it has the name of the game, in the seasons too (owner, 2026-12-29).
  ours('main-title', 'Mowzer’s Mosaic', 'Guitar and clarinet', '2:13'),
  ours('alternate-title', 'Mowzer’s Mosaic 2', 'Low guitar and clarinet', '2:13'),
  // Of its four versions only the low piano is in the game (owner, 2026-12-29).
  ours('quiet-paws-low', 'Quiet Paws', 'Low piano and soft strings', '2:03'),
  ours('brass-bounce', 'Brass Bounce', 'Brass choir and piano', '2:17'),
  ours('the-little-teahouse', 'The Little Teahouse', 'Bamboo flute and pipa', '2:05'),
  // The same tune with instruments of each season (heard and approved by the owner, 2026-12-29).
  ours('spring-title', 'Mowzer’s Mosaic Spring', 'Guitar and harp', '2:13', 'spring-2027'),
  ours('spring-alternate-title', 'Mowzer’s Mosaic Spring 2', 'Guitar and cello', '2:13', 'spring-2027'),
  ours('fairies-waking-up', 'Fairies Waking Up', 'Harp and alto flute', '2:26', 'spring-2027'),
  ours('spring-morning', 'Spring Morning', 'Harp and alto flute', '2:13', 'spring-2027'),
  ours('morning-dew', 'Morning Dew', 'Guitar and clarinet', '2:09', 'spring-2027'),
  ours('forest-path', 'Forest Path', 'Guitar and clarinet', '2:21', 'spring-2027'),
  ours('snailcat-garden', 'Snailcat Garden', 'Harp and alto flute', '2:24', 'spring-2027'),
  ours('cherry-blossom-walk', 'Cherry Blossom Walk', 'Koto and shakuhachi', '2:22', 'spring-2027'),
  ours('summer-title', 'Mowzer’s Mosaic Summer', 'Saxophone and ukulele', '2:13', 'summer'),
  ours('summer-alternate-title', 'Mowzer’s Mosaic Summer 2', 'Flugelhorn and jazz guitar', '2:13', 'summer'),
  ours('lazy-afternoon', 'Lazy Afternoon', 'Guitar and clarinet', '2:13', 'summer'),
  ours('tropical-beach', 'Tropical Beach', 'Guitar and ukulele', '2:04', 'summer'),
  ours('exploring-the-ocean', 'Exploring the Ocean', 'Guitar and ukulele', '2:14', 'summer'),
  ours('italian-sunset', 'Italian Sunset', 'Bandoneon and guitar', '2:00', 'summer'),
  ours('summer-bells', 'Summer Bells', 'Handbells', '2:13', 'summer'),
  ours('lotus-pond', 'Lotus Pond', 'Bawu and guzheng', '2:14', 'summer'),
  ours('fall-title', 'Mowzer’s Mosaic Fall', 'Clarinet and guitar', '2:13', 'fall'),
  ours('fall-alternate-title', 'Mowzer’s Mosaic Fall 2', 'Bassoon and French horn', '2:13', 'fall'),
  ours('sweeping-the-path', 'Sweeping the Path', 'Cello and guitar', '2:02', 'fall'),
  ours('autumn-night', 'Autumn Night', 'Cello and guitar', '2:28', 'fall'),
  ours('a-hint-of-spooky', 'A Hint of Spooky', 'Bass clarinet and jazz guitar', '2:34', 'fall'),
  ours('leaves-falling', 'Leaves Falling', 'Bass clarinet and jazz guitar', '2:28', 'fall'),
  ours('mid-autumn-moon', 'Mid-Autumn Moon', 'Pipa and xiao', '2:05', 'fall'),
  ours('winter-title', 'Mowzer’s Mosaic Winter', 'French horn and piano', '2:14', 'winter-2026'),
  ours('winter-alternate-title', 'Mowzer’s Mosaic Winter 2', 'Guitar and cello', '2:13', 'winter-2026'),
  ours('fireside-nap', 'Fireside Nap', 'Piano and strings', '2:07', 'winter-2026'),
  ours('window-seat', 'Window Seat', 'Piano and cello', '2:07', 'winter-2026'),
  ours('snowfall-by-the-fire', 'Snowfall by the Fire', 'French horn and piano', '2:06', 'winter-2026'),
  ours('warm-living-room', 'Warm Living Room', 'French horn and piano', '2:13', 'winter-2026'),
  ours('country-winter', 'Country Winter', 'Guitar and fiddle', '2:06', 'winter-2026'),
  ours('holiday-shopping', 'Holiday Shopping', 'Guitar and fiddle', '2:24', 'winter-2026'),
  ours('ice-castle', 'Ice Castle', 'French horn and piano', '2:13', 'winter-2026'),
  ours('seoul-snow', 'Seoul Snow', 'Daegeum and gayageum', '2:22', 'winter-2026'),
];

/** A new player starts with the title music (owner, 2026-12-29). */
export const DEFAULT_MUSIC_TRACK_ID = 'main-title';
export const DEFAULT_MUSIC_TRACK_IDS = MUSIC_TRACKS.map((track) => track.id);
export const EVERYDAY_TRACK_IDS = MUSIC_TRACKS.filter((track) => !track.holiday && !track.season).map((t) => t.id);

/** The tracks that are new to a player: they come checked, once. `met` is what their settings say they know. */
export function newcomerTrackIds(met: unknown): string[] {
  const known: unknown[] = Array.isArray(met) ? met : [];
  return DEFAULT_MUSIC_TRACK_IDS.filter((id) => !known.includes(id));
}

export function findMusicTrack(id: string | null | undefined): MusicTrack | undefined {
  return MUSIC_TRACKS.find((track) => track.id === id);
}

/** The season a track belongs to, by itself or by its holiday. */
export function seasonOfTrack({ holiday, season }: MusicTrack): SeasonId | undefined {
  return season ?? SEASONS.find((each) => each.holidays.some(({ id }) => id === holiday))?.id;
}

/** The tracks of these holidays, with the title music of their seasons and the standard ones they have for their own as well. */
export function holidayTrackIds(holidays: readonly HolidayId[]): string[] {
  const seasons = SEASONS.filter((season) => season.holidays.some(({ id }) => holidays.includes(id))).map(({ id }) => id);
  return MUSIC_TRACKS.filter(({ holiday, season, also }) => (season && seasons.includes(season)) || [holiday, also].some((id) => id && holidays.includes(id))).map((track) => track.id);
}

export function isHolidayTrack(id: string): boolean {
  const track = findMusicTrack(id);
  return Boolean(track?.holiday ?? track?.season);
}

/**
 * Whether a track may play at all: a holiday's tracks only while it is checked, and
 * standard tracks while no holiday is, or with `standardToo`. They also play when no checked holiday has a track of its
 * own (the holidays of no season). With `all`, every track of the game may.
 */
export function canPlayTrack(id: string, holidays: readonly HolidayId[], standardToo: boolean, all = false): boolean {
  if (all) return true;
  const own = holidayTrackIds(holidays);
  return own.includes(id) || (!isHolidayTrack(id) && (standardToo || own.length === 0));
}

/**
 * The tracks music may play: the checked ones among those `canPlayTrack` allows. Never empty:
 * with none of them checked it is every track of the checked holidays, or every standard one without any.
 */
export function musicQueue(checkedIds: string[], holidays: readonly HolidayId[], standardToo: boolean, all = false): string[] {
  const queue = normalizeMusicTrackIds(checkedIds).filter((id) => canPlayTrack(id, holidays, standardToo, all));
  if (queue.length > 0) return queue;
  const own = holidayTrackIds(holidays);
  return own.length > 0 ? own : [...EVERYDAY_TRACK_IDS];
}

export function normalizeMusicTrackIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [...DEFAULT_MUSIC_TRACK_IDS];
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const id of value) {
    if (typeof id !== 'string' || seen.has(id) || !findMusicTrack(id)) continue;
    seen.add(id);
    ids.push(id);
  }
  return ids.length > 0 ? ids : [...DEFAULT_MUSIC_TRACK_IDS];
}

export function normalizeMusicTrackId(value: unknown, trackIds: string[]): string {
  if (typeof value === 'string' && trackIds.includes(value) && findMusicTrack(value)) {
    return value;
  }
  if (trackIds.includes(DEFAULT_MUSIC_TRACK_ID)) return DEFAULT_MUSIC_TRACK_ID;
  return trackIds[0] ?? DEFAULT_MUSIC_TRACK_ID;
}

export function normalizeMusicFormat(value: unknown): MusicFormat {
  return value === 'aac' || value === 'mp3' ? value : 'opus';
}

export function pickRandomTrack(
  trackIds: string[],
  excludeId?: string,
  random: () => number = Math.random,
): MusicTrack | null {
  const tracks = normalizeMusicTrackIds(trackIds)
    .map((id) => findMusicTrack(id))
    .filter((track): track is MusicTrack => Boolean(track));
  if (tracks.length === 0) return null;

  const pool =
    tracks.length > 1 && excludeId ? tracks.filter((track) => track.id !== excludeId) : tracks;
  const candidates = pool.length > 0 ? pool : tracks;
  const roll = Math.min(0.999999, Math.max(0, Number(random()) || 0));
  return candidates[Math.floor(roll * candidates.length)] ?? candidates[0] ?? null;
}
