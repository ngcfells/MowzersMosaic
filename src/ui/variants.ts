/**
 * The variants of every animation. Each time an animation plays, one of its variants is
 * picked at random, never the one that animation played last, so two new puzzles (or two
 * wins) in a row do not look the same. The first variant of each list is the original.
 */
import type { SeasonWin } from '../seasons';
import type { PlayedShuffle, RandomWinEffect } from './settings';

export const SHUFFLE_VARIANTS = {
  paws: ['pair', 'ambush', 'big-paw', 'three-paws', 'sneak'],
  gust: ['leaves', 'blossom', 'whirlwind', 'changing-wind', 'pounce'],
  fish: ['staggered', 'school', 'parade', 'both-ways', 'chase'],
  robot: ['stack', 'line', 'toss'],
  crab: ['grumpy', 'pearl', 'pair', 'hungry'],
  ufo: ['calm', 'tanks', 'fight', 'landing', 'fleet', 'cows', 'goats', 'horses', 'people', 'farm', 'kitty'],
  mechs: ['duel', 'lasers', 'missiles', 'drop-in'],
  checkers: ['classic', 'trades', 'dark-first'],
  chess: ['queens-gambit', 'castling', 'sicilian', 'scholars-mate', 'fools-mate'],
  hippos: ['four', 'two', 'marbles', 'giant', 'kitties'],
  /** Cats at a board game. */
  parlor: ['tails-and-ladders', 'nine-lives', 'sunny-spots', 'pop-and-hop', 'four-in-a-row', 'tumble-tower', 'dominoes'],
  hotair: ['lift-off', 'race', 'sandbags'],
  biplanes: ['barnstorm', 'dogfight', 'banner'],
  helicopters: ['airlift', 'downwash'],
  battle: ['helicopters-and-tanks', 'biplanes-and-mechs', 'tanks-and-mechs', 'everyone'],
  /** Cat knights: the first three on capybaras, the next three on robot vacuums, and one that salutes a crowd. */
  joust: ['two-passes', 'unseated', 'tourney', 'vacuum-passes', 'vacuum-unseated', 'vacuum-tourney', 'salute', 'vacuum-salute'],
  roomba: ['solo', 'pair', 'swap'],
  perch: ['one', 'two', 'kitten'],
  reef: ['crab', 'pearl', 'snail', 'crabs', 'crab-snail', 'pearl-snail', 'all-three'],
  sleigh: ['there-and-back', 'crossing', 'blizzard', 'reef-sleigh'],
  /** Last, so the animation tour's earlier numbers stay put. */
  toys: ['mouse', 'laser', 'ball'],
  /** Kwanzaa. */
  drums: ['pair', 'circle'],
  /** Winter itself. */
  snowballs: ['two-forts', 'three-forts'],
  /** Hanukkah. */
  dreidels: ['three-tops', 'kittens'],
  /** Yule. */
  yulelog: ['there-and-back', 'two-logs'],
  /** Ramadan and Eid. */
  lanterns: ['rising', 'strings'],
  /** Valentine’s Day. */
  cupid: ['one-cupid', 'two-cupids'],
  /** Presidents’ Day. */
  crossing: ['long-boat', 'two-boats'],
  /** St. Patrick’s Day. */
  gold: ['one-pot', 'two-pots'],
  /** Easter. */
  eggs: ['bunny-hop', 'egg-roll'],
  /** Chinese New Year. */
  lions: ['lion-dance', 'firecrackers'],
  /** Summer. */
  beach: ['tide', 'beach-ball'],
  /** Pride. */
  'pride-march': ['march', 'giant-flag'],
  /** Juneteenth. */
  'second-line': ['brass-band', 'stars'],
  /** Midsummer. */
  maypole: ['maypole', 'fireflies'],
  /** Independence Day. */
  rockets: ['skyrockets', 'parade', 'kitten-wagon'],
  /** International Cat Day. */
  boxes: ['boxes', 'zoomies'],
  /** Fall. */
  'leaf-pile': ['leaf-pile', 'geese'],
  /** Halloween. */
  'trick-or-treat': ['trick-or-treat', 'broomsticks'],
  /** Día de los Muertos. */
  marigolds: ['marigolds', 'monarchs'],
  /** Diwali. */
  rangoli: ['rangoli', 'lamps'],
  /** Thanksgiving. */
  clearing: ['clearing', 'turkey-trot'],
  /** Mardi Gras. */
  floats: ['float', 'beads'],
  /** Nowruz. */
  leaping: ['over-the-fire', 'goldfish'],
  /** Holi. */
  powder: ['powder', 'squirters'],
  /** Songkran. */
  'water-fight': ['buckets', 'elephant'],
  /** May the Fourth: some of it on land, some under the sea. */
  'space-saga': ['laser-duel', 'paw-power', 'dark-lightning', 'star-chase', 'butler-sweep', 'cat-tree-walker', 'eel-duel', 'manta-squadron'],
  /** Cinco de Mayo. */
  pinata: ['pinata', 'dancers'],
  /** Dragon Boat Festival. */
  'dragon-boats': ['race', 'drums'],
  /** Tanabata. */
  wishes: ['paper-wishes', 'shooting-stars'],
  /** Obon. */
  'river-lanterns': ['floating-lanterns', 'bon-dancers'],
  /** Mid-Autumn Festival. */
  'moon-rabbits': ['rabbits', 'rolling-moon'],
  /** Loy Krathong. */
  krathongs: ['floating-baskets', 'sky-lanterns'],
  /** Lantern Festival. */
  riddles: ['sky-lanterns', 'riddle-lanterns'],
  /** Saint Lucia’s Day. */
  'lucia-lights': ['procession', 'star-wands'],
  /** Hanami. */
  'blossom-wind': ['petal-wind', 'rolling-dango'],
  /** Setsubun. */
  beans: ['bean-throw', 'ogre-run'],
  /** New Year’s. */
  party: ['poppers', 'party-line'],
  /** Día de los Tres Reyes. */
  'star-road': ['camels', 'guiding-stars'],
  /** Boxing Day. */
  crackers: ['crackers', 'sled-run'],
  /** Rosh Hashanah. */
  'sweet-year': ['apples', 'honeybees'],
  /** Eid al-Adha. */
  sharing: ['baskets', 'star-tiles'],
  /** Navratri. */
  garba: ['dandiya', 'lamp-pots'],
  /** Chuseok. */
  songpyeon: ['rice-cakes', 'hanbok'],
  /** April Fools. */
  pranks: ['paper-fish', 'jack-in-the-box'],
  /** Passover. */
  parting: ['sea', 'to-the-table'],
  /** Earth Day. */
  growing: ['seedlings', 'bicycles'],
  /** Vesak. */
  'vesak-lights': ['lotus-lamps', 'lantern-walk'],
  /** Mother’s Day. */
  bouquets: ['bouquets', 'kittens-in-tow'],
  /** Father’s Day. */
  'paper-planes': ['paper-planes', 'piggyback'],
  /** Labor Day. */
  'at-work': ['crew', 'hammers'],
  /** Memorial Day. */
  remembrance: ['poppies', 'doves'],
  /** Veterans Day. */
  'yellow-ribbon': ['ribbons', 'jeep'],
  /** First Responders Day. */
  'to-the-rescue': ['fire-engine', 'ambulance'],
  /** Galungan. */
  penjors: ['springing-up', 'offerings'],
  /** Friday the 13th. */
  luck: ['black-cats', 'horseshoes'],
  /** Festivus. */
  'long-pole': ['mind-the-pole', 'warm-up'],
  /** Birthday. */
  presents: ['pop-open', 'cake-parade'],
} as const satisfies Record<Exclude<PlayedShuffle, 'none'>, readonly string[]>;

export const WIN_VARIANTS = {
  confetti: ['rain', 'cannons', 'streamers'],
  /** Shooting stars (the first three) and soft sparkles (the last three) are one effect. */
  stars: ['shower', 'crossing', 'comet', 'twinkle', 'halo', 'sweep'],
  fireworks: ['rings', 'willow', 'hearts', 'finale'],
  /** The paw print was added after the review of the animations began: the tour lists it last. */
  stamp: ['solved', 'bravo', 'double', 'paw-print'],
  reveal: ['develop', 'tile-by-tile', 'snapshot'],
  balloons: ['bunch', 'hearts', 'big-and-small', 'hot-air'],
  saucers: ['waltz', 'formation', 'cow-toss'],
  airshow: ['loops', 'heart', 'banner'],
  /** Bubbles, fish and beams of light from the surface do the sparkling. */
  reef: ['crab', 'pearl', 'snail', 'crabs', 'crab-snail', 'pearl-snail', 'all-three'],
  holiday: ['there-and-back', 'ornaments', 'lights', 'reef-tree', 'reef-carols', 'fleas-navipaws'],
  /** Kwanzaa. */
  kwanzaa: ['seven-candles', 'drum-circle', 'under-the-sea'],
  /** Winter itself. */
  winter: ['northern-lights', 'skating', 'under-the-sea'],
  /** Hanukkah. */
  hanukkah: ['menorah', 'gimel', 'under-the-sea'],
  /** Yule. */
  yule: ['sun-returns', 'sea-log'],
  /** Ramadan and Eid. */
  ramadan: ['new-moon', 'eid', 'under-the-sea'],
  /** Valentine’s Day. */
  valentine: ['roses', 'sweethearts', 'under-the-sea'],
  /** Presidents’ Day. */
  presidents: ['fife-and-drum', 'monument', 'under-the-sea'],
  /** St. Patrick’s Day. */
  patrick: ['rainbow', 'jig', 'under-the-sea'],
  /** Easter. */
  easter: ['hatching', 'parade', 'under-the-sea'],
  /** Chinese New Year. */
  'chinese-new-year': ['festival', 'red-envelope', 'under-the-sea'],
  /** Summer. */
  summer: ['sunset', 'under-the-sea'],
  /** Pride. */
  pride: ['parade', 'couples', 'under-the-sea'],
  /** Juneteenth. */
  juneteenth: ['horizon', 'market', 'park-party', 'under-the-sea'],
  /** Midsummer. */
  midsummer: ['midnight-sun', 'bonfire', 'cookout', 'under-the-sea'],
  /** Independence Day. */
  independence: ['liberty', 'porch', 'under-the-sea'],
  /** International Cat Day. */
  'cat-day': ['tower', 'portrait', 'under-the-sea'],
  /** Fall. */
  fall: ['harvest-moon', 'hedgehogs', 'under-the-sea'],
  /** Halloween. */
  halloween: ['haunted-house', 'costume-parade', 'under-the-sea'],
  /** Día de los Muertos. */
  muertos: ['ofrenda', 'way-home', 'under-the-sea'],
  /** Diwali. */
  diwali: ['lamps', 'rooftops', 'under-the-sea'],
  /** Thanksgiving. */
  thanksgiving: ['table', 'balloon-parade', 'under-the-sea'],
  /** Mardi Gras. */
  'mardi-gras': ['balcony', 'king-cake', 'under-the-sea'],
  /** Nowruz. */
  nowruz: ['haft-sin', 'garden', 'under-the-sea'],
  /** Holi. */
  holi: ['throng', 'powder-rainbow', 'under-the-sea'],
  /** Songkran. */
  songkran: ['water-arches', 'sand-towers', 'under-the-sea'],
  /** May the Fourth. */
  fourth: ['yarn-moon', 'tavern', 'two-suns', 'throne-room', 'medals', 'under-the-sea', 'urchin-moon'],
  /** Cinco de Mayo. */
  cinco: ['puebla', 'mariachi', 'under-the-sea'],
  /** Dragon Boat Festival. */
  'dragon-boat': ['finish', 'rice-parcels', 'under-the-sea'],
  /** Tanabata. */
  tanabata: ['two-stars', 'bamboo', 'under-the-sea'],
  /** Obon. */
  obon: ['river', 'bon-dance', 'under-the-sea'],
  /** Mid-Autumn Festival. */
  'mid-autumn': ['lantern-walk', 'mooncakes', 'under-the-sea'],
  /** Loy Krathong. */
  'loy-krathong': ['river-of-lights', 'lantern-sky', 'under-the-sea'],
  /** Lantern Festival. */
  'lantern-festival': ['lantern-sky', 'rice-balls', 'under-the-sea'],
  /** Saint Lucia’s Day. */
  lucia: ['crown', 'saffron-buns', 'under-the-sea'],
  /** Hanami. */
  hanami: ['picnic', 'night-blossom', 'under-the-sea'],
  /** Setsubun. */
  setsubun: ['ogres-out', 'lucky-rolls', 'under-the-sea'],
  /** New Year’s. */
  'new-year': ['ball-drop', 'twelve-o-clock', 'under-the-sea'],
  /** Día de los Tres Reyes and Boxing Day. */
  'tres-reyes': ['kings-road', 'shoes', 'under-the-sea'],
  'boxing-day': ['box-fort', 'leftovers', 'under-the-sea'],
  /** Rosh Hashanah, Eid al-Adha, Navratri and Chuseok. */
  'rosh-hashanah': ['shofar', 'by-the-water', 'under-the-sea'],
  'eid-al-adha': ['shared-table', 'white-tents', 'under-the-sea'],
  navratri: ['dandiya-night', 'doll-steps', 'under-the-sea'],
  chuseok: ['circle-dance', 'harvest-table', 'under-the-sea'],
  /** April Fools, Passover, Earth Day and Vesak. */
  april: ['present', 'topsy-turvy', 'under-the-sea'],
  passover: ['seder', 'open-door', 'under-the-sea'],
  'earth-day': ['planting', 'turning', 'under-the-sea'],
  vesak: ['lantern-street', 'stupa', 'under-the-sea'],
  /** Mother’s Day, Father’s Day and Labor Day. */
  mothers: ['breakfast', 'garden', 'under-the-sea'],
  fathers: ['dock', 'camp', 'under-the-sea'],
  labor: ['trades', 'day-off', 'under-the-sea'],
  /** Memorial Day, Veterans Day and First Responders Day. */
  memorial: ['noon', 'dusk', 'under-the-sea'],
  veterans: ['welcome-home', 'sunrise', 'under-the-sea'],
  responders: ['kitten-rescue', 'station', 'under-the-sea'],
  /** The holidays of no season. */
  galungan: ['penjor-road', 'temple-gate', 'under-the-sea'],
  'friday-13': ['thirteen-cats', 'under-the-ladder', 'under-the-sea'],
  festivus: ['feat-of-strength', 'under-the-sea'],
  birthday: ['make-a-wish', 'surprise', 'under-the-sea'],
} as const satisfies Record<RandomWinEffect | 'reveal' | SeasonWin, readonly string[]>;

export type ShuffleVariant<K extends keyof typeof SHUFFLE_VARIANTS> =
  (typeof SHUFFLE_VARIANTS)[K][number];
export type WinVariant<K extends keyof typeof WIN_VARIANTS> = (typeof WIN_VARIANTS)[K][number];

/** An even pick from the list, leaving out `previous` when there is anything else. */
export function pickVariant<T extends string>(
  variants: readonly T[],
  previous?: string,
  random: () => number = Math.random,
): T {
  const fresh = variants.filter((variant) => variant !== previous);
  const pool = fresh.length > 0 ? fresh : variants;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))] as T;
}

/**
 * The leaf gust is no everyday animation (owner, 2027-01-02): its leaves take turns with Fall's own animation, and its petals
 * with Hanami's, the cherry blossom of Spring.
 */
export const WINDS: Partial<Record<string, readonly ShuffleVariant<'gust'>[]>> = {
  'leaf-pile': ['leaves', 'whirlwind', 'changing-wind', 'pounce'],
  'blossom-wind': ['blossom'],
};

/** Picks variants and remembers the last one of each animation. */
export class VariantPicker {
  private readonly last = new Map<string, string>();
  private forced: string | null = null;

  /** Animation tour: the next pick is this one. */
  force(variant: string): void {
    this.forced = variant;
  }

  shuffle<K extends keyof typeof SHUFFLE_VARIANTS>(kind: K): ShuffleVariant<K> {
    return this.pick(`shuffle:${kind}`, SHUFFLE_VARIANTS[kind] as readonly ShuffleVariant<K>[]);
  }

  /** `kind`, or 'gust' when it is the turn of a wind that plays with it. The next pick is then of the one that has the turn. */
  withWind<K extends keyof typeof SHUFFLE_VARIANTS>(kind: K): K | 'gust' {
    const winds = WINDS[kind];
    if (!winds) return kind;
    const turn: string = this.pick(`wind:${kind}`, [...SHUFFLE_VARIANTS[kind], ...winds]);
    this.force(turn);
    return winds.some((wind) => wind === turn) ? 'gust' : kind;
  }

  win<K extends keyof typeof WIN_VARIANTS>(kind: K): WinVariant<K> {
    return this.pick(`win:${kind}`, WIN_VARIANTS[kind] as readonly WinVariant<K>[]);
  }

  private pick<T extends string>(key: string, variants: readonly T[]): T {
    const forced = variants.find((variant) => variant === this.forced);
    this.forced = null;
    const variant = forced ?? pickVariant(variants, this.last.get(key));
    this.last.set(key, variant);
    return variant;
  }
}
