/** Mid-Autumn Festival and Chuseok: a round moon is pressed from a wooden mould, and the pattern of the tiles stays in it; families on far hills lift a cup to one moon, and its light joins cup to cup. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#4c3420';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [bakes, gathers, lowers, presses, lifts, rises] = [60, 700, 1450, 2100, 2750, 3900];
    const across = Math.min(width * 0.920, height * 0.800);
    const cake = across / 2;
    const night = b.prop('', b.view.width / 2, b.view.height / 2, b.view.width, b.view.height, true);
    night.style.background = 'linear-gradient(#182448, #3c4870)';
    track(night, [[lifts, { o: 0 }], [rises, { o: 0.900 }], [4900, { o: 0.900 }], [5500, { o: 0 }]]);
    // Scalloped all round, as they are; and in the middle what was on the board.
    const petals = 16;
    const rim = range(petals, (one) => { const [a, c] = [(one / petals) * Math.PI * 2, ((one + 1) / petals) * Math.PI * 2]; const at = (turn: number, r: number) => `${(100 + Math.cos(turn) * r).toFixed(1)} ${(100 + Math.sin(turn) * r).toFixed(1)}`; return `${one ? '' : `M${at(a, 90)} `}Q${at((a + c) / 2, 104)} ${at(c, 90)}`; }).join(' ');
    const dough = b.prop(svg('0 0 200 200', `<path d="${rim} Z" fill="#d89c4c" ${S}/><circle cx="100" cy="100" r="80" fill="#ecbc6c" stroke="#a86c2c" stroke-width="3"/>`), b.mid.x, b.mid.y, across * 1.060);
    dough.style.zIndex = '2';
    const glow = b.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side, #fff4c4 55%, #fff4c460 72%, transparent)"></div>', b.mid.x, b.mid.y, across * 1.700);
    glow.style.zIndex = '1';
    const up = -(b.mid.y + across);
    track(dough, [[presses + 120, { o: 0 }], [presses + 121, { o: 1 }], [rises, { y: 0, s: 1 }, SOFT], [5300, { y: up, s: 0.800 }]]);
    track(glow, [[rises - 700, { o: 0 }], [rises, { o: 1, y: 0, s: 1 }, SOFT], [5300, { y: up, s: 0.800 }]]);
    const moon = b.prop('<div style="position:absolute;inset:0;border-radius:50%;background:#fff8d8"></div>', b.mid.x, b.mid.y, across * 0.980);
    moon.style.zIndex = '4';
    track(moon, [[rises - 700, { o: 0 }], [rises, { o: 0.620, y: 0, s: 1 }, SOFT], [5300, { y: up, s: 0.800 }]]);
    const small = (cake * 1.480) / Math.max(width, height * 0.900);
    for (const tile of b.tiles) {
      const own = b.random();
      const gold = cover(tile, `inset:0;border-radius:18%;background:${(tile.row + tile.col) % 2 ? '#e0a858' : '#e8b464'};box-shadow:inset 0 0 0 2px #a86c2c`);
      const at = bakes + own * 400;
      track(gold, [[at, { o: 0 }], [at + 220, { o: 0.860 }]]);
      // A square goes into a circle, if it is asked kindly.
      const [u, v] = [(tile.dx / width) * 2, (tile.dy / height) * 2];
      const [cx, cy] = [u * Math.sqrt(Math.max(0, 1 - (v * v) / 2)) * cake * 0.740, v * Math.sqrt(Math.max(0, 1 - (u * u) / 2)) * cake * 0.740];
      const fit = Math.min(1, small * 1.050);
      const there = { x: cx - tile.dx, y: cy - tile.dy };
      const from = b.mid;
      track(tile.el, [[gathers + own * 150, { x: 0, y: 0, s: 1, o: 1 }, SOFT], [gathers + 600 + own * 100, { ...there, s: fit }], [rises, { ...there, s: fit }, SOFT], [5300, { x: from.x + cx * 0.800 - tile.x, y: from.y + cy * 0.800 + up - tile.y, s: fit * 0.800 }]]);
      tile.el.style.zIndex = '3';
    }
    // The mould has a handle, and is knocked once on the table, never twice.
    const mould = b.prop(svg('0 0 200 300', `<path d="M84 4 C84 -6 116 -6 116 4 L118 110 H82 Z" fill="#a46c3c" ${S}/><circle cx="100" cy="22" r="6" fill="#4c3420"/><circle cx="100" cy="196" r="98" fill="#b47c48" ${S}/><circle cx="100" cy="196" r="84" fill="none" stroke="#8c5830" stroke-width="3"/><path d="M40 160 C70 150 130 150 160 160 M34 196 C70 186 130 186 166 196 M42 236 C72 226 128 226 158 236" fill="none" stroke="#8c5830" stroke-width="3" stroke-linecap="round"/>`), b.mid.x, b.mid.y - across * 0.250, across * 1.100, across * 1.650);
    mould.style.zIndex = '6';
    const off = -(b.view.height * 0.500 + across * 1.700);
    track(mould, [[lowers, { o: 1, y: off, r: -8 }, OUT], [presses - 150, { y: -across * 0.120, r: 0 }, IN], [presses, { y: 0 }], [presses + 90, { sy: 0.960, sx: 1.030 }, OUT], [presses + 260, { sy: 1, sx: 1 }], [lifts, { y: 0, r: 0 }, SOFT], [lifts + 150, { y: -across * 0.030, r: 3 }, IN], [lifts + 850, { y: off, r: 6 }]]);
    b.say('swish', gathers + 100);
    b.say('stomp', presses);
    b.say('pluck', lifts + 800, rises + 250, rises + 700);
    b.say('candle', rises);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#101c40, #34487c 70%, #5c6c94)');
    const [up, lift, joins] = [400, 3300, 4400];
    for (const one of range(phone ? 20 : 44, (index) => index)) { const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.008, h * 0.008, p.floor * (0.030 + ((one * 0.570) % 1) * 0.500)); star.style.zIndex = '0'; }
    const ms = h * (phone ? 0.330 : 0.380);
    const my = p.floor * 0.150 + ms;
    const halo = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side, #fff0b4a0, transparent)"></div>', mid, ms * 2.200, ms * 2.200, my + ms * 0.600);
    halo.style.zIndex = '1';
    const moon = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fff4cc"/><circle cx="34" cy="38" r="8" fill="#f0dca4"/><circle cx="62" cy="62" r="11" fill="#f0dca4"/><circle cx="64" cy="28" r="5" fill="#f0dca4"/><circle cx="36" cy="68" r="5" fill="#f0dca4"/></svg>', mid, ms, ms, my);
    moon.style.zIndex = '1';
    for (const el of [halo, moon]) track(el, [[0, { y: h * 0.500, o: 0.600 }], [up, { y: h * 0.460 }, SOFT], [up + 2200, { y: 0, o: 1 }]]);
    // Three hills a long way from each other. From each of them it is the same one.
    const places = phone ? [[0.200, 0.620, 0.520, 2], [0.800, 0.740, 0.680, 4], [0.330, 0.940, 1, 6]] as const : [[-0.880, 0.660, 0.620, 2], [0.900, 0.720, 0.760, 4], [-0.120, 0.940, 1, 6]] as const;
    const families = [[1, 4], [0, 5], [3, 6]] as const;
    const cups: { x: number; y: number }[] = [];
    const CUP = (glad: number) => `<path d="M17 27 H33 C33 38 17 38 17 27 Z" fill="#fff" stroke="${L}" stroke-width="1.500"/><path d="M17 27 C17 25 33 25 33 27 C33 29 17 29 17 27 Z" fill="${glad ? '#fff0a4' : '#c4e0d4'}" stroke="${L}" stroke-width="1.200"/>`;
    for (const [one, [part, down, scale, z]] of places.entries()) {
      const x = phone ? w * part : mid + h * part;
      const foot = p.floor * down;
      const wide = one === 2 ? w * 1.500 : (phone ? w * 1.100 : h * 1.900);
      const hill = p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 200 C60 110 130 8 200 8 C270 8 340 110 400 200 Z" fill="${['#3c5478', '#34506c', '#2c4454'][one]!}"/></svg>`, x, wide, p.floor - foot + h * 0.300, p.floor + h * 0.260);
      hill.style.zIndex = String(z);
      const cs = h * 0.300 * scale;
      for (const side of [-1, 1]) {
        const paint = families[one]![side < 0 ? 0 : 1];
        const size = side < 0 ? cs : cs * 0.760;
        const at = x + side * cs * 0.400;
        const sit = (thing: string, paws: readonly [number, number]) => { const el = p.prop(catSitSvg(paint, 'happy', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(catCoat(paint), thing, [[-1, paws], [1, [50 - paws[0], paws[1]]]] as never)}</svg>`), at, size * 0.780, size, foot + h * 0.020); el.style.zIndex = String(z + 1); return el; };
        const low = sit(`<g transform="translate(0 20)">${CUP(0)}</g>`, [18, 50]);
        const high = sit(`<g transform="translate(0 11)">${CUP(1)}</g>`, [17, 41]);
        const when = lift + one * 220 + (side > 0 ? 120 : 0);
        track(low, [[0, { r: 0 }], [when, { o: 1 }], [when + 1, { o: 0 }]]);
        track(high, [[when, { o: 0, y: size * 0.030 }], [when + 1, { o: 1 }, OUT], [when + 350, { y: -size * 0.040 }, SOFT], [when + 700, { y: 0 }]]);
        if (side < 0) cups.push({ x: at, y: foot + h * 0.020 - size + (size * 38) / 64 });
      }
      const lamp = p.prop(svg('0 0 40 56', `<path d="M20 2 V10" ${S}/><path d="M8 14 C8 8 32 8 32 14 L34 30 C34 42 6 42 6 30 Z" fill="#f48c4c" ${S}/><path d="M20 10 V39 M12 11 C8 20 8 30 12 38 M28 11 C32 20 32 30 28 38" fill="none" stroke="#c45c2c" stroke-width="1.800"/><path d="M20 40 V54" stroke="#f4c464" stroke-width="4" stroke-linecap="round"/>`), x - cs * 0.950, cs * 0.260, cs * 0.364, foot + h * 0.040);
      lamp.style.zIndex = String(z + 1);
    }
    // Its light goes down to the first cup, and from there to the next, and home again.
    const eye = { x: mid, y: my - ms / 2 };
    const stops = [eye, cups[0]!, cups[2]!, cups[1]!, eye];
    const path = stops.slice(1).map((to, one) => { const from = stops[one]!; const lean = one === 0 || one === 3 ? 0 : h * 0.110; return { d: `M${from.x.toFixed(1)} ${from.y.toFixed(1)} Q${((from.x + to.x) / 2).toFixed(1)} ${((from.y + to.y) / 2 + lean).toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}` }; });
    const threads = p.prop(`<svg viewBox="0 0 ${w.toFixed(1)} ${p.floor.toFixed(1)}" style="display:block;width:100%;height:100%" aria-hidden="true">${path.map(({ d }) => `<path class="glow" pathLength="100" d="${d}" fill="none" stroke="#fff0a4" stroke-width="9" stroke-linecap="round" opacity="0.300" stroke-dasharray="100 200" stroke-dashoffset="100"/><path class="core" pathLength="100" d="${d}" fill="none" stroke="#fffbe4" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="100 200" stroke-dashoffset="100"/>`).join('')}</svg>`, mid, w, p.floor);
    threads.style.zIndex = '8';
    for (const kind of ['.glow', '.core']) for (const [one, line] of [...threads.querySelectorAll(kind)].entries()) line.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: joins + one * 800, duration: 800, easing: SOFT, fill: 'both' });
    track(threads, [[joins + 3300, { o: 1 }, SOFT], [joins + 4100, { o: 0.600 }, SOFT], [joins + 4900, { o: 1 }]]);
    for (const [one, cup] of [cups[0]!, cups[2]!, cups[1]!].entries()) { const at = joins + 750 + one * 800; const light = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side, #fff8d0, #fff0a480 45%, transparent)"></div>', cup.x, h * 0.140, h * 0.140, cup.y + h * 0.070); light.style.zIndex = '8'; light.style.transformOrigin = '50% 50%'; track(light, [[at, { o: 0, s: 0.300 }, OUT], [at + 350, { o: 1, s: 1.250 }, SOFT], [at + 800, { o: 0.850, s: 1 }]]); p.say('pluck', at); }
    p.say('fife', up + 600);
    p.say('candle', joins);
    p.say('pluck', joins + 3200);
    p.voice('purr', joins + 1500, 1, 0.350);
  }],
  show: { calm: true, shapes: ['dot', 'spark'], colors: ['#fff4cc', '#f4c464', '#fff'] },
};
export default day;
