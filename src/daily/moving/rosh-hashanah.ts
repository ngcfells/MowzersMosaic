/** Rosh Hashanah: a pomegranate opens, and its seeds are more than anyone can count; a great book is opened to a clean page, and a warm light writes on it. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#4c2030';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [closes, splits, opens, pours] = [60, 1500, 1900, 2900];
    // The whole board in one fruit. It is opened the way it is done at home: a lid is cut round the crown and lifted off.
    const [fw, fh] = [Math.min(width * 1.260, b.view.width * 1.120), height * 1.200];
    const CUT = 'L186 62 L172 74 L156 60 L140 74 L124 60 L108 74 L92 60 L76 74 L60 60 L44 74 L28 60 L14 70';
    const freckles = (from: number, till: number, count: number) => range(count, (one) => `<circle cx="${(34 + ((one * 0.755) % 1) * 132).toFixed(1)}" cy="${(from + ((one * 0.570) % 1) * (till - from)).toFixed(1)}" r="${1 + (one % 3) * 0.500}" fill="${one % 4 ? '#e88c74' : '#8c2438'}"/>`).join('');
    const LID = `<path d="M78 24 L62 -4 L82 6 L90 -10 L100 4 L110 -10 L118 6 L138 -4 L122 24 Z" fill="#d85c54" ${S} vector-effect="non-scaling-stroke"/><path d="M14 70 C28 34 62 18 100 20 C138 18 172 34 186 62 ${CUT} Z" fill="#c43c50" ${S} vector-effect="non-scaling-stroke"/><path d="M40 50 C52 38 66 32 82 30" fill="none" stroke="#e87c84" stroke-width="6" stroke-linecap="round" opacity="0.800"/>${freckles(32, 54, 9)}`;
    const RIND = `<path d="M14 70 C8 84 5 98 5 112 C8 168 54 197 100 197 C146 197 192 168 195 112 C195 94 192 76 186 62 ${CUT} Z" fill="#c43c50" ${S} vector-effect="non-scaling-stroke"/><path d="M18 92 C14 122 22 144 38 160" fill="none" stroke="#e87c84" stroke-width="6" stroke-linecap="round" opacity="0.800"/>${freckles(84, 176, 26)}`;
    for (const side of [-1, 1]) {
      const half = b.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true">${side < 0 ? LID : RIND}</svg>`, b.mid.x, b.mid.y, fw, fh);
      half.style.zIndex = side < 0 ? '7' : '6';
      const away = side * (b.view.height * 0.500 + fh);
      track(half, [[closes, { o: 1, y: away, r: 0 }, OUT], [closes + 900, { y: 0 }], [splits, { y: 0 }, SOFT], [splits + 150, { y: side < 0 ? -fh * 0.015 : 0, r: side < 0 ? 2 : 0 }, SOFT], [splits + 300, { y: side < 0 ? -fh * 0.006 : 0, r: 0 }], [opens, { y: side < 0 ? -fh * 0.006 : 0 }, IN], [opens + 900, { y: away, r: side < 0 ? 14 : 0 }]]);
    }
    const pith = b.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M100 20 C50 4 4 50 6 112 C8 168 54 196 100 196 C146 196 192 168 194 112 C196 50 150 4 100 20 Z" fill="#fce8c4" stroke="#c43c50" stroke-width="7" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, b.mid.y, fw, fh);
    pith.style.zIndex = '1';
    track(pith, [[closes + 900, { o: 0 }], [closes + 901, { o: 1 }], [4500, { o: 1 }], [5200, { o: 0 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const seed = cover(tile, 'inset:0', svg('0 0 60 60', `<path d="M30 4 C44 10 56 28 52 42 C48 56 12 56 8 42 C4 28 16 10 30 4 Z" fill="${['#c4203c', '#d83850', '#b01c38'][(tile.row + tile.col * 2) % 3]!}" stroke="#7c1428" stroke-width="3"/><path d="M20 26 C22 20 26 16 30 14" fill="none" stroke="#ffc4cc" stroke-width="5" stroke-linecap="round"/>`));
      track(seed, [[closes + 850, { o: 0 }], [closes + 851, { o: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: closes + 860, duration: 40, fill: 'forwards' });
      const [u, v] = [(tile.dx / width) * 2, (tile.dy / height) * 2];
      const inside = { x: u * Math.sqrt(1 - (v * v) / 2) * fw * 0.460 - tile.dx, y: v * Math.sqrt(1 - (u * u) / 2) * fh * 0.450 - tile.dy + fh * 0.025, r: (own - 0.500) * 80 };
      const go = pours + (1 - tile.row / b.rows) * 700 + own * 350;
      track(tile.el, [[closes + 870, { x: 0, y: 0, r: 0, s: 1 }], [closes + 880, { ...inside, s: 0.950 }], [opens + 200 + own * 300, { s: 0.950 }, SOFT], [opens + 450 + own * 300, { s: 1.120 }, SOFT], [opens + 700 + own * 250, { s: 1 }], [go, { ...inside }, IN], [go + 750, { x: inside.x * 0.600 + (own - 0.500) * width * 0.250, y: b.view.height - tile.y + b.size * 2, r: inside.r + (own - 0.500) * 400 }]]);
      tile.el.style.zIndex = '3';
    }
    // More than that. More than anyone has counted yet.
    for (const one of range(44, (index) => index)) { const at = pours + 500 + one * 30; const x = b.mid.x + (((one * 0.755) % 1) - 0.500) * width * 0.900; const more = b.prop(svg('0 0 60 60', '<path d="M30 4 C44 10 56 28 52 42 C48 56 12 56 8 42 C4 28 16 10 30 4 Z" fill="#d83850" stroke="#7c1428" stroke-width="3"/><path d="M20 26 C22 20 26 16 30 14" fill="none" stroke="#ffc4cc" stroke-width="5" stroke-linecap="round"/>'), x, b.box.top + height * (0.150 + ((one * 0.570) % 1) * 0.350), b.size * 0.800); more.style.zIndex = '2'; track(more, [[at, { o: 0, s: 0.200 }], [at + 120, { o: 1, s: 1 }, IN], [at + 900, { y: b.view.height * 1.050, r: (one % 2 ? 1 : -1) * 200 }]]); }
    b.say('swish', closes + 200);
    b.say('stomp', closes + 880);
    b.say('crackle', splits, splits + 180);
    b.say('pluck', opens + 300, opens + 600);
    b.say('rattle', pours + 200, pours + 700, pours + 1200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f4c48c, #fce8c8 60%, #a46c4c 60.300%, #8c5838)');
    const [opens, writes] = [900, 2500];
    const table = p.floor * 0.940;
    const bw = phone ? w * 0.940 : h * 1.500;
    const bh = Math.min(bw * 0.660, h * 0.760);
    const cover0 = `<path d="M3 3 H97 V97 H3 Z" fill="#7c3444" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M12 10 H88 V90 H12 Z" fill="none" stroke="#f4c464" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
    const PAGE = '<path d="M1 4 C30 -1 70 -1 99 3 V95 C70 91 30 91 1 97 Z" fill="#fff8e8" stroke="#c4a474" stroke-width="2" vector-effect="non-scaling-stroke"/>';
    const flat = (inner: string) => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true">${inner}</svg>`;
    const leaf = (side: -1 | 1, inner: string, z: number, inset = 0.960) => { const el = p.prop(flat(inner), mid + side * bw * 0.250 * inset, bw * 0.500 * inset, bh * inset, table - bh * (1 - inset) * 0.500); el.style.zIndex = String(z); el.style.transformOrigin = side < 0 ? '100% 50%' : '0 50%'; return el; };
    const light = p.prop('<div style="position:absolute;inset:0;background:radial-gradient(closest-side, #fff4c4, #ffe49c80 50%, transparent)"></div>', mid, bw * 1.300, bh * 1.500, table + bh * 0.200);
    light.style.zIndex = '1';
    track(light, [[opens + 200, { o: 0 }], [opens + 1300, { o: 1 }]]);
    // It opens the way it is read: from the left to the right, and the first page is on the right.
    leaf(-1, cover0, 2, 1);
    leaf(-1, PAGE, 3);
    const right = leaf(1, cover0, 2, 1);
    track(right, [[opens + 450, { o: 0, sx: 0.020 }], [opens + 451, { o: 1 }, OUT], [opens + 1000, { sx: 1 }]]);
    const clean = leaf(1, PAGE, 3);
    track(clean, [[opens + 450, { o: 0, sx: 0.020 }], [opens + 451, { o: 1 }, OUT], [opens + 1000, { sx: 1 }]]);
    const lid = leaf(-1, `${cover0}<path d="M50 30 L56 44 L70 46 L60 56 L63 70 L50 63 L37 70 L40 56 L30 46 L44 44 Z" fill="none" stroke="#f4c464" stroke-width="0" /><circle cx="50" cy="50" r="17" fill="none" stroke="#f4c464" stroke-width="3" vector-effect="non-scaling-stroke"/>`, 6, 1);
    track(lid, [[opens, { sx: 1 }, IN], [opens + 450, { sx: 0.020, sy: 1.040, o: 1 }], [opens + 451, { o: 0 }]]);
    // Line after line of gold, from right to left. What it says is for whoever it is about.
    const lines = 5;
    const each = 1250;
    const [pw, ph] = [bw * 0.480, bh * 0.920];
    const px = mid + bw * 0.240;
    const sheet = p.prop('', px, pw, ph, table - bh * 0.040);
    sheet.style.zIndex = '4';
    const rowY = (row: number) => 20 + row * 15;
    const until = (row: number) => (row === lines - 1 ? 46 : 14);
    const wave = (row: number) => { const [from, till] = [88, until(row)]; const count = Math.round((from - till) / 6); return `M${from} ${rowY(row)}${range(count, (one) => { const x = from - ((from - till) * (one + 1)) / count; const tall = [6, 4, 7, 3, 5][(one * 2 + row) % 5]!; return ` q${one % 3 === 1 ? 1.500 : -1} ${-tall} -3 ${one % 2 ? -tall * 0.400 : -tall} T${x.toFixed(1)} ${rowY(row)}`; }).join('')}`; };
    sheet.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true">${range(lines, (row) => `<path class="ink" pathLength="100" d="${wave(row)}" fill="none" stroke="#d08c2c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" stroke-dasharray="100 200" stroke-dashoffset="100"/>`).join('')}</svg>`;
    for (const [row, ink] of [...sheet.querySelectorAll('.ink')].entries()) { ink.removeAttribute('vector-effect'); ink.setAttribute('stroke-width', '1.300'); ink.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: writes + row * each, duration: each * 0.880 * ((88 - until(row)) / 74), easing: 'linear', fill: 'both' }); }
    const spark = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side, #fff, #ffe08c 35%, #ffc45460 60%, transparent)"></div>', px - pw / 2, h * 0.150, h * 0.150, table - bh * 0.040 - ph + h * 0.075);
    spark.style.zIndex = '7';
    const at = (x: number, y: number) => ({ x: (x / 100) * pw, y: (y / 100) * ph });
    track(spark, [[opens + 700, { o: 0, ...at(60, -30), s: 0.500 }], [opens + 1000, { o: 1 }, SOFT], [writes - 50, { ...at(88, rowY(0) - 4), s: 1 }, 'linear'], ...range(lines, (row): Key[] => { const long = each * 0.880 * ((88 - until(row)) / 74); return [[writes + row * each, at(88, rowY(row) - 4), 'linear'], ...range(4, (part): Key => [writes + row * each + (long * (part + 1)) / 4, { ...at(88 - ((88 - until(row)) * (part + 1)) / 4, rowY(row) - (part % 2 ? 3 : 7)) }, part < 3 ? 'linear' : SOFT])]; }).flat(), [writes + lines * each + 300, { ...at(50, -25), s: 2.200, o: 1 }, SOFT], [9950, { s: 2.800, o: 0.800 }]]);
    // Apples, and honey to dip them in: may it be a sweet one.
    const as = h * (phone ? 0.170 : 0.230);
    const sides = phone ? [0.150, 0.860] : [0.500 - (h * 0.930) / w, 0.500 + (h * 0.930) / w];
    const jar = p.prop(svg('0 0 80 90', `<path d="M14 26 C4 40 4 84 16 86 H64 C76 84 76 40 66 26 Z" fill="#f0ac34" ${S}/><path d="M18 40 C14 54 14 70 20 78" fill="none" stroke="#ffe4a0" stroke-width="6" stroke-linecap="round"/><path d="M12 14 H68 V27 H12 Z" fill="#fff8e8" ${S}/>`), w * sides[0]!, as, as * 1.125, p.floor - h * 0.010);
    const apples = p.prop(svg('0 0 130 90', `${[[38, 54, '#d84448'], [92, 54, '#8cb44c'], [65, 58, '#e85c50']].map(([x, y, hue]) => `<path d="M${x} ${Number(y) - 20} C${Number(x) + 10} ${Number(y) - 30} ${Number(x) + 32} ${Number(y) - 24} ${Number(x) + 28} ${Number(y) + 4} C${Number(x) + 24} ${Number(y) + 32} ${Number(x) + 8} ${Number(y) + 32} ${x} ${Number(y) + 27} C${Number(x) - 8} ${Number(y) + 32} ${Number(x) - 24} ${Number(y) + 32} ${Number(x) - 28} ${Number(y) + 4} C${Number(x) - 32} ${Number(y) - 24} ${Number(x) - 10} ${Number(y) - 30} ${x} ${Number(y) - 20} Z" fill="${hue}" ${S}/><path d="M${x} ${Number(y) - 20} C${x} ${Number(y) - 30} ${Number(x) + 4} ${Number(y) - 34} ${Number(x) + 6} ${Number(y) - 38}" fill="none" ${S}/>`).join('')}`), w * sides[1]!, as * 1.300, as * 0.900, p.floor - h * 0.010);
    for (const el of [jar, apples]) el.style.zIndex = '8';
    p.say('swish', opens + 150, opens + 600);
    p.say('candle', opens + 1000);
    p.say('snow', ...range(lines, (row) => writes + row * each + 100));
    p.say('pluck', ...range(lines, (row) => writes + row * each), writes + lines * each + 300);
  }],
  show: { calm: true, shapes: ['dot', 'spark'], colors: ['#f4c464', '#fff4c4', '#fff'] },
};
export default day;
