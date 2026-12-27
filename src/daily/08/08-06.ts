/** Wiggle Your Toes Day: toes come up through the holes of the board like piano keys, and push the tiles out; a row of feet at the end of a long bed plays a tune, and one foot is out of time. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [starts, wiggles, leaves] = [400, 3500, 4500];
    // Ten toes: five and five. Each has its own piece of the board to see to.
    const [cols, rows] = [5, 2];
    const [wide, tall] = [width / cols, height / rows];
    const when = (col: number, row: number) => starts + (row ? 9 - col : col) * 280 + (row ? 100 : 0);
    // Two feet, one over the other: a pad each, and five round toes.
    const round = Math.min(wide * 1.120, tall * 0.420);
    for (const row of range(rows, (index) => index)) {
      const { fur, line } = catCoat(row ? 1 : 0);
      const foot = top + (row + 1) * tall;
      const rise = (html: string, x: number, y: number, w: number, h: number, at: number, wiggle: number) => {
        // A hole has an edge: what is below it is not seen.
        const box = b.prop(`<div class="toe" style="position:absolute;inset:0">${html}</div>`, x, y - h / 2, w, h, true);
        box.style.overflow = 'hidden';
        box.style.zIndex = '1';
        const toe = box.querySelector<HTMLElement>('.toe')!;
        toe.style.transformOrigin = '50% 100%';
        const goes = leaves + ((x - left) / width) * 300;
        track(toe, [[at, { y: h * 1.020 }, OUT], [at + 170, { y: -h * 0.020 }, SOFT], [at + 300, { y: 0 }], ...range(wiggle ? 8 : 0, (one): Key => [Math.max(at + 310, wiggles + (row ? 60 : 0) + one * 115), { y: (one + wiggle) % 2 ? h * 0.180 : 0 }, SOFT]), [Math.max(at + 320, goes), { y: 0 }, IN], [Math.max(at + 321, goes + 320), { y: h * 1.050 }]]);
      };
      const shape = (body: string, pad: string) => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%">${body}${pad}</svg>`;
      const edge = `stroke="${line}" stroke-width="3" vector-effect="non-scaling-stroke"`;
      const pink = 'fill="#ff9cb0" stroke="#a84c64" stroke-width="2.400" vector-effect="non-scaling-stroke"';
      const high = tall - round * 1.120;
      rise(shape(`<path d="M3 104 V46 C3 -8 97 -8 97 46 V104 Z" fill="${fur}" ${edge}/>`, `<path d="M50 20 C68 20 74 40 84 58 C92 78 72 90 50 80 C28 90 8 78 16 58 C26 40 32 20 50 20 Z" ${pink}/>`), left + width / 2, foot, width * 0.760, high, when(row ? 4 : 0, row) - 60, 0);
      for (const col of range(cols, (index) => index)) {
        const at = when(col, row);
        const drop = [0.300, 0.080, 0, 0.080, 0.300][col]! * round * 0.400;
        rise(shape(`<ellipse cx="50" cy="51" rx="46" ry="47" fill="${fur}" ${edge}/>`, `<ellipse cx="50" cy="48" rx="26" ry="29" ${pink}/><ellipse cx="41" cy="36" rx="7" ry="8" fill="#ffd0da"/>`), left + (col + 0.500) * wide, foot - high + drop, wide * 0.960, round, at, col + 1);
        b.say('pluck', at);
      }
    }
    for (const tile of b.tiles) {
      const own = b.random();
      const [col, row] = [Math.min(cols - 1, Math.floor((tile.x - left) / wide)), Math.min(rows - 1, Math.floor((tile.y - top) / tall))];
      const at = when(col, row) + 40;
      const side = tile.x < left + (col + 0.500) * wide ? -1 : 1;
      track(tile.el, [[at, { x: 0, y: 0, r: 0 }, OUT], [at + 380, { x: side * b.size * (0.500 + own * 1.400), y: -height * (0.180 + own * 0.220), r: side * (40 + own * 90) }, IN], [at + 1150, { x: side * b.size * (1.500 + own * 3), y: b.view.height - tile.y + b.size * 2, r: side * (160 + own * 200) }]]);
    }
    b.voice('snicker', wiggles, 1.100, 0.500);
    b.say('tok', ...range(6, (one) => wiggles + one * 150));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c6cb0, #a4a0dc)');
    const L = '#2c2440';
    // One bed for all of them. It was cheaper by the yard.
    const feet = phone ? 5 : 10;
    const long = Math.min(w * 0.940, h * 1.900);
    const board = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M6 98 V22 C100 -4 300 -4 394 22 V98 Z" fill="#b87c4c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, mid, long, h * 0.420, p.floor - h * 0.260);
    board.style.zIndex = '1';
    const quilt = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 98 C-2 40 20 12 60 14 C120 4 280 4 340 14 C380 12 402 40 398 98 Z" fill="#f0607c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/>${range(13, (one) => range(3, (row) => ((one + row) % 2 ? '' : `<path d="M${14 + one * 29} ${24 + row * 25} h29 v25 h-29 Z" fill="${['#ffd84c', '#8cd4e8', '#fff4e0'][(one + row * 2) % 3]!}" opacity="0.900"/>`)).join('')).join('')}</svg>`, mid, long * 1.010, h * 0.340, p.floor - h * 0.160);
    quilt.style.zIndex = '2';
    const base = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2 H398 V44 H384 V59 H366 V44 H34 V59 H16 V44 H2 Z" fill="#c88c5c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, mid, long * 1.040, h * 0.170, p.floor);
    base.style.zIndex = '5';
    const pitch = (long * 0.940) / feet;
    const size = Math.min(pitch * 1.160, h * 0.280);
    const paints = [0, 1, 5, 2, 4, 3, 6, 0, 2, 1];
    const sole = (paint: number) => { const { fur, line } = catCoat(paint); const pad = paint === 2 || paint === 3 ? '#e88ca4' : '#ff9cb0'; const edge = `stroke="${line}" stroke-width="2.600"`; return `<svg viewBox="0 0 80 100" aria-hidden="true" overflow="visible"><path d="M16 108 C16 84 6 72 6 50 C6 24 22 8 40 8 C58 8 74 24 74 50 C74 72 64 84 64 108 Z" fill="${fur}" ${edge}/><path d="M40 48 C52 48 60 60 57 70 C54 78 47 74 40 74 C33 74 26 78 23 70 C20 60 28 48 40 48 Z" fill="${pad}" stroke="#8c3c54" stroke-width="2"/>${[[15, 42, -24], [31, 27, -8], [49, 27, 8], [65, 42, 24]].map(([x, y, r], one) => `<g transform="rotate(${r} ${x} ${y})"><g class="toe" data-one="${one}" style="transform-box:fill-box;transform-origin:50% 100%"><ellipse cx="${x}" cy="${y}" rx="8.600" ry="12" fill="${fur}" ${edge}/><ellipse cx="${x}" cy="${y! - 1}" rx="5" ry="7.400" fill="${pad}" stroke="#8c3c54" stroke-width="1.600"/></g></g>`).join('')}</svg>`; };
    // Two bars, and the same again; the wrong one is always half a beat behind.
    const beat = 300;
    const begins = 900;
    const wrong = phone ? 3 : 6;
    const song = [0, 2, 1, 3, 2, 4, 3, 5, 5, 3, 4, 2, 3, 1, 2, 0];
    const plays = range(feet, (): number[] => []);
    for (const [step, note] of song.entries()) { const at = begins + step * beat; const foot = Math.min(feet - 1, Math.round((note / 5) * (feet - 1))); plays[foot]!.push(at); }
    const [notices, learns, all] = [begins + song.length * beat + 100, 6900, 7500];
    for (const one of range(feet, (index) => index)) {
      const x = mid + (one - (feet - 1) / 2) * pitch;
      const foot = p.prop(sole(paints[one]!), x, size * 0.800, size, p.floor - h * 0.160 + size * 0.080);
      foot.style.zIndex = '4';
      const off = one === wrong;
      const mine = off ? range(8, (step) => begins + 430 + step * 610) : plays[one]!;
      const nods: Key[] = mine.flatMap((at): Key[] => [[at, { sy: 1, r: 0 }, OUT], [at + 90, { sy: 1.120, r: off ? 9 : 0 }, SOFT], [at + 240, { sy: 1, r: 0 }]]);
      const side = Math.sign(wrong - one);
      // The music stops. They all lean over a little, and look.
      const looks: Key[] = off
        ? [[notices + 500, { r: 0, sy: 1 }, SOFT], [notices + 700, { sy: 0.720 }], [learns - 200, { sy: 0.720 }, OUT], [learns, { sy: 1 }]]
        : [[notices + 100, { r: 0, sy: 1 }, SOFT], [notices + 380, { r: side * 17 }], [learns - 150, { r: side * 17 }, SOFT], [learns, { r: 0 }]];
      const last: Key[] = range(8, (step): Key[] => { const at = all + step * beat; return [[at, { sy: 1, r: 0 }, OUT], [at + 90, { sy: 1.120, r: step % 2 ? 7 : -7 }, SOFT], [at + 240, { sy: 1, r: 0 }]]; }).flat();
      const seen = 200 + one * 60;
      track(foot, [[seen, { y: size * 1.100 }, OUT], [seen + 300, { y: -size * 0.050 }, SOFT], [seen + 420, { y: 0 }], ...nods.filter(([at]) => at > seen + 420), ...looks.filter(([at]) => at > (nods.at(-1)?.[0] ?? 0)), ...last]);
      // Every beat is a wave through four toes; together, it is all four at once.
      foot.querySelectorAll('.toe').forEach((toe, index) => { for (const at of mine) toe.animate([{ transform: 'none' }, { transform: 'translateY(-7px) scale(1, 1.250)' }, { transform: 'none' }], { delay: at + index * 40, duration: 220 }); for (const step of range(8, (each) => each)) toe.animate([{ transform: 'none' }, { transform: 'translateY(-9px) scale(1, 1.300)' }, { transform: 'none' }], { delay: all + step * beat, duration: 240 }); if (off) for (const step of range(4, (each) => each)) toe.animate([{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], { delay: learns + 60 + step * 180 + index * 45, duration: 170 }); });
      const note = (at: number, good: boolean, turn: number) => { const sign = p.prop(svg('0 0 30 40', good ? `<path d="M12 32 V6 L25 10 V16 L12 12" fill="none" stroke="#fff8d0" stroke-width="3.400" stroke-linejoin="round"/><ellipse cx="8" cy="33" rx="6" ry="4.600" fill="#fff8d0" transform="rotate(-18 8 33)"/>` : '<path d="M12 32 L16 22 L10 16 L18 6" fill="none" stroke="#ff8ca0" stroke-width="3.400" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="8" cy="33" rx="6" ry="4.600" fill="#ff8ca0" transform="rotate(20 8 33)"/>'), x, h * 0.050, h * 0.067, p.floor - h * 0.400); sign.style.zIndex = '3'; track(sign, [[at, { o: 0, y: h * 0.040 }], [at + 60, { o: 1 }, OUT], [at + 900, { y: -h * 0.300, x: turn * h * 0.060, r: turn * 18 }], [at + 1100, { o: 0, y: -h * 0.340 }]]); };
      for (const [index, at] of mine.entries()) note(at, !off, index % 2 ? 1 : -1);
      for (const step of range(8, (each) => each)) if ((step + one) % (phone ? 3 : 4) === 0) note(all + step * beat, true, step % 2 ? 1 : -1);
    }
    // The moon has opened the curtain to hear better.
    p.prop(svg('0 0 60 60', '<circle cx="30" cy="30" r="27" fill="#fff4c4" stroke="#e4c878" stroke-width="2"/><path d="M19 27 q4 -4 8 0 M33 27 q4 -4 8 0 M23 38 q7 6 14 0" fill="none" stroke="#a8844c" stroke-width="2.600" stroke-linecap="round"/>'), mid - Math.min(w * 0.340, h * 0.620), h * 0.150, h * 0.150, p.floor - h * 0.720);
    p.say('pluck', ...song.map((_, step) => begins + step * beat));
    p.say('honk', begins + 430 + 610 * 2, begins + 430 + 610 * 5);
    p.voice('meow4', notices + 350, 1, 0.500);
    p.voice('trill2', learns + 100);
    p.say('pluck', ...range(8, (step) => all + step * beat));
    p.say('tok', ...range(8, (step) => all + step * beat));
  }],
  show: { shapes: ['paw', 'heart', 'dot'], colors: ['#ff9cb0', '#ffd84c', '#8cd4e8', '#f0607c'] },
};
export default day;
