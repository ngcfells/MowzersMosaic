/** Put a Pillow on Your Fridge Day: pillows are thrown over the board and the tiles burst out as feathers; a pillow on the fridge brings a sleeping cat, a second one, and then the family. */
import { IN, OUT, SOFT, cover, curledCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const PILLOW = (tint: string, dark: string) => svg('0 0 100 70', `<path d="M6 6 C30 14 70 14 94 6 C98 24 98 46 94 64 C70 57 30 57 6 64 C2 46 2 24 6 6 Z" fill="${tint}" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/><path d="M20 14 C16 28 16 42 20 56 M80 14 C84 28 84 42 80 56" fill="none" stroke="#fff" stroke-width="4" opacity="0.700"/><path d="M34 26 C44 32 54 32 64 26 M36 44 C46 40 56 40 64 45" fill="none" stroke="${dark}" stroke-width="2" stroke-linecap="round" opacity="0.450"/>`);
const TINTS = [['#8ab8e8', '#28406c'], ['#f0a0b4', '#7a2c44'], ['#a8d898', '#2c5c28'], ['#f4c878', '#7a5010']] as const;
const FEATHER = '<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block"><path d="M5 37 C1 20 12 4 36 3 C37 22 26 35 12 33 Z" fill="#fff" stroke="#8a9cb4" stroke-width="2" stroke-linejoin="round"/><path d="M4 38 C12 24 20 15 31 8 M14 26 L23 27 M18 20 L29 20" fill="none" stroke="#8a9cb4" stroke-width="1.600" stroke-linecap="round"/></svg>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const throws = 6;
    const big = Math.min(width * 0.52, height * 0.42);
    const hits = range(throws, (index) => ({ at: 900 + index * 430, x: left + width * [0.220, 0.760, 0.480, 0.180, 0.820, 0.500][index]!, y: top + height * [0.200, 0.320, 0.480, 0.660, 0.740, 0.880][index]! }));
    for (const [index, { at, x, y }] of hits.entries()) {
      const side = index % 2 ? 1 : -1;
      const [tint, dark] = TINTS[index % 4]!;
      const pillow = b.prop(PILLOW(tint, dark), x, y, big, big * 0.700);
      pillow.style.zIndex = '7';
      const from = side * (b.view.width / 2 + big);
      track(pillow, [[at - 420, { x: from, y: -height * 0.160, r: side * -160 }, IN], [at, { x: 0, y: 0, r: 0 }, OUT], [at + 90, { sx: 0.800, sy: 1.200 }, SOFT], [at + 220, { sx: 1.080, sy: 0.920 }, IN], [at + 900, { x: from * 0.200, y: b.view.height - y + big, r: side * 70, sx: 1, sy: 1 }]]);
      b.say('swish', at - 350);
      b.say('thud', at);
    }
    for (const tile of b.tiles) {
      const hit = hits.reduce((best, one) => (Math.hypot(tile.x - one.x, tile.y - one.y) < Math.hypot(tile.x - best.x, tile.y - best.y) ? one : best));
      const [dx, dy] = [tile.x - hit.x, tile.y - hit.y];
      const far = Math.hypot(dx, dy) || 1;
      const at = hit.at + Math.min(220, far * 0.600);
      const feather = cover(tile, 'inset:-14%;z-index:6', FEATHER);
      track(feather, [[at, { o: 0, s: 0.4 }], [at + 90, { o: 1, s: 1.200 }], [at + 200, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at, { o: 1 }], [at + 90, { o: 0 }]]);
      // A puff, and then all the time in the world to come down.
      const [px, py] = [(dx / far) * b.size * (1 + b.random() * 2), (dy / far) * b.size - b.size * (1 + b.random() * 2.500)];
      const floats = Math.min(5450 - at - 420, 1500 + b.random() * 700);
      const down = b.view.height - tile.y + b.size * 1.500;
      const turn = b.random() * 360;
      track(tile.el, [[at, { x: 0, y: 0, r: 0 }, OUT], [at + 420, { x: px, y: py, r: turn }, SOFT], ...range(4, (step): Key => [at + 420 + ((step + 1) / 4) * floats, { x: px + (step % 2 ? -1 : 1) * b.size * 0.900, y: py + (down - py) * ((step + 1) / 4), r: turn + (step % 2 ? -46 : 46) }, SOFT])]);
    }
    b.say('gust', 1500, 3300);
    b.voice('trill2', 2400, 1.200);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#f4ecc8, #ecdcb0)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const step = h * 0.075;
    p.prop('', mid, w, h * 0.240, p.floor - h * 0.130).style.background = `linear-gradient(#ffffff90 2px, transparent 2px) 0 0 / ${step}px ${step}px, linear-gradient(90deg, #ffffff90 2px, transparent 2px) 0 0 / ${step}px ${step}px, #a4d0c4`;
    p.prop('', mid, w, h * 0.140).style.background = `repeating-conic-gradient(#d8c4a0 0 25%, #f0e4c8 0 50%) 0 0 / ${h * 0.140}px ${h * 0.070}px`;
    // The rest of the kitchen, where nobody sleeps.
    const units = phone ? [] : [mid - h * 0.780, mid + h * 0.780];
    for (const x of units) p.prop(svg('0 0 100 80', '<path d="M2 12 H98 V80 H2 Z" fill="#fff8e8" stroke="#6a5c44" stroke-width="2.600"/><path d="M-2 4 H102 V14 H-2 Z" fill="#c89c6c" stroke="#6a4c2c" stroke-width="2.400"/><path d="M10 22 H46 V72 H10 Z M54 22 H90 V72 H54 Z" fill="none" stroke="#6a5c44" stroke-width="2"/><circle cx="41" cy="46" r="2.600" fill="#6a5c44"/><circle cx="59" cy="46" r="2.600" fill="#6a5c44"/>'), x, h * 0.480, h * 0.384, p.floor - h * 0.060);
    const foot = p.floor - h * 0.040;
    const tall = h * 0.52;
    const wide = Math.min(tall * 0.640, w * 0.62);
    const fridge = p.prop(svg('0 0 100 160', '<path d="M12 154 v6 M88 154 v6" stroke="#3c4c5c" stroke-width="8" stroke-linecap="round"/><path d="M8 4 H92 C96 4 98 6 98 10 V150 C98 154 96 156 92 156 H8 C4 156 2 154 2 150 V10 C2 6 4 4 8 4 Z" fill="#a8d8e4" stroke="#2c4c5c" stroke-width="3"/><path d="M2 56 H98" stroke="#2c4c5c" stroke-width="3"/><path d="M86 22 V44 M86 68 V104" stroke="#f4f8fa" stroke-width="6" stroke-linecap="round"/><path d="M86 22 V44 M86 68 V104" fill="none" stroke="#2c4c5c" stroke-width="1.200" stroke-linecap="round"/><path d="M12 12 V48 M12 64 V146" stroke="#d8f0f6" stroke-width="5" stroke-linecap="round"/><path d="M30 74 H56 V98 H30 Z" fill="#fffaec" stroke="#6a5c44" stroke-width="1.800" transform="rotate(-5 43 86)"/><path d="M36 88 C34 80 40 78 42 82 C45 78 51 81 49 89 C46 94 39 94 36 88 Z" fill="#f0a050"/><circle cx="43" cy="75" r="3" fill="#e0485c"/><circle cx="66" cy="26" r="4" fill="#ffd45c" stroke="#7a5414" stroke-width="1.500"/>'), mid, wide, tall, foot);
    fridge.style.transformOrigin = '50% 100%';
    const top = foot - tall * 0.975;
    const long = wide * 1.160;
    const pad = p.prop(PILLOW(...TINTS[1]), mid, long, long * 0.300, top + long * 0.020);
    pad.innerHTML = pad.innerHTML.replace('<svg ', '<svg preserveAspectRatio="none" ');
    // One, that takes a run; one that asks first; and then nobody asks any more.
    const paints = [0, 1, 4, 3, 5, 6];
    const rises = Math.min(long * 0.260, (h * 0.400) / 4.400);
    const curl = rises * 2.500;
    const places = [[-0.150, 0], [0.190, 0], [0.020, 1], [-0.230, 1], [0.270, 1], [0.030, 2]] as const;
    const lands = [1900, 3500, 4900, 5700, 6400, 7100];
    const press: Key[] = [[300, { y: -h * 0.700, r: 0 }, IN], [700, { y: 0 }, OUT], [800, { sy: 0.700, sx: 1.050 }, SOFT], [950, { sy: 1, sx: 1 }]];
    const buckle: Key[] = [[1000, { sy: 1, sx: 1 }]];
    for (const [index, at] of lands.entries()) {
      const flat = 0.900 - index * 0.050;
      press.push([at, {}, OUT], [at + 110, { sy: flat - 0.200, sx: 1.060 }, SOFT], [at + 280, { sy: flat, sx: 1 }]);
      buckle.push([at, {}, OUT], [at + 110, { sy: 0.970 - index * 0.004, sx: 1.020 }, SOFT], [at + 280, { sy: 1, sx: 1 }]);
    }
    track(pad, press);
    track(fridge, buckle);
    for (const [index, [spot, level]] of places.entries()) {
      const at = lands[index]!;
      const x = mid + spot * long;
      const own = index === 5 ? curl * 0.800 : curl;
      const rest = top - long * 0.180 - level * rises * 0.760;
      const side = index % 2 ? 1 : -1;
      const jumps = p.prop(catSitSvg(paints[index]!, index === 1 ? 'calm' : 'happy'), x, own * 0.640, own * 0.820, rest);
      const away = side * (w / 2 + own) - spot * long;
      const ground = foot - rest;
      const beside = side * (wide * 0.5 + own * 0.6) - spot * long;
      const waits = index === 1 ? 700 : index === 0 ? 260 : 60;
      track(jumps, [[at - waits - 900, { x: away, y: ground }], ...range(4, (one): Key => [at - waits - 900 + (one + 1) * 125, { x: away + (beside - away) * ((one + 1) / 4), y: ground - (one % 2 ? 0 : h * 0.020) }]), [at - 390, { r: 0, sy: 1 }, SOFT], [at - 330, { sy: 0.820 }, OUT], [at - 130, { x: beside * 0.450, y: -h * 0.080, sy: 1.080, r: -side * 14 }, IN], [at, { x: 0, y: 0, r: 0, sy: 1 }], [at + 240, { o: 1 }], [at + 241, { o: 0 }]]);
      const sleeps = p.prop(curledCat(paints[index]!), x, own, own / 2, rest);
      sleeps.style.transformOrigin = '50% 100%';
      const keys: Key[] = [[at + 240, { o: 0, sy: 0.800 }], [at + 241, { o: 1 }, SOFT], [at + 500, { sy: 1 }, SOFT]];
      for (let beat = 1; at + 500 + beat * 520 < 9850; beat += 1) keys.push([at + 500 + beat * 520, { sy: beat % 2 ? 1.060 : 1 }, SOFT]);
      track(sleeps, keys);
      p.say('hop', at - 330);
      p.say('thud', at);
    }
    for (const index of range(4, (one) => one)) {
      const at = 7600 + index * 480;
      const z = p.prop(svg('0 0 20 20', '<path d="M4 4 H16 L4 16 H16" fill="none" stroke="#fff" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 4 H16 L4 16 H16" fill="none" stroke="#5c78a8" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>'), mid + long * 0.420, h * 0.036, h * 0.036, top - rises * 1.900);
      track(z, [[at, { s: 0.3, o: 0 }], [at + 60, { o: 1 }, SOFT], [Math.min(9850, at + 1100), { x: h * 0.060, y: -h * 0.100, s: 1.200, o: 0.300 }]]);
    }
    p.voice('meow1', 2900, 1, 0.350);
    p.voice('kitten1', 6900, 1.100, 0.350);
    p.voice('purr', 2300, 0.900, 0.400);
    p.voice('purr', 5000, 0.800, 0.500);
    p.voice('purr', 7700, 0.700, 0.700);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#f0a0b4', '#8ab8e8', '#a8d898', '#f4c878'] },
};
export default day;
