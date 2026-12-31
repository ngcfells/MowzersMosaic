/**
 * Six of fall's holidays under the sea, each with a story of its own (docs/superpowers/specs/2026-12-27-sea-stories-design.md):
 * Fall itself, Labor Day, Rosh Hashanah, the Mid-Autumn Festival, Chuseok and Thanksgiving. The other seven are in lamp-sea.ts.
 */
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { artWide, paintedHat, seaArt, seaPile } from '../../ui/sea-art';
import { animate } from '../../ui/scenes';
import type { Random } from '../../ui/season-kit';
import { playSeaStory, type Actor } from '../../ui/sea-story';
import { IN, OUT, SOFT, type Key, type Pose } from '../../ui/track';
import { BOBBLE_HAT, FALL_GREETING } from './autumn';
import { CHUSEOK_GREETING } from './chuseok';
import { FROND, KELP } from './fall-sea';
import { LABOR_GREETING } from './labor';
import { MOON_GREETING } from './mid-autumn';
import { COOK_HAT, THANKS_GREETING } from './thanksgiving';

const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));

/* ---------- Fall: the heap of leaves ---------- */

export function playFallSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: FALL_GREETING, words: 'is-fall', wordsAt: 5400, ms: 8200 }, (sea) => {
    const [gathers, heaped, jumps, out] = [2500, 3700, 4500, 5700];
    sea.stand(
      seaPile([{ name: 'pumpkin-brain' }, { name: 'pumpkin-urchin', scale: 0.62 }], 0.09, 0.32),
      seaPile([{ name: 'pumpkin-cups' }, { name: 'pumpkin-sponge', scale: 0.66 }], 0.92, 0.36),
    );
    const high = sea.room * 0.34;
    const half = Math.min(sea.width * 0.3, high * 1.35);
    const count = clamp(Math.round(sea.width / 16), 26, 58);
    for (const index of range(count, (each) => each)) {
      const blade = index % 3 !== 2;
      const tall = (blade ? clamp(sea.room * 0.17, 44, 92) : clamp(sea.room * 0.13, 34, 70)) * lerp(0.8, 1.15, random());
      const tint = blade ? KELP[index % KELP.length]! : FROND[index % FROND.length]!;
      // Low ones lie wide, high ones near the middle: together they are a heap.
      const up = random() ** 1.4;
      const heap = { x: sea.x(0.5) + (random() * 2 - 1) * half * (1 - up), y: sea.floor - tall * 0.18 - up * high };
      const from = random() * 900;
      const side = random() * sea.width;
      const lies = { x: side, y: sea.floor - tall * 0.1, r: 90 + (random() - 0.5) * 60 };
      const away = (heap.x < sea.x(0.5) ? -1 : 1) * random();
      const burst = jumps + clamp(((heap.x - sea.x(0.5)) / half + 1) / 2, 0, 1) * 700;
      sea.art(blade ? 'kelp-blade' : 'weed-dulse', tall, 'middle', tint, index % 4 === 0 ? 5 : 8).go(
        [from, { x: side + 50, y: sea.y(1.12), r: random() * 90, o: 0 }],
        [from + 150, { o: 1 }],
        [from + 800, { x: side - 45, y: sea.y(0.6), r: 150 }, SOFT],
        [from + 1550, lies, SOFT],
        [gathers + random() * 300, {}, IN],
        [heaped - random() * 300, { ...heap, r: 90 + (random() - 0.5) * 150 }],
        [burst, {}, OUT],
        [burst + 700, { x: heap.x + away * half * 0.9, y: sea.y(lerp(0.4, 0.95, random())), r: random() * 360 }, SOFT],
        [burst + 2300, { x: heap.x + away * half * 1.5, y: sea.floor - tall * 0.12, r: 90 + (random() - 0.5) * 60 }],
        [8800, {}],
      );
    }
    // She takes a long run, goes in, and comes out with one on her head.
    const snail = sea.folk('snail', 0.9, 7);
    snail.wear(`<i class="worn-leaf" style="position:absolute;left:56%;top:-9%;width:30%;height:34%;transform:rotate(58deg);opacity:0">${seaArt('weed-dulse', `width:100%;height:100%;${FROND[1]}`)}</i>`);
    animate(snail.box.querySelector('.worn-leaf')!, [{ opacity: 0 }, { opacity: 1 }], jumps + 600, 60);
    snail.face(1).walk(3300, 2400).go([3300, { x: -sea.unit, y: sea.floor }], [jumps, { x: sea.x(0.5) - half, y: sea.floor }], [jumps + 300, { x: sea.x(0.5) - half * 0.5, y: sea.floor - high * 0.5, r: -10 }], [jumps + 750, { x: sea.x(0.5) + half * 0.4, y: sea.floor - high * 0.35, r: 12 }], [out, { x: sea.x(0.62), y: sea.floor, r: 0 }, OUT], [8800, {}]);
    snail.hop(out + 500, 3, 12);
    for (const [folk, at] of [['grumpy', 0.2], ['pearl', 0.86]] as const) {
      const who = sea.folk(folk, 0.72, 6, BOBBLE_HAT);
      who.go([300, { x: at < 0.5 ? -sea.unit : sea.width + sea.unit, y: sea.floor }], [1700, { x: sea.x(at) }, OUT], [8800, {}]).face(at < 0.5 ? 1 : -1).walk(300, 1300).hop(jumps + 500, 4, 12);
    }
    sea.say('gust', 500, gathers);
    sea.say('whoosh', jumps + 100);
    sea.say('squeak', out + 500);
  }, random);
}

/* ---------- Labor Day: the cleaning shop ---------- */

export function playLaborSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: LABOR_GREETING, line: 'Thank you for all you do', words: 'is-labor', wordsAt: 5700, ms: 8600 }, (sea) => {
    const [opens, each, count] = [1200, 1250, 3];
    const shuts = opens + each * count + 350;
    const shop = sea.width > 700 ? 0.34 : 0.28;
    const tall = sea.room * 0.34;
    const table = sea.art('table-coral', tall, 'foot', '', 5);
    table.go([100, { x: sea.x(shop), y: sea.floor + 2, s: 0.4, o: 0 }], [600, { s: 1, o: 1 }, OUT], [9200, {}]);
    // The lamp is on as long as the shop is open.
    const lamp = sea.width > 700 ? { x: sea.x(shop) - tall * 0.95, y: sea.y(0.72) } : { x: sea.x(shop), y: sea.y(0.84) };
    const glow = sea.light(sea.room * 0.7, '255 206 110', 0.75, 4);
    glow.go([700, { ...lamp, o: 0 }], [1000, { o: 1 }], [shuts, {}], [shuts + 200, { o: 0 }]);
    sea.art('jelly-lantern', sea.room * 0.24, 'middle', '', 5).go([500, { ...lamp, y: sea.y(1.2) }], [1000, lamp, OUT], [shuts, {}], [shuts + 900, { y: lamp.y + sea.room * 0.08, o: 0.55 }], [9200, {}]).breathe(1900);

    const long = Math.min(sea.width * 0.34, sea.room * 0.6);
    const [bench, step] = [{ x: sea.x(shop), y: sea.floor - tall - long * 0.3 }, long * 1.12];
    for (const index of range(count, (one) => one)) {
      const fish = sea.fish([2, 6, 3][index]!, long, 5);
      const turns = opens + index * each;
      // The mud on it goes while the shrimps are at it.
      const mud = range(9, (dot) => `<i class="mud" style="position:absolute;left:${(24 + ((dot * 37) % 50)).toFixed(0)}%;top:${(24 + ((dot * 23) % 44)).toFixed(0)}%;width:${9 + (dot % 3) * 4}%;height:${15 + (dot % 2) * 7}%;border-radius:50%;background:#5a4630"></i>`).join('');
      fish.wear(mud).face(-1).swim(700 + index * 60);
      for (const [dot, spot] of [...fish.box.querySelectorAll('.mud')].entries()) animate(spot, [{ opacity: 0.85 }, { opacity: 0 }], turns + 250 + dot * 75, 120);
      const queue = range(index, (one): Key[] => {
        const at = opens + one * each;
        return [[at + each - 350, { x: bench.x + (index - one) * step }, SOFT], [at + each, { x: bench.x + (index - one - 1) * step }]];
      }).flat();
      fish.go([200, { x: sea.width + long * (1 + index), y: bench.y }], [opens - 100, { x: bench.x + index * step }, OUT], ...queue, [turns + each - 340, {}, IN], [turns + each + 500, { x: -long, y: sea.y(0.95), r: 12 }]);
      sea.light(long * 1.1, '255 255 255', 0.8, 6).go([turns + 850, { ...bench, s: 0.3, o: 0 }], [turns + 1000, { s: 1, o: 1 }], [turns + 1250, { o: 0 }]);
      for (const puff of range(2, (one) => one)) sea.bubbles(bench.x + (random() - 0.5) * long * 0.7, bench.y, turns + 250 + puff * 300, 4, 12);
      sea.say('scuttle', turns + 250, turns + 600);
      sea.say('jingle', turns + 950);
    }
    const small = sea.unit * 0.52;
    for (const side of [-1, 1] as const) {
      const shrimp = sea.art('shrimp', small, 'middle', '', 7);
      const home = { x: bench.x + side * tall * 0.36, y: sea.floor - tall - small * 0.3 };
      const work: Key[] = range(count, (one): Key[] => {
        const at = opens + one * each;
        return [[at + 80, { ...home, r: 0 }, OUT], [at + 280, { x: bench.x + side * long * 0.3, y: bench.y - long * 0.12, r: side * 14 }], [at + 560, { x: bench.x + side * long * 0.05 }], [at + 840, { x: bench.x + side * long * 0.3 }, SOFT], [at + 1080, { ...home, r: 0 }]];
      }).flat();
      // Closed. Down they go, on their backs.
      shrimp.face(side < 0 ? 1 : -1).go([400, { ...home, o: 0 }], [800, { o: 1 }], ...work, [shuts + 200, {}, OUT], [shuts + 480, { y: home.y - small * 0.7, r: side * 90 }, IN], [shuts + 800, { y: home.y + small * 0.12, r: side * 180 }], [9200, {}]);
      shrimp.does([{ transform: 'none' }, { transform: 'translateX(4%) rotate(3deg)' }, { transform: 'translateX(-4%) rotate(-3deg)' }, { transform: 'none' }], opens + 250, 210, Math.round((each * count) / 210));
    }
    // The last in the queue has dressed for it. Then the lamp goes out.
    const crab = sea.folk('grumpy', 0.86, 7, `<div style="position:absolute;inset:0;filter:hue-rotate(48deg) brightness(1.7)">${paintedHat('hat-cap')}</div>`);
    const place = sea.x(sea.width > 700 ? 0.62 : 0.74);
    crab.face(-1).go([2600, { x: sea.width + sea.unit, y: sea.floor }], [shuts - 200, { x: place }], [shuts + 900, {}], [shuts + 1200, { sy: 0.62, sx: 1.1 }, OUT], [9200, {}]).walk(2600, shuts - 2800);
    crab.does([{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'none' }], shuts + 250, 600);
    sea.say('tok', shuts);
    sea.say('thud', shuts + 800, shuts + 1150);
  }, random);
}

/* ---------- Rosh Hashanah: the call ---------- */

export function playRoshSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 8800 }, (sea) => {
    sea.dark('4 22 48', 0.42, 3);
    const calls = [1600, 3300, 5000];
    const size = sea.size(0.24, artWide('conch'), 0.26);
    const wide = size * artWide('conch');
    const crab = sea.folk('grumpy', 0.8, 6);
    const stands = sea.x(sea.width > 700 ? 0.12 : 0.15);
    const conch = sea.art('conch', size, 'middle', '', 7);
    const held = { x: stands + crab.width * 0.42 + wide * 0.36, y: sea.floor - crab.height * 0.52 };
    crab.face(1).go([200, { x: stands, y: sea.floor, o: 0 }], [900, { o: 1 }], [9400, {}]).breathe(2600);
    conch.go([200, { ...held, y: held.y + size * 0.3, r: 14, o: 0 }], [900, { o: 1 }], [calls[0]! - 300, {}, SOFT], [calls[0]!, { y: held.y, r: -8 }], [6600, {}, SOFT], [7200, { y: held.y + size * 0.3, r: 14 }], [9400, {}]);
    const mouth = { x: held.x + wide * 0.44, y: held.y - size * 0.06 };
    const speed = (sea.width * 1.05) / 1500;
    for (const at of calls) {
      crab.does([{ transform: 'none' }, { transform: 'scale(1.05, 0.96)' }, { transform: 'none' }], at - 80, 1100, 1, 'ease-in-out');
      for (const wait of [0, 260, 520]) sea.ring(mouth.x, mouth.y, at + wait, sea.width * 1.5, '255 232 176', 2300);
      sea.light(size * 2.4, '255 226 150', 0.8, 5).go([at - 100, { ...mouth, s: 0.3, o: 0 }], [at + 250, { s: 1, o: 1 }, OUT], [at + 1300, { o: 0 }]);
    }
    // Every flower waits as a bud. The first call reaches the near ones, the last one all of them.
    const kinds = [
      ['rose-anemone', ''], ['sea-lily', 'filter:hue-rotate(20deg) saturate(1.2)'], ['marigold-anemone', ''], ['anemone-plume', ''],
      ['sponge-tulip', ''], ['marigold-worms', ''], ['sea-lily', 'filter:hue-rotate(-40deg) saturate(1.2)'], ['marigold-star', ''],
    ] as const;
    const count = clamp(Math.round(sea.width / 62), 7, 19);
    for (const index of range(count, (one) => one)) {
      const share = index / (count - 1);
      const x = lerp(mouth.x + wide * 0.35, sea.width * 0.97, share);
      const call = calls[Math.min(2, Math.floor(share * 3))]!;
      const opens = call + (x - mouth.x) / speed;
      const [name, tint] = kinds[index % kinds.length]!;
      const tall = sea.room * lerp(0.3, 0.52, random()) * (index % 2 ? 0.8 : 1);
      const flower = sea.art(name, Math.min(tall, (sea.width * 0.2) / artWide(name)), 'foot', tint, index % 2 ? 6 : 4);
      flower.go([300, { x, y: sea.floor + 2, sx: 0.34, sy: 0.24, o: 0 }], [900, { o: 1 }], [opens, {}, OUT], [opens + 600, { sx: 1.1, sy: 1.08 }, SOFT], [opens + 950, { sx: 1, sy: 1 }], [9400, {}]);
      flower.does([{ transform: 'none' }, { transform: 'skewX(2.5deg)' }, { transform: 'none' }, { transform: 'skewX(-2.5deg)' }, { transform: 'none' }], 0, 2400 + index * 90, 4, 'ease-in-out');
      if (index % 2 === 0) {
        const top = sea.floor - tall * 0.8;
        sea.light(tall * 0.8, '255 236 180', 0.6, 5).go([opens, { x, y: top, s: 0.2, o: 0 }], [opens + 500, { s: 1, o: 1 }], [9400, { o: 0.5 }]);
      }
    }
    // Two stand among them and listen.
    for (const [folk, at] of [['snail', 0.55], ['pearl', 0.88]] as const) {
      const who = sea.folk(folk, folk === 'snail' ? 0.6 : 0.68, 7);
      who.go([300, { x: sea.x(at), y: sea.floor, o: 0 }], [1000, { o: 1 }], [9400, {}]).face(-1).breathe(2400);
      who.lookUp(calls[1]!, 8200, 5);
    }
    sea.say('shofar', calls[0]!, calls[2]!);
    sea.say('shofar-short', calls[1]!);
  }, random);
}

/* ---------- Mid-Autumn: the moon on the water ---------- */

export function playMoonSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: MOON_GREETING, words: 'is-mid-autumn-words', wordsAt: 5800, ms: 8600 }, (sea) => {
    sea.dark('5 12 42', 0.6, 3);
    const [rises, touch, whole] = [1500, 3700, 5600];
    const size = sea.size(0.5, 1, 0.52);
    const moon = { x: sea.x(0.5), y: sea.y(0.74) };
    sea.light(size * 2.4, '255 244 206', 0.55, 4).go([300, { ...moon, o: 0 }], [1100, { o: 1 }], [9200, {}]);
    // It is seen through the surface, so it is in strips that slide over each other, a little always, and wide when it is touched.
    const strips = 9;
    const disc = sea.add(range(strips, (index) => `<i class="moon-strip" style="position:absolute;inset:0;clip-path:inset(${((index / strips) * 100).toFixed(2)}% -5% ${(100 - ((index + 1.06) / strips) * 100).toFixed(2)}% -5%)"><b style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 36% 30%,rgb(214 200 160 / 0.8) 0 9%,transparent 10%),radial-gradient(circle at 64% 56%,rgb(214 200 160 / 0.7) 0 13%,transparent 14%),radial-gradient(circle at 34% 70%,rgb(214 200 160 / 0.6) 0 7%,transparent 8%),radial-gradient(circle,#fffdf0 0 60%,#fbe9b4 100%)"></b></i>`).join(''), size, size, 'middle', 5);
    disc.go([300, { ...moon, o: 0 }], [1100, { o: 1 }], [9200, {}]);
    for (const [index, strip] of [...disc.box.querySelectorAll('.moon-strip')].entries()) {
      const way = index % 2 ? 1 : -1;
      const still = (at: number, far: number): Keyframe => ({ offset: at / 9200, transform: `translateX(${(way * far).toFixed(1)}%)`, easing: 'ease-in-out' });
      const calm = (from: number, to: number) => range(Math.floor((to - from) / 500), (beat) => still(from + beat * 500, beat % 2 ? 1.8 : -1.8));
      const far = 16 + ((index * 7) % 5) * 7;
      animate(strip, [...calm(0, touch - 100), still(touch, 0), still(touch + 350, far), still(touch + 800, -far * 0.75), still(touch + 1250, far * 0.4), still(touch + 1650, -far * 0.15), still(whole, 0), ...calm(whole + 200, 9000), still(9200, 0)], 0, 9200);
    }
    for (const wait of [0, 280, 560]) sea.ring(moon.x, moon.y, touch + wait, size * 2.6, '255 246 214', 1700);
    // All go up to it, each on its own bubbles, and little fish with them.
    const cast = [
      { folk: 'grumpy' as const, from: 0.17, to: [-0.62, 0.42] as const },
      { folk: 'snail' as const, from: 0.5, to: [0, 0.66] as const },
      { folk: 'pearl' as const, from: 0.83, to: [0.62, 0.42] as const },
    ];
    const part = clamp(size * 0.95, 0, sea.width * 0.5);
    for (const [index, { folk, from, to }] of cast.entries()) {
      const who = sea.folk(folk, folk === 'snail' ? 0.62 : 0.7, 7);
      const goal = { x: moon.x + to[0] * part, y: moon.y + to[1] * size + who.height * 0.5 };
      const slow = index === 1 ? touch : touch + 150;
      who.go([200, { x: sea.x(from), y: sea.floor, o: 0 }], [800, { o: 1 }], [rises + index * 120, {}, SOFT], [slow, { ...goal, r: to[0] * -12 }, OUT], [slow + 400, { y: goal.y + size * 0.1 }, SOFT], [whole, {}, SOFT], [7600, { x: sea.x(from), y: sea.floor, r: 0 }], [9200, {}]);
      who.face(index === 2 ? -1 : 1).breathe(1900 + index * 170);
      for (const puff of range(4, (one) => one)) sea.bubbles(sea.x(from) + (random() - 0.5) * 30, lerp(sea.floor, goal.y, puff / 4), rises + 150 + puff * 480, 3, 10);
    }
    for (const index of range(10, (one) => one)) {
      const angle = (index / 10) * Math.PI * 2;
      const from = rises + 200 + random() * 600;
      const goal = { x: moon.x + Math.cos(angle) * part * 1.05, y: moon.y + Math.sin(angle) * size * 0.72 };
      const left = goal.x < moon.x;
      sea.fish(index + 1, sea.unit * 0.24, 6).face(left ? 1 : -1, touch - 60).swim(700 + index * 30)
        .go([from, { x: left ? -40 : sea.width + 40, y: sea.y(random() * 0.5) }], [touch - 100, goal, OUT], [touch + 700, { x: moon.x + Math.cos(angle) * part * 1.45 }, SOFT], [9200, { x: moon.x + Math.cos(angle) * sea.width * 0.75, y: goal.y + 30 }]);
    }
    // Sand dollars sink past, round and patterned as mooncakes are.
    for (const index of range(6, (one) => one)) sea.art('sand-dollar', sea.unit * 0.26, 'middle', '', 4).go([600 + index * 300, { x: sea.x((index + 0.5) / 6), y: sea.y(1.1), o: 0 }], [1000 + index * 300, { o: 1 }], [9200, { y: sea.y(0.05 + (index % 3) * 0.12), r: 120 }]);
    sea.say('pluck', rises, rises + 450, rises + 900, whole, whole + 300);
    sea.say('splash', touch);
  }, random);
}

/* ---------- Chuseok: the ring ---------- */

export function playChuseokSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: CHUSEOK_GREETING, words: 'is-chuseok', wordsAt: 5600, ms: 8600 }, (sea) => {
    const [start, stop] = [1600, 7200];
    sea.dark('5 14 44', 0.4, 3);
    const moon = sea.size(0.3, 1, 0.34);
    sea.light(moon * 2.6, '255 240 200', 0.6, 4).go([200, { x: sea.x(0.5), y: sea.y(0.86), o: 0 }], [1000, { o: 1 }], [9200, {}]);
    sea.art('jelly-moon', moon, 'middle', '', 4).go([200, { x: sea.x(0.5), y: sea.y(1.2) }], [1200, { y: sea.y(0.86) }, OUT], [9200, {}]).breathe(2400);
    const middle = { x: sea.x(0.5), y: sea.floor - sea.room * 0.2 };
    const reach = Math.min(sea.width * 0.4, sea.room * 0.95);
    const deep = sea.room * 0.18;
    // It closes in twice and opens again.
    const wide = (at: number) => 1 - 0.42 * Math.max(0, Math.sin(((at - start) / (stop - start)) * Math.PI * 4 - Math.PI / 2)) ** 1.5;
    const tall = sea.unit * 0.62;
    const painted = { hermit: 1, octopus: 1, shrimp: 0.9, turtle: 0.62, cowfish: 0.7 } as const;
    const cast: Actor[] = [
      sea.folk('grumpy', 0.6, 6), sea.art('octopus', tall * painted.octopus, 'foot', '', 6), sea.folk('snail', 0.52, 6), sea.art('shrimp', tall * painted.shrimp, 'foot', '', 6),
      sea.folk('pearl', 0.58, 6), sea.art('hermit', tall * painted.hermit, 'foot', '', 6), sea.art('turtle', tall * painted.turtle, 'foot', '', 6), sea.art('cowfish', tall * painted.cowfish, 'foot', '', 6),
    ];
    const count = cast.length;
    const moments = range(43, (step) => lerp(start, stop, step / 42));
    const spot = (index: number, at: number) => {
      const angle = (index / count) * Math.PI * 2 + ((at - start) / 5200) * Math.PI * 2;
      const near = (Math.sin(angle) + 1) / 2;
      return { x: middle.x + Math.cos(angle) * reach * wide(at), y: middle.y + Math.sin(angle) * deep * wide(at), s: lerp(0.62, 1, near), near };
    };
    const pose = (index: number, at: number): Pose => {
      const { x, y, s } = spot(index, at);
      return { x, y, s };
    };
    for (const [index, who] of cast.entries()) {
      const first = pose(index, start);
      const side = first.x! < middle.x ? -1 : 1;
      // The dance is over, and the shrimp has seen a spot on the snail cat's shell.
      const snail = pose(2, stop);
      const dirty = { x: snail.x! - cast[2]!.width * snail.s! * 0.26, y: snail.y! - cast[2]!.height * snail.s! * 0.34 };
      const cleans: Key[] = index === 3 ? [[stop + 60, {}, SOFT], [stop + 420, { x: dirty.x - who.width * snail.s! * 0.36, y: snail.y!, s: snail.s! }]] : [];
      if (index === 3) sea.scrub(who, dirty.x, dirty.y, tall * 0.42, stop + 440, 700, false);
      who.go([200 + index * 60, { ...first, x: middle.x + side * (sea.width / 2 + sea.unit) }], [start - 200, first, OUT], ...moments.map((at): Key => [at, pose(index, at)]), ...cleans, [9200, {}]);
      animate(who.box, moments.map((at) => ({ zIndex: 4 + Math.round(spot(index, at).near * 4), easing: 'step-end' })), start, stop - start);
      // Only the cowfish is painted the other way round.
      const looks = index === 7 ? -1 : 1;
      who.face(looks).does([{ transform: 'none' }, { transform: 'translateY(-9%) rotate(-3deg)' }, { transform: 'none' }, { transform: 'translateY(-9%) rotate(3deg)' }, { transform: 'none' }], start, 520, Math.round((stop - start) / 520));
      if (index !== 3) who.hop(stop + 200, 3, 14);
      // Hand in hand: a ribbon of weed from each to the next.
      const ribbon = sea.add('<i style="position:absolute;inset:0;border-radius:4px;background:linear-gradient(#ff9db5,#ffd0dc 50%,#e2637f)"></i>', 100, 6, 'middle', 5);
      const between = (at: number): Pose => {
        const [one, two] = [spot(index, at), spot((index + 1) % count, at)];
        const up = tall * 0.45;
        const [ax, ay, bx, by] = [one.x, one.y - up * one.s, two.x, two.y - up * two.s];
        return { x: (ax + bx) / 2, y: (ay + by) / 2, sx: Math.hypot(bx - ax, by - ay) / 100 };
      };
      let before = 0;
      const turned = (at: number): number => {
        const [one, two] = [spot(index, at), spot((index + 1) % count, at)];
        const up = tall * 0.45;
        const raw = (Math.atan2(two.y - up * two.s - (one.y - up * one.s), two.x - one.x) * 180) / Math.PI;
        // The short way round from where it was.
        before += ((((raw - before) % 360) + 540) % 360) - 180;
        return before;
      };
      ribbon.go([start - 300, { ...between(start), r: turned(start), o: 0 }], ...moments.map((at): Key => [at, { ...between(at), r: turned(at), o: 1 }]), [stop + 400, { o: 0 }]);
    }
    // While it is wide, little ones slip in under the arms, and there is a small ring in the big one.
    const small = 6;
    for (const index of range(small, (one) => one)) {
      const inside = (at: number) => {
        const angle = (index / small) * Math.PI * 2 - ((at - start) / 3400) * Math.PI * 2;
        return { x: middle.x + Math.cos(angle) * reach * 0.36 * wide(at), y: middle.y - sea.room * 0.12 + Math.sin(angle) * deep * 0.5 };
      };
      const goes = start + 1100 + index * 130;
      const steps = range(19, (step) => lerp(goes + 700, stop, step / 18));
      const left = index % 2 === 0;
      sea.fish(index + 1, sea.unit * 0.24, 6).face(left ? 1 : -1).swim(560)
        .go([goes, { x: left ? -40 : sea.width + 40, y: middle.y - sea.room * 0.05 }], ...steps.map((at): Key => [at, inside(at)]), [stop + 900, { y: sea.y(0.5) }, SOFT], [9200, {}]);
    }
    for (const beat of range(11, (one) => one)) sea.say(beat % 2 ? 'drum-slap' : 'drum-low', start + beat * 520);
  }, random);
}

/* ---------- Thanksgiving: room for one more ---------- */

/** A flat rock on two stones, 400 x 100. */
const FLAT_ROCK = '<svg viewBox="0 0 400 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M44 42 L36 98 H92 L88 42 Z M312 42 L306 98 H364 L354 42 Z" fill="#4b4f58" stroke="#24272e" stroke-width="3"/><path d="M8 30 C2 16 22 8 60 9 C150 3 260 5 344 8 C384 9 400 18 393 32 C386 47 350 46 320 47 C220 53 120 51 60 48 C28 48 12 42 8 30 Z" fill="#7d828c" stroke="#24272e" stroke-width="3" stroke-linejoin="round"/><path d="M20 24 C90 14 300 14 380 24 C300 20 100 20 20 24 Z" fill="#a9afb9"/></svg>';

export function playThanksSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: THANKS_GREETING, words: 'is-thanks', wordsAt: 5900, ms: 8800 }, (sea) => {
    const [last, moves, sits] = [3900, 5000, 5900];
    const wide = Math.min(sea.width * 0.94, sea.room * 1.75);
    const tall = Math.min(sea.room * 0.24, wide * 0.17);
    const left = (sea.width - wide) / 2;
    const top = sea.floor + 2 - tall * 0.82;
    sea.stand(seaPile([{ name: 'pumpkin-cups' }, { name: 'pumpkin-anemone', scale: 0.6 }], 0.05, 0.3), seaPile([{ name: 'pumpkin-brain' }, { name: 'pumpkin-sponge', scale: 0.64 }], 0.95, 0.34));
    sea.add(FLAT_ROCK, wide, tall, 'foot', 7).go([100, { x: sea.x(0.5), y: sea.floor + 2, o: 0 }], [600, { o: 1 }], [9400, {}]);
    const unit = Math.min(sea.unit, wide * 0.25) / sea.unit;
    const behind = sea.floor - tall * 0.42;
    const guests = [
      { make: () => sea.folk('grumpy', 0.86 * unit, 6, COOK_HAT), food: 'biscuit-pie' as const, high: 0.46, at: 0.14, then: 0.105, looks: 1 as const },
      { make: () => sea.folk('pearl', 0.84 * unit, 6), food: 'pumpkin-brain' as const, high: 0.62, at: 0.86, then: 0.895, looks: -1 as const },
      { make: () => sea.art('hermit', sea.unit * 1.16 * unit, 'foot', '', 6), food: 'shell-bowl' as const, high: 0.56, at: 0.385, then: 0.3, looks: 1 as const },
      { make: () => sea.folk('snail', 0.7 * unit, 6), food: 'sand-dollar' as const, high: 0.42, at: 0.62, then: 0.7, looks: -1 as const },
    ];
    for (const [index, { make, food, high, at, then, looks }] of guests.entries()) {
      const who = make();
      const from = 400 + index * 620;
      const comes = at < 0.5 ? -sea.unit : sea.width + sea.unit;
      const [x, x2] = [left + wide * at, left + wide * then];
      who.face(looks).go([from, { x: comes, y: behind }], [from + 1000, { x }, OUT], [moves + index * 90, {}, SOFT], [moves + index * 90 + 500, { x: x2 }], [9400, {}]);
      who.does([{ transform: 'none' }, { transform: 'translateY(-5%) rotate(-4deg)' }, { transform: 'none' }, { transform: 'translateY(-5%) rotate(4deg)' }, { transform: 'none' }], from, 400, 3);
      who.does([{ transform: 'none' }, { transform: 'translateY(-6%) rotate(-3deg)' }, { transform: 'none' }], moves + index * 90, 250, 2);
      who.hop(6700, 3, 9);
      // Even he is glad that there was room.
      if (index === 0) who.mood('grumpy-soft', sits, 9400);
      const size = tall * high;
      const dish = sea.art(food, size, 'foot', '', 8);
      const lies = top + tall * 0.09;
      dish.go([from, { x: comes, y: lies - size * 0.9 }], [from + 1000, { x: lerp(x, sea.x(0.5), 0.12) }, IN], [from + 1250, { y: lies }], [moves + index * 90, {}, SOFT], [moves + index * 90 + 500, { x: lerp(x2, sea.x(0.5), 0.1) }], [9400, {}]);
      sea.say('thud', from + 1250);
    }
    // The last one is very small, and so is what it brings. It goes along behind them all and finds no gap.
    const small = sea.art('shrimp', sea.unit * 0.5 * unit, 'foot', '', 8);
    const gift = sea.art('shell-candy', tall * 0.34, 'foot', '', 9);
    const seat = { x: sea.x(0.5), y: top + tall * 0.06 };
    const front = sea.floor + 1;
    const carry = small.height * 0.95;
    small.face(1, last + 750, last + 1500).go([last - 900, { x: -sea.unit, y: front }], [last, { x: left + wide * 0.36 }], [last + 750, { x: left + wide * 0.62 }, SOFT], [last + 1500, { x: sea.x(0.5) }, SOFT], [sits - 350, {}, OUT], [sits, { y: seat.y }], [9400, {}]);
    gift.go([last - 900, { x: -sea.unit + small.width * 0.3, y: front - carry }], [last, { x: left + wide * 0.36 + small.width * 0.3 }], [last + 750, { x: left + wide * 0.62 - small.width * 0.1 }, SOFT], [last + 1500, { x: sea.x(0.5) + small.width * 0.3 }, SOFT], [sits - 350, {}, OUT], [sits, { x: sea.x(0.5) + small.width * 0.72, y: seat.y - carry * 0.4 }, IN], [sits + 250, { y: seat.y + tall * 0.03 }], [9400, {}]);
    small.does([{ transform: 'none' }, { transform: 'translateY(-10%)' }, { transform: 'none' }], last - 900, 200, 12);
    small.hop(sits + 400, 3, 20, 360);
    // At table, and first of all it wipes its place.
    sea.scrub(small, seat.x + small.width * 0.3, seat.y - small.height * 0.08, small.width * 0.42, sits + 1560, 900);
    sea.light(tall * 2.6, '255 226 150', 0.6, 5).go([sits, { x: sea.x(0.5), y: seat.y, s: 0.2, o: 0 }], [sits + 700, { s: 1, o: 1 }, OUT], [9400, {}]);
    // Kelp in the colors of fall sinks past.
    for (const index of range(clamp(Math.round(sea.width / 110), 5, 12), (one) => one)) {
      const from = random() * 3000;
      const x = random() * sea.width;
      sea.art('kelp-blade', sea.room * 0.13, 'middle', KELP[index % KELP.length], 4).go([from, { x, y: sea.y(1.1), r: 20, o: 0 }], [from + 300, { o: 1 }, SOFT], [from + 2600, { x: x - 50, y: sea.y(0.5), r: 130 }, SOFT], [from + 5400, { x: x + 20, y: sea.floor, r: 80 }]);
    }
    sea.say('squeak', last + 1300, sits + 400);
    sea.say('scuttle', moves, moves + 250);
  }, random);
}
