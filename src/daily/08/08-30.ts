/** Whale Shark Day: a wide mouth comes slowly out of the blue, and the tiles stream in with the plankton; its spots are a map of the stars, and small fish steer home by them. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#14243c';
const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [comes, opens, shuts, goes] = [200, 1500, 4200, 4500];
    const sea = b.prop('', b.mid.x, b.mid.y, width, height, true);
    sea.style.cssText += ';background:radial-gradient(circle at 50% 40%, #3c8cc4, #0c2c54);z-index:1;border-radius:6px';
    track(sea, [[comes, { o: 0 }], [comes + 600, { o: 1 }], [4900, { o: 1 }], [5500, { o: 0 }]]);
    const wide = Math.min(b.view.width * 1.050, width * 1.350);
    const spots = range(26, (one) => { const a = Math.PI * (1.050 + ((one * 0.618) % 1) * 0.900); const far = 0.620 + ((one * 0.755) % 1) * 0.320; return `<circle cx="${(150 + Math.cos(a) * 128 * far).toFixed(1)}" cy="${(108 + Math.sin(a) * 92 * far).toFixed(1)}" r="${3 + (one % 3)}" fill="#c4e0f0"/>`; }).join('');
    // Straight from in front there is hardly anything but mouth. It means no harm; it is hoovering.
    const shark = b.prop(svg('0 0 300 200', `<path d="M66 122 C30 128 4 150 -8 176 C28 172 62 162 88 146 Z M234 122 C270 128 296 150 308 176 C272 172 238 162 212 146 Z" fill="#3c6484" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M142 22 L150 -14 L158 22 Z" fill="#3c6484" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M20 100 C20 40 90 12 150 12 C210 12 280 40 280 100 C280 152 214 176 150 176 C86 176 20 152 20 100 Z" fill="#4c7c9c" stroke="${L}" stroke-width="4"/>${spots}<path d="M24 114 C36 158 96 176 150 176 C204 176 264 158 276 114 C250 140 200 150 150 150 C100 150 50 140 24 114 Z" fill="#e4f0f4" stroke="${L}" stroke-width="3"/><g class="mouth" style="transform-origin:150px 106px"><path d="M40 104 C44 76 100 68 150 68 C200 68 256 76 260 104 C256 138 200 150 150 150 C100 150 44 138 40 104 Z" fill="#0c1424" stroke="#e4f0f4" stroke-width="9"/><path d="M76 92 C90 116 90 126 82 132 M112 84 C122 110 122 130 116 142 M188 84 C178 110 178 130 184 142 M224 92 C210 116 210 126 218 132" fill="none" stroke="#3c4c64" stroke-width="7" stroke-linecap="round"/></g><circle cx="28" cy="94" r="8" fill="#fff" stroke="${L}" stroke-width="3"/><circle cx="28" cy="94" r="3.600" fill="${L}"/><circle cx="272" cy="94" r="8" fill="#fff" stroke="${L}" stroke-width="3"/><circle cx="272" cy="94" r="3.600" fill="${L}"/>`).replace('<svg ', '<svg overflow="visible" '), b.mid.x, b.mid.y, wide, wide * 0.667);
    // Behind the tiles as long as it is far away: it is there before anybody has seen it.
    shark.style.zIndex = '2';
    track(shark, [[comes + 300, { s: 0.080, o: 0 }], [comes + 900, { s: 0.140, o: 0.800 }, SOFT], [opens + 400, { s: 0.420, o: 1, r: -3 }, SOFT], [opens + 1300, { s: 0.620, r: 3 }, SOFT], [shuts, { s: 0.860, r: 0 }, SOFT], [goes, { s: 0.960, y: 0 }, IN], [5550, { s: 1.500, y: -b.view.height }]]);
    shark.querySelector('.mouth')!.animate([{ transform: 'scale(0.900, 0.100)', offset: 0 }, { transform: 'scale(0.900, 0.100)', offset: opens / 5600 - 0.050, easing: 'ease-out' }, { transform: 'scale(1)', offset: opens / 5600 + 0.080 }, { transform: 'scale(1)', offset: shuts / 5600, easing: 'ease-in-out' }, { transform: 'scale(0.900, 0.080)', offset: goes / 5600 }, { transform: 'scale(0.900, 0.080)', offset: 1 }], { duration: 5600, fill: 'both' });
    const reach = Math.hypot(width, height) / 2;
    for (const tile of b.tiles) {
      const own = b.random();
      tile.el.style.zIndex = '4';
      const far = Math.hypot(tile.dx, tile.dy);
      const at = opens + 200 + (far / reach) * 1500 + own * 250;
      const a = Math.atan2(tile.dy, tile.dx);
      const go = (part: number, turn: number) => ({ x: Math.cos(a + turn) * far * part - tile.dx, y: Math.sin(a + turn) * far * part - tile.dy + b.size * 0.300 });
      track(tile.el, [[comes + own * 400, { x: 0, y: 0, r: 0 }, SOFT], [opens - 200, { x: Math.sin(tile.row) * b.size * 0.140, y: Math.cos(tile.col) * b.size * 0.140, r: own * 12 - 6 }, SOFT], [at, { x: 0, y: 0, r: 0 }, 'ease-in'], [at + 350, { ...go(0.700, 0.250), s: 0.800, r: own * 90 }], [at + 650, { ...go(0.300, 0.550), s: 0.450, r: own * 180 }], [at + 830, { ...go(0.060, 0.800), s: 0.120, r: own * 260 }], [at + 831, { o: 0 }]]);
    }
    for (const one of range(26, (index) => index)) {
      const a = one * 2.400;
      const dot = b.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#d4f4a4"/></svg>', b.mid.x, b.mid.y, Math.max(4, b.size * 0.260));
      dot.style.zIndex = '3';
      const at = opens + ((one * 0.570) % 1) * 1900;
      const start = { x: Math.cos(a) * width * 0.480, y: Math.sin(a) * height * 0.480 };
      track(dot, [[at - 700, { ...start, o: 0 }], [at - 300, { o: 1 }], [at, { x: start.x * 0.940, y: start.y * 0.940 }, IN], [at + 750, { x: 0, y: 0, s: 0.400 }], [at + 751, { o: 0 }]]);
    }
    b.say('hum', comes + 200, opens + 600);
    b.say('bubble', opens, opens + 900, opens + 1800, goes + 200);
    b.say('whoosh', opens + 400, opens + 1400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#1c4c84, #0c1c44 70%, #081430)');
    // Very large, very slow. It has the whole sky on its back, and it knows the way.
    const long = phone ? h * 1.250 : Math.min(w * 0.860, h * 1.900);
    const tall = long * 0.340;
    const stars: readonly (readonly [number, number, number])[] = [[120, 62, 5], [150, 46, 4], [178, 58, 5], [206, 40, 4], [232, 52, 6], [252, 74, 4], [222, 82, 4], [276, 44, 4], [300, 60, 5], [328, 50, 4], [350, 70, 5], [326, 82, 4], [100, 80, 3], [376, 56, 3], [70, 66, 3], [194, 72, 3], [266, 90, 3], [146, 78, 3], [400, 76, 3], [306, 34, 3], [240, 32, 3], [46, 70, 3], [166, 34, 3]];
    // A dipper to find the north by; a fish; both have been there longer than any chart.
    const lines = ['M120 62 L150 46 L178 58 L206 40 L232 52 L252 74 L222 82 L206 40', 'M276 44 L300 60 L328 50 L350 70 L326 82 L300 60'];
    const body = `<g class="tail" style="transform-origin:52px 66px"><path d="M56 60 C40 50 28 26 8 2 C2 24 14 48 24 64 C14 78 10 96 16 112 C32 98 44 80 58 72 Z" fill="#3c6484" stroke="#0c1830" stroke-width="3.600" stroke-linejoin="round"/></g><path d="M196 26 C190 10 178 0 164 -6 C166 10 162 22 156 32 Z" fill="#3c6484" stroke="#0c1830" stroke-width="3.600" stroke-linejoin="round"/><path d="M46 64 C100 34 190 18 280 22 C360 24 436 36 446 58 C450 70 440 80 424 86 C360 108 240 112 160 96 C110 88 70 78 46 72 Z" fill="#4c7c9c" stroke="#0c1830" stroke-width="3.600" stroke-linejoin="round"/><path d="M445 68 C444 78 436 84 424 88 C360 110 240 113 160 97 C140 93 120 88 100 84 C180 92 300 100 380 84 C410 78 430 72 445 68 Z" fill="#dcecf4"/><path d="M372 66 C368 76 368 84 371 92 M360 66 C356 76 356 86 359 95 M348 88 C346 92 346 95 347 98" fill="none" stroke="#28486c" stroke-width="3" stroke-linecap="round"/><path d="M330 92 C318 112 292 132 264 138 C268 122 280 104 296 95 Z" fill="#3c6484" stroke="#0c1830" stroke-width="3.600" stroke-linejoin="round"/><path d="M446 66 C436 70 424 72 412 71" fill="none" stroke="#0c1830" stroke-width="3.600" stroke-linecap="round"/><circle cx="416" cy="58" r="5" fill="#fff" stroke="#0c1830" stroke-width="2"/><circle cx="417.500" cy="58" r="2.600" fill="#0c1830"/>`;
    const lit = 2600;
    const shark = p.prop(svg('0 0 456 155', `${body}<g class="lines" fill="none" stroke="#fff4b4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${lines.map((d) => `<path d="${d}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>`).join('')}</g>${stars.map(([x, y, r]) => `<g class="star"><circle cx="${x}" cy="${y}" r="${r}" fill="#c4e0f0"/><g class="glow" opacity="0"><circle cx="${x}" cy="${y}" r="${r * 2.200}" fill="#fff4b4" opacity="0.300"/><path d="M${x} ${y - r * 1.700} L${x + r * 0.450} ${y - r * 0.450} L${x + r * 1.700} ${y} L${x + r * 0.450} ${y + r * 0.450} L${x} ${y + r * 1.700} L${x - r * 0.450} ${y + r * 0.450} L${x - r * 1.700} ${y} L${x - r * 0.450} ${y - r * 0.450} Z" fill="#fffbe0"/></g></g>`).join('')}`).replace('<svg ', '<svg overflow="visible" '), mid, long, tall, p.floor - h * 0.400);
    shark.style.zIndex = '3';
    const away = w / 2 + long * 0.550;
    track(shark, [[0, { x: -away, y: h * 0.040 }, OUT], [3000, { x: -w * 0.080, y: 0 }], [7600, { x: w * 0.080, y: -h * 0.030 }, IN], [9900, { x: away * 0.800, y: -h * 0.120 }]]);
    shark.querySelector('.tail')!.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.720)' }], { duration: 1300, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    shark.querySelectorAll('.glow').forEach((glow, index) => { glow.animate([{ opacity: 0 }, { opacity: 1 }], { delay: lit + index * 70, duration: 400, fill: 'both' }); });
    shark.querySelectorAll('.lines path').forEach((path, index) => path.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: lit + 900 + index * 900, duration: 1300, easing: 'ease-in-out', fill: 'both' }));
    // Up there is a sky of water; the light comes down in steps.
    for (const one of range(4, (index) => index)) { const ray = p.prop('<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0 H40 L60 200 H0 Z" fill="#8cccf4" opacity="0.130"/></svg>', w * (0.140 + one * 0.240), w * 0.200, h * 1.050, p.floor); ray.style.zIndex = '1'; ray.style.transformOrigin = '50% 0'; track(ray, [[0, { r: -5 + one * 3 }, SOFT], [5000, { r: 2 + one * 3 }, SOFT], [10000, { r: -5 + one * 3 }]]); }
    // Home: a coral with a lamp in it, down on the right.
    const homeX = mid + (phone ? w * 0.270 : w * 0.330);
    const home = p.prop(svg('0 0 200 120', `<path d="M0 120 C20 96 60 88 100 90 C140 88 180 98 200 120 Z" fill="#2c4470" stroke="${L}" stroke-width="3"/><path d="M58 94 C52 70 36 66 34 46 M56 78 C64 66 62 54 70 42 M46 66 C38 62 26 60 22 50" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M58 94 C52 70 36 66 34 46 M56 78 C64 66 62 54 70 42 M46 66 C38 62 26 60 22 50" fill="none" stroke="#e87c8c" stroke-width="9.500" stroke-linecap="round"/><path d="M92 96 C86 60 104 40 126 40 C150 40 168 60 162 96 Z" fill="#c88cd8" stroke="${L}" stroke-width="3"/><path class="lamp" d="M112 96 C110 76 118 66 127 66 C136 66 144 76 142 96 Z" fill="#ffe47c" stroke="${L}" stroke-width="3"/><path d="M106 58 h1 M146 58 h1 M126 50 h1 M154 78 h1 M101 78 h1" stroke="#8c54a4" stroke-width="6" stroke-linecap="round"/>`), homeX, h * 0.460, h * 0.276, p.floor + h * 0.010);
    home.style.zIndex = '2';
    home.querySelector('.lamp')!.animate([{ opacity: 0.600 }, { opacity: 1 }], { duration: 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    // The small ones have no map. They do have a big friend.
    const fish = [[1, 2.480], [2, 1.850], [3, 1.810], [4, 1.760], [6, 1.570], [1, 2.480], [3, 1.810], [2, 1.850]] as const;
    const school = phone ? 5 : 8;
    for (const [index, [name, aspect]] of fish.slice(0, school).entries()) {
      const tallFish = h * (0.054 + (index % 3) * 0.010);
      const wide = tallFish * aspect;
      const place = { x: (((index * 0.755) % 1) - 0.500) * (phone ? w * 0.560 : h * 0.900), y: h * (0.030 + ((index * 0.570) % 1) * 0.150) };
      const swimY = p.floor - h * 0.340 + place.y;
      const one = p.prop(`<img src="sprites/fish-${name}.webp" alt="" style="width:100%;height:100%;display:block">`, mid + place.x, wide, tallFish, swimY);
      one.style.zIndex = '4';
      const leaves = 6100 + index * 230;
      track(one, [[300 + index * 90, { x: -away, o: 1 }, OUT], [3300, { x: -w * 0.070, y: 0 }], ...range(4, (step): Key => [3300 + ((step + 1) / 4) * (leaves - 3300), { x: -w * 0.070 + (step + 1) * w * 0.030, y: (step % 2 ? 1 : -1) * h * 0.014 }, SOFT]), [leaves + 900, { x: (homeX - mid - place.x) * 0.700, y: (p.floor - h * 0.080 - swimY) * 0.550, r: 14 }, SOFT], [leaves + 1600, { x: homeX + h * 0.060 - mid - place.x, y: p.floor - h * 0.070 - swimY, r: 4, s: 0.700 }], [leaves + 1800, { s: 0.250, o: 0 }]]);
      if (index % 2) p.say('pop', leaves + 1750);
    }
    for (const one of range(phone ? 14 : 26, (index) => index)) { const speck = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.600" fill="#c4ecfc" opacity="0.600"/></svg>', w * ((one * 0.755) % 1), h * 0.012, h * 0.012, p.floor - h * ((one * 0.570) % 1)); speck.style.zIndex = '1'; track(speck, [[0, { x: 0, y: 0 }], [10000, { x: -w * 0.050, y: -h * 0.100 }]]); }
    p.say('hum', 500, 4200);
    p.say('bubble', 1500, 3600, 8000);
    p.say('jingle', lit + 300, lit + 1800);
  }],
  show: { calm: true, shapes: ['star', 'bubble', 'fish'], colors: ['#fff4b4', '#c4e0f0', '#4c7c9c', '#e87c8c'] },
};
export default day;
