/** Cereal Day: milk fills the board and the tiles float up as loops; a cat shakes the box for its prize, which has a box of its own. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catHold, catSitSvg } from '../../ui/pets';

const LOOPS = ['#f08a3c', '#e0506b', '#7ab84a', '#f0c43a', '#8f6bd0'];
const BOX = (color: string): string => `<path d="M4 8 H56 V82 H4 Z" fill="${color}" stroke="#3a2a44" stroke-width="2.6" stroke-linejoin="round"/><path d="M4 8 L10 2 H50 L56 8 Z" fill="#fff3dc" stroke="#3a2a44" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 14 H50 V36 H10 Z" fill="#fff3dc"/>${catFace(30, 26, 9, catCoat(0), 'happy')}<path d="M12 58 C14 78 46 78 48 58 Z" fill="#5c9ad4" stroke="#3a2a44" stroke-width="2"/><g fill="none" stroke-width="4"><circle cx="21" cy="54" r="5" stroke="#f0c43a"/><circle cx="32" cy="51" r="5" stroke="#e0506b"/><circle cx="41" cy="55" r="5" stroke="#7ab84a"/></g>`;
/** The box as the cat has it, on the cat's own 50 x 64: hugged with both paws, or up in one and upside down. */
const hugged = (paint: number, color: string): string => svg('0 0 50 64', catHold(catCoat(paint), `<g transform="translate(25 47) scale(0.37) translate(-30 -42)">${BOX(color)}</g>`, [[-1, [15, 48]], [1, [35, 48]]]));
const tipped = (paint: number, color: string): string => svg('0 0 50 64', catHold(catCoat(paint), `<g transform="translate(47 21) rotate(156) scale(0.37) translate(-30 -42)">${BOX(color)}</g>`, [[-1, [21, 50]], [1, [41, 27], [44, 38]]]));

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height, left, top } = b.box;
    const [pour, full] = [900, 3500];
    const clip = b.prop('', b.mid.x, b.mid.y, width, height, true);
    clip.style.cssText += ';overflow:hidden;border-radius:8px';
    const milk = document.createElement('div');
    milk.style.cssText = 'position:absolute;left:-10%;top:0;width:120%;height:130%';
    milk.innerHTML = '<svg viewBox="0 0 240 200" preserveAspectRatio="none" style="width:100%;height:100%" aria-hidden="true"><path d="M0 6 C20 -2 40 -2 60 6 C80 14 100 14 120 6 C140 -2 160 -2 180 6 C200 14 220 14 240 6 V200 H0 Z" fill="#ffffff"/><path d="M0 6 C20 -2 40 -2 60 6 C80 14 100 14 120 6 C140 -2 160 -2 180 6 C200 14 220 14 240 6" fill="none" stroke="#c4d9ea" stroke-width="2.4"/></svg>';
    clip.append(milk);
    const level = (at: number) => height * (1 - Math.min(1, Math.max(0, (at - pour - 250) / (full - pour - 250))) * 0.9);
    track(milk, [[pour + 250, { y: height * 1.02, x: 0 }], ...range(12, (index): Key => { const at = pour + 250 + ((index + 1) / 12) * (full - pour - 250); return [at, { y: level(at), x: index % 2 ? width * 0.05 : -width * 0.05 }]; }), [4100, { x: 0 }, IN], [5000, { y: height * 1.1 }]]);
    const carton = Math.min(width * 0.36, 150);
    const stream = b.prop('', left + width * 0.9, b.mid.y, Math.max(12, width * 0.05), height, true);
    stream.style.cssText += ';background:linear-gradient(90deg, #ffffff, #e3eef7);border-radius:8px;transform-origin:50% 0;box-shadow:0 0 0 1px #c4d9ea';
    track(stream, [[pour, { sy: 0 }, IN], [pour + 260, { sy: 1 }], [full - 200, { y: 0 }, IN], [full + 100, { y: height, o: 0 }]]);
    for (const tile of b.tiles) {
      const color = LOOPS[(tile.row * 2 + tile.col * 3) % LOOPS.length]!;
      const turn = 150 + b.random() * 450;
      const loop = cover(tile, `inset:7%;border-radius:50%;box-sizing:border-box;border:${(b.size * 0.26).toFixed(1)}px solid ${color};box-shadow:0 0 0 1.4px #00000044, inset 0 0 0 1.4px #00000044`);
      track(loop, [[turn, { s: 0 }, OUT], [turn + 260, { s: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[turn + 40, { o: 1 }], [turn + 240, { o: 0 }]]);
      // Dry until the milk is there; from then on it rides on the top of it.
      const depth = (tile.y - top) / height;
      const wet = pour + 250 + ((1 - depth) / 0.9) * (full - pour - 250);
      const start = Math.min(wet, full - 100);
      const ride = range(6, (index): Key => {
        const at = start + ((index + 1) / 6) * (full + 200 - start);
        return [at, { y: Math.min(0, top + level(at) - tile.y - b.size * 0.15 + (tile.row % 3) * b.size * 0.5 * (index / 5)), x: (index % 2 ? 1 : -1) * b.size * 0.18, r: (index % 2 ? 12 : -12) * (tile.col % 2 ? 1 : -1) }, SOFT];
      });
      const away = 3850 + b.random() * 500;
      const side = tile.dx < 0 ? -1 : 1;
      track(tile.el, [[start, { y: 0 }, SOFT], ...ride, [away, {}, OUT], [away + 260, { y: top - tile.y - height * 0.1, x: side * b.size, r: side * 90 }, IN], [away + 900, { y: b.view.height - tile.y + 40, x: side * (b.view.width * 0.3 + b.size * 2 * b.random()), r: side * 360 }]]);
    }
    const jug = b.prop(svg('0 0 60 90', '<path d="M8 26 L20 6 H44 L54 26 V86 H8 Z" fill="#eaf4fb" stroke="#3a5a7a" stroke-width="2.6" stroke-linejoin="round"/><path d="M8 26 H54" stroke="#3a5a7a" stroke-width="2.4"/><path d="M8 44 H54 V70 H8 Z" fill="#5c9ad4"/><path d="M20 62 C18 52 26 48 31 48 C36 48 44 52 42 62 Z" fill="#fff"/>'), left + width * 0.9 + carton * 0.42, top - carton * 0.15, carton * 0.67, carton);
    track(jug, [[300, { x: b.view.width * 0.6, r: 0 }, OUT], [650, { x: 0 }, SOFT], [pour, { r: -112 }], [full - 250, {}, SOFT], [full, { r: -20 }, IN], [full + 450, { x: b.view.width * 0.7 }]]);
    b.say('swish', 400);
    b.say('splash', pour + 200, pour + 1100);
    b.say('bubble', ...range(6, (index) => pour + 500 + index * 380));
    b.say('rattle', 4200);
  }],
  win: [9400, (p) => {
    p.sky('linear-gradient(#ffe6b0, #ffd0a0)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('', mid, w, h * 0.13).style.background = 'repeating-linear-gradient(90deg, #7ac0c4 0 34px, #8fd0d0 34px 68px)';
    const foot = p.floor - h * 0.06;
    // One in another: each has a box, shakes it, and out comes somebody with a smaller one.
    const base = Math.min(h * 0.56, w * 0.42);
    const sizes = [base, base * 0.66, base * 0.43];
    const xs = [mid - base * 0.62, mid + base * 0.3, mid + base * 0.92];
    const times = [1100, 3900, 6100];
    const outs = [2900, 5200, 7600];
    const colors = ['#e0506b', '#7ab84a', '#8f6bd0'];
    const shake = (at: number, until: number, far: number): Key[] => range(Math.floor((until - at) / 95), (beat): Key => [at + beat * 95, { y: beat % 2 ? far : -far, r: beat % 2 ? 5 : -5 }]);
    for (const index of [2, 1, 0]) {
      const size = sizes[index]!;
      const x = xs[index]!;
      const before = index ? xs[index - 1]! : -size;
      const at = times[index]!;
      const born = index ? outs[index - 1]! : 200;
      const lifted = index ? sizes[index - 1]! * 0.5 : 0;
      const paint = [0, 5, 1][index]!;
      const group = p.prop(`<div style="position:absolute;left:0;bottom:0;width:78%;height:100%">${catSitSvg(paint, 'happy', 'up', { front: 'none' })}</div>`, x, size, size, foot);
      const land: Key[] = index ? [[born, { x: before + sizes[index - 1]! * 0.3 - x, y: -lifted, s: 0.2, o: 0, r: 0 }], [born + 20, { o: 1 }, OUT], [born + 280, { x: (before - x) * 0.4, y: -lifted - size * 0.5, s: 1, r: 200 }, IN], [born + 620, { x: 0, y: 0, r: 360 }, OUT], [born + 700, { sy: 0.85 }], [born + 800, { sy: 1 }]] : [[born, { x: -w * 0.7, r: 360 }, OUT], [born + 600, { x: 0 }]];
      track(group, [...land, [outs[index]!, {}, OUT], [outs[index]! + 120, { y: -size * 0.08 }, IN], [outs[index]! + 260, { y: 0 }], ...range(4, (beat): Key => [8060 + beat * 230 + index * 40, { r: 360 + (beat % 2 ? 5 : -5) }, SOFT])]);
      const [box, turned] = [hugged, tipped].map((held) => {
        const own = document.createElement('div');
        // It turns about the shoulders, and the arms go with it.
        own.style.cssText = 'position:absolute;left:0;bottom:0;width:78%;height:100%;transform-origin:50% 54%';
        own.innerHTML = held(paint, colors[index]!);
        group.append(own);
        return own;
      }) as unknown as [HTMLElement, HTMLElement];
      // Once, twice, and then in earnest, upside down.
      track(box, [[at, { y: 0, r: 0 }, SOFT], ...shake(at + 100, at + 500, size * 0.03), [at + 560, { y: 0, r: 0 }, SOFT], [at + 720, { r: 20 }], [at + 900, { r: 0 }], ...shake(at + 950, outs[index]! - 260, size * 0.045), [outs[index]! - 200, { y: 0, r: 0, o: 1 }], [outs[index]! - 199, { o: 0 }], [outs[index]! + 700, { o: 0 }], [outs[index]! + 701, { o: 1 }]]);
      track(turned, [[outs[index]! - 200, { o: 0, r: 0 }], [outs[index]! - 199, { o: 1 }], ...range(8, (beat): Key => [outs[index]! - 130 + beat * 95, { y: beat % 2 ? size * 0.03 : -size * 0.03, r: beat % 2 ? 6 : -4 }]), [outs[index]! + 700, { y: 0, r: 0, o: 1 }], [outs[index]! + 701, { o: 0 }]]);
      p.say('rattle', at + 100, at + 950, at + 1250);
      p.say('pop', outs[index]!);
      range(16 - index * 3, (one) => {
        const ring = p.prop(`<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke="#3a2a44" stroke-width="6.4"/><circle cx="10" cy="10" r="6.5" fill="none" stroke="${LOOPS[one % 5]}" stroke-width="4.4"/></svg>`, x + size * 0.15, size * 0.08, size * 0.08, foot - size * 0.45);
        const early = one < 6;
        const from = early ? at + 1000 + one * 110 : outs[index]! + (one - 6) * 25;
        const side = (p.random() - 0.35) * size * (early ? 0.9 : 1.5);
        track(ring, [[from, { o: 0 }], [from + 10, { o: 1 }, OUT], [from + 220, { x: side * 0.5, y: -size * (0.15 + p.random() * 0.3), r: 160 }, IN], [from + 620, { x: side, y: size * 0.44, r: 360 }, OUT], [from + 700, { x: side * 1.08, y: size * 0.38 }, IN], [from + 780, { x: side * 1.15, y: size * 0.44 }]]);
      });
    }
    // The last of them has the prize.
    const prize = p.prop(svg('0 0 40 40', '<path d="M20 3 L25 14 L37 15 L28 23 L31 35 L20 29 L9 35 L12 23 L3 15 L15 14 Z" fill="#ffd45c" stroke="#8a5c14" stroke-width="2.2" stroke-linejoin="round"/>'), xs[2]! + sizes[2]! * 0.2, sizes[2]! * 0.46, sizes[2]! * 0.46, foot - sizes[2]! * 0.55);
    track(prize, [[outs[2]!, { s: 0, y: sizes[2]! * 0.3 }, OUT], [outs[2]! + 300, { s: 1.3, y: -sizes[2]! * 0.55 }, SOFT], ...range(5, (beat): Key => [outs[2]! + 550 + beat * 230, { s: beat % 2 ? 1.2 : 1.05, r: beat % 2 ? 10 : -10 }, SOFT])]);
    p.voice('meow3', outs[0]! + 300);
    p.voice('kitten1', outs[1]! + 300);
    p.voice('kitten2', outs[2]! + 300);
    p.say('jingle', outs[2]! + 350);
  }],
  show: { shapes: ['star', 'dot', 'coin'], colors: LOOPS },
};
export default day;
