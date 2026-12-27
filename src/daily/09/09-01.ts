/** Ginger Cat Appreciation Day: an orange cat misses its jump, slides over the board with all claws out, and takes it along; one small light is passed from ginger cat to ginger cat, and whoever has it looks wise. */
import { IN, OUT, SOFT, backCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const L = '#5c2c0c';
const day: DayScene = {
  reload: [5600, (b) => {
    const { top, bottom, width, height } = b.box;
    const size = Math.min(width * 0.520, height * 0.320);
    const tall = size * 1.400;
    const [jumps, lands, slides, ends] = [400, 1100, 1500, 4000];
    const startY = top + tall * 0.420;
    const path = bottom - startY + tall * 0.900;
    // Slowly, and then all at once; that is how it goes with curtains, too.
    const drop = (time: number) => { const part = Math.max(0, Math.min(1, (time - slides) / (ends - slides))); return path * (0.250 * part + 0.750 * part ** 2.400); };
    const when = (dist: number) => { let time = slides; while (time < ends && drop(time) < dist) time += 25; return time; };
    for (const tile of b.tiles) {
      const own = b.random();
      const near = Math.abs(tile.dx) < size * 0.560;
      const at = when(Math.max(0, tile.y - startY - tall * 0.360)) + (near ? 0 : 120 + (Math.abs(tile.dx) / width) * 500);
      const side = Math.sign(tile.dx || own - 0.500);
      const until = Math.min(5560, at + 1000);
      const jolt: Key[] = [[lands, { y: 0 }, OUT], [lands + 70, { y: b.size * 0.100 }], [lands + 180, { y: 0 }]];
      // Under the paws they go along; the others hold on to their neighbors, for a while.
      if (near) { const rides = range(6, (one) => at + ((one + 1) / 6) * Math.max(60, ends - at)); track(tile.el, [...jolt, [at, { x: 0, y: 0, r: 0 }], ...rides.map((time, one): Key => [time, { y: drop(time) - drop(at) + (one + 1) * own * b.size * 0.300, x: (own - 0.500) * b.size * (one + 1) * 0.300, r: (own - 0.500) * 24 * (one + 1) }]), [Math.min(5580, ends + 700), { y: b.view.height - tile.y + b.size * 2 }]]); }
      else track(tile.el, [...jolt, [at, { x: 0, y: 0, r: 0 }, SOFT], [at + 200, { x: -side * b.size * 0.300, y: b.size * 0.300, r: -side * 20 }, IN], [until, { x: -side * b.size * (0.500 + own * 2), y: b.view.height - tile.y + b.size * 2, r: side * (100 + own * 200) }]]);
    }
    for (const claw of [-0.390, -0.335, -0.280, 0.280, 0.335, 0.390]) {
      const line = b.prop('<svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><path d="M5 0 C3 30 7 60 5 100" fill="none" stroke="#fff4dc" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>', b.mid.x + claw * size, startY - tall * 0.250 + path / 2, size * 0.060, path);
      line.style.zIndex = '6';
      line.style.transformOrigin = '50% 0';
      track(line, [[slides, { sy: 0.001, o: 0 }], [slides + 1, { o: 0.900 }], ...range(8, (one): Key => { const time = slides + ((one + 1) / 8) * (ends - slides); return [time, { sy: Math.max(0.001, drop(time) / path) }]; }), [ends + 300, { o: 0.900 }], [ends + 900, { o: 0 }]]);
    }
    const cat = b.prop(backCat(0), b.mid.x, startY, size, tall);
    cat.style.zIndex = '7';
    track(cat, [[jumps, { x: -(b.view.width * 0.500 + size), y: height * 0.300, r: 50, s: 0.800, o: 1 }, OUT], [jumps + 400, { x: -width * 0.250, y: -height * 0.120, r: 14, s: 1 }, IN], [lands, { x: 0, y: 0, r: 0, sy: 1 }, OUT], [lands + 80, { sy: 0.880, sx: 1.080 }, SOFT], [lands + 220, { sy: 1, sx: 1 }], [slides, { y: 0, r: 0 }], ...range(12, (one): Key => { const time = slides + ((one + 1) / 12) * (ends - slides); return [time, { y: drop(time), r: one % 2 ? 4 : -4, sy: 1.040 }]; }), [ends + 500, { y: path + b.view.height * 0.500 }]]);
    b.voice('meow2', jumps, 1.100);
    b.say('stamp', lands);
    b.say('squeak', slides, slides + 700, slides + 1300);
    b.voice('meow5', slides + 500, 1.100, 0.700);
    b.say('rattle', ends - 300);
    b.say('boom', ends + 500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(circle at 50% 40%, #6c4c84, #2c2444)');
    const count = phone ? 3 : 5;
    const gap = Math.min(w / (count + 0.150), h * 0.440);
    const tall = Math.min(gap * 1.250, h * 0.520);
    p.prop('', mid, w, h * 0.160).style.cssText += `;background:#a86c4c;border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    const foot = p.floor - h * 0.090;
    const X = (index: number) => mid + (index - (count - 1) / 2) * gap;
    // Who has it, and from when. It never stays long.
    const turns = phone ? [0, 1, 2, 1, 0] : [0, 1, 2, 3, 4];
    const starts = 1100;
    const each = 1500;
    const wise = '<circle cx="19" cy="19" r="5.800" fill="#fff" fill-opacity="0.300" stroke="#34241c" stroke-width="1.700"/><circle cx="31" cy="19" r="5.800" fill="#fff" fill-opacity="0.300" stroke="#34241c" stroke-width="1.700"/><path d="M24.800 19 h0.400" stroke="#34241c" stroke-width="1.700"/><path d="M13 11 L22 12.500 M37 11 L28 12.500" stroke="#5c2c0c" stroke-width="2" stroke-linecap="round"/>';
    // Both eyes open, and each on business of its own.
    const plain = (one: number) => `<g fill="#fffbe8" stroke="#34241c" stroke-width="1"><circle cx="19.500" cy="19" r="4.200"/><circle cx="30.500" cy="19" r="4.200"/></g><circle cx="${18 + (one % 3)}" cy="${17.500 + (one % 2) * 2}" r="1.700" fill="#34241c"/><circle cx="${32 - (one % 2) * 3}" cy="${20 - (one % 2)}" r="1.700" fill="#34241c"/><path d="M23 26 C22 33 28 33 27 26 Z" fill="#f08c98" stroke="#5c2c0c" stroke-width="1"/>`;
    const sketches = ['<circle cx="30" cy="30" r="20"/><path d="M30 30 L44 16 M30 10 V50 M10 30 H50"/>', '<path d="M8 48 H52 L16 14 Z M16 48 V40 H8"/>', '<path d="M8 30 C16 6 24 6 30 30 C36 54 44 54 52 30 M8 30 H54"/>', '<ellipse cx="30" cy="30" rx="24" ry="9"/><ellipse cx="30" cy="30" rx="24" ry="9" transform="rotate(60 30 30)"/><ellipse cx="30" cy="30" rx="24" ry="9" transform="rotate(120 30 30)"/><circle cx="30" cy="30" r="3" fill="#ffe47c"/>', '<path d="M10 40 C10 20 40 20 40 40 M10 40 H50 M18 40 V50 M42 40 V50 M34 22 L30 12 M44 26 L52 18"/>'];
    for (const index of range(count, (one) => one)) {
      const mine = turns.map((who, turn) => ({ who, from: starts + turn * each })).filter(({ who }) => who === index);
      const make = (extra: string) => { const cat = p.prop(catSitSvg(0, 'calm').replace(/<\/svg>$/, `${extra}</svg>`), X(index), tall * 0.780, tall, foot); cat.style.zIndex = '3'; return cat; };
      const [dull, bright] = [make(plain(index)), make(wise)];
      track(dull, [[0, { o: 1, r: 0 }, SOFT], ...mine.flatMap(({ from }): Key[] => [[from, { o: 1 }], [from + 1, { o: 0 }], [from + each - 250, { o: 0 }], [from + each - 249, { o: 1, r: 0 }, OUT], [from + each - 100, { r: index % 2 ? 8 : -8 }, SOFT], [from + each + 200, { r: 0 }]])]);
      track(bright, [[0, { o: 0 }], ...mine.flatMap(({ from }): Key[] => [[from, { o: 0, sy: 0.960 }], [from + 1, { o: 1 }, OUT], [from + 200, { sy: 1.070 }, SOFT], [from + 400, { sy: 1.040 }], [from + each - 250, { o: 1 }], [from + each - 249, { o: 0 }]])]);
      // One tail or another is always asking itself something.
      for (const { from } of mine) {
        const idea = p.prop(svg('0 0 60 60', `<g fill="none" stroke="#ffe47c" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round">${sketches[(index + Math.round(from / each)) % 5]!}</g>`), X(index) + (index === count - 1 ? -1 : 1) * gap * 0.180, h * 0.170, h * 0.170, foot - tall * 1.370);
        idea.style.zIndex = '4';
        track(idea, [[from + 150, { s: 0.300, o: 0 }], [from + 151, { o: 1 }, OUT], [from + 450, { s: 1.080 }, SOFT], [from + 600, { s: 1 }], [from + each - 350, { o: 1 }], [from + each - 200, { o: 0, s: 0.700 }]]);
      }
    }
    // The light. There is only the one.
    const size = h * 0.110;
    const bulb = p.prop(svg('0 0 60 60', '<circle cx="30" cy="30" r="28" fill="#ffe47c" opacity="0.250"/><circle cx="30" cy="30" r="19" fill="#ffe47c" opacity="0.450"/><circle cx="30" cy="30" r="10" fill="#fffbe0" stroke="#e8a83c" stroke-width="2"/>'), X(0), size, size, foot - tall * 1.020);
    bulb.style.zIndex = '6';
    const arc: Key[] = turns.flatMap((who, turn): Key[] => { const from = starts + turn * each; const x = X(who) - X(0); const next = turns[turn + 1]; return [[from, { x, y: 0, s: 1 }, OUT], [from + 120, { y: h * 0.020, s: 1.250 }, SOFT], [from + 400, { y: 0, s: 1 }], ...(next === undefined ? [] : [[from + each - 330, { x, y: 0 }, OUT] as Key, [from + each - 165, { x: (x + X(next) - X(0)) / 2, y: -h * 0.130 }, IN] as Key])]; });
    const last = starts + turns.length * each;
    track(bulb, [[300, { x: -h * 0.300, y: -h * 0.700, o: 0 }], [301, { o: 1 }, SOFT], ...arc, [last - 330, { y: 0 }, OUT], [last - 100, { y: -h * 0.060, r: 40 }, IN], [last + 250, { y: tall * 0.950, x: X(turns.at(-1)!) - X(0) + (phone ? 1 : -1) * gap * 0.480 }, OUT], [last + 400, { y: tall * 0.880 }, IN], [last + 550, { y: tall * 0.950 }]]);
    p.say('jingle', ...turns.map((_, turn) => starts + turn * each));
    p.say('tok', last + 250, last + 550);
    p.voice('trill1', starts + 300, 0.900);
    p.voice('meow4', starts + each - 100, 1, 0.500);
    p.voice('meow1', starts + 3 * each - 100, 1.150, 0.500);
    p.voice('purr', last + 200);
  }],
  show: { shapes: ['paw', 'star', 'heart'], colors: ['#e8964a', '#ffe47c', '#c0661f', '#fff4dc'] },
};
export default day;
