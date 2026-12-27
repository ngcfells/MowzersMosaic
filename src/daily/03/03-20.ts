/** World Frog Day: tongues flick in from the reeds, and each takes tiles like flies; frogs on a pond tune up, deep to high, and their throats light up like lamps. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const DARK = '#1f4a1c';
const EDGE = `stroke="${DARK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
/** A frog that looks at us, 80 x 60; the throat is not in it. */
const frog = (green: string): string => `<path d="M10 54 C-2 52 0 34 14 34 L22 50 Z M70 54 C82 52 80 34 66 34 L58 50 Z" fill="${green}" ${EDGE}/><path d="M40 16 C62 16 70 30 66 44 C63 55 52 57 40 57 C28 57 17 55 14 44 C10 30 18 16 40 16 Z" fill="${green}" ${EDGE}/><path d="M18 57 C10 57 8 60 6 58 M24 57 l-5 3 M62 57 C70 57 72 60 74 58 M56 57 l5 3" fill="none" ${EDGE}/><circle cx="24" cy="15" r="9.5" fill="${green}" ${EDGE}/><circle cx="56" cy="15" r="9.5" fill="${green}" ${EDGE}/><circle cx="24" cy="14" r="6" fill="#ffe9a0"/><circle cx="56" cy="14" r="6" fill="#ffe9a0"/><path d="M19.5 14 H28.5 M51.5 14 H60.5" stroke="#17120f" stroke-width="3.6" stroke-linecap="round"/><path d="M20 31 Q40 42 60 31" fill="none" ${EDGE}/><path d="M37 24 v1 M43 24 v1" ${EDGE}/>`;

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, right, top, width, height } = b.box;
    const size = Math.min(width * 0.27, height * 0.17, 110);
    const seats = range(8, (index) => {
      const side = index % 2 ? 1 : -1;
      const edge = side < 0 ? Math.max(size * 0.32, left - size * 0.25) : Math.min(b.view.width - size * 0.32, right + size * 0.25);
      return { side, x: edge, y: top + (Math.floor(index / 2) + 0.5) * (height / 4) };
    });
    const flicks = 6;
    const [from, gap] = [1000, 540];
    // Every flick goes for the nearest that are left.
    const left2take = new Set(b.tiles);
    const each = Math.ceil(b.tiles.length / (seats.length * flicks));
    const tongues: Key[][] = seats.map(() => [[from - 200, { sx: 0 }]]);
    for (const round of range(flicks, (one) => one)) {
      for (const [index, seat] of seats.entries()) {
        if (!left2take.size) continue;
        const at = from + round * gap + ((index * 5) % 8) * 62;
        const near = [...left2take].sort((one, two) => Math.hypot(one.x - seat.x, one.y - seat.y) - Math.hypot(two.x - seat.x, two.y - seat.y))[0]!;
        const taken = [...left2take].sort((one, two) => Math.hypot(one.x - near.x, one.y - near.y) - Math.hypot(two.x - near.x, two.y - near.y)).slice(0, each);
        const [dx, dy] = [near.x - seat.x, near.y - seat.y];
        const long = Math.hypot(dx, dy);
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        tongues[index]!.push([at, { r: angle, sx: 0 }, OUT], [at + 90, { sx: long / 100 }], [at + 130, {}, IN], [at + 270, { sx: 0 }], [at + 271, { r: angle }]);
        for (const tile of taken) {
          left2take.delete(tile);
          track(tile.el, [[at + 80, { x: 0, y: 0, s: 1 }], [at + 130, { s: 0.9, r: 8 }, IN], [at + 270, { x: seat.x - tile.x, y: seat.y - tile.y, s: 0.25, r: 50 }], [at + 280, { o: 0 }]]);
          tile.el.style.zIndex = '4';
        }
        b.say('pluck', at);
      }
    }
    for (const [index, seat] of seats.entries()) {
      const reeds = b.prop(svg('0 0 60 80', '<path d="M10 80 C8 50 14 30 6 4 M24 80 C24 50 20 30 28 0 M40 80 C40 54 48 36 44 8 M52 80 C52 60 58 44 58 24" fill="none" stroke="#3f8a34" stroke-width="5" stroke-linecap="round"/><path d="M28 2 V20 M44 10 V26" stroke="#7a4a24" stroke-width="8" stroke-linecap="round"/>'), seat.x + seat.side * size * 0.12, seat.y - size * 0.24, size * 0.9, size * 1.15);
      const head = b.prop(svg('0 0 80 60', frog(['#5cb84a', '#7cc84a', '#3fa06b', '#a8c84a'][index % 4]!)), seat.x, seat.y, size, size * 0.75);
      reeds.style.zIndex = '4';
      head.style.zIndex = '4';
      const comes = 300 + index * 50;
      track(reeds, [[comes, { x: seat.side * size * 1.6 }, OUT], [comes + 350, { x: 0 }], [4700, {}, IN], [5300, { x: seat.side * size * 2.2 }]]);
      const gulps = range(flicks, (round): Key[] => { const at = from + round * gap + ((index * 5) % 8) * 62; return [[at + 270, { sy: 1 }, OUT], [at + 330, { sy: 0.86 }], [at + 420, { sy: 1 }]]; }).flat();
      track(head, [[comes, { x: seat.side * size * 1.6 }, OUT], [comes + 400, { x: 0 }], ...gulps, [4650, { y: 0 }, IN], [5200, { x: seat.side * size * 2.2 }]]);
      const tongue = b.prop('', seat.x + 50, seat.y + size * 0.03, 100, Math.max(6, size * 0.09));
      tongue.style.cssText += ';border-radius:5px;background:#f0788a;transform-origin:0 50%;z-index:5';
      track(tongue, tongues[index]!);
    }
    b.say('splash', 4900);
    b.say('gobble', 4500);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#0c1838, #1c3a5c 55%, #14304a)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const moon = h * 0.16;
    p.prop('', w * 0.82, moon, moon, p.floor - h * 0.76).style.cssText += ';border-radius:50%;background:#f8f0cc;box-shadow:0 0 40px #f8f0cc88';
    const water = p.prop('', mid, w, h * 0.52);
    water.style.background = 'linear-gradient(#2c5c7a, #12304a)';
    const bank = Math.max(8, Math.round(w / 60));
    p.prop(`<svg viewBox="0 0 ${bank * 20} 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V40 ${range(bank, (index) => `Q${index * 20 + 10} ${16 + ((index * 7) % 5) * 4} ${(index + 1) * 20} 40`).join(' ')} V60 Z" fill="#0a2030"/></svg>`, mid, w, h * 0.16, p.floor - h * 0.5);
    p.prop('', w * 0.82, moon * 1.1, h * 0.18, p.floor - h * 0.3).style.cssText += ';background:repeating-linear-gradient(#f8f0cc88 0 3px, transparent 3px 12px);border-radius:50%';
    // The deepest voice is the biggest frog, and so on to one that is hardly there.
    const places = phone ? [[0.24, 0.1, 1.5], [0.72, 0.13, 1.22], [0.3, 0.32, 1], [0.66, 0.35, 0.78], [0.44, 0.47, 0.56]] : [[0.16, 0.08, 1.9], [0.41, 0.14, 1.5], [0.64, 0.1, 1.2], [0.8, 0.24, 0.92], [0.92, 0.34, 0.64]];
    const unit = Math.min(h * 0.2, w * 0.2);
    const sing = 1300;
    const each = 620;
    const all = sing + 5 * each + 500;
    const greens = ['#4a8a3c', '#5cb84a', '#3fa08a', '#a8c84a', '#7cd05c'];
    const lamps = ['#f0903a', '#ffc04a', '#ffe05c', '#c8f06a', '#8af0c0'];
    const order = places.map((_, index) => index).sort((one, two) => places[two]![1]! - places[one]![1]!);
    for (const index of order) {
      const [x, y, size] = places[index]! as unknown as [number, number, number];
      const wide = unit * size;
      const foot = p.floor - h * y;
      const solo = sing + index * each;
      const calls = [solo, ...range(5, (one) => all + one * 520 + (index % 2) * 260), 8500];
      p.prop(svg('0 0 100 40', `<path d="M4 20 C4 8 30 2 52 3 C78 3 96 10 96 20 C96 32 74 38 48 37 C24 37 4 32 4 20 Z" fill="#3f8a5c" stroke="#174a34" stroke-width="2.4"/><path d="M50 20 L92 12 M50 20 L78 34 M50 20 L22 33 M50 20 L12 12 M50 20 L48 5" stroke="#2c6b4a" stroke-width="2"/>`), w * x, wide * 1.5, wide * 0.6, foot + wide * 0.26);
      // The light of it lies on the water.
      const glow = p.prop('', w * x, wide * 2.6, wide * 2.2, foot + wide * 1);
      glow.style.cssText += `;background:radial-gradient(closest-side, ${lamps[index]}aa, transparent);transform-origin:50% 50%`;
      const body = p.prop(svg('0 0 80 60', frog(greens[index]!)), w * x, wide, wide * 0.75, foot + wide * 0.06);
      const sac = p.prop(svg('0 0 60 60', `<circle cx="30" cy="30" r="28" fill="${lamps[index]}" stroke="${DARK}" stroke-width="2.4"/><circle cx="30" cy="28" r="17" fill="#fffbe0" opacity="0.75"/>`), w * x, wide * 0.62, wide * 0.62, foot + wide * 0.13);
      sac.style.transformOrigin = '50% 14%';
      const shape = (rest: Key[1], out: Key[1]): Key[] => [[600, rest], ...calls.flatMap((at): Key[] => [[at, {}, OUT], [at + 190, out, SOFT], [at + 440, rest]])];
      track(sac, shape({ s: 0.12, o: 0.6 }, { s: 1, o: 1 }));
      track(glow, shape({ s: 0.4, o: 0 }, { s: 1, o: 1 }));
      track(body, shape({ y: 0, sy: 1 }, { y: -wide * 0.05, sy: 0.93 }));
      // Rings run out from the leaf.
      for (const at of [solo, all, all + 1560]) {
        const ring = p.prop('<svg viewBox="0 0 100 40" aria-hidden="true"><ellipse cx="50" cy="20" rx="48" ry="17" fill="none" stroke="#a8dcec" stroke-width="1.6"/></svg>', w * x, wide * 1.6, wide * 0.64, foot + wide * 0.28);
        ring.style.transformOrigin = '50% 50%';
        track(ring, [[at, { s: 0.9, o: 0 }], [at + 60, { o: 0.9 }, OUT], [at + 900, { s: 1.7, o: 0 }]]);
      }
    }
    // One in the choir had not been told that it is for frogs only.
    const small = unit * (phone ? 0.62 : 0.72);
    const [catX, catFoot] = phone ? [w * 0.88, p.floor - h * 0.02] : [w * 0.545, p.floor - h * 0.015];
    p.prop(svg('0 0 100 40', '<path d="M4 20 C4 8 30 2 52 3 C78 3 96 10 96 20 C96 32 74 38 48 37 C24 37 4 32 4 20 Z" fill="#3f8a5c" stroke="#174a34" stroke-width="2.4"/>'), catX, small * 1.4, small * 0.5, catFoot + small * 0.2);
    const cat = p.prop(catSitSvg(0, 'happy'), catX, small * 0.78, small, catFoot);
    const solo = all + 5 * 520 + 60;
    track(cat, [[1000, { r: 0 }, SOFT], ...range(8, (beat): Key => [sing + beat * 420, { r: beat % 2 ? 4 : -4 }, SOFT]), [solo - 60, { r: 0, sy: 1 }, OUT], [solo + 150, { sy: 1.12 }, SOFT], [solo + 550, { sy: 1 }]]);
    const flies = phone ? 7 : 12;
    for (const index of range(flies, (one) => one)) {
      const fly = p.prop('', w * (0.06 + ((index * 0.37) % 0.9)), 6, 6, p.floor - h * (0.5 + ((index * 0.23) % 0.3)));
      fly.style.cssText += ';border-radius:50%;background:#f0ffa0;box-shadow:0 0 10px 3px #e0ff7088';
      track(fly, range(9, (one): Key => [400 + one * 1100, { x: Math.sin(index + one) * w * 0.05, y: Math.cos(index * 2 + one) * h * 0.04, o: (one + index) % 2 ? 1 : 0.2 }, SOFT]));
    }
    p.say('drum-low', sing, all, all + 1040, all + 2080);
    p.say('horn', sing + each);
    p.say('drum-slap', sing + each * 2, all + 260, all + 1300);
    p.say('tok', sing + each * 3, all + 520, all + 1560);
    p.say('cheep', sing + each * 4, all + 780, all + 1820);
    p.voice('meow2', solo);
    p.say('gobble', 8500);
  }],
  show: { shapes: ['bubble', 'leaf', 'spark'], colors: ['#ffe05c', '#5cb84a', '#8af0c0', '#f0903a'] },
};
export default day;
