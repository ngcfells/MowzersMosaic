/** Lammas: a scythe goes through the rows, and they fall in sheaves and are bound; grain, mill, flour, dough: a loaf goes down a hill of steps and is broken at the bottom. */
import { IN, OUT, SOFT, cover, headSvg, held, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const EAR = (x: number, lean: number) => `<path d="M${x} 41 Q${x + lean / 2} 20 ${x + lean} 6" fill="none" stroke="#a87418" stroke-width="2"/>${[0, 1, 2, 3].map((one) => `<ellipse cx="${x + lean * (0.900 - one * 0.110) - 2.400}" cy="${7 + one * 5}" rx="2.300" ry="3.600" fill="#f4c040" stroke="#a87418" stroke-width="0.900" transform="rotate(-24 ${x + lean * (0.900 - one * 0.110) - 2.400} ${7 + one * 5})"/><ellipse cx="${x + lean * (0.900 - one * 0.110) + 2.400}" cy="${7 + one * 5}" rx="2.300" ry="3.600" fill="#ffd45c" stroke="#a87418" stroke-width="0.900" transform="rotate(24 ${x + lean * (0.900 - one * 0.110) + 2.400} ${7 + one * 5})"/>`).join('')}`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const [ripens, cuts, ends] = [150, 1000, 4000];
    const bands = Math.min(b.rows, 4);
    const each = (ends - cuts) / bands;
    const sheaves = Math.max(2, Math.min(4, Math.round(b.cols / 5)));
    const bandOf = (row: number) => Math.min(bands - 1, Math.floor((row / b.rows) * bands));
    const bandY = (band: number) => top + ((band + 0.500) / bands) * height;
    for (const tile of b.tiles) {
      const own = b.random();
      const wheat = cover(tile, 'inset:-1px;overflow:visible;background:#d8a83c', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">${EAR(9, 3 + own * 3)}${EAR(21, 2 + own * 4)}${EAR(33, 3)}</svg>`);
      track(wheat, [[ripens + own * 350, { o: 0 }], [ripens + own * 350 + 250, { o: 1 }]]);
      const band = bandOf(tile.row);
      const way = band % 2 ? -1 : 1;
      const part = way > 0 ? (tile.x - left) / width : (right - tile.x) / width;
      const at = cuts + band * each + part * each * 0.720;
      // Cut, it lies down the way the blade went. Then many are one.
      const group = Math.min(sheaves - 1, Math.floor(((tile.x - left) / width) * sheaves));
      const sx = left + ((group + 0.500) / sheaves) * width;
      const bound = cuts + (band + 1) * each + 60;
      const fan = ((tile.x - sx) / (width / sheaves)) * 2;
      // Tied in the middle: it spreads at the top, and a little at the foot.
      const v = own * 2 - 1;
      const [bx, by] = [sx - tile.x + fan * b.size * (0.250 + (v < 0 ? 0.750 : 0.350) * Math.abs(v)), v * b.size * 1.150 - b.size * 0.300];
      const off = 4350 + band * 90 + group * 70;
      track(tile.el, [[at, { r: 0 }, OUT], [at + 170, { r: way * 74, y: b.size * 0.300 }], [Math.max(at + 180, bound), {}, SOFT], [Math.max(at + 180, bound) + 260, { x: bx, y: bandY(band) - tile.y + by, r: fan * (v < 0 ? 26 : -16) * Math.abs(v), s: 0.950 }], [Math.max(at + 460, off), {}, OUT], [Math.max(at + 460, off) + 150, { y: bandY(band) - tile.y + by - b.size * 0.700 }, IN], [Math.max(at + 460, off) + 800, { y: b.view.height - tile.y + b.size * 2 }]]);
    }
    for (const band of range(bands, (index) => index)) for (const group of range(sheaves, (index) => index)) {
      const at = cuts + (band + 1) * each + 330;
      const off = 4350 + band * 90 + group * 70;
      const x = left + ((group + 0.500) / sheaves) * width;
      const rope = b.prop(svg('0 0 60 24', '<path d="M4 8 C18 15 42 15 56 8 L56 16 C42 23 18 23 4 16 Z" fill="#c8503c" stroke="#54140c" stroke-width="2.400" stroke-linejoin="round"/><path d="M30 14 L20 3 M30 14 L41 3" stroke="#54140c" stroke-width="5" stroke-linecap="round"/><path d="M30 14 L20 3 M30 14 L41 3" stroke="#c8503c" stroke-width="2.600" stroke-linecap="round"/>'), x, bandY(band) + b.size * 0.200, b.size * 1.500, b.size * 0.600);
      track(rope, [[at, { s: 1.800, o: 0 }, OUT], [at + 130, { s: 1, o: 1 }], [Math.max(at + 131, off), { y: 0 }, OUT], [Math.max(at + 131, off) + 150, { y: -b.size * 0.700 }, IN], [Math.max(at + 131, off) + 800, { y: b.view.height - bandY(band) + b.size * 2 }]]);
      b.say('tok', at + 40);
    }
    const long = Math.max(70, Math.min(width * 0.360, 150));
    const scythe = b.prop(svg('0 0 120 90', '<path d="M92 4 L58 78" stroke="#4c2c10" stroke-width="8" stroke-linecap="round"/><path d="M92 4 L58 78" stroke="#b87c40" stroke-width="4.600" stroke-linecap="round"/><path d="M82 26 L94 32" stroke="#4c2c10" stroke-width="6" stroke-linecap="round"/><path d="M62 72 C40 58 18 60 4 74 C22 70 42 74 58 84 Z" fill="#dce4ec" stroke="#34404c" stroke-width="2.600" stroke-linejoin="round"/>'), left, bandY(0), long, long * 0.750);
    scythe.style.zIndex = '6';
    scythe.style.transformOrigin = '76% 5%';
    held(b, scythe, 0, [0.71, 0.21], 180, [[cuts - 400, { x: -width, sx: -1, y: 0, r: 0 }, OUT], ...range(bands, (band): Key[] => {
      const way = band % 2 ? -1 : 1;
      const at = cuts + band * each;
      const y = bandY(band) - bandY(0) - b.size * 0.300;
      const from = way > 0 ? 0 : width;
      return [[at - 60, { x: from - way * long * 0.300, y, sx: -way }], ...range(5, (step): Key => [at + (step + 0.500) * each * 0.150, { x: from + way * width * ((step + 0.700) / 5), r: (step % 2 ? 1 : -1) * 16 * way }, SOFT]), [at + each * 0.800, { x: from + way * (width + long * 0.300), r: 0 }]];
    }).flat(), [ends + 300, { y: height * 0.900, o: 1 }, IN], [ends + 700, { x: b.view.width, y: 0 }]]);
    b.say('swish', ...range(bands, (band) => [cuts + band * each, cuts + band * each + each * 0.300, cuts + band * each + each * 0.600]).flat());
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#ffd890, #fff4d4)');
    p.prop(hills('#e4b450', '#f0cc74'), mid, w, h * 0.420);
    const span = Math.min(w, h * 1.500);
    const L = '#4c2c10';
    const S = `stroke="${L}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"`;
    // Five steps, and on each of them it becomes something else.
    const count = 5;
    const deep = span * 0.172;
    const lastWide = span - deep * 4;
    const topOf = (step: number) => p.floor - h * (0.560 - step * 0.115);
    const xOf = (step: number) => (step === 4 ? mid + span / 2 - lastWide / 2 : mid - span / 2 + (step + 0.500) * deep);
    for (const step of range(count, (index) => index)) {
      const high = p.floor - topOf(step);
      const box = p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 V100 H0 Z" fill="${step % 2 ? '#d0a878' : '#dcb888'}"/><path d="M0 0 H100" stroke="${L}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M0 0 V100" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, step === 0 ? (xOf(0) + deep / 2) / 2 : step === count - 1 ? (xOf(step) - lastWide / 2 + w) / 2 : xOf(step), step === 0 ? xOf(0) + deep / 2 : step === count - 1 ? w - (xOf(step) - lastWide / 2) : deep + 1, high);
      box.style.zIndex = '2';
    }
    const size = Math.min(deep * 0.850, h * 0.220);
    const at = [500, 1900, 3500, 4900, 6300];
    const place = (html: string, step: number, wide: number, tall: number, order = '4', dx = 0) => { const one = p.prop(html, xOf(step) + dx, wide, tall, topOf(step)); one.style.zIndex = order; return one; };
    // The mill: two stones, and the grain goes in at the eye of the upper one.
    const mill = place(svg('0 0 100 80', `<path d="M8 50 C8 42 92 42 92 50 V72 C92 80 8 80 8 72 Z" fill="#a8a4a0" ${S}/><g class="stone"><path d="M14 26 C14 16 86 16 86 26 V44 C86 52 14 52 14 44 Z" fill="#c4c0bc" ${S}/><ellipse cx="50" cy="25" rx="36" ry="8" fill="#d8d4d0" ${S}/><ellipse cx="50" cy="25" rx="9" ry="3" fill="#4c4844"/></g><path d="M76 24 V4" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`), 1, size * 1.150, size * 0.920);
    mill.querySelector('.stone')!.animate(range(9, (one) => ({ transform: `translateX(${one % 2 ? 2 : -2}px)` })), { delay: at[1]! + 420, duration: 900 });
    // Grain: a handful, out of a sheaf that stands at the top.
    place(svg('0 0 60 90', `${range(5, (one) => `<path d="M30 60 Q${22 + one * 4} 40 ${10 + one * 10} 14" fill="none" stroke="#a87418" stroke-width="3"/><ellipse cx="${10 + one * 10}" cy="${13 - (one % 2) * 4}" rx="5" ry="11" fill="#f4c040" stroke="#a87418" stroke-width="1.800"/>`).join('')}<path d="M18 88 L27 58 H33 L43 88 Z" fill="#e8b440" stroke="#a87418" stroke-width="2.200"/><path d="M23 56 H37 V64 H23 Z" fill="#c8503c" ${S}/>`), 0, size * 0.800, size * 1.200, '3', -deep * 0.180);
    const hop = (thing: HTMLElement, step: number, from: number, lands: number, keys: Key[] = []) => { thing.style.zIndex = '5'; track(thing, [[from - 1, { x: xOf(step - 1) - xOf(step), y: topOf(step - 1) - topOf(step), o: 0 }], [from, { o: 1 }, OUT], [from + (lands - from) * 0.400, { x: (xOf(step - 1) - xOf(step)) * 0.550, y: topOf(step - 1) - topOf(step) - h * 0.090, r: 160 }, IN], [lands, { x: 0, y: 0, r: 360 }, OUT], ...keys]); };
    for (const one of range(9, (index) => index)) { const from = at[0]! + 200 + one * 70; const grain = p.prop(svg('0 0 12 18', '<ellipse cx="6" cy="9" rx="4.600" ry="7.600" fill="#f4c040" stroke="#a87418" stroke-width="1.600"/>'), xOf(1), h * 0.022, h * 0.034, topOf(1) - size * 0.680); hop(grain, 1, from, from + 700, [[from + 720, { s: 0.200 }], [from + 721, { o: 0 }]]); }
    // Flour comes down from the mill to the third step, as snow does, into a bowl.
    for (const one of range(24, (index) => index)) { const from = at[1]! + 500 + one * 40; const puff = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.200" fill="#fff" stroke="#e4d4b4" stroke-width="0.800"/></svg>', xOf(2) + (((one * 0.755) % 1) - 0.500) * size * 0.500, h * 0.022, h * 0.022, topOf(2) - size * 0.300); hop(puff, 2, from, from + 600, [[from + 610, { o: 0 }]]); }
    const heap = place(svg('0 0 80 40', `<path d="M8 38 C18 30 28 6 40 5 C52 6 62 30 72 38 Z" fill="#fffdf6" stroke="#c8b48c" stroke-width="2.400" stroke-linejoin="round"/>`), 2, size * 0.900, size * 0.450);
    track(heap, [[at[1]! + 900, { s: 0 }, OUT], [at[1]! + 1600, { s: 1 }], [at[2]! + 100, { s: 1 }, SOFT], [at[2]! + 500, { sx: 0.700, sy: 1.300 }], [at[2]! + 501, { o: 0 }]]);
    // Two paws see to the dough.
    const dough = svg('0 0 80 50', `<path d="M6 40 C4 20 22 8 42 8 C62 8 78 22 74 40 C70 50 12 50 6 40 Z" fill="#fff0cc" stroke="#b8905c" stroke-width="2.600"/><path d="M22 24 q8 -6 16 -4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`);
    const lump = place(dough, 2, size * 0.850, size * 0.530, '5');
    track(lump, [[at[2]! + 499, { o: 0 }], [at[2]! + 500, { o: 1, sx: 0.800, sy: 1.100 }, SOFT], ...range(4, (one): Key => [at[2]! + 620 + one * 150, { sx: one % 2 ? 0.900 : 1.200, sy: one % 2 ? 1.150 : 0.720 }, SOFT]), [at[2]! + 1250, { sx: 1, sy: 1 }], [at[2]! + 1300, { o: 0 }]]);
    const rolling = p.prop(dough, xOf(3), size * 0.850, size * 0.530, topOf(3));
    hop(rolling, 3, at[2]! + 1299, at[3]!, [[at[3]! + 90, { sx: 1.200, sy: 0.700 }, SOFT], [at[3]! + 220, { sx: 1, sy: 1 }], [at[3]! + 420, { o: 1 }], [at[3]! + 421, { o: 0 }]]);
    // An oven door, open and shut, and what was pale is brown.
    const oven = place(svg('0 0 100 90', `<path d="M4 88 V44 C4 14 96 14 96 44 V88 Z" fill="#c86c4c" ${S}/><path d="M22 88 V54 C22 34 78 34 78 54 V88 Z" fill="#2c1408" ${S}/><path d="M28 86 C32 66 40 78 44 62 C52 74 60 60 64 74 C70 70 72 80 72 86 Z" fill="#ff9c2c"/><path d="M8 40 H20 M10 60 H18 M82 56 H92 M80 36 H90 M44 24 H56" stroke="#8c3c24" stroke-width="3" stroke-linecap="round"/>`), 3, size * 1.120, size * 1.010, '3');
    track(oven, [[0, {}], [at[3]! + 420, { sx: 1, sy: 1 }, SOFT], [at[3]! + 650, { sx: 1.080, sy: 0.950 }, SOFT], [at[3]! + 880, { sx: 0.960, sy: 1.060 }, SOFT], [at[3]! + 1000, { sx: 1, sy: 1 }]]);
    const half = (side: -1 | 1) => svg('0 0 100 60', `<g transform="${side > 0 ? 'translate(100 0) scale(-1 1)' : ''}"><path d="M50 8 C24 4 4 20 6 40 C8 54 24 56 50 55 L46 44 L52 34 L45 22 Z" fill="#c87c34" stroke="${L}" stroke-width="2.800" stroke-linejoin="round"/><path d="M50 10 L45 22 L52 34 L46 44 L50 54 L56 46 L58 34 L54 20 Z" fill="#fff0cc" stroke="${L}" stroke-width="2" stroke-linejoin="round"/><path d="M18 24 L30 14 M24 36 L40 18" stroke="#fce0a4" stroke-width="4.600" stroke-linecap="round"/></g>`);
    const big = Math.min(lastWide * 0.720, h * 0.300);
    const whole = p.prop(svg('0 0 100 60', `<path d="M6 40 C4 18 26 6 50 6 C74 6 96 18 94 40 C92 56 8 56 6 40 Z" fill="#c87c34" ${S}/><path d="M22 28 L34 14 M40 28 L54 10 M60 30 L74 14" stroke="#fce0a4" stroke-width="5" stroke-linecap="round"/>`), xOf(4), big, big * 0.600, topOf(4));
    const broken = at[4]! + 1000;
    hop(whole, 4, at[3]! + 1000, at[4]!, [[at[4]! + 100, { sy: 0.800 }, SOFT], [at[4]! + 230, { sy: 1 }], [broken - 250, { r: 360 }, SOFT], [broken - 170, { r: 356 }, SOFT], [broken - 90, { r: 364 }, SOFT], [broken, { r: 360 }], [broken + 1, { o: 0 }]]);
    for (const side of [-1, 1] as const) { const part = place(half(side), 4, big, big * 0.600, '5'); track(part, [[broken - 1, { o: 0 }], [broken, { o: 1 }, OUT], [broken + 260, { x: side * big * 0.170, r: side * 14 }]]); }
    for (const one of range(3, (index) => index)) { const steam = p.prop(svg('0 0 20 60', '<path d="M10 58 C0 44 20 32 10 18 C6 12 10 6 12 2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'), xOf(4) + (one - 1) * big * 0.160, h * 0.040, h * 0.120, topOf(4) - big * 0.420); steam.style.zIndex = '4'; const from = broken + 100 + one * 160; track(steam, [[from, { o: 0, y: h * 0.040 }], [from + 300, { o: 0.900 }], [from + 1600, { o: 0, y: -h * 0.110 }]]); }
    // Bread is for more than one: they come up over the edge of the last step.
    for (const [index, paint] of [0, 5, 2].entries()) { const face = Math.min(lastWide * 0.270, h * 0.120); const head = p.prop(headSvg(paint, 'happy'), xOf(4) + (index - 1) * face * 1.020, face * 1.150, face, p.floor + 2); head.style.zIndex = '6'; const from = broken + 250 + index * 170; track(head, [[from, { y: face * 1.200, o: 0 }], [from + 1, { o: 1 }, OUT], [from + 300, { y: -face * 0.100 }, SOFT], [from + 420, { y: 0 }, SOFT], [9200 + index * 90, { r: 0 }, SOFT], [9500 + index * 90, { r: index % 2 ? 7 : -7 }]]); }
    const sun = p.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#fff0a8"/></svg>', mid + span * (phone ? 0.260 : 0.300), h * 0.200, h * 0.200, p.floor - h * 0.690);
    track(sun, [[0, { y: h * 0.050 }, SOFT], [10000, { y: 0 }]]);
    p.say('rattle', at[0]! + 300, at[1]! + 500);
    p.say('rumble', at[1]! + 600);
    p.say('thud', at[2]! + 650, at[2]! + 950, at[3]!, at[4]!);
    p.say('crackle', at[3]! + 500, broken);
    p.say('fiddle', broken + 500);
    p.voice('trill1', broken + 600);
  }],
  show: { shapes: ['leaf', 'star', 'dot'], colors: ['#f4c040', '#c87c34', '#c8503c', '#fff0cc'] },
};
export default day;
