/** Festivus under the sea: the feat of strength (docs/superpowers/specs/2026-12-27-sea-stories-design.md). */
import { lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { artSize, seaGrowth, type SeaArt } from '../../ui/sea-art';
import { animate } from '../../ui/scenes';
import type { Random } from '../../ui/season-kit';
import { playSeaStory, type Actor } from '../../ui/sea-story';
import { IN, OUT } from '../../ui/track';
import { FESTIVUS_GREETING } from './festivus';

const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));

/**
 * Each crab against the shrimp was painted as three moments with both on one rock (owner, 2026-12-31: "paint the pairs"), and cut into crab
 * and shrimp. The pictures follow each other as on film, so an arm is always as it was painted. Places are in the pixels of those paintings,
 * from the left end and the upper edge of the rock's top: a picture's upper left corner, and `touch`, where the two hold each other.
 * `walks` is the animal before it has its arm on the rock, in the very same place. `sulks` is the size of its picture afterward beside the others.
 */
type Spot = readonly [x: number, y: number];
const MOMENTS = ['hold', 'lean', 'slam'] as const;
const BOUTS = {
  pearl: {
    walks: { src: 'sprites/pearl-crab.webp', box: [-394, -303, 489.5, 536.8], looks: -1 }, sulks: 0.816,
    hold: { crab: [-396, -304], shrimp: [222, -146], touch: [238, -125] }, lean: { crab: [-395, -303], shrimp: [287, -146], touch: [305, -60] }, slam: { crab: [-396, -303], shrimp: [312, -144], touch: [330, 24] },
  },
  hermit: {
    walks: { src: 'sprites/sea/hermit.webp', box: [-365, -296, 628.3, 525.3], looks: 1 }, sulks: 0.714,
    hold: { crab: [-358, -147], shrimp: [195, -118], touch: [210, -98] }, lean: { crab: [-365, -146], shrimp: [259, -116], touch: [273, -47] }, slam: { crab: [-365, -146], shrimp: [293, -117], touch: [311, 46] },
  },
  grumpy: {
    walks: { src: 'sprites/grumpy-crab.webp', box: [-400, -240, 489.1, 499.8], looks: 1 }, sulks: 0.786,
    hold: { crab: [-401, -241], shrimp: [138, -212], touch: [154, -197] }, lean: { crab: [-401, -244], shrimp: [231, -161], touch: [248, -140] }, slam: { crab: [-401, -243], shrimp: [284, -161], touch: [302, -57] },
  },
} as const;
type Wrestler = keyof typeof BOUTS;
/** The rock's top is so wide, and it stands so high; the painted pictures were saved at `SAVED` of their size. */
const [ROCK_WIDE, ROCK_HIGH, SAVED] = [606, 246, 0.75];
/** Where the champion stands when it is alone, and where with the prize, whose middle is at `coin`. */
const WAITS: Spot = BOUTS.grumpy.hold.shrimp;
const WINS = { at: [124, -195], coin: [182, -137], coinWide: 118 } as const;

export function playFestivusSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: FESTIVUS_GREETING, words: 'is-festivus', wordsAt: 8800, ms: 11000 }, (sea) => {
    const end = 11_800;
    const wide = sea.width > 700;
    // A plain pole, and nothing on it.
    sea.add('<div style="position:absolute;inset:0;border-radius:6px 6px 0 0;background:linear-gradient(90deg,#6d7782,#e6edf3 40%,#a3adb8 65%,#59626c);border:2px solid #333b44"></div>', Math.max(9, sea.room * 0.03), sea.room * 0.9, 'foot', 4).go([100, { x: sea.x(wide ? 0.9 : 0.95), y: sea.floor + 2, o: 0 }], [700, { o: 1 }], [end, {}]);
    // Crab and rock together fill a narrow page; on a wide one the crabs stay under the words.
    const scale = Math.min((sea.width * 0.93) / 1010, (sea.room * 0.74) / 540);
    const left = wide ? sea.x(0.47) : sea.width * 0.985 - ROCK_WIDE * scale;
    const top = sea.floor - ROCK_HIGH * scale;
    const at = ([x, y]: Spot): { x: number; y: number } => ({ x: left + x * scale, y: top + y * scale });
    sea.clear(left / sea.width - 0.3, 1);
    sea.stand(seaGrowth('sea-fan', 0.05, 0.24, 0));
    /** A cut picture in its place, unseen until it is shown. It turns about `about`. */
    const cut = (art: SeaArt, corner: Spot, z: number, about?: Spot): Actor => {
      const [w, h] = artSize(art);
      const picture = sea.art(art, (h / SAVED) * scale, 'middle', '', z);
      picture.go([0, { ...at([corner[0] + w / SAVED / 2, corner[1] + h / SAVED / 2]), o: 0 }], [1, {}]);
      if (about) picture.body.style.transformOrigin = `${(((about[0] - corner[0]) * SAVED) / w) * 100}% ${(((about[1] - corner[1]) * SAVED) / h) * 100}%`;
      return picture;
    };
    /** Seen only from one moment to another, any number of times. */
    const show = (picture: Actor, ...spans: readonly (readonly [from: number, to: number])[]): void => {
      const frames: Keyframe[] = [{ opacity: 0, offset: 0 }];
      for (const [from, to] of spans) {
        for (const [when, opacity] of [[from, 0], [from, 1], [to, 1], [to, 0]] as const) frames.push({ opacity, offset: Math.min(1, when / end) });
      }
      frames.push({ opacity: spans.at(-1)![1] >= end ? 1 : 0, offset: 1 });
      animate(picture.box, frames, 0, end);
    };
    const rock = cut('wrestle-rock', [-3, -3], 5);
    animate(rock.box, [{ opacity: 0 }, { opacity: 1 }], 100, 500);

    const alone = cut('wrestle-shrimp-grumpy-hold', WAITS, 8);
    /** When the champion is not in somebody's grip. */
    const waits: [number, number][] = [];
    let free = 500;
    const bouts = [
      { folk: 'pearl', grip: 1500, holds: 1000 },
      { folk: 'hermit', grip: 3900, holds: 900 },
      { folk: 'grumpy', grip: 6200, holds: 1300 },
    ] as const satisfies readonly { folk: Wrestler; grip: number; holds: number }[];
    // Where they sulk: one at the far left, one in front of the rock, the last one where he fell.
    const small = wide ? 0.72 : 0.46;
    const corners = { pearl: sea.x(wide ? 0.09 : 0.15), hermit: left + ROCK_WIDE * scale * (wide ? 0.34 : 0.36), grumpy: left - (wide ? 190 : 84) * scale } as const;
    const table = at([205, 22]);
    const wipe = (from: number, ms: number) => sea.scrub(alone, table.x, table.y, 120 * scale, from, ms);
    wipe(650, 700);
    for (const [index, { folk, grip, holds }] of bouts.entries()) {
      const bout = BOUTS[folk];
      const falls = grip + holds;
      const { src, box, looks } = bout.walks;
      // Not before the one ahead of it has been thrown.
      const comes = index ? grip - 1100 : 250;
      // In it walks, and stands where its picture with the arm on the rock takes over.
      const walker = sea.add(`<img src="${src}" alt="" draggable="false" style="display:block;width:100%;height:100%${looks < 0 ? ';transform:scaleX(-1)' : ''}">`, box[2] * scale, box[3] * scale, 'foot', 6);
      const stands = at([box[0] + box[2] / 2, box[1] + box[3]]);
      walker.go([comes, { x: -box[2] * scale * 0.7, y: stands.y }], [grip - 220, { ...stands }, OUT], [end, {}]).walk(comes, grip - 260 - comes);
      show(walker, [comes, grip]);
      // Grip, and to and fro: it nearly loses, comes back, and then its arm goes down all at once.
      const spans = {
        hold: [[grip, grip + holds * 0.36], [grip + holds * 0.56, grip + holds * 0.8]],
        lean: [[grip + holds * 0.36, grip + holds * 0.56], [grip + holds * 0.8, falls]],
        slam: [[falls, falls + 420]],
      } as const;
      for (const moment of MOMENTS) {
        const { crab, shrimp, touch } = bout[moment];
        // Each strains about the place where the two hold each other: so they never let go.
        const [big, little] = [cut(`wrestle-${folk}-${moment}`, crab, 6, touch), cut(`wrestle-shrimp-${folk}-${moment}`, shrimp, 8, touch)];
        show(big, ...spans[moment]);
        show(little, ...spans[moment]);
        for (const [from, to] of moment === 'slam' ? [] : spans[moment]) {
          const beats = Math.max(1, Math.round((to - from) / 150));
          big.does([{ transform: 'none' }, { transform: 'rotate(1.5deg)' }, { transform: 'none' }, { transform: 'rotate(-1.1deg)' }, { transform: 'none' }], from, (to - from) / beats, beats);
          little.does([{ transform: 'none' }, { transform: 'rotate(-1.6deg)' }, { transform: 'none' }, { transform: 'rotate(1.2deg)' }, { transform: 'none' }], from, (to - from) / beats, beats);
        }
        if (moment === 'slam') big.does([{ transform: 'translateY(-2.5%)' }, { transform: 'translateY(1.5%)' }, { transform: 'none' }], falls, 200, 1, 'ease-out');
      }
      waits.push([free, grip]);
      free = falls + 420;
      // Over it goes, in a high bow and once round, and sits down to sulk.
      const [wideSulk, highSulk] = artSize(`sulk-${folk}`);
      const own = (bout.sulks / SAVED) * scale;
      const sulk = sea.art(`sulk-${folk}`, highSulk * own, 'middle', '', folk === 'pearl' ? 5 : folk === 'hermit' ? 9 : 7);
      const from = at([-190, -20]);
      const high = highSulk * own * small;
      const seat = { x: Math.max((wideSulk * own * small) / 2 + 4, corners[folk]), y: sea.floor - high / 2 + (folk === 'hermit' ? high * 0.12 : 0) };
      const [thrown, lands] = [falls + 420, falls + 1150];
      sulk.go([thrown, { ...from, r: 0, s: 1 }, OUT], [(thrown + lands) / 2, { x: lerp(from.x, seat.x, 0.5), y: Math.min(from.y, sea.y(0.62)), r: -190, s: lerp(1, small, 0.5) }, IN], [lands, { ...seat, r: -360, s: small }], [end, {}]);
      show(sulk, [thrown, end]);
      // A sigh now and then.
      sulk.body.style.transformOrigin = '50% 100%';
      sulk.does([{ transform: 'scale(1.12, 0.8)' }, { transform: 'scale(0.96, 1.06)' }, { transform: 'none' }], lands, 380, 1, 'ease-out');
      sulk.does([{ transform: 'none' }, { transform: 'scale(1.03, 0.95)' }, { transform: 'none' }], lands + 500 + index * 90, 1700, Math.max(1, Math.floor((end - lands - 600) / 1700)), 'ease-in-out');
      const hit = at(bout.slam.touch);
      sea.puff(hit.x - 60 * scale, hit.y + 30 * scale, falls, sea.unit * 0.26, '#c9d2dc', 8);
      sea.ring(hit.x, hit.y, falls, sea.unit * 1.1, '255 240 190', 700);
      alone.hop(falls + 480, 1, 26, 320);
      // The table is wiped after each of them, before the next one may touch it.
      const next = bouts[index + 1]?.grip ?? falls + 1200;
      wipe(falls + 820, next - falls - 900);
      sea.puff(seat.x, sea.floor, lands, sea.unit * 0.3);
      sea.say('rattle', grip + 150);
      sea.say('clank', falls);
      sea.say('thud', lands);
    }
    const won = bouts[2].grip + bouts[2].holds + 1200;
    waits.push([free, won]);
    show(alone, ...waits);
    // The prize comes down into both its claws.
    const winner = cut('wrestle-shrimp-wins', WINS.at, 8);
    show(winner, [won, end]);
    winner.body.style.transformOrigin = '60% 100%';
    winner.does([{ transform: 'scale(1.05, 0.9)' }, { transform: 'scale(0.98, 1.05)' }, { transform: 'none' }], won, 360, 1, 'ease-out').hop(won + 500, 3, 9, 460);
    const coin = sea.art('coin-gold', WINS.coinWide * scale, 'middle', '', 8);
    const prize = at(WINS.coin);
    coin.go([won - 620, { x: prize.x, y: sea.y(1.12), r: -360, o: 1 }, IN], [won, { ...prize, r: 0 }], [end, {}]);
    show(coin, [won - 620, won]);
    // The snail cat has kept the count.
    const judge = sea.folk('snail', wide ? 0.62 : 0.5, 9);
    judge.face(-1).go([400, { x: sea.width + sea.unit, y: sea.floor + 4 }], [1500, { x: wide ? left + ROCK_WIDE * scale * 1.12 : sea.x(0.87) }, OUT], [end, {}]).walk(400, 1000).hop(won, 4, 12, 400);
    const middle = at([290, -60]);
    const size = 230 * scale;
    sea.light(size * 3, '255 226 130', 0.8, 5).go([won - 200, { ...middle, s: 0.2, o: 0 }], [won + 500, { s: 1, o: 1 }, OUT], [end, {}]);
    for (const index of range(10, (one) => one)) {
      const from = won + 200 + index * 50;
      const angle = (index / 10) * Math.PI * 2;
      sea.art('plankton-star', size * 0.18, 'middle', '', 8).go([from, { ...middle, s: 0.2, o: 0 }], [from + 120, { o: 1 }, OUT], [from + 1000, { x: middle.x + Math.cos(angle) * sea.unit * 1.1, y: middle.y + Math.sin(angle) * sea.unit * 0.8, s: 1, r: random() * 180 }], [from + 1700, { o: 0 }]);
    }
    sea.say('jingle', won);
  }, random);
}
