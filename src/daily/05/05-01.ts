/** May Day: flower chains are linked from square to square, and the chain is drawn away; baskets are left on doorsteps, bells rung, and whoever left them runs and hides. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const TINTS = ['#f2a0c0', '#ffd45c', '#fffaf0', '#b48ae0', '#ff8a6a'];
const BLOOM = (tint: string) => svg('0 0 40 40', `<g fill="${tint}" stroke="#5c3a4a" stroke-width="1.6">${range(6, (one) => `<ellipse cx="20" cy="9.5" rx="6" ry="8.5" transform="rotate(${one * 60} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="6" fill="#f0a830" stroke="#7a4a10" stroke-width="1.6"/>`);
const BASKET = svg('0 0 50 50', `<path d="M10 26 C10 0 40 0 40 26" fill="none" stroke="#7a4c20" stroke-width="3.4"/>${[[14, 22, 0], [25, 17, 1], [36, 22, 3], [20, 26, 2], [31, 27, 4]].map(([x, y, tint]) => `<circle cx="${x}" cy="${y}" r="6.4" fill="${TINTS[tint!]}" stroke="#5c3a4a" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="2.2" fill="#f0a830"/>`).join('')}<path d="M6 28 H44 L39 48 H11 Z" fill="#d8a45c" stroke="#7a4c20" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 35 H42 M10 42 H40 M17 28 L19 48 M25 28 V48 M33 28 L31 48" stroke="#a8743c" stroke-width="1.6"/>`);

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, right, top } = b.box;
    // One chain, to and fro over the rows; its end is at the foot of the board.
    const place = (row: number, col: number) => (row % 2 ? b.cols - 1 - col : col) + row * b.cols;
    const whole = b.rows * b.cols;
    const link = 1500 / whole;
    const [start, span] = [2550, 2700];
    const lastWay = (b.rows - 1) % 2 ? -1 : 1;
    const out = (lastWay > 0 ? b.view.width - left : right) + b.size * 2;
    const size = b.size;
    for (const tile of b.tiles) {
      const index = place(tile.row, tile.col);
      const at = 450 + index * link;
      const string = cover(tile, 'inset:41% -14%;background:#5c9a4c;border-radius:3px;z-index:4');
      const bloom = cover(tile, 'inset:-9%', BLOOM(TINTS[(index * 3 + tile.row) % 5]!));
      track(string, [[at, { o: 0 }], [at + 120, { o: 1 }]]);
      track(bloom, [[at, { s: 0, r: -90 }, OUT], [at + 260, { s: 1.12, r: 8 }, SOFT], [at + 380, { s: 1, r: 0 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at + 200, { o: 1 }], [at + 450, { o: 0 }]]);
      // Then it is pulled by its end, slowly and then not: each flower goes the way of the ones before it.
      const from = index * size;
      const most = whole * size + out;
      const when = (way: number) => start + span * Math.sqrt(way / most);
      const keys: Key[] = [[start, { x: 0, y: 0 }]];
      for (let row = tile.row; row < b.rows; row += 1) {
        const edge = row % 2 ? 0 : b.cols - 1;
        const x = left + (edge + 0.5) * size - tile.x;
        const y = top + (row + 0.5) * size - tile.y;
        const far = ((row + 1) * b.cols - 1) * size - from;
        const last = row === b.rows - 1;
        if (last) keys.push([when(far + out), { x: x + lastWay * out, y }]);
        else {
          if (far > 0) keys.push([when(far), { x, y }]);
          keys.push([when(far + size), { x, y: y + size }]);
        }
      }
      track(tile.el, keys);
    }
    b.say('pluck', 500, 900, 1300, 1700);
    b.say('jingle', 2100);
    b.say('swish', 2700, 3500);
    b.say('whoosh', 4300);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#a8dcf4, #e8f6e4)');
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    const doors = phone ? 2 : 3;
    const foot = p.floor - h * 0.09;
    const wide = Math.min(w / doors, h * 0.62);
    const first = w / 2 - ((doors - 1) / 2) * (w / doors);
    p.prop('', w / 2, w, h * 0.13).style.background = 'linear-gradient(#d8cdb8, #b8a88c)';
    const door = Math.min(h * 0.42, wide * 0.62);
    const size = door * 0.62;
    const each = phone ? 3900 : 2700;
    const run: Key[] = [];
    const hidden: Key[] = [];
    let was = -size;
    const spots = range(doors, (index) => first + index * (w / doors) - (phone ? wide * 0.12 : wide * 0.08));
    const bushes = spots.map((x) => x + wide * 0.46);
    for (const [index, x] of spots.entries()) {
      const walls = ['#f4d8b0', '#c8dcec', '#f0c4c4'][index]!;
      const house = p.prop(svg('0 0 100 130', `<path d="M4 130 V40 H96 V130 Z" fill="${walls}" stroke="#5c4a3c" stroke-width="2"/><path d="M-4 42 L50 4 L104 42 Z" fill="${['#b0583c', '#5c6c8c', '#7a5a8c'][index]}" stroke="#4a3428" stroke-width="2.4" stroke-linejoin="round"/><path d="M70 60 H88 V80 H70 Z" fill="#bfe4f0" stroke="#5c4a3c" stroke-width="2"/><path d="M79 60 V80 M70 70 H88" stroke="#5c4a3c" stroke-width="1.6"/>`), x, wide * 0.86, wide * 1.118, foot);
      house.style.zIndex = '0';
      p.prop('', x - wide * 0.1, door * 0.56, door, foot).style.cssText += ';background:#3c2c28;border-radius:50% 50% 0 0 / 22% 22% 0 0';
      const at = 300 + index * each;
      const [puts, rings, hides] = [at + 850, at + 1150, at + 1650];
      const opens = hides + (phone ? 350 : 150);
      const doorX = x - wide * 0.1;
      const cat = p.prop(catSitSvg([5, 3, 2][index]!, 'happy'), doorX, size * 0.66, size * 0.84, foot);
      track(cat, [[opens, { o: 0, y: 4 }], [opens + 60, { o: 1 }, OUT], [opens + 420, { y: 0 }, SOFT], [opens + 800, { r: -6 }, SOFT], [opens + 1150, { r: 5 }, SOFT], [opens + 1500, { r: 0 }]]);
      const panel = p.prop(svg('0 0 56 100', `<path d="M2 100 V24 C2 -6 54 -6 54 24 V100 Z" fill="${['#4c8a6c', '#c8583c', '#4c6ca8'][index]}" stroke="#2c2420" stroke-width="2.6"/><path d="M12 92 V58 H44 V92 Z M12 48 V28 C12 12 44 12 44 28 V48 Z" fill="none" stroke="#2c2420" stroke-width="1.8" opacity="0.6"/><circle cx="46" cy="54" r="3" fill="#ffd45c" stroke="#6a4810" stroke-width="1.2"/>`), doorX, door * 0.56, door, foot);
      panel.style.transformOrigin = '0 50%';
      track(panel, [[opens - 150, { ry: 0 }, OUT], [opens + 250, { ry: -112 }]]);
      const bell = p.prop(svg('0 0 24 40', '<path d="M12 0 V14" stroke="#5c4a3c" stroke-width="2"/><path d="M4 30 C4 12 20 12 20 30 Z" fill="#ffd45c" stroke="#6a4810" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="32" r="3" fill="#a87420"/>'), doorX + door * 0.4, door * 0.15, door * 0.25, foot - door * 0.6);
      bell.style.transformOrigin = '50% 0';
      track(bell, [[rings, { r: 0 }], ...range(6, (one): Key => [rings + 80 + one * 90, { r: one % 2 ? -28 : 28 }, SOFT]), [rings + 700, { r: 0 }]]);
      const basket = p.prop(BASKET, doorX + door * 0.05, size * 0.5, size * 0.5, foot + h * 0.02);
      track(basket, [[puts, { o: 0 }], [puts + 10, { o: 1, y: -size * 0.16 }, IN], [puts + 140, { y: 0 }]]);
      p.say('jingle', rings);
      p.say('hop', puts + 120);
      p.voice(['trill1', 'meow2', 'trill2'][index] as 'trill1', opens + 300, 1.1);
      // To the door, along to the bush, and down behind it.
      const stop = doorX - door * 0.36;
      const steps = (from: number, to: number, begin: number, end: number): Key[] => range(6, (one): Key => [begin + ((one + 1) / 6) * (end - begin), { x: from + ((to - from) * (one + 1)) / 6, y: one % 2 ? 0 : -h * 0.02 }]);
      run.push([at, { x: was, y: 0 }], ...steps(was, stop, at, puts), [rings - 60, { r: 0 }, OUT], [rings + 60, { r: -14 }], [rings + 180, { r: 0 }], ...steps(stop, bushes[index]!, rings + 200, hides));
      hidden.push([puts - 1, { o: 1 }], [puts, { o: 0 }], ...(index < doors - 1 ? [[at + each - 1, {}], [at + each, { o: 1 }]] as Key[] : []));
      was = bushes[index]!;
    }
    const cat = p.prop(sideSvg(0), 0, size * 0.95, size * 0.57, foot + h * 0.02);
    const carried = document.createElement('div');
    carried.style.cssText = 'position:absolute;left:74%;top:34%;width:44%;height:74%';
    carried.innerHTML = BASKET;
    cat.append(carried);
    track(cat, run);
    track(carried, hidden);
    for (const [index, x] of bushes.entries()) {
      const bush = p.prop(svg('0 0 100 60', `<path d="M6 60 C-6 40 8 24 22 28 C24 8 50 4 58 18 C74 6 96 20 90 36 C102 42 100 56 94 60 Z" fill="#5ca858" stroke="#2c5c30" stroke-width="2.4" stroke-linejoin="round"/>${[[24, 42], [44, 26], [62, 44], [80, 34]].map(([cx, cy], one) => `<circle cx="${cx}" cy="${cy}" r="4" fill="${TINTS[(one + index) % 5]}"/>`).join('')}`), x, size * 1.15, size * 0.72, foot + h * 0.035);
      const at = 300 + index * each + 1650;
      track(bush, [[at - 40, { r: 0 }], ...range(5, (one): Key => [at + 60 + one * 80, { r: one % 2 ? -3 : 3 }]), [at + 520, { r: 0 }]]);
      p.say('swish', at);
    }
    // And behind the last bush there was a basket already.
    const end = 300 + (doors - 1) * each + 1650;
    const own = p.prop(BASKET, bushes.at(-1)!, size * 0.5, size * 0.5, foot - size * 0.52);
    track(own, [[end + 1700, { y: size * 0.5, o: 0 }], [end + 1710, { o: 1 }, OUT], [end + 2000, { y: -size * 0.08 }, SOFT], [end + 2200, { y: 0 }]]);
    p.voice('meow3', end + 1950, 1.2);
  }],
  show: { shapes: ['flower', 'petal', 'leaf'], colors: TINTS },
};
export default day;
