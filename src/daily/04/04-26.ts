/** Pretzel Day: the rows go soft, loop over each other, and pull tight into one knot; a baker cat ties dough, ties its tail in, and gives the oven a curly tail. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

/** The knot, on a sheet of 100 x 80: from one end, round the big loops, through the twist, to the other end. */
const KNOT = 'M24 62 C40 56 60 40 66 24 C72 6 96 8 94 32 C92 56 70 74 50 74 C30 74 8 56 6 32 C4 8 28 6 34 24 C40 40 60 56 76 62';
const knotAt = (() => {
  const curves = [[24, 62, 40, 56, 60, 40, 66, 24], [66, 24, 72, 6, 96, 8, 94, 32], [94, 32, 92, 56, 70, 74, 50, 74], [50, 74, 30, 74, 8, 56, 6, 32], [6, 32, 4, 8, 28, 6, 34, 24], [34, 24, 40, 40, 60, 56, 76, 62]] as const;
  return (part: number): { x: number; y: number } => {
    const one = Math.min(curves.length - 1, Math.floor(part * curves.length));
    const t = Math.min(1, part * curves.length - one);
    const [x0, y0, x1, y1, x2, y2, x3, y3] = curves[one]!;
    const u = 1 - t;
    return { x: u ** 3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x3, y: u ** 3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y3 };
  };
})();
const SALT = [[14, 30], [20, 16], [30, 20], [10, 44], [22, 60], [38, 70], [52, 74], [66, 70], [80, 58], [90, 40], [88, 20], [76, 14], [68, 26], [50, 48], [42, 38], [58, 38]].map(([x, y], index) => `<path d="M${x! - 1.500} ${y! - 1.200} l3 ${index % 2 ? 0.800 : -0.800} l0 2.600 l-3 0.400 Z" fill="#fff"/>`).join('');
const PRETZEL = (fill = '#c8782c', line = '#6a3410', salt = true) =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${KNOT}" stroke="${line}" stroke-width="15"/><path d="${KNOT}" stroke="${fill}" stroke-width="11"/><path d="M34 24 C40 40 60 56 76 62" stroke="${line}" stroke-width="15"/><path d="M34 24 C40 40 60 56 76 62" stroke="${fill}" stroke-width="11"/><path d="M12 26 C12 16 22 14 27 20 M73 20 C78 14 88 16 88 26" stroke="#fff" stroke-width="2.600" opacity="0.450"/></g>${salt ? SALT : ''}`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const wide = Math.min(width * 0.94, height * 0.9);
    const tall = wide * 0.8;
    const count = b.tiles.length;
    const order = [...b.tiles].sort((one, two) => one.row - two.row || (one.row % 2 ? two.col - one.col : one.col - two.col));
    const knead = 0.12 * wide;
    for (const [index, tile] of order.entries()) {
      // The whole board is one strand now: row after row, to and fro.
      const part = index / Math.max(1, count - 1);
      const dough = cover(tile, 'inset:-6%;border-radius:38%;background:#f0d8a0;box-shadow:inset 0 -2px 0 #c8a45c');
      track(dough, [[450 + tile.row * 30, { o: 0 }], [800 + tile.row * 30, { o: 1 }]]);
      const place = knotAt(part);
      const goal = { x: b.mid.x + ((place.x - 50) / 100) * wide - tile.x, y: b.mid.y + ((place.y - 40) / 80) * tall - tile.y };
      const wave = (beat: number) => Math.sin(tile.col * 0.9 + beat * 1.700 + tile.row * 0.5) * b.size * 0.42;
      const at = 1900 + part * 500;
      track(tile.el, [[700, { y: 0 }], ...range(4, (beat): Key => [900 + beat * 280, { y: wave(beat), sy: 0.86 }, SOFT]), [at, { y: wave(4) }, SOFT], [at + 800, { ...goal, s: (knead * 1.050) / b.size, sy: 1, r: part * 360 }, OUT], [3300, {}, SOFT], [3480, { x: goal.x * 1.040, y: goal.y * 1.040 }, IN], [3620, { x: goal.x * 0.96, y: goal.y * 0.96 }], [3700, { o: 1 }], [3860, { o: 0 }]]);
    }
    const knot = b.prop(svg('0 0 100 80', PRETZEL()), b.mid.x, b.mid.y, wide * 0.96, tall * 0.96);
    knot.style.zIndex = '4';
    knot.style.transformOrigin = '50% 50%';
    track(knot, [[3600, { o: 0, s: 1.060 }], [3800, { o: 1, s: 0.96 }, OUT], [3950, { s: 1.030 }], [4080, { s: 1 }], [4650, { r: 0 }, IN], [5450, { x: b.view.width, r: 300 }]]);
    // Baked, and it rolls off.
    b.say('burner', 3700);
    b.say('stamp', 900, 1450);
    b.say('swish', 2100, 2600);
    b.say('pluck', 3500);
    b.say('whoosh', 4750);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#f3dcb4, #e6c088)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const [brick, course] = [h * 0.13, h * 0.06];
    const across = Math.ceil(w / brick) + 1;
    p.prop(`<svg viewBox="0 0 ${w.toFixed(0)} ${(h * 0.84).toFixed(0)}" aria-hidden="true">${range(across * 14, (one) => `<rect x="${((one % across) * brick - (Math.floor(one / across) % 2) * brick * 0.5).toFixed(1)}" y="${(Math.floor(one / across) * course).toFixed(1)}" width="${(brick - 4).toFixed(1)}" height="${(course - 4).toFixed(1)}" rx="3" fill="#dcb07c" opacity="0.600"/>`).join('')}</svg>`, mid, w, h * 0.84, p.floor - h * 0.14);
    p.prop('', mid, w, h * 0.15).style.background = 'linear-gradient(#a8764c, #7a5232)';
    const foot = p.floor - h * 0.05;
    // The oven, with a round door and a chimney.
    const oven = Math.min(h * 0.62, w * 0.46);
    const ovenX = w * (phone ? 0.77 : 0.72);
    p.prop(svg('0 0 100 110', '<path d="M62 30 V-30 H82 V36 Z" fill="#b86a4c" stroke="#5c2a18" stroke-width="2.400"/><path d="M4 110 V54 C4 14 96 14 96 54 V110 Z" fill="#c87a58" stroke="#5c2a18" stroke-width="2.800"/><path d="M12 54 h16 M34 42 h14 M56 44 h14 M76 58 h14 M8 72 h12 M82 76 h12 M10 92 h12 M80 94 h12" stroke="#8a4a30" stroke-width="2.400" stroke-linecap="round"/><path d="M22 96 V66 C22 42 78 42 78 66 V96 Z" fill="#2c1410" stroke="#5c2a18" stroke-width="3"/><path d="M14 96 H86 V104 H14 Z" fill="#a89a8c" stroke="#5c2a18" stroke-width="2"/>'), ovenX, oven, oven * 1.100, foot);
    const fire = p.prop(svg('0 0 60 44', '<path d="M2 44 C2 30 10 28 10 14 C18 22 20 24 22 30 C24 16 30 12 30 0 C40 12 38 22 42 28 C44 20 48 18 50 12 C58 26 58 34 58 44 Z" fill="#ff7a2c"/><path d="M14 44 C14 34 20 32 22 26 C28 34 30 30 32 20 C40 30 44 34 44 44 Z" fill="#ffd45c"/>'), ovenX, oven * 0.48, oven * 0.32, foot - oven * 0.14);
    track(fire, range(24, (one): Key => [one * 400, { sy: one % 2 ? 1.100 : 0.86, sx: one % 3 ? 1 : 0.94 }, SOFT]));
    // The baker, tail to the oven, at its table.
    const size = Math.min(h * 0.44, w * 0.4);
    const catX = w * (phone ? 0.3 : 0.36);
    const paint = 5;
    const coat = catCoat(paint);
    const HAT = '<path d="M13 9 C5 6 7 -7 16 -5 C19 -13 31 -13 34 -5 C43 -7 45 6 37 9 V13 H13 Z" fill="#fff" stroke="#8a8f98" stroke-width="1.500" stroke-linejoin="round"/>';
    const APRON = '<path d="M17 34 H33 L36 58 H14 Z" fill="#fff" stroke="#b8b0a4" stroke-width="1.400" stroke-linejoin="round"/>';
    const body = (mood: 'calm' | 'happy' | 'scared') => catSitSvg(paint, mood, 'up', { tail: false }).replace(/<\/svg>$/, `${APRON}${HAT}</svg>`);
    const tie = 3300;
    const goes = 4100;
    const shut = 4750;
    const ding = 7100;
    const tailFrom = { x: catX + size * 0.28, y: foot - size * 0.08 };
    const TAIL = (d: string, bake = false) => `<path d="${d}" fill="none" stroke="${coat.line}" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${bake ? '#c8782c' : coat.fur}" stroke-width="4.400" stroke-linecap="round"/>`;
    // Three tails: one that wags, one that lies in the dough and then in the oven, and one that is done.
    const free = p.prop(svg('0 0 50 50', TAIL('M4 46 C24 48 30 34 26 22 C24 14 30 8 36 10')), tailFrom.x + size * 0.3, size * 0.7, size * 0.7, tailFrom.y + size * 0.04);
    free.style.transformOrigin = '8% 92%';
    track(free, [...range(6, (one): Key => [300 + one * 450, { r: one % 2 ? 9 : -7 }, SOFT]), [tie - 40, { r: 0 }], [tie, { o: 1 }], [tie + 1, { o: 0 }]]);
    const doorX = ovenX - oven * 0.02;
    const reachX = doorX - tailFrom.x;
    const long = p.prop(`<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${TAIL('M2 36 C26 38 40 26 60 22 C76 18 88 18 98 18')}</svg>`, tailFrom.x + reachX / 2, reachX, size * 0.4, tailFrom.y + size * 0.04);
    long.style.transformOrigin = '0 90%';
    track(long, [[tie, { o: 0, sx: 0.5 }], [tie + 1, { o: 1 }], [goes, {}, SOFT], [shut - 150, { sx: 1 }], [ding + 300, {}, OUT], [ding + 520, { sx: 0.4 }], [ding + 521, { o: 0 }]]);
    const cat = p.prop(body('calm'), catX, size * 0.78, size, foot);
    const wow = p.prop(body('scared'), catX, size * 0.78, size, foot);
    const glad = p.prop(body('happy'), catX, size * 0.78, size, foot);
    const [see, likes] = [ding + 520, 8450];
    track(cat, [...range(7, (one): Key => [500 + one * 380, { y: one % 2 ? 0 : -h * 0.012, r: one % 2 ? 3 : -3 }, SOFT]), [tie, { y: 0, r: 0 }, OUT], [tie + 140, { r: -5 }], [tie + 300, { r: 0 }], [5300, {}, SOFT], [5600, { r: -5 }, SOFT], [6300, { r: 4 }, SOFT], [ding, { r: 0 }], [see - 1, { o: 1 }], [see, { o: 0 }]]);
    track(wow, [[see - 1, { o: 0 }], [see, { o: 1 }, OUT], [see + 130, { y: -h * 0.04 }, IN], [see + 260, { y: 0 }], [likes - 1, {}], [likes, { o: 0 }]]);
    track(glad, [[likes - 1, { o: 0 }], [likes, { o: 1 }, SOFT], [likes + 400, { r: 7 }, SOFT], [likes + 900, { r: -3 }]]);
    // The table is in front, with the dough on it; it is rolled out, and it is a knot.
    const desk = size * 1.250;
    const deskTop = foot - size * 0.28;
    p.prop(svg('0 0 120 40', '<path d="M0 0 H120 V9 H0 Z" fill="#d8a870" stroke="#5c3820" stroke-width="2"/><path d="M8 9 H18 V40 H8 Z M102 9 H112 V40 H102 Z" fill="#b88450" stroke="#5c3820" stroke-width="2"/>'), catX - size * 0.06, desk, size * 0.42, foot + h * 0.03);
    const lump = p.prop('<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M10 22 C-4 22 -2 4 14 4 H86 C102 4 104 22 90 22 Z" fill="#f0d8a0" stroke="#a87c3c" stroke-width="1.800"/></svg>', catX - size * 0.06, size * 0.8, size * 0.13, deskTop + size * 0.01);
    track(lump, [[300, { sx: 0.35, sy: 2.200 }], ...range(5, (one): Key => [600 + one * 340, { sx: 0.45 + one * 0.14, sy: 1.900 - one * 0.26 }, SOFT]), [2350, { sx: 1, sy: 0.9, o: 1 }], [2450, { o: 0 }]]);
    const raw = p.prop(svg('0 0 100 80', PRETZEL('#f0d8a0', '#a87c3c', false)), catX + size * 0.12, size * 0.62, size * 0.5, deskTop + size * 0.03);
    track(raw, [[2350, { s: 0.6, r: -70, o: 0 }], [2450, { o: 1 }, OUT], [2850, { s: 1.080, r: 8 }, SOFT], [3000, { s: 1, r: 0 }], [goes, {}, OUT], [goes + 330, { x: (doorX - catX) * 0.55, y: -h * 0.1 }, IN], [shut - 150, { x: doorX - catX - size * 0.12, y: foot - oven * 0.16 - deskTop, s: 0.8 }], [shut, {}], [shut + 200, { o: 0 }]]);
    // The door goes to, as far as it can.
    const door = p.prop(svg('0 0 60 60', '<path d="M2 58 V26 C2 -6 58 -6 58 26 V58 Z" fill="#5c6470" stroke="#23282f" stroke-width="2.600"/><path d="M12 22 H48 M12 44 H48" stroke="#23282f" stroke-width="3"/><circle cx="12" cy="34" r="4" fill="#ffd45c" stroke="#6a4810" stroke-width="1.500"/>'), ovenX, oven * 0.58, oven * 0.55, foot - oven * 0.13);
    door.style.transformOrigin = '100% 50%';
    track(door, [[shut - 60, { ry: 100, o: 0 }], [shut - 50, { o: 1 }, IN], [shut + 160, { ry: 12 }], [ding, {}, OUT], [ding + 260, { ry: 100 }], [ding + 270, { o: 0 }]]);
    for (const index of range(5, (one) => one)) {
      const puff = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#fff" opacity="0.750"/></svg>', ovenX + oven * 0.22, oven * 0.17, oven * 0.17, foot - oven * 1.360);
      const at = 4900 + index * 440;
      track(puff, [[at, { s: 0.3, o: 0 }], [at + 60, { o: 1 }, OUT], [at + 1100, { y: -h * 0.18, x: h * 0.05, s: 1.500 }], [at + 1500, { o: 0 }]]);
    }
    // And the oven has given back a very curly tail, with salt on it.
    const curly = p.prop(svg('0 0 100 80', PRETZEL()), tailFrom.x + size * 0.42, size * 0.72, size * 0.58, tailFrom.y - size * 0.06);
    curly.style.transformOrigin = '0 90%';
    const stem = p.prop(svg('0 0 40 20', TAIL('M2 18 C16 20 26 14 38 6')), tailFrom.x + size * 0.1, size * 0.34, size * 0.17, tailFrom.y + size * 0.03);
    track(stem, [[see - 1, { o: 0 }], [see, { o: 1 }]]);
    track(curly, [[see - 220, { x: doorX - tailFrom.x - size * 0.42, y: -oven * 0.1, s: 0.8, o: 0 }], [see - 210, { o: 1 }, OUT], [see + 120, { x: 0, y: -h * 0.03, s: 1.060 }, IN], [see + 260, { y: 0, s: 1 }], ...range(4, (one): Key => [likes + 200 + one * 330, { r: one % 2 ? 10 : -8 }, SOFT])]);
    p.say('stamp', 700, 1400);
    p.say('pluck', 2500, tie);
    p.say('clank', shut + 120);
    p.say('burner', shut + 300);
    p.say('jingle', ding);
    p.voice('meow3', see + 80, 1.200);
    p.voice('purr', likes + 100);
  }],
  show: { shapes: ['paper', 'star', 'paw'], colors: ['#c8782c', '#f0d8a0', '#ffffff', '#ff7a2c'] },
};
export default day;
