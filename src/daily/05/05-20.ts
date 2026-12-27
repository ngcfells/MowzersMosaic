/** World Bee Day: the squares turn six-sided, fill with honey and are capped with wax; a bee dances a figure eight, and the others read it as a map and fly it. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** A bee, 60 x 44, facing right. Its wings beat. */
const BEE = svg('0 0 60 44', '<g class="wings" style="transform-origin:28px 18px"><ellipse cx="24" cy="9" rx="8" ry="12" transform="rotate(-24 24 9)" fill="#e8f6ff" fill-opacity="0.900" stroke="#5c6a7c" stroke-width="1.600"/><ellipse cx="34" cy="9" rx="8" ry="12" transform="rotate(12 34 9)" fill="#e8f6ff" fill-opacity="0.900" stroke="#5c6a7c" stroke-width="1.600"/></g><path d="M5 27 L-1 26 L5 30 Z" fill="#3c2408"/><ellipse cx="25" cy="27" rx="21" ry="13" fill="#ffc83c" stroke="#3c2408" stroke-width="2.200"/><path d="M15 16 C11 22 11 32 15 38 L21 39.500 C17 32 17 22 21 14.500 Z M27 14 C24 22 24 32 27 40 L33 39 C31 32 31 22 33 15 Z" fill="#3c2408"/><circle cx="46" cy="25" r="10" fill="#ffd860" stroke="#3c2408" stroke-width="2.200"/><circle cx="49" cy="23" r="2.200" fill="#3c2408"/><circle cx="49.700" cy="22.300" r="0.700" fill="#fff"/><path d="M47 29 q3 3 6 0" fill="none" stroke="#3c2408" stroke-width="1.500" stroke-linecap="round"/><path d="M44 16 C44 9 48 7 50 6 M50 16 C51 11 54 9 57 9" fill="none" stroke="#3c2408" stroke-width="1.700" stroke-linecap="round"/>');
const HEX = 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const pull = 3900;
    for (const tile of b.tiles) {
      const far = Math.hypot(tile.dx, tile.dy) / Math.hypot(width / 2, height / 2);
      const at = 300 + far * 700;
      // Every second row half a cell on, as bees do it.
      const shift = tile.row % 2 ? b.size * 0.250 : -b.size * 0.250;
      const cell = cover(tile, `inset:-9% -1%;clip-path:${HEX};background:#e09820;overflow:hidden`, `<div style="position:absolute;inset:9%;clip-path:${HEX};background:#6a3c08;overflow:hidden"><div class="honey" style="position:absolute;inset:0;background:linear-gradient(#ffd050, #f09c18);transform-origin:50% 100%"></div><div style="position:absolute;left:22%;top:24%;width:20%;height:14%;border-radius:50%;background:#fff6c8;opacity:0.800"></div></div>`);
      track(cell, [[at, { s: 0, r: -60 }, OUT], [at + 300, { s: 1.080, r: 0 }], [at + 400, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at + 60, { o: 1 }], [at + 280, { o: 0 }]]);
      const fills = 1300 + ((top + height - tile.y) / height) * 700 + b.random() * 200;
      cell.querySelector('.honey')!.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { delay: fills, duration: 420, easing: 'ease-out', fill: 'both' });
      const wax = cover(tile, `inset:-3% 5%;clip-path:${HEX};background:radial-gradient(circle at 40% 34%, #fff2cc, #ecc888 70%, #d8a85c);z-index:6`);
      const caps = 2450 + ((tile.row * 5 + tile.col * 7) % 11) * 90;
      track(wax, [[caps, { s: 0 }, OUT], [caps + 220, { s: 1 }]]);
      // The bee keeper takes the frame out, straight up.
      track(tile.el, [[at, { x: 0 }, SOFT], [at + 400, { x: shift, y: 0 }], [pull, { y: 0 }, SOFT], [pull + 250, { y: height * 0.020 }, IN], [pull + 1250, { y: -b.view.height * 1.250 }]]);
    }
    const [wide, tall] = [width * 1.100, height * 1.060];
    const frame = b.prop(`<svg viewBox="0 0 ${wide.toFixed(0)} ${tall.toFixed(0)}" aria-hidden="true"><path d="M7 7 H${(wide - 7).toFixed(0)} V${(tall - 7).toFixed(0)} H7 Z" fill="none" stroke="#7a5020" stroke-width="14" stroke-linejoin="round"/><path d="M7 7 H${(wide - 7).toFixed(0)} V${(tall - 7).toFixed(0)} H7 Z" fill="none" stroke="#d8a868" stroke-width="9" stroke-linejoin="round"/></svg>`, left + width / 2, top + height / 2, wide, tall);
    frame.style.zIndex = '6';
    track(frame, [[3300, { o: 0 }], [3600, { o: 1 }], [pull, { y: 0 }, SOFT], [pull + 250, { y: height * 0.020 }, IN], [pull + 1250, { y: -b.view.height * 1.250 }]]);
    const big = Math.min(width * 0.2, 62);
    for (const index of range(5, (one) => one)) {
      const bee = b.prop(BEE, 0, 0, big, big * 0.733);
      bee.style.zIndex = '7';
      const from = index % 2 ? -1 : 1;
      const spot = (step: number) => ({ x: left + width * ((index * 0.37 + step * 0.41) % 1), y: top + height * ((index * 0.23 + step * 0.29) % 1) });
      track(bee, [[1000 + index * 90, { x: b.mid.x + from * (b.view.width / 2 + big), y: top + (index / 5) * height }, SOFT], ...range(6, (step): Key => [1450 + index * 60 + step * 370, { ...spot(step), r: step % 2 ? 10 : -10 }, SOFT]), [3500 + index * 40, {}, SOFT], [4300 + index * 40, { x: b.mid.x - from * (b.view.width / 2 + big), y: top - big }]]);
      bee.querySelector('.wings')!.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.4)' }, { transform: 'scaleY(1)' }], { duration: 120, iterations: 45 });
    }
    b.say('hum', 1100, 2300);
    b.say('bubble', 1500, 1900);
    b.say('stamp', 2600, 2900, 3200);
    b.say('whoosh', pull + 300);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#a0dcf4, #e4f4d4)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V44 C70 16 150 46 230 26 C300 10 360 34 400 22 V100 Z" fill="#b4dc90"/><path d="M0 100 V64 C110 46 270 72 400 52 V100 Z" fill="#94cc74"/></svg>', mid, w, h * 0.44);
    const span = Math.min(w, h * 1.9);
    const hiveX = mid - span * (phone ? 0.24 : 0.32);
    const goalX = mid + span * (phone ? 0.3 : 0.36);
    const foot = p.floor - h * 0.08;
    const bloom = h * 0.32;
    // Far off: the best flower there is this week.
    p.prop(svg('0 0 80 120', `<path d="M40 118 C38 90 42 70 40 40" fill="none" stroke="#3c8a3c" stroke-width="5" stroke-linecap="round"/><path d="M40 92 C24 90 14 80 12 66 C28 66 38 76 40 92 Z M41 80 C56 78 66 68 68 54 C52 56 42 66 41 80 Z" fill="#6ab850" stroke="#1f5a24" stroke-width="2.200" stroke-linejoin="round"/><g fill="#ff8ab4" stroke="#8a2c58" stroke-width="2.200">${range(9, (one) => `<ellipse cx="40" cy="12" rx="8.500" ry="14" transform="rotate(${one * 40} 40 32)"/>`).join('')}</g><circle cx="40" cy="32" r="11" fill="#ffd45c" stroke="#8a5a0c" stroke-width="2.200"/>`), goalX, bloom * 0.667, bloom, foot + h * 0.020);
    // The dance floor is the comb at the hive's door, big enough to see from the back row.
    const comb = Math.min(span * 0.46, h * 0.52);
    const combFoot = foot - h * 0.020;
    p.prop(svg('0 0 120 120', `<path d="M60 -6 V8 M14 8 H106" stroke="#7a5020" stroke-width="6" stroke-linecap="round"/><path d="M14 10 H106 C118 40 114 82 92 102 C76 116 44 116 28 102 C6 82 2 40 14 10 Z" fill="#f0b040" stroke="#7a4810" stroke-width="3" stroke-linejoin="round"/><g fill="#e09a28" stroke="#c07c14" stroke-width="1.600">${range(38, (one) => { const row = Math.floor(one / 6); const x = 22 + (one % 6) * 15 + (row % 2 ? 7.500 : 0); const y = 24 + row * 13; return Math.hypot((x - 60) / 50, (y - 58) / 50) > 0.950 ? '' : `<path d="M${x} ${y - 8} l7 4 v8 l-7 4 l-7 -4 v-8 Z"/>`; }).join('')}</g>`), hiveX, comb, comb, combFoot);
    const size = Math.min(h * 0.13, comb * 0.3);
    const heart = { x: hiveX, y: combFoot - comb * 0.5 };
    const wings = (bee: HTMLElement) => bee.querySelector('.wings')!.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.35)' }, { transform: 'scaleY(1)' }], { duration: 110, iterations: 90 });
    // Straight up the middle with a shake, round to the right; up the middle, round to the left. That is all the grammar.
    const lap = 1350;
    const step = (turn: number): Key[1] => {
      const half = turn % 1;
      const way = Math.floor(turn) % 2 ? -1 : 1;
      const slant = 0.45;
      const [wide, tall] = [comb * 0.250, comb * 0.220];
      if (half < 0.4) { const part = half / 0.4; return { x: (part - 0.5) * tall * 2 * slant + (Math.round(part * 8) % 2 ? 1 : -1) * comb * 0.022, y: (0.5 - part) * tall * 2, r: -58 + (Math.round(part * 8) % 2 ? 10 : -10) }; }
      const angle = ((half - 0.4) / 0.6) * Math.PI;
      return { x: Math.cos(angle) * tall * slant + Math.sin(angle) * wide * way, y: -Math.cos(angle) * tall, r: -58 + way * ((half - 0.4) / 0.6) * 360 };
    };
    const [start, laps] = [900, 3];
    const danced = start + laps * lap;
    const dancer = p.prop(BEE, heart.x, size, size * 0.733, heart.y + size * 0.367);
    dancer.style.transformOrigin = '50% 60%';
    wings(dancer);
    const dance: Key[] = [];
    for (const index of range(laps * 20 + 1, (one) => one)) {
      const pose = step(Math.min(index / 20, laps - 0.0001));
      // At the seam it stands as it began; the turn is not carried over.
      dance.push([start + (index / 20) * lap, { ...pose, r: pose.r! % 360 > 180 ? pose.r! - 360 : pose.r }]);
    }
    // What it says, written on the air: a line that goes from the comb over the hills, in loops.
    const from = { x: heart.x, y: heart.y };
    const to = { x: goalX, y: foot - bloom * 0.760 };
    const wide = to.x - from.x;
    const route = (part: number) => { const loop = part * Math.PI * 4; return { x: from.x + wide * part + Math.sin(loop) * wide * 0.090, y: from.y + (to.y - from.y) * part - Math.sin(part * Math.PI) * h * 0.24 + (1 - Math.cos(loop)) * h * 0.040 }; };
    const [mapLeft, mapTop] = [0, p.floor - h];
    const dots = range(26, (one) => one / 25);
    for (const part of dots.slice(2)) {
      const { x, y } = route(part);
      const dot = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.200" fill="#fff" stroke="#e08a18" stroke-width="1.600"/></svg>', x + mapLeft, h * 0.020, h * 0.020, y + h * 0.010 + mapTop * 0);
      const at = start + 700 + part * (danced - start - 800);
      track(dot, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 180, { s: 1.200 }], [at + 260, { s: 1 }], [9100, { o: 1 }], [9700, { o: 0 }]]);
    }
    // The readers: they nod in time, and then they go, one behind the other, and on the way each makes the same loops.
    const readers = 5;
    const flies = danced + 250;
    for (const index of range(readers + 1, (one) => one)) {
      const own = index === 0;
      const bee = own ? dancer : p.prop(BEE, heart.x, size * 0.820, size * 0.601, heart.y + size * 0.300);
      if (!own) { bee.style.transformOrigin = '50% 60%'; wings(bee); }
      const angle = ((index - 1) / readers) * Math.PI * 2 + 0.300;
      const seat = { x: Math.cos(angle) * comb * 0.460, y: Math.sin(angle) * comb * 0.420 };
      const leaves = flies + index * 260;
      const lands = Math.min(9000, leaves + 2300);
      const rest = own ? { x: 0, y: -h * 0.030 } : { x: (index % 2 ? 1 : -1) * bloom * (0.120 + index * 0.040), y: ((index * 3) % 5 - 2) * bloom * 0.080 };
      const way = range(14, (one): Key => { const { x, y } = route((one + 1) / 14); const last = one === 13; return [leaves + ((one + 1) / 14) * (lands - leaves), { x: x - heart.x + (last ? rest.x : 0), y: y - heart.y + (last ? rest.y : 0), r: last ? 0 : one % 2 ? 9 : -9 }]; });
      const nods: Key[] = own ? dance : [[300, { ...seat, r: 0 }, SOFT], ...range(8, (one): Key => [start + 400 + one * 440, { r: one % 2 ? 12 : -12 }, SOFT])];
      const end = way.at(-1)![1];
      track(bee, [...nods, [leaves, { r: 0 }], ...way, ...range(3, (one): Key => [lands + (one + 1) * 300, { y: end.y! + (one % 2 ? 0 : -h * 0.014) }, SOFT])]);
    }
    p.say('hum', 900, 2600, 5400, 7000);
    p.say('fiddle', 1000, 2350, 3700);
    p.say('swish', flies, flies + 520, flies + 1040);
    p.say('pop', 8200);
  }],
  show: { shapes: ['flower', 'petal', 'dot'], colors: ['#ffc83c', '#ff8ab4', '#fff2cc', '#94cc74'] },
};
export default day;
