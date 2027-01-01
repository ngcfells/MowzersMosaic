/**
 * Winter's holidays under the sea, each with a story of its own (docs/superpowers/specs/2026-12-27-sea-stories-design.md). Christmas and
 * Yule have theirs in christmas.ts and yule-wins.ts. On the holidays of a faith nobody wears a hat and nothing is a joke; there
 * is no menorah and no kinara in the water.
 */
import { beatOf, tune } from '../../audio/tunes';
import { clamp, lerp, share } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { artSize, artWide, seaArt, seaDrift, seaGlow, seaGrowth, seaThing } from '../../ui/sea-art';
import { svg, type Random } from '../../ui/season-kit';
import { playSeaStory, type Actor } from '../../ui/sea-story';
import { IN, OUT, SOFT, type Key } from '../../ui/track';
import { LETTER_PATHS } from './dreidels';

const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));

/* ---------- Winter: the snail cat's shell is a sled ---------- */

/** The slope: high on our left, then down, then flat. */
const slope = (share: number): number => {
  const down = clamp((share - 0.16) / 0.56, 0, 1);
  return lerp(0.62, 0.07, down * down * (3 - 2 * down));
};

export function playWinterSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy winter!', words: 'is-winter-sea', wordsAt: 3600 }, (sea) => {
    const at = (share: number) => ({ x: sea.x(share), y: sea.y(slope(share)) + 4 });
    /** How steep it is there, in degrees. */
    const lean = (share: number) => (Math.atan2(at(share + 0.02).y - at(share - 0.02).y, sea.x(0.04)) * 180) / Math.PI;
    sea.land(slope, '#f1ead6', '#ffffff');
    seaDrift(sea.scene, sea.view, sea.floor, sea.room, random, [{ name: 'plankton-star' }], { count: 22, size: [0.03, 0.06], band: [0.35, 0.95], sink: [0.06, 0.2], turn: 30 });
    sea.art('snow-sponge', sea.size(0.3), 'foot').go([0, { ...at(0.93), s: 0 }], [500, { s: 1 }, OUT], [900, { s: 1 }]);

    const [top, end, slides, stops] = [0.13, 0.76, 1700, 3500];
    const snail = sea.folk('snail', 0.86).face(1);
    snail.go(
      [200, { x: -sea.unit, y: at(0).y }],
      [1300, { ...at(top) }, SOFT],
      [slides, { ...at(top) }],
      // Slowly over the edge, then faster and faster.
      ...range(13, (step): Key => {
        const share = (step + 1) / 13;
        const spot = lerp(top, end, share);
        return [slides + (stops - slides) * Math.sqrt(share) ** 1.15, { ...at(spot), r: share < 1 ? lean(spot) : 0 }];
      }),
      [stops + 200, { y: at(end).y + snail.height * 0.16, r: -4 }, OUT],
      [7600, {}],
    );
    snail.walk(200, 1100);
    // The grumpy crab gives it the push that it did not ask for, and looks after it.
    const crab = sea.folk('grumpy', 0.8, 5);
    crab.go([300, { x: -sea.unit * 1.2, y: at(0).y }], [1400, { x: sea.x(0.02) }], [slides - 60, {}], [slides + 80, { x: sea.x(0.07) }, OUT], [slides + 500, { x: sea.x(0.05) }], [7600, {}]);
    crab.walk(300, 1100).hop(stops + 500, 4, 12);
    // A soft pile, from which only its face looks out.
    const wide = snail.width * 1.5;
    const pile = sea.add(svg('0 0 200 80', '<path d="M0 80 C8 52 34 50 50 34 C68 14 92 22 104 32 C122 22 146 28 154 46 C178 48 194 60 200 80 Z" fill="#fbf6e6" stroke="#d9ceae" stroke-width="2.5"/><path d="M40 62 q14 -10 30 -4 M96 56 q18 -12 36 0 M70 72 q10 -6 22 -2" fill="none" stroke="#d9ceae" stroke-width="2.5" stroke-linecap="round"/>'), wide, snail.height * 0.66, 'foot', 7);
    pile.go([stops - 60, { x: at(end).x, y: sea.floor + 3, sx: 0.3, sy: 0 }], [stops + 180, { sx: 1.06, sy: 1.12 }, OUT], [stops + 420, { sx: 1, sy: 1 }], [7600, {}]);
    sea.puff(at(end).x, at(end).y - 10, stops, sea.unit * 0.9, '#fbf6e6', 14);
    const pearl = sea.folk('pearl', 0.7, 5);
    pearl.go([0, { x: sea.width + sea.unit, y: at(1).y }], [stops + 500, {}], [stops + 1500, { x: sea.x(0.95) }, OUT], [7600, {}]);
    pearl.walk(stops + 500, 1000).hop(stops + 1700, 4, 12);
    sea.say('whoosh', slides + 200, slides + 1000);
    sea.say('thud', stops);
  }, random);
}

/* ---------- Hanukkah: the dreidel falls ---------- */

/** Where the face of the painted dreidel is in its picture, in its pixels: the letter is drawn there, in the letters' own box of 48 x 48. */
const DREIDEL_FACE = [21, 57.2, 86.4, 96.7] as const;
const LETTERS = ['nun', 'gimel', 'hey', 'shin'] as const;

/** A wooden dreidel without the stone it stands on, and the letters of its four sides one over the other. */
function dreidelHtml(): string {
  const [wide, tall] = artSize('dreidel');
  const [left, top, faceWide, faceTall] = DREIDEL_FACE;
  const letter = (name: (typeof LETTERS)[number]) =>
    `<svg class="sea-letter" viewBox="0 0 48 48" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;left:${share(left, wide)};top:${share(top, tall)};width:${share(faceWide, wide)};height:${share(faceTall, tall)};overflow:visible"><path d="${LETTER_PATHS[name]}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return seaArt('dreidel', 'clip-path:polygon(0 0,100% 0,100% 72%,56% 82.5%,44% 82.5%,0 72%)') + LETTERS.map(letter).join('');
}

export function playHanukkahSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, {}, (sea) => {
    const [lands, falls] = [2300, 4700];
    // A dune at our right, for who has to look over the snail cat's shell.
    sea.land((share) => 0.2 * Math.exp(-(((share - 0.76) / 0.12) ** 2)), '#cdb98a', '#e9dcb4');
    sea.stand(seaGrowth('seagrass-tuft', 0.04, 0.24, 0), seaGrowth('sea-fan', 0.97, 0.26, 2));
    // They wait around it, each in its place, and lean in as it slows.
    const waiting = [
      { who: sea.folk('grumpy', 0.8).face(1), x: 0.15, y: 0.02, lean: 7 },
      { who: sea.folk('pearl', 0.68, 4).face(-1), x: 0.76, y: 0.2, lean: -7 },
      { who: sea.folk('snail', 0.72, 7).face(-1), x: 0.86, y: 0, lean: -5 },
    ];
    for (const [index, { who, x, y, lean }] of waiting.entries()) {
      const side = x < 0.5 ? -1 : 1;
      who.go([200 + index * 250, { x: x < 0.5 ? -sea.unit : sea.width + sea.unit, y: sea.y(y) }], [1500 + index * 200, { x: sea.x(x) }, OUT], [lands + 1100, {}], [falls - 300, { r: lean, x: sea.x(x) - side * 6 }, SOFT], [falls + 200, { r: 0, x: sea.x(x) }, OUT], [7600, {}]);
      who.walk(200 + index * 250, 1200).breathe();
    }
    const tall = Math.min(sea.room * 0.5, sea.width * 0.46);
    const dreidel = sea.add(dreidelHtml(), tall * artWide('dreidel'), tall, 'foot', 6);
    // Its point is at 82% of the picture.
    const ground = sea.floor + tall * 0.17;
    const mid = sea.x(0.45);
    dreidel.box.style.transformOrigin = '50% 82%';
    const spin = range(9, (step): Key => {
      const share = (step + 1) / 9;
      return [lerp(lands, falls - 300, share), { x: mid - tall * 0.26 * share ** 2 + Math.sin(share * 9) * sea.unit * 0.12, y: ground, r: Math.sin(share * 21) * lerp(1, 13, share ** 2) }];
    });
    dreidel.go([100, { x: mid, y: sea.y(1.35), r: 3 }], [800, { x: mid + 24, y: sea.y(0.8), r: -3 }, SOFT], [1500, { x: mid - 18, y: sea.y(0.38), r: 3 }, SOFT], [lands, { x: mid, y: ground, r: 0 }, IN], ...spin, [falls, { r: 80, x: mid - tall * 0.24, y: ground - tall * 0.09 }, IN], [falls + 160, { r: 74 }], [falls + 320, { r: 80 }], [7600, {}]);
    // Its sides go by, quickly at first and then so slowly that each can be read; it falls with gimel up.
    const turns = [...range(16, (step) => 100 + step * 170), ...range(6, (step) => 2900 + step * (190 + step * 32))].filter((time) => time < falls - 250);
    const letters = [...dreidel.box.querySelectorAll<HTMLElement>('.sea-letter')];
    const last = turns.length - 1;
    for (const [index, letter] of letters.entries()) {
      const shown = turns.map((time, turn) => ({ time, on: (last - turn + 1) % 4 === index }));
      const frames = [{ time: 0, on: shown[0]!.on }, ...shown, { time: falls, on: shown.at(-1)!.on }];
      letter.animate?.(frames.map(({ time, on }) => ({ offset: time / falls, opacity: on ? 1 : 0, easing: 'steps(1, end)' })), { duration: falls, fill: 'both' });
    }
    for (const [turn, time] of turns.entries()) {
      const long = (turns[turn + 1] ?? time + 300) - time;
      dreidel.does([{ transform: 'scaleX(0.74)' }, { transform: 'scaleX(1)' }, { transform: 'scaleX(0.74)' }], time, long);
    }
    // Its coins sink to each of them in turn.
    for (const [index, { x, y }] of waiting.entries()) {
      for (let coin = 0; coin < 3; coin += 1) {
        const from = falls + 500 + index * 550 + coin * 120;
        const to = sea.x(x) + (x < 0.5 ? 1 : -1) * sea.unit * (0.5 + coin * 0.16);
        sea.art('coin-gold', sea.unit * 0.24, 'middle', '', 8).go([from, { x: lerp(mid, to, 0.6), y: sea.y(0.95), o: 0, ry: 0 }], [from + 200, { o: 1 }], [from + 1000, { x: to, y: sea.y(y) - sea.unit * 0.1, ry: 360 }, SOFT], [7600, {}]);
      }
      sea.say('coin', falls + 1500 + index * 550);
    }
    sea.say('spin', 300, 1500, lands);
    sea.say('thud', falls);
  }, random);
}

/* ---------- Kwanzaa: a drum calls, and the sea answers ---------- */

export function playKwanzaaSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, {}, (sea) => {
    const tall = sea.size(0.36);
    const mid = sea.x(0.5);
    sea.art('drum-djembe', tall, 'foot', '', 6).go([200, { x: mid, y: sea.floor + 2, s: 0.4, o: 0 }], [800, { s: 1, o: 1 }, OUT], [7600, {}]);
    const drummer = sea.folk('grumpy', 0.95, 5);
    drummer.go([200, { x: mid, y: sea.floor + sea.unit }], [1000, { y: sea.floor - tall * 0.6 }, OUT], [7600, {}]);
    const skin = { x: mid, y: sea.floor - tall * 0.92 };
    // Seven calls. After each one somebody comes that was not there before, and takes a place around the drum.
    const places = [[0.1, 0.5], [0.9, 0.52], [0.17, 0.05], [0.83, 0.04], [0.26, 0.7], [0.74, 0.72], [0.5, 0.86]] as const;
    const guests: ((index: number) => Actor)[] = [
      () => sea.fish(3, sea.unit * 0.74),
      () => sea.fish(5, sea.unit * 0.66),
      () => sea.folk('snail', 0.74),
      () => sea.folk('pearl', 0.76),
      () => sea.fish(1, sea.unit * 0.76),
      () => sea.fish(4, sea.unit * 0.7),
      () => sea.art('jelly-gold', sea.unit * 0.66),
    ];
    for (const [index, make] of guests.entries()) {
      const call = 1300 + index * 720;
      const [x, y] = places[index]!;
      const guest = make(index);
      const left = x < 0.5;
      guest.face(left ? 1 : -1);
      guest.go([call + 120, { x: x === 0.5 ? mid : left ? -sea.unit : sea.width + sea.unit, y: x === 0.5 ? -sea.unit : sea.y(y) }], [call + 1000, { x: sea.x(x), y: sea.y(y) }, OUT], [7600, {}]);
      if (guest.folk) guest.walk(call + 120, 900);
      else guest.swim(1100 + index * 60);
      drummer.does([{ transform: 'none' }, { transform: 'translateY(-14%) rotate(-5deg)', offset: 0.5 }, { transform: 'none' }], call - 220, 300);
      for (const wait of [0, 170]) sea.ring(skin.x, skin.y, call + wait, sea.unit * 3, ['255 90 90', '255 214 90', '110 235 150'][index % 3]!);
      sea.ring(sea.x(x), sea.y(y) - (guest.folk ? guest.height / 2 : 0), call + 1000, sea.unit * 1.2);
      sea.say('drum-low', call);
      sea.say('drum-slap', call + 180, call + 360);
    }
    // All seven are there: one great ring.
    for (const wait of [0, 260, 520]) sea.ring(skin.x, skin.y, 6500 + wait, Math.max(sea.width, sea.room) * 1.1, '255 226 150', 1500);
    sea.say('drum-low', 6500, 6760, 7020);
  }, random);
}

/* ---------- Chinese New Year: many fish are a dragon ---------- */

export function playNewYearSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Chinese New Year!', words: 'is-new-year', wordsAt: 2600, ms: 8200 }, (sea) => {
    const size = sea.size(0.24, 1.4, 0.3);
    const parts = 9;
    // Flatter waves on a narrow page, or it would swim almost straight up and down.
    const wave = Math.min(0.27, (0.34 * sea.width) / sea.room);
    /** Where the head is after so many milliseconds. */
    const way = (time: number) => {
      const share = time / 7600;
      return { x: sea.x(-0.25 + 1.5 * (share < 0.5 ? share * 2 : 2 - share * 2) * 0.94), y: sea.y(0.5 + wave * Math.sin(share * Math.PI * 5.2) - 0.06 * share) };
    };
    // What follows is so far behind on the path itself, not in time: the pieces hold together uphill and downhill.
    const step = 20;
    const start = -4000;
    const gone = [0];
    for (let time = start; time < 9000; time += step) {
      const [here, next] = [way(time), way(time + step)];
      gone.push(gone.at(-1)! + Math.hypot(next.x - here.x, next.y - here.y));
    }
    /** When the head was so many pixels behind the place where it is at `time` (or ahead of it, with less than 0). */
    const earlier = (time: number, behind: number) => {
      const goal = gone[Math.round((time - start) / step)]! - behind;
      const at = gone.findIndex((length) => length >= goal);
      if (at < 1) return at === 0 ? start : 9000;
      return start + (at - 1 + (goal - gone[at - 1]!) / (gone[at]! - gone[at - 1]! || 1)) * step;
    };
    const link = size * 1.05;
    const follow = (actor: Actor, behind: number, lift = 0) => {
      const from = 200;
      actor.along(from, 7900, (share) => {
        const time = earlier(share * 7900, behind);
        const [here, soon] = [way(time), way(time + 60)];
        const right = time < 3800;
        const turn = (Math.atan2(soon.y - here.y, Math.abs(soon.x - here.x) + 0.01) * 180) / Math.PI;
        return { x: here.x, y: here.y + lift, r: clamp(turn, -55, 55) * (right ? 1 : -1) };
      }, 60);
      actor.face(1, from + earlier(3800, -behind) - 130);
    };
    // The pearl it is after is always a little ahead.
    const pearl = sea.add('<img src="sprites/fourth/pearl-moon.webp" alt="" draggable="false" style="display:block;width:100%;height:100%">', size * 0.5, size * 0.5, 'middle', 7);
    follow(pearl, -link * 1.7);
    for (let index = parts; index >= 1; index -= 1) {
      const fish = sea.fish(2, size * 1.1, 5);
      follow(fish, index * link, size * 0.36);
      fish.swim(500 + index * 30);
      const cloth = sea.art(index === parts ? 'dragon-tail' : 'dragon-cloth', size, 'middle', '', 6);
      follow(cloth, index * link);
      // First they are only a line of fish; then the cloth comes over them, from the head to the tail.
      const on = 900 + index * 110;
      cloth.does([{ transform: 'translateY(-60%)', opacity: 0 }, { transform: 'translateY(-60%)', opacity: 0, offset: 0.7 }, { transform: 'none', opacity: 1 }], 0, on);
      cloth.does([{ transform: 'translateY(-5%)' }, { transform: 'translateY(6%)' }, { transform: 'translateY(-5%)' }], on, 760, 10, 'ease-in-out');
    }
    const head = sea.art('dragon-head', size * 1.5, 'middle', '', 7);
    follow(head, 0, -size * 0.1);
    head.does([{ transform: 'rotate(-5deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-5deg)' }], 0, 760, 11, 'ease-in-out');
    const [grumpy, snail] = [sea.folk('grumpy', 0.62, 5), sea.folk('snail', 0.6, 5).face(-1)];
    grumpy.go([100, { x: sea.x(0.12), y: sea.floor + sea.unit }], [800, { y: sea.floor }, OUT], [8000, {}]);
    snail.go([300, { x: sea.x(0.87), y: sea.floor + sea.unit }], [1000, { y: sea.floor }, OUT], [8000, {}]);
    for (const [index, who] of [grumpy, snail].entries()) for (let beat = 0; beat < 4; beat += 1) who.hop(1600 + index * 200 + beat * 1500, 2, 9);
    sea.say('drum-low', ...range(7, (beat) => 900 + beat * 840));
    sea.say('drum-slap', ...range(7, (beat) => 1320 + beat * 840));
  }, random);
}

/* ---------- Boxing Day: everybody moves one shell up ---------- */

/** The shells, big to small, and where the middle of each one's opening is: shares of its picture. */
const SHELLS = [['shell-whelk', 0.83, 0.62], ['shell-moon', 0.83, 0.56], ['shell-top', 0.79, 0.64], ['shell-whelk', 0.83, 0.62], ['shell-moon', 0.83, 0.56]] as const;
/** On a narrow page the shells lie on ledges, one over the other: share across, share up. */
const LEDGES = [[0.3, 0], [0.7, 0.2], [0.27, 0.4], [0.68, 0.57], [0.3, 0.78]] as const;
const LEDGE = svg('0 0 200 60', '<path d="M6 14 C30 4 60 12 96 8 C130 4 172 4 194 14 C200 24 180 34 158 38 C140 52 112 46 96 56 C78 60 66 44 44 42 C22 40 2 28 6 14 Z" fill="#6d6275" stroke="#3d3547" stroke-width="3" stroke-linejoin="round"/><path d="M14 14 C40 8 60 16 98 12 C130 8 168 9 186 15" fill="none" stroke="#a398ad" stroke-width="5" stroke-linecap="round"/><path d="M60 26 q14 6 30 0 M112 30 q12 6 26 0" fill="none" stroke="#3d3547" stroke-width="2" stroke-linecap="round"/>');

export function playBoxingSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Boxing Day!', words: 'is-boxing', wordsAt: 5200, ms: 8200 }, (sea) => {
    seaDrift(sea.scene, sea.view, sea.floor, sea.room, random, [{ name: 'plankton-star' }], { count: 10, size: [0.03, 0.05], band: [0.5, 0.95], turn: 40 });
    // The first shell is new and empty; in each of the others lives a crab, and the last crab has none.
    const narrow = sea.width < sea.room * 1.3;
    const big = narrow ? Math.min(sea.room * 0.26, sea.width * 0.42) : sea.size(0.46, 3.9, 0.94);
    const talls = range(5, (index) => big * (narrow ? 0.88 : 0.82) ** index);
    const wides = talls.map((tall, index) => tall * artWide(SHELLS[index]![0]));
    const gap = (sea.width * 0.9 - wides.reduce((sum, wide) => sum + wide, 0)) / 6;
    let edge = gap;
    const spots = wides.map((wide, index) => {
      const x = edge + wide / 2;
      edge += wide + gap;
      return narrow ? { x: sea.x(LEDGES[index]![0]), y: sea.y(LEDGES[index]![1]) } : { x, y: sea.floor + 1 };
    });
    const last = { x: spots[4]!.x + wides[4]! * (narrow ? 1.5 : 1.15), y: spots[4]!.y };
    if (narrow) {
      for (const [index, spot] of spots.entries()) {
        if (index === 0) continue;
        const wide = wides[index]! * (index === 4 ? 2.3 : 1.35);
        sea.add(LEDGE, wide, wide * 0.3, 'middle', 4).go([index * 80, { x: spot.x + (index === 4 ? wides[4]! * 0.5 : 0), y: spot.y + wide * 0.1, o: 0 }], [400 + index * 80, { o: 1 }]);
      }
    }
    /** Where a crab's middle is when it looks out of its shell. */
    const door = (index: number) => ({ x: spots[index]!.x + wides[index]! * (SHELLS[index]![1] - 0.5), y: spots[index]!.y - talls[index]! * (1 - SHELLS[index]![2]) });
    const crabTall = talls.map((tall) => tall * 0.56);
    for (const [index, tall] of talls.entries()) {
      const spot = spots[index]!;
      const at = 200 + index * 90;
      const moves = 1700 + index * 820;
      const shell = sea.art(SHELLS[index]![0], tall, 'foot', '', 6);
      shell.go([at, { ...spot, s: 0.3, o: 0 }], [at + 600, { s: 1, o: 1 }, OUT], [moves + 620, { s: 1 }], [moves + 720, { s: 1.08 }], [moves + 960, { s: 1 }], [8000, {}]);
      if (index === 0) sea.light(tall * 1.7, '255 230 150', 0.5, 4).go([500, { x: spot.x, y: spot.y - tall * 0.5, o: 0 }], [1200, { o: 1 }], [moves + 700, { o: 1 }], [moves + 1200, { o: 0 }], [8000, {}]);
      // Whoever moves in here lived one shell further on. In a shell only its front half is seen.
      const size = crabTall[index]!;
      const before = index < 4 ? crabTall[index + 1]! : crabTall[4]! * 0.84;
      const looksOut = (from: number, until: number, place: { x: number; y: number }, high: number) => {
        const front = sea.art('hermit', high, 'middle', 'clip-path:inset(-10% -10% 0 42%)', 7);
        front.go([from, { ...place, s: 0.6, o: 0 }], [from + 160, { s: 1, o: 1 }, OUT], [until, {}], [until + 1, { o: 0 }]).breathe(1700 + index * 130);
        return front;
      };
      const [from, to] = [index < 4 ? door(index + 1) : { x: last.x, y: last.y - before * 0.48 }, door(index)];
      if (index < 4) looksOut(900 + index * 90, moves, from, before);
      const crab = sea.art('hermit', size, 'middle', '', 8);
      const small = before / size;
      const starts = index < 4 ? moves : 700;
      crab.go(
        [starts - 1, { ...from, s: small, o: 0 }], [starts, { o: 1 }], [moves, {}],
        [moves + 330, { x: lerp(from.x, to.x, 0.55), y: Math.min(from.y, to.y) - size * 0.9, s: lerp(small, 1, 0.5) }, OUT],
        [moves + 640, { ...to, s: 1 }, IN], [moves + 641, { o: 0 }],
      );
      // Without a shell it is afraid, and in the new one it is glad.
      crab.face(to.x < from.x ? -1 : 1).breathe().mood('hermit-fright', starts, moves + 640);
      looksOut(moves + 640, 9400, to, size).hop(6300 + index * 110, 2, 12).mood('hermit-glad', moves + 640, 9400);
      sea.puff(to.x, spot.y, moves + 600, tall * 0.3);
      sea.say('pop', moves + 640);
    }
    sea.say('squeak', 6300);
  }, random);
}

/* ---------- The Lantern Festival: one light goes from jelly to jelly ---------- */

/** What makes the red jelly one of another color, and the color of the light it then has. */
const JELLY_COLORS = [
  ['', '255 190 120'],
  ['filter:hue-rotate(35deg) saturate(1.2) brightness(1.1)', '255 226 120'],
  ['filter:hue-rotate(-50deg)', '255 170 200'],
  ['filter:hue-rotate(-80deg) brightness(1.1)', '220 180 255'],
  ['filter:hue-rotate(-150deg) brightness(1.15)', '160 220 255'],
] as const;

export function playLanternSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: 'Happy Lantern Festival!', words: 'is-lantern-words', wordsAt: 5400, ms: 8000 }, (sea) => {
    sea.dark().animate?.([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.35 }, { opacity: 0.25 }], { duration: 6400, fill: 'both' });
    // From below on our left, to and fro, up to the top: each hangs near the one before it.
    const columns = sea.width > sea.room * 1.5 ? 5 : 3;
    const rows = columns === 5 ? 2 : 4;
    const total = columns * rows;
    const size = Math.min((sea.room / rows) * 0.8, (sea.width / columns) * 1.35);
    let before = { x: sea.x(0.5), y: sea.floor + 20 };
    const spark = sea.light(size * 0.4, '255 244 200', 1, 8);
    const trip: Key[] = [[900, { ...before, o: 0 }]];
    for (let index = 0; index < total; index += 1) {
      const row = Math.floor(index / columns);
      const column = row % 2 === 0 ? index % columns : columns - 1 - (index % columns);
      const x = sea.x((column + 0.5 + (random() - 0.5) * 0.24) / columns);
      const y = sea.floor - (sea.room * (row + 0.5 + (random() - 0.5) * 0.16)) / rows;
      const [style, color] = JELLY_COLORS[(index * 2) % JELLY_COLORS.length]!;
      const lights = 1400 + (index * 4000) / total;
      const glow = sea.light(size * 2.1, color, 0.75, 4);
      glow.go([lights, { x, y: y - size * 0.1, o: 0, s: 0.3 }], [lights + 500, { o: 1, s: 1.1 }, OUT], [8000, { s: 1 }]);
      const jelly = sea.art('jelly-lantern', size, 'middle', style, 5);
      jelly.go([100 + index * 60, { x, y: y + 24, o: 0 }], [900 + index * 60, { y, o: 1 }, OUT], [8000, { y: y - 10 }]);
      jelly.does([{ filter: 'brightness(0.32) saturate(0.5)' }, { filter: 'brightness(0.32) saturate(0.5)', offset: lights / (lights + 400) }, { filter: 'none' }], 0, lights + 400);
      jelly.does([{ transform: 'none' }, { transform: 'scale(0.9, 1.06) translateY(-5%)', offset: 0.3 }, { transform: 'none' }], (index * 370) % 1900, 2300, 4, 'ease-in-out');
      const touch = { x: x + (before.x - x) * 0.08, y: y - size * 0.18 };
      trip.push([lights - 90, { ...touch, o: 1 }, SOFT]);
      before = { x, y };
      if (index % 2 === 0) sea.say('candle', lights);
    }
    spark.go(...trip, [6200, { o: 0 }]);
    const snail = sea.folk('snail', 0.62, 7).face(1);
    snail.go([300, { x: -sea.unit, y: sea.floor }], [2200, { x: sea.x(0.2) }, SOFT], [8000, {}]);
    snail.walk(300, 1900).lookUp(3000, 7800, -7);
    sea.say('pluck', 1700, 2900, 4100, 5300);
  }, random);
}

/* ---------- Saint Lucia's Day: light through a dark cave ---------- */

/** A ring of green weed with four small lights, over the pearl crab's head: a share of her box. */
const LIGHT_CROWN = `<div style="position:absolute;left:24%;top:-20%;width:56%;height:36%">${svg('0 0 100 60', '<path d="M8 50 C20 60 80 60 92 50 L90 40 C76 48 24 48 10 40 Z" fill="#3f8a4a" stroke="#1d3d24" stroke-width="3" stroke-linejoin="round"/><g fill="#fff6df" stroke="#8a6a3a" stroke-width="2"><path d="M17 44 V24 H25 V46 Z M38 47 V20 H46 V48 Z M56 48 V20 H64 V47 Z M77 46 V24 H85 V44 Z"/></g><g fill="#ffd35c" stroke="#e08a1c" stroke-width="1.6"><path d="M21 22 C15 14 20 9 21 4 C24 10 27 14 21 22 Z M42 18 C36 10 41 5 42 0 C45 6 48 10 42 18 Z M60 18 C54 10 59 5 60 0 C63 6 66 10 60 18 Z M81 22 C75 14 80 9 81 4 C84 10 87 14 81 22 Z"/></g>')}</div>`;

export function playLuciaSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 8200 }, (sea) => {
    // The walls of the cave: rock above and below, all over the page, open at our right.
    const cave = (share: number) => 0.1 + 0.05 * Math.sin(share * 11) + 0.03 * Math.sin(share * 27);
    sea.land(cave, '#3a3540', '#6a6270');
    const roof = (share: number) => sea.room * (0.13 + 0.05 * Math.sin(share * 21) + 0.035 * Math.sin(share * 47));
    const line = range(61, (step) => `${((step / 60) * sea.width).toFixed(1)} ${roof(step / 60).toFixed(1)}`).join(' L');
    const top = sea.floor - sea.room;
    sea.add(svg(`0 0 ${sea.width.toFixed(1)} ${sea.room.toFixed(1)}`, `<path d="M0 -200 L${line} L${sea.width.toFixed(1)} -200 Z" fill="#3a3540" stroke="#6a6270" stroke-width="4"/>`), sea.width, sea.room, 'middle', 4)
      .go([0, { x: sea.width / 2, y: top + sea.room / 2 }], [1, {}]);
    const [from, to, starts, stops] = [-0.12, 0.8, 500, 6500];
    const passes = (share: number) => lerp(starts, stops, (share - from) / (to - from));
    // What she passes lights up, and stays alight.
    const lamps = sea.width > 700 ? [0.1, 0.24, 0.38, 0.52, 0.66] : [0.12, 0.36, 0.6];
    for (const [index, share] of lamps.entries()) {
      const tall = sea.size(0.44 - (index % 2) * 0.1);
      const spot = { x: sea.x(share), y: sea.y(cave(share)) + 6 };
      const lamp = sea.art(index % 2 === 0 ? 'marigold-anemone' : 'sea-lily', tall, 'foot', index % 2 === 0 ? 'filter:sepia(0.4) brightness(1.2)' : 'filter:sepia(1) saturate(2.4) brightness(1.15)', 5);
      const lights = passes(share) + 250;
      lamp.go([0, { ...spot }], [1, {}]);
      lamp.does([{ filter: 'brightness(0.22)' }, { filter: 'brightness(0.22)', offset: lights / (lights + 900) }, { filter: 'none' }], 0, lights + 900);
      sea.light(tall * 1.7, '255 224 140', 0.7, 4).go([lights, { x: spot.x, y: spot.y - tall * 0.85, o: 0, s: 0.4 }], [lights + 900, { o: 1, s: 1 }, OUT], [8200, {}]);
      sea.say('candle', lights);
    }
    const night = sea.dark('2 8 22', 0.66, 4);
    night.animate?.([{ opacity: 1 }, { opacity: 0.9, offset: 0.2 }, { opacity: 0.15 }], { duration: stops, fill: 'both' });
    const height = (share: number) => sea.y(cave(share)) + 5;
    const walks = (actor: Actor, late: number) => actor.go(...range(25, (step): Key => {
      const share = lerp(from, to, step / 24);
      return [starts + late + ((stops - starts) * step) / 24, { x: sea.x(share), y: height(share) }];
    }), [8200, {}]);
    const lucia = sea.folk('pearl', 0.9, 7).wear(LIGHT_CROWN);
    walks(lucia, 0).walk(starts, stops - starts).mood('pearl-pleased', 0, 8200);
    const halo = sea.light(sea.unit * 3.4, '255 232 160', 0.62, 5);
    halo.go(...range(25, (step): Key => {
      const share = lerp(from, to, step / 24);
      return [starts + ((stops - starts) * step) / 24, { x: sea.x(share), y: height(share) - lucia.height }];
    }), [8200, {}]);
    // Three small fish go after her, each with a star of its own.
    for (let index = 0; index < 3; index += 1) {
      const late = 700 + index * 420;
      const fish = sea.fish(3, sea.unit * 0.46, 6).wear(`<div style="position:absolute;left:62%;top:-46%;width:34%;height:62%">${seaGlow('255 232 150', 'inset:-60%', 0.7)}${seaArt('sea-star', 'position:relative')}</div>`);
      fish.go(...range(25, (step): Key => {
        const share = lerp(from, to, step / 24);
        return [starts + late + ((stops - starts - 300) * step) / 24, { x: sea.x(share) - sea.unit * (0.8 + index * 0.5), y: sea.y(0.36 + 0.05 * Math.sin(step * 0.8 + index * 2)) }];
      }), [8300, {}]);
      fish.swim(900 + index * 90);
    }
    sea.say('jingle', 1500, 2900, 4300, 5700);
  }, random);
}

/* ---------- New Year's: the pearl comes down notch by notch ---------- */

export function playFirstNightSea(ctx: CelebrationContext, random: Random = Math.random): void {
  const lands = 4600;
  playSeaStory(ctx, { greeting: 'Happy New Year!', words: 'is-first-night', wordsAt: lands, ms: 8000 }, (sea) => {
    sea.dark('4 10 40', 0.5).animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: 'both' });
    const size = clamp(sea.size(0.24, 1, 0.24), 34, 130);
    const mid = sea.x(0.5);
    const shell = sea.size(0.3, artWide('shell-open'), 0.42);
    sea.art('shell-open', shell, 'foot', '', 5).go([300, { x: mid, y: sea.floor + 2, s: 0.3, o: 0 }], [900, { s: 1, o: 1 }, OUT], [lands, {}], [lands + 90, { sy: 0.86, sx: 1.06 }], [lands + 320, { sy: 1, sx: 1 }, OUT], [8000, {}]);
    // Ten notches, as the last ten seconds of the year; each a short drop and a wait.
    const [top, bed] = [sea.y(1), sea.floor - shell * 0.72 - size * 0.3];
    const pearl = sea.add('<img src="sprites/fourth/pearl-moon.webp" alt="" draggable="false" style="display:block;width:100%;height:100%">', size, size, 'middle', 6);
    const notch = (lands - 900) / 10;
    pearl.go([200, { x: mid, y: top, o: 0 }], [800, { o: 1 }], ...range(10, (step) => [[900 + step * notch + notch * 0.55, { y: lerp(top, bed, step / 10) }, IN], [900 + (step + 1) * notch, { y: lerp(top, bed, (step + 1) / 10) }]] as Key[]).flat(), [8000, {}]);
    sea.light(size * 3.4, '255 240 200', 0.8, 5).go([lands, { x: mid, y: bed, o: 0, s: 0.3 }], [lands + 500, { o: 1, s: 1.15 }, OUT], [8000, { s: 1 }]);
    sea.say('tok', ...range(10, (step) => 900 + (step + 1) * notch));
    // All of them look up at it, and follow it down.
    for (const [index, [folk, x, lean]] of ([['grumpy', 0.15, -12], ['snail', 0.84, 11]] as const).entries()) {
      const who = sea.folk(folk, 0.78).face(x < 0.5 ? 1 : -1);
      const side = x < 0.5 ? -1 : 1;
      who.go([200, { x: sea.x(x) + side * sea.unit * 2, y: sea.floor, r: 0 }], [1000 + index * 150, { x: sea.x(x) }, OUT], [1500, { r: lean }, SOFT], [lands, { r: 0 }], [8000, {}]);
      who.walk(200, 900).hop(lands + 300 + index * 120, 5, 16);
    }
    // Feather stars open as fireworks do up there.
    const wide = clamp(Math.min(sea.room * 0.34, sea.width * 0.27), 44, 190);
    const tints = ['', 'filter:hue-rotate(45deg) saturate(1.3) brightness(1.5)', 'filter:hue-rotate(200deg) brightness(1.4)', 'filter:hue-rotate(290deg) brightness(1.3)', 'filter:hue-rotate(130deg) brightness(1.3)'];
    for (const [index, [x, y]] of ([[0.2, 0.8], [0.8, 0.76], [0.5, 0.84], [0.33, 0.56], [0.68, 0.54]] as const).entries()) {
      const at = lands + 150 + index * 330;
      sea.art('feather-rosette', wide, 'middle', tints[index]!, 4).go([at, { x: sea.x(x), y: sea.y(y), s: 0.08, r: -50, o: 0 }], [at + 250, { o: 1 }], [at + 750, { s: 1.08, r: 0 }, OUT], [8000, { s: 1, r: 8 }]);
      sea.say('bubble', at);
    }
    sea.say('jingle', lands);
  }, random);
}

/* ---------- Setsubun: the beans are in no hurry ---------- */

export function playSetsubunSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 8200 }, (sea) => {
    // The boxes of beans, and those who throw, are on our left; the two ogres of the sea come in on our right.
    const thrower = { x: sea.x(0.17), y: sea.floor };
    const crab = sea.folk('grumpy', 0.86);
    const gives = 5000;
    crab.go([200, { x: -sea.unit, y: sea.floor }], [1000, { x: thrower.x }, OUT], [gives, {}], [gives + 90, { o: 0 }], [8200, {}]);
    crab.walk(200, 800);
    sea.art('bean-box', sea.size(0.2, 1.4, 0.3), 'foot', '', 7).go([200, { x: sea.x(0.4), y: sea.floor + 60 }], [900, { y: sea.floor + 2 }, OUT], [8200, {}]);
    const size = sea.size(0.24, artWide('cowfish'), 0.34);
    const fish = [
      { actor: sea.art('cowfish', size, 'middle', '', 6), y: 0.4, late: 0, stop: 0.72 },
      { actor: sea.art('cowfish', size * 0.88, 'middle', 'filter:hue-rotate(215deg) saturate(1.1)', 6), y: 0.68, late: 400, stop: 0.82 },
    ];
    // They look to the left as they are painted. They sneak: a little way, and a stop.
    // The throws fall on the drum: the first beat, and one and a half beats apart.
    const beat = beatOf('ogre-drum-sea');
    const throws = [2100, 2100 + beat * 1.5, 2100 + beat * 3];
    sea.cues.push(tune('ogre-drum-sea', throws[0]!, 0.6));
    const turns = 6600;
    for (const { actor, y, late, stop } of fish) {
      actor.go(
        [300 + late, { x: sea.width + size * 1.5, y: sea.y(y) }],
        [900 + late, { x: sea.x(stop + 0.14) }, OUT], [1200 + late, {}],
        [1800 + late, { x: sea.x(stop) }, OUT], [3800 + late, {}],
        // The beans are still on their way when the two stroll in among them, mouths open.
        [4700 + late, { x: sea.x(stop - 0.12), y: sea.y(y + 0.05) }, SOFT],
        [5700 + late, { x: sea.x(stop - 0.26), y: sea.y(y - 0.04) }, SOFT],
        [turns + late * 0.5, {}],
        [8100 + late * 0.2, { x: sea.width + size * 1.6, y: sea.y(y + 0.08) }, IN],
      );
      actor.face(1, turns + late * 0.5 - 100).swim(700 + late * 0.4);
      actor.does([{ transform: 'none' }, { transform: 'scale(1.1, 0.93)' }, { transform: 'none' }], 4300 + late, 330, 6);
    }
    for (const [round, at] of throws.entries()) {
      crab.does([{ transform: 'none' }, { transform: 'rotate(-12deg)', offset: 0.45 }, { transform: 'rotate(9deg) translateY(-6%)', offset: 0.7 }, { transform: 'none' }], at - 260, 520);
      for (let bean = 0; bean < 9; bean += 1) {
        const target = fish[(bean + round) % 2]!;
        // Thrown fast, and then it only sinks. Every bean ends in a mouth.
        const eaten = 4350 + target.late + ((bean + round * 9) % 6) * 330;
        const along = clamp((eaten - 3800 - target.late) / 1900, 0, 1);
        const mouth = { x: sea.x(lerp(target.stop, target.stop - 0.26, along)) - size * artWide('cowfish') * 0.46, y: sea.y(target.y + 0.02) };
        const hangs = { x: mouth.x - sea.unit * 0.1 * random(), y: mouth.y - sea.room * (0.12 + random() * 0.12) };
        sea.art('bean', sea.unit * 0.13, 'middle', '', 7).go(
          [at + bean * 22, { x: thrower.x + sea.unit * 0.42, y: thrower.y - sea.unit * 0.62, o: 0 }], [at + bean * 22 + 20, { o: 1 }, OUT],
          [at + bean * 22 + 620, { ...hangs, r: 200 }], [eaten, { ...mouth, r: 320 }], [eaten + 60, { s: 0, o: 0 }],
        );
      }
      sea.say('rattle', at);
    }
    sea.say('chomp', 4400, 4800, 5300, 5800, 6300);
    // He has seen enough: he sits down and sulks, and sighs now and then.
    const sulk = sea.art('sulk-grumpy', crab.height * 0.67, 'foot', '', 6);
    sulk.go([gives - 1, { ...thrower, o: 0 }], [gives + 60, { o: 1 }], [8200, {}]);
    sulk.does([{ transform: 'scaleY(1.35)' }, { transform: 'scale(1.05, 0.88)' }, { transform: 'none' }], gives, 420, 1, 'ease-out');
    sulk.does([{ transform: 'none' }, { transform: 'scale(1.03, 0.95)' }, { transform: 'none' }], gives + 700, 1500, 2, 'ease-in-out');
    sea.stand(seaGrowth('sea-fan', 0.95, 0.3, 1));
  }, random);
}

/* ---------- Día de los Tres Reyes: after a star, over hills and valleys ---------- */

export function playReyesSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 8400 }, (sea) => {
    sea.dark('6 14 48', 0.5).animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: 'both' });
    const hills = (share: number) => 0.12 + 0.13 * Math.sin(share * 9 + 0.6) * (1 - share * 0.75) + 0.02 * Math.sin(share * 30);
    sea.land(hills, '#a98a5e', '#d9bd8a');
    seaDrift(sea.scene, sea.view, sea.floor, sea.room, random, [{ name: 'plankton-star' }], { count: 12, size: [0.02, 0.04], band: [0.55, 0.97], light: '255 232 160' });
    const bed = 0.84;
    const shell = sea.size(0.24, 1.3, 0.3);
    sea.art('clam-asleep', shell, 'foot', '', 5).go([0, { x: sea.x(bed), y: sea.y(hills(bed)) + 6 }], [1, {}]).breathe(3200);
    const [starts, stops] = [500, 5000];
    const star = sea.art('sea-star', sea.size(0.17), 'middle', '', 6).wear(seaGlow('255 232 150', 'inset:-90%', 0.7), false);
    star.go([starts - 300, { x: sea.x(0.1), y: sea.y(0.86), o: 0, r: 0 }], [starts + 200, { o: 1 }], ...range(10, (step): Key => [lerp(starts + 300, stops, (step + 1) / 10), { x: sea.x(lerp(0.1, bed, (step + 1) / 10)), y: sea.y(0.86 - 0.06 * Math.sin(step)), r: step * 5 }]), [6400, { y: sea.y(0.68) }, SOFT], [8400, {}]);
    const gifts = ['coin-gold', 'shell-candy', 'blue-button'] as const;
    const colors = ['', 'hue-rotate(150deg)', 'hue-rotate(-60deg) saturate(1.3)'];
    const tall = sea.size(0.34, 1.3, 0.3);
    for (let index = 0; index < 3; index += 1) {
      const horse = sea.art('seahorse-plain', tall, 'middle', colors[index] ? `filter:${colors[index]}` : '', 7);
      const place = bed - (shell * 0.5 + tall * 0.24) / sea.width - 0.02 - index * Math.min(0.13, (tall * 0.42) / sea.width);
      const late = index * 330;
      const start = place - 1 + 0.1;
      horse.go(
        ...range(21, (step): Key => {
          const share = lerp(start, place, step / 20);
          return [starts + late + ((stops - starts) * step) / 20, { x: sea.x(share), y: sea.y(hills(share)) - tall * (0.56 + 0.07 * Math.sin(step * 1.5)) }];
        }),
        // Each bows as it lays down what it brought.
        [5500 + index * 500, { r: 0 }], [5800 + index * 500, { r: 16 }, SOFT], [6100 + index * 500, { r: 0 }, SOFT], [8400, {}],
      );
      horse.swim(1000 + index * 110);
      const laid = 5800 + index * 500;
      const spot = { x: sea.x(bed) - shell * (0.5 - index * 0.36), y: sea.y(hills(bed)) - sea.unit * 0.02 };
      sea.art(gifts[index]!, sea.unit * 0.25, 'foot', '', 8).go([laid - 100, { x: sea.x(place) + tall * 0.2, y: spot.y - tall * 0.55, o: 0, s: 0.6 }], [laid, { o: 1 }], [laid + 700, { ...spot, s: 1 }, SOFT], [8400, {}]);
      sea.say('jingle', laid + 600);
    }
    sea.stand(seaThing('sea-pillar', 0.985, 0.42));
    sea.say('candle', 700, 5200);
  }, random);
}
