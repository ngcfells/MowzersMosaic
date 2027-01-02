/** Pigs-in-a-Blanket Day: a blanket is pulled up over each tile, it is rolled in tight, and the tray is taken off; piglets are read a story and tucked in, and one has to go back for its bear. */
import { IN, OUT, SOFT, cover, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

/** A piglet's face, 60 x 50. */
const PIG = (awake: boolean) =>
  `<path d="M14 18 L6 2 L26 9 Z M46 18 L54 2 L34 9 Z" fill="#f090a8" stroke="#8a3c54" stroke-width="2" stroke-linejoin="round"/><ellipse cx="30" cy="27" rx="24" ry="21" fill="#f8b4c4" stroke="#8a3c54" stroke-width="2.200"/><ellipse cx="30" cy="32" rx="10" ry="7.500" fill="#f090a8" stroke="#8a3c54" stroke-width="1.800"/><ellipse cx="26.500" cy="32" rx="1.800" ry="2.800" fill="#8a3c54"/><ellipse cx="33.500" cy="32" rx="1.800" ry="2.800" fill="#8a3c54"/><path d="M24 42 q6 4 12 0" fill="none" stroke="#8a3c54" stroke-width="1.800" stroke-linecap="round"/>${awake ? '<circle cx="19" cy="22" r="2.700" fill="#2c1018"/><circle cx="41" cy="22" r="2.700" fill="#2c1018"/><circle cx="20" cy="21" r="0.900" fill="#fff"/><circle cx="42" cy="21" r="0.900" fill="#fff"/>' : '<path d="M15 22 q4 3.400 8 0 M37 22 q4 3.400 8 0" fill="none" stroke="#2c1018" stroke-width="2" stroke-linecap="round"/>'}`;
const BEAR = '<circle cx="9" cy="8" r="6" fill="#b07840" stroke="#4a2c10" stroke-width="1.800"/><circle cx="31" cy="8" r="6" fill="#b07840" stroke="#4a2c10" stroke-width="1.800"/><ellipse cx="20" cy="38" rx="14" ry="13" fill="#b07840" stroke="#4a2c10" stroke-width="2"/><ellipse cx="20" cy="17" rx="15" ry="13" fill="#b07840" stroke="#4a2c10" stroke-width="2"/><ellipse cx="20" cy="21" rx="6.500" ry="5" fill="#e8c890"/><circle cx="14" cy="14" r="1.900" fill="#17120f"/><circle cx="26" cy="14" r="1.900" fill="#17120f"/><ellipse cx="20" cy="19.500" rx="2.200" ry="1.600" fill="#17120f"/><path d="M8 34 l-6 5 M32 34 l6 5" stroke="#4a2c10" stroke-width="6.400" stroke-linecap="round"/><path d="M8 34 l-6 5 M32 34 l6 5" stroke="#b07840" stroke-width="4" stroke-linecap="round"/><path d="M14 28 L26 32 M26 28 L14 32" stroke="#e0405c" stroke-width="2.600" stroke-linecap="round"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const tray = b.prop('', b.mid.x, b.mid.y, width * 1.05, height * 1.04, true);
    tray.style.cssText += ';background:linear-gradient(135deg, #8a939e, #b8c2cc 45%, #848d98);border:4px solid #5c6470;border-radius:14px;box-sizing:border-box';
    const lift = 4250;
    const gone = b.view.height * 1.1;
    const off = (extra: Key[] = []): Key[] => [...extra, [lift, { y: 0 }, SOFT], [lift + 260, { y: b.size * 0.3 }, IN], [lift + 1050, { y: -gone }]];
    track(tray, [[300, { o: 0 }], [600, { o: 1 }], ...off()]);
    for (const tile of b.tiles) {
      const at = 700 + ((tile.row + tile.col) / (b.rows + b.cols)) * 1500;
      // Pulled up from its feet; then one turn, and it is a small roll with two ends that look out.
      const dough = cover(tile, 'inset:-1%;border-radius:16%;background:linear-gradient(#f8e0ac, #eec888);box-shadow:inset 0 0 0 1.500px #b88a44;transform-origin:50% 100%');
      track(dough, [[at, { sy: 0 }, OUT], [at + 260, { sy: 1 }], [at + 640, {}], [at + 700, { o: 0 }]]);
      const roll = cover(tile, 'inset:-4%', '<svg viewBox="0 0 60 60" aria-hidden="true" style="width:100%;height:100%;display:block;overflow:visible"><path d="M8 22 H52 C60 22 60 40 52 40 H8 C0 40 0 22 8 22 Z" fill="#c8604c" stroke="#6a2418" stroke-width="2.200"/><path d="M14 18 C18 12 42 12 46 18 C50 24 50 38 46 44 C42 50 18 50 14 44 C10 38 10 24 14 18 Z" fill="#f3cf8c" stroke="#9a6a24" stroke-width="2.400"/><path d="M22 15 L34 47 M34 14 L44 42" stroke="#c8964c" stroke-width="3" stroke-linecap="round"/><path class="gold" d="M16 24 C18 16 40 15 44 22" fill="none" stroke="#fff3cc" stroke-width="3" stroke-linecap="round"/></svg>');
      track(roll, [[at + 520, { o: 0 }], [at + 640, { o: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at + 260, { o: 1 }], [at + 300, { o: 0 }]]);
      roll.animate([{ filter: 'brightness(1.12) saturate(0.7)' }, { filter: 'brightness(0.96) saturate(1.2)' }], { delay: 2900, duration: 900, fill: 'both' });
      track(tile.el, off([[at + 260, { s: 1, r: 0 }, SOFT], [at + 450, { sy: 0.3 }, SOFT], [at + 640, { sy: 1, r: 360 }, OUT], [at + 760, { s: 0.92 }], [at + 860, { s: 1 }]]));
    }
    const warm = b.prop('', b.mid.x, b.mid.y, width * 1.1, height * 1.08);
    warm.style.cssText += ';background:radial-gradient(closest-side, #ff9a3c88, #ff8a2c22);z-index:4;border-radius:14px';
    track(warm, [[2750, { o: 0 }], [3250, { o: 1 }], [3750, {}], [4100, { o: 0 }]]);
    // Two paws in checked mitts.
    const coat = catCoat(0);
    const wide = Math.min(width * 0.24, 90);
    for (const side of [-1, 1]) {
      // Long enough to push the tray off the top; then it goes back down.
      const long = b.view.height * 1.6;
      const paw = b.prop(reach(coat.fur, coat.line, Math.round((long / wide) * 40)).replace(/<\/svg>$/, '<path d="M3 60 V22 C3 2 37 2 37 22 V60 Z" fill="#e0485c" stroke="#7a1426" stroke-width="2.400"/><path d="M3 52 H37 V62 H3 Z" fill="#fff" stroke="#7a1426" stroke-width="2"/><path d="M12 10 V50 M20 6 V50 M28 10 V50 M6 22 H34 M5 36 H35" stroke="#fff" stroke-width="1.400" opacity="0.700"/></svg>'), b.mid.x + side * width * 0.4, bottom - wide * 0.24 + long / 2, wide, long);
      paw.style.zIndex = '4';
      track(paw, [[3700, { y: b.view.height * 0.5 }, OUT], [4150, { y: 0 }], ...off(), [lift + 1060, {}, IN], [lift + 1400, { y: b.view.height * 0.5 }]]);
    }
    b.say('swish', 800, 1300, 1800);
    b.say('hop', 1200, 1700, 2200);
    b.say('burner', 2850);
    b.say('jingle', 3800);
    b.voice('purr', 4300);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#34406c, #56608c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(24, (one) => `<circle cx="${(one * 61.800) % 400}" cy="${(one * 37) % 96 + 2}" r="1.600" fill="#8a94c0"/>`).join('')}</svg>`, mid, w, h * 0.7, p.floor - h * 0.24);
    p.prop('', mid, w, h * 0.2).style.background = 'linear-gradient(#a87c5c, #7a5640)';
    // A window with the moon, and one long bed for five.
    p.prop(svg('0 0 70 70', '<circle cx="35" cy="35" r="31" fill="#1c2450" stroke="#e8d8c0" stroke-width="5"/><path d="M44 16 A19 19 0 1 0 54 44 A15 15 0 0 1 44 16 Z" fill="#fff0b8"/><path d="M35 4 V66 M4 35 H66" stroke="#e8d8c0" stroke-width="2.600"/>'), w * (phone ? 0.24 : 0.3), h * 0.2, h * 0.2, p.floor - h * 0.6);
    const count = 5;
    const bed = Math.min(w * 0.74, h * 1.02);
    const bedX = phone ? w * 0.6 : mid + h * 0.08;
    const each = (bed * 0.88) / count;
    const pig = each * 1.02;
    const foot = p.floor - h * 0.05;
    const bedTall = h * 0.27;
    p.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M2 60 V10 C2 0 198 0 198 10 V60 Z" fill="#b87c4c" stroke="#4a2a14" stroke-width="2"/></svg>', bedX, bed, bedTall * 1.24, foot);
    p.prop('', bedX, bed * 0.94, bedTall * 0.6, foot - bedTall * 0.38).style.cssText += ';background:#fff8ec;border-radius:14px;box-shadow:inset 0 0 0 2px #d8c8a8';
    const pillow = foot - bedTall * 0.56;
    const sleepAt = (index: number) => (index === 3 ? 8700 : 6500 + index * 330);
    const spot = (index: number) => bedX - bed * 0.44 + (index + 0.5) * each;
    // The fourth one, counted from the left, looks about, gets up, and comes back with somebody.
    const [leaves, back] = [4300, 7000];
    for (const index of range(count, (one) => one)) {
      const goes = index === 3;
      const make = (awake: boolean) => p.prop(svg('0 0 60 50', PIG(awake)), spot(index), pig, pig * 0.83, pillow);
      const awake = make(true);
      const asleep = make(false);
      const nods: Key[] = range(6, (one): Key => [900 + index * 110 + one * 500, { r: one % 2 ? 5 : -5 }, SOFT]);
      const at = sleepAt(index);
      if (goes) track(awake, [...nods, [leaves - 200, { r: 0 }, OUT], [leaves, { y: -h * 0.1 }, IN], [leaves + 90, { o: 1 }], [leaves + 100, { o: 0 }], [back + 800, { o: 0, y: -h * 0.06 }], [back + 810, { o: 1 }, IN], [back + 1000, { y: 0 }], [at, { r: 0 }], [at + 1, { o: 0 }]]);
      else track(awake, [...nods, [4600, { r: 0 }], [at, {}], [at + 1, { o: 0 }]]);
      track(asleep, [[at, { o: 0 }], [at + 1, { o: 1 }, SOFT], [at + 500, { r: index % 2 ? 6 : -6 }]]);
    }
    // The bear gets a place too.
    const inBed = p.prop(svg('0 0 40 52', BEAR), spot(3) + each * 0.47, pig * 0.42, pig * 0.55, pillow + pig * 0.12);
    track(inBed, [[back + 990, { o: 0 }], [back + 1000, { o: 1, s: 1.200 }, OUT], [back + 1200, { s: 1 }]]);
    // The blanket: striped, and it comes up to every chin.
    const blanket = p.prop(`<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V8 ${range(5, (one) => `Q${one * 40 + 20} ${one % 2 ? 2 : 0} ${one * 40 + 40} 8`).join(' ')} V60 Z" fill="#f3cf8c" stroke="#9a6a24" stroke-width="1.600"/><path d="M2 18 H198 M2 30 H198 M2 42 H198" stroke="#e08a4c" stroke-width="4"/><path d="M0 8 ${range(5, (one) => `Q${one * 40 + 20} ${one % 2 ? 2 : 0} ${one * 40 + 40} 8`).join(' ')} V14 H0 Z" fill="#fff3d8"/></svg>`, bedX, bed * 0.98, bedTall * 0.76, foot);
    blanket.style.transformOrigin = '50% 100%';
    track(blanket, [[500, { sy: 0.7 }], [5400, {}, SOFT], [6000, { sy: 0.92 }], [back + 1050, {}, SOFT], [back + 1500, { sy: 1 }], [8900, {}, SOFT], [9400, { sy: 1.020 }]]);
    p.prop('<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2 H200 V14 H0 Z" fill="#b87c4c" stroke="#4a2a14" stroke-width="2"/><path d="M6 14 V20 M194 14 V20" stroke="#4a2a14" stroke-width="8"/></svg>', bedX, bed * 1.02, h * 0.06, foot + h * 0.02);
    // Who reads: a cat on a stool, with a book and a lamp.
    const size = Math.min(h * 0.36, w * 0.28);
    const catX = Math.max(size * 0.42, bedX - bed / 2 - size * (phone ? 0.05 : 0.5));
    const BOOK = '<g transform="translate(29 45) rotate(6)"><path d="M-15 -10 L0 -7 L15 -10 V8 L0 11 L-15 8 Z" fill="#c0486c" stroke="#4a1428" stroke-width="1.600" stroke-linejoin="round"/><path d="M-13 -11 L0 -8 L13 -11 V6 L0 9 L-13 6 Z" fill="#fffbe8" stroke="#4a4034" stroke-width="1"/><path d="M0 -8 V9 M-10 -6 L-3 -4.500 M-10 -2 L-3 -0.500 M3 -4.500 L10 -6 M3 -0.500 L10 -2" stroke="#4a4034" stroke-width="1"/></g>';
    const reader = p.prop(catSitSvg(MOWZER, 'calm', 'up', { front: 'none' }).replace(/<\/svg>$/, `${catHold(catCoat(MOWZER), BOOK, [[-1, [14.5, 46.5]], [1, [43.5, 49]]])}</svg>`), catX, size * 0.78, size, p.floor - h * 0.02);
    track(reader, [...range(6, (one): Key => [800 + one * 550, { r: one % 2 ? 3 : -2 }, SOFT]), [4500, { r: 0 }], [7900, {}, SOFT], [8300, { r: 6 }, SOFT], [9100, { r: 0 }]]);
    for (const index of range(4, (one) => one)) {
      const bubble = p.prop([svg('0 0 40 40', '<path d="M20 3 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 Z" fill="#ffe08a"/>'), svg('0 0 40 40', '<path d="M4 36 V18 L20 4 L36 18 V36 Z" fill="#e88a5c"/><path d="M16 36 V24 H24 V36 Z" fill="#5c2a10"/>'), svg('0 0 40 40', '<path d="M4 30 C10 10 18 10 20 20 C24 8 34 10 38 6 C36 24 30 34 16 34 Z" fill="#8ac07a"/>'), svg('0 0 40 40', '<path d="M20 36 C2 24 4 8 14 8 C18 8 20 12 20 14 C20 12 22 8 26 8 C36 8 38 24 20 36 Z" fill="#f08aa0"/>')][index]!, catX + size * 0.42, h * 0.07, h * 0.07, p.floor - size * 0.8);
      const at = 900 + index * 750;
      track(bubble, [[at, { s: 0.2, o: 0 }], [at + 100, { o: 1 }, OUT], [at + 1100, { x: w * 0.08 + index * w * 0.04, y: -h * 0.22, s: 1.100 }], [at + 1500, { y: -h * 0.27, o: 0 }]]);
    }
    // On foot over the floor, in striped trousers, and back with the bear held high.
    const RUN = (load: string) => svg('0 0 70 90', `<path d="M20 70 V86 M42 70 V86" stroke="#8a3c54" stroke-width="9" stroke-linecap="round"/><path d="M20 70 V85 M42 70 V85" stroke="#f8b4c4" stroke-width="5.600" stroke-linecap="round"/><path d="M10 74 C6 52 16 44 31 44 C46 44 56 52 52 74 Z" fill="#7ab0e0" stroke="#2c4a74" stroke-width="2.200"/><path d="M10 56 H52 M9 66 H53" stroke="#fff" stroke-width="3"/>${load}<g transform="translate(1 0)">${PIG(true)}</g>`);
    const walk = (from: number, to: number, start: number, end: number): Key[] => range(9, (one): Key => [start + ((one + 1) / 9) * (end - start), { x: from + ((to - from) * (one + 1)) / 9, y: one % 2 ? 0 : -h * 0.02, r: one % 2 ? 3 : -3 }]);
    const [tall, wide] = [pig * 1.500, pig * 1.170];
    const out = w - spot(3) + wide;
    const going = p.prop(RUN(''), spot(3), wide, tall, p.floor - h * 0.012);
    track(going, [[leaves + 99, { o: 0, y: -h * 0.18 }], [leaves + 100, { o: 1 }, IN], [leaves + 320, { y: 0 }], ...walk(0, out, leaves + 340, leaves + 1300), [leaves + 1310, { o: 0 }]]);
    const coming = p.prop(RUN(`<g transform="translate(46 30) scale(0.800)">${BEAR}</g><path d="M46 56 L56 50" stroke="#8a3c54" stroke-width="8" stroke-linecap="round"/><path d="M46 56 L56 50" stroke="#f8b4c4" stroke-width="5" stroke-linecap="round"/>`), spot(3), wide, tall, p.floor - h * 0.012);
    track(coming, [[back - 700, { x: out, o: 1 }], ...walk(out, 0, back - 700, back + 480), [back + 500, { r: 0 }, OUT], [back + 780, { y: -h * 0.2 }], [back + 800, { o: 0 }]]);
    const mark = p.prop(svg('0 0 16 40', '<path d="M8 4 V24" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M8 4 V24" stroke="#e0405c" stroke-width="4.600" stroke-linecap="round"/><circle cx="8" cy="35" r="3.600" fill="#e0405c" stroke="#fff" stroke-width="1.600"/>'), spot(3), pig * 0.18, pig * 0.45, pillow - pig * 0.86);
    track(mark, [[3500, { s: 0 }, OUT], [3680, { s: 1.200 }], [3800, { s: 1 }], [leaves - 100, {}], [leaves - 90, { o: 0 }]]);
    p.voice('purr', 900);
    p.say('hop', leaves, back + 990);
    p.say('scuttle', leaves + 400, back - 500);
    p.say('swish', 5450, back + 1100);
    p.voice('snicker', 3550, 1.500, 0.35);
    p.voice('kitten1', 9000);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#f8b4c4', '#f3cf8c', '#e08a4c', '#7ab0e0'] },
};
export default day;
