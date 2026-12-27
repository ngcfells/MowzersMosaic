/** Cat Day in Taiwan: a string is pulled, and row after row the board unravels like a sweater; cats sit on a stair by size, and the music goes up and down them. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const KNIT = (wool: string, dark: string) =>
  `<svg viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true" style="width:100%;height:100%;display:block"><path d="M0 0 H40 V40 H0 Z" fill="${dark}"/><g fill="none" stroke="${wool}" stroke-width="7" stroke-linecap="round">${range(3, (row) => range(2, (col) => `<path d="M${col * 20 + 3} ${row * 13.4 + 2} L${col * 20 + 10} ${row * 13.4 + 11} L${col * 20 + 17} ${row * 13.4 + 2}"/>`).join('')).join('')}</g></svg>`;
const WOOLS = [['#e0506a', '#a02c48'], ['#f6e3c0', '#c9ac7a'], ['#3f9a8c', '#22685e']] as const;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom, right } = b.box;
    const [start, end] = [1500, 4500];
    // From the bottom up, one row to the left and the next to the right, as wool goes.
    const total = b.rows * b.cols;
    for (const tile of b.tiles) {
      const [wool, dark] = WOOLS[Math.floor(tile.row / Math.max(1, Math.ceil(b.rows / 6))) % 3]!;
      const knit = cover(tile, 'inset:-2%', KNIT(wool, dark));
      const shown = 450 + ((tile.row + tile.col) / (b.rows + b.cols)) * 600;
      track(knit, [[shown, { o: 0 }], [shown + 220, { o: 1 }]]);
      const down = b.rows - 1 - tile.row;
      const along = down % 2 ? tile.col : b.cols - 1 - tile.col;
      const at = start + ((down * b.cols + along) / total) * (end - start);
      const side = down % 2 ? 1 : -1;
      track(tile.el, [[at - 130, { sy: 1 }, IN], [at, { sy: 0.2, y: b.size * 0.3 }], [at + 110, { sx: 1.3, x: side * b.size * 0.6, sy: 0.08, o: 1 }], [at + 170, { o: 0 }]]);
    }
    // The wool runs down to a ball that grows, and a kitten that pulls.
    const ballX = right - Math.min(width * 0.2, 90);
    const ballSize = Math.min(width * 0.26, height * 0.24, 120);
    const beats = Math.max(6, Math.min(26, b.rows * 2));
    const rowHeight = height / b.rows;
    for (const index of range(beats, (one) => one)) {
      const part = (index + 0.5) / beats;
      const row = Math.floor(part * b.rows);
      const inside = part * b.rows - row;
      const x = row % 2 ? b.box.left + inside * width : right - inside * width;
      const y = bottom - (row + 0.5) * rowHeight;
      const dx = ballX - x;
      const dy = bottom - ballSize * 0.3 - y;
      const long = Math.hypot(dx, dy);
      const strand = b.prop('', x + dx / 2, y + dy / 2, Math.max(4, long), 3.4);
      strand.style.background = WOOLS[index % 3]![0];
      strand.style.borderRadius = '3px';
      const turn = (Math.atan2(dy, dx) * 180) / Math.PI;
      const at = start + part * (end - start);
      const half = (end - start) / beats / 2;
      track(strand, [[at - half - 1, { r: turn, o: 0 }], [at - half, { o: 1 }], [at + half, { r: turn }], [at + half + 1, { o: 0 }]]);
    }
    const ball = b.prop(svg('0 0 60 60', '<circle cx="30" cy="30" r="28" fill="#e0506a" stroke="#7a1c34" stroke-width="2.4"/><g fill="none" stroke-width="2.6" stroke-linecap="round"><path d="M8 20 C22 12 42 14 54 26 M4 32 C20 22 42 24 56 38 M10 46 C22 34 42 36 50 48" stroke="#a02c48"/><path d="M20 5 C12 22 14 42 26 57 M34 3 C24 22 28 42 40 55 M46 8 C38 22 42 38 50 44" stroke="#f6e3c0"/></g>'), ballX, bottom - ballSize * 0.5, ballSize);
    const last = { x: b.view.width - ballX + ballSize };
    track(ball, [[start - 300, { s: 0, y: ballSize * 0.4 }], [start, { s: 0.25, y: ballSize * 0.38 }], ...range(8, (one): Key => { const part = (one + 1) / 8; const s = 0.25 + 0.75 * part; return [start + part * (end - start), { s, y: ballSize * 0.5 * (1 - s), r: -(one + 1) * 190 }]; }), [4700, {}, IN], [5400, { ...last, r: -1100 }]]);
    const tall = ballSize * 0.94;
    const kitten = b.prop(catSitSvg(1, 'happy'), ballX - ballSize * 0.95, bottom - tall / 2, tall * 0.78, tall);
    kitten.style.zIndex = '4';
    kitten.style.transformOrigin = '50% 100%';
    track(kitten, [[700, { x: -b.view.width * 0.7, o: 0 }], [710, { o: 1 }], ...range(6, (one): Key => [710 + (one + 1) * 90, { x: -b.view.width * 0.7 * (1 - (one + 1) / 6), y: one % 2 ? 0 : -tall * 0.1 }]), ...range(12, (one): Key => [start + 60 + one * 250, { r: one % 2 ? 7 : -10 }, SOFT]), [4650, { r: 0 }], ...range(6, (one): Key => [4720 + (one + 1) * 120, { x: ((one + 1) / 6) * (b.view.width - ballX + ballSize * 2.2), y: one % 2 ? 0 : -tall * 0.12 }])]);
    b.say('pluck', start, 2100, 2700, 3300, 3900);
    b.say('swish', 1800, 2400, 3000, 3600, 4200);
    b.voice('trill1', 1100);
    b.say('scuttle', 4720);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#1f2a5c, #6a4a80 60%, #d98a6a)');
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    const count = phone ? 6 : 8;
    const mid = w / 2;
    // A mountain town at dusk, red lanterns up the side of its long stair.
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V70 C60 30 110 66 170 30 C230 0 280 50 330 24 C360 10 390 30 400 26 V100 Z" fill="#33305c"/></svg>`, mid, w, h * 0.6);
    const stairWide = Math.min(w * 0.94, h * 1.7);
    const left = mid - stairWide / 2;
    const run = stairWide / count;
    const rise = (h * 0.4) / count;
    const topOf = (index: number) => h * 0.05 + (index + 1) * rise;
    const sizeOf = (index: number) => Math.min(run * 1.36, h * 0.25) * (1 - (index / (count - 1)) * 0.42);
    for (const index of range(count, (one) => one)) {
      const wall = p.prop('', left + (index + 0.5) * run, run + 1, topOf(index));
      wall.style.cssText += ';background:repeating-linear-gradient(#00000014 0 2px, transparent 2px 15px), linear-gradient(#a8968c, #6f5f62);border-top:5px solid #cbbcae;box-sizing:border-box';
    }
    for (const index of range(count + 1, (one) => one)) {
      const x = left + index * run;
      const y = p.floor - topOf(Math.min(count - 1, index)) - h * 0.32;
      const lamp = p.prop(svg('0 0 30 44', '<path d="M15 -14 V6" stroke="#2c1c1c" stroke-width="1.8"/><path d="M9 5 H21 V9 H9 Z M9 31 H21 V35 H9 Z" fill="#ffd45c" stroke="#7a5210" stroke-width="1.4"/><path d="M8 9 C-2 14 -2 26 8 31 H22 C32 26 32 14 22 9 Z" fill="#e8383c" stroke="#8a1420" stroke-width="1.8"/><path d="M12 9 C7 16 7 24 12 31 M18 9 C23 16 23 24 18 31" fill="none" stroke="#ffb060" stroke-width="1.4"/><path d="M15 35 V44" stroke="#ffd45c" stroke-width="2.4"/>'), x, h * 0.055, h * 0.08, y);
      lamp.style.transformOrigin = '50% -30%';
      lamp.style.filter = 'drop-shadow(0 0 10px #ff8a50)';
      track(lamp, [[200 + index * 90, { o: 0.25 }], [260 + index * 90, { o: 1 }], ...range(6, (one): Key => [700 + index * 90 + one * 1400, { r: one % 2 ? 5 : -5 }, SOFT])]);
    }
    p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 98 C30 90 70 40 100 6" fill="none" stroke="#2c1c1c" stroke-width="0.6"/></svg>`, mid, stairWide, topOf(count - 1) - topOf(0), p.floor - topOf(0) - h * 0.38);
    // Low from the big ones, high from the small: a scale up, a scale down, and one chord.
    const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
    const pitch = (index: number) => 0.62 * 2 ** (SCALE[index]! / 12);
    const beat = phone ? 300 : 240;
    const up = 1300;
    const down = up + count * beat + 420;
    const again = down + count * beat + 420;
    const skip = [...range(count, (one) => one).filter((one) => one % 2 === 0), ...range(count, (one) => one).filter((one) => one % 2)];
    const sung = range(count, (index) => [up + index * beat, down + (count - 1 - index) * beat, again + skip.indexOf(index) * beat]);
    const chord = again + count * beat + 500;
    const coats = [2, 0, 1, 5, 3, 4, 0, 1];
    for (const index of range(count, (one) => one)) {
      const size = sizeOf(index);
      const x = left + (index + 0.5) * run;
      const foot = p.floor - topOf(index) + 2;
      const cat = p.prop(catSitSvg(coats[index]!, 'calm'), x, size * 0.78, size, foot);
      const sings = p.prop(catSitSvg(coats[index]!, 'happy').replace(/<\/svg>$/, '<ellipse cx="25" cy="27" rx="3" ry="3.800" fill="#7a2320" stroke="#3d100e" stroke-width="1"/><path d="M23 29.400 q2 -1.800 4 0" stroke="#f08a94" stroke-width="1.600" fill="none"/></svg>'), x, size * 0.78, size, foot);
      const arrive = 250 + index * 80;
      const times = [...sung[index]!, chord].sort((one, two) => one - two);
      const hop: Key[] = [[arrive, { y: h * 0.5, o: 0 }], [arrive + 10, { o: 1 }, OUT], [arrive + 320, { y: -h * 0.03 }, IN], [arrive + 450, { y: 0 }]];
      const calm: Key[] = [...hop];
      const loud: Key[] = [[0, { o: 0 }]];
      for (const at of times) {
        const long = at === chord ? 1500 : beat * 0.95;
        calm.push([at - 1, { o: 1 }], [at, { o: 0 }], [at + long - 1, { o: 0 }], [at + long, { o: 1 }]);
        loud.push([at - 1, { o: 0, y: 0 }], [at, { o: 1 }, OUT], [at + long * 0.4, { y: -h * 0.045, sy: 1.06 }, IN], [at + long * 0.85, { y: 0, sy: 1 }], [at + long - 1, {}], [at + long, { o: 0 }]);
      }
      track(cat, calm);
      track(sings, loud);
      for (const at of times) {
        const note = p.prop(svg('0 0 24 30', `<path d="M9 24 V4 L21 1 V20" fill="none" stroke="#fff3d0" stroke-width="2.600" stroke-linejoin="round"/><ellipse cx="6" cy="25" rx="5" ry="3.600" fill="#fff3d0"/><ellipse cx="18" cy="21" rx="5" ry="3.600" fill="#fff3d0"/>`), x + size * 0.3, size * 0.2, size * 0.25, foot - size * 0.86);
        track(note, [[at, { o: 0, s: 0.4 }], [at + 20, { o: 1 }, OUT], [at + 700, { y: -h * 0.12, x: size * 0.16, s: 1.1, r: 14 }], [at + 950, { o: 0 }]]);
        p.voice('meow1', at, pitch(index), at === chord ? 0.32 : 0.5);
      }
    }
    p.say('tok', 600);
  }],
  show: { shapes: ['paw', 'star', 'petal'], colors: ['#e8383c', '#ffd45c', '#f6e3c0', '#3f9a8c'] },
};
export default day;
