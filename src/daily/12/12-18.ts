/** Bake Cookies Day: cutters press the board, stars and cats are lifted out and the scraps are rolled again; a gingerbread cat gets its last button, looks at the oven door, and helps with the next tray. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#4c2c1c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const STAR = 'M50 6 L62 36 L95 38 L69 59 L78 92 L50 73 L22 92 L31 59 L5 38 L38 36 Z';
const HEAD = 'M16 12 L36 26 C45 23 55 23 64 26 L84 12 L88 50 C88 78 70 90 50 90 C30 90 12 78 12 50 Z';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [lays, cuts, scraps, rolls] = [60, 750, 3000, 4100];
    for (const tile of b.tiles) {
      const own = b.random();
      const dough = cover(tile, `inset:-0.500px;background:${['#f0cc94', '#ecc68c', '#f2d09c'][(tile.row * 2 + tile.col) % 3]!}`);
      const at = lays + own * 350;
      track(dough, [[at, { o: 0 }], [at + 220, { o: 1 }]]);
      // Once the shapes are out there is a good deal left, and it goes back into one lump.
      const go = scraps + own * 250;
      track(tile.el, [[go, { x: 0, y: 0, r: 0, s: 1, o: 1 }, IN], [go + 520, { x: -tile.dx * 0.820, y: -tile.dy * 0.820, r: (own - 0.500) * 160, s: 0.900 }], [scraps + 860, { o: 1 }], [scraps + 861, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    const cols = 2;
    const rows = Math.max(2, Math.min(3, Math.round((height / width) * 2)));
    const size = Math.min(width / cols, height / rows) * 0.820;
    for (const one of range(cols * rows, (index) => index)) {
      const spot = { x: left + (width * ((one % cols) + 0.500)) / cols, y: top + (height * (Math.floor(one / cols) + 0.500)) / rows };
      const cat = (one + Math.floor(one / cols)) % 2 === 1;
      const path = cat ? HEAD : STAR;
      const at = cuts + one * (1700 / (cols * rows));
      const hole = b.prop(svg('0 0 100 100', `<path d="${path}" fill="#c8a06c"/><path d="${path}" fill="none" stroke="#b08450" stroke-width="3" stroke-linejoin="round"/>`), spot.x, spot.y, size);
      hole.style.zIndex = '4';
      track(hole, [[at + 300, { o: 0 }], [at + 301, { o: 1 }], [scraps, { o: 1, s: 1 }, IN], [scraps + 400, { x: (b.mid.x - spot.x) * 0.800, y: (b.mid.y - spot.y) * 0.800, s: 0.300, o: 0 }]]);
      const cookie = b.prop(svg('0 0 100 100', `<path d="${path}" fill="#f0cc94" ${S}/>${cat ? `<path d="M30 52 q6 -7 12 0 M58 52 q6 -7 12 0 M50 62 V66 M50 66 q-6 6 -10 0 M50 66 q6 6 10 0" fill="none" stroke="${L}" stroke-width="3.500" stroke-linecap="round"/>` : `<circle cx="42" cy="50" r="3" fill="${L}"/><circle cx="58" cy="50" r="3" fill="${L}"/><path d="M44 59 q6 5 12 0" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`}`), spot.x, spot.y, size);
      cookie.style.zIndex = '7';
      track(cookie, [[at + 300, { o: 0 }], [at + 301, { o: 1 }, OUT], [at + 620, { y: -size * 0.350, s: 1.080 }, IN], [at + 1100, { y: -b.view.height * 0.900, x: (one % 2 ? 1 : -1) * width * 0.150, r: (one % 2 ? 1 : -1) * 24 }]]);
      const cutter = b.prop(svg('0 0 100 100', `<path d="${path}" fill="none" stroke="${L}" stroke-width="13" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#c4ccd8" stroke-width="7" stroke-linejoin="round"/>`), spot.x, spot.y, size * 1.060);
      cutter.style.zIndex = '8';
      track(cutter, [[at - 300, { o: 0, y: -b.view.height * 0.500, s: 1.500 }], [at - 299, { o: 1 }, IN], [at, { y: 0, s: 1 }, OUT], [at + 110, { s: 0.950 }, SOFT], [at + 260, { s: 1 }, IN], [at + 620, { y: -size * 0.350, s: 1.080 }], [at + 1100, { y: -b.view.height * 0.900, x: (one % 2 ? 1 : -1) * width * 0.150 }]]);
      b.say('stamp', at);
    }
    const ls = Math.min(width, height) * 0.420;
    const lump = b.prop(svg('0 0 100 90', `<path d="M8 58 C2 32 22 8 50 10 C80 8 100 34 92 60 C84 86 18 88 8 58 Z" fill="#f0cc94" ${S}/><path d="M26 34 C34 24 46 22 54 26 M62 60 C70 58 76 52 78 46" fill="none" stroke="#c8a06c" stroke-width="5" stroke-linecap="round"/>`), b.mid.x, b.mid.y, ls, ls * 0.900);
    lump.style.zIndex = '5';
    track(lump, [[scraps + 500, { o: 0, s: 0.300 }], [scraps + 520, { o: 1 }, OUT], [scraps + 860, { s: 1.120 }, SOFT], [scraps + 1000, { s: 1 }], [rolls, { sx: 1, sy: 1 }, SOFT], [rolls + 420, { sx: 1.500, sy: 1.100 }, SOFT], [rolls + 840, { sx: (width / ls) * 1.080, sy: (height / (ls * 0.900)) * 1.060, o: 1 }], [rolls + 1250, { o: 0 }]]);
    const pw = Math.min(b.view.width * 0.960, width * 1.250);
    const pin = b.prop(svg('0 0 300 50', `<path d="M4 25 C4 14 34 14 40 20 V30 C34 36 4 36 4 25 Z M296 25 C296 14 266 14 260 20 V30 C266 36 296 36 296 25 Z" fill="#c4544c" ${S}/><path d="M40 6 H260 V44 H40 Z" fill="#d8a46c" ${S}/><path d="M54 15 H246" stroke="#f0cc94" stroke-width="5" stroke-linecap="round"/>`), b.mid.x, b.mid.y, pw, pw / 6);
    pin.style.zIndex = '8';
    track(pin, [[rolls - 400, { o: 0, y: b.view.height * 0.700 }], [rolls - 399, { o: 1 }, OUT], [rolls, { y: height * 0.200 }, SOFT], [rolls + 420, { y: -height * 0.300 }, SOFT], [rolls + 840, { y: height * 0.480 }, IN], [rolls + 1250, { y: b.view.height * 0.800 }]]);
    b.say('swish', cuts + 700, cuts + 1500, scraps + 100);
    b.say('thud', scraps + 860);
    b.say('rumble', rolls + 100, rolls + 600);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fce4bc, #fcd09c 76%, #b07850 76.200%, #9c6844)');
    const [button, wakes, looks, thinks, hops, helps, bakes] = [700, 1700, 2500, 3600, 4700, 5700, 8000];
    const ground = p.floor - h * 0.030;
    // The oven, which is open about it.
    const oh = h * (phone ? 0.420 : 0.560);
    const ox = phone ? w * 0.790 : mid + h * 0.620;
    const oven = p.prop(svg('0 0 120 130', `<path d="M6 10 H114 V122 H6 Z" fill="#7c9cac" ${S}/><path d="M2 4 H118 V16 H2 Z" fill="#a4c0cc" ${S}/><circle cx="24" cy="28" r="5" fill="#fff" ${S}/><circle cx="44" cy="28" r="5" fill="#fff" ${S}/><circle cx="96" cy="28" r="5" fill="#fcc43c" ${S}/><path d="M16 42 H104 V110 H16 Z" fill="#54707c" ${S}/><path d="M26 54 H94 V98 H26 Z" fill="#3c1c10" ${S}/><path d="M26 98 V88 C34 74 38 88 44 78 C50 66 56 86 64 74 C70 66 76 86 82 78 C88 74 92 84 94 88 V98 Z" fill="#fc8c3c"/><path d="M32 98 C36 86 44 94 50 86 C58 92 66 84 74 90 C82 86 86 94 88 98 Z" fill="#fcdc5c"/><path d="M30 46 H90" stroke="#dce8ec" stroke-width="5" stroke-linecap="round"/><path d="M14 122 V128 M106 122 V128" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`), ox, oh * 0.923, oh, ground - h * 0.060);
    oven.style.zIndex = '1';
    const warm = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fcac4c 0, #fcac4c00 68%)"></div>', ox, oh * 1.100, oh * 1.100, ground + oh * 0.060);
    warm.style.zIndex = '2';
    track(warm, range(20, (one): Key => [one * 500, { o: one % 2 ? 0.380 : 0.200 }, SOFT]));
    const tw = phone ? w * 0.700 : h * 1.100;
    const tx = phone ? w * 0.380 : mid - h * 0.140;
    const tableY = ground - h * 0.140;
    const table = p.prop(`<svg viewBox="0 0 200 50" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M12 12 H24 V50 H12 Z M176 12 H188 V50 H176 Z" fill="#8c5834" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M2 2 H198 V16 H2 Z" fill="#c4844c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, tx, tw, ground + h * 0.010 - tableY, ground + h * 0.010);
    table.style.zIndex = '4';
    const cs = h * (phone ? 0.420 : 0.500);
    const cx = tx - tw * 0.300;
    const HAT = `<path d="M13 13 C6 4 16 -4 22 1 C26 -6 36 -3 36 3 C44 4 42 12 37 14 L36 17 H14 Z" fill="#fff" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/>`;
    const cook = (mood: 'calm' | 'happy' | 'scared', paw?: [number, number]) => { const el = p.prop(catSitSvg(5, mood, 'up', paw ? { front: 'left' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${HAT}${paw ? catHold(catCoat(5), '', [[1, paw]] as never) : ''}</svg>`), cx, cs * 0.780, cs, tableY + cs * 0.340); el.style.zIndex = '3'; return el; };
    const [pins, stares, glad] = [cook('calm', [48, 34]), cook('scared'), cook('happy')];
    track(pins, [[0, { o: 1, r: 0 }], [button - 100, { r: 6 }, SOFT], [button + 250, { r: 0 }], [wakes + 300, { o: 1 }], [wakes + 301, { o: 0 }]]);
    track(stares, [[wakes + 300, { o: 0 }], [wakes + 301, { o: 1 }], [wakes + 430, { y: -h * 0.020 }, IN], [wakes + 540, { y: 0 }], [helps, { o: 1 }], [helps + 1, { o: 0 }]]);
    track(glad, [[helps, { o: 0 }], [helps + 1, { o: 1 }], ...range(10, (one): Key => [helps + 300 + one * 380, { r: one % 2 ? 3 : -3 }, SOFT])]);
    // Two arms, two legs, a tail iced on. It comes to with everything ahead of it, and all of it warm.
    const gs = h * (phone ? 0.260 : 0.320);
    const GINGER = (look: 'none' | 'open' | 'worry' | 'happy', arms: 'out' | 'chin' | 'push', buttons = 3) => { const limb = (d: string) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c47c3c" stroke-width="16" stroke-linecap="round"/>`; const arm = { out: ['M34 72 L12 66', 'M66 72 L88 66'], chin: ['M34 72 L14 82', 'M66 72 L76 82 L62 62'], push: ['M34 72 L20 56', 'M66 72 L90 64'] }[arms]; return `${limb('M40 100 L36 116')}${limb('M60 100 L64 116')}${arm.map(limb).join('')}<path d="M32 68 C32 58 68 58 68 68 L70 98 C70 110 30 110 30 98 Z" fill="#c47c3c" ${S}/><path d="M22 4 L38 12 C46 9 54 9 62 12 L78 4 L81 34 C82 52 68 60 50 60 C32 60 18 52 19 34 Z" fill="#c47c3c" ${S}/><path d="M28 13 L37 18 C46 15 54 15 63 18 L72 13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 114 q4 -4 8 0 M58 114 q4 -4 8 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${look === 'none' ? '' : look === 'happy' ? `<path d="M32 34 q6 -7 11 0 M57 34 q6 -7 11 0" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>` : `<circle cx="38" cy="33" r="${look === 'worry' ? 7 : 5}" fill="#fff"/><circle cx="62" cy="33" r="${look === 'worry' ? 7 : 5}" fill="#fff"/><circle cx="${look === 'worry' ? 41 : 38}" cy="33" r="2.800" fill="${L}"/><circle cx="${look === 'worry' ? 65 : 62}" cy="33" r="2.800" fill="${L}"/>`}<path d="${look === 'worry' ? 'M44 49 q6 -5 12 0' : 'M42 45 q8 8 16 0'}" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>${range(buttons, (one) => `<circle cx="50" cy="${70 + one * 13}" r="4.500" fill="${['#e8545c', '#5cac74', '#fcc43c'][one]!}" stroke="${L}" stroke-width="2"/>`).join('')}`; };
    const gx = tx + tw * 0.060;
    const ginger = (inner: string) => { const el = p.prop(svg('0 0 100 128', inner).replace('<svg ', '<svg overflow="visible" '), gx, gs * 0.780, gs, tableY + 4); el.style.zIndex = '6'; return el; };
    const poses = [ginger(GINGER('none', 'out', 2)), ginger(GINGER('none', 'out')), ginger(GINGER('open', 'out')), ginger(GINGER('worry', 'out')), ginger(GINGER('worry', 'chin')), ginger(GINGER('happy', 'out')), ginger(GINGER('happy', 'push'))];
    const at = [0, button, wakes, looks, thinks, hops, helps, 10000];
    const trayX = tx + tw * (phone ? 0.290 : 0.250);
    const moves: Key[][] = [
      [], [[button + 100, { s: 1.050 }, SOFT], [button + 260, { s: 1 }]],
      [[wakes + 130, { sy: 1.100, y: 0 }, SOFT], [wakes + 300, { sy: 1 }], [wakes + 500, { r: -6 }, SOFT]],
      [[looks + 120, { r: 0, y: -h * 0.030 }, IN], [looks + 240, { y: 0 }], ...range(6, (one): Key => [looks + 300 + one * 80, { x: one % 2 ? 2 : -2 }])],
      [[thinks + 300, { r: 5 }, SOFT], [thinks + 700, { r: -4 }, SOFT]],
      [[hops + 60, { y: 0, sy: 0.880 }, OUT], [hops + 350, { y: -h * 0.110, sy: 1.050, r: 0 }, IN], [hops + 600, { y: 0, sy: 1, r: 0 }]],
      [[helps + 200, { r: 7, x: gs * 0.050 }, SOFT], ...range(6, (one): Key => [helps + 500 + one * 260, { r: one % 2 ? 8 : 3, x: gs * 0.050 + (one * gs * 0.030) }, SOFT]), [bakes + 400, { r: 0 }, SOFT], ...range(5, (one): Key => [bakes + 600 + one * 240, { y: one % 2 ? 0 : -h * 0.030 }, one % 2 ? OUT : IN])],
    ];
    for (const [one, el] of poses.entries()) track(el, [...(one ? [[at[one]!, { o: 0 }], [at[one]! + 1, { o: 1 }]] as Key[] : [[0, { o: 1 }]] as Key[]), ...moves[one]!, ...(at[one + 1]! < 10000 ? [[at[one + 1]!, { o: 1 }], [at[one + 1]! + 1, { o: 0 }]] as Key[] : [])]);
    // The next tray has five small ones on it, and somebody to tell them that it is only warm.
    const trw = phone ? w * 0.330 : h * 0.420;
    const tray = p.prop(svg('0 0 200 70', `${range(4, (one) => `<g transform="translate(${20 + one * 42} 4) scale(0.360 0.440)">${GINGER(one % 2 ? 'happy' : 'open', 'out')}</g>`).join('')}<path d="M4 58 H196 L188 69 H12 Z" fill="#a4acb8" ${S}/>`), trayX, trw, trw * 0.350, tableY + 3);
    tray.style.zIndex = '5';
    const goal = { x: ox - trayX, y: ground - h * 0.060 - oh * 0.255 - tableY };
    track(tray, [[hops + 300, { o: 0, y: -h * 0.350 }], [hops + 301, { o: 1 }, IN], [hops + 700, { y: 0 }], [helps + 400, { x: 0, y: 0, s: 1 }, SOFT], [bakes - 500, { x: goal.x * 0.700, y: goal.y * 0.600 - h * 0.030, s: 0.900 }, SOFT], [bakes, { x: goal.x, y: goal.y, s: (oh * 0.500) / trw }]]);
    const dot = p.prop(svg('0 0 20 20', `<circle cx="10" cy="10" r="8" fill="#fcc43c" ${S}/>`), gx, gs * 0.090, gs * 0.090, tableY - gs * 0.210);
    dot.style.zIndex = '7';
    track(dot, [[0, { x: cx + cs * 0.260 - gx, y: -gs * 0.080 }], [200, {}, SOFT], [button, { x: 0, y: 0 }], [button + 10, { o: 1 }], [button + 11, { o: 0 }]]);
    p.say('pop', button);
    p.say('squeak', wakes);
    p.say('tok', looks + 240, hops + 600, hops + 720);
    p.voice('meow3', wakes + 420, 1, 0.400);
    p.say('burner', looks + 300);
    p.say('servo', helps + 500);
    p.say('clank', bakes);
    p.voice('trill1', bakes + 400, 1, 0.450);
    p.say('jingle', bakes + 700);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#c47c3c', '#fff', '#e8545c', '#5cac74'] },
};
export default day;
