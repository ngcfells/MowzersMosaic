import {
  accessibleSoftColor,
  bestTextColor,
  contrastRatio,
  ensureContrast,
  hexToHsl,
  hexToRgb,
  mixHex,
  normalizeHex,
  relativeLuminance,
} from './contrast';

export interface Theme {
  page: string;
  board: string;
  filled: string;
  clear: string;
  grid: string;
  accent: string;
  numberMode: 'auto' | 'custom';
  numberColor: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  theme: Theme;
}

/** In the order in which they are offered (owner, 2026-12-29). The first is what a new player starts with. */
export const THEME_PRESETS: ThemePreset[] = [
  // Four cat coats, all on a light page. The unmarked squares are the coat's middle colour, the filled
  // squares its darkest and the clear squares its lightest; the accent is the one bright thing about the cat.
  {
    // A brown tabby: sandy fur, golden-brown bands, near-black stripes, a cream chin, green eyes.
    id: 'tabby',
    name: 'Tabby',
    theme: {
      page: '#efe2c6',
      board: '#8a6f44',
      filled: '#2a1b0e',
      clear: '#fbf3df',
      grid: '#efe2c6',
      accent: '#4d6420',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    // Black coat, white shirt front, grey where they meet, and a red bow tie.
    id: 'tuxedo',
    name: 'Tuxedo',
    theme: {
      page: '#f3f3f0',
      board: '#6f7377',
      filled: '#0d0d10',
      clear: '#ffffff',
      grid: '#f3f3f0',
      accent: '#a81e2d',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    // White with orange and black patches; the accent is the darker ginger of the patches' edges.
    id: 'calico',
    name: 'Calico',
    theme: {
      page: '#fbf5ea',
      board: '#c06a20',
      filled: '#1c1410',
      clear: '#fffaf2',
      grid: '#fbf5ea',
      accent: '#8f4310',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    // A seal point: ivory body, fawn shading, seal-brown mask, ears and paws, and blue eyes.
    id: 'siamese',
    name: 'Siamese',
    theme: {
      page: '#f3efe6',
      board: '#84776d',
      filled: '#3a2620',
      clear: '#fdfaf3',
      grid: '#f3efe6',
      accent: '#1c66a6',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  // Blue is the most common accent in recent surveys of popular websites.
  // Green and teal are common in calm, health and learning apps. These
  // palettes take those cues without copying a brand.
  {
    // The owner's own palette, as picked in Make your mosaic.
    id: 'green-t',
    name: 'Green T',
    theme: {
      page: '#d4ebbc',
      board: '#638249',
      filled: '#141f00',
      clear: '#fcfcff',
      grid: '#ffffff',
      accent: '#3b4a18',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    id: 'garden',
    name: 'Garden',
    theme: {
      page: '#eef3e8',
      board: '#7c8c6a',
      filled: '#16281e',
      clear: '#fbfdf8',
      grid: '#eef3e8',
      accent: '#a9512b',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    id: 'meadow',
    name: 'Meadow',
    theme: {
      // Flax for the page and grid (a lighter flax for clear squares), apple green deepened toward dark
      // moss for the unmarked squares (the plain apple green is too light against flax: 2.1 to 1, 3 needed),
      // bistre for the filled squares and golden brown for the accent. Text colour is picked by contrast.
      page: '#ede383',
      board: '#6b831f',
      filled: '#351903',
      clear: '#f9f5cf',
      grid: '#ede383',
      accent: '#925e06',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    id: 'pine',
    name: 'Pine',
    theme: {
      page: '#0f1d16',
      board: '#5b7565',
      filled: '#d8f3dc',
      clear: '#07120c',
      grid: '#0f1d16',
      accent: '#f0b64e',
      numberMode: 'auto',
      numberColor: '#000000',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    theme: {
      page: '#eaf3f4',
      board: '#4f6b72',
      filled: '#001a20',
      clear: '#f5fcfd',
      grid: '#eaf3f4',
      accent: '#0f5e70',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    id: 'tide',
    name: 'Tide',
    theme: {
      page: '#edf4f0',
      board: '#6a867e',
      filled: '#0b3323',
      clear: '#d9edf4',
      grid: '#edf4f0',
      accent: '#b25832',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    id: 'reef',
    name: 'Reef',
    theme: {
      page: '#eef5f3',
      board: '#6b8584',
      filled: '#0d3550',
      clear: '#e3f2df',
      grid: '#eef5f3',
      accent: '#a4512c',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    theme: {
      page: '#eef3f8',
      board: '#648096',
      filled: '#16324f',
      clear: '#f7fbff',
      grid: '#eef3f8',
      accent: '#256f8f',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    id: 'fjord',
    name: 'Fjord',
    theme: {
      page: '#101c26',
      board: '#648096',
      filled: '#d6ecf5',
      clear: '#08121a',
      grid: '#101c26',
      accent: '#7fd3e8',
      numberMode: 'auto',
      numberColor: '#000000',
    },
  },
  {
    id: 'paper',
    name: 'Paper',
    theme: {
      page: '#f4efe4',
      board: '#7a6a55',
      filled: '#171512',
      clear: '#fff9ec',
      grid: '#f4efe4',
      accent: '#a84b2a',
      numberMode: 'auto',
      numberColor: '#ffffff',
    },
  },
  {
    id: 'night',
    name: 'Night',
    theme: {
      page: '#0b1220',
      board: '#52627a',
      filled: '#f5f7fa',
      clear: '#020617',
      grid: '#0b1220',
      accent: '#f2c14e',
      numberMode: 'auto',
      numberColor: '#000000',
    },
  },
  {
    id: 'contrast',
    name: 'High Contrast',
    theme: {
      page: '#000000',
      board: '#5a5a5a',
      filled: '#ffffff',
      clear: '#000000',
      grid: '#000000',
      accent: '#ffd400',
      numberMode: 'auto',
      numberColor: '#000000',
    },
  },
];

export const DEFAULT_THEME: Theme = THEME_PRESETS[0]?.theme ?? {
  page: '#efe2c6',
  board: '#8a6f44',
  filled: '#2a1b0e',
  clear: '#fbf3df',
  grid: '#efe2c6',
  accent: '#4d6420',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

export const HIGH_CONTRAST_THEME: Theme =
  THEME_PRESETS.find((preset) => preset.id === 'contrast')?.theme ?? DEFAULT_THEME;

/** Christmas: deep pine green, cranberry and cream. */
export const CHRISTMAS_THEME: Theme = {
  page: '#f7f1e3',
  board: '#5f7a57',
  filled: '#521017',
  clear: '#fffdf5',
  grid: '#f7f1e3',
  accent: '#8a2b1f',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Winter: ice blue, navy and snow. */
export const WINTER_THEME: Theme = {
  page: '#e9f1f8',
  board: '#44709a',
  filled: '#10233d',
  clear: '#fbfdff',
  grid: '#e9f1f8',
  accent: '#1f5f95',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Hanukkah: deep blue and white, in a gold frame. */
export const HANUKKAH_THEME: Theme = {
  page: '#eef2fc',
  board: '#a37a1c',
  filled: '#152a75',
  clear: '#ffffff',
  grid: '#eef2fc',
  accent: '#2447a8',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Yule: forest green and bark, on candle-lit cream. */
export const YULE_THEME: Theme = {
  page: '#f3ead2',
  board: '#a0703f',
  filled: '#163524',
  clear: '#fffaf0',
  grid: '#f3ead2',
  accent: '#2a6239',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Ramadan and Eid: night blue and green, with old gold. */
export const RAMADAN_THEME: Theme = {
  page: '#e6f1ec',
  board: '#2f7d68',
  filled: '#14224f',
  clear: '#fffdf2',
  grid: '#e6f1ec',
  accent: '#7d5a00',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Valentine’s Day: rose, blush and wine. */
export const VALENTINE_THEME: Theme = {
  page: '#fcebee',
  board: '#b8536d',
  filled: '#430c20',
  clear: '#fffafa',
  grid: '#fcebee',
  accent: '#9c1f45',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Presidents’ Day: navy, brick red and cream. */
export const PRESIDENTS_THEME: Theme = {
  page: '#f1eee6',
  board: '#b4523f',
  filled: '#14213f',
  clear: '#fffdf6',
  grid: '#f1eee6',
  accent: '#26437f',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** St. Patrick’s Day: shamrock green and cream, with gold. */
export const PATRICK_THEME: Theme = {
  page: '#eef4e1',
  board: '#4a8a57',
  filled: '#0c2816',
  clear: '#fffdf0',
  grid: '#eef4e1',
  accent: '#7a5a00',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Easter: pastel yellow and lilac. */
export const EASTER_THEME: Theme = {
  page: '#fdf6d6',
  board: '#8672b8',
  filled: '#2c1c52',
  clear: '#fffef8',
  grid: '#fdf6d6',
  accent: '#5a3e9c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Chinese New Year: red and gold, with deep plum. */
export const CHINESE_NEW_YEAR_THEME: Theme = {
  page: '#fdf0e2',
  board: '#c0392f',
  filled: '#2e0a22',
  clear: '#fffaf2',
  grid: '#fdf0e2',
  accent: '#a3141c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Summer: sea blue, sand and coral. */
export const SUMMER_THEME: Theme = {
  page: '#fbf1dc',
  board: '#2c86a3',
  filled: '#0b2c3f',
  clear: '#fffdf6',
  grid: '#fbf1dc',
  accent: '#a8402c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Pride: violet and pink on a light page. */
export const PRIDE_THEME: Theme = {
  page: '#f8effc',
  board: '#8a55b8',
  filled: '#2c1248',
  clear: '#fffaff',
  grid: '#f8effc',
  accent: '#a81b6c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Juneteenth: red, deep blue and white. */
export const JUNETEENTH_THEME: Theme = {
  page: '#f3f1f4',
  board: '#cb444c',
  filled: '#141f4a',
  clear: '#ffffff',
  grid: '#f3f1f4',
  accent: '#24408f',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Midsummer: meadow green, daisy white and sun yellow. */
export const MIDSUMMER_THEME: Theme = {
  page: '#fbf7da',
  board: '#5d8f3c',
  filled: '#17301a',
  clear: '#fffef6',
  grid: '#fbf7da',
  accent: '#7c5600',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Independence Day: navy, red and white. */
export const INDEPENDENCE_THEME: Theme = {
  page: '#eef1f8',
  board: '#4c70c0',
  filled: '#0c1530',
  clear: '#ffffff',
  grid: '#eef1f8',
  accent: '#b0222c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** International Cat Day: cream, ginger and charcoal. */
export const CAT_DAY_THEME: Theme = {
  page: '#fdf1e0',
  board: '#c26a24',
  filled: '#262120',
  clear: '#fffaf2',
  grid: '#fdf1e0',
  accent: '#8f4310',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Fall: rust, gold and brown. */
export const FALL_THEME: Theme = {
  page: '#fbf0dc',
  board: '#b8662c',
  filled: '#2c1a10',
  clear: '#fffaf0',
  grid: '#fbf0dc',
  accent: '#8a3a12',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Halloween: orange and night purple. */
export const HALLOWEEN_THEME: Theme = {
  page: '#fbeedd',
  board: '#cc6d22',
  filled: '#23123a',
  clear: '#fffaf2',
  grid: '#fbeedd',
  accent: '#5b2d8c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Día de los Muertos: marigold, magenta and turquoise. */
export const MUERTOS_THEME: Theme = {
  page: '#fdf2dc',
  board: '#c8508a',
  filled: '#2a1038',
  clear: '#fffbf2',
  grid: '#fdf2dc',
  accent: '#0f6672',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Diwali: deep violet, gold and pink. */
export const DIWALI_THEME: Theme = {
  page: '#f8eef8',
  board: '#9a62b8',
  filled: '#250f3c',
  clear: '#fffcff',
  grid: '#f8eef8',
  accent: '#a01f66',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Thanksgiving: cranberry, squash and cream. */
export const THANKSGIVING_THEME: Theme = {
  page: '#fcf1df',
  board: '#b85a48',
  filled: '#2e120e',
  clear: '#fffaf0',
  grid: '#fcf1df',
  accent: '#8a2a1c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Mardi Gras: purple, green and gold. */
export const MARDI_GRAS_THEME: Theme = {
  page: '#fbf3dc',
  board: '#8a55b0',
  filled: '#22103a',
  clear: '#fffcf0',
  grid: '#fbf3dc',
  accent: '#17693a',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Nowruz: turquoise, spring green and rose. */
export const NOWRUZ_THEME: Theme = {
  page: '#eaf6ee',
  board: '#2f8288',
  filled: '#0c2830',
  clear: '#fbfffa',
  grid: '#eaf6ee',
  accent: '#a82a52',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Holi: magenta, yellow and blue. */
export const HOLI_THEME: Theme = {
  page: '#fff6dd',
  board: '#cc4a92',
  filled: '#1f1440',
  clear: '#fffdf5',
  grid: '#fff6dd',
  accent: '#1a5fa8',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Songkran: water blue, jasmine white and marigold. */
export const SONGKRAN_THEME: Theme = {
  page: '#eef8fb',
  board: '#2a80ac',
  filled: '#0b2438',
  clear: '#fdffff',
  grid: '#eef8fb',
  accent: '#a34a0c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** May the Fourth: laser blue and warm yellow on a dark page of stars. */
export const FOURTH_THEME: Theme = {
  page: '#0b1026',
  board: '#4a6f9e',
  filled: '#ffe9a6',
  clear: '#050817',
  grid: '#0b1026',
  accent: '#7fc8ff',
  numberMode: 'auto',
  numberColor: '#000000',
};

/** Cinco de Mayo: green, white and red with bright pink. */
export const CINCO_THEME: Theme = {
  page: '#fdf5e8',
  board: '#3a8252',
  filled: '#10261a',
  clear: '#fffdf8',
  grid: '#fdf5e8',
  accent: '#b01e3c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Dragon Boat Festival: jade, red and river blue. */
export const DRAGON_BOAT_THEME: Theme = {
  page: '#eef7ee',
  board: '#2f8268',
  filled: '#0c2820',
  clear: '#fbfffb',
  grid: '#eef7ee',
  accent: '#b0261f',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Tanabata: night blue, silver and pink. */
export const TANABATA_THEME: Theme = {
  page: '#eef0fb',
  board: '#5a64b0',
  filled: '#121640',
  clear: '#fcfdff',
  grid: '#eef0fb',
  accent: '#a82a66',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Obon: indigo, paper white and lantern orange. */
export const OBON_THEME: Theme = {
  page: '#f8f1e4',
  board: '#6277b2',
  filled: '#141c3a',
  clear: '#fffdf6',
  grid: '#f8f1e4',
  accent: '#a8440c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Mid-Autumn Festival: moon gold, night blue and jade. */
export const MID_AUTUMN_THEME: Theme = {
  page: '#fbf3dc',
  board: '#a8741c',
  filled: '#14224a',
  clear: '#fffcf0',
  grid: '#fbf3dc',
  accent: '#24468a',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Loy Krathong: lotus pink, leaf green and night. */
export const LOY_KRATHONG_THEME: Theme = {
  page: '#fbeef4',
  board: '#b8588a',
  filled: '#1a1440',
  clear: '#fffbfd',
  grid: '#fbeef4',
  accent: '#2a6b34',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Saint Lucia’s Day: white, candle gold and dark blue. */
export const LUCIA_THEME: Theme = {
  page: '#f4f3ee',
  board: '#5f7fb2',
  filled: '#10203e',
  clear: '#ffffff',
  grid: '#f4f3ee',
  accent: '#a01a22',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Lantern Festival: night blue, lantern red and gold. */
export const LANTERN_FESTIVAL_THEME: Theme = {
  page: '#fdf1e0',
  board: '#c2503c',
  filled: '#1c1240',
  clear: '#fffaf2',
  grid: '#fdf1e0',
  accent: '#3a2f86',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Hanami: cherry pink, leaf green and sky. */
export const HANAMI_THEME: Theme = {
  page: '#fdf1f5',
  board: '#c76790',
  filled: '#2a1230',
  clear: '#fffcfd',
  grid: '#fdf1f5',
  accent: '#2c6e46',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Rosh Hashanah: honey and red apples. */
export const ROSH_HASHANAH_THEME: Theme = {
  page: '#fdf3dc',
  board: '#b5702c',
  filled: '#36100f',
  clear: '#fffdf6',
  grid: '#fdf3dc',
  accent: '#a01c2c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Eid al-Adha: the blue-green and gold of a tiled court. */
export const EID_AL_ADHA_THEME: Theme = {
  page: '#f1f6ec',
  board: '#3a8688',
  filled: '#0c2630',
  clear: '#fdfffb',
  grid: '#f1f6ec',
  accent: '#80520a',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Navratri: bright skirts and lamplight. */
export const NAVRATRI_THEME: Theme = {
  page: '#fff2e2',
  board: '#c4468a',
  filled: '#2c0a2a',
  clear: '#fffdf8',
  grid: '#fff2e2',
  accent: '#9c4208',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Chuseok: celadon, and the red of a ribbon. */
export const CHUSEOK_THEME: Theme = {
  page: '#f6f3e6',
  board: '#5a9484',
  filled: '#14282a',
  clear: '#fffef8',
  grid: '#f6f3e6',
  accent: '#a82c3a',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Día de los Tres Reyes: a purple night and the gold of a crown. */
export const TRES_REYES_THEME: Theme = {
  page: '#f5effb',
  board: '#7560ac',
  filled: '#1a1033',
  clear: '#fffdf5',
  grid: '#f5effb',
  accent: '#7d5206',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Boxing Day: cardboard, and a green ribbon. */
export const BOXING_DAY_THEME: Theme = {
  page: '#f8f0e2',
  board: '#a5774a',
  filled: '#2c190d',
  clear: '#fffdf8',
  grid: '#f8f0e2',
  accent: '#1f6a48',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** April Fools: a jester’s colors. */
export const APRIL_THEME: Theme = {
  page: '#fff6dc',
  board: '#7a62c4',
  filled: '#22123f',
  clear: '#fffef6',
  grid: '#fff6dc',
  accent: '#b3304a',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Passover: the blue of the sea and the white of the table. */
export const PASSOVER_THEME: Theme = {
  page: '#eef3fa',
  board: '#4a78ae',
  filled: '#141d3a',
  clear: '#fffefa',
  grid: '#eef3fa',
  accent: '#7c1f3c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Earth Day: leaf, soil and sky. */
export const EARTH_DAY_THEME: Theme = {
  page: '#ecf6e8',
  board: '#4a8a52',
  filled: '#10291c',
  clear: '#fdfffa',
  grid: '#ecf6e8',
  accent: '#1f5f8c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Vesak: lantern gold and lotus under a full moon. */
export const VESAK_THEME: Theme = {
  page: '#fdf4e2',
  board: '#a8609a',
  filled: '#2c1238',
  clear: '#fffef8',
  grid: '#fdf4e2',
  accent: '#8a4a08',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Mother’s Day: peonies, lilac and new leaves. */
export const MOTHERS_THEME: Theme = {
  page: '#fdeff3',
  board: '#b0567f',
  filled: '#3b1230',
  clear: '#fffdfb',
  grid: '#fdeff3',
  accent: '#a02a62',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Father’s Day: lake water, pine and a warm fire. */
export const FATHERS_THEME: Theme = {
  page: '#eaf2f0',
  board: '#3f7f88',
  filled: '#10252f',
  clear: '#fdfffc',
  grid: '#eaf2f0',
  accent: '#a3440f',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Labor Day: hard-hat yellow, denim and brick. */
export const LABOR_THEME: Theme = {
  page: '#fbf3dc',
  board: '#4f74a8',
  filled: '#15213a',
  clear: '#fffef8',
  grid: '#fbf3dc',
  accent: '#9c3a1c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Memorial Day: poppies, grass and stone. */
export const MEMORIAL_THEME: Theme = {
  page: '#f1eee4',
  board: '#5f7a52',
  filled: '#3a1116',
  clear: '#fffdf6',
  grid: '#f1eee4',
  accent: '#a3202a',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Veterans Day: field green, navy and a yellow ribbon. */
export const VETERANS_THEME: Theme = {
  page: '#f5efd9',
  board: '#6e7a50',
  filled: '#1a2440',
  clear: '#fffdf2',
  grid: '#f5efd9',
  accent: '#6e4c04',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** First Responders Day: engine red, police blue and white. */
export const RESPONDERS_THEME: Theme = {
  page: '#eaf0f7',
  board: '#b8403a',
  filled: '#131c38',
  clear: '#ffffff',
  grid: '#eaf0f7',
  accent: '#1f4fa0',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Galungan: palm leaf, temple brick and the green of the rice fields. */
export const GALUNGAN_THEME: Theme = {
  page: '#f7f3d6',
  board: '#5f7f34',
  filled: '#4a1a12',
  clear: '#fffdf0',
  grid: '#f7f3d6',
  accent: '#8a3b1f',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Friday the 13th: a black cat, moonlight and clover. */
export const FRIDAY_13_THEME: Theme = {
  page: '#e4ecf0',
  board: '#54728a',
  filled: '#17141f',
  clear: '#fbfffb',
  grid: '#e4ecf0',
  accent: '#1f6a3a',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Festivus: bare metal, and a plain room in the evening. */
export const FESTIVUS_THEME: Theme = {
  page: '#e9eef0',
  board: '#5f7d88',
  filled: '#1d262c',
  clear: '#fcfefe',
  grid: '#e9eef0',
  accent: '#a5303b',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Birthday: icing, wrapping paper and a sky full of balloons. */
export const BIRTHDAY_THEME: Theme = {
  page: '#fdeef6',
  board: '#8a5fc0',
  filled: '#4a1242',
  clear: '#fffdf8',
  grid: '#fdeef6',
  accent: '#a3246c',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** New Year's: midnight blue, champagne and gold. */
export const NEW_YEAR_THEME: Theme = {
  page: '#f8f1df',
  board: '#666bb0',
  filled: '#14112a',
  clear: '#fffdf5',
  grid: '#f8f1df',
  accent: '#80570a',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Setsubun: ogre red, roasted bean and night blue. */
export const SETSUBUN_THEME: Theme = {
  page: '#fbf2e2',
  board: '#bc5a3c',
  filled: '#26120e',
  clear: '#fffaf2',
  grid: '#fbf2e2',
  accent: '#28487e',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

/** Kwanzaa: black, red and green, on cream with a little gold in it. */
export const KWANZAA_THEME: Theme = {
  page: '#faf0d9',
  board: '#3f7a4d',
  filled: '#1b1411',
  clear: '#fffaec',
  grid: '#faf0d9',
  accent: '#a81c2a',
  numberMode: 'auto',
  numberColor: '#ffffff',
};

export interface NumberColors {
  filled: string;
  clear: string;
  unknown: string;
}

const WARNING_TINT = '#a4161a';
const WARNING_TINT_AMOUNT = 0.16;

/** The red wash drawn over a square when its clue turns into a warning. */
export function warningBackground(background: string): string {
  return mixHex(background, WARNING_TINT, WARNING_TINT_AMOUNT);
}

function warningSeed(background: string): string {
  return relativeLuminance(background) < 0.35 ? '#ff8a80' : '#a4161a';
}

/** Warning number color, readable on the red-washed square. */
export function warningInk(background: string): string {
  return ensureContrast(warningSeed(background), [background], 4.5);
}

/** Warning cell border, distinct from both the square and its red wash. */
export function warningBorder(background: string): string {
  return ensureContrast(warningSeed(background), [background], 3);
}

/** A muted clue color that still keeps 4.5:1 on its square. */
export function mutedClueColor(foreground: string, background: string): string {
  let best = foreground;
  for (let amount = 0.1; amount <= 0.6; amount += 0.05) {
    const candidate = mixHex(foreground, background, amount);
    if (contrastRatio(candidate, background) >= 4.5) best = candidate;
  }
  return best;
}

export function clueMetColors(theme: Theme): NumberColors {
  const numbers = numberColors(theme);
  return {
    filled: mutedClueColor(numbers.filled, theme.filled),
    clear: mutedClueColor(numbers.clear, theme.clear),
    unknown: mutedClueColor(numbers.unknown, theme.board),
  };
}

export function clueWarningColors(theme: Theme): NumberColors & {
  borderFilled: string;
  borderClear: string;
  borderUnknown: string;
} {
  const filled = warningBackground(theme.filled);
  const clear = warningBackground(theme.clear);
  const unknown = warningBackground(theme.board);
  return {
    filled: warningInk(filled),
    clear: warningInk(clear),
    unknown: warningInk(unknown),
    borderFilled: warningBorder(filled),
    borderClear: warningBorder(clear),
    borderUnknown: warningBorder(unknown),
  };
}

export interface ThemeCheck {
  id: string;
  label: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
  pass: boolean;
  essential: boolean;
}

export function normalizeTheme(theme: Theme): Theme {
  const normalized: Theme = {
    page: normalizeHex(theme.page) ?? DEFAULT_THEME.page,
    board: normalizeHex(theme.board) ?? DEFAULT_THEME.board,
    filled: normalizeHex(theme.filled) ?? DEFAULT_THEME.filled,
    clear: normalizeHex(theme.clear) ?? DEFAULT_THEME.clear,
    grid: normalizeHex(theme.grid) ?? DEFAULT_THEME.grid,
    accent: normalizeHex(theme.accent) ?? DEFAULT_THEME.accent,
    numberMode: theme.numberMode === 'custom' ? 'custom' : 'auto',
    numberColor: normalizeHex(theme.numberColor) ?? DEFAULT_THEME.numberColor,
  };
  return normalized;
}

export function cloneTheme(theme: Theme): Theme {
  return { ...theme };
}

export function numberColors(theme: Theme): NumberColors {
  if (theme.numberMode === 'auto') {
    return {
      filled: bestTextColor(theme.filled),
      clear: bestTextColor(theme.clear),
      unknown: bestTextColor(theme.board),
    };
  }
  return {
    filled: theme.numberColor,
    clear: theme.numberColor,
    unknown: theme.numberColor,
  };
}

export function checkTheme(input: Theme): ThemeCheck[] {
  const theme = normalizeTheme(input);
  const numbers = numberColors(theme);
  const met = clueMetColors(theme);
  const warning = clueWarningColors(theme);
  const warningFilled = warningBackground(theme.filled);
  const warningClear = warningBackground(theme.clear);
  const warningUnknown = warningBackground(theme.board);
  const pageText = bestTextColor(theme.page);
  const buttonText = bestTextColor(theme.accent);

  const make = (
    id: string,
    label: string,
    foreground: string,
    background: string,
    required: number,
    essential = true,
  ): ThemeCheck => {
    const ratio = contrastRatio(foreground, background);
    return {
      id,
      label,
      foreground,
      background,
      ratio,
      required,
      pass: ratio >= required,
      essential,
    };
  };

  return [
    make('number-filled', 'Clue numbers on filled tiles', numbers.filled, theme.filled, 4.5),
    make('number-clear', 'Clue numbers on clear tiles', numbers.clear, theme.clear, 4.5),
    make('number-unknown', 'Clue numbers on unknown tiles', numbers.unknown, theme.board, 4.5),
    make('number-met-filled', 'Faded clue numbers on filled tiles', met.filled, theme.filled, 4.5),
    make('number-met-clear', 'Faded clue numbers on clear tiles', met.clear, theme.clear, 4.5),
    make('number-met-unknown', 'Faded clue numbers on unknown tiles', met.unknown, theme.board, 4.5),
    make('warning-filled', 'Warning clue numbers on filled tiles', warning.filled, warningFilled, 4.5),
    make('warning-clear', 'Warning clue numbers on clear tiles', warning.clear, warningClear, 4.5),
    make('warning-unknown', 'Warning clue numbers on unknown tiles', warning.unknown, warningUnknown, 4.5),
    make('warning-border-filled', 'Warning border on filled tiles', warning.borderFilled, warningFilled, 3),
    make('warning-border-clear', 'Warning border on clear tiles', warning.borderClear, warningClear, 3),
    make('warning-border-unknown', 'Warning border on unknown tiles', warning.borderUnknown, warningUnknown, 3),
    make('filled-board', 'Filled tiles vs unknown', theme.filled, theme.board, 3),
    make('clear-board', 'Clear tiles vs unknown', theme.clear, theme.board, 3),
    make('filled-clear', 'Filled vs clear tiles', theme.filled, theme.clear, 3),
    make('grid-board', 'Grid lines vs unknown tiles', theme.grid, theme.board, 3),
    make('accent-page', 'Accent controls vs page', theme.accent, theme.page, 3),
    make('page-text', 'Page text vs page', pageText, theme.page, 4.5),
    make('button-text', 'Button text vs accent', buttonText, theme.accent, 4.5),
  ];
}

export function themeIsAccessible(theme: Theme): boolean {
  return checkTheme(theme)
    .filter((check) => check.essential)
    .every((check) => check.pass);
}

export function themePresetId(theme: Theme): string {
  const normalized = normalizeTheme(theme);
  for (const preset of THEME_PRESETS) {
    const candidate = normalizeTheme(preset.theme);
    if (
      candidate.page === normalized.page &&
      candidate.board === normalized.board &&
      candidate.filled === normalized.filled &&
      candidate.clear === normalized.clear &&
      candidate.grid === normalized.grid &&
      candidate.accent === normalized.accent &&
      candidate.numberMode === normalized.numberMode &&
      candidate.numberColor === normalized.numberColor
    ) {
      return preset.id;
    }
  }
  return 'custom';
}

/** Inks for the win stamp, halfway between black and white: 4 to 1 or more on either. */
export const STAMP_INKS = ['#d92b45', '#b53aa8', '#8a55dd', '#3470dd', '#0e8396', '#1b8748'] as const;

/**
 * The ink for the win stamp: the one whose hue is furthest from the theme's own colours, so the
 * stamp never blends in. The board shows through the stamp, dark and light squares side by side,
 * so its rings and letters have a hair of white round them as well.
 */
export function stampInk(input: Theme): string {
  const theme = normalizeTheme(input);
  const hues = [theme.board, theme.accent, theme.page, theme.filled]
    .filter((color) => {
      // Greys, near blacks and near whites have no hue worth keeping away from.
      const { r, g, b } = hexToRgb(color);
      return Math.max(r, g, b) - Math.min(r, g, b) >= 24;
    })
    .map((color) => hexToHsl(color).h);
  const distance = (ink: string): number => {
    const { h } = hexToHsl(ink);
    return Math.min(180, ...hues.map((hue) => 180 - Math.abs(180 - Math.abs(h - hue))));
  };
  return STAMP_INKS.reduce((best, ink) => (distance(ink) > distance(best) ? ink : best));
}

export function themeVariables(input: Theme): Record<string, string> {
  const theme = normalizeTheme(input);
  const numbers = numberColors(theme);
  const met = clueMetColors(theme);
  const warning = clueWarningColors(theme);
  const ink = bestTextColor(theme.page);
  return {
    '--page': theme.page,
    '--board': theme.board,
    '--filled': theme.filled,
    '--clear': theme.clear,
    '--grid': theme.grid,
    '--accent': theme.accent,
    '--ink': ink,
    '--ink-soft': accessibleSoftColor(ink, theme.page, 4.5),
    '--button-ink': bestTextColor(theme.accent),
    '--stamp-ink': stampInk(theme),
    '--update-latest': ensureContrast('#157f3c', [theme.page], 4.5),
    '--update-download': ensureContrast('#b45309', [theme.page], 4.5),
    '--number-filled': numbers.filled,
    '--number-clear': numbers.clear,
    '--number-unknown': numbers.unknown,
    '--clue-met-filled': met.filled,
    '--clue-met-clear': met.clear,
    '--clue-met-unknown': met.unknown,
    '--clue-warning-filled': warning.filled,
    '--clue-warning-clear': warning.clear,
    '--clue-warning-unknown': warning.unknown,
    '--clue-warning-border-filled': warning.borderFilled,
    '--clue-warning-border-clear': warning.borderClear,
    '--clue-warning-border-unknown': warning.borderUnknown,
    '--focus': ink,
    '--focus-gap': theme.page,
    '--pattern': numbers.filled,
    '--line': mixHex(theme.page, ink, 0.18),
    '--line-strong': ensureContrast(mixHex(theme.page, ink, 0.42), [theme.page], 3),
    '--wash': mixHex(theme.page, ink, 0.045),
    '--tile-edge': ensureContrast(mixHex(theme.page, ink, 0.5), [theme.page], 3),
  };
}

export function applyTheme(input: Theme, root: HTMLElement = document.documentElement): void {
  const variables = themeVariables(input);
  for (const [name, value] of Object.entries(variables)) {
    root.style.setProperty(name, value);
  }
  const theme = normalizeTheme(input);
  root.style.colorScheme = relativeLuminance(theme.page) < 0.35 ? 'dark' : 'light';
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = theme.page;
}

/**
 * Adjust failing colors in place. Text colors are automatic, so the main work
 * is keeping the three square states and the grid apart. If a theme cannot be
 * repaired, the known High Contrast theme is the safe fallback.
 */
export function autoFixTheme(input: Theme): Theme {
  const theme = normalizeTheme(input);

  if (theme.numberMode === 'custom') {
    const numbers = numberColors(theme);
    const customPasses =
      contrastRatio(numbers.filled, theme.filled) >= 4.5 &&
      contrastRatio(numbers.clear, theme.clear) >= 4.5 &&
      contrastRatio(numbers.unknown, theme.board) >= 4.5;
    if (!customPasses) theme.numberMode = 'auto';
  }

  for (let pass = 0; pass < 3; pass += 1) {
    theme.filled = ensureContrast(theme.filled, [theme.board, theme.clear], 3);
    theme.clear = ensureContrast(theme.clear, [theme.board, theme.filled], 3);
    theme.grid = ensureContrast(theme.grid, [theme.board], 3);
    theme.accent = ensureContrast(theme.accent, [theme.page], 3);
  }

  if (themeIsAccessible(theme)) return theme;

  // If the page itself is a mid-tone, the text color may be the problem.
  const pageText = bestTextColor(theme.page);
  if (contrastRatio(pageText, theme.page) < 4.5) {
    theme.page = '#ffffff';
  }

  if (themeIsAccessible(theme)) return theme;

  return {
    ...HIGH_CONTRAST_THEME,
    numberMode: 'auto',
  };
}
