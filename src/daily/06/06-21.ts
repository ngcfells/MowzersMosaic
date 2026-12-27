/** World Giraffe Day: long necks come up between the squares and nibble them off from below; a giraffe wears a scarf that is knitted as fast as its neck goes up, past the clouds. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const [HIDE, SPOT, LINE] = ['#f8d078', '#b8702c', '#5c3410'];
/** The head, looking right, 80 x 70; the neck goes on from x 14 to 38 at its foot. */
const HEAD = `<path d="M20 20 L16 4 M32 18 L34 2" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/><path d="M20 20 L16 5 M32 18 L34 3" stroke="${HIDE}" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="4" r="4" fill="${SPOT}" stroke="${LINE}" stroke-width="1.800"/><circle cx="34" cy="3" r="4" fill="${SPOT}" stroke="${LINE}" stroke-width="1.800"/><path d="M16 22 C6 14 0 18 -2 24 C4 32 12 32 18 28 Z" fill="${HIDE}" stroke="${LINE}" stroke-width="2.400" stroke-linejoin="round"/><path d="M14 72 C12 50 10 34 18 22 C26 12 40 14 48 24 C58 28 74 32 76 42 C78 52 66 56 56 54 C48 54 42 52 38 56 L38 72" fill="${HIDE}" stroke="${LINE}" stroke-width="2.600" stroke-linejoin="round"/><path d="M58 30 C70 32 78 38 76 44 C74 54 62 56 54 53 C56 44 54 36 58 30 Z" fill="#fff0cc"/><path d="M20 40 l8 -4 l6 6 l-6 8 l-8 -2 Z M20 58 l7 -2 l5 6 l-6 8 h-7 Z" fill="${SPOT}"/><ellipse cx="70" cy="39" rx="1.800" ry="2.400" fill="${LINE}"/><path d="M58 47 q8 4 14 0" fill="none" stroke="${LINE}" stroke-width="2.200" stroke-linecap="round"/>`;
const EYE = '<ellipse cx="42" cy="29" rx="4.200" ry="5" fill="#2c1606"/><circle cx="43.500" cy="27" r="1.600" fill="#fff"/><path d="M46 25 l5 -3 M43 23 l3 -5" stroke="#5c3410" stroke-width="2" stroke-linecap="round"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const wide = Math.min(width * 0.260, 110);
    const tall = wide * 0.875;
    const long = height + tall * 2;
    const [comes, done] = [450, 4450];
    const count = 3;
    const turns = 8;
    // Each neck comes up on a seam, and eats what is left of it and what is right of it as it goes.
    for (const one of range(count, (each) => each)) {
      const own = one * 160;
      const x = left + ((one + 0.500) / count) * width;
      const band = width / count;
      const start = comes + own;
      const step = (done - own - start) / turns;
      const at = (turn: number) => bottom - (turn / turns) * height;
      // One picture that can look both ways: what it looks away from is a mirror.
      const neck = b.prop(`<div style="position:absolute;left:0;top:0;width:100%;height:${tall.toFixed(1)}px">${svg('0 0 80 70', HEAD + EYE).replace('<svg ', '<svg overflow="visible" style="display:block;width:100%;height:100%" ')}</div><div style="position:absolute;left:17.500%;top:${(tall * 0.985).toFixed(1)}px;width:30%;bottom:0;box-sizing:border-box;border:solid ${LINE};border-width:0 2.500px;background:${HIDE}">${svg(`0 0 24 ${Math.round((long / wide) * 80)}`, range(Math.round(((long / wide) * 80) / 22), (each) => `<path d="M${each % 2 ? 3 : 10} ${each * 22 + 5} l8 -2 l4 8 l-6 7 l-8 -4 Z" fill="${SPOT}"/>`).join('')).replace('<svg ', '<svg preserveAspectRatio="none" style="display:block;width:100%;height:100%" ')}</div>`, x, bottom + long / 2, wide, long);
      neck.style.zIndex = String(5 + one);
      neck.style.transformOrigin = '32.500% 50%';
      const shift = wide * 0.175;
      track(neck, [[start - 250, { x: shift, y: tall, sx: one % 2 ? -1 : 1 }, SOFT], ...range(turns, (turn): Key[] => {
        const way = (turn + one) % 2 ? -1 : 1;
        const y = at(turn + 1) - bottom - tall * 0.200;
        return [[start + turn * step + step * 0.300, { y, sx: way }, SOFT], [start + turn * step + step * 0.550, { y: y + tall * 0.120, r: way * 5 }, SOFT], [start + (turn + 1) * step, { y, r: 0 }, SOFT]];
      }).flat(), [done + 200, {}, IN], [5500, { y: tall * 1.200 }]]);
      b.voice('smack', start + step, 0.800 + one * 0.150, 0.300);
      b.voice('smack', start + step * 4, 0.800 + one * 0.150, 0.300);
      for (const tile of b.tiles) {
        if (Math.min(count - 1, Math.floor((tile.x - left) / band)) !== one) continue;
        const turn = Math.min(turns - 1, Math.floor(((bottom - tile.y) / height) * turns));
        const way = (turn + one) % 2 ? -1 : 1;
        const side = tile.x > x ? 1 : -1;
        const late = side === way ? 0.300 : 0.620;
        const when = start + (turn + late) * step + b.random() * step * 0.300;
        const mouth = { x: x + (side === way ? side : way) * wide * 0.440 - tile.x, y: at(turn + 1) + tall * 0.330 - tile.y };
        track(tile.el, [[when, { x: 0, y: 0, s: 1 }, SOFT], [when + 90, { r: side * 14 }, IN], [when + 260, { ...mouth, s: 0.200, r: side * 60 }], [when + 270, { o: 0 }]]);
      }
    }
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#94d8f4, #f4f0c8)');
    p.sky('linear-gradient(#4c8cd4, #b4dcf4)', 3000, 2000);
    p.sky('linear-gradient(#0c1440, #34508c)', 5400, 2000);
    const page = p.floor;
    const pages = 3.600;
    const far = page * pages;
    const [grows, ends] = [1000, 7600];
    const glide = 'cubic-bezier(0.45, 0, 0.35, 1)';
    const down = (thing: HTMLElement) => track(thing, [[grows, { y: 0 }, glide], [ends, { y: far }]]);
    const scale = Math.min(h * 0.0052, (w * 0.0098));
    const wide = 80 * scale;
    const neckX = mid + (phone ? w * 0.080 : h * 0.060);
    const headTop = p.floor - h * 0.830;
    const shoulder = p.floor - h * 0.300;
    // What stands and floats at the side, and is left below.
    const put = (html: string, x: number, up: number, wideness: number, tall: number) => { const one = p.prop(html, x, wideness, tall, p.floor - up); down(one); return one; };
    for (const one of range(phone ? 40 : 80, (each) => each)) {
      const star = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0 L6.200 3.800 L10 5 L6.200 6.200 L5 10 L3.800 6.200 L0 5 L3.800 3.800 Z" fill="#fffbe0"/></svg>', ((one * 0.755) % 1) * w, h * 0.022, h * 0.022, p.floor - ((one * 0.570) % 1) * page);
      track(star, [[5800 + (one % 7) * 120, { s: 0 }, OUT], [6500 + (one % 7) * 120, { s: 1 }, SOFT], [8600 + (one % 7) * 120, { s: 0.600 }, SOFT], [9700, { s: 1 }]]);
    }
    put('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff4c4"/><circle cx="34" cy="38" r="9" fill="#e8d89c"/><circle cx="62" cy="62" r="12" fill="#e8d89c"/><circle cx="66" cy="28" r="6" fill="#e8d89c"/></svg>', phone ? w * 0.820 : mid + h * 0.620, far + h * 0.560, h * 0.200, h * 0.200);
    put('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V40 C80 20 180 46 260 30 C320 20 370 34 400 28 V100 Z" fill="#d8c06c"/><path d="M0 100 V66 C100 52 280 74 400 58 V100 Z" fill="#c0a44c"/></svg>', mid, 0, w, h * 0.280);
    const tree = svg('0 0 120 100', '<path d="M56 100 C58 76 50 60 34 44 M58 78 C64 60 78 54 88 42" fill="none" stroke="#4c3018" stroke-width="7" stroke-linecap="round"/><path d="M4 40 C2 28 22 24 30 26 C38 12 74 10 86 22 C104 18 120 30 114 42 C92 50 26 50 4 40 Z" fill="#6c9c3c" stroke="#2c4c14" stroke-width="2.600"/>');
    for (const [x, size] of (phone ? [[0.130, 0.380]] : [[0.140, 0.480], [0.300, 0.300], [0.860, 0.440]]) as [number, number][]) put(tree, w * x, h * 0.180, h * size, h * size * 0.833);
    const cloud = '<svg viewBox="0 0 100 40" aria-hidden="true"><path d="M14 36 C0 36 0 20 14 20 C16 6 38 4 44 16 C54 4 76 8 78 22 C94 20 98 36 84 36 Z" fill="#fff"/></svg>';
    for (const one of range(phone ? 9 : 16, (each) => each)) put(cloud, ((one * 0.755 + 0.100) % 1) * w, page * (0.950 + (one / (phone ? 9 : 16)) * 1.700), h * (0.260 + (one % 3) * 0.080), h * (0.104 + (one % 3) * 0.032));
    // An airplane, with a face at every window.
    const plane = put(svg('0 0 140 60', '<path d="M8 30 L2 8 H16 L30 26 Z" fill="#e84c4c" stroke="#24304c" stroke-width="2.400" stroke-linejoin="round"/><path d="M8 34 C14 24 90 22 118 26 C132 28 138 34 136 38 C132 46 30 48 14 44 Z" fill="#fff" stroke="#24304c" stroke-width="2.600"/><path d="M62 38 L40 58 H54 L84 38 Z" fill="#c4d0e0" stroke="#24304c" stroke-width="2.200" stroke-linejoin="round"/><g fill="#f0943c" stroke="#24304c" stroke-width="1.800"><circle cx="46" cy="32" r="4"/><circle cx="60" cy="31.500" r="4"/><circle cx="74" cy="31.500" r="4"/><circle cx="88" cy="31.500" r="4"/></g><path d="M118 28 C126 29 130 32 131 34 H116 Z" fill="#8cd0f0" stroke="#24304c" stroke-width="1.800"/>'), mid, page * 2.300, h * 0.340, h * 0.146);
    plane.firstElementChild!.animate([{ transform: `translateX(${-w}px)` }, { transform: `translateX(${w}px)` }], { delay: 3300, duration: 3200, fill: 'both' });
    // The body is left on the ground with everything else.
    const bodyWide = wide * 1.900;
    const body = put(svg('0 0 150 120', `<path d="M12 40 C4 50 6 64 4 74" fill="none" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/><path d="M4 72 l-4 10 h9 Z" fill="${LINE}"/><path d="M24 54 L20 116 H32 L38 66 M50 66 L52 116 H64 L62 62 M92 66 L92 116 H104 L106 62 M116 56 L124 116 H136 L130 48" fill="${HIDE}" stroke="${LINE}" stroke-width="2.600" stroke-linejoin="round"/><path d="M10 48 C10 28 40 26 70 26 C90 26 98 14 102 0 H134 C136 24 140 48 128 62 C110 74 40 76 22 70 C12 66 10 58 10 48 Z" fill="${HIDE}" stroke="${LINE}" stroke-width="2.600"/><path d="M26 38 l12 -4 l8 10 l-10 10 l-12 -4 Z M56 34 l14 -2 l6 12 l-12 8 l-10 -6 Z M50 58 l10 2 l-2 8 h-12 Z M84 42 l12 -4 l8 12 l-12 10 l-10 -6 Z M112 36 l10 -4 l6 12 l-8 10 l-10 -6 Z" fill="${SPOT}"/>`), neckX - bodyWide * 0.288, h * 0.050, bodyWide, bodyWide * 0.800);
    body.style.zIndex = '2';
    // Its neck runs past the page as a rope does past a window. What has been knitted runs with it.
    const strip = wide * 0.300;
    const windowed = (top: number, z: string, more: number, inner: string) => {
      const pane = p.prop(`<div class="run" style="position:absolute;left:0;right:0;bottom:0;height:${(far + h).toFixed(0)}px;${inner}"></div>`, neckX, strip * more, shoulder - top + h * 0.040, shoulder + h * 0.040);
      pane.style.overflow = 'hidden';
      pane.style.zIndex = z;
      return pane;
    };
    const beat = strip * 0.920;
    const spots = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 44"><path d="M10 5 l8 -2 l4 8 l-6 7 l-8 -4 Z M3 27 l8 -2 l4 8 l-6 7 l-8 -4 Z" fill="${SPOT}"/></svg>`)}')`;
    // The window has to be as long as the page for what is below to be seen, so it grows with what it shows.
    const neckTop = headTop + 66 * scale;
    const grow = (pane: HTMLElement, top: number) => {
      const short = shoulder - top + h * 0.040;
      const tall = p.floor - top;
      pane.style.top = `${top.toFixed(1)}px`;
      pane.style.bottom = 'auto';
      const run = pane.querySelector<HTMLElement>('.run')!;
      run.style.bottom = 'auto';
      run.style.top = `${(short - far - h).toFixed(1)}px`;
      pane.style.height = `${tall.toFixed(1)}px`;
      run.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${far.toFixed(0)}px)` }], { delay: grows, duration: ends - grows, easing: glide, fill: 'both' });
    };
    grow(windowed(neckTop, '1', 1, `background:${spots} 0 0 / 100% ${(beat * 2).toFixed(1)}px, ${HIDE};box-sizing:border-box;border:solid ${LINE};border-width:0 2.500px`), neckTop);
    const edge = p.floor - h * 0.430;
    const stripe = h * 0.050;
    const scarf = windowed(edge, '3', 1.240, `background:repeating-linear-gradient(172deg, #0000 0 ${(stripe * 0.450).toFixed(1)}px, #00000022 ${(stripe * 0.450).toFixed(1)}px ${(stripe * 0.500).toFixed(1)}px), repeating-linear-gradient(172deg, #e84c5c 0 ${stripe.toFixed(1)}px, #fff4e0 ${stripe.toFixed(1)}px ${(stripe * 1.500).toFixed(1)}px, #3c8cc8 ${(stripe * 1.500).toFixed(1)}px ${(stripe * 2.500).toFixed(1)}px, #ffc83c ${(stripe * 2.500).toFixed(1)}px ${(stripe * 3).toFixed(1)}px);box-sizing:border-box;border:solid #5c1c2c;border-width:0 2.500px;border-radius:4px`);
    grow(scarf, edge);
    const head = p.prop(svg('0 0 80 72', HEAD + EYE).replace('<svg ', '<svg overflow="visible" '), neckX + wide * 0.175, wide, wide * 0.900, headTop + wide * 0.900);
    head.style.zIndex = '4';
    head.style.transformOrigin = '32.500% 100%';
    track(head, [[300, { r: 0 }, SOFT], [900, { r: -7 }, SOFT], [2200, { r: 5 }, SOFT], [3600, { r: -4 }, SOFT], [5000, { r: 5 }, SOFT], [6400, { r: -3 }, SOFT], [ends, { r: 0 }, SOFT], [ends + 500, { r: 8 }, SOFT], [9200, { r: 4 }]]);
    // Hung from its horns is a seat, and in the seat sits the one who said it would be no trouble.
    const seat = h * 0.300;
    const seatX = neckX - strip * 0.620 - seat * 0.390;
    const coat = catCoat(4);
    const needles = '<g class="needles"><path d="M22 44 L44 34 M22 34 L44 45" stroke="#5c3410" stroke-width="3" stroke-linecap="round"/><path d="M22 44 L44 34 M22 34 L44 45" stroke="#f0d8a0" stroke-width="1.600" stroke-linecap="round"/><path d="M26 41 H42 L48 47 H30 Z" fill="#e84c5c" stroke="#5c1c2c" stroke-width="1.400" stroke-linejoin="round"/></g>';
    const rope = p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M6 100 L96 0 M94 100 L100 0" fill="none" stroke="#6c4c24" stroke-width="2.600" vector-effect="non-scaling-stroke"/></svg>`, seatX, seat * 0.940, p.floor - h * 0.340 - headTop, p.floor - h * 0.340);
    const sitter = p.prop(catSitSvg(4, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${catHold(coat, needles, [[-1, [24, 42]], [1, [40, 42]]])}</svg>`), seatX, seat * 0.780, seat, p.floor - h * 0.350);
    const board = p.prop('', seatX, seat, h * 0.022, p.floor - h * 0.335);
    board.style.cssText += ';background:#b8844c;border:2px solid #5c3410;border-radius:4px;box-sizing:border-box';
    const yarn = p.prop(svg('0 0 40 40', '<circle cx="20" cy="20" r="17" fill="#e84c5c" stroke="#5c1c2c" stroke-width="2.600"/><path d="M6 14 C16 10 28 16 34 28 M4 24 C14 18 24 24 28 34 M14 5 C22 8 32 14 36 22" fill="none" stroke="#ff9ca4" stroke-width="2.400"/>'), seatX - seat * 0.380, seat * 0.260, seat * 0.260, p.floor - h * 0.355);
    yarn.style.transformOrigin = '50% 50%';
    for (const thing of [rope, sitter, board, yarn]) thing.style.zIndex = '5';
    track(yarn, range(12, (one): Key => [grows + one * 560, { r: one * 150, s: 1 - one * 0.045 }]));
    track(sitter, range(18, (one): Key => [grows + one * 360, { r: one % 2 ? 1.800 : -1.800 }, SOFT]));
    sitter.querySelector('.needles')!.animate([{ transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-7deg)' }], { delay: grows, duration: 200, iterations: 34 });
    p.say('tok', ...range(11, (one) => grows + 200 + one * 580));
    p.say('whoosh', 3000, 5200);
    p.say('horn', 4500);
    p.say('pluck', ends + 100);
    p.voice('purr', ends + 400);
  }],
  show: { shapes: ['leaf', 'star', 'dot'], colors: [HIDE, SPOT, '#e84c5c', '#3c8cc8'] },
};
export default day;
