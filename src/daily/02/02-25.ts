/** Let's All Eat Right Day: the tiles are vegetables on a pair of scales; a garden is sown, watered and picked while a cat holds its breath. */
import { IN, OUT, SOFT, cover, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const CARROT = '<path d="M15 9 C11 4 8 4 7 5 M15 9 C15 4 15 2 15 1 M15 9 C19 4 22 4 23 5" stroke="#4c9a3c" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M8 11 C10 7 20 7 22 11 C22 18 17 28 15 29 C13 28 8 18 8 11 Z" fill="#f08a2c" stroke="#8a4410" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 14 h5 M15 19 h4" stroke="#8a4410" stroke-width="1.3" stroke-linecap="round"/>';
const TOMATO = '<circle cx="15" cy="17" r="11.5" fill="#e04a34" stroke="#7a1c10" stroke-width="1.6"/><path d="M15 9 L8 7 M15 9 L22 7 M15 9 L11 13 M15 9 L19 13 M15 9 V3" stroke="#4c9a3c" stroke-width="2.6" stroke-linecap="round"/>';
const BROCCOLI = '<path d="M12 17 H18 L20 28 H10 Z" fill="#a9cf7a" stroke="#2f5a24" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 16 C1 10 6 6 9 7 C10 2 20 2 21 7 C25 6 29 11 26 16 C24 20 6 20 4 16 Z" fill="#4c9a3c" stroke="#2f5a24" stroke-width="1.6"/>';
const TURNIP = '<path d="M15 9 C12 3 8 3 7 4 M15 9 V2 M15 9 C18 3 22 3 23 4" stroke="#4c9a3c" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M4 16 C4 9 10 8 15 8 C20 8 26 9 26 16 C26 22 18 23 15 29 C12 23 4 22 4 16 Z" fill="#fff6ee" stroke="#6b3a5c" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 16 C4 9 10 8 15 8 C20 8 26 9 26 16 C20 18 10 18 4 16 Z" fill="#c96aa5"/>';
const GREENS = [CARROT, TOMATO, BROCCOLI, TURNIP];
const pick = (index: number): string => svg('0 0 30 30', GREENS[index % GREENS.length]!);
const BASKET = svg('0 0 100 60', `<path d="M4 8 H96 L86 56 Q85 58 82 58 H18 Q15 58 14 56 Z" fill="#d9a55c" stroke="#6b4218" stroke-width="3" stroke-linejoin="round"/><path d="M9 24 H91 M12 40 H88 M28 10 L32 56 M50 10 V56 M72 10 L68 56" stroke="#a5743a" stroke-width="3"/><path d="M2 5 H98 V13 H2 Z" fill="#e8bd7a" stroke="#6b4218" stroke-width="2.6" stroke-linejoin="round"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, top, bottom } = b.box;
    const pivot = { x: b.mid.x, y: top + height * 0.3 };
    const arm = width * 0.29;
    const hang = Math.min(height * 0.16, width * 0.3);
    const pan = width * 0.38;
    // Six lots, one side and then the other, and how far the beam tips after each.
    const tips = [-13, 4, -10, 8, -7, 0];
    const lot = (index: number) => 950 + index * 430;
    const level: [number, number][] = [[lot(0) + 500, 0], ...tips.flatMap((tip, index): [number, number][] => [[lot(index) + 700, tip], [lot(index) + (index < 5 ? 930 : 900), tip]])];
    const at = (side: number, tip: number) => ({ x: side * arm * (Math.cos((tip * Math.PI) / 180) - 1), y: side * arm * Math.sin((tip * Math.PI) / 180) });
    const pour = 4000;
    const leave = 4720;
    const basket = { wide: width * 0.44, foot: bottom - height * 0.02 };
    const deep = basket.wide * 0.6;
    for (const tile of b.tiles) {
      const turn = 150 + b.random() * 400;
      const veg = cover(tile, 'inset:-4%', pick(tile.row * 2 + tile.col * 3));
      track(veg, [[turn, { s: 0 }, OUT], [turn + 260, { s: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[turn + 40, { o: 1 }], [turn + 240, { o: 0 }]]);
      const side = tile.dx < 0 ? -1 : 1;
      const third = Math.min(2, Math.floor((tile.row / b.rows) * 3));
      const index = third * 2 + (side < 0 ? 0 : 1);
      const from = lot(index) + b.random() * 120;
      const spread = (b.random() + b.random() - 1) * pan * 0.4;
      const heap = (1 - Math.abs(spread) / (pan * 0.42)) * (0.3 + third * 0.45) * b.size * 0.9;
      const home = { x: pivot.x + side * arm + spread - tile.x, y: pivot.y + hang - b.size * 0.3 - heap - tile.y };
      const lands = lot(index) + 500;
      const ride = level.filter(([time]) => time >= lands).map(([time, tip]): Key => { const move = at(side, tip); return [time, { x: home.x + move.x, y: home.y + move.y }, SOFT]; });
      const before = at(side, index ? tips[index - 1]! : 0);
      const drop = basket.foot - deep * (0.35 + b.random() * 0.5) - tile.y;
      const last = pour + 60 + b.random() * 160;
      track(tile.el, [[from, { r: 0 }, OUT], [from + 160, { x: home.x * 0.4, y: home.y * 0.4 - b.size * 1.5, s: 0.8, r: side * 60 }, IN], [lands - 20, { x: home.x + before.x, y: home.y + before.y, s: 0.62, r: side * 110 }], ...ride, [last, { x: home.x, y: home.y }, IN], [last + 420, { x: pivot.x + side * width * 0.26 + spread * 0.8 - tile.x, y: drop, r: side * 230 }], [leave, {}, IN], [leave + 650, { x: pivot.x + side * width * 0.26 + spread * 0.8 - tile.x + side * b.view.width, o: 1 }]]);
    }
    const stand = b.prop('<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M46 6 H54 L57 184 H43 Z" fill="#c98a3c" stroke="#5c3a14" stroke-width="2.6"/><path d="M14 198 C14 186 30 182 50 182 C70 182 86 186 86 198 Z" fill="#c98a3c" stroke="#5c3a14" stroke-width="2.6"/></svg>', pivot.x, pivot.y + height * 0.2, width * 0.26, height * 0.42);
    track(stand, [[250, { y: -b.view.height }, OUT], [700, { y: 0 }], [leave - 200, {}, IN], [leave + 400, { y: -b.view.height }]]);
    const beam = b.prop('<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 10 C50 2 80 4 100 4 C120 4 150 2 196 10 C150 14 120 16 100 16 C80 16 50 14 4 10 Z" fill="#e8b65c" stroke="#5c3a14" stroke-width="2.4"/><circle cx="100" cy="10" r="6" fill="#fff3c4" stroke="#5c3a14" stroke-width="2"/></svg>', pivot.x, pivot.y, arm * 2.06, 20);
    track(beam, [[250, { y: -b.view.height }, OUT], [700, { y: 0 }], ...level.map(([time, tip]): Key => [time, { r: tip }, SOFT]), [leave - 200, {}, IN], [leave + 400, { y: -b.view.height }]]);
    for (const side of [-1, 1]) {
      const dish = b.prop('<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0 L6 46 M50 0 L94 46" stroke="#5c3a14" stroke-width="1.8"/><path d="M2 45 H98 C92 57 72 59 50 59 C28 59 8 57 2 45 Z" fill="#e8b65c" stroke="#5c3a14" stroke-width="2.4" stroke-linejoin="round"/></svg>', pivot.x + side * arm, pivot.y + hang * 0.56, pan, hang * 1.12);
      dish.style.transformOrigin = '50% 0';
      track(dish, [[250, { y: -b.view.height }, OUT], [700, { y: 0 }], ...level.map(([time, tip]): Key => [time, at(side, tip), SOFT]), [pour, { x: 0, y: 0 }, OUT], [pour + 200, { r: side * -34 }], [pour + 420, {}, SOFT], [pour + 600, { r: 0 }], [leave - 100, {}, IN], [leave + 400, { y: -b.view.height }]]);
      const crate = b.prop(BASKET, pivot.x + side * width * 0.26, basket.foot - deep / 2, basket.wide, deep);
      track(crate, [[3000, { x: side * b.view.width }, OUT], [3600, { x: 0 }], [pour + 400, { sy: 1 }], [pour + 480, { sy: 0.9 }], [pour + 580, { sy: 1 }], [leave, {}, IN], [leave + 650, { x: side * b.view.width }]]);
    }
    b.say('clank', 600);
    b.say('tok', ...range(6, (index) => lot(index) + 480));
    b.say('rumble', pour + 200);
    b.say('whoosh', leave + 100);
  }],
  win: [9200, (p) => {
    p.sky('linear-gradient(#bfe6f5, #f3f6d9)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V14 C120 2 280 2 400 14 V100 Z" fill="#8fc46a"/></svg>', mid, w, h * 0.5);
    const high = Math.min(h * 0.3, w * 0.4);
    // One breath: in, held for as long as it takes, and out.
    const [breath, out] = [650, 7000];
    const cat = p.cat(5, mid, high, p.floor - h * 0.4, '<path d="M4 9 C14 13 36 13 46 9 C42 5 36 5 35 4 C34 -6 16 -6 15 4 C14 5 8 5 4 9 Z" fill="#f0cf7a" stroke="#8a6420" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 4 C22 7 28 7 35 4" stroke="#d9583a" stroke-width="2.6" fill="none"/>');
    track(cat, [[breath, { sx: 1, sy: 1 }, SOFT], [breath + 650, { sx: 1.2, sy: 1.14 }], ...range(20, (beat): Key => [2400 + beat * 220, { x: beat % 2 ? 1 + beat * 0.08 : -1 - beat * 0.08 }]), [out, { x: 0 }, OUT], [out + 350, { sx: 0.96, sy: 0.8 }, SOFT], [out + 900, { sx: 1, sy: 1 }]]);
    const rows = 3;
    const bed = { top: p.floor - h * 0.35, step: h * 0.11 };
    const count = Math.max(6, Math.min(13, Math.round(w / (h * 0.17))));
    const each = (w * 0.92) / count;
    const plant = Math.min(each * 0.92, h * 0.14);
    const cart = { from: 5000, to: 6500 };
    const box = Math.min(w * 0.36, h * 0.46);
    for (const row of range(rows, (index) => index)) {
      const foot = bed.top + (row + 1) * bed.step;
      p.prop('<svg viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M4 28 C0 12 20 6 40 6 H360 C380 6 400 12 396 28 Z" fill="#8a5c38"/><path d="M20 16 H380" stroke="#6b4426" stroke-width="4"/></svg>', mid, w * 0.98, bed.step * 0.62, foot);
      for (const col of range(count, (index) => index)) {
        const x = mid + (col - (count - 1) / 2) * each;
        const part = x / w;
        const sown = 1450 + part * 700 + row * 60;
        const seed = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><ellipse cx="5" cy="5" rx="3" ry="4.5" fill="#4a3018"/></svg>', x, 9, 9, foot - bed.step * 0.3);
        track(seed, [[sown - 420, { x: mid - x, y: -(foot - p.floor + h * 0.56), o: 0 }], [sown - 410, { o: 1 }, OUT], [sown - 220, { x: (mid - x) * 0.4, y: -h * 0.38 }, IN], [sown, { x: 0, y: 0 }], [sown + 160, { o: 0 }]]);
        // The can comes back from the right, and what it has passed grows.
        const wet = 2500 + (1 - part) * 1300 + row * 70;
        const root = p.prop(svg('0 0 30 30', '<path d="M15 30 V16 M15 20 C8 20 5 14 5 11 C12 11 15 15 15 20 Z M15 17 C22 17 25 11 25 8 C18 8 15 12 15 17 Z" fill="#6fbf4a" stroke="#3a7a28" stroke-width="1.8" stroke-linejoin="round"/>'), x, plant * 0.8, plant * 0.8, foot - bed.step * 0.35);
        track(root, [[wet, { s: 0 }, OUT], [wet + 300, { s: 1.1 }], [wet + 700, {}, SOFT], [wet + 850, { s: 0, o: 0 }]]);
        const veg = p.prop(pick(row + col * (row === 1 ? 3 : 1)), x, plant, plant, foot - bed.step * 0.25);
        const got = cart.from + part * (cart.to - cart.from) * 0.72 + row * 50;
        const toX = mid - box * 0.08 + (p.random() - 0.5) * box * 0.62 - x;
        const toY = p.floor - h * 0.03 - box * (0.38 + p.random() * 0.14) - (foot - bed.step * 0.25);
        track(veg, [[wet + 650, { s: 0 }, OUT], [wet + 900, { s: 1.18 }, SOFT], [wet + 1050, { s: 1 }], [Math.max(got, wet + 1080), {}, OUT], [got + 260, { x: toX * 0.2, y: -h * 0.3, r: 120 }, IN], [Math.max(got + 640, cart.to + 40), { x: toX, y: toY, r: 200 + p.random() * 200, s: 0.85 }], [out + 200, {}, OUT], [out + 380, { y: toY - h * 0.05 }, IN], [out + 560, { y: toY }]]);
      }
    }
    const can = Math.min(w * 0.26, h * 0.26);
    const sky = p.floor - h * 0.52;
    const water = p.prop(svg('0 0 100 70', '<path d="M34 22 H78 L82 64 H30 Z" fill="#5c9ad4" stroke="#24446b" stroke-width="3" stroke-linejoin="round"/><path d="M32 50 L10 22" stroke="#24446b" stroke-width="10"/><path d="M32 50 L10 22" stroke="#5c9ad4" stroke-width="5"/><path d="M2 26 L16 12 L18 24 L10 30 Z" fill="#8fbfe8" stroke="#24446b" stroke-width="2.6" stroke-linejoin="round"/><path d="M78 28 C100 26 98 58 82 56 M40 22 C44 4 70 4 72 22" fill="none" stroke="#24446b" stroke-width="4"/>'), mid, can, can * 0.7, sky);
    track(water, [[2150, { x: w * 0.9, r: 0 }, OUT], [2450, { x: w * 0.5, r: -26 }], [3800, { x: -w * 0.42 }, IN], [4200, { x: -w }]]);
    // Somebody tall has it by the handle.
    const { fur, line } = catCoat(1);
    const long = sky;
    const arm = p.prop(`<div style="position:absolute;inset:0;transform:rotate(180deg)">${reach(fur, line, (40 * long) / (can * 0.4))}</div>`, mid, can * 0.4, long, sky - can * 0.52);
    track(arm, [[2150, { x: w * 0.9 }, OUT], [2450, { x: w * 0.5 }], [3800, { x: -w * 0.42 }, IN], [4200, { x: -w }]]);
    range(46, (index) => {
      const part = index / 45;
      const x = w * (1 - part * 0.96) - can * 0.42;
      const at = 2450 + part * 1320;
      const wet = p.prop('<svg viewBox="0 0 10 14" aria-hidden="true"><path d="M5 1 C8 6 9 8 9 10 C9 12.5 7 13.5 5 13.5 C3 13.5 1 12.5 1 10 C1 8 2 6 5 1 Z" fill="#5cb4ec"/></svg>', x + (p.random() - 0.5) * can * 0.3, 8, 11, sky);
      track(wet, [[at, { o: 0 }], [at + 10, { o: 1 }, IN], [at + 420, { y: h * (0.24 + p.random() * 0.26) }], [at + 430, { o: 0 }]]);
    });
    // All of it into one barrow.
    const barrow = p.prop(svg('0 0 120 80', '<path d="M92 34 L118 18" stroke="#6b3a14" stroke-width="6" stroke-linecap="round"/><path d="M12 22 H98 L84 58 H30 Z" fill="#d9483a" stroke="#6b1810" stroke-width="3" stroke-linejoin="round"/><path d="M80 56 L88 76" stroke="#6b3a14" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="64" r="14" fill="#f0e2c4" stroke="#3a3028" stroke-width="5"/><circle cx="32" cy="64" r="3" fill="#3a3028"/>'), mid, box, box * 0.667, p.floor - h * 0.01);
    track(barrow, [[cart.from - 300, { x: -w }, SOFT], [cart.to - 200, { x: 0 }], [out + 200, {}, OUT], [out + 380, { y: -h * 0.02 }, IN], [out + 560, { y: 0 }]]);
    // And out.
    range(7, (index) => {
      const puff = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#ffffff" opacity="0.85"/></svg>', mid + high * 0.05, high * 0.24, high * 0.24, p.floor - h * 0.4 - high * 0.42);
      track(puff, [[out + index * 60, { s: 0.2, o: 0 }], [out + 20 + index * 60, { o: 1 }, OUT], [out + 750 + index * 60, { x: (index % 2 ? 1 : -1) * w * (0.08 + index * 0.04), y: -h * 0.02 * (index % 3), s: 1.5, o: 0 }]]);
    });
    p.say('gust', breath);
    p.say('rattle', 1700);
    p.say('splash', 2600, 3200);
    p.say('pop', ...range(8, (index) => 3200 + index * 210));
    p.say('hop', ...range(6, (index) => cart.from + 200 + index * 220));
    p.say('whoosh', out);
    p.voice('meow2', out + 700);
  }],
  show: { shapes: ['leaf', 'flower', 'star'], colors: ['#6fbf4a', '#f08a2c', '#e04a34', '#c96aa5'] },
};
export default day;
