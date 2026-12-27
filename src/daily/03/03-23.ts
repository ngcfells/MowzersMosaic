/** Cuddly Kitten Day: kittens heap up in the middle and the tiles are drawn in under them to be sat upon; a cold kitten finds a warm back, and the pile grows until it purrs loud enough to shake the page. */
import { IN, OUT, SOFT, curledCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const size = Math.min(width * 0.3, height * 0.23);
    const heap = { wide: Math.min(width * 0.86, b.view.width * 0.8), tall: size * 0.7 };
    const base = bottom - height * 0.16;
    // Three rows of kittens, and one on top.
    const seats = [[-1.35, 0], [-0.45, 0], [0.45, 0], [1.35, 0], [-0.9, 1], [0, 1], [0.9, 1], [-0.45, 2], [0.45, 2], [0, 3]] as const;
    const lands = (index: number) => 1050 + index * 290;
    const presses = seats.map((_, index) => lands(index));
    const sink = 4550;
    for (const [index, tile] of b.tiles.entries()) {
      const at = 350 + (Math.hypot(tile.dx, tile.y - base) / height) * 1500 + b.random() * 250;
      const angle = index * 2.4;
      const part = Math.sqrt(((index * 7) % b.tiles.length) / b.tiles.length);
      const place = { x: b.mid.x + Math.cos(angle) * part * heap.wide * 0.5, y: base + Math.sin(angle) * part * heap.tall * 0.42 };
      const keys: Key[] = [[at, { x: 0, y: 0, r: 0 }, SOFT], [at + 520, { x: place.x - tile.x, y: place.y - tile.y, r: (b.random() - 0.5) * 70, s: 0.9 }]];
      for (const [one, press] of presses.entries()) if (press > at + 540) keys.push([press, {}, OUT], [press + 80, { y: place.y - tile.y + size * 0.045 }, SOFT], [press + 180, { y: place.y - tile.y + one * 1.5 }]);
      keys.push([sink, {}, IN], [sink + 500 + b.random() * 150, { x: b.mid.x + (place.x - b.mid.x) * 0.3 - tile.x, y: base - tile.y, s: 0 }]);
      track(tile.el, keys);
    }
    for (const [index, [x, row]] of seats.entries()) {
      const wide = size * 1.02;
      const seat = { x: b.mid.x + x * size * 0.86, y: base - size * 0.24 - row * size * 0.42 };
      const kitten = b.prop(curledCat([0, 5, 1, 4, 3, 0, 6, 2, 5, 1][index]!), seat.x, seat.y, wide, wide / 2);
      const side = index % 2 ? 1 : -1;
      const at = lands(index);
      kitten.style.zIndex = '4';
      const more = presses.filter((press) => press > at + 260);
      track(kitten, [[at - 480, { x: side * (b.view.width / 2 + size), y: -size * 0.3, r: side * 360 }, OUT], [at - 220, { x: side * size * 0.8, y: -size * 1.5, r: side * 90 }, IN], [at, { x: 0, y: 0, r: 0 }, OUT], [at + 80, { sy: 0.7 }, SOFT], [at + 200, { sy: 1 }], ...more.flatMap((press): Key[] => [[press, {}, OUT], [press + 80, { sy: 0.9 }, SOFT], [press + 180, { sy: 1 }]]), [sink, {}, SOFT], [sink + 300, { y: size * 0.35 }, IN], [5500, { y: size * 0.35 + b.view.height * 0.7 }]]);
      b.say('snow', at);
    }
    b.voice('kitten1', 1100);
    b.voice('kitten2', 2000);
    b.voice('kitten1', 2900, 1.15);
    b.voice('purr', 3700);
  }],
  win: [9900, (p) => {
    const page = p.sky('linear-gradient(#3c4a6b, #56648a)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const add = (html: string, x: number, wide: number, tall: number, foot = p.floor) => {
      const one = p.prop(html, x, wide, tall, foot);
      page.append(one);
      return one;
    };
    // A cold night outside, a rug inside.
    const pane = Math.min(h * 0.42, w * 0.5);
    add('<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M4 4 H96 V92 H4 Z" fill="#1c2848" stroke="#f3ead4" stroke-width="6"/><path d="M50 4 V92 M4 48 H96" stroke="#f3ead4" stroke-width="4"/><path d="M8 88 C20 80 34 84 47 86 V89 H8 Z M53 88 C66 78 80 84 92 80 V89 H53 Z M8 45 C18 39 30 42 47 42 V45 Z" fill="#ffffff"/><path d="M-2 96 H102" stroke="#f3ead4" stroke-width="7" stroke-linecap="round"/></svg>', w * 0.5, pane, pane, p.floor - h * 0.5);
    for (const index of range(12, (one) => one)) {
      const flake = add('', mid - pane * 0.42 + ((index * 0.618) % 1) * pane * 0.84, 5, 5, p.floor - h * 0.5 - pane * 0.9);
      flake.style.cssText += ';border-radius:50%;background:#ffffff';
      const at = (index * 530) % 3000;
      track(flake, range(5, (one): Key[] => [[at + one * 1800, { y: 0, o: 1 }], [at + one * 1800 + 1700, { y: pane * 0.74, x: index % 2 ? 8 : -8 }], [at + one * 1800 + 1750, { o: 0 }], [at + one * 1800 + 1790, { y: 0, x: 0 }]]).flat());
    }
    add('', mid, w, h * 0.24).style.background = 'linear-gradient(#8a5c44, #6b4432)';
    const big = Math.min(w * 0.62, h * 0.78);
    add('<svg viewBox="0 0 200 40" aria-hidden="true"><ellipse cx="100" cy="20" rx="98" ry="18" fill="#c23a4a" stroke="#6b1424" stroke-width="2.4"/><ellipse cx="100" cy="20" rx="80" ry="13" fill="none" stroke="#ffd98a" stroke-width="2.4" stroke-dasharray="7 5"/></svg>', mid, big * 1.42, big * 0.28, p.floor - h * 0.005);
    const foot = p.floor - h * 0.08;
    // The grown-up breathes slowly, and all that is on it goes up and down with it.
    const loud = 6700;
    const breath = (from: number, lift: number): Key[] => range(Math.floor((loud - from) / 700), (one): Key => [from + one * 700, { y: one % 2 ? -lift : 0 }, SOFT]);
    const mother = add(curledCat(0), mid, big, big / 2, foot);
    track(mother, range(10, (one): Key => [300 + one * 700, { sy: one % 2 ? 1.03 : 1 }, SOFT]));
    const size = big * 0.42;
    const top = foot - big * 0.43;
    const seats = [[-0.04, 0, 1], [-0.62, 0.1, 5], [0.62, 0.16, 3], [-0.34, -0.42, 4], [0.36, -0.4, 2], [0.02, -0.78, 6]] as const;
    const comes = [3000, 3750, 4300, 4850, 5350, 5850];
    for (const [index, [x, y, paint]] of seats.entries()) {
      const place = { x: mid + x * size * 0.95, y: top + y * size * 0.62 };
      const one = add(curledCat(paint), place.x, size, size / 2, place.y);
      const at = comes[index]!;
      const side = index % 2 ? -1 : 1;
      // The first one walks in awake (below), and only then lies down.
      if (index === 0) track(one, [[at, { o: 0, s: 0.8 }], [at + 160, { o: 1, s: 1.05 }, SOFT], ...breath(at + 400, big * 0.014)]);
      else track(one, [[at - 520, { x: side * (w * 0.5 + size), y: h * 0.1, r: 0 }, OUT], [at - 260, { x: side * size * 0.9, y: -size * 0.6, r: side * 24 }, IN], [at, { x: 0, y: 0, r: 0 }, OUT], [at + 80, { sy: 0.74 }, SOFT], [at + 200, { sy: 1 }], ...breath(at + 300, big * 0.014)]);
      p.say('snow', at);
    }
    // Snow on its ears, and it shivers.
    const cold = size * 1.05;
    const small = add(catSitSvg(1, 'scared').replace(/<\/svg>$/, '<path d="M10 7 Q17 1 25 5 Q34 1 40 7 Q32 11 25 9 Q16 11 10 7 Z" fill="#ffffff"/></svg>'), 0, cold * 0.78, cold, p.floor - h * 0.02);
    const near = mid - big * 0.62;
    track(small, [[400, { x: -cold }], ...range(6, (step): Key => [600 + step * 170, { x: -cold + ((near + cold) * (step + 1)) / 6, y: step % 2 ? 0 : -h * 0.012 }]), ...range(8, (one): Key => [1560 + one * 60, { x: near + (one % 2 ? 3 : -3) }]), [2150, { x: near, sy: 1 }, OUT], [2300, { sy: 0.85 }, OUT], [2650, { x: mid - big * 0.2, y: top - p.floor - h * 0.12, sy: 1.05 }, IN], [2850, { x: mid - 0.04 * size, y: top - p.floor + h * 0.03, sy: 1 }], [3000, { sy: 0.7, o: 1 }], [3100, { o: 0 }]]);
    // And now all of them at once.
    track(page, [[loud, { x: 0, y: 0, r: 0 }], ...range(44, (one): Key => { const strong = Math.min(1, one / 14) * (one > 36 ? (44 - one) / 8 : 1); return [loud + 60 + one * 58, { x: (one % 2 ? 1 : -1) * 5 * strong, y: (one % 4 < 2 ? 1 : -1) * 3 * strong, r: (one % 2 ? 0.35 : -0.35) * strong }]; }), [9500, { x: 0, y: 0, r: 0 }]]);
    for (const index of range(5, (one) => one)) {
      const heart = add(svg('0 0 30 28', '<path d="M15 26 C2 16 0 8 6 3 C10 0 14 3 15 7 C16 3 20 0 24 3 C30 8 28 16 15 26 Z" fill="#ff8aa8" stroke="#a82c50" stroke-width="2"/>'), mid + (index - 2) * big * 0.17, h * 0.045, h * 0.042, top - size * 0.7);
      const at = loud + 200 + index * 380;
      track(heart, [[at, { s: 0, o: 1 }, OUT], [at + 250, { s: 1 }], [at + 1400, { y: -h * 0.2, x: index % 2 ? 14 : -14, o: 0 }]]);
    }
    p.say('gust', 300);
    p.voice('kitten1', 1600);
    p.voice('trill1', 2900);
    p.voice('purr', 5000, 1, 0.35);
    p.voice('purr', loud, 0.9, 0.7);
    p.voice('purr', loud + 900, 0.75, 0.8);
    p.say('hum', loud + 200);
    p.say('rumble', loud + 500);
  }],
  show: { shapes: ['heart', 'paw'], colors: ['#ff8aa8', '#ffd98a', '#e8964a', '#ffffff'] },
};
export default day;
