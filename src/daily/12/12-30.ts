/** Falling Needles Day: one touch, and the tree lets go of everything; then it is carried out to the birds. */
import { IN, OUT, SOFT, hills, range, reach, sideSvg, svg, track, type DayScene } from '../season-kit-daily';

/** A tree without a needle on it, 100 x 140. */
const BARE = `<path d="M50 138 V8" stroke="#6b4522" stroke-width="5" stroke-linecap="round"/><g fill="none" stroke="#7d5330" stroke-width="2.6" stroke-linecap="round">${range(6, (index) => {
  const [y, far] = [24 + index * 18, 11 + index * 7];
  return `<path d="M50 ${y} L${50 - far} ${y + 9} M50 ${y} L${50 + far} ${y + 9} M${50 - far * 0.55} ${y + 5} l-5 7 M${50 + far * 0.55} ${y + 5} l5 7"/>`;
}).join('')}</g>`;
const NEEDLES = svg('0 0 100 140', `<path d="M50 2 L68 34 H60 L80 68 H70 L94 118 H6 L30 68 H20 L40 34 H32 Z" fill="#3f7d46" stroke="#245029" stroke-width="2" stroke-linejoin="round"/><g fill="#f4c542">${[[50, 26], [40, 58], [62, 62], [32, 98], [54, 92], [74, 102]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4"/>`).join('')}</g>`);
const bird = ([color, breast]: readonly [string, string]): string =>
  svg('0 0 40 32', `<path d="M4 18 L0 10 L12 14 Z" fill="${color}"/><ellipse cx="20" cy="18" rx="13" ry="10" fill="${color}" stroke="#2b2420" stroke-width="1.4"/><ellipse cx="24" cy="21" rx="7.6" ry="6.4" fill="${breast}"/><circle cx="30" cy="11" r="7" fill="${color}" stroke="#2b2420" stroke-width="1.4"/><path d="M36.4 10 L41 12 L36 13.6 Z" fill="#f0a52c"/><circle cx="31.6" cy="9.6" r="1.4" fill="#17120f"/>`);
const HANGING = [
  '<circle cx="10" cy="14" r="8" fill="#e9c98d" stroke="#8a6431" stroke-width="1.6"/><path d="M10 6 V0" stroke="#8a6431"/><g fill="#6b4522"><circle cx="7" cy="12" r="1.3"/><circle cx="12" cy="11" r="1.3"/><circle cx="10" cy="16" r="1.3"/><circle cx="14" cy="16" r="1.3"/></g>',
  '<path d="M10 0 V5" stroke="#8a6431"/><path d="M10 4 C16 8 17 18 10 23 C3 18 4 8 10 4 Z" fill="#8a5a33" stroke="#4d2f17" stroke-width="1.4"/><path d="M5 11 L15 15 M5 16 L14 20 M15 10 L6 15" stroke="#e9c98d" stroke-width="1.3"/>',
  '<path d="M10 0 V4" stroke="#8a6431"/><circle cx="10" cy="13" r="8" fill="none" stroke="#c8372d" stroke-width="5" stroke-dasharray="4 1"/>',
];

const day: DayScene = {
  reload: [5000, (b) => {
    // Under the tiles stands the tree, green as ever, until somebody touches it.
    const tall = b.box.height * 0.98;
    const wide = Math.min(b.box.width * 0.96, tall * 0.72);
    const bare = b.prop(svg('0 0 100 140', BARE), b.mid.x, b.mid.y, wide, tall, true);
    track(bare, [[2300, { o: 0 }], [2400, { o: 1 }]]);
    const green = b.prop(NEEDLES, b.mid.x, b.mid.y, wide, tall);
    track(green, [[300, { o: 0 }], [900, { o: 0.9 }], [2380, {}], [2480, { o: 0 }]]);
    const arm = b.box.width * 0.17;
    const far = (b.view.width - b.mid.x) * 1.1 + arm * 2;
    const touch = b.mid.x + b.box.width * 0.12;
    const paw = b.prop(reach('#e8964a', '#6b3a16', (40 * far) / arm), touch, b.mid.y + far / 2, arm, far);
    paw.style.transformOrigin = '50% 0';
    track(paw, [[900, { x: far, r: -84 }, SOFT], [1700, { x: 0 }], [1830, { x: 6 }], [2500, {}, IN], [2900, { x: far }]]);
    // A breath of nothing at all, and then everything.
    for (const tile of b.tiles) {
      const late = 2400 + b.random() * 260;
      const heap = b.box.height * 0.2 * (1 - Math.abs(tile.dx / (b.box.width * 0.55)) ** 1.6) * b.random();
      track(tile.el, [[1850, {}], [1890, { x: 2 }], [1930, { x: 0 }], [late, {}, IN], [late + 620, { y: b.box.bottom - tile.size / 2 - heap - tile.y, r: (b.random() - 0.5) * 240, s: 0.72 }], [4300, {}], [4900, { o: 0 }]]);
    }
    range(60, (index) => {
      const at = 2400 + b.random() * 700;
      const [x, y] = [b.mid.x + (b.random() - 0.5) * wide * 0.8, b.box.top + b.box.height * (0.15 + 0.6 * b.random())];
      const needle = b.prop('', x, y, 3, 15);
      needle.style.background = index % 3 ? '#3f7d46' : '#6aa257';
      track(needle, [[at - 1, { o: 0 }], [at, { o: 1, r: b.random() * 180 }, IN], [at + 900, { y: b.box.bottom - y - b.random() * b.box.height * 0.14, x: (b.random() - 0.5) * 60, r: b.random() * 360 }], [4300, {}], [4900, { o: 0 }]]);
    });
    b.say('tok', 1820);
    b.say('rattle', 2450);
    b.say('thud', 3000);
  }],
  win: [7800, (p) => {
    p.sky('linear-gradient(#bfdcf2, #eef6fc)');
    p.prop(hills('#ffffff', '#dcebf7'), p.width / 2, p.width * 1.02, p.room * 0.34);
    const tall = Math.min(p.room * 0.9, p.width * 0.85);
    const [wide, x] = [tall * 0.72, p.width / 2];
    // Two carry it in, lying down; then it is put up.
    const tree = p.prop(svg('0 0 100 140', BARE), x, wide, tall);
    track(tree, [[200, { x: -p.width * 0.75, y: -tall * 0.14, r: 84 }], [2000, { x: -wide * 0.2 }, SOFT], [2700, { x: 0, y: 0, r: -4 }], [2850, { r: 0 }]]);
    for (const [index, paint] of [4, 1].entries()) {
      const high = tall * 0.24;
      const cat = p.prop(sideSvg(paint), x, high * 1.66, high);
      const place = (index ? 0.62 : 0.02) * tall - wide * 0.2;
      track(cat, [[200, { x: -p.width * 0.75 + place }], ...range(8, (step) => [425 + step * 225, { x: -p.width * 0.75 + place + ((p.width * 0.75 - wide * 0.2) * (step + 1)) / 8, y: step % 2 ? 0 : -4 }] as const), [2250, {}, SOFT], [3000, { x: (index ? 1 : -1) * Math.min(wide * 0.62, p.width / 2 - high * 0.83), y: 0 }]]);
    }
    const places = [[30, 52], [70, 56], [24, 74], [78, 78], [18, 98], [50, 60], [84, 100], [36, 92], [64, 96]] as const;
    for (const [index, [left, top]] of places.entries()) {
      const size = tall * 0.085;
      const thing = p.prop(svg('0 0 20 24', HANGING[index % 3]!), x + ((left - 50) / 100) * wide, size, size * 1.2, p.floor - tall + (top / 140) * tall + size * 1.2);
      thing.style.transformOrigin = '50% 0';
      const at = 3000 + index * 130;
      track(thing, [[at, { s: 0, o: 0 }], [at + 20, { o: 1 }, OUT], [at + 200, { s: 1.25 }], [at + 320, { s: 1, r: 9 }], [at + 620, { r: -7 }], [at + 920, { r: 0 }]]);
      if (index % 3 === 0) p.say('pluck', at);
    }
    const perches = [[50, 6], [38, 32], [63, 32], [28, 52], [75, 54], [16, 72], [88, 90]] as const;
    const coats = [['#c8553d', '#f6d3b8'], ['#4d86c4', '#f3e3c8'], ['#e2b33c', '#fff3cf'], ['#7a6a5c', '#efe4d6']] as const;
    for (const [index, [left, top]] of perches.entries()) {
      const size = tall * 0.13;
      const way = left < 50 ? 1 : -1;
      const [bx, by] = [x + ((left - 50) / 100) * wide, p.floor - tall + (top / 140) * tall + 2];
      const flier = p.prop(bird(coats[index % 4]!), bx, size, size * 0.8, by);
      const at = 4100 + index * 230;
      track(flier, [[at, { x: -way * p.width * 0.6, y: -p.room * 0.4, sx: way, r: 14 }], [at + 350, { x: -way * p.width * 0.28, y: -p.room * 0.06 }], [at + 700, { x: 0, y: -10, r: 0 }, IN], [at + 800, { y: 0 }], [at + 1000, { r: 12 }], [at + 1120, { r: 0 }], [at + 1500, { r: 12 }], [at + 1620, { r: 0 }]]);
      p.say('cheep', at + 720);
    }
  }],
  show: { shapes: ['leaf', 'spark'], colors: ['#c8553d', '#4d86c4', '#e2b33c', '#ffffff'], sounds: ['cheep'] },
};
export default day;
