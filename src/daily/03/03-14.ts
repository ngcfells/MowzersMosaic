/** Pi Day: the numbers leave the board in order, round a circle that never closes; a compass draws a circle, its edge unrolls into a line, and it is three and a bit pies long. */
import { MOWZER } from '../../ui/pets';
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const DIGITS = '31415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679821480865132823066470938446095505822317253594081284811174502841027019385211055596446229489549303819644288109756659334461284756482337867831652712019091';
const TINTS = ['#e0485c', '#f09a3a', '#e0b820', '#5cae4a', '#2fa8a0', '#3f8fd0', '#5c6ad9', '#8a5cc0', '#d95ca0', '#8a6a4a'];

const PIE = svg('0 0 100 100', `<circle cx="50" cy="50" r="48" fill="#d9964a" stroke="#6b3a10" stroke-width="2.6"/><g fill="#eab46c" stroke="#8a5218" stroke-width="1.6">${range(16, (index) => `<circle cx="50" cy="7" r="7.4" transform="rotate(${index * 22.5} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="37" fill="#c23a4a" stroke="#8a5218" stroke-width="2"/><path d="M20 34 L70 82 M34 20 L82 68 M14 50 L50 86 M50 14 L86 50 M80 34 L30 82 M66 20 L18 68" stroke="#eab46c" stroke-width="6"/><path d="M20 34 L70 82 M34 20 L82 68 M80 34 L30 82 M66 20 L18 68" stroke="#8a5218" stroke-width="0.8" opacity="0.5"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const far = Math.min(width, height) * 0.47;
    const count = b.tiles.length;
    const [from, leave] = [650, 2900];
    const end = 4750;
    const speed = 0.006;
    // The later it leaves, the nearer the middle: the line goes round and round and never meets itself.
    const small = Math.min(0.92, (speed * (leave / count) * far * 0.98) / b.size);
    for (const [index, tile] of b.tiles.entries()) {
      const digit = Number(DIGITS[index % DIGITS.length]);
      const face = cover(tile, `inset:3%;border-radius:22%;background:${TINTS[digit]}`, `<svg viewBox="0 0 30 30" aria-hidden="true"><text x="15" y="23" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="23" fill="#ffffff">${digit}</text></svg>`);
      track(face, [[250 + (tile.y - top) * 0.6, { o: 0 }], [450 + (tile.y - top) * 0.6, { o: 1 }]]);
      const at = from + (index / count) * leave;
      const lead = at + 380;
      const spot = (time: number): Key => {
        const age = (time - lead) / (end - from);
        const angle = -Math.PI / 2 + (time - lead) * speed;
        const radius = far * (1 - age * 0.86);
        return [time, { x: b.mid.x + Math.cos(angle) * radius - tile.x, y: b.mid.y + Math.sin(angle) * radius - tile.y, r: (angle * 180) / Math.PI + 90, s: small * (1 - age * 0.86) }];
      };
      const steps = Math.max(2, Math.ceil((end - lead) / 70));
      track(tile.el, [[at, { x: 0, y: 0, s: 1 }, OUT], ...range(steps + 1, (step) => spot(lead + ((end - lead) * step) / steps)), [end + 1, {}, IN], [5350, { x: b.mid.x - tile.x, y: b.mid.y - tile.y, s: 0 }]]);
      if (index < 40) tile.el.style.zIndex = '4';
    }
    const sign = b.prop(svg('0 0 60 60', '<path d="M8 20 C12 12 18 12 24 12 H54 M22 13 C22 30 20 42 12 48 M40 13 C38 34 38 48 50 46" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/><path d="M8 20 C12 12 18 12 24 12 H54 M22 13 C22 30 20 42 12 48 M40 13 C38 34 38 48 50 46" fill="none" stroke="#3a4a8a" stroke-width="7" stroke-linecap="round"/>'), b.mid.x, b.mid.y, far * 0.62);
    sign.style.zIndex = '4';
    track(sign, [[2900, { s: 0, r: -90 }, OUT], [3500, { s: 1, r: 0 }], [4900, {}, SOFT], [5100, { s: 1.25 }, IN], [5450, { s: 0 }]]);
    b.say('pluck', ...range(9, (index) => from + index * 280));
    b.say('spin', 2000, 3400);
    b.say('pop', 5250);
  }],
  win: [9800, (p) => {
    const [w, h] = [p.width, p.room];
    const paper = Math.max(16, Math.round(h / 22));
    p.sky(`repeating-linear-gradient(#9cc4e0 0 1px, transparent 1px ${paper}px), repeating-linear-gradient(90deg, #9cc4e0 0 1px, transparent 1px ${paper}px), #fdfbf0`);
    const wide = Math.min(w * 0.232, h * 0.42);
    const length = Math.PI * wide;
    const left = (w - length) / 2;
    const line = p.floor - h * 0.24;
    const center = { x: left, y: line - wide / 2 };
    // The compass stands in the middle and goes round once.
    const [draws, drawn] = [1100, 2500];
    const ring = p.prop(`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.5" fill="none" stroke="#d9483a" stroke-width="4" pathLength="100" stroke-dasharray="100 200" transform="rotate(90 50 50)"/><path class="spoke" d="M50 50 V98" stroke="#d9483a" stroke-width="2" stroke-dasharray="4 4"/></svg>`, left, wide, wide, line);
    ring.style.transformOrigin = '50% 50%';
    ring.querySelector('circle')!.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: draws, duration: drawn - draws, easing: SOFT, fill: 'both' });
    track(ring.querySelector('.spoke')!, [[drawn, { o: 0 }], [drawn + 200, { o: 1 }]]);
    const tall = wide * 1.25;
    const compass = p.prop(svg('0 0 60 125', '<path d="M30 14 L7 119 L4 124 L5 117 L25 12 Z" fill="#b4c0cc" stroke="#3a4450" stroke-width="2" stroke-linejoin="round"/><path d="M30 14 L53 112 L48 113 L25 14 Z" fill="#b4c0cc" stroke="#3a4450" stroke-width="2" stroke-linejoin="round"/><path d="M45 92 L53 90 L57 118 L55 124 L51 119 Z" fill="#f0b43a" stroke="#6b4a10" stroke-width="1.6"/><circle cx="28" cy="13" r="8" fill="#d9a24a" stroke="#6b4a10" stroke-width="2.4"/><path d="M28 5 V-6" stroke="#6b4a10" stroke-width="5" stroke-linecap="round"/>'), center.x + wide * 0.21, wide * 0.5, tall, center.y);
    compass.style.transformOrigin = '7% 99%';
    // Seen a little from the side: it leans as its pencil goes round.
    track(compass, [[300, { y: -h * 0.8, r: 0 }, OUT], [900, { y: 0, r: 0 }], [draws, { sx: 0.4 }, SOFT], [draws + 350, { sx: -1 }, SOFT], [draws + 700, { sx: -0.4, sy: 0.9 }, SOFT], [draws + 1050, { sx: 1, sy: 1 }, SOFT], [drawn, { sx: 0.4 }], [drawn + 300, { y: -h * 0.9 }]]);
    // It rolls once round, and what was its edge lies there as a line.
    const [rolls, rolled] = [3000, 5100];
    track(ring, [[rolls, { x: 0, r: 0 }, SOFT], [rolled, { x: length, r: 360 }], [rolled + 250, {}, IN], [rolled + 600, { o: 0, s: 0.8 }]]);
    const trace = p.prop('', left + length / 2, length, 5, line + 3);
    trace.style.cssText += ';background:#d9483a;border-radius:3px;transform-origin:0 50%';
    track(trace, [[rolls, { sx: 0 }, SOFT], [rolled, { sx: 1 }]]);
    p.prop('', w / 2, w, 2, line + 4).style.background = '#8a94a0';
    for (const mark of range(5, (one) => one)) {
      const part = mark === 4 ? Math.PI : mark;
      const tick = p.prop(`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0 V${mark === 4 ? 36 : 13}" stroke="${mark === 4 ? '#d9483a' : '#3a4450'}" stroke-width="3"/><text x="20" y="${mark === 4 ? 56 : 35}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${mark === 4 ? 25 : 19}" fill="${mark === 4 ? '#d9483a' : '#3a4450'}">${mark === 4 ? 'π' : mark}</text></svg>`, left + part * wide, h * 0.09, h * 0.09, line + h * 0.095);
      const at = mark === 4 ? rolled : rolls + ((rolled - rolls) * (0.12 + (part / Math.PI) * 0.8));
      track(tick, [[at, { o: 0, s: 0.4 }, OUT], [at + 200, { o: 1, s: 1 }]]);
      p.say('tok', at);
    }
    // One, two, three.
    for (const index of range(3, (one) => one)) {
      const at = 5700 + index * 420;
      const pie = p.prop(PIE, left + (index + 0.5) * wide, wide * 0.985, wide * 0.985, line);
      pie.style.transformOrigin = '50% 50%';
      track(pie, [[at, { y: -h, r: -60 }, IN], [at + 330, { y: 0, r: 0 }, OUT], [at + 430, { y: -h * 0.02 }, IN], [at + 510, { y: 0 }]]);
      p.say('thud', at + 330);
    }
    // And a bit. The slice is just as wide as what is left.
    const bit = (Math.PI - 3) * wide;
    const slice = p.prop('<svg viewBox="0 0 20 60" preserveAspectRatio="none" aria-hidden="true"><path d="M1 12 L10 60 L19 12 Z" fill="#c23a4a" stroke="#6b3a10" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 13 C-1 2 21 2 20 13 C15 17 5 17 0 13 Z" fill="#eab46c" stroke="#6b3a10" stroke-width="1.6"/></svg>', left + 3 * wide + bit / 2, bit, wide * 0.52, line);
    const taken = 8300;
    track(slice, [[7100, { y: -h }, IN], [7430, { y: 0 }], [taken, {}, OUT], [taken + 350, { y: wide * 0.62 }, SOFT], [taken + 700, { s: 0.3, o: 1 }], [taken + 760, { o: 0 }]]);
    const cat = Math.min(h * 0.26, w * 0.24);
    const eater = p.cat(MOWZER, Math.min(w - cat * 0.42, left + 3 * wide + bit / 2), cat, p.floor + cat * 0.3);
    track(eater, [[7500, { y: cat * 1.2 }, OUT], [7900, { y: 0 }, SOFT], [8150, { r: -6 }, SOFT], [taken, { r: 0, y: -h * 0.02 }], [taken + 350, { y: 0 }], ...range(6, (beat): Key => [taken + 700 + beat * 130, { sy: beat % 2 ? 1 : 0.95 }])]);
    p.say('swish', draws, draws + 700);
    p.say('rumble', rolls + 200);
    p.say('jingle', rolled);
    p.say('tok', 7430);
    p.voice('trill1', 7900);
    p.say('chomp', taken + 700, taken + 950, taken + 1200);
  }],
  show: { shapes: ['dot', 'star', 'paper'], colors: ['#d9483a', '#eab46c', '#3f8fd0', '#ffd45c'] },
};
export default day;
