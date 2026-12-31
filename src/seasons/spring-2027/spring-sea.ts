/**
 * Four of spring's holidays under the sea, each with a story of its own (docs/superpowers/specs/2026-12-27-sea-stories-design.md):
 * Valentine's Day, Presidents' Day, St. Patrick's Day and Easter. What stands there is the sea's own: roses are anemones,
 * hearts small jellies, eggs a cowrie, an urchin's shell and a sponge.
 */
import { lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { SEA_FOLK } from '../../ui/reef';
import { paintedHat, seaArt, seaDrift, seaGlow, seaGrowth, type SeaArt } from '../../ui/sea-art';
import type { Random } from '../../ui/season-kit';
import { playSeaStory, type Actor } from '../../ui/sea-story';
import { IN, OUT, SOFT, type Key } from '../../ui/track';

const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));

/* ---------- Valentine's Day: too shy to look ---------- */

export function playValentineSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Valentine’s Day!', words: 'is-valentine', wordsAt: 4600 }, (sea) => {
    const [shy, bump, look] = [2300, 4100, 4500];
    sea.stand(seaGrowth('anemone-plume', 0.05, 0.3, 0), seaGrowth('anemone-plume', 0.95, 0.32, 1, 'filter:hue-rotate(-12deg) saturate(1.2)'));
    const pair = [
      { who: sea.folk('grumpy', 1), side: -1 as const, style: '' },
      { who: sea.folk('pearl', 1), side: 1 as const, style: 'filter:hue-rotate(-18deg) saturate(0.85) brightness(1.18)' },
    ];
    for (const { who, side, style } of pair) {
      const front = -side as 1 | -1;
      // Each holds a rose of the sea before itself. It is on the crab, so it turns with it.
      const rose = SEA_FOLK[who.folk!].looks === 1 ? 'left:74%' : 'left:-16%';
      who.wear(`<div style="position:absolute;${rose};bottom:12%;width:42%;height:78%">${seaArt('rose-anemone', style)}</div>`);
      const close = who.width * 0.46;
      const mid = sea.x(0.5);
      who.go(
        [200, { x: mid + side * (sea.width / 2 + sea.unit), y: sea.floor }],
        [shy - 300, { x: mid + side * (close + sea.unit * 0.62) }, OUT],
        [shy + 700, {}],
        // Backwards, one small step after the other.
        ...range(5, (step): Key => [shy + 940 + step * 200, { x: mid + side * lerp(close + sea.unit * 0.62, close + sea.unit * 0.04, (step + 1) / 5) }, SOFT]),
        [bump, { x: mid + side * close * 0.9 }, IN],
        [bump + 200, { x: mid + side * (close + sea.unit * 0.24) }, OUT],
        [look + 500, {}],
        [look + 1000, { x: mid + side * close * 1.12 }, SOFT],
        [8000, {}],
      );
      // They turn away before they are near, and look at each other only after the bump.
      who.face(front, shy, look).walk(200, 1700).walk(shy + 740, 1000).hop(bump, 1, 26, 380).fright(bump, look + 480).mood(who.folk === 'grumpy' ? 'grumpy-soft' : 'pearl-pleased', look + 420, 8200).breathe();
    }
    sea.bubbles(sea.x(0.5), sea.floor - sea.unit * 0.8, bump, 8, 11);
    // Small jellies with a heart for a bell come up from between them.
    for (const index of range(11, (each) => each)) {
      const tall = sea.unit * lerp(0.26, 0.5, random());
      const [from, side] = [look + 500 + index * 190, (index % 2 === 0 ? -1 : 1) * lerp(0.04, 0.4, random())];
      sea.art('jelly-heart', tall, 'middle', index % 3 === 1 ? 'filter:hue-rotate(-12deg) saturate(0.8) brightness(1.15)' : '')
        .go([from, { x: sea.x(0.5), y: sea.floor - sea.unit * 0.7, s: 0.1, o: 0 }], [from + 300, { s: 0.7, o: 1 }], [from + 2300, { x: sea.x(0.5 + side), y: sea.y(lerp(0.6, 0.95, random())), s: 1 }, OUT], [8400, { y: sea.y(1) }])
        .does([{ transform: 'none' }, { transform: 'scale(1.1, 0.88)' }, { transform: 'none' }], 0, 900 + index * 30, 11, 'ease-in-out');
    }
    sea.say('pluck', 700, 1300, 1900, look + 700, look + 1000, look + 1300, look + 1600);
    sea.say('thud', bump);
  }, random);
}

/* ---------- Presidents' Day: a school poses as the head on a coin ---------- */

/** The outline of a head that looks to our right, with a tail of hair: across and up, in a box of one by one. The place of the nose is NOSE. */
const HEAD = [
  [0.17, 0.05], [0.29, 0.03], [0.41, 0.02], [0.53, 0.02], [0.65, 0.05], [0.6, 0.15], [0.57, 0.25], [0.67, 0.28], [0.79, 0.31], [0.84, 0.39], [0.77, 0.47],
  [0.77, 0.66], [0.79, 0.75], [0.74, 0.84], [0.64, 0.91], [0.52, 0.94], [0.4, 0.92], [0.3, 0.86], [0.23, 0.77], [0.21, 0.67], [0.24, 0.57], [0.27, 0.47],
  [0.17, 0.44], [0.12, 0.35], [0.2, 0.31], [0.29, 0.37], [0.27, 0.26], [0.22, 0.15],
] as const;
const NOSE = [0.86, 0.575] as const;
const EYE = [0.65, 0.65] as const;

export function playPresidentsSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Presidents’ Day!', words: 'is-presidents', wordsAt: 5700 }, (sea) => {
    const right = 5200;
    const size = Math.min(sea.room * 0.74, sea.width * 0.92);
    const [left, foot] = [sea.x(0.5) - size / 2, sea.y(0.2)];
    const at = ([x, y]: readonly [number, number]) => ({ x: left + size * x, y: foot - size * y });
    const long = size * 0.125;
    const folk = [sea.folk('grumpy', 0.72).face(1), sea.folk('snail', 0.66).face(-1)];
    for (const [index, who] of folk.entries()) {
      who.go([100 + index * 200, { x: index ? sea.width + sea.unit : -sea.unit, y: sea.floor }], [1300 + index * 200, { x: sea.x(index ? 0.86 : 0.13) }, OUT], [8000, {}]);
      who.walk(100 + index * 200, 1200).lookUp(1700, 7200, index ? 8 : -8);
    }
    for (const [index, spot] of [...HEAD, EYE].entries()) {
      const next = HEAD[(index + 1) % HEAD.length]!;
      const last = HEAD[(index + HEAD.length - 1) % HEAD.length]!;
      const eye = index === HEAD.length;
      // Each lies along the line: nose to the tail of the one before it.
      const turn = eye ? 0 : (Math.atan2(-(next[1] - last[1]), next[0] - last[0]) * 180) / Math.PI;
      const from = 200 + index * 34;
      const wait = { x: -long * 2 - random() * sea.width * 0.3, y: sea.y(lerp(0.35, 0.9, random())), r: 0 };
      const crowd = { x: sea.x(0.5) + (random() - 0.5) * size * 0.8, y: sea.y(0.6) + (random() - 0.5) * size * 0.5, r: 0 };
      sea.fish(1, eye ? long * 0.8 : long)
        .go([from, wait], [from + 1200, crowd, OUT], [from + 1500, {}], [from + 2100, { ...at(spot), r: turn }, SOFT], [right + 150, {}], [right + 330, { s: 1.16 }, OUT], [right + 600, { s: 1 }], [8200, {}])
        .swim(700 + (index % 5) * 60);
    }
    // One small blue fish never knows its place: on top of the head, behind it, under the chin.
    const wrong = [[0.5, 1.04], [0.06, 0.62], [0.9, 0.24]] as const;
    const small = sea.fish(5, long * 1.25, 7);
    small.go(
      [900, { x: -long * 3, y: sea.y(0.5) }],
      [2300, { ...at(wrong[0]), r: 0 }, OUT],
      [2850, {}],
      [3250, { ...at(wrong[1]), r: -90 }, SOFT],
      [3750, {}],
      [4200, { ...at(wrong[2]), r: 30 }, SOFT],
      [4650, {}],
      [right, { ...at(NOSE), r: 0 }, SOFT],
      [8200, {}],
    ).swim(420);
    for (const wait of [0, 220]) sea.ring(sea.x(0.5), foot - size * 0.5, right + 100 + wait, size * 1.35, '255 214 90', 1500);
    for (const who of folk) who.hop(right + 2050, 2, 12);
    sea.say('snare', 1800, 2030, 2260);
    sea.say('squeak', 2500, 3400, 4350);
    sea.say('jingle', right + 100);
  }, random);
}

/* ---------- St. Patrick's Day: the last coin has a house on ---------- */

export function playPatrickSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy St. Patrick’s Day!', words: 'is-patrick', wordsAt: 5400, ms: 8000 }, (sea) => {
    seaDrift(sea.scene, sea.view, sea.floor, sea.room, random, [{ name: 'weed-clover' }, { name: 'weed-clover', style: 'filter:hue-rotate(-14deg) brightness(1.15)' }], { count: 12, size: [0.045, 0.075], band: [0.4, 0.95], sink: [0.05, 0.2], turn: 28 });
    const coin = sea.unit * 0.3;
    const [first, last, start, stop] = [0.14, 0.52, 1300, 4300];
    const crab = sea.folk('grumpy', 1, 6, paintedHat('hat-green')).face(1);
    const reach = crab.width * 0.42;
    const count = 5;
    /** When the crab is at this coin. */
    const when = (index: number) => lerp(start, stop, (index + 1) / count);
    const spot = (index: number) => sea.x(lerp(first, last, index / (count - 1)));
    crab.go(
      [200, { x: -sea.unit, y: sea.floor }],
      [start, { x: spot(0) - reach - sea.unit * 0.35 }],
      ...range(count, (index): Key[] => [[when(index) - 110, { x: spot(index) - reach }, SOFT], [when(index), {}]]).flat(),
      [4700, {}],
      [5000, { x: spot(count - 1) }, SOFT],
      [5900, {}],
      [7600, { x: sea.x(0.62) }, SOFT],
      [8400, {}],
    ).walk(200, 1100);
    for (const index of range(count, (each) => each)) {
      crab.does([{ transform: 'none' }, { transform: 'rotate(9deg)', offset: 0.5 }, { transform: 'none' }], when(index) - 200, 360);
      // It throws each one on its back, where the heap grows.
      sea.art('coin-gold', coin, 'middle', '', 7)
        .go([0, { x: spot(index), y: sea.floor - coin * 0.42, o: 0 }], [500 + index * 120, { o: 1 }], [when(index), {}], [when(index) + 170, { x: spot(index) - reach * 0.7, y: sea.floor - crab.height * 1.35, ry: 180 }, OUT], [when(index) + 330, { x: spot(index) - reach * 1.1, y: sea.floor - crab.height * 0.7, ry: 360, s: 0.7 }, IN], [when(index) + 380, { o: 0 }]);
      sea.ring(spot(index), sea.floor - coin * 0.4, 500 + index * 120, coin * 2, '255 226 140', 700);
      sea.say('coin', when(index));
    }
    // One more shines a little further on. It is on the snail cat's shell, and she has other plans.
    const snail = sea.folk('snail', 0.9, 5).face(1);
    snail.wear(`<div style="position:absolute;left:17%;top:22%;width:23%;aspect-ratio:1">${seaGlow('255 226 140', 'inset:-50%', 0.7)}${seaArt('coin-gold', 'position:relative')}</div>`);
    snail.go([300, { x: sea.x(0.82), y: sea.floor, o: 0 }], [800, { o: 1 }], [5200, {}], [8200, { x: sea.width + snail.width * 0.4 }, IN]).walk(5200, 3000);
    snail.does([{ transform: 'none' }, { transform: 'translateY(-8%) rotate(-3deg)' }, { transform: 'none' }], 4950, 300).mood('snail-sly', 4600, 8400);
    // It reaches for it, and again, and then it only looks after it.
    for (const time of [5050, 5450]) crab.does([{ transform: 'none' }, { transform: 'translateY(-10%) rotate(12deg)' }, { transform: 'none' }], time, 340);
    crab.walk(5900, 1500);
    sea.bubbles(sea.x(0.62) + reach, sea.floor - crab.height * 0.7, 7000, 3, 12);
    sea.say('fiddle', 1500, 1840, 2520, 2860, 3540, 3880, 5600, 5940, 6280, 6620);
    sea.say('squeak', 4950);
  }, random);
}

/* ---------- Easter: eggs that look like pebbles ---------- */

const GREY = 'grayscale(0.92) brightness(0.86)';
const EGGS: readonly { name: SeaArt; at: number; tint: string }[] = [
  { name: 'egg-cowrie', at: 0.1, tint: '' },
  { name: 'egg-urchin', at: 0.27, tint: 'hue-rotate(-95deg)' },
  { name: 'egg-sponge', at: 0.43, tint: '' },
  { name: 'egg-cowrie', at: 0.6, tint: 'hue-rotate(170deg)' },
  { name: 'egg-urchin', at: 0.76, tint: '' },
];

export function playEasterSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 8000 }, (sea) => {
    const tall = Math.min(sea.room * 0.2, sea.width * 0.15);
    const [start, step] = [1500, 620];
    // Pebbles lie between the eggs, as grey as they are.
    for (const at of [0.02, 0.18, 0.35, 0.52, 0.68, 0.97]) {
      const wide = tall * lerp(0.5, 0.85, random());
      sea.add('<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M3 38 C-1 20 12 5 30 4 C49 3 61 20 57 38 Z" fill="#8b8f92" stroke="#54595d" stroke-width="2.5"/><path d="M14 18 C19 11 27 9 34 10" fill="none" stroke="#b9bdbf" stroke-width="4" stroke-linecap="round"/></svg>', wide, wide * 0.66, 'foot', 4).go([0, { x: sea.x(at), y: sea.floor + 1, o: 0 }], [400, { o: 1 }]);
    }
    const nest = { x: sea.x(0.9), y: sea.floor };
    /** An egg, grey first; its color comes over it at `at`. */
    const egg = (name: SeaArt, x: number, tint: string, height: number, at: number): Actor => {
      const one = sea.art(name, height, 'foot', `filter:${GREY}`, 5);
      one.wear(`<div class="egg-color" style="position:absolute;inset:0;opacity:0">${seaArt(name, tint ? `filter:${tint}` : '')}</div>`);
      one.box.querySelector<HTMLElement>('.egg-color')!.animate?.([{ opacity: 0 }, { opacity: 1 }], { delay: at, duration: 260, fill: 'both' });
      return one.go([0, { x, y: sea.floor + 2, o: 0 }], [400, { o: 1 }], [8400, {}]).hop(at, 1, 24, 380);
    };
    for (const [index, { name, at, tint }] of EGGS.entries()) {
      const found = start + index * step;
      egg(name, sea.x(at), tint, tall, found);
      sea.ring(sea.x(at), sea.floor - tall * 0.5, found, tall * 2.4, '255 246 200', 900);
      sea.say('pop', found);
    }
    // The pearl crab hunts, touches each one and goes on; the snail cat comes behind and looks at every one of them.
    const pearl = sea.folk('pearl', 0.86, 7).face(1);
    pearl.go([200, { x: -sea.unit, y: sea.floor }], ...EGGS.map(({ at }, index): Key => [start + index * step - 40, { x: sea.x(at) - sea.unit * 0.3 }, SOFT]), [start + 5 * step, { x: sea.x(0.9) - sea.unit * 0.62 }, SOFT], [8400, {}]).walk(200, 4200);
    const snail = sea.folk('snail', 0.7, 6).face(1);
    snail.go([1500, { x: -sea.unit, y: sea.floor }], [5400, { x: sea.x(0.44) }, OUT], [8400, {}]).walk(1500, 3900).lookUp(6000, 8200, -7);
    // The last one is not found: it hatches.
    const [knocks, opens] = [start + 5 * step + 100, 5800];
    const big = tall * 1.35;
    const halves = ['polygon(0 0,100% 0,100% 46%,82% 56%,64% 44%,46% 57%,28% 45%,12% 56%,0 47%)', 'polygon(0 47%,12% 56%,28% 45%,46% 57%,64% 44%,82% 56%,100% 46%,100% 100%,0 100%)'].map((clip, index) => {
      const half = sea.art('egg-sponge', big, 'foot', `filter:${GREY}`, index ? 7 : 6);
      half.wear(`<div class="egg-color" style="position:absolute;inset:0">${seaArt('egg-sponge', 'filter:hue-rotate(-42deg)')}</div>`);
      half.box.querySelector('.egg-color')!.animate?.([{ opacity: 0 }, { opacity: 1 }], { delay: knocks, duration: opens - knocks, fill: 'both' });
      half.box.style.clipPath = index ? 'inset(-100% -100% 0 -100%)' : 'none';
      half.body.style.clipPath = clip;
      return half;
    });
    const rock = range(4, (time): Key[] => [[knocks + time * 210, { r: time % 2 ? 7 : -7 }], [knocks + time * 210 + 105, { r: 0 }]]).flat();
    halves[1]!.go([0, { ...nest, o: 0 }], [400, { o: 1 }], ...rock, [8400, { r: 0 }]);
    halves[0]!.go([0, { ...nest, o: 0 }], [400, { o: 1 }], ...rock, [opens, { r: 0 }], [opens + 260, { x: nest.x + big * 0.3, y: nest.y - big * 0.5, r: 40 }, OUT], [opens + 800, { x: nest.x + big * 0.75, y: nest.y + big * 0.28, r: 100 }, IN], [8400, {}]);
    // It stays small, and does a round for those who came.
    const baby = sea.art('seahorse-plain', tall * 1.15, 'middle', '', 6).face(-1);
    baby.wear(seaGlow('255 246 200', 'inset:-70%', 0.5), false);
    baby.go(
      [opens - 60, { x: nest.x, y: nest.y - big * 0.4, s: 0.3, o: 0 }],
      [opens + 60, { o: 1 }],
      [opens + 600, { y: nest.y - big * 1.5, s: 1 }, OUT],
      [opens + 1300, { x: sea.x(0.72), y: sea.y(0.62), r: -8 }, SOFT],
      [opens + 2000, { x: sea.x(0.52), y: sea.y(0.5), r: 5 }, SOFT],
      [8600, { x: sea.x(0.5), y: sea.y(0.56), r: 0 }, SOFT],
    ).swim(760);
    pearl.hop(opens + 500, 3, 14);
    sea.bubbles(nest.x, nest.y - big * 0.6, opens, 6, 9);
    sea.stand(seaGrowth('sea-fan', 0.98, 0.24));
    sea.say('rattle', knocks, knocks + 420);
    sea.say('cheep', opens + 200, opens + 900);
  }, random);
}
