/** Holi: the tiles are little pots stacked in a tower of paws, and the top one is broken open; a gray wall gets one paw print, then a second, and a crowd has painted a garden. */
import { IN, OUT, SOFT, armOn, cover, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catRiderSvg, catSitSvg } from '../../ui/pets';

const POWDERS = ['#f0307a', '#ffb81c', '#28b0a0', '#7a4ae0', '#ff6a2c', '#4ac04a', '#2c8af0'];
const cloud = (paint: string) => `<svg viewBox="0 0 100 80" aria-hidden="true"><g fill="${paint}"><circle cx="24" cy="46" r="20"/><circle cx="48" cy="28" r="25"/><circle cx="76" cy="44" r="21"/><circle cx="50" cy="56" r="20"/><circle cx="8" cy="24" r="4"/><circle cx="92" cy="12" r="5"/><circle cx="20" cy="8" r="3"/><circle cx="96" cy="70" r="4"/></g></svg>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const count = b.tiles.length;
    let rows = 1;
    while ((rows * (rows + 1)) / 2 < count) rows += 1;
    const cat = Math.min(height * 0.2, width * 0.26);
    const size = Math.min(width / rows, (height * 0.7) / rows);
    const base = bottom - height * 0.12;
    const breaks = 3300;
    // The bottom row first; the last pot stands alone at the top.
    const order = [...b.tiles].sort((one, two) => two.y - one.y || Math.abs(one.dx) - Math.abs(two.dx));
    let [row, place] = [rows, 0];
    const top = { x: b.mid.x, y: base - (rows - 0.5) * size };
    const spare = (rows * (rows + 1)) / 2 - count;
    let skip = spare;
    for (const [index, tile] of order.entries()) {
      // Pots that are missing are missing in the bottom row, at its ends.
      const inRow = row === rows ? rows - skip : row;
      const x = b.mid.x + (place - (inRow - 1) / 2) * size;
      const y = base - (rows - row + 0.5) * size;
      const paint = POWDERS[(index * 3 + row) % POWDERS.length]!;
      cover(tile, 'inset:0', svg('0 0 40 40', `<ellipse cx="20" cy="9" rx="11" ry="3.6" fill="${paint}"/><path d="M8 9 H32 C31 13 38 18 37 26 C36 35 29 38 20 38 C11 38 4 35 3 26 C2 18 9 13 8 9 Z" fill="#c9683c" stroke="#5c2410" stroke-width="2"/><path d="M4 24 q4 -5 8 0 t8 0 t8 0 t8 0" fill="none" stroke="${paint}" stroke-width="3"/>`));
      const over = tile.el.lastElementChild!;
      const turns = 300 + b.random() * 450;
      track(over, [[turns, { o: 0 }], [turns + 180, { o: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[turns, { o: 1 }], [turns + 180, { o: 0 }]]);
      const at = 750 + (index / count) * 1500;
      const last = index === count - 1;
      const far = Math.hypot(x - top.x, y - top.y) / height;
      const bursts = breaks + (last ? 0 : 150 + far * 900);
      track(tile.el, [[at, { x: 0, y: 0, s: 1 }, SOFT], [at + 420, { x: x - tile.x, y: y - tile.y, s: (size / b.size) * 0.98 }, SOFT], ...(last ? [] : [[2700, { r: 0 }, SOFT], [2850, { r: 3 }, SOFT], [3000, { r: -3 }, SOFT], [3150, { r: 0 }]] as Key[]), [bursts, {}, OUT], [bursts + 130, { s: (size / b.size) * 1.35, r: b.random() * 60 - 30 }], [bursts + 220, { s: (size / b.size) * 0.4, o: 0 }]]);
      place += 1;
      if (place >= inRow) { place = 0; row -= 1; skip = 0; }
    }
    // Who holds it all up.
    const paws = Math.max(3, Math.min(5, Math.round(width / 100)));
    const wide = Math.min(armOn(b), (width / paws) * 0.8);
    const long = Math.max(height * 0.3, b.view.height - base + wide);
    for (const index of range(paws, (one) => one)) {
      const coat = catCoat([0, 1, 3, 5, 4, 2, 6][index]!);
      const arm = b.prop(reach(coat.fur, coat.line, (40 * long) / wide), b.mid.x + ((index + 0.5) / paws - 0.5) * width, base + long / 2 - wide * 0.3, wide, long);
      arm.style.zIndex = '4';
      track(arm, [[450, { y: b.view.height * 0.5 }, OUT], [850, { y: 0 }], [2700, {}, SOFT], [2850, { y: 5 }, SOFT], [3000, { y: 0 }, SOFT], [breaks, { y: 3 }], [4500, { y: 0 }, IN], [5100, { y: b.view.height * 0.6 }]]);
    }
    // Up the side, one stroke with a stick.
    const climber = b.prop(`${catRiderSvg(0).replace('<svg ', '<svg width="100%" height="100%" ')}`, top.x - cat * 0.62, top.y - cat * 0.1, cat * 0.8, cat);
    climber.style.zIndex = '4';
    const side = -width * 0.5;
    track(climber, [[2100, { x: side, y: base - top.y + cat, o: 0 }], [2110, { o: 1 }, OUT], ...range(4, (step): Key => [2300 + step * 160, { x: side * (1 - (step + 1) / 4), y: (base - top.y) * (1 - (step + 1) / 4), r: step % 2 ? 9 : -9 }]), [breaks - 260, { r: 0 }, OUT], [breaks - 120, { r: -18, y: -cat * 0.12 }, IN], [breaks, { r: 16, y: 0 }], [breaks + 250, {}, OUT], [breaks + 550, { x: -width * 0.1, y: -cat * 0.7, r: -60 }, IN], [4700, { x: -width * 0.2, y: b.view.height * 0.8, r: -260 }]]);
    // The stick is in its paw all the way, and swings about it.
    const stick = document.createElement('div');
    stick.style.cssText = `position:absolute;left:${cat * 0.65}px;top:calc(50% - 3.5px);width:${cat * 0.5}px;height:7px;border-radius:4px;background:#8a5a2c;box-shadow:0 0 0 1.6px #3a2410;transform-origin:12% 50%`;
    const coat = catCoat(0);
    const paw = document.createElement('div');
    paw.style.cssText = 'position:absolute;inset:0';
    paw.innerHTML = svg('0 0 40 50', `<circle cx="35.5" cy="25" r="3" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.3"/>`);
    climber.append(stick, paw);
    track(stick, [[2100, { r: -50 }], [breaks - 260, {}, OUT], [breaks - 120, { r: -72 }, IN], [breaks, { r: -8 }]]);
    // It comes down in every color there is.
    for (const index of range(14, (one) => one)) {
      const wide = width * (0.5 + (index % 3) * 0.14);
      const puff = b.prop(cloud(POWDERS[index % POWDERS.length]!), top.x, top.y, wide, wide * 0.8);
      puff.style.zIndex = '5';
      const at = breaks + 20 + index * 45;
      const part = index / 13;
      track(puff, [[at, { s: 0.05, o: 0 }], [at + 30, { o: 0.94 }, OUT], [at + 650, { s: 1, x: Math.sin(index * 2.3) * width * (0.14 + part * 0.3), y: (base - top.y) * part * 1.02, r: index * 25 }, SOFT], [4650 + part * 150, { s: 1.12 }, SOFT], [5500, { s: 1.5, o: 0, y: (base - top.y) * part - height * 0.08 }]]);
    }
    b.say('tok', 900, 1300, 1700, 2100);
    b.say('drum-low', 2400, 2700, 3000);
    b.say('drum-slap', 2550, 2850, 3150);
    b.say('shutter', breaks);
    b.say('boom', breaks + 120);
    b.voice('meow3', breaks + 350);
  }],
  win: [9900, (p) => {
    p.sky('repeating-linear-gradient(#0000000e 0 2px, transparent 2px 46px), repeating-linear-gradient(90deg, #0000000a 0 2px, transparent 2px 92px), linear-gradient(#b4b4b8, #96969c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('', mid, w, h * 0.12).style.background = 'linear-gradient(#8a8078, #6b645e)';
    /** A paw print, 50 x 56: a pad and four toes. */
    const print = (paint: string) => svg('0 0 50 56', `<g fill="${paint}"><path d="M25 25 C33 25 36 33 41 39 C47 47 40 55 32 53 C27 51.6 23 51.6 18 53 C10 55 3 47 9 39 C14 33 17 25 25 25 Z"/><ellipse cx="6.5" cy="25" rx="5.6" ry="7.6" transform="rotate(-24 6.5 25)"/><ellipse cx="17.5" cy="11.5" rx="6.2" ry="8.8" transform="rotate(-7 17.5 11.5)"/><ellipse cx="32.5" cy="11.5" rx="6.2" ry="8.8" transform="rotate(7 32.5 11.5)"/><ellipse cx="43.5" cy="25" rx="5.6" ry="7.6" transform="rotate(24 43.5 25)"/></g>`);
    const FLOWERS = phone ? [[0.24, 0.52], [0.7, 0.6], [0.47, 0.4], [0.1, 0.34], [0.88, 0.38], [0.36, 0.7], [0.82, 0.76], [0.13, 0.72], [0.58, 0.8]] : [[0.36, 0.52], [0.62, 0.58], [0.49, 0.4], [0.24, 0.36], [0.76, 0.38], [0.12, 0.56], [0.88, 0.56], [0.3, 0.74], [0.7, 0.78], [0.05, 0.34], [0.95, 0.34], [0.5, 0.74]];
    const size = Math.min(h * 0.15, w * 0.17);
    const ground = p.floor - h * 0.11;
    // One. A long wait. Two. Then nobody waits.
    const when = (index: number) => index === 0 ? 1100 : index === 1 ? 2700 : 3900 + (index - 2) * 240;
    const bloom = 6200;
    for (const [index, [x, y]] of FLOWERS.entries()) {
      const paint = POWDERS[index % POWDERS.length]!;
      const at = when(index);
      const [px, py] = [w * x!, p.floor - h * y!];
      const high = ground - py;
      const stem = p.prop(`<svg viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><path d="M20 100 C${index % 2 ? 8 : 32} 70 ${index % 2 ? 30 : 10} 40 20 0" fill="none" stroke="#2f9a4a" stroke-width="5" vector-effect="non-scaling-stroke"/></svg>`, px, size * 0.6, high, ground + h * 0.01);
      track(stem, [[bloom + index * 70, { sy: 0 }, OUT], [bloom + 700 + index * 70, { sy: 1 }]]);
      for (const side of [-1, 1]) {
        const leaf = p.prop(print('#4ac04a'), px + side * size * 0.34, size * 0.5, size * 0.56, ground - high * (side < 0 ? 0.3 : 0.46));
        track(leaf, [[bloom + 450 + index * 70, { s: 0, r: side * 62 }, OUT], [bloom + 650 + index * 70, { s: 1 }]]);
      }
      // Four more prints go round the first, and it is a flower.
      for (const turn of range(5, (one) => one)) {
        const mark = p.prop(print(turn % 2 ? POWDERS[(index + 1) % POWDERS.length]! : paint), px, size * 0.72, size * 0.8, py);
        mark.style.transformOrigin = '50% 96%';
        const set = turn === 0 ? at : Math.max(at + 500, 5100) + turn * 130 + index * 40;
        track(mark, [[set, { s: 1.25, r: turn * 72, o: 0 }], [set + 60, { s: 1, o: 0.96 }]]);
      }
      const heart = p.prop('', px, size * 0.36, size * 0.36, py + size * 0.18);
      heart.style.cssText += ';border-radius:50%;background:#ffe04a;box-shadow:0 0 0 2px #e0941c;transform-origin:50% 50%';
      const set = Math.max(at + 500, 5100) + 5 * 130 + index * 40;
      track(heart, [[set, { s: 0 }, OUT], [set + 160, { s: 1.2 }], [set + 260, { s: 1 }]]);
      // The first two painters are seen: an arm comes up, and goes.
      if (index < 2) {
        const coat = catCoat(index ? 4 : 0);
        const long = h;
        const wide = Math.min(84, Math.max(56, size * 0.8));
        const arm = p.prop(reach(coat.fur, coat.line, (40 * long) / wide), px, wide, long, py + long - size * 0.74);
        track(arm, [[at - 500, { y: h * 0.8 }, OUT], [at - 60, { y: 0 }], [at + 60, { s: 1.03 }, SOFT], [at + 350, { s: 1 }, IN], [at + 850, { y: h * 0.8 }]]);
      }
      if (index < 5) p.say('stamp', at);
    }
    const sun = Math.min(h * 0.16, w * 0.2);
    const rise = p.prop(range(10, (index) => `<div style="position:absolute;left:38%;top:-4%;width:24%;height:27%;transform-origin:50% 200%;transform:rotate(${index * 36}deg)">${print(index % 2 ? '#ffb81c' : '#ff6a2c')}</div>`).join('') + '<div style="position:absolute;left:27%;top:27%;width:46%;height:46%;border-radius:50%;background:#ffe04a"></div>', w * (phone ? 0.32 : 0.86), sun, sun, p.floor - h * (phone ? 0.9 : 0.84) + sun * 0.6);
    rise.style.transformOrigin = '50% 50%';
    track(rise, [[bloom + 700, { s: 0, r: -90 }, OUT], [bloom + 1200, { s: 1, r: 0 }], [9900, { r: 40 }]]);
    // The whole crowd, and nobody has the coat they came in.
    const crowd = phone ? 4 : 7;
    const tall = Math.min(h * 0.22, (w / crowd) * 0.95);
    for (const index of range(crowd, (one) => one)) {
      const spots = range(7, (one) => `<circle cx="${11 + ((index * 5 + one * 9) % 28)}" cy="${12 + ((index * 7 + one * 13) % 44)}" r="${3 + ((one + index) % 3) * 1.3}" fill="${POWDERS[(index + one) % POWDERS.length]}" opacity="0.85"/>`).join('');
      const one = p.prop(catSitSvg([5, 4, 1, 0, 5, 3, 4][index]!, 'happy').replace(/<\/svg>$/, `${spots}</svg>`), ((index + 0.5) / crowd) * w, tall * 0.78, tall, p.floor - h * 0.015);
      const at = 6900 + index * 90;
      track(one, [[at, { y: tall * 1.3 }, OUT], [at + 260, { y: -tall * 0.1 }, SOFT], [at + 380, { y: 0 }], ...range(8, (beat): Key => [7950 + beat * 220 + (index % 2) * 110, { y: beat % 2 ? 0 : -tall * 0.16, r: beat % 4 < 2 ? 5 : -5 }, SOFT])]);
      const puff = p.prop(cloud(POWDERS[(index * 2) % POWDERS.length]!), ((index + 0.5) / crowd) * w, tall * 0.9, tall * 0.72, p.floor - tall * 0.7);
      const throws = 8000 + index * 170;
      track(puff, [[throws, { s: 0.1, o: 0 }], [throws + 30, { o: 0.9 }, OUT], [throws + 500, { s: 1, y: -h * 0.12 }, SOFT], [throws + 1200, { s: 1.4, y: -h * 0.16, o: 0 }]]);
    }
    p.voice('meow1', 1700);
    p.voice('trill1', 3200);
    p.say('drum-low', 3900, 4400, 4900, 5400, 5900, 7900, 8400, 8900);
    p.say('drum-slap', 4150, 4650, 5150, 5650, 8150, 8650, 9150);
    p.say('jingle', bloom + 900);
    p.say('pop', 8000, 8340, 8680);
  }],
  show: { shapes: ['dot', 'petal', 'spark'], colors: POWDERS },
};
export default day;
