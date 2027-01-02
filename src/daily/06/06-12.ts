/** Red Rose Day: petals open outward from the center square, and the tiles are the petals; a briar grows over a sleeping castle, flowers, and lets one cat through. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catFace, catCoat } from '../../ui/pets';

/** A rose from above, 60 x 60. */
const ROSE = '<circle cx="30" cy="30" r="27" fill="#c01c38" stroke="#5c0818" stroke-width="2.400"/><path d="M8 20 C16 6 40 4 50 16 C42 12 32 14 28 22 M54 26 C56 42 44 56 28 55 C38 50 42 42 40 34 M10 44 C4 32 8 24 14 20 C12 30 16 38 26 42" fill="#e03c54" stroke="#5c0818" stroke-width="1.800" stroke-linejoin="round"/><path d="M30 20 C40 20 42 32 34 37 C26 40 19 33 23 26 C26 22 32 24 31 29" fill="#f06078" stroke="#5c0818" stroke-width="1.800" stroke-linecap="round"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const far = Math.min(width, height) * 0.470;
    const count = b.tiles.length;
    const order = [...b.tiles].sort((one, two) => Math.hypot(one.dx, one.dy) - Math.hypot(two.dx, two.dy));
    const falls = 3750;
    for (const [index, tile] of order.entries()) {
      // As a rose does it: each a golden angle on from the last, and a little farther out.
      const share = Math.sqrt(index / count);
      const angle = index * 137.508;
      const turn = (angle * Math.PI) / 180;
      const [x, y] = [Math.cos(turn) * far * share, Math.sin(turn) * far * share];
      const size = (far * (0.260 + share * 0.560)) / b.size;
      const tone = share < 0.300 ? '#a41430' : (index % 3 ? '#d82c48' : '#e84c64');
      const petal = cover(tile, 'inset:-6%', `<svg viewBox="0 0 60 60" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><path d="M30 58 C8 50 -2 28 8 12 C14 2 24 8 30 5 C36 8 46 2 52 12 C62 28 52 50 30 58 Z" fill="${tone}" stroke="#5c0818" stroke-width="1.600" stroke-linejoin="round"/><path d="M12 14 C18 7 26 12 30 9 C34 12 42 7 48 14" fill="none" stroke="#ff9cac" stroke-width="2" stroke-linecap="round" opacity="0.800"/></svg>`);
      const at = 350 + share * 1900;
      track(petal, [[at - 200, { s: 0.200, o: 0 }], [at, { o: 1, s: 0.700 }, OUT], [at + 300, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at - 120, { o: 1 }], [at + 60, { o: 0 }]]);
      // The ones outside lie under the ones inside.
      tile.el.style.zIndex = `${3 + Math.round((1 - share) * 30)}`;
      const wait = falls + (1 - share) * 700 + b.random() * 250;
      const side = b.random() < 0.500 ? -1 : 1;
      const spin = angle % 360 > 180 ? (angle % 360) - 360 : angle % 360;
      track(tile.el, [[at, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [at + 520, { x: x * 0.700 - tile.dx, y: y * 0.700 - tile.dy, r: spin + 90, s: size * 0.800 }, SOFT], [Math.max(at + 700, 3200), { x: x - tile.dx, y: y - tile.dy, s: size }], [wait, {}, SOFT], [wait + 380, { x: x - tile.dx + side * b.size * 1.300, y: y - tile.dy + height * 0.120, r: spin + 90 + side * 50, s: Math.min(size, 1.600) }, SOFT], [wait + 760, { x: x - tile.dx - side * b.size, y: y - tile.dy + height * 0.420, r: spin + 90 - side * 40 }, IN], [wait + 1150, { x: x - tile.dx + side * b.size, y: b.view.height - tile.y + b.size * 2, r: spin + 90 + side * 40 }]]);
    }
    b.say('pluck', 500, 1100, 1700, 2300);
    b.say('swish', falls, falls + 500, falls + 1000);
    b.voice('purr', 2700);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#8c7cc0, #f4b8b4 75%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 C80 20 140 44 200 34 C270 22 330 50 400 30 V100 Z" fill="#8c94b8"/><path d="M0 100 V74 C100 58 280 58 400 72 V100 Z" fill="#5c8c5c"/></svg>', mid, w, h * 0.420);
    const span = Math.min(w, h * 1.500);
    const wide = Math.min(span * 0.980, h * 1.150);
    const tall = Math.min(h * 0.780, wide * 0.780);
    const foot = p.floor - h * 0.110;
    const unit = wide / 200;
    const [X, Y] = [(x: number) => mid + (x - 100) * unit, (y: number) => foot - ((150 - y) / 150) * tall];
    const window = (x: number, y: number, name = '') => `<path ${name ? `class="${name}"` : ''} d="M${x - 5} ${y + 12} V${y} C${x - 5} ${y - 8} ${x + 5} ${y - 8} ${x + 5} ${y} V${y + 12} Z" fill="#4c4468" stroke="#3c3450" stroke-width="1.600"/>`;
    p.prop(svg('0 0 200 150', `<g stroke="#3c3450" stroke-width="2" stroke-linejoin="round"><path d="M30 150 V56 H58 V150 Z M142 150 V56 H170 V150 Z" fill="#d0c8dc"/><path d="M24 58 L44 16 L64 58 Z M136 58 L156 16 L176 58 Z" fill="#8c5c94"/><path d="M84 90 V34 H116 V90 Z" fill="#e0d8e8"/><path d="M78 36 L100 -6 L122 36 Z" fill="#a46cac"/><path d="M56 150 V84 h9 v-8 h10 v8 h10 v-8 h10 v8 h10 v-8 h10 v8 h10 v-8 h10 v8 h9 V150 Z" fill="#dcd4e4"/><path d="M80 150 V118 C80 98 120 98 120 118 V150 Z" fill="#4c4468"/></g><path d="M44 16 V6 l10 3 l-10 4 M156 16 V6 l10 3 l-10 4 M100 -6 V-17 l12 4 l-12 4" fill="#e03c54" stroke="#3c3450" stroke-width="1.600" stroke-linejoin="round"/>${window(44, 80)}${window(156, 80)}${window(44, 112)}${window(156, 112)}${window(100, 54, 'tower')}${window(70, 104)}${window(130, 104)}`), mid, wide, tall, foot);
    // The glow in the tower comes later.
    const light = p.prop(svg('0 0 20 30', '<path d="M1 28 V12 C1 -3 19 -3 19 12 V28 Z" fill="#ffe49c" stroke="#3c3450" stroke-width="2"/>'), X(100), unit * 13, unit * 24, Y(67));
    const Z = (at: number, x: number, y: number, s: number) => {
      const letter = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 H16 L4 16 H16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>', x, h * 0.055 * s, h * 0.055 * s, y);
      track(letter, [[at, { o: 0 }], [at + 200, { o: 1 }], [at + 1200, { x: h * 0.040, y: -h * 0.090 }], [at + 1400, { o: 0 }]]);
    };
    Z(500, X(112), Y(44), 0.800);
    Z(1100, X(114), Y(40), 1);
    Z(1700, X(112), Y(42), 1.200);
    // The briar: from the ground on both sides, over the walls, up the towers, and across.
    const vines = [
      [900, 2600, 'M6 152 C14 130 -2 110 14 92 C30 78 56 96 58 72 C60 50 30 60 32 38 C34 24 50 22 52 32'],
      [1100, 2700, 'M194 152 C188 126 204 108 186 90 C170 76 146 96 142 72 C140 50 170 60 168 38 C166 24 150 22 148 32'],
      [1500, 2600, 'M22 152 C40 140 34 120 54 124 C74 128 60 106 80 98 C96 92 104 108 122 96 C142 88 138 118 156 122 C170 126 166 142 180 152'],
      [2000, 2600, 'M60 152 C64 134 72 140 74 126 C76 110 90 92 84 78 C78 62 92 58 88 44'],
      [2100, 2600, 'M140 152 C136 134 128 140 126 126 C124 110 110 92 116 78 C122 62 108 58 112 44'],
      [2400, 1700, 'M70 152 C76 146 86 140 92 146 C98 134 104 136 110 146 C116 138 126 144 132 152'],
    ] as const;
    const briar = p.prop(`<svg viewBox="0 0 200 150" aria-hidden="true" style="overflow:visible"><g fill="none" stroke-linecap="round">${vines.map(([, , d]) => `<path class="vine" d="${d}" stroke="#1c4424" stroke-width="7" pathLength="1" stroke-dasharray="1.010" stroke-dashoffset="1.010"/>`).join('')}${vines.map(([, , d]) => `<path class="vine" d="${d}" stroke="#4c8a44" stroke-width="4" pathLength="1" stroke-dasharray="1.010" stroke-dashoffset="1.010"/>`).join('')}</g></svg>`, mid, wide, tall, foot);
    for (const [index, line] of [...briar.querySelectorAll('.vine')].entries()) { const [at, ms] = vines[index % vines.length]!; line.animate([{ strokeDashoffset: 1.010 }, { strokeDashoffset: 0 }], { delay: at, duration: ms, easing: 'ease-in-out', fill: 'both' }); }
    // Leaves come behind the tips, and roses behind the leaves.
    const spots = [[14, 92, 1700], [36, 80, 2100], [58, 72, 2500], [32, 40, 3200], [186, 90, 1900], [164, 80, 2300], [142, 72, 2700], [168, 40, 3300], [54, 124, 2200], [80, 98, 2900], [122, 96, 3200], [156, 122, 3600], [74, 126, 2700], [85, 70, 3500], [115, 70, 3600], [126, 126, 2800], [4, 124, 1500], [197, 122, 1600], [88, 46, 4100], [112, 46, 4200]] as const;
    for (const [index, [x, y, at]] of spots.entries()) {
      const leaf = p.prop(svg('0 0 60 40', '<g fill="#5cac4c" stroke="#1c4424" stroke-width="2.200" stroke-linejoin="round"><path d="M30 22 C20 6 6 8 1 18 C10 28 22 30 30 22 Z M30 22 C40 6 54 8 59 18 C50 28 38 30 30 22 Z"/></g>'), X(x), unit * 24, unit * 16, Y(y) + unit * 8);
      leaf.style.transformOrigin = '50% 50%';
      track(leaf, [[at, { s: 0, r: index * 53 }, OUT], [at + 350, { s: 1 }]]);
      const size = unit * (13 + (index % 3) * 3);
      const rose = p.prop(svg('0 0 60 60', ROSE), X(x), size, size, Y(y) + size / 2);
      rose.style.transformOrigin = '50% 50%';
      const blooms = 4300 + (index % 7) * 130;
      track(rose, [[blooms, { s: 0, r: -120 }, OUT], [blooms + 420, { s: 1.180, r: index * 40 }, SOFT], [blooms + 580, { s: 1 }]]);
    }
    // Nobody gets in. Somebody does not know that, or does not care.
    const own = h * 0.170;
    const size = own * 1.667;
    const [comes, parts, enters] = [5000, 6400, 7300];
    const gate = [[86, 140], [96, 134], [106, 134], [115, 140], [100, 146], [90, 148], [110, 148]] as const;
    for (const [index, [x, y]] of gate.entries()) {
      const twig = p.prop(svg('0 0 60 60', `<path d="M4 50 C16 20 40 48 56 10" fill="none" stroke="#1c4424" stroke-width="9" stroke-linecap="round"/><path d="M4 50 C16 20 40 48 56 10" fill="none" stroke="#4c8a44" stroke-width="5" stroke-linecap="round"/><g transform="translate(16 14) scale(0.500)">${ROSE}</g>`), X(x), unit * 22, unit * 22, Y(y) + unit * 11);
      twig.style.transformOrigin = '50% 100%';
      const side = x < 100 ? -1 : 1;
      const at = 3200 + index * 90;
      track(twig, [[at, { s: 0 }, OUT], [at + 400, { s: 1 }], [parts, { x: 0, r: 0 }, SOFT], [parts + 500, { x: side * unit * 17, r: side * 40 }], [8300, {}, SOFT], [8800, { x: 0, r: 0 }]]);
    }
    p.prop('<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M36 0 H64 L100 40 H0 Z" fill="#e8d4b4"/></svg>', mid, wide * 0.560, h * 0.120);
    const cat = p.prop(sideSvg(MOWZER), mid, size, own, p.floor - h * 0.040);
    const from = -(w / 2 + size);
    track(cat, [[comes, { x: from, y: 0, s: 1 }], ...range(6, (one): Key => [comes + (one + 1) * 200, { x: from + (-size * 0.300 - from) * ((one + 1) / 6), y: one % 2 ? 0 : -h * 0.010 }]), [parts, {}, SOFT], [parts + 700, {}, SOFT], [enters + 100, { x: 0, y: -h * 0.050, s: 0.800 }, SOFT], [enters + 500, { x: size * 0.050, y: -h * 0.080, s: 0.620, o: 1 }], [enters + 650, { o: 0 }]]);
    // It goes up the stairs, all of them, and there is a warm place.
    const up = 8500;
    track(light, [[up, { o: 0 }], [up + 200, { o: 1 }]]);
    const face = p.prop(`<svg viewBox="0 0 40 40" aria-hidden="true">${catFace(20, 23, 13, catCoat(MOWZER), 'happy')}</svg>`, X(100), unit * 17, unit * 17, Y(66));
    track(face, [[up + 100, { y: unit * 8, o: 0 }], [up + 200, { o: 1 }, OUT], [up + 550, { y: 0 }]]);
    p.voice('purr', up + 500, 0.800, 0.700);
    p.say('crackle', 1200, 2100, 3000);
    p.say('pluck', 4400, 4750, 5100);
    p.voice('trill1', parts - 100);
    p.say('swish', parts + 100, 8400);
  }],
  show: { shapes: ['petal', 'leaf', 'heart'], colors: ['#d82c48', '#f06078', '#5cac4c', '#ffe49c'] },
};
export default day;
