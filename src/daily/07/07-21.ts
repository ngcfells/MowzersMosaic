/** Lamington Day: each square is dunked in dark icing, rolled in snow, and stacked for tea; a cake stand turns like a small fairground, and cats ride past the crumbs. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const [SPONGE, ICING] = ['#f8d878', '#54301c'];
const flakes = (own: number, count: number, size: number) => range(count, (one) => { const [x, y] = [3 + ((one * 0.755 + own) % 1) * 34, 3 + ((one * 0.570 + own * 3) % 1) * 34]; const turn = (one * 47 + own * 90) % 180; return `<path d="M${(x - 2.500).toFixed(1)} ${y.toFixed(1)} h5" transform="rotate(${turn.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" stroke="#fff" stroke-width="${size}" stroke-linecap="round"/>`; }).join('');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const [bakes, dunks, snows, stacks, leaves] = [150, 700, 1900, 2900, 4800];
    // How many rows a heap has that holds them all, and how small they must be for it.
    let rows = 1;
    while ((rows * (rows + 1)) / 2 < b.tiles.length) rows++;
    const small = Math.min(0.900, (width * 1.060) / (rows * b.size), (height * 0.800) / (rows * b.size));
    const cell = b.size * small;
    const foot = bottom - b.size * 0.300;
    const seats: { x: number; y: number; row: number }[] = [];
    for (const row of range(rows, (one) => one)) for (const col of range(rows - row, (one) => one)) seats.push({ x: b.mid.x + (col - (rows - row - 1) / 2) * cell, y: foot - (row + 0.500) * cell, row });
    const sorted = [...b.tiles].sort((one, two) => two.row - one.row || one.col - two.col);
    for (const [index, tile] of sorted.entries()) {
      const own = b.random();
      const cake = cover(tile, `inset:0;border-radius:9%;background:${SPONGE};box-shadow:inset 0 0 0 1.500px #c89838`, '<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><g fill="#e0b450"><circle cx="11" cy="12" r="2"/><circle cx="26" cy="9" r="1.600"/><circle cx="19" cy="22" r="2.200"/><circle cx="31" cy="27" r="1.800"/><circle cx="10" cy="31" r="1.600"/></g></svg>');
      const start = bakes + own * 250;
      track(cake, [[start, { o: 0 }], [start + 200, { o: 1 }]]);
      const dark = cover(tile, `inset:0;border-radius:9%;background:linear-gradient(135deg, #7c4c30, ${ICING} 40%)`);
      dark.style.transformOrigin = '50% 100%';
      const dunk = dunks + ((tile.x - left) / width) * 650 + own * 60;
      track(dark, [[dunk + 60, { sy: 0 }, IN], [dunk + 220, { sy: 1 }]]);
      const snow = cover(tile, 'inset:0', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%">${flakes(own, 15, 2.600)}</svg>`);
      const roll = snows + (1 - (tile.x - left) / width) * 550 + own * 60;
      track(snow, [[roll + 60, { o: 0 }], [roll + 240, { o: 1 }]]);
      const seat = seats[index]!;
      const at = stacks + (index / sorted.length) * 1300;
      const to = { x: seat.x - tile.x, y: seat.y - tile.y, s: small };
      const off = b.view.width * 0.500 + width;
      // In; out, dripping; over and over in the white; and on to the plate, where it is not safe.
      track(tile.el, [[dunk, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [dunk + 150, { y: b.size * 0.300 }, SOFT], [dunk + 330, { y: 0 }], [roll, { r: 0 }, SOFT], [roll + 330, { r: 360 }], [at, { r: 360, x: 0, y: 0 }, SOFT], [at + 210, { x: to.x * 0.600, y: Math.min(0, to.y) - b.size * 1.200, s: small }, IN], [at + 400, { ...to }, OUT], [at + 460, { sy: 0.900 }], [at + 540, { sy: 1 }], [leaves, { x: to.x }, IN], [5500, { x: to.x + off }]]);
    }
    const plate = b.prop('<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 3 H198 C190 14 168 18 150 18 H50 C32 18 10 14 2 3 Z" fill="#8cc8dc" stroke="#24505c" stroke-width="2.600" stroke-linejoin="round"/></svg>', b.mid.x, foot + b.size * 0.220, Math.min(b.view.width * 0.980, rows * cell * 1.200), Math.max(12, b.size * 0.440));
    plate.style.zIndex = '6';
    track(plate, [[snows + 300, { x: -b.view.width }, OUT], [stacks - 50, { x: 0 }], [leaves, { x: 0 }, IN], [5500, { x: b.view.width * 0.500 + width }]]);
    b.say('splash', dunks + 100, dunks + 450);
    b.say('swish', snows + 50, snows + 350, leaves + 200);
    b.say('tok', ...range(7, (one) => stacks + 400 + one * 190));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#bce4dc, #f0f4dc)');
    const cloth = p.prop('', mid, w, h * 0.170);
    cloth.style.background = 'repeating-linear-gradient(90deg, #e8606c38 0 26px, transparent 26px 52px), repeating-linear-gradient(#e8606c38 0 26px, transparent 26px 52px), #fffaf0';
    // Bunting, and a gum tree through the window. It is a fairground if one is small enough.
    for (const one of range(phone ? 7 : 16, (index) => index)) { const flag = p.prop(svg('0 0 40 44', `<path d="M2 2 H38 L20 42 Z" fill="${['#e8606c', '#ffd84c', '#4cb0a0', '#fff'][one % 4]!}" stroke="#4c5c5c" stroke-width="2.400" stroke-linejoin="round"/>`), (one + 0.500) * (w / (phone ? 7 : 16)), h * 0.090, h * 0.099, p.floor - h * (0.800 - Math.abs(((one * 0.250) % 2) - 1) * 0.030)); flag.style.transformOrigin = '50% 0'; track(flag, range(7, (each): Key => [each * 1600 + one * 60, { r: (each + one) % 2 ? 8 : -8 }, SOFT])); }
    const wide = Math.min(w * 0.960, h * 1.150);
    const tiers = [{ y: 0.110, wide: 1, high: 0 }, { y: 0.350, wide: 0.720, high: 1 }, { y: 0.575, wide: 0.420, high: 2 }];
    // The post in three pieces, so that whoever rides in front of it is in front of it.
    for (const [index, { y, high }] of tiers.entries()) {
      const post = p.prop('', mid, h * 0.034, h * ((tiers[index + 1]?.y ?? 0.735) - y), p.floor - h * y);
      post.style.cssText += `;background:linear-gradient(90deg, #e8c45c, #fff0b8, #c8962c);z-index:${high * 20 + 10};border-radius:6px`;
    }
    const knob = p.prop(svg('0 0 40 50', '<path d="M20 48 V36 M20 36 C2 34 2 8 20 4 C38 8 38 34 20 36 Z" fill="none" stroke="#7c5404" stroke-width="10" stroke-linejoin="round"/><path d="M20 48 V36 M20 36 C2 34 2 8 20 4 C38 8 38 34 20 36 Z" fill="none" stroke="#f0cc64" stroke-width="5.500" stroke-linejoin="round"/>'), mid, h * 0.072, h * 0.090, p.floor - h * 0.730);
    knob.style.zIndex = '70';
    const [starts, rounds] = [600, 9400];
    const cake = (own: number) => svg('0 0 60 54', `<path d="M4 16 L30 6 L56 16 V42 L30 52 L4 42 Z" fill="${ICING}" stroke="#24100a" stroke-width="2.600" stroke-linejoin="round"/><path d="M4 16 L30 26 L56 16 M30 26 V52" fill="none" stroke="#7c4c30" stroke-width="2.400" stroke-linejoin="round"/><g transform="translate(8 10)">${flakes(own, 22, 2.200)}</g>`);
    const cup = '<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M44 12 C60 10 58 30 42 28" fill="none" stroke="#24505c" stroke-width="6"/><path d="M44 12 C60 10 58 30 42 28" fill="none" stroke="#fff" stroke-width="3"/><path d="M6 6 H46 C46 26 40 38 26 38 C12 38 6 26 6 6 Z" fill="#fff" stroke="#24505c" stroke-width="2.600" stroke-linejoin="round"/><ellipse cx="26" cy="7" rx="20" ry="4.500" fill="#b86c34" stroke="#24505c" stroke-width="2.400"/><path d="M12 20 q7 6 14 0 t14 0" fill="none" stroke="#e8606c" stroke-width="3"/></svg>';
    for (const { y, wide: part, high } of tiers) {
      const across = wide * part;
      const deep = across * 0.150;
      const base = p.floor - h * y;
      const plate = p.prop('<svg viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="200" cy="38" rx="197" ry="29" fill="#5ca4b4" stroke="#24505c" stroke-width="4"/><ellipse cx="200" cy="30" rx="197" ry="28" fill="#e4f6f8" stroke="#24505c" stroke-width="4"/><ellipse cx="200" cy="30" rx="172" ry="22" fill="none" stroke="#5ca4b4" stroke-width="3" stroke-dasharray="10 9"/></svg>', mid, across, deep * 1.200, base + deep * 0.660);
      plate.style.zIndex = String(high * 20 + 2);
      // Cake, cat, cake, cup: round they go, the front ones in front.
      const riders = high === 2 ? ['cat', 'cake', 'cake'] : high === 1 ? ['cat', 'cake', 'cup', 'cat', 'cake'] : phone ? ['cat', 'cake', 'cat', 'cup', 'cake', 'cake'] : ['cat', 'cake', 'cake', 'cat', 'cup', 'cake', 'cat', 'cake'];
      const way = high === 1 ? -1 : 1;
      for (const [index, kind] of riders.entries()) {
        const tall = kind === 'cat' ? h * 0.185 : h * 0.090;
        const art = kind === 'cat' ? catSitSvg([0, 5, 3, 1, 2, 4][(high * 3 + index) % 6]!, 'happy') : kind === 'cup' ? cup : cake(index * 0.170 + high * 0.300);
        const thing = p.prop(art, mid, kind === 'cat' ? tall * 0.780 : tall * (kind === 'cup' ? 1.360 : 1.110), tall, base + deep * 0.060);
        const steps = 48;
        const turns = high === 1 ? 1.500 : 1.250;
        const angle = (one: number) => { const time = one / steps; const eased = time < 0.150 ? (time * time) / 0.300 : time - 0.075; return (index / riders.length) * Math.PI * 2 + way * eased * turns * Math.PI * 2; };
        const spots = range(steps + 1, (one) => { const now = angle(one); return { at: starts + (one / steps) * (rounds - starts), x: Math.cos(now) * across * 0.400, y: Math.sin(now) * deep * 0.300, front: Math.sin(now) }; });
        track(thing, spots.map(({ at, x, y: low, front }, one): Key => [at, { x, y: low - (kind === 'cat' ? Math.abs(Math.sin(one * 0.780)) * h * 0.012 : 0), s: 0.920 + front * 0.080, r: kind === 'cat' ? Math.sin(one * 0.780) * 4 : 0 }]));
        thing.style.zIndex = String(high * 20 + 10 + Math.round(spots[0]!.front * 7));
        thing.animate(spots.map(({ front }) => ({ zIndex: high * 20 + 10 + Math.round(front * 7) })), { delay: starts, duration: rounds - starts, fill: 'both' });
      }
      track(plate, [[starts, { r: 0 }]]);
    }
    // Crumbs of coconut, all the way down.
    for (const one of range(phone ? 14 : 26, (index) => index)) { const at = 900 + ((one * 0.755) % 1) * 7000; const bit = p.prop('', mid + (((one * 0.570) % 1) - 0.500) * wide, h * 0.020, h * 0.006, p.floor - h * 0.040); bit.style.cssText += ';background:#fff;border-radius:9px;z-index:75;box-shadow:0 0 0 1px #c8d8d0'; track(bit, [[at - 1, { y: -h * 0.700, o: 0 }], [at, { o: 1 }], [at + 1900, { y: 0, r: 500, x: (one % 2 ? 1 : -1) * h * 0.050 }]]); }
    p.say('spin', starts);
    p.say('fiddle', 1200, 3200, 5200, 7200);
    p.say('fife', 2200, 6200);
    p.voice('trill1', 2600);
    p.voice('meow4', 5600);
    p.voice('purr', 7600);
  }],
  show: { shapes: ['dot', 'petal', 'heart'], colors: [ICING, '#ffffff', '#e8606c', '#4cb0a0'] },
};
export default day;
