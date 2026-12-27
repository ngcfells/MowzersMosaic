/** Meatball Day: a meatball rolls down through the board and the tiles stick to it; a sneeze sends one from the top of the heap on a long ride downhill. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const BALL = svg('0 0 60 60', '<circle cx="30" cy="30" r="27" fill="#a5603a" stroke="#4a2410" stroke-width="3"/><path d="M14 20 q5 -4 9 0 M36 14 q5 1 6 6 M18 40 q5 4 10 1 M40 36 q5 -1 6 4 M28 28 q4 -3 8 0" fill="none" stroke="#7a4020" stroke-width="3" stroke-linecap="round"/><g fill="#5cae4a"><circle cx="24" cy="12" r="2"/><circle cx="46" cy="28" r="2"/><circle cx="12" cy="31" r="2"/><circle cx="34" cy="46" r="2"/></g><path d="M12 22 C15 14 21 9 27 8" fill="none" stroke="#d99a70" stroke-width="3" stroke-linecap="round"/>');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const [from, to] = [700, 4300];
    const [small, large] = [Math.min(width * 0.14, 60), Math.min(width * 0.62, height * 0.42)];
    // Down from wall to wall like a ball in a maze, and bigger all the way.
    const legs = Math.max(4, Math.min(7, Math.round((height / width) * 3.4)));
    const at = (time: number) => {
      const part = Math.min(1, Math.max(0, (time - from) / (to - from)));
      const size = small + (large - small) * part;
      const walk = part * legs;
      const leg = Math.min(legs - 1, Math.floor(walk));
      const inside = walk - leg;
      const [a, c] = [left + size / 2, right - size / 2];
      const ends = leg % 2 ? [c, a] : [a, c];
      return { x: ends[0]! + (ends[1]! - ends[0]!) * inside, y: top + size * 0.3 + part * (height - size * 0.8), size, turn: walk * 300 };
    };
    const steps = legs * 6;
    const times = range(steps + 1, (index) => from + ((to - from) * index) / steps);
    for (const tile of b.tiles) {
      // It sticks when the ball first comes near enough; the rest are drawn in as it goes by under them.
      let hit = times.find((time) => { const ball = at(time); return Math.hypot(ball.x - tile.x, ball.y - tile.y) < ball.size / 2 + b.size * 0.5; });
      hit ??= from + Math.min(0.96, Math.max(0.05, (tile.y - top) / height)) * (to - from);
      const ball = at(hit + 200);
      const angle = Math.atan2(tile.y - ball.y, tile.x - ball.x);
      const deep = 0.55 + b.random() * 0.42;
      const later = times.filter((time) => time > hit! + 200);
      const seat = (time: number): Key => {
        const now = at(time);
        const turned = angle + ((now.turn - ball.turn) * Math.PI) / 180;
        return [time, { x: now.x + Math.cos(turned) * (now.size / 2) * deep - tile.x, y: now.y + Math.sin(turned) * (now.size / 2) * deep - tile.y, r: now.turn - ball.turn, s: 0.62 }];
      };
      const last = at(to);
      const rest = angle + ((last.turn - ball.turn) * Math.PI) / 180;
      const lies = { x: last.x + Math.cos(rest) * (last.size / 2) * deep - tile.x, y: last.y + Math.sin(rest) * (last.size / 2) * deep - tile.y };
      track(tile.el, [[hit, { x: 0, y: 0 }, IN], seat(hit + 200), ...later.map(seat), [Math.max(to, hit + 201) + 40, { ...lies }, IN], [5300, { y: lies.y + b.view.height, r: last.turn + 200 - ball.turn }]]);
      tile.el.style.zIndex = '4';
    }
    const start = at(from);
    const ball = b.prop(BALL, start.x, start.y, large);
    const pose = (time: number): Key => { const now = at(time); return [time, { x: now.x - start.x, y: now.y - start.y, r: now.turn, s: now.size / large }]; };
    const end = at(to);
    track(ball, [[250, { y: -b.view.height * 0.5, s: small / large, r: -200 }, IN], ...times.map(pose), [to + 40, { y: end.y - start.y }, IN], [5300, { y: end.y - start.y + b.view.height, r: end.turn + 200 }]]);
    b.say('thud', from, ...range(legs - 1, (index) => from + ((index + 1) / legs) * (to - from)));
    b.say('rumble', 2200, 3300);
    b.say('whoosh', to + 100);
  }],
  win: [9600, (p) => {
    p.sky('linear-gradient(#8fd0f0, #e6f5d9)');
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    // One long hill from the kitchen at the top left down to the right.
    const line = (part: number) => p.floor - h * (0.64 - 0.54 * (part < 0.26 ? 0 : (1 - Math.cos(((part - 0.26) / 0.74) * Math.PI)) / 2));
    const path = range(41, (index) => `L${(index * 10).toFixed(0)} ${((line(index / 40) - (p.floor - h)) / h * 200).toFixed(1)}`).join(' ');
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V60 C80 10 140 40 210 50 C290 60 330 10 400 30 V100 Z" fill="#a9d99a"/></svg>', w / 2, w, h * 0.5);
    p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200 ${path} L400 200 Z" fill="#6fae52" stroke="#3f7a34" stroke-width="1.6"/></svg>`, w / 2, w, h);
    const unit = Math.min(h * 0.075, w * 0.075);
    const heapX = w * (phone ? 0.17 : 0.18);
    const top = line(0.18);
    // A table, five rows of them, and a chef who is nearly done.
    p.prop('<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M12 10 V40 M88 10 V40" stroke="#6b3a1c" stroke-width="5"/><path d="M2 2 H98 V12 H2 Z" fill="#d9483a" stroke="#6b1810" stroke-width="2"/><path d="M8 7 H92" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/></svg>', heapX, unit * 4.4, h * 0.09, top + 3);
    const board = top - h * 0.086;
    const rows = 4;
    let count = 0;
    const sneeze = 4000;
    let lastX = 0;
    let lastY = 0;
    for (const row of range(rows, (index) => index)) for (const one of range(rows - row, (index) => index)) {
      const x = heapX + (one - (rows - row - 1) / 2) * unit * 0.96;
      const y = board - row * unit * 0.82;
      const at = 700 + count * 260;
      count += 1;
      if (row === rows - 1) { lastX = x; lastY = y; break; }
      const ball = p.prop(BALL, x, unit, unit, y);
      track(ball, [[at, { y: -h * 0.3, o: 0 }], [at + 10, { o: 1 }, IN], [at + 240, { y: 0 }, OUT], [at + 320, { y: -unit * 0.12 }, IN], [at + 390, { y: 0 }], [sneeze + 60, { x: 0 }, OUT], [sneeze + 160, { x: unit * 0.08, r: 9 }, SOFT], [sneeze + 420, { x: 0, r: 0 }]]);
      p.say('tok', at + 240);
    }
    const tall = Math.min(h * 0.26, w * 0.22);
    const chef = p.cat(3, heapX + unit * 2.2 + tall * 0.42, tall, line(0.3) + h * 0.01, '<path d="M10 9 C8 -6 20 -10 25 -5 C30 -10 42 -6 40 9 Z" fill="#ffffff" stroke="#8a94a0" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 9 H39" stroke="#8a94a0" stroke-width="3"/>', 'calm');
    // Ah… ah…
    track(chef, [[300, { y: 0 }], ...range(10, (beat): Key => [700 + beat * 260, { r: beat % 2 ? -5 : 3 }, SOFT]), [3250, { r: 0 }, SOFT], [3480, { r: 10, sy: 1.06 }], [3600, { r: 5 }, SOFT], [3880, { r: 16, sy: 1.12 }, IN], [sneeze, { r: -22, sy: 0.86 }, OUT], [sneeze + 350, { r: 0, sy: 1 }], [sneeze + 700, {}, OUT], [sneeze + 850, { sy: 1.12 }], [sneeze + 1000, { sy: 1 }], [8000, {}, SOFT], ...range(4, (beat): Key => [8150 + beat * 220, { r: beat % 2 ? 5 : -5 }, SOFT])]);
    const puff = p.prop('<svg viewBox="0 0 60 40" aria-hidden="true"><g fill="#ffffff" opacity="0.9"><circle cx="16" cy="22" r="11"/><circle cx="32" cy="14" r="12"/><circle cx="45" cy="25" r="10"/></g></svg>', heapX + unit * 1.7, tall * 0.5, tall * 0.33, line(0.3) - tall * 0.52);
    track(puff, [[sneeze - 20, { s: 0.3, o: 0 }], [sneeze, { o: 1 }, OUT], [sneeze + 600, { x: -unit * 2, s: 1.5, o: 0 }]]);
    // Over the back, round, and down it goes.
    const plateX = w * (phone ? 0.86 : 0.88);
    const eater = Math.min(h * 0.23, w * 0.2);
    const dish = eater * 1.05;
    const lands = 7500;
    const lastAt = 700 + (count - 1) * 260;
    const ground = (x: number) => line(Math.min(1, x / w));
    const begins = { x: w * 0.42 };
    const run = 1750;
    const hop = [0.18, 0.45, 0.72];
    const things: Key[] = [];
    for (const index of range(25, (one) => one)) {
      const part = index / 24;
      const x = begins.x + (plateX - dish * 0.35 - begins.x) * (part * part * 0.45 + part * 0.55);
      const near = Math.min(...hop.map((one) => Math.abs(one - part)));
      const lift = near < 0.11 ? h * 0.15 * (1 - (near / 0.11) ** 2) : 0;
      things.push([sneeze + 750 + part * run, { x: x - lastX, y: ground(x) - lift - lastY, r: 200 + part * 1500 }]);
    }
    const flyer = p.prop(BALL, lastX, unit, unit, lastY);
    flyer.style.transformOrigin = '50% 50%';
    track(flyer, [[lastAt, { y: -h * 0.3, o: 0, r: 0 }], [lastAt + 10, { o: 1 }, IN], [lastAt + 260, { y: 0 }, OUT], [lastAt + 340, { y: -unit * 0.12 }, IN], [lastAt + 410, { y: 0 }], [sneeze + 40, {}, OUT], [sneeze + 380, { x: (begins.x - lastX) * 0.5, y: -h * 0.16, r: 120 }, IN], ...things, [sneeze + 760 + run, {}, OUT], [sneeze + 1150 + run, { x: plateX - lastX - dish * 0.15, y: ground(plateX) - h * 0.42 - lastY, r: 1900 }, IN], [lands - 300, { x: plateX - lastX, y: p.floor - h * 0.02 - dish * 0.33 - lastY, r: 2100 }]]);
    // What it hops over: a stone, a stump and a snail, who had a quiet day.
    for (const [index, html] of ['<path d="M4 38 C2 18 18 8 32 10 C50 12 58 24 56 38 Z" fill="#b4b8bc" stroke="#5c6064" stroke-width="2.6"/>', '<path d="M12 38 V14 H48 V38 Z" fill="#a5703a" stroke="#5c3a14" stroke-width="2.6"/><ellipse cx="30" cy="14" rx="18" ry="6" fill="#e3b87a" stroke="#5c3a14" stroke-width="2.4"/>', '<path d="M6 38 H52 C58 36 56 22 52 20 C48 26 46 30 38 31 Z" fill="#e8c98a" stroke="#6b4a1c" stroke-width="2.4"/><circle cx="26" cy="22" r="14" fill="#d9708a" stroke="#6b2438" stroke-width="2.4"/><path d="M26 22 m-7 0 a7 7 0 1 1 7 7 a4 4 0 1 1 0 -8" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M52 20 L50 10 M54 20 L58 11" stroke="#6b4a1c" stroke-width="2.4" stroke-linecap="round"/>'].entries()) {
      const part = hop[index]!;
      const x = begins.x + (plateX - dish * 0.35 - begins.x) * (part * part * 0.45 + part * 0.55);
      p.prop(svg('0 0 60 40', html), x, unit * 1.3, unit * 0.87, ground(x) + h * 0.012);
      p.say('hop', sneeze + 700 + part * run);
    }
    const foot = p.floor - h * 0.02;
    const kitten = p.cat(0, plateX, eater, foot - dish * 0.12, '<path d="M16 32 C22 36 28 36 34 32 L36 48 H14 Z" fill="#ffffff" stroke="#8a94a0" stroke-width="1.4"/>');
    track(kitten, [[1500, { r: 0 }], ...range(8, (beat): Key => [1700 + beat * 420, { r: beat % 2 ? 3 : -3 }, SOFT]), [lands - 300, { r: 0, sy: 1 }, OUT], [lands - 200, { sy: 0.88 }], [lands, { sy: 1 }], ...range(8, (beat): Key => [lands + 200 + beat * 200, { y: beat % 2 ? 0 : -eater * 0.06 }, SOFT])]);
    const plate = p.prop(svg('0 0 120 50', '<path d="M4 24 H116 C108 44 88 48 60 48 C32 48 12 44 4 24 Z" fill="#ffffff" stroke="#5c6a7a" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 26 C16 8 40 2 60 4 C84 2 104 10 106 26 Z" fill="#f3d27a" stroke="#a57a2c" stroke-width="2.4"/><path d="M22 22 C34 8 48 24 58 12 C70 2 78 22 98 18 M30 26 C44 14 62 28 84 14" fill="none" stroke="#c9983c" stroke-width="2.4" stroke-linecap="round"/><path d="M40 14 C44 4 78 4 82 14 C74 20 48 20 40 14 Z" fill="#d9483a"/>'), plateX, dish, dish * 0.42, foot);
    track(plate, [[lands - 300, { sy: 1 }, OUT], [lands - 210, { sy: 0.78 }, SOFT], [lands - 60, { sy: 1.06 }], [lands + 60, { sy: 1 }]]);
    // In front of the kitten, on the top of the spaghetti.
    p.scene.insertBefore(flyer, null);
    p.voice('trill1', 3300);
    p.say('gust', sneeze - 60);
    p.say('pop', sneeze + 20);
    p.say('rumble', sneeze + 800);
    p.say('whoosh', sneeze + 800 + run);
    p.say('thud', lands - 300);
    p.voice('kitten1', lands);
    p.say('chomp', lands + 700, lands + 1000, lands + 1300);
  }],
  show: { shapes: ['heart', 'leaf', 'dot'], colors: ['#d9483a', '#f3d27a', '#5cae4a', '#a5603a'] },
};
export default day;
