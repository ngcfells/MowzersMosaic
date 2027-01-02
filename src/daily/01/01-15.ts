/** Hat Day: a magician's hat goes over the tiles, and under it there is nothing; a cat puts hat upon hat until the stack bows. */
import { MOWZER } from '../../ui/pets';
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const TOP_HAT = '<ellipse cx="50" cy="72" rx="48" ry="9" fill="#17161a" stroke="#000" stroke-width="2"/><path d="M20 70 C22 40 18 22 16 6 C30 0 70 0 84 6 C82 22 78 40 80 70 C70 77 30 77 20 70 Z" fill="#24232a" stroke="#000" stroke-width="2.4"/><path d="M20 66 C30 73 70 73 80 66 L80.6 54 C70 60 30 60 19.6 54 Z" fill="#c8372d"/><path d="M28 14 V46" stroke="#5a5866" stroke-width="5" stroke-linecap="round"/>';
/** Hats of 100 x 80, each with its brim at the foot. */
const HATS = [
  TOP_HAT,
  '<ellipse cx="50" cy="70" rx="49" ry="10" fill="#e2bd6b" stroke="#7d5a1c" stroke-width="2.4"/><path d="M22 68 C22 24 78 24 78 68 C68 76 32 76 22 68 Z" fill="#efcf86" stroke="#7d5a1c" stroke-width="2.4"/><path d="M22 64 C32 72 68 72 78 64 V54 C68 61 32 61 22 54 Z" fill="#3f7fc0"/>',
  '<path d="M14 78 C12 40 34 26 50 26 C66 26 88 40 86 78 Z" fill="#d8465a" stroke="#6b1626" stroke-width="2.4"/><rect x="8" y="62" width="84" height="17" rx="8" fill="#ffe9ee" stroke="#6b1626" stroke-width="2.4"/><circle cx="50" cy="20" r="13" fill="#ffe9ee" stroke="#6b1626" stroke-width="2.4"/>',
  '<ellipse cx="50" cy="68" rx="49" ry="11" fill="#8a5a33" stroke="#43290f" stroke-width="2.4"/><path d="M24 66 C24 36 26 18 38 16 C44 15 47 21 50 21 C53 21 56 15 62 16 C74 18 76 36 76 66 C66 74 34 74 24 66 Z" fill="#a8713f" stroke="#43290f" stroke-width="2.4"/><path d="M24 62 C34 70 66 70 76 62 V54 C66 61 34 61 24 54 Z" fill="#43290f"/>',
  '<path d="M50 0 L84 76 H16 Z" fill="#4c9ad0" stroke="#1d4766" stroke-width="2.4" stroke-linejoin="round"/><g fill="#ffd86b"><circle cx="50" cy="28" r="5"/><circle cx="40" cy="50" r="5"/><circle cx="60" cy="54" r="5"/><circle cx="50" cy="69" r="4"/></g><circle cx="50" cy="3" r="7" fill="#ff7e9d" stroke="#8a2440" stroke-width="2"/>',
  '<path d="M18 76 C14 44 26 32 50 32 C74 32 86 44 82 76 Z" fill="#fffdf6" stroke="#6b6455" stroke-width="2.4"/><path d="M16 54 C-2 44 8 14 28 22 C32 2 68 2 72 22 C92 14 102 44 84 54 Z" fill="#fffdf6" stroke="#6b6455" stroke-width="2.4" stroke-linejoin="round"/>',
  '<path d="M14 72 C14 34 86 34 86 72 Z" fill="#5f9a4a" stroke="#294a1c" stroke-width="2.4"/><path d="M60 62 C84 58 104 66 104 76 C90 78 72 78 58 74 Z" fill="#457a34" stroke="#294a1c" stroke-width="2.4" stroke-linejoin="round"/><path d="M50 43 V68" stroke="#294a1c" stroke-width="2"/><circle cx="50" cy="42" r="4" fill="#294a1c"/>',
] as const;
const hat = (index: number): string => svg('0 0 100 80', HATS[index % HATS.length]!);
/** For each hat, in its own drawing: where its crown ends (what is soft or pointed goes inside the next hat), and where its brim is. */
const FITS = [[2, 72], [35, 70], [13, 74], [16, 68], [22, 73], [9, 72], [41, 70]] as const;
const fit = (index: number) => FITS[index % FITS.length]!;
/** How far over the brim of the hat beneath it a hat's own brim is: it goes down over that crown a little. */
const rise = (index: number): number => fit(index - 1)[1] - fit(index - 1)[0] - 10;

const day: DayScene = {
  reload: [5300, (b) => {
    const [cols, rows] = b.box.width > b.box.height ? [5, 3] : [3, 5];
    const [wide, high] = [b.box.width / cols, b.box.height / rows];
    const size = Math.min(wide * 1.5, high * 1.75);
    const stops = range(cols * rows, (index) => {
      const row = Math.floor(index / cols);
      const col = row % 2 ? cols - 1 - (index % cols) : index % cols;
      return { row, col, x: b.box.left + (col + 0.5) * wide, y: b.box.top + (row + 0.5) * high };
    });
    const [first, last] = [600, 4500];
    const each = (last - first) / stops.length;
    const magic = b.prop(svg('0 0 100 80', TOP_HAT), b.mid.x, b.mid.y, size, size * 0.8);
    const keys: Key[] = [[0, { x: b.box.width, y: -b.box.height, r: 60 }, OUT]];
    for (const [index, stop] of stops.entries()) {
      const at = first + index * each;
      const [x, y] = [stop.x - b.mid.x, stop.y - b.mid.y];
      keys.push([at, { x, y: y - high * 0.35, r: index % 2 ? 10 : -10 }, IN], [at + each * 0.3, { y, r: 0, sy: 0.86 }], [at + each * 0.55, { sy: 1 }, OUT]);
      for (const tile of b.tiles.filter((each_) => Math.min(cols - 1, Math.floor((each_.x - b.box.left) / wide)) === stop.col && Math.min(rows - 1, Math.floor((each_.y - b.box.top) / high)) === stop.row)) {
        track(tile.el, [[at + each * 0.15, {}, IN], [at + each * 0.4, { x: (stop.x - tile.x) * 0.7, y: (stop.y - tile.y) * 0.7, s: 0.5 }], [at + each * 0.45, { o: 0 }]]);
      }
      const puff = b.prop(svg('0 0 40 40', '<path d="M20 2 L23 16 L38 20 L23 24 L20 38 L17 24 L2 20 L17 16 Z" fill="#ffd86b"/>'), stop.x, stop.y, high * 0.5, high * 0.5, true);
      track(puff, [[at + each * 0.6, { s: 0, o: 1 }, OUT], [at + each * 1.6, { s: 1, r: 90 }], [at + each * 2.6, { s: 0, o: 0 }]]);
      if (index % 2 === 0) b.say('tok', at + each * 0.3);
    }
    keys.push([last + 100, { x: 0, y: 0, r: 0 }, SOFT], [last + 260, { r: -24, y: -12 }, SOFT], [last + 420, { r: 0, y: 0 }, IN], [5200, { y: -b.box.height * 1.3, r: 200 }]);
    track(magic, keys);
    b.say('whoosh', last + 440);
  }],
  win: [8400, (p) => {
    p.sky('linear-gradient(#f3d7e2, #d99bb5)');
    p.prop('', p.width / 2, p.width, p.room * 0.1).style.background = '#8a4d63';
    const high = Math.min(p.room * 0.42, p.width * 0.34);
    const wide = high * 0.52;
    const x = p.width / 2;
    const foot = p.floor - p.room * 0.03;
    // The brim of the first is on the head. Hats of every height follow, as many as there is room for.
    const seat = high * 0.86 - wide * 0.08;
    const unit = wide / 100;
    const seats = [0];
    while (seats.length < 9) {
      const next = seats.at(-1)! + rise(seats.length) * unit;
      if (seats.length >= 5 && seat + next + wide * 0.8 > p.room * 0.94) break;
      seats.push(next);
    }
    const count = seats.length;
    const [first, each] = [900, 560];
    const full = first + count * each;
    const cat = p.cat(MOWZER, x, high, foot);
    cat.style.transformOrigin = '50% 100%';
    const nods: Key[] = [[300, { y: high * 1.1 }, OUT], [700, { y: 0 }]];
    for (let index = 0; index < count; index += 1) nods.push([first + index * each + 280, { sy: 1 }], [first + index * each + 350, { sy: 0.97 }], [first + index * each + 470, { sy: 1 }]);
    nods.push([full + 300, { r: 0 }, SOFT], [full + 900, { r: 7 }], [full + 1500, {}, SOFT], [full + 1900, { r: 0 }]);
    track(cat, nods);
    range(count, (index) => {
      const at = first + index * each;
      const side = index % 2 ? 1 : -1;
      const own = fit(index)[1];
      // The brim's place is where the hat turns, and it is `seats` over the head.
      const one = p.prop(hat(index), x, wide, wide * 0.8, foot - seat - seats[index]! + (80 - own) * unit);
      one.style.transformOrigin = `50% ${(own / 80) * 100}%`;
      // The higher a hat sits, the farther it leans; at the bow each stands on the crown of the one beneath it, and the first on the head.
      const lean = (deg: number, body = 0) => {
        const turn = (below: number) => ((body + (deg / count) * below) * Math.PI) / 180;
        let [lx, ly] = [Math.sin(turn(0)) * seat, (1 - Math.cos(turn(0))) * seat];
        for (let below = 0; below < index; below += 1) {
          const step = seats[below + 1]! - seats[below]!;
          lx += Math.sin(turn(below)) * step;
          ly += (1 - Math.cos(turn(below))) * step;
        }
        return { x: lx, y: ly, r: body + (deg / count) * index };
      };
      track(one, [
        [at, { x: side * p.width * 0.6, y: -high * 0.5, r: side * 200, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 280, { x: 0, y: 0, r: 0 }], [at + 350, { y: 4 }], [at + 470, { y: 0 }],
        ...(index * each + first + 480 < full ? [[full, lean(0), SOFT] as const] : []),
        [full + 250, lean(-14), SOFT], [full + 900, lean(100, 7)], [full + 1500, {}, SOFT], [full + 2000, lean(-10), SOFT], [full + 2300, lean(0)],
      ]);
      p.say('tok', at + 300);
    });
    p.voice('meow', full + 950);
    p.say('squeak', full + 350);
  }],
  show: { shapes: ['star', 'paper', 'heart'], colors: ['#c8372d', '#ffd86b', '#4c9ad0', '#ffffff'] },
};
export default day;
