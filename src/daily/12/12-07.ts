/** Cotton Candy Day: a paper stick goes round and the tiles are spun to threads and wound into a cloud; a pink cloud is picked out of the sky for a kitten, and it rains sugar where it was. */
import { IN, OUT, SOFT, cover, held, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#5c3454';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const FLUFF = `<path d="M22 84 C-2 82 0 50 20 50 C12 24 42 12 54 26 C66 4 100 10 100 32 C124 28 132 58 112 66 C116 86 90 94 78 84 C64 98 36 98 22 84 Z" fill="#fcb4d4" ${S}/><path d="M28 60 C34 48 50 50 50 60 C50 68 38 68 40 60 M64 40 C72 30 88 36 84 46 C80 54 70 50 74 44 M72 74 C80 64 98 66 96 76" fill="none" stroke="#f484b4" stroke-width="4" stroke-linecap="round"/>`;
const HUES = ['#fc9cc8', '#fcb4d4', '#b4dcfc', '#fccce4'];

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height } = b.box;
    const [colors, spins, lifts] = [80, 700, 4350];
    const turns = 4;
    const long = 3500;
    // Round it goes, near the rim at first and then closer in, and the sugar has nowhere else to be.
    const where = (time: number) => { const part = Math.min(1, Math.max(0, (time - spins) / long)); const far = 0.880 * (1 - part) ** 0.800; const angle = -Math.PI / 2 + part * turns * Math.PI * 2; return { x: Math.cos(angle) * far * width * 0.500, y: Math.sin(angle) * far * height * 0.500 }; };
    const cs = Math.min(width * 0.800, height * 0.700);
    const steps = 40;
    const course: Key[] = range(steps + 1, (one): Key => { const time = spins + (long * one) / steps; return [time, { ...where(time), s: 0.080 + 0.920 * (one / steps) ** 1.300, r: Math.sin(one * 0.900) * 10 }, 'linear']; });
    const stick = b.prop(svg('0 0 30 130', `<path d="M3 4 L14 126 L27 4 Z" fill="#fff" ${S}/><path d="M7 16 L23 30 M9 44 L20 54 M11 72 L17 80" stroke="#fc7ca8" stroke-width="3" stroke-linecap="round"/>`), b.mid.x, b.mid.y + cs * 0.480, cs * 0.200, cs * 0.870);
    stick.style.zIndex = '7';
    stick.style.transformOrigin = '50% 5%';
    const up: Key[] = [[lifts, { x: 0, y: 0, r: 0 }, SOFT], [lifts + 200, { y: cs * 0.080, r: -6 }, IN], [lifts + 800, { y: -b.view.height * 1.100, r: 8 }]];
    held(b, stick, 4, [0.5, 0.8], 0, [[spins - 400, { o: 1, x: 0, y: -b.view.height }, OUT], ...course.map(([time, pose, ease]): Key => [time, { x: pose.x!, y: pose.y!, r: pose.r! }, ease as never]), ...up]);
    const cloud = b.prop(svg('0 0 126 100', FLUFF), b.mid.x, b.mid.y, cs, cs * 0.794);
    cloud.style.zIndex = '8';
    track(cloud, [[spins - 1, { o: 0 }], ...course.map(([time, pose, ease], one): Key => [time, one ? pose : { ...pose, o: 1 }, ease as never]), ...up]);
    for (const tile of b.tiles) {
      const own = b.random();
      const paint = cover(tile, `inset:-0.500px;border-radius:30%;background:${HUES[(tile.row * 3 + tile.col) % 4]!}`);
      const at = colors + own * 400;
      track(paint, [[at, { o: 0 }], [at + 200, { o: 1 }]]);
      const far = Math.min(1, Math.max(Math.abs(tile.dx) / (width / 2), Math.abs(tile.dy) / (height / 2)));
      const angle = ((Math.atan2(tile.dy / height, tile.dx / width) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2);
      const round = Math.min(turns - 1, Math.floor((1 - far) * turns));
      const caught = spins + (long * (round + angle)) / turns * 0.920;
      const keys: Key[] = [[caught, { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1 }, IN]];
      for (const one of range(5, (index) => index + 1)) { const time = caught + one * 75; const goal = where(time); const part = one / 5; const lean = (1 - part) * 0.500; const [gx, gy] = [goal.x - tile.dx, goal.y - tile.dy]; keys.push([time, { x: gx * part - gy * lean * part, y: gy * part + gx * lean * part, r: (Math.atan2(gy, gx) * 180) / Math.PI, sx: 1 + part * 1.600, sy: Math.max(0.060, 1 - part * 1.400) }, 'linear']); }
      keys.push([caught + 376, { o: 0 }]);
      track(tile.el, keys);
      tile.el.style.zIndex = '4';
    }
    b.say('pop', colors + 150, colors + 350);
    b.say('spin', spins, spins + 900, spins + 1800, spins + 2700);
    b.say('whoosh', lifts + 300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8c9ce4, #fcb4c4 55%, #fce4b4 82%)');
    const [asks, pokes, winds, brings, gives, eats] = [700, 1900, 2300, 3700, 4900, 5900];
    const hill = p.prop(hills('#a4d48c', '#8cc47c'), mid, w * 1.020, h * 0.300);
    hill.style.zIndex = '1';
    for (const [x, y, size, o] of [[0.140, 0.300, 0.150, 0.900], [0.880, 0.420, 0.120, 0.800]] as const) { const other = p.prop(`<svg viewBox="0 0 126 100" aria-hidden="true"><path d="M22 84 C-2 82 0 50 20 50 C12 24 42 12 54 26 C66 4 100 10 100 32 C124 28 132 58 112 66 C116 86 90 94 78 84 C64 98 36 98 22 84 Z" fill="#fff" opacity="${o}"/></svg>`, w * x, h * size * 1.260, h * size, p.floor * y + h * size * 0.500); other.style.zIndex = '1'; track(other, [[0, { x: 0 }, 'linear'], [10000, { x: h * 0.080 }]]); }
    const ground = p.floor - h * 0.050;
    const big = h * (phone ? 0.380 : 0.440);
    const small = big * 0.660;
    const px = phone ? w * 0.260 : mid - h * 0.260;
    const kx = phone ? w * 0.700 : mid + h * 0.280;
    const pc = catCoat(3);
    const parent = (mood: 'calm' | 'happy', paw?: [number, number]) => { const el = p.prop(catSitSvg(3, mood, 'up', paw ? { front: 'left' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${paw ? catHold(pc, '', [[1, paw]] as never) : ''}</svg>`), px, big * 0.780, big, ground); el.style.zIndex = '4'; return el; };
    const [idle, high, gave] = [parent('calm'), parent('happy', [46, 20]), parent('happy')];
    track(idle, [[asks + 400, { r: 0 }, SOFT], [asks + 800, { r: 6 }], [asks + 1000, { o: 1 }], [asks + 1001, { o: 0 }]]);
    track(high, [[asks + 1000, { o: 0 }], [asks + 1001, { o: 1 }], [pokes, { r: -4 }, SOFT], ...range(6, (one): Key => [winds + 100 + one * 220, { r: one % 2 ? 2 : -4 }, SOFT]), [gives - 100, { r: 5 }], [gives + 200, { o: 1 }], [gives + 201, { o: 0 }]]);
    track(gave, [[gives + 200, { o: 0 }], [gives + 201, { o: 1 }], ...range(5, (one): Key => [eats + one * 500, { r: one % 2 ? 3 : -3 }, SOFT])]);
    // The stick turns about the paw that has it; the cloud is wherever the end of the stick is.
    const paw = { x: px + (21 / 50) * big * 0.780, y: ground - big * (44 / 64) };
    const spot = { x: phone ? w * 0.600 : mid + h * 0.060, y: p.floor - h * 0.830 };
    const reachLong = Math.hypot(spot.x - paw.x, spot.y - paw.y);
    const lean = (Math.atan2(spot.x - paw.x, paw.y - spot.y) * 180) / Math.PI;
    const down = (Math.atan2(kx - paw.x, small * 0.620) * 180) / Math.PI;
    const wood = p.prop(`<div style="position:absolute;inset:0;background:#fff;border:2.500px solid ${L};border-radius:9px;box-sizing:border-box"></div>`, paw.x, h * 0.018, reachLong, paw.y);
    wood.style.zIndex = '3';
    const near = Math.hypot(kx - paw.x, small * 0.700) / reachLong;
    const swing = (part: number) => { const angle = ((lean + (down - lean) * part) * Math.PI) / 180; const long = reachLong * (1 + (near - 1) * part); return { x: paw.x + Math.sin(angle) * long, y: paw.y - Math.cos(angle) * long, r: (angle * 180) / Math.PI, s: long / reachLong }; };
    track(wood, [[asks + 1000, { o: 0, sy: 0.200, r: lean - 30 }], [asks + 1001, { o: 1 }, OUT], [pokes, { sy: 1, r: lean }], ...range(6, (one): Key => [winds + 100 + one * 220, { r: lean + (one % 2 ? 2 : -2) }, SOFT]), [brings, { r: lean, sy: 1 }, 'linear'], ...range(8, (one): Key => { const at = swing((one + 1) / 8); return [brings + ((gives - brings) * (one + 1)) / 8, { r: at.r, sy: at.s }, 'linear']; }), [gives + 200, { o: 1 }], [gives + 260, { o: 0 }]]);
    const cs = h * (phone ? 0.260 : 0.320);
    const pink = p.prop(svg('0 0 126 100', FLUFF), spot.x, cs * 1.260, cs, spot.y + cs * 0.500);
    pink.style.zIndex = '6';
    pink.style.transformOrigin = '50% 50%';
    const goal = { x: kx + small * 0.430 - spot.x, y: ground - small * 0.950 - spot.y };
    track(pink, [[0, { x: -h * 0.040, y: 0, r: 0 }, SOFT], [pokes, { x: 0 }], ...range(6, (one): Key => [winds + 100 + one * 220, { r: (one + 1) * 60, s: one % 2 ? 0.940 : 1.040 }, 'linear']), [brings, { r: 360, s: 0.950, x: 0, y: 0 }, 'linear'], ...range(8, (one): Key => { const part = (one + 1) / 8; const at = swing(part); return [brings + ((gives - brings) * (one + 1)) / 8, { x: at.x - spot.x, y: at.y - spot.y }, 'linear']; }), [gives + 200, { x: goal.x, y: goal.y, s: 0.900 }, SOFT], ...range(4, (one): Key[] => [[eats + one * 800, { s: 0.900 - one * 0.090, r: 360 }, OUT], [eats + 130 + one * 800, { s: 0.810 - one * 0.090, r: 366 }]]).flat()]);
    const kc = catCoat(0);
    const PAPER = `<path d="M39 8 L42 42 L45 8 Z" fill="#fff" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>`;
    const kitten = (mood: 'calm' | 'happy', arms: [number, [number, number]][], thing = '') => { const el = p.prop(catSitSvg(0, mood, 'up', arms.length === 2 ? { front: 'none' } : arms.length ? { front: 'left' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${arms.length ? catHold(kc, thing, arms as never) : ''}</svg>`), kx, small * 0.780, small, ground); el.style.zIndex = '5'; return el; };
    const [points, waits, holds] = [kitten('calm', [[1, [46, 12]]]), kitten('happy', []), kitten('happy', [[1, [42, 32]]], PAPER)];
    track(points, [[0, { o: 1, y: 0 }], ...range(6, (one): Key => [asks + one * 160, { y: one % 2 ? 0 : -h * 0.030 }, one % 2 ? OUT : IN]), [pokes, { o: 1, y: 0 }], [pokes + 1, { o: 0 }]]);
    track(waits, [[pokes, { o: 0 }], [pokes + 1, { o: 1 }], ...range(9, (one): Key => [winds + one * 260, { r: one % 2 ? 4 : -4 }, SOFT]), [gives + 200, { r: 0, o: 1 }], [gives + 201, { o: 0 }]]);
    track(holds, [[gives + 200, { o: 0 }], [gives + 201, { o: 1 }], ...range(4, (one): Key[] => [[eats + one * 800, { r: 0 }, OUT], [eats + 130 + one * 800, { r: 6, sy: 0.970 }, SOFT], [eats + 420 + one * 800, { r: 0, sy: 1 }]]).flat()]);
    const drops = phone ? 30 : 46;
    for (const one of range(drops, (index) => index)) { const bit = p.prop(`<div style="position:absolute;inset:0;border-radius:2px;background:${['#fff', '#fc9cc8', '#fff', '#b4dcfc', '#fcec9c'][one % 5]!};border:1px solid ${L}"></div>`, spot.x + (((one * 0.755) % 1) - 0.500) * cs * 1.100, h * 0.022, h * 0.022, spot.y); bit.style.zIndex = '3'; const at = brings + 300 + ((one * 0.570) % 1) * 4300; track(bit, [[at, { o: 0, y: 0, r: 0 }], [at + 1, { o: 1 }, IN], [at + 900, { y: ground - spot.y - (one % 4) * h * 0.012, r: 220 }, OUT], [at + 980, { y: ground - spot.y - h * 0.030 }, IN], [at + 1060, { y: ground - spot.y - (one % 4) * h * 0.012 }]]); }
    p.voice('kitten1', asks, 1, 0.500);
    p.say('squeak', pokes);
    p.say('spin', winds + 200, winds + 800);
    p.say('whoosh', brings + 200);
    p.say('fiddle', brings + 700);
    p.voice('smack', eats + 100, 1.200, 0.500);
    p.voice('smack', eats + 900, 1.200, 0.500);
    p.voice('purr', eats + 1500, 1.300, 0.600);
  }],
  show: { shapes: ['heart', 'dot', 'star'], colors: ['#fcb4d4', '#b4dcfc', '#fff', '#fcec9c'] },
};
export default day;
