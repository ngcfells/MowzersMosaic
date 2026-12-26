/** Belly Laugh Day: one tile giggles and the whole board catches it; a feather finds a row of solemn cats. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const LAUGH = svg('0 0 40 40', '<path d="M9 14 q4 -5 8 0 M23 14 q4 -5 8 0" fill="none" stroke="#fff8e2" stroke-width="3" stroke-linecap="round"/><path d="M9 20 H31 C31 34 9 34 9 20 Z" fill="#fff8e2"/><path d="M14 27 C18 24 24 25 26 28 C22 31 17 30 14 27 Z" fill="#e8685c"/>');
const ha = (word: string, color: string): string => svg('0 0 60 34', `<text x="30" y="27" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="30" fill="${color}" stroke="#fffaf0" stroke-width="5" paint-order="stroke">${word}</text>`);

const day: DayScene = {
  reload: [5000, (b) => {
    const first = b.tiles[Math.floor(b.tiles.length * 0.62)]!;
    const far = Math.max(...b.tiles.map((tile) => Math.hypot(tile.x - first.x, tile.y - first.y))) || 1;
    const off = 3500;
    for (const tile of b.tiles) {
      const part = Math.hypot(tile.x - first.x, tile.y - first.y) / far;
      const at = tile === first ? 400 : 1250 + part ** 0.7 * 1500;
      const smile = document.createElement('div');
      smile.style.cssText = 'position:absolute;inset:0;z-index:5;background:#7a6650;border-radius:3px';
      smile.innerHTML = LAUGH;
      smile.firstElementChild!.setAttribute('style', 'width:100%;height:100%;display:block');
      tile.el.append(smile);
      track(smile, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 160, { s: 1 }]]);
      const gone = off + b.random() * 500;
      const keys: Key[] = [];
      const beat = 78 + b.random() * 30;
      for (let time = at; time < gone - 20; time += beat) {
        const hard = Math.min(1, 0.25 + (time - at) / 2000);
        const up = keys.length % 2;
        keys.push([time, { y: up ? -b.size * 0.24 * hard : 0, r: up ? (keys.length % 4 === 1 ? 9 : -9) * hard : 0, sy: up ? 1.04 : 0.94 }]);
      }
      keys.push([gone, { sy: 0.8 }, OUT], [gone + 280, { sy: 1, y: -b.size * (1.5 + b.random() * 2), x: tile.dx * 0.25, r: (b.random() - 0.5) * 120 }, IN], [gone + 950, { y: b.view.height - tile.y + b.size * 2, x: tile.dx * 0.8, r: (b.random() - 0.5) * 700 }]);
      track(tile.el, keys);
    }
    const colors = ['#c8453d', '#2f7fae', '#5d8a3c', '#d98a2b'];
    range(9, (index) => {
      const size = Math.min(b.box.width * 0.24, 86);
      const one = b.prop(ha(index % 3 === 2 ? 'HO' : 'HA', colors[index % 4]!), b.box.left + b.box.width * (0.14 + ((index * 5) % 9) * 0.09), b.box.top + b.box.height * (0.2 + ((index * 4) % 9) * 0.08), size, size * 0.57);
      const at = 1700 + index * 210;
      track(one, [[at, { s: 0, r: -12 }, 'cubic-bezier(0.2, 1.8, 0.4, 1)'], [at + 220, { s: 1, r: index % 2 ? 9 : -9 }], [at + 620, { y: -size * 0.4, o: 0 }]]);
    });
    b.voice('snicker', 420, 1.3, 0.4);
    b.voice('snicker', 1500, 1, 0.5);
    b.voice('chitter', 2400, 1, 0.4);
    b.say('hop', ...range(9, (index) => 1700 + index * 210));
    b.say('rattle', 3500);
  }],
  win: [8200, (p) => {
    p.sky('linear-gradient(#ffe9b8 0 74%, #d9a566 74%)');
    const count = Math.max(4, Math.min(8, Math.floor(p.width / 92)));
    const step = p.width / count;
    const high = Math.min(p.room * 0.5, step * 1.24);
    const foot = p.floor - p.room * 0.07;
    const each = Math.min(620, 3600 / count);
    const reach = (index: number) => 1300 + index * each;
    const all = reach(count) + 150;
    range(count, (index) => {
      const x = step * (index + 0.5);
      const at = reach(index) + 120;
      const solemn = p.cat(index, x, high, foot, '', 'calm');
      const merry = p.cat(index, x, high, foot, '', 'happy');
      // It holds out for a moment, its cheeks fill, and then.
      const hold: Key[] = [[at, { sx: 1 }], [at + 90, { x: -3 }], [at + 170, { x: 3 }], [at + 250, { x: 0, sx: 1.12 }]];
      track(solemn, [[0, { o: 1 }], ...hold, [at + 390, {}], [at + 400, { o: 0 }]]);
      const laugh: Key[] = [];
      for (let time = at + 400; time < 7700; time += 105) {
        const up = laugh.length % 2;
        const big = time > all ? 1 : 0.5;
        laugh.push([time, { y: up ? -high * 0.1 * big : 0, sy: up ? 1.03 : 0.92, r: laugh.length % 8 < 4 ? 5 * big : -5 * big }]);
      }
      track(merry, [[0, { o: 0 }], [at + 390, {}], [at + 399, { o: 1 }], ...laugh]);
      p.voice(index % 2 ? 'snicker' : 'chitter', at + 400, 0.9 + (index % 3) * 0.15, 0.4);
    });
    // The feather goes along the row under their chins.
    const size = high * 0.8;
    const feather = p.prop(svg('0 0 40 90', '<path d="M20 90 C19 60 20 40 24 8" fill="none" stroke="#7a3f5c" stroke-width="2.6" stroke-linecap="round"/><path d="M19 66 C4 58 2 30 24 2 C40 22 36 54 20 66 Z" fill="#ff8fb4" stroke="#a5446c" stroke-width="2" stroke-linejoin="round"/><path d="M20 60 C20 40 22 24 24 10 M20 54 L10 46 M20 44 L10 34 M22 34 L14 24 M20 54 L31 46 M21 44 L32 34 M22 34 L31 24" fill="none" stroke="#a5446c" stroke-width="1.3"/>'), step / 2, size * 0.44, size, foot - high * 0.1);
    feather.style.transformOrigin = '50% 90%';
    const path: Key[] = [[500, { x: -step * 1.6, y: -high, r: 60 }, SOFT], [1150, { x: -step * 0.4, y: -high * 0.12, r: 20 }]];
    range(count, (index) => {
      const at = reach(index);
      path.push([at, { x: (index - 0.12) * step, y: 0, r: -18 }], [at + each * 0.25, { r: 18 }], [at + each * 0.5, { r: -18 }], [at + each * 0.75, { r: 18 }]);
    });
    path.push([all + 200, { x: count * step, y: -high * 0.6, r: 40 }, SOFT], [all + 900, { x: p.width / 2 - step / 2, y: -p.room * 0.5, r: -30 }, SOFT], [all + 1700, { x: p.width / 2 - step / 2 + 30, y: -p.room * 0.4, r: 30 }, SOFT], [all + 2500, { x: p.width / 2 - step / 2 - 30, y: -p.room * 0.3, r: -30 }]);
    track(feather, path);
    p.say('swish', 700, 1300);
  }],
  show: { shapes: ['petal', 'star', 'heart'], colors: ['#ff8fb4', '#ffe27a', '#2f7fae', '#5d8a3c'], sounds: ['hop'] },
};
export default day;
