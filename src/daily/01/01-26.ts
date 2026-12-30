/** Peanut Brittle Day: hot sugar sets over the board, and one tap cracks it; more sugar is pulled into a ribbon round the page. */
import { IN, OUT, SOFT, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { animate } from '../../ui/scenes';
import { catCoat, catHold } from '../../ui/pets';
import { SITTING, dressedCat } from '../../ui/season-kit';

const NUT = '<svg viewBox="0 0 30 30" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M8 20 C3 14 8 5 15 7 C22 8 27 13 23 20 C19 26 12 26 8 20 Z" fill="#c98a4a" stroke="#7a4314" stroke-width="1.6"/><path d="M11 18 C14 13 18 13 21 17" fill="none" stroke="#f0c58a" stroke-width="2" stroke-linecap="round"/></svg>';

const day: DayScene = {
  reload: [5000, (b) => {
    const [pour, tap] = [300, 3000];
    // Every square gets its own bit of the sheet, so that the sheet can break between any two of them.
    const seeds = range(11, () => ({ x: b.box.left + b.random() * b.box.width, y: b.box.top + b.random() * b.box.height, turn: (b.random() - 0.5) * 50, late: b.random() * 160 }));
    for (const tile of b.tiles) {
      const glaze = document.createElement('div');
      glaze.style.cssText = `position:absolute;inset:-1px;z-index:5;background:linear-gradient(135deg, #ffd98ae8, #e09a34f0 60%, #c8781ef0)`;
      if ((tile.row * 7 + tile.col * 5) % 4 === 0) glaze.innerHTML = NUT;
      tile.el.append(glaze);
      const near = Math.hypot(tile.dx, tile.dy) / Math.hypot(b.box.width / 2, b.box.height / 2);
      const wet = pour + 250 + near * 1200;
      track(glaze, [[wet, { o: 0 }], [wet + 260, { o: 1 }]]);
      const shard = seeds.reduce((best, seed) => (Math.hypot(tile.x - seed.x, tile.y - seed.y) < Math.hypot(tile.x - best.x, tile.y - best.y) ? seed : best));
      const [sx, sy] = [shard.x - b.mid.x, shard.y - b.mid.y];
      const far = Math.hypot(sx, sy) || 1;
      // The whole shard turns about its own middle.
      const place = (part: number, dx: number, dy: number) => {
        const rad = (shard.turn * part * Math.PI) / 180;
        const [ox, oy] = [tile.x - shard.x, tile.y - shard.y];
        return { x: ox * Math.cos(rad) - oy * Math.sin(rad) - ox + dx, y: ox * Math.sin(rad) + oy * Math.cos(rad) - oy + dy, r: shard.turn * part };
      };
      const gap = b.size * 0.5;
      const go = tap + 750 + shard.late;
      track(tile.el, [[tap, {}, OUT], [tap + 130, place(0.08, (sx / far) * gap, (sy / far) * gap)], [go, {}, IN], [go + 420, place(0.5, sx * 0.5, sy * 0.4 + b.box.height * 0.2)], [go + 900, place(1, sx, b.view.height + 80)]]);
    }
    const jug = Math.min(b.box.width * 0.46, 150);
    const pot = b.prop(svg('0 0 100 60', '<path d="M70 20 H112 V28 H70" fill="#33363b"/><path d="M8 12 H74 V44 C74 54 68 58 58 58 H22 C12 58 8 52 8 44 Z" fill="#b9c2c8" stroke="#3d464c" stroke-width="2.6"/><ellipse cx="41" cy="12" rx="33" ry="5" fill="#d98a2b" stroke="#3d464c" stroke-width="2.4"/>'), b.mid.x + jug * 0.5, Math.max(jug * 0.5, b.mid.y - jug), jug, jug * 0.6);
    held(b, pot, 1, [1.04, 0.4], -90, [[0, { x: b.view.width * 0.7 }, OUT], [pour, { x: 0 }], [pour + 250, { r: -38 }], [pour + 1250, {}], [pour + 1450, { r: 0 }, IN], [pour + 1800, { x: b.view.width * 0.8 }]]);
    const stream = b.prop('', b.mid.x + jug * 0.02, b.mid.y - jug * 0.42, 14, jug * 0.9, true);
    stream.style.cssText += ';border-radius:8px;transform-origin:50% 0;background:linear-gradient(90deg, #d98a2b, #ffcf6b);z-index:4';
    track(stream, [[pour + 230, { sy: 0 }], [pour + 380, { sy: 1 }], [pour + 1200, {}], [pour + 1350, { sx: 0 }]]);
    const shine = b.prop('', b.mid.x, b.mid.y, b.box.width * 0.3, b.box.height);
    shine.style.background = 'linear-gradient(100deg, transparent, #ffffffa0, transparent)';
    track(shine, [[2050, { x: -b.box.width * 0.35, o: 0 }], [2200, { o: 1 }], [2550, { x: b.box.width * 0.35 }], [2600, { o: 0 }]]);
    const size = Math.min(b.box.width * 0.4, 130);
    const hammer = b.prop(svg('0 0 100 60', '<path d="M30 26 H100 V36 H30 Z" fill="#8a5228" stroke="#4b2911" stroke-width="2.4"/><path d="M10 12 H32 V50 H10 Z" fill="#c4ccd2" stroke="#3d464c" stroke-width="2.6"/>'), b.mid.x + size * 0.36, b.mid.y - size * 0.24, size, size * 0.6);
    hammer.style.transformOrigin = '100% 50%';
    held(b, hammer, 1, [0.95, 0.52], -90, [[2350, { x: b.view.width * 0.7, r: 30 }, OUT], [2750, { x: 0, r: 40 }], [2880, { r: 48 }, IN], [tap, { r: -8 }], [tap + 160, { r: 14 }], [tap + 500, {}, IN], [tap + 850, { x: b.view.width * 0.8 }]]);
    b.say('bubble', 500, 900, 1300);
    b.say('tok', tap);
    b.say('crackle', tap + 30);
    b.say('clank', tap + 1100, tap + 1300);
  }],
  win: [8000, (p) => {
    p.sky('linear-gradient(#5a2f3c, #8c4a45)');
    const high = Math.min(p.room * 0.48, p.width * 0.3);
    const x = p.width / 2;
    const [w, h] = [p.width, p.room];
    const [left, right, top, low] = [w * 0.06, w * 0.94, h * 0.05, h * 0.93];
    const pull = 1200;
    // Two cats pull, and between them the sugar gets long and thin.
    const [near, far] = [high * 0.5, Math.min(w * 0.36, h * 0.8)];
    const rope = p.prop('<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10 C10 2 20 2 30 10 S50 18 60 10 S85 2 100 10" fill="none" stroke="#c8781e" stroke-width="13" stroke-linecap="round"/><path d="M0 10 C10 2 20 2 30 10 S50 18 60 10 S85 2 100 10" fill="none" stroke="#ffd98a" stroke-width="6" stroke-linecap="round"/></svg>', x, (far - high * 0.22) * 2, high * 0.2, p.floor - h * 0.05 - high * 0.34);
    rope.style.transformOrigin = '50% 50%';
    // From paw to paw: nearer the cat when it sits, farther out when it leans back.
    const long = (tugs: number, leans: boolean): number => (near + ((far - near) * tugs) / 3 - high * (leans ? 0.22 : 0.33)) / (far - high * 0.22);
    track(rope, [[400, { sx: long(0, false), s: 0 }], [600, { s: 1 }], ...range(3, (tug): Key[] => [[pull + tug * 700, { sx: long(tug, false), y: 0 }, SOFT], [pull + tug * 700 + 350, { sx: long(tug + 1, true), sy: 1 - tug * 0.25, y: -high * 0.06 }]]).flat(), [pull + 2400, { sx: long(3, false), y: 0 }], [pull + 2600, { o: 0 }]]);
    for (const side of [-1, 1] as const) {
      // The end of the sugar is in a paw.
      const paint = side < 0 ? 0 : 4;
      const drawing = dressedCat(paint, catHold(catCoat(paint), '', [[side < 0 ? 1 : -1, [25 - side * 21, 36]]]), 'happy', 'up', { front: side < 0 ? 'left' : 'right' });
      const cat = p.prop(drawing, x + side * near, high * SITTING, high, p.floor - h * 0.05);
      const keys: Key[] = [[0, { x: side * w * 0.7 }, OUT], [500, { x: 0 }]];
      range(3, (tug) => keys.push([pull + tug * 700, { r: 0 }, SOFT], [pull + tug * 700 + 350, { x: side * (far - near) * ((tug + 1) / 3), r: side * 13 }]));
      keys.push([pull + 2400, { r: 0 }], ...range(8, (beat): Key => [5000 + beat * 200, { y: beat % 2 ? -high * 0.1 : 0 }, SOFT]));
      track(cat, keys);
    }
    // Then it runs off, all the way round, and ties itself.
    const middle = w / 2;
    const path = `M${middle} ${low} H${left + 16} Q${left} ${low} ${left} ${low - 16} V${top + 16} Q${left} ${top} ${left + 16} ${top} H${right - 16} Q${right} ${top} ${right} ${top + 16} V${low - 16} Q${right} ${low} ${right - 16} ${low} H${middle}`;
    const frame = p.prop(svg(`0 0 ${w} ${h}`, `<path class="line" pathLength="1" stroke-dasharray="1 2" d="${path}" fill="none" stroke="#a85c14" stroke-width="15" stroke-linejoin="round"/><path class="line" pathLength="1" stroke-dasharray="1 2" d="${path}" fill="none" stroke="#ffcf6b" stroke-width="10" stroke-linejoin="round"/><path class="line" pathLength="1" stroke-dasharray="1 2" d="${path}" fill="none" stroke="#fff0c0" stroke-width="3" stroke-linejoin="round"/>`), middle, w, h, p.floor);
    for (const line of frame.querySelectorAll('.line')) animate(line, [{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], 3500, 2000, SOFT);
    const knot = Math.min(w * 0.3, h * 0.3);
    const bow = p.prop(svg('0 0 100 70', '<g stroke="#a85c14" stroke-width="3" stroke-linejoin="round"><path d="M46 36 L26 68 L36 62 L42 70 L54 40 Z M54 36 L74 68 L64 62 L58 70 L46 40 Z" fill="#f0b84a"/><path d="M50 30 C34 2 4 4 6 26 C8 46 36 44 50 32 Z M50 30 C66 2 96 4 94 26 C92 46 64 44 50 32 Z" fill="#ffcf6b"/><circle cx="50" cy="31" r="9" fill="#ffe2a0"/></g><path d="M16 20 C22 14 32 18 40 26 M84 20 C78 14 68 18 60 26" fill="none" stroke="#fff6d8" stroke-width="3" stroke-linecap="round"/>'), middle, knot, knot * 0.7, p.floor - h * 0.07 + knot * 0.38);
    bow.style.transformOrigin = '50% 45%';
    track(bow, [[5450, { s: 0, r: -20 }, 'cubic-bezier(0.2, 1.8, 0.4, 1)'], [5850, { s: 1, r: 0 }], [6200, {}, SOFT], [6500, { r: 4 }, SOFT], [6900, { r: -4 }, SOFT], [7300, { r: 0 }]]);
    p.say('twang', pull + 200, pull + 900, pull + 1600);
    p.say('swish', 3500, 4500);
    p.say('jingle', 5550);
    p.voice('purr', 6000);
  }],
  show: { shapes: ['spark', 'star', 'coin'], colors: ['#ffcf6b', '#e09a34', '#fff0c0', '#ffffff'], sounds: ['crackle'] },
};
export default day;
