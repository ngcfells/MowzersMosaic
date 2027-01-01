/**
 * The other five of summer's holidays under the sea, each with a story of its own (docs/superpowers/specs/2026-12-27-sea-stories-design.md):
 * Juneteenth, Midsummer, Independence Day, Tanabata and Obon. Obon ends without words.
 */
import { beatOf, tune } from '../../audio/tunes';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { artWide, paintedHat, seaArt, seaGrowth, seaThing } from '../../ui/sea-art';
import { animate } from '../../ui/scenes';
import type { Random } from '../../ui/season-kit';
import { playSeaStory } from '../../ui/sea-story';
import { IN, OUT, SOFT, type Key } from '../../ui/track';
import { JUNE_GREETING } from './juneteenth';

const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));
const FOLK = ['grumpy', 'snail', 'pearl'] as const;

/* ---------- Juneteenth: the whale ---------- */

export function playJuneSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: JUNE_GREETING, words: 'is-juneteenth', wordsAt: 5600, ms: 8400 }, (sea) => {
    const [heard, comes, leaves] = [1500, 3100, 8300];
    sea.stand(seaGrowth('sea-lily', 0.04, 0.34, 0), seaGrowth('sea-fan', 0.96, 0.24, 1));
    // The song, before there is anything to see: wide rings from beyond the edge, each nearer than the last.
    for (const index of range(5, (each) => each)) sea.ring(-sea.width * 0.04, sea.y(0.72), heard + index * 520, sea.room * (0.5 + index * 0.35), '190 226 255', 1900);
    // They were on their way somewhere. One after the other they stop, and look up.
    const spots = [0.2, 0.5, 0.8];
    for (const [index, folk] of FOLK.entries()) {
      const who = sea.folk(folk, folk === 'snail' ? 0.72 : 0.84, 6);
      const stops = heard + 200 + index * 380;
      const from = index === 1 ? sea.width + sea.unit : sea.x(spots[index]!) - sea.width * 0.45;
      who.go([100, { x: from, y: sea.floor, o: 0 }], [500, { o: 1 }], [stops, { x: sea.x(spots[index]!) }], [8800, {}]);
      who.face(index === 1 ? -1 : 1, ...(index === 1 ? [6300] : [])).walk(100, stops - 100);
      who.lookUp(stops + 250, 8300, index === 1 ? 7 : -9).breathe(2300 + index * 200);
    }
    const long = Math.min(sea.width * 0.96, sea.room * 1.5);
    const tall = long / artWide('whale');
    // The whale's shadow goes over the floor first.
    const shadow = sea.add('<i style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side,rgb(4 20 46 / 0.6),transparent)"></i>', long * 1.1, sea.room * 0.2, 'middle', 7);
    shadow.go([comes - 200, { x: -long * 0.6, y: sea.floor - sea.room * 0.03 }], [leaves - 200, { x: sea.width + long * 0.7 }]);
    const whale = sea.art('whale', tall, 'middle', '', 8);
    whale.along(comes, leaves - comes, (share) => ({
      x: lerp(-long * 0.6, sea.width + long * 0.62, share),
      y: sea.y(0.68 + Math.sin(share * Math.PI) * 0.06 + share * 0.05),
      r: 4 - share * 10,
    }));
    whale.does([{ transform: 'none' }, { transform: 'skewY(1.6deg) scaleY(0.98)' }, { transform: 'none' }, { transform: 'skewY(-1.6deg) scaleY(1.02)' }, { transform: 'none' }], 0, 2400, 4, 'ease-in-out');
    // Little ones go along beside it, as far as it goes.
    for (const index of range(7, (each) => each)) {
      const behind = 300 + index * 170;
      const lane = 0.42 + (index % 3) * 0.07;
      sea.fish(index + 1, sea.unit * 0.24, 9)
        .along(comes + behind, leaves - comes - 300, (share) => ({ x: lerp(-long * 0.4, sea.width + long * 0.5, share), y: sea.y(lane + share * 0.12 + Math.sin(share * 9 + index) * 0.02) }), 16)
        .swim(620 + index * 40);
    }
    for (const index of range(3, (each) => each)) sea.bubbles(sea.x(0.3 + index * 0.2), sea.y(0.84), 4300 + index * 800, 5, 11);
    sea.say('hum', heard, heard + 1040, 3700, 5200);
    sea.say('horn', 4400);
  }, random);
}

/* ---------- Midsummer: around the pole ---------- */

export function playMidsummerSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Midsummer!', words: 'is-midsummer', wordsAt: 5400, ms: 8200 }, (sea) => {
    const [start, stop, turn] = [1700, 7100, 2700];
    const tall = Math.min(sea.room * 0.8, sea.width * 0.95);
    const wide = tall / 3;
    const foot = sea.floor - sea.room * 0.05;
    const mid = sea.x(0.5);
    sea.stand(seaGrowth('sea-pen', 0.05, 0.34, 0), seaGrowth('sea-lily', 0.94, 0.38, 1));
    // A tall branching coral, bare at first. The weed grows down it, round after round, as they go about it.
    const limbs = 'M50 300 C46 230 53 160 49 14 M49 250 C34 244 26 230 25 212 M51 214 C68 208 76 192 76 172 M50 172 C33 166 26 152 27 134 M51 130 C64 124 71 112 71 96 M50 92 C38 88 33 78 34 66';
    const coil = range(9, (index) => {
      const y = 30 + index * 29;
      const flower = index % 2 ? 43 : 58;
      return `<path d="M37 ${y} C42 ${y + 13} 56 ${y + 16} 63 ${y + 9}" fill="none" stroke="#1f5a37" stroke-width="10" stroke-linecap="round"/><path d="M37 ${y} C42 ${y + 13} 56 ${y + 16} 63 ${y + 9}" fill="none" stroke="#6fc46b" stroke-width="6" stroke-linecap="round"/>${range(5, (petal) => `<circle cx="${(flower + Math.cos(petal * 1.257) * 4.6).toFixed(1)}" cy="${(y + 11 + Math.sin(petal * 1.257) * 4.6).toFixed(1)}" r="3.6" fill="${['#ff9ec4', '#ffffff', '#8fc7ff'][index % 3]}" stroke="#4a3b55" stroke-width="0.8"/>`).join('')}<circle cx="${flower}" cy="${y + 11}" r="2.8" fill="#ffd34d"/>`;
    }).join('');
    const drawing = (html: string, name = '') => `<svg ${name}viewBox="0 0 100 300" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">${html}</svg>`;
    const coral = [['#6b2f35', 19, 0], ['#e8806a', 14, 0], ['#ffb79c', 3, -3]] as const;
    const pole = sea.add(
      drawing(coral.map(([color, thick, shift]) => `<path d="${limbs}" transform="translate(${shift} 0)" fill="none" stroke="${color}" stroke-width="${thick}" stroke-linecap="round"/>`).join('')) + drawing(coil, 'class="pole-weed" '),
      wide, tall, 'foot', 5,
    );
    pole.go([200, { x: mid, y: foot, s: 0.3, o: 0 }], [800, { s: 1, o: 1 }, OUT], [8800, {}]);
    animate(pole.box.querySelector('.pole-weed')!, [{ clipPath: 'inset(-3% -20% 103% -20%)' }, { clipPath: 'inset(-3% -20% -3% -20%)' }], start, stop - start - 600);
    const top = { x: mid, y: foot - tall * 0.93 };
    const wreath = tall * 0.24;
    sea.art('crown-midsummer', wreath, 'middle', '', 6).go([700, { x: top.x, y: sea.y(1.2), o: 0 }], [900, { o: 1 }], [1500, { y: top.y }, OUT], [8800, {}]).breathe(1700);

    const reach = Math.min(sea.width * 0.36, tall * 0.62);
    const deep = sea.room * 0.13;
    const steps = 48;
    for (const [index, folk] of FOLK.entries()) {
      const who = sea.folk(folk, folk === 'snail' ? 0.68 : 0.78, 7, folk === 'snail' ? '' : seaArt('crown-midsummer'));
      const begin = (index / 3) * Math.PI * 2;
      const angle = (at: number) => begin + ((at - start) / turn) * Math.PI * 2;
      const spot = (at: number) => {
        const near = Math.cos(angle(at));
        return { x: mid + Math.sin(angle(at)) * reach, y: sea.floor - ((1 - near) / 2) * deep, s: lerp(0.74, 1, (near + 1) / 2) };
      };
      const moments = range(steps + 1, (step) => lerp(start, stop, step / steps));
      const first = spot(start);
      const side = first.x < mid ? -1 : 1;
      who.go([200 + index * 120, { ...first, x: mid + side * (sea.width / 2 + sea.unit) }], [start - 200, first, OUT], ...moments.map((at): Key => [at, spot(at)]), [8800, {}]);
      // Before the pole when they are near, behind it when they are far, and always nose first.
      animate(who.box, moments.map((at) => ({ zIndex: Math.cos(angle(at)) >= 0 ? 8 : 4, easing: 'step-end' })), start, stop - start);
      const flips = range(6, (half) => start + ((Math.PI / 2 + half * Math.PI - begin) / (Math.PI * 2)) * turn).filter((at) => at > start + 130 && at < stop - 130);
      who.face(Math.cos(begin) >= 0 ? 1 : -1, ...flips.map((at) => at - 130)).walk(200, stop - 300).hop(stop + 150, 3, 14);
      // Each has a long strip of weed in hand, that comes from the top.
      const strip = sea.add('<i style="position:absolute;inset:0;border-radius:4px;background:linear-gradient(90deg,#3c9a55,#8fdc7c,#3c9a55)"></i>', 5, 100, 'foot', 6);
      const hold = (at: number) => {
        const { x, y, s } = spot(at);
        const [dx, dy] = [x - top.x, y - who.height * 0.62 * s - top.y];
        return { r: (Math.atan2(-dx, dy) * 180) / Math.PI, sy: -Math.hypot(dx, dy) / 100 };
      };
      strip.go([start - 300, { ...top, ...hold(start), o: 0 }], ...moments.map((at): Key => [at, { ...hold(at), o: 1 }]), [stop + 500, { o: 0 }]);
    }
    for (const index of range(9, (each) => each)) {
      const from = stop - 200 + index * 60;
      const side = lerp(-0.46, 0.46, (index + random()) / 9);
      sea.art(index % 2 ? 'blue-button' : 'jelly-flowerhat', sea.unit * 0.28, 'middle', '', 8).go([from, { ...top, s: 0.2, o: 0 }], [from + 200, { o: 1 }, OUT], [8800, { x: sea.x(0.5 + side), y: sea.y(lerp(0.55, 0.98, random())), s: 1 }]);
    }
    sea.say('fiddle', ...range(16, (beat) => start + beat * 337));
    sea.say('jingle', stop);
  }, random);
}

/* ---------- Independence Day: fireworks of the sea ---------- */

/** Where the three tubes of the picture are open, as shares of it. */
const TUBES = [[0.192, 0.41], [0.506, 0.05], [0.836, 0.25]] as const;

export function playJulySea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Fourth of July!', words: 'is-july', wordsAt: 4700, ms: 8200 }, (sea) => {
    sea.dark('4 10 34', 0.6, 3);
    const tall = sea.room * 0.36;
    const wide = tall * artWide('duster-tubes-tall');
    const stands = sea.width > 700 ? [0.12, 0.5, 0.88] : [0.17, 0.83];
    for (const at of stands) sea.art('duster-tubes-tall', tall, 'foot', '', 5).go([100, { x: sea.x(at), y: sea.floor + 2, o: 0 }], [600, { o: 1 }], [8800, {}]);
    const places = sea.width > 700 ? [0.31, 0.69] : [0.5];
    for (const [index, at] of places.entries()) {
      const folk = sea.folk(index ? 'pearl' : 'grumpy', 0.72, 6, paintedHat('hat-stripes'));
      folk.go([200, { x: (at < 0.5 ? -1 : 2) * sea.unit + (at < 0.5 ? 0 : sea.width), y: sea.floor }], [1300, { x: sea.x(at) }, OUT], [8800, {}]).face(at < 0.5 ? 1 : -1).walk(200, 1100).lookUp(1600, 8300, at < 0.5 ? -9 : 9).hop(6300, 3, 14);
    }
    const kinds = [
      { style: 'filter:saturate(1.5)', spark: '#ff5a5a', light: '255 90 90' },
      { style: 'filter:grayscale(1) brightness(1.5)', spark: '#ffffff', light: '255 255 255' },
      { style: 'filter:hue-rotate(215deg) saturate(1.5)', spark: '#6fb4ff', light: '100 170 255' },
    ] as const;
    // One, another, then all of them.
    const shots = [1500, 2150, 2800, 3300, 3800, 5000, 5100, 5200, 5300, 5400];
    for (const [index, at] of shots.entries()) {
      const stand = stands[index % stands.length]!;
      const [tx, ty] = TUBES[index % 3]!;
      const from = { x: sea.x(stand) + (tx - 0.5) * wide, y: sea.floor + 2 - tall * (1 - ty) };
      const finale = index >= 5;
      const share = finale ? 0.1 + (index - 5) * 0.2 : [0.3, 0.72, 0.5, 0.18, 0.84][index]!;
      const goal = { x: sea.x(share), y: sea.y(finale ? (index % 2 ? 0.9 : 0.68) : lerp(0.68, 0.9, random())) };
      const { style, spark, light } = kinds[index % 3]!;
      const opens = at + 620;
      sea.light(sea.unit * 0.24, light, 1, 6).go([at - 1, { ...from, o: 0 }], [at, { o: 1 }, OUT], [opens, goal], [opens + 60, { o: 0 }]);
      sea.puff(from.x, from.y, at, sea.unit * 0.14, '#dff3ff', 5);
      const size = sea.size(finale ? 0.34 : 0.42, artWide('jelly-parasol'), finale ? 0.27 : 0.36);
      sea.light(size * 1.5, light, 0.55, 5).go([opens, { ...goal, s: 0.2, o: 0 }], [opens + 350, { s: 1, o: 1 }, OUT], [opens + 1500, { o: 0 }]);
      sea.art('jelly-parasol', size, 'middle', style, 6)
        .go([opens, { ...goal, s: 0.05, o: 0 }], [opens + 60, { o: 1 }, OUT], [opens + 420, { s: 1.12 }, SOFT], [opens + 650, { s: 1 }], [opens + 1050, { y: goal.y - size * 0.1 }, IN], [opens + 1600, { y: goal.y, s: 1.15, o: 0 }]);
      // It goes out from the edge, and what is left of it sinks.
      for (const dot of range(finale ? 9 : 12, (each) => each)) {
        const angle = (dot / (finale ? 9 : 12)) * Math.PI * 2 + random() * 0.4;
        const far = size * lerp(0.4, 0.75, random());
        const wideDot = sea.unit * lerp(0.03, 0.055, random());
        sea.add(`<i style="position:absolute;inset:0;border-radius:50%;background:${spark};box-shadow:0 0 6px ${spark}"></i>`, wideDot, wideDot, 'middle', 6)
          .go([opens + 900, { ...goal, y: goal.y - size * 0.2, o: 0 }], [opens + 1000, { o: 1 }, OUT], [opens + 1500, { x: goal.x + Math.cos(angle) * far, y: goal.y - size * 0.2 + Math.sin(angle) * far }, IN], [opens + 3000 + random() * 500, { y: Math.min(sea.floor, goal.y + sea.room * 0.55), s: 0.4, o: 0 }]);
      }
      sea.say('whoosh', at);
      sea.say('pop', opens);
    }
  }, random);
}

/* ---------- Tanabata: the bridge ---------- */

export function playTanabataSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Tanabata!', words: 'is-tanabata', wordsAt: 5600, ms: 8400 }, (sea) => {
    sea.dark('8 8 44', 0.55, 3);
    const high = 0.42;
    const edge = 0.23;
    // Two cliffs, and the deep between them, full of small lights: the river of the sky.
    sea.land((share) => {
      const gap = Math.min(share, 1 - share) - edge;
      return high / (1 + Math.exp(gap * 90)) + Math.sin(share * 31) * 0.006;
    }, '#3d4a63', '#8b9cbd');
    for (const index of range(34, (each) => each)) {
      const at = [0.5 + (random() - 0.5) * 0.48, lerp(0.02, 0.36, random())] as const;
      const from = 300 + index * 60;
      sea.light(lerp(6, 17, random()), ['255 246 200', '190 220 255', '255 200 232'][index % 3]!, 1, 4).go([from, { x: sea.x(at[0]), y: sea.y(at[1]), o: 0 }], [from + 900, { o: 0.9 }], [8800, { x: sea.x(at[0]) + 26, o: 0.7 }]);
    }
    const size = sea.size(0.2, 1, 0.2);
    const [sees, lines, walks, meet] = [1500, 2100, 4000, 5600];
    /** The bridge goes up a little in its middle. */
    const deck = (share: number) => ({ x: sea.x(share), y: sea.y(high + 0.01 + 0.09 * Math.sin(((share - edge) / (1 - 2 * edge)) * Math.PI)) });
    const span = sea.x(1 - 2 * edge) + size * 0.2;
    const count = clamp(Math.round(span / (sea.unit * 0.2)), 8, 22);
    const long = (span / count) * 1.35;
    for (const index of range(count, (each) => each)) {
      // From both cliffs to the middle, so that the last one to come closes it.
      const share = edge + ((index + 0.5) / count) * (1 - 2 * edge);
      const left = share < 0.5;
      const order = Math.min(index, count - 1 - index) / (count / 2);
      const from = lines + order * 1200;
      const spot = deck(share);
      const slope = (left ? -1 : 1) * 14 * Math.abs(share - 0.5) * 3;
      sea.fish([1, 5, 2, 4][index % 4]!, long, 5)
        .face(left ? 1 : -1)
        .go([from, { x: left ? -long : sea.width + long, y: sea.y(lerp(0.2, 0.9, random())) }], [from + 750, { x: spot.x, y: spot.y + long * 0.24, r: slope }, OUT], [8800, {}])
        .swim(900 + (index % 3) * 50);
      if (index % 2 === 0) sea.say('pluck', from + 700);
    }
    for (const side of [-1, 1] as const) {
      const star = sea.art('sea-star', size, 'middle', side < 0 ? '' : 'filter:hue-rotate(-62deg) brightness(1.15)', 7);
      const home = { x: sea.x(0.5 + side * 0.41), y: sea.y(high) - size * 0.38 };
      const brink = { x: sea.x(0.5 + side * (0.5 - edge + 0.035)), y: home.y };
      const way = range(11, (step): Key => {
        const share = 0.5 + side * lerp(0.5 - edge + 0.035, (size * 0.44) / sea.width, step / 10);
        return [lerp(walks, meet, step / 10), { x: sea.x(share), y: Math.min(brink.y, deck(share).y - size * 0.42), r: -side * step * 36 }];
      });
      // They stand each on its own side and cannot come over. Then they can, and they roll all the way on their arms.
      star.go([200, { ...home, o: 0 }], [700, { o: 1 }], [900, {}], [sees, { ...brink, r: 0 }, SOFT], [sees + 250, { r: -side * 14 }, SOFT], [sees + 700, {}], [sees + 950, { r: 0 }, SOFT], ...way, [meet + 250, { r: -side * 368 }, OUT], [8800, {}]);
      star.hop(sees + 1100, 2, 10, 460).does([{ transform: 'none' }, { transform: 'scale(1.06)' }, { transform: 'none' }], meet + 400, 900, 3, 'ease-in-out');
    }
    const middle = { x: sea.x(0.5), y: deck(0.5).y - size * 0.4 };
    sea.light(size * 5, '255 220 170', 0.7, 6).go([meet - 100, { ...middle, s: 0.2, o: 0 }], [meet + 900, { s: 1, o: 1 }, OUT], [8800, { o: 0.8 }]);
    for (const index of range(12, (each) => each)) {
      const from = meet + 200 + index * 110;
      sea.art('plankton-star', size * lerp(0.16, 0.3, random()), 'middle', '', 8).go([from, { ...middle, s: 0.2, o: 0 }], [from + 200, { o: 1 }, OUT], [from + 2200, { x: sea.x(0.5 + (random() - 0.5) * 0.8), y: sea.y(lerp(0.62, 1, random())), s: 1, r: 60 }], [from + 2700, { o: 0 }]);
    }
    sea.say('jingle', meet);
  }, random);
}

/* ---------- Obon: once around, and back into the deep ---------- */

export function playObonSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 9000 }, (sea) => {
    sea.dark('3 8 30', 0.66, 3);
    const [rise, dance, sink] = [500, 2300, 6500];
    const count = 9;
    const size = sea.size(0.24, 1, 0.21);
    const reach = Math.min(sea.width * 0.5 - size * 0.56, sea.room * 0.85);
    const middle = { x: sea.x(0.5), y: sea.y(0.62) };
    // Who is at home stands together below, and looks up to them.
    for (const [index, folk] of FOLK.entries()) {
      const who = sea.folk(folk, folk === 'snail' ? 0.56 : 0.64, 6);
      who.go([200, { x: sea.x(0.5) + (index - 1) * sea.unit * 0.66, y: sea.floor, o: 0 }], [900, { o: 1 }], [9600, {}]);
      who.face(index === 2 ? -1 : 1).lookUp(1500, 7000, index === 2 ? 7 : -7).breathe(2700 + index * 150);
      // They bow when the others go.
      who.does([{ transform: 'none' }, { transform: `rotate(${index === 2 ? -9 : 9}deg)`, offset: 0.35 }, { transform: `rotate(${index === 2 ? -9 : 9}deg)`, offset: 0.7 }, { transform: 'none' }], 7100, 1500, 1, 'ease-in-out');
    }
    for (const index of range(count, (each) => each)) {
      const begin = (index / count) * Math.PI * 2;
      const from = rise + index * 90;
      const ring = (share: number) => {
        const angle = begin + share * Math.PI * 2;
        const near = Math.sin(angle);
        return { x: middle.x + Math.cos(angle) * reach, y: middle.y + near * sea.room * 0.2, s: lerp(0.66, 1, (near + 1) / 2), o: lerp(0.72, 1, (near + 1) / 2) };
      };
      const first = ring(0);
      const deep = { x: sea.x(0.5 + (first.x - middle.x) / sea.width * 0.7), y: sea.floor + size * 0.4 };
      const down = sink + index * 90;
      const one = sea.art('jelly-moon', size, 'middle', '', 5);
      one.wear('<i style="position:absolute;inset:-45%;border-radius:50%;background:radial-gradient(closest-side,rgb(255 214 150 / 0.6),rgb(255 214 150 / 0.16) 60%,transparent)"></i>', false);
      one.go([from, { ...deep, s: 0.3, o: 0 }], [from + 400, { o: 0.5 }], [dance, first, OUT], ...range(25, (step): Key => [lerp(dance + 1, sink - 1, step / 24), ring(step / 24)]), [down, {}, IN], [down + 1500, { ...deep, s: 0.3, o: 0 }]);
      one.does([{ transform: 'none' }, { transform: 'scale(0.9)' }, { transform: 'none' }], dance - beatOf('bon-drum-short') * 2, beatOf('bon-drum-short') * 2, 7, 'ease-in-out');
    }
    // Small lights stay a while where they went.
    for (const index of range(14, (each) => each)) {
      const from = sink + 700 + index * 90;
      sea.light(lerp(7, 15, random()), '255 220 160', 0.9, 5).go([from, { x: sea.x(0.1 + (0.8 * (index + random())) / 14), y: sea.floor - 4, o: 0 }], [from + 500, { o: 0.9 }], [from + 1800, { y: sea.y(0.16), o: 0 }]);
    }
    sea.stand(seaThing('sea-pillar', 0.06, 0.26), seaThing('sea-pillar', 0.95, 0.2));
    sea.cues.push(tune('bon-drum-short', dance, 0.55));
  }, random);
}
