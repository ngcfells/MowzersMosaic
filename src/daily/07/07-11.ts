/** Swimming Pool Day: divers with bigger and bigger splashes, till all of the pool is outside; a nervous kitten on the high board, one long look down, and then a perfect dive in slow motion. */
import { IN, OUT, SOFT, backCat, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const drop = '<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1 C13 9 18 12 18 17 C18 22 14 25 10 25 C6 25 2 22 2 17 C2 12 7 9 10 1 Z" fill="#8cdcf8" stroke="#1c6c9c" stroke-width="1.800"/></svg>';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const jumps = [1100, 1900, 2750, 3700];
    // The pool is lower after each of them. Nobody down there has connected the two things.
    const levels = [0, 0.120, 0.320, 0.600, 1.050];
    const sizes = [0.200, 0.270, 0.360, 0.520];
    const places = [0.300, 0.700, 0.420, 0.550];
    for (const tile of b.tiles) {
      const own = b.random();
      const down = (tile.y - top) / height;
      const water = cover(tile, `inset:-1px;background:${down < 0.140 ? '#a4e8fc' : `linear-gradient(#4cb8e8, #3ca4dc)`}`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M${(own * 14).toFixed(0)} 14 q6 -5 12 0 t12 0 M${(16 - own * 14).toFixed(0)} 30 q6 -5 12 0" fill="none" stroke="#c4f0ff" stroke-width="2.600" stroke-linecap="round"/></svg>`);
      const at = 150 + own * 350;
      track(water, [[at, { o: 0 }], [at + 260, { o: 1 }]]);
      const goes = levels.findIndex((level, index) => index > 0 && down < level) - 1;
      const jump = jumps[goes] ?? jumps[3]!;
      const from = left + width * places[goes]!;
      const side = tile.x < from ? -1 : 1;
      const power = 0.500 + goes * 0.220;
      const hit = jump + 60 + Math.abs(tile.x - from) * 0.500;
      const rocks = jumps.slice(0, goes).flatMap((when, index): Key[] => [[when + 40, { y: 0 }, OUT], [when + 170, { y: Math.cos((tile.x - left) / width * 9 + index) * b.size * 0.200 }, SOFT], [when + 360, { y: 0 }]]);
      track(tile.el, [...rocks, [hit, { x: 0, y: 0, r: 0 }, OUT], [hit + 480, { x: side * b.view.width * 0.200 * (0.300 + own), y: -(height * 0.300 + own * height * 0.500) * power, r: side * 140 * own }, IN], [Math.min(5450, hit + 1250), { x: side * b.view.width * (0.450 + own * 0.350), y: b.view.height - tile.y + b.size, r: side * 420 * own }]]);
    }
    const paints = [0, 3, 1, 5];
    for (const [index, at] of jumps.entries()) {
      const size = Math.min(width, height * 1.200) * sizes[index]!;
      const x = left + width * places[index]!;
      const y = top + height * (levels[index]! + 0.050);
      const cat = b.prop(backCat(paints[index]!), x, y, size * 0.750, size);
      cat.style.zIndex = '6';
      track(cat, [[at - 620, { y: -y - size, r: index % 2 ? -200 : 200 }, IN], [at, { y: 0, r: 0 }, OUT], [at + 130, { y: size * 0.500, o: 1 }], [at + 131, { o: 0 }]]);
      const count = 5 + index * 4;
      for (const one of range(count, (each) => each)) {
        const wide = size * (0.120 + ((one * 7) % 4) * 0.040);
        const bit = b.prop(drop, x, y, wide, wide * 1.300);
        bit.style.zIndex = '7';
        const angle = Math.PI * (0.120 + (one / (count - 1)) * 0.760);
        const far = size * (0.900 + index * 0.300) * (0.700 + ((one * 5) % 4) * 0.140);
        track(bit, [[at - 1, { o: 0 }], [at, { o: 1, s: 0.400 }, OUT], [at + 330, { x: Math.cos(angle) * far, y: -Math.sin(angle) * far, s: 1 }, IN], [at + 800, { x: Math.cos(angle) * far * 1.500, y: size * 0.700, o: 1 }], [at + 860, { o: 0 }]]);
      }
      b.say('splash', at, at + 90 * index);
      if (index > 1) b.say('boom', at);
    }
    // On the dry floor of it, afterward: four of them, sitting.
    for (const [index, paint] of paints.entries()) {
      const size = Math.min(width * 0.230, 90);
      const cat = b.prop(catSitSvg(paint, index === 3 ? 'happy' : 'calm', index === 3 ? 'up' : 'flat'), left + width * (0.140 + index * 0.240), bottom - size * 0.550, size * 0.780, size, true);
      cat.style.zIndex = '2';
      track(cat, [[4200 + index * 60, { o: 0 }], [4400 + index * 60, { o: 1 }], [5150, { y: 0 }, IN], [5480, { y: b.view.height * 0.600 }]]);
    }
    b.voice('meow3', 1300, 1.200, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#58b4f0, #c8ecfc 80%)');
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V30 C20 10 46 10 60 28 C80 6 116 8 130 28 C150 14 180 14 196 30 C216 8 250 8 266 28 C286 12 316 14 330 30 C350 12 384 14 400 28 V60 Z" fill="#5cb068"/></svg>', mid, w, h * 0.130, p.floor - h * 0.250);
    const poolTop = p.floor - h * 0.250;
    p.prop('', mid, w, h * 0.060, poolTop + h * 0.020).style.background = 'repeating-linear-gradient(90deg, #fff 0 22px, #d4e4ec 22px 24px)';
    const water = p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V6 C20 0 30 10 50 6 C70 0 80 10 100 6 C120 0 130 10 150 6 C170 0 180 10 200 6 C220 0 230 10 250 6 C270 0 280 10 300 6 C320 0 330 10 350 6 C370 0 380 10 400 6 V100 Z" fill="#38a8e0"/><path d="M20 30 q10 -6 20 0 t20 0 M150 44 q10 -6 20 0 t20 0 M270 28 q10 -6 20 0 t20 0 M80 66 q10 -6 20 0 t20 0 M330 60 q10 -6 20 0 t20 0 M210 78 q10 -6 20 0 t20 0" fill="none" stroke="#a4e4fc" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>', mid, w * 1.160, h * 0.240);
    water.style.zIndex = '6';
    track(water, range(7, (one): Key => [one * 1650, { x: one % 2 ? w * 0.040 : -w * 0.040 }, SOFT]));
    const towerX = phone ? w * 0.140 : mid - h * 0.560;
    const plank = p.floor - h * 0.800;
    const tip = towerX + h * 0.260;
    p.prop(svg('0 0 60 200', `<path d="M10 200 L16 4 M50 200 L44 4" stroke="#1c4c74" stroke-width="7" stroke-linecap="round"/><path d="M10 200 L16 4 M50 200 L44 4" stroke="#f4f8fc" stroke-width="3.600" stroke-linecap="round"/>${range(12, (one) => `<path d="M${(16 - one * 0.450).toFixed(1)} ${16 + one * 15} H${(44 + one * 0.450).toFixed(1)}" stroke="#1c4c74" stroke-width="3.600"/>`).join('')}`), towerX, h * 0.200, h * 0.640, poolTop - h * 0.010 + h * 0.050);
    const board = p.prop(svg('0 0 160 14', '<path d="M2 3 H152 C158 3 158 11 152 11 H2 Z" fill="#f0504c" stroke="#5c1018" stroke-width="2.600"/><path d="M8 5.500 H148" stroke="#ffb0a8" stroke-width="2"/>'), towerX + h * 0.090, h * 0.400, h * 0.035, plank + h * 0.034);
    board.style.zIndex = '4';
    board.style.transformOrigin = '12% 50%';
    const [looks, dives, hits] = [900, 4600, 7300];
    track(board, [[0, { r: 0 }], [dives - 700, { r: 0 }, SOFT], [dives - 350, { r: 5 }, OUT], [dives, { r: -4 }, SOFT], ...range(5, (one): Key => [dives + 160 + one * 130, { r: (one % 2 ? -3 : 3) * (1 - one / 5) }, SOFT]), [dives + 900, { r: 0 }]]);
    // It is four inches high, up there. It feels like considerably more.
    const size = h * (phone ? 0.210 : 0.230);
    const stand = p.prop(catSitSvg(0, 'scared', 'flat'), tip - size * 0.300, size * 0.780, size, plank + h * 0.006);
    stand.style.zIndex = '5';
    const brave = p.prop(catSitSvg(0, 'calm', 'up'), tip - size * 0.300, size * 0.780, size, plank + h * 0.006);
    brave.style.zIndex = '5';
    track(stand, [[0, { x: -h * 0.150, r: 0 }, SOFT], [looks, { x: 0 }, SOFT], ...range(12, (one): Key => [looks + 200 + one * 130, { x: one % 2 ? 2 : -2, r: 7 }]), [looks + 2000, { x: -h * 0.060, r: -6 }, SOFT], [looks + 2700, { x: -h * 0.060, r: 0, o: 1 }], [looks + 2701, { o: 0 }]]);
    track(brave, [[looks + 2700, { o: 0, x: -h * 0.060 }], [looks + 2701, { o: 1 }, SOFT], [looks + 3000, { x: 0, sy: 1 }], [dives - 700, { sy: 1, y: 0 }, SOFT], [dives - 350, { sy: 0.800, y: h * 0.020 }, OUT], [dives, { sy: 1.120, y: -h * 0.010, o: 1 }], [dives + 1, { o: 0 }]]);
    // What it sees: the pool, from there, about as large as a saucer.
    const thought = p.prop(svg('0 0 120 90', '<circle cx="16" cy="80" r="4" fill="#fff" stroke="#24506c" stroke-width="2"/><circle cx="26" cy="68" r="6.500" fill="#fff" stroke="#24506c" stroke-width="2"/><path d="M30 58 C14 52 18 28 36 28 C38 8 66 4 76 16 C96 8 114 26 104 42 C112 58 92 70 80 62 C66 72 40 72 30 58 Z" fill="#fff" stroke="#24506c" stroke-width="2.600"/><circle cx="66" cy="40" r="15" fill="#e0ecf4" stroke="#24506c" stroke-width="2.400"/><circle cx="66" cy="40" r="9" fill="#38a8e0"/><path d="M61 40 q2.500 -2.500 5 0 t5 0" fill="none" stroke="#c4f0ff" stroke-width="1.800" stroke-linecap="round"/>'), tip + h * 0.200, h * 0.300, h * 0.225, plank - h * 0.020);
    thought.style.zIndex = '7';
    thought.style.transformOrigin = '10% 100%';
    track(thought, [[looks + 350, { s: 0 }, OUT], [looks + 600, { s: 1.060 }, SOFT], [looks + 750, { s: 1 }], [looks + 1900, { s: 1 }, IN], [looks + 2100, { s: 0 }]]);
    // The dive. Time takes its hat off.
    const wide = size * 1.150;
    const flat = p.prop(sideSvg(0), tip, wide, wide * 0.600, plank);
    flat.style.zIndex = '5';
    flat.style.transformOrigin = '50% 50%';
    const goal = mid + (phone ? h * 0.120 : h * 0.200);
    const total = goal - tip;
    const deep = poolTop - plank + h * 0.100;
    track(flat, [[dives, { o: 0, x: 0, y: 0, r: -50 }], [dives + 1, { o: 1 }], ...range(17, (one): Key => { const part = one / 16; return [dives + 2 + part * (hits - dives - 2), { x: total * (part * 0.980), y: -h * 0.300 * 4 * part * (1 - part) * (1 - part * 0.300) + deep * part ** 2.400, r: -50 + part * 360 + part ** 3 * 130 }]; }), [hits + 140, { y: deep + h * 0.200 }], [hits + 141, { o: 0 }]]);
    const slow = p.sky('radial-gradient(ellipse at 50% 45%, transparent 40%, #0c285066)');
    slow.style.zIndex = '7';
    track(slow, [[dives - 100, { o: 0 }, SOFT], [dives + 500, { o: 1 }], [hits - 300, { o: 1 }, IN], [hits, { o: 0 }]]);
    // No splash at all. One ring, and a single drop that is ashamed of itself.
    for (const ring of range(3, (one) => one)) { const hoop = p.prop(svg('0 0 100 24', '<ellipse cx="50" cy="12" rx="47" ry="10" fill="none" stroke="#e4f8ff" stroke-width="3"/>'), goal, h * 0.360, h * 0.086, poolTop + h * 0.090); hoop.style.zIndex = '7'; hoop.style.transformOrigin = '50% 50%'; track(hoop, [[hits + 100 + ring * 260, { s: 0, o: 0 }], [hits + 110 + ring * 260, { o: 1 }, OUT], [hits + 1000 + ring * 260, { s: 1.200, o: 0 }]]); }
    const single = p.prop(drop, goal, h * 0.028, h * 0.036, poolTop + h * 0.030);
    single.style.zIndex = '7';
    track(single, [[hits + 90, { o: 0 }], [hits + 100, { o: 1, y: 0 }, OUT], [hits + 420, { y: -h * 0.090 }, IN], [hits + 740, { y: 0 }], [hits + 750, { o: 0 }]]);
    const up = p.prop(catSitSvg(0, 'happy', 'up'), goal, size * 0.860, size * 1.100, poolTop + h * 0.110);
    up.style.zIndex = '5';
    track(up, [[hits + 700, { y: h * 0.230 }, OUT], [hits + 1000, { y: -h * 0.030 }, SOFT], [hits + 1250, { y: 0, r: -4 }, SOFT], [hits + 1750, { y: h * 0.012, r: 4 }, SOFT], [hits + 2250, { y: 0, r: -4 }, SOFT], [hits + 2690, { y: h * 0.010, r: 0 }]]);
    // And along the edge they hold up what there is to hold up.
    for (const [index, x] of (phone ? [0.140, 0.900] : [0.360, 0.760, 0.880]).entries()) {
      const judge = p.prop(catSitSvg([1, 3, 5][index]!, 'happy').replace(/<\/svg>$/, `<path d="M8 38 H42 V60 H8 Z" fill="#fff" stroke="#24303c" stroke-width="2" stroke-linejoin="round"/><path d="M17 43 V55 M25.500 49 a4 6 0 1 0 8 0 a4 6 0 1 0 -8 0" fill="none" stroke="#e0403c" stroke-width="3.400" stroke-linecap="round"/><ellipse cx="9" cy="50" rx="4" ry="4.500" fill="${['#a0a4ac', '#f4f4f4', '#f8f4f0'][index]!}" stroke="#24303c" stroke-width="1.600"/><ellipse cx="41" cy="50" rx="4" ry="4.500" fill="${['#a0a4ac', '#f4f4f4', '#f8f4f0'][index]!}" stroke="#24303c" stroke-width="1.600"/></svg>`), w * x, h * 0.165, h * 0.210, p.floor - h * 0.010);
      judge.style.zIndex = '8';
      track(judge, [[hits + 900 + index * 180, { y: h * 0.300 }, OUT], [hits + 1200 + index * 180, { y: -h * 0.020 }, SOFT], [hits + 1350 + index * 180, { y: 0 }]]);
    }
    p.voice('kitten1', looks + 500, 1, 0.700);
    p.say('gust', dives + 300, dives + 1400);
    p.say('twang', dives);
    p.say('drum-low', dives - 1300, dives - 1000, dives - 700);
    p.say('bubble', hits + 100);
    p.say('fife', hits + 1100);
    p.voice('trill1', hits + 1200);
  }],
  show: { shapes: ['drop', 'fish', 'star'], colors: ['#38a8e0', '#a4e4fc', '#f0504c', '#fff4c8'] },
};
export default day;
