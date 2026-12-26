/** Penguin Awareness Day: penguins toboggan down the tilted, iced board; one pebble is offered, and a ring of nests is laid. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** On its belly, 100 x 44, the bill to the right. */
const SLIDER = svg('0 0 100 44', '<path d="M4 34 L-8 28 L-4 38 L-10 42 L8 40 Z" fill="#f2a02c" stroke="#8a5210" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 36 C8 14 36 6 62 8 C76 0 94 6 94 20 C94 34 78 42 54 42 C30 43 10 43 6 36 Z" fill="#22303c" stroke="#0e161d" stroke-width="2"/><path d="M12 38 C30 26 62 32 80 28 C82 36 66 41 48 41 C30 42 16 42 12 38 Z" fill="#ffffff"/><path d="M92 18 L106 22 L92 25 Z" fill="#f2a02c" stroke="#8a5210" stroke-width="1.4" stroke-linejoin="round"/><circle cx="82" cy="15" r="3" fill="#fff"/><circle cx="83" cy="15" r="1.7" fill="#0e161d"/><path d="M46 14 C36 2 20 -4 14 0 C18 10 30 18 42 22 Z" fill="#2c3d4b" stroke="#0e161d" stroke-width="2" stroke-linejoin="round"/>');
/** Upright, 50 x 70. A pebble can be under its bill. */
const penguin = (pebble = false): string => svg('0 0 50 70', `<path d="M14 66 l-6 4 h12 Z M36 66 l6 4 h-12 Z" fill="#f2a02c" stroke="#8a5210" stroke-width="1.4" stroke-linejoin="round"/><g class="wing"><path d="M9 30 C2 38 0 48 3 54 C8 50 11 44 12 38 Z M41 30 C48 38 50 48 47 54 C42 50 39 44 38 38 Z" fill="#2c3d4b" stroke="#0e161d" stroke-width="1.6" stroke-linejoin="round"/></g><path d="M25 2 C38 2 40 14 39 22 C46 34 46 68 25 68 C4 68 4 34 11 22 C10 14 12 2 25 2 Z" fill="#22303c" stroke="#0e161d" stroke-width="2"/><path d="M25 24 C38 24 40 38 38 50 C36 62 32 65 25 65 C18 65 14 62 12 50 C10 38 12 24 25 24 Z" fill="#ffffff"/><path d="M14 13 C16 8 23 8 25 13 C27 8 34 8 36 13 C36 20 30 22 25 22 C20 22 14 20 14 13 Z" fill="#ffffff"/><circle cx="19.5" cy="13" r="2" fill="#0e161d"/><circle cx="30.5" cy="13" r="2" fill="#0e161d"/><path d="M21 17 H29 L25 23 Z" fill="#f2a02c" stroke="#8a5210" stroke-width="1.2" stroke-linejoin="round"/>${pebble ? '<g class="gift"><ellipse cx="25" cy="25" rx="5.5" ry="4.2" fill="#9aa6ad" stroke="#4b555c" stroke-width="1.3"/></g>' : ''}`);
const NEST = svg('0 0 100 30', `${range(9, (index) => `<ellipse cx="${10 + index * 10}" cy="${17 - Math.sin((index / 8) * Math.PI) * 9}" rx="8" ry="5.6" fill="${index % 2 ? '#8b979e' : '#a9b4ba'}" stroke="#4b555c" stroke-width="1.4"/>`).join('')}${range(8, (index) => `<ellipse cx="${15 + index * 10}" cy="${19 + Math.sin((index / 7) * Math.PI) * 7}" rx="8.5" ry="6" fill="${index % 2 ? '#b8c2c7' : '#97a3aa'}" stroke="#4b555c" stroke-width="1.4"/>`).join('')}`);

const day: DayScene = {
  reload: [5000, (b) => {
    const lean = 13;
    const rad = (lean * Math.PI) / 180;
    const [cos, sin] = [Math.cos(rad), Math.sin(rad)];
    /** Where a tile stands once the board has tilted. */
    const tilt = (dx: number, dy: number) => ({ x: dx * cos - dy * sin - dx, y: dx * sin + dy * cos - dy });
    const count = 5;
    const band = b.box.height / count;
    const start = (lane: number) => 1500 + [0, 2, 4, 1, 3][lane]! * 430;
    const [tilted, cross] = [1100, 850];
    const far = b.view.width * 0.5 + b.box.width;
    for (const tile of b.tiles) {
      const lane = Math.min(count - 1, Math.floor((tile.y - b.box.top) / band));
      const at = start(lane) + ((tile.x - b.box.left) / b.box.width) * cross * 0.55 + 90;
      const { x, y } = tilt(tile.dx, tile.dy);
      const slip = far * (1.1 + b.random() * 0.3);
      const ice = document.createElement('div');
      ice.style.cssText = 'position:absolute;inset:0;z-index:5;border-radius:3px;background:linear-gradient(135deg, #ffffffd9, #bfe6f7cc 45%, #7fc0e0cc)';
      tile.el.append(ice);
      const cold = 200 + (tile.col + tile.row) * 22;
      track(ice, [[cold, { o: 0 }], [cold + 350, { o: 1 }]]);
      const spin = (b.random() - 0.5) * 240;
      track(tile.el, [[tilted - 450, {}, SOFT], [tilted, { x, y, r: lean }], [at, {}, IN], [at + 900, { x: x + slip * cos, y: y + slip * sin, r: lean + spin }], [at + 910, { o: 0 }]]);
    }
    const wide = Math.min(band * 1.5, b.box.width * 0.38);
    range(count, (lane) => {
      const y = b.box.top + band * (lane + 0.5);
      const one = b.prop(SLIDER, b.mid.x, y, wide, wide * 0.44);
      const at = start(lane);
      const [from, to] = [-(b.view.width / 2 + wide), b.view.width / 2 + wide];
      const over = (to - from) * (cross / (b.box.width * 0.9)) * 0.5 + 500;
      const { x: ox, y: oy } = tilt(0, y - b.mid.y);
      track(one, [[at - 260, { x: from, y: oy + from * sin * 0.9, r: lean, o: 0 }], [at - 250, { o: 1 }, 'cubic-bezier(0.3, 0.1, 0.8, 0.8)'], [at - 250 + over, { x: to + ox, y: oy + to * sin * 1.1 }], [at - 240 + over, { o: 0 }]]);
      b.say('skate', at);
      b.say('honk', at + 200);
    });
    b.say('crackle', 300);
    b.say('servo', 700);
  }],
  win: [8400, (p) => {
    p.sky('linear-gradient(#9fd0ea, #e8f6fc 60%, #f6fbfe)');
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 L40 24 L70 44 L120 8 L170 50 L220 30 L262 56 L320 14 L370 46 L400 30 V100 H0 Z" fill="#cbe7f4" stroke="#a3cfe2" stroke-width="1.5"/></svg>', p.width / 2, p.width, p.room * 0.3, p.floor - p.room * 0.52);
    p.prop('', p.width / 2, p.width, p.room * 0.54).style.background = 'linear-gradient(#ffffff, #dcf0f8)';
    const count = 8;
    const [rx, ry] = [Math.min(p.width * 0.36, p.room * 0.72), p.room * 0.19];
    const [cx, cy] = [p.width / 2, p.floor - p.room * 0.31];
    const high = Math.min(p.room * 0.28, p.width * 0.2);
    const lay = (turn: number) => 2700 + turn * 330;
    // Far ones first, so that the near ones stand before them. The first to be asked is the one in front.
    const places = range(count, (index) => ({ turn: index, angle: Math.PI / 2 + (index / count) * Math.PI * 2 })).sort((one, two) => Math.sin(one.angle) - Math.sin(two.angle));
    for (const { turn, angle } of places) {
      const depth = 0.78 + (Math.sin(angle) + 1) * 0.14;
      const tall = high * depth;
      const [x, foot] = [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry + tall * 0.12];
      const at = turn === 0 ? 1900 : lay(turn);
      const nest = p.prop(NEST, x, tall * 1.06, tall * 0.32, foot + tall * 0.13);
      track(nest, [[at, { s: 0 }, 'cubic-bezier(0.2, 1.7, 0.4, 1)'], [at + 360, { s: 1 }]]);
      for (const side of [-1, 1]) {
        const one = p.prop(penguin(turn === 0 && side < 0), x + side * tall * 0.26, tall * 0.71, tall, foot);
        const away = side * p.width * 0.62;
        const from = turn === 0 ? (side < 0 ? 300 : 100) : at - 700;
        const steps: Key[] = range(6, (step): Key => [from + step * 130, { x: away * (1 - step / 5), r: step === 5 ? 0 : step % 2 ? 9 : -9 }]);
        if (turn === 0) {
          track(one, side < 0
            ? [...steps, [1150, {}, SOFT], [1450, { r: 13 }], [1750, {}, SOFT], [1950, { r: 0 }], ...range(7, (beat): Key => [5600 + beat * 180, { y: beat % 2 ? -tall * 0.09 : 0 }, SOFT])]
            : [...steps, [1700, {}, OUT], [1800, { y: -tall * 0.14 }, IN], [1920, { y: 0 }], ...range(7, (beat): Key => [5650 + beat * 180, { y: beat % 2 ? -tall * 0.09 : 0 }, SOFT])]);
          const gift = one.querySelector('.gift');
          if (gift) track(gift, [[1500, {}, IN], [1880, { x: 16, y: 34 }], [1900, { o: 0 }]]);
        } else track(one, [...steps, ...range(7, (beat): Key => [5600 + turn * 40 + beat * 180, { y: beat % 2 ? -tall * 0.09 : 0 }, SOFT])]);
      }
      p.say('tok', at + 60);
    }
    range(18, (index) => {
      const flake = p.prop('', p.width * ((index + 0.5) / 18), 5, 5, 0);
      flake.style.cssText += ';border-radius:50%;background:#ffffff';
      track(flake, [[index * 170, { y: -10 }], [index * 170 + 4300, { y: p.floor + 10, x: (p.random() - 0.5) * 90 }]]);
    });
    p.say('honk', 1800, 5600, 5900, 6200);
  }],
  show: { shapes: ['flake', 'heart', 'star'], colors: ['#ffffff', '#9fd0ea', '#f2a02c', '#22303c'], sounds: ['honk'] },
};
export default day;
