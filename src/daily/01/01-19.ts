/** Popcorn Day: the board heats up and its tiles pop; a lid is lifted too soon, and the popcorn is a snowdrift with ears. */
import { IN, OUT, SOFT, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const CORN = [
  '<path d="M12 26 C2 26 2 14 10 13 C9 3 23 2 24 9 C32 4 40 12 34 19 C40 27 32 36 25 31 C20 38 10 35 12 26 Z" fill="#fffbea" stroke="#c9a24a" stroke-width="1.6"/><path d="M16 22 C20 24 24 23 26 18 M18 13 C20 15 20 17 18 19" fill="none" stroke="#e0b95e" stroke-width="1.6" stroke-linecap="round"/><path d="M21 24 L25 27 L20 28 Z" fill="#d98a2b"/>',
  '<path d="M9 22 C1 15 10 6 17 10 C21 1 34 5 32 13 C40 16 38 28 30 27 C28 36 15 37 14 29 C10 30 7 27 9 22 Z" fill="#fff6d2" stroke="#c9a24a" stroke-width="1.6"/><path d="M15 17 C19 20 24 18 25 14 M24 23 C27 22 28 20 28 18" fill="none" stroke="#e0b95e" stroke-width="1.6" stroke-linecap="round"/><path d="M18 24 L23 24 L20 29 Z" fill="#d98a2b"/>',
];
const corn = (index: number) => svg('0 0 40 40', CORN[index % 2]!);
/** A heap as wide as its box, all bumps on top. */
const heapOf = (wide: number): string => `<svg viewBox="0 0 ${wide} 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 100 V46 ${range(Math.ceil(wide / 30) + 1, (index) => `q${index % 2 ? 14 : 17} ${-26 - ((index * 5) % 3) * 5} 30 ${index < wide / 60 ? -3 : 3}`).join(' ')} V100 Z" fill="#fff8dc" stroke="#d8b660" stroke-width="2"/>${range(Math.round(wide / 8), (index) => `<path d="M${(((index * 0.618) % 1) * wide).toFixed(0)} ${48 + ((index * 29) % 50)} q6 -11 14 -2 q8 -2 5 8" fill="#fffdf2" stroke="#e3c67c" stroke-width="1.5"/>`).join('')}</svg>`;

const day: DayScene = {
  reload: [5000, (b) => {
    const heat = b.prop('', b.mid.x, b.mid.y, b.box.width, b.box.height, true);
    heat.style.background = 'radial-gradient(circle at 50% 100%, #ff8a2e, #ffcf6b 60%, #ffe9b8)';
    track(heat, [[200, { o: 0 }], [1700, { o: 1 }], [3900, {}], [4500, { o: 0 }]]);
    const order = [...b.tiles].map((tile) => ({ tile, turn: b.random() })).sort((one, two) => one.turn - two.turn);
    for (const [index, { tile }] of order.entries()) {
      // One; then three; then all at once.
      const at = index === 0 ? 1500 : index < 4 ? 2050 + index * 110 : 2700 + (index / order.length) ** 0.8 * 1150;
      const shakes: Key[] = [];
      for (let time = 700 + b.random() * 100; time < at - 60; time += 75) shakes.push([time, { x: (shakes.length % 2 ? 1 : -1) * (0.4 + (time / at) * 1.6), r: shakes.length % 2 ? 1.5 : -1.5 }]);
      track(tile.el, [...shakes, [at - 50, { x: 0, r: 0 }], [at, { s: 1.15 }], [at + 30, { o: 0 }]]);
      const size = b.size * 1.35;
      const one = b.prop(corn(index), tile.x, tile.y, size, size);
      const side = (b.random() - 0.5) * b.box.width * 0.7;
      const up = b.box.height * (0.12 + b.random() * 0.3);
      track(one, [[at, { s: 0.3, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 260, { s: 1.1, x: side * 0.4, y: -up, r: side }, IN], [at + 960, { x: side, y: b.view.height - tile.y + size, r: side * 3 }]]);
    }
    b.say('burner', 300);
    b.say('pop', 1500, 2160, 2270, 2380, ...range(11, (index) => 2700 + index * 100));
    b.say('crackle', 2800, 3300);
  }],
  win: [8200, (p) => {
    p.sky('linear-gradient(#ffd9b0 0 70%, #c98a5a 70%)');
    p.prop('', p.width / 2, p.width, p.room * 0.16).style.background = '#8c5a3a';
    const wide = Math.min(p.width * 0.46, p.room * 0.62);
    const x = p.width / 2;
    const foot = p.floor - p.room * 0.14;
    const early = 2300;
    const high = Math.min(p.room * 0.5, p.width * 0.36);
    const catX = x - wide * 0.5 - high * 0.36;
    const pot = p.prop(svg('0 0 120 80', '<path d="M12 26 H-6 V38 H12 M108 26 H126 V38 H108" fill="none" stroke="#5c2222" stroke-width="7" stroke-linejoin="round"/><path d="M8 14 H112 V66 C112 76 106 80 98 80 H22 C14 80 8 76 8 66 Z" fill="#c8453d" stroke="#5c2222" stroke-width="3"/><path d="M20 24 V62" stroke="#ff9d8f" stroke-width="6" stroke-linecap="round"/><ellipse cx="60" cy="14" rx="52" ry="7" fill="#5c2222"/>'), x, wide, wide * 0.67, foot);
    const lid = p.prop(svg('0 0 120 34', '<circle cx="60" cy="7" r="7" fill="#33363b"/><path d="M6 32 C10 14 40 12 60 12 C80 12 110 14 114 32 Z" fill="#d9584e" stroke="#5c2222" stroke-width="3" stroke-linejoin="round"/>'), x, wide, wide * 0.28, foot - wide * 0.53);
    const shaking = (index: number, more: number): Key => [500 + index * 70, { r: (index % 2 ? 1 : -1) * more * index * 0.12, y: index % 2 ? 0 : -more * index * 0.16 }];
    track(pot, [...range(24, (index) => shaking(index, 0.5)), [early, { r: 0, y: 0 }], [early + 1600, {}]]);
    track(lid, [...range(24, (index) => shaking(index, 1.3)), [early, { r: 0, y: 0 }, OUT], [early + 300, { x: -wide * 0.3, y: -wide * 0.4, r: -50 }, OUT], [early + 900, { x: p.width * 0.3, y: -p.room * 0.9, r: 420 }, IN], [early + 1900, { x: p.width * 0.52, y: p.room * 0.4, r: 900 }]]);
    const drift = early + 700;
    const cat = p.prop(catSitSvg(0, 'calm'), catX, high * (50 / 64), high, foot);
    const paw = cat.querySelector<SVGElement>('.pet-paw')!;
    paw.style.transformOrigin = '29.5px 40px';
    track(paw, [[1500, { r: 0 }, SOFT], [2050, { r: -105 }], [early + 120, { r: -125 }], [early + 700, { r: 0 }]]);
    track(cat, [[200, { x: -p.width * 0.4 }, OUT], [800, { x: 0 }], [1500, {}, SOFT], [2050, { r: 6 }], [early + 60, {}, OUT], [early + 260, { r: -9, y: 0 }], [early + 700, { r: 0 }], [drift + 1000, {}, IN], [drift + 1900, { y: high * 0.9 }], [drift + 1950, { o: 0 }]]);
    // Up out of the pot, down over everything.
    range(70, (index) => {
      const size = Math.min(34, p.width * 0.07) * (0.8 + p.random() * 0.5);
      const at = early + index * 38;
      const far = (p.random() - 0.5) * p.width * 1.05;
      const one = p.prop(corn(index), x, size, size, foot - wide * 0.5);
      track(one, [[at, { s: 0.3, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 480, { s: 1, x: far * 0.55, y: -p.room * (0.25 + p.random() * 0.4), r: far }, IN], [at + 1150, { x: far, y: wide * 0.45, r: far * 2 }], [at + 1400, { o: 0 }]]);
    });
    const heap = p.prop(heapOf(Math.max(120, (100 * p.width * 1.04) / (p.room * 0.62))), x, p.width * 1.04, p.room * 0.62, p.floor + 6);
    track(heap, [[drift, { sy: 0, o: 0 }], [drift + 20, { o: 1 }], [drift + 2600, { sy: 1 }], [drift + 2720, { sy: 0.97 }], [drift + 2840, { sy: 1 }]]);
    // Two ears, then a face with one on its nose.
    const head = high * 0.62;
    const ears = p.prop(headSvg(0), catX + head * 0.3, head, head * 0.87, p.floor - p.room * 0.3);
    const box = p.prop('', catX + head * 0.3, head * 1.7, head * 0.8, p.floor - p.room * 0.3 + head * 0.72);
    box.innerHTML = `<svg viewBox="0 0 170 80" aria-hidden="true"><path d="M2 80 C-4 50 18 40 32 44 C38 22 66 22 74 36 C90 20 116 26 118 42 C140 34 168 48 168 80" fill="#fff8dc" stroke="#d8b660" stroke-width="2.4"/></svg>`;
    track(ears, [[drift + 2300, { y: head * 1.2, o: 0 }], [drift + 2310, { o: 1 }], [drift + 2900, {}, OUT], [drift + 3150, { y: head * 0.55 }], [drift + 3600, {}, OUT], [drift + 3800, { y: 0 }], [drift + 4000, { r: -8 }], [drift + 4150, { r: 8 }], [drift + 4300, { r: 0 }]]);
    track(box, [[drift + 2200, { o: 0 }], [drift + 2500, { o: 1 }]]);
    p.say('burner', 200);
    p.say('rattle', 900, 1500, 2000);
    p.say('boom', early);
    p.say('pop', ...range(16, (index) => early + 80 + index * 160));
    p.voice('meow', drift + 3850);
  }],
  show: { shapes: ['petal', 'star', 'dot'], colors: ['#fffbea', '#ffe27a', '#c8453d', '#ffffff'], sounds: ['pop'] },
};
export default day;
