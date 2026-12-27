/** Plant a Flower Day: a dibber makes holes down each row, the tiles go in as seeds and are raked over; one flower comes up through a gray town, and the gray turns to color round it. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const SEED = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 7 C28 14 29 24 20 33 C11 24 12 14 20 7 Z" fill="#f3e2bd" stroke="#3a2412" stroke-width="2"/><path d="M20 9 V31 M16 14 C14.6 20 15 24 17 28 M24 14 C25.4 20 25 24 23 28" fill="none" stroke="#3a2412" stroke-width="2"/></svg>';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height } = b.box;
    const bed = b.prop('', b.mid.x, b.mid.y, width, height, true);
    const soil = `repeating-linear-gradient(#5c3a20 0 3px, #7d5432 3px ${(b.size * 0.42).toFixed(1)}px, #6b4628 ${(b.size * 0.5).toFixed(1)}px)`;
    bed.style.cssText += `;border-radius:6px;background:${soil}`;
    track(bed, [[400, { o: 0 }], [800, { o: 1 }], [4900, {}, SOFT], [5400, { o: 0 }]]);
    const [from, run] = [700, 2200];
    const press = (row: number, col: number) => from + row * 45 + (col / b.cols) * run;
    const rake = { from: 3500, ms: 1050 };
    for (const tile of b.tiles) {
      const at = press(tile.row, tile.col);
      const hole = cover(tile, 'background:radial-gradient(circle, #2c1a0e 0 26%, #4a2e18 38%, #7a5230 44%)', SEED);
      track(hole, [[at + 50, { o: 0 }], [at + 110, { o: 1 }]]);
      const seed = hole.querySelector('svg')!;
      seed.style.transformOrigin = '50% 50%';
      track(seed, [[at + 110, { s: 1.9, y: -b.size * 0.7, r: b.random() * 200 - 100 }, IN], [at + 330, { s: 0.86, y: 0 }]]);
      const covered = rake.from + ((tile.y - top) / height) * rake.ms;
      track(tile.el, [[at, { y: 0 }], [covered, {}], [covered + 110, { o: 0 }]]);
    }
    for (const row of range(b.rows, (one) => one)) {
      const y = top + (row + 0.5) * (height / b.rows);
      const tool = b.prop(svg('0 0 20 60', '<path d="M4 4 H16 V12 H4 Z" fill="#d9483a" stroke="#4a1410" stroke-width="2" stroke-linejoin="round"/><path d="M7 12 H13 L12 44 L10 58 L8 44 Z" fill="#c4ccd4" stroke="#3a4450" stroke-width="2" stroke-linejoin="round"/>'), left, y - b.size * 0.75, b.size * 0.55, b.size * 1.65);
      const keys: Key[] = [[from + row * 45 - 350, { x: -b.size, y: -b.size, o: 0 }], [from + row * 45 - 150, { o: 1 }]];
      for (const col of range(b.cols, (one) => one)) {
        const at = press(row, col);
        const x = ((col + 0.5) * width) / b.cols;
        const beat = run / b.cols;
        keys.push([at, { x, y: -b.size * 0.5 }, IN], [at + beat * 0.35, { y: b.size * 0.15 }], [at + beat * 0.7, { y: -b.size * 0.5 }]);
      }
      keys.push([from + row * 45 + run + 250, { x: width + b.size, y: -b.size, o: 0 }]);
      track(tool, keys);
    }
    const teeth = range(21, (index) => `M${4 + index * 9.6} 12 V30`).join(' ');
    const wide = width * 1.02;
    const tool = b.prop(`<svg viewBox="0 0 200 32" preserveAspectRatio="none" aria-hidden="true"><path d="${teeth}" stroke="#3a4450" stroke-width="3.4" stroke-linecap="round"/><path d="M0 3 H200 V13 H0 Z" fill="#5caa50" stroke="#1f4a1c" stroke-width="2"/></svg>`, b.mid.x, top, wide, Math.max(20, b.size * 0.9));
    const shaft = b.prop('', b.mid.x, top - height * 0.5, 9, height);
    shaft.style.cssText += ';border-radius:5px;background:#d9a866;box-shadow:0 0 0 2px #6b4a1c';
    for (const part of [tool, shaft]) track(part, [[rake.from - 400, { y: -height * 0.4, o: 0 }], [rake.from - 150, { y: -b.size, o: 1 }, SOFT], ...range(7, (step): Key => [rake.from + ((step + 1) / 8) * rake.ms, { y: ((step + 1) / 8) * height, x: step % 2 ? 6 : -6 }]), [rake.from + rake.ms, { y: height, x: 0 }], [rake.from + rake.ms + 300, { y: height * 1.3, o: 0 }]]);
    b.say('tok', ...range(8, (index) => from + index * 280));
    b.say('swish', rake.from, rake.from + 350, rake.from + 700);
    b.voice('trill1', 4700);
  }],
  win: [9800, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w * 0.5;
    const foot = p.floor - h * 0.1;
    const phone = w < h * 1.2;
    const spread = Math.hypot(w, h * 1.5);
    const blooms = 3500;
    // The same street twice: gray, and over it in color, seen through a circle that grows from the flower.
    const street = (color: boolean) => {
      const world = p.sky('linear-gradient(#7cc6f2, #dff3fb)');
      const add = (html: string, x: number, wide: number, tall: number, at: number) => {
        const one = p.prop(html, x, wide, tall, at);
        world.append(one);
        return one;
      };
      if (!color) world.style.filter = 'grayscale(1) brightness(0.82) contrast(0.8)';
      add(svg('0 0 60 60', '<g stroke="#f0a020" stroke-width="4" stroke-linecap="round"><path d="M30 2 V9 M30 51 V58 M2 30 H9 M51 30 H58 M10 10 L15 15 M45 45 L50 50 M50 10 L45 15 M10 50 L15 45"/></g><circle cx="30" cy="30" r="16" fill="#ffd84a" stroke="#f0a020" stroke-width="3"/>'), w * 0.86, h * 0.16, h * 0.16, p.floor - h * 0.74);
      const count = Math.max(4, Math.round(w / (h * 0.26)));
      const wide = (w * 1.04) / count;
      const walls = ['#e8705c', '#f3c24a', '#5cb0d9', '#e89ac0', '#7cc06a', '#f09a4a', '#a08ae0'];
      for (const index of range(count, (one) => one)) {
        const tall = h * (0.38 + ((index * 3) % 5) * 0.05);
        const pot = `<path d="M14 88 H46 V94 H14 Z" fill="#8a4a2c"/><path d="M16 88 q4 -10 8 -2 q4 -10 8 -1 q5 -9 9 3 Z" fill="${index % 2 ? '#e0485c' : '#ffffff'}"/>`;
        add(`<svg viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><path d="M2 160 V34 H98 V160 Z" fill="${walls[index % walls.length]}" stroke="#3a3440" stroke-width="2"/><path d="M-3 36 L16 10 H84 L103 36 Z" fill="${index % 2 ? '#a04a3a' : '#5c4a6b'}" stroke="#3a3440" stroke-width="2" stroke-linejoin="round"/><g fill="#eaf8ff" stroke="#fffaf0" stroke-width="3"><path d="M16 54 H44 V86 H16 Z M58 54 H86 V86 H58 Z"/></g>${pot}<g transform="translate(42 0)">${pot}</g><path d="M38 160 V112 C38 100 64 100 64 112 V160 Z" fill="${index % 2 ? '#2f7a5c' : '#c23c4a'}" stroke="#3a3440" stroke-width="2"/></svg>`, (index + 0.5) * wide - w * 0.02, wide, tall, foot + 2);
      }
      add('', mid, w, h * 0.115, p.floor).style.background = 'linear-gradient(#c9b79a, #a8946f)';
      const size = Math.min(h * 0.19, w * 0.2);
      for (const [index, x] of (phone ? [0.13, 0.87] : [0.1, 0.27, 0.75, 0.91]).entries()) add(catSitSvg([0, 5, 3, 1][index]!, color ? 'happy' : 'calm'), w * x, size * 0.78, size, p.floor - h * 0.05);
      // Somebody hurries by, and stops.
      const walker = add(sideSvg(color ? 5 : 1), 0, size * 1.5, size * 0.9, p.floor - h * 0.01);
      const stop = mid - Math.min(w * 0.24, h * 0.26);
      track(walker, [[2100, { x: -size }], ...range(6, (step): Key => [2300 + step * 220, { x: -size + ((stop + size) * (step + 1)) / 6, y: step % 2 ? 0 : -h * 0.014 }]), [3600, { r: 0 }, OUT], [3800, { r: -7 }], [6900, {}, SOFT], ...range(6, (beat): Key => [7100 + beat * 230, { y: beat % 2 ? 0 : -h * 0.05 }, SOFT])]);
      return world;
    };
    street(false);
    const bright = street(true);
    const heart = { x: mid, y: p.floor - h * 0.36 };
    const circle = (radius: number) => `circle(${radius.toFixed(0)}px at ${heart.x.toFixed(0)}px ${heart.y.toFixed(0)}px)`;
    // A breath, a bigger one, and then all of it.
    bright.animate([{ clipPath: circle(0) }, { clipPath: circle(h * 0.2), offset: 0.22, easing: SOFT }, { clipPath: circle(h * 0.18), offset: 0.32, easing: SOFT }, { clipPath: circle(h * 0.42), offset: 0.52, easing: SOFT }, { clipPath: circle(h * 0.4), offset: 0.6, easing: IN }, { clipPath: circle(spread) }], { delay: blooms, duration: 3500, easing: OUT, fill: 'both' });
    // Where the stones have a crack.
    p.prop(svg('0 0 80 16', '<path d="M4 8 L20 5 L32 10 L44 6 L58 11 L76 7" fill="none" stroke="#3a3430" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'), mid, h * 0.2, h * 0.04, p.floor - h * 0.025);
    const tall = h * 0.34;
    const flower = p.prop('', mid, tall * 0.7, tall, p.floor - h * 0.04);
    flower.innerHTML = '<svg viewBox="0 0 70 100" aria-hidden="true"><g class="stem"><path d="M35 100 C32 74 39 54 35 30" fill="none" stroke="#2f7a34" stroke-width="5" stroke-linecap="round"/></g><path class="leaf one" d="M35 78 C20 76 12 66 10 56 C24 56 33 64 35 78 Z" fill="#5cb84a" stroke="#2f7a34" stroke-width="2"/><path class="leaf two" d="M36 68 C48 66 58 58 60 46 C46 46 37 54 36 68 Z" fill="#5cb84a" stroke="#2f7a34" stroke-width="2"/><g class="bud"><g fill="#ff5c7a" stroke="#a81c44" stroke-width="2">' + range(8, (index) => `<ellipse cx="35" cy="11" rx="7.5" ry="13" transform="rotate(${index * 45} 35 26)"/>`).join('') + '</g><circle cx="35" cy="26" r="9" fill="#ffd84a" stroke="#c98a14" stroke-width="2"/></g></svg>';
    const part = (name: string) => flower.querySelector<SVGElement>(name)!;
    const stem = part('.stem');
    stem.style.transformOrigin = '35px 100px';
    track(stem, [[700, { sy: 0 }, OUT], [1100, { sy: 0.16 }], [1500, {}, OUT], [2000, { sy: 0.5 }], [2300, {}, OUT], [2900, { sy: 1 }]]);
    for (const [name, at] of [['.one', 1900], ['.two', 2300]] as const) {
      part(name).style.transformOrigin = '35px 74px';
      track(part(name), [[at, { s: 0, r: 40 }, OUT], [at + 600, { s: 1, r: 0 }]]);
    }
    part('.bud').style.transformOrigin = '35px 26px';
    track(part('.bud'), [[2700, { s: 0, r: -60 }, OUT], [3000, { s: 0.34 }], [blooms - 100, {}, OUT], [blooms + 350, { s: 1.16, r: 0 }], [blooms + 550, { s: 1 }]]);
    track(flower, [[blooms + 600, { r: 0 }, SOFT], ...range(7, (beat): Key => [blooms + 1300 + beat * 650, { r: beat % 2 ? -4 : 4 }, SOFT])]);
    p.say('crackle', 750);
    p.say('pluck', 1500, 2300);
    p.say('pop', blooms);
    p.say('jingle', blooms + 150, blooms + 2400);
    p.voice('trill2', 3800);
    p.say('cheep', 6600, 7300);
    p.voice('meow1', 7600);
  }],
  show: { shapes: ['flower', 'petal', 'leaf'], colors: ['#ff5c7a', '#ffd84a', '#7cc06a', '#5cb0d9'] },
};
export default day;
