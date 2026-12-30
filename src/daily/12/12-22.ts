/** Cookie Exchange Day: plates go round the table one way and round again, and at the end nobody has their own; a line of cats, each with one kind, and in the middle a tin that shuts only when all sit on it. */
import { IN, OUT, SOFT, cover, range, sitAt, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#4c2c24';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** Six kinds, 60 x 60. Everybody's is the best, and has been since their grandmother. */
const KINDS = [
  `<circle cx="30" cy="30" r="25" fill="#dca464" ${S}/><circle cx="21" cy="23" r="4" fill="${L}"/><circle cx="38" cy="19" r="3.500" fill="${L}"/><circle cx="41" cy="36" r="4" fill="${L}"/><circle cx="25" cy="40" r="3.500" fill="${L}"/>`,
  `<path d="M30 3 L37 21 L57 22 L41 34 L47 54 L30 43 L13 54 L19 34 L3 22 L23 21 Z" fill="#fcecc4" ${S}/><circle cx="30" cy="31" r="6" fill="#e8545c" ${S}/>`,
  `<circle cx="30" cy="30" r="25" fill="#f4c484" ${S}/><circle cx="30" cy="30" r="10" fill="#fff8ec" ${S}/><path d="M12 24 q5 -9 13 -12 M48 36 q-5 9 -13 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  `<path d="M30 54 C6 38 2 20 14 10 C22 4 29 10 30 17 C31 10 38 4 46 10 C58 20 54 38 30 54 Z" fill="#f49cb4" ${S}/><path d="M17 20 q4 -5 8 -4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  `<path d="M6 10 H54 V50 H6 Z" fill="#6c4028" ${S}/><path d="M6 22 L54 14 M6 34 L54 26 M6 46 L54 38" stroke="#fff" stroke-width="3.500"/>`,
  `<path d="M8 34 C8 10 52 10 52 34 C52 42 44 40 43 32 C40 24 20 24 17 32 C16 40 8 42 8 34 Z" fill="#fce4b4" ${S}/><path d="M18 20 l3 4 M30 16 v5 M42 20 l-3 4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [bakes, serves, round, back, leaves] = [60, 700, 1500, 2900, 4500];
    const seats = 6;
    const far = { x: width * 0.350, y: Math.min(height * 0.370, width * 0.560) };
    const ps = Math.min(width * 0.330, far.y * 0.900);
    const table = b.prop(`<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #c4544c 0 58%, #fff 58.500% 63%, #c4544c 63.500%);border:4px solid ${L};box-sizing:border-box"></div>`, b.mid.x, b.mid.y, (far.x + ps * 0.620) * 2, (far.y + ps * 0.620) * 2, true);
    table.style.zIndex = '1';
    track(table, [[0, { s: 0.200, o: 0 }], [100, { o: 1 }, OUT], [600, { s: 1.040 }, SOFT], [760, { s: 1 }], [leaves + 300, { s: 1, o: 1 }, IN], [leaves + 900, { s: 0.300, o: 0 }]]);
    // One way, a stop to look, and then the other way and further. Everybody ends with somebody else's.
    const turn = (time: number) => { const ease = (part: number) => part * part * (3 - 2 * part); const one = Math.min(1, Math.max(0, (time - round) / 1100)); const two = Math.min(1, Math.max(0, (time - back) / 1300)); return (ease(one) * 4 - ease(two) * 7) * ((Math.PI * 2) / seats); };
    const spot = (seat: number, time: number) => { const angle = -Math.PI / 2 + (seat * Math.PI * 2) / seats + turn(time); return { x: Math.cos(angle) * far.x, y: Math.sin(angle) * far.y }; };
    const beats = [...range(13, (one) => round + (one * 1100) / 12), ...range(16, (one) => back + (one * 1300) / 15)];
    for (const seat of range(seats, (index) => index)) {
      const plate = b.prop(svg('0 0 100 100', `<circle cx="50" cy="50" r="46" fill="#fff" ${S}/><circle cx="50" cy="50" r="33" fill="none" stroke="${['#5cac74', '#5c9cd4', '#fcc43c'][seat % 3]!}" stroke-width="5"/>`), b.mid.x, b.mid.y, ps);
      plate.style.zIndex = '3';
      const at = spot(seat, 0);
      track(plate, [[400 + seat * 50, { o: 0, ...at, s: 0.300 }], [401 + seat * 50, { o: 1 }, OUT], [650 + seat * 50, { s: 1 }], ...beats.map((time): Key => [time, spot(seat, time), 'linear']), [leaves, spot(seat, leaves), IN], [leaves + 600, { x: spot(seat, leaves).x * 4, y: spot(seat, leaves).y * 4 }]]);
      const face = sitAt(b, seat, 'happy', b.mid.x + at.x * 1.520, b.mid.y + at.y * 1.480, ps * 0.560);
      // At the far side of the table they sit behind it.
      face.style.zIndex = at.y < 0 ? '0' : '2';
      track(face, [[500 + seat * 50, { o: 0, s: 0.300 }], [501 + seat * 50, { o: 1 }, OUT], [750 + seat * 50, { s: 1 }], ...range(12, (one): Key => [round + one * 230, { r: (one + seat) % 2 ? 4 : -4 }, SOFT]), [leaves, { r: 0, o: 1, s: 1 }, IN], [leaves + 500, { s: 0, o: 1 }]]);
    }
    for (const [index, tile] of b.tiles.entries()) {
      const own = b.random();
      const seat = Math.min(seats - 1, Math.floor(((Math.atan2(tile.dy / far.y, tile.dx / far.x) + Math.PI / 2 + Math.PI * 2 + Math.PI / seats) % (Math.PI * 2)) / ((Math.PI * 2) / seats)));
      const cookie = cover(tile, 'inset:0', svg('0 0 60 60', KINDS[seat]!));
      const at = bakes + own * 400;
      track(cookie, [[at, { o: 0, s: 0.500 }], [at + 30, { o: 1 }, OUT], [at + 220, { s: 1.100 }, SOFT], [at + 320, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 80, duration: 140, fill: 'forwards' });
      const place = (index * 0.618) % 1;
      const heap = { x: Math.cos(index * 2.400) * Math.sqrt(place) * ps * 0.300, y: Math.sin(index * 2.400) * Math.sqrt(place) * ps * 0.300 };
      const small = Math.min(1, (ps * 0.360) / b.size);
      const goal = (time: number) => { const to = spot(seat, time); return { x: to.x + heap.x - tile.dx, y: to.y + heap.y - tile.dy }; };
      const go = serves + own * 300;
      const last = spot(seat, leaves);
      track(tile.el, [[go, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [go + 420, { ...goal(0), s: small, r: (own - 0.500) * 90 }], ...beats.map((time): Key => [time, goal(time), 'linear']), [leaves, goal(leaves), IN], [leaves + 600, { x: goal(leaves).x + last.x * 3, y: goal(leaves).y + last.y * 3 }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('pop', bakes + 200, bakes + 380);
    b.say('tok', serves + 400, serves + 550, serves + 700);
    b.say('spin', round, back);
    b.voice('trill2', back - 250, 1, 0.450);
    b.say('swish', leaves + 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#cce4d4, #e8f4e4 76%, #b8845c 76.200%, #a4744c)');
    const [adds, lidAt, tries, all, shut] = [600, 3500, 4300, 5700, 7900];
    const ground = p.floor - h * 0.040;
    const ts = h * (phone ? 0.260 : 0.300);
    const tw = ts * 1.700;
    // Round, blue, and meant for buttons.
    const tin = p.prop(svg('0 0 170 100', `<path d="M8 12 H162 V84 C162 96 8 96 8 84 Z" fill="#4c7cb4" ${S}/><path d="M8 34 C50 42 120 42 162 34 V62 C120 70 50 70 8 62 Z" fill="#fff"/><path d="M8 34 C50 42 120 42 162 34 M8 62 C50 70 120 70 162 62" fill="none" ${S}/>${[30, 62, 94, 126].map((x, one) => `<g transform="translate(${x} 41) scale(0.340)">${KINDS[one]!}</g>`).join('')}`), mid, tw, ts, ground);
    tin.style.zIndex = '5';
    track(tin, [[tries, { sy: 1 }], ...range(6, (one): Key[] => [[all + one * 330 + 180, { sy: 1, sx: 1 }, OUT], [all + one * 330 + 250, { sy: 0.950, sx: 1.020 }, SOFT], [all + one * 330 + 340, { sy: 1, sx: 1 }]]).flat(), [shut + 60, { sy: 0.920, sx: 1.040 }, SOFT], [shut + 260, { sy: 1, sx: 1 }]]);
    const rim = ground - ts * 0.880;
    const cats = 6;
    const size = h * (phone ? 0.230 : 0.320);
    const side = (one: number) => (one % 2 ? 1 : -1);
    const place = (one: number) => mid + side(one) * (tw * 0.500 + size * (0.360 + Math.floor(one / 2) * (phone ? 0.260 : 0.700)));
    const ck = h * (phone ? 0.070 : 0.085);
    const pile = ck * 1.500;
    // Two dozen each. There are six of them. The tin was bought for two dozen.
    for (const one of range(phone ? 18 : 24, (index) => index)) {
      const who = one % cats;
      const at = adds + one * (phone ? 130 : 98);
      const level = Math.floor(one / 6);
      const spot = { x: mid + (((one * 0.618) % 1) - 0.500) * tw * (0.820 - level * 0.160), y: rim + ck * 0.500 - level * ck * 0.420 };
      const cookie = p.prop(svg('0 0 60 60', KINDS[who]!), spot.x, ck, ck, spot.y);
      cookie.style.zIndex = '4';
      const start = { x: place(who) - spot.x, y: ground - size * 0.480 - spot.y };
      track(cookie, [[at, { o: 0, ...start }], [at + 1, { o: 1 }, OUT], [at + 260, { x: start.x * 0.450, y: Math.min(start.y, 0) - h * 0.170, r: 160 }, IN], [at + 480, { x: 0, y: 0, r: 300 }], [shut - 250, { y: 0 }, IN], [shut, { y: level * ck * 0.420 + ck * 0.300 }]]);
    }
    const drop = (level: number) => -pile * (1 - level);
    const lid = p.prop(svg('0 0 180 40', `<path d="M4 14 C4 2 176 2 176 14 V32 C130 41 50 41 4 32 Z" fill="#5c8cc4" ${S}/><path d="M16 13 C50 6 130 6 164 13" fill="none" stroke="#a4c4e8" stroke-width="5" stroke-linecap="round"/>`), mid, tw * 1.060, tw * 0.235, rim + ts * 0.140);
    lid.style.zIndex = '6';
    const levels = range(cats, (one) => (one + 1) / (cats + 1.500));
    track(lid, [[lidAt - 1, { o: 0, y: -h * 0.700, r: 0 }], [lidAt, { o: 1 }, IN], [lidAt + 350, { y: drop(0), r: -7 }, OUT], [lidAt + 470, { y: drop(0) - h * 0.020, r: 6 }, SOFT], [lidAt + 640, { y: drop(0), r: -5 }], ...range(cats, (one): Key[] => [[all + one * 330 + 180, { r: one % 2 ? -4 : 4 }, OUT], [all + one * 330 + 260, { y: drop(levels[one]!), r: one % 2 ? 4 : -4 }]]).flat(), [shut - 130, { y: drop(levels.at(-1)!), r: 0 }, IN], [shut, { y: 0 }]]);
    for (const one of range(cats, (index) => index)) {
      const paint = [0, 1, 3, 4, 2, 5][one]!;
      const x = place(one);
      const make = (kind: 'holds' | 'plain') => { const el = p.prop(catSitSvg(paint, 'happy', 'up', kind === 'holds' ? { front: 'none' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${kind === 'holds' ? catHold(catCoat(paint), `<path d="M12 41 H38 L34 46 H16 Z" fill="#fff" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><g transform="translate(17 25) scale(0.270)">${KINDS[one]!}</g>`, [[-1, [14, 43]], [1, [36, 43]]] as never) : ''}</svg>`), x, size * 0.780, size, ground + (one > 3 ? -h * 0.060 : one > 1 ? -h * 0.030 : 0)); el.style.zIndex = String(one > 3 ? 1 : one > 1 ? 2 : 3); return el; };
      const [holds, plain] = [make('holds'), make('plain')];
      const beat = (from: number, to: number): Key[] => range(Math.floor((to - from) / 300), (each): Key => [from + each * 300, { r: (each + one) % 2 ? 3 : -3 }, SOFT]);
      track(holds, [[0, { o: 1 }], ...beat(300, lidAt - 100), [lidAt, { r: 0, o: 1 }], [lidAt + 1, { o: 0 }]]);
      // Up they go: the big ones first, then on whatever is left, which is each other.
      const top = Math.floor(one / 3);
      const seat = { x: mid + ((one % 3) - 1) * tw * (top ? 0.270 : 0.330) - x, y: rim - tw * 0.080 - top * size * 0.560 - (ground + (one > 3 ? -h * 0.060 : one > 1 ? -h * 0.030 : 0)) };
      const lands = all + one * 330 + 200;
      const sinks = range(cats - one, (each) => each + one);
      const down = (level: number) => seat.y + drop(level) + ts * 0.020;
      track(plain, [[lidAt, { o: 0, r: 0 }], [lidAt + 1, { o: 1 }], [lands - 420, { x: 0, y: 0, sy: 1 }, SOFT], [lands - 320, { sy: 0.850 }, OUT], [lands - 130, { x: seat.x * 0.700, y: down(levels[Math.max(0, one - 1)]!) - h * 0.110, sy: 1.060 }, IN], [lands, { x: seat.x, y: down(levels[Math.max(0, one - 1)]!), sy: 1 }], ...sinks.map((each): Key => [all + each * 330 + 261, { y: down(levels[each]!), sy: each === one ? 0.900 : 1 }, SOFT]), [shut - 129, { y: down(levels.at(-1)!), sy: 1 }, IN], [shut, { y: down(1) }, OUT], [shut + 120, { sy: 0.900 }, SOFT], [shut + 280, { sy: 1 }], ...range(5, (each): Key => [shut + 500 + each * 280, { r: (each + one) % 2 ? 3 : -3 }, SOFT])]);
      plain.style.zIndex = String(top ? 7 : 8);
    }
    p.say('tok', ...range(8, (one) => adds + 480 + one * 290));
    p.say('clank', lidAt + 350);
    p.say('squeak', lidAt + 640);
    p.say('stomp', ...range(cats, (one) => all + one * 330 + 200));
    p.voice('meow3', lidAt + 800, 1, 0.400);
    p.say('shutter', shut);
    p.voice('purr', shut + 400, 1, 0.600);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#dca464', '#f49cb4', '#4c7cb4', '#fcecc4'] },
};
export default day;
