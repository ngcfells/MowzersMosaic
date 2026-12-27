/** Rusty-Spotted Cat Day: a tiny cat stalks a thing ten times its size, wrestles it down, and drags all of it off by a corner; a leaf shakes on the forest floor, and the great hunter beneath it looks up at the longest night. */
import { IN, OUT, SOFT, range, svg, track, wildFace, wildSide, type DayScene, type Key, type WildCoat } from '../season-kit-daily';

const L = '#342418';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const RUST: WildCoat = { fur: '#c49c74', line: L, mark: '#94502c', pale: '#fcf0dc' };
const SPOTS = [[30, 31], [42, 29], [54, 31], [66, 29], [78, 31], [36, 38], [48, 38], [60, 38], [72, 38]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2" fill="${RUST.mark}"/>`).join('');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height, bottom } = b.box;
    const [creeps, waits, jumps, drops, pulls] = [100, 1300, 1900, 2900, 3500];
    const cs = Math.min(width * 0.260, 92);
    const cat = b.prop(wildSide(RUST, SPOTS), b.mid.x, bottom - cs * 0.200, cs, cs * 0.538);
    cat.style.zIndex = '9';
    // Everything hangs by one corner: from there on, all of it is luggage.
    const corner = { x: left, y: bottom };
    const from = -b.view.width * 0.550 - cs;
    const near = -width * 0.500 - cs * 0.350;
    const out = -b.view.width - width;
    track(cat, [[creeps, { x: from, y: 0 }, SOFT], ...range(4, (one): Key[] => [[creeps + 200 + one * 280, { x: from + ((near - from) * (one + 1)) / 4, sy: 0.850 }, SOFT], [creeps + 330 + one * 280, { sy: 0.700 }]]).flat(), ...range(7, (one): Key => [waits + 60 + one * 75, { r: one % 2 ? 2.500 : -2.500, sy: 0.700 }]), [jumps - 20, { r: 0, sy: 0.600 }, OUT], [jumps + 180, { x: near + width * 0.150, y: -height * 0.300, sy: 1.050, r: -24 }, IN], [jumps + 330, { x: near + width * 0.250, y: -height * 0.160, r: 12 }], ...range(7, (one): Key => [jumps + 430 + one * 75, { r: one % 2 ? 24 : -18, x: near + width * (one % 2 ? 0.280 : 0.220) }]), [drops + 60, { x: near + cs * 0.100, y: 0, r: 0, sy: 1 }, SOFT], [drops + 300, { x: near - cs * 0.100 }], ...range(3, (one): Key[] => [[pulls + one * 330, { r: 0, x: near - cs * (0.100 + one * 0.160) }, IN], [pulls + 200 + one * 330, { r: 7, x: near - cs * (0.260 + one * 0.160) }, SOFT]]).flat(), [pulls + 1000, { r: 4 }, IN], [5550, { x: out * 0.620, r: 0 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const [dx, dy] = [tile.x - corner.x, tile.y - corner.y];
      const far = Math.hypot(dx / width, dy / height) / Math.SQRT2;
      const lean = (deg: number, x = 0, y = 0): Key[1] => { const a = (deg * Math.PI) / 180; return { x: x + dx * Math.cos(a) - dy * Math.sin(a) - dx, y: y + dx * Math.sin(a) + dy * Math.cos(a) - dy, r: deg }; };
      const lag = far * 420;
      const flat = 0.420;
      const down = { x: dx * -0.060, y: -dy * (1 - flat) };
      track(tile.el, [[jumps + 300, lean(0), OUT], ...range(7, (one): Key => [jumps + 380 + one * 75, lean((one % 2 ? 1 : -1) * (1 + one * 0.500)), SOFT]), [drops, lean(-3), IN], [drops + 260, { ...down, r: (own - 0.500) * 16, sy: 0.620 }, OUT], [drops + 340, { y: down.y - b.size * 0.150 }, IN], [drops + 420, { y: down.y }], ...range(3, (one): Key[] => [[pulls + 90 + one * 330 + lag * 0.300, { x: down.x - cs * one * 0.160 }, OUT], [pulls + 230 + one * 330 + lag * 0.300, { x: down.x - cs * (one + 1) * 0.160 - dx * 0.040 * (one + 1), y: down.y + (own - 0.500) * b.size * 0.300 }, SOFT]]).flat(), [pulls + 1040 + lag, {}, IN], [5550, { x: out * 0.700 - dx * 0.450, y: -dy * 0.880, r: (own - 0.500) * 40 }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('snow', creeps + 200, creeps + 760);
    b.say('hop', jumps);
    b.say('rattle', jumps + 400);
    b.voice('kitten2', jumps + 500, 0.900, 0.450);
    b.say('thud', drops + 240);
    b.say('squeak', pulls + 60, pulls + 390, pulls + 720);
    b.say('swish', pulls + 1200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#0c1434, #28386c 70%, #1c3438 86%)');
    const [shakes, peeks, rises, falls] = [700, 2600, 4200, 7000];
    // The longest night of the year, and it has put on everything it owns.
    for (const one of range(phone ? 44 : 90, (index) => index)) { const size = h * (0.008 + (one % 4) * 0.004); const star = p.prop(one % 9 ? '<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.500" fill="#fff"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 L14 10 L23 12 L14 14 L12 23 L10 14 L1 12 L10 10 Z" fill="#fff4c4"/></svg>', w * ((one * 0.755) % 1), size * (one % 9 ? 1 : 2.400), size * (one % 9 ? 1 : 2.400), p.floor * (0.020 + ((one * 0.570) % 1) * 0.620)); star.style.zIndex = '0'; track(star, range(6, (beat): Key => [one * 23 + beat * 1500, { o: (beat + one) % 2 ? 1 : 0.350 }, SOFT])); }
    const moon = p.prop('<div style="position:absolute;inset:-60%;border-radius:50%;background:radial-gradient(circle, #dce4fc66 0, #dce4fc00 66%)"></div><svg viewBox="0 0 100 100" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff8e0"/><circle cx="34" cy="38" r="9" fill="#ece0bc"/><circle cx="62" cy="60" r="12" fill="#ece0bc"/><circle cx="64" cy="28" r="5" fill="#ece0bc"/></svg>', phone ? w * 0.730 : mid + h * 0.620, h * 0.200, h * 0.200, p.floor * 0.400);
    moon.style.zIndex = '0';
    for (const one of range(phone ? 5 : 9, (index) => index)) { const x = (w * (one + 0.500)) / (phone ? 5 : 9) + ((one * 0.570) % 1 - 0.500) * h * 0.140; const wide = h * (0.060 + (one % 3) * 0.022); const trunk = p.prop(`<svg viewBox="0 0 40 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M12 0 V160 C12 180 6 192 0 200 H40 C34 192 28 180 28 160 V0 Z" fill="${one % 2 ? '#14282c' : '#1c3438'}"/></svg>`, x, wide, p.floor * 1.020); trunk.style.zIndex = one % 2 ? '1' : '2'; }
    const ground = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 14 C80 2 160 20 240 10 C310 2 360 16 400 8 V60 H0 Z" fill="#2c4438"/><path d="M0 34 C100 22 200 40 400 28 V60 H0 Z" fill="#38543c"/></svg>`, mid, w * 1.020, h * 0.240);
    ground.style.zIndex = '3';
    const cs = h * (phone ? 0.300 : 0.340);
    const cx = phone ? w * 0.440 : mid - h * 0.120;
    const foot = p.floor - h * 0.070;
    // Big eyes, and the whole sky in each of them.
    const SKY = [16, 38].map((x) => `<ellipse cx="${x + 3}" cy="23" rx="7" ry="7.600" fill="#f4d46c" stroke="${L}" stroke-width="2"/><ellipse cx="${x + 3}" cy="21.500" rx="5" ry="5.600" fill="#141c38"/><circle cx="${x + 5}" cy="19" r="1.700" fill="#fff"/><circle cx="${x + 1}" cy="22" r="0.900" fill="#fff"/><circle cx="${x + 4}" cy="24" r="0.700" fill="#fff"/>`).join('');
    const body = p.prop(svg('0 0 100 104', `<path d="M74 92 C96 92 98 70 88 64" fill="none" stroke="${L}" stroke-width="11" stroke-linecap="round"/><path d="M74 92 C96 92 98 70 88 64" fill="none" stroke="${RUST.fur}" stroke-width="6.500" stroke-linecap="round"/><path d="M26 98 C18 76 28 52 50 50 C72 52 84 78 76 98 Z" fill="${RUST.fur}" ${S}/><path d="M40 62 C42 80 42 90 40 98 H60 C58 90 58 80 60 62 Z" fill="${RUST.pale}"/>${[[30, 80], [33, 68], [70, 80], [67, 68], [72, 90], [28, 91]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="4" fill="${RUST.mark}"/>`).join('')}<path d="M40 74 V94 C40 101 28 101 29 94 M60 74 V94 C60 101 72 101 71 94" fill="${RUST.fur}" ${S}/><g transform="translate(14 2) scale(1.200)">${wildFace(RUST)}${SKY}</g>`), cx, cs, cs * 1.040, foot);
    body.style.zIndex = '5';
    track(body, [[0, { y: cs * 0.560, sy: 0.800, o: 0 }], [shakes - 1, { o: 0 }], [shakes, { o: 1 }], [peeks - 300, { y: cs * 0.560 }, SOFT], [peeks + 200, { y: cs * 0.360, sy: 0.900 }, SOFT], [rises, { y: cs * 0.360 }, SOFT], [rises + 700, { y: 0, sy: 1 }, SOFT], [rises + 1400, { r: -4 }, SOFT], [rises + 2500, { r: 3 }, SOFT], [falls + 900, { r: 5 }, SOFT], [falls + 2200, { r: 0 }]]);
    const LEAF = `<path d="M70 92 C40 98 10 80 6 48 C22 50 26 44 22 28 C40 34 46 26 50 6 C62 26 74 30 90 22 C86 42 96 48 116 46 C112 78 96 92 70 92 Z" fill="#c4643c" ${S}/><path d="M70 92 C70 70 62 44 52 20 M68 66 L34 48 M69 72 L98 52 M70 92 L76 108" fill="none" stroke="#8c3c24" stroke-width="4" stroke-linecap="round"/>`;
    const leaf = p.prop(svg('0 0 122 112', LEAF).replace('<svg ', '<svg overflow="visible" '), cx, cs * 1.150, cs * 1.050, foot + h * 0.030);
    leaf.style.zIndex = '6';
    track(leaf, [[0, { sy: 0.550, r: 0 }], ...range(3, (burst): Key[] => range(5, (one): Key => [shakes + burst * 600 + one * 70, { r: one === 4 ? 0 : one % 2 ? 3.500 : -3.500 }])).flat(), [peeks - 300, { y: 0, sy: 0.550, r: 0 }, SOFT], [peeks + 200, { y: -cs * 0.260, r: -5 }, SOFT], [rises, { y: -cs * 0.260 }, SOFT], [rises + 600, { y: -cs * 0.860, sy: 0.600, r: -9 }, SOFT], [rises + 1400, { r: -5 }, SOFT], [rises + 2500, { r: -10 }, SOFT], [falls + 900, { r: -4 }, SOFT], [falls + 2200, { r: -8 }]]);
    for (const [one, x] of (phone ? [0.080, 0.280, 0.740, 0.940] : [0.060, 0.170, 0.300, 0.660, 0.780, 0.930]).entries()) { const size = h * (0.110 + (one % 3) * 0.030); const other = p.prop(svg('0 0 122 112', LEAF.replaceAll('#c4643c', ['#a4542c', '#b4843c', '#944434'][one % 3]!)), w * x, size, size * 0.500, p.floor - h * (one % 2 ? 0.015 : 0.110)); other.style.zIndex = one % 2 ? '7' : '4'; }
    // And one of them comes down, to see who it is.
    const trail = p.prop('<div style="position:absolute;inset:0;border-radius:99px;background:linear-gradient(90deg, #fff8c4, #fff8c400)"></div>', phone ? w * 0.560 : mid + h * 0.160, h * 0.360, h * 0.012, p.floor * 0.220);
    trail.style.zIndex = '1';
    trail.style.rotate = '-28deg';
    track(trail, [[falls, { o: 0, x: h * 0.340, sx: 0.200 }], [falls + 60, { o: 1 }, 'linear'], [falls + 420, { x: 0, sx: 1 }, 'linear'], [falls + 760, { x: -h * 0.400, sx: 0.300, o: 0 }]]);
    p.say('snow', shakes, shakes + 600, shakes + 1200);
    p.say('gobble', 300, 4600);
    p.voice('kitten1', peeks + 300, 0.900, 0.450);
    p.say('swish', rises + 200);
    p.say('beam', falls);
    p.voice('purr', falls + 900, 1.500, 0.600);
  }],
  show: { shapes: ['star', 'leaf', 'paw'], colors: ['#fff4c4', '#c4643c', '#c49c74', '#8ca4dc'] },
};
export default day;
