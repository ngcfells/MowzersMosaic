/** World Coconut Day: a shake of the palm, and coconuts bonk the tiles into the sand like nails; a coconut drifts over the sea, day and night and day, and grows into the next island. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#3c2414';
const NUT = `<circle cx="30" cy="30" r="26" fill="#8c5c34" stroke="${L}" stroke-width="3.600"/><path d="M10 22 C16 12 26 8 34 8 M8 34 C10 42 16 48 22 51 M50 20 L46 14 M53 34 L52 40 M40 52 L46 48" fill="none" stroke="#5c3818" stroke-width="3" stroke-linecap="round"/>`;
const FROND = (x: number, y: number, r: number, tone: string, s = 1) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0 C20 -26 60 -30 92 -4 L80 -6 L82 6 L68 -4 L68 10 L54 -3 L52 12 L40 -2 L36 12 L26 0 L20 10 Z" fill="${tone}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [grows, shakes, clears] = [100, 700, 4500];
    const sand = b.prop('', b.mid.x, b.mid.y, width, height, true);
    sand.style.cssText += ';background:radial-gradient(circle at 20% 30%, #e8c484 0 2px, transparent 3px) 0 0/22px 22px, radial-gradient(circle at 70% 70%, #c89c5c 0 2px, transparent 3px) 0 0/30px 30px, #f0d49c;z-index:1;border-radius:8px';
    track(sand, [[grows, { o: 0 }], [grows + 400, { o: 1 }], [clears + 400, { o: 1 }], [5500, { o: 0 }]]);
    // Crown of the palm, over the top right corner; the stem is the neighbors' affair.
    const size = Math.min(width * 1.150, 460);
    const palm = b.prop(svg('0 0 240 150', `<path d="M160 60 C190 80 230 100 270 104" fill="none" stroke="${L}" stroke-width="22"/><path d="M160 60 C190 80 230 100 270 104" fill="none" stroke="#a87848" stroke-width="15"/>${FROND(160, 58, 150, '#3c9c4c')}${FROND(160, 58, 108, '#4cac54')}${FROND(160, 58, 200, '#4cac54')}${FROND(160, 58, 62, '#3c9c4c')}${FROND(160, 58, 250, '#3c9c4c')}${FROND(160, 58, -40, '#4cac54')}<g transform="translate(138 52) scale(0.420)">${NUT}</g><g transform="translate(158 60) scale(0.420)">${NUT}</g>`).replace('<svg ', '<svg overflow="visible" '), left + width * 0.760, top + size * 0.120, size, size * 0.625);
    palm.style.zIndex = '7';
    palm.style.transformOrigin = '110% 70%';
    track(palm, [[grows, { x: width * 0.900 + b.view.width * 0.300, r: 0 }, OUT], [grows + 550, { x: 0 }], ...range(22, (one): Key => [shakes + one * 145, { r: one % 2 ? 4 : -5 }, SOFT]), [clears - 300, { r: 0 }], [clears + 200, { x: 0 }, IN], [5500, { x: width * 0.900 + b.view.width * 0.300 }]]);
    // Each nut has its own patch, and bounces off it to the next man's.
    const [cols, rows] = [4, Math.max(4, Math.round((height / width) * 4))];
    const patches = range(cols * rows, (one) => ({ x: left + ((one % cols) + 0.500) * (width / cols), y: top + (Math.floor(one / cols) + 0.500) * (height / rows), luck: b.random() })).sort((one, two) => one.luck - two.luck).map((patch, index) => ({ ...patch, at: shakes + 350 + (index / (cols * rows)) * 2700 }));
    for (const { x, y, at } of patches) {
      const wide = Math.max(b.size * 1.300, width * 0.160);
      const nut = b.prop(svg('0 0 60 60', NUT), x, y, wide);
      nut.style.zIndex = '6';
      const fall = y - top + wide * 2;
      const way = x > b.mid.x ? 1 : -1;
      track(nut, [[at - 420, { y: -fall, o: 0, r: 0 }], [at - 419, { o: 1 }, IN], [at, { y: 0, r: 40 }, OUT], [at + 180, { y: -wide * 0.900, r: 80 }, IN], [at + 360, { y: 0, r: 120 }, OUT], [at + 560, { x: way * width * 0.200, y: -wide * 1.200, r: 220 * way }, IN], [at + 1150, { x: way * (width * 0.500 + b.view.width * 0.300), y: b.view.height - y + wide, r: 500 * way }]]);
      b.say('tok', at, at + 360);
    }
    for (const tile of b.tiles) {
      const patch = patches.map((one) => ({ ...one, far: Math.hypot(tile.x - one.x, tile.y - one.y) })).sort((one, two) => one.far - two.far)[0]!;
      const own = b.random() * 50;
      const start = patch.at + own;
      tile.el.style.zIndex = '3';
      track(tile.el, [[start, { s: 1, y: 0 }, OUT], [start + 80, { s: 0.780, y: b.size * 0.060 }], [start + 360, { s: 0.780 }, OUT], [start + 440, { s: 0.420, y: b.size * 0.100, o: 1 }, SOFT], [start + 700, { s: 0.300, o: 0 }]]);
      const hole = b.prop('<svg viewBox="0 0 40 20" aria-hidden="true"><path d="M4 8 C10 18 30 18 36 8 C28 13 12 13 4 8 Z" fill="#c89c5c"/></svg>', tile.x, tile.y + b.size * 0.100, b.size * 0.800, b.size * 0.400);
      hole.style.zIndex = '2';
      track(hole, [[start + 360, { o: 0 }], [start + 480, { o: 1 }], [clears + 400, { o: 1 }], [5400, { o: 0 }]]);
    }
    b.say('rattle', shakes, shakes + 900, shakes + 1800);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const [dusk, dawn, lands, sprouts] = [1900, 4100, 5600, 6200];
    p.sky('linear-gradient(#7cd0f4, #e4f8fc 70%)');
    const night = p.sky('linear-gradient(#141c4c, #4c5c94 70%)');
    track(night, [[dusk, { o: 0 }, SOFT], [dusk + 700, { o: 1 }], [dawn, { o: 1 }, SOFT], [dawn + 800, { o: 0 }]]);
    const over = (html: string, from: number, ms: number) => { const orb = p.prop(html, mid, h * 0.180, h * 0.180, p.floor - h * 0.340); orb.style.zIndex = '1'; track(orb, range(11, (one): Key => { const a = Math.PI * (1 - one / 10); return [from + (one / 10) * ms, { x: Math.cos(a) * w * 0.620, y: h * 0.200 - Math.sin(a) * h * 0.620, o: 1 }]; })); };
    const sun = svg('0 0 60 60', '<circle cx="30" cy="30" r="27" fill="#ffd84c" stroke="#e8a83c" stroke-width="3"/>');
    over(sun, 0, 2500);
    over(svg('0 0 60 60', '<path d="M40 4 C16 6 6 26 14 42 C22 58 44 60 54 46 C38 48 28 34 32 20 C34 12 36 8 40 4 Z" fill="#fff4c8" stroke="#c8b884" stroke-width="3" stroke-linejoin="round"/>'), 2200, 2500);
    const noon = p.prop(sun, mid - w * 0.300, h * 0.180, h * 0.180, p.floor - h * 0.720);
    noon.style.zIndex = '1';
    track(noon, [[4600, { y: h * 0.600, x: -w * 0.160 }, OUT], [7000, { y: 0, x: 0 }]]);
    for (const one of range(phone ? 12 : 24, (index) => index)) { const star = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.016, h * 0.016, p.floor - h * (0.400 + ((one * 0.570) % 1) * 0.540)); star.style.zIndex = '1'; track(star, [[dusk + 400, { o: 0 }], [dusk + 800, { o: 1 }], [dawn, { o: 1 }], [dawn + 400, { o: 0 }]]); }
    // A sea has no landmarks: only the next wave.
    const wave = (z: string, foot: number, tone: string, ms: number) => { const long = Math.max(w, h * 1.400) * 1.400; const sea = p.prop(`<svg viewBox="0 0 480 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80 V14 ${range(8, (one) => `C${one * 60 + 15} 2 ${one * 60 + 45} 2 ${one * 60 + 60} 14`).join(' ')} V80 Z" fill="${tone}"/><path d="M0 14 ${range(8, (one) => `C${one * 60 + 15} 2 ${one * 60 + 45} 2 ${one * 60 + 60} 14`).join(' ')}" fill="none" stroke="#fff" stroke-width="3" opacity="0.700" vector-effect="non-scaling-stroke"/></svg>`, mid, long, h * 0.300, foot); sea.style.zIndex = z; sea.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-long / 8}px)` }], { duration: ms, iterations: Infinity }); };
    wave('2', p.floor - h * 0.050, '#4cb4d4', 2600);
    wave('5', p.floor + h * 0.080, '#2c94bc', 2100);
    // The old island, soon behind; the new one is not there yet.
    const old = p.prop(svg('0 0 160 150', `<path d="M70 128 C76 90 74 66 66 44" fill="none" stroke="${L}" stroke-width="16" stroke-linecap="round"/><path d="M70 128 C76 90 74 66 66 44" fill="none" stroke="#a87848" stroke-width="10" stroke-linecap="round"/>${FROND(66, 44, -20, '#4cac54', 0.700)}${FROND(66, 44, 40, '#3c9c4c', 0.700)}${FROND(66, 44, 200, '#4cac54', 0.700)}${FROND(66, 44, 250, '#3c9c4c', 0.700)}<path d="M4 150 C20 122 130 118 156 150 Z" fill="#f0d49c" ${S}/>`), mid - w * 0.340, h * 0.480, h * 0.450, p.floor - h * 0.170);
    old.style.zIndex = '1';
    track(old, [[300, { x: 0 }, IN], [2600, { x: -w * 0.400 - h * 0.300 }]]);
    const islandX = mid + (phone ? w * 0.060 : w * 0.100);
    const foot = p.floor - h * 0.170;
    const bank = p.prop(`<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C24 14 80 4 110 6 C150 8 184 26 200 60 Z" fill="#f0d49c" ${S} vector-effect="non-scaling-stroke"/><path d="M50 30 h8 M92 20 h9 M134 30 h8 M76 42 h8" stroke="#c89c5c" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`, islandX, Math.min(h * 0.900, w * 0.860), h * 0.200, foot + h * 0.030);
    bank.style.zIndex = '3';
    track(bank, [[4300, { x: w, sx: 0.500, sy: 0.350 }, OUT], [lands, { x: 0 }], [sprouts, { sx: 0.500, sy: 0.350 }, SOFT], [sprouts + 2200, { sx: 1, sy: 1 }]]);
    const crown = foot - h * 0.110;
    // It sleeps on its back with its eyes shut, and wakes where it is needed.
    const size = h * 0.170;
    const nut = p.prop(svg('0 0 60 60', `${NUT}<g class="shut"><path d="M18 30 q5 5 10 0 M34 30 q5 5 10 0" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round"/></g><g class="open" opacity="0"><circle cx="23" cy="29" r="5.600" fill="#fff"/><circle cx="39" cy="29" r="5.600" fill="#fff"/><circle cx="24" cy="29" r="2.600" fill="${L}"/><circle cx="40" cy="29" r="2.600" fill="${L}"/></g><path d="M27 40 q4 4 8 0" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round"/>`), islandX, size, size, p.floor - h * 0.140);
    nut.style.zIndex = '4';
    nut.style.transformOrigin = '50% 50%';
    const start = mid - w * 0.300 - islandX;
    track(nut, [[200, { x: start - h * 0.060, y: -h * 0.330, r: 0 }, IN], [650, { x: start, y: h * 0.040, r: 60 }, OUT], [850, { y: -h * 0.020 }, SOFT], ...range(12, (one): Key => { const part = (one + 1) / 12; return [850 + part * (lands - 1250), { x: start + (-w * 0.100 - start) * part, y: one % 2 ? h * 0.014 : -h * 0.022, r: 60 + Math.sin(one * 1.300) * 26 }, SOFT]; }), [lands, { x: 0, y: -h * 0.050, r: 0 }, OUT], [lands + 200, { y: -h * 0.040 }], [sprouts, { y: -h * 0.040 }, SOFT], [sprouts + 2200, { y: -h * 0.075, s: 1 }]]);
    const [shut, open] = [nut.querySelector('.shut')!, nut.querySelector('.open')!];
    shut.animate([{ opacity: 1 }, { opacity: 0 }], { delay: lands + 250, duration: 60, fill: 'both' });
    open.animate([{ opacity: 0 }, { opacity: 1 }], { delay: lands + 250, duration: 60, fill: 'both' });
    // One leaf, two; and then there is no stopping it.
    const stem = p.prop(svg('0 0 200 200', `<path d="M100 198 C92 150 96 100 116 62" fill="none" stroke="${L}" stroke-width="20" stroke-linecap="round"/><path d="M100 198 C92 150 96 100 116 62" fill="none" stroke="#a87848" stroke-width="13" stroke-linecap="round"/><path d="M92 172 h14 M90 150 h14 M91 128 h14 M95 106 h14 M102 86 h13" stroke="#7c5430" stroke-width="3" stroke-linecap="round"/>${FROND(116, 60, -12, '#4cac54', 0.900)}${FROND(116, 60, 36, '#3c9c4c', 0.900)}${FROND(116, 60, 88, '#4cac54', 0.700)}${FROND(116, 60, 178, '#3c9c4c', 0.950)}${FROND(116, 60, 222, '#4cac54', 0.900)}${FROND(116, 60, 274, '#3c9c4c', 0.700)}<g transform="translate(98 58) scale(0.360)">${NUT}</g><g transform="translate(116 62) scale(0.360)">${NUT}</g>`).replace('<svg ', '<svg overflow="visible" '), islandX, h * 0.540, h * 0.540, crown - h * 0.090);
    stem.style.zIndex = '3';
    track(stem, [[sprouts, { s: 0, o: 1 }, OUT], [sprouts + 400, { s: 0.150 }], [sprouts + 700, { s: 0.140 }, SOFT], [sprouts + 2300, { s: 1.040 }, SOFT], [sprouts + 2600, { s: 1, r: 0 }, SOFT], [sprouts + 3100, { r: 2 }, SOFT], [9900, { r: -1 }]]);
    const crab = p.prop('<img src="sprites/pearl-crab.webp" alt="" style="width:100%;height:100%;display:block">', islandX - Math.min(h * 0.260, w * 0.260), h * 0.140, h * 0.127, foot + h * 0.010);
    crab.style.zIndex = '4';
    track(crab, [[8000, { y: h * 0.200, x: -h * 0.120, o: 0 }], [8001, { o: 1 }, OUT], [8500, { y: 0, x: 0 }], ...range(5, (one): Key => [8700 + one * 220, { r: one % 2 ? 5 : -5 }, SOFT])]);
    p.say('splash', 650);
    p.say('gust', 1200, 3300);
    p.say('bubble', 2300, 4300);
    p.say('thud', lands);
    p.say('pop', sprouts + 200);
    p.say('squeak', sprouts + 900, sprouts + 1700);
    p.say('scuttle', 8050);
  }],
  show: { shapes: ['leaf', 'drop', 'pearl'], colors: ['#4cac54', '#8c5c34', '#4cb4d4', '#f0d49c'] },
};
export default day;
