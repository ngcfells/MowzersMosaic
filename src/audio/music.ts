export type MusicMode = 'loop' | 'shuffle';

export interface MusicTrack {
  id: string;
  title: string;
  genre: string;
  duration: string;
  /** The AAC copy that comes with the app. */
  file: string;
  /** The original MP3, on GitHub, for a device that cannot play AAC. */
  mp3Url: string;
  artist: string;
  creditLine: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  /** A Christmas track: in the queue only while Holiday 2026 Theming is on. */
  holiday: boolean;
}

/** The branch of the public repo that holds the original MP3 files. */
const MP3_BASE = 'https://raw.githubusercontent.com/ngcfells/MowzersMosaic/music-mp3/music/';
const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

/** One Shane Ivers track from silvermansound.com, under CC BY 4.0, converted from MP3 to AAC. */
function shaneIvers(
  id: string,
  title: string,
  genre: string,
  duration: string,
  holiday = false,
): MusicTrack {
  return {
    id,
    title,
    genre,
    duration,
    holiday,
    file: `music/shane-ivers-${id}.m4a`,
    mp3Url: `${MP3_BASE}shane-ivers-${id}.mp3`,
    artist: 'Shane Ivers',
    creditLine: `Music: ${title} by Shane Ivers - https://www.silvermansound.com`,
    sourceUrl: `https://www.silvermansound.com/free-music/${id}`,
    license: 'CC BY 4.0',
    licenseUrl: LICENSE_URL,
  };
}

export const MUSIC_TRACKS: MusicTrack[] = [
  shaneIvers('happy-clappy-ukulele', 'Happy Clappy Ukulele', 'Ukulele', '3:09'),
  shaneIvers('the-cutest-bunny', 'The Cutest Bunny', 'Sweet', '2:53'),
  shaneIvers('outdoors-in-summer', 'Outdoors in Summer', 'Acoustic', '2:39'),
  shaneIvers('le-croissant', 'Le Croissant', 'Parisian', '2:11'),
  shaneIvers('rendezvous', 'Rendezvous', 'Café jazz', '2:09'),
  shaneIvers('la-pompe-du-trompe', 'La Pompe du Trompe', 'Gypsy jazz', '2:18'),
  shaneIvers('streetlight-serenade', 'Streetlight Serenade', 'Smooth jazz', '2:54'),
  shaneIvers('merry-christmas', 'Merry Christmas', 'Holiday', '3:09', true),
  // The same recording as Merry Christmas under other parts, so it belongs with the holiday tracks.
  shaneIvers('what-a-wonderful-day', 'What a Wonderful Day', 'Holiday', '3:09', true),
  shaneIvers('christmas-spirit', 'Christmas Spirit', 'Holiday', '2:13', true),
  shaneIvers('magic-of-the-season', 'Magic Of The Season', 'Holiday', '2:46', true),
  shaneIvers('frosty-forest', 'Frosty Forest', 'Winter', '2:51', true),
  shaneIvers('festv-frlix', 'FeSTV FRLiX', 'Holiday', '2:09', true),
  shaneIvers('march-of-the-elves', 'March of The Elves', 'Holiday', '1:41', true),
  shaneIvers('ding-dong', 'Ding Dong', 'Bells', '1:56', true),
];

export const DEFAULT_MUSIC_TRACK_ID = 'rendezvous';
export const DEFAULT_MUSIC_MODE: MusicMode = 'shuffle';
export const DEFAULT_MUSIC_TRACK_IDS = MUSIC_TRACKS.map((track) => track.id);
export const HOLIDAY_TRACK_IDS = MUSIC_TRACKS.filter((track) => track.holiday).map((t) => t.id);
export const EVERYDAY_TRACK_IDS = MUSIC_TRACKS.filter((track) => !track.holiday).map((t) => t.id);

export function findMusicTrack(id: string | null | undefined): MusicTrack | undefined {
  return MUSIC_TRACKS.find((track) => track.id === id);
}

export function isHolidayTrack(id: string): boolean {
  return HOLIDAY_TRACK_IDS.includes(id);
}

/**
 * Whether a track may play at all: holiday tracks only while Holiday 2026 Theming is on, and
 * everyday tracks while it is off, or on with `everydayToo`.
 */
export function canPlayTrack(id: string, holidayTheme: boolean, everydayToo: boolean): boolean {
  return isHolidayTrack(id) ? holidayTheme : !holidayTheme || everydayToo;
}

/**
 * The tracks music may play: the checked ones among those `canPlayTrack` allows. Never empty:
 * with none of them checked it is every holiday track, or every everyday one with the theme off.
 */
export function musicQueue(checkedIds: string[], holidayTheme: boolean, everydayToo: boolean): string[] {
  const queue = normalizeMusicTrackIds(checkedIds).filter((id) => canPlayTrack(id, holidayTheme, everydayToo));
  return queue.length > 0 ? queue : [...(holidayTheme ? HOLIDAY_TRACK_IDS : EVERYDAY_TRACK_IDS)];
}

export function normalizeMusicTrackIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [...DEFAULT_MUSIC_TRACK_IDS];
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string' || seen.has(item) || !findMusicTrack(item)) continue;
    seen.add(item);
    ids.push(item);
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

export function normalizeMusicMode(value: unknown): MusicMode {
  return value === 'loop' ? 'loop' : value === 'shuffle' ? 'shuffle' : DEFAULT_MUSIC_MODE;
}

/** Two mixes of one recording: one after the other they sound like the same track twice. */
const SAME_RECORDING = ['merry-christmas', 'what-a-wonderful-day'];

/** A track at random, never the one just played, nor its twin while another is in the queue. */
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
  const fresh =
    excludeId && SAME_RECORDING.includes(excludeId)
      ? pool.filter((track) => !SAME_RECORDING.includes(track.id))
      : pool;
  const candidates = fresh.length > 0 ? fresh : pool.length > 0 ? pool : tracks;
  const roll = Math.min(0.999999, Math.max(0, Number(random()) || 0));
  return candidates[Math.floor(roll * candidates.length)] ?? candidates[0] ?? null;
}
