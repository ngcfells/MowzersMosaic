/** Cat Day in Japan: the board is a paper screen, and paws come through it until it falls; a row of cats bows, and every nyan raises a lantern. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const PAW = (paint: number): string => {
  const { fur, line, muzzle } = catCoat(paint);
  return svg('0 0 100 100', `<path d="M50 6 C82 6 94 32 90 60 C86 86 70 96 50 96 C30 96 14 86 10 60 C6 32 18 6 50 6 Z" fill="${muzzle ?? fur}" stroke="${line}" stroke-width="5"/><g fill="#f08a9c"><path d="M50 50 C36 50 28 66 32 76 C36 84 44 80 50 80 C56 80 64 84 68 76 C72 66 64 50 50 50 Z"/><ellipse cx="25" cy="48" rx="7.5" ry="10"/><ellipse cx="41" cy="31" rx="7.5" ry="10"/><ellipse cx="59" cy="31" rx="7.5" ry="10"/><ellipse cx="75" cy="48" rx="7.5" ry="10"/></g>`);
};
const HOLE = svg('0 0 100 100', `<path d="${range(18, (index) => { const angle = (index / 18) * Math.PI * 2; const far = index % 2 ? 49 : 39; return `${index ? 'L' : 'M'}${(50 + Math.cos(angle) * far).toFixed(1)} ${(50 + Math.sin(angle) * far).toFixed(1)}`; }).join('')} Z" fill="#2b1f2c" stroke="#fffdf4" stroke-width="5" stroke-linejoin="round"/>`);

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height, left, top, bottom } = b.box;
    const wide = Math.min(width * 0.27, height * 0.2);
    const holes = [[0.24, 0.3], [0.74, 0.2], [0.52, 0.52], [0.8, 0.66], [0.2, 0.72], [0.48, 0.86], [0.46, 0.13], [0.82, 0.42], [0.16, 0.5]].map(([x, y], index) => ({ x: left + x! * width, y: top + y! * height, at: 900 + [0, 480, 900, 1220, 1500, 1720, 1900, 2050, 2180][index]!, paint: [0, 1, 4, 3, 5, 6, 0, 2, 1][index]! }));
    const falls = 3650;
    for (const tile of b.tiles) {
      const bars = `box-shadow:inset ${tile.col % 3 === 0 ? 3 : 0}px ${tile.row % 3 === 0 ? 3 : 0}px 0 #7a5030, inset ${tile.col === b.cols - 1 ? -3 : 0}px ${tile.row === b.rows - 1 ? -3 : 0}px 0 #7a5030`;
      const paper = cover(tile, `inset:-1.2px;background:#fbf4e2;${bars}`);
      const turn = 100 + b.random() * 350;
      track(paper, [[turn, { o: 0 }], [turn + 250, { o: 1 }]]);
      // At every poke it shakes; at the end it comes down in one piece, towards us.
      const up = (bottom - tile.y) / height;
      track(tile.el, [...holes.flatMap(({ at }): Key[] => [[at, { x: 0 }], [at + 40, { x: 3 }], [at + 80, { x: -2 }], [at + 120, { x: 0 }]]).filter(([at], index, all) => index === 0 || at > Math.max(...all.slice(0, index).map(([time]) => time))), [falls - 300, { x: 0, y: 0 }, SOFT], [falls, { y: -up * height * 0.03, sy: 0.97 }, IN], [falls + 620, { x: tile.dx * up * 0.35, y: up * height * 0.97, sy: 0.06 }, OUT], [falls + 720, { y: up * height * 0.94 }], [falls + 820, { y: up * height * 0.97, o: 1 }, SOFT], [falls + 1250, { o: 0 }]]);
    }
    for (const { x, y, at, paint } of holes) {
      const up = (bottom - y) / height;
      const goes: Key[] = [[falls - 300, { y: 0, sy: 1 }, SOFT], [falls, { sy: 0.97 }, IN], [falls + 560, { x: (x - b.mid.x) * up * 0.35, y: up * height * 0.97, sy: 0.06 }], [falls + 600, { o: 0 }]];
      const hole = b.prop(HOLE, x, y, wide);
      track(hole, [[at - 10, { s: 0 }], [at, { s: 0.5 }, OUT], [at + 120, { s: 1 }], ...goes]);
      const paw = b.prop(PAW(paint), x, y, wide * 0.72);
      track(paw, [[at - 10, { s: 0, o: 0 }], [at, { s: 0.3, o: 1 }, OUT], [at + 140, { s: 1.18 }, SOFT], ...range(4, (beat): Key => [at + 260 + beat * 130, { s: 1.05, x: beat % 2 ? wide * 0.09 : -wide * 0.09, r: beat % 2 ? 14 : -14 }, SOFT]), [at + 800, { x: 0, r: 0 }, IN], [at + 960, { s: 0.2 }], [at + 970, { o: 0 }]]);
      b.say('pop', at);
    }
    b.say('crackle', falls - 200);
    b.say('whoosh', falls + 100);
    b.say('thud', falls + 620);
    b.voice('meow3', 1000);
    b.voice('trill2', 2700);
  }],
  win: [9000, (p) => {
    p.sky('linear-gradient(#1c2348, #4a3f78 60%, #c98a8f)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200 V160 L120 90 C150 60 172 34 184 30 H216 C228 34 250 60 280 90 L400 160 V200 Z" fill="#3a3a68"/><path d="M160 54 C172 40 180 32 184 30 H216 C220 32 228 40 240 54 L228 50 L216 62 L204 50 L190 62 L178 50 Z" fill="#f0e8f4"/></svg>', mid, w, h * 0.56, p.floor - h * 0.12);
    p.prop('', mid, w, h * 0.17).style.background = 'linear-gradient(#6b4a4f, #4a3038)';
    const count = w > h * 1.2 ? 7 : 5;
    const each = Math.min(w / count, h * 0.34);
    const high = each * 1.04;
    const foot = p.floor - h * 0.06;
    const pole = p.prop('', mid, each * count + 10, 5, p.floor - h * 0.83);
    pole.style.cssText += ';background:#2b1c22;border-radius:3px';
    const first = 1500;
    const beat = 4200 / count;
    range(count, (index) => {
      const x = mid + (index - (count - 1) / 2) * each;
      const at = first + index * beat;
      const cat = p.cat([5, 0, 1, 3, 6, 4, 2][index]!, x, high, foot, `<path d="M15 31 C20 36 30 36 35 31" fill="none" stroke="#d9304a" stroke-width="3.2" stroke-linecap="round"/><circle cx="25" cy="36.5" r="3.2" fill="#ffd45c" stroke="#8a5410" stroke-width="1"/>`);
      // One bow each, and at the end all of them together.
      const bow = (from: number): Key[] => [[from, { sy: 1, y: 0 }, SOFT], [from + 230, { sy: 0.76 }], [from + 430, {}, SOFT], [from + 660, { sy: 1 }]];
      track(cat, [[200 + index * 60, { y: high * 1.3 }, OUT], [700 + index * 60, { y: 0 }], ...bow(at), ...bow(6900)]);
      const lamp = { wide: each * 0.5, tall: each * 0.74 };
      const lantern = p.prop(svg('0 0 60 88', '<path d="M30 -30 V4" stroke="#2b1c22" stroke-width="2"/><path d="M30 8 C58 8 58 28 57 44 C58 62 56 80 30 80 C4 80 2 62 3 44 C2 28 2 8 30 8 Z" fill="#fff6dc" stroke="#7a5a4a" stroke-width="2"/><path d="M6 24 H54 M4 34 H56 M3 44 H57 M4 54 H56 M6 64 H54" stroke="#d9c4a0" stroke-width="1.6"/><path d="M17 3 H43 V11 H17 Z M17 77 H43 V85 H17 Z" fill="#2b1c22"/><g fill="#d9304a"><path d="M30 42 C22 42 18 51 20 56 C22 61 27 59 30 59 C33 59 38 61 40 56 C42 51 38 42 30 42 Z"/><ellipse cx="17" cy="42" rx="4" ry="5.5"/><ellipse cx="25" cy="33" rx="4" ry="5.5"/><ellipse cx="35" cy="33" rx="4" ry="5.5"/><ellipse cx="43" cy="42" rx="4" ry="5.5"/></g>'), x, lamp.wide, lamp.tall, p.floor - h * 0.83 + lamp.tall + h * 0.04);
      lantern.style.transformOrigin = '50% -20%';
      const from = foot - high * 0.5 - (p.floor - h * 0.83 + lamp.tall + h * 0.04);
      track(lantern, [[at + 330, { y: from, s: 0.1, o: 0 }], [at + 350, { o: 1 }, OUT], [at + 1050, { y: 0, s: 1 }], [at + 1150, { r: 7 }, SOFT], ...range(8, (swing): Key => [at + 1450 + swing * 300, { r: (swing % 2 ? 1 : -1) * (6 - swing * 0.6) }, SOFT])]);
      const glow = p.prop('', x, lamp.tall * 2.2, lamp.tall * 2.2, p.floor - h * 0.83 + lamp.tall * 1.6 + h * 0.04);
      glow.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #ffd98a80, transparent 62%)';
      lantern.before(glow);
      track(glow, [[at + 950, { s: 0.3, o: 0 }, OUT], [at + 1250, { s: 1, o: 1 }]]);
      const word = p.prop(svg('0 0 80 30', '<text x="40" y="22" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="24" fill="#ffffff" stroke="#4a3f78" stroke-width="4" paint-order="stroke">nyan</text>'), x, each * 0.7, each * 0.26, foot - high * 1.01);
      track(word, [[at + 250, { s: 0, o: 0 }], [at + 260, { o: 1 }, OUT], [at + 450, { s: 1 }], [at + 800, {}, SOFT], [at + 1100, { y: -each * 0.2, o: 0 }]]);
      p.voice((['meow', 'meow1', 'kitten1', 'meow3', 'meow2', 'kitten2', 'meow4'] as const)[index]!, at + 250, 1.1);
      p.say('candle', at + 950);
    });
    p.voice('purr', 7300);
  }],
  show: { shapes: ['paw', 'petal', 'spark'], colors: ['#d9304a', '#fff6dc', '#ffd45c', '#ff9fb4'] },
};
export default day;
