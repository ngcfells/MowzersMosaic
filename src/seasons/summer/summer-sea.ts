/**
 * Five of summer's holidays under the sea, each with a story of its own (docs/superpowers/specs/2026-12-27-sea-stories-design.md):
 * Summer itself, the Dragon Boat Festival, Pride, Father's Day and Cat Day. The other five are in night-sea.ts.
 */
import { beatOf, tune } from '../../audio/tunes';
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { artSize, artWide, paintedHat, seaArt, seaGrowth } from '../../ui/sea-art';
import type { Random } from '../../ui/season-kit';
import { playSeaStory } from '../../ui/sea-story';
import { IN, OUT, SOFT, track, type Key } from '../../ui/track';
import { SNAIL_BOX_BACK, SNAIL_BOX_FRONT } from './cat-day';
import { heldFlag } from './pride';
import { RAINBOW } from './pride-flags';

const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));

/* ---------- Summer: a beach day upside down ---------- */

const towel = (color: string): string =>
  `<svg viewBox="0 0 200 44" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M26 3 H174 L197 39 H3 Z" fill="#fff6e4" stroke="#4a3b35" stroke-width="3" stroke-linejoin="round"/>${[0, 1, 2, 3].map((stripe) => `<path d="M${36 + stripe * 37} 3 h18 l${(stripe - 1.5) * 4 + 3} 36 h-22 Z" fill="${color}"/>`).join('')}</svg>`;

/** Under water the wave is of air: bright, with bubbles for foam, and its crest curls over to our left, where it goes. */
const AIR_WAVE = `<svg viewBox="0 0 400 200" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><defs><linearGradient id="air-wave" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.45" stop-color="#d3f3ff" stop-opacity="0.8"/><stop offset="1" stop-color="#d3f3ff" stop-opacity="0.12"/></linearGradient></defs><path d="M62 200 C96 168 100 120 78 96 C62 80 38 88 40 108 C18 92 24 44 74 24 C142 -2 214 40 268 104 C304 146 346 182 400 200 Z" fill="url(#air-wave)" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>${([[36, 122, 11], [58, 138, 7], [20, 98, 8], [30, 66, 10], [54, 34, 12], [88, 12, 9], [24, 146, 5], [118, 6, 6]] as const).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" fill-opacity="0.5" stroke="#ffffff" stroke-width="2.5"/>`).join('')}<path d="M118 60 C164 60 204 92 236 132 M130 100 C156 106 178 126 194 150" fill="none" stroke="#ffffff" stroke-opacity="0.8" stroke-width="5" stroke-linecap="round"/></svg>`;

export function playBeachSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy summer!', words: 'is-summer', wordsAt: 5200 }, (sea) => {
    const [comes, gone] = [2700, 4700];
    // The sun is what comes down through the water, and a jelly keeps the shade.
    const sun = sea.size(0.9, 1, 0.9);
    sea.light(sun, '255 240 170', 0.75, 4).go([200, { x: sea.x(0.72), y: sea.y(0.98), o: 0 }], [1100, { o: 1 }], [8400, {}]);
    const shade = sea.size(0.66, artWide('jelly-parasol'), 0.42);
    sea.art('jelly-parasol', shade, 'foot', '', 4).go([200, { x: sea.x(0.14), y: sea.floor, o: 0 }], [800, { o: 1 }], [8400, {}]).breathe(2100);

    const wide = sea.size(1.25, 1, 1.25);
    const wave = sea.add(AIR_WAVE, wide, wide / 2, 'foot', 8);
    wave.go([comes, { x: sea.width + wide * 0.55, y: sea.floor + 2, sy: 0.7 }], [(comes + gone) / 2, { x: sea.x(0.5), sy: 1 }], [gone, { x: -wide * 0.6, sy: 0.75 }]);
    /** When the wave's front is at this place. */
    const hits = (at: number) => comes + ((sea.width + wide * 0.2 - sea.x(at)) / (sea.width + wide * 1.15)) * (gone - comes);

    const cast = [
      { folk: 'pearl' as const, at: 0.17, color: '#e2574c' },
      { folk: 'snail' as const, at: 0.5, color: '#2f8fc4' },
      { folk: 'grumpy' as const, at: 0.83, color: '#f0a830' },
    ];
    for (const [index, { folk, at, color }] of cast.entries()) {
      const who = sea.folk(folk, folk === 'snail' ? 0.78 : 0.9, 6, paintedHat('hat-straw'));
      const cloth = sea.add(towel(color), sea.unit * 1.12, sea.unit * 0.25, 'foot', 5);
      const hit = hits(at);
      const high = sea.y(lerp(0.42, 0.56, random()));
      const lies = { x: sea.x(at), y: sea.floor - sea.unit * 0.07 };
      // They lie flat in the sun. The air picks them up, turns them over once, and puts them down again.
      who.face(folk === 'pearl' ? 1 : -1).fright(hit, hit + 1500).breathe(2000 + index * 260);
      who.go([100 + index * 160, { ...lies, y: sea.y(0.9), o: 0 }], [500 + index * 160, { o: 1 }], [1100 + index * 160, { y: lies.y }, OUT], [1500 + index * 160, { sy: 0.84, sx: 1.06 }, SOFT], [hit, {}, OUT], [hit + 550, { x: lies.x - sea.unit * 0.16, y: high, r: -180, sy: 1, sx: 1 }, IN], [hit + 1250, { x: lies.x, y: lies.y, r: -360 }, OUT], [hit + 1400, { sy: 0.86, sx: 1.08 }], [hit + 1650, { sy: 1, sx: 1 }], [8400, {}]);
      sea.puff(lies.x, sea.floor, hit + 1250, sea.unit * 0.35);
      // Two of the towels come down where they were. The crab's comes down on the crab.
      const over = folk === 'grumpy';
      cloth.go([0, { x: lies.x, y: sea.floor + 3, sy: 0.2, o: 0 }], [500, { sy: 1, o: 1 }, OUT], [hit + 60, {}, OUT], [hit + 800, { y: high - sea.unit * 0.5, r: over ? 160 : -24 }, SOFT], [hit + 1500, { x: lies.x + sea.unit * 0.2, y: sea.y(0.42), r: over ? 200 : 14 }, SOFT], [hit + 2100, over ? { x: lies.x, y: sea.floor - who.height * 0.58, r: 180 + 8, sx: 0.92, sy: 1.7 } : { x: lies.x, y: sea.floor + 3, r: 0 }], [8400, {}]);
      if (over) {
        cloth.box.style.zIndex = '7';
        who.does([{ transform: 'none' }, { transform: 'translateX(-5%)' }, { transform: 'translateX(5%)' }, { transform: 'none' }], hit + 2500, 420, 3);
      } else who.hop(hit + 1900, 3, 10);
    }
    sea.say('whoosh', comes + 300);
    sea.say('squeak', hits(0.83) + 200, hits(0.5) + 200, hits(0.17) + 200);
    sea.say('thud', hits(0.83) + 1250);
  }, random);
}

/* ---------- Dragon Boat: the race of the sea slugs ---------- */

export function playDragonSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Dragon Boat Festival!', words: 'is-dragon-boat', wordsAt: 5200, ms: 8000 }, (sea) => {
    const [away, cross, stop] = [1300, 4900, 5300];
    const beat = beatOf('race-drum-short');
    const ledge = 0.36;
    sea.land((share) => ledge + Math.sin(share * 9) * 0.008, '#456570', '#a9c3bd');
    const long = Math.min(sea.width * 0.5, sea.room * 0.8);
    const tall = long * 0.3;
    const finish = sea.x(0.82);
    // The finish is a strand of kelp from top to floor. It is painted lying, so it is turned.
    const line = sea.room * 0.96;
    sea.add(seaArt('kelp-strand'), line, line * 0.1, 'middle', 5).go([300, { x: finish, y: sea.y(0.5), r: 90, o: 0 }], [900, { o: 1 }], [8800, {}]);
    const lanes = [
      { folk: 'pearl' as const, y: sea.y(ledge) + 3, z: 5, tint: 'filter:hue-rotate(215deg) saturate(1.1)', lead: 1, scale: 0.86 },
      { folk: 'grumpy' as const, y: sea.floor + 2, z: 7, tint: '', lead: -1, scale: 1 },
    ];
    for (const { folk, y, z, tint, lead, scale } of lanes) {
      const near = finish - (long * scale) / 2 - sea.width * 0.015;
      // Neck and neck: first the one is ahead, then the other.
      const way: readonly (readonly [number, number])[] = [[200, -long * 0.7], [away - 200, sea.x(0.02)], [away, sea.x(0.02)], [2300, lerp(sea.x(0.02), near, 0.3 + lead * 0.09)], [3300, lerp(sea.x(0.02), near, 0.55 - lead * 0.09)], [4300, lerp(sea.x(0.02), near, 0.8 + lead * 0.06)], [stop, near], [8800, near]];
      const [w, h] = [long * scale, tall * scale];
      const slug = sea.add(seaArt('nudibranch', tint), w, h, 'foot', z);
      slug.face(-1).go(...way.map(([at, x]): Key => [at, { x, y }]));
      slug.does([{ transform: 'none' }, { transform: 'scale(1.09, 0.88)' }, { transform: 'none' }], away, beat, 8, 'ease-in-out');
      const drum = sea.art('drum-barrel', h * 0.85, 'foot', '', z);
      drum.go(...way.map(([at, x]): Key => [at, { x: x + w * 0.13, y: y - h * 0.72 }]));
      const who = sea.folk(folk, (long * scale * 0.4) / sea.unit, z);
      who.face(1).go(...way.map(([at, x]): Key => [at, { x: x - w * 0.16, y: y - h * 0.72 }]));
      who.does([{ transform: 'none' }, { transform: 'translateY(-9%) rotate(-7deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], away, beat, 8);
      // Then they see who was there before them.
      who.lookUp(stop + 300, 7900, 12);
    }
    // The third one sleeps. It hangs in the current on its back, and the current is quick.
    const nap = long * 0.62;
    const sleeper = sea.add(seaArt('nudibranch', 'filter:hue-rotate(75deg) brightness(1.35)'), nap, nap * 0.42, 'middle', 8);
    sleeper.face(-1);
    sleeper.go([3000, { x: -nap, y: sea.y(0.84), r: 172 }], [3900, { x: sea.x(0.3), y: sea.y(0.78), r: 188 }, SOFT], [cross, { x: finish, y: sea.y(0.84), r: 172 }], [6100, { x: sea.width + nap, y: sea.y(0.9), r: 190 }]);
    for (const index of range(5, (each) => each)) sea.bubbles(sea.x(0.12 + index * 0.17), sea.y(0.88), 3500 + index * 420, 1, 13);
    for (const wait of [0, 200]) sea.ring(finish, sea.y(0.84), cross + wait, sea.room * 0.5, '255 226 140', 1100);
    const judge = sea.folk('snail', 0.5, 8);
    judge.face(-1).go([500, { x: sea.width + sea.unit, y: sea.floor }], [1300, { x: sea.x(0.92) }, OUT], [8800, {}]).walk(500, 900).hop(cross, 4, 18);
    sea.cues.push(tune('race-drum-short', away));
    sea.say('horn', away - 100);
    sea.say('jingle', cross);
    sea.say('squeak', stop + 400);
  }, random);
}

/* ---------- Pride: the garden eels ---------- */

export function playPrideSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Pride!', words: 'is-pride', wordsAt: 5000 }, (sea) => {
    const each = clamp(Math.round(sea.width / 420), 1, 4);
    const count = each * RAINBOW.length;
    const tall = Math.min(sea.room * 0.7, (sea.width / count) * 4.6);
    const [w, h] = artSize('garden-eel');
    const wide = (tall * w) / h;
    const [walks, passed, up] = [2300, 3900, 4100];
    const mask = 'url(sprites/sea/garden-eel.webp) center / 100% 100% no-repeat';
    for (const index of range(count, (one) => one)) {
      const color = RAINBOW[Math.floor(index / each)]!;
      const at = (index + 0.5) / count;
      // Its hill of sand stands still; what is over the hill comes out of it. What is still below is cut off.
      const eel = sea.add(
        `<div style="position:absolute;inset:0 0 9%;overflow:hidden"><div class="garden-eel" style="position:absolute;left:0;top:0;width:100%;height:${(100 / 0.91).toFixed(2)}%;isolation:isolate">${seaArt('garden-eel', 'clip-path:inset(0 0 10% 0)')}<i style="position:absolute;inset:0;background:${color};mix-blend-mode:multiply;opacity:0.86;clip-path:inset(0 0 10% 0);-webkit-mask:${mask};mask:${mask}"></i></div></div><div style="position:absolute;inset:0">${seaArt('garden-eel', 'clip-path:inset(86% 0 0 0)')}</div>`,
        wide, tall, 'foot', 5,
      );
      eel.go([0, { x: sea.x(at) - wide * 0.13, y: sea.floor + tall * 0.05, o: 0 }], [300, { o: 1 }], [8400, {}]);
      const first = 500 + index * (1300 / count);
      const ducks = lerp(walks, passed, at) - 260;
      const again = up + index * (700 / count);
      const mover = eel.box.querySelector('.garden-eel')!;
      const down = tall * 0.93;
      track(mover, [[first, { y: down }, OUT], [first + 480, { y: 0 }], [ducks, {}, IN], [ducks + 150, { y: down }], [again, {}, OUT], [again + 480, { y: 0 }], [8400, {}]]);
      // Then the row waves, one a little after the other, as a flag does.
      const beat = 1300;
      eel.does([{ transform: 'skewX(0deg)' }, { transform: 'skewX(-9deg)' }, { transform: 'skewX(0deg)' }, { transform: 'skewX(9deg)' }, { transform: 'skewX(0deg)' }], again + 500, beat, 3, 'ease-in-out');
      if (index % each === 0) sea.say('pluck', first, again);
    }
    // The crab only wants to walk by. They are gone wherever it comes; it looks round, and there they are behind it.
    const crab = sea.folk('grumpy', 0.8, 8);
    crab.go([walks - 500, { x: -sea.unit, y: sea.floor + 3 }], [passed, { x: sea.x(0.92) }], [passed + 700, {}], [passed + 2100, { x: sea.x(0.5) }, SOFT], [8400, {}]);
    // The bisexual flag or the Ally flag, each half of the time (owner, 2027-01-01).
    crab.wear(heldFlag('grumpy', random() < 0.5 ? 'bi' : 'ally'));
    crab.face(1, passed + 350).walk(walks - 500, 2000).walk(passed + 700, 1300).hop(passed + 2200, 3, 14);
    sea.say('scuttle', walks - 200);
    sea.say('squeak', passed + 400);
  }, random);
}

/* ---------- Father's Day: more than could fit ---------- */

export function playFathersSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Father’s Day!', words: 'is-fathers', wordsAt: 5200, ms: 8000 }, (sea) => {
    const tall = Math.min(sea.room * 0.66, sea.width * 0.8);
    const wide = tall * artWide('seahorse-plain');
    const here = { x: sea.x(0.5), y: sea.y(0.42) };
    const pouch = { x: here.x + wide * 0.12, y: here.y + tall * 0.17 };
    sea.stand(seaGrowth('sea-fan', 0.07, 0.26, 0), seaGrowth('anemone-tube-tall', 0.94, 0.32, 1));
    const father = sea.art('seahorse-plain', tall, 'middle', '', 6);
    father.go([200, { x: -wide, y: here.y }], [1300, here, OUT], [8800, {}]).face(1);
    // One comes out, and he looks proud. Two more. Then they do not stop.
    const times = [1700, 2300, 2480, ...range(34, (index) => 3050 + index * 62)];
    for (const at of [1700, 2300, 2480]) father.does([{ transform: 'none' }, { transform: 'scale(1.07, 0.95)' }, { transform: 'none' }], at - 120, 170);
    father.does([{ transform: 'none' }, { transform: 'scale(1.04, 0.97) rotate(-2deg)' }, { transform: 'scale(0.98, 1.02) rotate(2deg)' }, { transform: 'none' }], 3000, 260, 8);
    for (const [index, at] of times.entries()) {
      const small = tall * lerp(0.13, 0.19, random());
      const angle = index * 2.399;
      const far = Math.sqrt((index + 4) / (times.length + 4));
      const goal = { x: here.x + Math.cos(angle) * far * (sea.width * 0.5 - small * 0.4), y: here.y + Math.sin(angle) * far * sea.room * 0.4 };
      const way = goal.x < here.x ? 1 : -1;
      // The last one is a while in coming, and only goes as far as his head.
      const last = index === times.length - 1;
      const from = last ? 5500 : at;
      const end = last ? { x: here.x + wide * 0.02, y: here.y - tall * 0.52 - small * 0.36 } : goal;
      sea.art('seahorse-plain', small, 'middle', `filter:hue-rotate(${(index % 5) * 9 - 18}deg) brightness(1.12)`, last || index % 2 ? 7 : 5)
        .face(last ? 1 : way as 1 | -1)
        .go([from, { ...pouch, s: 0.15, o: 0 }], [from + 80, { o: 1 }], [from + 300, { x: pouch.x + small * 1.4, y: pouch.y - small * 0.4, s: 0.8 }, OUT], [from + 1200, { ...end, s: 1 }, SOFT], [8800, {}])
        .swim(620 + (index % 6) * 70);
    }
    sea.say('pop', 1700, 2300, 2480, ...range(8, (index) => 3050 + index * 250), 5500);
    sea.say('cheep', 1900, 2700, 5800, 6700);
  }, random);
}

/* ---------- Cat Day: two eyes at a time ---------- */

export function playCatDaySea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Cat Day!', words: 'is-cat-day', wordsAt: 5500, ms: 8000 }, (sea) => {
    sea.land((share) => 0.78 + Math.sin(share * 7 + 0.6) * 0.07 + Math.sin(share * 19) * 0.025, '#51626c', '#2b3840');
    const narrow = sea.width < sea.room * 1.3;
    const holes = narrow
      ? [[0.2, 0.6], [0.53, 0.66], [0.83, 0.56], [0.3, 0.28], [0.72, 0.24]] as const
      : [[0.09, 0.52], [0.26, 0.24], [0.4, 0.6], [0.61, 0.58], [0.76, 0.26], [0.92, 0.54]] as const;
    const size = sea.size(0.24, 1.2, 0.25);
    const [comes, stops, all, out] = [3100, 4100, 4300, 4800];
    const looks = ['', '', 'filter:grayscale(1) brightness(1.15)', '', 'filter:sepia(0.4) saturate(0.45) brightness(1.4)', ''];
    const middle = { x: sea.x(0.5), y: sea.y(0.44) };
    const shrimpTall = size * 0.62;
    for (const [index, [at, up]] of holes.entries()) {
      const [x, y] = [sea.x(at), sea.y(up)];
      sea.add('<svg viewBox="0 0 120 100" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M8 58 C2 24 30 4 62 5 C98 6 118 30 113 58 C109 86 84 96 56 95 C28 94 12 82 8 58 Z" fill="#0b1218" stroke="#33434c" stroke-width="7"/><path d="M14 72 C28 92 84 96 106 70" fill="none" stroke="#7f939c" stroke-width="4" stroke-linecap="round"/></svg>', size * 1.25, size * 1.04, 'middle', 4)
        .go([0, { x, y, o: 0 }], [500, { o: 1 }], [8800, {}]);
      // Two eyes, now here and now there. When the shrimp stops, all of them.
      const first = 800 + ((index * 2) % holes.length) * 330 + (index % 2) * 160;
      const pair = sea.add(`<svg viewBox="0 0 80 36" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true">${[17, 63].map((eye) => `<ellipse cx="${eye}" cy="18" rx="15" ry="16" fill="${index % 2 ? '#c5e04a' : '#7fd36b'}"/><ellipse cx="${eye}" cy="18" rx="6" ry="13" fill="#0a0f12"/><circle cx="${eye - 4}" cy="11" r="3.5" fill="#fff"/>`).join('')}</svg>`, size * 0.62, size * 0.28, 'middle', 5);
      pair.go([first, { x, y, sy: 0, o: 1 }], [first + 130, { sy: 1 }], [first + 620, {}], [first + 700, { sy: 0 }], [first + 780, { sy: 1 }], [first + 1200, {}], [first + 1290, { sy: 0 }], [all + index * 30, {}], [all + 120 + index * 30, { sy: 1 }, OUT], [out - 80, { s: 1.15 }], [out + 60, { o: 0 }]);
      // Then they come, all at once, and all for the same one.
      const angle = (index / holes.length) * Math.PI * 2 - Math.PI * 0.85;
      const heap = { x: middle.x + Math.cos(angle) * size * (narrow ? 0.95 : 1.25), y: middle.y + Math.sin(angle) * size * 0.72 };
      const long = size * 1.22;
      const cat = index % 2 ? 'catfish-black' : 'catfish';
      const fish = sea.art(cat, long / artWide(cat), 'middle', looks[index]!, 6 + (index % 2));
      const way = x < middle.x ? 1 : -1;
      fish.face(way);
      fish.go([out, { x, y, s: 0.45, o: 0 }], [out + 90, { o: 1 }, OUT], [out + 260, { s: 0.8 }], [out + 700, { x: lerp(heap.x, middle.x, 0.45), y: lerp(heap.y, middle.y, 0.45), s: 1 }, OUT], [out + 1150, { ...heap, r: way * 10 }, SOFT], [out + 1500, { r: 0 }], [8800, {}]).swim(720 + index * 60);
    }
    // The shrimp stops in the middle, because it is so quiet here. It is out of the heap before the heap is one.
    const shrimp = sea.art('shrimp', shrimpTall, 'middle', '', 9);
    shrimp.face(1);
    shrimp.go(
      [comes, { x: -shrimpTall * 2, y: sea.y(0.5) }],
      [stops, middle, OUT],
      [out + 330, {}],
      [out + 360, { sy: 0.8 }],
      [out + 560, { y: sea.y(1), sy: 1, r: -30 }, OUT],
      [out + 1500, { r: 0 }, SOFT],
      [out + 2100, { x: middle.x + size * 0.1, y: middle.y - size * 1.42 }],
      [8800, {}],
    ).swim(560);
    // Safe on top of them, it sees that the uppermost has not been washed.
    sea.scrub(shrimp, middle.x + size * 0.1 + shrimp.width * 0.34, middle.y - size * 1.12, size * 0.4, out + 2140, 800);
    // The snail cat has her box, and wants no shrimp.
    const snail = sea.folk('snail', 0.62, 10);
    for (const [html, front] of [[SNAIL_BOX_BACK, false], [SNAIL_BOX_FRONT, true]] as const) snail.wear(`<div class="snail-box">${html}</div>`, front);
    snail.face(1).go([400, { x: -sea.unit, y: sea.floor }], [3000, { x: sea.x(narrow ? 0.5 : 0.14) }, OUT], [8800, {}]).walk(400, 2200).lookUp(out + 200, 7600, -7);
    for (const wait of [0, 160]) sea.ring(middle.x, middle.y, out + 680 + wait, size * 3, '255 246 200', 800);
    sea.bubbles(middle.x, middle.y - size * 0.4, out + 700, 8, 11);
    sea.say('tok', 900, 1500, 2100, 2700);
    sea.say('scuttle', comes + 200);
    sea.say('whoosh', out);
    sea.say('thud', out + 700);
    sea.say('squeak', out + 380, out + 2100);
  }, random);
}
