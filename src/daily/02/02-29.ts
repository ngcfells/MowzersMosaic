/** Leap Day: a frog leaps over a pond of lily pads that sink behind it; three calendars have no such day and sigh, and the fourth opens like a present. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const FROG = svg('0 0 80 64', '<g stroke="#24521c" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M18 40 C2 34 2 56 10 60 H26 M62 40 C78 34 78 56 70 60 H54" fill="#5cae3c"/><path d="M40 18 C60 18 68 34 66 46 C64 58 52 60 40 60 C28 60 16 58 14 46 C12 34 20 18 40 18 Z" fill="#78c850"/><path d="M40 38 C52 38 56 46 54 52 C50 58 30 58 26 52 C24 46 28 38 40 38 Z" fill="#e3f3b8" stroke="none"/><circle cx="25" cy="16" r="10" fill="#78c850"/><circle cx="55" cy="16" r="10" fill="#78c850"/><circle cx="25" cy="15" r="6" fill="#fff"/><circle cx="55" cy="15" r="6" fill="#fff"/><path d="M27 34 q13 9 26 0" fill="none"/><path d="M28 60 v-10 M52 60 v-10" fill="none"/></g><circle cx="26" cy="15" r="3" fill="#17120f"/><circle cx="54" cy="15" r="3" fill="#17120f"/>');
const PAD = (turn: number, bloom: boolean): string => svg('0 0 30 30', `<g transform="rotate(${turn} 15 15)"><path d="M15 15 L27 9 A13.500 13.5 0 1 1 21 3 Z" fill="#4c9a4a" stroke="#235a2c" stroke-width="1.5" stroke-linejoin="round"/><path d="M15 15 L4 11 M15 15 L6 23 M15 15 L17 28 M15 15 L12 2 M15 15 L26 20" stroke="#7abf6b" stroke-width="1.2"/></g>${bloom ? '<g fill="#ffc4d9" stroke="#b55c84" stroke-width="0.9"><ellipse cx="15" cy="9.5" rx="3" ry="5.5"/><ellipse cx="9.5" cy="14" rx="5.5" ry="3"/><ellipse cx="20.5" cy="14" rx="5.5" ry="3"/><ellipse cx="12" cy="19" rx="3" ry="5"/><ellipse cx="18" cy="19" rx="3" ry="5"/></g><circle cx="15" cy="14.5" r="2.8" fill="#ffd45c"/>' : ''}`);
/** A calendar with a face, 100 x 110: what stands on it, and how it feels about that. */
const page = (date: string, mood: 'sad' | 'glad', color: string): string => svg('0 0 100 110', `<path d="M6 14 H94 Q98 14 98 18 V104 Q98 108 94 108 H6 Q2 108 2 104 V18 Q2 14 6 14 Z" fill="#fffdf4" stroke="#3a3450" stroke-width="3"/><path d="M2 38 V18 Q2 14 6 14 H94 Q98 14 98 18 V38 Z" fill="${color}" stroke="#3a3450" stroke-width="3" stroke-linejoin="round"/><path d="M24 4 V22 M50 4 V22 M76 4 V22" stroke="#3a3450" stroke-width="6" stroke-linecap="round"/><path d="M24 5 V21 M50 5 V21 M76 5 V21" stroke="#e8e4f0" stroke-width="2.6" stroke-linecap="round"/><text x="50" y="72" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="34" fill="#3a3450">${date}</text><g fill="none" stroke="#3a3450" stroke-width="3" stroke-linecap="round">${mood === 'sad' ? '<path d="M26 84 l9 3 M74 84 l-9 3 M40 100 q10 -8 20 0"/>' : '<path d="M26 88 q5 -7 10 0 M64 88 q5 -7 10 0 M38 93 q12 11 24 0"/>'}</g>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const pond = b.prop('', b.mid.x, b.mid.y, width, height, true);
    pond.style.cssText += ';border-radius:6px;background:linear-gradient(#4aa5a0, #2a7486)';
    track(pond, [[200, { o: 0 }], [600, { o: 1 }], [5050, {}, SOFT], [5500, { o: 0 }]]);
    const stops = [[0.18, 0.9], [0.7, 0.84], [0.3, 0.66], [0.8, 0.56], [0.25, 0.42], [0.72, 0.3], [0.24, 0.18], [0.78, 0.08]].map(([x, y], index) => ({ x: left + x! * width, y: top + y! * height, at: 1050 + index * 430 }));
    for (const tile of b.tiles) {
      const turn = 100 + b.random() * 500;
      const pad = cover(tile, 'inset:-5%', PAD((tile.row * 83 + tile.col * 131) % 360, (tile.row * 7 + tile.col * 5) % 13 === 0));
      track(pad, [[turn, { s: 0 }, OUT], [turn + 260, { s: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[turn + 40, { o: 1 }], [turn + 240, { o: 0 }]]);
      const own = stops.reduce((one, two) => (Math.hypot(two.x - tile.x, two.y - tile.y) < Math.hypot(one.x - tile.x, one.y - tile.y) ? two : one));
      const far = Math.hypot(own.x - tile.x, own.y - tile.y) / width;
      const at = own.at + far * 420;
      // A dip under the weight, a rock, and down it goes.
      track(tile.el, [[at, { s: 1 }, OUT], [at + 90, { s: 0.86 }, SOFT], [at + 230, { s: 1.04 }, IN], [at + 330 + far * 200, { r: 10 }, IN], [at + 760 + far * 200, { s: 0.25, r: 50, o: 0 }]]);
    }
    for (const { x, y, at } of stops) {
      const ring = b.prop(svg('0 0 60 60', '<ellipse cx="30" cy="30" rx="27" ry="18" fill="none" stroke="#e3fbf5" stroke-width="2"/><ellipse cx="30" cy="30" rx="17" ry="11" fill="none" stroke="#e3fbf5" stroke-width="1.6"/>'), x, y, width * 0.46);
      track(ring, [[at + 40, { s: 0.2, o: 0 }], [at + 60, { o: 1 }, OUT], [at + 850, { s: 1, o: 0 }]]);
      b.say('bubble', at + 420);
      b.say('hop', at - 230);
    }
    const size = Math.min(width * 0.26, 110);
    const start = stops[0]!;
    const frog = b.prop(FROG, start.x, start.y - size * 0.25, size, size * 0.8);
    const jump = height * 0.09;
    track(frog, [[450, { x: -b.view.width * 0.7, y: 0 }, OUT], [750, { x: -b.view.width * 0.3, y: -jump * 1.6, sy: 1.12 }, IN], ...stops.flatMap(({ x, y, at }, index): Key[] => {
      const here = { x: x - start.x, y: y - start.y };
      const next = stops[index + 1] ?? { x: b.mid.x + b.view.width * 0.3, y: top - height * 0.7 };
      const there = { x: next.x - start.x, y: next.y - start.y };
      const air = { x: (here.x + there.x) / 2, y: Math.min(here.y, there.y) - jump };
      return [[at, { ...here, sy: 0.74, sx: 1.14 }, OUT], [at + 120, { sy: 0.86, sx: 1.06 }, OUT], [at + 270, { ...air, sy: 1.18, sx: 0.9, r: there.x > here.x ? 12 : -12 }, IN], [at + 429, { r: 0 }]];
    }), [stops.at(-1)!.at + 700, { x: b.mid.x + b.view.width * 0.3 - start.x, y: top - height * 0.7 - start.y }]]);
    b.say('splash', stops.at(-1)!.at + 500);
  }],
  win: [9800, (p) => {
    p.sky('linear-gradient(#cfe8f7, #f7ecd9)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('', mid, w, h * 0.16).style.background = 'linear-gradient(#c4a5d9, #a586c0)';
    const foot = p.floor - h * 0.08;
    const size = Math.min(h * 0.56, w * 0.56);
    const tall = size * 1.1;
    const each = 1450;
    for (const [index, color] of ['#5c9ad4', '#6fbf8a', '#f0a04a'].entries()) {
      const at = 300 + index * each;
      const card = p.prop(page('28', 'sad', color), mid, size, tall, foot);
      // In, a look at the last day of its month, a sigh, and on.
      track(card, [[at, { x: w }, OUT], [at + 480, { x: 0, r: -4 }, SOFT], [at + 620, { r: 0, sy: 1.06 }, SOFT], [at + 1020, { sy: 0.88, sx: 1.05 }, SOFT], [at + 1300, { sy: 1, sx: 1 }, IN], [at + 1800, { x: -w, r: -6 }]]);
      const sigh = p.prop('<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M14 34 C2 34 2 20 13 20 C13 8 30 6 34 15 C44 10 56 18 52 27 C52 33 47 34 44 34 Z" fill="#ffffff" stroke="#a9b8c8" stroke-width="2.4"/></svg>', mid + size * 0.42, size * 0.28, size * 0.19, foot - size * 0.14);
      track(sigh, [[at + 640, { s: 0.2, o: 0 }], [at + 660, { o: 1 }, OUT], [at + 1250, { x: size * 0.22, y: -size * 0.14, s: 1.1, o: 0 }]]);
      p.say('swish', at + 50);
      p.say('gust', at + 640);
    }
    const come = 300 + 3 * each;
    const open = come + 1450;
    const base = foot - size * 0.04;
    // Behind its front there is a dark, and something in it that has waited for four years.
    const box = p.prop('<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M6 14 H94 Q98 14 98 18 V104 Q98 108 94 108 H6 Q2 108 2 104 V18 Q2 14 6 14 Z" fill="#6b3a6b" stroke="#3a3450" stroke-width="3"/><path d="M50 60 L10 24 H34 Z M50 60 L60 24 H86 Z M50 60 L92 60 V84 Z M50 60 L8 70 V46 Z M50 60 L70 102 H36 Z" fill="#8a4a86"/></svg>', mid, size, tall, foot);
    const rides: Key[] = [[come, { x: w }, OUT], [come + 500, { x: 0 }], [come + 640, {}, SOFT], ...range(9, (beat): Key => [come + 700 + beat * 80, { r: (beat % 2 ? 1 : -1) * (1 + beat * 0.4) }]), [open, { r: 0 }]];
    track(box, [...rides, [open + 120, { sy: 1.08 }], [open + 260, { sy: 1 }]]);
    const cat = p.cat(3, mid, size * 0.72, base, '<path d="M12 9 L25 -16 L38 9 Z" fill="#f0c43a" stroke="#8a5c14" stroke-width="1.6" stroke-linejoin="round"/><path d="M17 0 L30 -7 M14 6 L35 -1" stroke="#e0407a" stroke-width="3"/><circle cx="25" cy="-17" r="4" fill="#ffffff" stroke="#8a5c14" stroke-width="1.2"/>');
    track(cat, [[open - 10, { o: 0, s: 0.5 }], [open, { o: 1 }, OUT], [open + 320, { s: 1.05, y: -size * 0.56 }, IN], [open + 620, { s: 1, y: 0, sy: 0.85 }, OUT], [open + 740, { sy: 1 }], ...range(5, (beat): Key[] => [[open + 1100 + beat * 460, { y: 0 }, OUT], [open + 1300 + beat * 460, { y: -size * 0.2, r: beat % 2 ? 7 : -7 }, IN], [open + 1500 + beat * 460, { y: 0, r: 0 }]]).flat()]);
    const cover29 = `${page('29', 'glad', '#e0407a')}<svg viewBox="0 0 100 110" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M2 38 H98" stroke="#f0c43a" stroke-width="5"/><g fill="#f0c43a" stroke="#8a5c14" stroke-width="2" stroke-linejoin="round"><path d="M50 38 C36 20 22 28 26 38 C28 46 42 44 50 38 Z M50 38 C64 20 78 28 74 38 C72 46 58 44 50 38 Z"/><circle cx="50" cy="38" r="5"/></g></svg>`;
    const front = p.prop(cover29, mid, size, tall, foot);
    front.style.transformOrigin = '50% 12%';
    // The page folds up over its rings, and stays up there like a lid.
    track(front, [...rides, [open + 10, { rx: 0 }, OUT], [open + 260, { rx: 100, o: 1 }], [open + 270, { o: 0 }]]);
    const frogs = Math.min(w * 0.2, h * 0.2);
    for (const [index, side] of [-1, 1, -1, 1].entries()) {
      const far = Math.min(w / 2 - frogs * 0.55, size * (0.72 + Math.floor(index / 2) * 0.46));
      if (index > 1 && far < size) break;
      const frog = p.prop(FROG, mid + side * far, frogs, frogs * 0.8, foot + h * 0.03);
      const at = open + 60 + index * 90;
      track(frog, [[at, { x: -side * far, y: -size * 0.3, s: 0.3, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 330, { x: -side * far * 0.4, y: -size * 0.9, s: 1, r: side * 160 }, IN], [at + 760, { x: 0, y: 0, r: side * 360 }], ...range(5, (beat): Key[] => [[at + 1000 + beat * 500, { y: 0, sy: 0.85 }, OUT], [at + 1220 + beat * 500, { y: -frogs * 0.7, sy: 1.1 }, IN], [at + 1440 + beat * 500, { y: 0, sy: 0.85 }]]).flat()]);
    }
    range(34, (index) => {
      const bit = p.prop('', mid, 7 + (index % 3) * 3, 12, base - size * 0.3);
      bit.style.cssText += `;background:${['#e0407a', '#f0c43a', '#5c9ad4', '#6fbf8a'][index % 4]};border-radius:2px`;
      const [x, up] = [(p.random() - 0.5) * w * 0.9, size * (0.5 + p.random() * 0.5)];
      const at = open + 20 + p.random() * 160;
      track(bit, [[at, { o: 0 }], [at + 10, { o: 1 }, OUT], [at + 480, { x: x * 0.7, y: -up, r: 200 }, IN], [at + 1900, { x, y: size * 0.3, r: 900 }], [at + 2100, { o: 0 }]]);
    });
    p.say('swish', come + 50);
    p.say('rattle', come + 750);
    p.say('pop', open);
    p.say('trumpet', open + 120);
    p.say('hop', ...range(6, (index) => open + 1050 + index * 430));
    p.voice('meow3', open + 500);
  }],
  show: { shapes: ['star', 'dot', 'paper'], colors: ['#78c850', '#e0407a', '#f0c43a', '#5c9ad4'] },
};
export default day;
