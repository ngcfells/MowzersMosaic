/** Eat What You Want Day: a vending machine takes the board in its rows, and every spiral turns at once; a cat reads a very long menu, closes it, and points to all of it. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catSitSvg, sitShoulder } from '../../ui/pets';

const SNACKS = [
  '<path d="M8 4 L32 4 L30 8 L32 36 L8 36 L10 8 Z" fill="#e0405c" stroke="#5c0c1c" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="21" r="7.5" fill="#ffd45c"/>',
  '<path d="M12 8 H28 V35 H12 Z" fill="#3c9cc8" stroke="#123c54" stroke-width="2"/><path d="M12 14 H28 M12 30 H28" stroke="#fff" stroke-width="3"/><path d="M14 4 H26 V8 H14 Z" fill="#c4ccd4" stroke="#123c54" stroke-width="1.8"/>',
  '<path d="M6 12 L10 10 H30 L34 12 V30 L30 32 H10 L6 30 Z" fill="#8a4c2c" stroke="#3a1c0c" stroke-width="2" stroke-linejoin="round"/><path d="M12 10 V32 M28 10 V32" stroke="#f0c878" stroke-width="3"/>',
  '<circle cx="20" cy="21" r="14" fill="#f0a8c0" stroke="#7a2c4c" stroke-width="2"/><circle cx="20" cy="21" r="5" fill="#2c2838" stroke="#7a2c4c" stroke-width="2"/><path d="M12 14 l3 2 M26 12 l-1 3 M30 24 l-3 1 M12 28 l3 -2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
  '<path d="M10 6 H30 L28 36 H12 Z" fill="#ffe08a" stroke="#7a5410" stroke-width="2" stroke-linejoin="round"/><path d="M12 6 C10 -2 18 0 20 3 C24 -3 32 0 29 6 Z" fill="#fffaf0" stroke="#7a5410" stroke-width="1.8"/><path d="M16 8 L17 35 M24 8 L23 35" stroke="#e0405c" stroke-width="3.4"/>',
] as const;

const day: DayScene = {
  reload: [5500, (b) => {
    const { top, bottom, width, height } = b.box;
    const turn = 2300;
    // The case comes down over the board: glass, shelves, a flap at the foot.
    const shop = b.prop('', b.mid.x, b.mid.y, width * 1.06, height * 1.04, true);
    shop.style.cssText += ';background:linear-gradient(#3a3450, #221e34);border-radius:10px';
    const frame = b.prop('', b.mid.x, b.mid.y, width * 1.06, height * 1.04);
    frame.style.cssText += ';border:7px solid #d8344c;border-radius:12px;box-sizing:border-box;z-index:6;background:linear-gradient(115deg, transparent 0 30%, #ffffff30 31% 38%, transparent 39% 46%, #ffffff22 47% 50%, transparent 51%)';
    for (const [one, first] of [[shop, 250], [frame, 350]] as const) track(one, [[first, { y: -b.view.height }, OUT], [first + 450, { y: 0 }], [4650, {}, IN], [5250, { y: -b.view.height }]]);
    for (const row of range(b.rows, (one) => one)) {
      const y = top + (row + 1) * b.size;
      const shelf = b.prop('', b.mid.x, y, width, 3);
      shelf.style.background = '#8a94a8';
      track(shelf, [[700, { sx: 0 }, OUT], [950, { sx: 1 }], [4650, {}, IN], [5250, { y: -b.view.height }]]);
    }
    for (const tile of b.tiles) {
      const at = 750 + (tile.row / b.rows) * 500 + b.random() * 150;
      const food = cover(tile, 'inset:0;z-index:5', `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block">${SNACKS[(tile.col * 2 + tile.row) % 5]}</svg>`);
      const coil = cover(tile, 'inset:4% 6% -4%;z-index:6', '<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block"><path d="M4 34 C4 18 36 18 36 34 C36 39 4 39 4 34" fill="none" stroke="#c4ccd8" stroke-width="3"/></svg>');
      track(food, [[at, { o: 0, s: 0.6 }, OUT], [at + 220, { o: 1, s: 1 }]]);
      track(coil, [[at + 100, { o: 0 }], [at + 250, { o: 1 }], [turn, { sx: 1 }], ...range(5, (one): Key => [turn + 130 + one * 130, { sx: one % 2 ? 1 : -1 }]), [turn + 800, { sx: 1 }], [turn + 1000, { o: 0 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at, { o: 1 }], [at + 200, { o: 0 }]]);
      // All of them at once, one step nearer, and over the edge.
      const over = turn + 640 + b.random() * 220;
      const floor = bottom - b.size * 0.5 - b.random() * b.size * 1.6;
      const drop = Math.max(0, floor - tile.y);
      const land = over + 160 + Math.sqrt(drop / height) * 480;
      const away = 3950 + b.random() * 350;
      track(tile.el, [[turn, { s: 1, y: 0 }, SOFT], [over, { s: 1.12, y: b.size * 0.08 }, IN], [land, { s: 1, y: drop, r: b.random() * 160 - 80 }], [away, {}, IN], [away + 600, { y: b.view.height - tile.y + b.size * 2 }]]);
      tile.el.style.zIndex = '4';
    }
    const flap = b.prop('', b.mid.x, bottom - b.size * 0.1, width * 0.8, Math.max(18, b.size * 0.9));
    flap.style.cssText += ';background:#1c1828;border:3px solid #d8dee8;border-radius:5px;z-index:7;transform-origin:50% 0';
    track(flap, [[700, { o: 0 }], [900, { o: 1 }], [3900, { rx: 0 }, OUT], [4050, { rx: 70 }], [4650, {}, IN], [5250, { y: -b.view.height }]]);
    b.say('clank', 700, 3900);
    b.say('jingle', 1700);
    b.say('servo', turn, turn + 350);
    b.say('rattle', 3150, 3500);
    b.say('whoosh', 4300);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#5c2c3c, #8a4448)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(21, (one) => `<path d="M${one * 20} 0 V100" stroke="#743a44" stroke-width="4"/>`).join('')}</svg>`, mid, w, h * 0.8, p.floor - h * 0.16);
    p.prop('', mid, w, h * 0.17).style.background = 'repeating-linear-gradient(90deg, #00000026 0 2px, transparent 2px 60px), linear-gradient(#5c3828, #3c2418)';
    const foot = p.floor - h * 0.08;
    const size = Math.min(h * 0.42, w * 0.42);
    const catX = phone ? w * 0.32 : mid - h * 0.32;
    const coat = catCoat(0);
    const [shuts, points] = [4300, 5100];
    const TIE = '<path d="M18 33 L25 36.500 L32 33 L32 41 L25 37.500 L18 41 Z" fill="#fff" stroke="#6a7084" stroke-width="1.3" stroke-linejoin="round"/>';
    const lamp = p.prop(svg('0 0 100 60', '<path d="M50 -80 V6" stroke="#2c1418" stroke-width="3"/><path d="M30 28 C30 0 70 0 70 28 Z" fill="#e0a83c" stroke="#5c3c08" stroke-width="2.4"/><path d="M30 28 L-10 190 H110 L70 28 Z" fill="#ffe9a8" opacity="0.16"/>'), mid, h * 0.36, h * 0.216, p.floor - h * 0.62);
    lamp.style.transformOrigin = '50% -130%';
    track(lamp, range(7, (one): Key => [one * 1600, { r: one % 2 ? 1.4 : -1.4 }, SOFT]));
    const cat = (mood: 'calm' | 'happy', arms: string, front: 'none' | 'left' = 'none') => p.prop(catSitSvg(0, mood, 'up', { front }).replace(/<\/svg>$/, `${TIE}${arms}</svg>`), catX, size * 0.78, size, foot - size * 0.12);
    const reads = cat('calm', `${catArm(coat, sitShoulder(-1), [12, 46])}${catArm(coat, sitShoulder(1), [38, 46])}`);
    const wants = cat('happy', `<g class="point">${catArm(coat, sitShoulder(1), [50, 30])}</g>`, 'left');
    track(reads, [...range(9, (one): Key => [900 + one * 380, { r: one % 2 ? 3 : -3 }, SOFT]), [shuts, { r: 0, o: 1 }], [points - 200, { o: 1 }], [points - 199, { o: 0 }]]);
    track(wants, [[points - 200, { o: 0 }], [points - 199, { o: 1 }], [points, { y: 0 }, OUT], [points + 130, { y: -h * 0.02 }, IN], [points + 260, { y: 0 }], ...range(7, (one): Key => [6900 + one * 400, { r: one % 2 ? 3 : -3 }, SOFT])]);
    const point = wants.querySelector<SVGGElement>('.point')!;
    point.style.transformOrigin = '34px 35px';
    // All of it: from the first line down to the last, and round again.
    point.animate([{ transform: 'rotate(-16deg)' }, { transform: 'rotate(34deg)' }, { transform: 'rotate(-16deg)' }], { delay: points, duration: 800, iterations: 2, easing: 'ease-in-out', fill: 'both' });
    // The menu goes down from its paws, off the table, over the floor and out.
    const wide = size * 0.62;
    const long = Math.min(h * 1.2, w * 1.2);
    const LINES = (count: number) => range(count, (one) => `<path d="M12 ${18 + one * 13} h${34 + ((one * 17) % 22)} M78 ${18 + one * 13} h10" stroke="#7a5a3c" stroke-width="3" stroke-linecap="round"/>`).join('');
    const sheetTall = size * 0.56;
    const sheet = p.prop(`<svg viewBox="0 0 100 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 V90 H0 Z" fill="#fff6dc" stroke="#7a5a3c" stroke-width="2"/><path d="M34 6 H66" stroke="#d8344c" stroke-width="5" stroke-linecap="round"/>${LINES(6)}</svg>`, catX, wide, sheetTall, foot);
    sheet.style.transformOrigin = '50% 0';
    const roll = p.prop('<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M2 12 C2 -2 98 -2 98 12 C98 26 2 26 2 12 Z" fill="#fff6dc" stroke="#7a5a3c" stroke-width="2.4"/><path d="M8 12 C20 6 80 6 92 12" fill="none" stroke="#c8a878" stroke-width="2.4"/></svg>', catX, wide * 1.06, size * 0.12, foot + size * 0.06);
    const strip = p.prop(`<svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H300 V40 H0 Z" fill="#fff0cc" stroke="#7a5a3c" stroke-width="2"/>${range(24, (one) => `<path d="M${10 + one * 12} 8 v${14 + ((one * 7) % 10)} M${10 + one * 12} 31 v3" stroke="#7a5a3c" stroke-width="3" stroke-linecap="round"/>`).join('')}</svg>`, catX + long / 2, long, size * 0.17, foot + size * 0.06);
    strip.style.transformOrigin = '0 50%';
    track(sheet, [[400, { sy: 0.1 }, IN], [900, { sy: 1 }], [shuts, {}, IN], [shuts + 300, { sy: 0.03 }], [shuts + 310, { o: 0 }]]);
    track(strip, [[880, { sx: 0, o: 0 }], [900, { o: 1 }, OUT], [2900, { sx: 1 }], [shuts - 260, {}, IN], [shuts, { sx: 0 }], [shuts + 1, { o: 0 }]]);
    track(roll, [[400, { y: -sheetTall }, IN], [900, { y: 0 }], [901, { r: 90, s: 0.5 }, OUT], [2900, { x: long }], [shuts - 260, {}, IN], [shuts, { x: 0 }], [shuts + 1, { o: 0 }]]);
    const book = p.prop(svg('0 0 60 44', '<path d="M4 6 H56 V40 H4 Z" fill="#a8283c" stroke="#4a0c18" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 11 H50 V35 H10 Z" fill="none" stroke="#e8b84c" stroke-width="1.8"/><path d="M22 23 C22 17 38 17 38 23 Z M20 26 H40" stroke="#e8b84c" stroke-width="2.2" fill="none" stroke-linecap="round"/>'), catX, size * 0.5, size * 0.37, foot - size * 0.02);
    track(book, [[shuts + 180, { sx: 0.1, o: 0 }], [shuts + 200, { o: 1 }, OUT], [shuts + 420, { sx: 1.05 }], [shuts + 520, { sx: 1 }], [points + 1500, {}, IN], [points + 1800, { y: h * 0.4 }]]);
    // The table is laid with it. With all of it.
    const desk = phone ? w * 0.94 : h * 1.3;
    const deskX = phone ? mid : mid + h * 0.12;
    const table = p.prop('<svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 0 H296 L300 60 H0 Z" fill="#fffaf0" stroke="#8a7a6c" stroke-width="2"/><path d="M0 44 C20 52 30 40 50 48 C70 56 90 42 110 48 C130 56 150 42 170 48 C190 56 210 42 230 48 C250 56 270 42 300 48" fill="none" stroke="#d8344c" stroke-width="3"/></svg>', deskX, desk, h * 0.11, p.floor);
    track(table, [[points + 1000, { y: h * 0.3 }, OUT], [points + 1450, { y: 0 }]]);
    const plate = (food: string) => svg('0 0 60 50', `${food}<path d="M2 40 H58 C54 48 44 49 30 49 C16 49 6 48 2 40 Z" fill="#f4f6fa" stroke="#6a7084" stroke-width="1.8"/>`);
    const dishes = [
      '<path d="M10 40 C10 14 50 14 50 40 Z" fill="#f0b04c" stroke="#7a4810" stroke-width="2"/><path d="M8 36 H52" stroke="#5ca84c" stroke-width="5"/><path d="M16 26 l3 1 M28 21 l3 1 M40 27 l3 1" stroke="#fff3d0" stroke-width="2.4" stroke-linecap="round"/>',
      '<path d="M14 40 C10 20 24 24 30 6 C36 24 50 20 46 40 Z" fill="#f8c8d8" stroke="#8a3c5c" stroke-width="2" stroke-linejoin="round"/><circle cx="30" cy="6" r="5" fill="#e0304c" stroke="#5c0c1c" stroke-width="1.6"/>',
      '<path d="M4 34 C14 20 40 20 48 34 L58 24 V44 L48 36 C40 46 14 46 4 34 Z" fill="#8ab4cc" stroke="#28485c" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="32" r="2" fill="#17120f"/>',
      '<path d="M8 40 L30 8 L52 40 Z" fill="#ffd45c" stroke="#8a5c10" stroke-width="2" stroke-linejoin="round"/><circle cx="26" cy="28" r="4" fill="#d8344c"/><circle cx="36" cy="34" r="4" fill="#d8344c"/><path d="M30 8 L52 40" stroke="#c88a3c" stroke-width="5"/>',
      '<path d="M12 40 V26 H48 V40 Z M16 26 V14 H44 V26 Z" fill="#7a4428" stroke="#3a1c0c" stroke-width="2"/><path d="M12 28 C18 34 22 26 28 31 C34 36 40 26 48 30 M16 16 C22 22 28 14 34 19 C38 22 42 16 44 17" fill="none" stroke="#fff3e0" stroke-width="3.4"/>',
    ];
    const lay = points + 1500;
    const rowOne = phone ? 4 : 6;
    const each = Math.min((desk * (phone ? 0.6 : 0.62)) / rowOne, h * 0.17);
    const leftEdge = phone ? catX + size * 0.26 : catX + size * 0.5;
    const spots = [rowOne, rowOne - 1, rowOne - 2, 1].flatMap((count, level) => range(count, (one) => ({ x: leftEdge + ((one + (rowOne - count) / 2) + 0.5) * each, level })));
    for (const [index, { x, level }] of spots.entries()) {
      const dish = p.prop(plate(dishes[(index * 2 + level) % 5]!), x, each * 1.02, each * 0.85, p.floor - h * 0.105 - level * each * 0.62);
      dish.style.zIndex = String(5 - level);
      const at = lay + index * (phone ? 170 : 130);
      track(dish, [[at, { x: w * 0.6, y: -h * 0.3, r: 60, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 200, { x: w * 0.1, y: -h * 0.12, r: 12 }, IN], [at + 340, { x: 0, y: 0, r: 0 }], [at + 390, { sy: 0.88 }], [at + 470, { sy: 1 }]]);
      if (index % 2 === 0) p.say('tok', at + 340);
    }
    p.say('swish', 500, 1100, shuts - 200);
    p.voice('chitter', 1900, 0.8, 0.4);
    p.say('stamp', shuts + 260);
    p.voice('meow1', points + 50, 1.1);
    p.voice('trill2', 9000, 1);
  }],
  show: { shapes: ['paper', 'star', 'heart'], colors: ['#e0405c', '#ffd45c', '#f0a8c0', '#3c9cc8'] },
};
export default day;
