/** World Parrot Day: what one tile says the next one says, louder, all the way down the row and out; a parrot rings like a telephone, a doorbell and a tin of food, and the cat runs each time. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const FEATHERS = ['#e8483c', '#3c9cd8', '#4cb050', '#ffc83c'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, width } = b.box;
    const start = 400;
    const along = 1500;
    const spread = 1900 / Math.max(1, b.rows - 1 || 1);
    // Rows do not wait for each other: every one has something to pass on, this way or that way.
    const order = range(b.rows, (row) => (row * 5 + 2) % b.rows);
    const unique = new Set(order).size === b.rows ? order : range(b.rows, (row) => row);
    for (const tile of b.tiles) {
      const way = tile.row % 2 ? -1 : 1;
      const step = way > 0 ? tile.col : b.cols - 1 - tile.col;
      const part = step / Math.max(1, b.cols - 1);
      const begins = start + unique[tile.row]! * spread;
      const at = begins + part * along;
      const loud = 1.080 + part * 0.620;
      const tint = FEATHERS[tile.row % 4]!;
      const says = cover(tile, `inset:-2%;border-radius:32%;background:${tint};border:1.500px solid #2c1c28;z-index:6`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block"><path d="M9 26 C15 21 15 15 9 11 M16 31 C25 24 25 13 16 6 M24 35 C35 26 35 11 24 2" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" transform="${way < 0 ? 'matrix(-1 0 0 1 40 0)' : ''}"/></svg>`);
      track(says, [[at, { o: 0 }], [at + 40, { o: 1 }], [at + 330, { o: 1 }], [at + 520, { o: 0.850 }]]);
      const push = b.size * (0.100 + part * 0.250);
      const leaves = begins + along + 240 + (1 - part) * 90;
      const gone = way > 0 ? b.view.width / 2 + width / 2 + b.size * 3 : -(b.view.width / 2 + width / 2 + b.size * 3);
      track(tile.el, [[at, { s: 1, x: 0 }, OUT], [at + 90, { s: loud, x: way * push }, SOFT], [at + 180, { s: 0.960, x: 0 }, SOFT], [Math.max(at + 190, begins + along + 20), { s: 1, x: 0 }, SOFT], [leaves, { x: -way * b.size * 0.200 }, IN], [leaves + 620, { x: gone, s: 1 }]]);
      tile.el.style.zIndex = String(4 + (step % 2));
    }
    // At the end of a row stands the one who started it.
    const big = Math.min(width * 0.260, 90);
    for (const [index, side] of ([-1, 1] as const).entries()) {
      const beak = b.prop(`<div style="position:absolute;inset:0;transform:scaleX(${-side})">${svg('0 0 60 60', `<path d="M8 62 C2 34 8 8 32 6 C48 6 54 18 52 30 L50 62 Z" fill="${FEATHERS[index]}" stroke="#2c1c28" stroke-width="2.600" stroke-linejoin="round"/><path d="M28 14 C40 10 50 18 50 30 C42 38 28 34 26 26 Z" fill="#fff8ec"/><circle cx="37" cy="21" r="4" fill="#1c1420"/><circle cx="38.300" cy="19.700" r="1.300" fill="#fff"/><path d="M48 16 C62 16 66 30 58 40 C56 32 52 30 46 30 Z" fill="#3c3444" stroke="#1c1420" stroke-width="2" stroke-linejoin="round"/><path d="M48 34 C54 34 56 38 54 44 C48 44 46 40 48 34 Z" fill="#5c5464" stroke="#1c1420" stroke-width="1.800"/>`)}</div>`, side < 0 ? Math.max(big * 0.300, left - big * 0.300) : Math.min(b.view.width - big * 0.300, right + big * 0.300), b.view.height - big * 0.5, big);
      beak.style.zIndex = '7';
      track(beak, [[100, { y: big * 1.200 }, OUT], [380, { y: 0 }, SOFT], ...range(9, (one): Key => [700 + one * 400 + index * 130, { r: one % 2 ? 9 * side : -7 * side, y: one % 2 ? -big * 0.060 : 0 }, SOFT]), [4500 + index * 130, { r: 0, y: 0 }, IN], [4900 + index * 130, { y: big * 1.300 }]]);
    }
    b.say('honk', 450, 1050, 1650, 2250, 2850, 3450);
    b.say('squeak', 750, 1350, 1950, 2550, 3150);
    b.say('whoosh', 2300, 3300, 4200);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#c8ecd8, #ecf4d4)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const span = Math.min(w * 0.980, h * 1.700);
    const X = (part: number) => mid + part * span;
    p.prop('', mid, w, h * 0.210).style.background = 'repeating-linear-gradient(90deg, #00000012 0 2px, transparent 2px 66px), linear-gradient(#d0a070, #b88858)';
    p.prop('', mid, w, h * 0.024, p.floor - h * 0.205).style.background = '#fffaf0';
    const foot = p.floor - h * 0.060;
    const back = p.floor - h * 0.170;
    // Three places a cat has to be at, as fast as it can.
    const phoneX = X(-0.38);
    const doorX = X(0.360);
    p.prop(svg('0 0 60 90', '<path d="M14 44 L10 88 M46 44 L50 88 M12 70 H48" stroke="#6a4428" stroke-width="4.500" stroke-linecap="round"/><path d="M4 36 H56 V46 H4 Z" fill="#a8744c" stroke="#4a2c14" stroke-width="2.400" stroke-linejoin="round"/>'), phoneX, h * 0.24, h * 0.36, back + h * 0.030);
    p.prop(svg('0 0 60 40', '<path d="M12 38 C12 22 20 16 30 16 C40 16 48 22 48 38 Z" fill="#e0485c" stroke="#5c1424" stroke-width="2.600" stroke-linejoin="round"/><circle cx="30" cy="28" r="7" fill="#fff8ec" stroke="#5c1424" stroke-width="2"/><path d="M4 16 C4 4 56 4 56 16 L54 20 H44 C44 12 16 12 16 20 H6 Z" fill="#e0485c" stroke="#5c1424" stroke-width="2.600" stroke-linejoin="round"/>'), phoneX, h * 0.17, h * 0.113, back - h * 0.150);
    p.prop(svg('0 0 60 100', '<path d="M2 2 H58 V100 H2 Z" fill="#4c94a0" stroke="#fffaf0" stroke-width="7"/><path d="M2 2 H58 V100 H2 Z" fill="none" stroke="#1c4048" stroke-width="2"/><path d="M14 12 H46 V42 H14 Z" fill="#c8ecf4" stroke="#1c4048" stroke-width="2.200"/><path d="M14 52 H46 V90 H14 Z" fill="#5ca8b4" stroke="#1c4048" stroke-width="2"/><circle cx="50" cy="56" r="3.200" fill="#ffd45c" stroke="#7a5414" stroke-width="1.500"/>'), doorX, h * 0.36, h * 0.6, back + h * 0.010);
    const bowlX = X(0.060);
    p.prop(svg('0 0 60 26', '<path d="M8 4 H52 L58 24 H2 Z" fill="#6cb0e8" stroke="#1c4468" stroke-width="2.600" stroke-linejoin="round"/><ellipse cx="30" cy="5" rx="22" ry="3.600" fill="#2c5c84" stroke="#1c4468" stroke-width="2"/><path d="M26 15 C24 12 28 10 30 13 C32 10 36 12 34 15 C33 18 27 18 26 15 Z" fill="#fff"/>'), bowlX, h * 0.15, h * 0.065, p.floor - h * 0.018);
    // High on its perch over the middle of the room, and very pleased.
    const bird = h * 0.36;
    const birdX = X(0);
    const perch = p.floor - h * 0.44;
    p.prop(svg('0 0 100 120', '<path d="M50 -500 V10 M12 78 L50 10 L88 78" fill="none" stroke="#7a5c34" stroke-width="3" stroke-linejoin="round"/><path d="M6 78 H94" stroke="#7a5c34" stroke-width="7" stroke-linecap="round"/>'), birdX, bird * 0.900, bird * 1.080, perch + bird * 0.380);
    const parrot = p.prop(svg('0 0 80 120', '<path d="M34 76 C30 96 32 110 38 124 L46 124 C48 108 48 94 46 76 Z" fill="#3c9cd8" stroke="#1c1c3c" stroke-width="2.400" stroke-linejoin="round"/><path d="M18 60 C12 26 22 4 42 4 C60 4 66 18 64 34 C68 58 62 84 42 86 C28 86 20 78 18 60 Z" fill="#e8483c" stroke="#4c1014" stroke-width="2.600" stroke-linejoin="round"/><path d="M22 44 C10 52 12 80 30 92 C40 80 42 56 34 44 Z" fill="#ffc83c" stroke="#4c1014" stroke-width="2.200" stroke-linejoin="round"/><path d="M16 64 C14 78 20 88 30 92 C36 84 38 76 38 68 Z" fill="#3c9cd8" stroke="#1c1c3c" stroke-width="2" stroke-linejoin="round"/><path d="M36 14 C50 8 62 18 60 32 C50 42 36 38 33 28 Z" fill="#fff8ec"/><circle cx="47" cy="23" r="4.400" fill="#1c1420"/><circle cx="48.500" cy="21.500" r="1.500" fill="#fff"/><path d="M58 14 C74 14 78 30 70 42 C68 33 62 31 55 31 Z" fill="#3c3444" stroke="#1c1420" stroke-width="2.200" stroke-linejoin="round"/><path class="jaw" style="transform-origin:57px 34px" d="M57 34 C65 34 67 40 64 46 C57 46 54 41 57 34 Z" fill="#5c5464" stroke="#1c1420" stroke-width="2"/><path d="M34 86 v7 M42 87 v7" stroke="#5c5464" stroke-width="4" stroke-linecap="round"/>'), birdX, bird * 0.667, bird, perch + bird * 0.300);
    parrot.style.transformOrigin = '50% 74%';
    const calls = [900, 3300, 5700];
    const SIGNS = [
      '<path d="M12 30 C12 20 18 16 24 16 C30 16 36 20 36 30 Z" fill="#e0485c" stroke="#5c1424" stroke-width="2"/><path d="M7 16 C7 8 41 8 41 16 L39 19 H32 C32 14 16 14 16 19 H9 Z" fill="#e0485c" stroke="#5c1424" stroke-width="2" stroke-linejoin="round"/>',
      '<path d="M12 28 C15 24 14 10 24 10 C34 10 33 24 36 28 Z" fill="#ffd45c" stroke="#7a5414" stroke-width="2.200" stroke-linejoin="round"/><circle cx="24" cy="31" r="3" fill="#ffd45c" stroke="#7a5414" stroke-width="1.800"/><path d="M24 10 V6" stroke="#7a5414" stroke-width="3" stroke-linecap="round"/>',
      '<path d="M12 12 H36 V32 H12 Z" fill="#6cb0e8" stroke="#1c4468" stroke-width="2.200"/><ellipse cx="24" cy="12" rx="12" ry="3.600" fill="#dce8f0" stroke="#1c4468" stroke-width="2"/><path d="M17 23 C20 18 27 18 30 23 L34 20 V26 L30 23 C27 28 20 28 17 23 Z" fill="#fff"/>',
    ];
    const jaw = parrot.querySelector('.jaw')!;
    const nods: Key[] = [[300, { r: 0, y: 0 }, SOFT]];
    for (const [index, at] of calls.entries()) {
      jaw.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(28deg)' }, { transform: 'rotate(0deg)' }], { delay: at, duration: 180, iterations: 5 });
      nods.push([at, { r: 0 }, OUT], [at + 120, { r: 12 }, SOFT], [at + 700, { r: 9 }, SOFT], [at + 900, { r: 0 }, SOFT]);
      // It shakes with it when the cat has gone; that is the whole point of the thing.
      for (const step of range(4, (one) => one)) nods.push([at + 1350 + step * 130, { r: step % 2 ? -5 : 5, y: step % 2 ? 0 : -h * 0.008 }, SOFT]);
      nods.push([at + 1950, { r: 0, y: 0 }, SOFT]);
      const bubble = p.prop(svg('0 0 48 52', `<path d="M4 4 H44 V40 H22 L10 50 L12 40 H4 Z" fill="#fffdf4" stroke="#2c1c28" stroke-width="2.400" stroke-linejoin="round"/>${SIGNS[index]}`), birdX + bird * 0.560, bird * 0.460, bird * 0.500, perch - bird * 0.400);
      bubble.style.transformOrigin = '14% 100%';
      track(bubble, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 200, { s: 1.150 }, SOFT], ...range(4, (one): Key => [at + 300 + one * 110, { s: 1, r: one % 2 ? 6 : -6 }]), [at + 1100, { r: 0 }], [at + 1250, { o: 0 }]]);
    }
    const laughs = 8100;
    track(parrot, [...nods, ...range(9, (one): Key => [laughs + one * 190, { r: one % 2 ? -8 : 8, y: one % 2 ? 0 : -h * 0.014 }, SOFT])]);
    jaw.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(28deg)' }, { transform: 'rotate(0deg)' }], { delay: laughs, duration: 190, iterations: 9 });
    // To the telephone, that is not ringing; to the door, where nobody is; to the bowl, and there is nothing in it.
    const size = h * 0.26;
    const goals = [phoneX + size * 0.500, doorX - size * 0.100, bowlX - size * 0.560];
    const runner = p.prop(`<div class="way" style="position:absolute;inset:0">${sideSvg(0)}</div>`, 0, size, size * 0.600, foot + h * 0.030);
    const from = X(0.200);
    const run: Key[] = [[300, { x: from, y: 0, r: 0 }]];
    const ways: Keyframe[] = [];
    const [a, z] = [300, 9900];
    const when = (at: number) => (at - a) / (z - a);
    let was = from;
    ways.push({ offset: 0, transform: 'scaleX(-1)' });
    for (const [index, at] of calls.entries()) {
      const goal = goals[index]!;
      const way = goal > was ? 1 : -1;
      const last = ways.at(-1)!.transform as string;
      ways.push({ offset: when(at + 240), transform: last }, { offset: when(at + 241), transform: `scaleX(${way})` });
      run.push([at + 60, { x: was, y: 0, r: 0 }, OUT], [at + 160, { y: -h * 0.050 }, IN], [at + 300, { y: 0 }]);
      for (const step of range(6, (one) => one)) run.push([at + 300 + (step + 1) * 105, { x: was + (goal - was) * ((step + 1) / 6), y: step % 2 ? 0 : -h * 0.026, r: step % 2 ? way * 4 : -way * 4 }]);
      run.push([at + 1000, { r: 0, x: goal + way * size * 0.060 }, SOFT], [at + 1150, { x: goal }], [at + 1500, { r: 0 }, SOFT], [at + 1700, { r: -way * 5 }, SOFT], [at + 1950, { r: 0 }]);
      p.say('scuttle', at + 300);
      was = goal;
    }
    ways.push({ offset: 1, transform: ways.at(-1)!.transform as string });
    track(runner, [...run, [laughs + 300, { r: 0 }, SOFT], [laughs + 700, { r: -9 }]]);
    runner.querySelector('.way')!.animate(ways, { delay: a, duration: z - a, fill: 'both' });
    p.say('jingle', calls[0]!, calls[0]! + 260, calls[0]! + 520);
    p.say('tok', calls[1]!);
    p.say('jingle', calls[1]! + 40);
    p.say('clank', calls[2]!, calls[2]! + 220);
    p.say('squeak', laughs, laughs + 380, laughs + 760, laughs + 1140);
    p.voice('meow1', calls[0]! + 1500, 1, 0.400);
    p.voice('meow3', calls[1]! + 1500, 1, 0.400);
    p.voice('meow4', calls[2]! + 1450, 0.900, 0.450);
  }],
  show: { shapes: ['leaf', 'star', 'dot'], colors: FEATHERS },
};
export default day;
