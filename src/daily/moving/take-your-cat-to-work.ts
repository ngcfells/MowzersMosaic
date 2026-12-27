/** Take Your Cat to Work Day: a cat lies down on the keyboard, and rows of nonsense type the tiles away; a board meeting with slides, a chart, a cat on the chart, and the shares go up. */
import { IN, OUT, SOFT, cover, curledCat, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#303848';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const NONSENSE = 'jjjjjj;;;;lkkkkkkk9999oo==ppppp]]]]mmmm,,,,nnnhhhhhh7777yyyy';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height, bottom } = b.box;
    const [desk, walks, flops, types, scrolls] = [60, 250, 1150, 1350, 3900];
    const sheet = b.prop(`<div style="position:absolute;inset:0;border-radius:8px;background:#fdfdf8;border:3px solid ${L};box-sizing:border-box"></div>`, b.mid.x, b.mid.y, width * 1.060, height * 1.040, true);
    sheet.style.zIndex = '1';
    track(sheet, [[desk, { o: 0 }], [desk + 400, { o: 1 }], [5000, { o: 1 }], [5500, { o: 0 }]]);
    const kw = Math.min(width * 0.980, height * 0.900);
    const kh = kw * 0.260;
    const ky = Math.min(b.view.height - kh * 0.500 - 6, bottom - kh * 0.350);
    const board = b.prop(keyboard(kw), b.mid.x, ky, kw, kh);
    board.style.zIndex = '7';
    track(board, [[desk, { y: b.view.height * 0.500, o: 1 }, OUT], [desk + 450, { y: 0 }], [flops, { y: 0 }, OUT], [flops + 80, { y: kh * 0.060 }, OUT], [flops + 260, { y: 0 }], [4650, { y: 0 }, IN], [5400, { y: b.view.height * 0.500 }]]);
    // It walks along it first, to find the warmest part, and that is the whole of it.
    const cw = kw * 0.480;
    const from = b.mid.x + b.view.width * 0.500 + cw;
    const walker = b.prop(sideSvg(1), b.mid.x, ky - kh * 0.320 - cw * 0.200, cw, cw * 0.600);
    walker.style.zIndex = '8';
    walker.style.scale = '-1 1';
    const strides = 6;
    track(walker, [...range(strides + 1, (one): Key => [walks + ((flops - walks) * one) / strides, { o: 1, x: ((b.mid.x - from) * (strides - one)) / strides, y: one % 2 ? -cw * 0.040 : 0, r: one % 2 ? 2 : -2 }, 'linear']), [flops + 1, { o: 0 }]]);
    const sleeper = b.prop(curledCat(1), b.mid.x, ky - kh * 0.180 - cw * 0.300, cw * 1.200, cw * 0.600);
    sleeper.style.zIndex = '8';
    sleeper.style.transformOrigin = '50% 100%';
    track(sleeper, [[flops, { o: 0, sy: 1.250, sx: 0.900 }], [flops + 1, { o: 1 }, IN], [flops + 90, { sy: 0.820, sx: 1.100 }, OUT], [flops + 260, { sy: 1, sx: 1 }, SOFT], ...range(6, (one): Key => [flops + 700 + one * 420, { sy: one % 2 ? 1 : 1.060 }, SOFT]), [4650, { y: 0, sy: 1 }, IN], [5400, { y: b.view.height * 0.500 }]]);
    // Row after row, as fast as a key repeats that is slept on.
    const each = (scrolls - 150 - types) / b.rows;
    for (const tile of b.tiles) {
      const letter = NONSENSE[Math.floor((tile.row * b.cols + tile.col) * 0.700 + tile.row * 5) % NONSENSE.length]!;
      const at = types + tile.row * each + ((tile.x - left) / width) * each;
      const typed = cover(tile, 'inset:-6%;background:#fdfdf8', `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><text x="30" y="44" text-anchor="middle" font-family="Consolas, Menlo, monospace" font-weight="700" font-size="46" fill="${tile.row % 4 === 2 ? '#c4444c' : L}">${letter}</text></svg>`);
      track(typed, [[at, { o: 0 }], [at + 20, { o: 1 }]]);
      const line = height / b.rows;
      track(tile.el, [[at - 40, { y: 0, s: 1 }, IN], [at + 20, { s: 0.900 }, OUT], [at + 110, { s: 1 }], ...range(6, (one): Key[] => [[scrolls + one * 170, { y: -one * line * (b.rows / 5) }, OUT], [scrolls + one * 170 + 110, { y: -(one + 1) * line * (b.rows / 5) }]]).flat(), [scrolls + 1100, { o: 1 }], [scrolls + 1101, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    const caret = b.prop(`<div style="position:absolute;inset:0;background:${L}"></div>`, left, b.box.top + height / b.rows / 2, Math.max(3, b.size * 0.120), b.size * 0.900);
    caret.style.zIndex = '4';
    track(caret, [[types - 300, { o: 0 }], [types - 299, { o: 1 }], ...range(b.rows, (row): Key[] => [[types + row * each, { x: 0, y: (row * height) / b.rows }, 'linear'], [types + (row + 0.960) * each, { x: width }, 'linear']]).flat(), [scrolls, { o: 1 }], [scrolls + 1, { o: 0 }]]);
    b.say('scuttle', walks + 150, walks + 600);
    b.say('stomp', flops + 60);
    b.say('tok', ...range(16, (one) => types + one * 155));
    b.voice('purr', flops + 500, 1, 0.500);
    b.say('stamp', ...range(6, (one) => scrolls + one * 170));
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#c8d4dc 0 76%, #7c8c9c 76.300%, #6c7c8c)');
    // Slide one: fish. Slide two: more fish. Slide three: the shares.
    const sw = phone ? w * 0.880 : h * 1.050;
    const sh = sw * 0.560;
    const top = p.floor * 0.180;
    const foot = top + sh;
    const [second, third, falls, climbs, lands, cheers] = [2000, 3700, 4000, 5300, 6300, 7300];
    const screen = p.prop(`<div style="position:absolute;inset:0;background:#fff;border:4px solid ${L};border-radius:6px;box-sizing:border-box"></div>`, mid, sw, sh, foot);
    screen.style.zIndex = '1';
    const FISH = (x: number, y: number, s: number, hue: string) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 0 C-10 -14 12 -14 22 0 C12 14 -10 14 -20 0 Z M-18 0 L-34 -11 V11 Z" fill="${hue}" stroke="${L}" stroke-width="2.500" stroke-linejoin="round"/><circle cx="11" cy="-3" r="2.200" fill="${L}"/></g>`;
    const slide = (inner: string) => { const el = p.prop(svg('0 0 200 112', inner), mid, sw * 0.960, sh * 0.940, foot - sh * 0.030); el.style.zIndex = '2'; return el; };
    const one = slide(`<circle cx="58" cy="58" r="38" fill="#5c94c4" ${S}/><path d="M58 58 V20 A38 38 0 0 1 93 73 Z" fill="#f4b44c" ${S}/><path d="M58 58 L93 73 A38 38 0 0 1 40 91 Z" fill="#e4746c" ${S}/>${FISH(144, 34, 0.900, '#5c94c4')}${FISH(144, 62, 0.900, '#f4b44c')}${FISH(144, 90, 0.900, '#e4746c')}`);
    const two = slide(`<path d="M20 98 H184 M20 98 V14" fill="none" ${S}/>${[1, 2, 3, 4].map((count, column) => range(count, (row) => FISH(48 + column * 38, 88 - row * 19, 0.620, ['#5c94c4', '#f4b44c', '#e4746c', '#6cac7c'][column]!)).join('')).join('')}`);
    const three = slide(`<path d="M16 100 H188 M16 100 V10" fill="none" ${S}/><path d="M16 78 H188 M16 56 H188 M16 34 H188" stroke="#c8d4dc" stroke-width="1.500"/>`);
    const flip = (el: HTMLElement, from: number, till: number) => track(el, [[from, { o: from ? 0 : 1, x: from ? sw * 0.060 : 0 }, OUT], [from + 250, { o: 1, x: 0 }], ...(till ? [[till, { o: 1 }], [till + 200, { o: 0 }]] as Key[] : [])]);
    flip(one, 0, second);
    flip(two, second, third);
    flip(three, third, 0);
    // The shares are one long line. It goes down, until somebody sits on the other end of it.
    const lw = sw * 0.720;
    const middle = foot - sh * 0.470;
    const shares = p.prop(`<svg viewBox="0 0 200 40" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><path pathLength="100" d="M2 20 L30 12 L52 27 L82 14 L108 27 L136 13 L164 26 L192 20" fill="none" stroke="#c43c4c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path class="tip" d="M184 6 L202 20 L184 34 Z" fill="#c43c4c" stroke="#c43c4c" stroke-width="3" stroke-linejoin="round"/></svg>`, mid + sw * 0.010, lw, lw * 0.200, middle + lw * 0.100);
    shares.style.zIndex = '3';
    shares.style.transformOrigin = '50% 50%';
    track(shares, [[falls, { o: 0, r: 0 }], [falls + 200, { o: 1 }, SOFT], [falls + 1000, { r: 19 }], [lands, { r: 19 }, OUT], [lands + 260, { r: -23 }, SOFT], [lands + 460, { r: -16 }, SOFT], [lands + 640, { r: -20 }], [cheers + 900, { r: -20, s: 1 }, SOFT], [cheers + 1300, { s: 1.060 }, SOFT], [cheers + 1700, { s: 1 }]]);
    const green = p.prop(shares.innerHTML.replaceAll('#c43c4c', '#3c9c5c'), mid + sw * 0.010, lw, lw * 0.200, middle + lw * 0.100);
    green.style.zIndex = '3';
    green.style.transformOrigin = '50% 50%';
    track(green, [[lands + 200, { o: 0, r: -18 }], [lands + 260, { r: -23 }, SOFT], [lands + 460, { r: -16, o: 1 }, SOFT], [lands + 640, { r: -20 }], [cheers + 900, { s: 1 }, SOFT], [cheers + 1300, { s: 1.060 }, SOFT], [cheers + 1700, { s: 1 }]]);
    // The one who was only brought along today. It saw something move on the wall.
    const ks = sh * 0.420;
    const seat = { x: mid - lw * 0.400, y: middle + lw * 0.400 * Math.sin((20 * Math.PI) / 180) };
    const kitten = p.prop(catSitSvg(0, 'happy', 'up'), seat.x, ks * 0.780, ks, seat.y);
    kitten.style.zIndex = '4';
    const high = -lw * 0.400 * 2 * Math.sin((19.500 * Math.PI) / 180);
    const begin = phone ? -w * 0.300 : -h * 0.550;
    track(kitten, [[climbs - 200, { o: 0, x: begin, y: p.floor - seat.y, r: 0 }], [climbs - 199, { o: 1 }, OUT], [climbs + 500, { x: begin * 0.300, y: high - sh * 0.300, r: 10 }, IN], [lands, { x: 0, y: high, r: 0, sy: 1 }, OUT], [lands + 60, { sy: 0.850 }, OUT], [lands + 260, { y: lw * 0.020, sy: 1.050 }, SOFT], [lands + 460, { y: -lw * 0.040, sy: 1 }, SOFT], [lands + 640, { y: 0 }], ...range(4, (nod): Key => [cheers + nod * 450, { r: nod % 2 ? 4 : -4 }, SOFT]), [9500, { r: 0 }]]);
    // The board. They have ties, and have understood none of it.
    const TIE = (hue: string) => `<path d="M21 34 H29 L27 38 L30 50 L25 55 L20 50 L23 38 Z" fill="${hue}" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/>`;
    const cs = h * (phone ? 0.260 : 0.330);
    const table = p.floor - h * 0.110;
    const seats = phone ? [[1, 0.400], [3, 0.620], [4, 0.840]] as const : [[1, 0.330], [3, 0.460], [4, 0.590], [2, 0.720]] as const;
    const across = phone ? w : h * 2;
    const start = phone ? 0 : mid - h * 0.900;
    for (const [index, [paint, part]] of seats.entries()) {
      const x = start + across * part;
      const make = (mood: 'calm' | 'happy') => { const el = p.prop(catSitSvg(paint, mood).replace(/<\/svg>$/, `${TIE(['#c4545c', '#5c7cb4', '#5c9c74', '#d49c3c'][index]!)}</svg>`), x, cs * 0.780, cs, table + cs * 0.280); el.style.zIndex = '5'; return el; };
      const [grave, glad] = [make('calm'), make('happy')];
      const at = cheers - 400 + index * 90;
      track(grave, [[0, { r: 0 }], [900 + index * 100, { r: 0 }, SOFT], [1200 + index * 100, { r: index % 2 ? 4 : -4 }, SOFT], [1700 + index * 100, { r: 0 }], [falls + 500, { y: 0 }, SOFT], [falls + 1000, { y: h * 0.030 }], [lands + 100, { y: h * 0.030 }, OUT], [lands + 250, { y: 0 }], [at, { o: 1 }], [at + 1, { o: 0 }]]);
      track(glad, [[at, { o: 0 }], [at + 1, { o: 1 }], ...range(8, (hop): Key => [at + 150 + hop * 190, { y: hop % 2 ? 0 : -h * 0.050 }, hop % 2 ? OUT : IN]), [at + 1700, { y: 0 }]]);
    }
    const desk = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M14 2 H386 L398 22 H2 Z" fill="#b48c64" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M8 22 H392 V60 H8 Z" fill="#94704c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, start + across * (phone ? 0.620 : 0.525), across * (phone ? 0.740 : 0.580), h * 0.170, p.floor);
    desk.style.zIndex = '6';
    for (const [index, [, part]] of seats.entries()) { const cup = p.prop(svg('0 0 50 40', `<path d="M36 12 C50 10 48 28 34 26" fill="none" ${S} stroke-width="4"/><path d="M6 6 H37 V24 C37 40 6 40 6 24 Z" fill="${['#fff', '#fce4a4', '#c4e4f4', '#f4c4cc'][index]!}" ${S}/>`), start + across * (part + 0.045), h * 0.055, h * 0.044, table + h * 0.010); cup.style.zIndex = '7'; }
    // And the one who prepared this for three weeks.
    const speaker = p.prop('', phone ? w * 0.140 : mid - h * 0.720, cs * 0.860, cs * 1.100, p.floor - h * 0.020);
    speaker.style.zIndex = '7';
    const stick = `<path d="M40 40 L64 6" stroke="${L}" stroke-width="3" stroke-linecap="round"/><path d="M40 40 L64 6" stroke="#d4a464" stroke-width="1.400" stroke-linecap="round"/>`;
    speaker.innerHTML = catSitSvg(6, 'calm', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${TIE('#8c5ca4')}${catHold(catCoat(6), stick, [[1, [42, 37]]] as never)}</svg>`);
    track(speaker, [[0, { r: 0 }], [600, { r: 0 }, SOFT], [850, { r: 5 }, SOFT], [1200, { r: 0 }], [second, { r: 0 }, SOFT], [second + 300, { r: 5 }, SOFT], [second + 700, { r: 0 }], [falls + 300, { r: 0 }, SOFT], [falls + 900, { r: -5, y: h * 0.015 }], [lands, { r: -5 }, OUT], [lands + 250, { r: 6, y: 0 }], [lands + 700, { r: 0 }]]);
    const bubble = p.prop(`<svg viewBox="0 0 60 44" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M8 3 H52 C58 3 58 9 58 14 V22 C58 32 54 33 48 33 H26 L16 42 L17 33 H10 C3 33 2 30 2 22 V12 C2 6 3 3 8 3 Z" fill="#fff" stroke="${L}" stroke-width="2.500" stroke-linejoin="round"/><path d="M14 18 h.1 M30 18 h.1 M46 18 h.1" stroke="${L}" stroke-width="7" stroke-linecap="round"/></svg>`, phone ? w * 0.240 : mid - h * 0.610, h * 0.120, h * 0.088, p.floor - h * 0.020 - cs * 1.080);
    bubble.style.zIndex = '7';
    track(bubble, [[400, { o: 0, s: 0.500 }], [550, { o: 1, s: 1 }], [1700, { o: 1 }], [1800, { o: 0 }], [second + 300, { o: 0 }], [second + 400, { o: 1 }], [third - 200, { o: 1 }], [third - 100, { o: 0 }]]);
    p.say('shutter', second, third);
    p.voice('meow1', 600, 0.800, 0.350);
    p.voice('meow3', second + 400, 0.800, 0.350);
    p.say('servo', falls + 300);
    p.voice('kitten1', climbs, 1.100, 0.500);
    p.say('stomp', lands);
    p.say('whoosh', lands + 80);
    p.say('coin', cheers, cheers + 250, cheers + 500);
    p.voice('trill', cheers + 200, 1, 0.500);
  }],
  show: { shapes: ['paper', 'coin', 'fish'], colors: ['#3c9c5c', '#f4b44c', '#5c94c4', '#fff'] },
};

/** A keyboard as wide as `kw`, 260 x 68, with the odd key in red. */
function keyboard(kw: number): string {
  const keys = range(3, (row) => range(12, (col) => `<path d="M${14 + col * 19.500 + row * 3} ${10 + row * 15} h14 v11 h-14 Z" fill="${(row * 5 + col) % 13 === 4 ? '#e4746c' : '#f4f4ec'}" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>`).join('')).join('');
  return `<svg viewBox="0 0 260 68" style="display:block;width:${kw.toFixed(0)}px;height:100%" aria-hidden="true"><path d="M8 3 H252 C256 3 257 6 257 10 V58 C257 63 255 65 250 65 H10 C5 65 3 63 3 58 V10 C3 6 4 3 8 3 Z" fill="#8c98a8" stroke="${L}" stroke-width="3"/>${keys}<path d="M74 55 H186 V62 H74 Z" fill="#f4f4ec" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/></svg>`;
}
export default day;
