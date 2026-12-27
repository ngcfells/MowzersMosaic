/** Roller Coaster Day: the tiles are hauled up a slope, click by click, hang, and go down screaming; a track is laid just in front of the car by a cat that is running out of track. */
import { IN, OUT, SOFT, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const [lays, hauls, hangs, dives] = [100, 700, 3000, 3700];
    // Up over the board from the lower left to the top, and on the other side straight down.
    const at = (t: number): { x: number; y: number; r: number } => {
      if (t < 0) return { x: left - width * 0.100 + t * width, y: bottom + height * 0.020 - t * height * 0.900, r: -42 };
      if (t < 1) return { x: left - width * 0.100 + t * width * 0.720, y: bottom + height * 0.020 - t * height * 0.920, r: (-Math.atan2(height * 0.920, width * 0.720) * 180) / Math.PI };
      const s = Math.min(1.600, t - 1);
      return { x: left + width * 0.620 + s * width * 0.300, y: b.box.top + height * 0.100 + (s < 0.250 ? -height * 0.050 * Math.sin((s / 0.250) * Math.PI) : ((s - 0.250) / 0.750) ** 1.600 * height * 1.050), r: s < 0.250 ? -50 + s * 480 : 74 };
    };
    const points = range(60, (one) => at((one / 59) * 2.200));
    const [vw, vh] = [b.view.width, b.view.height];
    const d = `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;
    const rail = b.prop(`<svg viewBox="0 0 ${vw} ${vh}" aria-hidden="true" overflow="visible">${range(9, (one) => { const { x, y } = at(0.100 + one * 0.150); return `<path d="M${x.toFixed(1)} ${(y + 6).toFixed(1)} V${vh}" stroke="#c4a884" stroke-width="5"/>`; }).join('')}<path class="rail" d="${d}" fill="none" stroke="#7c1c2c" stroke-width="11" stroke-linejoin="round" pathLength="100" stroke-dasharray="0 101"/><path class="rail" d="${d}" fill="none" stroke="#f0506c" stroke-width="6" stroke-linejoin="round" pathLength="100" stroke-dasharray="0 101"/></svg>`, vw / 2, vh / 2, vw, vh, true);
    rail.style.zIndex = '1';
    rail.querySelectorAll('.rail').forEach((line) => line.animate([{ strokeDasharray: '0 101' }, { strokeDasharray: '100 101' }], { delay: lays, duration: 900, easing: 'ease-in-out', fill: 'both' }));
    track(rail, [[lays, { o: 0 }], [lays + 100, { o: 1 }], [5150, { o: 1 }], [5500, { o: 0 }]]);
    // Many cars, and every one of them is full. A car is a row of the board.
    const cars = Math.min(b.rows, 9);
    const carOf = (row: number) => Math.min(cars - 1, Math.floor((row / b.rows) * cars));
    const gap = 0.085;
    const clicks = 11;
    for (const tile of b.tiles) {
      const own = b.random();
      const car = carOf(tile.row);
      const place = car;
      // Where in the car: a few across, and more on top of each other than is allowed.
      const [sx, sy] = [((tile.col + 0.500) / b.cols - 0.500) * width * 0.070 * 1.600, -b.size * (0.450 + (tile.col % 3) * 0.300)];
      const pose = (t: number): { x: number; y: number; r: number } => { const spot = at(t); const a = (spot.r * Math.PI) / 180; return { x: spot.x + sx * Math.cos(a) - sy * Math.sin(a) - tile.x, y: spot.y + sx * Math.sin(a) + sy * Math.cos(a) - tile.y, r: spot.r }; };
      const top = 1.120 - place * gap;
      const boards = hauls + place * 60 + own * 60;
      const begin = -0.050 - place * gap * 0.400;
      const dive = dives + place * 45;
      track(tile.el, [
        [hauls - 300 + own * 200, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [boards + 150, { ...pose(begin), s: 0.360 }],
        ...range(clicks, (one): Key[] => { const from = hauls + 760 + one * ((hangs - hauls - 760) / clicks); return [[from, {}, OUT], [from + 110, pose(begin + ((one + 1) / clicks) * (top - begin))]]; }).flat(),
        [dive, {}, IN],
        ...range(8, (one): Key => [dive + 160 + one * 110, pose(top + ((one + 1) / 8) ** 1.700 * (2.550 - top))]),
        [dive + 960, { o: 0 }],
      ]);
    }
    b.say('tok', ...range(clicks, (one) => hauls + 760 + one * ((hangs - hauls - 760) / clicks)));
    b.voice('meow5', dives + 60, 1.200, 0.700);
    b.voice('kitten2', dives + 220, 1.300, 0.600);
    b.say('whoosh', dives + 300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#58bcec, #fff0c4)');
    const L = '#3c1c2c';
    // The country goes by; the car and the cat stay about where they are.
    const far = p.prop(`<svg viewBox="0 0 800 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V60 C40 20 90 20 130 58 C170 90 230 20 270 50 C310 80 350 30 400 60 C440 20 490 20 530 58 C570 90 630 20 670 50 C710 80 750 30 800 60 V100 Z" fill="#9cd484"/></svg>`, mid + w, w * 3, h * 0.320);
    track(far, [[0, { x: 0 }], [10000, { x: -w * 1.400 }]]);
    const near = p.prop(`<svg viewBox="0 0 800 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V20 C100 0 200 30 300 14 C400 0 500 26 600 12 C700 4 760 20 800 16 V60 Z" fill="#6cb85c"/>${range(16, (one) => `<path d="M${20 + one * 50} 34 l4 -10 l4 10 Z" fill="#3c8444"/>`).join('')}</svg>`, mid + w * 1.500, w * 4, h * 0.150);
    near.style.zIndex = '1';
    track(near, [[0, { x: 0 }], [10000, { x: -w * 2.900 }]]);
    // The line of it: up, down, up; and it is made as it goes.
    const [runs, short, jumps] = [400, 6700, 7600];
    const speed = h * 0.00062;
    const wave = (d: number) => Math.sin(d / (h * 0.200)) * h * 0.075 + Math.sin(d / (h * 0.090)) * h * 0.012;
    const carX = mid - (phone ? w * 0.240 : h * 0.420);
    const layX = mid + (phone ? w * 0.290 : h * 0.330);
    const base = p.floor - h * 0.330;
    const dist = (time: number) => Math.max(0, Math.min(time, short) - runs) * speed;
    const total = dist(short) + layX;
    const count = 220;
    const line = range(count, (one) => { const x = (one / (count - 1)) * total; return { x, y: wave(x) }; });
    const deep = h * 0.480;
    const middle = h * 0.120;
    const path = `M${line.map(({ x, y }) => `${x.toFixed(1)} ${(middle + y).toFixed(1)}`).join(' L')}`;
    const ground = p.prop(`<svg viewBox="0 0 ${total.toFixed(1)} ${deep.toFixed(1)}" aria-hidden="true" overflow="visible"><defs><clipPath id="d0816-laid"><path class="laid" d="M-10 -200 H${total.toFixed(1)} V900 H-10 Z"/></clipPath></defs><g clip-path="url(#d0816-laid)">${range(Math.ceil(total / (h * 0.110)), (one) => { const x = one * h * 0.110 + h * 0.020; return `<path d="M${x.toFixed(1)} ${(middle + wave(x)).toFixed(1)} V${deep.toFixed(1)}" stroke="#fff" stroke-width="${(h * 0.012).toFixed(1)}"/>${one % 2 ? `<path d="M${x.toFixed(1)} ${(deep * 0.550).toFixed(1)} L${(x + h * 0.110).toFixed(1)} ${(deep * 0.880).toFixed(1)}" stroke="#fff" stroke-width="${(h * 0.007).toFixed(1)}"/>` : ''}`; }).join('')}<path d="${path}" fill="none" stroke="${L}" stroke-width="${(h * 0.030).toFixed(1)}" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#f0506c" stroke-width="${(h * 0.018).toFixed(1)}" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#fff" stroke-width="${(h * 0.018).toFixed(1)}" stroke-dasharray="${(h * 0.008).toFixed(1)} ${(h * 0.040).toFixed(1)}"/></g></svg>`, total / 2, total, deep, base - middle + deep);
    ground.style.zIndex = '2';
    track(ground, [[0, { x: 0 }], [runs, { x: 0 }], [short, { x: -dist(short) }], [short + 1, { x: -dist(short) }]]);
    ground.querySelector('.laid')!.animate([{ transform: `translateX(${(layX - total).toFixed(1)}px)`, offset: 0 }, { transform: `translateX(${(layX - total).toFixed(1)}px)`, offset: runs / 10000 }, { transform: `translateX(0px)`, offset: short / 10000 }, { transform: 'translateX(0px)', offset: 1 }], { duration: 10000, fill: 'both' });
    // Four of them, who believe that somebody thought of all this beforehand.
    const wide = h * 0.360;
    const tall = wide * 0.560;
    const seats = [2, 5, 0];
    const heads = seats.map((paint, one) => `<g transform="translate(${8 + one * 33} ${one === 2 ? 2 : 0}) scale(1.050)">${headSvg(paint, 'happy').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`).join('');
    const arms = seats.map((paint, one) => { const { fur, line: edge, muzzle } = catCoat(paint); return [-1, 1].map((side) => { const x = 24 + one * 33 + side * 11; return `<path d="M${x} 34 Q${x + side * 4} 20 ${x + side * 2} 6" fill="none" stroke="${edge}" stroke-width="7" stroke-linecap="round"/><path d="M${x} 34 Q${x + side * 4} 20 ${x + side * 2} 6" fill="none" stroke="${fur}" stroke-width="4" stroke-linecap="round"/><circle cx="${x + side * 2}" cy="4" r="5" fill="${muzzle ?? fur}" stroke="${edge}" stroke-width="1.700"/><path d="M${x + side * 2 - 1.500} 0 v3 M${x + side * 2 + 1.500} 0 v3" stroke="${edge}" stroke-width="1.200" stroke-linecap="round"/>`; }).join(''); }).join('');
    const car = p.prop(svg('0 0 120 67', `<g class="arms">${arms}</g>${heads}<path d="M2 28 H104 C116 30 120 44 116 56 H8 C2 50 0 38 2 28 Z" fill="#ffc83c" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M6 40 H117" stroke="#e8443c" stroke-width="5"/><circle cx="26" cy="58" r="7" fill="#54586c" stroke="${L}" stroke-width="2.600"/><circle cx="92" cy="58" r="7" fill="#54586c" stroke="${L}" stroke-width="2.600"/>`).replace('<svg ', '<svg overflow="visible" '), carX, wide, tall, base);
    car.style.zIndex = '4';
    const lean = (x: number) => (Math.atan2(wave(x + h * 0.060) - wave(x - h * 0.060), h * 0.120) * 180) / Math.PI;
    const samples = 56;
    const flyTo = mid - carX;
    track(car, [...range(samples + 1, (one): Key => { const time = (one / samples) * short; const x = dist(time) + carX; return [time, { y: wave(x) - h * 0.012, r: lean(x) }]; }), [short + 1, {}, 'linear'], [jumps - 260, { x: (layX - carX) * 0.560, y: wave(dist(short) + carX + (layX - carX) * 0.560) - h * 0.012, r: lean(dist(short) + layX) }, OUT], [jumps + 350, { x: flyTo * 0.950, y: -h * 0.240, r: -14 }, SOFT], [jumps + 1000, { x: flyTo * 1.050, y: -h * 0.200, r: -4 }, SOFT], [jumps + 1600, { x: flyTo, y: -h * 0.090, r: 4 }, SOFT], [9900, { y: -h * 0.060, r: -3 }]]);
    // The builder. There were so many pieces this morning.
    const height = h * 0.300;
    const coat = catCoat(1);
    const hat = '<path d="M11 12 C10 -3 40 -3 39 12 Z" fill="#ffd84c" stroke="#6c4c04" stroke-width="1.800"/><path d="M8 12 H43" stroke="#6c4c04" stroke-width="4.600" stroke-linecap="round"/><path d="M8 12 H43" stroke="#ffd84c" stroke-width="2" stroke-linecap="round"/>';
    const piece = '<path d="M34 52 L64 47" stroke="#3c1c2c" stroke-width="8" stroke-linecap="round"/><path d="M34 52 L64 47" stroke="#f0506c" stroke-width="4.600" stroke-linecap="round"/>';
    const layer = (mood: 'calm' | 'happy' | 'scared', empty = false) => catSitSvg(1, mood, empty ? 'flat' : 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${hat}${empty ? catHold(coat, '', [[-1, [2, 26]], [1, [48, 26]]]) : catHold(coat, piece, [[-1, [37, 51]], [1, [50, 49]]])}</svg>`);
    const busy = p.prop(layer('scared'), layX, height * 0.780, height, base);
    const out = p.prop(layer('scared', true), layX, height * 0.780, height, base);
    busy.style.zIndex = out.style.zIndex = '5';
    track(busy, [...range(samples + 1, (one): Key => { const time = (one / samples) * short; const x = dist(time) + layX; return [time, { y: wave(x) - h * 0.010 - (one % 2 ? h * 0.014 : 0), r: one % 2 ? 6 : -4, x: one % 2 ? h * 0.008 : 0 }]; }), [short + 1, { o: 0 }]]);
    const endY = wave(dist(short) + layX) - h * 0.010;
    track(out, [[short, { o: 0, y: endY }], [short + 1, { o: 1 }, OUT], [short + 160, { y: endY - h * 0.030 }, IN], [short + 320, { y: endY }], [jumps - 320, { y: endY, x: 0 }, OUT], [jumps + 200, { x: (mid - layX) * 0.700, y: endY - h * 0.400, r: -30 }, IN], [jumps + 620, { x: mid - layX, y: -h * 0.330, r: 0 }, SOFT], [jumps + 1600, { y: -h * 0.220 }, SOFT], [9900, { y: -h * 0.190 }]]);
    // And then it had something with it, after all: a very large umbrella.
    const shade = p.prop(svg('0 0 200 170', `<path d="M100 60 V164" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M8 72 C14 8 186 8 192 72 C176 58 160 58 146 72 C132 58 114 58 100 72 C86 58 68 58 54 72 C40 58 24 58 8 72 Z" fill="#4cb0e8" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M54 72 C58 40 78 20 100 20 C122 20 142 40 146 72 C132 58 114 58 100 72 C86 58 68 58 54 72 Z" fill="#fff" stroke="${L}" stroke-width="3.600" stroke-linejoin="round"/>`), mid + h * 0.020, h * 0.620, h * 0.527, base - h * 0.340);
    shade.style.zIndex = '3';
    track(shade, [[jumps + 400, { sx: 0.050, sy: 0.500, o: 0, y: h * 0.080 }], [jumps + 401, { o: 1 }, OUT], [jumps + 700, { sx: 1.100, sy: 1, y: h * 0.040 }, SOFT], [jumps + 850, { sx: 1 }, SOFT], [jumps + 1600, { y: h * 0.140, r: 3 }, SOFT], [9900, { y: h * 0.170, r: -3 }]]);
    p.say('rattle', 700, 2000, 3300, 4600, 5800);
    p.say('clank', ...range(12, (one) => 600 + one * 500));
    p.voice('meow3', 2600, 1.200, 0.400);
    p.voice('meow5', short + 100, 1);
    p.say('whoosh', jumps - 200);
    p.say('pop', jumps + 480);
    p.voice('trill2', jumps + 1000);
  }],
  show: { shapes: ['star', 'dot', 'heart'], colors: ['#f0506c', '#ffc83c', '#4cb0e8', '#fff'] },
};
export default day;
