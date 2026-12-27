/** Shark Awareness Day: a fin cuts along the lines, circles in, and the board is pulled under with one tug; a shark is shy of a school of small fish, who form a bigger shark, and wave. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const fin = '<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M4 46 C14 30 24 8 46 3 C42 18 44 34 54 46 Z" fill="#6c8498" stroke="#1c2c3c" stroke-width="3" stroke-linejoin="round"/><path d="M16 38 C22 26 28 17 37 12" fill="none" stroke="#a0b8c8" stroke-width="3.400" stroke-linecap="round"/><path d="M0 47 q8 -6 15 0 t15 0 t15 0 t15 0" fill="none" stroke="#e8f8ff" stroke-width="4" stroke-linecap="round"/></svg>';

const day: DayScene = {
  reload: [5400, (b) => {
    const { left, top, width, height } = b.box;
    const [floods, cuts, circles, tugs, under] = [150, 600, 2300, 3700, 4500];
    const size = Math.min(width * 0.200, 74);
    // Along a line, back along another; and then the rounds, ever smaller.
    const path: { at: number; x: number; y: number }[] = [
      { at: cuts, x: left - size * 2, y: top + height * 0.180 }, { at: cuts + 700, x: left + width + size * 1.500, y: top + height * 0.180 },
      { at: cuts + 850, x: left + width + size * 1.500, y: top + height * 0.700 }, { at: cuts + 1500, x: left - size, y: top + height * 0.700 },
    ];
    const rounds = range(21, (one) => { const part = one / 20; const angle = Math.PI + part * Math.PI * 5; const far = 1 - part * 0.860; return { at: circles + (1 - (1 - part) ** 1.300) * (tugs - circles - 60), x: b.mid.x + Math.cos(angle) * width * 0.440 * far, y: b.mid.y + Math.sin(angle) * height * 0.400 * far }; });
    const all = [...path, ...rounds];
    for (const tile of b.tiles) {
      const sea = cover(tile, `inset:-1px;background:${(tile.row + tile.col) % 2 ? '#2c84b8' : '#2878ac'}`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M8 ${12 + (tile.col % 3) * 6} q6 -5 12 0 t12 0" fill="none" stroke="#6cbce0" stroke-width="2.600" stroke-linecap="round"/></svg>`);
      const at = floods + b.random() * 300;
      track(sea, [[at, { o: 0 }], [at + 250, { o: 1 }]]);
      const keys: Key[] = [];
      let last = 0;
      // What lies in its way goes aside, politely, at once.
      for (const [index, here] of all.slice(0, -1).entries()) {
        const next = all[index + 1]!;
        const [dx, dy] = [next.x - here.x, next.y - here.y];
        const part = Math.max(0, Math.min(1, ((tile.x - here.x) * dx + (tile.y - here.y) * dy) / (dx * dx + dy * dy)));
        const [ox, oy] = [tile.x - here.x - dx * part, tile.y - here.y - dy * part];
        const far = Math.hypot(ox, oy);
        const when = here.at + part * (next.at - here.at);
        if (far > b.size * 1.300 || when < last + 330 || when > tugs - 500) continue;
        const push = (b.size * 1.300 - far) * 0.550;
        const long = Math.max(1, far);
        keys.push([when - 90, { x: 0, y: 0 }, OUT], [when + 30, { x: (ox / long) * push, y: (oy / long) * push }, SOFT], [when + 220, { x: 0, y: 0 }]);
        last = when;
      }
      const [dx, dy] = [b.mid.x - tile.x, b.mid.y - tile.y];
      const far = Math.hypot(dx, dy) / Math.hypot(width / 2, height / 2);
      // One tug, to see if it bites. Then it bites.
      keys.push([tugs, { x: 0, y: 0, s: 1, r: 0 }, IN], [tugs + 110, { x: dx * 0.120, y: dy * 0.120 + b.size * (1 - far) * 1.200 }, OUT], [tugs + 420, { x: 0, y: 0 }], [under - 60, { x: 0, y: 0 }, IN], [under + 90 + far * 260, { x: dx * 0.700, y: dy * 0.700 + b.size, s: 0.700, r: (b.random() - 0.500) * 60 }, IN], [under + 380 + far * 300, { x: dx, y: dy + b.size * 2, s: 0, r: 160 }]);
      track(tile.el, keys);
    }
    const shark = b.prop(fin, 0, 0, size, size * 0.830);
    shark.style.zIndex = '7';
    const keys: Key[] = [];
    for (const [index, { at, x, y }] of all.entries()) { const before = all[index - 1]; const way = before && x < before.x - 1 ? -1 : 1; keys.push([at, { x, y: y - size * 0.200 }]); if (index) { const start = all[index - 1]!.at; keys.splice(-1, 0, [start + 1, { sx: way }]); } }
    track(shark, [...keys, [tugs, { y: b.mid.y }, IN], [tugs + 110, { y: b.mid.y + size * 0.500, sy: 0.200 }], [tugs + 111, { o: 0 }]]);
    const ring = b.prop(svg('0 0 100 60', '<ellipse cx="50" cy="30" rx="46" ry="26" fill="none" stroke="#e8f8ff" stroke-width="4"/>'), b.mid.x, b.mid.y, width * 0.600, width * 0.360);
    ring.style.zIndex = '6';
    track(ring, [[under + 300, { o: 0, s: 0.200 }], [under + 310, { o: 1 }, OUT], [5300, { s: 1.100, o: 0 }]]);
    b.say('drum-low', ...range(9, (one) => circles + one * 150 - (one * one) * 4));
    b.say('swish', cuts + 200, cuts + 1000);
    b.say('snare', tugs);
    b.say('splash', under);
    b.say('bubble', under + 350, under + 600);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5cc4e4, #1c74ac 45%, #0c3468)');
    for (const one of range(phone ? 3 : 5, (index) => index)) { const ray = p.prop('', w * ((one + 0.500) / (phone ? 3 : 5)), h * 0.130, h * 1.100, p.floor + h * 0.050); ray.style.cssText += ';background:linear-gradient(#ffffff3c, transparent 80%);transform-origin:50% 0'; track(ray, range(6, (each): Key => [each * 2000, { r: 14 + (each % 2 ? 4 : -3) + one * 2 }, SOFT])); }
    p.prop('<svg viewBox="0 0 400 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 V26 C40 10 90 30 150 20 C220 8 270 32 330 18 C360 12 386 20 400 24 V50 Z" fill="#d8bc84"/></svg>', mid, w, h * 0.110);
    for (const [index, x] of (phone ? [0.080, 0.930] : [0.050, 0.140, 0.860, 0.950]).entries()) { const weed = p.prop(svg('0 0 40 120', '<path d="M12 120 C2 96 22 80 10 56 C2 40 16 24 10 6 M28 120 C38 100 20 84 30 62 C38 46 26 36 32 24" fill="none" stroke="#1c7c5c" stroke-width="7" stroke-linecap="round"/>'), w * x, h * 0.100, h * 0.300, p.floor - h * 0.030); track(weed, range(7, (each): Key => [each * 1600, { r: (each + index) % 2 ? 5 : -5 }, SOFT])); }
    const [comes, meets, shy, forms, shape, waves] = [300, 2300, 2800, 3900, 5700, 6700];
    const L = '#1c3448';
    const big = Math.min(h * 0.560, w * 0.420);
    const body = (mood: 'calm' | 'shy' | 'glad') => svg('0 0 200 110', `<path d="M30 56 L4 22 C2 40 6 50 12 58 C6 66 4 78 10 92 Z" fill="#7c98ac" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M92 26 C98 10 108 4 122 2 C120 14 122 22 128 30 Z" fill="#7c98ac" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M24 57 C54 24 104 18 146 26 C174 32 194 46 197 58 C192 74 168 86 138 88 C94 92 52 82 24 57 Z" fill="#8caabe" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M34 62 C64 78 100 74 134 72 C160 71 182 68 195 62 C188 76 166 85 138 87 C96 90 58 80 34 62 Z" fill="#eef6fa"/><path d="M112 76 C104 92 92 104 78 106 C80 94 84 84 92 76 Z" fill="#7c98ac" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M128 44 q-4 8 0 17 M137 43 q-4 8 0 18 M146 43 q-4 8 0 18" fill="none" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/><circle cx="170" cy="47" r="9" fill="#fff" stroke="${L}" stroke-width="2.400"/><circle cx="${mood === 'shy' ? 166 : 173}" cy="${mood === 'shy' ? 51 : 47}" r="4.600" fill="#0c1420"/><circle cx="${mood === 'shy' ? 164.500 : 171.500}" cy="45" r="1.700" fill="#fff"/>${mood === 'shy' ? `<path d="M160 37 L171 34" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/><path d="M172 70 q5 -5 10 0" fill="none" stroke="${L}" stroke-width="2.800" stroke-linecap="round"/>` : `<path d="M164 67 C172 ${mood === 'glad' ? '80 188 76 191 64' : '74 184 72 190 65'}" fill="none" stroke="${L}" stroke-width="2.800" stroke-linecap="round"/>`}${mood === 'calm' ? '' : '<ellipse cx="158" cy="61" rx="7" ry="4" fill="#ff8ca4" opacity="0.800"/>'}`);
    const homeX = phone ? w * 0.270 : mid - h * 0.480;
    const homeY = p.floor - h * (phone ? 0.160 : 0.240);
    const calm = p.prop(body('calm'), homeX, big, big * 0.550, homeY);
    const small = p.prop(body('shy'), homeX, big, big * 0.550, homeY);
    const glad = p.prop(body('glad'), homeX, big, big * 0.550, homeY);
    for (const one of [calm, small, glad]) { one.style.zIndex = '4'; one.style.transformOrigin = '50% 50%'; }
    track(calm, [[comes, { x: -homeX - big, r: 0 }, OUT], [meets - 500, { x: 0, y: -h * 0.020 }, SOFT], [meets, { x: h * 0.040, o: 1 }], [meets + 1, { o: 0 }]]);
    // They are as long as its tooth. There are, however, a great many of them, and they are looking.
    track(small, [[meets, { o: 0, x: h * 0.040 }], [meets + 1, { o: 1 }, OUT], [meets + 200, { x: -h * 0.020, s: 0.900 }, SOFT], [shy, { x: -h * 0.040, s: 0.860, r: 3 }], ...range(8, (one): Key => [shy + 100 + one * 130, { x: -h * 0.040 + (one % 2 ? 2 : -2) }]), [forms + 900, { y: h * 0.020 }, SOFT], [shape, { y: 0 }, SOFT], [waves, { s: 0.900, o: 1 }], [waves + 1, { o: 0 }]]);
    track(glad, [[waves, { o: 0, s: 0.900 }], [waves + 1, { o: 1 }, OUT], [waves + 250, { s: 1.080, y: -h * 0.040 }, SOFT], [waves + 500, { s: 1, y: 0 }, SOFT], ...range(5, (one): Key => [waves + 1000 + one * 500, { r: one % 2 ? 4 : -4, y: one % 2 ? 0 : -h * 0.020 }, SOFT])]);
    const flap = (at: number) => glad.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.12)' }, { filter: 'brightness(1)' }], { delay: at, duration: 600 });
    flap(waves);
    // The points of a shark: tail, back, fin, belly, and one for the eye.
    const wide = phone ? w * 0.720 : h * 1.020;
    const tall = wide * 0.560;
    const bigX = phone ? w * 0.600 : mid + h * 0.350;
    const bigY = p.floor - h * (phone ? 0.660 : 0.560);
    const inside = (x: number, y: number) => {
      const mainBody = ((x - 0.440) / 0.400) ** 2 + ((y - 0.520) / (0.230 * (0.600 + 0.400 * Math.cos((x - 0.380) * 1.500)))) ** 2 < 1;
      const tail = x > 0.800 && x < 0.990 && Math.abs(y - 0.520) < (x - 0.780) * 2.100 && Math.abs(y - 0.520) > (x - 0.900) * 2.400;
      const back = y < 0.360 && y > 0.060 && x > 0.420 + (0.360 - y) * 0.350 && x < 0.600 - (0.360 - y) * 0.020;
      return mainBody || tail || back;
    };
    const step = phone ? 0.074 : 0.056;
    const spots: { x: number; y: number; wave?: boolean }[] = [];
    for (let row = 0; row * step * 1.250 < 1; row++) for (let col = 0; col * step < 1; col++) { const [x, y] = [col * step + (row % 2 ? step / 2 : 0), row * step * 1.250]; if (inside(x, y) && Math.hypot((x - 0.200) * 1, (y - 0.440) * 0.560) > step * 0.800) spots.push({ x, y }); }
    const finSpots = range(phone ? 5 : 9, (one) => ({ x: 0.400 + (one % 3) * step * 0.800 + Math.floor(one / 3) * step * 0.500, y: 0.760 + Math.floor(one / 3) * step * 1.300, wave: true }));
    const long = wide * step * 1.120;
    const fishArt = (color: string) => svg('0 0 60 34', `<path d="M44 17 L58 5 V29 Z" fill="${color}" stroke="#7c3c0c" stroke-width="2.600" stroke-linejoin="round"/><path d="M3 17 C10 3 34 1 48 17 C34 33 10 31 3 17 Z" fill="${color}" stroke="#7c3c0c" stroke-width="2.600"/><path d="M30 5 q-6 12 0 24" fill="none" stroke="#fff" stroke-width="4"/><circle cx="14" cy="14" r="3.400" fill="#17120f"/>`);
    for (const [index, { x, y, wave }] of [...spots, ...finSpots].entries()) {
      const fish = p.prop(fishArt(['#ff9c3c', '#ffb84c', '#ff8840'][index % 3]!), bigX + (x - 0.500) * wide, long, long * 0.570, bigY + (y - 0.500) * tall + long * 0.280);
      fish.style.zIndex = '5';
      fish.style.transformOrigin = '50% 50%';
      const own = (index * 0.755) % 1;
      const other = (index * 0.570) % 1;
      const start = { x: (w * (0.560 + own * 0.380)) - (bigX + (x - 0.500) * wide), y: p.floor - h * (0.180 + other * (phone ? 0.260 : 0.420)) - (bigY + (y - 0.500) * tall) };
      const lag = own * 700;
      const pivot = { x: 0.420, y: 0.700 };
      const swing = (angle: number) => { const a = (angle * Math.PI) / 180; const [ox, oy] = [(x - pivot.x) * wide, (y - pivot.y) * tall]; return { x: ox * Math.cos(a) - oy * Math.sin(a) - ox, y: ox * Math.sin(a) + oy * Math.cos(a) - oy, r: angle }; };
      track(fish, [[1000 + lag, { x: w * 0.700 + own * w * 0.300, y: start.y }, OUT], [2100 + lag * 0.500, start, SOFT], [2900 + lag * 0.500, { ...start, y: start.y + h * 0.020 }, SOFT], [forms + lag * 0.600, start, SOFT], [shape - 700 + lag, { x: 0, y: 0 }], ...range(wave ? 8 : 0, (one): Key => [waves - 200 + one * 400, swing(one % 2 ? 46 : 4), SOFT]), ...(wave ? [] : range(4, (one): Key => [waves + one * 800 + x * 400, { y: one % 2 ? h * 0.010 : -h * 0.006 }, SOFT]))]);
    }
    const eye = p.prop(svg('0 0 40 40', '<circle cx="20" cy="20" r="17" fill="#fff" stroke="#7c3c0c" stroke-width="3"/><circle cx="15" cy="21" r="8.500" fill="#17120f"/><circle cx="12" cy="17" r="3" fill="#fff"/>'), bigX - 0.300 * wide, wide * step * 1.300, wide * step * 1.300, bigY - 0.060 * tall + wide * step * 0.650);
    eye.style.zIndex = '6';
    eye.style.transformOrigin = '50% 50%';
    track(eye, [[shape, { s: 0 }, OUT], [shape + 250, { s: 1.150 }, SOFT], [shape + 400, { s: 1 }]]);
    for (const one of range(12, (index) => index)) { const at = 600 + one * 720; const bubble = p.prop(svg('0 0 20 20', '<circle cx="10" cy="10" r="8" fill="#ffffff30" stroke="#e8f8ff" stroke-width="2"/>'), one % 2 ? homeX + big * 0.450 : w * (0.200 + ((one * 0.618) % 1) * 0.600), h * (0.022 + (one % 3) * 0.010), h * (0.022 + (one % 3) * 0.010), p.floor - h * 0.250); bubble.style.zIndex = '3'; track(bubble, [[at, { o: 0 }], [at + 50, { o: 1 }], [Math.min(9990, at + 2200), { y: -h * 0.800, x: one % 2 ? 14 : -14 }]]); }
    p.say('drum-low', 600, 850, 1300, 1550);
    p.say('squeak', meets + 50, shy + 500);
    p.say('bubble', 1200, 2600, forms + 300, shape, 8300);
    p.say('swish', forms + 200, forms + 700);
    p.say('trumpet', shape + 200);
    p.say('hop', waves + 50);
  }],
  show: { shapes: ['bubble', 'fish', 'drop'], colors: ['#8caabe', '#ff9c3c', '#5cc4e4', '#eef6fa'] },
};
export default day;
