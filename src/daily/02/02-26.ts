/** Tell a Fairy Tale Day: a beanstalk grows up through the board and takes the tiles to the clouds; a cat on ten mattresses still feels the one tile. */
import { IN, OUT, SOFT, curledCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const stalk = (tall: number): string => {
  const turns = Math.round(tall / 60);
  const side = (index: number) => (index % 2 ? 1 : -1);
  const path = `M50 ${tall} ${range(turns, (index) => { const y = tall - index * 60; return `C${50 + side(index) * 26} ${y - 20} ${50 + side(index) * 26} ${y - 40} 50 ${y - 60}`; }).join(' ')}`;
  const leaves = range(turns, (index) => {
    const y = tall - index * 60 - 30;
    return `<g transform="translate(${50 + side(index) * 18} ${y}) scale(${side(index)} 1)"><path d="M0 4 C4 -14 22 -20 36 -14 C32 2 16 12 0 4 Z" fill="#6fbf4a" stroke="#2f6a24" stroke-width="2.2" stroke-linejoin="round"/><path d="M2 3 C12 -2 22 -8 32 -12" stroke="#2f6a24" stroke-width="1.6" fill="none"/></g>`;
  }).join('');
  return svg(`0 0 100 ${tall}`, `<path d="${path}" fill="none" stroke="#2f6a24" stroke-width="17" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#58a53c" stroke-width="12" stroke-linecap="round"/>${leaves}<path d="M50 ${tall - turns * 60} c-2 -14 14 -18 16 -8 c1 7 -8 7 -8 2" fill="none" stroke="#2f6a24" stroke-width="5" stroke-linecap="round"/>`);
};
const CLOUD = svg('0 0 120 64', '<path d="M24 60 C6 60 2 42 16 36 C14 18 36 12 44 22 C52 4 80 6 84 24 C104 18 118 34 108 46 C108 56 100 60 92 60 Z" fill="#ffffff" stroke="#a9c8dc" stroke-width="3" stroke-linejoin="round"/><path d="M36 44 C40 38 48 38 52 44 M70 38 C74 32 82 32 86 38" fill="none" stroke="#cfe2ee" stroke-width="3" stroke-linecap="round"/>');

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height, top, bottom } = b.box;
    const wide = Math.min(width * 0.42, 170);
    const unit = wide / 100;
    const long = Math.ceil((height * 1.25) / unit / 60) * 60 + 20;
    const tall = long * unit;
    const [from, up] = [600, 2900];
    const rise = tall + 30;
    const vine = b.prop(stalk(long), b.mid.x, bottom + tall / 2, wide, tall, true);
    track(vine, [[from, { y: 0 }, SOFT], [up, { y: -rise * 0.9 }], [up + 200, { y: -rise * 0.87 }, SOFT], [4300, {}, IN], [5200, { y: -rise - height * 1.2 }]]);
    const cloudy = top + height * 0.06;
    for (const tile of b.tiles) {
      // When its tip comes by, a tile is pushed aside; then the leaves take it along.
      const part = (bottom - tile.y) / height;
      const side = tile.dx < 0 ? -1 : 1;
      const at = from + 200 + part * (up - from) * 0.7 + (Math.abs(tile.dx) / width) * 260;
      const go = Math.max(at + 420, 1700 + (1 - part) * 1500 + b.random() * 300);
      const lean = side * b.size * 0.45;
      track(tile.el, [[at, { x: 0 }, OUT], [at + 220, { x: lean, y: -b.size * 0.3, r: side * 14 }, SOFT], [at + 400, { y: -b.size * 0.15 }], [go, {}, IN], [go + 520, { x: tile.dx * -0.35 + lean, y: (cloudy - tile.y) * 0.55, r: side * -20, s: 0.85 }, OUT], [go + 1000, { x: tile.dx * -0.15, y: cloudy - tile.y, r: side * 30, s: 0.35 }], [go + 1020, { o: 0 }]]);
    }
    for (const [index, [x, y, s]] of ([[-0.34, 0.05, 0.62], [0.36, 0.04, 0.66], [0, 0.02, 0.86]] as const).entries()) {
      const cloud = b.prop(CLOUD, b.mid.x + x * width, cloudy + y * height, width * s, width * s * 0.53);
      const side = x < 0 ? -1 : 1;
      track(cloud, [[250 + index * 120, { x: side * b.view.width }, OUT], [1000 + index * 120, { x: 0 }], ...range(12, (beat): Key => [1700 + index * 60 + beat * 230, { y: beat % 2 ? -4 : 2, s: beat % 2 ? 1.04 : 1 }, SOFT]), [4500, { y: 0 }, IN], [5150, { y: -height * 0.5 }]]);
    }
    b.say('servo', 700, 1500, 2300);
    b.say('pop', 1200, 1700, 2200, 2700);
    b.say('theremin', 900);
    b.say('whoosh', 4500);
  }],
  win: [9800, (p) => {
    p.sky('linear-gradient(#4a3a6b, #8a6b9a)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('', mid, w, h * 0.1).style.background = 'linear-gradient(#6b4a34, #4a3222)';
    // The moon looks in.
    const pane = Math.min(w * 0.24, h * 0.26);
    p.prop(svg('0 0 60 80', '<path d="M4 78 V30 C4 -4 56 -4 56 30 V78 Z" fill="#1c2450" stroke="#d9b26b" stroke-width="4"/><circle cx="36" cy="30" r="9" fill="#fff3c4"/><path d="M16 22 h1 M20 46 h1 M44 52 h1 M14 62 h1" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M30 6 V78 M4 44 H56" stroke="#d9b26b" stroke-width="2.6"/>'), w * 0.16, pane * 0.75, pane, p.floor - h * 0.56);
    const count = 10;
    const wide = Math.min(w * 0.62, h * 0.9);
    const thick = h * 0.052;
    const foot = p.floor - h * 0.12;
    const pea = Math.min(wide * 0.11, h * 0.08);
    // The bed: a board, four legs, and two tall posts.
    p.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M2 0 H12 V60 H2 Z M188 0 H198 V60 H188 Z" fill="#d9a53c" stroke="#6b4a14" stroke-width="2"/><path d="M4 26 H196 V44 H4 Z" fill="#e8bd5c" stroke="#6b4a14" stroke-width="2"/></svg>', mid, wide * 1.16, h * 0.13, p.floor - h * 0.04);
    const lump = p.prop(svg('0 0 30 30', '<rect x="2" y="2" width="26" height="26" rx="4" fill="#6b5a48" stroke="#fff3c4" stroke-width="2.4"/><text x="15" y="22" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="19" fill="#ffffff">1</text>'), mid, pea, pea, foot);
    const gone = 7300;
    const [colors, turns] = [['#e0607a', '#5c9ad4', '#f0b04a', '#6fbf8a', '#a57ad4'], [4200, 4900, 5600]];
    const first = 950;
    for (const index of range(count, (one) => one)) {
      const y = foot - pea * 0.55 - index * thick;
      const at = first + index * 240;
      const color = colors[index % colors.length]!;
      const soft = p.prop(`<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M8 1 H192 C202 3 202 17 192 19 H8 C-2 17 -2 3 8 1 Z" fill="${color}" stroke="#3a2a4a" stroke-width="1.6"/><path d="M4 10 H196" stroke="#ffffff" stroke-width="3" opacity="0.6"/></svg>`, mid + (index % 2 ? 1 : -1) * wide * 0.012, wide, thick, y);
      const wobble = (index / count) * wide * 0.03;
      track(soft, [[at, { y: -h * 1.3 }, IN], [at + 300, { y: 0, sy: 0.6 }, OUT], [at + 420, { sy: 1.1 }, SOFT], [at + 520, { sy: 1 }], ...turns.flatMap((time, beat): Key[] => [[time, { x: 0 }, SOFT], [time + 200, { x: (beat % 2 ? -1 : 1) * wobble }, SOFT], [time + 420, { x: 0 }]]), [gone, { y: 0 }, IN], [gone + 160, { y: pea * 0.55, sy: 0.9 }, OUT], [gone + 300, { sy: 1 }]]);
    }
    p.say('thud', ...range(5, (index) => first + 300 + index * 480));
    const head = foot - pea * 0.55 - count * thick;
    const size = Math.min(wide * 0.56, h * 0.34);
    const crown = '<svg viewBox="0 0 30 16" style="position:absolute;left:14%;top:-6%;width:22%;height:32%;overflow:visible" aria-hidden="true"><path d="M3 15 L1 4 L9 9 L15 1 L21 9 L29 4 L27 15 Z" fill="#ffd45c" stroke="#8a5c14" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    const up = 6150;
    const cat = p.prop(curledCat(4) + crown, mid, size, size * 0.5, head + 3);
    cat.style.transformOrigin = '50% 70%';
    // On one side, on the other side, and no. Without the tile the pile is lower, and so is the cat.
    track(cat, [[3500, { y: -h * 0.7 }, IN], [3850, { y: 0, sy: 0.85 }, OUT], [3990, { sy: 1 }], ...turns.flatMap((time, beat): Key[] => [[time, {}, OUT], [time + 150, { y: -size * 0.14 }], [time + 151, { sx: beat % 2 ? 1 : -1 }, IN], [time + 300, { y: 0, sy: 0.9 }], [time + 400, { sy: 1 }]]), [up, { o: 1 }], [up + 1, { o: 0 }], [gone + 700, { y: pea * 0.55 }], [gone + 701, { o: 1, sx: 1, sy: 0.9 }, SOFT], [gone + 900, { sy: 1 }, SOFT], ...range(5, (beat): Key => [gone + 1150 + beat * 260, { sy: beat % 2 ? 1 : 1.05 }, SOFT])]);
    const awake = p.cat(4, mid, size * 0.72, head + 3, '<path d="M16 4 L14 -7 L21 -2 L25 -10 L29 -2 L36 -7 L34 4 Z" fill="#ffd45c" stroke="#8a5c14" stroke-width="1.6" stroke-linejoin="round"/>', 'scared');
    track(awake, [[up, { o: 0, sy: 0.6 }], [up + 1, { o: 1 }, OUT], [up + 160, { sy: 1.12 }], [up + 280, { sy: 1 }], [gone, { y: 0 }, IN], [gone + 160, { y: pea * 0.55 }], [gone + 500, {}, SOFT], [gone + 700, { sy: 0.55 }], [gone + 701, { o: 0 }]]);
    // Somebody small knows what it is, and wanted it anyway.
    const small = Math.min(h * 0.19, w * 0.2);
    const start = Math.min(mid + wide * 0.58 + small * 0.3, w - small * 0.46);
    const kitten = p.cat(0, start, small, p.floor - h * 0.015);
    track(kitten, [[6000, { x: w * 0.6 }], ...range(5, (step): Key => [6160 + step * 160, { x: w * 0.6 * (1 - (step + 1) / 5), y: step % 2 ? 0 : -small * 0.15 }, SOFT]), [gone - 380, { y: 0 }, SOFT], [gone - 150, { r: -14, x: -small * 0.2 }, IN], [gone + 40, { r: 10, x: small * 0.08 }, OUT], [gone + 300, { r: 0 }], ...range(6, (beat): Key => [gone + 800 + beat * 240, { r: beat % 2 ? 5 : -5 }, SOFT])]);
    track(lump, [[300, { s: 0 }, OUT], [560, { s: 1.2 }, SOFT], [700, { s: 1 }], [gone - 60, {}, IN], [gone + 120, { x: (start - mid) * 0.7, y: 0, r: 180 }, OUT], [gone + 360, { x: start - mid - small * 0.42, y: h * 0.09, r: 360 }]]);
    p.voice('cat', up + 60);
    p.voice('kitten1', gone - 500);
    p.say('squeak', 4250, 4950, 5650);
    p.say('pop', gone);
    p.say('thud', gone + 170);
    p.voice('purr', gone + 1100);
  }],
  show: { shapes: ['star', 'spark', 'heart'], colors: ['#ffd45c', '#e0607a', '#a57ad4', '#ffffff'] },
};
export default day;
