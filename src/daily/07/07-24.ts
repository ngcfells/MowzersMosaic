/** Amelia Earhart Day: a dotted line crosses the board as on a chart, and what lies under it is left behind; a red plane goes over a wide sea into cloud, and comes out above it in the stars. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const [maps, takes, arrives] = [150, 1100, 4500];
    // From the old world, low on the right side, to the new one. Not straight: there was weather.
    const at = (part: number) => ({ x: right - part * width, y: top + height * (0.780 - part * 0.560 + Math.sin(part * Math.PI * 2.200) * 0.110) });
    const points = range(41, (one) => at(one / 40));
    const land = (x: number, y: number) => (x < 0.200 + Math.sin(y * 9) * 0.060 && y < 0.720) || (x > 0.800 + Math.sin(y * 11 + 1) * 0.060 && y > 0.330);
    for (const tile of b.tiles) {
      const own = b.random();
      const [x, y] = [(tile.x - left) / width, (tile.y - top) / height];
      const ground = land(x, y);
      const chart = cover(tile, `inset:-1px;background:${ground ? '#e8d098' : '#b8dcd8'}`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 0.500 H40 M0.500 0 V40" stroke="#5c8c8c" stroke-width="1" opacity="0.500"/>${ground ? (own < 0.300 ? '<path d="M10 28 L18 14 L26 28 M22 21 L28 12 L36 28" fill="none" stroke="#a87c3c" stroke-width="2"/>' : '') : own < 0.200 ? '<path d="M10 20 q5 -5 10 0 t10 0" fill="none" stroke="#5c9ca4" stroke-width="2"/>' : ''}</svg>`);
      track(chart, [[maps + own * 350, { o: 0 }], [maps + 300 + own * 350, { o: 1 }]]);
      const passed = takes + (1 - x) * (arrives - takes) + 160 + Math.abs(tile.y - at(1 - x).y) * 0.500 + own * 80;
      // Behind it the paper curls, and is behind it.
      track(tile.el, [[passed, { x: 0, y: 0, r: 0, sx: 1 }, IN], [passed + 420, { x: width * 0.100, y: b.size * 0.500, r: 30, sx: 0.300, o: 0.800 }, OUT], [passed + 640, { x: width * 0.180, y: b.size * 1.600, sx: 0.050, o: 0 }]]);
    }
    const line = b.prop(`<svg viewBox="0 0 ${b.view.width} ${b.view.height}" aria-hidden="true">${points.slice(0, -1).map(({ x, y }, one) => { const next = points[one + 1]!; return `<path class="dash" d="M${x.toFixed(1)} ${y.toFixed(1)} L${(x + (next.x - x) * 0.550).toFixed(1)} ${(y + (next.y - y) * 0.550).toFixed(1)}" stroke="#d8303c" stroke-width="${Math.max(3, b.size * 0.110).toFixed(1)}" stroke-linecap="round"/>`; }).join('')}</svg>`, b.view.width / 2, b.view.height / 2, b.view.width, b.view.height);
    line.style.zIndex = '5';
    for (const [one, dash] of line.querySelectorAll('.dash').entries()) { const when = takes + (one / 40) * (arrives - takes); dash.animate([{ opacity: 0 }, { opacity: 1, offset: 0.030 }, { opacity: 1, offset: 0.700 }, { opacity: 0 }], { delay: when, duration: 1400, fill: 'both' }); }
    const size = Math.min(width * 0.260, 110);
    const plane = b.prop(svg('0 0 100 100', '<path d="M88 50 C88 42 72 42 60 43 L52 8 H38 L42 43 L18 45 L12 32 H4 L8 50 L4 68 H12 L18 55 L42 57 L38 92 H52 L60 57 C72 58 88 58 88 50 Z" fill="#e0303c" stroke="#4c0c14" stroke-width="3" stroke-linejoin="round"/><path d="M50 8 V92" stroke="#ffd06c" stroke-width="3.400"/><path d="M66 45 H76 V55 H66 Z" fill="#bce4f8" stroke="#4c0c14" stroke-width="2"/><path d="M91 34 V66" stroke="#4c4c54" stroke-width="3.400" stroke-linecap="round"/>'), 0, 0, size, size);
    plane.style.zIndex = '7';
    const turn = (one: number) => { const [a, c] = [points[Math.max(0, one - 1)]!, points[Math.min(40, one + 1)]!]; return (Math.atan2(c.y - a.y, c.x - a.x) * 180) / Math.PI; };
    const straight = (angle: number) => (angle < 0 ? angle + 360 : angle);
    track(plane, [[takes - 700, { x: right + size * 2, y: bottom, r: straight(turn(0)), s: 1.100 }], ...points.map(({ x, y }, one): Key => [takes + (one / 40) * (arrives - takes), { x, y, r: straight(turn(one)), s: 1 }]), [arrives + 700, { x: -size * 1.500, y: points[40]!.y - size }]]);
    b.say('rotor', takes - 300, takes + 900, takes + 2100);
    b.say('hum', takes, takes + 1500);
    b.say('swish', maps + 200, arrives - 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const [clouds, inside, out] = [2900, 4000, 5800];
    // Above: the night, which was there all the time.
    p.sky('linear-gradient(#0c1038, #34387c 70%, #6c64a4)');
    for (const one of range(phone ? 34 : 70, (index) => index)) { const star = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#fff8dc"/></svg>', ((one * 0.755 + 0.040) % 1) * w, h * (0.012 + (one % 4) * 0.006), h * (0.012 + (one % 4) * 0.006), p.floor - h * (0.260 + ((one * 0.570 + 0.100) % 1) * 0.700)); star.style.transformOrigin = '50% 50%'; track(star, range(8, (each): Key => [each * 1400 + one * 20, { s: (each + one) % 2 ? 1 : 0.500 }, SOFT])); }
    const moon = p.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" fill="#fff4cc" opacity="0.200"/><circle cx="30" cy="30" r="22" fill="#fff4cc"/><circle cx="23" cy="24" r="4" fill="#e8d8a0"/><circle cx="37" cy="36" r="5" fill="#e8d8a0"/></svg>', w * (phone ? 0.780 : 0.820), h * 0.200, h * 0.200, p.floor - h * 0.620);
    track(moon, [[out, { y: h * 0.050 }, SOFT], [9900, { y: 0 }]]);
    const puffs = (color: string, line: string) => `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%"><path d="M0 100 V50 C10 30 34 30 44 46 C52 18 92 18 102 42 C116 26 142 30 148 48 C160 20 204 18 214 44 C226 28 254 30 260 48 C270 18 314 18 324 44 C336 28 362 32 366 50 C376 34 394 36 400 50 V100 Z" fill="${color}" stroke="${line}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
    // Below: a day, and water, and water.
    const dayside = p.sky('linear-gradient(#a8cce0, #dce4dc 62%, #2c7c9c 62.500%, #1c5474)');
    dayside.style.isolation = 'isolate';
    track(dayside, [[clouds + 900, { o: 1 }], [inside + 300, { o: 0 }]]);
    const lines = p.prop(`<div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg, #8cc8d8 0 40px, transparent 40px 130px) 0 12% / 100% 3px no-repeat, repeating-linear-gradient(90deg, #8cc8d8 0 60px, transparent 60px 190px) 0 46% / 100% 4px no-repeat, repeating-linear-gradient(90deg, #8cc8d8 0 90px, transparent 90px 260px) 0 84% / 100% 5px no-repeat"></div>`, mid + w * 0.500, w * 2.400, h * 0.340);
    track(lines, [[0, { x: 0 }], [inside, { x: -w * 0.800 }], [inside + 1, { o: 1 }], [inside + 200, { o: 0 }]]);
    // It is a small ship, and it waves. Then there is nobody.
    const boat = p.prop(svg('0 0 80 40', '<path d="M4 22 H76 L66 38 H14 Z" fill="#7c3c34" stroke="#2c1414" stroke-width="2.600" stroke-linejoin="round"/><path d="M26 22 V12 H48 V22 M36 12 V4 H43 V12" fill="#f4f0e4" stroke="#2c1414" stroke-width="2.400" stroke-linejoin="round"/>'), w * 0.700, h * 0.130, h * 0.065, p.floor - h * 0.270);
    track(boat, [[0, { x: 0, r: -3 }, 'linear'], [900, { x: -w * 0.250, r: 3 }, 'linear'], [1800, { x: -w * 0.500, r: -3 }, 'linear'], [2900, { x: -w * 0.850, r: 3 }]]);
    const bank = (at: number, foot: number, tall: number, color: string, line: string, order: string, keys: readonly Key[]) => { const one = p.prop(puffs(color, line), mid, w * (phone ? 3.200 : 1.900), h * tall, p.floor + h * foot); one.style.zIndex = order; track(one, [[at, { o: 0 }], ...keys]); return one; };
    // Into it. White, and gray, and white, for a long time and by the clock.
    const white = p.sky('#e4e8ec');
    white.style.zIndex = '6';
    track(white, [[clouds + 700, { o: 0 }, SOFT], [inside, { o: 0.960 }], [out - 500, { o: 0.960 }, SOFT], [out + 300, { o: 0 }]]);
    for (const one of range(7, (index) => index)) { const at = clouds - 200 + one * 330; const cloud = p.prop(svg('0 0 200 90', '<path d="M22 78 C-6 74 0 42 26 46 C28 18 70 12 82 34 C98 14 138 20 140 44 C172 34 196 60 176 76 Z" fill="#f4f6f8" stroke="#a8b8c4" stroke-width="2"/>'), mid, h * (0.700 + (one % 3) * 0.250), h * (0.315 + (one % 3) * 0.112), p.floor - h * (0.100 + ((one * 0.570) % 1) * 0.560)); cloud.style.zIndex = one % 2 ? '4' : '7'; track(cloud, [[at, { x: w * 0.500 + h * 0.700 }], [at + 1700 - one * 90, { x: -w * 0.500 - h * 0.800 }]]); }
    // And up, through the ceiling.
    bank(out - 500, 0.020, 0.240, '#c4c4e4', '#8c8cc0', '3', [[out - 499, { x: 0, y: h * 0.300, o: 0 }], [out - 480, { o: 1 }, OUT], [out + 800, { y: 0 }], [out + 801, { x: 0 }], [9950, { x: -w * 0.200 }]]);
    bank(out - 500, 0.080, 0.230, '#e4e4f8', '#a4a4d4', '8', [[out - 499, { x: 0, y: h * 0.300, o: 0 }], [out - 480, { o: 1 }, OUT], [out + 800, { y: 0 }], [out + 801, { x: 0 }], [9950, { x: -w * 0.380 }]]);
    const wide = Math.min(h * 0.560, w * 0.640);
    const plane = p.prop(svg('0 0 200 90', '<path d="M4 20 L22 18 L40 42 L30 50 L16 46 Z" fill="#e0303c" stroke="#4c0c14" stroke-width="3" stroke-linejoin="round"/><path d="M26 40 C60 30 104 28 140 32 C166 34 176 42 176 50 C176 60 166 66 142 67 C96 68 54 58 26 48 Z" fill="#e0303c" stroke="#4c0c14" stroke-width="3" stroke-linejoin="round"/><path d="M30 45 C80 54 130 56 175 50" fill="none" stroke="#ffd06c" stroke-width="4"/><path d="M118 32 L124 20 H142 L152 34 Z" fill="#bce4f8" stroke="#4c0c14" stroke-width="2.800" stroke-linejoin="round"/><path d="M58 18 H152 C158 18 158 26 152 26 H62 C54 26 54 18 58 18 Z" fill="#f0484c" stroke="#4c0c14" stroke-width="3"/><path d="M112 66 L104 80 M130 67 L136 79" stroke="#4c0c14" stroke-width="4"/><circle cx="102" cy="81" r="7" fill="#34343c" stroke="#a8a8b4" stroke-width="2.600"/><circle cx="138" cy="81" r="7" fill="#34343c" stroke="#a8a8b4" stroke-width="2.600"/><path d="M174 42 C184 44 184 56 174 58 Z" fill="#c8ccd4" stroke="#4c0c14" stroke-width="2.600"/><ellipse class="prop" cx="185" cy="50" rx="3" ry="26" fill="#4c4c54" opacity="0.600"/><path d="M8 24 L26 40" stroke="#ffd06c" stroke-width="3"/><path d="M128 31 C126 22 138 21 139 30" fill="#8c5c30" stroke="#4c0c14" stroke-width="1.800"/>'), mid, wide, wide * 0.450, p.floor - h * 0.420);
    plane.style.zIndex = '5';
    plane.style.transformOrigin = '50% 50%';
    const prop = plane.querySelector<SVGElement>('.prop')!;
    prop.style.transformOrigin = '185px 50px';
    prop.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.15)' }, { transform: 'scaleY(1)' }], { duration: 130, iterations: Infinity });
    track(plane, [[100, { x: -w * 0.500 - wide, y: h * 0.040, r: 0 }, OUT], [1500, { x: -w * 0.060, y: 0 }, SOFT], [2100, { y: h * 0.024, r: 2 }, SOFT], [2700, { y: -h * 0.010, r: -2 }, SOFT], [3300, { y: h * 0.030, r: 5 }, SOFT], [3700, { y: -h * 0.020, r: -6 }, SOFT], [4200, { y: h * 0.040, r: 4 }, SOFT], [4800, { y: h * 0.060, r: -8 }, SOFT], [out - 200, { y: h * 0.100, r: -14 }, SOFT], [out + 1000, { x: 0, y: -h * 0.080, r: -10 }, SOFT], [out + 1900, { y: -h * 0.060, r: 0 }, SOFT], [out + 2900, { y: -h * 0.080, r: 1 }, SOFT], [9950, { y: -h * 0.065, r: 0 }]]);
    const line = p.prop(`<svg viewBox="0 0 300 20" aria-hidden="true"><path d="M4 10 H296" stroke="#ffd06c" stroke-width="3" stroke-dasharray="9 11" stroke-linecap="round"/></svg>`, mid - wide * 0.500 - h * 0.450, h * 0.900, h * 0.060, p.floor - h * 0.560);
    line.style.zIndex = '4';
    line.style.transformOrigin = '100% 50%';
    track(line, [[out + 900, { sx: 0, o: 1 }, OUT], [out + 2300, { sx: 1 }]]);
    p.say('rotor', 200, 1700, 3200, 4700, 6200, 7700);
    p.say('gust', clouds + 300, inside + 400);
    p.say('rumble', inside + 200);
    p.say('jingle', out + 500);
  }],
  show: { calm: true, shapes: ['star'], colors: ['#fff8dc', '#e0303c', '#a8cce0', '#ffd06c'] },
};
export default day;
