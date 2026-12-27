/** Navratri: circles within circles turn opposite ways, and the tiles pass between them and out; barley sown in a clay bowl comes up a finger's breadth each night, and on the ninth it is gold. */
import { OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#4c2438';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** A color for each of the nights. */
const NIGHTS = ['#f4a43c', '#f8f4ec', '#d8344c', '#3c5cb4', '#f4d040', '#4c9c5c', '#8c8c98', '#8c4ca4', '#e86ca0'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [dresses, gathers, turns, ends] = [60, 650, 1450, 4300];
    const far = Math.min(width * 0.500, height * 0.480, b.view.width * 0.490);
    const lamp = b.prop(svg('0 0 80 90', `<path d="M40 4 C54 26 52 40 40 44 C28 40 26 26 40 4 Z" fill="#ffc44c" stroke="#e8842c" stroke-width="3"/><path d="M8 46 H72 C70 74 56 82 40 82 C24 82 10 74 8 46 Z" fill="#c4683c" ${S}/><circle cx="24" cy="62" r="4" fill="#fff4d4"/><circle cx="40" cy="66" r="4" fill="#fff4d4"/><circle cx="56" cy="62" r="4" fill="#fff4d4"/>`), b.mid.x, b.mid.y, far * 0.280, far * 0.315);
    lamp.style.zIndex = '6';
    track(lamp, [[gathers, { o: 0, s: 0.400 }, OUT], [gathers + 500, { o: 1, s: 1 }], ...range(6, (one): Key => [turns + one * 480, { sy: one % 2 ? 1.040 : 0.980 }, SOFT]), [ends + 200, { o: 1 }], [ends + 700, { o: 0 }]]);
    const dark = b.prop('', b.view.width / 2, b.view.height / 2, b.view.width, b.view.height, true);
    dark.style.background = 'radial-gradient(circle at 50% 48%, #a4486c, #3c1c40 70%)';
    dark.style.zIndex = '0';
    track(dark, [[dresses, { o: 0 }], [gathers + 300, { o: 0.920 }], [ends + 400, { o: 0.920 }], [5450, { o: 0 }]]);
    // Five rings about the lamp. Each goes the other way from the one outside it, and nobody is ever in the way.
    const rings = 5;
    const radius = (ring: number) => far * (0.300 + ring * 0.165);
    const sum = range(rings, radius).reduce((all, one) => all + one, 0);
    const places: { ring: number; turn: number }[] = [];
    for (const ring of range(rings, (index) => index)) { const count = Math.ceil((b.tiles.length * radius(ring)) / sum); places.push(...range(count, (one) => ({ ring, turn: (one / count) * Math.PI * 2 }))); }
    // The nearest go in, so that nobody crosses the floor for a place.
    const near = [...b.tiles].sort((one, two) => Math.hypot(one.dx, one.dy) - Math.hypot(two.dx, two.dy));
    const rows = new Map<number, typeof near>();
    let next = 0;
    for (const ring of range(rings, (index) => index)) { const count = places.filter((place) => place.ring === ring).length; rows.set(ring, near.slice(next, next + count).sort((one, two) => Math.atan2(one.dy, one.dx) - Math.atan2(two.dy, two.dx))); next += count; }
    const steps = 22;
    for (const [ring, row] of rows) for (const [index, tile] of row.entries()) {
      const hue = NIGHTS[(ring * 2 + (index % 2)) % 9]!;
      const skirt = cover(tile, 'inset:-4%', svg('0 0 60 60', `<path d="M30 6 C44 6 56 22 56 36 C56 50 44 56 30 56 C16 56 4 50 4 36 C4 22 16 6 30 6 Z" fill="${hue}" stroke="${L}" stroke-width="3"/><path d="M8 42 C20 50 40 50 52 42" fill="none" stroke="#ffd85c" stroke-width="4"/><circle cx="30" cy="24" r="6" fill="#ffd85c" stroke="${L}" stroke-width="2"/>`));
      const at = dresses + (index % 7) * 50 + ring * 50;
      track(skirt, [[at, { o: 0, s: 0.500 }], [at + 220, { o: 1, s: 1 }]]);
      const way = ring % 2 ? 1 : -1;
      const start = Math.atan2(row[0]!.dy, row[0]!.dx) + (index / Math.max(1, row.length)) * Math.PI * 2;
      const fit = Math.min(1, ((Math.PI * 2 * radius(ring)) / Math.max(1, row.length) / b.size) * 0.950, (far * 0.165) / b.size);
      const spot = (time: number, r = radius(ring)) => { const turn = start + way * time * Math.PI * (1.750 - ring * 0.120); return { x: b.mid.x + Math.cos(turn) * r - tile.x, y: b.mid.y + Math.sin(turn) * r - tile.y }; };
      const leave = ends + (rings - 1 - ring) * 90;
      track(tile.el, [[gathers, { x: 0, y: 0, s: 1, r: 0 }, SOFT], [turns, { ...spot(0), s: fit }, 'linear'], ...range(steps, (step): Key => { const part = (step + 1) / steps; const clap = Math.sin(part * Math.PI * 10) * far * 0.020; return [turns + (leave - turns) * part, { ...spot(part, radius(ring) + clap), r: way * part * 360 }, 'linear']; }), ...range(4, (step): Key => { const part = (step + 1) / 4; return [leave + part * 850, { ...spot(1 + part * 0.280, radius(ring) + part * part * (Math.max(b.view.width, b.view.height) * 0.850)), r: way * (360 + part * 160) }, 'linear']; })]);
      tile.el.style.zIndex = '3';
    }
    b.say('drum-low', ...range(6, (one) => turns + one * 480));
    b.say('drum-slap', ...range(6, (one) => turns + 240 + one * 480));
    b.say('jingle', turns, turns + 960, turns + 1920);
    b.say('swish', gathers + 200, ends + 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f4d8b4 0 78%, #a45c44 78.300%, #8c4838)');
    const [first, each] = [900, 860];
    const nightAt = (one: number) => first + one * each;
    // Day and night go by the window: nine times dark, and in the morning a little more green.
    const shade = p.prop('', mid, w, p.floor + 4);
    shade.style.background = '#241c4c';
    shade.style.zIndex = '1';
    track(shade, [[0, { o: 0 }], ...range(9, (one): Key[] => [[nightAt(one) - 250, { o: 0 }, SOFT], [nightAt(one) + 80, { o: 0.550 }, SOFT], [nightAt(one) + 480, { o: 0 }]]).flat()]);
    // A garland over the wall: marigolds, and mango leaves between them.
    const long = phone ? w * 1.040 : Math.min(w, h * 2.300);
    const drapes = phone ? 3 : 5;
    const string = (x: number) => Math.sin(((x * drapes) % 1) * Math.PI) * h * 0.075;
    const count = drapes * 7;
    for (const one of range(count + 1, (index) => index)) { const part = one / count; const x = mid + (part - 0.500) * long; const y = p.floor * 0.215 + string(part); if (one % 7 === 0) { const leaf = p.prop(svg('0 0 30 60', `<path d="M15 2 C28 20 26 42 15 58 C4 42 2 20 15 2 Z M15 4 V50" fill="#5c9c4c" ${S}/>`), x, h * 0.044, h * 0.088, y + h * 0.075); leaf.style.zIndex = '2'; } const bloom = p.prop(svg('0 0 40 40', `<path d="M20 3 C26 3 28 7 32 9 C38 13 36 18 37 21 C37 28 32 29 30 33 C25 38 21 36 18 37 C11 37 10 32 7 30 C2 25 4 21 3 18 C4 11 8 10 10 7 C14 3 17 4 20 3 Z" fill="${one % 2 ? '#f4a43c' : '#f4d040'}" stroke="#b4641c" stroke-width="2.500"/><circle cx="20" cy="20" r="8" fill="none" stroke="#b4641c" stroke-width="2"/>`), x, h * 0.052, h * 0.052, y + h * 0.026); bloom.style.zIndex = '2'; }
    const table = p.floor - h * 0.130;
    // The bowl, and in the bowl the dark earth, and in the earth what nobody can see yet.
    const bw = phone ? w * 0.560 : h * 0.780;
    const bh = bw * 0.420;
    const bowl = p.prop(svg('0 0 200 84', `<path d="M8 10 H192 C190 50 160 80 124 82 H76 C40 80 10 50 8 10 Z" fill="#c4683c" ${S}/><path d="M2 2 H198 V16 H2 Z" fill="#d47c4c" ${S}/><path d="M24 34 L36 46 L48 34 L60 46 L72 34 L84 46 L96 34 L108 46 L120 34 L132 46 L144 34 L156 46 L168 34 L176 42" fill="none" stroke="#fff4d4" stroke-width="4" stroke-linejoin="round"/>${range(7, (one) => `<circle cx="${52 + one * 16}" cy="60" r="3" fill="#fff4d4"/>`).join('')}`), mid, bw, bh, table + h * 0.040);
    bowl.style.zIndex = '6';
    const rimY = table + h * 0.040 - bh * 0.940;
    const earth = p.prop('<svg viewBox="0 0 200 30" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M2 30 C20 6 60 12 100 6 C140 12 180 6 198 30 Z" fill="#5c3c2c"/></svg>', mid, bw * 0.940, bh * 0.180, rimY + bh * 0.060);
    earth.style.zIndex = '5';
    const tall = Math.min(h * 0.430, rimY - p.floor * 0.330);
    const blades = phone ? 26 : 34;
    for (const one of range(blades, (index) => index)) {
      const part = (one + 0.500) / blades;
      const own = (one * 0.618) % 1;
      const x = mid + (part - 0.500) * bw * 0.880;
      const high = tall * (0.820 + own * 0.180);
      const lean = (part - 0.500) * 26 + (own - 0.500) * 10;
      const BLADE = (green: string, line: string, ear: boolean) => `<svg viewBox="0 0 30 200" preserveAspectRatio="none" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M11 200 C9 120 11 50 ${own < 0.500 ? 7 : 22} 4 C19 60 20 130 18 200 Z" fill="${green}" stroke="${line}" stroke-width="1.600"/>${ear ? `<path d="M15 60 C4 50 4 20 ${own < 0.500 ? 8 : 21} 2 C28 22 26 50 15 60 Z M15 56 V14 M7 40 L15 48 L23 40 M7 26 L15 34 L23 26" fill="#fcdc6c" stroke="${line}" stroke-width="1.600"/>` : ''}</svg>`;
      const make = (html: string) => { const el = p.prop(html, x, h * 0.034, high, rimY + bh * 0.020); el.style.zIndex = one % 2 ? '4' : '5'; el.style.transformOrigin = '50% 100%'; return el; };
      const green = make(BLADE(own < 0.400 ? '#6cb44c' : '#84c45c', '#3c6c2c', false));
      const gold = make(BLADE('#ecbc3c', '#a4741c', true));
      const grown = range(9, (night): Key[] => [[nightAt(night) + 150, { sy: night === 0 ? 0 : night / 9 }, OUT], [nightAt(night) + 480, { sy: (night + 1) / 9, r: lean * ((night + 1) / 9) }]]).flat();
      const ninth = nightAt(8) + 550 + Math.abs(part - 0.500) * 700;
      track(green, [...grown, [ninth, { o: 1 }], [ninth + 250, { o: 0 }]]);
      track(gold, [[ninth, { o: 0, r: lean }], [ninth + 250, { o: 1 }, SOFT], [ninth + 700, { r: lean + 4 }, SOFT], [Math.max(ninth + 1150, 9950), { r: lean - 2 }]]);
    }
    // One lamp more for every night.
    const across = phone ? w * 0.900 : h * 1.700;
    for (const one of range(9, (index) => index)) {
      const x = mid + ((one - 4) / 9) * across;
      const foot = p.floor - h * 0.020 - Math.abs(one - 4) * h * 0.006;
      const size = Math.min(across / 10.500, h * 0.120);
      const dish = p.prop(svg('0 0 60 34', `<path d="M4 6 H56 C54 24 42 30 30 30 C18 30 6 24 4 6 Z" fill="${NIGHTS[one]!}" ${S}/>`), x, size, size * 0.570, foot);
      dish.style.zIndex = '7';
      const flame = p.prop('<svg viewBox="0 0 40 60" aria-hidden="true"><circle cx="20" cy="36" r="19" fill="#ffe49c" opacity="0.450"/><path d="M20 4 C32 26 32 42 20 48 C8 42 8 26 20 4 Z" fill="#ffb43c"/><path d="M20 24 C26 34 26 42 20 45 C14 42 14 34 20 24 Z" fill="#fff8dc"/></svg>', x, size * 0.560, size * 0.840, foot - size * 0.420);
      flame.style.zIndex = '7';
      const at = nightAt(one);
      track(flame, [[at, { o: 0, s: 0.200 }, OUT], [at + 250, { o: 1, s: 1.200 }, SOFT], [at + 450, { s: 1 }], ...range(Math.floor((9800 - at - 450) / 400), (beat): Key => [at + 650 + beat * 400, { sy: beat % 2 ? 1 : 1.120 }, SOFT])]);
      p.say('candle', at);
      p.say('tok', at + 260);
    }
    const shine = p.prop('<div style="position:absolute;inset:0;background:radial-gradient(closest-side, #fff0a4, #ffe08c80 45%, transparent)"></div>', mid, bw * 1.700, tall * 1.900, rimY + tall * 0.450);
    shine.style.zIndex = '3';
    track(shine, [[nightAt(8) + 550, { o: 0 }], [9700, { o: 1 }]]);
    p.say('jingle', nightAt(8) + 700, nightAt(8) + 1300);
    p.say('pluck', nightAt(8) + 600);
  }],
  show: { calm: true, shapes: ['petal', 'spark'], colors: ['#f4a43c', '#f4d040', '#fff4d4'] },
};
export default day;
