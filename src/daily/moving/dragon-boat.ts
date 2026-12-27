/** Dragon Boat Festival: leaves are folded round the tiles, tied with string, and hung up in bunches; eyes are painted on a wooden dragon, and at the second dot it looks round. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

/** Rice in its leaves, three-cornered, 60 x 60; the string is a part of its own. */
const DUMPLING = '<path d="M30 3 C36 10 54 42 57 50 C48 58 12 58 3 50 C6 42 24 10 30 3 Z" fill="#6c9c4c" stroke="#24441c" stroke-width="2.400" stroke-linejoin="round"/><path d="M30 3 C28 22 20 40 3 50 M30 3 C34 24 42 42 57 50 M30 4 C31 24 31 40 30 56" fill="none" stroke="#4c7c34" stroke-width="2"/><path d="M34 14 C42 28 48 38 52 46 M24 18 C18 30 13 38 9 45" fill="none" stroke="#98c470" stroke-width="2" stroke-linecap="round"/><g class="string"><path d="M13 32 C22 38 38 38 47 32 M8 42 C22 48 38 48 52 42" fill="none" stroke="#fff4dc" stroke-width="2.600" stroke-linecap="round"/><path d="M30 37 C22 28 18 34 30 38 C42 34 38 28 30 37 M30 38 L25 45 M30 38 L36 45" fill="none" stroke="#fff4dc" stroke-width="2.200" stroke-linecap="round"/></g>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const cols = b.cols >= 12 ? 4 : 3;
    const rows = Math.max(3, Math.min(5, Math.round((cols * height) / width)));
    const [cellX, cellY] = [width / cols, height / rows];
    const size = Math.min(cellX, cellY) * 0.900;
    const [folds, ties, hangs, goes] = [500, 1900, 2700, 4550];
    const lag = 780 / (rows * cols);
    for (const tile of b.tiles) {
      const [col, row] = [Math.min(cols - 1, Math.floor((tile.x - left) / cellX)), Math.min(rows - 1, Math.floor((tile.y - top) / cellY))];
      const [x, y] = [left + (col + 0.500) * cellX, top + (row + 0.500) * cellY];
      const at = folds + (row * cols + col) * lag;
      track(tile.el, [[at, { x: 0, y: 0, s: 1, r: 0 }, SOFT], [at + 520, { x: (x - tile.x) * 0.720, y: (y - tile.y) * 0.720 + size * 0.080, s: 0.450, r: (b.random() - 0.500) * 50 }], [at + 860, { o: 1 }], [at + 900, { o: 0 }]]);
    }
    for (const row of range(rows, (one) => one)) for (const col of range(cols, (one) => one)) {
      const [x, y] = [left + (col + 0.500) * cellX, top + (row + 0.500) * cellY];
      const at = folds + (row * cols + col) * lag;
      const done = at + 950;
      // Two leaves, one from each side, laid over one another; then it is a parcel.
      for (const side of [-1, 1] as const) {
        const leaf = b.prop(svg('0 0 60 60', `<path d="M4 54 C2 30 16 8 32 2 C44 14 58 34 56 54 C40 60 18 60 4 54 Z" fill="${side < 0 ? '#5c8c40' : '#6c9c4c'}" stroke="#24441c" stroke-width="2.200" stroke-linejoin="round"/><path d="M31 6 C30 24 30 40 30 56 M20 16 C16 30 14 42 14 54 M42 18 C46 30 47 42 47 54" fill="none" stroke="#98c470" stroke-width="1.600"/>`), x, y, size);
        leaf.style.zIndex = '5';
        leaf.style.transformOrigin = '50% 95%';
        track(leaf, [[at - 60, { x: side * size * 1.100, r: side * 80, o: 0 }], [at + 60, { o: 1 }, SOFT], [at + 420, { x: side * size * 0.300, r: side * 38 }, SOFT], [at + 860, { x: 0, r: side * 3 }], [done, { o: 1 }], [done + 80, { o: 0 }]]);
      }
      const parcel = b.prop(svg('0 0 60 60', DUMPLING), x, y, size);
      parcel.style.zIndex = '6';
      const own = col % 3;
      // Bunches: each column goes on a string of its own, and is drawn together upward.
      const bunch = { x: left + (col + 0.500) * cellX + (row % 2 ? 1 : -1) * size * 0.200 - x, y: top + height * 0.160 + row * size * 0.560 - y };
      const swing = (step: number) => (step % 2 ? 1 : -1) * (5 - step * 0.600);
      track(parcel, [[done - 40, { o: 0, s: 1.050 }], [done, { o: 1 }, OUT], [done + 200, { s: 1 }], [hangs + own * 90, { x: 0, y: 0, r: 0 }, SOFT], [hangs + 650 + own * 90, bunch, SOFT], ...range(4, (step): Key => [hangs + 950 + own * 90 + step * 240, { r: swing(step), x: bunch.x + swing(step) * size * 0.012 }, SOFT]), [goes + own * 90, {}, IN], [goes + 800 + own * 90, { y: bunch.y - b.view.height * 1.100 }]]);
      const thread = parcel.querySelector<SVGElement>('.string')!;
      thread.animate([{ clipPath: 'inset(-10% 100% -10% -10%)' }, { clipPath: 'inset(-10% -10% -10% -10%)' }], { delay: Math.max(done, ties - 300 + (row * cols + col) * lag), duration: 260, fill: 'both' });
    }
    for (const col of range(cols, (one) => one)) {
      const own = col % 3;
      const long = top + height * 0.160 + (rows - 1) * size * 0.560;
      const cord = b.prop('', left + (col + 0.500) * cellX, long / 2, 4, long);
      cord.style.cssText += ';background:repeating-linear-gradient(0deg, #e8d4a4 0 5px, #b89c64 5px 7px);border-radius:2px';
      cord.style.zIndex = '4';
      track(cord, [[hangs - 300 + own * 90, { y: -long - 20 }, OUT], [hangs + own * 90, { y: 0 }], [goes + own * 90, { y: 0 }, IN], [goes + 800 + own * 90, { y: -b.view.height * 1.100 }]]);
    }
    b.say('swish', 600, 900, 1200, 1500);
    b.say('pluck', 1900, 2150, 2400);
    b.say('drum-low', hangs + 200, hangs + 700, hangs + 1200);
    b.say('whoosh', goes + 200);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#94d8e8, #e8f4d8 70%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const span = Math.min(w, h * 1.700);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V60 C30 20 60 10 90 50 C120 0 160 4 190 54 C230 24 260 20 290 56 C330 10 370 20 400 44 V100 Z" fill="#a4c8b8"/><path d="M0 100 V76 C80 56 160 84 240 70 C300 60 360 76 400 66 V100 Z" fill="#7cb090"/></svg>', mid, w, h * 0.460);
    p.prop('', mid, w, h * 0.200).style.background = 'linear-gradient(#5cb4c8, #3c8ca8)';
    for (const one of range(3, (each) => each)) {
      const wave = p.prop(`<svg viewBox="0 0 400 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 ${range(10, (each) => `q10 ${each % 2 ? 6 : -6} 20 0 t20 0`).join(' ')}" fill="none" stroke="#d4f4f8" stroke-width="2.400" vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.200, h * 0.020, p.floor - h * (0.030 + one * 0.055));
      track(wave, range(6, (each): Key => [each * 2000, { x: (each % 2 ? 1 : -1) * (one % 2 ? -1 : 1) * w * 0.040 }, SOFT]));
    }
    // The boat's fore part, ashore on two blocks, and its head: carved, gilded, red, and with nothing in its eyes.
    const face = Math.min(h * 0.640, span * 0.780);
    const headX = mid + span * (phone ? 0.080 : 0.060);
    const headY = p.floor - h * 0.140;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V44 C100 30 240 26 400 40 V100 Z" fill="#e8d09c" stroke="#a88c54" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>', mid, w, h * 0.140);
    const boat = p.prop(svg('0 0 300 60', '<path d="M2 6 H250 C274 6 290 -2 298 -10 C294 30 262 52 220 52 H40 C18 52 6 30 2 6 Z" fill="#c8343c" stroke="#4c0c14" stroke-width="3" stroke-linejoin="round"/><path d="M8 18 H262" stroke="#ffd45c" stroke-width="4"/><g fill="none" stroke="#ffd45c" stroke-width="2.600">' + range(9, (one) => `<path d="M${22 + one * 26} 42 a10 10 0 0 1 20 0"/>`).join('') + '</g>'), headX - face * 0.560, face * 1.500, face * 0.300, p.floor - h * 0.050);
    const eye = (x: number) => `<circle cx="${x}" cy="66" r="17" fill="#fff" stroke="#4c0c14" stroke-width="3"/><circle cx="${x}" cy="66" r="21" fill="none" stroke="#ffd45c" stroke-width="3"/>`;
    const head = p.prop(svg('0 0 200 200', `<g fill="#3c9c74" stroke="#0c3c2c" stroke-width="3" stroke-linejoin="round"><path d="M34 60 C6 50 0 74 8 90 C-6 98 -2 122 14 124 C4 140 18 154 34 146 L52 100 Z M166 60 C194 50 200 74 192 90 C206 98 202 122 186 124 C196 140 182 154 166 146 L148 100 Z"/></g><path d="M66 40 C58 20 40 14 34 -6 C52 0 74 10 82 34 Z M134 40 C142 20 160 14 166 -6 C148 0 126 10 118 34 Z" fill="#ffd45c" stroke="#7a4c08" stroke-width="3" stroke-linejoin="round"/><path d="M100 24 C140 24 162 46 160 78 C166 110 154 138 136 150 C120 160 80 160 64 150 C46 138 34 110 40 78 C38 46 60 24 100 24 Z" fill="#d83c44" stroke="#4c0c14" stroke-width="3.400" stroke-linejoin="round"/><path d="M52 44 C60 34 80 36 88 48 M148 44 C140 34 120 36 112 48" fill="none" stroke="#ffd45c" stroke-width="8" stroke-linecap="round"/><path d="M100 30 L108 44 L100 56 L92 44 Z" fill="#ffd45c" stroke="#7a4c08" stroke-width="2.400" stroke-linejoin="round"/>${eye(70)}${eye(130)}<path d="M76 96 C64 98 60 112 70 118 H130 C140 112 136 98 124 96 C116 86 84 86 76 96 Z" fill="#ff8c5c" stroke="#4c0c14" stroke-width="3" stroke-linejoin="round"/><circle cx="86" cy="104" r="4.500" fill="#4c0c14"/><circle cx="114" cy="104" r="4.500" fill="#4c0c14"/><g class="jaw"><path d="M56 122 C76 130 124 130 144 122 C146 146 126 164 100 164 C74 164 54 146 56 122 Z" fill="#7a1420" stroke="#4c0c14" stroke-width="3" stroke-linejoin="round"/><path d="M78 148 C86 138 114 138 122 148 C116 160 84 160 78 148 Z" fill="#ff8ca0"/><path d="M58 158 C74 176 126 176 142 158 L138 172 C124 190 76 190 62 172 Z" fill="#3c9c74" stroke="#0c3c2c" stroke-width="3" stroke-linejoin="round"/></g><path d="M56 122 C76 130 124 130 144 122 L138 134 L130 126 L120 138 L110 128 L100 139 L90 128 L80 138 L70 126 L62 134 Z" fill="#fff" stroke="#4c0c14" stroke-width="2.200" stroke-linejoin="round"/><path d="M62 112 C40 116 30 130 34 150 M138 112 C160 116 170 130 166 150" fill="none" stroke="#ffd45c" stroke-width="5" stroke-linecap="round"/>`), headX, face, face, headY);
    head.style.transformOrigin = '50% 92%';
    const unit = face / 200;
    const spot = (x: number, y: number) => ({ x: headX + (x - 100) * unit, y: headY - face + y * unit });
    const [one, two, wakes] = [2300, 4500, 5000];
    // The pupils are its own, so that they can look.
    const looks: Key[] = [[wakes, { x: 0, y: 0 }, SOFT], [wakes + 300, { x: -7 * unit }, SOFT], [wakes + 800, {}, SOFT], [wakes + 1050, { x: 7 * unit }, SOFT], [wakes + 1550, {}, SOFT], [wakes + 1800, { x: 0, y: -5 * unit }, SOFT], [wakes + 2200, {}, SOFT], [wakes + 2450, { x: 0, y: 2 * unit }]];
    const turn: Key[] = [[wakes, { r: 0, x: 0, y: 0 }, SOFT], [wakes + 400, { r: -7, x: -face * 0.030 }, SOFT], [wakes + 800, {}, SOFT], [wakes + 1200, { r: 7, x: face * 0.030 }, SOFT], [wakes + 1550, {}, SOFT], [wakes + 1900, { r: 0, x: 0, y: -h * 0.020 }, SOFT], [wakes + 2450, { y: 0 }], ...range(8, (each): Key => [wakes + 2600 + each * 150, { r: each % 2 ? 4 : -4, y: each % 2 ? 0 : -h * 0.016 }, SOFT]), [wakes + 3850, { r: 0, y: 0 }]];
    track(head, turn);
    // They ride on the head: a box of the same size, moved by the same poses.
    const carrier = p.prop('', headX, face, face, headY);
    carrier.style.transformOrigin = '50% 92%';
    track(carrier, turn);
    for (const [index, x] of [70, 130].entries()) {
      const pupil = document.createElement('div');
      pupil.style.cssText = `position:absolute;left:${((x - 9) / 2).toFixed(2)}%;top:${((66 - 9) / 2).toFixed(2)}%;width:9%;height:9%`;
      pupil.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#1c0c10"/><circle cx="13" cy="7" r="2.600" fill="#fff"/></svg>';
      carrier.append(pupil);
      const at = index ? two : one;
      track(pupil, [[at, { s: 0 }, OUT], [at + 160, { s: 1.200 }, SOFT], [at + 280, { s: 1 }], ...looks]);
    }
    const lid = document.createElement('div');
    lid.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    lid.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><g fill="#d83c44" stroke="#4c0c14" stroke-width="3"><circle cx="70" cy="66" r="18"/><circle cx="130" cy="66" r="18"/></g><path d="M54 68 q16 10 32 0 M114 68 q16 10 32 0" fill="none" stroke="#4c0c14" stroke-width="3.400" stroke-linecap="round"/></svg>';
    carrier.append(lid);
    track(lid, [[two + 250, { o: 0 }], ...[two + 300, two + 470, wakes + 2230].flatMap((at): Key[] => [[at, { o: 1 }], [at + 90, { o: 1 }], [at + 91, { o: 0 }]])]);
    head.querySelector('.jaw')!.animate(range(7, (each) => ({ transform: `translateY(${each % 2 ? 9 : 0}px)` })), { delay: wakes + 2500, duration: 1100, easing: 'ease-in-out', fill: 'both' });
    // The painter: very steady, up to the second dot. Then less so.
    const coat = catCoat(1);
    const own = h * (phone ? 0.300 : 0.340);
    const catX = phone ? w - own * 0.400 : headX + face * 0.800;
    const stand = phone ? p.floor - h * 0.015 : p.floor - h * 0.190;
    if (!phone) p.prop(svg('0 0 80 50', '<path d="M3 3 H77 V48 H3 Z" fill="#d8a45c" stroke="#5c3814" stroke-width="2.600" stroke-linejoin="round"/><path d="M3 18 H77 M3 33 H77 M14 3 V48 M66 3 V48" stroke="#5c3814" stroke-width="1.800"/>'), catX, own * 0.900, h * 0.170, p.floor - h * 0.025);
    const cats = [catSitSvg(1, 'calm', 'up', { front: 'right' }), catSitSvg(1, 'scared', 'flat'), catSitSvg(1, 'happy')].map((art) => { const cat = p.prop(art, catX, own * 0.780, own, stand); cat.style.zIndex = '5'; return cat; });
    const [startled, calm] = [wakes + 350, wakes + 2700];
    track(cats[0]!, [[startled, { o: 1 }], [startled + 1, { o: 0 }]]);
    track(cats[1]!, [[startled, { o: 0, y: 0 }], [startled + 1, { o: 1 }, OUT], [startled + 180, { y: -h * 0.090, r: 8 }, IN], [startled + 380, { y: 0, r: 0 }], ...range(8, (each): Key => [startled + 480 + each * 90, { x: each % 2 ? 2 : -2 }]), [startled + 1300, { x: 0 }], [calm, { o: 1 }], [calm + 1, { o: 0 }]]);
    track(cats[2]!, [[calm, { o: 0 }], [calm + 1, { o: 1 }, SOFT], ...range(6, (each): Key => [calm + 200 + each * 200, { r: each % 2 ? 6 : -6 }, SOFT])]);
    const scale = own / 64;
    const shoulder = { x: catX - 8.600 * scale, y: stand - 29.400 * scale };
    const limb = (thick: number, color: string) => { const one = p.prop('', shoulder.x + 50, 100, thick, shoulder.y + thick / 2); one.style.background = color; one.style.borderRadius = `${thick}px`; one.style.transformOrigin = '0 50%'; one.style.zIndex = '6'; return one; };
    const arms = [limb(scale * 8.200, coat.line), limb(scale * 5.400, coat.fur)];
    // The brush lies slantwise; its point is at 2, 34 of this, the paw round it at 60, 15.
    const size = scale * 34;
    const paint = p.prop(svg('0 0 90 40', `<path d="M36 23 L86 6" stroke="#4c2c14" stroke-width="7" stroke-linecap="round"/><path d="M36 23 L86 6" stroke="#c89c5c" stroke-width="4" stroke-linecap="round"/><path d="M24 22 L36 18 L39 26 L27 30 Z" fill="#e8c860" stroke="#4c2c14" stroke-width="1.800" stroke-linejoin="round"/><path d="M25 21 C16 20 12 28 2 34 C14 37 24 35 28 30 Z" fill="#1c0c10" stroke="#1c0c10" stroke-width="1.500" stroke-linejoin="round"/><circle cx="60" cy="15" r="11" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.600"/><path d="M51 15 v7 M56 19 v7" stroke="${coat.line}" stroke-width="2" stroke-linecap="round"/>`), 0, size, size * 0.444, 0);
    paint.style.zIndex = '7';
    const [first, second] = [spot(70, 66), spot(130, 66)];
    const pot = { x: phone ? w * 0.400 : headX + face * 0.480, y: p.floor - h * 0.100 };
    const wait = { x: shoulder.x - scale * 30, y: shoulder.y - scale * 6 };
    const moves: [number, { x: number; y: number }, string][] = [[500, wait, SOFT], [1500, { x: wait.x, y: wait.y - scale * 4 }, SOFT], [2000, { x: first.x + scale * 8, y: first.y - scale * 6 }, SOFT], [one, first, SOFT], [one + 250, first, SOFT], [one + 700, wait, SOFT], [3300, { x: pot.x, y: pot.y - h * 0.060 }, SOFT], [3550, pot, SOFT], [3800, { x: pot.x, y: pot.y - h * 0.100 }, SOFT], [4250, { x: second.x + scale * 8, y: second.y - scale * 6 }, SOFT], [two, second, OUT], [two + 250, { x: second.x + scale * 8, y: second.y - scale * 6 }, SOFT], [startled, wait, SOFT]];
    const paw = (spot_: { x: number; y: number }) => ({ x: spot_.x + (58 / 90) * size - shoulder.x, y: spot_.y - (19 / 90) * size - shoulder.y });
    track(paint, [...moves.map(([at, { x, y }, easing]): Key => [at, { x: x + (43 / 90) * size, y: y + (6 / 90) * size }, easing]), [startled + 1, { o: 1 }, OUT], [startled + 700, { x: w + size, y: wait.y - h * 0.400, r: 500 }]]);
    for (const arm of arms) track(arm, [...moves.map(([at, spot_, easing]): Key => { const { x, y } = paw(spot_); return [at, { sx: Math.hypot(x, y) / 100, r: (Math.atan2(y, x) * 180) / Math.PI < 0 ? (Math.atan2(y, x) * 180) / Math.PI + 360 : (Math.atan2(y, x) * 180) / Math.PI }, easing]; }), [startled + 1, { o: 0 }]]);
    p.prop(svg('0 0 60 50', '<path d="M6 16 H54 L48 48 H12 Z" fill="#fff" stroke="#34507c" stroke-width="2.600" stroke-linejoin="round"/><path d="M12 28 q6 -6 12 0 t12 0 t12 0" fill="none" stroke="#4a80c0" stroke-width="2.400"/><ellipse cx="30" cy="16" rx="24" ry="6" fill="#1c0c10" stroke="#34507c" stroke-width="2.600"/>'), pot.x, h * 0.160, h * 0.133, pot.y + h * 0.080).style.zIndex = '4';
    track(boat, [[wakes + 2500, { r: 0 }, SOFT], ...range(6, (each): Key => [wakes + 2600 + each * 200, { r: each % 2 ? 0.800 : -0.800 }, SOFT])]);
    p.say('tok', one, two);
    p.say('drum-slap', one + 300);
    p.say('drum-low', two + 300, wakes + 400, wakes + 1200, wakes + 1900, wakes + 2500, wakes + 2800, wakes + 3100, wakes + 3400);
    p.say('rumble', wakes + 2500);
    p.voice('meow3', startled, 1.300);
  }],
  show: { shapes: ['leaf', 'star', 'drop'], colors: ['#d83c44', '#ffd45c', '#3c9c74', '#5cb4c8'] },
};
export default day;
