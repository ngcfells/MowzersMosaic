/** Nowruz: an egg on a mirror turns at the moment spring begins, and the winter side of each tile turns away; wheat sprouts in a dish, is tied in knots, and is set on a stream to float off. */
import { IN, OUT, SOFT, cover, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const BLOOMS = ['#f39ac0', '#ffd45c', '#b58ae8', '#ff8a6a', '#ffffff'];

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height } = b.box;
    const far = Math.max(...b.tiles.map(({ dx, dy }) => Math.hypot(dx, dy)));
    const turn = 2300;
    for (const tile of b.tiles) {
      const winter = cover(tile, 'border-radius:8%;background:linear-gradient(135deg, #f4fbff, #b8d8ee)', '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 7 V33 M8.7 13.5 L31.3 26.5 M8.7 26.5 L31.3 13.5 M16 9 L20 13 L24 9 M16 31 L20 27 L24 31" fill="none" stroke="#7aa8cc" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      const petal = BLOOMS[(tile.row * 3 + tile.col * 2) % BLOOMS.length]!;
      const spring = cover(tile, 'border-radius:8%;background:linear-gradient(135deg, #a8dc7a, #6bb84a)', `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="${petal}" stroke="#3f7a2c" stroke-width="1.2">${range(5, (index) => `<ellipse cx="20" cy="11.5" rx="5" ry="7" transform="rotate(${index * 72} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="4" fill="${petal === '#ffd45c' ? '#c9702c' : '#ffd45c'}"/></svg>`);
      const frost = 250 + b.random() * 700;
      const near = Math.hypot(tile.dx, tile.dy) / far;
      const at = turn + near * 1100;
      const mid = at + 230;
      track(winter, [[frost, { o: 0 }], [frost + 250, { o: 1 }], [mid - 1, {}], [mid, { o: 0 }]]);
      track(spring, [[mid - 1, { o: 0 }], [mid, { o: 1 }]]);
      const goes = 4150 + near * 350 + b.random() * 250;
      track(tile.el, [[at, { ry: 0 }, IN], [mid, { ry: 90 }, OUT], [at + 460, { ry: 180 }], [goes, { y: 0, s: 1 }, IN], [goes + 600, { y: -height * 0.35 - b.random() * height * 0.3, x: (b.random() - 0.5) * width * 0.7, r: 200 * (b.random() - 0.5), s: 0.2, o: 0 }]]);
    }
    const size = Math.min(width * 0.52, height * 0.4);
    const mirror = b.prop(svg('0 0 100 60', '<ellipse cx="50" cy="32" rx="48" ry="25" fill="#c9983c" stroke="#5c3a10" stroke-width="2.4"/><ellipse cx="50" cy="30" rx="42" ry="20" fill="#d6ecf6" stroke="#8a6420" stroke-width="2"/><path d="M22 34 L40 16 M30 40 L56 14" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.8"/>'), b.mid.x, b.mid.y + size * 0.3, size, size * 0.6);
    const egg = b.prop(svg('0 0 60 80', '<path d="M30 3 C46 3 57 30 57 48 C57 66 45 77 30 77 C15 77 3 66 3 48 C3 30 14 3 30 3 Z" fill="#e0405c" stroke="#5c1024" stroke-width="2.6"/><path d="M6 36 Q15 28 22 36 T38 36 T54 36 M4 56 Q13 48 21 56 T38 56 T56 56" fill="none" stroke="#ffe08a" stroke-width="4"/><g fill="#ffffff"><circle cx="14" cy="46" r="3"/><circle cx="30" cy="46" r="3"/><circle cx="46" cy="46" r="3"/><circle cx="30" cy="20" r="3.4"/><circle cx="21" cy="24" r="2.4"/><circle cx="39" cy="24" r="2.4"/></g>'), b.mid.x, b.mid.y - size * 0.02, size * 0.42, size * 0.56);
    mirror.style.zIndex = '4';
    egg.style.zIndex = '4';
    egg.style.transformOrigin = '50% 92%';
    track(mirror, [[500, { s: 0 }, OUT], [850, { s: 1 }], [4300, {}, IN], [4750, { s: 0 }]]);
    // It lies still until the year is over, to the second.
    track(egg, [[800, { s: 0, y: -size * 0.3 }, OUT], [1150, { s: 1, y: 0 }], [turn - 550, { r: 0 }, SOFT], [turn - 400, { r: 5 }, SOFT], [turn - 250, { r: -7 }, SOFT], [turn - 100, { r: 10 }, SOFT], [turn, { r: 0 }], [turn + 40, { ry: 0 }, OUT], [turn + 1700, { ry: 720 }], [4300, {}, IN], [4750, { s: 0 }]]);
    const ring = b.prop('', b.mid.x, b.mid.y, size);
    ring.style.cssText += ';border-radius:50%;border:5px solid #ffe08a;box-sizing:border-box;z-index:4';
    track(ring, [[turn, { s: 0.3, o: 0 }], [turn + 30, { o: 1 }, OUT], [turn + 1000, { s: 3.4, o: 0 }]]);
    b.say('tok', turn - 550, turn - 250);
    b.say('jingle', turn);
    b.say('swish', turn + 200, turn + 700);
    b.say('gust', 4250);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#a8dcf4, #f0f8dc)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // Hills in new green, a tree in flower, a stream in front.
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V54 C60 20 130 24 200 50 C270 74 330 30 400 38 V100 Z" fill="#9cd07c"/><path d="M0 100 V74 C80 52 170 66 240 74 C300 80 350 62 400 66 V100 Z" fill="#7cba5c"/></svg>', mid, w, h * 0.62);
    const tree = Math.min(h * 0.6, w * 0.62);
    p.prop(svg('0 0 100 100', '<path d="M46 100 C50 76 46 66 32 50 M50 74 C58 60 66 56 74 46" fill="none" stroke="#6b4a34" stroke-width="7" stroke-linecap="round"/><g fill="#f8c4dc"><circle cx="28" cy="40" r="19"/><circle cx="50" cy="26" r="22"/><circle cx="74" cy="38" r="19"/><circle cx="52" cy="46" r="17"/></g><g fill="#ffffff" opacity="0.75"><circle cx="22" cy="34" r="5"/><circle cx="46" cy="18" r="6"/><circle cx="70" cy="32" r="5"/><circle cx="58" cy="42" r="4"/><circle cx="34" cy="48" r="4"/></g>'), w * (phone ? 0.18 : 0.14), tree, tree, p.floor - h * 0.3);
    const waves = Math.max(5, Math.round(w / 110));
    const stream = p.prop(`<svg viewBox="0 0 ${waves * 40} 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V8 ${range(waves, (index) => `Q${index * 40 + 10} 0 ${index * 40 + 20} 8 T${(index + 1) * 40} 8`).join(' ')} V60 Z" fill="#5cb4dc"/>${range(waves, (index) => `<path d="M${index * 40 + 4} ${22 + (index % 3) * 8} q8 -5 16 0 t16 0" fill="none" stroke="#c4ecfa" stroke-width="2.4" stroke-linecap="round"/>`).join('')}</svg>`, mid, w * 1.24, h * 0.26);
    track(stream, range(9, (beat): Key => [beat * 1240, { x: beat % 2 ? w * 0.04 : -w * 0.04 }, SOFT]));
    const size = Math.min(h * 0.34, w * 0.4);
    const bank = p.floor - h * 0.24;
    // A cloth on the grass, and the dish on it.
    p.prop('<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M26 2 H174 L198 38 H2 Z" fill="#e0405c" stroke="#7a1830" stroke-width="2"/><path d="M34 8 H166 L182 32 H18 Z" fill="none" stroke="#ffe08a" stroke-width="2.6"/></svg>', mid, size * 1.5, h * 0.09, bank + h * 0.02);
    const [grow, tie, lift, floats] = [800, 3700, 5700, 6700];
    const boat = p.prop('', mid, size, size, bank - h * 0.01);
    boat.style.transformOrigin = '50% 90%';
    const blades = range(17, (index) => {
      const x = 22 + index * 3.5;
      const lean = (index - 8) * 1.5;
      return `<path class="blade" d="M${x} 76 C${x + lean * 0.3} 56 ${x + lean * 0.4} 40 ${x + lean} ${24 + ((index * 5) % 4) * 3}" fill="none" stroke="${index % 2 ? '#4aa03c' : '#7cc84a'}" stroke-width="3.4" stroke-linecap="round"/>`;
    }).join('');
    boat.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${blades}<g class="knots" fill="none" stroke="#3f8a34" stroke-width="3.4" stroke-linecap="round"><path d="M30 34 C36 26 42 34 35 38 C30 40 29 32 38 30"/><path d="M62 34 C68 26 74 34 67 38 C62 40 61 32 70 30"/></g><path d="M10 74 H90 C88 92 72 96 50 96 C28 96 12 92 10 74 Z" fill="#3f8ac0" stroke="#174a6b" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 82 q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t10 0" fill="none" stroke="#ffffff" stroke-width="2.4"/><g class="ribbon"><path d="M22 62 C40 68 60 68 78 62" fill="none" stroke="#d9304c" stroke-width="6" stroke-linecap="round"/><path d="M50 66 C38 52 30 60 36 68 C42 72 48 70 50 66 C52 70 58 72 64 68 C70 60 62 52 50 66 Z M48 68 L42 82 M52 68 L58 82" fill="#f0506a" stroke="#8a1830" stroke-width="2" stroke-linejoin="round"/></g></svg>`;
    for (const [index, blade] of [...boat.querySelectorAll<SVGElement>('.blade')].entries()) {
      blade.style.transformOrigin = '50px 76px';
      const at = grow + ((index * 7) % 17) * 70;
      track(blade, [[at, { sy: 0 }, OUT], [at + 500, { sy: 0.45 }], [at + 700, {}, OUT], [at + 1500, { sy: 1 }]]);
    }
    const knots = boat.querySelector<SVGElement>('.knots')!;
    track(knots, [[tie + 250, { o: 0 }], [tie + 500, { o: 1 }]]);
    const ribbon = boat.querySelector<SVGElement>('.ribbon')!;
    ribbon.style.transformOrigin = '50px 66px';
    track(ribbon, [[tie + 800, { s: 0 }, OUT], [tie + 1050, { s: 1.2 }], [tie + 1200, { s: 1 }]]);
    const down = p.floor - h * 0.1 - bank;
    const bob = (at: number, count: number, from: number, to: number): Key[] => range(count, (one): Key => [at + (one + 1) * 330, { x: from + ((to - from) * (one + 1)) / count, y: down + (one % 2 ? -1 : 1) * h * 0.01, r: one % 2 ? 3 : -3 }, SOFT]);
    track(boat, [[300, { y: -h * 0.02, s: 0.9 }, OUT], [600, { y: 0, s: 1 }], [lift, { y: 0 }, SOFT], [lift + 400, { y: -h * 0.06 }, SOFT], [floats, { y: down, s: 0.92 }], ...bob(floats, 9, 0, w * 0.5 + size)]);
    // Two pairs of paws tie it, a wish in each knot, and let it go.
    const long = h * 0.7;
    const arm = Math.min(size * 0.26, 60);
    for (const [index, side] of [-1, 1].entries()) {
      const coat = catCoat(index ? 4 : 0);
      const paw = p.prop(reach(coat.fur, coat.line, (40 * long) / arm), mid + side * size * 0.24, arm, long, bank + long - size * 0.28);
      paw.style.transformOrigin = '50% 0';
      const lean = -side * 9;
      track(paw, [[tie - 400, { x: side * size * 0.5, y: h * 0.6, r: lean, o: 1 }, OUT], [tie, { x: 0, y: -size * 0.16 }, SOFT], ...range(6, (beat): Key => [tie + 120 + beat * 160, { x: (beat % 2 ? 1 : -1) * size * 0.05, y: -size * (beat % 2 ? 0.2 : 0.12) }, SOFT]), [tie + 1250, { x: 0, y: 0 }, SOFT], [lift, { x: side * size * 0.06, y: size * 0.1 }, SOFT], [lift + 400, { y: size * 0.1 - h * 0.06 }, SOFT], [floats, { y: down + size * 0.1 }], [floats + 250, {}, IN], [floats + 800, { x: side * size * 0.6, y: h * 0.7 }]]);
    }
    for (const index of range(3, (one) => one)) {
      const fish = p.prop(svg('0 0 60 30', '<path d="M40 15 C32 4 14 4 6 15 C14 26 32 26 40 15 Z M38 15 L56 4 C52 12 52 18 56 26 Z" fill="#ff8a3a" stroke="#a8420c" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="13" r="2" fill="#17120f"/>').replace('<svg ', '<svg style="transform:scaleX(-1)" '), 0, h * 0.07, h * 0.035, p.floor - h * (0.03 + index * 0.025));
      const at = 1400 + index * 500;
      track(fish, [[at, { x: -h * 0.1 }, SOFT], [at + 2600, { x: w * (0.3 + index * 0.12), y: -h * 0.01 }, SOFT], [floats + 300 + index * 150, { x: w * (0.36 + index * 0.1), y: 0 }, IN], [9700, { x: w * 1.1 + index * h * 0.1 }]]);
    }
    p.say('crackle', grow, grow + 700);
    p.say('pluck', tie + 300, tie + 600);
    p.say('squeak', tie + 1050);
    p.say('splash', floats);
    p.voice('trill1', floats + 700);
    p.say('cheep', 1500, 5000, 8600);
    p.say('oar', floats + 1500);
  }],
  show: { shapes: ['petal', 'flower', 'leaf'], colors: ['#f8c4dc', '#7cc84a', '#ffe08a', '#e0405c'] },
};
export default day;
