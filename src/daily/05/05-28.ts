/** Hamburger Day: a bun comes down on the board, one comes up from below, and they squash it flat; a cat orders one with extras, and the extras come in from both sides for a minute. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const TOP = '<path d="M4 58 C0 16 40 2 100 2 C160 2 200 16 196 58 C196 66 4 66 4 58 Z" fill="#e8a048" stroke="#6a3808" stroke-width="3.600" stroke-linejoin="round"/><path d="M24 34 C36 18 60 12 84 11" fill="none" stroke="#f8cc84" stroke-width="7" stroke-linecap="round"/><g fill="#fff3d0" stroke="#a86c20" stroke-width="1.200"><ellipse cx="60" cy="26" rx="5" ry="3.200" transform="rotate(-20 60 26)"/><ellipse cx="92" cy="18" rx="5" ry="3.200"/><ellipse cx="126" cy="22" rx="5" ry="3.200" transform="rotate(14 126 22)"/><ellipse cx="156" cy="34" rx="5" ry="3.200" transform="rotate(24 156 34)"/><ellipse cx="108" cy="36" rx="5" ry="3.200" transform="rotate(-8 108 36)"/><ellipse cx="76" cy="42" rx="5" ry="3.200" transform="rotate(12 76 42)"/><ellipse cx="38" cy="42" rx="5" ry="3.200" transform="rotate(-26 38 42)"/><ellipse cx="140" cy="46" rx="5" ry="3.200"/></g>';
const BOTTOM = '<path d="M4 4 H196 C200 30 184 38 160 38 H40 C16 38 0 30 4 4 Z" fill="#e8a048" stroke="#6a3808" stroke-width="3.600" stroke-linejoin="round"/><path d="M10 10 H190" stroke="#f8dca4" stroke-width="5" stroke-linecap="round"/>';

/** What can be in it, each a slab of 200 x 30. */
const SLABS = [
  '<path d="M6 8 C40 2 160 2 194 8 C202 14 200 24 192 26 C150 31 50 31 8 26 C0 24 -2 14 6 8 Z" fill="#8a4c28" stroke="#3c1c0c" stroke-width="3" stroke-linejoin="round"/><path d="M30 13 h10 M70 18 h12 M112 12 h9 M150 19 h12" stroke="#5c2c14" stroke-width="3.400" stroke-linecap="round"/>',
  '<path d="M2 14 C12 2 22 20 34 10 C46 0 58 20 70 10 C82 0 94 20 106 10 C118 0 130 20 142 10 C154 0 166 20 178 10 C190 4 200 10 198 18 C186 30 174 16 162 24 C150 32 138 16 126 24 C114 32 102 16 90 24 C78 32 66 16 54 24 C42 32 30 16 18 24 C8 28 0 22 2 14 Z" fill="#7cc84c" stroke="#28601c" stroke-width="3" stroke-linejoin="round"/>',
  '<path d="M4 8 H196 L170 16 L150 29 L128 16 H76 L56 26 L38 16 Z" fill="#ffc83c" stroke="#8a5a08" stroke-width="3" stroke-linejoin="round"/>',
  '<path d="M8 7 H92 C100 7 100 25 92 25 H8 C0 25 0 7 8 7 Z M108 7 H192 C200 7 200 25 192 25 H108 C100 25 100 7 108 7 Z" fill="#e8503c" stroke="#6a1810" stroke-width="3"/><path d="M14 16 H86 M114 16 H186" stroke="#ff9a84" stroke-width="4" stroke-linecap="round"/>',
  '<g fill="#f8f0fc" stroke="#7a4c8c" stroke-width="3"><path d="M6 10 H62 C68 10 68 24 62 24 H6 C0 24 0 10 6 10 Z M72 8 H128 C134 8 134 22 128 22 H72 C66 22 66 8 72 8 Z M138 10 H194 C200 10 200 24 194 24 H138 C132 24 132 10 138 10 Z"/></g><path d="M8 17 H60 M74 15 H126 M140 17 H192" stroke="#c8a0d8" stroke-width="2.600"/>',
  '<g fill="#8cb03c" stroke="#3c5010" stroke-width="3"><ellipse cx="30" cy="17" rx="27" ry="9"/><ellipse cx="78" cy="15" rx="27" ry="9"/><ellipse cx="126" cy="17" rx="27" ry="9"/><ellipse cx="172" cy="15" rx="26" ry="9"/></g><path d="M18 17 h22 M66 15 h22 M114 17 h22 M160 15 h22" stroke="#c8e07c" stroke-width="3" stroke-linecap="round"/>',
] as const;
const slab = (kind: number) => svg('0 0 200 30', SLABS[kind % SLABS.length]!);

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, bottom, width, height } = b.box;
    const wide = Math.min(width * 1.180, b.view.width * 0.980);
    const [upTall, downTall] = [wide * 0.330, wide * 0.210];
    const middle = b.mid.y + height * 0.060;
    const flat = Math.min(wide * 0.260, height * 0.300);
    const layers = Math.min(6, b.rows);
    const dressed = 700;
    const press = 2000;
    const meets = 2700;
    // Dressed row by row: meat, salad, cheese; and then it is pressed to what one can get a mouth round.
    for (const tile of b.tiles) {
      const layer = Math.min(layers - 1, Math.floor(((tile.y - top) / height) * layers));
      const tint = [['#8a4c28', '#6a3818'], ['#7cc84c', '#5ca838'], ['#ffc83c', '#f0b020'], ['#e8503c', '#c83c2c'], ['#f8f0fc', '#d8bce4'], ['#8cb03c', '#749428']][(layer + 1) % 6]!;
      const at = dressed + layer * 130 + (tile.col / b.cols) * 200;
      const food = cover(tile, `inset:-4%;border-radius:22%;background:${(tile.row + tile.col) % 2 ? tint[0] : tint[1]};box-shadow:inset 0 -3px 0 #00000026, inset 0 2px 0 #ffffff40`);
      track(food, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 220, { s: 1 }]]);
      const spot = (tile.y - (top + bottom) / 2) / height;
      const goal = middle - tile.y + spot * flat;
      const thin = Math.min(1, (flat / height) * 1.150);
      track(tile.el, [[press, { y: 0, sy: 1 }, IN], [meets, { y: goal, sy: thin, sx: 1.030 }, OUT], [meets + 90, { y: middle - tile.y + spot * flat * 0.500, sy: thin * 0.550, sx: 1.100, x: tile.dx * 0.060 }, SOFT], [meets + 330, { y: middle - tile.y + spot * flat * 0.820, sy: thin * 0.850, sx: 1.040, x: tile.dx * 0.020 }, SOFT], [meets + 560, { y: goal * 1, sy: thin * 0.900, sx: 1.030, x: 0 }], [4150, { r: 0 }, IN], [4250, { x: 0 }, IN], [5150, { x: b.view.width * 1.200 }]]);
    }
    const [upper, lower] = [b.prop(svg('0 0 200 66', TOP), b.mid.x, middle - flat / 2 - upTall * 0.380, wide, upTall), b.prop(svg('0 0 200 42', BOTTOM), b.mid.x, middle + flat / 2 + downTall * 0.360, wide, downTall)];
    for (const [bun, side] of [[upper, -1], [lower, 1]] as const) {
      bun.style.zIndex = '6';
      track(bun, [[press - 500, { y: side * b.view.height * 0.900 }, SOFT], [press, { y: side * (height * 0.500 + upTall * 0.400) }, IN], [meets, { y: 0 }, OUT], [meets + 90, { y: -side * flat * 0.260, sx: 1.060, sy: 0.900 }, SOFT], [meets + 330, { y: -side * flat * 0.080, sx: 1, sy: 1.040 }, SOFT], [meets + 560, { y: 0, sy: 1 }], [4250, { x: 0 }, IN], [5150, { x: b.view.width * 1.200 }]]);
    }
    // What does not fit comes out at the sides.
    for (const index of range(8, (one) => one)) {
      const side = index % 2 ? 1 : -1;
      const drop = b.prop(svg('0 0 20 20', `<path d="M10 1 C15 8 18 11 17 15 C15 20 5 20 3 15 C2 11 5 8 10 1 Z" fill="${index % 3 ? '#e8503c' : '#ffd45c'}" stroke="#6a1810" stroke-width="1.600"/>`), b.mid.x + side * wide * 0.460, middle, wide * 0.060);
      track(drop, [[meets, { o: 0, r: side * 90 }], [meets + 20, { o: 1 }, OUT], [meets + 330, { x: side * wide * (0.100 + (index % 4) * 0.050), y: -flat * (0.400 + (index % 3) * 0.300) }, IN], [meets + 900, { x: side * wide * (0.200 + (index % 4) * 0.090), y: b.view.height * 0.700, r: side * 200 }]]);
    }
    b.say('pop', dressed, dressed + 300, dressed + 600);
    b.say('swish', press);
    b.say('stomp', meets);
    b.say('bubble', meets + 60);
    b.say('whoosh', 4300);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#e8f0e4, #d0e4d8)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const square = h * 0.070;
    p.prop('', mid, w, h * 0.140, p.floor - h * 0.560).style.background = `repeating-conic-gradient(#e0485c 0 25%, #fff8f0 0 50%) 50% 0 / ${square}px ${square}px`;
    const counter = p.floor - h * 0.200;
    const long = Math.min(h * 0.52, w * 0.54);
    const stackX = phone ? mid + w * 0.160 : mid + h * 0.180;
    const tall = h * 0.42;
    const catX = Math.max(tall * 0.36, stackX - long * 0.5 - tall * 0.420);
    const cat = p.prop(catSitSvg(0, 'happy'), catX, tall * 0.780, tall, counter + tall * 0.200);
    const awed = p.prop(catSitSvg(0, 'scared'), catX, tall * 0.780, tall, counter + tall * 0.200);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V16 H0 Z" fill="#c8d4dc"/><path d="M0 4 H400" stroke="#fff" stroke-width="3"/><path d="M0 16 H400 V100 H0 Z" fill="#d8485c"/><path d="M0 34 H400 M0 84 H400" stroke="#fff8f0" stroke-width="4"/></svg>', mid, w, h * 0.210);
    p.prop(svg('0 0 200 24', '<path d="M6 6 H194 C190 18 170 21 150 21 H50 C30 21 10 18 6 6 Z" fill="#fffdf4" stroke="#5c5464" stroke-width="3" stroke-linejoin="round"/>'), stackX, long * 1.240, long * 0.149, counter + h * 0.024);
    // It is squeezed a little by each one that comes on top, but it is getting to be a tower.
    const count = phone ? 15 : 17;
    const thick = Math.min(long * 0.150, (h * 0.660) / (count * 0.640));
    const pitch = thick * 0.620;
    const base = counter - long * 0.060;
    const bunTall = long * 0.210;
    const bottom = p.prop(svg('0 0 200 42', BOTTOM), stackX, long, bunTall, base + bunTall * 0.140);
    const [start, end] = [900, 7300];
    const lands = (index: number) => start + (index / count) * (end - start) + 420;
    // The first come slowly, as if that was that; all sway together at the end.
    const sway = (level: number): Key[] => range(5, (one): Key => [8300 + one * 330, { x: (one === 4 ? 0 : one % 2 ? -1 : 1) * (level / count) ** 1.600 * h * 0.040 * (1 - one * 0.200) }, SOFT]);
    track(bottom, [[200, { y: -h * 0.900 }, IN], [560, { y: 0 }, OUT], [640, { sy: 0.900 }, SOFT], [760, { sy: 1 }]]);
    for (const index of range(count, (one) => one)) {
      const at = lands(index);
      const side = index % 2 ? 1 : -1;
      const foot = base - bunTall * 0.780 - index * pitch + thick * 0.100;
      const own = long * (0.980 + ((index * 5) % 3) * 0.030);
      const extra = p.prop(slab([0, 2, 1, 3, 4, 5, 0, 2, 1, 5, 3][index % 11]!), stackX, own, own * 0.150, foot);
      const from = side * (w / 2 + own) + (mid - stackX);
      track(extra, [[at - 420, { x: from, y: -h * 0.100, r: side * 14 }, OUT], [at - 80, { x: 0, y: -h * 0.050, r: 0 }, IN], [at, { x: 0, y: 0 }, OUT], [at + 70, { sy: 0.780 }, SOFT], [at + 170, { sy: 1 }], [Math.max(at + 180, 8000), { x: 0 }, SOFT], ...sway(index)]);
      p.say(index % 3 ? 'tok' : 'pluck', at);
    }
    const lid = 7850;
    const lidFoot = base - bunTall * 0.780 - count * pitch + thick * 0.200;
    const crown = p.prop(svg('0 0 200 66', TOP), stackX, long, long * 0.330, lidFoot);
    track(crown, [[lid - 380, { y: -h * 0.700 }, IN], [lid, { y: 0 }, OUT], [lid + 80, { sy: 0.820 }, SOFT], [lid + 200, { sy: 1 }], ...sway(count)]);
    const pin = p.prop(svg('0 0 40 80', '<path d="M8 78 V6" stroke="#a87840" stroke-width="4" stroke-linecap="round"/><path d="M9 6 L38 16 L9 27 Z" fill="#6cb0e8" stroke="#1c4468" stroke-width="2.600" stroke-linejoin="round"/>'), stackX + long * 0.090, long * 0.130, long * 0.260, lidFoot - long * 0.250);
    track(pin, [[lid + 160, { y: -h * 0.500, o: 0 }], [lid + 170, { o: 1 }, IN], [lid + 440, { y: 0 }], ...sway(count)]);
    // It looks up, and up. It did say all the extras.
    const doubt = lands(Math.round(count * 0.550));
    track(cat, [[300, { r: 0 }, SOFT], ...range(4, (one): Key => [800 + one * 620, { r: one % 2 ? 6 : 0, y: one % 2 ? 0 : -h * 0.010 }, SOFT]), [doubt - 200, { r: 8 }], [doubt, { o: 1 }], [doubt + 1, { o: 0 }]]);
    track(awed, [[doubt, { o: 0, r: 8, y: 0 }], [doubt + 1, { o: 1 }, OUT], [doubt + 500, { r: -8 }, SOFT], [lid, { r: -13 }, OUT], [lid + 80, { y: -h * 0.030 }, IN], [lid + 240, { y: 0 }, SOFT], [9700, { r: -10 }]]);
    p.voice('meow1', 350, 1.100, 0.400);
    p.voice('trill1', 2300);
    p.voice('meow4', doubt + 200, 1, 0.400);
    p.say('stomp', lid);
    p.say('pop', lid + 440);
    p.voice('chitter', 8900, 1, 0.400);
  }],
  show: { shapes: ['dot', 'leaf', 'star'], colors: ['#ffc83c', '#7cc84c', '#e8503c', '#e8a048'] },
};
export default day;
