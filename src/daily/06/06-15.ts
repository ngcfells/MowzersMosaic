/** Global Wind Day: a windmill turns, faster, and the tiles are blown off its sails; a cat sets a paper windmill on a hill, a thousand answer, and a town lights up. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catArm, catCoat, catGrip, catSitSvg, sitShoulder } from '../../ui/pets';

const COLORS = ['#e8505c', '#ffb83c', '#4ca8d8', '#7cc45c', '#b07cd8'];
/** A paper windmill's head, 60 x 60, to be turned about its middle. */
const pinwheel = (one: string, two: string) => range(4, (each) => `<g transform="rotate(${each * 90} 30 30)"><path d="M30 30 L30 2 C42 2 50 10 50 20 Z" fill="${one}" stroke="#3c3448" stroke-width="1.800" stroke-linejoin="round"/><path d="M30 30 L30 2 L38 21 Z" fill="${two}" stroke="#3c3448" stroke-width="1.400" stroke-linejoin="round"/></g>`).join('') + '<circle cx="30" cy="30" r="3.600" fill="#fff" stroke="#3c3448" stroke-width="1.600"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const far = Math.min(width * 0.520, height * 0.420);
    const hub = { x: b.mid.x, y: b.mid.y - height * 0.060 };
    const mill = b.prop(svg('0 0 100 160', '<path d="M30 40 L18 158 H82 L70 40 Z" fill="#d8c4a4" stroke="#4c3828" stroke-width="2.600" stroke-linejoin="round"/><path d="M26 82 L74 82 M22 120 H78" stroke="#a88c68" stroke-width="2.400"/><path d="M24 42 C26 14 74 14 76 42 Z" fill="#a84c3c" stroke="#4c3828" stroke-width="2.600" stroke-linejoin="round"/><path d="M40 158 V136 C40 124 60 124 60 136 V158 Z" fill="#5c4030" stroke="#4c3828" stroke-width="2.200"/><path d="M44 64 h12 v12 h-12 Z M44 96 h12 v12 h-12 Z" fill="#8cc4dc" stroke="#4c3828" stroke-width="2.200"/>'), b.mid.x, 0, far * 0.900, far * 1.440, true);
    const rest = Math.min(bottom, b.view.height) - far * 0.720;
    mill.style.top = `${(rest - far * 0.720).toFixed(1)}px`;
    const top = rest - far * 0.720 + far * 0.290;
    hub.y = top;
    track(mill, [[250, { o: 0 }], [700, { o: 1 }], [5000, { o: 1 }], [5500, { o: 0 }]]);
    const cross = b.prop(svg('0 0 100 100', `<g stroke="#4c3828" stroke-linecap="round"><path d="M50 2 V98 M2 50 H98" stroke-width="3"/></g><circle cx="50" cy="50" r="5" fill="#e8c860" stroke="#4c3828" stroke-width="1.800"/>`), hub.x, hub.y, far * 2.050);
    cross.style.zIndex = '6';
    const [builds, turns, blows, end] = [400, 1500, 3000, 5100];
    // Turns done by a moment: from nothing, faster and faster.
    const angle = (at: number) => { const part = Math.max(0, (at - turns) / (end - turns)); return part ** 2 * 980; };
    const beats = range(37, (one) => turns + ((end - turns) * one) / 36);
    track(cross, [[250, { o: 0, r: 0 }], [700, { o: 1 }], ...beats.map((at): Key => [at, { r: angle(at) }]), [5500, { r: angle(end) + 170, o: 0 }]]);
    // Four sails, three tiles wide or four; whoever is left over sits closer to the hub, under the rest.
    const order = [...b.tiles].sort((one, two) => Math.atan2(one.dy, one.dx) - Math.atan2(two.dy, two.dx));
    const each = Math.ceil(order.length / 4);
    const across = each > 34 ? 4 : 3;
    const down = Math.ceil(each / across);
    const cell = Math.min((far * 0.840) / down, (far * 0.420) / across);
    for (const [index, tile] of order.entries()) {
      const sail = Math.min(3, Math.floor(index / each));
      const own = index - sail * each;
      const [col, row] = [own % across, Math.floor(own / across)];
      const [px, py] = [(col + 0.150) * cell + cell * 0.500, -(far * 0.140 + (row + 0.500) * cell)];
      const base = sail * 90;
      const spot = (turn: number) => { const rad = (turn * Math.PI) / 180; return { x: hub.x + px * Math.cos(rad) - py * Math.sin(rad) - tile.x, y: hub.y + px * Math.sin(rad) + py * Math.cos(rad) - tile.y, r: turn }; };
      const starts = builds + (index % each) * (500 / each);
      // The tips go first.
      const leaves = blows + (1 - row / down) * 1500 + b.random() * 350;
      const keep = beats.filter((at) => at < leaves);
      const last = keep.at(-1)!;
      const from = spot(base + angle(last));
      const rad = ((base + angle(last)) * Math.PI) / 180;
      const out = Math.max(b.view.width, b.view.height) * 0.800;
      // Along the way it was going, and up a little, for it is the wind's now.
      const [dx, dy] = [(-py * Math.cos(rad) - px * Math.sin(rad)) / far, (-py * Math.sin(rad) + px * Math.cos(rad)) / far];
      const long = Math.hypot(dx, dy) || 1;
      tile.el.style.zIndex = '5';
      track(tile.el, [[starts, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [starts + 520, { ...spot(base), s: (cell / b.size) * 0.980 }], ...keep.map((at): Key => [at, spot(base + angle(at))]).filter(([at]) => at > starts + 520), [Math.max(last, starts + 521) + 260, { x: from.x + (dx / long) * out * 0.350, y: from.y + (dy / long) * out * 0.350, r: from.r + 160 }], [Math.max(last, starts + 521) + 700, { x: from.x + (dx / long) * out * 1.100 + out * 0.200, y: from.y + (dy / long) * out * 0.900 - out * 0.250, r: from.r + 420, s: (cell / b.size) * 1.300 }]]);
    }
    b.say('tok', 600, 800, 1000);
    b.say('gust', 1300, 2700, 4000);
    b.say('rotor', 2900);
    b.say('whoosh', 3400, 4300);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#5c6cac, #f4a884 70%, #ffd49c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const night = p.sky('linear-gradient(#1c2458, #5c4c84 70%, #a8708c)');
    track(night, [[4200, { o: 0 }, SOFT], [7200, { o: 1 }]]);
    const stars = p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${range(phone ? 16 : 34, (one) => `<circle cx="${((one * 61.800 + 9) % 100).toFixed(1)}" cy="${((one * 29 + 4) % 50).toFixed(1)}" r="0.280" fill="#fff"/>`).join('')}</svg>`, mid, w, h);
    track(stars, [[6000, { o: 0 }], [7500, { o: 1 }]]);
    const hill = (d: string, color: string, tall: number) => p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="${color}"/></svg>`, mid, w, h * tall);
    const span = Math.min(w, h * 1.600);
    hill('M0 100 V34 C60 10 120 20 200 40 C270 56 340 14 400 22 V100 Z', '#6c7cac', 0.520);
    // The town in the valley. No light in it yet.
    const houses = phone ? 6 : 12;
    const town = phone ? w * 0.960 : Math.min(w * 0.900, h * 1.900);
    const base = p.floor - h * 0.210;
    const windows: HTMLElement[] = [];
    for (const one of range(houses, (each) => each)) {
      const wide = (town / houses) * 1.040;
      const tall = h * (0.130 + ((one * 7) % 4) * 0.026);
      const x = mid - town / 2 + (one + 0.500) * (town / houses);
      const body = ['#7c6480', '#8c7074', '#6c6488', '#84707c'][one % 4]!;
      const house = p.prop(`<svg viewBox="0 0 60 80" preserveAspectRatio="none" aria-hidden="true"><path d="M6 32 H54 V80 H6 Z" fill="${body}" stroke="#2c2440" stroke-width="2"/><path d="M1 34 L30 ${one % 3 ? 6 : 14} L59 34 Z" fill="#4c3c5c" stroke="#2c2440" stroke-width="2" stroke-linejoin="round"/>${[[14, 42], [36, 42], [14, 60], [36, 60]].map(([a, c]) => `<path d="M${a} ${c} h10 v11 h-10 Z" fill="#3c3454"/>`).join('')}<g class="lit" style="opacity:0">${[[14, 42], [36, 42], [14, 60], [36, 60]].filter((_, each) => (each + one) % 4 !== 3).map(([a, c]) => `<path d="M${a} ${c} h10 v11 h-10 Z" fill="#ffe08c" stroke="#fff4c4" stroke-width="1"/>`).join('')}</g></svg>`, x, wide, tall, base + (one % 3) * h * 0.010);
      windows.push(house);
    }
    hill('M0 100 V52 C70 40 110 66 190 70 C280 74 340 40 400 50 V100 Z', '#7c9c74', 0.320);
    // The hill in front, where the first one goes.
    hill('M0 100 V88 C60 70 90 26 150 24 C220 22 250 74 400 86 V100 Z', '#94b87c', 0.260);
    const catX = mid - span * (phone ? 0.180 : 0.130) + (phone ? 0 : 0);
    const foot = p.floor - h * 0.150;
    const tall = h * 0.330;
    const coat = catCoat(MOWZER);
    const hand: readonly [number, number] = [47, 36];
    const sets = 1500;
    const holds = p.prop(catSitSvg(MOWZER, 'happy', 'up', { front: 'left' }).replace(/<\/svg>$/, `${catArm(coat, sitShoulder(1), hand)}${catGrip(coat, sitShoulder(1), hand)}</svg>`), catX, tall * 0.780, tall, foot);
    const rests = p.prop(catSitSvg(MOWZER, 'happy'), catX, tall * 0.780, tall, foot);
    track(holds, [[600, { r: 0 }, SOFT], [sets, { r: 5 }, SOFT], [sets + 500, { r: 0 }], [sets + 501, { o: 0 }]]);
    track(rests, [[sets + 500, { o: 0 }], [sets + 501, { o: 1 }], [7600, { r: 0 }, SOFT], [8200, { r: 5 }, SOFT], [9900, { r: 3 }]]);
    const mill = (x: number, y: number, size: number, color: number, z = 0) => {
      const one = p.prop(`<div style="position:absolute;left:47%;top:20%;width:6%;height:80%;background:#c8a070;border:1px solid #5c4430;box-sizing:border-box"></div><div class="head" style="position:absolute;left:0;top:0;width:100%;height:50%;transform-origin:50% 50%"><svg viewBox="0 0 60 60" aria-hidden="true">${pinwheel(COLORS[color % 5]!, COLORS[(color + 2) % 5]!)}</svg></div>`, x, size, size * 2, y);
      if (z) one.style.zIndex = `${z}`;
      return one;
    };
    const spin = (one: HTMLElement, at: number, ms = 900) => one.querySelector('.head')!.animate([{ transform: 'rotate(0deg)', easing: 'ease-in' }, { transform: 'rotate(360deg)', offset: 0.120 }, { transform: 'rotate(3600deg)' }], { delay: at, duration: ms * 10, fill: 'both' });
    const big = h * 0.190;
    const first = mill(catX + tall * 0.400, foot + h * 0.020, big, 0, 3);
    track(first, [[600, { y: -h * 0.070, r: 10 }, SOFT], [sets, { y: -h * 0.090, r: 0 }, IN], [sets + 250, { y: 0 }, OUT], [sets + 350, { y: -h * 0.006 }], [sets + 420, { y: 0 }]]);
    const wind = 2300;
    spin(first, wind);
    // One gust, and the hills are full of them: near ones, far ones, and those that are only dots of color.
    const count = phone ? 26 : 60;
    for (const one of range(count, (each) => each)) {
      const depth = [0.240, 0.360, 0.520][one % 3]!;
      const across = ((one * 0.618 + 0.090) % 1) * w;
      const y = p.floor - h * (one % 3 === 0 ? 0.300 + ((one * 7) % 6) * 0.018 : one % 3 === 1 ? 0.140 + ((one * 5) % 5) * 0.018 : 0.020 + ((one * 3) % 4) * 0.018);
      if (one % 3 === 2 && Math.abs(across - catX - tall * 0.150) < tall * 0.620) continue;
      if (one % 3 === 1 && Math.abs(across - catX) < tall * 0.500) continue;
      const size = big * depth;
      const small = mill(across, y, size, one);
      const at = 3000 + (Math.abs(across - catX) / w) * 2200 + (one % 5) * 90;
      track(small, [[at, { s: 0, o: 1 }, OUT], [at + 260, { s: 1.150 }, SOFT], [at + 380, { s: 1 }]]);
      spin(small, at + 200, 700 + (one % 4) * 120);
    }
    // What they turn goes down the wires, and house after house has it.
    for (const [index, house] of windows.entries()) {
      const at = 5700 + index * (1700 / houses);
      house.querySelector('.lit')!.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.500 }, { opacity: 1 }], { delay: at, duration: 260, fill: 'both' });
      if (index % 2 === 0) p.say('tok', at);
    }
    const streaks = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity="0.750"><path vector-effect="non-scaling-stroke" d="M10 30 H120 C140 30 140 12 124 14 M60 50 H220 C244 50 242 28 224 32 M0 74 H150 C168 74 168 92 154 90"/></g></svg>`, mid, w * 0.800, h * 0.300, p.floor - h * 0.340);
    track(streaks, [[wind - 200, { x: -w, o: 1 }, SOFT], [wind + 1500, { x: w * 1.100 }], [4600, { x: -w * 1.100, o: 0 }], [4601, { o: 1 }, SOFT], [6300, { x: w * 1.100 }]]);
    p.say('tok', sets + 250);
    p.say('gust', wind - 100, 4600);
    p.say('rotor', 3300);
    p.say('jingle', 7600);
    p.voice('trill1', wind + 300);
    p.voice('purr', 8200);
  }],
  show: { shapes: ['paper', 'star', 'dot'], colors: COLORS },
};
export default day;
