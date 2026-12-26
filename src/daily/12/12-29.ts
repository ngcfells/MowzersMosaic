/** Tick Tock Day: a clock's hand sweeps round the board and the hours drop off; gears turn, and a cat comes out of the cuckoo's door. */
import { IN, OUT, headSvg, range, svg, track, type DayScene } from '../season-kit-daily';

const gear = (teeth: number, color: string, line: string): string => {
  const points = range(teeth * 4, (index) => {
    const turn = ((index - 0.5) / (teeth * 4)) * Math.PI * 2;
    const far = index % 4 < 2 ? 98 : 82;
    return `${(Math.cos(turn) * far).toFixed(1)} ${(Math.sin(turn) * far).toFixed(1)}`;
  });
  return svg('-100 -100 200 200', `<path d="M${points.join('L')}Z" fill="${color}" stroke="${line}" stroke-width="4" stroke-linejoin="round"/><circle r="58" fill="none" stroke="${line}" stroke-width="4"/><g stroke="${color}" stroke-width="16">${range(5, (index) => `<path d="M0 0 V-62" transform="rotate(${index * 72})"/>`).join('')}</g><circle r="17" fill="${color}" stroke="${line}" stroke-width="4"/><circle r="5" fill="${line}"/>`);
};

const HOUSE = svg('0 0 120 130', '<path d="M60 4 L116 48 H104 V126 H16 V48 H4 Z" fill="#8a5228" stroke="#4b2911" stroke-width="3" stroke-linejoin="round"/><path d="M60 4 L116 48 L106 52 L60 16 L14 52 L4 48 Z" fill="#4f7a3a" stroke="#2c471f" stroke-width="2.4" stroke-linejoin="round"/><circle cx="60" cy="96" r="25" fill="#fff6de" stroke="#4b2911" stroke-width="3"/><g stroke="#4b2911" stroke-width="2">' + range(12, (index) => `<path d="M60 74 V78" transform="rotate(${index * 30} 60 96)"/>`).join('') + '</g><g class="hour" style="transform-origin:60px 96px"><path d="M60 98 V84" stroke="#2b1a10" stroke-width="4" stroke-linecap="round"/></g><g class="minute" style="transform-origin:60px 96px"><path d="M60 98 V78" stroke="#c8372d" stroke-width="2.6" stroke-linecap="round"/></g><rect x="42" y="28" width="36" height="36" fill="#1d0f06"/>');
const DOOR = svg('0 0 18 36', '<rect width="18" height="36" fill="#b0743c" stroke="#4b2911" stroke-width="1.6"/><circle cx="13" cy="19" r="1.6" fill="#f4c542"/>');
const SPRING = svg('0 0 20 60', '<path d="M10 60 L2 54 L18 47 L2 40 L18 33 L2 26 L18 19 L2 12 L10 4" fill="none" stroke="#8d98a1" stroke-width="3" stroke-linejoin="round"/>');

const day: DayScene = {
  reload: [5000, (b) => {
    const around = 3500;
    for (const tile of b.tiles) {
      const turn = (Math.atan2(tile.dx, -tile.dy) + Math.PI * 2) % (Math.PI * 2);
      const at = 600 + (turn / (Math.PI * 2)) * around;
      track(tile.el, [[at, {}, OUT], [at + 110, { s: 1.08, r: 7 }, IN], [at + 760, { y: b.view.height - tile.y + tile.size, r: 40 + b.random() * 50, s: 0.9 }], [at + 780, { o: 0 }]]);
    }
    const long = Math.hypot(b.box.width, b.box.height) / 2;
    const hand = b.prop(svg('-20 -100 40 200', '<path d="M-1.6 8 L-1 -78 L0 -96 L1 -78 L1.6 8 Z" fill="#c8372d" stroke="#5f1610" stroke-width="0.8"/><circle r="5" fill="#f4c542" stroke="#5f1610" stroke-width="1"/>'), b.mid.x, b.mid.y, long * 0.4, long * 2);
    // It ticks round, second by second.
    track(hand, [[150, { o: 0 }], [450, { o: 1 }], ...range(25, (index) => [600 + index * (around / 24), { r: index * 15 }, 'cubic-bezier(0.2, 1.6, 0.4, 1)'] as const), [4400, { r: 360 }], [4800, { o: 0 }]]);
    b.say('tok', ...range(12, (index) => 600 + index * (around / 12)));
  }],
  win: [7800, (p) => {
    p.sky('linear-gradient(#5b4334, #2f2018)');
    const size = Math.min(p.room, p.width * 0.8);
    const wheels = [
      { x: 0.16, y: 0.3, far: 0.23, teeth: 16, color: '#d9a441', way: 1, beat: 1 },
      { x: 0.3, y: 0.78, far: 0.17, teeth: 12, color: '#b9723a', way: -1, beat: 1.33 },
      { x: 0.84, y: 0.34, far: 0.2, teeth: 14, color: '#c98f3a', way: -1, beat: 1.14 },
      { x: 0.76, y: 0.82, far: 0.14, teeth: 10, color: '#e0b95e', way: 1, beat: 1.6 },
    ];
    for (const { x, y, far, teeth, color, way, beat } of wheels) {
      const wide = size * far * 2;
      const wheel = p.prop(gear(teeth, color, '#4a2f14'), p.width * x, wide, wide, p.floor - p.room * (1 - y) + wide / 2);
      wheel.style.transformOrigin = '50% 50%';
      track(wheel, [[0, { r: 0 }], ...range(16, (index) => [300 + index * 450, { r: way * index * 14 * beat }, OUT] as const)]);
    }
    const tall = Math.min(p.room * 0.98, p.width * 0.62);
    const wide = tall * (120 / 130);
    const x = p.width / 2;
    const house = p.prop(HOUSE, x, wide, tall);
    track(house, [[100, { y: -p.floor }, OUT], [800, { y: 0 }]]);
    for (const [name, turns] of [['.hour', 30], ['.minute', 360]] as const) track(house.querySelector(name)!, [[900, { r: -turns }], [2400, { r: 0 }]]);
    const unit = wide / 120;
    const sill = p.floor - tall + 64 * unit;
    const cats = [0, 3, 5];
    for (const [index, paint] of cats.entries()) {
      const at = 2700 + index * 1300;
      const last = index === cats.length - 1;
      const spring = p.prop(SPRING, x, 14 * unit, 46 * unit, sill + 30 * unit);
      const head = p.prop(headSvg(paint, index === 2 ? 'scared' : 'happy'), x, 38 * unit, 33 * unit, sill);
      const far = -26 * unit;
      const back = at + 900;
      track(spring, [[at, { sy: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 160, { sy: 1.2 }], [at + 320, { sy: 0.9 }], [back, { sy: 1 }], ...(last ? [] : [[back + 120, { sy: 0, o: 0 }] as const])]);
      track(head, [[at, { s: 0.7, o: 0 }], [at + 30, { o: 1 }, OUT], [at + 160, { s: 1.45, y: far * -0.4, r: -8 }], [at + 340, { s: 1.25, r: 8 }], [at + 520, { r: -5 }], [back, { r: 4 }], ...(last ? [] : [[back + 120, { s: 0.7, y: 0, o: 0 }] as const])]);
      p.say('twang', at + 60);
      p.voice('meow', at + 160, 1 + index * 0.12, 0.6);
    }
    for (const side of [-1, 1]) {
      const door = p.prop(DOOR, x + side * 9 * unit, 18 * unit, 36 * unit, sill);
      door.style.transformOrigin = side < 0 ? '0 50%' : '100% 50%';
      track(door, [[100, { y: -p.floor }, OUT], [800, { y: 0 }], [2550, { sx: 1 }, OUT], [2720, { sx: -0.7 }]]);
    }
    p.say('tok', 1000, 1450, 1900, 2350);
  }],
  show: { shapes: ['coin', 'star'], colors: ['#f4c542', '#e08a3c', '#fff6de', '#c8372d'], sounds: ['spin'] },
};
export default day;
