/** May the Fourth: the tiles stretch into long lines of light and are gone in a jump; a kitten builds a star base out of couch cushions, and the window behind it fills with real stars. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5000, (b) => {
    const { width } = b.box;
    const space = b.prop('', b.view.width / 2, b.view.height / 2, b.view.width, b.view.height, true);
    space.style.background = 'radial-gradient(circle, #14204c, #04060f 75%)';
    const jump = 3000;
    track(space, [[250, { o: 0 }], [900, { o: 1 }], [jump + 750, {}], [jump + 1350, { o: 0 }]]);
    const most = Math.hypot(b.view.width, b.view.height);
    for (const tile of b.tiles) {
      const far = Math.max(1, Math.hypot(tile.dx, tile.dy));
      const turn = (Math.atan2(tile.dy, tile.dx || 0.010) * 180) / Math.PI;
      const [ux, uy] = [tile.dx / far, tile.dy / far];
      const at = 700 + b.random() * 800;
      // Each square shrinks to a star, in its own place.
      const star = cover(tile, `inset:30%;border-radius:50%;background:${['#ffffff', '#bfe0ff', '#fff0c8'][(tile.row + tile.col) % 3]};box-shadow:0 0 ${(b.size * 0.3).toFixed(0)}px #9cc8ff`);
      track(star, [[at, { o: 0, s: 2 }], [at + 260, { o: 1, s: 0.8 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at, { o: 1, s: 1 }, IN], [at + 300, { o: 0, s: 0.2 }]]);
      const lag = b.random() * 160;
      // The stars draw out, longer and longer, away from one point; and then there is nothing between here and there.
      track(tile.el, [[at + 300, { r: 0 }], [at + 310, { r: turn }], [jump - 700, { sx: 1, x: 0, y: 0 }, IN], [jump, { sx: 5 + (far / width) * 9, sy: 0.6, x: ux * far * 0.5, y: uy * far * 0.5 }, IN], [jump + 260 + lag, { sx: 26, sy: 0.3, x: ux * most * 1.100, y: uy * most * 1.100 }], [jump + 270 + lag, { o: 0 }]]);
    }
    const flash = b.prop('', b.mid.x, b.mid.y, most * 1.300);
    flash.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #ffffff, #bfe0ff 40%, transparent 70%);z-index:5';
    track(flash, [[jump + 120, { s: 0, o: 0 }], [jump + 130, { o: 1 }, IN], [jump + 420, { s: 1 }], [jump + 520, {}], [jump + 950, { o: 0 }]]);
    b.say('hum', 700, 1500);
    b.say('servo', 2200);
    b.say('beam', jump - 500);
    b.say('boom', jump + 200);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#4a4468, #6a5a78)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const ground = p.floor - h * 0.1;
    p.prop('', mid, w, h * 0.17).style.background = 'linear-gradient(#6a4c48, #4c3434)';
    // A window as wide as the wall: an ordinary evening, a street lamp. It does not stay ordinary.
    const glassWide = Math.min(w * 0.9, h * 1.500);
    const glassTall = h * 0.56;
    const glassFoot = p.floor - h * 0.32;
    const glass = p.prop('', mid, glassWide, glassTall, glassFoot);
    glass.style.cssText += ';overflow:hidden;background:linear-gradient(#5a5a90, #d0809a);border-radius:6px';
    const layer = (css: string, html = '') => { const one = document.createElement('div'); one.style.cssText = `position:absolute;${css}`; one.innerHTML = html; glass.append(one); return one; };
    const deep = layer('inset:0;background:radial-gradient(circle at 60% 40%, #2c2c74, #080a20 80%)');
    track(deep, [[4300, { o: 0 }, SOFT], [6000, { o: 1 }]]);
    const roofs = layer('left:0;right:0;bottom:-2px;height:34%', '<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true" style="width:100%;height:100%"><path d="M0 60 V34 L30 18 L60 34 V24 H100 V40 L130 22 L164 40 V28 H210 V44 L240 26 L270 44 V20 H310 V38 L344 20 L400 40 V60 Z" fill="#3c3450"/><path d="M14 44 h8 v8 h-8 Z M74 34 h8 v8 h-8 Z M184 38 h8 v8 h-8 Z M284 30 h8 v8 h-8 Z M340 44 h8 v8 h-8 Z" fill="#ffd45c"/></svg>');
    track(roofs, [[4300, { y: 0 }, IN], [5600, { y: glassTall * 0.4 }]]);
    for (const index of range(phone ? 34 : 60, (one) => one)) {
      const big = 2 + (index % 4) * 1.500;
      const star = layer(`left:${(((index * 0.618) % 1) * 100).toFixed(1)}%;top:${(((index * 0.377) % 1) * 100).toFixed(1)}%;width:${big}px;height:${big}px;border-radius:50%;background:${['#fff', '#bfe0ff', '#ffe9b0'][index % 3]};box-shadow:0 0 ${big * 2}px #fff`);
      const at = 4500 + (index % 20) * 90;
      track(star, [[at, { o: 0, s: 0 }, OUT], [at + 260, { o: 1, s: 1.600 }], [at + 500, { s: 1 }]]);
    }
    const ringed = layer('left:62%;top:12%;width:30%;height:44%', svg('0 0 100 80', '<circle cx="50" cy="40" r="25" fill="#e0a070" stroke="#7a4a3c" stroke-width="2"/><path d="M28 32 C40 38 62 36 73 30 M26 44 C42 52 62 50 74 42" fill="none" stroke="#c07c50" stroke-width="4"/><path d="M26 48 C2 60 0 66 14 64 C40 62 84 40 96 26 C102 16 92 16 74 26" fill="none" stroke="#f3dcae" stroke-width="5" stroke-linecap="round"/>'));
    track(ringed, [[5100, { o: 0, x: glassWide * 0.2, y: 20 }, SOFT], [7600, { o: 1, x: 0, y: 0 }]]);
    const comet = layer('left:-30%;top:20%;width:28%;height:14%', '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" style="width:100%;height:100%"><path d="M0 4 C40 8 70 14 90 14 A8 8 0 0 1 90 28 C70 28 40 14 0 4 Z" fill="#dff0ff"/></svg>');
    track(comet, [[6600, { x: 0, y: 0 }, IN], [7700, { x: glassWide * 1.500, y: glassTall * 0.4 }]]);
    const bars = `<path d="M3 3 H297 V97 H3 Z M100 3 V97 M200 3 V97" fill="none" stroke="#e8d8c0" stroke-width="5" vector-effect="non-scaling-stroke"/>`;
    p.prop(`<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`, mid, glassWide * 1.010, glassTall * 1.030, glassFoot + 3);
    // Cushions: walls, a roof, a tower; each comes in on its own arc and sits down.
    const unit = Math.min(w * 0.17, h * 0.19);
    const CUSHION = (tint: string, line: string) => `<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M8 6 C30 0 70 0 92 6 C100 20 100 40 92 54 C70 60 30 60 8 54 C0 40 0 20 8 6 Z" fill="${tint}" stroke="${line}" stroke-width="2.600" stroke-linejoin="round"/><path d="M14 12 C34 7 66 7 86 12" fill="none" stroke="#fff" stroke-width="2.400" opacity="0.350" stroke-linecap="round"/><circle cx="50" cy="30" r="3" fill="${line}"/></svg>`;
    const parts: readonly (readonly [number, number, number, number, number])[] = [[-1.500, 0, 0.620, 1.300, 0], [1.500, 0, 0.620, 1.300, 1], [-2.300, 0, 1.050, 0.620, 2], [2.300, 0, 1.050, 0.620, 3], [0, 1.300, 3.800, 0.500, 1], [-2.300, 0.620, 0.900, 0.500, 0], [2.300, 0.620, 0.900, 0.500, 2], [0, 1.800, 1.700, 0.500, 3]];
    const tints = [['#c8583c', '#4a1c10'], ['#4c7aa8', '#1c3048'], ['#d8a03c', '#5c3c0c'], ['#6a9a5c', '#24401c']] as const;
    for (const [index, [x, y, wide, tall, tint]] of parts.entries()) {
      const [fill, line] = tints[tint % 4]!;
      const one = p.prop(CUSHION(fill, line), mid + x * unit, wide * unit, tall * unit, ground - y * unit);
      const at = 400 + index * 370;
      const side = index % 2 ? 1 : -1;
      track(one, [[at, { x: side * w * 0.7, y: -h * 0.1, r: side * 90 }, OUT], [at + 260, { x: side * w * 0.2, y: -h * 0.26, r: side * 30 }, IN], [at + 480, { x: 0, y: 0, r: 0 }], [at + 540, { sy: 0.8 }, OUT], [at + 680, { sy: 1 }]]);
      p.say('stamp', at + 480);
    }
    // What a base must have: a dish that listens, a flag, a lamp that blinks.
    const top = ground - 2.300 * unit;
    const dish = p.prop(svg('0 0 60 50', '<path d="M30 50 L30 30" stroke="#4a5464" stroke-width="4"/><path d="M4 8 C8 34 40 40 56 24 Z" fill="#c4ccd8" stroke="#3a4454" stroke-width="2.400" stroke-linejoin="round"/><path d="M12 16 C20 30 38 32 48 26" fill="none" stroke="#8a94a4" stroke-width="1.800" stroke-dasharray="2 3"/><path d="M28 18 L40 2" stroke="#3a4454" stroke-width="2.400"/><circle cx="41" cy="2" r="3.400" fill="#ff6a5c"/>'), mid, unit * 0.950, unit * 0.8, top + 2);
    track(dish, [[3350, { y: -h * 0.6 }, IN], [3750, { y: 0 }, OUT], [3830, { sy: 0.8 }], [3960, { sy: 1 }], ...range(6, (one): Key => [4400 + one * 850, { r: one % 2 ? 14 : -14 }, SOFT])]);
    p.say('clank', 3750);
    const size = unit * 1.150;
    const coat = catCoat(4);
    const TUBE = '<path d="M20 40 L46 26 L50 33 L24 47 Z" fill="#d8b88a" stroke="#6a4a24" stroke-width="1.600" stroke-linejoin="round"/><ellipse cx="48" cy="29.500" rx="2.600" ry="4.200" transform="rotate(-28 48 29.500)" fill="#3a2814" stroke="#6a4a24" stroke-width="1.200"/>';
    const kitten = p.prop(catSitSvg(4, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `<path d="M10 14 C8 -4 42 -4 40 14 Z" fill="#c4ccd8" stroke="#3a4454" stroke-width="1.800"/><path d="M8 14 H42" stroke="#3a4454" stroke-width="2.800" stroke-linecap="round"/><path d="M14 8 C18 2 26 0 30 2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>${catHold(coat, TUBE, [[-1, [24, 44]], [1, [36, 38]]])}</svg>`), mid, size * 0.780, size, ground);
    track(kitten, [[2450, { y: h * 0.4, o: 0 }], [2460, { o: 1 }, OUT], [2900, { y: -h * 0.030 }, IN], [3050, { y: 0 }], [4600, { r: 0 }, SOFT], [5200, { r: -7 }, SOFT], [6400, { r: 5 }, SOFT], [7400, { r: 6 }, SOFT], [8000, { r: -4 }, SOFT], [9200, { r: 0 }]]);
    const lamp = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#8af0c0" opacity="0.400"/><circle cx="10" cy="10" r="4.500" fill="#c8ffe4"/></svg>', mid + unit * 1.600, unit * 0.34, unit * 0.34, ground - unit * 1.800);
    track(lamp, [[3900, { o: 0 }], ...range(14, (one): Key => [4000 + one * 400, { o: one % 2 ? 0.150 : 1 }])]);
    p.voice('kitten1', 2900, 1.100);
    p.say('servo', 4400);
    p.say('beam', 4700);
    p.say('jingle', 5400);
    p.say('whoosh', 6700);
    p.voice('trill1', 7700, 1.200);
  }],
  show: { shapes: ['star', 'spark', 'dot'], colors: ['#ffffff', '#bfe0ff', '#ffd45c', '#c8583c'] },
};
export default day;
