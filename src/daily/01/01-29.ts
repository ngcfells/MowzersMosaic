/** Tuxedo Cat Appreciation Day: the tiles put on bow ties and file out as to a ball; under a butler's cover is a smaller butler. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const TIE = (color: string, dark: string): string => svg('0 0 60 36', `<path d="M30 18 C20 2 4 0 3 6 V30 C4 36 20 34 30 18 Z M30 18 C40 2 56 0 57 6 V30 C56 36 40 34 30 18 Z" fill="${color}" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"/><rect x="24" y="11" width="12" height="14" rx="4" fill="${color}" stroke="${dark}" stroke-width="2.4"/>`);
/** On the cat's own 50 x 64: the tie, and a cloth over the arm. */
const DRESS = '<path d="M25 34 C20 29 14 29 14 32 V38 C14 41 20 40 25 36 C30 40 36 41 36 38 V32 C36 29 30 29 25 34 Z" fill="#c8372d" stroke="#5c1414" stroke-width="1.3" stroke-linejoin="round"/>';
const COVER = svg('0 0 100 70', '<circle cx="50" cy="7" r="6" fill="#e8eef2" stroke="#5d6b72" stroke-width="2.4"/><path d="M4 68 C4 30 22 13 50 13 C78 13 96 30 96 68 Z" fill="#c4d0d8" stroke="#5d6b72" stroke-width="2.6"/><path d="M16 58 C18 38 28 26 40 22" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>');
const TRAY = svg('0 0 120 14', '<ellipse cx="60" cy="6" rx="59" ry="6" fill="#e8eef2" stroke="#5d6b72" stroke-width="2"/><path d="M12 9 C30 15 90 15 108 9" fill="none" stroke="#8fa0a8" stroke-width="2"/>');

const day: DayScene = {
  reload: [5400, (b) => {
    const colors = [['#c8372d', '#5c1414'], ['#f4f0e6', '#6b6252'], ['#2f7fae', '#123c56'], ['#d9a52c', '#6e4c08']] as const;
    const march = 2600;
    const walk = b.view.width * 0.5 + b.box.width * 0.75;
    for (const tile of b.tiles) {
      const [color, dark] = colors[(tile.row * 3 + tile.col) % 4]!;
      const tie = document.createElement('div');
      tie.innerHTML = TIE(color, dark);
      tie.style.cssText = 'position:absolute;z-index:5;left:8%;right:8%;top:28%;height:50%';
      tie.firstElementChild!.setAttribute('style', 'width:100%;height:100%;display:block;overflow:visible');
      tile.el.append(tie);
      const at = 300 + b.random() * 1100;
      const from = tile.y + b.size;
      const drift = b.size * (0.8 + b.random());
      track(tie, [[at, { x: drift, y: -from, r: 40 }, SOFT], [at + 380, { x: -drift, y: -from * 0.55, r: -40 }, SOFT], [at + 720, { x: drift * 0.5, y: -from * 0.2, r: 26 }, SOFT], [at + 980, { x: 0, y: 0, r: 0 }], [at + 1060, { s: 1.3 }], [at + 1160, { s: 1 }]]);
      // Row by row, one to the left and one to the right, in step.
      const way = tile.row % 2 ? 1 : -1;
      const place = way > 0 ? b.cols - 1 - tile.col : tile.col;
      const go = march + tile.row * 45 + place * 50;
      const steps = 12;
      track(tile.el, [[go - 160, {}, OUT], [go - 80, { y: -b.size * 0.12 }], ...range(steps, (step): Key => [go + step * 125, { x: (way * walk * step) / (steps - 1), y: step % 2 ? -b.size * 0.16 : 0, r: step % 2 ? way * 7 : -way * 7 }])]);
    }
    b.say('swish', 400, 900);
    b.say('tok', ...range(10, (index) => march + index * 250));
    b.say('fiddle', march, march + 900);
  }],
  win: [8500, (p) => {
    p.sky('linear-gradient(#4a2433, #7a3f4a)');
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(8, (index) => `<path d="M${index * 50 + 5} 6 h40 v88 h-40 Z" fill="none" stroke="#c99a5c55" stroke-width="2"/>`).join('')}</svg>`, p.width / 2, p.width, p.room * 0.8, p.floor - p.room * 0.16);
    p.prop('<svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 H400 V40 H0 Z" fill="#fdf8ee"/><path d="M0 4 H400" stroke="#c9b48c" stroke-width="3"/></svg>', p.width / 2, p.width, p.room * 0.14);
    const table = p.floor - p.room * 0.1;
    const levels = 4;
    const part = 0.56;
    // Each is as much smaller as makes it, with a tray of its own, fit under the cover before it.
    const whole = 1.75 * (1 + part * 0);
    const first = Math.min(p.room * 0.76, (p.width * 0.94) / whole);
    const highs = range(levels + 1, (index) => first * part ** index);
    const left = p.width / 2 - (first * whole) / 2;
    const opens = (index: number) => 1500 + index * 1250;
    let start = left;
    let foot = table;
    const parts: { index: number; high: number; x: number; trayX: number; wide: number; foot: number }[] = [];
    for (let index = 0; index < levels; index += 1) {
      const high = highs[index]!;
      const wide = high * 0.98;
      const x = start + high * 0.4;
      const trayX = start + high * 0.8 + wide / 2;
      parts.push({ index, high, x, trayX, wide, foot });
      start = trayX - wide / 2 + wide * 0.02;
      foot -= wide * 0.09;
    }
    for (const { index, high, x, trayX, wide, foot: at } of parts) {
      const shown = index === 0 ? 0 : opens(index - 1) - 30;
      const cat = p.cat(3, x, high, at, DRESS, 'calm');
      const nod: Key[] = [[opens(index) - 420, { r: 0 }, SOFT], [opens(index) - 200, { r: 7 }, SOFT], [opens(index) + 60, { r: -4 }, SOFT], [opens(index) + 400, { r: 0 }]];
      const bow: Key[] = [[6750, {}, SOFT], [7000, { r: 9, sy: 0.96 }, SOFT], [7400, { r: 0, sy: 1 }]];
      track(cat, index === 0 ? [[100, { x: -p.width * 0.6 }, OUT], [700, { x: 0 }], ...nod, ...bow] : [[shown, { o: 0 }], [shown + 20, { o: 1 }], ...nod, ...bow]);
      const tray = p.prop(TRAY, trayX, wide * 1.04, wide * 0.12, at);
      const cover = p.prop(COVER, trayX, wide * 0.9, wide * 0.64, at - wide * 0.05);
      const lift: Key[] = [[opens(index), {}, OUT], [opens(index) + 380, { y: -high * 0.7, r: 14 }], [opens(index) + 650, {}, IN], [opens(index) + 1100, { x: p.width * 0.3, y: -p.room * 1.3, r: 60 }], [opens(index) + 1110, { o: 0 }]];
      if (index === 0) {
        track(tray, [[300, { x: p.width * 0.8 }, OUT], [900, { x: 0 }]]);
        track(cover, [[300, { x: p.width * 0.8 }, OUT], [900, { x: 0 }], ...lift]);
      } else {
        track(tray, [[shown, { o: 0 }], [shown + 20, { o: 1 }]]);
        track(cover, [[shown, { o: 0 }], [shown + 20, { o: 1 }], ...lift]);
      }
      p.say('clank', opens(index));
      p.voice((['meow1', 'meow2', 'kitten1', 'kitten2'] as const)[index]!, opens(index) + 250, 1 + index * 0.12, 0.45);
    }
    // And under the last, what was ordered.
    const last = parts.at(-1)!;
    const size = last.wide * 0.8;
    const fish = p.prop(svg('0 0 60 40', '<path d="M4 8 C10 16 10 24 4 34 C14 32 18 26 20 22 C30 38 52 34 58 20 C52 6 30 4 20 18 C18 14 14 10 4 8 Z" fill="#ffb347" stroke="#8a4e10" stroke-width="2.6" stroke-linejoin="round"/><circle cx="47" cy="17" r="2.6" fill="#17120f"/>'), last.trayX, size, size * 0.66, last.foot - last.wide * 0.05);
    const seen = opens(levels - 1);
    const grow = Math.min(p.width * 0.44, p.room * 0.55) / size;
    track(fish, [[seen - 30, { o: 0 }], [seen, { o: 1 }], [seen + 500, {}, OUT], [seen + 1100, { s: grow, x: p.width * 0.72 - last.trayX, y: -p.room * 0.42 }, SOFT], [seen + 1600, { r: -8 }, SOFT], [seen + 2100, { r: 8 }, SOFT], [seen + 2600, { r: 0 }]]);
    p.say('jingle', seen + 500);
  }],
  show: { shapes: ['star', 'fish', 'spark'], colors: ['#c8372d', '#e8eef2', '#d9a52c', '#ffffff'], sounds: ['fiddle'] },
};
export default day;
