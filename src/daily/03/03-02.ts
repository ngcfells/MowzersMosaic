/** Rescue Cat Day: the doors of a shelter open one after another and somebody walks out of each; a small cat follows lit windows to the last door. */
import { IN, OUT, SOFT, range, sideSvg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [cols, rows] = [3, 4];
    const [wide, high] = [width / cols, height / rows];
    const opens = (index: number) => 1050 + index * 230;
    // Behind the doors it is warm.
    const room = b.prop('', b.mid.x, b.mid.y, width, height, true);
    room.style.cssText += `;border-radius:6px;background:repeating-linear-gradient(90deg, #b5895c 0 4px, transparent 4px ${wide}px), repeating-linear-gradient(#b5895c 0 4px, transparent 4px ${high}px), #ffe9c4`;
    track(room, [[300, { o: 0 }], [700, { o: 1 }], [4800, {}, SOFT], [5400, { o: 0 }]]);
    const order = range(cols * rows, (index) => (index * 5) % (cols * rows));
    for (const index of range(cols * rows, (one) => one)) {
      const [col, row] = [index % cols, Math.floor(index / cols)];
      const at = opens(order.indexOf(index));
      const hinge = left + col * wide;
      // A door is all the tiles in front of one room; it turns on its left side.
      const door = b.tiles.filter((tile) => Math.min(cols - 1, Math.floor((tile.x - left) / wide)) === col && Math.min(rows - 1, Math.floor((tile.y - top) / high)) === row);
      for (const tile of door) {
        tile.el.style.transformOrigin = `${(hinge - tile.x + tile.size / 2).toFixed(1)}px 50%`;
        track(tile.el, [[at, { ry: 0 }, SOFT], [at + 420, { ry: -84 }], [at + 700, {}], [at + 900, { o: 0 }]]);
      }
      const knob = b.prop('', hinge + wide * 0.88, top + (row + 0.5) * high, 12);
      knob.style.cssText += ';border-radius:50%;background:#ffd45c;box-shadow:0 0 0 2px #8a5c14';
      track(knob, [[350, { s: 0 }, OUT], [650, { s: 1 }], [at - 60, { r: 0 }], [at, { s: 1.3 }], [at + 60, { s: 0 }]]);
      const size = Math.min(wide * 0.84, high * 1.1);
      const x = hinge + wide / 2;
      const y = top + (row + 1) * high - size * 0.3 - 3;
      const side = col === 0 ? -1 : col === 2 ? 1 : row % 2 ? 1 : -1;
      const paint = [0, 3, 1, 5, 2, 4, 6, 0, 1, 5, 3, 2][index]!;
      const cat = b.prop(side < 0 ? sideSvg(paint).replace('<svg ', '<svg style="transform:scaleX(-1)" ') : sideSvg(paint), x, y, size, size * 0.6);
      cat.style.zIndex = '4';
      const far = side * (b.view.width / 2 + size);
      const go = at + 520;
      track(cat, [[at, { o: 0, s: 0.85 }], [at + 200, { o: 1 }, SOFT], [at + 450, { s: 1 }], ...range(9, (step): Key => [go + step * 150, { x: (far * step) / 8, y: step % 2 ? -size * 0.05 : 0, r: step % 2 ? 2 : -2 }])]);
      b.say('tok', at);
    }
    b.voice('trill1', 1500);
    b.voice('meow1', 2500);
    b.voice('kitten1', 3400);
  }],
  win: [9600, (p) => {
    p.sky('linear-gradient(#141a38, #34406b)');
    const [w, h] = [p.width, p.room];
    p.prop('', w / 2, w, h * 0.18).style.background = 'linear-gradient(#5c6480, #434a66)';
    const foot = p.floor - h * 0.17;
    const count = Math.max(4, Math.min(7, Math.round(w / (h * 0.42))));
    const wide = (w * 1.01) / count;
    const start = 1100;
    const each = 4600 / count;
    const home = 1100 + 4600;
    const size = Math.min(wide * 0.62, h * 0.2);
    const colors = ['#8a5c5c', '#5c6b8a', '#6b7a5c', '#8a7050', '#6b5c80', '#507a80', '#94604a'];
    for (const index of range(count, (one) => one)) {
      const last = index === count - 1;
      const x = (index + 0.5) * wide - w * 0.005;
      const tall = h * (last ? 0.56 : 0.42 + ((index * 5) % 3) * 0.07);
      const lit = last ? home - 900 : start + index * each - 150;
      const house = (glow: boolean) => {
        const pane = glow ? '#ffe08a' : '#27304f';
        const wall = last ? '#b5603c' : colors[index]!;
        return `<svg viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><path d="M3 160 V44 H97 V160 Z" fill="${wall}" stroke="#1c2036" stroke-width="2"/><path d="M-2 46 L50 6 L102 46 Z" fill="#3a3450" stroke="#1c2036" stroke-width="2" stroke-linejoin="round"/>${last ? `<path d="M62 160 V104 H88 V160 Z" fill="#5c2c1c" stroke="#1c2036" stroke-width="2"/><path d="M14 72 H50 V112 H14 Z" fill="${pane}" stroke="#fff3dc" stroke-width="3"/><path d="M32 72 V112 M14 92 H50" stroke="#fff3dc" stroke-width="2.4"/>` : `<path d="M28 74 H72 V118 H28 Z" fill="${pane}" stroke="#d9d0c0" stroke-width="3"/><path d="M50 74 V118 M28 96 H72" stroke="#d9d0c0" stroke-width="2.4"/>`}</svg>`;
      };
      p.prop(house(false), x, wide * 0.94, tall, foot);
      const bright = p.prop(house(true), x, wide * 0.94, tall, foot);
      track(bright, [[lit, { o: 0 }], [lit + 60, { o: 1 }], [lit + 130, { o: 0.4 }], [lit + 220, { o: 1 }]]);
      // The light falls on the street before it.
      const pool = p.prop('<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M26 0 H74 L96 40 H4 Z" fill="#ffe08a" opacity="0.38"/></svg>', x, wide * 0.9, h * 0.14, foot + h * 0.14);
      track(pool, [[lit, { o: 0 }], [lit + 260, { o: 1 }]]);
      p.say('candle', lit);
    }
    const mine = (count - 0.5) * wide - w * 0.005;
    const doorX = mine + wide * 0.235;
    const doorTall = h * 0.56 * 0.35;
    const door = p.prop('<svg viewBox="0 0 26 56" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H26 V56 H0 Z" fill="#ffe9b0"/></svg>', doorX, wide * 0.245, doorTall, foot);
    door.style.transformOrigin = '100% 50%';
    track(door, [[home + 350, { sx: 0 }, OUT], [home + 750, { sx: 1 }], [home + 2200, {}, IN], [home + 2500, { sx: 0 }]]);
    // It stops and looks up at every window. One of them must be the one.
    const body = p.prop(sideSvg(1), 0, size, size * 0.6, foot + h * 0.11);
    const at = (index: number) => (index + 0.5) * wide - w * 0.005;
    const keys: Key[] = [[start - 700, { x: -size }]];
    for (const index of range(count - 1, (one) => one)) {
      const from = index ? at(index - 1) : -size;
      const arrive = start + index * each + 100;
      const leave = index ? start + (index - 1) * each + 100 + each * 0.4 : start - 700;
      if (index) keys.push([leave, { y: 0, r: 0 }]);
      keys.push(...range(3, (step): Key => [leave + ((arrive - leave) * (step + 1)) / 4, { x: from + ((at(index) - from) * (step + 1)) / 4, y: step % 2 ? 0 : -size * 0.06, r: step % 2 ? 2 : -2 }]), [arrive, { x: at(index), y: 0, r: 0 }, OUT], [arrive + each * 0.2, { r: -9 }, SOFT]);
    }
    const leave = start + (count - 2) * each + 100 + each * 0.4;
    keys.push([leave, { r: 0 }], [home, { x: doorX - size * 0.56, y: 0 }, SOFT], [home + 700, {}, SOFT], [home + 1500, { x: doorX, y: -h * 0.105, s: 0.72 }], [home + 1700, { o: 1 }, SOFT], [home + 2100, { s: 0.6, o: 0 }]);
    track(body, keys);
    // And in the window of that house, a little later:
    const sill = foot - h * 0.56 * (48 / 160);
    const face = Math.min(wide * 0.29, h * 0.15);
    const inside = p.cat(1, mine - wide * 0.169, face * 1.15, sill);
    track(inside, [[home + 2500, { o: 0, y: face * 0.1 }], [home + 2850, { o: 1, y: 0 }], ...range(4, (beat): Key => [home + 3000 + beat * 220, { r: beat % 2 ? 5 : -5 }, SOFT])]);
    p.say('snow', start - 400, start + each, start + each * 2);
    p.voice('kitten1', home + 200);
    p.say('servo', home + 380);
    p.voice('trill2', home + 1300);
    p.say('tok', home + 2500);
    p.voice('purr', home + 2900);
  }],
  show: { shapes: ['heart', 'paw', 'star'], colors: ['#ffe08a', '#b5603c', '#ffb4cc', '#ffffff'] },
};
export default day;
