/** Dewey Decimal System Day: the tiles are given numbers, put on a cart and shelved where they belong, shh; in a library at night one book is a place off, and the shelves roll through the halls to mend it. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c2c24';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const HUES = ['#c4544c', '#d8843c', '#dcb44c', '#6ca05c', '#4c94a4', '#5c70b4', '#8c5ca4', '#b4607c', '#8c7060', '#5c646c'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height, bottom } = b.box;
    const [numbers, loads, rolls, hush, dark] = [80, 1000, 1750, 4000, 4700];
    const long = 1900;
    const many = b.tiles.length;
    // First come, last shelved: the hundreds decide it, then the tens, and then what comes after the point.
    const marks = range(many, (one) => ({ one, value: ((one * 0.618) % 1) * 1000 }));
    const rank = [...marks].sort((one, two) => one.value - two.value).reduce<number[]>((all, { one }, place) => { all[one] = place; return all; }, []);
    const rows = Math.max(2, Math.ceil(many / b.cols));
    const pitch = { x: width / b.cols, y: height / rows };
    for (const row of range(rows, (index) => index)) { const board = b.prop(`<div style="position:absolute;inset:0;background:#a4744c;border:2.500px solid ${L};border-radius:3px;box-sizing:border-box"></div>`, b.mid.x, top + pitch.y * (row + 1) - 2, width * 1.040, Math.max(5, pitch.y * 0.110)); board.style.zIndex = '3'; track(board, [[loads + 300 + row * 50, { o: 0, sx: 0 }], [loads + 301 + row * 50, { o: 1 }, OUT], [loads + 650 + row * 50, { sx: 1 }], [dark + 200, { o: 1 }], [5400, { o: 0 }]]); }
    const cw = Math.min(width * 0.400, 170);
    const cartY = Math.min(b.view.height - cw * 0.340, bottom + cw * 0.050);
    const from = { x: left + cw * 0.100, y: cartY - cw * 0.200 };
    const cartAt = (time: number) => ((time - rolls) / long) * width;
    const cart = b.prop(svg('0 0 120 90', `<path d="M10 10 V72 H110 V10" fill="none" stroke="${L}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 10 V72 H110 V10" fill="none" stroke="#7c94a4" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 40 H110 V50 H10 Z M10 66 H110 V76 H10 Z" fill="#a4bcc8" ${S}/><circle cx="24" cy="82" r="7" fill="${L}"/><circle cx="96" cy="82" r="7" fill="${L}"/>`), from.x, cartY, cw, cw * 0.750);
    cart.style.zIndex = '7';
    track(cart, [[loads - 300, { x: -b.view.width * 0.700, o: 1 }, OUT], [loads + 150, { x: 0 }], [rolls, { x: 0 }, 'linear'], [rolls + long, { x: width }, IN], [rolls + long + 500, { x: width + b.view.width * 0.700 }]]);
    for (const [index, tile] of b.tiles.entries()) {
      const own = b.random();
      const { value } = marks[index]!;
      const place = rank[index]!;
      const book = cover(tile, 'inset:0', svg('0 0 60 60', `<path d="M8 2 H52 V58 H8 Z" fill="${HUES[Math.floor(value / 100)]!}" ${S}/><path d="M8 9 H52" stroke="#fff" stroke-width="3" opacity="0.600"/><path d="M11 24 H49 V50 H11 Z" fill="#fff8e4" stroke="${L}" stroke-width="2"/><text x="30" y="43" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="17" fill="${L}">${String(Math.floor(value)).padStart(3, '0')}</text>`));
      const at = numbers + own * 550;
      track(book, [[at, { o: 0, s: 1.500 }], [at + 60, { o: 1 }, IN], [at + 150, { s: 0.940 }, SOFT], [at + 260, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 80, duration: 100, fill: 'forwards' });
      const [row, col] = [Math.floor(place / b.cols), place % b.cols];
      const goal = { x: left + pitch.x * (col + 0.500) - tile.x, y: top + pitch.y * (row + 0.500) - pitch.y * 0.050 - tile.y };
      const on = { x: from.x + (own - 0.500) * cw * 0.550 - tile.x, y: from.y - ((index * 0.570) % 1) * cw * 0.260 - tile.y };
      const leave = loads + (tile.col / b.cols) * 250 + own * 120;
      const drop = Math.min(rolls + long - 20, Math.max(rolls + 40, rolls + ((col + 0.500) / b.cols) * long));
      const small = Math.min(0.600, (cw * 0.220) / b.size);
      track(tile.el, [[leave, { x: 0, y: 0, r: 0, s: 1 }, IN], [leave + 360, { ...on, r: (own - 0.500) * 40, s: small }], [rolls, { ...on }, 'linear'], [drop, { x: on.x + cartAt(drop) }, OUT], [drop + 420, { x: goal.x, y: goal.y, r: 0, s: Math.min(1, (pitch.y / b.size) * 0.880) }], [dark + 200, { o: 1 }], [dark + 650, { o: 0 }]]);
      tile.el.style.zIndex = '6';
    }
    const cs = Math.min(width * 0.640, height * 0.620);
    const SPECS = `<g fill="none" stroke="${L}" stroke-width="1.700"><circle cx="19.500" cy="20" r="4.600"/><circle cx="30.500" cy="20" r="4.600"/><path d="M24 20 h2"/></g>`;
    const keeper = b.prop(catSitSvg(1, 'calm', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${SPECS}${catHold(catCoat(1), '', [[1, [27, 28]]] as never)}</svg>`), b.mid.x, bottom - cs * 0.400, cs * 0.780, cs);
    keeper.style.zIndex = '9';
    track(keeper, [[hush - 350, { y: b.view.height, o: 1 }, OUT], [hush, { y: 0 }, SOFT], [hush + 250, { r: -4 }, SOFT], [hush + 550, { r: 4 }, SOFT], [dark + 100, { r: 0, y: 0 }, IN], [dark + 600, { y: b.view.height }]]);
    b.say('stamp', numbers + 100, numbers + 280, numbers + 460);
    b.say('rattle', loads + 200, rolls + 100, rolls + 900);
    b.say('tok', ...range(6, (one) => rolls + 500 + one * 300));
    b.say('candle', hush);
    b.say('shutter', dark + 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#24284c, #3c3c64 80%, #5c4438 80.200%, #4c382c)');
    const [stirs, goes, passes, meets, hops, home, sleeps] = [900, 1700, 2900, 4300, 5000, 6100, 7400];
    const moonlit = p.prop(svg('0 0 100 150', `<path d="M4 146 V50 C4 4 96 4 96 50 V146 Z" fill="#8ca4dc" ${S}/><circle cx="62" cy="54" r="17" fill="#fff8dc"/><path d="M50 14 V146 M4 60 H96 M4 104 H96" ${S}/>`), mid, h * (phone ? 0.260 : 0.360), h * (phone ? 0.390 : 0.540), p.floor - h * 0.300);
    moonlit.style.zIndex = '1';
    // A tall case on brass wheels, four rows of backs; a gap where a gap is wanted, and one red book where it is not.
    const CASE = (kind: number, gap: number, stray: number) => { const rows = range(4, (row) => { let x = 12; const out: string[] = []; for (const one of range(8, (index) => index)) { const high = 27 + ((one * 7 + row * 5 + kind * 3) % 4) * 2.500; const slot = row * 8 + one; const hue = HUES[(kind * 4 + row * 2 + (one > 3 ? 1 : 0)) % 10]!; if (slot !== gap && slot !== stray) out.push(`<path d="M${x} ${48 + row * 42 - high} h11.500 v${high} h-11.500 Z" fill="${hue}" stroke="${L}" stroke-width="2"/><path d="M${x + 3} ${54 + row * 42 - high} h5.500" stroke="#fff" stroke-width="2" opacity="0.700"/>`); x += 12; } return out.join(''); }).join(''); return svg('0 0 120 200', `<path d="M4 6 H116 V184 H4 Z" fill="#7c5438" ${S}/><path d="M11 12 H109 V178 H11 Z" fill="#442c20"/>${rows}${range(4, (row) => `<path d="M8 ${48 + row * 42} H112 v5 H8 Z" fill="#a4744c" stroke="${L}" stroke-width="2"/>`).join('')}<path d="M0 2 H120 V12 H0 Z" fill="#94643c" ${S}/><circle cx="20" cy="190" r="8" fill="#fcc43c" ${S}/><circle cx="100" cy="190" r="8" fill="#fcc43c" ${S}/>`); };
    const ch = h * (phone ? 0.560 : 0.660);
    const cw = ch * 0.600;
    const ground = p.floor - h * 0.050;
    const gaps = phone ? w * 0.260 : cw * 0.620;
    const A = p.prop(CASE(0, -1, 11), mid, cw, ch, ground);
    const B = p.prop(CASE(1, 20, -1), mid, cw, ch, ground);
    const far = w * 0.500 + cw;
    A.style.zIndex = '5';
    B.style.zIndex = '4';
    const jolt = (at: number, x: number): Key[] => [[at, { x, r: 0 }, OUT], [at + 90, { x, r: 2 }, SOFT], [at + 220, { r: 0 }]];
    const wide = phone ? w * 0.260 : cw * 0.560;
    const aim = { a: -wide, b: wide };
    track(A, [[0, { x: 0, r: 0 }], ...range(4, (one): Key => [stirs + one * 90, { r: one % 2 ? 1.500 : -1.500 }]), [goes, { x: 0, r: 0 }, IN], [passes, { x: phone ? -w * 0.100 : -gaps }, OUT], [meets, { x: aim.a }], ...jolt(meets + 10, aim.a), [sleeps, { x: aim.a, r: 0 }]]);
    track(B, [[0, { x: far * 1.300 }], [goes, { x: far * 1.300 }, 'linear'], [meets, { x: aim.b }], ...jolt(meets + 10, aim.b), [home, { r: 0 }, OUT], [home + 90, { r: -1.500 }, SOFT], [home + 220, { r: 0 }]]);
    // The others make room. One would not have thought it of furniture.
    for (const [one, [kind, start, stop, at, scale]] of ([[2, -0.700, phone ? -0.900 : -0.640, 0, 0.720], [3, 0.420, phone ? 0.900 : 0.660, 300, 0.720], [4, -0.300, -1.200, 500, 0.720]] as const).entries()) { const other = p.prop(CASE(kind, -1, -1), mid, cw * scale, ch * scale, ground - h * 0.080); other.style.zIndex = '2'; other.style.filter = 'brightness(0.600)'; track(other, [[0, { x: start * w }], [goes + at, { x: start * w }, SOFT], [goes + at + 1700 + one * 200, { x: stop * w }]]); }
    const bx = (slot: number) => ((12 + (slot % 8) * 12 + 5.750 - 60) / 120) * cw;
    const by = (slot: number) => ground - ch + ((48 + Math.floor(slot / 8) * 42) / 200) * ch;
    const book = p.prop(svg('0 0 15 36', `<path d="M1.500 1.500 H13.500 V34.500 H1.500 Z" fill="#fc5c4c" stroke="${L}" stroke-width="2" stroke-linejoin="round"/><path d="M4.500 8 h6 M4.500 26 h6" stroke="#fff" stroke-width="2"/><circle cx="7.500" cy="16" r="2.500" fill="#fcdc7c"/>`), mid, (15 / 120) * cw, (36 / 200) * ch, by(11) + 1);
    book.style.zIndex = '7';
    const [start, goal] = [{ x: aim.a + bx(11), y: 0 }, { x: aim.b + bx(20), y: by(20) - by(11) }];
    track(book, [[0, { x: bx(11), y: 0, r: 0 }], [stirs - 300, { y: 0 }], ...range(4, (one): Key => [stirs + one * 90, { r: one % 2 ? 7 : -7 }]), [goes, { x: bx(11), r: 0 }, IN], [passes, { x: (phone ? -w * 0.100 : -gaps) + bx(11) }, OUT], [meets, { x: start.x }], [hops, { x: start.x, y: 0, r: 0 }, OUT], [hops + 250, { y: -ch * 0.050, r: 12 }, SOFT], [hops + 650, { x: (start.x + goal.x) / 2, y: -ch * 0.160, r: 180 }, IN], [home, { x: goal.x, y: goal.y, r: 360 }]]);
    const glow = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff0a4 0 12%, #fff0a400 68%)"></div>', mid, cw * 0.900, cw * 0.900, by(11) + cw * 0.300);
    glow.style.zIndex = '6';
    track(glow, [[0, { o: 0.500, x: bx(11) }], [goes, { x: bx(11) }, IN], [passes, { x: (phone ? -w * 0.100 : -gaps) + bx(11) }, OUT], [meets, { x: start.x }], [hops + 250, { x: start.x, y: 0 }, SOFT], [home, { x: goal.x, y: goal.y, o: 0.900 }], [home + 900, { o: 0 }]]);
    const ks = h * (phone ? 0.250 : 0.300);
    const keeper = p.prop(catSitSvg(1, 'happy', 'up').replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<g fill="none" stroke="${L}" stroke-width="1.700"><circle cx="19.500" cy="20" r="4.600"/><circle cx="30.500" cy="20" r="4.600"/><path d="M24 20 h2"/></g></svg>`), phone ? w * 0.170 : mid - cw * 2.100, ks * 0.780, ks, p.floor - h * 0.010);
    keeper.style.zIndex = '8';
    track(keeper, range(9, (one): Key => [one * 1200, { r: one % 2 ? 4 : -2, sy: one % 2 ? 0.970 : 1 }, SOFT]));
    for (const one of range(3, (index) => index)) { const z = p.prop(svg('0 0 40 40', `<path d="M8 8 H32 L8 32 H32" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`), (phone ? w * 0.170 : mid - cw * 2.100) + ks * 0.350, h * 0.050, h * 0.050, p.floor - ks * 0.950); z.style.zIndex = '9'; track(z, [[one * 700, { o: 0 }], ...range(3, (turn): Key[] => [[one * 700 + turn * 2900 + 1, { o: 0.900, x: 0, y: 0, s: 0.500 }, 'linear'], [one * 700 + turn * 2900 + 1800, { o: 0, x: ks * 0.200, y: -h * 0.150, s: 1.100 }]]).flat()]); }
    p.voice('purr', 200, 0.800, 0.500);
    p.say('rattle', stirs);
    p.say('rumble', goes, passes);
    p.say('clank', meets);
    p.say('swish', hops + 300);
    p.say('tok', home);
    p.say('hum', home + 200);
    p.voice('purr', sleeps, 0.750, 0.550);
  }],
  show: { shapes: ['star', 'paper', 'dot'], colors: ['#fc5c4c', '#fcdc7c', '#4c94a4', '#6ca05c'] },
};
export default day;
