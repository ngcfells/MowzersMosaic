/** Tortilla Chip Day: the tiles snap into triangles and hop into the bowl that comes by; a tower of nachos stands until somebody takes the lowest chip. */
import { IN, OUT, SOFT, cover, held, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';
import { SITTING } from '../../ui/season-kit';

const CHIP = (turn = 0): string => svg('0 0 60 52', `<g transform="rotate(${turn} 30 30)"><path d="M29 3 C31 1 33 2 34 4 L57 45 C59 48 57 50 54 50 H7 C3 50 2 48 4 45 Z" fill="#f3c44e" stroke="#a5701c" stroke-width="2.6" stroke-linejoin="round"/><path d="M28 18 h1 M36 30 h1 M22 36 h1 M44 42 h1 M30 43 h1" stroke="#c98a2c" stroke-width="3" stroke-linecap="round"/></g>`);

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height, left, top } = b.box;
    // Up and down the board in broad sweeps, as far as each band is high.
    const bands = Math.max(3, Math.min(5, Math.round(height / (width * 0.34))));
    const band = height / bands;
    const [from, all] = [1250, 3000];
    const each = all / bands;
    const when = (x: number, y: number) => {
      const index = Math.min(bands - 1, Math.floor((y - top) / band));
      const part = (x - left) / width;
      return from + index * each + (index % 2 ? 1 - part : part) * each * 0.84;
    };
    for (const tile of b.tiles) {
      const snap = 250 + (tile.col + tile.row) * 28 + b.random() * 60;
      const halves = [cover(tile, 'background:#f3c44e;clip-path:polygon(0 0, 100% 0, 0 100%)'), cover(tile, 'background:#ecb83e;clip-path:polygon(100% 0, 100% 100%, 0 100%)')];
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[snap + 100, { o: 1 }], [snap + 180, { o: 0 }]]);
      for (const [index, half] of halves.entries()) {
        const side = index ? 1 : -1;
        track(half, [[snap, { o: 0 }], [snap + 120, { o: 1 }], [snap + 260, {}, OUT], [snap + 340, { x: side * b.size * 0.07, y: side * b.size * 0.07, r: side * 7 }]]);
      }
      const at = when(tile.x, tile.y);
      const middle = top + (Math.min(bands - 1, Math.floor((tile.y - top) / band)) + 0.5) * band;
      track(tile.el, [[at - 190, {}, OUT], [at - 40, { y: (middle - tile.y) * 0.5 - band * 0.42, r: 90 }, IN], [at + 110, { x: b.size * 0.2, y: middle - tile.y, s: 0.6, r: 200 }], [at + 111, { o: 0 }]]);
    }
    const size = Math.max(band * 0.9, width * 0.3);
    const bowl = b.prop(svg('0 0 120 80', '<ellipse cx="60" cy="20" rx="54" ry="15" fill="#c9341f" stroke="#33404a" stroke-width="3"/><g fill="#5c9a3c"><circle cx="40" cy="18" r="3"/><circle cx="66" cy="24" r="3"/><circle cx="84" cy="17" r="3"/></g><g fill="#ff8a5c"><circle cx="52" cy="24" r="4"/><circle cx="74" cy="16" r="4"/><circle cx="30" cy="22" r="3"/></g><path d="M5 20 C8 60 32 76 60 76 C88 76 112 60 115 20 C100 38 20 38 5 20 Z" fill="#3f7fa8" stroke="#33404a" stroke-width="3" stroke-linejoin="round"/><path d="M14 44 l10 8 l10 -4 l10 8 l12 -4 l12 4 l12 -8 l10 4 l10 -8" fill="none" stroke="#ffe27a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>'), left, top, size, size * 0.667);
    held(b, bowl, 2, [0.5, 0.95], 0, [[700, { x: -b.view.width * 0.6, y: band * 0.5 + size * 0.1 }, OUT], ...range(bands, (index): Key[] => {
      const y = band * (index + 0.5) + size * 0.1;
      const [a, c] = index % 2 ? [width, 0] : [0, width];
      const start = from + index * each;
      return [[start, { x: a, y, r: 0 }], [start + each * 0.42, { x: (a + c) / 2, y: y - 7, r: index % 2 ? 6 : -6 }], [start + each * 0.84, { x: c, y, r: 0 }, SOFT]];
    }).flat(), [from + all + 80, {}, IN], [from + all + 700, { x: bands % 2 ? b.view.width : -b.view.width }]]);
    b.say('crackle', 350, 700, 1050);
    b.say('chomp', ...range(8, (index) => from + 150 + index * 360));
  }],
  win: [8800, (p) => {
    p.sky('linear-gradient(#5cb8c4, #a9dcd0)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('', mid, w, h * 0.12).style.background = 'repeating-linear-gradient(90deg, #d9583a 0 26px, #f0b04a 26px 52px, #3f8a6a 52px 78px)';
    const foot = p.floor - h * 0.09;
    const rows = 8;
    const chip = Math.min(h * 0.15, w * 0.17);
    const step = chip * 0.56;
    p.prop(svg('0 0 200 30', '<path d="M4 6 H196 L170 26 H30 Z" fill="#f6efe0" stroke="#7a6a50" stroke-width="3" stroke-linejoin="round"/>'), mid, chip * 6.4, chip * 0.7, foot + chip * 0.3);
    const fall = 5400;
    const chips: { x: number; y: number; at: number; turn: number; row: number }[] = [];
    range(rows, (row) => {
      const count = Math.max(1, Math.round((rows - row) * 0.72));
      range(count, (index) => chips.push({ x: (index - (count - 1) / 2) * chip * 0.8, y: row * step, at: 600 + chips.length * 125, turn: [0, 180, 14, 166, -12][(index + row * 2) % 5]!, row }));
    });
    // The one everything stands on: in front, at the lowest row's right end.
    const key = { x: chip * 2.5, y: 0 };
    for (const [index, { x, y, at, turn, row }] of chips.entries()) {
      const one = p.prop(CHIP(turn), mid + x, chip, chip * 0.867, foot - y);
      const lean = row * row * 0.9;
      const gone = fall + 340 - row * 18;
      const side = index % 2 ? 1 : -1;
      const to = side * (chip * (1 + (index % 7) * 0.55));
      track(one, [[at, { y: -h, r: side * 200 }, IN], [at + 330, { y: 0, r: 0 }, OUT], [at + 400, { y: -4 }, IN], [at + 470, { y: 0 }], [Math.max(fall - 500, at + 480), {}, SOFT], [fall - 250, { x: -lean, r: -row }, SOFT], [fall, { x: lean * 1.3, r: row * 1.3 }, SOFT], [gone, { x: 0, r: 0 }, IN], [gone + 260 + row * 45, { x: to * 0.7, y: y - chip * (index % 3) * 0.2, r: side * 100 }, OUT], [gone + 360 + row * 45, { x: to * 0.85, y: y - chip * 0.35 - chip * (index % 3) * 0.2, r: side * 140 }, IN], [gone + 470 + row * 45, { x: to, y: y - chip * (index % 3) * 0.2, r: side * 180 }]]);
    }
    p.say('tok', ...range(10, (index) => 950 + index * 300));
    // Cheese runs down it once it is as high as it will be.
    const poured = 3900;
    const cheese = p.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0 C62 2 64 16 70 30 C76 44 84 52 86 74 C86 82 80 82 79 74 C76 62 72 60 70 66 V90 C69 98 62 98 61 90 C60 72 56 64 53 72 V82 C52 88 46 88 45 82 V62 C42 58 39 64 38 78 C37 86 30 86 30 78 C29 66 25 66 22 78 C20 84 13 82 14 74 C18 52 26 44 31 28 C36 14 40 2 50 0 Z" fill="#ffb02e" stroke="#c97a14" stroke-width="1.6"/></svg>', mid, chip * 2.9, rows * step * 0.56, foot - rows * step * 0.56);
    cheese.style.transformOrigin = '50% 0';
    track(cheese, [[poured, { sy: 0, o: 0 }], [poured + 10, { o: 1 }, IN], [poured + 700, { sy: 1 }], [fall, {}, SOFT], [fall + 340, {}, IN], [fall + 700, { y: rows * step * 0.5, sy: 0.2, sx: 1.7 }], [fall + 710, { o: 0 }]]);
    // They have all stood and waited so nicely.
    const size = Math.min(h * 0.23, w * 0.22);
    const lookers = [[-1, 0, 1], [1, 3, 0], [-1, 5, 2], [1, 1, 3]] as const;
    // Seen down to the chest: the table's edge is in front of the rest.
    const high = size * 1.9;
    for (const [index, [side, paint]] of lookers.entries()) {
      const far = Math.min(w / 2 - size * 0.62, chip * 3.3 + size * (0.5 + Math.floor(index / 2)));
      if (index > 1 && w < h * 1.2) break;
      const head = p.prop(catSitSvg(paint, 'calm'), mid + side * far, high * SITTING, high, p.floor + high * 0.42);
      const happy = p.prop(catSitSvg(paint, 'happy'), mid + side * far, high * SITTING, high, p.floor + high * 0.42);
      const hit = fall + 750 + index * 60;
      track(head, [[300 + index * 80, { y: size * 1.5 }, OUT], [700 + index * 80, { y: 0 }], [2000, {}, SOFT], [2300, { r: side * -9, y: -size * 0.05 }], [fall + 200, {}, OUT], [fall + 350, { sy: 1.08 }], [hit, { sy: 0.8, y: size * 0.25 }], [hit + 1, { o: 0 }]]);
      track(happy, [[hit, { o: 0, sy: 0.8, y: size * 0.25 }], [hit + 1, { o: 1 }, OUT], [hit + 260, { sy: 1, y: 0 }], ...range(12, (beat): Key => [hit + 420 + beat * 130, { sy: beat % 2 ? 0.93 : 1.02 }, SOFT])]);
    }
    // It wanted only the one.
    const lowest = p.prop(CHIP(8), mid + key.x, chip, chip * 0.867, foot + 2);
    const { fur, line } = catCoat(4);
    const thick = chip * 0.62;
    const long = w;
    const arm = p.prop(`<div style="position:absolute;left:${(long / 2 - thick / 2).toFixed(1)}px;top:${(thick / 2 - long / 2).toFixed(1)}px;width:${thick}px;height:${long}px;rotate:-90deg">${reach(fur, line, Math.round((long / thick) * 40))}</div>`, mid + key.x + chip * 0.34 + long / 2, long, thick, foot - chip * 0.05);
    const grab = fall - 420;
    track(arm, [[grab - 700, { x: long }, OUT], [grab - 250, { x: 0 }], [grab - 120, { x: -6 }], [grab + 20, { x: 0 }, IN], [grab + 420, { x: long * 0.7 }]]);
    track(lowest, [[600, { y: -h }, IN], [900, { y: 0 }], [grab + 20, {}, IN], [grab + 420, { x: long * 0.7 }]]);
    p.say('swish', grab - 600);
    p.say('squeak', grab + 60);
    p.say('servo', fall - 200);
    p.say('crackle', fall + 400, fall + 600, fall + 800);
    p.say('boom', fall + 640);
    p.say('chomp', fall + 1300, fall + 1600, fall + 1900, fall + 2200);
    p.voice('meow3', fall + 80);
  }],
  show: { shapes: ['star', 'dot', 'leaf'], colors: ['#f3c44e', '#d9583a', '#5c9a3c', '#ffffff'] },
};
export default day;
