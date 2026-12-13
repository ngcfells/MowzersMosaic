export type MusicMode = 'loop' | 'shuffle';

export interface MusicTrack {
  id: string;
  title: string;
  genre: string;
  duration: string;
  file: string;
  artist: string;
  creditLine: string;
  licenseCode: string;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'jazzy-frenchy',
    title: 'Jazzy Frenchy',
    genre: 'Jazzy',
    duration: '1:45',
    file: '/music/bensound-jazzyfrenchy.mp3',
    artist: 'Benjamin Tissot',
    creditLine: 'Music by: Bensound.com/royalty-free-music',
    licenseCode: 'PSBE97PTSUHSLAJX',
  },
  {
    id: 'going-higher',
    title: 'Going Higher',
    genre: 'Upbeat',
    duration: '4:04',
    file: '/music/bensound-goinghigher.mp3',
    artist: 'Benjamin Tissot',
    creditLine: 'Music: Bensound',
    licenseCode: 'VEPTZSPWHQP8QQRP',
  },
  {
    id: 'cute',
    title: 'Cute',
    genre: 'Playful',
    duration: '3:14',
    file: '/music/bensound-cute.mp3',
    artist: 'Benjamin Tissot',
    creditLine: 'Music: Bensound',
    licenseCode: 'ALPG44USXLUUSHVI',
  },
  {
    id: 'moonlight-drive',
    title: 'Moonlight Drive',
    genre: 'Chill',
    duration: '4:09',
    file: '/music/bensound-moonlightdrive.mp3',
    artist: 'Yunior Arronte',
    creditLine: 'Music I use: Bensound',
    licenseCode: 'NNX8I9S6QSYIERGQ',
  },
  {
    id: 'dont-go-away',
    title: 'Don’t Go Away',
    genre: 'Indie',
    duration: '3:10',
    file: '/music/bensound-dontgoaway.mp3',
    artist: 'Indie Box',
    creditLine: 'Music I Use: Bensound.com/free-music-for-videos',
    licenseCode: 'QF6FH5QIWRZ1CXRY',
  },
  {
    id: 'new-frontier',
    title: 'New Frontier',
    genre: 'Cinematic',
    duration: '2:35',
    file: '/music/bensound-newfrontier.mp3',
    artist: 'Lunar Years',
    creditLine: 'Music by: Bensound',
    licenseCode: 'SDNOXCJ7GPXEIEFR',
  },
];

export const DEFAULT_MUSIC_TRACK_ID = 'moonlight-drive';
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
