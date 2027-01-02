/** World Lion Day: a roar goes out in rings, and ring by ring the tiles are blown over the hill; the sun rises behind a cat on a rock, and its rays are the mane. */
import { MOWZER } from '../../ui/pets';
import { IN, OUT, SOFT, range, svg, track, wildFace, type DayScene, type Key, type WildCoat } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const LION: WildCoat = { fur: '#e8b054', line: '#4c2c10', mark: '#c88c3c', pale: '#fff0d4' };
const mane = (size: number, color: string, count: number) => range(count, (one) => `<path d="M${30 - size * 0.260} 28 Q30 ${28 - size * 2.500} ${30 + size * 0.260} 28 Z" fill="${color}" stroke="#4c2c10" stroke-width="1.400" stroke-linejoin="round" transform="rotate(${((one / count) * 360).toFixed(1)} 30 28)"/>`).join('');

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [comes, breath, roars] = [150, 1000, 1500];
    const x = b.mid.x;
    const y = b.mid.y - height * 0.020;
    const size = Math.min(width * 0.460, height * 0.360);
    const maw = '<path d="M20 38 C19 31 41 31 40 38 C41 50 36 52 30 52 C24 52 19 50 20 38 Z" fill="#7c1c24" stroke="#4c2c10" stroke-width="1.600"/><path d="M24 48 C25 43 35 43 36 48 C34 51 26 51 24 48 Z" fill="#ff8c9c"/><path d="M22 35 L24 41 L26 35 Z M38 35 L36 41 L34 35 Z" fill="#fffdf0" stroke="#4c2c10" stroke-width="0.900"/><path d="M25.500 30 H34.500 L30 35 Z" fill="#8c4c3c" stroke="#4c2c10" stroke-width="1.200" stroke-linejoin="round"/>';
    const body = `<path d="M44 104 C70 108 80 92 70 76" fill="none" stroke="${LION.line}" stroke-width="8" stroke-linecap="round"/><path d="M44 104 C70 108 80 92 70 76" fill="none" stroke="${LION.fur}" stroke-width="5" stroke-linecap="round"/><path d="M70 82 C60 74 64 62 72 58 C80 66 80 78 70 82 Z" fill="#a8582c" stroke="${LION.line}" stroke-width="2" stroke-linejoin="round"/><path d="M16 44 C6 62 0 84 2 102 C2 112 8 115 16 115 H44 C52 115 58 112 58 102 C60 84 54 62 44 44 Z" fill="${LION.fur}" stroke="${LION.line}" stroke-width="2"/><path d="M9 112 C1 100 8 86 18 90 M51 112 C59 100 52 86 42 90" fill="none" stroke="${LION.line}" stroke-width="1.800" stroke-linecap="round"/><path d="M19 72 V108 C19 117 30 117 30 108 V80 Z M41 72 V108 C41 117 30 117 30 108 V80 Z" fill="${LION.fur}" stroke="${LION.line}" stroke-width="2" stroke-linejoin="round"/><path d="M23 109 v5 M26.500 109 v5 M33.500 109 v5 M37 109 v5" stroke="${LION.line}" stroke-width="1.400" stroke-linecap="round"/>`;
    const face = (open: boolean) => svg('-14 -14 100 132', `${body}${mane(30, '#a8582c', 18)}${mane(24, '#c8743c', 16)}${wildFace(LION)}${open ? maw : ''}`);
    const shut = b.prop(face(false), x + size * 0.068, y + size * 0.273, size * 1.136, size * 1.5);
    const open = b.prop(face(true), x + size * 0.068, y + size * 0.273, size * 1.136, size * 1.5);
    for (const one of [shut, open]) { one.style.zIndex = '7'; one.style.transformOrigin = '44% 98%'; }
    const three = [0, 1050, 2100];
    track(shut, [[comes, { s: 0, r: -20 }, OUT], [comes + 400, { s: 1.080, r: 0 }, SOFT], [comes + 540, { s: 1 }], [breath, { s: 1 }, SOFT], [roars - 60, { s: 0.880 }], ...three.flatMap((at): Key[] => [[roars + at, { o: 1 }], [roars + at + 1, { o: 0 }], [roars + at + 780, { o: 0, s: 1 }], [roars + at + 781, { o: 1 }, SOFT], [roars + at + 1000, { s: 0.900 }]]), [4650, { s: 0.900 }, SOFT], [4900, { s: 1.050 }, IN], [5450, { s: 0.900, y: b.view.height * 0.800 }]]);
    track(open, [[roars, { o: 0 }], ...three.flatMap((at): Key[] => [[roars + at + 1, { o: 1, s: 0.950 }, OUT], [roars + at + 140, { s: 1.250 }], ...range(8, (one): Key => [roars + at + 200 + one * 65, { x: one % 2 ? 4 : -4 }]), [roars + at + 779, { x: 0, s: 1.050 }], [roars + at + 780, { o: 0 }], [roars + at + 1040, { o: 0 }]])]);
    const far = Math.max(...b.tiles.map((tile) => Math.hypot(tile.x - x, tile.y - y)));
    for (const tile of b.tiles) {
      const own = b.random();
      const [dx, dy] = [tile.x - x, tile.y - y];
      const away = Math.hypot(dx, dy) || 1;
      const ring = Math.min(2, Math.floor((away / far) * 3));
      // The first rings only make the rest hold on.
      const shakes = three.slice(0, ring).flatMap((at): Key[] => { const hit = roars + at + 80 + (away / far) * 350; return [[hit, { x: 0, y: 0 }, OUT], [hit + 90, { x: (dx / away) * b.size * 0.350, y: (dy / away) * b.size * 0.350, r: own * 12 - 6 }, SOFT], [hit + 420, { x: 0, y: 0, r: 0 }]]; });
      const at = roars + three[ring]! + 80 + (away / far) * 350;
      // Up, and over the hill: away from us, that is, and down behind.
      const side = dx / away;
      track(tile.el, [[roars - 10, { x: 0 }], ...shakes, [at, { x: 0, y: 0, s: 1, r: 0 }, OUT], [at + 420, { x: side * width * 0.300, y: -height * 0.200 - (tile.y - b.box.top) * 0.800, s: 0.700, r: side * 200 + own * 90 }, SOFT], [at + 900, { x: side * width * 0.500, y: b.box.top - tile.y - height * 0.050, s: 0.160, r: side * 460, o: 1 }], [at + 960, { o: 0 }]]);
    }
    for (const at of three) for (const one of range(3, (index) => index)) { const ring = b.prop(svg('0 0 100 100', '<circle cx="50" cy="50" r="47" fill="none" stroke="#e88c2c" stroke-width="2.600"/>'), x, y, size); ring.style.zIndex = '6'; const from = roars + at + 40 + one * 130; track(ring, [[from, { s: 0.600, o: 0 }], [from + 10, { o: 0.900 }, OUT], [from + 650, { s: 3.200, o: 0 }]]); }
    for (const at of three) { b.voice('meow5', roars + at, 0.380, 1); b.say('rumble', roars + at); }
    b.say('gust', roars + 200, roars + 1300, roars + 2300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#34305c, #8c4c5c 70%)');
    const dawn = p.sky('linear-gradient(#f4a44c, #ffdc8c 70%)');
    dawn.style.isolation = 'isolate';
    const [rises, crowned, bows] = [800, 5600, 7200];
    track(dawn, [[rises + 800, { o: 0 }, SOFT], [crowned, { o: 1 }]]);
    const x = mid;
    const tall = h * 0.360;
    const rockTop = p.floor - h * 0.230;
    // Its face is where the sun has to get to. It seems to know this.
    const faceY = rockTop - tall * (1 - 20 / 64);
    const round = tall * 0.620;
    const sun = p.prop(svg('0 0 200 200', `<g class="outer">${range(18, (one) => `<path d="M88 62 Q100 -4 112 62 Z" fill="#e8742c" stroke="#7c300c" stroke-width="2.600" stroke-linejoin="round" transform="rotate(${one * 20} 100 100)"/>`).join('')}</g><g class="inner">${range(18, (one) => `<path d="M88 64 Q100 18 112 64 Z" fill="#ffb43c" stroke="#7c300c" stroke-width="2.600" stroke-linejoin="round" transform="rotate(${one * 20 + 10} 100 100)"/>`).join('')}</g><circle cx="100" cy="100" r="46" fill="#ffdc5c" stroke="#7c300c" stroke-width="2.600"/>`), x, round * 2, round * 2, faceY + round);
    sun.style.zIndex = '2';
    sun.style.transformOrigin = '50% 50%';
    for (const [part, turn] of [['.outer', 1], ['.inner', -1]] as const) { const rays = sun.querySelector<SVGElement>(part)!; rays.style.transformOrigin = '100px 100px'; rays.animate([{ transform: 'scale(0.420)' }, { transform: 'scale(0.420)', offset: 0.560, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1.4)' }, { transform: `scale(1.080) rotate(${turn * 10}deg)`, offset: 0.660, easing: 'ease-in-out' }, { transform: `scale(1) rotate(${turn * 14}deg)`, offset: 0.740, easing: 'ease-in-out' }, { transform: `scale(1.050) rotate(${turn * 20}deg)`, offset: 0.870, easing: 'ease-in-out' }, { transform: `scale(1) rotate(${turn * 24}deg)` }], { duration: 10000 }); }
    track(sun, [[rises, { y: h * 0.640 }, SOFT], [crowned, { y: 0 }]]);
    const plain = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 C100 22 300 22 400 30 V100 H0 Z" fill="#a8743c"/><path d="M0 54 C120 40 260 48 400 50 V100 H0 Z" fill="#8c5c30"/></svg>`, mid, w, h * 0.260);
    plain.style.zIndex = '3';
    const L = '#3c2010';
    for (const [dx, size] of phone ? [[-0.360, 0.260], [0.370, 0.200]] as const : [[-0.780, 0.300], [-0.480, 0.200], [0.560, 0.240], [0.860, 0.320]] as const) { const tree = p.prop(svg('0 0 120 90', `<path d="M56 88 C58 64 50 52 34 36 M58 70 C62 54 76 48 88 34" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M4 34 C10 14 40 8 60 12 C84 4 114 14 116 32 C90 40 30 42 4 34 Z" fill="#5c6c34" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`), mid + h * dx, h * size, h * size * 0.750, p.floor - h * 0.190); tree.style.zIndex = '3'; }
    p.prop(svg('0 0 200 90', `<path d="M10 88 C6 66 30 58 40 40 C46 22 70 12 104 12 C140 10 158 22 164 44 C182 56 196 70 192 88 Z" fill="#b08c74" stroke="${L}" stroke-width="3.600" stroke-linejoin="round"/><path d="M52 44 C66 36 80 40 92 32 M120 52 C134 44 146 52 156 48 M40 70 C56 60 74 70 88 62" fill="none" stroke="#7c5c4c" stroke-width="4" stroke-linecap="round"/>`), x, h * 0.620, h * 0.279, p.floor - h * 0.010).style.zIndex = '4';
    const pose = (mood: 'calm' | 'happy', from: number, to: number, keys: readonly Key[]) => { const cat = p.prop(catSitSvg(MOWZER, mood), x, tall * 0.780, tall, rockTop); cat.style.zIndex = '5'; track(cat, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]); };
    // Small, and very upright. And then it is not small.
    pose('calm', 0, crowned + 300, [[400, { sy: 1 }, SOFT], [1700, { sy: 1.030 }, SOFT], [3000, { sy: 1 }, SOFT], [4300, { sy: 1.030 }, SOFT], [crowned, { sy: 1 }, OUT], [crowned + 200, { sy: 1.070 }]]);
    pose('happy', crowned + 300, 99999, [[crowned + 302, { sy: 1.070 }, SOFT], [crowned + 900, { sy: 1.030 }, SOFT], ...range(5, (one): Key => [crowned + 1700 + one * 600, { sy: one % 2 ? 1.030 : 1.055 }, SOFT])]);
    // The grass has seen it, and what is in the grass too.
    const blades = (seed: number) => range(26, (one) => { const at = 4 + one * 15.300; const high = 20 + ((one * 7 + seed * 3) % 5) * 6; const lean = ((one * 3 + seed) % 5) * 2 - 4; return `<path d="M${at - 4} 62 Q${at - 1} ${62 - high * 0.600} ${at + lean} ${62 - high} Q${at + 3} ${62 - high * 0.500} ${at + 4} 62 Z" fill="${one % 2 ? '#d8a84c' : '#c8943c'}" stroke="${L}" stroke-width="1"/>`; }).join('');
    for (const row of [0, 1]) { const grass = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">${blades(row)}</svg>`, mid, w * 1.060, h * (row ? 0.130 : 0.170)); grass.style.zIndex = row ? '8' : '6'; track(grass, [[0, { r: 0 }, SOFT], ...range(7, (one): Key => [900 + one * 900, { x: one % 2 ? h * 0.012 : -h * 0.012 }, SOFT]), [bows, { x: 0, sy: 1 }, SOFT], [bows + 500, { sy: 0.640 }, SOFT], [bows + 1500, { sy: 1 }]]); }
    const zebra = svg('0 0 60 70', `<path d="M16 70 C14 46 20 20 30 14 C42 18 48 44 46 70 Z" fill="#fff" stroke="${L}" stroke-width="2.600"/><path d="M20 12 L16 0 L27 8 M40 12 L45 0 L34 8" fill="#fff" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><path d="M18 40 L28 44 M18 52 L29 54 M45 40 L35 44 M46 52 L34 54 M30 16 V28" stroke="${L}" stroke-width="4" stroke-linecap="round"/><circle cx="23" cy="32" r="2.600" fill="${L}"/><circle cx="38" cy="32" r="2.600" fill="${L}"/><ellipse cx="31" cy="58" rx="11" ry="7" fill="#6c5c5c"/>`);
    const giraffe = svg('0 0 60 150', `<path d="M22 150 L26 50 H40 L46 150 Z" fill="#f0c460" stroke="${L}" stroke-width="2.600"/><path d="M30 66 l8 4 l-4 9 l-7 -4 Z M28 92 l10 -2 l3 11 l-11 2 Z M27 118 l9 2 l-2 11 l-9 -2 Z" fill="#b87430"/><path d="M24 16 V4 M42 16 V4" stroke="${L}" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="4" r="3.400" fill="${L}"/><circle cx="42" cy="4" r="3.400" fill="${L}"/><path d="M20 20 C22 10 44 10 46 20 L44 50 C42 60 24 60 22 50 Z" fill="#f0c460" stroke="${L}" stroke-width="2.600"/><path d="M20 22 L8 18 L18 30 M46 22 L58 18 L48 30" fill="#f0c460" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><circle cx="27" cy="29" r="2.800" fill="${L}"/><circle cx="39" cy="29" r="2.800" fill="${L}"/><path d="M28 50 h2 M36 50 h2" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`);
    for (const [index, [art, dx, wide, high]] of ([[zebra, phone ? -0.260 : -0.560, 0.150, 0.175], [giraffe, phone ? 0.250 : 0.460, 0.150, 0.375], [zebra, phone ? 0.080 : -0.330, 0.130, 0.152]] as const).entries()) { const one = p.prop(art, mid + h * dx, h * wide, h * high, p.floor + h * 0.010); one.style.zIndex = '7'; const at = crowned + 200 + index * 260; track(one, [[at, { y: h * high, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 350, { y: 0 }, SOFT], [bows + 150, { r: 0 }, SOFT], [bows + 600, { r: dx < 0 ? 14 : -14, y: h * 0.040 }, SOFT], [bows + 1500, { r: 0, y: 0 }]]); }
    p.say('hum', rises + 600, 3600);
    p.say('trumpet', crowned);
    p.voice('meow2', crowned + 500, 0.750, 0.700);
    p.say('gust', bows);
    p.voice('purr', 8700, 0.700);
  }],
  show: { shapes: ['star', 'leaf', 'paw'], colors: ['#ffb43c', '#e8742c', '#ffdc5c', '#a8582c'] },
};
export default day;
