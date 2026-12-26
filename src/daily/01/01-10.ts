/** Houseplant Appreciation Day: vines take the tiles behind their leaves; a watered seedling grows through floor after floor of cats. */
import { IN, OUT, SOFT, headSvg, range, svg, sway, track, type DayScene } from '../season-kit-daily';

const LEAF = (color: string): string => svg('0 0 60 70', `<path d="M30 68 C4 58 -2 30 8 12 C14 14 20 14 30 4 C40 14 46 14 52 12 C62 30 56 58 30 68 Z" fill="${color}" stroke="#1f4a26" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 64 V16 M30 48 L15 34 M30 48 L45 34 M30 32 L20 22 M30 32 L40 22" fill="none" stroke="#1f4a26" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>`);
const POT = svg('0 0 80 60', '<path d="M12 18 H68 L60 58 H20 Z" fill="#c9683c" stroke="#6b3018" stroke-width="2.6" stroke-linejoin="round"/><rect x="6" y="5" width="68" height="15" rx="4" fill="#dd7f50" stroke="#6b3018" stroke-width="2.6"/>');
const CAN = svg('0 0 100 70', '<path d="M34 26 C34 2 74 2 74 26" fill="none" stroke="#34607a" stroke-width="6"/><path d="M34 24 H78 L82 68 H30 Z" fill="#5b9cc0" stroke="#24485e" stroke-width="2.6" stroke-linejoin="round"/><path d="M33 52 L8 22 L2 26 L0 12 L14 8 L14 16 L36 36 Z" fill="#5b9cc0" stroke="#24485e" stroke-width="2.6" stroke-linejoin="round"/>');
const GREENS = ['#4f9a4a', '#6bb35a', '#3d8250', '#86c06a'];

const day: DayScene = {
  reload: [5300, (b) => {
    const pots = 4;
    const potWide = b.box.width / pots * 0.72;
    // A vine for each pot goes up its strip of the board; a leaf opens before each few tiles, and they are gone behind it.
    range(pots, (pot) => {
      const x = b.box.left + ((pot + 0.5) / pots) * b.box.width;
      const strip = b.tiles.filter((tile) => Math.min(pots - 1, Math.floor(((tile.x - b.box.left) / b.box.width) * pots)) === pot);
      const wave = range(9, (step) => `${step ? 'S' : 'C'}${step ? '' : `${step % 2 ? 80 : 20} ${395 - step * 44} `}${step % 2 ? 24 : 76} ${370 - step * 44} 50 ${356 - step * 44}`).join(' ');
      const vine = b.prop(`<svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true"><path d="M50 400 ${wave}" fill="none" stroke="#3d7a3a" stroke-width="6" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`, x, b.mid.y, b.box.width / pots, b.box.height);
      const slow = 300 + pot * 130;
      const up = 2300;
      vine.style.clipPath = 'inset(0)';
      vine.animate([{ clipPath: 'inset(100% -20% 0 -20%)' }, { clipPath: 'inset(0 -20% 0 -20%)' }], { delay: slow, duration: up, fill: 'both', easing: 'linear' });
      track(vine, [[4300, {}, IN], [5100, { y: b.box.height * 1.3 }]]);
      const rows = Math.ceil(b.rows / 2);
      range(rows * 2, (index) => {
        const [row, side] = [Math.floor(index / 2), index % 2];
        const wide = (b.box.width / pots) * 0.74;
        const y = b.box.bottom - ((row + 0.5) / rows) * b.box.height;
        const at = slow + (row / rows) * up + side * 90;
        const lx = x + (side ? 0.25 : -0.25) * (b.box.width / pots);
        const leaf = b.prop(LEAF(GREENS[(index + pot) % 4]!), lx, y, wide, Math.max(wide * 1.16, (b.box.height / rows) * 1.25));
        const turn = (side ? 1 : -1) * (14 + b.random() * 16);
        track(leaf, [[at, { s: 0, r: turn * 4 }, OUT], [at + 420, { s: 1.12, r: turn }], [at + 560, { s: 1 }], [4300, {}, IN], [5100, { y: b.box.height * 1.3 }]]);
        for (const tile of strip.filter((each) => Math.abs(each.y - y) <= b.box.height / rows / 2 + 1 && (each.x >= x) === Boolean(side))) {
          track(tile.el, [[at + 380, {}, IN], [at + 640, { x: (lx - tile.x) * 0.5, y: (y - tile.y) * 0.5, s: 0.4 }], [at + 650, { o: 0 }]]);
        }
      });
      const base = b.prop(POT, x, b.box.bottom - potWide * 0.1, potWide, potWide * 0.75);
      track(base, [[0, { y: b.view.height - b.box.bottom + potWide }, OUT], [slow, { y: 0 }], [4300, {}, IN], [5100, { y: b.box.height * 1.3 }]]);
      b.say('pluck', slow + 300, slow + 1300);
    });
    b.say('swish', 4400);
  }],
  win: [8000, (p) => {
    const floors = 3;
    const story = p.room / floors;
    const papers = ['#f3d9a4', '#cfe0ea', '#eac7c4'];
    p.sky('linear-gradient(#bfe0f2, #e9f5fb)');
    // A house cut open: a room above a room.
    range(floors, (floor) => {
      const foot = p.floor - floor * story;
      const room = p.prop('', p.width / 2, p.width * 0.94, story, foot);
      room.style.cssText += `;background:repeating-linear-gradient(90deg, ${papers[floor]} 0 22px, ${papers[floor]}cc 22px 44px);box-shadow:inset 0 0 0 4px #7a5334, inset 0 -10px 0 #a3704a`;
    });
    const x = p.width / 2;
    const potWide = Math.min(story * 0.62, p.width * 0.24);
    const total = p.room * 0.9;
    const from = p.floor - potWide * 0.6;
    const stem = p.prop('', x, Math.max(7, potWide * 0.1), total - potWide * 0.6, from);
    stem.style.cssText += ';background:linear-gradient(90deg, #3d7a3a, #6bb35a);border-radius:9px 9px 0 0';
    const [begin, step] = [2100, 1150];
    const grow = (part: number) => begin + part * floors * step;
    track(stem, [[1500, { sy: 0 }, OUT], [1900, { sy: 0.1 }], ...range(floors, (floor) => [begin + floor * step + 500, { sy: Math.min(1, (floor + 1) / floors - 0.04) }, SOFT] as const)]);
    range(11, (index) => {
      const part = (index + 1) / 12;
      const side = index % 2 ? 1 : -1;
      const wide = Math.min(story * 0.46, p.width * 0.19) * (1.1 - part * 0.35);
      const leaf = p.prop(LEAF(GREENS[index % 4]!), x + side * wide * 0.5, wide, wide * 1.16, from - part * total * 0.92 + wide * 0.6);
      leaf.style.transformOrigin = side > 0 ? '0 100%' : '100% 100%';
      const at = grow(part) - 250;
      track(leaf, [[at, { s: 0, r: side * 90 }, OUT], [at + 420, { s: 1.1, r: side * 44 }], [at + 600, { s: 1 }]]);
    });
    p.prop(POT, x, potWide, potWide * 0.75);
    const can = p.prop(CAN, x + potWide * 0.95, potWide * 1.1, potWide * 0.77, p.floor - potWide * 0.9);
    can.style.transformOrigin = '60% 50%';
    track(can, [[200, { x: p.width * 0.5, r: 0 }, OUT], [700, { x: 0 }], [900, { r: -32 }], [1600, {}], [1800, { r: 0 }], [2300, { x: p.width * 0.7 }]]);
    range(7, (index) => {
      const drop = p.prop('', x + (index % 3 - 1) * 7, 6, 9, p.floor - potWide * 1.25);
      drop.style.cssText += ';border-radius:50%;background:#4b9fd4';
      track(drop, [[930 + index * 90, { o: 0 }], [940 + index * 90, { o: 1 }, IN], [1180 + index * 90, { y: potWide * 0.55 }], [1190 + index * 90, { o: 0 }]]);
    });
    range(floors, (floor) => {
      const foot = p.floor - floor * story - 10;
      const high = Math.min(story * 0.66, p.width * 0.24);
      for (const side of [-1, 1]) {
        const cat = p.cat(floor * 2 + (side > 0 ? 1 : 0), x + side * Math.min(p.width * 0.33, story * 1.4), high, foot, '', 'calm');
        const at = begin + floor * step;
        track(cat, [[at, { r: 0 }], [at + 200, { r: -side * 9, y: -4 }], [at + 420, { y: 0 }], [at + 1100, { r: -side * 4 }]]);
      }
      if (floor > 0) {
        const at = begin + floor * step - 60;
        p.say('pop', at);
        range(6, (bit) => {
          const chip = p.prop('', x, 9, 7, foot + 6);
          chip.style.background = '#a3704a';
          track(chip, [[at, { o: 0 }], [at + 10, { o: 1 }, OUT], [at + 240, { x: (bit - 2.5) * 16, y: -26 - (bit % 3) * 9, r: 120 }, IN], [at + 560, { x: (bit - 2.5) * 27, y: 4, r: 260 }]]);
        });
      }
    });
    // Out at the top, there is a flower, and in it somebody asleep.
    const bloom = Math.min(story * 0.62, p.width * 0.26);
    const flower = p.prop(svg('0 0 100 100', `${range(9, (index) => `<ellipse cx="50" cy="17" rx="14" ry="18" fill="${index % 2 ? '#ff9fc0' : '#ffc2d6'}" stroke="#b04a75" stroke-width="1.6" transform="rotate(${index * 40} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="25" fill="#ffd86b" stroke="#a8701c" stroke-width="2"/><svg x="27" y="28" width="46" height="42" overflow="visible">${headSvg(4)}</svg>`), x, bloom, bloom, from - total * 0.92 + bloom * 0.55);
    flower.style.transformOrigin = '50% 50%';
    track(flower, [[grow(1) - 200, { s: 0, r: -120 }, 'cubic-bezier(0.2, 1.6, 0.4, 1)'], [grow(1) + 500, { s: 1, r: 0 }]]);
    sway(flower, grow(1) + 600, 2400, 5, 800);
    p.say('splash', 950);
    p.say('twang', 1550);
    p.voice('trill', grow(1) + 300);
  }],
  show: { shapes: ['leaf', 'flower', 'petal'], colors: ['#6bb35a', '#ff9fc0', '#ffd86b', '#ffffff'] },
};
export default day;
