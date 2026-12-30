/** Independence Day: ink runs under a quill, and the tiles sign themselves off with a flourish; a cracked old bell swings without a sound, and light rolls out of it over the hills. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [ages, writes, signs, rolls] = [150, 700, 3000, 4500];
    const lines = Math.max(5, Math.min(9, b.rows));
    const band = height / (lines + 2.500);
    for (const tile of b.tiles) {
      const sheet = cover(tile, `inset:-1.500px;background:${['#f4e4bc', '#f0deb0', '#f6e8c6'][(tile.row * 3 + tile.col * 5) % 3]!}`);
      const at = ages + (Math.hypot(tile.dx, tile.dy) / Math.hypot(width, height)) * 500;
      track(sheet, [[at, { o: 0 }], [at + 260, { o: 1 }]]);
      // At the end it is rolled up from the foot, and carried off to be read aloud.
      const up = rolls + (1 - (tile.y - top) / height) * 620;
      track(tile.el, [[up, { o: 1 }], [up + 1, { o: 0 }]]);
    }
    const unit = 100 / width;
    const deep = height * unit;
    const ink = (d: string, wide: number, delay: number, duration: number, long: number) => `<path class="ink" data-at="${delay}" data-ms="${duration}" data-long="${long}" d="${d}" fill="none" stroke="#3c2a1c" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${long} ${long * 2}" stroke-dashoffset="${long + 2}"/>`;
    const step = band * unit;
    const eachLine = (signs - writes) / lines;
    const text = range(lines, (line) => {
      const y = step * (line + 1.200);
      const end = line === lines - 1 ? 62 : 92;
      const from = line === 0 ? 16 : 8;
      const count = Math.round((end - from) / 2.200);
      const d = `M${from} ${y.toFixed(1)}${range(count, (one) => { const tall = ((one * 7 + line * 5) % 6 === 0 ? 0.560 : 0.260) * step; return (one * 5 + line) % 9 === 8 ? ` m2.200 0` : ` q0.300 ${(-tall * 2).toFixed(2)} 1.100 ${(-tall * 0.300).toFixed(2)} q0.500 ${(tall * 0.900).toFixed(2)} 1.100 ${(tall * 0.300).toFixed(2)}`; }).join('')}`;
      return ink(d, 0.900, writes + line * eachLine, eachLine * 0.960, 420);
    }).join('');
    const sy = deep - step * 1.150;
    const flourish = `M16 ${sy.toFixed(1)} c4 -${(step * 1.200).toFixed(1)} 12 -${(step * 1.200).toFixed(1)} 9 0 c-2 ${(step * 0.700).toFixed(1)} -10 ${(step * 0.500).toFixed(1)} -6 -${(step * 0.200).toFixed(1)} c4 -${(step * 0.600).toFixed(1)} 12 -${(step * 0.300).toFixed(1)} 15 0 c2 -${(step * 0.900).toFixed(1)} 8 -${(step * 0.700).toFixed(1)} 6 0 c4 -${(step * 1.100).toFixed(1)} 9 -${(step * 0.800).toFixed(1)} 7 0 c5 -${(step * 0.500).toFixed(1)} 9 ${(step * 0.400).toFixed(1)} 13 -${(step * 0.300).toFixed(1)} c12 -${(step * 0.900).toFixed(1)} 26 ${(step * 0.200).toFixed(1)} 8 ${(step * 0.500).toFixed(1)} c-20 ${(step * 0.500).toFixed(1)} -46 ${(step * 0.300).toFixed(1)} -56 ${(step * 0.100).toFixed(1)}`;
    const script = b.prop(`<svg viewBox="0 0 100 ${deep.toFixed(1)}" aria-hidden="true">${text}${ink(flourish, 1.500, signs + 150, 1000, 320)}</svg>`, b.mid.x, b.mid.y, width, height);
    script.style.zIndex = '5';
    for (const path of script.querySelectorAll<SVGPathElement>('.ink')) { const long = Number(path.dataset.long) + 2; path.animate([{ strokeDashoffset: long }, { strokeDashoffset: long * 0.050 }], { delay: Number(path.dataset.at), duration: Number(path.dataset.ms), fill: 'both' }); }
    script.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { delay: rolls, duration: 620, fill: 'forwards' });
    const tall = Math.min(height * 0.360, 190);
    const quill = b.prop(svg('0 0 80 120', '<path d="M4 118 L14 92" stroke="#24180c" stroke-width="4" stroke-linecap="round"/><path d="M12 96 C10 60 30 20 74 2 C76 40 58 78 22 94 Z" fill="#fff" stroke="#5c5c74" stroke-width="2.600" stroke-linejoin="round"/><path d="M13 96 C24 62 46 30 72 5 M26 70 L44 72 M36 52 L56 52 M48 36 L66 32 M22 74 L18 58 M34 54 L30 40" fill="none" stroke="#a8a8c0" stroke-width="2.200" stroke-linecap="round"/>'), 0, 0, tall * 0.667, tall);
    quill.style.zIndex = '7';
    quill.style.transformOrigin = '5% 98%';
    const nib = (x: number, y: number) => ({ x: left + (x / 100) * width + tall * 0.300, y: top + y / unit - tall * 0.480 });
    const strokes: Key[] = [[writes - 350, { x: b.view.width + tall, y: top }, OUT]];
    for (const line of range(lines, (one) => one)) { const y = step * (line + 1.200); const at = writes + line * eachLine; const end = line === lines - 1 ? 62 : 92; const from = line === 0 ? 16 : 8; strokes.push([at, { ...nib(from, y), r: 0 }], ...range(6, (one): Key => [at + eachLine * 0.880 * ((one + 1) / 6), { ...nib(from + (end - from) * ((one + 1) / 6), y - (one % 2 ? 0 : step * 0.250)), r: one % 2 ? 4 : -4 }])); }
    for (const [part, x, up] of [[0, 16, 0], [0.120, 24, 0.700], [0.300, 38, 0], [0.450, 52, 0.500], [0.620, 72, 0.200], [0.740, 86, 0.500], [0.840, 74, -0.300], [1, 20, -0.350]] as const) strokes.push([signs + 150 + part * 1000, { ...nib(x, sy - up * step), r: up * 10 }, SOFT]);
    strokes.push([rolls - 250, { r: 0 }, IN], [rolls + 300, { x: b.view.width + tall, y: top - tall, r: 40 }]);
    held(b, quill, 6, [0.2, 0.72], -50, strokes);
    const roll = b.prop('<div style="position:absolute;inset:0;border-radius:99px;background:linear-gradient(#fff6dc, #ecd49c 45%, #b8904c);border:2px solid #6c4c1c;box-sizing:border-box"></div><div style="position:absolute;left:44%;width:12%;top:-6%;height:112%;background:#c43c44;border:2px solid #5c1420;box-sizing:border-box"></div>', b.mid.x, top + height, width * 1.060, Math.max(24, height * 0.065));
    roll.style.zIndex = '8';
    track(roll, [[rolls - 200, { y: b.view.height * 0.300, sy: 0.500 }, OUT], [rolls, { y: 0 }], [rolls + 620, { y: -height, sy: 1.200 }, IN], [5520, { y: -b.view.height - 60 }]]);
    b.say('swish', ...range(lines, (one) => writes + one * eachLine));
    b.say('squeak', signs + 700);
    b.say('stamp', rolls - 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#0c1438, #2c3470 70%, #5c5488)');
    const span = Math.min(w, h * 1.700);
    const day2 = p.sky('linear-gradient(#5c9cdc, #ffe0a8 72%, #ffc88c)');
    day2.style.isolation = 'isolate';
    const swings = [1900, 3300, 4700, 6100];
    track(day2, [[swings[0]! - 300, { o: 0 }], ...swings.map((at, index): Key[] => [[at, {}, OUT], [at + 700, { o: 0.180 + index * 0.270 }]]).flat()]);
    // The hills lie one behind the other, and each has to wait for its turn.
    const ridges = [
      ['M0 100 V40 C50 16 100 30 150 22 C210 10 250 34 310 18 C350 10 380 22 400 16 V100 Z', 0.500, '#3c4474', '#a8b8dc'],
      ['M0 100 V30 C70 50 120 14 190 26 C260 40 320 12 400 34 V100 Z', 0.400, '#2c3860', '#8cbc8c'],
      ['M0 100 V26 C60 10 140 44 220 24 C290 8 350 34 400 20 V100 Z', 0.270, '#1c2848', '#6cac5c'],
    ] as const;
    for (const [index, [d, tall, dark, light]] of ridges.entries()) for (const lit of [false, true]) {
      const hill = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="${lit ? light : dark}"/></svg>`, mid, w, h * tall);
      if (lit) hill.animate(range(5, (one) => ({ clipPath: `circle(${one ? 14 + one * 26 : 0}% at 50% 0%)`, easing: 'ease-out' })), { delay: swings[0]! + 200 + (2 - index) * 180, duration: 5600, fill: 'both' });
    }
    // Small houses, and a light goes on in each as it gets to them.
    for (const one of range(phone ? 6 : 13, (each) => each)) {
      const count = phone ? 6 : 13;
      const x = ((one + 0.500) / count) * w;
      const far = Math.abs(x - mid) / (w / 2);
      if (Math.abs(x - mid) < h * 0.120) continue;
      const size = h * (0.070 + (one % 3) * 0.012);
      const house = p.prop(svg('0 0 40 40', '<path d="M6 38 V18 L20 5 L34 18 V38 Z" fill="#f4ecdc" stroke="#2c2440" stroke-width="2.600" stroke-linejoin="round"/><path d="M3 20 L20 4 L37 20" fill="none" stroke="#b8443c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 22 H26 V34 H14 Z" fill="#34304c"/><path class="light" d="M14 22 H26 V34 H14 Z" fill="#ffe47c"/>'), x, size, size, p.floor - h * (0.130 + ((one * 5) % 4) * 0.020));
      house.style.filter = 'brightness(0.55)';
      const at = swings[Math.min(3, 1 + Math.floor(far * 3))]! + 350 + far * 200;
      house.animate([{ filter: 'brightness(0.55)' }, { filter: 'brightness(1)' }], { delay: at, duration: 500, fill: 'both' });
      house.querySelector('.light')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: at, duration: 150, fill: 'both' });
      p.say('coin', at);
    }
    // Between two posts, under a beam: a bell with a crack in it, which has not been rung for a long time.
    const size = h * (phone ? 0.420 : 0.460);
    const hang = p.floor - h * 0.720;
    const frame = p.prop(svg('0 0 140 120', '<path d="M18 118 L26 14 M122 118 L114 14" stroke="#24140c" stroke-width="13" stroke-linecap="round"/><path d="M18 118 L26 14 M122 118 L114 14" stroke="#8c5c34" stroke-width="8" stroke-linecap="round"/><path d="M8 6 C40 0 100 0 132 6 V20 C100 14 40 14 8 20 Z" fill="#8c5c34" stroke="#24140c" stroke-width="3" stroke-linejoin="round"/>'), mid, size * 1.500, p.floor - h * 0.080 - hang + h * 0.050, p.floor - h * 0.080);
    frame.style.zIndex = '3';
    frame.firstElementChild!.setAttribute('preserveAspectRatio', 'none');
    const bell = p.prop(svg('0 0 100 110', '<path d="M42 4 H58 V16 H42 Z" fill="#7c5c34" stroke="#24140c" stroke-width="3"/><circle cx="50" cy="99" r="8" fill="#6c4c24" stroke="#24140c" stroke-width="3"/><path d="M28 28 C30 14 70 14 72 28 C74 56 78 72 94 88 C96 94 92 97 88 97 H12 C8 97 4 94 6 88 C22 72 26 56 28 28 Z" fill="#c0904c" stroke="#3c2410" stroke-width="3.400" stroke-linejoin="round"/><path d="M29 34 H71 M28 40 H72 M14 84 H86 M20 77 H80" stroke="#7c5420" stroke-width="2.600"/><path d="M36 30 C36 50 32 68 24 80" fill="none" stroke="#f0d090" stroke-width="5" stroke-linecap="round"/><path d="M62 96 L59 86 L64 76 L58 66 L61 56" fill="none" stroke="#24140c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path class="gold" d="M62 96 L59 86 L64 76 L58 66 L61 56" fill="none" stroke="#fff0a0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'), mid, size * 0.909, size, hang + size);
    bell.style.zIndex = '4';
    bell.style.transformOrigin = '50% 4%';
    bell.querySelector('.gold')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: swings[0]!, duration: 600, fill: 'both' });
    const wide = [10, 16, 21, 25];
    track(bell, [[900, { r: 0 }, SOFT], ...swings.map((at, index): Key[] => [[at - 650, { r: -(wide[index]! * 0.800) }, SOFT], [at, { r: wide[index]! }, SOFT]]).flat(), [6800, { r: -20 }, SOFT], [7500, { r: 15 }, SOFT], [8200, { r: -10 }, SOFT], [8900, { r: 6 }, SOFT], [9600, { r: 0 }]]);
    // Not a sound. But it can be seen a long way off.
    for (const [index, at] of swings.entries()) for (const part of [0, 1]) {
      const ring = p.prop('<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="none" stroke="#fff0a8" stroke-width="7" opacity="0.850"/><circle cx="100" cy="100" r="80" fill="none" stroke="#ffd45c" stroke-width="3" opacity="0.700"/></svg>', mid, size, size, hang + size * 1.200);
      ring.style.zIndex = '2';
      ring.style.transformOrigin = '50% 50%';
      track(ring, [[at + part * 220, { s: 0.300, o: 0 }], [at + part * 220 + 60, { o: 1 }, OUT], [at + part * 220 + 1700, { s: (w / size) * (0.800 + index * 0.300) + 1, o: 0 }]]);
    }
    for (const one of range(phone ? 8 : 16, (each) => each)) {
      const bird = p.prop(svg('0 0 40 20', '<path d="M2 12 C8 2 16 4 20 12 C24 4 32 2 38 12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'), mid, h * 0.060, h * 0.030, hang + size * 0.700);
      const at = swings[2]! + 100 + one * 90;
      const side = one % 2 ? 1 : -1;
      track(bird, [[at, { o: 0, s: 0.500 }], [at + 60, { o: 1 }, OUT], ...range(6, (step): Key => [at + 350 + step * 330, { x: side * (step + 1) * span * (0.075 + (one % 4) * 0.012), y: -h * 0.030 * (step + 1) + (one % 3) * h * 0.060, sy: step % 2 ? 1 : 0.350, s: 1 }, SOFT])]);
    }
    p.say('hum', ...swings);
    p.say('gust', swings[0]!, swings[2]!);
    p.say('fife', swings[1]! + 400, swings[3]! + 500);
    p.say('snare', swings[3]! + 500, swings[3]! + 1000);
  }],
  show: { fire: true, shapes: ['star', 'paper', 'spark'], colors: ['#e8404c', '#fff', '#3c6cc8', '#ffd45c'] },
};
export default day;
