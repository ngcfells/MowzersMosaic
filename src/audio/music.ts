import type { HolidayId } from '../seasons';

export type MusicMode = 'loop' | 'shuffle';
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
  /** The original MP3, on GitHub. */
  mp3Url: string;
  artist: string;
  creditLine: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  /** The holiday it belongs to: it plays only while that one is checked. None for a standard track. */
  holiday?: HolidayId;
  /** A standard track that a holiday has for its own as well. */
  also?: HolidayId;
}

/** The branches of the public repo that hold the AAC copies, and the original MP3 files. */
const AAC_BASE = 'https://raw.githubusercontent.com/ngcfells/MowzersMosaic/music-aac/music/';
const MP3_BASE = 'https://raw.githubusercontent.com/ngcfells/MowzersMosaic/music-mp3/music/';
const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

/** One Shane Ivers track from silvermansound.com, under CC BY 4.0, converted from MP3 to Opus. */
function shaneIvers(
  id: string,
  title: string,
  genre: string,
  duration: string,
  holiday?: HolidayId,
): MusicTrack {
  return {
    id,
    title,
    genre,
    duration,
    ...(holiday ? { holiday } : {}),
    file: `music/shane-ivers-${id}-opus.m4a`,
    aacUrl: `${AAC_BASE}shane-ivers-${id}.m4a`,
    mp3Url: `${MP3_BASE}shane-ivers-${id}.mp3`,
    artist: 'Shane Ivers',
    creditLine: `Music: ${title} by Shane Ivers - https://www.silvermansound.com`,
    sourceUrl: `https://www.silvermansound.com/free-music/${id}`,
    license: 'CC BY 4.0',
    licenseUrl: LICENSE_URL,
  };
}

/** The branch with the MP3 files of the tracks that came with the seasons; music-mp3 stays as it is. */
const SEASON_MP3_BASE = 'https://raw.githubusercontent.com/ngcfells/MowzersMosaic/music-mp3-seasons/music/';

/** A track by somebody else, under CC BY 4.0 too. `file` is its name without the ending. */
function guest(
  id: string,
  title: string,
  genre: string,
  duration: string,
  holiday: HolidayId,
  by: { artist: string; site: string; file: string; source: string },
): MusicTrack {
  return {
    id,
    title,
    genre,
    duration,
    holiday,
    file: `music/${by.file}-opus.m4a`,
    aacUrl: `${AAC_BASE}${by.file}.m4a`,
    mp3Url: `${SEASON_MP3_BASE}${by.file}.mp3`,
    artist: by.artist,
    creditLine: `Music: ${title} by ${by.artist} - ${by.site}`,
    sourceUrl: by.source,
    license: 'CC BY 4.0',
    licenseUrl: LICENSE_URL,
  };
}

export const MUSIC_TRACKS: MusicTrack[] = [
  shaneIvers('happy-clappy-ukulele', 'Happy Clappy Ukulele', 'Ukulele', '3:09'),
  { ...shaneIvers('the-cutest-bunny', 'The Cutest Bunny', 'Sweet', '2:53'), also: 'easter' },
  { ...shaneIvers('outdoors-in-summer', 'Outdoors in Summer', 'Acoustic', '2:39'), also: 'summer' },
  shaneIvers('le-croissant', 'Le Croissant', 'Parisian', '2:11'),
  shaneIvers('rendezvous', 'Rendezvous', 'Café jazz', '2:09'),
  { ...shaneIvers('la-pompe-du-trompe', 'La Pompe du Trompe', 'Gypsy jazz', '2:18'), also: 'new-year' },
  shaneIvers('streetlight-serenade', 'Streetlight Serenade', 'Smooth jazz', '2:54'),
  // The recording of Merry Christmas with other parts and without its words (that one went for the words; owner, 2026-12-24).
  // A Christmas song, so it is no standard track (owner, 2026-12-28).
  { ...shaneIvers('what-a-wonderful-day', 'What a Wonderful Day', 'Sunny', '3:09', 'christmas'), mp3Url: `${SEASON_MP3_BASE}shane-ivers-what-a-wonderful-day.mp3` },
  shaneIvers('march-of-the-elves', 'March of The Elves', 'Christmas', '1:41', 'christmas'),
  shaneIvers('frosty-forest', 'Frosty Forest', 'Winter', '2:51', 'winter'),
  guest('winter-chimes', 'Winter Chimes', 'Piano', '2:38', 'winter', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-winter-chimes',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100009',
  }),
  guest('lachaim', 'Lachaim', 'Klezmer', '3:31', 'hanukkah', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-lachaim',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100412',
  }),
  guest('karibu-watu-wangu', 'Karibu Watu Wangu', 'African drums', '1:50', 'kwanzaa', {
    artist: 'Patrick de Arteaga',
    site: 'https://patrickdearteaga.com',
    file: 'patrick-de-arteaga-karibu-watu-wangu',
    source: 'https://opengameart.org/content/karibu-watu-wangu',
  }),
  guest('kumasi-groove', 'Kumasi Groove', 'West African percussion', '3:43', 'kwanzaa', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-kumasi-groove',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100183',
  }),
  guest('deck-the-halls', 'Deck the Halls B', 'Yule carol', '4:25', 'yule', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-deck-the-halls',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100368',
  }),
  guest('folk-round', 'Folk Round', 'Folk', '3:04', 'yule', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-folk-round',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100357',
  }),
  // Its original is much quieter than the other tracks; the Opus and AAC copies are 6 dB louder.
  guest('there-is-romance', 'There is Romance', 'Romantic', '3:18', 'valentine', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-there-is-romance',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100044',
  }),
  guest('fife-and-drum', 'Fife and Drum', 'Marching band', '0:59', 'presidents', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-fife-and-drum',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600025',
  }),
  guest('americana', 'Americana', 'Country', '3:22', 'presidents', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-americana',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200092',
  }),
  guest('galway', 'Galway', 'Celtic', '3:40', 'patrick', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-galway',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700016',
  }),
  guest('fiddles-mcginty', 'Fiddles McGinty', 'Irish reel', '3:27', 'patrick', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-fiddles-mcginty',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400051',
  }),
  guest('shenyang', 'Shenyang', 'Chinese folk', '2:31', 'chinese-new-year', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-shenyang',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600066',
  }),
  guest('island-meet-and-greet', 'Island Meet and Greet', 'Steel drums', '3:37', 'summer', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-island-meet-and-greet',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2000004',
  }),
  guest('disco-con-tutti', 'Disco con Tutti', 'Disco', '3:56', 'pride', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-disco-con-tutti',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200091',
  }),
  guest('fig-leaf-rag', 'Fig Leaf Rag', 'Ragtime', '3:29', 'juneteenth', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-fig-leaf-rag',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100701',
  }),
  guest('minstrel-guild', 'Minstrel Guild', 'Medieval', '3:06', 'midsummer', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-minstrel-guild',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200098',
  }),
  guest('waunobe-march', 'Waunobe March', 'Marching band', '1:33', 'independence', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-waunobe-march',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100016',
  }),
  guest('fireflies-and-stardust', 'Fireflies and Stardust', 'Americana', '4:15', 'independence', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-fireflies-and-stardust',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600061',
  }),
  guest('hep-cats', 'Hep Cats', 'Cool jazz', '4:11', 'cat-day', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-hep-cats',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500022',
  }),
  guest('autumn-day', 'Autumn Day', 'Acoustic', '3:05', 'fall', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-autumn-day',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100765',
  }),
  guest('monster-promenade', 'Monster Promenade', 'Carnival', '2:30', 'halloween', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-monster-promenade',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100478',
  }),
  guest('graveyard-shift', 'Graveyard Shift', 'Comic spooky', '3:17', 'halloween', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-graveyard-shift',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700044',
  }),
  guest('del-rio-bravo', 'Del Rio Bravo', 'Accordion and marimba', '3:24', 'muertos', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-del-rio-bravo',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1900031',
  }),
  guest('vadodora', 'Vadodora', 'Sitar', '3:43', 'diwali', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-vadodora',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400049',
  }),
  guest('cattails', 'Cattails', 'Banjo and fiddle', '2:39', 'thanksgiving', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-cattails',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100743',
  }),
  guest('darxieland', 'DarxieLand', 'Dixieland', '2:25', 'mardi-gras', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-darxieland',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600059',
  }),
  guest('desert-city', 'Desert City', 'Middle Eastern', '1:29', 'nowruz', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-desert-city',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100564',
  }),
  guest('naraina', 'Naraina', 'Sitar and drums', '3:30', 'holi', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-naraina',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400053',
  }),
  guest('journey-to-ascend', 'Journey To Ascend', 'East Asian flute', '3:39', 'songkran', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-journey-to-ascend',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2200001',
  }),
  guest('cortosis', 'Cortosis', 'Space adventure', '2:33', 'fourth', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-cortosis',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100815',
  }),
  guest('space-jazz', 'Space Jazz', 'Jazz', '6:10', 'fourth', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-space-jazz',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2100030',
  }),
  guest('peppy-pepe', 'Peppy Pepe', 'Mariachi', '2:38', 'cinco', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-peppy-pepe',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100115',
  }),
  guest('guzheng-city', 'Guzheng City', 'Guzheng', '1:54', 'dragon-boat', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-guzheng-city',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2100001',
  }),
  guest('senbazuru', 'Senbazuru', 'Japanese', '1:34', 'tanabata', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-senbazuru',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100821',
  }),
  guest('ishikari-lore', 'Ishikari Lore', 'Japanese flute', '2:44', 'obon', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-ishikari-lore',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100192',
  }),
  guest('ripples', 'Ripples', 'Calm', '3:25', 'mid-autumn', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-ripples',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100691',
  }),
  guest('enchanted-journey', 'Enchanted Journey', 'Calm', '4:29', 'loy-krathong', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-enchanted-journey',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100799',
  }),
  guest('frozen-star', 'Frozen Star', 'Bells', '3:41', 'lucia', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-frozen-star',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100356',
  }),
  guest('nu-flute', 'Nu Flute', 'Chinese flute', '1:22', 'lantern-festival', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-nu-flute',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100680',
  }),
  guest('finding-movement', 'Finding Movement', 'Koto and strings', '1:56', 'hanami', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-finding-movement',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100693',
  }),
  guest('mountain-emperor', 'Mountain Emperor', 'Taiko drums', '3:20', 'setsubun', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-mountain-emperor',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700012',
  }),
  guest('in-your-arms', 'In Your Arms', 'Big band', '2:49', 'new-year', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-in-your-arms',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500042',
  }),
  guest('with-regards', 'With Regards', 'Quiet brass', '2:58', 'memorial', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-with-regards',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100822',
  }),
  // Quieter than the other tracks as it comes; the Opus and AAC copies are 5 dB louder.
  guest('crossing-the-divide', 'Crossing the Divide', 'Americana', '3:13', 'veterans', {
    artist: 'Kevin MacLeod',
    site: 'https://incompetech.com',
    file: 'kevin-macleod-crossing-the-divide',
    source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400034',
  }),
];

export const DEFAULT_MUSIC_TRACK_ID = 'rendezvous';
export const DEFAULT_MUSIC_MODE: MusicMode = 'shuffle';
export const DEFAULT_MUSIC_TRACK_IDS = MUSIC_TRACKS.map((track) => track.id);
export const HOLIDAY_TRACK_IDS = MUSIC_TRACKS.filter((track) => track.holiday).map((t) => t.id);
export const EVERYDAY_TRACK_IDS = MUSIC_TRACKS.filter((track) => !track.holiday).map((t) => t.id);

/** Tracks for holidays the game already had, from when settings did not yet say which tracks a player has met. */
const FIRST_NEWCOMERS = ['in-your-arms', 'with-regards', 'crossing-the-divide'];

/** The tracks that are new to a player: they come checked, once. `met` is what their settings say they know. */
export function newcomerTrackIds(met: unknown): string[] {
  if (!Array.isArray(met)) return [...FIRST_NEWCOMERS];
  return DEFAULT_MUSIC_TRACK_IDS.filter((id) => !met.includes(id));
}

export function findMusicTrack(id: string | null | undefined): MusicTrack | undefined {
  return MUSIC_TRACKS.find((track) => track.id === id);
}

/** The tracks of these holidays, with the standard ones they have for their own as well. */
export function holidayTrackIds(holidays: readonly HolidayId[]): string[] {
  return MUSIC_TRACKS.filter(({ holiday, also }) => [holiday, also].some((id) => id && holidays.includes(id))).map((track) => track.id);
}

export function isHolidayTrack(id: string): boolean {
  return HOLIDAY_TRACK_IDS.includes(id);
}

/**
 * Whether a track may play at all: a holiday's tracks only while it is checked, and
 * standard tracks while no holiday is, or with `standardToo`. They also play when no checked holiday has a track of its
 * own (the holidays of no season).
 */
export function canPlayTrack(id: string, holidays: readonly HolidayId[], standardToo: boolean): boolean {
  const own = holidayTrackIds(holidays);
  return own.includes(id) || (!isHolidayTrack(id) && (standardToo || own.length === 0));
}

/**
 * The tracks music may play: the checked ones among those `canPlayTrack` allows. Never empty:
 * with none of them checked it is every track of the checked holidays, or every standard one without any.
 */
export function musicQueue(checkedIds: string[], holidays: readonly HolidayId[], standardToo: boolean): string[] {
  const queue = normalizeMusicTrackIds(checkedIds).filter((id) => canPlayTrack(id, holidays, standardToo));
  if (queue.length > 0) return queue;
  const own = holidayTrackIds(holidays);
  return own.length > 0 ? own : [...EVERYDAY_TRACK_IDS];
}

export function normalizeMusicTrackIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [...DEFAULT_MUSIC_TRACK_IDS];
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const item of value) {
    // Whoever had Merry Christmas checked has the track that came in its place.
    const id = item === 'merry-christmas' ? 'what-a-wonderful-day' : item;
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
