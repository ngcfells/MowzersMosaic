/** International Beaver Day: teeth fell the columns like trees, and the logs float off downstream; a dam is stacked, the stream becomes a lake, and everyone moves in round it. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

/** A beaver that goes to the right, 90 x 60, with its flat tail behind it. */
const BEAVER = svg('0 0 90 60', '<path d="M20 46 C8 44 -6 48 -10 54 C-4 62 14 60 24 54 Z" fill="#5c4438" stroke="#2c1a10" stroke-width="2" stroke-linejoin="round"/><path d="M-5 54 L12 50 M2 58 L14 48 M2 49 L10 57" stroke="#2c1a10" stroke-width="1.200"/><path d="M18 54 C10 30 28 16 46 18 C64 20 68 40 64 56 H22 Z" fill="#9a6238" stroke="#4a2a14" stroke-width="2.200" stroke-linejoin="round"/><path d="M26 56 h13 M50 56 h13" stroke="#4a2a14" stroke-width="5" stroke-linecap="round"/><circle cx="56" cy="8" r="5" fill="#9a6238" stroke="#4a2a14" stroke-width="2"/><path d="M50 22 C50 8 64 4 74 10 C84 14 86 24 82 30 C76 38 56 38 50 22 Z" fill="#a86c40" stroke="#4a2a14" stroke-width="2.200" stroke-linejoin="round"/><ellipse cx="78" cy="25" rx="7.500" ry="6" fill="#d9a878"/><path d="M75 30 H83 V38 H75 Z M79 30 V38" fill="#fffbe8" stroke="#4a2a14" stroke-width="1.400"/><ellipse cx="83" cy="20" rx="3.600" ry="2.800" fill="#2c1a10"/><circle cx="68" cy="17" r="2.200" fill="#17100a"/><circle cx="68.700" cy="16.300" r="0.700" fill="#fff"/>');
const LOG = '<svg viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true"><path d="M6 1 H94 C99 1 99 17 94 17 H6 C1 17 1 1 6 1 Z" fill="#a87444" stroke="#4a2a14" stroke-width="1.800"/><ellipse cx="94" cy="9" rx="4" ry="7.600" fill="#e8c48a" stroke="#4a2a14" stroke-width="1.600"/><path d="M14 6 H50 M30 12 H80" stroke="#7a4e28" stroke-width="1.600" stroke-linecap="round"/></svg>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, width, height, bottom } = b.box;
    const river = b.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 C30 2 60 22 100 12 C140 2 170 22 210 12 C250 2 290 22 330 12 C360 4 380 16 400 12 V60 H0 Z" fill="#4aa8d0" opacity="0.9"/><path d="M20 30 H70 M120 40 H180 M230 28 H280 M320 44 H370" stroke="#d8f4ff" stroke-width="3" stroke-linecap="round"/></svg>', b.view.width / 2, bottom + b.size * 0.3, b.view.width * 1.3, Math.max(40, b.size * 1.6));
    river.style.zIndex = '4';
    track(river, [[350, { y: b.view.height * 0.3, o: 0 }], [360, { o: 1 }, OUT], [900, { y: 0 }], ...range(4, (one): Key => [1600 + one * 900, { x: one % 2 ? b.size * 0.8 : -b.size * 0.8 }, SOFT]), [5000, {}, IN], [5500, { y: b.view.height * 0.3 }]]);
    const [start, end] = [1050, 3700];
    const cut = (col: number) => start + ((b.cols - 1 - col) / Math.max(1, b.cols - 1)) * (end - start);
    // A board as high as this one lies longer than there is room, so the logs lie a little shorter.
    const lie = Math.min(1, (width * 0.8) / height);
    for (const tile of b.tiles) {
      const at = cut(tile.col);
      const up = bottom - tile.y;
      tile.el.style.transformOrigin = `50% ${(tile.size / 2 + up).toFixed(1)}px`;
      const away = b.view.width - tile.x + b.size;
      track(tile.el, [[at - 170, { r: 0 }], [at - 110, { r: -0.8 }], [at - 50, { r: 0.8 }], [at, { r: 2 }, IN], [at + 560, { r: 90, s: lie, y: b.size * 0.1 }, OUT], [at + 690, { r: 86, y: -b.size * 0.15 }, SOFT], [at + 820, { r: 90, y: b.size * 0.2 }, IN], [at + 1750, { x: away, y: b.size * 0.1, r: 88 }]]);
    }
    for (const col of range(b.cols, (one) => one)) {
      if (b.cols > 14 && col % 2) continue;
      const at = cut(col);
      const x = left + (col + 0.5) * (width / b.cols);
      for (const index of range(3, (one) => one)) {
        const chip = b.prop(svg('0 0 12 8', '<path d="M1 2 L10 0 L12 5 L3 8 Z" fill="#f0d09a" stroke="#8a5a28" stroke-width="1"/>'), x, bottom - b.size * 0.3, b.size * 0.3, b.size * 0.2);
        track(chip, [[at - 170 + index * 40, { o: 0 }], [at - 165 + index * 40, { o: 1 }, OUT], [at + 60 + index * 40, { x: -b.size * (0.5 + index * 0.5), y: -b.size * (0.7 + index * 0.3), r: 140 }, IN], [at + 330 + index * 40, { x: -b.size * (0.8 + index * 0.7), y: b.size, r: 330, o: 0 }]]);
      }
    }
    const size = Math.min(width * 0.26, height * 0.26, 130);
    const beaver = b.prop(BEAVER, 0, bottom - size * 0.24, size, size * 0.67);
    beaver.style.zIndex = '4';
    const bites = Math.min(22, b.cols * 2);
    // Its teeth are at the foot of the next one.
    const teeth = (part: number) => right - part * width - size * 0.46;
    track(beaver, [[500, { x: -size }], [start - 120, { x: teeth(0.5 / b.cols) }], ...range(bites, (one): Key => { const part = (one + 1) / bites; return [start - 120 + part * (end - start), { x: teeth(0.5 / b.cols + part * (1 - 1 / b.cols)), r: one % 2 ? 5 : -4 }]; }), [end + 200, { r: 0 }, IN], [end + 900, { x: -size * 1.5 }]]);
    b.say('chomp', 1050, 1600, 2150, 2700, 3250);
    b.say('crackle', 1300, 2400, 3400);
    b.say('splash', 1700, 2300, 2900, 3500, 4200);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#a8dcea, #f0f6d8 62%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // Firs on the far bank.
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V60 ${range(20, (one) => `L${one * 20 + 10} ${18 + ((one * 7) % 5) * 7} L${one * 20 + 20} 62`).join(' ')} V100 Z" fill="#5f9a78"/></svg>`, mid, w, h * 0.42, p.floor - h * 0.3);
    p.prop('', mid, w, h * 0.42).style.background = 'linear-gradient(#94c46c, #6a9a4a)';
    const damX = w * (phone ? 0.64 : 0.72);
    const deep = h * 0.33;
    const bed = p.floor - h * 0.02;
    // The hollow, a stream in it, and the lake that comes.
    p.prop('', mid, w, deep + h * 0.02).style.background = 'linear-gradient(#a08058, #7a5c3c)';
    p.prop('', mid, w, h * 0.055, bed).style.background = 'linear-gradient(#6cc0e0, #3f94c0)';
    const lake = p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V100 H0 Z" fill="#4aa4cc"/><path d="M0 0 H400 V5 H0 Z" fill="#c8f0fa"/><path d="M40 24 H90 M160 40 H230 M280 22 H330 M90 62 H150 M240 74 H310" stroke="#8ad0e8" stroke-width="2.400" stroke-linecap="round"/></svg>', damX / 2, damX, deep * 0.86, bed);
    const [fill, full] = [2300, 5900];
    track(lake, [[fill, { sy: 0.14 }, SOFT], [full, { sy: 1 }]]);
    const surface = bed - deep * 0.86;
    // Logs, one on another; the beaver brings each of them.
    const size = Math.min(h * 0.26, w * 0.34);
    const long = Math.min(w * 0.3, h * 0.42);
    const logs = 7;
    const thick = (deep * 1.02) / logs;
    const at = (index: number) => 900 + index * 600;
    for (const index of range(logs, (one) => one)) {
      const x = damX + (index % 2 ? 1 : -1) * long * 0.05;
      const log = p.prop(LOG, x, long * (1 - index * 0.035), thick * 1.25, bed - index * thick);
      const land = at(index) + 520;
      track(log, [[land - 420, { y: -h * 0.42, o: 0, r: -24 }], [land - 410, { o: 1 }, IN], [land, { y: 0, r: 3 }, OUT], [land + 70, { sy: 0.86, r: 0 }], [land + 170, { sy: 1 }]]);
      p.say('thud', land);
    }
    const mud = p.prop(svg('0 0 60 30', '<path d="M2 28 C4 10 20 2 32 4 C48 4 58 16 58 28 Z" fill="#6b4a30" stroke="#3d2412" stroke-width="2"/><path d="M12 20 L24 12 M28 22 L42 12 M40 24 L52 20" stroke="#a87444" stroke-width="2.400" stroke-linecap="round"/>'), damX, long * 0.8, thick * 1.3, bed - (logs - 0.3) * thick);
    const topped = at(logs) + 150;
    track(mud, [[topped, { s: 0 }, OUT], [topped + 200, { s: 1.12 }], [topped + 330, { s: 1 }]]);
    const beaver = p.prop(BEAVER, damX, size, size * 0.67, bed - logs * thick);
    const off = w - damX + size;
    track(beaver, [[600, { x: off, sx: -1 }], [topped - 500, {}], ...range(5, (one): Key => [topped - 500 + (one + 1) * 120, { x: off * (1 - (one + 1) / 5), y: one % 2 ? 0 : -h * 0.02 }]), [topped + 400, {}], ...range(4, (one): Key => [topped + 560 + one * 130, { y: one % 2 ? 0 : -h * 0.035, r: one % 2 ? 0 : -6 }]), [topped + 1250, { sx: -1, r: 0 }, SOFT], [topped + 1450, { sx: -1.04 }]]);
    p.say('stomp', topped + 690, topped + 950);
    // Then everyone comes to live there.
    const lodge = p.prop(svg('0 0 100 60', '<path d="M2 58 C10 28 34 6 52 6 C72 6 92 30 98 58 Z" fill="#8a5c38" stroke="#3d2412" stroke-width="2.400"/><g stroke="#b88a58" stroke-width="3" stroke-linecap="round"><path d="M14 48 L36 24 M28 56 L58 14 M50 56 L74 24 M70 56 L88 42 M34 18 L20 40 M60 10 L84 38"/></g><path d="M42 58 V46 C42 38 58 38 58 46 V58 Z" fill="#ffdf8a" stroke="#3d2412" stroke-width="2"/><path d="M52 6 V-6" stroke="#3d2412" stroke-width="3"/><path d="M53 -6 L70 -1 L53 5 Z" fill="#e0405c"/>'), w * 0.34, size * 1.05, size * 0.63, surface + h * 0.018);
    track(lodge, [[5300, { y: h * 0.12, o: 0 }], [5400, { o: 1 }, OUT], [6100, { y: 0 }]]);
    const duck = svg('0 0 60 40', '<path d="M4 24 C8 40 40 42 46 26 C48 20 44 17 45 14 C56 16 58 4 46 2 C36 1 32 8 34 16 C28 21 14 18 4 24 Z" fill="#f6f0e0" stroke="#4a3a28" stroke-width="2" stroke-linejoin="round"/><path d="M38 3 C44 -1 54 2 53 9 C50 14 40 14 36 12 Z" fill="#2c7a4c"/><path d="M53 7 L63 10 L53 13 Z" fill="#f0a030" stroke="#8a5410" stroke-width="1.400"/><circle cx="47" cy="7" r="1.700" fill="#fff"/><path d="M14 26 C20 33 30 33 36 25" fill="none" stroke="#4a3a28" stroke-width="1.800"/>');
    for (const index of range(3, (one) => one)) {
      const wide = size * (index ? 0.24 : 0.42);
      const one = p.prop(duck, 0, wide, wide * 0.67, surface + h * 0.008);
      track(one, [[5900 + index * 180, { x: -wide - index * size * 0.1, y: 0 }], ...range(10, (step): Key => [6250 + index * 180 + step * 320, { x: -wide + ((step + 1) / 10) * (w * 0.68 - index * size * 0.33 + wide), y: step % 2 ? 0 : -h * 0.006 }, SOFT])]);
    }
    const frog = p.prop(svg('0 0 60 44', '<ellipse cx="30" cy="40" rx="29" ry="5" fill="#4d9a4a" stroke="#2a5c2a" stroke-width="1.600"/><path d="M12 38 C6 24 18 14 30 14 C42 14 54 24 48 38 Z" fill="#8ac84c" stroke="#3a6a1c" stroke-width="2"/><circle cx="20" cy="12" r="6" fill="#8ac84c" stroke="#3a6a1c" stroke-width="2"/><circle cx="40" cy="12" r="6" fill="#8ac84c" stroke="#3a6a1c" stroke-width="2"/><circle cx="20" cy="12" r="2.400" fill="#17200a"/><circle cx="40" cy="12" r="2.400" fill="#17200a"/><path d="M19 24 Q30 32 41 24" fill="none" stroke="#3a6a1c" stroke-width="2" stroke-linecap="round"/>'), w * 0.12, size * 0.32, size * 0.24, surface + h * 0.014);
    track(frog, [[6500, { x: -w * 0.3, y: -h * 0.02, o: 0 }], [6510, { o: 1 }, OUT], [6720, { x: -w * 0.12, y: -h * 0.17 }, IN], [6980, { x: 0, y: 0 }], [7060, { sy: 0.8 }], [7200, { sy: 1 }]]);
    p.say('splash', 6980);
    for (const index of range(2, (one) => one)) {
      const fish = p.prop(svg('0 0 50 26', `<path d="M4 4 L15 13 L4 22 Z" fill="#f59a3c" stroke="#8a4a10" stroke-width="1.600" stroke-linejoin="round"/><ellipse cx="29" cy="13" rx="17" ry="9.500" fill="${index ? '#f7c04c' : '#f58a5c'}" stroke="#8a4a10" stroke-width="1.800"/><circle cx="38" cy="11" r="2" fill="#17100a"/>`), 0, size * 0.27, size * 0.14, bed - deep * (0.2 + index * 0.22));
      track(fish, [[6000 + index * 500, { x: -size }, SOFT], [8000 + index * 500, { x: w * (0.5 - index * 0.2), r: -4 }, SOFT], [9500, { x: w * (0.56 - index * 0.2), r: 3 }]]);
    }
    const cat = p.prop(catSitSvg(5, 'happy').replace(/<\/svg>$/, '<path d="M34 46 L62 16" stroke="#6b4014" stroke-width="2.200" stroke-linecap="round"/></svg>'), damX, size * 0.66, size * 0.84, bed - logs * thick - 1);
    track(cat, [[7300, { x: off, o: 1 }], ...range(6, (one): Key => [7300 + (one + 1) * 120, { x: off - ((off - size * 0.72) * (one + 1)) / 6, y: one % 2 ? 0 : -h * 0.022 }]), [8300, { r: 0 }, SOFT], [8800, { r: -5 }, SOFT], [9300, { r: 2 }]]);
    p.say('stamp', 3000);
    p.say('honk', 6900);
    p.voice('meow1', 8200);
    p.voice('purr', 8800);
  }],
  show: { shapes: ['leaf', 'drop', 'fish'], colors: ['#a87444', '#6cc0e0', '#94c46c', '#ffdf8a'] },
};
export default day;
