/** World Bicycle Day: a chain runs over two cogs and the tiles are its links, till it slips off; a bell rings, and a tall wheel and a small one, a tandem and a ten-seater come over a hill. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

/** A cog about the middle of 100 x 100. */
const cog = (teeth: number, color: string) => svg('0 0 100 100', `<g fill="${color}" stroke="#2c3040" stroke-width="2.400" stroke-linejoin="round">${range(teeth, (one) => `<path d="M46 10 L48 1 H52 L54 10 Z" transform="rotate(${(one * 360) / teeth} 50 50)"/>`).join('')}<path fill-rule="evenodd" d="M50 8 A42 42 0 1 1 49.900 8 Z M50 24 A26 26 0 1 0 50.100 24 Z"/><path d="M46 50 L44 20 H56 L54 50 Z M46 50 L20 62 L25 73 L53 54 Z M54 50 L80 62 L75 73 L47 54 Z"/><circle cx="50" cy="50" r="10"/></g><circle cx="50" cy="50" r="4" fill="#2c3040"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    // The loop stands upright on a tall board and lies on a wide one.
    const upright = height > width * 1.150;
    const [one, two] = [Math.min(width, height) * 0.300, Math.min(width, height) * 0.200];
    const half = (upright ? height : width) / 2 - one * 1.050;
    const total = Math.PI * (one + two) + half * 4;
    // Where the chain is at a share of its length: up the left, over the small cog, down the right, round the big one.
    const at = (share: number) => {
      let left = (((share % 1) + 1) % 1) * total;
      const put = (x: number, y: number, turn: number) => (upright ? { x, y, turn } : { x: -y, y: x, turn: turn + 90 });
      if (left < half * 2) { const part = left / (half * 2); return put(-(one + (two - one) * part), half - left, 0); }
      left -= half * 2;
      if (left < Math.PI * two) { const angle = Math.PI + left / two; return put(Math.cos(angle) * two, -half + Math.sin(angle) * two, (left / two) * (180 / Math.PI)); }
      left -= Math.PI * two;
      if (left < half * 2) { const part = left / (half * 2); return put(two + (one - two) * part, -half + left, 180); }
      left -= half * 2;
      const angle = left / one;
      return put(Math.cos(angle) * one, half + Math.sin(angle) * one, 180 + angle * (180 / Math.PI));
    };
    const [joins, runs, slips] = [500, 1500, 4000];
    const laps = 1.250;
    const gear = (radius: number, y: number, teeth: number, color: string, turns: number) => {
      const spot = upright ? { x: 0, y } : { x: -y, y: 0 };
      const wheel = b.prop(cog(teeth, color), b.mid.x + spot.x, b.mid.y + spot.y, radius * 2.050);
      track(wheel, [[250, { s: 0, r: -90 }, OUT], [650, { s: 1.050, r: 0 }, SOFT], [760, { s: 1 }], [runs, { r: 0 }, IN], [runs + 500, { r: turns * 60 }], [slips, { r: turns * 420, o: 1 }, OUT], [slips + 800, { r: turns * 600, o: 1 }, IN], [slips + 1250, { r: turns * 640, s: 0.200, o: 0 }]]);
    };
    gear(one, half, 18, '#c0c8d8', 1);
    gear(two, -half, 12, '#e8b448', one / two);
    const count = b.tiles.length;
    // Every tile is a link; a small link, if there are many.
    const link = Math.min(1, ((total / count) * 1.700) / b.size);
    const order = [...b.tiles].sort((p, q) => Math.atan2(p.dx, -p.dy) - Math.atan2(q.dx, -q.dy));
    for (const [index, tile] of order.entries()) {
      const share = index / count + 0.350;
      const pose = (turn: number): Key[1] => { const spot = at(share + turn); return { x: spot.x - tile.dx, y: spot.y - tile.dy, r: index % 2 ? spot.turn : spot.turn + 45, s: link }; };
      tile.el.style.zIndex = '5';
      const steps = 30;
      const keys: Key[] = [[joins + (index % 9) * 25, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [joins + 700 + (index % 9) * 25, pose(0)], [runs, pose(0)]];
      let last = 0;
      for (const step of range(steps, (each) => (each + 1) / steps)) {
        const now = pose(laps * step * step * (1.600 - 0.600 * step));
        // The turn only ever goes on, or a link would spin back over the top of a cog.
        while (now.r! < last) now.r = now.r! + 360;
        last = now.r!;
        keys.push([runs + step * (slips - runs), now]);
      }
      const end = keys.at(-1)![1];
      const side = tile.dx + end.x! < 0 ? -1 : 1;
      const wait = b.random() * 260;
      track(tile.el, [...keys, [slips + wait, {}, OUT], [slips + wait + 260, { x: end.x! + side * width * (0.050 + b.random() * 0.120), y: end.y! - height * 0.060, r: end.r! + 60 }, IN], [slips + wait + 1050, { x: end.x! + side * width * (0.120 + b.random() * 0.200), y: b.view.height - tile.y + 60, r: end.r! + 260 }]]);
    }
    b.say('clank', 600, slips);
    b.say('tok', ...range(9, (each) => runs + 250 + each * 260));
    b.say('rattle', slips + 250, slips + 700);
    b.voice('meow3', slips + 400, 1.200, 0.400);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#7cc8f0, #e4f6f0 75%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="34" fill="#ffe27a" stroke="#f0b838" stroke-width="3"/></svg>', w * 0.140, h * 0.200, h * 0.200, p.floor - h * 0.600);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 C50 24 90 24 140 48 C200 74 240 20 300 26 C350 30 380 50 400 44 V100 Z" fill="#a8d8b0"/></svg>', mid, w, h * 0.420);
    // The hill they come over. Its line is known to every wheel.
    const crest = h * 0.360;
    const ground = (x: number) => p.floor - h * 0.100 - crest * Math.cos(Math.min(1, Math.max(-1, (x - mid) / (w * 0.750))) * (Math.PI / 2)) ** 1.500;
    const steps = 40;
    const outline = range(steps + 1, (one) => `${((one / steps) * w).toFixed(1)} ${(ground((one / steps) * w) - p.floor + h).toFixed(1)}`).join(' L');
    p.prop(`<svg viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" aria-hidden="true"><path d="M${outline} V${h.toFixed(0)} H0 Z" fill="#78c068"/><path d="M${outline}" fill="none" stroke="#e8d4a4" stroke-width="${(h * 0.036).toFixed(1)}"/><path d="M${outline}" fill="none" stroke="#3c8040" stroke-width="2.400" transform="translate(0 ${(h * 0.020).toFixed(1)})"/>${range(phone ? 9 : 20, (one) => { const x = ((one * 0.377 + 0.050) % 1) * w; const y = ground(x) - p.floor + h + h * (0.080 + ((one * 7) % 5) * 0.030); const s = h * 0.012; return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(1)}" fill="${one % 2 ? '#fff' : '#ffe27a'}"/>`; }).join('')}</svg>`, mid, w, h);
    const unit = Math.min(h * 0.120, w * 0.110);
    const wheel = (x: number, r: number) => `<g class="wheel" style="transform-origin:${x}px ${-r}px"><circle cx="${x}" cy="${-r}" r="${r - 1.500}" fill="#ffffff30" stroke="#2c2c38" stroke-width="3"/><path d="${range(6, (one) => `M${x} ${-r} L${(x + Math.cos((one * Math.PI) / 3) * (r - 2)).toFixed(1)} ${(-r + Math.sin((one * Math.PI) / 3) * (r - 2)).toFixed(1)}`).join(' ')}" stroke="#7c8090" stroke-width="1"/></g>`;
    /** A cat in the saddle, going right: its seat at x, y, its paws at the bar, its foot at the crank. */
    const rider = (paint: number, x: number, y: number, bar: readonly [number, number], crank: readonly [number, number]) => {
      const coat = catCoat(paint);
      const limb = (d: string, wide = 5.500) => `<path d="${d}" fill="none" stroke="${coat.line}" stroke-width="${wide + 2.600}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${coat.fur}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const knee = `${(x + 13).toFixed(1)} ${(y + 5).toFixed(1)}`;
      return `${limb(`M${x - 5} ${y - 1} C${x - 18} ${y - 2} ${x - 14} ${y - 16} ${x - 21} ${y - 18}`, 3)}${limb(`M${x} ${y - 2} L${knee} L${crank[0]} ${crank[1]}`)}<path d="M${x - 8} ${y + 1} C${x - 10} ${y - 14} ${x - 2} ${y - 24} ${x + 7} ${y - 24} C${x + 13} ${y - 16} ${x + 11} ${y - 2} ${x + 6} ${y + 2} Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.700" stroke-linejoin="round"/>${limb(`M${x + 6} ${y - 18} L${bar[0]} ${bar[1]}`, 4.500)}${catFace(x + 8, y - 32, 10, coat, 'happy')}`;
    };
    const frame = (d: string, color: string) => `<path d="${d}" fill="none" stroke="#2c2c38" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>`;
    /** Many seats on one frame: a wheel at each end. */
    const long = (seats: number, color: string, paints: readonly number[]) => {
      const gap = 27;
      const wide = gap * (seats - 1);
      return `${wheel(-10, 14)}${wheel(wide + 34, 14)}${frame(`M-10 -14 L6 -10 H${wide + 16} L${wide + 34} -14 M-10 -14 L0 -29 H${wide + 26} M${wide + 34} -14 L${wide + 26} -34 l6 -2 ${range(seats, (one) => `M${one * gap} -29 L${one * gap + 6} -10`).join(' ')}`, color)}${range(seats, (one) => `<path d="M${one * gap - 6} -31 h12" stroke="#2c2c38" stroke-width="4" stroke-linecap="round"/>${rider(paints[one % paints.length]!, one * gap, -33, [one === seats - 1 ? wide + 31 : one * gap + 19, one === seats - 1 ? -36 : -40], [one * gap + 6 + (one % 2 ? 4 : -3), -6])}`).join('')}`;
    };
    const machines: { art: string; at: number; box: [x: number, y: number, w: number, h: number]; size: number; ride: number }[] = [
      // The tall one: a wheel as high as a door, and a very small one behind.
      { art: `${wheel(0, 34)}${wheel(-42, 9)}${frame('M-42 -9 C-40 -40 -26 -70 -4 -72 L0 -34 M-4 -72 L6 -76', '#c04c4c')}<path d="M-16 -75 h12" stroke="#2c2c38" stroke-width="4" stroke-linecap="round"/>${rider(3, -9, -77, [9, -78], [3, -42])}`, at: 900, box: [-60, -126, 110, 128], size: 1, ride: 3900 },
      // The small one, in a hurry.
      { art: `${wheel(-9, 7)}${wheel(12, 7)}${frame('M-9 -7 L-2 -7 L6 -18 M-2 -7 L-4 -16 M12 -7 L8 -24 l4 -1', '#3c9cb0')}${rider(0, -4, -18, [11, -25], [-1, -5])}`, at: 2300, box: [-32, -68, 64, 70], size: 0.900, ride: 2700 },
      { art: long(2, '#e0a030', [1, 4]), at: 3800, box: [-32, -82, 100, 84], size: 1, ride: 3800 },
      { art: long(10, '#5c9c50', [5, 2, 0, 1, 6, 3, 4, 0, 5, 1]), at: 5000, box: [-32, -82, 320, 84], size: 0.900, ride: 5000 },
    ];
    for (const [index, { art, at, box, size, ride }] of machines.entries()) {
      const scale = (unit / 34) * size;
      const [wide, tall] = [box[2] * scale, box[3] * scale];
      const thing = p.prop(`<svg viewBox="${box.join(' ')}" aria-hidden="true" style="overflow:visible">${art}</svg>`, 0, wide, tall, p.floor);
      // The point of the drawing that is on the road: the middle of its wheels.
      const middle = index === 3 ? 133 : index === 2 ? 25 : index === 0 ? -14 : 2;
      thing.style.transformOrigin = `${(((middle - box[0]) / box[2]) * 100).toFixed(1)}% ${(((0 - box[1]) / box[3]) * 100).toFixed(1)}%`;
      const shift = (middle - box[0] - box[2] / 2) * scale;
      const lift = (box[1] + box[3]) * scale;
      const [from, to] = [-wide * 0.700, w + wide * 0.700];
      const base = index === 3 ? 133 : 22;
      track(thing, range(37, (one): Key => {
        const x = from + (to - from) * (one / 36);
        const reach = base * scale;
        const [back, front] = [ground(x - reach), ground(x + reach)];
        const y = index === 3 ? Math.min((back + front) / 2, ground(x) + unit * 0.200) : (back + front) / 2;
        return [at + (one / 36) * ride, { x: x - shift, y: y - p.floor + lift - h * 0.004, r: (Math.atan2(front - back, reach * 2) * 180) / Math.PI }];
      }));
      for (const round of thing.querySelectorAll('.wheel')) round.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: index === 0 ? 1100 : index === 1 ? 360 : 650, iterations: Infinity });
    }
    p.say('jingle', 500, 2400, 4700, 6400);
    p.say('squeak', 1700, 2500, 3200, 3900);
    p.say('rattle', 4300, 6000, 7500);
    p.voice('trill1', 3000);
    p.voice('meow2', 6800);
    p.voice('meow4', 7300, 1.100);
  }],
  show: { shapes: ['star', 'dot', 'flower'], colors: ['#c04c4c', '#3c9cb0', '#e0a030', '#5c9c50'] },
};
export default day;
