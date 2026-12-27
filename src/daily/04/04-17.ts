/** Tortoiseshell Cat Appreciation Day: patches of black and orange swap places over the board until they have made a cat that walks away; a quilt is sewn from scraps, shaken out, and it stretches and yawns. */
import { OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const [BLACK, RED, CREAM] = ['#2c2422', '#e08a3c', '#f3d8a8'];
/** Patches over the cat that sits (50 x 64): only inside its body and face. */
const TORTIE = (id: string) =>
  `<defs><clipPath id="${id}"><path d="M14 30 C8 40 6 52 9 60 C12 63 38 63 41 60 C44 52 42 40 36 30 Z"/><ellipse cx="25" cy="20" rx="12.500" ry="11.200"/></clipPath></defs><g clip-path="url(#${id})"><path d="M10 34 C16 30 22 36 18 42 C14 48 8 44 10 34 Z M30 46 C38 42 44 50 38 56 C32 60 26 52 30 46 Z M16 52 C22 50 24 58 18 62 L10 62 Z M25 8 H40 V20 C34 24 28 20 25 21 Z" fill="${RED}"/><path d="M24 38 C28 36 32 40 28 44 C24 46 20 42 24 38 Z M32 34 C36 32 40 36 37 40 Z M13 14 C17 12 20 16 17 19 C14 20 11 17 13 14 Z M26 56 l5 -1 1 5 -6 1 Z" fill="${CREAM}"/></g>`;
const FACE = '<ellipse cx="20.600" cy="19.400" rx="2.200" ry="2.600" fill="#c9d64a"/><ellipse cx="29.400" cy="19.400" rx="2.200" ry="2.600" fill="#c9d64a"/><ellipse cx="20.600" cy="19.400" rx="0.900" ry="2.200" fill="#17120f"/><ellipse cx="29.400" cy="19.400" rx="0.900" ry="2.200" fill="#17120f"/><path d="M23.700 22.900 H26.300 L25 24.400 Z" fill="#e88a93"/><path d="M22.700 25.500 Q23.800 26.800 25 25.200 Q26.200 26.800 27.300 25.500" fill="none" stroke="#fff3e0" stroke-width="1" stroke-linecap="round"/>';
const tortie = (id: string) => catSitSvg(2, 'calm').replace(/<\/svg>$/, `${TORTIE(id)}${FACE}</svg>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height, bottom } = b.box;
    // Every patch looks for its place. Four times they change partners.
    const swaps = [1050, 1650, 2200, 2700];
    const colors = [BLACK, RED, BLACK, CREAM, RED];
    const long = Math.min(width * 1.02, height * 1.1);
    const tall = long * 0.6;
    const catMid = { x: b.mid.x, y: bottom - tall * 0.5 };
    const byPlace = new Map(b.tiles.map((tile) => [`${tile.row} ${tile.col}`, tile]));
    for (const tile of b.tiles) {
      const patch = cover(tile, `inset:-3%;background:${colors[(tile.row * 3 + tile.col * 2 + ((tile.row * tile.col) % 3)) % 5]};border-radius:${20 + ((tile.row * 5 + tile.col) % 4) * 9}%`);
      const at = 400 + b.random() * 450;
      track(patch, [[at, { s: 0 }, OUT], [at + 220, { s: 1.12 }], [at + 320, { s: 1 }]]);
      const keys: Key[] = [[950, { x: 0, y: 0 }]];
      let [row, col] = [tile.row, tile.col];
      for (const [index, swap] of swaps.entries()) {
        const across = index % 2 === 0;
        const place: number = across ? col : row;
        const other = place ^ 1;
        const next = byPlace.get(across ? `${row} ${other}` : `${other} ${col}`);
        const wait = ((row * 7 + col * 3) % 5) * 30;
        if (next) { if (across) col = other; else row = other; }
        keys.push([swap + wait, {}, SOFT], [swap + wait + 330, { x: (col - tile.col) * b.size, y: (row - tile.row) * b.size, r: (index + 1) * 90 }]);
      }
      // Then they run together, to where a cat is lying in all of this.
      const goal = { x: catMid.x - tile.x + (tile.dx / width) * long * 0.62, y: catMid.y - tile.y + (tile.dy / height) * tall * 0.4 };
      track(tile.el, [...keys, [3250 + b.random() * 100, {}, SOFT], [3850, { ...goal, s: 0.75 }], [3950, { o: 1 }], [4050, { o: 0 }]]);
    }
    const spots = `<g><path d="M22 28 C30 22 38 28 34 36 C28 42 20 38 22 28 Z M50 24 C60 22 66 30 60 38 C52 42 46 32 50 24 Z M30 48 h7 v8 h-7 Z" fill="${RED}"/><path d="M40 28 C46 26 50 32 45 37 C40 38 37 32 40 28 Z M62 40 q6 -2 6 4 q-5 3 -6 -4 Z" fill="${CREAM}"/></g>`;
    const cat = b.prop(sideSvg(2).replace(/<\/svg>$/, `${spots}</svg>`), catMid.x, catMid.y, long * 0.9, tall * 0.9);
    cat.style.transformOrigin = '50% 100%';
    const away = b.view.width - left + long;
    track(cat, [[3850, { o: 0, s: 0.96 }], [4030, { o: 1, s: 1.03 }, SOFT], [4200, { s: 1 }], [4350, {}], ...range(8, (one): Key => [4350 + (one + 1) * 145, { x: (away * ((one + 1) / 8) ** 1.300), y: one % 2 ? 0 : -tall * 0.05, r: one % 2 ? 1.500 : -1.500 }])]);
    b.say('hop', 450, 650, 850);
    b.say('swish', ...swaps);
    b.voice('trill1', 4100);
    b.say('scuttle', 4450, 4950);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#f0dcc0, #e0c09a)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // A sewing table by the window, a basket of scraps, a reel.
    p.prop(svg('0 0 100 80', '<path d="M3 3 H97 V77 H3 Z" fill="#a8d4e8" stroke="#8a5c38" stroke-width="5"/><path d="M50 3 V77 M3 40 H97" stroke="#8a5c38" stroke-width="3.400"/><path d="M8 72 C20 58 34 66 46 60 V76 H8 Z M54 76 V62 C68 54 80 66 93 60 V76 Z" fill="#8abf7a"/>'), w * (phone ? 0.5 : 0.24), h * 0.32, h * 0.25, p.floor - h * 0.62);
    p.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H200 V60 H0 Z" fill="#a87048"/><path d="M0 0 H200 V8 H0 Z" fill="#c89064"/><path d="M0 26 H200 M0 44 H200" stroke="#8a5834" stroke-width="1.400"/></svg>', mid, w, h * 0.2);
    const table = p.floor - h * 0.17;
    const cols = 6;
    const rows = 4;
    const cell = Math.min((w * 0.8) / cols, (h * 0.42) / rows);
    const [wide, tall] = [cell * cols, cell * rows];
    const foot = table - h * 0.02;
    const PATCH = [BLACK, RED, BLACK, CREAM, RED, BLACK, RED];
    // One scrap after another is laid to the last, and the needle runs along behind.
    const start = 500;
    const each = 125;
    const sewn = start + cols * rows * each + 200;
    const pieces: HTMLElement[] = [];
    for (const index of range(cols * rows, (one) => one)) {
      const row = Math.floor(index / cols);
      const col = row % 2 ? cols - 1 - (index % cols) : index % cols;
      const scrap = p.prop(`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M0 0 H40 V40 H0 Z" fill="${PATCH[(index * 3 + row) % 7]}"/><path d="M4 4 H36 V36 H4 Z" fill="none" stroke="#fff3e0" stroke-width="1.600" stroke-dasharray="4 3" opacity="0.850"/></svg>`, mid - wide / 2 + (col + 0.5) * cell, cell + 0.600, cell + 0.600, foot - tall + (row + 1) * cell);
      const at = start + index * each;
      const from = { x: (index % 2 ? 1 : -1) * w * 0.6, y: h * 0.1, r: (index % 2 ? 1 : -1) * 120 };
      track(scrap, [[at, { ...from, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 330, { x: 0, y: 0, r: 0 }]]);
      pieces.push(scrap);
    }
    const needle = p.prop(svg('0 0 60 30', '<path d="M60 4 C40 30 24 2 8 22" fill="none" stroke="#e0405c" stroke-width="1.800"/><path d="M2 28 L18 12" stroke="#5c6470" stroke-width="3.400" stroke-linecap="round"/><path d="M2 28 L18 12" stroke="#dfe6ee" stroke-width="1.600" stroke-linecap="round"/>'), mid - wide / 2, cell * 0.9, cell * 0.45, foot - tall + cell * 0.6);
    needle.style.zIndex = '4';
    track(needle, [[start + 200, { o: 0 }], [start + 300, { o: 1 }], ...range(cols * rows, (index): Key => { const row = Math.floor(index / cols); const col = row % 2 ? cols - 1 - (index % cols) : index % cols; return [start + 330 + index * each, { x: (col + 0.7) * cell, y: row * cell + (index % 2 ? -cell * 0.14 : cell * 0.1), r: index % 2 ? 14 : -10 }, SOFT]; }), [sewn + 180, { y: -h * 0.2, o: 0 }]]);
    // Shaken out: a wave goes through it, and another. It is warm, for a quilt.
    const shake = sewn + 200;
    for (const [index, scrap] of pieces.entries()) {
      const row = Math.floor(index / cols);
      const col = row % 2 ? cols - 1 - (index % cols) : index % cols;
      const lag = col * 55;
      scrap.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `0 ${(-h * 0.06).toFixed(0)}px`, rotate: '-7deg' }, { translate: `0 ${(h * 0.025).toFixed(0)}px`, rotate: '6deg' }, { translate: `0 ${(-h * 0.045).toFixed(0)}px`, rotate: '-5deg' }, { translate: '0 0', rotate: '0deg' }], { delay: shake + lag, duration: 950, easing: 'ease-in-out', fill: 'forwards' });
      // Then it lets itself down, all into one round heap.
      const heap = shake + 1400;
      const x = mid - (mid - wide / 2 + (col + 0.5) * cell);
      const y = (rows - 1 - row) * cell;
      scrap.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(x * 0.45).toFixed(0)}px, ${(y * 0.86).toFixed(0)}px) scale(1.05, ${0.75 + (row % 2) * 0.1}) rotate(${(col - 2.500) * 8}deg)`, opacity: 1, offset: 0.7 }, { transform: `translate(${(x * 0.6).toFixed(0)}px, ${(y * 0.95).toFixed(0)}px) scale(1.05, 0.7) rotate(${(col - 2.500) * 9}deg)`, opacity: 0 }], { delay: heap, duration: 650, easing: 'ease-in-out', fill: 'forwards' });
    }
    // And the heap has ears.
    const wakes = shake + 1850;
    const size = Math.min(h * 0.46, w * 0.56);
    const cat = p.prop(tortie('t0417a'), mid, size * 0.78, size, foot + h * 0.03);
    track(cat, [[wakes, { sy: 0.36, sx: 1.3, o: 0 }], [wakes + 200, { o: 1 }, SOFT], [wakes + 700, { sy: 0.42, sx: 1.25 }, SOFT],
      // Long, longer, and back.
      [wakes + 1250, { sy: 1.180, sx: 0.88 }, SOFT], [wakes + 1700, { sy: 1.2, sx: 0.87 }, SOFT], [wakes + 2050, { sy: 1, sx: 1 }], [wakes + 2650, { r: 0 }, SOFT], [wakes + 3000, { r: -6 }, SOFT], [wakes + 3500, { r: 0 }]]);
    const yawn = p.prop(catSitSvg(2, 'happy').replace(/<\/svg>$/, `${TORTIE('t0417b')}<path d="M18.500 18.500 q2.200 -2.600 4.400 0 M27.100 18.500 q2.200 -2.600 4.400 0" fill="none" stroke="#fff3e0" stroke-width="1.300" stroke-linecap="round"/><path d="M23.700 21.400 H26.300 L25 22.800 Z" fill="#e88a93"/><path d="M21.500 25 C22 23.500 28 23.500 28.500 25 C29 30 21 30 21.500 25 Z" fill="#8a2c30" stroke="#1c100c" stroke-width="0.800"/><path d="M23 28 q2 -1.800 4 0 Z" fill="#f08a94"/><path d="M22.600 24.300 l0.800 1.600 0.800 -1.600 Z M25.800 24.300 l0.800 1.600 0.800 -1.600 Z" fill="#fff"/></svg>`), mid, size * 0.78, size, foot + h * 0.03);
    track(yawn, [[wakes + 1249, { sy: 1.180, sx: 0.88, o: 0 }], [wakes + 1250, { o: 1 }, SOFT], [wakes + 1700, { sy: 1.2, sx: 0.87 }, SOFT], [wakes + 2050, { sy: 1, sx: 1 }], [wakes + 2060, { o: 0 }]]);
    // The one scrap left over goes with it, for a kitten that is no more alike.
    const reel = p.prop(svg('0 0 30 36', '<path d="M3 3 H27 V9 H3 Z M3 27 H27 V33 H3 Z" fill="#d8a870" stroke="#6b4014" stroke-width="1.800"/><path d="M6 9 H24 V27 H6 Z" fill="#e0405c" stroke="#7a1426" stroke-width="1.800"/><path d="M6 13 H24 M6 18 H24 M6 23 H24" stroke="#7a1426" stroke-width="1.200"/>'), mid + wide * 0.5 - cell * 0.1, h * 0.06, h * 0.072, table + h * 0.045);
    track(reel, [[wakes + 2700, { x: 0, r: 0 }, OUT], [wakes + 3300, { x: -h * 0.12, r: -300 }]]);
    p.say('tok', ...range(8, (one) => start + 350 + one * 380));
    p.say('whoosh', shake, shake + 450);
    p.voice('meow4', wakes + 1300, 0.800);
    p.voice('purr', wakes + 2200);
  }],
  show: { shapes: ['paw', 'heart', 'paper'], colors: [BLACK, RED, CREAM, '#e0405c'] },
};
export default day;
