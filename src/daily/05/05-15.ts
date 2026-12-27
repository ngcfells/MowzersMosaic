/** Bring Flowers to Someone Day: a cart goes from door to door, and at each a tile is traded for a bloom; one flower is passed from cat to cat, each adds one, and it comes back a bouquet. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const TINTS = ['#e0506c', '#ffd45c', '#8a7ae0', '#ff9a4c', '#f4a8d0'];
/** Three kinds of bloom, each 40 x 40 with its middle at 20, 20. */
const BLOOMS = [
  (tint: string) => `<g fill="${tint}" stroke="#4a2c3c" stroke-width="1.600">${range(7, (one) => `<ellipse cx="20" cy="9" rx="5" ry="8.500" transform="rotate(${(one * 360) / 7} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="6.500" fill="#7a4a1c" stroke="#4a2c0c" stroke-width="1.500"/>`,
  (tint: string) => `<path d="M20 36 C4 32 4 16 8 6 L15 14 L20 4 L25 14 L32 6 C36 16 36 32 20 36 Z" fill="${tint}" stroke="#4a2c3c" stroke-width="1.800" stroke-linejoin="round"/><path d="M15 14 C14 22 16 28 20 34 M25 14 C26 22 24 28 20 34" fill="none" stroke="#4a2c3c" stroke-width="1.300" opacity="0.550"/>`,
  (tint: string) => `<circle cx="20" cy="20" r="16" fill="${tint}" stroke="#4a2c3c" stroke-width="1.800"/><path d="M20 20 C20 14 28 14 28 21 C28 30 14 30 13 21 C12 10 28 8 32 18" fill="none" stroke="#4a2c3c" stroke-width="2" stroke-linecap="round" opacity="0.650"/>`,
] as const;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    // Streets, not rows: the cart has four or five of them to do.
    const streets = Math.max(3, Math.min(4, Math.round(b.rows / 4)));
    const street = height / streets;
    const [start, end] = [500, 3700];
    const each = (end - start) / streets;
    const wide = Math.min(street * 1.300, width * 0.42);
    const tall = wide * 0.7;
    const cart = b.prop(`<div class="way" style="width:100%;height:100%">${svg('0 0 100 70', `${[[24, 14, 0, 0], [44, 8, 1, 1], [64, 13, 2, 2], [34, 22, 1, 3], [54, 21, 0, 4], [76, 22, 1, 0]].map(([x, y, kind, tint]) => `<g transform="translate(${x! - 11} ${y! - 11}) scale(0.560)">${BLOOMS[kind!]!(TINTS[tint!]!)}</g>`).join('')}<path d="M8 28 H92 L84 52 H16 Z" fill="#6ab0a0" stroke="#1c4840" stroke-width="2.600" stroke-linejoin="round"/><path d="M12 38 H88" stroke="#fff3d8" stroke-width="3"/><path d="M8 28 L-6 20" stroke="#1c4840" stroke-width="4" stroke-linecap="round"/><g class="wheel"><circle cx="34" cy="56" r="11" fill="#fff3d8" stroke="#5c3818" stroke-width="3"/><path d="M34 45 V67 M23 56 H45" stroke="#5c3818" stroke-width="2"/></g><g class="wheel"><circle cx="68" cy="56" r="11" fill="#fff3d8" stroke="#5c3818" stroke-width="3"/><path d="M68 45 V67 M57 56 H79" stroke="#5c3818" stroke-width="2"/></g>`)}</div>`, 0, 0, wide, tall);
    cart.style.zIndex = '5';
    const ends = [left - wide, right + wide];
    const keys: Key[] = [];
    const turns: Keyframe[] = [];
    for (const index of range(streets, (one) => one)) {
      const y = top + (index + 0.62) * street;
      const way = index % 2 ? -1 : 1;
      const at = start + index * each;
      keys.push([at, { x: ends[index % 2], y }]);
      for (const step of range(8, (one) => one)) keys.push([at + ((step + 1) / 8) * each * 0.96, { x: ends[index % 2]! + way * (ends[1]! - ends[0]!) * ((step + 1) / 8), y: y - (step % 2 ? 0 : 5) }]);
      turns.push({ transform: `scaleX(${way})`, offset: index / streets }, { transform: `scaleX(${way})`, offset: (index + 0.980) / streets });
      b.say('rattle', at + 200);
    }
    track(cart, keys);
    cart.querySelector('.way')!.animate([...turns, { transform: `scaleX(${(streets - 1) % 2 ? -1 : 1})` }], { delay: start, duration: end - start, fill: 'both' });
    for (const [index, wheel] of [...cart.querySelectorAll<SVGGElement>('.wheel')].entries()) {
      wheel.style.transformOrigin = `${index ? 68 : 34}px 56px`;
      wheel.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { delay: start, duration: 500, iterations: Math.ceil((end - start) / 500) });
    }
    const tie = { x: b.mid.x, y: b.mid.y + height * 0.24 };
    const gather = end + 150;
    for (const tile of b.tiles) {
      const index = Math.min(streets - 1, Math.floor((tile.y - top) / street));
      const way = index % 2 ? -1 : 1;
      const part = (tile.x - ends[0]!) / (ends[1]! - ends[0]!);
      const at = start + index * each + (way > 0 ? part : 1 - part) * each * 0.96;
      const kind = (tile.row * 2 + tile.col) % 3;
      const tint = TINTS[(tile.row + tile.col * 3) % 5]!;
      const bloom = cover(tile, 'inset:-12%;z-index:6', `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block">${BLOOMS[kind]!(tint)}</svg>`);
      track(bloom, [[at + 60, { s: 0, r: -120 }, OUT], [at + 300, { s: 1.180, r: 8 }, SOFT], [at + 420, { s: 1, r: 0 }]]);
      // The tile is the price: it goes along with the cart.
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at, { o: 1 }, IN], [at + 150, { x: way * b.size * 0.6, y: -b.size * 0.4, s: 0.3 }], [at + 160, { o: 0 }]]);
      // All of it in one bunch, for whoever opens next.
      const angle = (tile.dx / (width / 2)) * 1.150;
      const far = height * (0.2 + 0.2 * ((tile.row * 7 + tile.col * 3) % 10) / 10);
      const goal = { x: tie.x + Math.sin(angle) * far * 0.9 - tile.x, y: tie.y - Math.cos(angle) * far - height * 0.1 - tile.y };
      const lag = b.random() * 200;
      track(tile.el, [[gather + lag, { x: 0, y: 0 }, SOFT], [gather + lag + 520, { ...goal, s: Math.min(1.300, (width * 0.13) / b.size), r: angle * 40 }], [4750, {}, IN], [5450, { y: goal.y - b.view.height }]]);
    }
    const wrap = b.prop(svg('0 0 100 100', '<path d="M6 8 C30 22 70 22 94 8 L58 78 L70 100 H30 L42 78 Z" fill="#fff3d8" stroke="#a8845c" stroke-width="2.600" stroke-linejoin="round"/><path d="M50 18 V74 M28 16 L46 76 M72 16 L54 76" stroke="#d8bc90" stroke-width="2"/><path d="M36 72 H64 V82 H36 Z" fill="#e0506c" stroke="#6a1428" stroke-width="2"/><path d="M50 77 C36 62 26 72 34 80 C28 90 42 92 50 77 C64 62 74 72 66 80 C72 90 58 92 50 77 Z" fill="#e0506c" stroke="#6a1428" stroke-width="2" stroke-linejoin="round"/>'), tie.x, tie.y + height * 0.060, width * 0.5, height * 0.34);
    wrap.style.zIndex = '5';
    track(wrap, [[gather + 200, { y: b.view.height * 0.5 }, OUT], [gather + 620, { y: 0 }], [4750, {}, IN], [5450, { y: -b.view.height }]]);
    b.say('pop', 900, 1400, 1900, 2400, 2900, 3400);
    b.say('swish', gather + 200);
    b.say('whoosh', 4800);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#b4e0f4, #f0f6d8)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V46 C80 20 170 50 250 34 C310 22 360 40 400 30 V100 Z" fill="#a8d890"/><path d="M0 100 V70 C120 54 270 76 400 62 V100 Z" fill="#8cc874"/></svg>', mid, w, h * 0.4);
    const foot = p.floor - h * 0.1;
    const count = phone ? 4 : 6;
    const span = Math.min(w * 0.94, h * 1.900);
    const lane = span / count;
    const size = Math.min(h * 0.38, lane * 1.120);
    // Down the wall they sit, one next to the other.
    p.prop(`<svg viewBox="0 0 ${count * 60} 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H${count * 60} V10 H0 Z" fill="#d8c8b0" stroke="#7a6a54" stroke-width="2"/><path d="M4 10 H${count * 60 - 4} V40 H4 Z" fill="#c4b094" stroke="#7a6a54" stroke-width="2"/>${range(count * 2, (one) => `<path d="M${one * 30 + 10} 18 h18 M${one * 30 - 4} 29 h18" stroke="#a08c6c" stroke-width="2" stroke-linecap="round"/>`).join('')}</svg>`, mid, span, h * 0.12, p.floor - h * 0.010);
    const paints = [0, 1, 5, 3, 4, 6];
    const x = (index: number) => mid - span / 2 + (index + 0.5) * lane;
    const [first, pass] = [900, phone ? 900 : 600];
    const arrives = (index: number) => first + index * pass;
    const last = arrives(count - 1);
    const home = last + 900;
    const got = home + (phone ? 1300 : 1500);
    for (const index of range(count, (one) => one)) {
      const coat = catCoat(paints[index]!);
      const cat = p.prop(catSitSvg(paints[index]!, 'happy'), x(index), size * 0.780, size, foot);
      const own: Key[] = index === 0
        ? [[arrives(0) - 300, { r: 0 }, SOFT], [arrives(0) + 150, { r: 9 }, SOFT], [arrives(0) + 500, { r: 0 }], [got - 700, {}, SOFT], [got - 350, { r: 5 }], [got, { r: 0 }], [got + 80, { o: 1 }], [got + 81, { o: 0 }]]
        : [[arrives(index) - 350, { r: 0 }, SOFT], [arrives(index), { r: -8 }, SOFT], [arrives(index) + pass * 0.5, { r: index < count - 1 ? 9 : 0 }, SOFT], [arrives(index) + pass, { r: 0 }], [got - 200, {}, SOFT], [got + 200, { r: -7 }, SOFT], [got + 1400, {}, SOFT], [got + 1800, { r: 0 }]];
      track(cat, own);
      p.voice((['meow1', 'trill1', 'meow2', 'kitten1', 'meow3', 'trill2'] as const)[index]!, arrives(index) + 60, 1.200, 0.300);
      if (index) continue;
      // The first one gets it back, and has both arms full.
      const full = p.prop(catSitSvg(paints[0]!, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${catHold(coat, '<path d="M18 40 L25 62 L32 40 Z" fill="#fff3d8" stroke="#a8845c" stroke-width="1.500" stroke-linejoin="round"/>', [[-1, [21, 48]], [1, [29, 50]]])}</svg>`), x(0), size * 0.780, size, foot);
      track(full, [[got + 80, { o: 0 }], [got + 81, { o: 1 }], ...range(5, (one): Key => [got + 300 + one * 420, { r: one % 2 ? 5 : -5, y: one % 2 ? 0 : -h * 0.012 }, SOFT])]);
    }
    // The bunch: a stem more at each stop, and it grows with every pair of paws.
    const bunch = size * 0.9;
    const PLACES = [[50, 26], [30, 36], [70, 36], [40, 14], [62, 13], [50, 44]] as const;
    const hands = foot - size * 0.200;
    const posy = p.prop(svg('0 0 100 100', `<g stroke="#4c8a3c" stroke-width="3.400" fill="none" stroke-linecap="round">${PLACES.slice(0, count).map(([px, py], index) => `<path class="stem stem${index}" d="M${px} ${py} Q${(px + 50) / 2} 66 50 96"/>`).join('')}</g>${PLACES.slice(0, count).map(([px, py], index) => `<g class="bloom bloom${index}"><g transform="translate(${px - 17} ${py - 17}) scale(0.850)">${BLOOMS[index % 3]!(TINTS[index % 5]!)}</g></g>`).join('')}`), x(0), bunch, bunch, hands);
    const over = Math.min(h * 0.16, size * 0.42);
    const keys: Key[] = [[first - 500, { s: 0, o: 0 }], [first - 490, { o: 1 }, OUT], [first - 150, { s: 1 }]];
    for (const index of range(count - 1, (one) => one)) {
      const at = arrives(index) + pass * 0.5;
      const [from, to] = [x(index) - x(0), x(index + 1) - x(0)];
      keys.push([at, { x: from, y: 0, r: 0 }, OUT], [at + pass * 0.250, { x: (from + to) / 2, y: -over * 0.5, r: 10 }, IN], [at + pass * 0.5, { x: to, y: 0, r: 0 }]);
      p.say('hop', at);
    }
    // Back over all their heads in one long throw.
    const across = x(count - 1) - x(0);
    keys.push([home, { x: across, y: 0, r: 0 }, OUT], [home + (got - home) / 2, { x: across / 2, y: -h * 0.36, r: -180, s: 1.150 }, IN], [got, { x: 0, y: -size * 0.050, r: -360, s: 1.150 }, OUT], [got + 200, { y: 0 }], [got + 201, { r: -360 }], ...range(5, (one): Key => [got + 300 + one * 420, { r: -360 + (one % 2 ? 5 : -5), y: one % 2 ? 0 : -h * 0.012 }, SOFT]));
    track(posy, keys);
    for (const index of range(count, (one) => one)) {
      const at = index ? arrives(index) + 80 : 0;
      if (!index) continue;
      const bloom = posy.querySelector<SVGGElement>(`.bloom${index}`)!;
      const [px, py] = PLACES[index]!;
      bloom.style.transformOrigin = `${px}px ${py}px`;
      track(bloom, [[at, { s: 0 }, OUT], [at + 200, { s: 1.250 }, SOFT], [at + 320, { s: 1 }]]);
      track(posy.querySelector(`.stem${index}`)!, [[at, { o: 0 }], [at + 100, { o: 1 }]]);
      p.say('pop', at + 60);
    }
    for (const index of range(6, (one) => one)) {
      const petal = p.prop(svg('0 0 20 20', `<path d="M10 1 C19 6 17 17 10 19 C3 17 1 6 10 1 Z" fill="${TINTS[index % 5]}" stroke="#4a2c3c" stroke-width="1.200"/>`), x(0) + (index - 2) * size * 0.180, h * 0.030, h * 0.030, hands - bunch * 0.6);
      const at = got + 60 + index * 50;
      track(petal, [[at, { o: 0 }], [at + 10, { o: 1 }, OUT], [at + 300, { y: -h * 0.080, x: (index - 2) * h * 0.030, r: 90 }, SOFT], [at + 1300, { y: h * 0.220, x: (index - 2) * h * 0.060, r: 320, o: 0 }]]);
    }
    p.say('whoosh', home);
    p.say('jingle', got);
    p.voice('purr', got + 400);
  }],
  show: { shapes: ['flower', 'petal', 'heart'], colors: TINTS },
};
export default day;
