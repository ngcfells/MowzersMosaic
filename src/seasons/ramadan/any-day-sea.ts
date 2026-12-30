/**
 * The holidays of no season under the sea, each with a story of its own (docs/superpowers/specs/2026-12-27-sea-stories-design.md): Ramadan
 * and Eid, Eid al-Adha, Galungan, Friday the 13th, birthdays and Festivus. Those of a faith end without words, and nobody wears a
 * hat in them.
 */
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { artSize, artWide, paintedHat, seaArt, seaGlow, seaGrowth, seaPile } from '../../ui/sea-art';
import { animate } from '../../ui/scenes';
import type { Random } from '../../ui/season-kit';
import { playSeaStory, type Actor } from '../../ui/sea-story';
import { IN, OUT, SOFT, track, type Key } from '../../ui/track';
import { BIRTHDAY_GREETING } from './birthday';
import { FESTIVUS_GREETING, HEADBAND } from './festivus';
import { LUCKY_GREETING, THIRTEEN } from './friday-13';

const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));

/* ---------- Ramadan and Eid: who sees the moon first ---------- */

export function playRamadanSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 9000 }, (sea) => {
    sea.dark('6 10 40', 0.66, 3);
    const [thin, sees, others, lights] = [1000, 2300, 3300, 5700];
    // The surface, and through it the new moon: so thin at first that nobody looks up.
    const top = sea.y(0.96);
    const wave = `M0 20 ${range(16, (index) => `Q${index * 50 + 25} ${index % 2 ? 34 : 6} ${index * 50 + 50} 20`).join(' ')}`;
    sea.add(`<svg viewBox="0 0 800 40" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="${wave}" fill="none" stroke="#bcd8ff" stroke-opacity="0.45" stroke-width="3"/></svg>`, sea.width * 1.3, sea.room * 0.08, 'middle', 5)
      .go([0, { x: sea.x(0.45), y: top, o: 0 }], [900, { o: 1 }], [9600, { x: sea.x(0.55) }]);
    const size = sea.size(0.26, 1, 0.26);
    const moon = { x: sea.x(0.72), y: sea.y(0.76) };
    sea.light(size * 3.2, '255 240 196', 0.7, 4).go([thin, { ...moon, o: 0 }], [sees, { o: 0.25 }], [others + 1800, { o: 0.75 }], [lights + 1200, { o: 1 }], [9600, {}]);
    const crescent = sea.add('<svg viewBox="0 0 100 100" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M64 6 A46 46 0 1 0 94 66 A41 41 0 1 1 64 6 Z" fill="#fff4cf" stroke="#ffe7a0" stroke-width="2" stroke-linejoin="round"/></svg>', size, size, 'middle', 5);
    crescent.go([thin, { ...moon, o: 0 }], [sees, { o: 0.45 }], [others + 1200, { o: 1 }], [9600, {}]);
    // The water moves, and the moon in it.
    crescent.does([{ transform: 'none' }, { transform: 'skewX(4deg) scaleX(1.03)' }, { transform: 'none' }, { transform: 'skewX(-4deg) scaleX(0.97)' }, { transform: 'none' }], 0, 2400, 4, 'ease-in-out');
    // The smallest one looks up, sees it, and has to tell them.
    const small = sea.art('seahorse-plain', sea.unit * 0.42, 'middle', '', 8);
    const seat = { x: sea.x(sea.width > 700 ? 0.44 : 0.4), y: sea.y(0.16) };
    small.face(1).go([200, { x: seat.x, y: sea.y(0.1), o: 0 }], [900, { o: 1 }], [sees, { ...seat }, OUT], [sees + 500, { y: sea.y(0.42), r: -14 }, SOFT], [sees + 900, { x: seat.x + 14 }, SOFT], [sees + 1300, { x: seat.x - 6, y: sea.y(0.38) }, SOFT], [lights, { x: sea.x(0.56), y: sea.y(0.5) }], [9600, { y: sea.y(0.53) }]).swim(700);
    small.hop(sees + 500, 5, 16, 300);
    sea.ring(seat.x, sea.y(0.42), sees + 450, sea.unit * 1.2, '255 236 180', 900);
    sea.ring(seat.x, sea.y(0.42), sees + 850, sea.unit * 1.2, '255 236 180', 900);
    // One after the other turns round and looks to where it points.
    const cast: { who: Actor; at: number }[] = [
      { who: sea.folk('pearl', 0.72, 6), at: 0.56 }, { who: sea.folk('grumpy', 0.74, 6), at: 0.17 }, { who: sea.folk('snail', 0.6, 6), at: 0.86 },
    ];
    for (const [index, { who, at }] of cast.entries()) {
      const turns = others + index * 620;
      who.go([200, { x: sea.x(at), y: sea.floor, o: 0 }], [900, { o: 1 }], [9600, {}]);
      // The snail cat sits under the moon, and has only to look up.
      if (index === 2) who.face(-1);
      else who.face(-1, turns);
      who.lookUp(turns + 240, 8800, index === 2 ? 8 : -9).breathe(2300 + index * 170);
      sea.say('pluck', turns);
    }
    // Then a light comes up beside each of them, in the colors of lantern glass.
    const glass = [['filter:hue-rotate(160deg) brightness(1.05)', '127 224 184'], ['filter:hue-rotate(10deg)', '255 178 122'], ['filter:hue-rotate(-150deg) brightness(1.15)', '156 196 255'], ['filter:hue-rotate(-32deg) brightness(1.12)', '255 163 198'], ['filter:hue-rotate(32deg) saturate(1.1) brightness(1.1)', '255 224 138']] as const;
    for (const [index, [tint, light]] of glass.entries()) {
      const from = lights + index * 240;
      const tall = sea.room * (index % 2 ? 0.22 : 0.26);
      const one = sea.art('jelly-lantern', tall, 'middle', tint, 5);
      one.wear(seaGlow(light, 'inset:-40%', 0.65), false);
      const x = sea.x([0.07, 0.29, 0.44, 0.7, 0.95][index]!);
      one.go([from, { x, y: sea.floor, s: 0.4, o: 0 }], [from + 400, { o: 1 }, OUT], [from + 2000, { y: sea.y(index % 2 ? 0.5 : 0.42), s: 1 }], [9600, {}]).breathe(1700 + index * 90);
      sea.say('candle', from + 200);
    }
  }, random);
}

/* ---------- Eid al-Adha: three equal parts ---------- */

export function playAdhaSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 9000 }, (sea) => {
    sea.dark('4 26 46', 0.36, 3);
    const [shares, carries, there] = [1400, 4200, 6200];
    const wideSea = sea.width > 700;
    const table = Math.min(sea.width * 0.44, sea.room * 0.66);
    const tall = table * 0.3;
    const mid = sea.x(0.5);
    const board = sea.floor - tall * 0.9;
    // A low table of rock, and on it all there is: nine round loaves.
    sea.add('<svg viewBox="0 0 300 90" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M60 26 L52 88 H248 L240 26 Z" fill="#6a5b57" stroke="#2f2624" stroke-width="3"/><path d="M8 14 C40 2 260 2 292 14 C296 26 270 34 150 35 C30 34 4 26 8 14 Z" fill="#a08c80" stroke="#2f2624" stroke-width="3"/></svg>', table, tall, 'foot', 5).go([100, { x: mid, y: sea.floor + 2, o: 0 }], [600, { o: 1 }], [9600, {}]);
    const loaf = table * 0.13;
    // A ledge high at our left, and somebody alone on it. At our right those next door. At the left below, home.
    const ledge = { x: sea.x(wideSea ? 0.16 : 0.17), y: sea.y(0.6), wide: Math.min(sea.width * 0.38, sea.room * 0.6) };
    sea.add('<svg viewBox="0 0 200 70" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M-60 10 C20 2 130 0 188 10 C204 16 190 30 150 34 C100 40 40 66 -60 68 Z" fill="#54606e" stroke="#262d36" stroke-width="3"/><path d="M-60 14 C20 6 130 4 180 13" fill="none" stroke="#93a3b3" stroke-width="4"/></svg>', ledge.wide, ledge.wide * 0.34, 'middle', 4).go([100, { x: ledge.x - ledge.wide * 0.05, y: ledge.y + ledge.wide * 0.13, o: 0 }], [600, { o: 1 }], [9600, {}]);
    const alone = sea.art('hermit', sea.unit * 0.42, 'foot', '', 5);
    alone.face(1).go([200, { x: ledge.x - ledge.wide * 0.2, y: ledge.y + 3, sy: 0.82, o: 0 }], [800, { o: 1 }], [there, {}, OUT], [there + 400, { sy: 1 }], [9600, {}]).hop(there + 500, 3, 14);
    const home = sea.art('shell-whelk', sea.unit * 0.66, 'foot', '', 4);
    home.go([200, { x: sea.x(0.07), y: sea.floor, o: 0 }], [800, { o: 1 }], [9600, {}]);
    const little = sea.fish(6, sea.unit * 0.22, 7);
    little.face(1).swim(620).go([1000, { x: sea.x(0.07) + home.width * 0.24, y: sea.floor - home.height * 0.36, s: 0.3, o: 0 }], [there - 500, {}], [there, { x: sea.x(0.13) + home.width * 0.3, s: 1, o: 1 }, OUT], [9600, {}]);
    sea.light(home.height * 1.6, '255 206 130', 0.7, 5).go([there - 200, { x: sea.x(0.07) + home.width * 0.2, y: sea.floor - home.height * 0.4, o: 0 }], [there + 700, { o: 1 }], [9600, {}]);
    const next = sea.art('octopus', sea.unit * 0.6, 'foot', '', 5);
    next.go([200, { x: sea.x(0.93), y: sea.floor, o: 0 }], [800, { o: 1 }], [9600, {}]).breathe(1900).hop(there + 400, 3, 12);
    // Who carries: each stands behind one of the three shells.
    const grumpy = sea.folk('grumpy', 0.62, 6);
    const pearl = sea.folk('pearl', 0.6, 6);
    const turtle = sea.art('turtle', sea.size(0.17, artWide('turtle'), 0.26), 'middle', '', 6);
    const spots = [-0.33, 0, 0.33].map((at) => mid + table * at);
    const shell = table * 0.29;
    const bowlTall = shell / artWide('shell-open');
    const hands = { grumpy: grumpy.height * 0.5, pearl: pearl.height * 0.5 };
    const goals = [
      { x: sea.x(wideSea ? 0.17 : 0.24), y: sea.floor - hands.grumpy * 0.2 },
      { x: ledge.x + ledge.wide * 0.17, y: ledge.y + 4 },
      { x: sea.x(wideSea ? 0.83 : 0.77), y: sea.floor - hands.pearl * 0.2 },
    ];
    /** The way of a shell from the table to where it is wanted, from where it stands. */
    const way = (part: number, off = { x: 0, y: 0 }): readonly Key[] => {
      const from = { x: spots[part]! + off.x, y: board + off.y };
      const to = { x: goals[part]!.x + off.x, y: goals[part]!.y + off.y };
      const start = carries + part * 160;
      return [[start, from, OUT], [start + 350, { y: from.y - sea.room * 0.07 }, SOFT], [there - 250, { x: to.x, y: Math.min(to.y, from.y) - sea.room * 0.05 }, IN], [there, to]];
    };
    for (const part of range(3, (one) => one)) {
      const bowl = sea.art('shell-open', bowlTall, 'foot', '', 7);
      bowl.go([400, { x: spots[part]!, y: board, o: 0 }], [900, { o: 1 }], ...way(part), [9600, {}]);
    }
    // The loaves go in one by one, first one in each, then a second, then a third: nobody has more than another.
    for (const index of range(9, (one) => one)) {
      const part = index % 3;
      const row = Math.floor(index / 3);
      const from = shares + index * 280;
      const heap = { x: mid + (([0, 1, 2, 3, 0.5, 1.5, 2.5, 1, 2][8 - index]!) - 1.5) * loaf * 0.9, y: board - bowlTall - loaf * (0.7 + (index < 2 ? 1.5 : index < 5 ? 0.75 : 0)) };
      const slot = { x: (row - 1) * loaf * 0.62, y: -bowlTall * 0.9 - (row === 1 ? loaf * 0.42 : 0) };
      sea.art('sand-dollar', loaf, 'middle', '', row === 1 ? 7 : 8).go(
        [300, { ...heap, y: heap.y - 30, o: 0 }], [800, { y: heap.y, o: 1 }], [from, {}, OUT], [from + 180, { x: (heap.x + spots[part]!) / 2, y: heap.y - loaf * 1.4 }, IN], [from + 380, { x: spots[part]! + slot.x, y: board + slot.y }],
        ...way(part, slot),
        [9600, {}],
      );
      sea.say('tok', from + 380);
    }
    for (const [who, part, looks] of [[grumpy, 0, -1], [pearl, 2, 1]] as const) {
      const behind = -looks * who.width * 0.3;
      who.go([300, { x: spots[part]! + (part ? 1 : -1) * who.width * 0.35, y: sea.floor, o: 0 }], [900, { o: 1 }], [carries + part * 160, {}, SOFT], [there - 250, { x: goals[part]!.x + behind }], [9600, {}]);
      who.face(looks === 1 ? -1 : 1, carries - 300).walk(carries + part * 160, there - carries - 300).hop(there + 500, 2, 8);
    }
    turtle.face(1, carries - 100).swim(1100).go([300, { x: mid, y: sea.y(0.62), o: 0 }], [900, { o: 1 }], [carries, { y: sea.y(0.5) }, OUT], [carries + 160, { y: board - bowlTall - turtle.height * 0.3 }, SOFT], [carries + 510, { y: board - sea.room * 0.07 - bowlTall - turtle.height * 0.3 }, SOFT], [there - 250, { x: goals[1]!.x, y: goals[1]!.y - sea.room * 0.05 - bowlTall - turtle.height * 0.3 }], [there + 500, {}, SOFT], [9600, { x: sea.x(0.5), y: sea.y(0.82) }]);
    // The snail cat stays, and has her own from the next one's share: they eat together.
    const snail = sea.folk('snail', 0.5, 6);
    snail.face(1).go([300, { x: sea.x(wideSea ? 0.66 : 0.62), y: sea.floor, o: 0 }], [900, { o: 1 }], [there - 900, {}, SOFT], [there + 200, { x: sea.x(wideSea ? 0.72 : 0.6) }], [9600, {}]).breathe(2300);
    for (const { x, y } of goals) sea.light(shell * 2.4, '255 230 160', 0.75, 4).go([there, { x, y: y - bowlTall * 0.5, s: 0.3, o: 0 }], [there + 700, { s: 1, o: 1 }, OUT], [9600, { o: 0.8 }]);
    sea.say('candle', there, there + 160, there + 320);
  }, random);
}

/* ---------- Galungan: the road of tall whips ---------- */

/** A tall whip that bows over at its top, with what hangs from it. 100 x 300, it leans to our right. */
const PENJOR = `<svg viewBox="0 0 100 300" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M14 299 C10 200 8 70 34 28 C46 8 74 6 86 42" fill="none" stroke="#5a4312" stroke-width="8" stroke-linecap="round"/><path d="M14 299 C10 200 8 70 34 28 C46 8 74 6 86 42" fill="none" stroke="#e2bd54" stroke-width="4.5" stroke-linecap="round"/>${range(9, (index) => {
  const y = 268 - index * 25;
  const x = 12.5 + (index > 6 ? (index - 6) * 5 : 0) - index * 0.3;
  return `<path d="M${x} ${y} C${x + 15} ${y - 6} ${x + 22} ${y + 4} ${x + 25} ${y + 16} M${x} ${y} C${x - 13} ${y - 6} ${x - 18} ${y + 4} ${x - 20} ${y + 14}" fill="none" stroke="${index % 2 ? '#f0dc8e' : '#a7c65a'}" stroke-width="3.5" stroke-linecap="round"/>`;
}).join('')}<path d="M86 42 V92" stroke="#e8d38a" stroke-width="2.5"/><path d="M86 62 L97 78 L86 94 L75 78 Z" fill="#ffe9a4" stroke="#8a6a1e" stroke-width="2"/><path d="M80 96 L77 122 M86 96 V128 M92 96 L95 122" stroke="#f0dc8e" stroke-width="3.5" stroke-linecap="round"/><circle cx="86" cy="78" r="4.5" fill="#e2574c"/></svg>`;

export function playGalunganSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 9200 }, (sea) => {
    const [first, walks, here] = [500, 2300, 6600];
    sea.clear(0.1, 0.9);
    // The road comes from far away in the middle to us: what is far is small, high and pale.
    const far = { x: sea.x(0.5), y: sea.y(0.34) };
    const spot = (side: number, near: number) => ({ x: far.x + side * lerp(0.05, 0.47, near) * sea.width, y: lerp(far.y, sea.floor + 4, near), s: lerp(0.2, 1, near) });
    sea.add('<svg viewBox="0 0 200 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M92 0 H108 L190 100 H10 Z" fill="#f0dfae" fill-opacity="0.4"/><path d="M92 0 L10 100 M108 0 L190 100" stroke="#fff2c6" stroke-opacity="0.55" stroke-width="1.5"/></svg>', sea.width * 0.94, sea.floor - far.y, 'foot', 4).go([200, { x: far.x, y: sea.floor, o: 0 }], [1200, { o: 1 }], [9800, {}]);
    sea.light(sea.room * 0.9, '255 234 170', 0.7, 3).go([300, { ...far, o: 0 }], [1500, { o: 1 }], [9800, {}]);
    const tall = sea.room * 0.9;
    const pairs = 5;
    for (const index of range(pairs, (one) => one)) {
      const near = (index / (pairs - 1)) ** 1.35;
      for (const side of [-1, 1] as const) {
        // They rise from the far end on, both sides at once, and bow over the road.
        const at = first + index * 300;
        const whip = sea.add(PENJOR, tall / 3, tall, 'foot', index === pairs - 1 ? 8 : 5);
        const { x, y, s } = spot(side, near);
        whip.face(side < 0 ? 1 : -1).go([at, { x, y, s, sy: 0.05, o: 0 }], [at + 120, { o: lerp(0.62, 1, near) }, OUT], [at + 800, { sy: 1.05 }, SOFT], [at + 1050, { sy: 1 }], [9800, {}]);
        whip.does([{ transform: 'none' }, { transform: 'skewX(1.6deg)' }, { transform: 'none' }, { transform: 'skewX(-1.6deg)' }, { transform: 'none' }], 0, 3000 + index * 160, 3, 'ease-in-out');
      }
      sea.say('jingle', first + index * 300);
    }
    // A quiet procession: they come one behind the other, each with a small light, and stand at last beside each other.
    const cast: readonly { who: Actor; to: number; looks?: -1 }[] = [
      { who: sea.folk('pearl', 0.72, 7), to: 0.5 }, { who: sea.art('hermit', sea.unit * 0.56, 'foot', '', 7), to: 0.3 }, { who: sea.folk('grumpy', 0.72, 7), to: 0.71 },
      { who: sea.art('shrimp', sea.unit * 0.46, 'foot', '', 7), to: 0.13 }, { who: sea.folk('snail', 0.6, 7), to: 0.89 },
    ];
    const step = 420;
    for (const [index, { who, to }] of cast.entries()) {
      const from = walks + index * step;
      const until = here + index * 260;
      const row = index < 3 ? 1 : 0.9;
      const place = (share: number) => {
        // Down the middle of the road, and only near the end to its own place.
        const near = share ** 1.5;
        const own = clamp((share - 0.62) / 0.38, 0, 1) ** 1.4;
        return { x: far.x + (sea.x(to) - far.x) * own + Math.sin(share * 12 + index) * sea.width * 0.006, y: lerp(far.y, sea.floor - (1 - row) * sea.room * 0.3, near), s: lerp(0.16, row, near) };
      };
      const moments = range(21, (one) => one / 20);
      who.go([from, { ...place(0), o: 0 }], [from + 300, { ...place(0.03), o: 1 }], ...moments.slice(1).map((share): Key => [lerp(from + 300, until, share), place(Math.max(0.04, share))]), [9800, {}]);
      animate(who.box, [{ zIndex: 5 }, { zIndex: 5, offset: 0.55, easing: 'step-end' }, { zIndex: index < 3 ? 7 : 6 }], from, until - from);
      who.face(to > 0.5 ? -1 : 1);
      who.does([{ transform: 'none' }, { transform: 'translateY(-4%) rotate(-3deg)' }, { transform: 'none' }, { transform: 'translateY(-4%) rotate(3deg)' }, { transform: 'none' }], from, 560, Math.round((until - from) / 560));
      const flower = sea.light(sea.unit * 0.34, ['255 214 110', '255 176 120', '255 240 190'][index % 3]!, 1, 8);
      flower.go([from, { ...place(0), s: 0.2, o: 0 }], ...moments.slice(1).map((share): Key => {
        const { x, y, s } = place(Math.max(0.04, share));
        return [lerp(from + 300, until, share), { x, y: y - who.height * s * 1.12, s, o: 1 }];
      }), [9800, {}]);
      who.does([{ transform: 'none' }, { transform: 'scale(1.03, 0.94)', offset: 0.4 }, { transform: 'scale(1.03, 0.94)', offset: 0.7 }, { transform: 'none' }], 7900, 1100, 1, 'ease-in-out');
    }
    // Petals of the sea come down on the road.
    for (const index of range(16, (one) => one)) {
      const from = here - 600 + index * 130;
      const x = sea.x(0.2 + random() * 0.6);
      const wide = sea.unit * lerp(0.05, 0.09, random());
      sea.add(`<i style="position:absolute;inset:0;border-radius:60% 40% 60% 40%;background:${['#ffd766', '#ffffff', '#ff9ab8'][index % 3]}"></i>`, wide, wide * 0.7, 'middle', 6).go([from, { x, y: sea.y(1), r: 0, o: 0 }], [from + 200, { o: 1 }], [from + 1300, { x: x + 26, y: sea.y(0.5), r: 140 }, SOFT], [from + 2600, { x: x - 8, y: sea.floor - random() * sea.room * 0.12, r: 260 }]);
    }
    sea.say('pluck', walks, walks + 1400, walks + 2800, here);
  }, random);
}

/* ---------- Friday the 13th: heads ---------- */

/** The good side of the coin: a cat. 100 x 100. */
const HEADS = '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#f2bd3a" stroke="#8a5a10" stroke-width="5"/><circle cx="50" cy="50" r="38" fill="#ffd968" stroke="#c98f22" stroke-width="3" stroke-dasharray="2 4"/><path d="M28 46 L27 22 L43 33 H57 L73 22 L72 46 C75 66 64 76 50 76 C36 76 25 66 28 46 Z" fill="#e0a22c" stroke="#8a5a10" stroke-width="3.5" stroke-linejoin="round"/><path d="M38 50 Q42 45 46 50 M54 50 Q58 45 62 50 M50 57 V61 M50 61 Q45 67 41 62 M50 61 Q55 67 59 62 M30 58 L18 55 M31 63 L20 66 M70 58 L82 55 M69 63 L80 66" fill="none" stroke="#6b4208" stroke-width="3" stroke-linecap="round"/></svg>';

export function playLuckySea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: LUCKY_GREETING, words: 'is-lucky', wordsAt: 6600, ms: 9200 }, (sea) => {
    sea.dark('8 6 34', 0.5, 3);
    sea.stand(seaGrowth('weed-dulse', 0.1, 0.3, 0, 'filter:hue-rotate(110deg)'), seaGrowth('weed-dulse', 0.92, 0.34, 2, 'filter:hue-rotate(110deg)'));
    const [starts, drops, lands, up] = [800, 4650, 5900, 6600];
    const every = 260;
    const long = Math.min(sea.width * 0.24, sea.room * 0.3);
    const crab = sea.folk('grumpy', 0.98, 6);
    const bed = { x: sea.x(0.5), y: sea.floor };
    crab.face(1).go([200, { ...bed, sy: 0.72, sx: 1.08, o: 0 }], [800, { o: 1 }], [lands + 120, {}, OUT], [lands + 420, { sy: 1.05, sx: 0.98 }, SOFT], [lands + 650, { sy: 1, sx: 1 }], [9800, {}]);
    crab.does([{ transform: 'none' }, { transform: 'scale(1.03, 1.07)' }, { transform: 'none' }], 300, 1300, 4, 'ease-in-out');
    crab.does([{ transform: 'none' }, { transform: 'scale(1.06, 0.84)' }, { transform: 'none' }], lands - 20, 180);
    // Its sleep goes up in bubbles.
    for (const puff of range(5, (one) => one)) sea.bubbles(bed.x + crab.width * 0.2, bed.y - crab.height * 0.75, 700 + puff * 950, 1, 13 + puff * 2);
    // Thirteen black ones, one behind the other. The last is small, and has to hurry.
    for (const index of range(THIRTEEN, (one) => one)) {
      const last = index === THIRTEEN - 1;
      const size = last ? long * 0.72 : long * lerp(0.86, 1, (index % 3) / 2);
      const from = starts + index * every;
      const over = last ? drops : from + 950;
      const passes = over - from;
      const fish = sea.art('catfish-black', size / artWide('catfish-black'), 'middle', '', last ? 8 : 5);
      const y = (share: number) => sea.y(0.68 + Math.sin(share * Math.PI * 1.6 + index * 0.55) * 0.11 - (last ? 0.02 : index % 2 ? 0.2 : 0));
      const speed = (sea.width * 0.5 + long) / passes;
      const until = over + (sea.width * 0.5 + long) / speed;
      fish.face(1).go(...range(15, (step): Key => {
        const share = step / 14;
        return [lerp(from, until, share), { x: lerp(-long, sea.width + long, share), y: y(share), r: Math.cos(share * Math.PI * 1.6 + index * 0.55) * -5 }];
      })).swim(last ? 420 : 640);
      if (index % 3 === 0) sea.say('pluck', from + 500);
    }
    // It turns over and over on its way down, and lands on the shell of the sleeper: heads.
    const coin = sea.unit * 0.36;
    const piece = sea.add(`${seaArt('coin-gold', 'position:absolute;inset:0;width:100%;height:100%')}<div class="coin-heads" style="position:absolute;inset:0;opacity:0">${HEADS}</div>`, coin, coin, 'middle', 8);
    const shell = { x: bed.x - crab.width * 0.05, y: bed.y - crab.height * 0.76 };
    const held = { x: bed.x, y: bed.y - crab.height - coin * 0.75 };
    const turns = 7;
    piece.go([drops - 20, { x: bed.x + long * 0.3, y: sea.y(0.6), sx: 1, o: 0 }], [drops, { o: 1 }],
      ...range(turns * 2, (half): Key => {
        const share = (half + 1) / (turns * 2);
        return [lerp(drops, lands, share), { x: lerp(bed.x + long * 0.3, shell.x, share) + Math.sin(share * 9) * 12, y: lerp(sea.y(0.6), shell.y, share), sx: half % 2 ? 1 : 0.06 }];
      }),
      [lands + 200, { y: shell.y - coin * 0.7, sx: 0.06 }, IN], [lands + 420, { y: shell.y, sx: 1 }], [up, {}, OUT], [up + 600, { ...held, s: 1.9 }, SOFT], [9800, { y: held.y - 6 }]);
    // Which side is up changes while it is on its edge.
    animate(piece.box.querySelector('.coin-heads')!, [...range(turns, (turn): Keyframe => ({ offset: ((turn + 0.5) / turns) * ((lands - drops) / (lands + 200 - drops)), opacity: turn % 2 ? 0 : 1, easing: 'step-end' })), { offset: 1, opacity: 1 }].map((frame, index) => (index ? frame : { ...frame, offset: 0, opacity: 0 })), drops, lands + 200 - drops);
    sea.light(coin * 7, '255 222 110', 0.9, 5).go([up, { ...held, s: 0.2, o: 0 }], [up + 700, { s: 1, o: 1 }, OUT], [9800, { o: 0.85 }]);
    for (const wait of [0, 220]) sea.ring(held.x, held.y, up + 500 + wait, coin * 8, '255 226 130', 1200);
    crab.hop(up + 500, 5, 12, 400);
    for (const index of range(THIRTEEN, (one) => one)) {
      const angle = (index / THIRTEEN) * Math.PI * 2;
      const from = up + 500 + index * 40;
      sea.art('weed-clover', coin * 0.62, 'middle', '', 7).go([from, { ...held, s: 0.2, o: 0 }], [from + 150, { o: 1 }, OUT], [from + 1100, { x: held.x + Math.cos(angle) * Math.min(sea.width * 0.42, sea.room * 0.7), y: Math.min(sea.floor - 8, held.y + Math.sin(angle) * sea.room * 0.34), s: 1, r: (random() - 0.5) * 200 }, SOFT], [9800, { r: 0 }]);
    }
    for (const [folk, at] of [['snail', 0.17], ['pearl', 0.84]] as const) {
      const who = sea.folk(folk, folk === 'snail' ? 0.54 : 0.62, 5);
      who.face(at < 0.5 ? 1 : -1).go([5300, { x: at < 0.5 ? -sea.unit : sea.width + sea.unit, y: sea.floor }], [up + 200, { x: sea.x(at) }, OUT], [9800, {}]).walk(5300, up - 5200).hop(up + 700, 3, 12);
    }
    sea.say('whoosh', drops);
    sea.say('coin', lands, lands + 420);
    sea.say('jingle', up + 500);
  }, random);
}

/* ---------- Birthday: the deep breath ---------- */

export function playBirthdaySea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: BIRTHDAY_GREETING, words: 'is-birthday', wordsAt: 6500, ms: 9000 }, (sea) => {
    const [comes, breathes, full, rises, out] = [900, 2300, 3700, 4100, 6200];
    const hat = paintedHat('hat-cone');
    const table = sea.size(0.3, artWide('table-coral'), 0.36);
    const mid = sea.x(sea.width > 700 ? 0.54 : 0.58);
    sea.art('table-coral', table, 'foot', '', 5).go([100, { x: mid, y: sea.floor + 2, o: 0 }], [600, { o: 1 }], [9600, {}]);
    const lower = table * 0.36;
    const wide = lower * artWide('biscuit-pie');
    const top = sea.floor - table * 0.93;
    sea.art('biscuit-pie', lower, 'foot', '', 6).go([200, { x: mid, y: top - 40, o: 0 }], [700, { y: top + lower * 0.1, o: 1 }], [9600, {}]);
    sea.art('biscuit-pie', lower * 0.72, 'foot', 'filter:hue-rotate(-38deg) saturate(1.5) brightness(1.15)', 6).go([400, { x: mid, y: top - lower - 40, o: 0 }], [900, { y: top - lower * 0.52, o: 1 }], [9600, {}]);
    const deck = top - lower * 1.02;
    const count = 5;
    const candle = lower * 0.62;
    for (const index of range(count, (one) => one)) {
      const x = mid + ((index - (count - 1) / 2) / count) * wide * 0.72;
      const y = deck + (index % 2 ? lower * 0.08 : 0);
      const color = ['#ff6f91', '#58b6ff', '#ffd23f', '#7ed957', '#c48cff'][index]!;
      const one = sea.add(`<svg viewBox="0 0 20 60" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M6 24 H14 V59 H6 Z" fill="${color}" stroke="#4a2f2a" stroke-width="1.6"/><path d="M6 34 L14 30 M6 44 L14 40 M6 54 L14 50" stroke="#ffffff" stroke-width="2.6"/><path d="M10 24 V18" stroke="#4a2f2a" stroke-width="1.6"/><g class="wish-flame"><path d="M10 1 C16 9 15 18 10 18 C5 18 4 9 10 1 Z" fill="#ffb02e"/><path d="M10 8 C13 12 12 17 10 17 C8 17 7 12 10 8 Z" fill="#fff4b8"/></g></svg>`, candle / 3, candle, 'foot', 7);
      one.go([900 + index * 60, { x, y: y - 20, o: 0 }], [1200 + index * 60, { y, o: 1 }], [9600, {}]);
      const flame = one.box.querySelector<SVGElement>('.wish-flame')!;
      flame.style.transformOrigin = '10px 18px';
      const gone = out + 150 + index * 70;
      // It bends to the big breath, and goes out in the wind from above.
      animate(flame, [{ transform: 'none' }, { transform: 'none', offset: breathes / gone }, { transform: 'skewX(24deg) scaleY(0.8)', offset: (breathes + 300) / gone }, { transform: 'skewX(24deg) scaleY(0.8)', offset: (full - 100) / gone }, { transform: 'none', offset: (full + 100) / gone }, { transform: 'scale(1.1, 0.7)', offset: 1 - 90 / gone }, { transform: 'scale(0)' }], 0, gone);
      sea.light(candle * 1.5, '255 214 120', 0.75, 6).go([1200, { x, y: y - candle * 0.8, o: 0 }], [1500, { o: 1 }], [gone - 60, {}], [gone, { o: 0 }]);
      sea.bubbles(x, y - candle * 0.8, gone + 60, 3, 7);
    }
    // The guest of honor breathes in, and in, and is a ball. Then nothing holds it down.
    const small = sea.size(0.26, 1.7, 0.3);
    const stand = { x: Math.max(small * 1.05, mid - wide * 0.62 - small * 0.9), y: deck - candle * 0.45 };
    const puffer = sea.add(
      `<div class="puffer-plain" style="position:absolute;inset:0"><div style="position:absolute;left:-30%;top:0;width:160%;height:100%">${seaArt('puffer-plain', 'width:100%;height:100%;object-fit:contain')}</div></div><div class="puffer-round" style="position:absolute;inset:0;opacity:0">${seaArt('puffer-round', 'width:100%;height:100%;object-fit:contain')}</div><div style="position:absolute;left:38%;top:-26%;width:34%;height:42%">${hat}</div>`,
      small, small, 'middle', 8,
    );
    puffer.face(1);
    const leaves = { x: sea.x(0.44), y: sea.y(1.12) - small };
    puffer.go([comes, { x: -small * 1.5, y: stand.y }], [breathes - 300, stand, OUT], [breathes, {}, SOFT], [breathes + 450, { s: 1.2, r: -5 }, SOFT], [breathes + 650, { s: 1.15 }, SOFT], [breathes + 1050, { s: 1.5, r: -9 }, SOFT], [full - 150, { s: 1.45 }, SOFT], [full, { s: 1.8, r: -4 }], [rises, {}, IN], [rises + 900, { x: stand.x - small * 0.15, y: lerp(stand.y, leaves.y, 0.42), r: 12 }], [out - 100, { ...leaves, r: 40 }], [out + 500, { x: stand.x, s: 1, r: 0 }, SOFT], [out + 2100, stand], [9600, {}]);
    const swap = breathes + 380;
    const flat = puffer.box.querySelector('.puffer-plain')!;
    // Round from its breath until it is up there, out of sight; then thin again.
    const [slim, ball] = [110 / (out + 250 - swap), 1 - 50 / (out + 250 - swap)];
    animate(flat, [{ opacity: 1 }, { opacity: 0, offset: slim }, { opacity: 0, offset: ball }, { opacity: 1 }], swap, out + 250 - swap);
    const round = puffer.box.querySelector('.puffer-round')!;
    animate(round, [{ opacity: 0 }, { opacity: 1, offset: slim }, { opacity: 1, offset: ball }, { opacity: 0 }], swap - 60, out + 250 - swap);
    puffer.does([{ transform: 'none' }, { transform: 'rotate(4deg)' }, { transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], full, 700, 3, 'ease-in-out');
    // All the bubbles near it go in at its mouth.
    for (const index of range(18, (one) => one)) {
      const from = breathes + index * 65;
      const angle = lerp(-0.9, 0.9, random());
      const wideBubble = sea.unit * lerp(0.05, 0.1, random());
      const mouth = { x: stand.x + small * 0.72, y: stand.y + small * 0.08 };
      sea.add('<i style="position:absolute;inset:0;border-radius:50%;border:1.5px solid rgb(255 255 255 / 0.85);background:rgb(255 255 255 / 0.2)"></i>', wideBubble, wideBubble, 'middle', 9).go([from, { x: mouth.x + Math.cos(angle) * sea.unit, y: mouth.y + Math.sin(angle) * sea.unit, o: 0 }], [from + 80, { o: 1 }, IN], [from + 420, { ...mouth, s: 0.4, o: 0.6 }], [from + 440, { o: 0 }]);
    }
    // Up there it lets go. What comes down is wind enough for all five.
    for (const index of range(34, (one) => one)) {
      const from = out - 250 + index * 16;
      const wideBubble = sea.unit * lerp(0.05, 0.14, random());
      sea.add('<i style="position:absolute;inset:0;border-radius:50%;border:2px solid rgb(255 255 255 / 0.9);background:rgb(255 255 255 / 0.25)"></i>', wideBubble, wideBubble, 'middle', 8).go([from, { x: leaves.x + (random() - 0.5) * 40, y: sea.y(1.08), o: 0 }], [from + 60, { o: 1 }], [from + 420, { x: mid + (random() - 0.5) * wide * 0.9, y: deck - candle * 0.5 }, OUT], [from + 1300, { x: mid + (random() - 0.5) * wide * 3.4, y: sea.y(lerp(0.5, 1, random())) }], [from + 1700, { o: 0 }]);
    }
    const guests = [['grumpy', 0.13, 1], ['pearl', 0.9, -1], ['snail', 0.76, -1]] as const;
    for (const [index, [folk, at, looks]] of guests.entries()) {
      const who = sea.folk(folk, folk === 'snail' ? 0.54 : 0.66, folk === 'snail' ? 7 : 6, hat);
      who.face(looks).go([200 + index * 120, { x: at < 0.5 ? -sea.unit : sea.width + sea.unit, y: sea.floor }], [1700, { x: sea.x(at) }, OUT], [9600, {}]).walk(200, 1300);
      who.lookUp(rises + 200, out - 100, looks * -11).hop(out + 550 + index * 80, 5, 14, 380);
    }
    sea.say('gust', breathes);
    sea.say('squeak', full);
    sea.say('whoosh', rises + 100, out - 100);
    sea.say('pop', out - 250);
    sea.say('jingle', out + 600);
  }, random);
}

/* ---------- Festivus: the feat of strength ---------- */

/**
 * The painted arms of those who wrestle, each in two pictures: the upper arm, and the forearm with the claw. In pixels of those
 * pictures: `shoulder` and `end` (its elbow) on the upper arm, `elbow` and `hand` (what the other one holds) on the forearm; `on`
 * is where the shoulder sits on its owner, as shares of the owner's own picture.
 */
const ARMS = {
  grumpy: { shoulder: [27.3, 34.7], end: [150.7, 23], elbow: [23, 234], hand: [71.3, 79], on: [0.652, 0.585] },
  pearl: { shoulder: [26.3, 36], end: [148, 25], elbow: [25, 235.3], hand: [75, 79.7], on: [0.357, 0.626] },
  hermit: { shoulder: [18, 21.7], end: [112, 26.7], elbow: [25.7, 240.3], hand: [118.3, 83.7], on: [0.602, 0.693] },
  shrimp: { shoulder: [39.7, 9.5], end: [0.3, 8.6], elbow: [35.6, 198.3], hand: [24.7, 50], on: [0.56, 0.73] },
} as const satisfies Record<string, Record<'shoulder' | 'end' | 'elbow' | 'hand' | 'on', readonly [number, number]>>;
type Wrestler = keyof typeof ARMS;
/** A moment of an arm: which way the upper arm and the forearm point, in degrees, 0 to our right and 90 down. */
type Reach = readonly [at: number, upper: number, fore: number, easing?: string];

const wayTo = ([x, y]: readonly [number, number], [toX, toY]: readonly [number, number]): number => (Math.atan2(toY - y, toX - x) * 180) / Math.PI;
const between = ([x, y]: readonly [number, number], [toX, toY]: readonly [number, number]): number => Math.hypot(toX - x, toY - y);
/** The same angle, by the short way round. */
const short = (angle: number): number => ((((angle + 180) % 360) + 360) % 360) - 180;

/** Hangs a painted arm on its owner: it goes wherever that one goes, and turns at the shoulder and at the elbow. `flipped`: the owner's picture is seen from its other side. */
function hangArm(owner: Actor, who: Wrestler, flipped: boolean, long: { upper: number; fore: number }, reaches: readonly Reach[]): void {
  const { shoulder, end, elbow, hand, on } = ARMS[who];
  const part = (name: 'upper' | 'fore', from: readonly [number, number], scale: number) => {
    const art = `arm-${who}-${name}` as const;
    const [wide, tall] = artSize(art);
    return `<div style="position:absolute;left:${(-from[0] * scale).toFixed(1)}px;top:${(-from[1] * scale).toFixed(1)}px;width:${(wide * scale).toFixed(1)}px;height:${(tall * scale).toFixed(1)}px">${seaArt(art)}</div>`;
  };
  owner.wear(
    `<div style="position:absolute;left:${on[0] * 100}%;top:${on[1] * 100}%;width:0;height:0${flipped ? ';transform:scaleX(-1)' : ''}"><div class="wrestle-upper" style="position:absolute;width:0;height:0;transform-origin:0 0">${part('upper', shoulder, long.upper)}` +
      `<div class="wrestle-fore" style="position:absolute;left:${((end[0] - shoulder[0]) * long.upper).toFixed(1)}px;top:${((end[1] - shoulder[1]) * long.upper).toFixed(1)}px;width:0;height:0;transform-origin:0 0">${part('fore', elbow, long.fore)}</div></div></div>`,
  );
  const [painted, forePainted] = [wayTo(shoulder, end), wayTo(elbow, hand)];
  track(owner.box.querySelector('.wrestle-upper')!, reaches.map(([at, upper, , easing]): Key => [at, { r: short(upper - painted) }, easing]));
  // The forearm hangs on the upper arm, so that one's turn is taken off again.
  track(owner.box.querySelector('.wrestle-fore')!, reaches.map(([at, upper, fore, easing]): Key => [at, { r: short(fore - forePainted) - short(upper - painted) }, easing]));
}

export function playFestivusSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: FESTIVUS_GREETING, words: 'is-festivus', wordsAt: 7000, ms: 9400 }, (sea) => {
    // A plain pole, and nothing on it.
    sea.add('<div style="position:absolute;inset:0;border-radius:6px 6px 0 0;background:linear-gradient(90deg,#6d7782,#e6edf3 40%,#a3adb8 65%,#59626c);border:2px solid #333b44"></div>', Math.max(9, sea.room * 0.03), sea.room * 0.9, 'foot', 4).go([100, { x: sea.x(0.9), y: sea.floor + 2, o: 0 }], [700, { o: 1 }], [10000, {}]);
    sea.stand(seaGrowth('sea-fan', 0.07, 0.26, 0), seaPile([{ name: 'pumpkin-cups', style: 'filter:hue-rotate(160deg) saturate(0.5)' }], 0.97, 0.16));
    const rock = Math.min(sea.width * 0.34, sea.room * 0.5);
    const tall = rock * 0.52;
    const mid = sea.x(sea.width > 700 ? 0.54 : 0.55);
    const board = sea.floor - tall * 0.92;
    sea.add('<svg viewBox="0 0 200 104" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M46 30 L34 103 H166 L154 30 Z" fill="#565c68" stroke="#24272e" stroke-width="3"/><path d="M4 18 C20 2 180 2 196 18 C198 32 170 38 100 39 C30 38 2 32 4 18 Z" fill="#8d95a3" stroke="#24272e" stroke-width="3"/></svg>', rock, tall, 'foot', 5).go([100, { x: mid, y: sea.floor + 2, o: 0 }], [600, { o: 1 }], [10000, {}]);
    // The champion is smaller than the arm of whoever comes. It stands on two stones to be seen at all.
    const small = sea.unit * 0.42;
    const champion = sea.art('shrimp', small, 'foot', '', 7);
    const props = [mid + rock * 0.1, board - small * 0.05] as const;
    const place = { x: props[0] + champion.width * 0.36, y: board + tall * 0.06 };
    champion.wear(`<div style="position:absolute;left:58%;top:42%;width:26%;height:26%;transform:rotate(14deg)">${HEADBAND}</div>`);
    const bouts = [
      { folk: 'pearl', who: sea.folk('pearl', 0.86, 6, HEADBAND), at: 1700, holds: 950 },
      { folk: 'hermit', who: sea.art('wrestler-hermit', sea.unit * 0.95, 'foot', '', 6), at: 3400, holds: 750 },
      { folk: 'grumpy', who: sea.folk('grumpy', 1.08, 6, HEADBAND), at: 5000, holds: 1250 },
    ] as const;
    // Every crab has its elbow on the same place of the rock, and there the claws meet: over it, and a little toward the champion.
    const long = (rock * 0.5) / between(ARMS.grumpy.elbow, ARMS.grumpy.hand);
    const rest = board - 12 * long;
    const elbow = [mid - rock * 0.17, rest] as const;
    const grips = -75;
    const handAt = (folk: Wrestler, turn: number): readonly [number, number] => {
      const reach = between(ARMS[folk].elbow, ARMS[folk].hand) * long;
      return [elbow[0] + Math.cos((turn * Math.PI) / 180) * reach, elbow[1] + Math.sin((turn * Math.PI) / 180) * reach];
    };
    champion.face(-1).go([300, { ...place, o: 0 }], [900, { o: 1 }], [10000, {}]);
    // Its own arm: from its shoulder to an elbow on the rock, and up to whatever claw is there.
    const thin = ARMS.shrimp;
    const shoulder = [place.x - (thin.on[0] - 0.5) * champion.width, place.y - (1 - thin.on[1]) * champion.height] as const;
    const thinLong = { upper: between(shoulder, props) / between(thin.shoulder, thin.end), fore: between(props, handAt('grumpy', grips)) / between(thin.elbow, thin.hand) };
    const down = wayTo(shoulder, props);
    const thinReaches: Reach[] = [[300, down, -100]];
    const spots = sea.width > 700 ? [0.12, 0.24, 0.34] : [0.12, 0.27, 0.36];
    for (const [index, { folk, who, at, holds }] of bouts.entries()) {
      const grip = at;
      const falls = grip + holds;
      // The crab stands where its arm reaches the elbow's place on the rock.
      const arm = ARMS[folk];
      const flipped = folk === 'pearl';
      if (folk !== 'hermit') who.box.querySelector<HTMLImageElement>('.reef-face img')!.src = `sprites/sea/wrestler-${folk}.webp`;
      const upperLong = between(arm.shoulder, arm.end) * long;
      const shoulderUp = (1 - arm.on[1]) * who.height;
      const climbs = clamp((rest - (sea.floor - shoulderUp)) / upperLong, -0.9, 0.9);
      const upper = (Math.asin(climbs) * 180) / Math.PI;
      const near = elbow[0] - Math.cos(Math.asin(climbs)) * upperLong - (flipped ? 0.5 - arm.on[0] : arm.on[0] - 0.5) * who.width;
      const lies = { x: Math.max(who.width * 0.42, sea.x(spots[index]!) - who.width * 0.1), y: sea.floor - who.height * 0.94 };
      who.face(1).go([Math.max(200, at - 1300), { x: -sea.unit * 1.2, y: sea.floor, r: 0 }], [grip - 150, { x: near }, OUT], [falls + 60, {}, OUT],
        // Over it goes, in a high bow, and lies on its back.
        [falls + 420, { x: lerp(near, lies.x, 0.5), y: sea.floor - sea.room * 0.36, r: -110 }, IN], [falls + 800, { x: lies.x, y: lies.y, r: -180 }],
        // The ones before the last crawl aside to look on.
        ...(index < 2 ? [[falls + 1000, {}, SOFT], [falls + 1350, { x: sea.x(index ? 0.2 : 0.06), y: sea.floor, r: -360 }]] as Key[] : []), [10000, {}]);
      who.walk(Math.max(200, at - 1300), 1100);
      who.does([{ transform: 'none' }, { transform: 'translateX(2.5%) rotate(2deg)' }, { transform: 'translateX(-2.5%) rotate(-2deg)' }, { transform: 'none' }], grip, 130, Math.floor(holds / 130));
      if (index === 2) who.does([{ transform: 'none' }, { transform: 'rotate(6deg)' }, { transform: 'none' }, { transform: 'rotate(-6deg)' }, { transform: 'none' }], falls + 850, 420, 5);
      // The claws lean a little to the one side, a little to the other, and then all at once to the crab's.
      const strain: readonly (readonly [at: number, turn: number, easing?: string])[] = [[grip, 0, SOFT], [grip + holds * 0.25, 7, SOFT], [grip + holds * 0.5, -9, SOFT], [grip + holds * 0.75, 10, SOFT], [falls - 140, 3, IN], [falls, -66], [falls + 80, -66, SOFT]];
      const free: Reach = [Math.max(200, at - 1300), 30, -62, SOFT];
      hangArm(who, folk, flipped, { upper: long, fore: long }, [free, [grip - 420, 30, -62, SOFT], ...strain.map(([when, turn, easing]): Reach => [when, upper, grips + turn, easing]), [falls + 420, 55, -20, SOFT], [falls + 900, 30, -62]]);
      thinReaches.push([grip - 300, down, -100, SOFT], ...strain.map(([when, turn, easing]): Reach => [when, down, wayTo(props, handAt(folk, grips + turn)), easing]), [falls + 420, down, -100, SOFT]);
      sea.puff(mid - rock * 0.3, board, falls, sea.unit * 0.26, '#c9d2dc', 8);
      sea.ring(mid - rock * 0.28, board, falls, sea.unit * 1.1, '255 240 190', 700);
      champion.hop(falls + 250, 2, 26, 320);
      sea.puff(lies.x, sea.floor, falls + 800, sea.unit * 0.3);
      sea.say('clank', falls);
      sea.say('thud', falls + 800);
      sea.say('rattle', grip + 150);
    }
    const won = bouts[2]!.at + bouts[2]!.holds + 900;
    // At the end it holds that arm up, and the prize comes down into the claw.
    const [liftUpper, liftFore] = [-100, -80];
    const along = (turn: number, long: number): readonly [number, number] => [Math.cos((turn * Math.PI) / 180) * long, Math.sin((turn * Math.PI) / 180) * long];
    const [raised, claw] = [along(liftUpper, between(shoulder, props)), along(liftFore, between(thin.elbow, thin.hand) * thinLong.fore * 1.32)];
    const prize = { x: shoulder[0] + raised[0] + claw[0], y: shoulder[1] + raised[1] + claw[1] };
    hangArm(champion, 'shrimp', true, thinLong, [...thinReaches, [won, down, -100, SOFT], [won + 400, liftUpper, liftFore]]);
    // The snail cat has kept the count, and gives the prize: a clean shell, bigger than who won it.
    const judge = sea.folk('snail', 0.62, 6);
    judge.face(-1).go([400, { x: sea.width + sea.unit, y: sea.floor }], [1500, { x: sea.x(sea.width > 700 ? 0.78 : 0.84) }, OUT], [10000, {}]).walk(400, 1000).hop(won, 4, 12, 400);
    sea.light(small * 5, '255 226 130', 0.85, 5).go([won - 200, { x: place.x, y: place.y - small * 0.5, s: 0.2, o: 0 }], [won + 500, { s: 1, o: 1 }, OUT], [10000, {}]);
    const cup = sea.art('coin-gold', small * 0.62, 'middle', '', 8);
    cup.go([won - 100, { x: prize.x, y: sea.y(1.1), r: 0, o: 0 }], [won, { o: 1 }], [won + 600, { ...prize, r: 360 }, OUT], [10000, {}]).breathe(900);
    for (const index of range(10, (one) => one)) {
      const from = won + 300 + index * 50;
      const angle = (index / 10) * Math.PI * 2;
      sea.art('plankton-star', small * 0.24, 'middle', '', 8).go([from, { x: place.x, y: place.y - small * 0.6, s: 0.2, o: 0 }], [from + 120, { o: 1 }, OUT], [from + 1000, { x: place.x + Math.cos(angle) * sea.unit * 1.1, y: place.y - small * 0.6 + Math.sin(angle) * sea.unit * 0.8, s: 1, r: random() * 180 }], [from + 1700, { o: 0 }]);
    }
    sea.say('jingle', won + 300);
  }, random);
}
