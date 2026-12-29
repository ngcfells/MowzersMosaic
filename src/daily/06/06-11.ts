/** International Lynx Day: fresh snow covers the board without a sound, and only round prints show who crossed; a lynx and a hare chase through a wood of still birches, and which hunts which is not clear. */
import { IN, OUT, SOFT, cover, range, svg, track, wildSide, type DayScene, type Key, type WildCoat } from '../season-kit-daily';
import { tailRoot } from '../../ui/tabby-marks';

const LYNX: WildCoat = { fur: '#c8a888', line: '#4c3828', mark: '#6c4c34', pale: '#fff4e4' };
/** Tufts on its ears, and the ruff of its cheeks: drawn on the face's own 60 x 54. */
const TUFTS = '<path d="M7 6 L0 -12 L15 3 Z M53 6 L60 -12 L45 3 Z" fill="#2c2018" stroke="#2c2018" stroke-width="1.500" stroke-linejoin="round"/><path d="M6 36 L-6 44 L6 44 L-2 54 L14 49 M54 36 L66 44 L54 44 L62 54 L46 49" fill="#fff4e4" stroke="#4c3828" stroke-width="1.800" stroke-linejoin="round"/>';
const SPOTS = '<g fill="#6c4c34"><circle cx="32" cy="30" r="2"/><circle cx="44" cy="35" r="2.200"/><circle cx="54" cy="29" r="2"/><circle cx="66" cy="34" r="2.200"/><circle cx="76" cy="29" r="1.800"/><circle cx="38" cy="42" r="1.600"/><circle cx="60" cy="41" r="1.700"/></g>';
/** A lynx has next to no tail, and what it has is black at the end. */
const lynx = wildSide(LYNX, SPOTS, TUFTS, tailRoot('M20 30 C12 28 8 24 6 18', 6.5, LYNX.fur, 26)).replace(/<path d="M22 32 C6[^>]*>/g, '').replace(/(<svg[^>]*>)/, `$1<path d="M20 30 C12 28 8 24 6 18" fill="none" stroke="${LYNX.line}" stroke-width="10" stroke-linecap="round"/><path d="M20 30 C12 28 8 24 6 18" fill="none" stroke="${LYNX.fur}" stroke-width="6.500" stroke-linecap="round"/><path d="M7 21 L6 18" stroke="#2c2018" stroke-width="7" stroke-linecap="round"/>`);
/** A snow hare at full stretch, 100 x 60, to the right. */
const HARE = svg('0 0 100 60', '<g fill="#fdfdfb" stroke="#5c6478" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M24 40 C10 44 4 52 2 58 C10 58 22 54 34 46 Z"/><path d="M68 40 C78 46 88 50 96 50 C92 42 82 36 72 34 Z"/><circle cx="13" cy="31" r="6"/><path d="M14 38 C12 20 34 14 52 20 C64 22 74 24 76 34 C74 44 58 46 44 46 C30 48 16 48 14 38 Z"/><path d="M70 18 C60 12 48 4 38 6 C44 14 58 20 68 24 Z M74 16 C68 6 58 -2 48 -2 C52 8 62 16 72 22 Z"/><path d="M66 24 C66 14 84 12 91 22 C94 30 86 36 78 35 C70 35 66 31 66 24 Z"/></g><path d="M44 8 L39 7 M53 0 L49 -1" stroke="#2c2c34" stroke-width="4" stroke-linecap="round"/><circle cx="81" cy="22" r="2.600" fill="#2c1c14"/><circle cx="82" cy="21" r="0.900" fill="#fff"/><path d="M90 25 l3 1 l-3 2 Z" fill="#e08c94"/>');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const fades = 5000;
    for (const tile of b.tiles) {
      // Flake by flake at first, then a cushion on every square, then no squares.
      const at = 300 + b.random() * 1300;
      const snow = cover(tile, 'inset:-8%;border-radius:40% 46% 42% 48%;background:radial-gradient(circle at 40% 30%, #fff, #eef4fc 60%, #d4e0f0)');
      track(snow, [[at, { s: 0.200, o: 0 }, OUT], [at + 500, { s: 0.700, o: 1 }, SOFT], [at + 1200, { s: 1 }]]);
      track(tile.el, [[fades, { o: 1 }], [5550, { o: 0 }]]);
    }
    const sheet = b.prop('<div style="position:absolute;inset:0;border-radius:10px;background:radial-gradient(circle at 30% 20%, #fff, #eaf1fa 70%, #dbe6f3);box-shadow:0 0 0 1.500px #c4d4e8"></div>', left + width / 2, top + height / 2, width + 8, height + 8);
    sheet.style.zIndex = '4';
    track(sheet, [[1900, { o: 0 }, SOFT], [2600, { o: 1 }], [fades, { o: 1 }], [5550, { o: 0 }]]);
    for (const one of range(34, (each) => each)) {
      const size = 5 + ((one * 7) % 5) * 2;
      const flake = b.prop('<div style="position:absolute;inset:0;border-radius:50%;background:#fff;box-shadow:0 0 0 1px #b4c8e0"></div>', left + ((one * 0.618 + 0.100) % 1) * width, 0, size);
      flake.style.zIndex = '6';
      const at = 60 + one * 95;
      const sway = 8 + (one % 4) * 6;
      track(flake, [[at, { y: -20 }], ...range(5, (each): Key => [at + (each + 1) * 330, { y: ((each + 1) / 5) * (top + height * (0.500 + (one % 5) * 0.110)), x: each % 2 ? sway : -sway }, SOFT]), [at + 1700, { o: 0 }]]);
    }
    // Who it was, nobody saw. Round, as big as a saucer, and in one line, as they walk.
    const size = Math.min(width, height) * 0.150;
    const steps = Math.max(9, Math.round(Math.hypot(width, height) / (size * 0.900)));
    const print = svg('0 0 60 60', '<g fill="#a8bcd8"><circle cx="30" cy="30" r="28" opacity="0.350"/><path d="M30 28 C40 28 46 36 44 43 C42 50 36 47 30 47 C24 47 18 50 16 43 C14 36 20 28 30 28 Z"/><circle cx="14" cy="27" r="5"/><circle cx="24" cy="17" r="5.200"/><circle cx="36" cy="17" r="5.200"/><circle cx="46" cy="27" r="5"/></g>');
    const road = (part: number) => ({ x: width * (0.120 + part * 0.760 + Math.sin(part * Math.PI * 2) * 0.140), y: height * (0.980 - part * 0.960) });
    for (const one of range(steps, (each) => each)) {
      const spot = road(one / (steps - 1));
      const next = road((one + 0.100) / (steps - 1));
      const turn = (Math.atan2(next.y - spot.y, next.x - spot.x) * 180) / Math.PI + 90;
      const paw = b.prop(print, left + spot.x + (one % 2 ? 1 : -1) * size * 0.140, top + spot.y, size);
      paw.style.zIndex = '5';
      const at = 2750 + one * (1750 / steps);
      track(paw, [[at, { o: 0, r: turn, s: 0.800 }], [at + 60, { o: 1, s: 1 }], [fades, { o: 1 }], [5550, { o: 0 }]]);
      if (one % 3 === 0) b.say('snow', at);
    }
    b.voice('purr', 4200, 0.650, 0.350);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#b8cce4, #f4e8e8 80%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" opacity="0.400"/><circle cx="50" cy="50" r="30" fill="#fffaf0"/></svg>', mid + Math.min(w * 0.260, h * 0.500), h * 0.260, h * 0.260, p.floor - h * 0.560);
    const birch = (seed: number) => `<svg viewBox="0 0 40 300" preserveAspectRatio="none" aria-hidden="true"><path d="M8 300 C10 200 12 100 13 0 H27 C28 100 30 200 33 300 Z" fill="#fbf9f4" stroke="#6c6c78" stroke-width="1.800" vector-effect="non-scaling-stroke"/>${range(9, (one) => { const y = 16 + one * 32 + ((seed * 13 + one * 7) % 14); return (one + seed) % 3 ? `<path d="M${(one + seed) % 2 ? 11 : 20} ${y} h${8 + ((one * 5 + seed) % 6)} l-2 5 h-${5 + ((one * 3) % 4)} Z" fill="#3c3c48"/>` : `<ellipse cx="20" cy="${y}" rx="5" ry="7" fill="#3c3c48"/><ellipse cx="20" cy="${y}" rx="2.500" ry="4" fill="#8c8478"/>`; }).join('')}</svg>`;
    // Three rows of trees, and the running goes on between them.
    const rows = [[0.300, 0.045, 13, 0.550], [0.200, 0.075, 9, 0.800], [0.060, 0.125, 5, 1]] as const;
    const across = Math.max(w, h * 1.200);
    const drift = (foot: number, tone: string, z: number) => { const snow = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V20 C50 4 100 14 160 22 C230 32 290 6 400 18 V60 Z" fill="${tone}"/></svg>`, mid, w, h * (foot + 0.080)); snow.style.zIndex = `${z}`; };
    for (const [index, [foot, thick, count, dark]] of rows.entries()) {
      drift(foot, ['#dce6f4', '#ebf1fa', '#ffffff'][index]!, index * 2 + 1);
      for (const one of range(count, (each) => each)) {
        const x = mid + ((one + 0.500 + (((one * 7 + index * 3) % 5) - 2) * 0.090) / count - 0.500) * across * 1.050;
        // The middle of the front row is left open: it is needed at the end.
        if (index === 2 && Math.abs(x - mid) < h * 0.240) continue;
        const tree = p.prop(birch(one * 3 + index), x, h * thick, h * 1.150, p.floor - h * (foot - 0.010 * (one % 3)));
        tree.style.zIndex = `${index * 2 + 1}`;
        tree.style.opacity = '1';
        tree.style.filter = `brightness(${0.880 + index * 0.060}) contrast(${dark})`;
      }
    }
    const size = h * 0.300;
    const cat = (tall: number, z: number, foot: number) => { const one = p.prop(lynx, mid, tall * 1.857, tall, foot); one.style.zIndex = `${z}`; return one; };
    const hare = (tall: number, z: number, foot: number) => { const one = p.prop(HARE, mid, tall * 1.667, tall, foot); one.style.zIndex = `${z}`; return one; };
    /** Bounds across the page. A bound is a rise, and a fall. */
    const run = (what: HTMLElement, at: number, ms: number, way: 1 | -1, own: number, bounds: number) => {
      const reach = w / 2 + own * 1.200;
      track(what, [[at, { x: -way * reach, sx: way, y: 0, r: 0 }], ...range(bounds * 2, (one): Key => [at + ((one + 1) / (bounds * 2)) * ms, { x: way * reach * (((one + 1) / (bounds * 2)) * 2 - 1), y: one % 2 ? 0 : -own * 0.300, r: way * (one % 2 ? 9 : -9) }, one % 2 ? OUT : IN])]);
    };
    // The hare, and the lynx after it. Then the lynx, and the hare after it.
    const [far, near] = [p.floor - h * 0.270, p.floor - h * 0.160];
    run(hare(size * 0.360, 2, far), 700, 1900, 1, size * 0.360, 6);
    run(cat(size * 0.620, 2, far), 1250, 1900, 1, size * 0.620, 5);
    run(cat(size * 0.820, 4, near), 3000, 1700, -1, size * 0.820, 4);
    run(hare(size * 0.480, 4, near), 3500, 1700, -1, size * 0.480, 6);
    run(hare(size * 0.360, 2, far), 5000, 1300, 1, size * 0.360, 5);
    run(cat(size * 0.620, 2, far), 5200, 1300, 1, size * 0.620, 4);
    // Each thinks the other is behind the next tree, and is right.
    const foot = p.floor - h * 0.050;
    const tallCat = Math.min(size, w * 0.260);
    const tallHare = tallCat * 0.560;
    const bump = 7900;
    const lastCat = cat(tallCat, 6, foot);
    const lastHare = hare(tallHare, 6, foot);
    const catStops = -tallCat * 0.880;
    const hareStops = tallHare * 0.840;
    const outCat = -(w / 2 + tallCat * 1.200);
    const outHare = w / 2 + tallHare * 1.200;
    track(lastCat, [[6600, { x: outCat, y: 0 }, SOFT], ...range(4, (one): Key => [6600 + (one + 1) * 300, { x: outCat + (catStops - tallCat * 0.100 - outCat) * ((one + 1) / 4), y: one % 2 ? 0 : -tallCat * 0.040 }, SOFT]), [bump, { x: catStops }, OUT], [bump + 140, { x: catStops - tallCat * 0.300, y: -tallCat * 0.420, r: -10 }, IN], [bump + 330, { x: catStops - tallCat * 0.420, y: 0, r: 0 }, SOFT], [bump + 900, {}, SOFT], [bump + 1500, { x: catStops, r: 3 }, SOFT], [9900, { r: 0 }]]);
    track(lastHare, [[6500, { x: outHare, sx: -1, y: 0 }, SOFT], ...range(6, (one): Key => [6500 + (one + 1) * 215, { x: outHare + (hareStops + tallHare * 0.100 - outHare) * ((one + 1) / 6), y: one % 2 ? 0 : -tallHare * 0.160 }, SOFT]), [bump, { x: hareStops }, OUT], [bump + 140, { x: hareStops + tallHare * 0.500, y: -tallHare * 0.900, r: 14 }, IN], [bump + 330, { x: hareStops + tallHare * 0.700, y: 0, r: 0 }, SOFT], [bump + 900, {}, SOFT], [bump + 1500, { x: hareStops, r: -3 }, SOFT], [9900, { r: 0 }]]);
    const mark = p.prop(svg('0 0 60 44', '<path d="M8 4 L14 28 M30 0 V26 M52 4 L46 28" stroke="#d84c3c" stroke-width="6" stroke-linecap="round"/>'), mid, h * 0.140, h * 0.100, foot - tallCat * 1.050);
    mark.style.zIndex = '7';
    track(mark, [[bump, { s: 0, o: 1 }, OUT], [bump + 160, { s: 1.100 }], [bump + 700, { o: 1 }], [bump + 850, { o: 0 }]]);
    for (const one of range(phone ? 18 : 36, (each) => each)) {
      const flake = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.500" fill="#fff"/></svg>', ((one * 0.618) % 1) * w, h * 0.014, h * 0.014, p.floor - h);
      flake.style.zIndex = '7';
      const at = (one * 397) % 5200;
      track(flake, [[at, { y: -h * 0.050 }], ...range(4, (each): Key => [at + (each + 1) * 1150, { y: ((each + 1) / 4) * h * 1.050, x: each % 2 ? h * 0.030 : -h * 0.030 }, SOFT])]);
    }
    p.say('snow', ...range(5, (one) => 800 + one * 320), ...range(4, (one) => 3100 + one * 380), 5100, 5500, 6700, 7100);
    p.say('tok', bump);
    p.voice('trill1', bump + 200, 0.700);
    p.say('squeak', bump + 120);
    p.voice('purr', bump + 1300, 0.700, 0.600);
  }],
  show: { shapes: ['dot', 'paw', 'star'], colors: ['#ffffff', '#b8cce4', '#c8a888', '#3c3c48'] },
};
export default day;
