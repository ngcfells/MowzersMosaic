/** According to Hoyle Day: the board is cut, bridged, shuffled and dealt out to four sides; a house of cards goes up, a breath is held, and the queen walks out of the front door. */
import { IN, OUT, SOFT, cover, range, sitAt, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catSitSvg } from '../../ui/pets';
import { SITTING } from '../../ui/season-kit';

const L = '#2c1c24';
const SUITS = ['<path d="M10 18 C-2 10 0 2 5 2 C8 2 10 5 10 7 C10 5 12 2 15 2 C20 2 22 10 10 18 Z" fill="#d8243c"/>', '<path d="M10 1 L18 10 L10 19 L2 10 Z" fill="#d8243c"/>', '<path d="M10 1 C22 10 20 16 15 16 C13 16 11 15 11 13 L13 19 H7 L9 13 C9 15 7 16 5 16 C0 16 -2 10 10 1 Z" fill="#2c2434"/>', '<path d="M10 1 C15 1 15 7 13 8 C18 6 21 10 18 13 C16 16 12 15 11 12 L13 19 H7 L9 12 C8 15 4 16 2 13 C-1 10 2 6 7 8 C5 7 5 1 10 1 Z" fill="#2c2434"/>'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [backs, cuts, bridges, squares, deals] = [100, 700, 1500, 2900, 3300];
    const deck = b.tiles.length;
    const cardW = Math.min(width * 0.340, height * 0.260);
    const cardH = cardW * 1.400;
    for (const [index, tile] of b.tiles.entries()) {
      const own = b.random();
      const card = cover(tile, `inset:${(b.size * 0.020).toFixed(1)}px;background:repeating-linear-gradient(45deg, #c8303c 0 3px, #ffb4b4 3px 5px);border:${Math.max(1.500, b.size * 0.090).toFixed(1)}px solid #fff;border-radius:3px;box-sizing:border-box;box-shadow:0 0 0 1px ${L}`);
      const flash = backs + ((tile.row + tile.col) / (b.rows + b.cols)) * 350;
      track(card, [[flash, { o: 0, sx: 0 }], [flash + 1, { o: 1 }], [flash + 160, { sx: 1 }]]);
      // Top half, bottom half. The halves become packets, the packets lean, and in they go.
      const upper = tile.row < b.rows / 2;
      const side = upper ? 1 : -1;
      const inHalf = (upper ? tile.row : tile.row - Math.ceil(b.rows / 2)) / Math.max(1, b.rows / 2);
      const rank = inHalf + tile.col / b.cols / Math.max(1, b.rows / 2);
      const packX = side * width * 0.300;
      const arch = Math.sin(rank * Math.PI);
      const falls = bridges + 350 + Math.min(1, rank) * 850 + (upper ? 0 : 25);
      const to = (x: number, y: number) => ({ x: x - tile.dx, y: y - tile.dy });
      const way = index % 4;
      const [sx, sy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][way]!;
      const deal = deals + (index / deck) * 1500;
      track(tile.el, [
        [cuts, { x: 0, y: 0, r: 0 }, SOFT], [cuts + 300, { x: side * width * 0.120, y: -side * height * 0.030 }, SOFT],
        [cuts + 700, { ...to(packX + (own - 0.500) * cardW * 0.500, (rank - 0.500) * cardH * 0.800), r: side * 10, s: 0.800 }, SOFT],
        [bridges + 250, { ...to(packX * 0.900 - side * arch * cardW * 0.350, height * 0.160 - rank * height * 0.300), r: side * (40 - rank * 60), s: 0.800 }],
        [falls, {}, IN], [falls + 170, { ...to((own - 0.500) * cardW * 0.600, height * 0.060 - rank * height * 0.100), r: (own - 0.500) * 30 }],
        [squares, {}, SOFT], [squares + 250, { ...to((((index * 0.755) % 1) - 0.500) * cardW * 0.500, (((index * 0.570) % 1) - 0.500) * cardH * 0.600), r: 0 }],
        [Math.max(squares + 260, deal), {}, OUT], [Math.max(squares + 260, deal) + 420, { ...to(sx! * (b.view.width * 0.500 + b.size * 2) + (own - 0.500) * width * 0.500 * Math.abs(sy!), sy! * (b.view.height * 0.500 + b.size * 2) + (own - 0.500) * height * 0.400 * Math.abs(sx!)), r: 320 + own * 200 }],
      ]);
    }
    // Four players look over the edge of the table.
    for (const [index, paint] of [0, 1, 3, 4].entries()) {
      const [sx, sy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][index]!;
      if (sy === -1) continue;
      const size = Math.min(width * 0.340, 130);
      const x = sx ? b.mid.x + sx * (b.view.width * 0.500 - size * 0.280) : b.mid.x;
      const y = sy ? b.box.bottom - size * 0.250 : b.mid.y + height * 0.120 * sx!;
      const head = sitAt(b, paint, 'happy', x, y, size);
      head.style.transformOrigin = '50% 31%';
      head.style.zIndex = '8';
      const lean = sx ? -sx * 70 : 0;
      track(head, [[deals - 300 + index * 60, { x: sx! * size * 1.600, y: sy! * size * 1.600, r: lean, o: 1 }, OUT], [deals + index * 60, { x: 0, y: 0 }], ...range(4, (one): Key => [deals + 350 + index * 60 + one * 330, { r: lean + (one % 2 ? 6 : -6) }, SOFT]), [5050, {}, IN], [5500, { x: sx! * size * 1.800, y: sy! * size * 1.800 }]]);
    }
    b.say('swish', cuts, cuts + 400);
    b.say('rattle', bridges + 300, bridges + 700, bridges + 1100);
    b.say('tok', squares + 200);
    b.say('swish', ...range(8, (one) => deals + one * 190));
    b.voice('trill1', deals + 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(circle at 50% 30%, #4c8c6c, #1c4c3c)');
    p.prop('', mid, w, h * 0.100).style.cssText += `;background:#7c4424;border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    const table = p.floor - h * 0.070;
    // Lean two, lean two, lay one across. Twenty-one cards and nobody sneezes.
    const tiers = 3;
    const cardH = Math.min(h * 0.235, (w * 0.920) / 3 / 0.950);
    const lean = 21;
    const tierH = cardH * Math.cos((lean * Math.PI) / 180);
    const step = cardH * 0.900;
    const build = [600, 2300, 3700];
    let count = 0;
    for (const tier of range(tiers, (index) => index)) {
      const pairs = tiers - tier;
      const foot = table - tier * (tierH + cardH * 0.030);
      for (const pair of range(pairs, (index) => index)) {
        const x = mid + (pair - (pairs - 1) / 2) * step;
        // The middle of the ground floor is the front door: it is put in last, and seen from in front.
        const door = tier === 0 && pair === 1;
        if (!door) for (const side of [-1, 1] as const) {
          const at = build[tier]! + pair * 330 + (side > 0 ? 120 : 0);
          const card = p.prop(`<svg viewBox="0 0 12 56" aria-hidden="true" overflow="visible"><path d="M2 1 H9 V55 H2 Z" fill="#fff8ec" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M5.500 6 V50" stroke="${(count + tier) % 2 ? '#c8303c' : '#3c5cb8'}" stroke-width="2.400" stroke-dasharray="5 3"/></svg>`, x + side * cardH * Math.sin((lean * Math.PI) / 180) * 0.980, cardH * 0.214, cardH, foot);
          card.style.zIndex = '3';
          track(card, [[at, { x: side * w * 0.500, y: -h * 0.500, r: side * 160, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 330, { x: side * h * 0.030, y: -h * 0.020, r: -side * 4 }, SOFT], [at + 460, { x: 0, y: 0, r: -side * lean }], [5400, {}, SOFT], [5550, { r: -side * lean + 1.500 }, SOFT], [5700, { r: -side * lean - 1.500 }, SOFT], [5850, { r: -side * lean + 0.800 }, SOFT], [6000, { r: -side * lean }]]);
          count += 1;
          p.say('tok', at + 450);
        }
      }
      if (tier < tiers - 1) for (const pair of range(pairs - 1, (index) => index)) {
        const at = build[tier]! + pairs * 330 + 200 + pair * 170;
        const flat = p.prop(`<svg viewBox="0 0 56 6" aria-hidden="true"><path d="M1 1 H55 V5 H1 Z" fill="#fff8ec" stroke="${L}" stroke-width="1.600"/></svg>`, mid + (pair - (pairs - 2) / 2) * step, cardH * 1.040, cardH * 0.080, foot - tierH + cardH * 0.030);
        flat.style.zIndex = '4';
        track(flat, [[at, { y: -h * 0.600, o: 0, r: 20 }], [at + 1, { o: 1 }, OUT], [at + 330, { y: 0, r: 0 }]]);
        p.say('tok', at + 320);
      }
    }
    // Inside there is lamplight. Of course there is.
    const doorTall = tierH * 0.980;
    const doorWide = doorTall * 0.714;
    const hall = p.prop('', mid, doorWide, doorTall, table);
    hall.style.cssText += `;background:radial-gradient(circle at 50% 40%, #fff0b0, #e8a43c);border:2px solid ${L};box-sizing:border-box;z-index:3`;
    track(hall, [[1100, { o: 0 }], [1500, { o: 1 }]]);
    const queen = (crownless = '') => `<path d="M2 1 H38 Q39 1 39 2 V54 Q39 55 38 55 H2 Q1 55 1 54 V2 Q1 1 2 1 Z" fill="#fff8ec" stroke="${L}" stroke-width="1.800"/><path d="M6 6 H34 V50 H6 Z" fill="none" stroke="#c89c3c" stroke-width="1"/><g transform="translate(3 3) scale(0.360)">${SUITS[0]}</g><g transform="translate(37 53) rotate(180) scale(0.360)">${SUITS[0]}</g>${crownless}`;
    const hearth = [2500, 5200] as const;
    const door = p.prop(svg('0 0 40 56', queen(`<path d="M10 49 C10 36 30 36 30 49 Z" fill="#c8303c" stroke="${L}" stroke-width="1.400"/>${catFace(20, 28, 9, catCoat(5), 'calm')}<path d="M11 21 L9 11 L15 15 L20 8 L25 15 L31 11 L29 21 C24 18 16 18 11 21 Z" fill="#ffd45c" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/>`)), mid, doorWide, doorTall, table);
    door.style.zIndex = '5';
    door.style.transformOrigin = '0 50%';
    const opens = 6400;
    track(door, [[1100, { y: -h * 0.700, r: 30, o: 0 }], [1101, { o: 1 }, OUT], [1500, { y: 0, r: 0 }], [opens, { sx: 1 }, SOFT], [opens + 500, { sx: 0.120 }], [opens + 1900, { sx: 0.120 }, SOFT], [opens + 2300, { sx: 1 }]]);
    // Where the picture was there is only paper now.
    const blank = p.prop(svg('0 0 40 56', queen()), mid, doorWide, doorTall, table);
    blank.style.zIndex = '5';
    blank.style.transformOrigin = '0 50%';
    track(blank, [[opens + 299, { o: 0, sx: 0.120 }], [opens + 1899, { o: 0 }], [opens + 1900, { o: 1 }, SOFT], [opens + 2300, { sx: 1 }]]);
    door.firstElementChild!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: opens + 1900, duration: 1, fill: 'both' });
    // Everybody holds it. Nobody blinks.
    const crowd = phone ? [{ paint: 0, x: -0.400 }, { paint: 1, x: 0.400 }] : [{ paint: 0, x: -0.420 }, { paint: 3, x: -0.310 }, { paint: 1, x: 0.310 }, { paint: 4, x: 0.420 }];
    for (const [index, { paint, x }] of crowd.entries()) for (const mood of ['scared', 'happy'] as const) { const size = h * 0.210; const head = p.prop(catSitSvg(paint, mood), mid + Math.max(-w / 2 + size * 0.450, Math.min(w / 2 - size * 0.450, x * Math.min(w, h * 2.200))), size * 1.9 * SITTING, size * 1.9, p.floor + size * 0.8); head.style.zIndex = '7'; const swap = opens + 900; if (mood === 'scared') track(head, [[200 + index * 100, { y: h * 0.300 }, OUT], [600 + index * 100, { y: 0 }], [4900, { s: 1 }, SOFT], [5400, { s: 1.120 }], [swap, { o: 1 }], [swap + 1, { o: 0 }]]); else track(head, [[swap, { o: 0, s: 1.120 }], [swap + 1, { o: 1 }, OUT], [swap + 200, { s: 0.950 }], ...range(6, (one): Key => [swap + 450 + one * 260 + index * 30, { s: 1, y: one % 2 ? 0 : -h * 0.030 }, SOFT])]); }
    // The queen of hearts, at home to nobody, going out.
    const { fur, line } = catCoat(5);
    const lady = p.prop(svg('0 0 60 90', `<path d="M42 78 C56 80 58 66 52 60" fill="none" stroke="${line}" stroke-width="6.500" stroke-linecap="round"/><path d="M42 78 C56 80 58 66 52 60" fill="none" stroke="#de8a3d" stroke-width="3.600" stroke-linecap="round"/><path d="M20 80 V87 M38 80 V87" stroke="${line}" stroke-width="9" stroke-linecap="round"/><path d="M20 80 V86 M38 80 V86" stroke="${fur}" stroke-width="5" stroke-linecap="round"/><path d="M20 42 C10 56 6 70 4 82 C18 87 42 87 56 82 C54 70 50 56 40 42 Z" fill="#c8303c" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><path d="M5 77 C20 83 40 83 55 77" fill="none" stroke="#fff" stroke-width="4"/><g transform="translate(20 54)">${SUITS[0]!.replace('#d8243c', '#ffd45c')}</g><path d="M18 46 C10 50 8 56 12 62 M42 46 C50 50 52 44 54 38" fill="none" stroke="${line}" stroke-width="8.500" stroke-linecap="round"/><path d="M18 46 C10 50 8 56 12 62 M42 46 C50 50 52 44 54 38" fill="none" stroke="${fur}" stroke-width="5" stroke-linecap="round"/><path d="M16 41 C24 48 36 48 44 41 L42 48 C34 53 26 53 18 48 Z" fill="#fff" stroke="${L}" stroke-width="2"/>${catFace(30, 27, 15, catCoat(5), 'happy')}<path d="M16 15 L13 -1 L23 6 L30 -5 L37 6 L47 -1 L44 15 C36 11 24 11 16 15 Z" fill="#ffd45c" stroke="${L}" stroke-width="2.200" stroke-linejoin="round"/><circle cx="30" cy="7" r="2.400" fill="#c8303c"/>`).replace('<svg ', '<svg overflow="visible" '), mid, doorTall * 0.560, doorTall * 0.840, table);
    lady.style.zIndex = '6';
    track(lady, [[opens + 350, { o: 0, s: 0.850 }], [opens + 450, { o: 1 }], ...range(6, (one): Key => [opens + 650 + one * 200, { x: (one + 1) * cardH * 0.090, y: (one % 2 ? 0 : -h * 0.012) + (one + 1) * h * 0.006, s: 0.850 + one * 0.060, r: one % 2 ? 3 : -3 }, SOFT]), [opens + 2050, { r: 0 }, SOFT], [opens + 2350, { r: 11, sy: 0.920 }, SOFT], [opens + 2750, { r: 0, sy: 1 }]]);
    p.say('drum-slap', 5000, 5150, 5300, 5450, 5600);
    p.say('squeak', opens + 100);
    p.say('trumpet', opens + 700);
    p.voice('meow1', opens + 2300, 1.100);
    p.say('tok', hearth[0] - 1000, opens + 2280);
  }],
  show: { shapes: ['heart', 'paper', 'clover'], colors: ['#d8243c', '#fff', '#ffd45c', '#2c2434'] },
};
export default day;
