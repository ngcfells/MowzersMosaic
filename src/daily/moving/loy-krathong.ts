/** Loy Krathong: a stream runs through the board, and each tile is set on it with both hands; two small lights drift apart on black water, go round a stone, and come together. */
import { OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const L = '#2c3044';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** A cup of banana leaf with flowers, a candle and three sticks of incense: 100 x 90. */
const FLOAT = (petal: string) => `<path d="M50 34 V14 M62 38 L68 12 M68 40 L78 16" stroke="#8c6444" stroke-width="2" stroke-linecap="round"/><path d="M44 24 H56 V48 H44 Z" fill="#fff4d0" stroke="${L}" stroke-width="2.500"/><path d="M24 58 L30 34 L40 54 L50 32 L60 54 L70 34 L76 58 Z" fill="${petal}" stroke="${L}" stroke-width="2.500" stroke-linejoin="round"/><path d="M4 56 L14 44 L24 56 L34 44 L44 56 L50 46 L56 56 L66 44 L76 56 L86 44 L96 56 C94 76 74 82 50 82 C26 82 6 76 4 56 Z" fill="#5c9c5c" ${S}/><path d="M12 62 C30 72 70 72 88 62" fill="none" stroke="#a4d48c" stroke-width="3.500" stroke-linecap="round"/>`;
const FLAME = '<svg viewBox="0 0 60 70" aria-hidden="true"><circle cx="30" cy="42" r="28" fill="#ffd87c" opacity="0.400"/><path d="M30 8 C43 30 43 50 30 58 C17 50 17 30 30 8 Z" fill="#ffb43c"/><path d="M30 28 C37 40 37 50 30 54 C23 50 23 40 30 28 Z" fill="#fffbe0"/></svg>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const [dusk, sets, ends] = [60, 900, 4100];
    const night = b.prop('', b.view.width / 2, b.view.height / 2, b.view.width, b.view.height, true);
    night.style.background = 'linear-gradient(#243058, #3c4468)';
    night.style.zIndex = '0';
    track(night, [[dusk, { o: 0 }], [dusk + 600, { o: 0.920 }], [4900, { o: 0.920 }], [5450, { o: 0 }]]);
    // Through the middle, from the left to the right, and in no hurry.
    const band = height * 0.260;
    const mid = b.mid.y + height * 0.020;
    const curve = (x: number) => Math.sin((x / b.view.width) * Math.PI * 2.200) * band * 0.160;
    const edge = (off: number) => range(25, (one) => { const x = (one / 24) * b.view.width; return `${x.toFixed(1)} ${(band * 0.800 + curve(x) + off).toFixed(1)}`; });
    const stream = b.prop(`<svg viewBox="0 0 ${b.view.width.toFixed(1)} ${(band * 1.600).toFixed(1)}" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M${edge(-band * 0.500).join(' L')} L${edge(band * 0.500).reverse().join(' L')} Z" fill="#1c2c5c" stroke="#7c94c4" stroke-width="3"/>${[-0.250, 0.020, 0.270].map((off) => `<path class="run" d="M${edge(band * off).join(' L')}" fill="none" stroke="#8ca8dc" stroke-width="2.500" stroke-linecap="round" stroke-dasharray="26 60"/>`).join('')}</svg>`, b.view.width / 2, mid, b.view.width, band * 1.600);
    stream.style.zIndex = '1';
    track(stream, [[dusk + 200, { o: 0, sy: 0.200 }, OUT], [dusk + 800, { o: 1, sy: 1 }], [4900, { o: 1 }], [5450, { o: 0 }]]);
    for (const run of stream.querySelectorAll('.run')) run.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -688 }], { duration: 5600, fill: 'both' });
    const size = Math.min(b.size * 0.900, band * 0.300);
    const order = [...b.tiles].sort((one, two) => Math.abs(one.dy) - Math.abs(two.dy) || one.col - two.col);
    for (const [index, tile] of order.entries()) {
      const own = b.random();
      const at = sets + (index / order.length) * (ends - sets);
      const float = cover(tile, 'inset:-10%', svg('0 0 100 90', FLOAT(['#f4a4c4', '#fcdc7c', '#e8c4f4'][index % 3]!)));
      const spark = cover(tile, 'left:24%;right:24%;top:-42%;bottom:auto', FLAME);
      spark.style.zIndex = '6';
      track(float, [[at - 350, { o: 0 }], [at - 100, { o: 1 }]]);
      track(spark, [[at, { o: 0, s: 0.300 }, OUT], [at + 200, { o: 1, s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at - 330, duration: 220, fill: 'forwards' });
      const lane = ((index * 0.570) % 1) - 0.500;
      const spot = (x: number) => mid + curve(x) + lane * band * 0.680;
      const put = left + width * (0.100 + 0.800 * ((index * 0.755) % 1));
      const long = b.view.width + size * 2 - put;
      const till = Math.max(at + 700, Math.min(5500, at + 1500));
      track(tile.el, [[at - 550, { x: 0, y: 0, s: 1 }, SOFT], [at - 60, { x: put - tile.x, y: spot(put) - tile.y - size * 0.500, s: size / b.size }, SOFT], [at + 60, { y: spot(put) - tile.y }, 'linear'], ...range(5, (one): Key => { const x = put + (long * (one + 1)) / 5; return [at + 60 + ((till - at - 60) * (one + 1)) / 5, { x: x - tile.x, y: spot(x) - tile.y, r: (one % 2 ? 1 : -1) * (3 + own * 3) }, 'linear']; })]);
      tile.el.style.zIndex = String(3 + Math.round((lane + 0.500) * 2));
    }
    // Both paws, from the near bank, slowly: down to the water, let go, and back for the next.
    const beats = 7;
    const beat = (ends - sets) / beats;
    const coat = catCoat(4);
    const ps = Math.min(width * 0.260, height * 0.200);
    for (const side of [-1, 1]) {
      const limb = 'M150 520 C132 300 104 130 62 48';
      const arm = b.prop(`<svg viewBox="0 0 120 120" overflow="visible" style="display:block;width:100%;height:100%${side > 0 ? ';transform:scaleX(-1)' : ''}" aria-hidden="true"><g transform="translate(120 0) scale(-1 1)"><path d="${limb}" fill="none" stroke="${coat.line}" stroke-width="42"/><path d="${limb}" fill="none" stroke="${coat.fur}" stroke-width="36"/><path d="${limb}" fill="none" stroke="${coat.mark}" stroke-width="36" stroke-dasharray="9 34" stroke-dashoffset="-40"/><path d="M36 60 C24 54 22 38 32 34 C28 22 42 14 50 22 C54 10 70 12 72 24 C84 20 92 34 84 44 C90 60 74 72 62 70 C52 72 42 70 36 60 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3"/><path d="M34 34 L44 42 M51 22 L55 34 M72 25 L69 36" stroke="${coat.line}" stroke-width="2.800" stroke-linecap="round"/></g></svg>`, b.mid.x + side * ps * 0.620, mid + band * 0.560, ps);
      arm.style.zIndex = '7';
      track(arm, [[sets - 600, { o: 1, y: b.view.height - mid + ps, x: 0 }, OUT], [sets - 80, { y: 0 }, SOFT], ...range(beats, (one): Key[] => { const x = Math.sin(one * 2.100) * width * 0.160; return [[sets + one * beat, { y: 0, x }, SOFT], [sets + (one + 0.300) * beat, { x: x + side * ps * 0.160 }, SOFT], [sets + (one + 0.650) * beat, { y: ps * 0.550 }, SOFT]]; }).flat(), [ends, { y: 0, x: 0 }, SOFT], [ends + 700, { y: b.view.height - mid + ps }]]);
    }
    b.say('splash', ...range(3, (one) => sets + 200 + one * 1100));
    b.say('pluck', ...range(7, (one) => sets + one * beat + 100));
    b.say('candle', sets + 200, sets + 1800);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#0c1430, #24305c 39.700%, #0c1428 40%, #141c38)');
    const [parts, meets] = [1700, 7400];
    const shore = p.floor * 0.400;
    for (const one of range(phone ? 18 : 40, (index) => index)) { const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.008, h * 0.008, p.floor * (0.030 + ((one * 0.570) % 1) * 0.280)); star.style.zIndex = '0'; }
    const ms = h * 0.190;
    const mx = phone ? w * 0.720 : mid + h * 0.500;
    const moon = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff8dc"/><circle cx="36" cy="38" r="8" fill="#ece0bc"/><circle cx="62" cy="60" r="10" fill="#ece0bc"/></svg>', mx, ms, ms, p.floor * 0.180 + ms * 0.700);
    moon.style.zIndex = '0';
    const trees = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 60 V34 C20 20 40 30 56 26 C70 8 96 18 110 32 C140 24 160 38 186 30 C210 12 240 20 256 34 C280 28 300 36 320 24 C350 10 376 24 400 30 V60 Z" fill="#141c38"/></svg>`, mid, w, h * 0.120, shore + 1);
    trees.style.zIndex = '1';
    // What the moon leaves on the water.
    for (const one of range(9, (index) => index)) { const y = shore + (p.floor - shore) * (0.040 + one * 0.100); const bar = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:#fff8dc"></div>', mx, ms * (0.500 + ((one * 0.618) % 1) * 0.800), h * 0.009, y); bar.style.zIndex = '1'; track(bar, range(9, (beat): Key => [beat * 1230, { o: 0.180 + ((one + beat) % 3) * 0.110, sx: 0.750 + ((one + beat * 2) % 3) * 0.180 }, SOFT])); }
    // The stone, which has been there the longest and means nothing by it.
    const across = phone ? w * 0.370 : h * 0.820;
    const stone = { x: mid, y: p.floor - (p.floor - shore) * 0.360 };
    const ss = h * (phone ? 0.260 : 0.320);
    const rock = p.prop(svg('0 0 120 80', `<path d="M6 72 C4 44 22 34 34 18 C48 4 74 6 84 22 C100 32 116 46 114 72 C90 80 30 80 6 72 Z" fill="#5c6480" ${S}/><path d="M34 26 C46 14 66 14 76 26" fill="none" stroke="#a4acc8" stroke-width="5" stroke-linecap="round"/><path d="M22 72 C24 58 34 50 40 44 M88 72 C88 58 82 50 78 46" fill="none" stroke="#3c4460" stroke-width="3" stroke-linecap="round"/><path d="M42 12 C50 4 66 4 74 12 C68 18 48 18 42 12 Z" fill="#5c8c64"/>`), stone.x, ss, ss * 0.667, stone.y + h * 0.030);
    rock.style.zIndex = '5';
    const ring = p.prop('<svg viewBox="0 0 200 40" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M10 20 C30 40 170 40 190 20 M-4 24 C24 50 176 50 204 24" fill="none" stroke="#7c94c4" stroke-width="2"/></svg>', stone.x, ss * 1.200, h * 0.040, stone.y + h * 0.045);
    ring.style.zIndex = '5';
    track(ring, range(8, (one): Key => [one * 1400, { sx: one % 2 ? 1.060 : 0.970, o: one % 2 ? 0.500 : 0.900 }, SOFT]));
    // Two lights. One goes behind, where it cannot be seen; one goes in front, and looks back.
    const size = h * (phone ? 0.200 : 0.240);
    const from = { x: stone.x - across, y: stone.y + h * 0.060 };
    const to = { x: stone.x + across, y: stone.y + h * 0.060 };
    const gap = size * 0.460;
    for (const [one, petal] of ['#f4a4c4', '#fcdc7c'].entries()) {
      const over = one === 0 ? -1 : 1;
      const rise = one === 0 ? h * (phone ? 0.170 : 0.190) : h * 0.110;
      const float = p.prop('', from.x, size, size * 0.900, from.y);
      float.style.zIndex = one === 0 ? '4' : '6';
      float.style.transformOrigin = '50% 80%';
      float.innerHTML = `<div style="position:absolute;left:-30%;right:-30%;top:58%;height:70%;border-radius:50%;background:radial-gradient(closest-side, #ffc86ca0, transparent)"></div><div style="position:absolute;left:12%;top:86%;width:76%;height:46%;opacity:0.350;transform:scaleY(-1)">${svg('0 40 100 50', FLOAT(petal))}</div>${svg('0 0 100 90', FLOAT(petal)).replace('<svg ', '<svg style="position:absolute;inset:0;width:100%;height:100%" ')}<div class="fl" style="position:absolute;left:32%;top:-14%;width:36%;height:46%">${FLAME}</div>`;
      const side = over * gap;
      const slow = range(17, (step): Key => {
        const part = step / 16;
        const bow = Math.sin(part * Math.PI);
        const x = from.x + (to.x - from.x) * part + side * Math.cos(part * Math.PI);
        const y = from.y + over * bow * rise;
        // Farther off is smaller; it is the same light.
        return [parts + (meets - parts) * part, { x: x - from.x, y: y - from.y, s: 1 + over * bow * 0.170, r: step % 2 ? 2 : -2 }, 'linear'];
      });
      track(float, [[0, { x: side - w * 0.350, y: 0, r: 1, s: 1 }, OUT], [parts - 100, { x: side }], ...slow, ...range(5, (beat): Key => [meets + 500 + beat * 480, { x: to.x - from.x - side * (beat ? 0.930 : 0.960), r: beat % 2 ? 2 : -2, y: beat % 2 ? h * 0.004 : 0 }, SOFT])]);
      track(float.querySelector('.fl')!, range(25, (beat): Key => [beat * 400, { sy: (beat + one) % 2 ? 1 : 1.120, r: ((beat + one) % 3) * 2 - 2 }, SOFT]));
    }
    const both = p.prop('<div style="position:absolute;inset:0;background:radial-gradient(closest-side, #ffe4a4c0, #ffc86c50 50%, transparent)"></div>', to.x, size * 3, size * 2.600, to.y + size * 0.900);
    both.style.zIndex = '3';
    track(both, [[meets, { o: 0, s: 0.500 }, OUT], [meets + 900, { o: 1, s: 1 }, SOFT], [meets + 1700, { o: 0.800 }, SOFT], [meets + 2500, { o: 1 }]]);
    // Farther out are others, each on its way to somebody.
    for (const one of range(phone ? 7 : 12, (index) => index)) { const y = shore + (p.floor - shore) * (0.050 + ((one * 0.570) % 1) * 0.140); const x = w * ((one * 0.755) % 1); const dot = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side, #fff4c4 25%, #ffc05c80 45%, transparent)"></div>', x, h * 0.034, h * 0.034, y); dot.style.zIndex = '2'; track(dot, [[0, { x: -w * 0.030, o: 0.700 }, 'linear'], [5000, { x: w * 0.030, o: 1 }, 'linear'], [10000, { x: w * 0.090, o: 0.700 }]]); }
    p.say('splash', 300);
    p.say('candle', 600, 900);
    p.say('pluck', parts, parts + 1900, parts + 3800, meets, meets + 350);
    p.say('oar', parts + 1000, parts + 3000);
  }],
  show: { calm: true, still: true, shapes: ['dot', 'spark'], colors: ['#fff4c4', '#ffc05c', '#f4a4c4'] },
};
export default day;
