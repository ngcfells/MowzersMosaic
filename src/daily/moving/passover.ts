/** Passover: dough is taken up in haste before it can rise, and the tiles are packed and gone by morning; a child asks four questions, and at each the page of an old book opens on its answer. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const BUNDLE = (cloth: string, line: string) => svg('0 0 100 90', `<path d="M10 84 C-4 58 14 36 42 30 L58 30 C86 36 104 58 90 84 C70 92 30 92 10 84 Z" fill="${cloth}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="M44 32 C34 22 28 12 22 8 C34 6 44 12 50 24 C56 12 66 6 78 8 C72 12 66 22 56 32 Z" fill="${cloth}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="M40 32 H60" stroke="${line}" stroke-width="5" stroke-linecap="round"/><path d="M44 38 C34 50 28 64 28 80 M56 38 C66 50 72 64 72 80 M50 40 V82" fill="none" stroke="${line}" stroke-width="2" opacity="0.500"/>`);
const CLOTHS = [['#a8b8c8', '#46586a'], ['#d0a878', '#6a4a28'], ['#a8b890', '#4c5c38'], ['#c89a94', '#6a3c38']] as const;

const day: DayScene = {
  reload: [5500, (b) => {
    const { top, width, height, bottom } = b.box;
    const night = b.prop('', b.view.width / 2, b.view.height / 2, b.view.width, b.view.height, true);
    night.style.background = 'linear-gradient(#1c2450, #3c3c6c)';
    track(night, [[200, { o: 0 }], [900, { o: 0.850 }], [3600, {}, SOFT], [5200, { o: 0 }]]);
    const packs = 4;
    const size = Math.min(width * 0.3, 120);
    const spot = (index: number) => ({ x: b.mid.x + (index - 1.500) * width * 0.25, y: bottom - size * 0.4 - (index % 2 ? 0 : height * 0.03) });
    for (const tile of b.tiles) {
      // Flat rounds of dough, laid out in the evening; and there is no time to let them rise.
      const dough = cover(tile, 'inset:-3%;border-radius:44%;background:#f0dcae;box-shadow:inset 0 -2px 0 #cba968');
      track(dough, [[400 + (tile.row / b.rows) * 400, { o: 0 }], [750 + (tile.row / b.rows) * 400, { o: 1 }]]);
      const index = Math.min(packs - 1, Math.floor(((tile.dx + width / 2) / width) * packs));
      const goal = spot(index);
      const at = 1500 + (1 - (tile.y - top) / height) * 700 + index * 160;
      track(tile.el, [[at, { y: 0 }, IN], [at + 420, { x: goal.x - tile.x, y: goal.y - tile.y, s: 0.5 }], [at + 500, { o: 1 }], [at + 560, { o: 0 }]]);
    }
    for (const index of range(packs, (one) => one)) {
      const [cloth, line] = CLOTHS[index]!;
      const at = spot(index);
      const pack = b.prop(BUNDLE(cloth, line), at.x, at.y, size, size * 0.9);
      pack.style.zIndex = '4';
      const tied = 1650 + index * 160;
      const goes = 3350 + (packs - 1 - index) * 170;
      const far = b.view.width + size - at.x;
      track(pack, [[tied, { s: 0.3, o: 0 }], [tied + 10, { o: 1 }, OUT], [tied + 850, { s: 1 }], [tied + 950, { sy: 0.92 }], [tied + 1050, { sy: 1 }], [goes, { x: 0, y: 0 }], ...range(8, (one): Key => [goes + (one + 1) * 170, { x: (far * (one + 1)) / 8, y: one % 2 ? 0 : -size * 0.1, r: one % 2 ? 2 : -2 }, SOFT])]);
    }
    b.say('swish', 1500, 1800, 2100);
    b.say('snow', 3400, 3750, 4100, 4450);
    b.say('gust', 4300);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#4a3a4c, #6c5048)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    // A long table with a white cloth, two candles, and the light of them.
    const board = p.floor - h * 0.22;
    const wide = Math.min(w * 0.88, h * 1.150);
    const glow = p.prop('', mid, wide * 1.300, h * 1.050, p.floor);
    glow.style.background = 'radial-gradient(closest-side, #ffdc9070, transparent)';
    track(glow, range(8, (one): Key => [one * 1300, { o: one % 2 ? 1 : 0.780 }, SOFT]));
    p.prop('', mid, w, h * 0.22).style.background = 'linear-gradient(#f8f4ea, #d8cfc0)';
    p.prop('<svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 H400 M0 9 H400" stroke="#8aa0c0" stroke-width="1.800"/></svg>', mid, w, h * 0.05, p.floor - h * 0.03);
    // The book. Its left leaf stays; each question turns one more leaf, and on it is what was asked about.
    const tall = wide * 0.33;
    const page = wide * 0.35;
    const foot = board + h * 0.03;
    const PAGE = (inner: string) => `<svg viewBox="0 0 100 94" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 C30 -2 70 -2 100 3 V91 C70 86 30 86 0 92 Z" fill="#f6e8c4" stroke="#8a6a3c" stroke-width="1.600"/>${inner}</svg>`;
    const LINES = range(7, (one) => `<path d="M12 ${17 + one * 9.500} C36 ${14 + one * 9.500} 66 ${14 + one * 9.500} ${one % 3 === 2 ? 66 : 88} ${17 + one * 9.500}" fill="none" stroke="#a88c60" stroke-width="2" opacity="0.700"/>`).join('');
    p.prop('<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 6 C40 0 80 0 100 6 C120 0 160 0 198 6 V98 C160 92 120 92 100 98 C80 92 40 92 2 98 Z" fill="#7a3c30" stroke="#40180f" stroke-width="2"/></svg>', mid, page * 2.120, tall * 1.080, foot + tall * 0.05);
    p.prop(PAGE(LINES), mid - page / 2, page, tall, foot);
    // Bread that did not rise; bitter leaves; what is dipped, twice; and a cushion to lean on at ease.
    const answers = [
      `<path d="M22 16 H78 V74 H22 Z" fill="#ecd09a" stroke="#8a5c28" stroke-width="2" stroke-linejoin="round"/>${range(5, (row) => range(6, (col) => `<circle cx="${28 + col * 9}" cy="${23 + row * 11}" r="1.500" fill="#8a5c28"/>`).join('')).join('')}<path d="M32 34 l8 3 M56 50 l9 -2 M40 64 l8 -2" stroke="#b07c3c" stroke-width="4" stroke-linecap="round"/>`,
      '<path d="M50 80 C44 60 24 58 26 38 C28 28 36 30 38 22 C42 12 58 12 62 22 C64 30 72 28 74 38 C76 58 56 60 50 80 Z" fill="#7aa850" stroke="#36561c" stroke-width="2.200" stroke-linejoin="round"/><path d="M50 78 C50 58 50 40 50 22 M50 60 C42 52 36 48 32 42 M50 52 C58 46 64 42 68 38 M50 40 C46 34 42 30 40 27" fill="none" stroke="#e0efc0" stroke-width="2.200" stroke-linecap="round"/>',
      '<path d="M12 48 H52 C52 72 12 72 12 48 Z M50 56 H88 C88 78 50 78 50 56 Z" fill="#8aa0c0" stroke="#34486a" stroke-width="2.200" stroke-linejoin="round"/><ellipse cx="32" cy="48" rx="20" ry="4.500" fill="#dff0f8" stroke="#34486a" stroke-width="1.600"/><ellipse cx="69" cy="56" rx="19" ry="4.500" fill="#a8643c" stroke="#34486a" stroke-width="1.600"/><path d="M32 46 C32 36 34 28 38 20 M36 30 C28 28 26 20 30 14 C38 16 40 24 36 30 Z M38 24 C44 24 50 18 48 10 C40 10 36 18 38 24 Z" fill="#7aa850" stroke="#36561c" stroke-width="2" stroke-linejoin="round"/>',
      '<path d="M18 74 V44 C18 34 28 34 30 42 H72 C74 34 84 34 84 44 V74 Z" fill="#9a6a48" stroke="#4a2c18" stroke-width="2.200" stroke-linejoin="round"/><path d="M34 28 C46 32 58 32 70 26 C74 38 74 48 72 58 C58 54 46 56 34 62 C30 50 30 40 34 28 Z" fill="#8a6ab0" stroke="#3c2860" stroke-width="2.200" stroke-linejoin="round"/><path d="M40 37 C50 40 58 39 66 35 M40 52 C50 48 58 48 66 49" fill="none" stroke="#d8c4f0" stroke-width="2"/>',
    ];
    const asks = [900, 2900, 4900, 6900];
    const right = [LINES, ...answers].map((inner, index) => {
      const leaf = p.prop(PAGE(inner), mid + page / 2, page, tall, foot);
      leaf.style.zIndex = String(10 - index);
      leaf.style.transformOrigin = '0 50%';
      return leaf;
    });
    for (const [index, at] of asks.entries()) {
      const turn = at + 650;
      track(right[index]!, [[turn, { sx: 1 }, IN], [turn + 300, { sx: 0.02, sy: 1.050, o: 1 }], [turn + 301, { o: 0 }]]);
      const back = p.prop(PAGE(LINES), mid - page / 2, page, tall, foot);
      back.style.zIndex = String(11 + index);
      back.style.transformOrigin = '100% 50%';
      track(back, [[turn + 300, { sx: 0.02, sy: 1.050, o: 0 }], [turn + 301, { o: 1 }, OUT], [turn + 600, { sx: 1, sy: 1 }]]);
      p.say('swish', turn + 60);
    }
    // The youngest at the table asks; the old one beside the book listens. A soft light goes from the one to the page.
    const size = Math.min(h * 0.44, w * 0.32);
    const CAP = '<path d="M16.500 9.500 C18 4 32 4 33.500 9.500 C28 7.500 22 7.500 16.500 9.500 Z" fill="#46587c" stroke="#222e48" stroke-width="1.200" stroke-linejoin="round"/>';
    const small = { x: mid - wide * 0.27, y: foot - tall * 0.9 };
    const old = p.prop(catSitSvg(1, 'happy').replace(/<\/svg>$/, `${CAP}</svg>`), mid + wide * 0.24, size * 0.78, size, small.y);
    const child = p.prop(catSitSvg(4, 'calm').replace(/<\/svg>$/, `${CAP}</svg>`), small.x, size * 0.54, size * 0.7, small.y);
    for (const one of [old, child]) one.style.zIndex = '2';
    track(child, [...asks.flatMap((at): Key[] => [[at, { r: 0, y: 0 }, SOFT], [at + 250, { r: 6, y: -h * 0.012 }, SOFT], [at + 800, {}, SOFT], [at + 1100, { r: 0, y: 0 }]]), [9300, { r: 5 }]]);
    track(old, [...asks.flatMap((at): Key[] => [[at + 700, { r: 0 }, SOFT], [at + 1050, { r: -4 }, SOFT], [at + 1500, { r: 0 }]]), [9300, { r: -5 }]]);
    for (const at of asks) {
      const light = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#ffe9a8" opacity="0.350"/><circle cx="20" cy="20" r="9" fill="#fff6d8"/></svg>', small.x + size * 0.1, h * 0.07, h * 0.07, small.y - size * 0.5);
      light.style.zIndex = '30';
      track(light, [[at, { o: 0, s: 0.4 }], [at + 250, { o: 1, s: 1 }, SOFT], [at + 500, { x: (mid - small.x) * 0.6, y: -h * 0.02 }, IN], [at + 800, { x: mid + page * 0.4 - small.x, y: size * 0.5 + tall * 0.35 }], [at + 1200, { o: 0, s: 2.600 }]]);
      p.say('pluck', at + 150);
    }
    for (const side of [-1, 1]) {
      const stick = p.prop(svg('0 0 40 100', '<path d="M15 26 H25 V66 H15 Z" fill="#fffaf0" stroke="#a89c88" stroke-width="1.500"/><path d="M11 66 H29 L25 74 V88 C34 90 36 94 36 98 H4 C4 94 6 90 15 88 V74 Z" fill="#c8ccd4" stroke="#5c6470" stroke-width="2" stroke-linejoin="round"/>'), mid + side * wide * 0.44, h * 0.14, h * 0.35, foot);
      stick.style.zIndex = '20';
      const flame = p.prop('<svg viewBox="0 0 20 30" aria-hidden="true"><path d="M10 0 C18 12 19 18 16 24 C13 30 7 30 4 24 C1 18 4 10 10 0 Z" fill="#ffc34a"/><path d="M10 12 C14 18 14 22 12 25 C10 27 8 27 7 24 C6 20 8 17 10 12 Z" fill="#fff6d0"/></svg>', mid + side * wide * 0.44, h * 0.05, h * 0.08, foot - h * 0.255);
      flame.style.zIndex = '20';
      track(flame, range(20, (one): Key => [one * 480, { sy: one % 2 ? 1.080 : 0.94, r: one % 3 ? 2 : -2 }, SOFT]));
    }
  }],
  show: { calm: true, shapes: ['dot', 'spark'], colors: ['#ffe9a8', '#fff6d8', '#f6e8c4'] },
};
export default day;
