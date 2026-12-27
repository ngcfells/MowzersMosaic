/** Snow Leopard Day: the mountain lets go, and the board slides down in one white sheet; a long tail is a scarf, a pillow and a rudder, as its owner leaps from peak to peak. */
import { IN, OUT, SOFT, cover, range, svg, track, wildFace, wildSide, type DayScene, type Key, type WildCoat } from '../season-kit-daily';

const COAT: WildCoat = { fur: '#e4e4ec', line: '#34384c', mark: '#6c7088', pale: '#fff' };
const L = COAT.line;
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const rosette = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${COAT.mark}" stroke-width="2.200" stroke-linecap="round"><path d="M-4 1 C-4 -4 3 -5 4 -1 M3.500 2 C2 5 -2 5 -3 3.500"/></g>`;
const SPOTS = [[30, 32], [41, 30], [52, 33], [63, 30], [74, 33], [36, 41], [48, 42], [60, 41], [72, 41], [85, 31]].map(([x, y]) => rosette(x!, y!)).join('');
/** The tail: as long as the rest of it, and as thick as a leg; its rings, and the dark tip. */
const tailOf = (d: string, tip: string) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${COAT.fur}" stroke-width="12.500" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${COAT.mark}" stroke-width="12" stroke-dasharray="4 11"/><path d="${tip}" fill="none" stroke="${L}" stroke-width="13" stroke-linecap="round"/>`;
const leopard = (tail: string) => wildSide(COAT, SPOTS).replace(/<path d="M22 32 C6[^>]*>/g, '').replace(/(<svg[^>]*>)/, `$1${tail}`).replace('<svg ', '<svg overflow="visible" ');

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, bottom, left, width, height } = b.box;
    const [snows, cracks, slides] = [80, 1900, 2700];
    for (const tile of b.tiles) {
      const own = b.random();
      const at = snows + own * 900;
      const snow = cover(tile, `inset:-3%;background:${['#fff', '#f0f6fc', '#e4eef8'][(tile.row + tile.col * 2) % 3]!};border-radius:${(12 + own * 14).toFixed(0)}%`);
      track(snow, [[at, { s: 0, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 380, { s: 1.060 }]]);
      // The crack: the sheet above it stays a moment longer than the sheet below.
      const line = top + height * 0.300 + Math.sin((tile.x - left) / width * 9) * height * 0.040;
      const upper = tile.y < line;
      const go = slides + (upper ? 420 : 0) + Math.abs(tile.dx) * 0.200;
      const drop = bottom - tile.y + b.view.height * 0.650;
      track(tile.el, [[cracks, { x: 0, y: 0, r: 0 }], [cracks + 70, { y: upper ? -b.size * 0.080 : b.size * 0.160 }], ...range(6, (one): Key => [cracks + 160 + one * 90, { x: one % 2 ? 1.500 : -1.500 }]), [go, { x: 0 }, 'cubic-bezier(0.7, 0, 0.9, 0.6)'], [go + 700, { y: drop * 0.400, r: (own - 0.500) * 14 }, 'linear'], [go + 1300, { y: drop, x: (own - 0.500) * width * 0.250, r: (own - 0.500) * 90 }]]);
      tile.el.style.zIndex = '3';
    }
    const flakes = 30;
    for (const one of range(flakes, (index) => index)) { const flake = b.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.500" fill="#fff" stroke="#b4cce4" stroke-width="2"/></svg>', left + ((one * 0.755) % 1) * width, top - b.view.height * 0.080, 10 + (one % 4) * 3); flake.style.zIndex = '4'; const at = snows + ((one * 0.618) % 1) * 1300; track(flake, [[at, { y: -20, o: 1 }], [at + 900, { y: height * (0.200 + ((one * 0.570) % 1) * 0.900), x: ((one % 5) - 2) * 9 }], [at + 901, { o: 0 }]]); }
    const crack = b.prop(`<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M0 20 ${range(16, (one) => `L${(one + 1) * 12.500} ${20 + Math.sin(((one + 1) / 16) * 9) * 12 + (one % 2 ? 5 : -5)}`).join(' ')}" fill="none" stroke="#5c7ca4" stroke-width="4" stroke-linejoin="round" stroke-dasharray="100 100"/></svg>`, b.mid.x, top + height * 0.300, width * 1.020, height * 0.130);
    crack.style.zIndex = '5';
    crack.querySelector('path')!.animate([{ strokeDashoffset: 100, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], { delay: cracks - 350, duration: 420, fill: 'both' });
    track(crack, [[cracks - 351, { o: 0 }], [cracks - 350, { o: 1 }], [slides, { o: 1 }], [slides + 200, { o: 0 }]]);
    // In front of a thing like that goes a wind that one can see.
    for (const one of range(18, (index) => index)) { const size = width * (0.260 + ((one * 0.618) % 1) * 0.260); const cloud = b.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M10 44 C-4 40 2 18 16 22 C16 4 40 2 43 18 C60 14 64 38 48 43 C44 56 18 56 10 44 Z" fill="#fff" stroke="#b4cce4" stroke-width="2"/></svg>', left + ((one * 0.755) % 1) * width, top + height * 0.320, size); cloud.style.zIndex = '6'; const at = slides + 100 + (one % 6) * 90; const far = height * 0.700 + b.view.height * 0.550 + size; track(cloud, [[at, { s: 0.200, y: 0, o: 0 }], [at + 150, { s: 0.700, o: 1 }, IN], [at + 750, { y: far * 0.450, s: 1.100, r: 40 }, 'linear'], [at + 1300 + (one % 4) * 60, { y: far, s: 1.300, r: 90 }]]); }
    // The one who lives here takes a step to the side. It is a step of nine meters.
    const size = Math.min(width * 0.720, 230);
    const cat = b.prop(leopard(tailOf('M22 34 C4 26 -20 34 -34 20 C-42 10 -36 0 -26 0', 'M-30 1 C-28 0 -27 0 -26 0')), b.mid.x, top + height * 0.260, size, size * 0.538);
    cat.style.zIndex = '7';
    const out = b.view.width * 0.550 + size;
    track(cat, [[cracks - 100, { x: -out, y: height * 0.200, r: -18 }, OUT], [slides - 250, { x: -width * 0.050, y: -height * 0.020, r: -4 }], [slides - 130, { sy: 0.880 }, OUT], [slides + 120, { sy: 1.040, y: -height * 0.160, x: width * 0.120, r: -14 }, SOFT], [slides + 520, { x: width * 0.350, y: -height * 0.180, r: 0 }, SOFT], [slides + 1100, { x: out, y: height * 0.050, r: 16 }]]);
    b.say('snow', snows + 200, snows + 800);
    b.say('snare', cracks - 300);
    b.say('rumble', slides - 300, slides + 300, slides + 900);
    b.say('gust', slides + 200);
    b.voice('chitter', slides - 150, 0.500, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#7cacdc, #dcecfc 75%)');
    const dusk = p.sky('linear-gradient(#3c4884, #dc9cb4 80%)');
    track(dusk, [[6000, { o: 0 }], [8200, { o: 1 }]]);
    const far = p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 L40 40 L70 66 L120 18 L170 70 L210 36 L250 62 L300 10 L350 58 L380 34 L400 50 V100 Z" fill="#a4bcdc"/><path d="M106 31 L120 18 L136 35 L126 32 L120 40 L114 32 Z M284 26 L300 10 L318 28 L306 26 L300 34 L292 26 Z" fill="#fff"/></svg>', mid, w * 1.300, h * 0.560, p.floor + 1);
    far.style.zIndex = '1';
    // Peaks that go by below; the leaps are as wide as the page will have them.
    const size = h * (phone ? 0.340 : 0.420);
    const gap = phone ? w * 0.840 : h * 0.980;
    const jumps = 4;
    const [first, each, rest] = [900, 1000, 6000];
    const ups = [0.380, 0.480, 0.340, 0.520, 0.400];
    const seat = phone ? mid : mid - h * 0.120;
    for (const one of range(jumps + 3, (index) => index - 1)) {
      const up = ups[(one + 5) % 5]!;
      const peakW = gap * 0.980;
      const peak = p.prop('<svg viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M2 198 L58 40 C70 12 82 8 100 9 C120 8 134 14 144 40 L198 198 Z" fill="#7c8cac" stroke="#34384c" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="M44 80 L58 40 C70 12 82 8 100 9 C120 8 134 14 144 40 L158 82 L138 66 L122 92 L102 68 L84 96 L64 66 Z" fill="#fff" stroke="#34384c" stroke-width="2.400" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>', seat + one * gap, peakW, h * up, p.floor + 2);
      peak.style.zIndex = '3';
      track(peak, [[first, { x: 0 }], ...range(jumps, (jump): Key[] => [[first + jump * each + 250, { x: -jump * gap }, SOFT], [first + jump * each + 880, { x: -(jump + 1) * gap }]]).flat()]);
    }
    track(far, [[first, { x: w * 0.100 }, SOFT], [first + jumps * each, { x: -w * 0.100 }]]);
    const top = (one: number) => p.floor - h * ups[(one + 5) % 5]! * 0.955;
    const stands = leopard(tailOf('M22 34 C6 40 4 62 -12 62 C-28 62 -34 48 -26 40', 'M-28 43 C-27 41 -27 41 -26 40'));
    const flies = leopard(tailOf('M22 34 C2 28 -18 36 -38 30 C-52 26 -58 16 -52 8', 'M-54 12 C-54 10 -53 9 -52 8'));
    const make = (html: string) => { const el = p.prop(html, seat, size, size * 0.538, top(0)); el.style.zIndex = '5'; return el; };
    const [still, leap] = [make(stands), make(flies)];
    const lift = (one: number) => top(one) - top(0);
    const on: Key[] = [[0, { y: 0, o: 1 }]];
    const air: Key[] = [[0, { o: 0 }]];
    for (const jump of range(jumps, (index) => index)) {
      const at = first + jump * each;
      const [from, to] = [lift(jump), lift(jump + 1)];
      const high = Math.min(from, to) - h * 0.170;
      on.push([at, { y: from, sy: 1 }, SOFT], [at + 240, { sy: 0.840 }], [at + 250, { o: 1 }], [at + 251, { o: 0 }], [at + 880, { o: 0, y: to, sy: 0.840 }], [at + 881, { o: 1 }, OUT], [at + 990, { sy: 1 }]);
      air.push([at + 250, { o: 0, y: from, r: -16 }], [at + 251, { o: 1 }, OUT], [at + 520, { y: high, r: -4 }, SOFT], [at + 610, { y: high, r: 4 }, IN], [at + 880, { y: to, r: 16 }], [at + 881, { o: 0 }]);
    }
    on.push([rest, { o: 1 }], [rest + 1, { o: 0 }]);
    track(still, on);
    track(leap, air);
    // It sits, and it gets windy: a scarf. It lies down, and it gets late: a pillow.
    const body = `<path d="M22 126 C10 92 30 60 60 60 C90 60 110 92 98 126 Z" fill="${COAT.fur}" ${S}/>${[[42, 82], [60, 78], [78, 82], [36, 98], [84, 98], [50, 92], [70, 92]].map(([x, y]) => rosette(x!, y!, 1.250)).join('')}<path d="M48 126 V104 M72 126 V104" ${S}/><path d="M40 126 C38 116 58 116 58 126 M62 126 C62 116 82 116 80 126" fill="${COAT.fur}" ${S}/>`;
    const head = (awake: boolean) => `<g transform="translate(18 -2) scale(1.400)">${wildFace(COAT, '', awake)}</g>`;
    const SCARF = tailOf('M96 118 C120 110 122 82 100 74 C80 68 40 68 22 76 C12 82 16 92 26 90', 'M22 90 C24 90 25 90 26 90');
    const calm = p.prop(svg('0 0 120 130', body + head(true)).replace('<svg ', '<svg overflow="visible" '), seat, size * 0.640, size * 0.693, top(jumps) + h * 0.010);
    const cosy = p.prop(svg('0 0 120 130', body + head(true) + SCARF).replace('<svg ', '<svg overflow="visible" '), seat, size * 0.640, size * 0.693, top(jumps) + h * 0.010);
    const lying = svg('0 0 160 80', `<path d="M24 78 C10 46 40 22 84 24 C132 24 158 48 148 78 Z" fill="${COAT.fur}" ${S}/>${[[70, 40], [90, 36], [110, 42], [128, 54], [98, 54], [116, 64], [80, 58]].map(([x, y]) => rosette(x!, y!, 1.250)).join('')}${tailOf('M144 72 C120 84 80 72 50 74 C30 76 10 78 6 66', 'M8 70 C7 68 6 67 6 66')}<g transform="translate(14 14) scale(1.050)">${wildFace(COAT, '', false)}</g>`).replace('<svg ', '<svg overflow="visible" ');
    const asleep = p.prop(lying, seat, size * 0.850, size * 0.425, top(jumps) + h * 0.010);
    for (const el of [calm, cosy, asleep]) el.style.zIndex = '5';
    const [scarf, sleeps] = [rest + 700, rest + 2200];
    track(calm, [[rest, { o: 0 }], [rest + 1, { o: 1 }], ...range(4, (one): Key => [rest + 300 + one * 90, { x: one % 2 ? 2 : -2 }]), [scarf, { o: 1, x: 0 }], [scarf + 1, { o: 0 }]]);
    track(cosy, [[scarf, { o: 0 }], [scarf + 1, { o: 1 }, OUT], [scarf + 150, { sy: 1.040 }, SOFT], [scarf + 320, { sy: 1 }], [scarf + 1000, { r: 2 }, SOFT], [sleeps, { o: 1, r: 0 }], [sleeps + 1, { o: 0 }]]);
    track(asleep, [[sleeps, { o: 0, sy: 1.150 }], [sleeps + 1, { o: 1 }, OUT], [sleeps + 250, { sy: 1 }, SOFT], ...range(3, (one): Key => [sleeps + 750 + one * 500, { sy: one % 2 ? 1 : 1.040 }, SOFT])]);
    for (const one of range(phone ? 26 : 50, (index) => index)) { const flake = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="#fff"/></svg>', ((one * 0.755) % 1) * w * 1.200, h * (0.014 + (one % 3) * 0.006), h * (0.014 + (one % 3) * 0.006), p.floor - h * 1.080); flake.style.zIndex = '7'; const at = rest - 100 + ((one * 0.618) % 1) * 2200; track(flake, [[at, { x: 0, y: -h * 0.080, o: 1 }], [Math.min(9950, at + 2300), { x: -h * 0.400, y: h * 1.100 }]]); }
    p.say('whoosh', ...range(jumps, (one) => first + one * each + 260));
    p.say('snow', ...range(jumps, (one) => first + one * each + 880));
    p.say('gust', rest + 100, rest + 1400);
    p.voice('chitter', rest + 350, 0.600, 0.350);
    p.voice('purr', sleeps + 300, 0.700, 0.600);
  }],
  show: { shapes: ['flake', 'star', 'paw'], colors: ['#e4e4ec', '#7cacdc', '#fff', '#dc9cb4'] },
};
export default day;
