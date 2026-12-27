/** Pack Rat Day: a pack rat takes a tile and leaves a button, a spoon, a key, till only odds and ends are left; a closet door is opened by a hair, and all that ever fitted behind it comes out. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catSitSvg, sitShoulder } from '../../ui/pets';

/** Odds and ends, each 40 x 40. */
const ODDS = [
  '<circle cx="20" cy="20" r="16" fill="#d8485c" stroke="#5c1420" stroke-width="2.200"/><circle cx="20" cy="20" r="11" fill="none" stroke="#5c1420" stroke-width="1.300"/><g fill="#5c1420"><circle cx="16" cy="16" r="2.200"/><circle cx="24" cy="16" r="2.200"/><circle cx="16" cy="24" r="2.200"/><circle cx="24" cy="24" r="2.200"/></g>',
  '<path d="M17 18 L16 37 C16 40 24 40 24 37 L23 18 C31 14 29 1 20 1 C11 1 9 14 17 18 Z" fill="#d0d8e4" stroke="#3c4860" stroke-width="2.200" stroke-linejoin="round"/><path d="M15 6 C13 10 15 14 18 15" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  '<circle cx="20" cy="10" r="7.500" fill="none" stroke="#7a5414" stroke-width="7"/><path d="M20 18 V38 M20 28 H28 M20 35 H27" stroke="#7a5414" stroke-width="7" stroke-linecap="round"/><circle cx="20" cy="10" r="7.500" fill="none" stroke="#f0c048" stroke-width="3.600"/><path d="M20 18 V38 M20 28 H28 M20 35 H27" stroke="#f0c048" stroke-width="3.600" stroke-linecap="round"/>',
  '<path d="M8 12 H32 V34 H8 Z" fill="#f0a030" stroke="#5c3408" stroke-width="2.200" stroke-linejoin="round"/><path d="M4 8 H36 V13 H4 Z M4 33 H36 V38 H4 Z" fill="#c89460" stroke="#5c3408" stroke-width="2" stroke-linejoin="round"/><path d="M8 18 H32 M8 23 H32 M8 28 H32" stroke="#a85c10" stroke-width="1.600"/>',
  '<path d="M4 6 H34 C38 6 38 12 34 12 H10 V30 C10 34 4 34 4 30 Z M34 12 V32 C34 36 28 36 28 32" fill="#6ab8a0" stroke="#1c4c40" stroke-width="2.200" stroke-linejoin="round"/><path d="M10 14 L28 34" stroke="#1c4c40" stroke-width="2.200" stroke-linecap="round"/>',
  '<circle cx="20" cy="20" r="16" fill="#8a7ae0" stroke="#2c2060" stroke-width="2.200"/><path d="M12 10 C18 16 18 26 11 32 M28 10 C22 16 22 26 29 32" fill="none" stroke="#fff" stroke-width="2.200"/>',
  '<path d="M8 10 H30 V30 C30 38 8 38 8 30 Z" fill="#f4f0e4" stroke="#5c5444" stroke-width="2.200" stroke-linejoin="round"/><path d="M30 15 C40 13 40 28 30 27" fill="none" stroke="#5c5444" stroke-width="2.600"/><path d="M14 20 q5 -6 10 0 q-5 8 -10 0 Z" fill="#e0607c"/><path d="M12 10 L15 16 L12 20" fill="none" stroke="#5c5444" stroke-width="1.500"/>',
] as const;
const odd = (index: number) => `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block">${ODDS[index % ODDS.length]}</svg>`;

/** A pack rat from the side, 90 x 60, facing right: big ears, a brush of a tail, white feet. */
const RAT = svg('0 0 90 60', '<path d="M18 42 C2 44 -6 32 -2 18 C2 26 8 30 20 32 Z" fill="#a8845c" stroke="#4a3018" stroke-width="2.200" stroke-linejoin="round"/><path d="M14 46 C10 22 34 10 54 18 C64 12 78 22 86 36 C86 42 78 45 68 44 L66 50 H22 C16 50 14 48 14 46 Z" fill="#b8946c" stroke="#4a3018" stroke-width="2.400" stroke-linejoin="round"/><path d="M30 50 C40 42 56 42 66 49 Z" fill="#f4e8d4"/><circle cx="57" cy="13" r="9.500" fill="#c8a480" stroke="#4a3018" stroke-width="2.200"/><circle cx="57" cy="14" r="5" fill="#f0b8a8"/><circle cx="71" cy="28" r="3" fill="#1c1008"/><circle cx="72" cy="27" r="1" fill="#fff"/><circle cx="86" cy="36" r="2.600" fill="#e08c8c" stroke="#4a3018" stroke-width="1.200"/><path d="M78 38 L66 34 M78 40 L66 41" stroke="#4a3018" stroke-width="1.100" stroke-linecap="round"/><g class="legs" fill="#f4e8d4" stroke="#4a3018" stroke-width="2"><path d="M24 49 h9 v6 h-11 Z"/><path d="M54 49 h9 v6 h-11 Z"/></g>');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, bottom, width, height } = b.box;
    const wide = Math.min(width * 0.36, height * 0.3, 120);
    const nest = { x: right - wide * 0.4, y: bottom - wide * 0.1 };
    const trips = 5;
    const each = 620;
    const start = 350;
    const rat = b.prop(`<div class="way" style="position:absolute;inset:0">${RAT}</div>`, 0, 0, wide, wide * 0.667);
    rat.style.zIndex = '7';
    const keys: Key[] = [[start - 350, { x: nest.x + wide * 1.500, y: nest.y }, SOFT], [start, { x: nest.x, y: nest.y }]];
    const faces: Keyframe[] = [];
    const spots = range(trips, (trip) => ({ x: left + width * [0.72, 0.15, 0.45, 0.9, 0.12][trip]!, y: bottom - height * [0.3, 0.42, 0.68, 0.82, 0.9][trip]! }));
    const total = trips * each;
    for (const [trip, spot] of spots.entries()) {
      const at = start + trip * each;
      faces.push({ transform: 'scaleX(-1)', offset: (trip * each) / total }, { transform: 'scaleX(-1)', offset: (trip * each + each * 0.500) / total }, { transform: 'scaleX(1)', offset: (trip * each + each * 0.510) / total }, { transform: 'scaleX(1)', offset: (trip * each + each * 0.990) / total });
      for (const step of range(4, (one) => one)) keys.push([at + ((step + 1) / 4) * each * 0.48, { x: nest.x + (spot.x - nest.x) * ((step + 1) / 4), y: nest.y + (spot.y - nest.y) * ((step + 1) / 4) - (step % 2 ? 0 : wide * 0.120) }]);
      for (const step of range(4, (one) => one)) keys.push([at + each * 0.52 + ((step + 1) / 4) * each * 0.46, { x: spot.x + (nest.x - spot.x) * ((step + 1) / 4), y: spot.y + (nest.y - spot.y) * ((step + 1) / 4) - (step % 2 ? 0 : wide * 0.120) }]);
      b.say('scuttle', at);
      b.say('pop', at + each * 0.5);
    }
    const done = start + total;
    track(rat, [...keys, [done + 200, {}, SOFT], [done + 900, { x: nest.x + wide * 3 }]]);
    rat.querySelector('.way')!.animate([...faces, { transform: 'scaleX(1)', offset: 1 }], { delay: start, duration: total, fill: 'both' });
    // What it has is one heap, and the heap goes home with it.
    const ordered = [...b.tiles].map((tile) => ({ tile, near: Math.min(...spots.map((spot, trip) => Math.hypot(tile.x - spot.x, tile.y - spot.y) + trip * 2)), trip: spots.reduce((best, spot, trip) => (Math.hypot(tile.x - spot.x, tile.y - spot.y) < Math.hypot(tile.x - spots[best]!.x, tile.y - spots[best]!.y) ? trip : best), 0) }));
    for (const [index, { tile, trip }] of ordered.entries()) {
      const at = start + trip * each + each * 0.5 + b.random() * 160;
      // The odd thing is not on the tile but in its place: it stays when the tile goes.
      const thing = b.prop(odd(index * 3 + tile.row), tile.x, tile.y, b.size * 0.92);
      thing.style.zIndex = '4';
      const drop = done + 250 + b.random() * 500;
      track(thing, [[at, { s: 0, r: -90 }, OUT], [at + 200, { s: 1.200, r: 10 }, SOFT], [at + 320, { s: 1, r: 0 }], [drop, { x: 0, y: 0 }, OUT], [drop + 160, { y: -b.size * 0.5, r: 20 }, IN], [drop + 850, { y: b.view.height - tile.y + b.size, x: (b.random() - 0.5) * b.size * 3, r: 300 * (b.random() - 0.5) }]]);
      const heap = { x: nest.x + (b.random() - 0.5) * wide * 0.9 - tile.x, y: nest.y - wide * (0.350 + b.random() * 0.500) - tile.y };
      tile.el.style.zIndex = '6';
      track(tile.el, [[at, { x: 0, y: 0 }, SOFT], [at + 380, { ...heap, s: Math.min(1, (wide * 0.220) / b.size), r: b.random() * 80 - 40 }], [done + 260, {}, SOFT], [done + 900, { x: heap.x + wide * 3 }]]);
    }
    b.say('rattle', done + 500, done + 900);
    b.say('jingle', done + 700);
  }],
  win: [9800, (p) => {
    p.sky('linear-gradient(#f0e4c8, #e4d0a8)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('', mid, w, h * 0.18).style.background = 'repeating-linear-gradient(90deg, #00000014 0 2px, transparent 2px 56px), linear-gradient(#b8885c, #946844)';
    p.prop('', mid, w, h * 0.030, p.floor - h * 0.17).style.background = '#fff8e8';
    const foot = p.floor - h * 0.12;
    const doorTall = h * 0.66;
    const doorWide = Math.min(doorTall * 0.56, w * 0.46);
    const doorX = mid + (phone ? w * 0.23 : h * 0.24);
    const opens = 2900;
    // The dark behind the door, and in it everything.
    p.prop(svg('0 0 100 180', '<path d="M2 2 H98 V178 H2 Z" fill="#2c2018" stroke="#fff8e8" stroke-width="8"/><path d="M2 2 H98 V178 H2 Z" fill="none" stroke="#8a6c44" stroke-width="2"/>'), doorX, doorWide * 1.080, doorTall * 1.020, foot + 2);
    const catTall = h * (phone ? 0.33 : 0.4);
    const catX = doorX - doorWide * 0.58 - catTall * 0.36;
    const coat = catCoat(1);
    const calm = p.prop(catSitSvg(1, 'calm', 'up', { front: 'left' }).replace(/<\/svg>$/, `${catArm(coat, sitShoulder(1), [48, 30])}</svg>`), catX, catTall * 0.78, catTall, foot + h * 0.040);
    const back = phone ? h * 0.02 : h * 0.12;
    const swept = p.prop(catSitSvg(1, 'scared', 'up', { front: 'none' }).replace(/<\/svg>$/, `${catArm(coat, sitShoulder(-1), [6, 24])}${catArm(coat, sitShoulder(1), [44, 24])}</svg>`), catX, catTall * 0.78, catTall, foot + h * 0.040);
    // Not now. Not now. By a hair, then.
    const door = p.prop(svg('0 0 100 180', '<path d="M2 2 H98 V178 H2 Z" fill="#d8a868" stroke="#6a4420" stroke-width="3.600"/><path d="M14 14 H86 V76 H14 Z M14 92 H86 V164 H14 Z" fill="#e4ba80" stroke="#6a4420" stroke-width="2.400"/><circle cx="12" cy="86" r="5.500" fill="#f0d070" stroke="#6a4420" stroke-width="2.200"/>'), doorX, doorWide, doorTall, foot + 2);
    door.style.transformOrigin = '100% 50%';
    track(door, [[600, { sx: 1 }, SOFT], ...range(8, (one): Key => [900 + one * 210, { sx: one % 2 ? 1 : 1.035 + one * 0.004, r: one % 2 ? 0 : 0.700 }, SOFT]), [opens, { sx: 0.970, r: 0 }, OUT], [opens + 160, { sx: 0.160, ry: 0 }, OUT], [opens + 320, { sx: 0.050 }]]);
    p.say('thud', 900, 1320, 1740, 2160);
    const flood = opens + 120;
    track(calm, [[700, { r: 0 }, SOFT], [1100, { r: -4 }, SOFT], [1800, { r: 3 }, SOFT], [opens - 200, { r: 5 }], [flood, { o: 1 }], [flood + 1, { o: 0 }]]);
    const up = h * 0.17;
    track(swept, [[flood, { o: 0, x: 0, y: 0 }], [flood + 1, { o: 1 }, OUT], [flood + 500, { x: -back, y: -up * 0.5, r: -14 }, SOFT], ...range(9, (one): Key => [flood + 900 + one * 420, { x: -back + (one % 2 ? 1 : -1) * h * 0.010, y: -up * Math.min(1, 0.550 + one * 0.090), r: one % 2 ? 6 : -6 }, SOFT])]);
    p.voice('meow4', flood + 40, 1.100);
    // It comes in a stream, high at the door and lower the further it gets, and it keeps coming.
    const many = phone ? 84 : 130;
    const size = h * 0.115;
    const leftEdge = Math.max(size * 0.3, doorX - h * 1.150);
    const rightEdge = Math.min(w - size * 0.3, doorX + h * 0.750);
    const pieces = range(many, (index) => {
      const spread = (index * 0.618034) % 1;
      const x = leftEdge + spread * (rightEdge - leftEdge);
      const slope = 1 - Math.min(1, Math.abs(x - doorX) / (h * 1.250));
      const level = index / many;
      return { index, x, rise: level * h * (0.080 + 0.330 * slope), at: flood + level ** 0.850 * 4300 };
    });
    for (const { index, x, rise, at } of pieces) {
      const big = size * (0.800 + ((index * 7) % 5) * 0.110);
      const one = p.prop(`<svg viewBox="0 0 40 40" aria-hidden="true">${ODDS[(index * 5) % ODDS.length]}</svg>`, x, big, big, p.floor - h * 0.020 - rise);
      one.style.transformOrigin = '50% 50%';
      const from = { x: doorX - x, y: -(doorTall * (0.250 + ((index * 0.37) % 1) * 0.500) - rise) };
      track(one, [[at, { x: from.x, y: from.y, o: 0, s: 0.700, r: 0 }], [at + 20, { o: 1 }, OUT], [at + 260, { x: from.x * 0.450, y: from.y - h * 0.060, s: 1, r: 160 }, IN], [at + 560, { x: 0, y: 0, r: ((index * 47) % 90) - 45 }]]);
    }
    p.say('rattle', flood, flood + 900, flood + 1900, flood + 2900);
    p.say('clank', flood + 300, flood + 1500, flood + 2600, flood + 3700);
    p.say('jingle', flood + 700, flood + 2200);
    // And at the very last, whose it all was.
    const last = flood + 4500;
    const ratWide = h * 0.24;
    const owner = p.prop(RAT, doorX, ratWide, ratWide * 0.667, p.floor - h * 0.420);
    track(owner, [[last, { y: h * 0.120, o: 0 }], [last + 20, { o: 1 }, OUT], [last + 260, { y: -h * 0.060, r: -8 }, IN], [last + 460, { y: 0, r: 0 }, SOFT], [last + 900, { r: -6 }, SOFT], [last + 1300, { r: 0 }]]);
    p.say('squeak', last + 60, last + 700);
  }],
  show: { shapes: ['coin', 'star', 'dot'], colors: ['#d8485c', '#f0c048', '#6ab8a0', '#8a7ae0', '#d0d8e4'] },
};
export default day;
