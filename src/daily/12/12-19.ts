/** Look for an Evergreen Day: row by row the board is drawn in to a tree, the needles shiver, and the snow slides off it with the tiles; a lantern goes through a white wood from tree to tree, and the right one is the crooked one. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#24382c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const GREENS = ['#4c9464', '#3c8458', '#5ca470'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom } = b.box;
    const [draws, snows, shivers, slides] = [100, 1700, 3000, 3700];
    const tiers = b.rows > 9 ? 4 : 3;
    const span = (row: number) => { const part = (row + 0.500) / (b.rows - 1); const tier = Math.min(tiers - 1, Math.floor(part * tiers)); const inner = part * tiers - tier; return Math.min(1, 0.080 + 0.920 * ((tier + 0.250 + inner * 1.050) / (tiers + 0.300))); };
    const foot = b.rows - 1;
    for (const tile of b.tiles) {
      const own = b.random();
      const trunk = tile.row === foot;
      const wide = trunk ? 0.180 : span(tile.row);
      const paint = cover(tile, 'inset:-7% -12%', trunk ? `<div style="position:absolute;inset:6% 0;background:#946444"></div>` : svg('0 0 60 60', `<path d="M2 14 C12 6 48 6 58 14 L54 44 L46 57 L38 45 L30 58 L22 45 L14 57 L6 44 Z" fill="${GREENS[(tile.row + tile.col * 2) % 3]!}" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>`));
      const at = draws + (tile.row / b.rows) * 900;
      track(paint, [[at, { o: 0 }], [at + 260, { o: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 120, duration: 160, fill: 'forwards' });
      const x = tile.dx * (wide - 1);
      const lies = !trunk && ((tile.row * 0.755 + tile.col * 0.570) % 1) < 0.550;
      if (lies) { const snow = cover(tile, 'inset:-16% -12% 30%', svg('0 0 60 46', '<path d="M2 26 C2 6 16 10 22 6 C32 0 40 8 46 8 C58 8 60 20 58 28 C52 40 46 26 40 32 C34 42 26 28 20 34 C12 42 4 36 2 26 Z" fill="#fff" stroke="#a4bccc" stroke-width="2" stroke-linejoin="round"/>')); const falls = snows + own * 900; track(snow, [[falls, { o: 0, y: -b.size, s: 0.500 }], [falls + 30, { o: 1 }, IN], [falls + 280, { y: 0, s: 1 }]]); }
      const side = tile.dx < 0 ? -1 : 1;
      const go = slides + (tile.row / b.rows) * 550 + own * 220;
      const fall = bottom - tile.y;
      track(tile.el, [[at, { x: 0, y: 0, r: 0, sx: 1 }, SOFT], [at + 620, { x: x * 1.080, sx: Math.max(0.550, wide) }, SOFT], [at + 780, { x, r: 0 }], ...range(8, (one): Key => [shivers + (tile.row / b.rows) * 200 + one * 65, { r: one % 2 ? 7 : -7 }]), [go, { x, y: 0, r: 0 }, IN], [go + 520, { x: x + side * (0.300 * fall + b.size), y: fall * 0.620, r: side * 40 }, 'linear'], [go + 900, { x: x + side * (0.550 * fall + b.size * 3), y: b.view.height - tile.y + b.size * 1.500, r: side * 120 }]]);
      tile.el.style.zIndex = String(3 + Math.floor((tile.row / b.rows) * 4));
    }
    b.say('swish', draws + 200, draws + 550, draws + 900);
    b.say('snow', snows + 200, snows + 700);
    b.say('jingle', shivers);
    b.say('whoosh', slides + 200);
    b.say('snow', slides + 900);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#28345c, #6478a4 62%, #c4d4ec 74%, #e4ecf8 74.200%)');
    const ground = p.floor - h * 0.080;
    const TREE = (crooked: boolean) => crooked
      ? `<path d="M52 158 C56 140 46 130 50 118" fill="none" stroke="${L}" stroke-width="16"/><path d="M52 158 C56 140 46 130 50 118" fill="none" stroke="#946444" stroke-width="10"/><path d="M8 130 L38 88 L82 82 L92 118 C74 112 66 128 52 122 C38 122 26 136 8 130 Z M28 92 L50 56 L88 58 L84 86 C70 82 62 94 50 88 C42 88 36 96 28 92 Z M54 62 L82 18 L74 8 L98 22 L92 62 C80 58 70 68 54 62 Z" fill="#4c9464" ${S}/>`
      : `<path d="M44 158 V130 H58 V158 Z" fill="#946444" ${S}/><path d="M4 136 L30 92 H70 L98 136 C84 130 76 142 62 136 C50 130 40 142 28 136 C20 132 12 140 4 136 Z M14 98 L36 58 H66 L88 98 C76 92 68 104 56 98 C46 92 36 104 28 98 Z M24 62 L51 8 L78 62 C68 56 62 68 51 62 C42 56 34 68 24 62 Z" fill="#3c8458" ${S}/><path d="M36 38 L51 8 L66 38 C60 34 56 44 51 38 C46 34 42 44 36 38 Z M14 98 L22 84 C32 92 34 82 42 88 C38 100 24 102 14 98 Z M78 112 C86 106 88 118 98 136 C90 132 82 138 76 134 Z" fill="#fff" ${S}/>`;
    // Too tall; too wide; too sure of itself. And at the end of the row, one that leans over to have a look.
    const stops = phone ? [0.200, 0.470, 0.800] : [0.200, 0.420, 0.620, 0.840];
    const last = stops.length - 1;
    const scales = phone ? [[0.660, 0.900], [0.480, 1.500], [0.440, 1]] : [[0.860, 0.900], [0.560, 1.500], [0.800, 1.050], [0.500, 1]];
    const firstAt = 1200;
    const step = phone ? 2000 : 1500;
    const times = stops.map((_one, index) => firstAt + index * step + (index ? 300 : 0));
    const found = times[last]!;
    for (const one of range(phone ? 7 : 15, (index) => index)) { const size = h * (0.360 + ((one * 0.570) % 1) * 0.240); const far = p.prop(svg('0 0 102 160', TREE(false)), (w * (one + 0.500)) / (phone ? 7 : 15), size * 0.640, size, p.floor * 0.780 + h * 0.020); far.style.zIndex = '1'; far.style.filter = 'brightness(0.620) saturate(0.500)'; }
    for (const [one, x] of stops.entries()) { const [tall, broad] = scales[one]!; const size = h * tall!; const el = p.prop(svg('0 0 102 160', TREE(one === last)), w * x, size * 0.640 * broad!, size, ground); el.style.zIndex = '3'; const at = times[one]!; track(el, one === last ? [[at + 200, { r: 0, sy: 1 }, SOFT], [at + 600, { r: -5 }, SOFT], [at + 900, { r: 0 }], [at + 1500, { sy: 1 }, OUT], [at + 1750, { sy: 1.080 }, SOFT], [at + 2000, { sy: 1 }], ...range(4, (beat): Key => [at + 2300 + beat * 420, { r: beat % 2 ? 2.500 : -2.500 }, SOFT])] : [[at + 300, { r: 0 }, SOFT], [at + 500, { r: one % 2 ? 2 : -2 }, SOFT], [at + 750, { r: 0 }]]); }
    // Somebody small with a lantern. It walks from one to the next and holds the light up, and looks.
    const cs = h * (phone ? 0.250 : 0.290);
    const front = p.floor - h * 0.020;
    const LANTERN = `<path d="M44 20 V24" stroke="${L}" stroke-width="1.700"/><path d="M39 24 H49 L48 36 H40 Z" fill="#fff0a4" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/><path d="M38 23 H50" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/>`;
    const DRESS = `<path d="M11 15 C11 2 39 2 39 15 C30 11 20 11 11 15 Z" fill="#d4544c" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><circle cx="25" cy="4" r="3.500" fill="#fff" stroke="${L}" stroke-width="1.300"/><path d="M13 33 C20 37 30 37 37 33 L38 38 C30 42 20 42 12 38 Z" fill="#d4544c" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/>`;
    const walker = (mood: 'calm' | 'happy') => { const el = p.prop(catSitSvg(MOWZER, mood, 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${DRESS}${catHold(catCoat(MOWZER), LANTERN, [[1, [44, 20]]] as never)}</svg>`), 0, cs * 0.780, cs, front); el.style.zIndex = '6'; const halo = document.createElement('div'); halo.style.cssText = 'position:absolute;left:-10%;top:-45%;width:200%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle, #ffe89cbb 0, #ffe89c00 66%);z-index:-1'; el.append(halo); return el; };
    const place = (one: number) => w * stops[one]! - cs * (phone ? 0.560 : 0.720);
    const course: Key[] = [[0, { x: -cs, y: 0, r: 0 }, 'linear']];
    let [time, x] = [0, -cs];
    for (const one of range(stops.length, (index) => index)) { const until = times[one]!; const to = place(one); const steps = Math.max(2, Math.round((until - time) / 230)); const [start, from] = [time, x]; for (const each of range(steps, (index) => index + 1)) course.push([start + ((until - start) * each) / steps, { x: from + ((to - from) * each) / steps, y: each % 2 && each < steps ? -h * 0.022 : 0, r: each === steps ? 0 : each % 2 ? 4 : -3 }, 'linear']); x = to; if (one < last) { course.push([until + 260, { r: -8 }, SOFT], [until + 520, { r: 6 }, SOFT], [until + 700, { r: 0 }, 'linear']); time = until + 700; } }
    const [seeks, glad] = [walker('calm'), walker('happy')];
    track(seeks, [...course, [found + 350, { r: -10 }, SOFT], [found + 800, { r: -10, o: 1 }], [found + 801, { o: 0 }]]);
    track(glad, [[0, { x, o: 0, r: -10 }], [found + 800, { o: 0 }], [found + 801, { o: 1 }, SOFT], [found + 1100, { r: 0 }], ...range(5, (one): Key => [found + 1400 + one * 330, { y: one % 2 ? 0 : -h * 0.030, r: one % 2 ? 0 : 5 }, one % 2 ? OUT : IN]), [found + 3100, { y: 0, r: 0 }]]);
    // It hangs the lantern's light on it, one here, one there, where a straight tree would have no room.
    const [lx, size] = [w * stops[last]!, h * scales[last]![0]!];
    for (const [one, [dx, dy]] of ([[-0.180, 0.260], [0.160, 0.340], [0, 0.440], [0.200, 0.560], [0.080, 0.680], [0.260, 0.800]] as const).entries()) { const bulb = p.prop(`<div style="position:absolute;inset:-130%;border-radius:50%;background:radial-gradient(circle, #ffe89c 0, #ffe89c00 66%)"></div>${svg('0 0 20 20', `<circle cx="10" cy="10" r="8" fill="${['#fcdc5c', '#fc8c7c', '#8cdcfc'][one % 3]!}" ${S}/>`).replace('<svg ', '<svg style="position:absolute;inset:0;display:block;width:100%;height:100%" ')}`, lx + dx * size * 0.640, h * 0.032, h * 0.032, ground - dy * size); bulb.style.zIndex = '4'; const at = found + 1300 + one * 260; track(bulb, [[at, { s: 0, o: 1 }, OUT], [at + 160, { s: 1.400 }, SOFT], [at + 300, { s: 1 }]]); p.say('candle', at); }
    const star = p.prop(svg('0 0 40 40', `<path d="M20 3 L25 14 L37 15 L28 23 L31 35 L20 29 L9 35 L12 23 L3 15 L15 14 Z" fill="#fcdc5c" ${S}/>`), lx + 0.330 * size * 0.640, h * 0.080, h * 0.080, ground - size * 0.900);
    star.style.zIndex = '5';
    track(star, [[found + 2900, { o: 0, y: -h * 0.300, r: -120 }], [found + 2901, { o: 1 }, IN], [found + 3250, { y: 0, r: 14 }, OUT], [found + 3400, { s: 1.200 }, SOFT], [found + 3600, { s: 1 }]]);
    for (const one of range(phone ? 18 : 40, (index) => index)) { const flake = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.014, h * 0.014, 0); flake.style.zIndex = '7'; const at = ((one * 0.570) % 1) * 4500; track(flake, [[at, { y: -h * 0.020 }, 'linear'], [at + 5400, { y: p.floor * 1.020, x: (one % 2 ? 1 : -1) * h * 0.070 }]]); }
    p.say('snow', 200, 700, ...times.slice(0, -1).flatMap((at) => [at + 800, at + 1200]));
    p.voice('meow2', found + 850, 1, 0.450);
    p.say('jingle', found + 3250);
    p.voice('purr', found + 3300, 1, 0.500);
  }],
  show: { shapes: ['star', 'flake', 'leaf'], colors: ['#4c9464', '#fcdc5c', '#fff', '#d4544c'] },
};
export default day;
