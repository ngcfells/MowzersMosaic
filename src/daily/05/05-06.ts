/** Nurses Day: each tile has its temperature taken, a plaster put on, and is wheeled off to rest; a lamp goes along a dark ward, and in every bed it passes a face eases. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, width } = b.box;
    // Wards of a few beds: too many patients for one round.
    for (const tile of b.tiles) {
      const order = tile.row * 0.6 + tile.col * 0.4;
      const most = b.rows * 0.6 + b.cols * 0.4;
      const at = 450 + (order / most) * 1300;
      const hot = (tile.row * 5 + tile.col * 3) % 4;
      const glass = cover(tile, 'inset:-14% auto 20% 34%;width:32%;z-index:7', `<svg viewBox="0 0 12 40" aria-hidden="true" style="width:100%;height:100%"><path d="M3 4 A3 3 0 0 1 9 4 V28 A5.500 5.500 0 1 1 3 28 Z" fill="#fff" stroke="#46586a" stroke-width="1.800"/><circle cx="6" cy="33" r="3.200" fill="#e0304c"/></svg>`);
      const red = document.createElement('div');
      red.style.cssText = 'position:absolute;left:39%;width:22%;bottom:22%;height:56%;background:#e0304c;border-radius:2px;transform-origin:50% 100%';
      glass.append(red);
      track(glass, [[at, { y: -b.size * 0.7, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 200, { y: 0 }], [at + 640, {}, IN], [at + 800, { y: -b.size * 0.8 }], [at + 810, { o: 0 }]]);
      track(red, [[at + 200, { sy: 0.100 }, OUT], [at + 560, { sy: 0.4 + hot * 0.18 }]]);
      const plaster = cover(tile, 'inset:26% -4%;z-index:6', '<svg viewBox="0 0 60 26" aria-hidden="true" style="width:100%;height:100%"><rect x="1.500" y="1.500" width="57" height="23" rx="11.500" fill="#f0c090" stroke="#a87444" stroke-width="2"/><rect x="20" y="3" width="20" height="20" rx="3" fill="#fbe4c8"/><path d="M8 9 h0.100 M13 9 h0.100 M8 17 h0.100 M13 17 h0.100 M47 9 h0.100 M52 9 h0.100 M47 17 h0.100 M52 17 h0.100" stroke="#a87444" stroke-width="2.200" stroke-linecap="round"/></svg>');
      const slant = (tile.col + tile.row) % 2 ? 24 : -24;
      track(plaster, [[at + 780, { s: 1.900, r: slant * 2, o: 0 }], [at + 790, { o: 1 }, IN], [at + 960, { s: 0.930, r: slant }], [at + 1050, { s: 1 }]]);
      // Row by row, each on its bed, to one side and to the other.
      const side = tile.row % 2 ? -1 : 1;
      const go = 3150 + (tile.row / b.rows) * 900;
      const lag = (side > 0 ? 1 - (tile.x - left) / width : (tile.x - left) / width) * 160;
      track(tile.el, [[at + 940, { sy: 1 }], [at + 970, { sy: 0.880 }, OUT], [at + 1120, { sy: 1 }], [go + lag, {}, IN], [go + lag + 1050, { x: side * (b.view.width + width * 0.2) }]]);
    }
    for (const row of range(b.rows, (one) => one)) {
      const side = row % 2 ? -1 : 1;
      const y = b.box.top + (row + 0.940) * b.size;
      const bed = b.prop(`<svg viewBox="0 0 ${b.cols * 20} 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3 H${b.cols * 20}" stroke="#8a98a8" stroke-width="3"/>${range(Math.ceil(b.cols / 2), (one) => `<ellipse cx="${10 + one * 40}" cy="8" rx="3" ry="3.600" fill="#2c3440"/>`).join('')}</svg>`, b.mid.x, y, width, b.size * 0.34);
      const go = 3150 + (row / b.rows) * 900;
      track(bed, [[go - 500, { o: 0 }], [go - 250, { o: 1 }], [go + 80, {}, IN], [go + 1130, { x: side * (b.view.width + width * 0.2) }]]);
    }
    b.say('squeak', 700, 1300, 1900);
    b.say('stamp', 1300, 1700, 2100, 2500);
    b.say('rattle', 3250, 3900);
    b.say('swish', 3700, 4300);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#1c2440, #2c3454)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const beds = phone ? 3 : 5;
    const lane = w / beds;
    const back = p.floor - h * 0.2;
    p.prop('', mid, w, h * 0.22).style.background = 'repeating-linear-gradient(90deg, #00000030 0 2px, transparent 2px 60px), linear-gradient(#3c4058, #2a2e44)';
    // High windows, a bit of moon in one.
    for (const index of range(beds, (one) => one)) p.prop(svg('0 0 60 90', `<path d="M4 88 V30 C4 -4 56 -4 56 30 V88 Z" fill="#34467c" stroke="#5c6484" stroke-width="3"/>${index === 1 ? '<path d="M36 22 A12 12 0 1 0 42 42 A10 10 0 0 1 36 22 Z" fill="#fff3cc"/>' : '<circle cx="22" cy="34" r="1.400" fill="#fff"/><circle cx="40" cy="52" r="1.200" fill="#fff"/>'}<path d="M30 6 V88 M4 50 H56" stroke="#5c6484" stroke-width="2.400"/>`), lane * (index + 0.5), h * 0.17, h * 0.255, back - h * 0.38);
    const bed = Math.min(lane * 0.86, h * 0.5);
    const [start, end] = [900, 7900];
    const from = -h * 0.3;
    const to = w + h * 0.1;
    const passes = (x: number) => start + ((x - from) / (to - from)) * (end - start);
    const paints = [1, 0, 3, 5, 6];
    for (const index of range(beds, (one) => one)) {
      const x = lane * (index + 0.5);
      const coat = catCoat(paints[index]!);
      const FRAME = '<path d="M6 96 V6 M94 96 V46" stroke="#8a94a8" stroke-width="5" stroke-linecap="round"/><path d="M6 14 C2 14 2 40 6 40" fill="none" stroke="#8a94a8" stroke-width="3"/><path d="M6 66 H94 V82 H6 Z" fill="#e4e8f0" stroke="#4a5470" stroke-width="2"/><path d="M10 48 C10 40 40 40 42 50 L42 66 H10 Z" fill="#fff" stroke="#8a94a8" stroke-width="2"/>';
      p.prop(svg('0 0 100 100', FRAME), x, bed, bed, back + h * 0.05);
      const pale = '#4a6a9c';
      const face = (mood: 'scared' | 'asleep') => {
        const inside = mood === 'scared'
          ? `${catFace(28, 46, 13, coat, 'scared')}<path d="M36 33 C40 38 40 42 37 43 C34 42 34 38 36 33 Z" fill="#8ad0f0" stroke="#2c6a8c" stroke-width="1"/>`
          : catFace(28, 48, 13, coat, 'happy');
        return svg('0 0 100 100', `${inside}<path d="M20 60 C40 52 80 56 92 62 V84 H20 Z" fill="${pale}" stroke="#1c2c4c" stroke-width="2.200" stroke-linejoin="round"/><path d="M20 66 C44 58 76 62 92 68" fill="none" stroke="#dfe8f8" stroke-width="3"/><path d="M36 74 h10 M60 76 h10" stroke="#7a9ac8" stroke-width="3" stroke-linecap="round"/>`);
      };
      const at = passes(x);
      const awake = p.prop(face('scared'), x, bed, bed, back + h * 0.05);
      const calm = p.prop(face('asleep'), x, bed, bed, back + h * 0.05);
      track(awake, [...range(Math.max(2, Math.floor((at - 300) / 260)), (one): Key => [200 + one * 260, { x: one % 2 ? 1.200 : -1.200 }]), [at - 80, { x: 0, o: 1 }], [at + 420, { o: 0 }]]);
      track(calm, [[at - 80, { o: 0 }], [at + 320, { o: 1 }], ...range(Math.max(1, Math.floor((9800 - at - 500) / 900)), (one): Key => [at + 500 + one * 900, { sy: one % 2 ? 1 : 1.030 }, SOFT])]);
      // It stays a little lighter where she has been.
      const glow = p.prop('', x, bed * 1.200, bed * 1.100, back + h * 0.12);
      glow.style.background = 'radial-gradient(closest-side, #ffdc8c55, transparent)';
      track(glow, [[at - 400, { o: 0 }, SOFT], [at + 300, { o: 1 }]]);
      p.say('candle', at - 100);
      if (index % 2) p.voice('purr', at + 500, 1, 0.350);
    }
    // The night nurse, a cap and a cape, and the lamp in front of her.
    const size = Math.min(h * 0.34, w * 0.4);
    const foot = p.floor - h * 0.02;
    const light = p.prop('', 0, h * 1.050, h * 1.050, foot + h * 0.3);
    light.style.background = 'radial-gradient(closest-side, #ffe2a066, #ffd07a2a 50%, transparent)';
    const nurse = p.prop(sideSvg(4).replace(/<\/svg>$/, '<path d="M20 26 C30 16 56 18 66 24 L62 44 C48 48 28 46 18 42 Z" fill="#3a4c84" stroke="#141c3c" stroke-width="2" stroke-linejoin="round"/><path d="M22 41 C34 45 50 46 62 42" fill="none" stroke="#c8303c" stroke-width="2.600"/><path d="M66 6 C70 -2 86 -2 90 6 L88 11 H68 Z" fill="#fff" stroke="#6a7490" stroke-width="1.700" stroke-linejoin="round"/><path d="M79 1 V8 M75.500 4.500 H82.500" stroke="#e0304c" stroke-width="2.200"/></svg>'), 0, size, size * 0.6, foot);
    const lamp = p.prop(svg('0 0 40 60', '<path d="M20 0 C10 0 8 10 12 14 H28 C32 10 30 0 20 0" fill="none" stroke="#c89a3c" stroke-width="2.800"/><path d="M10 14 H30 L34 44 H6 Z" fill="#ffe9a8" stroke="#8a6420" stroke-width="2.400" stroke-linejoin="round"/><path d="M20 22 C26 30 26 36 20 39 C14 36 14 30 20 22 Z" fill="#ff9a3c"/><path d="M4 44 H36 V50 H4 Z" fill="#c89a3c" stroke="#8a6420" stroke-width="2"/>'), 0, size * 0.2, size * 0.3, foot - size * 0.010);
    lamp.style.transformOrigin = '50% 0';
    const steps = phone ? 26 : 36;
    const walk = (dx: number, hop: number, swing = 0): Key[] => [[start, { x: from + dx, y: 0 }], ...range(steps, (one): Key => [start + ((one + 1) / steps) * (end - start), { x: from + dx + ((to - from) * (one + 1)) / steps, y: one % 2 ? 0 : -hop, r: swing * (one % 2 ? 1 : -1) }])];
    // It is the lamp that passes the beds: she comes a little behind.
    track(light, walk(0, 0));
    track(lamp, walk(-size * 0.200, h * 0.006, 7));
    track(nurse, walk(-size * 0.480, h * 0.006));
    p.say('snow', ...range(9, (one) => 1100 + one * 760));
    p.say('squeak', 1500);
  }],
  show: { shapes: ['heart', 'star', 'dot'], colors: ['#ffe2a0', '#ffffff', '#e0304c', '#8ab4e8'] },
};
export default day;
