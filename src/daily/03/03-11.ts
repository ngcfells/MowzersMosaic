/** Plumbing Day: the tiles turn into pipes, twist until they join, and the water carries them off; a drip is fixed here and springs there, until the cat finds the one big wheel. */
import { MOWZER } from '../../ui/pets';
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const STRAIGHT = 'M0 20 H40';
const BEND = 'M0 20 H12 Q20 20 20 28 V40';
const pipe = (d: string) => `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none"><path d="${d}" stroke="#6b3a1c" stroke-width="18"/><path d="${d}" stroke="#cf8246" stroke-width="13"/><path d="${d}" stroke="#f0b98a" stroke-width="3" transform="translate(0 -3)" opacity="0.7"/><path class="wet" d="${d}" stroke="#5cc4f2" stroke-width="8"/></g><path d="M1 8 V32" stroke="#6b3a1c" stroke-width="3"/></svg>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const order = [...b.tiles].sort((one, two) => one.row - two.row || (one.row % 2 ? two.col - one.col : one.col - two.col));
    const wave = { wide: width * 0.9, from: 3950, ms: 1450 };
    const far = b.view.width - left + wave.wide;
    for (const [index, tile] of order.entries()) {
      // One long pipe, down the board from side to side.
      const back = tile.row % 2 === 1;
      const starts = back ? tile.col === b.cols - 1 : tile.col === 0;
      const ends = back ? tile.col === 0 : tile.col === b.cols - 1;
      const bend = (starts && tile.row > 0) || (ends && tile.row < b.rows - 1);
      const right = !bend ? 0 : starts ? (back ? 90 : 180) : back ? 270 : 0;
      const turns = 1 + Math.floor(b.random() * 3);
      const over = cover(tile, 'background:#dfe8ee;border-radius:6%;overflow:hidden', pipe(bend ? BEND : STRAIGHT));
      const keys: Key[] = [[250 + b.random() * 200, { o: 0, r: right - turns * 90 }], [560, { o: 1 }]];
      for (const turn of range(turns, (one) => one)) {
        const at = 800 + turn * 480 + b.random() * 200;
        keys.push([at, {}, OUT], [at + 200, { r: right - (turns - turn - 1) * 90 }]);
      }
      track(over, keys);
      const wet = 2300 + (index / order.length) * 1450;
      track(over.querySelector('.wet')!, [[wet, { o: 0 }], [wet + 60, { o: 1 }]]);
      const hit = wave.from + ((tile.x - left) / far) * wave.ms;
      const bob = b.size * (0.3 + b.random() * 0.5);
      track(tile.el, [[hit, { x: 0, y: 0 }], ...range(4, (step): Key => [hit + ((step + 1) / 4) * (wave.from + wave.ms - hit), { x: ((step + 1) / 4) * (b.view.width + wave.wide * 0.3 - tile.x), y: step % 2 ? -bob : bob, r: (step % 2 ? 1 : -1) * 28 }, SOFT])]);
    }
    const water = b.prop('<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 Q12 2 25 10 T50 10 T75 10 T100 10 T125 10 T150 10 C172 4 190 14 198 34 C190 30 184 36 188 46 C194 62 196 82 190 100 H0 Z" fill="#4aa8e0" opacity="0.8"/><path d="M0 12 Q12 2 25 10 T50 10 T75 10 T100 10 T125 10 T150 10 C172 4 190 14 198 34" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.9"/></svg>', left - wave.wide / 2, b.mid.y, wave.wide, height * 1.12);
    water.style.zIndex = '4';
    track(water, [[wave.from - 200, { x: -left * 0.4, o: 0 }], [wave.from, { x: 0, o: 1 }], [wave.from + wave.ms, { x: far }]]);
    b.say('servo', 820, 1300, 1780);
    b.say('clank', 2200);
    b.say('burner', 2350);
    b.say('splash', 3950, 4500);
  }],
  win: [9800, (p) => {
    p.sky('repeating-linear-gradient(#00000012 0 2px, transparent 2px 38px), repeating-linear-gradient(90deg, #00000010 0 2px, transparent 2px 38px), linear-gradient(#cfe3e0, #a9c9c6)');
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    p.prop('', w / 2, w, h * 0.1).style.background = 'linear-gradient(#7a8a94, #5c6a74)';
    const foot = p.floor - h * 0.05;
    const up = (part: number) => p.floor - h * part;
    const tube = (x: number, y: number, wide: number, tall: number) => {
      const one = p.prop('', x, wide, tall, y);
      one.style.cssText += `;box-sizing:border-box;border:2px solid #6b3a1c;background:linear-gradient(${wide > tall ? 180 : 90}deg, #e8a470, #cf8246 40%, #9c5a2c)`;
    };
    const thick = Math.min(h * 0.04, 22);
    const uprights = [0.13, 0.34, 0.66, 0.87];
    for (const x of uprights) tube(w * x, p.floor, thick, h * 0.86);
    for (const y of [0.4, 0.68]) tube(w / 2, up(y), w + 8, thick);
    for (const x of uprights) for (const y of [0.4, 0.68]) tube(w * x, up(y) + thick * 0.3, thick * 1.6, thick * 1.6);
    const tall = Math.min(h * 0.3, w * 0.27);
    const wheelAt = { x: w * 0.5, y: up(0.44) };
    const size = Math.min(h * 0.27, w * 0.36);
    tube(wheelAt.x, wheelAt.y + size * 0.1, thick * 2.2, thick * 2.2);
    const wheel = p.prop(svg('0 0 100 100', '<g fill="none" stroke="#6b1414" stroke-width="15"><circle cx="50" cy="50" r="40"/><path d="M50 12 V88 M12 50 H88"/></g><g fill="none" stroke="#e0483c" stroke-width="10"><circle cx="50" cy="50" r="40"/><path d="M50 12 V88 M12 50 H88"/></g><circle cx="50" cy="50" r="11" fill="#ffd45c" stroke="#6b1414" stroke-width="3"/>'), wheelAt.x, size, size, wheelAt.y + size / 2);
    wheel.style.transformOrigin = '50% 50%';
    const turn = 6100;
    track(wheel, [[turn, { r: 0 }, IN], [turn + 1300, { r: 540 }, OUT], [turn + 1500, { r: 565 }, SOFT], [turn + 1700, { r: 540 }]]);
    // Each leak starts when the one before it has its plaster.
    const leaks = [[0.13, 0.3], [0.87, 0.24], [0.34, 0.3], [0.66, 0.26]].map(([x, y], index) => ({ x: w * x!, y: up(y!), at: 700 + index * 1080 }));
    const SPRAY = svg('0 0 60 70', '<g fill="none" stroke="#5cb8ee" stroke-width="5" stroke-linecap="round"><path d="M30 6 C40 -6 54 6 58 40"/><path d="M30 6 C20 -6 6 6 2 40"/><path d="M30 6 C34 2 42 16 44 48"/><path d="M30 6 C26 2 18 16 16 48"/></g><g fill="#bfe9ff"><circle cx="54" cy="52" r="3.4"/><circle cx="7" cy="54" r="3.4"/><circle cx="40" cy="62" r="3"/><circle cx="22" cy="60" r="3"/></g>');
    const drips = Math.min(h * 0.16, w * 0.2);
    for (const [index, leak] of leaks.entries()) {
      const fixed = leak.at + 900;
      const last = index === leaks.length - 1;
      const spray = p.prop(SPRAY, leak.x, drips, drips * 1.17, leak.y + drips);
      spray.style.transformOrigin = '50% 8%';
      const gone = last ? turn + 1200 : fixed;
      const beats = Math.floor((gone - leak.at - 200) / 220);
      track(spray, [[leak.at, { s: 0 }, OUT], [leak.at + 160, { s: 1 }], ...range(beats, (beat): Key => [leak.at + 200 + beat * 220, { sx: beat % 2 ? 1.12 : 0.9 }, SOFT]), [gone, {}], [gone + 160, { s: 0 }]]);
      p.say('splash', leak.at);
      if (last) continue;
      const patch = p.prop(svg('0 0 60 26', '<path d="M6 3 H54 Q59 13 54 23 H6 Q1 13 6 3 Z" fill="#f3d0a4" stroke="#8a5c34" stroke-width="2"/><path d="M22 3 H38 V23 H22 Z" fill="#fff3e0"/>'), leak.x, thick * 2.8, thick * 1.2, leak.y + thick * 0.7);
      patch.style.transformOrigin = '50% 50%';
      track(patch, [[fixed - 60, { s: 0, r: -40 }, OUT], [fixed + 120, { s: 1.2, r: 14 }], [fixed + 200, { s: 1 }]]);
      p.say('stamp', fixed);
    }
    // They all go at once when the last one comes, and there are only four paws.
    for (const [index, leak] of leaks.slice(0, 3).entries()) {
      const again = p.prop(SPRAY, leak.x, drips * 1.2, drips * 1.4, leak.y + drips * 1.2);
      again.style.transformOrigin = '50% 8%';
      const at = 5000 + index * 130;
      track(again, [[at, { s: 0 }, OUT], [at + 160, { s: 1 }], ...range(8, (beat): Key => [at + 200 + beat * 200, { sx: beat % 2 ? 1.12 : 0.9 }, SOFT]), [turn + 1200, {}], [turn + 1400, { s: 0 }]]);
      p.say('pop', at);
    }
    const plumber = p.cat(MOWZER, 0, tall, foot, '<path d="M9 12 C7 -4 43 -4 41 12 Z" fill="#3f78c8" stroke="#1c3a6b" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 12 H48 C48 7 42 6 38 7" fill="#2f5ca0" stroke="#1c3a6b" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 34 H35 L38 58 H12 Z" fill="#3f78c8" stroke="#1c3a6b" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 34 V28 M34 34 V28" stroke="#1c3a6b" stroke-width="3"/>', 'calm');
    plumber.style.transformOrigin = '50% 60%';
    const keys: Key[] = [[300, { x: -tall }]];
    let was = -tall;
    for (const [index, leak] of leaks.entries()) {
      const there = leak.at + 720;
      const side = leak.x + (leak.x < w / 2 ? 1 : -1) * tall * (phone ? 0.3 : 0.5);
      keys.push([leak.at + 180, { y: 0, r: 0 }, OUT], [leak.at + 450, { x: (was + side) / 2, y: -h * 0.12, r: side > was ? 9 : -9 }, IN], [there, { x: side, y: 0, r: 0 }, OUT]);
      if (index < 3) keys.push([there + 150, { y: -h * 0.07 }, IN], [there + 270, { y: 0 }]);
      was = side;
    }
    // Then it looks up.
    keys.push([5200, { r: 0 }, SOFT], [5400, { r: -12 }, SOFT], [5650, { r: -12 }, OUT], [turn - 60, { x: wheelAt.x, y: wheelAt.y - foot + tall * 0.62, r: 0 }], [turn, {}, IN], [turn + 1300, { r: 540 }, OUT], [turn + 1500, { r: 565 }, SOFT], [turn + 1700, { r: 540 }, IN], [turn + 2050, { x: w * 0.5, y: 0, r: 720 }, OUT], [turn + 2150, { sy: 0.86 }], [turn + 2280, { sy: 1 }], [8850, { r: 720 }, OUT], [8930, { sy: 0.9 }], [9080, { sy: 1 }]);
    track(plumber, keys);
    const flood = p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 Q25 2 50 12 T100 12 T150 12 T200 12 T250 12 T300 12 T350 12 T400 12 V100 H0 Z" fill="#4aa8e0" opacity="0.72"/><path d="M0 12 Q25 2 50 12 T100 12 T150 12 T200 12 T250 12 T300 12 T350 12 T400 12" fill="none" stroke="#e6f8ff" stroke-width="3"/></svg>', w / 2, w * 1.2, h * 0.24);
    track(flood, [[700, { y: h * 0.25, x: 0 }, SOFT], [2500, { y: h * 0.2, x: w * 0.05 }, SOFT], [4500, { y: h * 0.14, x: -w * 0.05 }, SOFT], [turn + 200, { y: h * 0.02, x: w * 0.05 }], [turn + 1000, {}, SOFT], [turn + 1900, { y: h * 0.26, x: 0 }]]);
    // One drop was left.
    const drop = p.prop(svg('0 0 20 28', '<path d="M10 1 C14 10 19 14 19 19 A9 8.6 0 0 1 1 19 C1 14 6 10 10 1 Z" fill="#5cb8ee" stroke="#1f6fa8" stroke-width="1.6"/>'), wheelAt.x, thick * 0.8, thick * 1.1, wheelAt.y + size * 0.6);
    const nose = foot - tall * 0.95 - (wheelAt.y + size * 0.6);
    track(drop, [[8400, { s: 0 }, SOFT], [8700, { s: 1 }, IN], [8850, { y: Math.max(4, nose) }], [8930, { s: 1.7, o: 0 }]]);
    p.voice('meow3', 5300);
    p.say('servo', turn, turn + 350, turn + 700);
    p.say('clank', turn + 1300);
    p.say('thud', turn + 2050);
    p.say('tok', 8850);
    p.voice('snicker', 9000);
  }],
  show: { shapes: ['bubble', 'star', 'drop'], colors: ['#5cb8ee', '#cf8246', '#ffd45c', '#e0483c'] },
};
export default day;
