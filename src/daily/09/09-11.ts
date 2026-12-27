/** Day of Remembrance: the lines of the board dim, and two tall lights stay when all else is dark; two beams stand in the night over quiet water, and candles gather at its edge. */
import { SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [dims, stand, fades] = [100, 1500, 4300];
    const night = b.prop('', b.mid.x, b.mid.y, width, height, true);
    night.style.cssText += ';background:linear-gradient(#141c34, #24304c);border-radius:6px;z-index:1';
    track(night, [[dims, { o: 0 }], [dims + 900, { o: 1 }], [fades + 300, { o: 1 }], [5400, { o: 0 }]]);
    // From the edges inward it becomes still. Nothing falls and nothing flies.
    const reach = Math.hypot(width, height) / 2;
    for (const tile of b.tiles) { const at = dims + 200 + (1 - Math.hypot(tile.dx, tile.dy) / reach) * 1300 + b.random() * 200; track(tile.el, [[at, { o: 1 }, SOFT], [at + 1100, { o: 0 }]]); }
    for (const side of [-1, 1] as const) {
      const beam = b.prop('', b.mid.x + side * width * 0.130, b.mid.y, width * 0.120, height * 0.960);
      beam.style.cssText += ';background:linear-gradient(90deg, #dce8ff00, #dce8ff 35%, #ffffff 50%, #dce8ff 65%, #dce8ff00);-webkit-mask-image:linear-gradient(#0000, #000 40%);mask-image:linear-gradient(#0000, #000 40%);z-index:3';
      beam.style.transformOrigin = '50% 100%';
      track(beam, [[stand, { o: 0, sy: 0.300 }, SOFT], [stand + 1500, { o: 0.900, sy: 1 }], [fades, { o: 0.900 }, SOFT], [5400, { o: 0 }]]);
    }
    b.say('hum', stand);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#0c1430, #2c3c64 62%, #3c4c74)');
    for (const one of range(phone ? 16 : 34, (index) => index)) { const star = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3" fill="#dce8ff"/></svg>', w * ((one * 0.755) % 1), h * 0.010, h * 0.010, p.floor - h * (0.420 + ((one * 0.570) % 1) * 0.550)); star.style.opacity = '0.700'; }
    const shore = p.floor - h * 0.340;
    const water = p.prop('', mid, w, h * 0.260, p.floor - h * 0.080);
    water.style.cssText += ';background:linear-gradient(#24345c, #141c38);z-index:2';
    p.prop('<svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 V26 H40 V20 H70 V28 H110 V22 H130 V30 H190 V24 H220 V30 H270 V20 H300 V26 H340 V22 H370 V28 H400 V40 Z" fill="#141c34"/></svg>', mid, w * 1.010, h * 0.080, shore + 1).style.zIndex = '2';
    const apart = Math.min(w * 0.110, h * 0.110);
    for (const side of [-1, 1] as const) {
      const beam = p.prop('', mid + side * apart, h * 0.090, h * 0.720, shore - h * 0.040);
      beam.style.cssText += ';background:linear-gradient(90deg, #c4d8ff00, #c4d8ffb0 35%, #ffffffe0 50%, #c4d8ffb0 65%, #c4d8ff00);-webkit-mask-image:linear-gradient(#0000, #000 55%);mask-image:linear-gradient(#0000, #000 55%);z-index:1';
      track(beam, [[300, { o: 0, sy: 0.200 }, SOFT], [2700, { o: 0.950, sy: 1 }], [6000, { o: 0.850 }, SOFT], [9000, { o: 0.950 }]]);
      // And in the water, once more, less certain.
      const below = p.prop(`<svg viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">${range(9, (one) => `<path d="M${6 + (one % 3) * 3} ${6 + one * 11} H${34 - ((one + 1) % 3) * 3}" stroke="#dce8ff" stroke-width="4" stroke-linecap="round" opacity="${(0.700 - one * 0.060).toFixed(2)}"/>`).join('')}</svg>`, mid + side * apart, h * 0.090, h * 0.210, p.floor - h * 0.110);
      below.style.zIndex = '3';
      track(below, [[900, { o: 0 }, SOFT], [2900, { o: 0.800 }], ...range(5, (one): Key => [3900 + one * 1200, { sx: one % 2 ? 1 : 1.180 }, SOFT])]);
    }
    p.prop('<svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10 C80 2 160 12 240 7 C300 3 360 10 400 6 V40 H0 Z" fill="#0c1428"/></svg>', mid, w * 1.010, h * 0.140).style.zIndex = '4';
    // One comes, and then another. Nobody has to say why.
    const count = phone ? 13 : 27;
    const spots = range(count, (one) => ({ x: w * (0.050 + 0.900 * ((one + 0.500) / count)), deep: (one * 0.618) % 1, order: (one * 0.755) % 1 })).sort((one, two) => one.order - two.order);
    for (const [index, { x, deep }] of spots.entries()) {
      const tall = h * (0.080 + deep * 0.030);
      const candle = p.prop(svg('0 0 40 70', '<circle cx="20" cy="22" r="19" fill="#ffc86c" opacity="0.200"/><circle cx="20" cy="22" r="11" fill="#ffc86c" opacity="0.300"/><path d="M14 38 H26 V68 H14 Z" fill="#fff4dc"/><path class="fire" d="M20 10 C27 20 27 32 20 34 C13 32 13 20 20 10 Z" fill="#ffd87c" style="transform-origin:20px 34px"/>').replace('<svg ', '<svg overflow="visible" '), x, tall * 0.571, tall, p.floor - h * (0.075 - deep * 0.055));
      candle.style.zIndex = deep > 0.500 ? '6' : '5';
      const at = 2600 + (index / count) * 4600;
      track(candle, [[at, { o: 0, y: h * 0.020 }, SOFT], [at + 900, { o: 1, y: 0 }]]);
      candle.querySelector('.fire')!.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(1.120)' }], { delay: -index * 170, duration: 900, iterations: 14, direction: 'alternate', easing: 'ease-in-out' });
    }
    p.say('hum', 600);
    p.say('candle', 2700, 4100, 5700);
  }],
  show: { calm: true, still: true, shapes: ['dot'], colors: ['#dce8ff', '#ffd87c'] },
};
export default day;
