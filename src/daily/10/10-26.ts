/** Pumpkin Day: a lid is cut, a spoon goes in, and the board is scooped out from the middle; a pumpkin swells in a field until the scales, the cart and the barn give up. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#4c2c1c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const STEM = `<path d="M40 38 C42 24 38 14 28 8 L40 2 C54 10 58 24 58 38 Z" fill="#7c9c44" ${S}/><path d="M56 26 C68 8 90 12 94 24 C82 34 66 34 56 26 Z" fill="#74b84c" ${S}/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, bottom, left, width, height } = b.box;
    const [ripens, cuts, lifts, scoops, ends] = [80, 700, 1500, 1950, 4950];
    const lid = Math.max(1, Math.round(b.rows * 0.200));
    const cutY = top + lid * b.size;
    const line = b.prop(`<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M0 10 ${range(10, (one) => `L${one * 20 + 10} ${one % 2 ? 17 : 3} L${one * 20 + 20} 10`).join(' ')}" fill="none" stroke="${L}" stroke-width="5" stroke-linejoin="round" stroke-dasharray="100 100"/></svg>`, b.mid.x, cutY, width, b.size * 0.700);
    line.style.zIndex = '5';
    line.querySelector('path')!.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: cuts, duration: 650, easing: 'linear', fill: 'both' });
    track(line, [[cuts, { o: 0 }], [cuts + 1, { o: 1 }], [lifts, { o: 1 }], [lifts + 150, { o: 0 }]]);
    const cs = Math.min(width * 0.300, 90);
    const blade = b.prop(svg('0 0 60 100', `<path d="M24 4 C14 24 16 46 22 60 H38 V4 Z" fill="#dce4ec" ${S}/><path d="M18 60 H42 V96 H18 Z" fill="#c85c3c" ${S}/>`), left, cutY + cs * 0.500, cs * 0.600, cs);
    blade.style.zIndex = '6';
    track(blade, [[cuts - 200, { x: -b.view.width * 0.500, r: 12 }, OUT], [cuts, { x: 0 }], ...range(8, (one): Key => [cuts + (one + 1) * 81, { x: (width * (one + 1)) / 8, y: one % 2 ? 0 : cs * 0.120 }]), [cuts + 1000, { x: width + b.view.width * 0.600, y: 0 }]]);
    const stem = b.prop(svg('0 0 100 40', STEM), b.mid.x, top - width * 0.050, width * 0.340, width * 0.136);
    stem.style.zIndex = '2';
    const away = -(b.view.height * 0.700 + height * 0.250);
    const lidMoves = (dx: number): Key[] => [[lifts, { x: 0, y: 0, r: 0 }, OUT], [lifts + 250, { y: -b.size * 0.500 + dx * 0.120, r: 7 }, IN], [lifts + 900, { y: away + dx * 0.250, r: 14, x: width * 0.150 }]];
    track(stem, [[ripens, { s: 0 }, OUT], [ripens + 350, { s: 1.150 }, SOFT], [ripens + 480, { s: 1 }], ...lidMoves(0)]);
    // From the middle, as one does; the sides are where the good part is, but that takes patience.
    const inner = b.tiles.filter((tile) => tile.row >= lid);
    const deep = bottom - cutY;
    const bites = [[0.500, 0.180], [0.500, 0.480], [0.200, 0.280], [0.800, 0.300], [0.500, 0.800], [0.180, 0.680], [0.820, 0.700], [0.500, 1.000]].map(([x, y]) => ({ x: left + width * x!, y: cutY + deep * y! }));
    const each = (ends - scoops) / bites.length;
    const ss = Math.min(width * 0.480, 170);
    const spoon = b.prop(svg('0 0 60 200', `<path d="M24 100 L20 6 C20 0 40 0 40 6 L36 100 Z" fill="#c8945c" ${S}/><path d="M30 94 C54 96 58 128 54 152 C50 178 42 194 30 194 C18 194 10 178 6 152 C2 128 6 96 30 94 Z" fill="#dcac74" ${S}/><path d="M30 106 C44 108 47 130 44 150 C41 170 36 182 30 182 C24 182 19 170 16 150 C13 130 16 108 30 106 Z" fill="#b47c44" ${S}/>`), b.mid.x, cutY - ss * 1.050, ss * 0.750, ss * 2.500);
    spoon.style.zIndex = '6';
    spoon.style.transformOrigin = '50% 75%';
    const bowl = { x: b.mid.x, y: cutY - ss * 1.050 + ss * 0.625 };
    const high = top - b.view.height * 0.500 - bowl.y;
    track(spoon, [[scoops - 300, { x: 0, y: high, r: -10 }], ...bites.map((bite, one): Key[] => { const at = scoops + one * each; const x = bite.x - bowl.x; const y = bite.y - bowl.y; return [[at, { x: x - ss * 0.100, y: y - ss * 0.200, r: -26 }, SOFT], [at + each * 0.250, { x, y, r: 24 }, SOFT], [at + each * 0.620, { x: x * 0.500, y: high * 0.750, r: 34 }]]; }).flat(), [5500, { y: high, x: 0 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const tint = document.createElement('div');
      tint.style.cssText = `position:absolute;inset:0;z-index:5;background:${['#f08c2c', '#e87c1c', '#f49c3c'][tile.col % 3]!};opacity:0.820`;
      tile.el.append(tint);
      track(tint, [[ripens + Math.abs(tile.dx) * 0.800 + own * 200, { o: 0 }], [ripens + Math.abs(tile.dx) * 0.800 + own * 200 + 260, { o: 0.750 }]]);
      if (tile.row < lid) { track(tile.el, lidMoves(tile.dx)); tile.el.style.zIndex = '4'; continue; }
      const one = bites.map((bite, index) => [Math.hypot(bite.x - tile.x, (bite.y - tile.y) * 0.900) + index * 0.010, index] as const).sort((a, c) => a[0] - c[0])[0]![1];
      const bite = bites[one]!;
      const at = scoops + one * each + each * 0.140;
      const [x, y] = [bite.x - tile.x, bite.y - tile.y];
      track(tile.el, [[at, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [at + each * 0.200, { x: x * 0.700, y: y * 0.700, r: (own - 0.500) * 90, s: 0.750 }, SOFT], [at + each * 0.520, { x: x - (bite.x - bowl.x) * 0.500, y: bowl.y + high * 0.750 - tile.y, s: 0.450, r: (own - 0.500) * 200 }], [at + each * 0.530, { o: 0 }]]);
      tile.el.style.zIndex = '7';
    }
    for (const one of range(Math.min(14, inner.length), (index) => index)) { const seed = b.prop(svg('0 0 20 30', `<path d="M10 2 C18 14 18 28 10 28 C2 28 2 14 10 2 Z" fill="#fcecc4" ${S}/>`), b.mid.x + (((one * 0.755) % 1) - 0.500) * width * 0.800, cutY + deep * (0.200 + ((one * 0.570) % 1) * 0.600), 13, 19); seed.style.zIndex = '7'; const at = scoops + (one + 1) * 190; track(seed, [[at, { o: 0 }], [at + 1, { o: 1, y: 0 }, OUT], [at + 260, { y: -height * 0.160, x: (one % 2 ? 1 : -1) * 24, r: 160 }, IN], [at + 900, { y: b.view.height * 0.900, r: 420 }]]); }
    b.say('swish', cuts, cuts + 250, cuts + 500);
    b.say('pop', lifts + 100);
    b.say('splash', ...bites.map((_, one) => scoops + one * each + each * 0.250));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f4b46c, #fce4b4 70%)');
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V44 C60 18 120 20 180 40 C250 62 320 14 400 32 V100 Z" fill="#dca054"/><path d="M0 100 V66 C100 52 280 74 400 58 V100 Z" fill="#a4884c"/></svg>', mid, w * 1.020, h * 0.420).style.zIndex = '1';
    for (const one of range(phone ? 5 : 11, (index) => index)) p.prop(svg('0 0 60 44', `<path d="M10 40 C2 28 8 16 20 16 C24 12 36 12 40 16 C52 16 58 28 50 40 Z" fill="#e8842c" stroke="${L}" stroke-width="2.400"/><path d="M28 14 L27 6 L34 5 L33 14 Z" fill="#7c9c44" stroke="${L}" stroke-width="2"/>`), ((one + 0.500) / (phone ? 5 : 11)) * w, h * 0.070, h * 0.051, p.floor - h * (0.170 + (one % 3) * 0.030)).style.zIndex = '1';
    const [grow1, scale, grow2, cart, grow3, barn, grow4, burst, last] = [500, 1500, 2300, 3300, 4100, 5100, 6000, 6900, 7500];
    const ground = p.floor - h * 0.060;
    const big = phone ? w * 0.920 : h * 0.920;
    const bh = big * 0.800;
    // One pumpkin all the way through. It is said to grow by the hour; this one does it by the second.
    const pumpkin = p.prop(svg('0 0 200 160', `<g transform="translate(58 -4)"><path d="M34 34 C36 22 32 14 24 8 L38 2 C50 10 54 22 52 36 Z" fill="#7c9c44" ${S}/></g><path d="M40 150 C0 140 -4 60 34 40 C50 28 70 28 80 34 C92 24 112 24 122 34 C136 26 154 30 168 42 C204 64 200 140 160 150 C146 160 124 158 100 156 C76 158 54 160 40 150 Z" fill="#f08c2c" ${S}/><path d="M78 36 C54 50 48 130 72 156 M124 36 C148 50 152 130 128 156 M42 40 C16 66 14 122 40 148 M160 40 C186 66 186 122 160 148" fill="none" stroke="#b45c1c" stroke-width="4" stroke-linecap="round"/><path d="M30 66 C22 82 22 98 26 112" fill="none" stroke="#fcc484" stroke-width="7" stroke-linecap="round"/><g class="grin"><path d="M62 78 q12 -12 24 0 M114 78 q12 -12 24 0" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M80 104 Q100 124 120 104" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/></g>`), mid, big, bh, ground);
    pumpkin.style.zIndex = '4';
    pumpkin.querySelector('.grin')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: last + 300, duration: 400, fill: 'both' });
    const swell = (at: number, from: number, to: number, y: number): Key[] => range(3, (one): Key[] => { const s = from + ((to - from) * (one + 1)) / 3; return [[at + one * 230, { s: from + ((to - from) * one) / 3, y }, OUT], [at + one * 230 + 110, { s: s * 1.080 }, SOFT], [at + one * 230 + 215, { s }]]; }).flat();
    const [a, c, d, e] = [0.120, 0.230, 0.420, 0.640];
    const [scaleH, cartH] = [h * 0.110, h * 0.130];
    track(pumpkin, [[0, { s: a, y: 0 }], [grow1, { s: a }, SOFT], [grow1 + 300, { s: 0.150 }], [scale - 300, { s: 0.150, y: 0 }, OUT], [scale - 80, { y: -h * 0.300 }, IN], [scale + 100, { y: -scaleH }], [scale + 180, { sy: 0.900 }, SOFT], [scale + 300, { sy: 1 }], ...swell(grow2 - 400, 0.150, c, -scaleH), [grow2 + 330, { y: -scaleH }, IN], [grow2 + 430, { y: 0 }], [cart - 320, { y: 0 }, OUT], [cart - 80, { y: -h * 0.340 }, IN], [cart + 120, { y: -cartH }], ...swell(grow3 - 500, c, d, -cartH), [grow3 + 250, { y: -cartH }, IN], [grow3 + 370, { y: 0 }], ...swell(grow4 - 100, d, e, 0), [burst, { s: e }, OUT], [burst + 200, { s: 0.850 }, SOFT], [last, { s: 1.040 }, SOFT], [last + 250, { s: 1 }], ...range(4, (one): Key => [last + 600 + one * 450, { sx: one % 2 ? 1 : 1.025, sy: one % 2 ? 1 : 0.980 }, SOFT])]);
    const off = w * 0.600 + h * 0.400;
    const come = (el: HTMLElement, at: number, breaks: number, flat: Key[]) => track(el, [[at - 750, { x: off }, OUT], [at - 100, { x: 0 }], [breaks, { x: 0, y: 0, r: 0 }], ...flat]);
    const base = p.prop(svg('0 0 140 60', `<path d="M10 6 H130 L122 18 H18 Z" fill="#c4d0d8" ${S}/><path d="M26 18 H114 L122 57 H18 Z" fill="#c85c3c" ${S}/><circle cx="70" cy="38" r="15" fill="#fff" ${S}/><path d="M60 40 a10 10 0 0 1 20 0" fill="none" stroke="${L}" stroke-width="2" stroke-dasharray="1 4"/><path class="needle" d="M70 38 L62 30" stroke="#c82c2c" stroke-width="3" stroke-linecap="round" style="transform-origin:70px 38px"/>`), mid, scaleH * 2.330, scaleH, ground);
    base.style.zIndex = '3';
    base.querySelector('.needle')!.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(80deg)', offset: 0.400 }, { transform: 'rotate(240deg)', offset: 0.700 }, { transform: 'rotate(1500deg)' }], { delay: scale + 100, duration: grow2 + 330 - scale - 100, fill: 'both' });
    come(base, scale, grow2 + 330, [[grow2 + 430, { sy: 0.180, sx: 1.350 }], [cart - 500, { o: 1 }], [cart - 200, { o: 0 }]]);
    const wagon = p.prop(svg('0 0 220 80', `<path d="M60 14 L2 4" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M60 14 L3 5" stroke="#a8703c" stroke-width="4" stroke-linecap="round"/><path d="M44 10 H206 L196 44 H54 Z" fill="#c8945c" ${S}/><path d="M50 26 H201" ${S}/>${[82, 168].map((x) => `<circle cx="${x}" cy="54" r="23" fill="#e8c48c" ${S}/><circle cx="${x}" cy="54" r="5" fill="${L}"/><path d="M${x} 32 V76 M${x - 22} 54 H${x + 22} M${x - 15} 39 L${x + 15} 69 M${x + 15} 39 L${x - 15} 69" stroke="${L}" stroke-width="2.600"/>`).join('')}`), mid, cartH * 2.750, cartH, ground);
    wagon.style.zIndex = '3';
    come(wagon, cart, grow3 + 250, [[grow3 + 370, { sy: 0.220, sx: 1.300 }], [barn - 500, { o: 1 }], [barn - 200, { o: 0 }]]);
    for (const [one, [at, y]] of ([[grow2 + 330, scaleH], [grow2 + 330, scaleH], [grow2 + 330, scaleH], [grow3 + 250, cartH], [grow3 + 250, cartH], [grow3 + 250, cartH]] as const).entries()) { const bit = p.prop(one < 3 ? svg('0 0 40 40', `<path d="M8 32 C2 24 34 26 30 18 C26 10 6 18 10 8 C14 2 26 4 32 8" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`) : svg('0 0 40 40', `<circle cx="20" cy="20" r="17" fill="#e8c48c" ${S}/><path d="M20 3 V37 M3 20 H37" ${S}/>`), mid, h * 0.070, h * 0.070, ground - y * 0.300); bit.style.zIndex = '5'; const way = [-1, 0.300, 1][one % 3]!; track(bit, [[at + 60, { o: 0 }], [at + 61, { o: 1, x: 0, y: 0 }, OUT], [at + 400, { x: way * h * 0.280, y: -h * 0.360, r: way * 300 }, IN], [at + 850, { x: way * h * 0.520, y: h * 0.200, r: way * 700 }]]); }
    // The barn was built for forty years of hay. Nobody had said anything about this.
    const barnW = phone ? w * 0.820 : h * 0.900;
    const barnH = barnW * 0.780;
    const WALL = (side: 0 | 1) => svg('0 0 100 150', `<g ${side ? 'transform="translate(100 0) scale(-1 1)"' : ''}><path d="M4 34 L99 2 V48 H60 V148 H4 Z" fill="#c8483c" ${S}/><path d="M22 34 V148 M41 28 V148 M60 22 V48 M79 14 V48" stroke="#943028" stroke-width="2.400"/><path d="M99 48 H60 V148" fill="none" stroke="#fff" stroke-width="6"/><path d="M14 64 h34 v30 h-34 Z" fill="#fce4a4" stroke="#fff" stroke-width="5"/><path d="M31 64 v30 M14 79 h34" stroke="#fff" stroke-width="3"/></g>`);
    const walls = ([0, 1] as const).map((side) => { const wall = p.prop(WALL(side), mid + (side ? 1 : -1) * barnW * 0.250, barnW * 0.500, barnH, ground); wall.style.zIndex = '5'; wall.style.transformOrigin = side ? '96% 100%' : '4% 100%'; return wall; });
    const roof = p.prop(svg('0 0 220 70', `<path d="M4 62 L30 30 L110 4 L190 30 L216 62 L196 68 L178 44 L110 22 L42 44 L24 68 Z" fill="#6c5448" ${S}/>`), mid, barnW * 1.120, barnW * 0.356, ground - barnH * 0.740);
    roof.style.zIndex = '6';
    const bulge = (side: number): Key[] => range(3, (one): Key[] => [[grow4 - 100 + one * 230, { x: side * h * 0.012 * one }, OUT], [grow4 + 10 + one * 230, { x: side * h * 0.012 * (one + 2) }, SOFT], [grow4 + 115 + one * 230, { x: side * h * 0.012 * (one + 1) }]]).flat();
    for (const [side, wall] of walls.entries()) { const way = side ? 1 : -1; track(wall, [[barn - 750, { x: off * 1.200 }, OUT], [barn, { x: 0 }], ...bulge(way), [burst, { r: 0 }, IN], [burst + 450, { r: way * 92 }], [burst + 520, { r: way * 88 }], [burst + 600, { r: way * 91 }], [9000, { o: 1 }], [9400, { o: 1 }]]); }
    track(roof, [[barn - 750, { x: off * 1.200 }, OUT], [barn, { x: 0 }], ...range(3, (one): Key[] => [[grow4 - 100 + one * 230, { y: -h * 0.010 * one }, OUT], [grow4 + 10 + one * 230, { y: -h * 0.040 - h * 0.010 * one, r: one % 2 ? 3 : -3 }, SOFT], [grow4 + 115 + one * 230, { y: -h * 0.010 * (one + 1), r: 0 }]]).flat(), [burst, { y: -h * 0.030 }, OUT], [burst + 600, { y: -h * 1.400, r: 60, x: h * 0.300 }]]);
    // Whoever planted it: with a watering can, and in the end with no further questions.
    const tall = h * 0.260;
    const cx = phone ? w * 0.150 : mid - h * 0.620;
    const HAT = `<path d="M4 10 C12 14 38 14 46 10 C42 4 36 6 34 6 C34 -4 16 -4 16 6 C14 6 8 4 4 10 Z" fill="#f4d484" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M16 5 C22 8 28 8 34 5" fill="none" stroke="#c85c3c" stroke-width="2.400"/>`;
    const CAN = `<path d="M-8 -6 H8 V8 H-8 Z M8 2 L18 -5 M16 -9 L21 -3" fill="#74b4c4" stroke="${L}" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round"/><path d="M-7 -6 C-6 -14 6 -14 7 -6" fill="none" stroke="${L}" stroke-width="1.700"/>`;
    const farmer = (mood: 'calm' | 'happy' | 'scared', paw: readonly [number, number] | null) => { const cat = p.prop(catSitSvg(MOWZER, mood, 'up', paw ? { front: 'left' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${HAT}${paw ? catHold(catCoat(MOWZER), `<g transform="translate(${paw[0]} ${paw[1]})">${CAN}</g>`, [[1, paw]] as never) : ''}</svg>`), cx, tall * 0.780, tall, ground + h * 0.030); cat.style.zIndex = '7'; return cat; };
    const [waters, stares, proud] = [farmer('calm', [48, 42]), farmer('scared', null), farmer('happy', null)];
    track(waters, [[0, { o: 1 }], ...range(4, (one): Key => [250 + one * 220, { r: one % 2 ? 0 : 7 }, SOFT]), [grow2, { o: 1, r: 0 }], [grow2 + 1, { o: 0 }]]);
    track(stares, [[grow2, { o: 0 }], [grow2 + 1, { o: 1 }], ...[grow2 + 330, grow3 + 250, burst].map((at): Key[] => [[at, { y: 0 }, OUT], [at + 130, { y: -h * 0.050 }, IN], [at + 270, { y: 0 }]]).flat(), [last, { o: 1 }], [last + 1, { o: 0 }]]);
    // On top there is a good view of what used to be the barn.
    const topY = -(bh * 0.780) + h * 0.010;
    track(proud, [[last, { o: 0, x: 0, y: 0 }], [last + 1, { o: 1 }], [last + 250, { sy: 0.850 }, OUT], [last + 380, { sy: 1 }, OUT], [last + 800, { x: (mid + big * 0.230 - cx) * 0.700, y: topY - h * 0.140 }, IN], [last + 1080, { x: mid + big * 0.230 - cx, y: topY }], [last + 1150, { sy: 0.880 }, SOFT], [last + 1300, { sy: 1 }], [last + 1700, { r: 4 }, SOFT], [last + 2050, { r: -3 }, SOFT]]);
    p.say('bubble', 300, 520);
    p.say('servo', grow2 - 300, grow3 - 400);
    p.say('twang', grow2 + 350);
    p.say('tok', scale + 100, cart + 120);
    p.say('crackle', grow3 + 270, burst);
    p.say('stomp', grow3 + 370, burst + 450, last + 1080);
    p.say('rumble', grow4, burst + 50);
    p.voice('meow5', grow3 + 400, 1.100, 0.350);
    p.voice('trill1', last + 1200, 1, 0.500);
  }],
  show: { shapes: ['leaf', 'star', 'dot'], colors: ['#f08c2c', '#fcc484', '#7c9c44', '#c8483c'] },
};
export default day;
