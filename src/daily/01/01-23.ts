/** Pie Day: a rolling pin flattens the board into dough and a lid is crimped on; slices are lifted out, each with its own steam. */
import { catSitSvg } from '../../ui/pets';
import { SITTING } from '../../ui/season-kit';
import { IN, OUT, SOFT, range, svg, track, type DayScene } from '../season-kit-daily';

const PIN = '<svg viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="10" width="200" height="10" rx="5" fill="#8a5228" stroke="#4b2911" stroke-width="1.6"/><rect x="22" y="1" width="156" height="28" rx="7" fill="#d9a566" stroke="#7a4a1c" stroke-width="2"/><path d="M34 9 H166" stroke="#f4d3a0" stroke-width="4" stroke-linecap="round"/></svg>';
/** What the steam draws, on 60 x 60. */
const STEAM = [
  'M30 52 C2 32 8 10 22 12 C28 12 30 20 30 22 C30 20 32 12 38 12 C52 10 58 32 30 52 Z',
  'M8 30 C18 12 40 12 48 30 L58 20 V42 L48 32 C40 48 18 48 8 30 Z M18 28 v2',
  'M14 46 C8 30 10 22 12 8 L22 17 C27 15 33 15 38 17 L48 8 C50 22 52 30 46 46 C38 54 22 54 14 46 Z M22 32 v3 M38 32 v3 M27 40 q3 4 6 0',
  'M30 6 L37 23 L55 24 L41 35 L46 53 L30 43 L14 53 L19 35 L5 24 L23 23 Z',
  'M36 8 C14 10 10 40 32 52 C40 54 48 50 52 44 C34 46 26 26 36 8 Z',
  'M10 34 C10 20 24 24 24 14 C24 4 40 6 38 18 C52 16 56 34 42 36 C42 50 26 52 26 40 C18 46 10 42 10 34 Z',
];

const day: DayScene = {
  reload: [5300, (b) => {
    const { width, height } = b.box;
    const [begin, roll] = [600, 1500];
    // The dough is what the pin leaves behind.
    const dough = b.prop('', b.mid.x, b.mid.y, width, height);
    dough.style.cssText += ';border-radius:14px;transform-origin:50% 0;background:radial-gradient(circle at 30% 20%, #f8e3b8, #ecc98c)';
    track(dough, [[begin, { sy: 0 }], [begin + roll, { sy: 1 }], [2500, {}], [2510, { o: 0 }]]);
    for (const tile of b.tiles) {
      const at = begin + ((tile.y - b.box.top) / height) * roll;
      track(tile.el, [[at - 130, {}, OUT], [at - 10, { sy: 0.5, sx: 1.25, y: b.size * 0.2 }], [at + 20, { o: 0 }]]);
    }
    const pin = b.prop(PIN, b.mid.x, b.box.top, width * 1.3, Math.min(54, height * 0.12));
    track(pin, [[150, { y: -b.box.top - 60 }, OUT], [begin, { y: 0 }], [begin + roll, { y: height }], [begin + roll + 100, {}, IN], [begin + roll + 500, { y: b.view.height }]]);
    // The lid, with its slits and its edge pressed down fork by fork.
    const lid = b.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="1" width="98" height="98" rx="7" fill="#e8bd78" stroke="#a8702c" stroke-width="1.4"/><rect x="7" y="5" width="86" height="90" rx="5" fill="#f0cd8e"/></svg>`, b.mid.x, b.mid.y, width * 1.03, height * 1.02);
    const slits = b.prop(svg('0 0 100 100', `<g stroke="#9a5a20" stroke-width="4" stroke-linecap="round">${range(6, (index) => `<path d="M50 32 V14" transform="rotate(${index * 60} 50 50)"/>`).join('')}</g><path d="M50 56 C42 50 44 43 48 45 C50 46 50 48 50 48 C50 48 50 46 52 45 C56 43 58 50 50 56 Z" fill="#9a5a20"/>`), b.mid.x, b.mid.y, Math.min(width, height) * 0.7);
    const bake = 3950;
    const leave = [[4600, {}, IN], [5150, { y: -b.view.height, r: -8 }]] as const;
    track(lid, [[2050, { y: -b.view.height, r: 12 }, OUT], [2450, { y: 0, r: 0 }], [2560, { s: 1.03 }], [2700, { s: 1 }], [bake, {}, SOFT], [bake + 300, { s: 1.04 }, SOFT], [bake + 600, { s: 1 }], ...leave]);
    track(slits, [[2700, { s: 0 }, OUT], [2950, { s: 1 }], [bake, {}, SOFT], [bake + 300, { s: 1.1 }, SOFT], [bake + 600, { s: 1 }], ...leave]);
    const edge = Math.max(16, Math.round((width + height) / 34));
    range(edge, (index) => {
      const part = (index / edge) * 2 * (width + height);
      const [x, y, turn] = part < width ? [part, 0, 0] : part < width + height ? [width, part - width, 90] : part < 2 * width + height ? [2 * width + height - part, height, 180] : [0, 2 * (width + height) - part, 270];
      const press = b.prop(svg('0 0 24 14', '<path d="M4 1 V13 M9 1 V13 M15 1 V13 M20 1 V13" stroke="#a8702c" stroke-width="2.2" stroke-linecap="round"/>'), b.box.left + x, b.box.top + y, 24, 14);
      press.style.rotate = `${turn}deg`;
      const at = 2850 + (index / edge) * 950;
      track(press, [[at, { s: 0 }, OUT], [at + 90, { s: 1.3 }], [at + 180, { s: 1 }], [4600, {}, IN], [4850, { o: 0 }]]);
    });
    b.say('rumble', begin);
    b.say('thud', 2450);
    b.say('tok', ...range(8, (index) => 2850 + index * 120));
    b.say('gust', 4600);
  }],
  win: [8300, (p) => {
    p.sky('linear-gradient(#cfe6e0 0 60%, #e8f1e4)');
    // A cloth with checks, and the pie on it as you would see it from your chair.
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V100 H0 Z" fill="#fdf6ea"/>${range(10, (index) => `<path d="M${index * 40 + 10} 0 h20 v100 h-20 Z" fill="#d9584e55"/>`).join('')}${range(3, (index) => `<path d="M0 ${index * 34 + 8} h400 v16 h-400 Z" fill="#d9584e55"/>`).join('')}</svg>`, p.width / 2, p.width, p.room * 0.4);
    const wide = Math.min(p.width * 0.84, p.room * 1.1);
    const flat = 0.44;
    const tall = wide * flat;
    const [cx, cy] = [p.width / 2, p.floor - tall * 0.62];
    p.prop(svg('0 0 200 88', '<ellipse cx="100" cy="48" rx="99" ry="40" fill="#b9c6cc" stroke="#5d6b72" stroke-width="2"/><ellipse cx="100" cy="42" rx="92" ry="35" fill="#7f3f4a" stroke="#5d6b72" stroke-width="2"/><ellipse cx="100" cy="44" rx="78" ry="28" fill="#8fa0a8"/>'), cx, wide, tall, cy + tall * 0.55);
    const count = 6;
    const lift = (index: number) => 1000 + index * 780;
    const slice = (index: number) => {
      const [from, to] = [index, index + 1].map((each) => (each / count) * Math.PI * 2 - Math.PI / 2) as [number, number];
      // A solid piece: the crust on top, and below it the cut faces and the outer side all the way down, so that nothing shows through.
      const deep = 15;
      const spot = (angle: number, r: number, down = 0): readonly [number, number] => [100 + Math.cos(angle) * r, 42 + down + Math.sin(angle) * r * 0.38];
      const at = (angle: number, r: number, down = 0) => spot(angle, r, down).map((one) => one.toFixed(1)).join(' ');
      const wedge = (r: number, down: number) => `M${at(0, 0, down)} L${at(from, r, down)} A${r} ${(r * 0.38).toFixed(1)} 0 0 1 ${at(to, r, down)} Z`;
      const mid = (from + to) / 2;
      const face = (angle: number) =>
        `<path d="M${at(0, 0)} L${at(angle, 91)} L${at(angle, 86, deep)} L${at(0, 0, deep)} Z" fill="#a03246" stroke="#5c1c28" stroke-width="1.6" stroke-linejoin="round"/>` +
        // A cut that is seen edge-on has no room for cherries.
        range(Math.abs(Math.cos(angle)) < 0.3 ? 0 : 5, (cherry) => {
          const [x, y] = spot(angle, 12 + cherry * 16, deep * (cherry % 2 ? 0.42 : 0.56));
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="#cf3f55"/><circle cx="${(x - 1).toFixed(1)}" cy="${(y - 1.2).toFixed(1)}" r="1" fill="#f3a3ae"/>`;
        }).join('') +
        `<path d="M${at(0, 0, deep - 1.5)} L${at(angle, 86, deep - 1.5)}" stroke="#d9a45c" stroke-width="3.2" stroke-linecap="round"/>`;
      const side = `<path d="M${at(from, 91)} A91 34.6 0 0 1 ${at(to, 91)} L${at(to, 86, deep)} A86 32.7 0 0 0 ${at(from, 86, deep)} Z" fill="#d9a45c" stroke="#99601f" stroke-width="1.6" stroke-linejoin="round"/>`;
      // What is farther off first: the outer side of a far slice is behind its filling, that of a near one before it.
      const faces = [from, to].sort((one, two) => Math.sin(one) - Math.sin(two)).map(face).join('');
      return `<path d="${wedge(86, deep)}" fill="#a03246" stroke="#5c1c28" stroke-width="1.6" stroke-linejoin="round"/>${Math.sin(mid) < 0 ? side + faces : faces + side}<path d="${wedge(91, 0)}" fill="#edc27a" stroke="#99601f" stroke-width="2" stroke-linejoin="round"/><path d="M${at(from + 0.12, 80)} A80 30.4 0 0 1 ${at(to - 0.12, 80)}" fill="none" stroke="#c98f42" stroke-width="3" stroke-dasharray="5 4"/><path d="M${at(mid, 34)} L${at(mid, 60)}" stroke="#99601f" stroke-width="3.4" stroke-linecap="round"/>`;
    };
    // The far slices are drawn first, so that the near ones lie over them.
    const order = range(count, (index) => index).sort((one, two) => Math.sin(((one + 0.5) / count) * Math.PI * 2 - Math.PI / 2) - Math.sin(((two + 0.5) / count) * Math.PI * 2 - Math.PI / 2));
    for (const index of order) {
      const angle = ((index + 0.5) / count) * Math.PI * 2 - Math.PI / 2;
      const piece = p.prop(svg('0 0 200 88', slice(index)), cx, wide, tall, cy + tall * 0.55);
      const at = lift(index);
      const side = Math.cos(angle) >= 0 ? 1 : -1;
      track(piece, [[at, {}, OUT], [at + 330, { x: Math.cos(angle) * wide * 0.05, y: -tall * 0.4 }], [at + 620, {}, IN], [at + 1150, { x: side * p.width, y: -tall * 0.2, r: side * 12 }], [at + 1160, { o: 0 }]]);
      const size = Math.min(p.width * 0.3, p.room * 0.36);
      const spot = p.width * (0.17 + ((index * 2) % count) * 0.132);
      const puff = p.prop(svg('0 0 60 60', `<path d="${STEAM[index]}" fill="#ffffffb0" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="${STEAM[index]}" fill="none" stroke="#7fa79c" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`), cx + Math.cos(angle) * wide * 0.25, size, size, cy);
      const [dx, dy] = [spot - (cx + Math.cos(angle) * wide * 0.25), -p.room * (0.24 + (index % 2) * 0.2)];
      track(puff, [[at + 200, { s: 0.1, o: 0 }, OUT], [at + 900, { s: 1, o: 1, x: dx, y: dy, r: -8 }, SOFT], [at + 1700, { y: dy - 9, r: 8 }, SOFT], [at + 2500, { y: dy - 18, r: 0 }], [at + 3300, { s: 1.25, y: dy - 50, o: 0 }]]);
      p.say('gust', at + 200);
      p.say('swish', at + 620);
    }
    // Two cats at the edge of the table, seen down to the chest.
    const head = Math.min(p.width * 0.4, p.room * 0.5);
    for (const side of [-1, 1]) {
      const nose = p.prop(catSitSvg(side < 0 ? 0 : 3, 'happy'), cx + side * (p.width / 2 - head * 0.36), head * SITTING, head, p.floor + head * 0.42);
      track(nose, [[500, { y: head }, OUT], [900, { y: 0 }], ...range(12, (sniff) => [1100 + sniff * 400, { y: sniff % 2 ? -head * 0.035 : 0, r: sniff % 2 ? side * -5 : 0 }, SOFT] as const)]);
    }
    p.voice('smack', 6600);
    p.voice('purr', 6900);
  }],
  show: { shapes: ['heart', 'star', 'leaf'], colors: ['#edc27a', '#a03246', '#cfe6e0', '#ffffff'] },
};
export default day;
