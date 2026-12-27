/** Banana Split Day: the tiles are peeled, three strips each, and slip out from under a foot; a banana boat with three round sailors sets out over a sea of cream for Cherry Island. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

const L = '#5c3c14';
const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const [turns, peels, steps] = [100, 900, 2100];
    const each = 850;
    const bands = 3;
    for (const tile of b.tiles) {
      const own = b.random();
      const flash = turns + (tile.row / b.rows) * 500;
      const peel = peels + own * 800;
      const skin = cover(tile, 'inset:0;background:#ffd83c;border-radius:16%;box-shadow:inset 0 0 0 1px #a87c14', '<div style="position:absolute;left:44%;top:-6%;width:14%;height:18%;background:#7c5414;border-radius:3px"></div>');
      track(skin, [[flash, { o: 0 }], [flash + 200, { o: 1 }], [peel + 60, { o: 1 }], [peel + 120, { o: 0 }]]);
      const open = cover(tile, 'inset:0;background:none;overflow:visible', '<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:-22%;width:144%;height:144%;overflow:visible"><g stroke="#a87c14" stroke-width="1.600" stroke-linejoin="round"><path d="M20 20 C8 12 0 14 -2 24 C4 20 12 24 20 28 Z" fill="#ffd83c"/><path d="M20 20 C32 12 40 14 42 24 C36 20 28 24 20 28 Z" fill="#ffd83c"/><path d="M14 22 C10 30 12 40 20 44 C28 40 30 30 26 22 Z" fill="#ffe47c"/><path d="M12 24 C10 10 14 2 20 1 C26 2 30 10 28 24 C26 29 14 29 12 24 Z" fill="#fff8dc"/></g><path d="M18 8 V20 M22 6 V18" stroke="#e8d8a4" stroke-width="1.600" stroke-linecap="round"/></svg>');
      track(open, [[peel + 40, { s: 0.300, o: 0 }], [peel + 60, { o: 1 }, OUT], [peel + 260, { s: 1.200 }, SOFT], [peel + 400, { s: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: peel, duration: 100, fill: 'both' }));
      // It is always the one that looked safe.
      const band = Math.min(bands - 1, Math.floor((tile.row / b.rows) * bands));
      const way = band % 2 ? -1 : 1;
      const at = steps + band * each + 60 + own * 130;
      track(tile.el, [[at, { x: 0, y: 0, r: 0 }, OUT], [at + 330, { x: way * width * (0.300 + own * 0.500), y: -b.size * (0.500 + own * 3), r: way * own * 300 }, IN], [Math.min(5570, at + 1150), { x: way * (width * 0.600 + b.view.width * 0.500), y: b.size * 3 * own, r: way * (300 + own * 500) }]]);
    }
    const { fur, line } = catCoat(0);
    const size = Math.min(width * 0.460, height * 0.300);
    // One foot. It belongs to somebody who was looking at the sky.
    const leg = b.prop(svg('0 0 100 300', `<path d="M30 -20 C28 120 26 200 24 246 C10 250 4 264 8 278 C14 294 76 296 86 280 C92 266 84 252 74 246 C72 200 70 120 70 -20 Z" fill="${fur}" stroke="${line}" stroke-width="4" stroke-linejoin="round"/><path d="M29 60 h20 M28 104 h22 M27 148 h21 M26 192 h22" stroke="${catCoat(0).mark}" stroke-width="8" stroke-linecap="round"/><path d="M30 291 V276 M47 293 V277 M64 292 V276" stroke="${line}" stroke-width="4" stroke-linecap="round"/>`), b.mid.x, top - size * 1.500, size, size * 3);
    leg.style.zIndex = '7';
    leg.style.transformOrigin = '50% 0';
    track(leg, [[steps - 500, { y: -size, r: 0 }], ...range(bands, (band): Key[] => { const at = steps + band * each; const way = band % 2 ? -1 : 1; const down = ((band + 0.700) / bands) * height; return [[at - 260, { x: -way * width * 0.060, y: down - size * 0.900, r: 0 }, IN], [at, { x: 0, y: down, r: 0 }, OUT], [at + 190, { x: -way * width * 0.200, y: down - size * 0.100, r: way * 26 }, SOFT], [at + 420, { x: -way * width * 0.120, y: down - size * 1.200, r: -way * 8 }]]; }).flat(), [5300, { y: -size * 1.500, r: 0 }]]);
    b.say('tok', peels + 100, peels + 400, peels + 700);
    for (const band of range(bands, (index) => index)) { b.say('squeak', steps + band * each + 40); b.say('whoosh', steps + band * each + 150); }
    b.voice('meow5', steps + 2 * each + 250, 1.100, 0.600);
    b.say('thud', 5000);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#ffb4c8, #ffe4cc 75%)');
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const [sets, sees, lands] = [300, 4300, 7300];
    p.prop(svg('0 0 100 100', `<path d="M50 4 L58 26 L80 14 L74 38 L97 46 L76 58 L86 82 L62 74 L50 97 L40 74 L16 84 L25 60 L3 50 L26 40 L18 16 L42 27 Z" fill="#fff0a4" stroke="#e8a83c" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="50" r="22" fill="#ffd83c" stroke="#e8a83c" stroke-width="3"/>`), mid - w * 0.320, h * 0.260, h * 0.260, p.floor - h * 0.640);
    // Chocolate, cream, and one cherry the size of a church.
    const islandX = mid + (phone ? w * 0.270 : w * 0.300);
    const island = p.prop(svg('0 0 200 200', `<path d="M112 78 C116 40 130 18 156 6" fill="none" stroke="#5c7c1c" stroke-width="6" stroke-linecap="round"/><path d="M134 26 C146 6 176 8 184 22 C168 34 148 36 134 26 Z" fill="#7cb43c" ${S}/><circle cx="104" cy="98" r="33" fill="#d81c3c" ${S}/><path d="M84 88 C86 78 94 74 100 74" fill="none" stroke="#ffa4b4" stroke-width="6" stroke-linecap="round"/><path d="M52 128 C44 108 72 98 80 112 C92 98 122 100 126 114 C142 102 162 116 152 132 C166 142 158 156 144 154 H60 C42 154 40 134 52 128 Z" fill="#fff" ${S}/><path d="M6 198 C10 170 34 146 62 144 C90 152 124 142 146 146 C176 152 192 176 196 198 Z" fill="#7c4420" ${S}/><path d="M40 170 l12 5 M78 164 l11 -6 M116 172 l13 3 M150 166 l8 8 M96 186 l12 -2" stroke-width="6" stroke-linecap="round" stroke="#ffe05c"/><path d="M58 184 l10 -5 M134 186 l11 4 M166 182 l9 -5" stroke-width="6" stroke-linecap="round" stroke="#ff8cb4"/>`), islandX, h * 0.560, h * 0.560, p.floor - h * 0.100);
    island.style.zIndex = '2';
    track(island, [[0, { x: w * 0.500, s: 0.300, o: 0 }], [1500, { x: w * 0.080, s: 0.340, o: 0 }], [2500, { s: 0.380, o: 1 }, SOFT], [lands, { x: 0, s: 1 }]]);
    // The sea is whipped twice a day.
    const wave = (z: string, foot: number, tone: string, edge: string, ms: number, way: number) => { const sea = p.prop(`<svg viewBox="0 0 480 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V26 ${range(8, (one) => `C${one * 60 + 6} 0 ${one * 60 + 36} 0 ${one * 60 + 44} 14 C${one * 60 + 34} 12 ${one * 60 + 40} 28 ${one * 60 + 60} 26`).join(' ')} V60 Z" fill="${tone}" stroke="${edge}" stroke-width="2.600" vector-effect="non-scaling-stroke"/></svg>`, mid, Math.max(w, h * 1.400) * 1.500, h * 0.180, foot); sea.style.zIndex = z; const step = (Math.max(w, h * 1.400) * 1.500) / 8; sea.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${way * step}px)` }], { duration: ms, iterations: Infinity }); };
    wave('1', p.floor - h * 0.080, '#ffeedc', '#e4c4a4', 5200, -1);
    wave('3', p.floor - h * 0.020, '#fff6e8', '#e4c4a4', 4200, -1);
    wave('6', p.floor + h * 0.060, '#fffdf4', '#e4c4a4', 3400, -1);
    // Vanilla, strawberry, chocolate. Nobody can say who is captain; all three have the hat.
    const sailor = (cx: number, cy: number, fur: string, line: string, mark: string, mood: 'happy' | 'scared' | 'calm', extra = '') => `<g><path d="M${cx - 27} ${cy + 18} C${cx - 34} ${cy + 28} ${cx - 20} ${cy + 32} ${cx - 14} ${cy + 26} C${cx - 8} ${cy + 34} ${cx + 6} ${cy + 34} ${cx + 10} ${cy + 26} C${cx + 20} ${cy + 33} ${cx + 34} ${cy + 28} ${cx + 27} ${cy + 18} Z" fill="${fur}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>${catFace(cx, cy, 28, { fur, line, mark }, mood)}<path d="M${cx - 15} ${cy - 20} C${cx - 20} ${cy - 40} ${cx + 20} ${cy - 40} ${cx + 15} ${cy - 20} Z" fill="#fff" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="M${cx - 18} ${cy - 20} C${cx - 8} ${cy - 15} ${cx + 8} ${cy - 15} ${cx + 18} ${cy - 20}" fill="none" stroke="#3c6cb8" stroke-width="6" stroke-linecap="round"/>${extra}</g>`;
    const glass = `<g transform="translate(196 62) rotate(-8)"><path d="M0 -6 H26 V6 H0 Z M26 -9 H48 V9 H26 Z" fill="#e8b45c" ${S}/><path d="M6 -6 V6 M14 -6 V6 M34 -9 V9 M41 -9 V9" stroke="#a87428" stroke-width="2"/></g>`;
    const boat = (moods: readonly ('happy' | 'scared' | 'calm')[], look: boolean) => svg('0 0 260 170', `<path d="M118 40 V-44" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path class="sail" d="M121 -42 C150 -40 166 -24 164 -6 C150 -12 134 -10 121 -4 Z" fill="#ff7ca4" ${S}/>${sailor(66, 78, '#fff0c8', '#8c6c34', '#f0d490', moods[0]!)}${sailor(124, 72, '#ffa4bc', '#8c3c54', '#e87c9c', moods[1]!)}${sailor(182, 78, '#a8683c', '#4c2410', '#7c4420', moods[2]!, look ? glass : '')}<path d="M8 74 C4 66 10 58 18 62 C36 104 84 126 132 124 C182 124 224 104 240 66 C246 58 256 62 252 74 C240 132 190 164 130 164 C68 164 22 130 8 74 Z" fill="#ffd83c" ${S}/><path d="M22 90 C46 128 90 142 132 142 C178 142 218 124 238 92" fill="none" stroke="#e8b01c" stroke-width="5" stroke-linecap="round"/><path d="M6 72 C2 62 10 56 19 62 M241 64 C248 56 256 62 252 74" fill="none" stroke="#7c5414" stroke-width="8" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" ');
    const wide = Math.min(h * 0.640, w * 0.660);
    const boatX = phone ? mid - w * 0.130 : mid - w * 0.060;
    const from = -(boatX + wide);
    const route = (extra: readonly Key[], html: string) => { const one = p.prop(html, boatX, wide, wide * 0.654, p.floor - h * 0.030); one.style.zIndex = '5'; one.querySelector('.sail')?.animate([{ d: 'path("M121 -42 C150 -40 166 -24 164 -6 C150 -12 134 -10 121 -4 Z")' }, { d: 'path("M121 -42 C154 -44 172 -28 164 -6 C152 -4 134 -4 121 -4 Z")' }], { duration: 600, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); track(one, [...extra.slice(0, 1), ...range(14, (step): Key => { const part = (step + 1) / 14; return [sets + part * (lands - sets), { x: from * (1 - part) ** 1.700, y: step % 2 ? 0 : -h * 0.030, r: step % 2 ? 3 : -4 }, SOFT]; }), ...range(5, (step): Key => [lands + 400 + step * 450, { y: step % 2 ? 0 : -h * 0.012, r: step % 2 ? 1 : -1 }, SOFT])]); return one; };
    const calm = route([[0, { x: from }]], boat(['happy', 'happy', 'calm'], true));
    const land = route([[0, { x: from }]], boat(['scared', 'scared', 'happy'], false));
    const ashore = route([[0, { x: from }]], boat(['happy', 'happy', 'happy'], false));
    for (const [one, first, last] of [[calm, 0, sees], [land, sees, sees + 1600], [ashore, sees + 1600, 10000]] as const) one.firstElementChild!.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: first / 10000 }, { opacity: 1, offset: Math.min(1, first / 10000) }, { opacity: 1, offset: Math.min(1, last / 10000) }, { opacity: last < 10000 ? 0 : 1, offset: Math.min(1, last / 10000) }, { opacity: last < 10000 ? 0 : 1, offset: 1 }], { duration: 10000, fill: 'both' });
    const cry = p.prop(svg('0 0 60 60', `<path d="M4 6 H56 V42 H26 L14 56 L15 42 H4 Z" fill="#fff" ${S}/><path d="M30 13 V27 M30 35 V35.500" stroke="#d81c3c" stroke-width="6" stroke-linecap="round"/>`), boatX + wide * 0.100, h * 0.120, h * 0.120, p.floor - wide * 0.780);
    cry.style.zIndex = '7';
    track(cry, [[sees, { s: 0, o: 0 }], [sees + 1, { o: 1 }, OUT], [sees + 200, { s: 1.200 }, SOFT], [sees + 320, { s: 1 }], [sees + 1300, { s: 1 }, IN], [sees + 1500, { s: 0 }]]);
    // Weather on this coast: hundreds and thousands.
    for (const one of range(phone ? 22 : 44, (index) => index)) { const bit = p.prop(svg('0 0 10 24', `<path d="M5 4 V20" stroke="${['#ff5c8c', '#5cb4e8', '#8cd05c', '#ffb43c', '#a87ce0'][one % 5]!}" stroke-width="7" stroke-linecap="round"/>`), w * ((one * 0.755) % 1), h * 0.015, h * 0.036, p.floor); bit.style.zIndex = one % 3 ? '4' : '7'; const at = lands - 300 + ((one * 0.570) % 1) * 1500; track(bit, [[at, { y: -h * 1.050, r: one * 50, o: 0 }], [at + 1, { o: 1 }], [Math.min(9950, at + 1500), { y: -h * 0.040, r: one * 50 + 300 }]]); }
    p.say('gust', 400, 2600);
    p.say('splash', 1500, 3400);
    p.voice('meow2', sees + 100, 1.200);
    p.voice('trill1', sees + 700);
    p.say('horn', lands - 900);
    p.say('jingle', lands + 100);
    p.voice('purr', 8700);
  }],
  show: { shapes: ['heart', 'star', 'pearl'], colors: ['#ffd83c', '#ffa4bc', '#d81c3c', '#fff0c8'] },
};
export default day;
