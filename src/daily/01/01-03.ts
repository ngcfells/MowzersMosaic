/** Festival of Sleep Day: the tiles nod off and slide under a blanket; a cat counts sheep, and the sheep fall asleep first. */
import { IN, OUT, SOFT, hills, range, svg, track, type DayScene } from '../season-kit-daily';
import { catCoat, catHeadSvg } from '../../ui/pets';

const quilt = (): string => {
  const colors = ['#5f7fc0', '#e7d9b4', '#c9736a', '#86a873'];
  const patches = range(48, (index) => {
    const [x, y] = [(index % 6) * 20, Math.floor(index / 6) * 20];
    return `<rect x="${x}" y="${y}" width="20" height="20" fill="${colors[(index * 5 + Math.floor(index / 6)) % 4]}" stroke="#fff8e8" stroke-width="1.2" stroke-dasharray="3 2"/>`;
  }).join('');
  return `<svg viewBox="0 0 120 160" preserveAspectRatio="none" aria-hidden="true">${patches}<path d="M0 0 H120 V15 Q110 20 100 15 T80 15 T60 15 T40 15 T20 15 T0 15 Z" fill="#fffaf0" stroke="#cfc3a4" stroke-width="1.4"/></svg>`;
};
const SHEEP = svg('0 0 100 70', '<g stroke="#2b2420" stroke-width="5" stroke-linecap="round" class="feet"><path d="M34 50 V66 M46 52 V67 M64 52 V67 M74 50 V66"/></g><path d="M20 38 C10 34 14 20 26 22 C28 10 44 8 50 16 C58 6 76 10 76 22 C90 22 90 42 78 44 C76 56 60 58 54 52 C46 60 30 58 28 48 C22 48 18 44 20 38 Z" fill="#fffdf6" stroke="#a79f8c" stroke-width="2.4" stroke-linejoin="round"/><path d="M78 20 C88 16 96 24 94 34 C92 44 80 44 78 34 Z" fill="#3a322c"/><path d="M79 22 C72 20 70 26 76 28 Z" fill="#3a322c"/><g class="awake"><circle cx="87" cy="27" r="2.2" fill="#fff"/><circle cx="87.6" cy="27" r="1" fill="#000"/></g><path class="asleep" d="M84 27 q3 3 6 0" stroke="#fff" stroke-width="1.6" fill="none"/>');
const z = (size: number): string => svg('0 0 20 20', `<path d="M4 4 H16 L4 16 H16" fill="none" stroke="#fff6d0" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const cover = 3000;
    const dusk = b.prop('', b.mid.x, b.mid.y, b.box.width, b.box.height, false);
    dusk.style.background = '#1b2550';
    track(dusk, [[300, { o: 0 }], [2600, { o: 0.45 }], [4900, {}], [5500, { o: 0 }]]);
    // One nods off, then its neighbor, and then they all have caught it.
    for (const tile of b.tiles) {
      const at = 350 + b.random() ** 0.6 * 1900;
      const way = b.random() < 0.5 ? 1 : -1;
      const under = cover + 250 + ((b.rows - tile.row) / b.rows) * 900;
      track(tile.el, [[at, {}, SOFT], [at + 260, { r: way * 12 }, SOFT], [at + 430, { r: way * 3 }, SOFT], [at + 760, { r: way * 34, y: tile.size * 0.16, s: 0.86 }], [under, {}, IN], [under + 700, { y: b.box.bottom - tile.y + tile.size, r: way * 60 }], [under + 710, { o: 0 }]]);
    }
    range(9, (index) => {
      const at = 700 + index * 260;
      const size = b.size * (0.6 + (index % 3) * 0.3);
      const zed = b.prop(z(3), b.box.left + b.box.width * (0.14 + 0.75 * b.random()), b.box.top + b.box.height * (0.25 + 0.6 * b.random()), size, size);
      track(zed, [[at, { o: 0, s: 0.5 }], [at + 300, { o: 1, x: 6 }], [at + 1400, { o: 0, y: -b.size * 2.4, x: 22, s: 1.4 }]]);
    });
    const blanket = b.prop(quilt(), b.mid.x, b.mid.y, b.box.width * 1.04, b.box.height * 1.02);
    track(blanket, [[cover - 500, { y: b.view.height }, SOFT], [cover + 700, { y: b.box.height * 0.06 }], [cover + 1000, { y: b.box.height * 0.1 }, SOFT], [cover + 1300, { y: b.box.height * 0.06 }, SOFT], [cover + 1650, { y: b.box.height * 0.1 }, IN], [cover + 2450, { y: b.view.height }]]);
    b.say('swish', cover - 200);
    b.voice('purr', 700, 0.9, 0.5);
  }],
  win: [9000, (p) => {
    p.sky('linear-gradient(#10183c, #3a4a86)');
    p.prop(svg('0 0 60 60', '<path d="M40 6 A26 26 0 1 0 54 42 A20 20 0 0 1 40 6 Z" fill="#ffe9a8"/>'), Math.min(p.width * 0.86, p.width - p.room * 0.14), p.room * 0.24, p.room * 0.24, p.floor - p.room * 0.68);
    p.prop(hills('#2f5a45', '#25493a'), p.width / 2, p.width * 1.02, p.room * 0.36);
    const size = Math.min(p.room * 0.3, p.width * 0.19);
    const wide = size * (100 / 70);
    const fence = p.width * 0.36;
    p.prop(svg('0 0 60 50', '<g fill="#d8c39a" stroke="#6b5636" stroke-width="2"><path d="M6 50 V8 L11 2 L16 8 V50 Z M44 50 V8 L49 2 L54 8 V50 Z"/><rect x="0" y="16" width="60" height="7"/><rect x="0" y="32" width="60" height="7"/></g>'), fence, size * 1.05, size * 0.9);
    // In bed in front: the one who cannot sleep, and in the end has nobody left to count.
    const bed = Math.min(p.width * 0.3, p.room * 0.62);
    const count = 6;
    const heap = [[0.5, 0], [0.64, 0], [0.78, 0], [0.57, 0.6], [0.71, 0.6], [0.64, 1.2]] as const;
    range(count, (index) => {
      const x = p.width * heap[index]![0];
      const lift = -heap[index]![1] * size;
      const sheep = p.prop(SHEEP, x, wide, size);
      const slow = 1 + index * 0.13;
      const at = 500 + index * 820;
      const start = -wide - x;
      const jump = 420 * slow;
      track(sheep, [
        [at, { x: start }], [at + 380 * slow, { x: fence - wide * 0.95 - x, r: 0 }, OUT],
        [at + 380 * slow + jump / 2, { x: fence - x, y: -size * 1.25, r: 6 }, IN],
        [at + 380 * slow + jump, { x: Math.min(0, fence + wide * 0.9 - x), y: 0, r: 0 }],
        [at + 1100 * slow, { x: 0, y: lift }, SOFT], [at + 1100 * slow + 420, { sy: 0.8, r: index % 2 ? 4 : -4 }],
      ]);
      const done = at + 1100 * slow + 300;
      track(sheep.querySelector('.asleep')!, [[done, { o: 0 }], [done + 10, { o: 1 }]]);
      track(sheep.querySelector('.awake')!, [[done, { o: 1 }], [done + 10, { o: 0 }]]);
      track(sheep.querySelector('.feet')!, [[done, { o: 1 }], [done + 200, { o: 0 }]]);
      const number = p.prop(svg('0 0 40 40', `<text x="20" y="32" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="34" fill="#ffe9a8">${index + 1}</text>`), fence, size * 0.7, size * 0.7, p.floor - size * 1.9);
      track(number, [[at + 500 * slow, { o: 0, s: 0.4 }, OUT], [at + 640 * slow, { o: 1, s: 1 }], [at + 1100 * slow, { o: 0, y: -size * 0.5 }]]);
      p.say('hop', at + 380 * slow);
      const zed = p.prop(z(3), x + wide * 0.4, size * 0.3, size * 0.3, p.floor + lift - size * 0.75);
      track(zed, [[done + 300, { o: 0, s: 0.6 }], [done + 600, { o: 1 }], [done + 1700, { o: 0, y: -size * 0.7, x: 14, s: 1.3 }]]);
    });
    const paint = 1;
    const coat = catCoat(paint);
    const cat = p.prop(svg('0 0 140 90', `<path d="M4 90 V34" stroke="#5c3417" stroke-width="8" stroke-linecap="round"/><path d="M8 62 H138 V90 H8 Z" fill="#8a5a33" stroke="#4d2f17" stroke-width="2"/><rect x="10" y="42" width="44" height="22" rx="10" fill="#fffaf0" stroke="#cfc3a4" stroke-width="2"/><svg x="16" y="16" width="44" height="38" overflow="visible">${catHeadSvg(paint, 'calm')}</svg><path d="M44 52 C70 34 120 44 138 54 V78 H40 Z" fill="#5f7fc0" stroke="#34497c" stroke-width="2"/><path d="M42 53 C70 36 120 46 138 56" fill="none" stroke="#e7d9b4" stroke-width="5"/><ellipse class="count" cx="66" cy="44" rx="8" ry="7" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2"/>`), Math.max(bed * 0.56, p.width * 0.15), bed * 1.1, bed * 0.72);
    track(cat.querySelector('.count')!, range(14, (index) => [600 + index * 410, { y: index % 2 ? -7 : 0 }, SOFT] as const));
  }],
  show: { calm: true, shapes: ['star', 'spark'], colors: ['#ffe9a8', '#ffffff', '#b9c9ff'] },
};
export default day;
