/** Eat Outside Day: a grill is lit under the board, the tiles are turned once, and served; a table is carried through the door, then the lamp, the piano, and at last the house stands empty. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';
import { IN_OPEN, TREATS, bitesHeard, eatTreat, treatInPaw, treatSvg } from '../../ui/treats';

const L = '#34241c';
const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [lights, sizzles, turns, serves] = [150, 700, 1900, 3300];
    const coals = b.prop(`${range(24, (one) => `<div style="position:absolute;left:${(((one * 0.755) % 1) * 90).toFixed(1)}%;top:${(((one * 0.570) % 1) * 92).toFixed(1)}%;width:15%;height:${((width / height) * 12).toFixed(1)}%;border-radius:45% 55% 50% 60%;background:radial-gradient(#ffc83c, #e8502c 60%, #5c1c14)"></div>`).join('')}<div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg, #8c949c 0 4px, transparent 4px ${(b.size * 0.500).toFixed(1)}px)"></div>`, b.mid.x, b.mid.y, width, height, true);
    coals.style.cssText += ';background:#3c1814;border-radius:8px;overflow:hidden;z-index:1';
    track(coals, [[lights, { o: 0 }], [lights + 500, { o: 1 }], [4600, { o: 1 }], [5200, { o: 0 }]]);
    const plates = width / height > 0.900 ? 4 : 3;
    const plateY = bottom - Math.min(width / plates, 150) * 0.450;
    for (const tile of b.tiles) {
      const own = b.random();
      const wave = ((tile.row + tile.col) / (b.rows + b.cols)) * 700;
      const kind = (tile.row * 2 + tile.col) % 3;
      // Corn, courgette, pepper; raw on one side, and on the other as it should be.
      const colors = ['#ffd84c', '#a4d06c', '#f0644c'][kind]!;
      const raw = cover(tile, `inset:3px;border-radius:26%;background:${colors};box-shadow:inset 0 0 0 1.500px #00000040`);
      const done = cover(tile, `inset:3px;border-radius:26%;background:repeating-linear-gradient(60deg, transparent 0 ${(b.size * 0.160).toFixed(1)}px, #4c2010 ${(b.size * 0.160).toFixed(1)}px ${(b.size * 0.250).toFixed(1)}px), ${colors};box-shadow:inset 0 0 0 1.500px #00000060;filter:saturate(1.200) brightness(0.900)`);
      const at = turns + wave + own * 80;
      track(raw, [[lights + 200 + wave * 0.500, { s: 0.500, o: 0 }], [lights + 450 + wave * 0.500, { s: 1, o: 1 }], [at + 169, { o: 1 }], [at + 170, { o: 0 }]]);
      track(done, [[at + 169, { o: 0 }], [at + 170, { o: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: lights + 200 + wave * 0.500, duration: 200, fill: 'both' }));
      const plate = (tile.row + tile.col * 2) % plates;
      const px = left + (plate + 0.500) * (width / plates);
      const go = serves + 100 + own * 750;
      track(tile.el, [[sizzles + own * 300, { y: 0 }], ...range(4, (one): Key => [sizzles + 350 + own * 300 + one * 110, { y: one % 2 ? 0 : -1.500 }]), [at, { y: 0, sy: 1 }, OUT], [at + 170, { y: -b.size * 0.900, sy: 0.050 }, IN], [at + 340, { y: 0, sy: 1 }], [go, { x: 0, y: 0, r: 0 }, SOFT], [go + 260, { x: (px - tile.x) * 0.500, y: (plateY - tile.y) * 0.500 - height * 0.160, r: own * 180 }, SOFT], [go + 520, { x: px - tile.x + (own - 0.500) * (width / plates) * 0.500, y: plateY - tile.y - own * b.size * 1.500 - b.size * 0.200, s: 0.800, r: own * 360 }], [4850, {}, IN], [5450, { y: plateY - tile.y - own * b.size * 1.500 + b.view.height * 0.700 }]]);
    }
    for (const plate of range(plates, (index) => index)) { const wide = Math.min((width / plates) * 0.960, 200); const dish = b.prop(svg('0 0 100 40', `<ellipse cx="50" cy="20" rx="48" ry="17" fill="#fff" stroke="${L}" stroke-width="2.600"/><ellipse cx="50" cy="18" rx="32" ry="10" fill="#dcecf4" stroke="#a4bccc" stroke-width="1.800"/>`), left + (plate + 0.500) * (width / plates), plateY + b.size * 0.200, wide, wide * 0.400); dish.style.zIndex = '3'; track(dish, [[serves - 500 + plate * 90, { y: b.view.height * 0.600 }, OUT], [serves - 50 + plate * 90, { y: 0 }], [4850, { y: 0 }, IN], [5450, { y: b.view.height * 0.700 }]]); }
    for (const tile of b.tiles) tile.el.style.zIndex = '4';
    // A turkey leg and a fish are on the grill too, and go on two of the plates (owner, 2027-01-01).
    for (const [index, treat] of TREATS.entries()) {
      const wide = Math.min(b.size * 2, width * 0.2);
      const [x, y] = [left + width * (index ? 0.7 : 0.28), top + height * (index ? 0.3 : 0.42)];
      const food = b.prop(treatSvg(treat).replace('<svg ', '<svg style="display:block;width:100%;height:100%" '), x, y, wide, wide * (110 / 60), true);
      food.style.zIndex = '5';
      const plate = index ? plates - 1 : 0;
      const [px, go, lie] = [left + (plate + 0.500) * (width / plates), serves + 250 + index * 200, index ? 62 : -58];
      const down = { x: px - x, y: plateY - b.size * 0.200 - y };
      track(food, [[lights + 300, { s: 0.500, o: 0, r: lie }], [lights + 600, { s: 1, o: 1 }], [turns + 300, { y: 0, sy: 1 }, OUT], [turns + 480, { y: -b.size, sy: 0.100 }, IN], [turns + 660, { y: 0, sy: 1 }], [go, { x: 0, y: 0, r: lie }, SOFT], [go + 260, { x: down.x * 0.500, y: down.y * 0.500 - height * 0.160 }, SOFT], [go + 520, { ...down, r: index ? 78 : -78, s: 0.850 }], [4850, {}, IN], [5450, { y: down.y + b.view.height * 0.700 }]]);
    }
    for (const one of range(12, (index) => index)) { const smoke = b.prop(svg('0 0 40 40', '<path d="M20 38 C6 30 34 22 18 12 C14 8 18 4 22 2" fill="none" stroke="#c8c4bc" stroke-width="5" stroke-linecap="round"/>'), left + ((one * 0.755) % 1) * width, top + (0.200 + ((one * 0.570) % 1) * 0.750) * height, b.size * 1.600); smoke.style.zIndex = '6'; const at = sizzles + one * 200; track(smoke, [[at, { y: 0, o: 0 }], [at + 200, { o: 0.800 }], [at + 1000, { y: -b.size * 2.500, x: b.size * 0.300, o: 0 }]]); }
    b.say('burner', lights + 100);
    b.say('crackle', sizzles, sizzles + 700, turns + 300, turns + 900);
    b.say('swish', turns + 150, turns + 500);
    b.say('clank', serves, serves + 100);
    b.voice('purr', 4300, 1, 0.500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f8a47c, #ffe0ac 75%)');
    const night = p.sky('linear-gradient(#1c2c5c, #6c5c94 75%)');
    night.style.zIndex = '0';
    const dark = 7000;
    track(night, [[dark, { o: 0 }, SOFT], [dark + 1300, { o: 1 }]]);
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    p.prop(`<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 C30 0 70 0 100 4 V20 H0 Z" fill="#7cb45c"/></svg>`, mid, w * 1.010, h * 0.240).style.zIndex = '1';
    const lawn = p.floor - h * 0.130;
    const front = p.floor - h * 0.030;
    // One room, one door, and a window that tells what is still inside.
    const houseTall = h * (phone ? 0.500 : 0.640);
    const houseX = phone ? w * 0.300 : mid - Math.min(w * 0.330, h * 0.780);
    const houseWide = houseTall * 1.050;
    p.prop(svg('0 0 210 200', `<path d="M150 40 V8 H172 V58" fill="#c86c54" ${S}/><path d="M22 84 H188 V197 H22 Z" fill="#fff0d0" ${S}/><path d="M4 90 L105 12 L206 90 Z" fill="#c8504c" ${S}/><path d="M40 104 H112 V156 H40 Z" fill="#ffdc8c" ${S}/><path d="M130 112 H176 V197 H130 Z" fill="#5c3c2c" ${S}/><circle cx="105" cy="60" r="12" fill="#ffdc8c" ${S}/>`), houseX, houseWide, houseTall, lawn).style.zIndex = '2';
    const unit = houseTall / 200;
    const inX = (x: number) => houseX + (x - 105) * unit;
    const inY = (y: number) => lawn - houseTall + y * unit;
    const doorX = inX(153);
    // The lawn is laid for all, from the right to the left.
    const [x0, x1] = phone ? [w * 0.480, w * 0.960] : [doorX + h * 0.200, Math.min(w * 0.970, mid + h * 1.050)];
    const lawnAt = (part: number) => x0 + (x1 - x0) * part;
    const T = {
      table: svg('0 0 140 70', `<path d="M20 20 V68 M120 20 V68" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M20 20 V67 M120 20 V67" stroke="#b87c4c" stroke-width="5" stroke-linecap="round"/><path d="M4 10 H136 V22 H4 Z" fill="#fff" ${S}/><path d="M4 22 L14 36 L24 22 L34 36 L44 22 L54 36 L64 22 L74 36 L84 22 L94 36 L104 22 L114 36 L126 22 Z" fill="#e85c5c" ${S}/>`),
      lamp: svg('0 0 60 130', `<path d="M30 40 V122" stroke="${L}" stroke-width="5"/><path d="M12 126 H48 L42 118 H18 Z" fill="#7c4c2c" ${S}/><path d="M16 4 H44 L56 44 H4 Z" fill="#fff0a4" ${S}/>`),
      piano: svg('0 0 120 100', `<path d="M8 8 H112 V56 H8 Z" fill="#7c4424" ${S}/><path d="M22 18 H98 V44 H22 Z" fill="#9c5c34" stroke="${L}" stroke-width="2"/><path d="M2 54 H118 V68 H2 Z" fill="#fff" ${S}/><path d="M14 54 V62 M24 54 V62 M42 54 V62 M52 54 V62 M62 54 V62 M80 54 V62 M90 54 V62 M106 54 V62" stroke="${L}" stroke-width="5"/><path d="M8 68 H20 V97 H8 Z M100 68 H112 V97 H100 Z" fill="#7c4424" ${S}/><path d="M38 72 H82 V92 H38 Z" fill="#5c3018" stroke="${L}" stroke-width="2"/>`),
      picture: svg('0 0 70 60', `<path d="M3 3 H67 V57 H3 Z" fill="#a4d4ec" stroke="#c8943c" stroke-width="6"/><path d="M8 50 L26 26 L38 42 L48 32 L62 50 Z" fill="#6ca45c"/>`),
    };
    const size = h * (phone ? 0.180 : 0.230);
    const moves = [
      { thing: T.table, tw: size * 1.450, th: size * 0.725, to: 0.500, at: 700, paints: [0, 1], in: { x: 78, y: 156, s: 0.420 } },
      { thing: T.lamp, tw: size * 0.480, th: size * 1.040, to: 0.120, at: 2500, paints: [5], in: { x: 52, y: 156, s: 0.420 } },
      { thing: T.piano, tw: size * 1.000, th: size * 0.833, to: 0.920, at: 4100, paints: [3, 2], in: { x: 98, y: 156, s: 0.360 } },
    ];
    const order = phone ? { table: 0.500, lamp: 0.080, piano: 0.950 } : { table: 0.460, lamp: 0.060, piano: 0.900 };
    for (const [index, { thing, tw, th, at, paints, in: inside }] of moves.entries()) {
      const targetX = lawnAt([order.table, order.lamp, order.piano][index]!);
      // First it leaves the window; then it comes through the door, on somebody's back.
      const small = p.prop(thing, inX(inside.x), tw * inside.s, th * inside.s, inY(inside.y));
      small.style.zIndex = '3';
      track(small, [[at - 350, { x: 0, o: 1 }, IN], [at - 60, { x: houseTall * 0.120, o: 0 }]]);
      const ms = 1500;
      const from = doorX - targetX;
      const load = p.prop(thing, targetX, tw, th, front - h * 0.030);
      load.style.zIndex = index === 1 ? '4' : '5';
      load.style.transformOrigin = '50% 100%';
      const lift = size * 0.420;
      track(load, [[at, { x: from, y: -h * 0.070 - lift, s: 0.500, o: 0 }], [at + 60, { o: 1 }], ...range(8, (one): Key => { const part = (one + 1) / 8; return [at + part * ms, { x: from * (1 - part), y: -h * 0.070 * (1 - part) - lift - (one % 2 ? 0 : h * 0.012), s: Math.min(1, 0.500 + part * 1.200), r: one % 2 ? 2 : -2 }]; }), [at + ms + 180, { y: 0, r: 0 }, OUT], [at + ms + 260, { sy: 0.940 }, SOFT], [at + ms + 380, { sy: 1 }]]);
      for (const [who, paint] of paints.entries()) {
        const cat = p.prop(sideSvg(paint).replace('<svg ', '<svg style="display:block;width:100%;height:100%" '), targetX + (paints.length > 1 ? (who ? 0.280 : -0.280) * tw : 0), size, size * 0.600, front - h * 0.030);
        cat.style.zIndex = '5';
        track(cat, [[at, { x: from, y: -h * 0.070, s: 0.500, o: 0 }], [at + 60, { o: 1 }], ...range(8, (one): Key => { const part = (one + 1) / 8; return [at + part * ms, { x: from * (1 - part), y: -h * 0.070 * (1 - part) - (one % 2 ? h * 0.008 : 0), s: Math.min(1, 0.500 + part * 1.200), r: one % 2 ? 2 : -2 }]; }), [at + ms + 120, { sy: 0.700 }], [at + ms + 200, { sy: 0.700, o: 1 }], [at + ms + 380, { o: 0 }]]);
      }
      p.say('scuttle', at, at + 700);
      p.say(index === 2 ? 'boom' : 'thud', at + ms + 180);
    }
    // The picture goes by itself; it was only hung on a nail.
    const nail = p.prop(T.picture, inX(76), size * 0.300, size * 0.257, inY(132));
    nail.style.zIndex = '3';
    track(nail, [[5300, { r: 0 }, OUT], [5500, { r: 30 }, IN], [5900, { y: size * 0.500, o: 1 }], [5901, { o: 0 }]]);
    // Now there is a light on the lawn, and in the window none.
    const out = p.prop('', inX(76), 72 * unit, 52 * unit, inY(156));
    out.style.cssText += ';background:#3c4468;z-index:4';
    track(out, [[dark - 500, { o: 0 }], [dark - 200, { o: 0.900 }]]);
    p.prop(svg('0 0 72 52', `<path d="M36 0 V52 M0 26 H72" stroke="${L}" stroke-width="3"/>`), inX(76), 72 * unit, 52 * unit, inY(156)).style.zIndex = '4';
    const lampX = lawnAt(order.lamp);
    const glow = p.prop('', lampX, h * 0.700, h * 0.700, front + h * 0.050);
    glow.style.cssText += ';background:radial-gradient(circle, #fff0a4b0, #fff0a400 65%);z-index:4';
    track(glow, [[dark - 100, { o: 0 }], [dark, { o: 1 }]]);
    // And they sit down.
    const guests = phone ? [{ paint: 0, x: 0.300 }, { paint: 1, x: 0.680 }] : [{ paint: 0, x: 0.270 }, { paint: 1, x: 0.390 }, { paint: 5, x: 0.530 }, { paint: 2, x: 0.650 }];
    const sit = size * 1.050;
    const tableTop = front - h * 0.030 - size * 0.620;
    const eaters = guests.length > 2 ? [1, 3] : [1]; for (const [index, { paint, x }] of guests.entries()) { const treat = eaters.includes(index) ? TREATS[eaters.indexOf(index)] : undefined; const fork = '<path d="M41 44 V22 M38 14 V20 C38 24 44 24 44 20 V14 M41 14 V22" fill="none" stroke="#34241c" stroke-width="2.400" stroke-linecap="round"/>'; const cat = p.prop(catSitSvg(paint, 'happy', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M16 34 C22 40 28 40 34 34 L32 46 L25 50 L18 46 Z" fill="#fff" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/>${treat ? treatInPaw(catCoat(paint), treat, IN_OPEN) : catHold(catCoat(paint), fork, [[1, [41, 36]]])}</svg>`), lawnAt(x), sit * 0.780, sit, front - h * 0.060); cat.style.zIndex = '4'; const at = 6100 + index * 160; if (treat) { const bites = [7400 + index * 120, 8600 + index * 120]; eatTreat(cat, bites, 10000); p.say('chomp', ...bitesHeard(bites)); } track(cat, [[at, { y: h * 0.020, s: 0.300, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 260, { y: -h * 0.040, s: 1.050 }, IN], [at + 420, { y: 0, s: 1 }], ...range(8, (one): Key => [at + 800 + one * 310, { r: one % 2 ? 4 : -4 }, SOFT])]); }
    const dinner = p.prop(svg('0 0 120 40', `<ellipse cx="60" cy="31" rx="38" ry="7" fill="#fff" ${S}/><path d="M34 28 C34 8 86 8 86 28 Z" fill="#c87434" ${S}/><path d="M44 18 q6 -4 12 -4 M66 14 q6 1 11 6" fill="none" stroke="#f0b47c" stroke-width="3" stroke-linecap="round"/><path d="M6 36 V22 C2 14 18 14 14 22 V36 Z M106 36 V22 C102 14 118 14 114 22 V36 Z" fill="#a4d4ec" ${S}/>`), lawnAt(order.table), size * 1.050, size * 0.350, tableTop + size * 0.030);
    dinner.style.zIndex = '6';
    track(dinner, [[6500, { y: -h * 0.400, o: 0 }], [6501, { o: 1 }, IN], [6850, { y: 0 }, OUT], [6950, { sy: 0.850 }, SOFT], [7080, { sy: 1 }]]);
    for (const one of range(phone ? 12 : 24, (index) => index)) { const star = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 L12 8 L19 10 L12 12 L10 19 L8 12 L1 10 L8 8 Z" fill="#fff8d0"/></svg>', w * ((one * 0.755) % 1), h * 0.030, h * 0.030, p.floor - h * (0.600 + ((one * 0.570) % 1) * 0.360)); star.style.zIndex = '1'; track(star, [[dark + 500 + one * 45, { o: 0, s: 0.300 }], [dark + 850 + one * 45, { o: 1, s: 1 }]]); }
    p.voice('trill1', 500);
    p.say('tok', 5300);
    p.say('clank', 6850);
    p.say('jingle', 7300);
    p.voice('purr', 8200);
  }],
  show: { shapes: ['star', 'leaf', 'heart'], colors: ['#fff0a4', '#e85c5c', '#7cb45c', '#fff'] },
};
export default day;
