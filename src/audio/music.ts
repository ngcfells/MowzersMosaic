export type MusicMode = 'loop' | 'shuffle';

export interface MusicTrack {
  id: string;
  title: string;
  genre: string;
  duration: string;
  file: string;
  artist: string;
  creditLine: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
}

const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

/** One Shane Ivers track from silvermansound.com, used unchanged under CC BY 4.0. */
function shaneIvers(id: string, title: string, genre: string, duration: string): MusicTrack {
  return {
    id,
    title,
    genre,
    duration,
    file: `music/shane-ivers-${id}.mp3`,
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
  shaneIvers('what-a-wonderful-day', 'What a Wonderful Day', 'Sunny', '3:09'),
  shaneIvers('outdoors-in-summer', 'Outdoors in Summer', 'Acoustic', '2:39'),
  shaneIvers('le-croissant', 'Le Croissant', 'Parisian', '2:11'),
  shaneIvers('rendezvous', 'Rendezvous', 'Café jazz', '2:09'),
  shaneIvers('la-pompe-du-trompe', 'La Pompe du Trompe', 'Gypsy jazz', '2:18'),
  shaneIvers('streetlight-serenade', 'Streetlight Serenade', 'Smooth jazz', '2:54'),
];

export const DEFAULT_MUSIC_TRACK_ID = 'rendezvous';
export const DEFAULT_MUSIC_MODE: MusicMode = 'shuffle';
export const DEFAULT_MUSIC_TRACK_IDS = MUSIC_TRACKS.map((track) => track.id);

export function findMusicTrack(id: string | null | undefined): MusicTrack | undefined {
  return MUSIC_TRACKS.find((track) => track.id === id);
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
