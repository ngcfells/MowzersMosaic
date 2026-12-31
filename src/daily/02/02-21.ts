/** Card Reading Day: the tiles turn over as cards and a cat keeps the best three; out of one old card a whole paper town stands up. */
import { IN, OUT, SOFT, cover, range, reach, sitAt, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg, sitShoulder } from '../../ui/pets';
import { SITTING } from '../../ui/season-kit';

const PICTURES = [
  '<path d="M15 24 C5 17 4 9 10 8 C13 8 14 10 15 12 C16 10 17 8 20 8 C26 9 25 17 15 24 Z" fill="#e0405c"/>',
  '<path d="M7 24 V15 H23 V24 Z" fill="#f3b8c4"/><path d="M7 16 q2.7 4 5.3 0 q2.7 4 5.3 0 q2.7 4 5.4 0" fill="#fff"/><path d="M15 15 V9" stroke="#5c9ac4" stroke-width="2"/><path d="M15 4 C18 7 17 9 15 9 C13 9 12 7 15 4 Z" fill="#ffb02e"/>',
  '<path d="M15 5 L17.8 11.6 L25 12 L19.5 16.6 L21.3 23.6 L15 19.8 L8.7 23.6 L10.5 16.6 L5 12 L12.2 11.6 Z" fill="#f0b02e"/>',
  '<path d="M15 16 V26" stroke="#4c8a3c" stroke-width="2"/><g fill="#8f6bd0"><circle cx="15" cy="7" r="3.4"/><circle cx="19" cy="10" r="3.4"/><circle cx="17.5" cy="15" r="3.4"/><circle cx="12.5" cy="15" r="3.4"/><circle cx="11" cy="10" r="3.4"/></g><circle cx="15" cy="11" r="2.6" fill="#ffe27a"/>',
];

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height, bottom } = b.box;
    const best = [0.3, 0.62, 0.44].map((part, index) => b.tiles[Math.min(b.tiles.length - 1, Math.floor(b.rows * [0.3, 0.45, 0.66][index]!) * b.cols + Math.floor(part * b.cols))]!);
    const take = [1950, 2850, 3750];
    const home = { x: b.mid.x, y: bottom - height * 0.13 };
    for (const tile of b.tiles) {
      const turn = 250 + ((tile.row + tile.col) / (b.rows + b.cols)) * 1400;
      const card = cover(tile, 'inset:2%;border-radius:12%;background:#fffaf0;box-shadow:inset 0 0 0 1px #c9b08a', `<svg viewBox="0 0 30 30" aria-hidden="true">${PICTURES[(tile.row * 3 + tile.col * 7) % PICTURES.length]}</svg>`);
      track(card, [[turn + 150, { o: 0 }], [turn + 151, { o: 1 }]]);
      const flip: Key[] = [[turn, { ry: 0 }, IN], [turn + 150, { ry: 90 }], [turn + 151, { ry: -90 }, OUT], [turn + 320, { ry: 0 }]];
      const kept = best.indexOf(tile);
      if (kept >= 0) {
        const at = take[kept]!;
        tile.el.style.zIndex = '4';
        const big = Math.min(2.6, (width * 0.24) / b.size);
        track(tile.el, [...flip, [at, {}, OUT], [at + 220, { s: big, r: 8 }], [at + 420, {}, SOFT], [at + 680, { x: home.x - tile.x + (kept - 1) * width * 0.2, y: home.y - tile.y - height * 0.17, r: (kept - 1) * 14 }], [4500, {}, IN], [5050, { y: home.y - tile.y + height * 0.6 }]]);
        continue;
      }
      // The others go back in the box, a handful at a time.
      const at = 3950 + (tile.row / b.rows) * 300 + b.random() * 180;
      const side = tile.col % 2 ? 1 : -1;
      track(tile.el, [...flip, [at, {}, IN], [at + 650, { x: side * (b.view.width / 2 + b.size * 2) - tile.dx, y: -b.size * (1 + b.random() * 3), r: side * 160 }]]);
    }
    const size = Math.min(width * 0.52, 190);
    const coat = catCoat(4);
    const thick = Math.min(width * 0.15, 58);
    const face = size * 0.8;
    const tall = face * 1.8;
    const faceY = home.y + size * 0.1;
    // It has two front legs, and the one that is out for a card is not also on the floor.
    const sides = best.map((tile): 1 | -1 => (tile.x < home.x ? -1 : 1));
    const out = (index: number) => [take[index]! - 200, take[index]! + 690] as const;
    const nods: Key[] = [[1300, { y: b.view.height * 0.6 }, OUT], [1700, { y: 0 }], ...take.flatMap((at, index): Key[] => [[at - 150, {}, SOFT], [at + 80, { r: sides[index]! * 3 }], [at + 400, {}, SOFT], [at + 540, { r: 0 }]]), [4500, {}, IN], [5050, { y: b.view.height * 0.6 }]];
    for (const front of ['both', 'left', 'right'] as const) {
      const cat = sitAt(b, 4, 'calm', home.x, faceY, face, '', { front });
      cat.style.zIndex = '5';
      track(cat, nods);
      const shown = (index: number) => (sides[index] === 1 ? 'left' : 'right');
      const show: Key[] = [[0, { o: front === 'both' ? 1 : 0 }]];
      for (const index of range(take.length, (one) => one)) { const [from, to] = out(index); show.push([from, {}], [from + 1, { o: front === shown(index) ? 1 : 0 }], [to, {}], [to + 1, { o: front === 'both' ? 1 : 0 }]); }
      track(cat.firstElementChild!, show);
    }
    for (const [index, tile] of best.entries()) {
      const [sx, sy] = sitShoulder(sides[index]!);
      const from = { x: home.x + ((sx - 25) / 64) * tall, y: faceY + ((sy - 20) / 64) * tall };
      const long = Math.hypot(tile.x - from.x, tile.y - from.y) + thick * 0.3;
      const arm = b.prop(`<div style="position:absolute;inset:0;overflow:hidden"><div class="arm" style="position:absolute;inset:0">${reach(coat.fur, coat.line, Math.round((long / thick) * 40)).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div></div>`, from.x, from.y - long / 2, thick, long);
      arm.style.zIndex = '4';
      arm.style.transformOrigin = '50% 100%';
      arm.style.rotate = `${((Math.atan2(tile.x - from.x, from.y - tile.y) * 180) / Math.PI).toFixed(1)}deg`;
      const at = take[index]!;
      track(arm.querySelector('.arm')!, [[at - 199, { y: long }, OUT], [at, { y: 0 }, OUT], [at + 90, { y: -2 }], [at + 420, { y: 0 }, IN], [at + 690, { y: long }]]);
      b.say('swish', at - 200);
      b.say('tok', at);
    }
    b.say('snare', 350, 800, 1250);
    b.voice('trill1', 3800);
    b.say('whoosh', 4100);
  }],
  win: [8800, (p) => {
    p.sky('linear-gradient(#f3dcc0, #e6bf98)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('', mid, w, h * 0.3).style.background = 'linear-gradient(#a5704a, #84543a)';
    const wide = Math.min(w * 0.94, h * 1.1);
    const deep = wide * 0.24;
    const foot = p.floor - h * 0.06;
    const fold = foot - deep;
    const open = 1100;
    // The half that lies on the table, and the half that stands up behind it.
    p.prop('<svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path d="M16 0 H184 L200 50 H0 Z" fill="#dcefc4" stroke="#b08a5c" stroke-width="1.6" stroke-linejoin="round"/><path d="M92 50 C96 34 84 26 98 0 H108 C100 24 116 34 114 50 Z" fill="#f6e6c4"/></svg>', mid, wide, deep, foot);
    const back = p.prop('<svg viewBox="0 0 168 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V6 Q0 0 6 0 H162 Q168 0 168 6 V100 Z" fill="#bfe3f3" stroke="#b08a5c" stroke-width="1.6"/><circle cx="136" cy="24" r="11" fill="#ffe27a"/><path d="M20 34 q6 -12 16 -5 q12 -8 16 5 Z M84 22 q5 -9 13 -4 q9 -6 12 4 Z" fill="#ffffff"/><path d="M0 100 V72 C40 54 70 76 104 64 C130 56 150 66 168 60 V100 Z" fill="#a9d48a"/></svg>', mid, wide * 0.84, h * 0.62, fold + 2);
    track(back, [[open, { sy: 0.02 }, SOFT], [open + 900, { sy: 1.04 }, SOFT], [open + 1150, { sy: 1 }]]);
    const lid = p.prop('<svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path d="M16 0 H184 L200 50 H0 Z" fill="#e0607a" stroke="#8a2c40" stroke-width="1.6" stroke-linejoin="round"/><path d="M100 40 C78 30 78 12 92 12 C97 12 99 16 100 19 C101 16 103 12 108 12 C122 12 122 30 100 40 Z" fill="#ffe3e6"/></svg>', mid, wide, deep, foot);
    lid.style.transformOrigin = '50% 0';
    track(lid, [[300, { y: 0 }], [open, { sy: 1 }, IN], [open + 380, { sy: 0 }], [open + 390, { o: 0 }]]);
    const HOUSE = (wall: string, roof: string, tall: number) => svg(`0 0 60 ${tall}`, `<path d="M4 ${tall} V26 H56 V${tall} Z" fill="${wall}" stroke="#7a5a3c" stroke-width="1.6"/><path d="M0 28 L30 2 L60 28 Z" fill="${roof}" stroke="#7a5a3c" stroke-width="1.6" stroke-linejoin="round"/><path d="M13 36 h12 v13 h-12 Z M35 36 h12 v13 h-12 Z" fill="#fff3b8" stroke="#7a5a3c" stroke-width="1.4"/><path d="M23 ${tall} v-18 h14 v18 Z" fill="#7a5a3c"/>`);
    const TREE = svg('0 0 40 70', '<path d="M17 70 V44 H23 V70 Z" fill="#8a5a34"/><path d="M20 2 C36 8 38 30 32 42 C26 50 14 50 8 42 C2 30 4 8 20 2 Z" fill="#6fae52" stroke="#4a7a34" stroke-width="1.6"/>');
    const MILL = svg('0 0 60 100', '<path d="M18 100 L24 34 H36 L42 100 Z" fill="#fff6e4" stroke="#7a5a3c" stroke-width="1.6"/><path d="M22 36 L30 22 L38 36 Z" fill="#c9525c" stroke="#7a5a3c" stroke-width="1.6"/><path d="M26 100 v-16 h8 v16 Z" fill="#7a5a3c"/>');
    const CHURCH = svg('0 0 70 130', '<path d="M6 130 V82 H64 V130 Z" fill="#f6e2c0" stroke="#7a5a3c" stroke-width="1.6"/><path d="M22 130 V46 H48 V130 Z" fill="#fff0d2" stroke="#7a5a3c" stroke-width="1.6"/><path d="M18 48 L35 4 L52 48 Z" fill="#5c8ab8" stroke="#7a5a3c" stroke-width="1.6" stroke-linejoin="round"/><circle cx="35" cy="64" r="8" fill="#ffffff" stroke="#7a5a3c" stroke-width="1.6"/><path d="M35 59 V64 H39" stroke="#7a5a3c" stroke-width="1.6" fill="none"/><path d="M28 130 v-22 q7 -8 14 0 v22 Z" fill="#7a5a3c"/>');
    // From the back to the front: where on the card, how tall, and what.
    const town: [number, number, number, number, string][] = [
      [0.5, 0.06, 0.4, 70 / 130, CHURCH], [0.2, 0.1, 0.34, 60 / 100, MILL], [0.79, 0.1, 0.27, 60 / 84, HOUSE('#f3c4a0', '#b5533a', 84)], [0.34, 0.24, 0.2, 40 / 70, TREE], [0.65, 0.26, 0.25, 60 / 80, HOUSE('#cfe0f0', '#4a6a94', 80)], [0.9, 0.46, 0.2, 40 / 70, TREE], [0.23, 0.5, 0.27, 60 / 84, HOUSE('#ffe3a0', '#6b9a4a', 84)], [0.09, 0.62, 0.19, 40 / 70, TREE], [0.78, 0.7, 0.27, 60 / 80, HOUSE('#f3b8c4', '#8a4a6b', 80)],
    ];
    for (const [index, [x, y, tall, shape, html]] of town.entries()) {
      const spread = 0.84 + y * 0.16;
      const [high, at] = [h * tall, open + 650 + index * 330];
      const one = p.prop(html, mid + (x - 0.5) * wide * spread, high * shape, high, fold + deep * y + 3);
      // It stands up out of the paper, a little too far, and settles.
      track(one, [[at, { sy: 0.01, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 300, { sy: 1.12 }, SOFT], [at + 460, { sy: 0.96 }, SOFT], [at + 600, { sy: 1 }]]);
      p.say('pop', at + 60);
    }
    const unit = (h * 0.34) / 100;
    const sails = p.prop(svg('0 0 60 60', range(4, (index) => `<path d="M30 30 L27 2 H38 L31 30 Z" transform="rotate(${index * 90} 30 30)" fill="#ffffff" stroke="#7a5a3c" stroke-width="1.4"/>`).join('')), mid - 0.3 * wide * 0.856, 62 * unit, 62 * unit, fold + deep * 0.1 - 66 * unit + 31 * unit);
    sails.style.transformOrigin = '50% 50%';
    const turns = open + 650 + 330 + 500;
    track(sails, [[turns, { s: 0, o: 0 }], [turns + 10, { o: 1 }, OUT], [turns + 300, { s: 1, r: 60 }], [8700, { r: 900 }]]);
    // Somebody lives there.
    const size = h * 0.12;
    for (const [index, [x, y, at]] of ([[0.37, 0.66, 5300], [0.63, 0.62, 5600], [0.5, 0.94, 5000]] as const).entries()) {
      const cat = p.prop(catSitSvg([0, 3, 1][index]!, 'happy'), mid + (x - 0.5) * wide, size * 1.5 * SITTING, size * 1.5, fold + deep * y);
      track(cat, [[at, { sy: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 260, { sy: 1.15 }], [at + 400, { sy: 1 }], ...range(8, (beat): Key => [at + 700 + beat * 240, { y: beat % 2 ? -size * 0.15 : 0, r: beat % 2 ? 6 : -6 }, SOFT])]);
    }
    p.say('swish', open);
    p.say('jingle', 4700);
    p.voice('kitten1', 5050);
    p.voice('purr', 6200);
  }],
  show: { shapes: ['paper', 'heart', 'star'], colors: ['#e0607a', '#ffe27a', '#6fae52', '#ffffff'] },
};
export default day;
