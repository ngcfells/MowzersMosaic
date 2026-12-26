/** Bird Day: birds land on the board as on a wire until there is one too many; a cat keeps quite still, and they perch on it. */
import { IN, OUT, SOFT, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const BIRDS = [['#4d86c4', '#f3e3c8'], ['#d9553d', '#f6d3b8'], ['#e2b33c', '#fff3cf'], ['#5f9a5b', '#e8f2cf'], ['#8a6fb8', '#efe6fa']] as const;
/** A small round bird from the front, 40 x 40, with its feet at the foot of the box. */
const bird = (index: number): string => {
  const [color, breast] = BIRDS[index % BIRDS.length]!;
  return svg('0 0 40 40', `<g class="wings"><path d="M9 20 C-4 14 -6 24 6 30 Z M31 20 C44 14 46 24 34 30 Z" fill="${color}" stroke="#2b2420" stroke-width="1.3"/></g><path d="M15 37 v3 M25 37 v3" stroke="#d98a2b" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="20" cy="22" rx="14" ry="16" fill="${color}" stroke="#2b2420" stroke-width="1.6"/><ellipse cx="20" cy="28" rx="9" ry="9" fill="${breast}"/><circle cx="14.6" cy="16" r="2.3" fill="#17120f"/><circle cx="25.4" cy="16" r="2.3" fill="#17120f"/><path d="M17 19 h6 l-3 5 Z" fill="#f0a52c" stroke="#8a5a14" stroke-width="0.8"/>`);
};
const flap = (element: Element, from: number, to: number) => track(element, range(Math.max(2, Math.round((to - from) / 90)), (index): Key => [from + index * 90, { sy: index % 2 ? 0.2 : 1.1 }]).concat([[to + 60, { sy: 1 }]]));

const day: DayScene = {
  reload: [5100, (b) => {
    const count = 7;
    const half = b.box.width / 2;
    const deep = b.box.height * 0.055;
    const lands = range(count, (index) => 500 + index * 370);
    const snap = lands.at(-1)! + 420;
    // The board hangs lower with each that lands, most in the middle, like a wire.
    const sag = (x: number) => 1 - (x / half) ** 2 * 0.85;
    for (const tile of b.tiles) {
      const keys: Key[] = [[lands[0]!, {}, OUT]];
      for (const [index, at] of lands.entries()) {
        const low = deep * (index + 1) * sag(tile.dx) * (0.6 + 0.4 * (1 - tile.row / b.rows));
        if (index > 0) keys.push([at, {}, OUT]);
        keys.push([at + 90, { y: low * 1.12 }], [at + 230, { y: low }]);
      }
      const far = b.box.height * (0.9 + b.random() * 0.9);
      const late = snap + (1 - sag(tile.dx)) * 160;
      keys.push([late, {}, OUT], [late + 480, { y: -far, x: tile.dx * 0.9, r: (b.random() - 0.5) * 300 }, IN], [late + 1050, { y: -far * 1.2 - 200, x: tile.dx * 1.4, o: 0 }]);
      track(tile.el, keys);
    }
    const size = Math.min(b.box.width / 5, 78);
    const places = [0.5, 0.2, 0.8, 0.36, 0.65, 0.07, 0.93];
    for (const [index, at] of lands.entries()) {
      const x = b.box.left + b.box.width * places[index]!;
      const big = index === count - 1 ? 1.25 : 1;
      const one = b.prop(bird(index), x, b.box.top - (size * big) / 2 + 3, size * big);
      const keys: Key[] = [[at - 420, { x: (x - b.mid.x) * 0.9, y: -b.box.height * 0.4, o: 1 }, SOFT], [at, { x: 0, y: deep * index * sag(x - b.mid.x) }]];
      for (let later = index; later < count; later += 1) keys.push([lands[later]! + 90, { y: deep * (later + 1) * sag(x - b.mid.x) }], [lands[later]! + 230, {}]);
      keys.push([snap + 60, {}, OUT], [snap + 900, { x: (x - b.mid.x) * 2, y: -b.view.height, r: (index - 3) * 20 }]);
      track(one, keys);
      flap(one.querySelector('.wings')!, at - 420, at + 60);
    }
    b.say('cheep', ...lands);
    b.say('twang', snap + 40);
  }],
  win: [8200, (p) => {
    p.sky('linear-gradient(#a9cfe8, #f2f8fc)');
    p.prop(hills('#ffffff', '#d9e8f4'), p.width / 2, p.width * 1.02, p.room * 0.3);
    const high = Math.min(p.room * 0.72, p.width * 0.5);
    const x = p.width * 0.42;
    const feeder = Math.min(p.room * 0.94, p.width * 0.6);
    const post = p.prop(svg('0 0 60 110', '<path d="M30 108 V44" stroke="#6b4522" stroke-width="5"/><path d="M8 44 H52 V38 H8 Z" fill="#8a5a33" stroke="#4d2f17" stroke-width="1.6"/><path d="M4 18 L30 2 L56 18 Z" fill="#a5484a" stroke="#5c2222" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 18 V38 M47 18 V38" stroke="#6b4522" stroke-width="3"/><g class="seed"><path d="M15 38 C20 26 40 26 45 38 Z" fill="#e2b85c" stroke="#8a6431" stroke-width="1.2"/></g><path d="M4 18 C16 8 24 5 30 2 C38 5 48 10 56 18 C50 15 44 17 38 14 C32 17 26 13 20 16 C14 14 10 18 4 18 Z" fill="#ffffff"/>'), Math.min(p.width * 0.8, x + high * 0.95), feeder * 0.54, feeder);
    const seed = post.querySelector<SVGElement>('.seed')!;
    seed.style.transformOrigin = '30px 38px';
    track(seed, [[900, { sy: 0 }, OUT], [1700, { sy: 1 }]]);
    const cat = p.cat(0, x, high, p.floor, '', 'calm');
    // It has filled the feeder, sits down, and from then on does not move a whisker.
    track(cat, [[200, { x: high * 0.42 }], [1700, { r: 7 }, SOFT], [2500, { x: 0, r: 0, sy: 0.96 }], [2700, { sy: 1 }]]);
    const size = high * 0.23;
    const unit = high / 64;
    const spots = [[25, 4], [9, 7], [41, 7], [11, 43], [39, 43], [25, -8], [14, 61], [36, 61]] as const;
    for (const [index, [left, top]] of spots.entries()) {
      const [bx, by] = [x + (left - 25) * unit, p.floor - high + top * unit + 2];
      const one = p.prop(bird(index + 1), bx, size, size, by);
      const at = 2900 + index * 420;
      const way = index % 2 ? 1 : -1;
      track(one, [[at - 1, { x: way * p.width * 0.7, y: -p.room * 0.5, o: 0 }], [at, { o: 1 }], [at + 420, { x: way * p.width * 0.22, y: -p.room * 0.12 }, SOFT], [at + 820, { x: 0, y: -6 }], [at + 900, { y: 0 }], [at + 1300, { r: -9 }], [at + 1420, { r: 9 }], [at + 1540, { r: 0 }]]);
      flap(one.querySelector('.wings')!, at, at + 880);
      p.say('cheep', at + 850);
    }
    range(16, (index) => {
      const flake = p.prop('', p.width * ((index + 0.5) / 16), 5, 5, 0);
      flake.style.cssText += ';border-radius:50%;background:#fff';
      track(flake, [[index * 230, { y: -10 }], [index * 230 + 4200, { y: p.floor + 10, x: (p.random() - 0.5) * 80 }]]);
    });
    p.voice('purr', 6400, 1, 0.5);
  }],
  show: { shapes: ['leaf', 'heart', 'star'], colors: ['#4d86c4', '#d9553d', '#e2b33c', '#ffffff'], sounds: ['cheep'] },
};
export default day;
