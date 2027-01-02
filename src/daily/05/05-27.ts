/** Sunscreen Day: a tube squeezes a white line along the rows and it is rubbed in till nothing shows; a cat's sun hat grows with the sun, until it shades the whole beach. */
import { IN, OUT, SOFT, held, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    // One line, never lifted: down the board in bends, like a road on a mountain.
    const bends = Math.max(4, Math.min(6, Math.round(b.rows / 2.500)));
    const band = height / bends;
    const inset = width * 0.120;
    const point = (part: number) => {
      const turn = part * bends;
      const row = Math.min(bends - 1, Math.floor(turn));
      const along = turn - row;
      const x = row % 2 ? 1 - along : along;
      return { x: inset + x * (width - inset * 2), y: (row + 0.500 + (along - 0.500) * 0.700) * band };
    };
    const points = range(bends * 12 + 1, (one) => point(one / (bends * 12)));
    const path = `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;
    const thick = band * 0.420;
    const [start, end] = [650, 2450];
    const line = b.prop(`<svg viewBox="0 0 ${width.toFixed(0)} ${height.toFixed(0)}" aria-hidden="true" style="overflow:visible"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="cream" d="${path}" stroke="#7ab0d0" stroke-width="${(thick + 5).toFixed(1)}" pathLength="1" stroke-dasharray="1.010" stroke-dashoffset="1.010"/><path class="cream" d="${path}" stroke="#fff" stroke-width="${thick.toFixed(1)}" pathLength="1" stroke-dasharray="1.010" stroke-dashoffset="1.010"/><path class="cream" d="${path}" stroke="#dcecf8" stroke-width="${(thick * 0.200).toFixed(1)}" pathLength="1" stroke-dasharray="1.010" stroke-dashoffset="1.010" transform="translate(0 ${(thick * 0.200).toFixed(1)})"/></g></svg>`, left + width / 2, top + height / 2, width, height);
    line.style.zIndex = '5';
    for (const one of line.querySelectorAll('.cream')) one.animate([{ strokeDashoffset: 1.010 }, { strokeDashoffset: 0 }], { delay: start, duration: end - start, fill: 'both' });
    const big = Math.min(width * 0.34, 130);
    const tube = b.prop(svg('0 0 60 100', '<path d="M8 4 H52 L46 74 H14 Z" fill="#ffb03c" stroke="#7a4408" stroke-width="2.800" stroke-linejoin="round"/><path d="M6 1 H54 V9 H6 Z" fill="#ff9a1c" stroke="#7a4408" stroke-width="2.400" stroke-linejoin="round"/><circle cx="30" cy="36" r="10" fill="#fff3b0" stroke="#7a4408" stroke-width="2"/><path d="M30 19 V23 M30 49 V53 M13 36 H17 M43 36 H47 M18 24 L21 27 M39 45 L42 48 M18 48 L21 45 M39 27 L42 24" stroke="#fff3b0" stroke-width="3" stroke-linecap="round"/><path d="M20 74 H40 L37 90 H23 Z" fill="#fff8ec" stroke="#7a4408" stroke-width="2.400" stroke-linejoin="round"/>'), 0, 0, big * 0.6, big);
    tube.style.zIndex = '7';
    tube.style.transformOrigin = '50% 92%';
    const tip = (part: number): Key[1] => { const { x, y } = point(part); return { x: left + x, y: top + y - big * 0.420 }; };
    held(b, tube, 2, [0.5, 0.3], 180, [[start - 500, { ...tip(0), y: -big, r: 0 }, OUT], ...range(bends * 6 + 1, (one): Key => [start + (one / (bends * 6)) * (end - start), { ...tip(one / (bends * 6)), r: Math.floor(one / 6) % 2 ? -20 : 20, sx: one % 2 ? 0.880 : 1 }]), [end + 100, {}, IN], [end + 600, { x: left + width / 2 + b.view.width, y: top }]]);
    // Two paws, round and round, and where they have been there is nothing left to be seen.
    const [rubs, done] = [2700, 4900];
    const coats = [catCoat(0), catCoat(0)];
    const arm = Math.min(width * 0.22, 74);
    const long = b.view.height * 1.300;
    const paw = (part: number, side: number) => ({ x: left + width * (0.500 + side * 0.250) + Math.cos(part * 38) * width * 0.190 * side, y: top + height * (part * 0.980) + Math.sin(part * 38) * height * 0.075 });
    for (const side of [-1, 1] as const) {
      const { fur, line: edge } = coats[side < 0 ? 0 : 1]!;
      const hand = b.prop(reach(fur, edge, Math.round((long / arm) * 40)), 0, long / 2, arm, long);
      hand.style.zIndex = '7';
      const keys = range(45, (one): Key => { const spot = paw(one / 44, side); return [rubs + (one / 44) * (done - rubs), { x: spot.x, y: spot.y - arm * 0.300, r: side * 5 }]; });
      track(hand, [[rubs - 450, { x: left + width * (0.500 + side * 0.250), y: b.view.height + 20 }, OUT], ...keys, [done + 60, {}, IN], [done + 520, { y: b.view.height + 40 }]]);
    }
    line.animate([{ clipPath: 'inset(-5% -10% -10% -10%)' }, { clipPath: 'inset(102% -10% -10% -10%)' }], { delay: rubs + 80, duration: done - rubs, fill: 'both' });
    for (const tile of b.tiles) {
      const at = rubs + 80 + ((tile.y - top) / height) * (done - rubs) * 0.980;
      const round = (tile.row + tile.col) % 2 ? 1 : -1;
      track(tile.el, [[at - 240, { x: 0, y: 0, o: 1 }, SOFT], [at - 100, { x: round * b.size * 0.160, y: -b.size * 0.100, r: round * 6 }, SOFT], [at + 40, { x: -round * b.size * 0.160, y: b.size * 0.100, r: -round * 6, o: 0.650 }, SOFT], [at + 240, { x: 0, y: 0, r: 0, o: 0 }]]);
    }
    b.say('bubble', 700, 1300, 1900);
    b.say('squeak', 2900, 3400, 3900, 4400);
    b.voice('purr', 3000);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#6cc4ec, #c8ecf4 62%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const hot = p.sky('linear-gradient(#ffb868, #ffe4a8 62%)');
    track(hot, [[1200, { o: 0 }, SOFT], [6400, { o: 0.850 }]]);
    const phone = w < h * 1.2;
    // It starts as any sun does.
    const big = h * 0.18;
    const sunX = mid + (phone ? w * 0.1 : h * 0.6);
    const sun = p.prop(svg('0 0 100 100', `<g stroke="#ffb03c" stroke-width="6" stroke-linecap="round">${range(12, (one) => `<path d="M50 8 V-2" transform="rotate(${one * 30} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="36" fill="#ffd84c" stroke="#e8941c" stroke-width="3"/><path d="M36 46 q4 -5 8 0 M56 46 q4 -5 8 0" fill="none" stroke="#a85c0c" stroke-width="3" stroke-linecap="round"/><path d="M36 58 q14 14 28 0" fill="none" stroke="#a85c0c" stroke-width="3" stroke-linecap="round"/>`), sunX, big, big, p.floor - h * 0.66);
    const grows = [1500, 2900, 4300, 5700];
    const sizes = [1.450, 2, 2.700, 3.500];
    sun.style.transformOrigin = '50% 50%';
    track(sun, [[300, { s: 1, r: 0 }], ...grows.flatMap((at, index): Key[] => [[at, {}, OUT], [at + 350, { s: sizes[index]! * 1.080, r: index % 2 ? -7 : 7 }, SOFT], [at + 550, { s: sizes[index]! }]]), [9900, { r: 6 }]]);
    p.prop('<svg viewBox="0 0 400 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V50 H0 Z" fill="#3ca0cc"/><path d="M0 34 C40 26 70 44 110 34 C150 26 190 44 230 34 C270 26 310 44 350 34 C370 28 390 32 400 36 V50 H0 Z" fill="#a8e4f0"/></svg>', mid, w, h * 0.16, p.floor - h * 0.3);
    p.prop('', mid, w, h * 0.32).style.background = 'linear-gradient(#f8e0a8, #ecc880)';
    const shade = p.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="30" rx="100" ry="28" fill="#7a6cac" opacity="0.450"/></svg>', mid, h * 0.36, h * 0.1, p.floor - h * 0.020);
    const tall = h * 0.36;
    const foot = p.floor - h * 0.060;
    // Who comes under it, one after another, as there gets to be room.
    const guests = phone ? [[3, -0.300, 0.62, 1], [6, 0.300, 0.66, 2], [1, -0.420, 0.440, 3], [2, 0.420, 0.440, 3]] as const : [[3, -0.300, 0.72, 1], [6, 0.300, 0.76, 1], [1, -0.560, 0.600, 2], [2, 0.560, 0.640, 2], [4, -0.800, 0.540, 3], [5, 0.800, 0.580, 3]] as const;
    const unit = phone ? w : h;
    for (const [index, [paint, spot, size, when]] of guests.entries()) {
      const own = tall * size;
      const x = mid + spot * unit;
      const guest = p.prop(catSitSvg(paint, 'happy'), x, own * 0.78, own, foot + (index % 2) * h * 0.016);
      const at = grows[when]! + 420 + (index % 2) * 160;
      const from = (spot < 0 ? -1 : 1) * (w / 2 - Math.abs(spot) * unit + own);
      track(guest, [[at, { x: from }], ...range(5, (one): Key => [at + (one + 1) * 130, { x: from * (1 - (one + 1) / 5), y: one % 2 ? 0 : -h * 0.030 }]), [at + 651, { y: 0 }], [8000 + index * 90, {}, SOFT], [8300 + index * 90, { r: spot < 0 ? 7 : -7 }]]);
    }
    p.prop(catSitSvg(MOWZER, 'happy'), mid, tall * 0.78, tall, foot);
    // The hat. It is as wide as it has to be.
    const brim = tall * 0.900;
    const hat = p.prop(svg('0 0 200 70', '<path d="M62 40 C60 8 76 0 100 0 C124 0 140 8 138 40 Z" fill="#f4d088" stroke="#8a5c1c" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M61 30 H139 V42 H61 Z" fill="#e0506c" stroke="#8a5c1c" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M2 48 C40 32 160 32 198 48 C186 62 150 58 100 58 C50 58 14 62 2 48 Z" fill="#f8dc9c" stroke="#8a5c1c" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M20 49 C60 40 140 40 180 49 M40 54 C70 48 130 48 160 54" fill="none" stroke="#d0a454" stroke-width="2" vector-effect="non-scaling-stroke"/>').replace('<svg ', '<svg preserveAspectRatio="none" '), mid, brim, brim * 0.35, foot - tall * 0.740);
    hat.style.transformOrigin = '50% 82%';
    hat.style.zIndex = '4';
    const widest = Math.max(2, (Math.min(w * 1.040, h * 2.150)) / brim);
    const wide = [1.300, 1 + (widest - 1) * 0.420, 1 + (widest - 1) * 0.720, widest];
    track(hat, [[300, { sx: 1, sy: 1 }], ...grows.flatMap((at, index): Key[] => [[at + 260, {}, OUT], [at + 560, { sx: wide[index]! * 1.060, sy: 1.100 + index * 0.090 }, SOFT], [at + 760, { sx: wide[index]!, sy: 1 + index * 0.090 }]]), [8100, { r: 0 }, SOFT], [8500, { r: 1.200 }, SOFT], [8900, { r: -1.200 }, SOFT], [9300, { r: 0 }]]);
    const spread = (brim * 1) / (h * 0.36);
    track(shade, [[300, { sx: spread }], ...grows.flatMap((at, index): Key[] => [[at + 260, {}, OUT], [at + 760, { sx: spread * wide[index]! }]])]);
    p.say('theremin', ...grows);
    p.say('pop', ...grows.map((at) => at + 300));
    p.say('splash', 500, 7400);
    p.say('scuttle', grows[1]! + 450, grows[2]! + 450, grows[3]! + 450);
    p.voice('meow1', grows[0]! + 700, 1, 0.350);
    p.voice('purr', 7500, 0.800, 0.600);
  }],
  show: { shapes: ['spark', 'dot', 'star'], colors: ['#ffd84c', '#ffb03c', '#6cc4ec', '#e0506c'] },
};
export default day;
