/**
 * The loud holidays of spring under the sea, each with a story of its own (docs/superpowers/specs/2026-12-27-sea-stories-design.md):
 * April Fools, Cinco de Mayo, Earth Day and Mardi Gras.
 */
import { lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { artWide, paintedHat, seaArt, type SeaArt } from '../../ui/sea-art';
import { svg, type Random } from '../../ui/season-kit';
import { playSeaStory, type Actor } from '../../ui/sea-story';
import { IN, OUT, SOFT, type Key } from '../../ui/track';

const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));

/* ---------- April Fools: a rock gets up, and so does the floor ---------- */

/** The sea floor, with two eyes that are shut until it is told otherwise. */
const FLOOR_EYE = (x: number) =>
  `<g transform="translate(${x} 74)"><ellipse rx="34" ry="25" fill="#b89f68"/><g class="floor-eye" style="transform-box:fill-box;transform-origin:50% 50%"><ellipse rx="28" ry="19" fill="#f4d35e" stroke="#4c3b17" stroke-width="3"/><path d="M-16 -4 C-8 -8 8 -8 16 -4 L16 4 C8 1 -8 1 -16 4 Z" fill="#1f1708"/><circle cx="-9" cy="-9" r="4" fill="#fffbe6"/></g><path class="floor-lid" d="M-30 0 C-18 10 18 10 30 0" fill="none" stroke="#6f5b31" stroke-width="4" stroke-linecap="round"/></g>`;

export function playAprilSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'April Fools!', words: 'is-april', wordsAt: 5700, ms: 8000 }, (sea) => {
    const wide = Math.min(sea.unit * 1.7, sea.width * 0.4);
    const [first, second, third] = [2300, 3900, 5400];
    const crab = sea.folk('grumpy', 0.84, 7);
    const lift = sea.room * 0.2;
    const rises = (keys: Key[]): Key[] => [...keys, [third, {}], [third + 900, { y: sea.floor - lift }, OUT], [8400, {}]];
    // Two rocks with moss on. Who looks closely sees that they look back.
    for (const [index, { x, at, tint }] of [{ x: 0.3, at: first, tint: '' }, { x: 0.74, at: second, tint: 'filter:hue-rotate(-95deg)' }].entries()) {
      const rock = sea.art('octo-rock', wide / artWide('octo-rock'), 'foot', '', 5);
      const arms = sea.art('octopus', wide / artWide('octopus'), 'foot', tint, 5);
      rock.go(...rises([[0, { x: sea.x(x), y: sea.floor + 3, o: 0 }], [400, { o: 1 }], [at, {}], [at + 220, { o: 0 }]]));
      arms.go(...rises([[0, { x: sea.x(x), y: sea.floor + 3, o: 0, sy: 0.85 }], [at, {}], [at + 220, { o: 1, sy: 1.12 }, OUT], [at + 460, { sy: 1 }]]));
      // It waves its arms, very pleased with itself.
      arms.does([{ transform: 'none' }, { transform: 'scale(1.05, 0.94) rotate(-3deg)' }, { transform: 'none' }, { transform: 'scale(0.97, 1.05) rotate(3deg)' }, { transform: 'none' }], at + 460, 900, 7, 'ease-in-out');
      // They did not know about the floor either.
      arms.mood('octo-wide', third + 200, 8400);
      rock.does([{ transform: 'none' }, { transform: 'rotate(1.5deg)' }, { transform: 'none' }, { transform: 'rotate(-1.5deg)' }, { transform: 'none' }], at - 620, 300, 2);
      sea.puff(sea.x(x), sea.floor, at, wide * 0.6, '#d8c899', 12);
      sea.say(index ? 'pop' : 'squeak', at);
    }
    // The crab only wants somewhere to sit down.
    crab.go(...rises([
      [200, { x: -sea.unit, y: sea.floor }],
      [1500, { x: sea.x(0.3) - wide * 0.1 }, OUT],
      [1800, { y: sea.floor - wide * 0.56 }, OUT],
      [first, {}],
      [first + 260, { x: sea.x(0.42), y: sea.floor - wide * 1.02, r: 14 }, OUT],
      [first + 620, { x: sea.x(0.52), y: sea.floor, r: 0 }, IN],
      [first + 800, {}],
      [second - 300, { x: sea.x(0.74) - wide * 0.62 }, SOFT],
      [second, {}],
      [second + 260, { y: sea.floor - wide * 0.5, x: sea.x(0.54), r: -12 }, OUT],
      [second + 560, { x: sea.x(0.5), y: sea.floor, r: 0 }, IN],
    ])).face(1, second + 100).walk(200, 1300).walk(first + 800, 700);
    // And then the floor.
    const [high, long] = [lift * 1.7, sea.width * 1.06];
    const floor = sea.add(svg('0 0 600 200', `<path d="M0 60 C60 34 130 46 200 36 C290 24 330 30 400 38 C470 46 540 34 600 58 L600 200 L0 200 Z" fill="#cdb98a"/><path d="M0 60 C60 34 130 46 200 36 C290 24 330 30 400 38 C470 46 540 34 600 58" fill="none" stroke="#efe2ba" stroke-width="6"/>${FLOOR_EYE(210)}${FLOOR_EYE(390)}<path d="M262 118 C282 132 318 132 338 118" fill="none" stroke="#6f5b31" stroke-width="5" stroke-linecap="round"/><g fill="#a8925c"><circle cx="70" cy="96" r="4"/><circle cx="110" cy="130" r="3"/><circle cx="500" cy="104" r="4"/><circle cx="545" cy="138" r="3"/><circle cx="300" cy="78" r="3"/></g>`), long, high, 'foot', 6);
    floor.box.querySelector('svg')!.setAttribute('preserveAspectRatio', 'none');
    floor.go([0, { x: sea.x(0.5), y: sea.floor + high }], [third - 700, {}], [third - 500, { y: sea.floor + high * 0.93 }], [third, {}], [third + 900, { y: sea.floor + high * 0.32 }, OUT], [8400, {}]);
    const opens = third + 900;
    for (const eye of floor.box.querySelectorAll<SVGElement>('.floor-eye')) eye.animate?.([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { delay: opens, duration: 260, fill: 'both' });
    for (const lid of floor.box.querySelectorAll<SVGElement>('.floor-lid')) lid.animate?.([{ opacity: 1 }, { opacity: 0 }], { delay: opens, duration: 160, fill: 'both' });
    crab.fright(first, first + 1000).fright(second, second + 1000).fright(opens, 8600).hop(opens + 200, 2, 30, 360);
    sea.puff(sea.x(0.2), sea.floor - lift * 0.6, third + 200, sea.unit, '#e9dcb4', 10);
    sea.puff(sea.x(0.8), sea.floor - lift * 0.6, third + 320, sea.unit, '#e9dcb4', 10);
    sea.say('rumble', third);
    sea.say('pop', opens);
  }, random);
}

/* ---------- Cinco de Mayo: a band of shells ---------- */

export function playCincoSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: '¡Feliz Cinco de Mayo!', words: 'is-cinco', wordsAt: 5300 }, (sea) => {
    const beat = 380;
    const [horn, clap, shake, all] = [1500, 1500 + beat * 3, 1500 + beat * 6, 1500 + beat * 10];
    // The sea fans on the floor are the wide skirts: they swing from side to side, all with the beat.
    const colors = ['', 'filter:hue-rotate(70deg) saturate(1.2) brightness(1.3)', 'filter:hue-rotate(150deg) saturate(1.2)', 'filter:hue-rotate(-70deg) saturate(1.2)', 'filter:hue-rotate(110deg) saturate(1.3)', 'filter:hue-rotate(20deg) saturate(1.4) brightness(1.2)'];
    const count = sea.width < sea.room * 1.3 ? 4 : 6;
    for (const index of range(count, (each) => each)) {
      const tall = sea.size(0.3, 1.24, 0.24) * (index % 2 ? 0.88 : 1);
      const fan = sea.art('sea-fan', tall, 'foot', colors[index]!, index % 2 ? 7 : 4);
      const x = sea.x((index + 0.5) / count);
      fan.go([300 + index * 110, { x, y: sea.floor + (index % 2 ? tall * 0.24 : 0) + 3, s: 0 }], [900 + index * 110, { s: 1 }, OUT], [8000, {}]);
      const way = index % 2 ? -1 : 1;
      fan.does([{ transform: 'none' }, { transform: `skewX(${-16 * way}deg) scaleX(1.12)` }, { transform: 'none' }, { transform: `skewX(${16 * way}deg) scaleX(1.12)` }, { transform: 'none' }], 1120, beat * 4, 5, 'ease-in-out');
    }
    const band = [
      { who: sea.folk('grumpy', 0.92, 6).face(1), x: 0.2 },
      { who: sea.folk('pearl', 0.86, 6).face(1), x: 0.5 },
      { who: sea.folk('snail', 0.8, 6).face(-1), x: 0.81 },
    ];
    for (const [index, { who, x }] of band.entries()) {
      who.go([100 + index * 140, { x: index === 2 ? sea.width + sea.unit : -sea.unit, y: sea.floor }], [1300 + index * 100, { x: sea.x(x) }, OUT], [8000, {}]).walk(100 + index * 140, 1200);
    }
    const [grumpy, pearl, snail] = band.map(({ who }) => who) as [Actor, Actor, Actor];
    // A conch to blow, two sand dollars that clap, and a shell full of small stones.
    grumpy.wear(`<div style="position:absolute;left:60%;top:2%;width:74%;aspect-ratio:${artWide('conch').toFixed(3)};transform:rotate(-18deg)">${seaArt('conch')}</div>`);
    for (const left of ['-9%', '74%']) pearl.wear(`<div style="position:absolute;left:${left};top:36%;width:36%;aspect-ratio:1"><div class="sea-clap" style="position:absolute;inset:0">${seaArt('sand-dollar', 'filter:sepia(0.5) saturate(1.8)')}</div><div class="sea-clap" style="position:absolute;inset:0">${seaArt('sand-dollar')}</div></div>`);
    snail.wear(`<div class="sea-shake" style="position:absolute;left:78%;top:4%;width:27%;aspect-ratio:${artWide('shell-top').toFixed(3)}">${seaArt('shell-top')}</div>`);
    const plays = (who: Actor, from: number, times: number) => {
      who.does([{ transform: 'none' }, { transform: 'translateY(-8%) rotate(-4deg)' }, { transform: 'none' }, { transform: 'translateY(-8%) rotate(4deg)' }, { transform: 'none' }], from, beat * 2, times);
    };
    const together = 7;
    plays(grumpy, horn, 1);
    plays(pearl, clap, 1);
    plays(snail, shake, 2);
    for (const who of [grumpy, pearl, snail]) plays(who, all, together);
    for (const [index, half] of [...pearl.box.querySelectorAll('.sea-clap')].entries()) {
      const open = { transform: `translate(${index % 2 ? 26 : -26}%, 0) rotate(${index % 2 ? 16 : -16}deg)` };
      for (const [from, times] of [[clap, 6], [all, together * 4]] as const) half.animate?.([open, { transform: 'none' }, open], { delay: from, duration: beat / 2, iterations: times });
    }
    for (const [from, times] of [[shake, 8], [all, together * 4]] as const) snail.box.querySelector('.sea-shake')!.animate?.([{ transform: 'rotate(-16deg)' }, { transform: 'rotate(16deg)' }, { transform: 'rotate(-16deg)' }], { delay: from, duration: beat / 2, iterations: times });
    // The sound can be seen in the water, in the color of who makes it.
    const bell = { x: sea.x(0.2) + grumpy.width * 0.62, y: sea.floor - grumpy.height * 0.86 };
    for (const time of [horn, horn + beat, ...range(5, (index) => all + index * beat * 2)]) sea.ring(bell.x, bell.y, time, sea.unit * 1.9, '255 200 110', 900);
    for (const time of [clap, clap + beat, clap + beat * 2]) sea.ring(sea.x(0.5), sea.floor - pearl.height * 0.6, time, sea.unit * 1.8, '255 140 190', 800);
    for (const time of [shake, shake + beat, shake + beat * 2, shake + beat * 3]) sea.ring(sea.x(0.81) - snail.width * 0.3, sea.floor - snail.height * 0.8, time, sea.unit * 1.5, '130 235 210', 700);
    sea.say('horn', horn, horn + beat, all, all + beat * 4, all + beat * 8);
    sea.say('rattle', shake, shake + beat * 2, all + beat * 2, all + beat * 6);
    sea.say('pluck', clap, clap + beat, clap + beat * 2, all + beat, all + beat * 3, all + beat * 5, all + beat * 7);
  }, random);
}

/* ---------- Earth Day: a bare reef is planted ---------- */

const PLANTS: readonly { name: SeaArt; at: number; up: number; style?: string }[] = [
  { name: 'table-coral', at: 0.12, up: 0.34 },
  { name: 'sponge-tulip', at: 0.27, up: 0.46 },
  { name: 'rose-anemone', at: 0.41, up: 0.38 },
  { name: 'anemone-tube-tall', at: 0.57, up: 0.44 },
  { name: 'table-coral', at: 0.73, up: 0.3, style: 'filter:hue-rotate(-50deg)' },
  { name: 'sea-lily', at: 0.89, up: 0.48, style: 'filter:hue-rotate(60deg)' },
];

export function playEarthSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Earth Day!', line: 'The sea is our home too', words: 'is-earth', wordsAt: 5400, ms: 8000 }, (sea) => {
    /** The dead reef: a low ridge of grey, broken stone. */
    const ridge = (share: number) => 0.07 + 0.035 * Math.sin(share * 9) + 0.02 * Math.sin(share * 31) + 0.012 * Math.sin(share * 83);
    sea.land(ridge, '#6f7578', '#9aa1a3');
    const murk = sea.dark('74 88 84', 0.5, 6);
    murk.animate?.([{ opacity: 1 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 6000, fill: 'both' });
    // One plants from our left, one from our right, and they meet in the middle.
    const [from, step, dig] = [1300, 1250, 420];
    const planters = [
      { who: sea.folk('grumpy', 0.74, 7), spots: [0, 1, 2], side: -1 },
      { who: sea.folk('pearl', 0.72, 7), spots: [5, 4, 3], side: 1 },
    ] as const;
    for (const [index, { who, spots, side }] of planters.entries()) {
      const keys = spots.flatMap((spot, turn): Key[] => {
        const { at } = PLANTS[spot]!;
        const stands = { x: sea.x(at) - side * who.width * -0.62, y: sea.y(ridge(at)) + 3 };
        const time = from + index * 250 + turn * step;
        return [[time, stands, SOFT], [time + dig, {}]];
      });
      who.go([150 + index * 250, { x: side < 0 ? -sea.unit : sea.width + sea.unit, y: sea.y(ridge(0.5)) }], ...keys, [8400, {}]).face(side < 0 ? 1 : -1).walk(150 + index * 250, 4200);
      for (const [turn, spot] of spots.entries()) {
        const { name, at, up, style = '' } = PLANTS[spot]!;
        const time = from + index * 250 + turn * step + dig * 0.6;
        const tall = sea.size(up, artWide(name), 0.24);
        const foot = sea.y(ridge(at)) + 5;
        who.does([{ transform: 'none' }, { transform: `rotate(${side < 0 ? 12 : -12}deg) translateY(4%)`, offset: 0.5 }, { transform: 'none' }], time - 200, 380);
        sea.puff(sea.x(at), foot - 4, time, sea.unit * 0.3, '#a9aeac', 7);
        // A small piece at first; it grows for as long as the scene goes on.
        const plant = sea.art(name, tall, 'foot', style, 5);
        plant.go([time - 1, { x: sea.x(at), y: foot, s: 0 }], [time + 260, { s: 0.34 }, OUT], [5600, { s: 0.6 }, SOFT], [6600, { s: 1.04 }, OUT], [6900, { s: 1 }], [8400, {}]);
        plant.does([{ transform: 'skewX(-2.5deg)' }, { transform: 'skewX(2.5deg)' }, { transform: 'skewX(-2.5deg)' }], 0, 2400 + spot * 90, 5, 'ease-in-out');
        sea.say('pluck', time);
      }
    }
    // Now somebody can live here: they come from both sides and stay about the corals.
    for (const index of range(7, (each) => each)) {
      const [side, spot] = [index % 2 ? 1 : -1, PLANTS[(index * 2 + 1) % PLANTS.length]!];
      const time = 4500 + index * 190;
      const [x, y] = [sea.x(spot.at) + (index % 3 - 1) * sea.unit * 0.3, sea.y(lerp(0.42, 0.8, ((index * 3) % 7) / 6))];
      const fish = sea.fish(index + 1, sea.unit * lerp(0.42, 0.62, random()), 6);
      fish.go([time, { x: side < 0 ? -sea.unit : sea.width + sea.unit, y: y - 30 }], [time + 1500, { x, y }, OUT], [time + 2600, { x: x - side * sea.unit * 0.3 }, SOFT], [8600, { x }, SOFT]).face(side < 0 ? 1 : -1).swim(700 + index * 40);
    }
    for (const { who } of planters) who.hop(6700, 3, 12);
    sea.say('jingle', 6500);
  }, random);
}

/* ---------- Mardi Gras: a float goes by ---------- */

/** The ring of beads is painted gold; purple and green come from it: the three colors of the day. */
const BEAD_TINTS = ['filter:hue-rotate(-140deg) saturate(1.25)', 'filter:hue-rotate(78deg) saturate(1.1)', ''] as const;

export function playMardiSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Mardi Gras!', words: 'is-mardi', wordsAt: 3400, ms: 8000 }, (sea) => {
    const long = Math.min(sea.width * 0.52, sea.room * 0.95);
    const high = long / artWide('shell-float');
    const pull = long * 0.62;
    const [from, to] = [-long * 1.04, sea.width * 0.36];
    // It sails over their heads, and it is slow: everybody is to get something.
    const lane = sea.y(sea.width < sea.room * 1.3 ? 0.44 : 0.38);
    const way = (dx: number, dy: number): Key[] => range(25, (step): Key => {
      const share = step / 24;
      return [200 + share * 7800, { x: lerp(from, to, 1 - (1 - share) ** 2.4) + dx, y: lane + dy + Math.sin(share * 17) * high * 0.03, r: Math.cos(share * 17) * 1.2 }];
    });
    const x = (time: number) => lerp(from, to, 1 - (1 - (time - 200) / 7800) ** 2.4);
    // Who rides sits in front of the shell and behind its rim; the hats are the jesters'.
    for (const [index, who] of [sea.folk('pearl', 0.62, 6, paintedHat('hat-jester')), sea.folk('grumpy', 0.6, 6, paintedHat('hat-jester'))].entries()) {
      who.go(...way((index ? 0.03 : -0.25) * long, high * 0.13));
      who.face(1).hop(1400 + index * 260, 11, 9, 520);
    }
    sea.art('shell-float', high, 'middle', '', 5).go(...way(0, 0));
    const turtle = sea.art('turtle-body', (long * 0.46) / artWide('turtle-body'), 'middle', '', 6);
    turtle.wear(`<div class="turtle-arm" style="position:absolute;inset:0;transform-origin:52.6% 47%">${seaArt('turtle-flipper')}</div>`);
    // The rope from its shell to the ring of the float.
    const rope = long * 0.2;
    sea.add(svg('0 0 100 20', '<path d="M2 16 C30 20 70 10 98 4" fill="none" stroke="#6b4a22" stroke-width="5" stroke-linecap="round"/><path d="M2 16 C30 20 70 10 98 4" fill="none" stroke="#d9b36c" stroke-width="2.6" stroke-linecap="round"/>'), rope, rope * 0.2).go(...way(long * 0.56, high * 0.2));
    turtle.go(...way(long * 0.5 + pull * 0.52, high * 0.14)).swim(1300);
    turtle.box.querySelector('.turtle-arm')!.animate?.([{ transform: 'rotate(-28deg)' }, { transform: 'rotate(24deg)' }, { transform: 'rotate(-28deg)' }], { duration: 1300, iterations: 8, easing: 'ease-in-out' });
    // The anemones on the floor hold up their arms, and each catches a ring.
    const crowd = sea.width < sea.room * 1.3 ? [0.1, 0.3, 0.52, 0.74, 0.93] : [0.07, 0.2, 0.34, 0.5, 0.65, 0.79, 0.93];
    for (const [index, at] of crowd.entries()) {
      const tall = sea.size(index % 2 ? 0.27 : 0.32, 0.6, 0.2);
      const foot = { x: sea.x(at), y: sea.floor + 3 };
      const style = ['', 'filter:hue-rotate(-60deg)', 'filter:hue-rotate(40deg) saturate(1.2)'][index % 3]!;
      const fan = sea.art(index % 2 ? 'anemone-tube-tall' : 'anemone-plume', tall, 'foot', style, 6);
      const time = 1500 + index * (4300 / crowd.length);
      const lands = time + 1100;
      fan.go([100 + index * 60, { ...foot, s: 0 }], [700 + index * 60, { s: 1 }, OUT], [8400, {}]);
      fan.does([{ transform: 'skewX(-5deg)' }, { transform: 'skewX(5deg)' }, { transform: 'skewX(-5deg)' }], 0, 760 + index * 30, 12, 'ease-in-out');
      fan.does([{ transform: 'none' }, { transform: 'scale(1.1, 0.86)' }, { transform: 'none' }], lands, 340);
      const ring = tall * 0.62;
      const beads = sea.art('bead-ring', ring, 'middle', BEAD_TINTS[index % 3]!, 7);
      const start = { x: x(time) - long * 0.1, y: lane - high * 0.1 };
      beads.go([time - 1, { ...start, s: 0.5, o: 0 }], [time, { o: 1 }, OUT], [time + 420, { x: lerp(start.x, foot.x, 0.45), y: start.y - high * 0.4, s: 1, r: 160 }, IN], [lands, { x: foot.x, y: foot.y - tall * 0.62, r: 360 }], [lands + 160, { y: foot.y - tall * 0.54 }], [8400, {}]);
      sea.say('jingle', lands);
    }
    sea.say('horn', 1500, 1900, 3100, 3500, 4700, 5100);
    sea.say('snare', 1700, 2300, 2900, 3300, 3900, 4500, 4900);
  }, random);
}
