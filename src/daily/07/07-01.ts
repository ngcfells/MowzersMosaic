/** International Joke Day: a chicken crosses the board to get to the other side, and the tiles want to know why; a jester pulls scarf after scarf out of its sleeve, and on the end is its other arm. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catGrip, catSitSvg, sitShoulder } from '../../ui/pets';

/** A hen on her way to the right, 80 x 80. */
const HEN = svg('0 0 80 80', '<g fill="none" stroke="#c8700c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><g class="leg one" style="transform-origin:36px 58px"><path d="M36 58 V72 h7 M36 72 l-5 3"/></g><g class="leg two" style="transform-origin:44px 58px"><path d="M44 58 V72 h7 M44 72 l-5 3"/></g></g><path d="M8 26 C4 14 14 12 18 22 C18 10 28 12 26 26 C34 34 46 32 50 22 C52 8 70 8 70 24 C70 44 66 62 42 62 C20 62 8 46 8 26 Z" fill="#fffaf0" stroke="#4c3420" stroke-width="3" stroke-linejoin="round"/><path d="M24 38 C32 34 44 38 46 48 C36 54 26 50 24 38 Z" fill="#f0dcc0" stroke="#4c3420" stroke-width="2.400" stroke-linejoin="round"/><path d="M54 12 C50 4 56 2 58 7 C60 0 66 2 64 8 C70 5 72 10 67 14 Z" fill="#e03c34" stroke="#5c1410" stroke-width="2" stroke-linejoin="round"/><path d="M69 20 L79 24 L69 28 Z" fill="#ffb02c" stroke="#7c4404" stroke-width="2" stroke-linejoin="round"/><path d="M66 29 C64 36 70 38 71 31 Z" fill="#e03c34" stroke="#5c1410" stroke-width="1.600"/><circle cx="62" cy="20" r="2.800" fill="#17120f"/><circle cx="63" cy="19" r="0.900" fill="#fff"/>');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const [starts, arrives, goes] = [300, 3300, 4250];
    const size = Math.min(width * 0.260, height * 0.200, 100);
    const y = b.mid.y + b.size * 0.200;
    const hen = b.prop(HEN, b.mid.x, y, size, size);
    hen.style.zIndex = '7';
    const from = left - size - b.mid.x;
    const to = right + size * 0.700 - b.mid.x;
    const steps = 14;
    // She does not hurry. In the middle she stops, as if she had thought of something. She had not.
    const time = (step: number) => starts + (step / steps) * (arrives - starts - 500) + (step > 7 ? 500 : 0);
    track(hen, [...range(steps + 1, (step): Key => [time(step), { x: from + ((to - from) * step) / steps, y: step % 2 ? -size * 0.070 : 0, r: step % 2 ? 5 : -4 }, SOFT]), [goes - 200, { r: 0, y: 0, sx: 1 }, SOFT], [goes, { sx: -1 }], [goes + 500, { sx: -1 }, SOFT], [goes + 600, { sx: 1 }, IN], [5300, { x: b.view.width - b.mid.x + size }]]);
    hen.querySelector('.one')!.animate([{ transform: 'rotate(26deg)' }, { transform: 'rotate(-26deg)' }, { transform: 'rotate(26deg)' }], { duration: 360, iterations: Infinity });
    hen.querySelector('.two')!.animate([{ transform: 'rotate(-26deg)' }, { transform: 'rotate(26deg)' }, { transform: 'rotate(-26deg)' }], { duration: 360, iterations: Infinity });
    for (const tile of b.tiles) {
      const pass = starts + ((tile.x - left + size) / (width + size * 1.700)) * (arrives - starts);
      const above = tile.y < y;
      const near = Math.max(0, 1 - Math.abs(tile.y - y) / (size * 1.100));
      // They step back for her, look after her, and then all of them have to know.
      const side = (above ? -1 : 1) * near * size * 0.520;
      const runs = goes + 60 + (1 - (tile.x - left) / width) * 420 + b.random() * 160;
      track(tile.el, [[pass - 260, { y: 0, x: 0, r: 0 }, OUT], [pass, { y: side, sy: 1 - near * 0.200 }, SOFT], [pass + 420, { y: 0, sy: 1, r: 9 }, SOFT], [Math.max(pass + 700, arrives + b.random() * 300), { r: 0, y: 0 }, OUT], [Math.max(pass + 850, arrives + 480 + b.random() * 200), { y: -b.size * 0.300, r: 12 }, IN], [Math.max(pass + 860, runs), { y: 0, r: 0 }, IN], ...range(5, (hop): Key => [Math.max(pass + 860, runs) + (hop + 1) * 125, { x: ((b.view.width - tile.x + b.size * 2) * (hop + 1)) / 5, y: hop % 2 ? 0 : -b.size * 0.450, r: hop % 2 ? -10 : 14 }])]);
    }
    // Why?
    for (const [index, [px, py]] of ([[0.200, 0.180], [0.720, 0.260], [0.420, 0.760], [0.840, 0.800], [0.160, 0.660]] as const).entries()) {
      const mark = b.prop(svg('0 0 40 50', '<path d="M4 4 H36 V34 H22 L16 46 L15 34 H4 Z" fill="#fffef4" stroke="#24201c" stroke-width="3" stroke-linejoin="round"/><path d="M14 14 C14 7 27 7 26 14 C26 19 20 18 20 23 M20 28.500 v0.500" fill="none" stroke="#24201c" stroke-width="4" stroke-linecap="round"/>'), left + width * px, top + height * py, size * 0.480, size * 0.600);
      mark.style.zIndex = '8';
      const at = arrives - 100 + index * 130;
      track(mark, [[at, { s: 0 }, OUT], [at + 180, { s: 1.200, r: -8 }, SOFT], [at + 330, { s: 1, r: 4 }], [goes + 100, { s: 1 }, IN], [goes + 260, { s: 0 }]]);
      b.say('pop', at);
    }
    b.say('scuttle', 500, 1100, 2100, 2700);
    b.say('honk', 1800);
    b.say('hop', goes + 200, goes + 450, goes + 700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#3c2464, #6c3c8c)');
    const span = Math.min(w, h * 1.500);
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(phone ? 8 : 20, (one) => { const wide = 400 / (phone ? 8 : 20); return one % 2 ? '' : `<path d="M${one * wide} 0 H${(one + 1) * wide} V100 H${one * wide} Z" fill="#7c4ca0"/>`; }).join('')}</svg>`, mid, w, h);
    p.prop('', mid, w, h * 0.170).style.background = 'linear-gradient(#e8b45c, #b87c34)';
    p.prop('<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="20" rx="98" ry="18" fill="#fff4c4" opacity="0.500"/></svg>', mid, span * 0.900, h * 0.130, p.floor - h * 0.020);
    const tall = h * 0.560;
    const foot = p.floor - h * 0.080;
    const paint = 5;
    const coat = catCoat(paint);
    // A cap with bells, a ruff, and a sleeve on one side; the other side is a matter of trust.
    const cap = '<path d="M13 13 C6 8 2 -4 -6 2 C-2 -12 12 -8 17 1 C20 -14 30 -14 33 1 C38 -8 52 -12 56 2 C48 -4 44 8 37 13 C30 8 20 8 13 13 Z" fill="#e8404c" stroke="#4c0c1c" stroke-width="1.800" stroke-linejoin="round"/><path d="M17 1 C20 -14 30 -14 33 1 C34 5 33 8 31 9.500 C27 8.500 23 8.500 19 9.500 C17 8 16 5 17 1 Z" fill="#ffd43c" stroke="#4c0c1c" stroke-width="1.800"/><g fill="#ffd43c" stroke="#4c0c1c" stroke-width="1.300"><circle cx="-6" cy="3" r="3"/><circle cx="56" cy="3" r="3"/><circle cx="25" cy="-12" r="3"/></g>';
    const ruff = '<path d="M10 33 L14 41 L18 35 L22 43 L25 36 L28 43 L32 35 L36 41 L40 33 C32 37 18 37 10 33 Z" fill="#fff" stroke="#4c0c1c" stroke-width="1.500" stroke-linejoin="round"/>';
    const sleeve = (at: readonly [number, number]) => `${catArm(coat, sitShoulder(-1), at)}<path d="M13 32 L${at[0] + 3} ${at[1] - 7} L${at[0] + 5} ${at[1] + 6} L20 42 Z" fill="#ffd43c" stroke="#4c0c1c" stroke-width="1.700" stroke-linejoin="round"/><path d="M${at[0] + 3} ${at[1] - 7} L${at[0]} ${at[1] - 3} L${at[0] + 3} ${at[1]} L${at[0] + 1} ${at[1] + 3} L${at[0] + 5} ${at[1] + 6}" fill="#e8404c" stroke="#4c0c1c" stroke-width="1.400" stroke-linejoin="round"/>`;
    const dress = (extra: string, mood: 'happy' | 'calm' | 'scared', front: 'none' | 'left' | 'right') => catSitSvg(paint, mood, 'up', { front }).replace(/<\/svg>$/, `${cap}${ruff}${extra}</svg>`).replace('<svg ', '<svg overflow="visible" ');
    const [begins, each, count] = [1300, 420, 11];
    const last = begins + count * each;
    const jester = p.prop(dress(`${sleeve([2, 30])}`, 'happy', 'right'), mid, tall * 0.780, tall, foot);
    jester.style.zIndex = '3';
    track(jester, [[300, { r: 0 }, SOFT], ...range(count, (one): Key[] => [[begins + one * each, { r: 4 }, SOFT], [begins + one * each + 210, { r: -5 }, SOFT]]).flat(), [last + 100, { r: 0, o: 1 }], [last + 101, { o: 0 }]]);
    // Out of the sleeve, and out, and out: each with its corner tied to the next.
    const colors = ['#ff5c6c', '#ffd43c', '#5cc88c', '#5cb0f0', '#c88cf0', '#ff9c4c'];
    const startX = mid + ((2 - 25) / 64) * tall;
    const startY = foot - ((64 - 30) / 64) * tall;
    const cloth = h * 0.170;
    const room = startX + cloth * 0.300;
    const pile = (one: number) => ({ x: -Math.min(room * 0.820, h * 0.480) + ((one * 0.618) % 1) * Math.min(room * 0.700, h * 0.420), y: foot - startY + h * 0.010 - Math.floor(one / 4) * h * 0.040 });
    for (const one of range(count, (index) => index)) {
      const scarf = p.prop(svg('0 0 60 50', `<path d="M57 6 C44 4 42 14 30 10 C18 6 12 14 3 10 C10 22 4 32 12 44 C22 38 30 48 42 40 C40 28 50 18 57 6 Z" fill="${colors[one % 6]!}" stroke="#2c1438" stroke-width="2.600" stroke-linejoin="round"/><g fill="#ffffffb0"><circle cx="22" cy="22" r="3"/><circle cx="36" cy="20" r="3"/><circle cx="28" cy="33" r="3"/></g>`), startX - cloth * 0.400, cloth, cloth * 0.830, startY + cloth * 0.400);
      scarf.style.zIndex = '4';
      scarf.style.transformOrigin = '95% 12%';
      const at = begins + one * each;
      const rest = pile(one);
      track(scarf, [[at, { s: 0.050, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 260, { s: 1, x: -h * 0.070, r: 10 }, SOFT], [at + each, { x: -h * 0.150, y: h * 0.010, r: -8 }, SOFT], [at + each * 2, { x: -h * 0.240, y: h * 0.060, r: 14 }, IN], [at + each * 2 + 420, { ...rest, r: ((one * 47) % 60) - 30 }]]);
      p.say('swish', at);
    }
    // And that is not a scarf.
    const arm = p.prop(svg('0 0 120 40', `<path d="M118 12 H30 C8 8 4 32 28 30 H118 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3" stroke-linejoin="round"/><path d="M12 15 H22 M10 20 H21 M12 25 H22" stroke="${coat.line}" stroke-width="2.200" stroke-linecap="round"/><path d="M96 10 C92 18 100 24 96 32 L118 34 V8 Z" fill="#ffd43c" stroke="#4c0c1c" stroke-width="2.600" stroke-linejoin="round"/>`), startX - h * 0.130, h * 0.340, h * 0.113, startY + h * 0.056);
    arm.style.zIndex = '2';
    arm.style.transformOrigin = '100% 50%';
    track(arm, [[last, { sx: 0, o: 0 }], [last + 10, { o: 1 }, OUT], [last + 350, { sx: 1, r: 0 }, SOFT], ...range(5, (one): Key => [last + 600 + one * 220, { r: one % 2 ? 14 : -14 }, SOFT]), [last + 1700, { r: 0 }], [last + 1900, { o: 1 }], [last + 1901, { o: 0 }]]);
    const startled = p.prop(dress(sleeve([2, 30]), 'scared', 'none'), mid, tall * 0.780, tall, foot);
    startled.style.zIndex = '3';
    track(startled, [[last + 100, { o: 0 }], [last + 101, { o: 1, y: 0 }, OUT], [last + 300, { y: -h * 0.040 }, IN], [last + 460, { y: 0 }], [last + 1900, { o: 1 }], [last + 1901, { o: 0 }]]);
    // It shrugs, as they do, with both, and bows.
    const both = `${catArm(coat, sitShoulder(-1), [-2, 26])}${catArm(coat, sitShoulder(1), [52, 26])}${catGrip(coat, sitShoulder(-1), [-2, 26])}${catGrip(coat, sitShoulder(1), [52, 26])}`;
    const shrug = p.prop(dress(both, 'happy', 'none'), mid, tall * 0.780, tall, foot);
    shrug.style.zIndex = '3';
    const end = last + 1900;
    track(shrug, [[end, { o: 0 }], [end + 1, { o: 1, sy: 0.940 }, OUT], [end + 220, { sy: 1.050 }, SOFT], [end + 420, { sy: 1, r: 0 }, SOFT], [end + 800, { r: -6 }, SOFT], [end + 1200, { r: 6 }, SOFT], [end + 1600, { r: 0 }]]);
    for (const one of range(phone ? 5 : 9, (index) => index)) {
      const flower = p.prop(svg('0 0 30 50', `<path d="M15 20 V48 M15 36 C8 34 6 28 7 26" fill="none" stroke="#2c7c3c" stroke-width="3.400" stroke-linecap="round"/>${range(5, (leaf) => `<circle cx="${(15 + Math.cos(leaf * 1.257) * 7).toFixed(1)}" cy="${(13 + Math.sin(leaf * 1.257) * 7).toFixed(1)}" r="5" fill="${colors[one % 6]!}" stroke="#2c1438" stroke-width="1.600"/>`).join('')}<circle cx="15" cy="13" r="4" fill="#fff4c0" stroke="#2c1438" stroke-width="1.600"/>`), mid + ((one + 0.500) / (phone ? 5 : 9) - 0.500) * span * 0.940, h * 0.070, h * 0.117, p.floor - h * (0.010 + (one % 2) * 0.030));
      flower.style.zIndex = '5';
      const at = end + 250 + one * 90;
      track(flower, [[at - 1, { y: -h * 1.100, r: 200, o: 0 }], [at, { o: 1 }, IN], [at + 600, { y: 0, r: one % 2 ? 70 : -80 }]]);
    }
    p.say('squeak', begins - 300);
    p.say('jingle', 500, last + 320, end + 200);
    p.voice('meow3', last + 200, 1.300);
    p.say('honk', end + 100);
    p.voice('snicker', end + 700);
  }],
  show: { shapes: ['flower', 'paper', 'star'], colors: ['#ff5c6c', '#ffd43c', '#5cc88c', '#5cb0f0'] },
};
export default day;
