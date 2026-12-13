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

const PACK_URL = 'https://opengameart.org/content/indie-meditations-free-music-pack';
const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'the-tutorial',
    title: 'lvl 0 – the tutorial',
    genre: 'Minimal',
    duration: '1:28',
    file: '/music/yannz-lvl-0-the-tutorial.mp3',
    artist: 'YannZ',
    creditLine: 'Music by Yanni Ziangos a.k.a. YannZ, CC BY 4.0',
    sourceUrl: PACK_URL,
    license: 'CC BY 4.0',
    licenseUrl: LICENSE_URL,
  },
  {
    id: 'the-royal-palace',
    title: 'lvl 1 – the royal palace',
    genre: 'Bright',
    duration: '1:28',
    file: '/music/yannz-lvl-1-the-royal-palace.mp3',
    artist: 'YannZ',
    creditLine: 'Music by Yanni Ziangos a.k.a. YannZ, CC BY 4.0',
    sourceUrl: PACK_URL,
    license: 'CC BY 4.0',
    licenseUrl: LICENSE_URL,
  },
  {
    id: 'the-village',
    title: 'lvl 2 – the village',
    genre: 'Cozy',
    duration: '1:28',
    file: '/music/yannz-lvl-2-the-village.mp3',
    artist: 'YannZ',
    creditLine: 'Music by Yanni Ziangos a.k.a. YannZ, CC BY 4.0',
    sourceUrl: PACK_URL,
    license: 'CC BY 4.0',
    licenseUrl: LICENSE_URL,
  },
  {
    id: 'the-grassland',
    title: 'lvl 3 – the grassland',
    genre: 'Open',
    duration: '1:28',
    file: '/music/yannz-lvl-3-the-grassland.mp3',
    artist: 'YannZ',
    creditLine: 'Music by Yanni Ziangos a.k.a. YannZ, CC BY 4.0',
    sourceUrl: PACK_URL,
    license: 'CC BY 4.0',
    licenseUrl: LICENSE_URL,
  },
  {
    id: 'the-oasis',
    title: 'lvl 5 – the oasis',
    genre: 'Calm',
    duration: '1:28',
    file: '/music/yannz-lvl-5-the-oasis.mp3',
    artist: 'YannZ',
    creditLine: 'Music by Yanni Ziangos a.k.a. YannZ, CC BY 4.0',
    sourceUrl: PACK_URL,
    license: 'CC BY 4.0',
    licenseUrl: LICENSE_URL,
  },
  {
    id: 'the-beach',
    title: 'lvl 6 – the beach',
    genre: 'Sunny',
    duration: '1:28',
    file: '/music/yannz-lvl-6-the-beach.mp3',
    artist: 'YannZ',
    creditLine: 'Music by Yanni Ziangos a.k.a. YannZ, CC BY 4.0',
    sourceUrl: PACK_URL,
    license: 'CC BY 4.0',
    licenseUrl: LICENSE_URL,
  },
];

export const DEFAULT_MUSIC_TRACK_ID = 'the-oasis';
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
