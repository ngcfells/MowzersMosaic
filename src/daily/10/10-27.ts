/** Black Cat Day in Britain: a path is crossed, and what was missing is suddenly there, a coin, a key, and all the tiles are lost; a lost kitten in a fog of London follows two green lamps, and they are eyes, and home. */
import { IN, OUT, SOFT, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const L = '#28303c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const FOUND = [
  `<circle cx="30" cy="30" r="23" fill="#fcc83c" ${S}/><circle cx="30" cy="30" r="15" fill="none" stroke="#b47c1c" stroke-width="3"/><path d="M30 21 V39 M25 25 H35" stroke="#b47c1c" stroke-width="4" stroke-linecap="round"/>`,
  `<circle cx="18" cy="30" r="12" fill="none" stroke="${L}" stroke-width="11"/><path d="M30 30 H54 M44 30 V42 M53 30 V39" stroke="${L}" stroke-width="11" stroke-linecap="round"/><circle cx="18" cy="30" r="12" fill="none" stroke="#d4a43c" stroke-width="5"/><path d="M30 30 H54 M44 30 V42 M53 30 V39" stroke="#d4a43c" stroke-width="5" stroke-linecap="round"/>`,
  `<circle cx="30" cy="30" r="21" fill="#4c9cc8" ${S}/><circle cx="30" cy="30" r="14" fill="none" stroke="${L}" stroke-width="2"/><g fill="${L}"><circle cx="25" cy="25" r="2.800"/><circle cx="35" cy="25" r="2.800"/><circle cx="25" cy="35" r="2.800"/><circle cx="35" cy="35" r="2.800"/></g>`,
  `<path d="M22 4 H42 V30 L54 38 C60 48 50 54 42 52 L20 46 C18 32 22 18 22 4 Z" fill="#e8645c" ${S}/><path d="M22 6 H42 V14 H21 Z" fill="#fff" ${S}/><path d="M20 40 L30 43 L28 49 L20 46 Z M50 36 C44 40 44 48 46 52 C56 54 58 44 54 38 Z" fill="#fff" ${S}/>`,
  `<path d="M14 26 a8 8 0 1 0 16 0 M34 26 a8 8 0 1 0 16 0" fill="none" ${S}/><circle cx="17" cy="30" r="12" fill="#d4ecf4" ${S}/><circle cx="43" cy="30" r="12" fill="#d4ecf4" ${S}/><path d="M29 28 q1 -4 2 0 M5 28 L2 20 M55 28 L58 20" fill="none" ${S}/>`,
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const [enters, crosses, leaves, ends] = [80, 900, 3100, 4300];
    // Left to right: that is the lucky way. In the next country it is the other one.
    const size = Math.min(width * 0.560, 190);
    const pathY = b.mid.y + size * 0.200;
    const cat = b.prop(sideSvg(2), left, pathY - size * 0.230, size, size * 0.600);
    cat.style.zIndex = '6';
    const [from, to] = [-(left + size), b.view.width - left + size];
    const at = (x: number) => crosses + ((x - left) / width) * (leaves - crosses);
    const walk = (time: number, x0: number, till: number, x1: number, count: number): Key[] => range(count, (one): Key => { const part = (one + 1) / count; return [time + (till - time) * part, { x: x0 + (x1 - x0) * part, y: one % 2 ? 0 : -size * 0.025, r: one % 2 ? 1.500 : -1.500 }]; });
    track(cat, [[enters, { x: from }], ...walk(enters, from, crosses, 0, 4), ...walk(crosses, 0, leaves, width, 14), ...walk(leaves, width, leaves + 700, to, 4)]);
    for (const one of range(9, (index) => index)) { const x = left + ((one + 0.500) / 9) * width; const print = b.prop(svg('0 0 30 30', `<path d="M8 20 C8 13 22 13 22 20 C22 27 8 27 8 20 Z" fill="${L}"/><g fill="${L}"><circle cx="6" cy="12" r="3"/><circle cx="12" cy="7" r="3"/><circle cx="19" cy="7" r="3"/><circle cx="25" cy="12" r="3"/></g>`), x, pathY + (one % 2 ? 9 : -5), 18); print.style.zIndex = '2'; track(print, [[at(x) - 150, { o: 0, r: 90 }], [at(x) - 50, { o: 0.550 }], [ends, { o: 0.550 }], [ends + 700, { o: 0 }]]); }
    const pick = (row: number, col: number) => (row * 7 + col * 5) % 11 === 0;
    let found = 0;
    for (const tile of b.tiles) {
      const own = b.random();
      const far = Math.abs(tile.y - pathY) / height;
      const time = at(tile.x) + 60 + far * 700 + own * 140;
      const up = tile.y < pathY ? -1 : 1;
      track(tile.el, [[time - 140, { r: 0, sx: 1 }], [time - 90, { r: 4 }], [time - 40, { r: -4 }], [time, { r: 0, sx: 1, s: 1 }, IN], [time + 130, { sx: 0, s: 1.100 }], [time + 131, { o: 0 }]]);
      tile.el.style.zIndex = '3';
      if (!pick(tile.row, tile.col) || found > 18) continue;
      const kind = found % FOUND.length;
      found += 1;
      const thing = b.prop(svg('0 0 60 60', FOUND[kind]!), tile.x, tile.y, Math.max(30, b.size * 1.150));
      thing.style.zIndex = '4';
      const go = ends + own * 500;
      track(thing, [[time + 129, { o: 0, sx: 0, y: 0 }], [time + 130, { o: 1 }, OUT], [time + 300, { sx: 1, y: -b.size * 0.500, s: 1.200 }, IN], [time + 450, { y: 0, s: 1 }], ...range(3, (one): Key => [Math.max(time + 451, leaves + 350) + one * 200, { r: one % 2 ? 10 : -10 }, SOFT]), [Math.max(time + 900, go), { r: 0, y: 0, x: 0 }, OUT], [Math.max(time + 1010, go + 160), { y: -b.size * 0.400 }, IN], [Math.max(time + 1300, go + 700), { y: b.view.height * 0.850, x: up * 20, r: up * 200 }]]);
    }
    b.say('scuttle', enters + 300, crosses + 400, crosses + 1200, crosses + 2000);
    b.say('coin', crosses + 500, crosses + 1500, crosses + 2300);
    b.say('jingle', crosses + 900, crosses + 1900);
    b.say('swish', ends + 100, ends + 400);
    b.voice('meow1', 350, 0.900, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c6c78, #a4aca4 75%)');
    const [calls, bus, blinks, leads, clears, meets] = [500, 1300, 2700, 3300, 6400, 7500];
    const ground = p.floor - h * 0.070;
    const tower = p.prop(svg('0 0 80 240', '<path d="M12 238 V84 H8 V72 H14 V44 L22 38 L40 4 L58 38 L66 44 V72 H72 V84 H68 V238 Z" fill="#4c5864"/><circle cx="40" cy="60" r="14" fill="#fcecb4"/><path d="M40 60 V50 M40 60 L48 64" stroke="#4c5864" stroke-width="3" stroke-linecap="round"/><path d="M24 96 V230 M40 96 V230 M56 96 V230" stroke="#5c6c78" stroke-width="3"/>'), phone ? w * 0.170 : mid - h * 0.700, h * 0.260, h * 0.780, ground);
    tower.style.zIndex = '1';
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V46 H30 V34 H40 V46 H80 L100 28 L120 46 V60 H150 V38 H160 V30 H170 V38 H210 V56 L232 36 L254 56 V44 H290 V32 H300 V44 H340 V58 H362 V40 H400 V100 Z" fill="#647480"/></svg>', mid, w * 1.020, h * 0.460, ground).style.zIndex = '1';
    p.prop('', mid, w * 1.020, h * 0.090).style.cssText += `;background:repeating-linear-gradient(90deg, #7c8488 0 38px, #6c7478 38px 41px);border-top:3px solid ${L};box-sizing:border-box;z-index:2`;
    const lamp = (x: number, z: string) => { const post = p.prop(svg('0 0 60 240', `<path d="M27 238 V66 H33 V238 Z M18 238 H42 V228 H18 Z M24 120 H36" fill="${L}" ${S}/><path d="M16 26 H44 L39 64 H21 Z" fill="#fce48c" ${S}/><path d="M12 26 L30 6 L48 26 Z" fill="${L}" ${S}/>`), x, h * 0.170, h * 0.680, ground + h * 0.015); post.style.zIndex = z; const shine = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff0a8c0 0 12%, #fff0a800 68%)"></div>', x, h * 0.500, h * 0.500, ground - h * 0.300); shine.style.zIndex = z; };
    lamp(phone ? w * 0.440 : mid - h * 0.260, '3');
    if (!phone) lamp(mid - h * 1.040, '3');
    const homeX = phone ? w * 0.760 : mid + h * 0.560;
    // A door with a light over it. It has been left open a bit, and has been all evening.
    const dh = h * 0.560;
    const door = p.prop(svg('0 0 120 160', `<path d="M4 158 V22 C30 0 90 0 116 22 V158 Z" fill="#8c5444" ${S}/><path d="M4 50 H22 M4 80 H22 M4 110 H22 M98 50 H116 M98 80 H116 M98 110 H116 M10 65 V80 M110 65 V80 M10 95 V110 M110 95 V110" stroke="#6c3c30" stroke-width="2.600"/><path d="M24 158 V44 C40 26 80 26 96 44 V158 Z" fill="#fce094" ${S}/><path d="M24 158 V44 C30 38 36 34 44 32 V158 Z" fill="#2c6c5c" ${S}/><circle cx="38" cy="100" r="3" fill="#fcc83c" ${S}/><path d="M12 158 H108 V148 H12 Z" fill="#c4c4bc" ${S}/>`), homeX, dh * 0.750, dh, ground + h * 0.020);
    door.style.zIndex = '3';
    const warm = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #ffe08cd0 0 20%, #ffe08c00 70%)"></div>', homeX, h * 0.900, h * 0.900, ground + h * 0.180);
    warm.style.zIndex = '3';
    track(warm, [[clears, { o: 0 }], [clears + 900, { o: 0.900 }]]);
    const tall = h * 0.420;
    const catX = homeX + (phone ? w * 0.040 : h * 0.050);
    const foot = ground + h * 0.040;
    const mother = p.prop(catSitSvg(2, 'calm'), catX, tall * 0.780, tall, foot);
    const purrs = p.prop(catSitSvg(2, 'happy'), catX, tall * 0.780, tall, foot);
    for (const el of [mother, purrs]) el.style.zIndex = '5';
    track(mother, [[clears - 100, { o: 0 }], [clears + 800, { o: 1 }], [meets + 200, { o: 1 }], [meets + 201, { o: 0 }]]);
    track(purrs, [[meets + 200, { o: 0 }], [meets + 201, { o: 1 }, SOFT], [meets + 500, { r: -5 }, SOFT], [meets + 1300, { r: -3 }, SOFT], [meets + 2100, { r: -5 }]]);
    // In a fog the whole of a street is one color. Two things in it are not.
    for (const [layer, [z, tint, y, size]] of ([['2', '#a4b0b4', 0.260, 0.620], ['4', '#b4bcbc', 0.050, 0.560], ['5', '#c4c8c4', -0.080, 0.420]] as const).entries()) {
      const fog = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V46 ${range(8, (one) => `C${one * 50 + 8} ${one % 2 ? 14 : 24} ${one * 50 + 42} ${one % 2 ? 14 : 24} ${one * 50 + 50} 46`).join(' ')} V100 Z" fill="${tint}"/></svg>`, mid, w * 1.500, h * size, ground - h * y + h * 0.080);
      fog.style.zIndex = z;
      track(fog, [[0, { x: (layer % 2 ? 1 : -1) * w * 0.120, o: 0.880 }], [clears, { x: (layer % 2 ? -1 : 1) * w * 0.100, o: 0.880 }, IN], [clears + 1300, { x: (layer % 2 ? -1 : 1) * w * 0.300, o: 0, y: h * 0.050 }]]);
    }
    const haze = p.sky('linear-gradient(#8c989cb0, #b4bcbcc0)');
    haze.style.zIndex = '4';
    track(haze, [[0, { o: 0.750 }], [clears, { o: 0.750 }], [clears + 1200, { o: 0 }]]);
    const red = p.prop(svg('0 0 200 120', `<path d="M8 104 V16 C8 8 14 4 22 4 H184 C192 4 194 10 194 18 V104 Z" fill="#c83c3c" ${S}/><path d="M18 14 H184 V40 H18 Z M18 58 H160 V84 H18 Z M168 58 H188 V84 H168 Z" fill="#fcecb4" ${S}/><path d="M46 14 V40 M74 14 V40 M102 14 V40 M130 14 V40 M158 14 V40 M46 58 V84 M74 58 V84 M102 58 V84 M130 58 V84" ${S}/><circle cx="48" cy="104" r="14" fill="${L}"/><circle cx="154" cy="104" r="14" fill="${L}"/><circle cx="48" cy="104" r="5" fill="#a4acb4"/><circle cx="154" cy="104" r="5" fill="#a4acb4"/><circle cx="190" cy="94" r="5" fill="#fff4b4" ${S}/>`), 0, h * 0.600, h * 0.360, ground + h * 0.030);
    red.style.zIndex = '3';
    track(red, [[bus, { x: -h * 0.400 }], [bus + 1500, { x: w + h * 0.500 }]]);
    const small = h * 0.170;
    const kx = phone ? w * 0.140 : mid - h * 0.560;
    const nearX = catX - tall * (phone ? 0.400 : 0.460);
    const kitten = (mood: 'scared' | 'calm' | 'happy') => { const el = p.prop(catSitSvg(1, mood, mood === 'scared' ? 'flat' : 'up'), kx, small * 0.780, small, foot + h * 0.012); el.style.zIndex = '6'; return el; };
    const [lost, follows, home] = [kitten('scared'), kitten('calm'), kitten('happy')];
    track(lost, [[0, { o: 1 }], [calls, { y: 0 }, OUT], [calls + 120, { sy: 1.080 }, SOFT], [calls + 300, { sy: 1 }], ...range(8, (one): Key => [bus + 300 + one * 90, { x: one % 2 ? 2 : -2 }]), [blinks + 200, { o: 1, x: 0 }], [blinks + 201, { o: 0 }]]);
    const hops = 9;
    track(follows, [[blinks + 200, { o: 0, x: 0 }], [blinks + 201, { o: 1 }], [leads + 300, { x: 0, y: 0 }], ...range(hops, (one): Key[] => { const start = leads + 300 + (one * (meets - leads - 300)) / hops; const long = (meets - leads - 300) / hops; return [[start + long * 0.400, { x: ((one + 0.500) / hops) * (nearX - kx), y: -h * 0.045, r: -5 }, IN], [start + long * 0.850, { x: ((one + 1) / hops) * (nearX - kx), y: 0, r: 0 }]]; }).flat(), [meets, { o: 1 }], [meets + 1, { o: 0 }]]);
    track(home, [[meets, { o: 0, x: nearX - kx }], [meets + 1, { o: 1 }, SOFT], [meets + 350, { r: 9, x: nearX - kx + tall * 0.060 }, SOFT], [meets + 1200, { r: 6 }, SOFT], [meets + 2100, { r: 9 }]]);
    // The lamps go on ahead, wait, and go on again; the last place they stop is a face.
    const unit = tall / 64;
    const eye = unit * 5.600;
    const faceX = catX;
    const faceFoot = foot - (64 - 20) * unit - eye * 0.200;
    for (const side of [-1, 1]) {
      const green = p.prop(`<div style="position:absolute;inset:-160%;border-radius:50%;background:radial-gradient(circle, #a4f46cb0 0 14%, #a4f46c00 66%)"></div><svg viewBox="0 0 20 20" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><ellipse cx="10" cy="10" rx="8.500" ry="9.200" fill="#b4f47c" stroke="#4c8c2c" stroke-width="1.500"/></svg>`, faceX + side * unit * 5, eye, eye, faceFoot);
      green.style.zIndex = '8';
      green.style.transformOrigin = '50% 50%';
      const back = (part: number) => (kx + small * 1.250 - faceX) * (1 - part);
      const blink = (at: number): Key[] => [[at, { sy: 1 }], [at + 70, { sy: 0.080 }], [at + 160, { sy: 1 }]];
      track(green, [[blinks - 1, { o: 0, x: back(0) }], [blinks, { o: 0, sy: 1 }], [blinks + 180, { o: 1 }], ...blink(blinks + 350), [leads, { x: back(0) }, SOFT], [leads + 800, { x: back(0.400), y: -h * 0.020 }], ...blink(leads + 950), [leads + 1300, { x: back(0.400) }, SOFT], [leads + 2050, { x: back(0.800), y: h * 0.010 }], ...blink(leads + 2150), [leads + 2400, { x: back(0.800) }, SOFT], [clears - 50, { x: 0, y: 0 }], [clears + 600, { o: 1 }], [clears + 900, { o: 0 }]]);
    }
    p.say('horn', bus + 200);
    p.say('rumble', bus + 400);
    p.say('beam', blinks);
    p.say('hop', ...range(hops, (one) => leads + 350 + (one * (meets - leads - 300)) / hops));
    p.say('gust', clears);
    p.voice('kitten1', calls, 1, 0.500);
    p.voice('trill1', meets - 700, 0.900, 0.500);
    p.voice('kitten2', meets + 100, 1, 0.450);
    p.voice('purr', meets + 400, 0.900, 0.600);
  }],
  show: { shapes: ['paw', 'heart', 'coin', 'star'], colors: ['#b4f47c', '#fcc83c', '#28303c', '#c83c3c'] },
};
export default day;
