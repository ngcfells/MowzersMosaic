import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MUSIC_TRACK_IDS,
  MUSIC_TRACKS,
  EVERYDAY_TRACK_IDS,
  HOLIDAY_TRACK_IDS,
  holidayTrackIds,
  musicQueue,
  normalizeMusicMode,
  normalizeMusicTrackId,
  normalizeMusicTrackIds,
  pickRandomTrack,
} from '../src/audio/music';
import { loudnessOf } from '../src/audio/music-player';
import { SEASONS } from '../src/seasons';

const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

const EXPECTED = [
  ['happy-clappy-ukulele', 'Happy Clappy Ukulele', 'Ukulele'],
  ['the-cutest-bunny', 'The Cutest Bunny', 'Sweet'],
  ['outdoors-in-summer', 'Outdoors in Summer', 'Acoustic'],
  ['le-croissant', 'Le Croissant', 'Parisian'],
  ['rendezvous', 'Rendezvous', 'Café jazz'],
  ['la-pompe-du-trompe', 'La Pompe du Trompe', 'Gypsy jazz'],
  ['streetlight-serenade', 'Streetlight Serenade', 'Smooth jazz'],
  ['what-a-wonderful-day', 'What a Wonderful Day', 'Sunny'],
  ['march-of-the-elves', 'March of The Elves', 'Christmas'],
  ['frosty-forest', 'Frosty Forest', 'Winter'],
];

/** Tracks by others, for the seasons: their MP3 copies are on a branch of their own. */
const GUESTS = [
  ['winter-chimes', 'Winter Chimes', 'Piano', 'Kevin MacLeod', 'https://incompetech.com', 'winter'],
  ['lachaim', 'Lachaim', 'Klezmer', 'Kevin MacLeod', 'https://incompetech.com', 'hanukkah'],
  ['karibu-watu-wangu', 'Karibu Watu Wangu', 'African drums', 'Patrick de Arteaga', 'https://patrickdearteaga.com', 'kwanzaa'],
  ['kumasi-groove', 'Kumasi Groove', 'West African percussion', 'Kevin MacLeod', 'https://incompetech.com', 'kwanzaa'],
  ['deck-the-halls', 'Deck the Halls B', 'Yule carol', 'Kevin MacLeod', 'https://incompetech.com', 'yule'],
  ['folk-round', 'Folk Round', 'Folk', 'Kevin MacLeod', 'https://incompetech.com', 'yule'],
  ['there-is-romance', 'There is Romance', 'Romantic', 'Kevin MacLeod', 'https://incompetech.com', 'valentine'],
  ['fife-and-drum', 'Fife and Drum', 'Marching band', 'Kevin MacLeod', 'https://incompetech.com', 'presidents'],
  ['americana', 'Americana', 'Country', 'Kevin MacLeod', 'https://incompetech.com', 'presidents'],
  ['galway', 'Galway', 'Celtic', 'Kevin MacLeod', 'https://incompetech.com', 'patrick'],
  ['fiddles-mcginty', 'Fiddles McGinty', 'Irish reel', 'Kevin MacLeod', 'https://incompetech.com', 'patrick'],
  ['shenyang', 'Shenyang', 'Chinese folk', 'Kevin MacLeod', 'https://incompetech.com', 'chinese-new-year'],
  ['island-meet-and-greet', 'Island Meet and Greet', 'Steel drums', 'Kevin MacLeod', 'https://incompetech.com', 'summer'],
  ['disco-con-tutti', 'Disco con Tutti', 'Disco', 'Kevin MacLeod', 'https://incompetech.com', 'pride'],
  ['fig-leaf-rag', 'Fig Leaf Rag', 'Ragtime', 'Kevin MacLeod', 'https://incompetech.com', 'juneteenth'],
  ['minstrel-guild', 'Minstrel Guild', 'Medieval', 'Kevin MacLeod', 'https://incompetech.com', 'midsummer'],
  ['waunobe-march', 'Waunobe March', 'Marching band', 'Kevin MacLeod', 'https://incompetech.com', 'independence'],
  ['fireflies-and-stardust', 'Fireflies and Stardust', 'Americana', 'Kevin MacLeod', 'https://incompetech.com', 'independence'],
  ['hep-cats', 'Hep Cats', 'Cool jazz', 'Kevin MacLeod', 'https://incompetech.com', 'cat-day'],
  ['autumn-day', 'Autumn Day', 'Acoustic', 'Kevin MacLeod', 'https://incompetech.com', 'fall'],
  ['monster-promenade', 'Monster Promenade', 'Carnival', 'Kevin MacLeod', 'https://incompetech.com', 'halloween'],
  ['graveyard-shift', 'Graveyard Shift', 'Comic spooky', 'Kevin MacLeod', 'https://incompetech.com', 'halloween'],
  ['del-rio-bravo', 'Del Rio Bravo', 'Accordion and marimba', 'Kevin MacLeod', 'https://incompetech.com', 'muertos'],
  ['vadodora', 'Vadodora', 'Sitar', 'Kevin MacLeod', 'https://incompetech.com', 'diwali'],
  ['cattails', 'Cattails', 'Banjo and fiddle', 'Kevin MacLeod', 'https://incompetech.com', 'thanksgiving'],
  ['darxieland', 'DarxieLand', 'Dixieland', 'Kevin MacLeod', 'https://incompetech.com', 'mardi-gras'],
  ['desert-city', 'Desert City', 'Middle Eastern', 'Kevin MacLeod', 'https://incompetech.com', 'nowruz'],
  ['naraina', 'Naraina', 'Sitar and drums', 'Kevin MacLeod', 'https://incompetech.com', 'holi'],
  ['journey-to-ascend', 'Journey To Ascend', 'East Asian flute', 'Kevin MacLeod', 'https://incompetech.com', 'songkran'],
  ['cortosis', 'Cortosis', 'Space adventure', 'Kevin MacLeod', 'https://incompetech.com', 'fourth'],
  ['space-jazz', 'Space Jazz', 'Jazz', 'Kevin MacLeod', 'https://incompetech.com', 'fourth'],
  ['peppy-pepe', 'Peppy Pepe', 'Mariachi', 'Kevin MacLeod', 'https://incompetech.com', 'cinco'],
  ['guzheng-city', 'Guzheng City', 'Guzheng', 'Kevin MacLeod', 'https://incompetech.com', 'dragon-boat'],
  ['senbazuru', 'Senbazuru', 'Japanese', 'Kevin MacLeod', 'https://incompetech.com', 'tanabata'],
  ['ishikari-lore', 'Ishikari Lore', 'Japanese flute', 'Kevin MacLeod', 'https://incompetech.com', 'obon'],
  ['ripples', 'Ripples', 'Calm', 'Kevin MacLeod', 'https://incompetech.com', 'mid-autumn'],
  ['enchanted-journey', 'Enchanted Journey', 'Calm', 'Kevin MacLeod', 'https://incompetech.com', 'loy-krathong'],
  ['frozen-star', 'Frozen Star', 'Bells', 'Kevin MacLeod', 'https://incompetech.com', 'lucia'],
  ['nu-flute', 'Nu Flute', 'Chinese flute', 'Kevin MacLeod', 'https://incompetech.com', 'lantern-festival'],
  ['finding-movement', 'Finding Movement', 'Koto and strings', 'Kevin MacLeod', 'https://incompetech.com', 'hanami'],
  ['mountain-emperor', 'Mountain Emperor', 'Taiko drums', 'Kevin MacLeod', 'https://incompetech.com', 'setsubun'],
  ['in-your-arms', 'In Your Arms', 'Big band', 'Kevin MacLeod', 'https://incompetech.com', 'new-year'],
  ['with-regards', 'With Regards', 'Quiet brass', 'Kevin MacLeod', 'https://incompetech.com', 'memorial'],
  ['crossing-the-divide', 'Crossing the Divide', 'Americana', 'Kevin MacLeod', 'https://incompetech.com', 'veterans'],
];

describe('music catalog', () => {
  it('has fifty-four distinct tracks with their CC BY credits', () => {
    expect(MUSIC_TRACKS).toHaveLength(54);
    expect(new Set(MUSIC_TRACKS.map((track) => track.id)).size).toBe(54);
    expect(EVERYDAY_TRACK_IDS).toHaveLength(7);
    // A Christmas song (owner, 2026-12-28).
    expect(EVERYDAY_TRACK_IDS).not.toContain('what-a-wonderful-day');
    expect(holidayTrackIds(['christmas'])).toEqual(['what-a-wonderful-day', 'march-of-the-elves']);
    expect(HOLIDAY_TRACK_IDS).toEqual([...EXPECTED.slice(7), ...GUESTS].map(([id]) => id));
    for (const [id, title, genre, artist, site, holiday] of GUESTS) {
      const file = `${artist!.toLowerCase().replace(/ /g, '-')}-${id}`;
      expect(MUSIC_TRACKS.find((track) => track.id === id)).toMatchObject({
        title,
        genre,
        artist,
        holiday,
        file: `music/${file}-opus.m4a`,
        aacUrl: `https://raw.githubusercontent.com/ngcfells/MowzersMosaic/music-aac/music/${file}.m4a`,
        mp3Url: `https://raw.githubusercontent.com/ngcfells/MowzersMosaic/music-mp3-seasons/music/${file}.mp3`,
        license: 'CC BY 4.0',
        creditLine: `Music: ${title} by ${artist} - ${site}`,
      });
    }
    expect(
      MUSIC_TRACKS.slice(0, EXPECTED.length).map((track) => ({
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
        file: `music/shane-ivers-${id}-opus.m4a`,
        artist: 'Shane Ivers',
        source: `https://www.silvermansound.com/free-music/${id}`,
        license: 'CC BY 4.0',
        licenseUrl: LICENSE_URL,
        credit: `Music: ${title} by Shane Ivers - https://www.silvermansound.com`,
      })),
    );
  });


  it('plays its own tracks a little louder in the middle of the slider, and never past the end', () => {
    expect([0, 0.5, 1].map((place) => loudnessOf(place, 'opus'))).toEqual([0, 0.75, 1]);
    expect(loudnessOf(0.5, 'aac')).toBe(0.5);
    for (let place = 0; place < 1; place += 0.01) expect(loudnessOf(place + 0.01, 'opus')).toBeGreaterThan(loudnessOf(place, 'opus'));
  });

  it('queues a holiday’s tracks only while it is checked', () => {
    const checked = ['le-croissant', 'what-a-wonderful-day', 'march-of-the-elves'];
    // A holiday on: its music only, or the standard tracks too.
    expect(musicQueue(checked, ['christmas'], false)).toEqual(['what-a-wonderful-day', 'march-of-the-elves']);
    expect(musicQueue(checked, ['christmas'], true)).toEqual(checked);
    // None on: never a holiday track, whatever the other box says.
    expect(musicQueue(checked, [], false)).toEqual(['le-croissant']);
    expect(musicQueue(checked, [], true)).toEqual(['le-croissant']);
    // Nothing checked that may play: every track that may.
    expect(musicQueue(['march-of-the-elves'], [], false)).toEqual(EVERYDAY_TRACK_IDS);
    expect(musicQueue(['le-croissant'], ['christmas'], false)).toEqual(holidayTrackIds(['christmas']));
  });

  it('gives What a Wonderful Day to whoever had Merry Christmas checked', () => {
    expect(normalizeMusicTrackIds(['le-croissant', 'merry-christmas'])).toEqual(['le-croissant', 'what-a-wonderful-day']);
    expect(normalizeMusicTrackIds(['what-a-wonderful-day', 'merry-christmas'])).toEqual(['what-a-wonderful-day']);
  });

  it('never queues the track of a holiday that is not checked', () => {
    for (const track of MUSIC_TRACKS.filter((each) => each.holiday)) {
      const others = SEASONS.flatMap((season) => season.holidays.map(({ id }) => id)).filter((id) => id !== track.holiday);
      expect(musicQueue(DEFAULT_MUSIC_TRACK_IDS, others, true), track.id).not.toContain(track.id);
      expect(musicQueue(DEFAULT_MUSIC_TRACK_IDS, others, false), track.id).not.toContain(track.id);
    }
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
