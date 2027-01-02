/** Respect Your Cat Day: the tiles draw back in two halves and bow as one cat walks slowly down the middle; a cat is carried in on a cushion, looks at the throne, and chooses the box it came in. */
import { IN, OUT, SOFT, dogSide, range, svg, track, walk, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const aisle = Math.min(width * 0.46, 220);
    const [from, to] = [1300, 4500];
    const small = Math.min(width * 0.18, height * 0.16);
    // A carpet between them, all the way down.
    const carpet = b.prop('', b.mid.x, b.mid.y, aisle * 0.7, height * 1.02, true);
    carpet.style.cssText += ';background:linear-gradient(90deg, #ffd45c 0 5%, #b0243f 5% 95%, #ffd45c 95%);transform-origin:50% 0';
    track(carpet, [[600, { sy: 0 }, SOFT], [1250, { sy: 1 }], [4850, {}, IN], [5300, { sy: 0, y: height }]]);
    const passes = (y: number) => from + ((y - top) / height) * (to - from);
    for (const tile of b.tiles) {
      const side = tile.dx < 0 || (tile.dx === 0 && tile.row % 2) ? -1 : 1;
      // As narrow as they can make themselves.
      const room = (width / 2 - aisle / 2) / (width / 2);
      const x = side * (aisle / 2 + Math.abs(tile.dx) * room) - tile.dx;
      const at = 450 + (tile.row / b.rows) * 250;
      const bow = passes(tile.y) - 330 + (Math.abs(tile.dx) / width) * 260;
      const leave = 4750 + (tile.row / b.rows) * 200;
      tile.el.style.transformOrigin = '50% 100%';
      track(tile.el, [[at, { x: 0, sx: 1 }, SOFT], [at + 450, { x, sx: room * 0.96 }], [Math.max(bow, at + 460), { r: 0, sy: 1 }, OUT], [Math.max(bow, at + 460) + 240, { r: -side * 13, sy: 0.55 }], [Math.max(bow, at + 460) + 720, {}, SOFT], [Math.max(bow, at + 460) + 950, { r: 0, sy: 1 }], [Math.max(leave, bow + 960), {}, IN], [5550, { x: x + side * b.view.width * 0.75 }]]);
    }
    const size = small;
    const cat = b.prop(catSitSvg(MOWZER, 'happy').replace(/<\/svg>$/, '<path d="M13 9 L11 -5 L18 1 L25 -8 L32 1 L39 -5 L37 9 Z" fill="#ffd045" stroke="#8a6414" stroke-width="1.8" stroke-linejoin="round"/></svg>'), b.mid.x, top, size * 0.78, size);
    cat.style.zIndex = '4';
    cat.style.transformOrigin = '50% 100%';
    const steps = 14;
    // It is nearer with every step, and in no hurry.
    track(cat, [[from - 300, { y: -size * 0.6, o: 0, s: 0.8 }], [from, { o: 1 }], ...range(steps, (step): Key => { const part = (step + 1) / steps; return [from + part * (to - from), { y: -size * 0.6 + part * (height + size * 0.2), s: 0.8 + part * 0.9, r: step % 2 ? 4 : -4 }, SOFT]; }), [4850, { r: 0 }, IN], [5450, { y: b.view.height, s: 2.1 }]]);
    b.say('trumpet', 700);
    b.say('snare', 1300, 2350, 3400);
    b.say('swish', 500, 4850);
    b.voice('meow4', 4350);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#5c3a6b, #8a5c8a)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const foot = p.floor - h * 0.07;
    // A hall with banners, a floor of stone, a carpet up to the throne.
    const arches = Math.max(3, Math.round(w / (h * 0.42)));
    for (const index of range(arches, (one) => one)) {
      p.prop('<svg viewBox="0 0 60 120" preserveAspectRatio="none" aria-hidden="true"><path d="M8 120 V40 C8 6 52 6 52 40 V120 Z" fill="#f6d9a0" opacity="0.4"/><path d="M8 120 V40 C8 6 52 6 52 40 V120" fill="none" stroke="#3f2850" stroke-width="3"/></svg>', ((index + 0.5) / arches) * w, (w / arches) * 0.8, h * 0.52, p.floor - h * 0.2);
    }
    p.prop('', mid, w, h * 0.21).style.background = 'repeating-linear-gradient(90deg, #00000022 0 2px, transparent 2px 80px), linear-gradient(#c9b8cc, #a08fa8)';
    p.prop('<svg viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16 H140 L160 4 H200 V24 H150 L140 30 H0 Z" fill="#b0243f"/><path d="M0 18 H141 L160 6 H200 M0 28 H140 L150 22 H200" fill="none" stroke="#ffd45c" stroke-width="1.6"/></svg>', mid, w, h * 0.13, p.floor - h * 0.015);
    const size = Math.min(h * 0.27, w * 0.24);
    const throneX = w * (phone ? 0.78 : 0.72);
    const throne = size * 1.9;
    p.prop(svg('0 0 80 120', '<path d="M12 120 V22 C12 6 28 12 40 2 C52 12 68 6 68 22 V120 Z" fill="#ffd045" stroke="#7a5210" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 84 V28 C20 20 32 22 40 14 C48 22 60 20 60 28 V84 Z" fill="#b0243f" stroke="#7a5210" stroke-width="2"/><path d="M4 74 H18 V120 H4 Z M62 74 H76 V120 H62 Z" fill="#ffd045" stroke="#7a5210" stroke-width="2.4"/><path d="M14 84 H66 V96 H14 Z" fill="#d9405c" stroke="#7a5210" stroke-width="2"/><circle cx="40" cy="4" r="6" fill="#5cc0e8" stroke="#7a5210" stroke-width="2"/><circle cx="11" cy="72" r="6.4" fill="#ffe08a" stroke="#7a5210" stroke-width="2"/><circle cx="69" cy="72" r="6.4" fill="#ffe08a" stroke="#7a5210" stroke-width="2"/>'), throneX, throne * 0.67, throne, p.floor - h * 0.1);
    // Two dogs carry the cushion on their backs, and a third brings the luggage: a box.
    const dog = size * 1.12;
    const stop = throneX - size * (phone ? 1.72 : 2);
    const start = -size * 3;
    const arrive = 2600;
    const march = (lag: number, away: number): Key[] => [[500, { x: start + away }], ...range(9, (step): Key => [500 + ((step + 1) / 9) * (arrive - 500), { x: start + away + ((stop - start) * (step + 1)) / 9, y: (step + lag) % 2 ? 0 : -h * 0.01, r: (step + lag) % 2 ? 1.2 : -1.2 }])];
    const boxAt = w * (phone ? 0.2 : 0.3);
    const porter = p.prop(dogSide(0), 0, dog, dog * 0.6, foot + h * 0.035);
    const bows = 9100;
    const kneel = (lag: number): Key[] => [[bows + lag, { sy: 1, r: 0 }, OUT], [bows + lag + 260, { sy: 0.78, r: 7 }]];
    for (const [index, away] of [-size * 0.62, size * 0.3].entries()) {
      const bearer = p.prop(dogSide(index ? 2 : 3), 0, dog, dog * 0.6, foot);
      track(bearer, [...march(index, away), [arrive + 200, { y: 0, r: 0 }], ...kneel(index * 90)]);
      walk(bearer, 500, arrive - 500, 5);
    }
    const seatY = foot - dog * 0.5;
    const cushion = p.prop(svg('0 0 120 36', '<path d="M8 8 C30 2 90 2 112 8 C108 16 108 24 114 32 C90 36 30 36 6 32 C12 24 12 16 8 8 Z" fill="#7a4ac0" stroke="#2f1650" stroke-width="2.4" stroke-linejoin="round"/><g fill="#ffd45c" stroke="#8a6414" stroke-width="1.4"><circle cx="8" cy="7" r="4.6"/><circle cx="112" cy="7" r="4.6"/><circle cx="6" cy="32" r="4.6"/><circle cx="114" cy="32" r="4.6"/></g><path d="M30 14 q30 -6 60 0" fill="none" stroke="#b08ae8" stroke-width="2.4"/>'), 0, size * 1.5, size * 0.42, seatY + size * 0.06);
    const middle = -size * 0.16;
    track(cushion, march(0, middle));
    const BOX = '<path d="M10 22 H90 V66 H10 Z" fill="#d9a05c" stroke="#6b4014" stroke-width="2.6" stroke-linejoin="round"/><path d="M10 22 L-4 34 M90 22 L104 34" stroke="#6b4014" stroke-width="7" stroke-linecap="round"/><path d="M10 22 L-4 34 M90 22 L104 34" stroke="#e8b87a" stroke-width="3.6" stroke-linecap="round"/><path d="M42 22 H58 V66 H42 Z" fill="#c48a44"/><path d="M20 40 l6 -8 6 8 M26 32 V52 M70 40 l6 -8 6 8 M76 32 V52" fill="none" stroke="#6b4014" stroke-width="2.4"/>';
    const box = size * 1.05;
    // The far side of the box stands behind the cat, the near side before it.
    const inside = p.prop(svg('0 0 100 70', '<path d="M10 22 L20 12 H80 L90 22 V40 H10 Z" fill="#8a5a28" stroke="#6b4014" stroke-width="2.6" stroke-linejoin="round"/>'), 0, box, box * 0.7, foot + h * 0.035);
    const put: Key[] = [[1500, { x: -box }], ...range(6, (step): Key => [1500 + (step + 1) * 230, { x: -box + ((boxAt + box) * (step + 1)) / 6, y: step % 2 ? -h * 0.03 : -h * 0.045 }]), [3150, { y: 0 }]];
    const cat = p.prop(catSitSvg(MOWZER, 'calm'), 0, size * 0.78, size, seatY - size * 0.22);
    const near = p.prop(svg('0 0 100 70', BOX), 0, box, box * 0.7, foot + h * 0.035);
    const chosen = 7050;
    for (const one of [inside, near]) track(one, [...put, [chosen, { sy: 1 }, OUT], [chosen + 90, { sy: 0.88, sx: 1.06 }, SOFT], [chosen + 260, { sy: 1, sx: 1 }]]);
    track(porter, [[1500, { x: -box - dog * 0.72 }], ...range(6, (step): Key => [1500 + (step + 1) * 230, { x: -box - dog * 0.72 + ((boxAt + box) * (step + 1)) / 6, y: step % 2 ? 0 : -h * 0.01 }]), ...kneel(180)]);
    walk(porter, 1500, 1380, 3);
    const seat = foot - seatY + size * 0.22;
    const onThrone = { x: throneX, y: p.floor - h * 0.1 - throne * 0.27 - (seatY - size * 0.22) };
    track(cat, [...march(0, middle).map(([at, pose, easing]): Key => [at, pose, easing]), [arrive + 300, { r: 0, y: 0 }, SOFT],
      // Up on it, once round, a sniff.
      [3300, { sy: 0.86 }, OUT], [3550, { x: (stop + throneX) / 2, y: Math.min(0, onThrone.y) - h * 0.14, sy: 1.06 }, IN], [3800, { x: onThrone.x, y: onThrone.y, sy: 1 }, OUT], [3880, { sy: 0.88 }], [4000, { sy: 1 }], [4300, { r: 0 }, SOFT], [4550, { r: 11 }, SOFT], [4800, { r: -11 }, SOFT], [5050, { r: 0 }], [5500, {}, SOFT], [5700, { r: -9 }], [6000, {}, OUT],
      // No.
      [6250, { x: throneX - (throneX - boxAt) * 0.28, y: seat - h * 0.13, r: -8 }, IN], [6450, { x: throneX - (throneX - boxAt) * 0.45, y: seat, r: 0 }, OUT], [6750, { x: throneX - (throneX - boxAt) * 0.8, y: seat - h * 0.2 }, IN], [chosen, { x: boxAt, y: seat + h * 0.012 - size * 0.08, sy: 1 }, OUT], [chosen + 90, { sy: 0.8 }, SOFT], [chosen + 260, { sy: 1 }], [7900, {}, SOFT], [8300, { sy: 0.95 }, SOFT], [8800, { sy: 1.02 }, SOFT], [9300, { sy: 0.97 }]]);
    // So the crown goes where the cat is.
    const crown = p.prop(svg('0 0 50 30', '<path d="M4 28 L1 6 L14 16 L25 1 L36 16 L49 6 L46 28 Z" fill="#ffd045" stroke="#7a5210" stroke-width="2.6" stroke-linejoin="round"/><g fill="#e0405c"><circle cx="25" cy="21" r="3"/><circle cx="13" cy="22" r="2.2"/><circle cx="37" cy="22" r="2.2"/></g>'), boxAt, size * 0.46, size * 0.28, foot - size * 0.74);
    track(crown, [[7890, { y: -h * 0.6, r: 0, o: 0 }], [7990, { o: 1 }, SOFT], [8650, { y: 0 }], [8720, { r: 7 }], [8820, { r: 0 }]]);
    p.say('trumpet', 500, 8650);
    p.say('snare', 900, 1700);
    p.say('thud', 3150, 3800);
    p.voice('meow2', 5550, 0.85);
    p.say('stomp', chosen);
    p.voice('purr', 7700);
  }],
  show: { shapes: ['paw', 'star', 'heart'], colors: ['#ffd045', '#b0243f', '#7a4ac0', '#d9a05c'] },
};
export default day;
