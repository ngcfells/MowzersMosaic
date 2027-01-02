/** Zen Cat Day: a rake draws its lines round the stones, and behind it is only still sand; a cat sits, a leaf falls, a thousand years go by, and it opens one eye. */
import { OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catSitSvg } from '../../ui/pets';

const L = '#4c4034';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [lays, rakes, rests] = [80, 700, 4300];
    const sand = b.prop('<div style="position:absolute;inset:0;border-radius:12px;background:#ece0c4;border:7px solid #8c6c4c;box-sizing:border-box"></div>', b.mid.x, b.mid.y, width * 1.080, height * 1.060, true);
    sand.style.zIndex = '1';
    track(sand, [[0, { o: 0 }], [500, { o: 1 }], [5050, { o: 1 }], [5500, { o: 0 }]]);
    // The furrows bend aside for a stone and close again behind it, and make no remark.
    const stones = [{ x: 0.300, y: 0.300, r: 0.120 }, { x: 0.680, y: 0.620, r: 0.150 }, { x: 0.400, y: 0.800, r: 0.075 }];
    const lanes = Math.max(3, Math.min(5, Math.round((height / width) * 3.500)));
    const lane = height / lanes;
    const each = (rests - rakes) / lanes;
    const scale = 200 / width;
    const tall = height * scale;
    const bend = (x: number, y: number) => { let out = y; for (const stone of stones) { const [dx, dy] = [(x - stone.x) * 200, y - stone.y * tall]; const r = stone.r * 200 * 1.250; const close = Math.exp(-((dx / r) ** 2)) * Math.exp(-((Math.max(0, Math.abs(dy) - r * 0.200) / r) ** 2)); out += (dy < 0 ? -1 : 1) * close * r * 0.850; } return out; };
    for (const line of range(lanes, (index) => index)) {
      const teeth = range(5, (one) => { const y = ((line + (one + 0.500) / 5) * tall) / lanes; return `<path d="M${range(26, (step) => `${(step * 8).toFixed(0)} ${bend(step / 25, y).toFixed(1)}`).join(' L')}" fill="none" stroke="#c4ac84" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('');
      const drawn = b.prop(svg(`0 0 200 ${tall.toFixed(1)}`, teeth), b.mid.x, b.mid.y, width, height);
      drawn.style.zIndex = '2';
      const at = rakes + line * each;
      const right = line % 2 === 0;
      drawn.animate([{ clipPath: right ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: at, duration: each * 0.900, fill: 'both' });
      track(drawn, [[0, { o: 1 }], [5000, { o: 1 }], [5400, { o: 0 }]]);
    }
    for (const tile of b.tiles) {
      const own = b.random();
      const at = lays + own * 400;
      const grain = cover(tile, `inset:6%;border-radius:42% 58% 50% 50%;background:${['#b4a488', '#c4b498', '#a49880'][(tile.row + tile.col) % 3]!};border:2px solid ${L};box-sizing:border-box`);
      track(grain, [[at, { o: 0, s: 0.700 }], [at + 250, { o: 1, s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 80, duration: 160, fill: 'forwards' });
      const line = Math.min(lanes - 1, Math.floor((tile.y - top) / lane));
      const way = line % 2 ? -1 : 1;
      const part = way > 0 ? (tile.x - left) / width : 1 - (tile.x - left) / width;
      const go = rakes + line * each + part * each * 0.900 - 40;
      const long = Math.max(120, (rakes + (line + 1) * each * 1) - go);
      track(tile.el, [[go, { x: 0, y: 0, o: 1, r: 0 }, 'linear'], [go + long * 0.900, { x: way * width * (1 - part) * 0.960, r: way * 140 }, OUT], [go + long * 0.900 + 220, { x: way * (width * (1 - part) + b.size * 1.500), y: (own - 0.500) * lane * 0.500, r: way * 260 }], [go + long * 0.900 + 420, { o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    for (const { x, y, r } of stones) { const size = r * width * 2; const stone = b.prop(svg('0 0 100 84', `<path d="M8 60 C2 34 26 8 52 8 C82 6 100 38 92 62 C84 80 18 82 8 60 Z" fill="#8c9094" ${S}/><path d="M24 34 C32 22 44 18 54 18" fill="none" stroke="#b8bcc0" stroke-width="6" stroke-linecap="round"/><path d="M10 62 C22 54 30 66 40 60 C36 74 16 74 10 62 Z" fill="#8cac6c" ${S}/>`), left + width * x, top + height * y, size, size * 0.840); stone.style.zIndex = '6'; track(stone, [[150, { o: 0, s: 1.200, y: -height * 0.050 }], [420, { o: 1, s: 1, y: 0 }], [5050, { o: 1 }], [5450, { o: 0 }]]); }
    const rs = lane * 0.980;
    const tool = b.prop(svg('0 0 240 100', `<path d="M42 50 H236" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M42 50 H236" stroke="#c49460" stroke-width="7" stroke-linecap="round"/><path d="M30 4 H46 V96 H30 Z" fill="#c49460" ${S}/><path d="M30 12 H8 M30 31 H8 M30 50 H8 M30 69 H8 M30 88 H8" ${S} stroke-width="6"/>`), b.mid.x, top + lane * 0.500, rs * 2.400, rs);
    tool.style.zIndex = '7';
    const far = width / 2 + rs * 0.400;
    // Pulled, never pushed: the handle goes first, and the teeth come after.
    const keys: Key[] = [];
    for (const line of range(lanes, (index) => index)) { const way = line % 2 ? -1 : 1; const at = rakes + line * each; keys.push([at + (line ? each * 0.060 : -300), { x: -way * far * (line ? 1 : 2.200) + way * rs, y: line * lane, sx: way, o: 1 }, 'linear']); if (!line) keys.push([at, { x: -way * far + way * rs }, 'linear']); keys.push([at + each * 0.900, { x: way * far + way * rs * 0.700, y: line * lane }, SOFT]); }
    keys.push([rests + 500, { x: (lanes % 2 ? 1 : -1) * b.view.width * 1.300 }]);
    track(tool, keys);
    b.say('hum', lays);
    b.say('snow', ...range(lanes, (line) => rakes + line * each + 100));
    b.say('swish', ...range(lanes, (line) => rakes + line * each + each * 0.500));
    b.say('drum-low', rests + 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fcdcb4, #fcf0d8 72%, #ece0c4 72.200%, #dccca8)');
    const [falls, lands, years, stops, opens] = [700, 2300, 2900, 7600, 8500];
    const ground = p.floor - h * 0.080;
    const cx = phone ? w * 0.460 : mid - h * 0.060;
    // Days and nights go over it like a hand over a lamp. Slowly, then too quickly to count.
    const night = p.prop('', mid, w * 1.020, p.floor * 0.740, p.floor * 0.735);
    night.style.cssText += ';background:linear-gradient(#141c44, #44508c);z-index:0';
    const days = 9;
    const time = (one: number) => years + ((stops - years) * (1 - (1 - one / days) ** 0.700));
    track(night, [[years - 1, { o: 0 }], ...range(days, (one): Key[] => { const [at, next] = [time(one), time(one + 1)]; return [[at, { o: 0 }], [at + (next - at) * 0.350, { o: 0.900 }], [at + (next - at) * 0.650, { o: 0.900 }], [next - 1, { o: 0 }]]; }).flat()]);
    for (const [dark, inner] of [[false, '<circle cx="50" cy="50" r="40" fill="#fc8c5c"/>'], [true, '<path d="M62 14 A38 38 0 1 0 84 68 A32 32 0 1 1 62 14 Z" fill="#fff4d4"/>']] as const) { const orb = p.prop(svg('0 0 100 100', inner), mid, h * 0.180, h * 0.180, p.floor * 0.720); orb.style.zIndex = '0'; const radius = { x: w * 0.560, y: p.floor * 0.520 }; const keys: Key[] = [[0, dark ? { o: 0, x: -radius.x } : { o: 1, x: w * 0.220, y: -radius.y * 0.850 }]]; for (const one of range(days, (index) => index)) { const [at, next] = [time(one), time(one + 1)]; const span = next - at; for (const step of range(5, (index) => index)) { const part = step / 4; const angle = Math.PI * (1 - part); keys.push([at + (dark ? span * (0.250 + part * 0.500) : span * ((0.700 + part * 0.600) % 1)) , { x: Math.cos(angle) * radius.x, y: -Math.sin(angle) * radius.y, o: 1 }, 'linear']); } } const sorted = keys.sort((one, two) => one[0] - two[0]); track(orb, dark ? [...sorted, [stops + 1, { o: 0 }]] : [...sorted, [stops + 1, { x: -w * 0.250, y: -radius.y * 0.800 }]]); }
    const size = h * (phone ? 0.460 : 0.560);
    const MAT = p.prop(svg('0 0 200 40', `<path d="M10 20 C10 4 190 4 190 20 C190 38 10 38 10 20 Z" fill="#94a45c" ${S}/><path d="M30 20 H170" stroke="#74843c" stroke-width="3" stroke-linecap="round"/>`), cx, size * 1.050, size * 0.210, ground + h * 0.045);
    MAT.style.zIndex = '2';
    const SIT = (eye: string) => catSitSvg(MOWZER, 'happy', 'up').replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${eye}</svg>`);
    const asleep = p.prop(SIT(''), cx, size * 0.780, size, ground);
    const wakes = p.prop(SIT(`<circle cx="30.500" cy="19.500" r="4.600" fill="#fff" stroke="${L}" stroke-width="1.500"/><circle cx="31" cy="19.500" r="2.400" fill="${L}"/><circle cx="31.800" cy="18.600" r="0.800" fill="#fff"/>`), cx, size * 0.780, size, ground);
    asleep.style.zIndex = '4';
    wakes.style.zIndex = '4';
    track(asleep, [...range(6, (one): Key => [one * 480, { sy: one % 2 ? 1.015 : 1 }, SOFT]), [years, { sy: 1 }], [opens, { o: 1 }], [opens + 1, { o: 0 }]]);
    track(wakes, [[opens, { o: 0 }], [opens + 1, { o: 1 }], [9400, { o: 1 }], [9401, { o: 0 }]]);
    const again = p.prop(SIT(''), cx, size * 0.780, size, ground);
    again.style.zIndex = '4';
    track(again, [[9400, { o: 0 }], [9401, { o: 1 }]]);
    // The leaf comes to rest on its head, and seems to be the only thing that happened that year.
    const ls = h * 0.075;
    const crown = ground - size * 0.830;
    const leaf = p.prop(svg('0 0 60 50', `<path d="M30 46 V34 M30 36 C18 40 8 34 4 24 L15 24 L10 11 L22 17 L30 3 L38 17 L50 11 L45 24 L56 24 C52 34 42 40 30 36 Z" fill="#e8643c" ${S}/>`), cx, ls, ls * 0.833, crown);
    leaf.style.zIndex = '6';
    track(leaf, [[falls, { x: h * 0.300, y: -crown - ls, r: 40 }, SOFT], [falls + 400, { x: h * 0.080, y: -crown * 0.700, r: -40 }, SOFT], [falls + 800, { x: h * 0.180, y: -crown * 0.420, r: 34 }, SOFT], [falls + 1200, { x: -h * 0.030, y: -crown * 0.160, r: -20 }, SOFT], [lands, { x: 0, y: 0, r: 0 }], [years + 900, { o: 1 }], [years + 1400, { o: 0 }]]);
    const moss = p.prop(svg('0 0 100 128', '<path d="M14 118 C10 100 18 84 26 78 C30 92 24 104 34 118 Z M86 118 C92 102 86 84 76 74 C72 88 78 100 68 118 Z M30 72 C36 64 46 72 42 80 C36 84 30 80 30 72 Z" fill="#7ca454" stroke="#5c7c3c" stroke-width="2.500" stroke-linejoin="round"/><g fill="#fff" stroke="#5c7c3c" stroke-width="1.500"><circle cx="24" cy="100" r="3.500"/><circle cx="78" cy="94" r="3.500"/><circle cx="80" cy="110" r="3"/></g>'), cx, size, size * 1.280, ground + h * 0.004);
    moss.style.zIndex = '5';
    track(moss, [[years + 800, { o: 0, sy: 0.200 }], [years + 900, { o: 1 }, SOFT], [stops - 700, { sy: 1 }]]);
    const nest = p.prop(svg('0 0 90 70', `<path d="M56 28 C52 18 60 8 70 10 C78 12 80 22 76 30 Z" fill="#5c9cd4" ${S}/><path d="M78 17 L88 20 L78 23 Z" fill="#fcb43c" ${S}/><circle cx="72" cy="17" r="2.300" fill="${L}"/><path d="M8 32 C10 62 80 62 82 32 C62 42 28 42 8 32 Z" fill="#b48454" ${S}/><path d="M12 38 L34 52 M28 40 L56 54 M48 41 L70 50 M20 52 L44 42 M44 55 L76 40" stroke="${L}" stroke-width="2" stroke-linecap="round"/><path d="M28 36 C26 24 40 22 41 38 Z" fill="#dcecfc" ${S}/>`), cx, size * 0.360, size * 0.280, crown + size * 0.030);
    nest.style.zIndex = '7';
    track(nest, [[years + 2300, { o: 0, s: 0.300 }], [years + 2301, { o: 1 }, OUT], [years + 2700, { s: 1 }], ...range(4, (one): Key => [opens + 300 + one * 200, { r: one % 2 ? 0 : 4 }])]);
    // A seed beside it, and in the end a tree with a lean.
    const ts = h * (phone ? 0.700 : 0.820);
    const tree = p.prop(svg('0 0 160 160', `<path d="M70 158 C82 124 58 104 74 76 C80 60 96 58 108 44 M72 92 C58 84 50 76 40 66 M76 72 C70 56 74 42 68 30" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M70 158 C82 124 58 104 74 76 C80 60 96 58 108 44 M72 92 C58 84 50 76 40 66 M76 72 C70 56 74 42 68 30" fill="none" stroke="#946c4c" stroke-width="9" stroke-linecap="round"/><g fill="#e8643c" ${S}><path d="M10 62 C10 48 26 46 32 52 C42 44 58 52 56 64 C50 74 16 74 10 62 Z"/><path d="M36 26 C36 10 54 8 62 14 C74 4 94 12 90 28 C82 38 44 38 36 26 Z"/><path d="M80 42 C82 28 98 28 106 34 C118 24 142 32 140 46 C130 58 88 56 80 42 Z"/></g>`), phone ? w * 0.830 : cx + size * 0.980, ts, ts, ground - h * 0.030);
    tree.style.zIndex = phone ? '1' : '3';
    track(tree, [[years + 400, { o: 0, s: 0.040 }], [years + 401, { o: 1 }, OUT], [stops, { s: 1 }, SOFT], [stops + 900, { r: 1 }, SOFT], [stops + 1800, { r: -1 }]]);
    const pebble = p.prop(svg('0 0 100 84', `<path d="M8 60 C2 34 26 8 52 8 C82 6 100 38 92 62 C84 80 18 82 8 60 Z" fill="#8c9094" ${S}/><path d="M24 34 C32 22 44 18 54 18" fill="none" stroke="#b8bcc0" stroke-width="6" stroke-linecap="round"/>`), phone ? w * 0.110 : cx - size * 1.050, h * 0.240, h * 0.200, ground - h * 0.010);
    pebble.style.zIndex = '1';
    track(pebble, [[years, { s: 1 }, 'linear'], [stops, { s: 0.450 }]]);
    p.say('swish', falls + 300, falls + 1100);
    p.say('candle', lands);
    p.say('hum', years);
    p.say('drum-low', ...range(6, (one) => time(one)));
    p.say('cheep', years + 2800, opens + 400);
    p.say('tok', opens);
    p.voice('purr', opens + 300, 0.700, 0.600);
  }],
  show: { shapes: ['leaf', 'petal', 'dot'], colors: ['#e8643c', '#94a45c', '#ece0c4', '#fc8c5c'] },
};
export default day;
