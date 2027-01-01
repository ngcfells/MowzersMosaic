/**
 * Eight more of spring's holidays under the sea, each with a story of its own (docs/superpowers/specs/2026-12-27-sea-stories-design.md):
 * Holi, Nowruz, Passover, Songkran, Hanami, Vesak, Mother's Day and Memorial Day. The days of faith end without words and are never a joke.
 */
import { lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { animate } from '../../ui/scenes';
import { artWide, seaGrowth } from '../../ui/sea-art';
import { svg, type Random } from '../../ui/season-kit';
import { playSeaStory, type Actor } from '../../ui/sea-story';
import { IN, OUT, SOFT, type Key } from '../../ui/track';
import { xenia } from '../../ui/xenia';
import { petal } from './hanami';
import { GULAL, cloud } from './holi';

const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));

/** Its color changes at some moments, and stays. Every look is the same list of filters, so that one turns into the next. */
const recolor = (who: Actor, looks: readonly (readonly [at: number, filter: string])[]): void => {
  const end = Math.max(1, looks.at(-1)![0]);
  animate(who.box, looks.map(([at, filter]) => ({ offset: at / end, filter })), 0, end);
};

/** Its drawing fills its box, however long and narrow that is. */
const stretch = (thing: Actor): Actor => {
  const drawing = thing.box.querySelector('svg')!;
  drawing.setAttribute('preserveAspectRatio', 'none');
  drawing.style.cssText = 'display:block;width:100%;height:100%';
  return thing;
};

/* ---------- Holi: who swims through a cloud comes out in its color ---------- */

const WHITE = 'grayscale(1) sepia(0) saturate(1) hue-rotate(0deg) brightness(1.5)';
/** The turns of the color wheel that give each powder of GULAL. */
const DYES = [-75, 8, 160, 78, 215, -18].map((turn) => `grayscale(1) sepia(1) saturate(4.6) hue-rotate(${turn}deg) brightness(1.02)`);

export function playHoliSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 8000 }, (sea) => {
    const first = 1200;
    const every = 640;
    const puffs = [[0.24, 0.2], [0.68, 0.62], [0.72, 0.2], [0.3, 0.68], [0.48, 0.2], [0.52, 0.76]] as const;
    const size = Math.min(sea.room * 0.52, sea.width * 0.5);
    for (const [index, [x, up]] of puffs.entries()) {
      const at = first + index * every;
      // It comes out of the sand and opens where it is.
      sea.puff(sea.x(x), sea.floor, at - 260, sea.unit * 0.55, GULAL[index]!, 12);
      cloud(sea.scene, sea.x(x), sea.y(up), size, GULAL[index]!, at, 2300, 'season-prop holi-ink');
      cloud(sea.scene, sea.x(1 - x), sea.y(1 - up * 0.8), size * 0.7, GULAL[index]!, 5000 + index * 170, 2400, 'season-prop holi-ink');
      sea.say('thud', at);
    }
    // The odd clouds are on the floor: one of the folk walks through each.
    const walkers = [{ who: sea.folk('grumpy', 0.86), puff: 0, side: -1, ends: 0.18 }, { who: sea.folk('pearl', 0.82), puff: 2, side: 1, ends: 0.82 }, { who: sea.folk('snail', 0.78), puff: 4, side: -1, ends: 0.5 }];
    for (const { who, puff, side, ends } of walkers) {
      const at = first + puff * every;
      const x = sea.x(puffs[puff]![0]);
      who.go([at - 1100, { x: side < 0 ? -sea.unit : sea.width + sea.unit, y: sea.floor }], [at + 200, { x }, OUT], [at + 900, {}], [at + 1500, { x: sea.x(ends) }, SOFT], [8600, {}]);
      who.face(side < 0 ? 1 : -1).walk(at - 1100, 1200).hop(at + 900, 2, 16).hop(5400, 5, 14, 460);
      recolor(who, [[0, WHITE], [at + 250, WHITE], [at + 700, DYES[puff]!], [8600, DYES[puff]!]]);
    }
    // Three small fish go through each of the high ones, and then everybody swims in one great ring.
    for (const [school, puff] of [1, 3, 5].entries()) {
      const at = first + puff * every;
      const [x, up] = puffs[puff]!;
      const side = school % 2 ? 1 : -1;
      for (const index of range(3, (each) => each)) {
        const fish = sea.fish(school * 2 + index + 1, sea.unit * (0.5 - index * 0.05), 6);
        const [dx, dy] = [(index - 1) * sea.unit * 0.42 * side, ((index % 2) - 0.5) * sea.unit * 0.42];
        const start = ((school * 3 + index) / 9) * Math.PI * 2;
        const ring = (share: number) => ({ x: sea.x(0.5) + Math.cos(start + share * 5) * Math.min(sea.width * 0.4, sea.room * 0.6), y: sea.y(0.62) + Math.sin(start + share * 5) * sea.room * 0.24 });
        const joins = Math.max(5000, at + 1000);
        const step = (8600 - joins) / 12;
        fish.go(
          [at - 1000, { x: side < 0 ? -sea.unit : sea.width + sea.unit, y: sea.y(up) + dy }],
          [at + 250, { x: sea.x(x) + dx, y: sea.y(up) + dy }, SOFT],
          [joins, ring(0)],
          ...range(12, (turn): Key => [joins + (turn + 1) * step, ring((turn + 1) / 12)]),
        );
        fish.face(side < 0 ? 1 : -1).swim(620 + index * 50);
        recolor(fish, [[0, WHITE], [at + 250, WHITE], [at + 650, DYES[puff]!], [8600, DYES[puff]!]]);
      }
    }
    sea.say('drum-low', 5000, 5920, 6840);
    sea.say('drum-slap', 5300, 5600, 6220, 6520);
  }, random);
}

/* ---------- Nowruz: over the glowing corals, and winter stays behind ---------- */

const winter = (left: number): string => `saturate(${lerp(1, 0.08, left).toFixed(2)}) brightness(${lerp(1, 1.4, left).toFixed(2)})`;

export function playNowruzSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 8000 }, (sea) => {
    // An evening light, so that the corals can glow like embers.
    sea.dark('10 18 52', 0.42, 3);
    const fires = [0.33, 0.67];
    const tall = sea.size(0.24, 1.06, 0.2);
    for (const [index, x] of fires.entries()) {
      const glow = sea.light(tall * 3.4, '255 130 50', 0.75, 4);
      glow.go([200, { x: sea.x(x), y: sea.floor - tall * 0.5, o: 0 }], [900, { o: 1 }], [8600, {}]);
      glow.does([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(0.94)' }, { transform: 'scale(1)' }], 0, 760 + index * 90, 12, 'ease-in-out');
      const coral = sea.art('weed-dulse', tall, 'foot', 'filter:brightness(1.35) saturate(1.3)', 5);
      coral.go([0, { x: sea.x(x), y: sea.floor + 4 }], [8600, {}]);
      coral.does([{ transform: 'none' }, { transform: 'scale(0.96, 1.08) skewX(3deg)' }, { transform: 'scale(1.03, 0.97) skewX(-3deg)' }, { transform: 'none' }], 0, 620 + index * 70, 14, 'ease-in-out');
    }
    /** From one side of a coral to the other in an arc. */
    const leap = (at: number, ms: number, from: number, to: number, high: number, spin = 0, turned = 0): Key[] => range(9, (step): Key => {
      const share = step / 8;
      return [at + ms * share, { x: sea.x(lerp(from, to, share)), y: sea.floor - 4 * share * (1 - share) * high, r: turned + spin * share }];
    });
    const [low, middle, high] = [tall * 1.25, tall * 1.7, tall * 2.1];
    // The grumpy one: two short, hard jumps, and he looks behind him if anything burns.
    const grumpy = sea.folk('grumpy', 0.8, 7);
    grumpy.go([200, { x: -sea.unit, y: sea.floor }], [1100, { x: sea.x(0.13) }, OUT], [1400, { sy: 0.86 }], ...leap(1500, 620, 0.13, 0.5, low), [2180, { sy: 0.84 }, OUT], [2420, { sy: 1 }], ...leap(2550, 620, 0.5, 0.87, low), [3240, { sy: 0.84 }, OUT], [3440, { sy: 1 }], [8600, {}]);
    grumpy.face(1, 3700).walk(200, 900);
    recolor(grumpy, [[0, winter(1)], [1800, winter(1)], [2000, winter(0.5)], [2850, winter(0.5)], [3100, winter(0)], [8600, winter(0)]]);
    // The pearl one, from the other side: a somersault over each.
    const pearl = sea.folk('pearl', 0.76, 7);
    pearl.go([2300, { x: sea.width + sea.unit, y: sea.floor }], [3500, { x: sea.x(0.87) + sea.unit * 0.1 }, OUT], ...leap(3700, 780, 0.87, 0.5, middle, -360), [4600, {}], ...leap(4700, 780, 0.5, 0.13, middle, -360, -360), [8600, {}]);
    pearl.face(-1, 5700).walk(2300, 1200);
    recolor(pearl, [[0, winter(1)], [4080, winter(1)], [4300, winter(0.5)], [5080, winter(0.5)], [5300, winter(0)], [8600, winter(0)]]);
    // The snail cat floats over slowly, as if there were all the time in the world, and stays between the two.
    const snail = sea.folk('snail', 0.74, 7);
    snail.go([3300, { x: -sea.unit, y: sea.floor }], [5000, { x: sea.x(0.11) }, OUT], ...leap(5200, 1500, 0.11, 0.5, high, 0), [8600, {}]);
    snail.face(1).walk(3300, 1700);
    recolor(snail, [[0, winter(1)], [5700, winter(1)], [6300, winter(0)], [8600, winter(0)]]);
    // Where they were pale, it is spring: the tulips of the sea come up.
    for (const [index, x] of [0.04, 0.2, 0.42, 0.58, 0.8, 0.96].entries()) {
      const tulip = sea.art('sponge-tulip', sea.size(index % 2 ? 0.34 : 0.4, 0.44, 0.13), 'foot', ['', 'filter:hue-rotate(48deg) saturate(1.25) brightness(1.75)', 'filter:hue-rotate(-28deg) saturate(0.85) brightness(1.2)'][index % 3]!, 4);
      const at = 5900 + index * 130;
      tulip.go([at, { x: sea.x(x), y: sea.floor + 3, s: 0 }], [at + 800, { s: 1.05 }, OUT], [at + 1000, { s: 1 }], [8600, {}]);
      tulip.does([{ transform: 'rotate(-2deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(-2deg)' }], 0, 2200 + index * 80, 4, 'ease-in-out');
      if (index % 2 === 0) sea.say('pluck', at + 200);
    }
    for (const who of [grumpy, pearl, snail]) who.hop(7000, 2, 10);
    sea.say('swish', 1500, 2550, 3700, 4700, 5300);
    sea.say('crackle', 700, 4200);
  }, random);
}

/* ---------- Passover: the water parts ---------- */

/** The way through the water, 100 x 100: a wall on each side, sand between them, and light at the far end. */
const PARTED = svg('0 0 100 100',
  '<defs><linearGradient id="part-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3ef"/><stop offset="1" stop-color="#fff1cf"/></linearGradient>' +
  '<linearGradient id="part-left" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1d6f9f"/><stop offset="1" stop-color="#7cc9e2"/></linearGradient>' +
  '<linearGradient id="part-right" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#1d6f9f"/><stop offset="1" stop-color="#7cc9e2"/></linearGradient>' +
  '<linearGradient id="part-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e3b6"/><stop offset="1" stop-color="#cdb98a"/></linearGradient></defs>' +
  '<path d="M4 0 H96 L58 62 H42 Z" fill="url(#part-sky)"/><path d="M42 62 H58 L92 100 H8 Z" fill="url(#part-sand)"/>' +
  '<path d="M3 0 C5 8 2 14 4 22 C6 34 3 46 5 58 C6 72 4 86 8 100 L42 62 C41 50 43 40 41.500 30 C41 20 34 8 30 0 Z" fill="url(#part-left)"/>' +
  '<path d="M97 0 C95 8 98 14 96 22 C94 34 97 46 95 58 C94 72 96 86 92 100 L58 62 C59 50 57 40 58.500 30 C59 20 66 8 70 0 Z" fill="url(#part-right)"/>' +
  '<g fill="none" stroke="#e9f8ff" stroke-linecap="round" vector-effect="non-scaling-stroke"><path d="M30 0 C34 8 41 20 41.500 30 C43 40 41 50 42 62 L8 100 M70 0 C66 8 59 20 58.500 30 C57 40 59 50 58 62 L92 100" stroke-width="0.9"/>' +
  '<path d="M12 12 C15 30 13 52 17 74 M22 10 C25 28 24 48 27 66 M33 18 C36 32 34 46 36 60 M88 12 C85 30 87 52 83 74 M78 10 C75 28 76 48 73 66 M67 18 C64 32 66 46 64 60" stroke-width="0.5" opacity="0.45"/></g>');

export function playPassoverSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 8000 }, (sea) => {
    const [parts, open] = [900, 2500];
    // The weed, the fish and the bubbles of every sea stay in the water: behind the way, which is dry.
    for (const each of sea.scene.children) (each as HTMLElement).style.zIndex = '3';
    const wide = Math.min(sea.width * 1.02, sea.floor * 1.5);
    stretch(sea.add(PARTED, wide, sea.floor, 'foot', 4)).go([parts, { x: sea.x(0.5), y: sea.floor, sx: 0.001, o: 0.6 }], [parts + 200, { sx: 0.04, o: 1 }, SOFT], [open, { sx: 1 }], [8600, {}]);
    const at = (share: number) => sea.x(0.5) + (share - 0.5) * wide;
    // They come from the far end, one after the other, and grow as they come near.
    for (const [index, who] of [sea.folk('snail', 0.74, 6), sea.folk('grumpy', 0.8, 6), sea.folk('pearl', 0.76, 6)].entries()) {
      const from = open + 100 + index * 850;
      const ends = [0.5, 0.26, 0.74][index]!;
      who.go(
        ...range(13, (step): Key => {
          const share = step / 12;
          const near = share ** 1.7;
          return [from + share * 3000, { x: at(lerp(0.5, ends, near)), y: sea.floor * lerp(0.63, index ? 0.985 : 0.93, near), s: lerp(0.16, 1, near), o: Math.min(1, share * 8) }];
        }),
        [8600, {}],
      );
      // Who set out first is nearest to us on the way; the snail cat stops a little farther back, and is then behind the two crabs.
      who.box.style.zIndex = String(9 - index);
      if (index === 0) animate(who.box, [{ zIndex: 9 }, { zIndex: 9, offset: 0.99, easing: 'step-end' }, { zIndex: 6 }], from, 3600);
      who.face(index === 2 ? -1 : 1).walk(from, 2900).breathe();
    }
    // The fish come to the walls from the water behind them, and look in.
    for (const [index, [x, up]] of ([[0.12, 0.3], [0.88, 0.36], [0.2, 0.5], [0.8, 0.56], [0.1, 0.66], [0.91, 0.72], [0.29, 0.4], [0.71, 0.42]] as const).entries()) {
      const side = x < 0.5 ? -1 : 1;
      const near = Math.abs(x - 0.5) * 2;
      const from = open + index * 260;
      const fish = sea.fish(index + 1, sea.unit * lerp(0.2, 0.62, near), 5);
      fish.go([from, { x: at(x) + side * wide * 0.14, y: sea.floor * (up + 0.02), o: 0 }], [from + 1300, { x: at(x), y: sea.floor * up, o: 0.92 }, OUT], [8600, {}]).face(side < 0 ? 1 : -1).swim(1500 + index * 70);
    }
    sea.say('rumble', parts);
    sea.say('gust', parts + 500);
    sea.say('pluck', open + 1200, open + 2600, open + 4000);
  }, random);
}

/* ---------- Songkran: water through a bubble of air ---------- */

const AIR = '<i style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 34% 28%, rgb(255 255 255 / 0.9) 0 5%, rgb(255 255 255 / 0.35) 9%, transparent 24%), radial-gradient(circle, rgb(222 244 255 / 0.62) 60%, rgb(255 255 255 / 0.85) 97%);border:3px solid rgb(255 255 255 / 0.9)"></i>';
const DROP = '<i style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%, #ffffff, #58c4f5 45%, #1879c4)"></i>';

export function playSongkranSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, {}, (sea) => {
    const big = Math.min(sea.width * 0.62, sea.room * 0.86);
    const [grown, bursts] = [1500, 5900];
    const middle = { x: sea.x(0.5), y: sea.floor - big * 0.49 };
    sea.stand(seaGrowth('jelly-blossom', 0.06, 0.16, 0), seaGrowth('jelly-blossom', 0.94, 0.16, 1));
    const air = sea.add(AIR, big, big, 'middle', 5);
    air.go([200, { x: sea.x(0.5), y: sea.floor, s: 0 }], [grown, { ...middle, s: 1 }, OUT], [bursts - 500, {}], [bursts, { s: 1.12 }, IN], [bursts + 90, { s: 1.3, o: 0 }]);
    air.does([{ transform: 'none' }, { transform: 'scale(1.03, 0.97)' }, { transform: 'scale(0.98, 1.02)' }, { transform: 'none' }], grown, 1100, 4, 'ease-in-out');
    // The grumpy one has found the only dry place in the sea.
    const crab = sea.folk('grumpy', Math.min(0.9, (big * 0.5) / sea.unit), 6);
    crab.go([500, { x: -sea.unit, y: sea.floor }], [2000, { x: sea.x(0.5) }, OUT], [bursts, {}], [bursts + 260, { y: sea.floor - sea.unit * 0.5, r: 18 }, OUT], [bursts + 700, { y: sea.floor, r: 0 }, IN], [8000, {}]).face(1).walk(500, 1400).fright(bursts, bursts + 1500).breathe();
    // On each side a fish with its mouth at the bubble. What one spits the other gets.
    const long = Math.min(sea.unit * 0.95, sea.width * 0.23);
    const lip = big * 0.42;
    const mouth = (side: number) => ({ x: middle.x + side * lip, y: middle.y - big * 0.16 });
    const pair = ([-1, 1] as const).map((side) => {
      const fish = sea.fish(side < 0 ? 2 : 4, long, 7);
      const place = { x: mouth(side).x + side * long * 0.47, y: mouth(side).y };
      fish.go([900, { x: side < 0 ? -long : sea.width + long, y: place.y }], [2100, place, OUT], [bursts, {}], [bursts + 500, { x: place.x + side * long * 0.4, r: side * 14 }, OUT], [bursts + 1000, { x: place.x + side * long * 0.1, r: 0 }, SOFT], [8000, {}]).face(side < 0 ? 1 : -1);
      return fish;
    });
    const shots = [[2400, -1], [3050, 1], [3700, -1], [4150, 1], [4600, -1], [4750, 1], [5200, -1], [5300, 1]] as const;
    for (const [at, side] of shots) {
      const [from, to] = [mouth(side), mouth(-side)];
      const [spits, wet] = side < 0 ? [pair[0]!, pair[1]!] : [pair[1]!, pair[0]!];
      spits.does([{ transform: 'none' }, { transform: 'scale(0.86, 1.14)', offset: 0.35 }, { transform: 'scale(1.1, 0.92)' }, { transform: 'none' }], at - 240, 480);
      wet.does([{ transform: 'none' }, { transform: `translateX(${-side * 9}%) rotate(${-side * 10}deg)` }, { transform: 'none' }], at + 620, 300);
      for (const index of range(11, (each) => each)) {
        const size = big * lerp(0.03, 0.06, random());
        const high = big * lerp(0.19, 0.25, random());
        const starts = at + index * 26;
        sea.add(DROP, size, size, 'middle', 6).go(
          [starts - 1, { ...from, o: 0 }], [starts, { o: 1 }],
          ...range(8, (step): Key => {
            const share = (step + 1) / 8;
            return [starts + share * 620, { x: lerp(from.x, to.x, share), y: from.y - 4 * share * (1 - share) * high }];
          }),
          [starts + 780, { y: from.y + big * 0.05, o: 0 }],
        );
      }
      sea.say('splash', at + 560);
    }
    // And then nobody is dry.
    sea.ring(middle.x, middle.y, bursts + 60, big * 1.9, '255 255 255', 900);
    for (const index of range(5, (each) => each)) sea.bubbles(middle.x + (index - 2) * big * 0.2, middle.y + big * 0.2, bursts + 60 + index * 30, 6, big * 0.05);
    const others = [sea.folk('pearl', 0.66, 6).face(1), sea.folk('snail', 0.62, 6).face(-1)];
    for (const [index, who] of others.entries()) {
      const side = index ? 1 : -1;
      who.go([bursts - 400, { x: side < 0 ? -sea.unit : sea.width + sea.unit, y: sea.floor }], [bursts + 900, { x: sea.x(0.5 + side * 0.33) }, OUT], [8000, {}]).walk(bursts - 400, 1300).hop(bursts + 950, 2, 14);
    }
    sea.say('pop', bursts);
  }, random);
}

/* ---------- Hanami: only look up ---------- */

export function playHanamiSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Hanami!', words: 'is-hanami-words', wordsAt: 5200, ms: 8000 }, (sea) => {
    const lands = 4700;
    sea.stand(xenia(0.17, 0.86), xenia(0.85, 0.78, true));
    // Each comes, leans back into the sand, and looks up. Nothing else is to be done.
    const rest = [
      { who: sea.folk('grumpy', 0.84, 6), x: 0.27, lean: -26, way: 1 as const },
      { who: sea.folk('snail', 0.72, 6), x: 0.55, lean: -14, way: 1 as const },
      { who: sea.folk('pearl', 0.78, 6), x: 0.8, lean: 26, way: -1 as const },
    ];
    for (const [index, { who, x, lean, way }] of rest.entries()) {
      const from = 200 + index * 260;
      const side = way === 1 ? -1 : 1;
      who.go([from, { x: side < 0 ? -sea.unit * (1 + index) : sea.width + sea.unit, y: sea.floor }], [from + 1400, { x: sea.x(x) }, OUT], [from + 1600, {}], [from + 2300, { r: lean, y: sea.floor + 3 }, SOFT], [8600, {}]);
      who.face(way).walk(from, 1300).breathe(3000);
      sea.puff(sea.x(x) - way * who.width * 0.3, sea.floor, from + 2200, sea.unit * 0.2, '#e9dcb4', 5);
    }
    const falls = (size: number, from: number, ms: number, x: number, to: number, look: number, z: number) => {
      const flake = sea.add(petal(look), size, size, 'middle', z);
      const [turn, swing] = [random() * 360, sea.width * lerp(0.02, 0.05, random())];
      return flake.along(from, ms, (share) => ({ x: x + Math.sin(share * 9 + turn) * swing * (1 - share * 0.6), y: lerp(sea.y(1.05), to, share), r: turn + Math.sin(share * 8) * 60, o: Math.min(1, share * 9) }), 18);
    };
    for (const index of range(26, (each) => each)) {
      const size = sea.unit * lerp(0.08, 0.15, random());
      falls(size, 500 + index * 170, 4200 + random() * 900, sea.width * ((index * 7) % 26 + 0.5) / 26, sea.floor - random() * 8, index, index % 3 ? 4 : 7);
    }
    // One large petal comes down on the grumpy one, between the eyes. He looks at it. It may stay.
    const [grumpy] = rest;
    const face = { x: sea.x(grumpy!.x) - grumpy!.who.height * 0.3, y: sea.floor - grumpy!.who.height * 0.8 };
    const size = sea.unit * 0.22;
    const last = sea.add(petal(1), size, size, 'middle', 8);
    last.go(
      ...range(13, (step): Key => {
        const share = step / 12;
        return [1900 + share * (lands - 1900), { x: face.x + Math.sin((1 - share) * 8) * sea.unit * 0.5 * (1 - share), y: lerp(sea.y(1), face.y, share), r: Math.sin((1 - share) * 7) * 50 - 20, o: Math.min(1, share * 8) }];
      }),
      [8600, {}],
    );
    grumpy!.who.does([{ transform: 'none' }, { transform: 'scale(1.03, 0.95)' }, { transform: 'none' }], lands, 360).mood('grumpy-soft', lands + 500, 8600);
    rest[1]!.who.shutEyes(3000, 8600);
    sea.say('pluck', 1800, 2900, lands, 5900);
  }, random);
}

/* ---------- Vesak: lotus lights on the surface, seen from below ---------- */

/** A beam that comes down from a light, 100 x 100: narrow above, wide below, gone before it is at the floor. */
const beam = (index: number): string => svg('0 0 100 100', `<defs><linearGradient id="vesak-beam-${index}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0.62"/><stop offset="0.6" stop-color="#ffe2b0" stop-opacity="0.24"/><stop offset="1" stop-color="#ffe2b0" stop-opacity="0"/></linearGradient></defs><path d="M42 0 H58 L96 100 H4 Z" fill="url(#vesak-beam-${index})"/>`);

export function playVesakSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 8000 }, (sea) => {
    sea.dark('8 14 48', 0.6, 3);
    const lights = sea.width < sea.room * 1.3 ? [[0.5, 0.92], [0.2, 0.86], [0.8, 0.87]] : [[0.5, 0.92], [0.27, 0.88], [0.73, 0.87], [0.08, 0.93], [0.92, 0.92]];
    const tall = sea.size(0.24, 1, 0.24);
    for (const [index, [x, up]] of lights.entries()) {
      const at = 900 + index * 850;
      const [cx, cy] = [sea.x(x!), sea.y(up!)];
      const long = cy < sea.floor ? sea.floor - cy : 1;
      stretch(sea.add(beam(index), tall * 2.4, long, 'foot', 4)).go([at + 700, { x: cx, y: sea.floor, o: 0 }], [at + 2600, { o: 1 }, SOFT], [8600, {}]);
      sea.light(tall * 2.6, '255 224 150', 0.7, 4).go([at, { x: cx, y: cy, o: 0, s: 0.4 }], [at + 2000, { o: 1, s: 1 }, SOFT], [8600, {}]);
      // It is a bud at first, and opens slowly.
      const lotus = sea.art('jelly-blossom', tall, 'middle', ['', 'filter:saturate(0.55) brightness(1.3)', 'filter:hue-rotate(-24deg) brightness(1.1)'][index % 3]!, 5);
      lotus.go([200 + index * 120, { x: cx, y: cy, sx: 0.36, sy: 0.7, o: 0 }], [at, { o: 0.85 }], [at + 2200, { sx: 1, sy: 1, o: 1 }, SOFT], [8600, {}]);
      lotus.does([{ transform: 'translateY(-2%)' }, { transform: 'translateY(2%)' }, { transform: 'translateY(-2%)' }], 0, 4200, 3, 'ease-in-out');
      sea.say('candle', at + 300);
    }
    // They come quietly, and sit in the light.
    for (const [index, { who, x, way }] of [{ who: sea.folk('snail', 0.76), x: 0.5, way: 1 as const }, { who: sea.folk('grumpy', 0.8), x: 0.2, way: 1 as const }, { who: sea.folk('pearl', 0.76), x: 0.8, way: -1 as const }].entries()) {
      const from = 600 + index * 600;
      who.go([from, { x: way === 1 ? -sea.unit : sea.width + sea.unit, y: sea.floor }], [from + 2600, { x: sea.x(x) }, OUT], [8600, {}]).face(way).walk(from, 2200).breathe(3400);
      who.shutEyes(4600 + index * 300, 8600);
    }
    sea.say('hum', 3600);
  }, random);
}

/* ---------- Mother's Day: one is missing ---------- */

const LITTLE_TINTS = ['', 'filter:hue-rotate(50deg)', 'filter:hue-rotate(-60deg)', 'filter:hue-rotate(110deg)', 'filter:hue-rotate(170deg)', 'filter:hue-rotate(-110deg)'] as const;

export function playMothersSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Mother’s Day!', words: 'is-mothers', wordsAt: 5700, ms: 8000 }, (sea) => {
    const [first, every, gap] = [1700, 380, 3];
    const spots = 6;
    const counted = (index: number) => first + index * every;
    const [worries, found, jumps] = [counted(spots) + 100, 5000, 5900];
    const tall = Math.min(sea.room * 0.52, (sea.width * 0.62) / artWide('octopus'));
    const small = Math.min(tall * 0.32, (sea.width * 0.15) / artWide('octopus'));
    const foot = sea.y(0.2);
    sea.stand(seaGrowth('anemone-plume', 0.06, 0.4, 0), seaGrowth('sea-lily', 0.94, 0.46, 1));
    const mother = sea.art('octopus', tall, 'foot', '', 5);
    const head = foot - tall * 0.93;
    mother.mood('octo-wide', worries, found - 60).mood('octo-tender', found + 60, 8600);
    // Whoever looks at her sees at once where the sixth one is.
    const lost = sea.art('octopus', small, 'foot', LITTLE_TINTS[gap]!, 6);
    mother.go([0, { x: sea.x(0.5), y: foot, o: 0 }], [400, { o: 1 }], [8600, {}]);
    const row = (index: number) => sea.x(0.5 + ((index - (spots - 1) / 2) / spots) * Math.min(0.96, (small * artWide('octopus') * 1.12 * spots) / sea.width));
    lost.go([0, { x: sea.x(0.5), y: head, o: 0 }], [400, { o: 1 }], [found, {}], [found + 200, { y: head - small * 0.5 }, OUT], [found + 400, { y: head }, IN], [jumps, {}], [jumps + 350, { x: (sea.x(0.5) + row(gap)) / 2, y: head - small * 0.7, r: 160 }, OUT], [jumps + 800, { x: row(gap), y: sea.floor, r: 360 }, IN], [8600, {}]);
    lost.does([{ transform: 'none' }, { transform: 'rotate(6deg) scale(1.04, 0.96)' }, { transform: 'none' }, { transform: 'rotate(-6deg) scale(1.04, 0.96)' }, { transform: 'none' }], 1000, 800, 5, 'ease-in-out');
    // She leans to each one she counts.
    const lean = (index: number) => `rotate(${((index - 2.5) * 3.2).toFixed(1)}deg)`;
    mother.does([{ transform: 'none' }, ...range(spots, (index) => ({ transform: lean(index) })), { transform: 'none' }], first - every, every * (spots + 1), 1, 'linear');
    mother.does([{ transform: 'none' }, { transform: 'rotate(-13deg) scale(1.02, 0.98)' }, { transform: 'rotate(-13deg)' }, { transform: 'rotate(13deg) scale(1.02, 0.98)' }, { transform: 'rotate(13deg)' }, { transform: 'none' }], worries, found - worries - 100, 1, 'ease-in-out');
    mother.does([{ transform: 'none' }, { transform: 'scale(0.95, 1.07)' }, { transform: 'scale(1.05, 0.95)' }, { transform: 'none' }], found, 600);
    for (const index of range(spots, (each) => each)) {
      if (index === gap) {
        // An empty place: only a ring on the sand answers.
        sea.ring(row(index), sea.floor - small * 0.4, counted(index), small * 1.5, '255 255 255', 1100);
        continue;
      }
      const little = sea.art('octopus', small, 'foot', LITTLE_TINTS[index]!, 6);
      const from = 300 + index * 110;
      little.go([from, { x: index < 3 ? -small * 2 : sea.width + small * 2, y: sea.floor }], [from + 900, { x: row(index) }, OUT], [8600, {}]);
      little.hop(counted(index), 1, 46, 420).hop(jumps + 800, 3, 26, 420);
      // While she looks for it they all look up. They know.
      little.does([{ transform: 'none' }, { transform: `rotate(${(2.5 - index) * 5}deg) scale(0.96, 1.06)`, offset: 0.25 }, { transform: `rotate(${(2.5 - index) * 5}deg) scale(0.96, 1.06)`, offset: 0.8 }, { transform: 'none' }], worries, found - worries, 1, 'ease-in-out');
      sea.say('pluck', counted(index));
    }
    // Her heart is full.
    for (const index of range(9, (each) => each)) {
      const [from, side] = [found + 300 + index * 180, (index % 2 ? 1 : -1) * lerp(0.08, 0.36, random())];
      sea.art('jelly-heart', sea.unit * lerp(0.24, 0.44, random()), 'middle', '', 4)
        .go([from, { x: sea.x(0.5), y: foot - tall * 0.7, s: 0.1, o: 0 }], [from + 300, { s: 0.6, o: 1 }], [from + 2200, { x: sea.x(0.5 + side), y: sea.y(lerp(0.62, 0.95, random())), s: 1 }, OUT], [8600, {}]);
    }
    sea.say('squeak', found);
    sea.say('jingle', jumps + 800);
  }, random);
}

/* ---------- Memorial Day: a wreath on the water ---------- */

/** A wreath that lies on the surface, seen from a little below, 200 x 70: green leaves, and red flowers all round. */
const AFLOAT = svg('-100 -35 200 70', (() => {
  const spot = (index: number, count: number) => {
    const turn = (index / count) * Math.PI * 2;
    return { x: Math.cos(turn) * 74, y: Math.sin(turn) * 20, turn, near: Math.sin(turn) };
  };
  const leaves = range(34, (index) => spot(index, 34)).map(({ x, y, turn }, index) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="15" ry="5.500" transform="rotate(${((turn * 180) / Math.PI + (index % 2 ? 50 : 115)).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${index % 2 ? '#2f6a3a' : '#437f46'}" stroke="#1d4225" stroke-width="1"/>`).join('');
  const flowers = range(12, (index) => spot(index + 0.5, 12)).sort((a, b) => a.near - b.near).map(({ x, y, near }) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(0.86 + near * 0.16).toFixed(2)})"><path d="M-12 -2 C-13 -10 -4 -12 0 -8 C4 -12 13 -10 12 -2 C13 6 5 9 0 6 C-5 9 -13 6 -12 -2 Z" fill="#cf2b2b" stroke="#7c1414" stroke-width="1.300"/><circle cy="-1.500" r="3.400" fill="#22180f"/></g>`).join('');
  return leaves + flowers;
})());

export function playMemorialSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Thank you for your service', line: 'We remember you', words: 'is-memorial', wordsAt: 5400, ms: 8400 }, (sea) => {
    const wide = Math.min(sea.width * 0.42, sea.room * 0.62);
    const top = sea.y(0.86);
    // The surface, and the light that comes down round the wreath.
    const surface = sea.add('<i style="position:absolute;inset:0;background:linear-gradient(rgb(230 246 255 / 0.55), rgb(230 246 255 / 0.12) 22%, transparent)"></i>', sea.width * 1.02, sea.room * 0.3, 'middle', 3);
    surface.go([0, { x: sea.x(0.5), y: top + sea.room * 0.15, o: 0 }], [700, { o: 1 }], [9000, {}]);
    sea.add('<i style="position:absolute;inset:0;clip-path:polygon(28% 0, 72% 0, 100% 100%, 0 100%);background:linear-gradient(rgb(255 250 226 / 0.5), transparent)"></i>', wide * 1.7, sea.floor - top, 'foot', 4)
      .go([1500, { x: sea.x(0.5), y: sea.floor, o: 0 }], [3200, { o: 1 }, SOFT], [9000, {}]);
    const wreath = sea.add(AFLOAT, wide, wide * 0.35, 'middle', 5);
    wreath.go([500, { x: sea.x(0.5), y: top - sea.room * 0.1, o: 0 }], [1500, { y: top, o: 1 }, OUT], [9000, {}]);
    wreath.does([{ transform: 'rotate(-1.200deg)' }, { transform: 'translateY(6%) rotate(1.200deg)' }, { transform: 'rotate(-1.200deg)' }], 0, 3800, 3, 'ease-in-out');
    sea.ring(sea.x(0.5), top, 1400, wide * 1.8, '255 255 255', 2000);
    // One after the other: it comes, bows its head, and stays. Nobody hurries and nobody plays.
    const long = sea.unit * 0.9;
    const turtle = sea.art('turtle', long / artWide('turtle'), 'middle', '', 5);
    const guests: { who: Actor; from: number; x: number; y: number; way: 1 | -1; bow: number }[] = [
      { who: sea.folk('grumpy', 0.76), from: 1500, x: 0.2, y: sea.floor, way: 1, bow: 7 },
      { who: turtle, from: 2100, x: 0.2, y: sea.y(0.52), way: 1, bow: 9 },
      { who: sea.folk('pearl', 0.72), from: 2700, x: 0.8, y: sea.floor, way: -1, bow: -7 },
      { who: sea.art('seahorse-plain', sea.unit * 0.74, 'middle', '', 5), from: 3300, x: 0.83, y: sea.y(0.54), way: -1, bow: -10 },
      { who: sea.folk('snail', 0.7), from: 3700, x: 0.5, y: sea.floor, way: 1, bow: 4 },
    ];
    for (const { who, from, x, y, way, bow } of guests) {
      const edge = way === 1 ? -sea.unit * 1.2 : sea.width + sea.unit * 1.2;
      who.go([from, { x: edge, y }], [from + 1900, { x: sea.x(x) }, OUT], [from + 2300, {}], [from + 3100, { r: bow }, SOFT], [9000, {}]);
      who.face(way);
      if (who.folk) who.walk(from, 1700).breathe(3600).shutEyes(from + 2500, 9000);
      else who.does([{ transform: 'translateY(-2%)' }, { transform: 'translateY(2%)' }, { transform: 'translateY(-2%)' }], 0, 3400, 3, 'ease-in-out');
    }
    sea.say('candle', 1500, 5300);
  }, random);
}
