/** Trust Your Intuition Day: three cups shuffle over the board, a cat taps one, and the tiles were never in any; a cat at a fork in the road shuts its eyes, and the path lights up beneath its feet. */
import { IN, OUT, SOFT, range, reach, sideSvg, svg, track, armOn, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catSitSvg } from '../../ui/pets';

const CUP = (tint: string, line: string) => svg('0 0 80 90', `<path d="M16 6 H64 L78 84 C60 92 20 92 2 84 Z" fill="${tint}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="M12 28 C30 34 50 34 68 28 M9 44 C30 51 50 51 71 44" fill="none" stroke="#fff3c8" stroke-width="4"/><path d="M22 12 L14 76" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.35"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const lane = width / 3;
    const wide = Math.min(lane * 0.92, height * 0.4);
    const tall = wide * 1.125;
    const y = b.mid.y + height * 0.08;
    const place = (slot: number) => left + (slot + 0.5) * lane;
    const [down, swap, each] = [700, 1500, 290];
    for (const tile of b.tiles) {
      const slot = Math.min(2, Math.floor((tile.x - left) / lane));
      const at = down - 350 + (Math.abs(tile.y - y) / height) * 260;
      // Swept together, and a cup over them. One saw it, clearly.
      const goal = { x: place(slot) - tile.x + (b.random() - 0.5) * wide * 0.4, y: y + tall * 0.3 - tile.y };
      const back = 4000 + b.random() * 500;
      const fall = b.view.width * ((b.random() - 0.5) * 0.9);
      track(tile.el, [[at, { x: 0, y: 0, s: 1 }, IN], [at + 330, { ...goal, s: 0.5, r: b.random() * 200 }], [1130, { o: 1 }], [1140, { o: 0 }], [back - 10, { x: b.mid.x + fall - tile.x, y: -tile.y - b.size * 2, s: 0.9, o: 0 }], [back, { o: 1 }, IN], [back + 620, { y: b.view.height - tile.y + b.size, r: 500 }]]);
    }
    const seats = [0, 1, 2];
    const ways: Key[][] = seats.map((): Key[] => [[down - 100, { y: -b.view.height * 0.8 }, IN], [down + 330, { y: 0, x: 0 }], [down + 400, { sy: 0.9 }], [down + 500, { sy: 1 }], [swap - 1, { x: 0 }]]);
    const at = [0, 1, 2];
    const turns = [[0, 1], [1, 2], [0, 2], [0, 1], [1, 2]] as const;
    for (const [turn, [one, two]] of turns.entries()) {
      const when = swap + turn * each;
      const first = at.indexOf(one);
      const second = at.indexOf(two);
      for (const [cup, to, side] of [[first, two, -1], [second, one, 1]] as const) {
        const now = at[cup]!;
        ways[cup]!.push([when, { x: place(now) - place(cup), y: 0, s: 1 }, SOFT], [when + each * 0.45, { x: (place(now) + place(to)) / 2 - place(cup), y: side * tall * 0.3, s: side > 0 ? 1.1 : 0.9 }, SOFT], [when + each * 0.92, { x: place(to) - place(cup), y: 0, s: 1 }]);
      }
      at[first] = two;
      at[second] = one;
      b.say('swish', when);
    }
    const tap = swap + turns.length * each + 280;
    const lifts = [tap + 230, tap + 620, tap + 620];
    const tapped = at.indexOf(1);
    for (const slot of seats) {
      const cup = b.prop(CUP(['#d8485c', '#3c8ab8', '#e0a030'][slot]!, ['#5c1420', '#143c54', '#5c3c08'][slot]!), place(slot), y, wide, tall);
      cup.style.zIndex = String(4 + (slot === tapped ? 1 : 0));
      const up = slot === tapped ? lifts[0]! : lifts[1]!;
      track(cup, [...ways[slot]!, [tap, { sy: 1 }], [tap + 60, { sy: slot === tapped ? 0.93 : 1 }], [tap + 150, { sy: 1 }], [up, { y: 0, r: 0 }, OUT], [up + 220, { y: -tall * 0.6, r: slot === tapped ? 14 : -10 }], [4400, {}, IN], [4900, { y: -b.view.height }]]);
      // What was in it: a little dust, and a question.
      const ask = b.prop(svg('0 0 30 40', '<path d="M7 12 C7 1 24 1 24 12 C24 20 15 19 15 27" fill="none" stroke="#6a5a8c" stroke-width="5" stroke-linecap="round"/><circle cx="15" cy="35" r="3.2" fill="#6a5a8c"/>'), place(at[slot]!), y + tall * 0.24, wide * 0.3, wide * 0.4);
      track(ask, [[up + 120, { s: 0, o: 0 }], [up + 130, { o: 1 }, OUT], [up + 330, { s: 1.1 }, SOFT], [up + 480, { s: 1 }], [4350, { o: 1 }], [4600, { o: 0, y: -20 }]]);
      b.say('pop', up);
    }
    const coat = catCoat(0);
    const long = b.view.height - y + 60;
    const arm = armOn(b);
    const paw = b.prop(reach(coat.fur, coat.line, Math.round((long / arm) * 40)), place(1) + wide * 0.1, y - tall * 0.3 + long / 2, arm, long);
    paw.style.zIndex = '7';
    track(paw, [[tap - 420, { y: long }, OUT], [tap - 120, { y: -tall * 0.12 }, IN], [tap + 40, { y: 0 }, OUT], [tap + 150, { y: -tall * 0.06 }, IN], [tap + 480, { y: long }]]);
    b.say('stamp', down + 330);
    b.say('tok', tap + 40);
    b.voice('meow3', lifts[1]! + 200, 1.2);
    b.say('rattle', 4150, 4600);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#3a3460, #7a5a80 55%, #c88a7c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const horizon = p.floor - h * 0.46;
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 L30 20 L56 54 L90 10 L126 56 L160 30 L200 60 L236 24 L270 54 L306 14 L340 50 L370 28 L400 52 V100 Z" fill="#4c4470"/></svg>`, mid, w, h * 0.24, horizon + h * 0.03);
    p.prop('', mid, w, h * 0.46).style.background = 'linear-gradient(#4a6050, #2c4438)';
    // Two roads that go apart, both quite as good. Between them, only grass.
    const reachX = Math.min(w * 0.5, h * 0.9);
    const top = horizon;
    const tall = p.floor - top;
    p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M41 100 C43 72 36 50 14 2 L19 2 C36 34 46 48 50 62 C54 48 64 34 81 2 L86 2 C64 50 57 72 59 100 Z" fill="#a08868" stroke="#5c4a38" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`, mid, reachX * 2.4, tall, p.floor);
    const post = Math.min(h * 0.34, w * 0.34);
    const signX = mid + (phone ? w * 0.32 : h * 0.4);
    const sign = p.prop(svg('0 0 100 110', '<path d="M46 110 V8 H54 V110 Z" fill="#8a6440" stroke="#3a2412" stroke-width="2"/><path d="M48 16 H14 L2 27 L14 38 H48 Z M52 44 H86 L98 55 L86 66 H52 Z" fill="#d8ac74" stroke="#3a2412" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 24 C22 19 30 19 30 24 C30 28 26 27 26 30 M26 34 h0.1 M70 52 C70 47 78 47 78 52 C78 56 74 55 74 58 M74 62 h0.1" fill="none" stroke="#3a2412" stroke-width="2.6" stroke-linecap="round"/>'), signX, post * 0.91, post, p.floor - tall * 0.42);
    track(sign, range(8, (one): Key => [700 + one * 420, { r: one % 2 ? 3 : -3 }, SOFT]));
    // The stones no one has seen, straight on between the two.
    const shuts = 3300;
    const stones = 9;
    const start = p.floor - tall * 0.13;
    const stoneAt = (index: number) => { const part = 1 - 0.76 ** (index + 0.5); const y = start - part * tall * 0.94; return { x: mid + Math.sin(index * 1.3) * reachX * 0.05 * (1 - part), y, s: 1 - part * 0.86 }; };
    const base = Math.min(h * 0.24, w * 0.3);
    for (const index of range(stones, (one) => one)) {
      const { x, y, s } = stoneAt(index);
      const wide = base * s;
      const at = shuts + 500 + index * 230;
      const glow = p.prop('', x, wide * 2, wide * 0.9, y + wide * 0.36);
      glow.style.background = 'radial-gradient(closest-side, #ffe89a99, transparent)';
      const stone = p.prop(svg('0 0 60 20', '<ellipse cx="30" cy="11.500" rx="29" ry="8" fill="#c89a3c"/><ellipse cx="30" cy="9" rx="29" ry="8" fill="#fff0b0" stroke="#e8b84c" stroke-width="1.6"/>'), x, wide, wide * 0.333, y + wide * 0.12);
      for (const one of [glow, stone]) {
        one.style.transformOrigin = '50% 50%';
        track(one, [[at, { o: 0, s: 0.4 }, OUT], [at + 260, { o: 1, s: 1.12 }, SOFT], [at + 420, { s: 1 }]]);
      }
      if (index % 2 === 0) p.say('jingle', at);
    }
    const size = Math.min(h * 0.34, w * 0.38);
    const first = stoneAt(0);
    const open = p.prop(catSitSvg(MOWZER, 'calm'), mid, size * 0.78, size, first.y);
    const closed = p.prop(catSitSvg(MOWZER, 'happy'), mid, size * 0.78, size, first.y);
    const goes = shuts + 1900;
    track(open, [[600, { r: 0 }, SOFT], [1000, { r: -9 }, SOFT], [1500, {}, SOFT], [1900, { r: 9 }, SOFT], [2400, {}, SOFT], [2800, { r: 0 }], [shuts, { o: 1 }], [shuts + 1, { o: 0 }]]);
    track(closed, [[shuts, { o: 0 }], [shuts + 1, { o: 1 }, SOFT], [shuts + 400, { sy: 1.04 }, SOFT], [shuts + 900, { sy: 1 }], [goes, { o: 1 }], [goes + 1, { o: 0 }]]);
    const ask = p.prop(svg('0 0 30 40', '<path d="M7 12 C7 1 24 1 24 12 C24 20 15 19 15 27" fill="none" stroke="#fff3cc" stroke-width="5" stroke-linecap="round"/><circle cx="15" cy="35" r="3.2" fill="#fff3cc"/>'), mid + size * 0.34, size * 0.2, size * 0.27, first.y - size * 0.96);
    track(ask, [[1000, { s: 0, o: 0 }], [1010, { o: 1 }, OUT], [1250, { s: 1 }], [2800, { o: 1 }], [3050, { o: 0 }]]);
    // Eyes shut the whole way: from stone to stone, smaller and smaller, and never a foot wrong.
    const walker = p.prop(sideSvg(MOWZER), first.x, size, size * 0.6, first.y);
    const each = 420;
    const hops: Key[] = [];
    for (const index of range(stones - 1, (one) => one)) {
      const [from, to] = [stoneAt(index), stoneAt(index + 1)];
      const at = goes + 250 + index * each;
      hops.push([at, { x: from.x - first.x, y: from.y - first.y, s: from.s, sx: to.x < from.x ? -1 : 1 }, OUT], [at + each * 0.4, { x: (from.x + to.x) / 2 - first.x, y: (from.y + to.y) / 2 - first.y - size * 0.2 * from.s, s: (from.s + to.s) / 2 }, IN], [at + each * 0.8, { x: to.x - first.x, y: to.y - first.y, s: to.s }]);
      if (index < 6) p.say('hop', at + each * 0.8);
    }
    track(walker, [[goes, { o: 0, s: first.s }], [goes + 1, { o: 1 }], ...hops, [9200, { o: 1 }], [9600, { o: 0 }]]);
    const home = p.prop('', mid, h * 0.5, h * 0.4, horizon + h * 0.14);
    home.style.background = 'radial-gradient(closest-side, #ffe89acc, transparent)';
    track(home, [[shuts + 2200, { o: 0 }, SOFT], [8800, { o: 1 }]]);
    p.say('squeak', 900, 1800);
    p.voice('meow2', 1300, 1);
    p.voice('purr', shuts + 200, 1);
  }],
  show: { shapes: ['spark', 'star', 'paw'], colors: ['#fff0b0', '#e8b84c', '#ffffff', '#c88a7c'] },
};
export default day;
