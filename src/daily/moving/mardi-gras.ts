/** Mardi Gras: pancakes are flipped the length of a street and the tiles land in other pans; under mask after mask is the cat you thought it was. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const PAN = svg('0 0 120 40', '<path d="M88 14 H116" stroke="#33363b" stroke-width="8" stroke-linecap="round"/><path d="M4 10 C8 34 82 34 88 10 Z" fill="#4b5058" stroke="#1c1e22" stroke-width="2.6"/><ellipse cx="46" cy="10" rx="42" ry="7" fill="#6b727c" stroke="#1c1e22" stroke-width="2.6"/>');
/** Half masks over the eyes of the sitting cat, on its own 50 x 64; the eyes are at about (17, 21) and (33, 21). */
const HOLES = 'M12.5 21 C13 17 21 17 21.5 21 C21 25 13 25 12.5 21 Z M28.5 21 C29 17 37 17 37.5 21 C37 25 29 25 28.5 21 Z';
const mask = (color: string, dark: string, extra: string): string => svg('0 0 50 64', `${extra}<path fill-rule="evenodd" d="M4 14 C12 9 20 12 25 15 C30 12 38 9 46 14 C48 24 42 31 34 30 C29 29 27 26 25 26 C23 26 21 29 16 30 C8 31 2 24 4 14 Z ${HOLES}" fill="${color}" stroke="${dark}" stroke-width="1.5" stroke-linejoin="round"/>`);
const plume = (x: number, y: number, turn: number, color: string, dark: string): string => `<path d="M0 0 C-8 -8 -8 -24 2 -32 C10 -22 9 -8 0 0 Z M0 0 C0 -10 1 -20 2 -28" transform="translate(${x} ${y}) rotate(${turn})" fill="${color}" stroke="${dark}" stroke-width="1.2"/>`;
const MASKS = [
  mask('#7a3f9c', '#3a1650', plume(14, 13, -26, '#4c9a5b', '#1c4426') + plume(25, 13, 0, '#f0c04a', '#7a5410') + plume(36, 13, 26, '#4c9a5b', '#1c4426')),
  mask('#f0c04a', '#7a5410', '<path d="M5 15 L-2 -6 L14 6 L25 -10 L36 6 L52 -6 L45 15 Z" fill="#c8372d" stroke="#5c1414" stroke-width="1.5" stroke-linejoin="round"/><g fill="#f0c04a" stroke="#7a5410"><circle cx="-2" cy="-7" r="3"/><circle cx="25" cy="-11" r="3"/><circle cx="52" cy="-7" r="3"/></g>'),
  mask('#3f8a5b', '#173d26', '<path d="M25 13 C10 -14 -14 -8 -10 8 C-8 20 8 20 16 16 Z M25 13 C40 -14 64 -8 60 8 C58 20 42 20 34 16 Z" fill="#8fd0a8" stroke="#173d26" stroke-width="1.5"/><circle cx="-1" cy="4" r="4" fill="#f0c04a"/><circle cx="51" cy="4" r="4" fill="#f0c04a"/>'),
  mask('#f4f0e6', '#6b6252', '<path d="M20 26 C18 34 22 44 34 48 C32 40 32 32 30 26 Z" fill="#f4f0e6" stroke="#6b6252" stroke-width="1.5" stroke-linejoin="round"/>'),
  mask('#2f6fae', '#123050', range(5, (index) => plume(13 + index * 6, 13, (index - 2) * 22, index % 2 ? '#5cc8ff' : '#2f9e8c', '#123050')).join('')),
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    // Every tile is one of a pan's pancakes. They go up, turn over, and come down in the next pan along.
    const across = Math.min(4, b.cols);
    const rows = Math.min(5, b.rows);
    const wide = width / across;
    const tall = height / rows;
    const toss = [900, 1850, 2800, 3750];
    for (const tile of b.tiles) {
      const lane = Math.min(across - 1, Math.floor((tile.x - b.box.left) / wide));
      const row = Math.min(rows - 1, Math.floor((tile.y - b.box.top) / tall));
      const cake = cover(tile, 'inset:24% -8%;border-radius:50%;background:radial-gradient(ellipse at 45% 35%, #f3c877, #d9943c 68%, #a8642a);box-shadow:0 2px 0 #8a5020');
      track(cake, [[250 + b.random() * 300, { s: 0 }, OUT], [650 + b.random() * 100, { s: 1.08 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[500, { o: 1 }], [720, { o: 0 }]]);
      const way = row % 2 ? -1 : 1;
      const center = [(lane + 0.5) * wide + b.box.left, (row + 0.66) * tall + b.box.top] as const;
      // Stacked in the pan: all of them near its middle, a little apart.
      const pile = { x: center[0] - tile.x + (tile.x - center[0]) * 0.36, y: center[1] - tile.y - b.size * 0.2 + (tile.y - center[1]) * 0.16 };
      const keys: Key[] = [[620, {}, SOFT], [860, pile]];
      let shift = 0;
      const late = b.random() * 70;
      for (const at of toss) {
        const next = shift + way * wide;
        keys.push([at + late, {}, OUT], [at + 330 + late, { x: pile.x + (shift + next) / 2, y: pile.y - tall * 0.8, rx: 180 * (toss.indexOf(at) * 2 + 1) }, IN], [at + 660 + late, { x: pile.x + next, y: pile.y, rx: 360 * (toss.indexOf(at) + 1) }]);
        shift = next;
      }
      track(tile.el, [...keys, [4600, {}, IN], [5150, { x: pile.x + shift + way * b.view.width }]]);
    }
    range(rows, (row) => {
      const way = row % 2 ? -1 : 1;
      // As many pans as the street is long, and the row goes on past the edge of the board.
      range(across + 4, (index) => {
        const lane = way > 0 ? index : across - 1 - index;
        const x = b.box.left + (lane + 0.5) * wide;
        const pan = b.prop(PAN, x + wide * 0.06, b.box.top + (row + 0.72) * tall, wide * 1.02, wide * 0.34, true);
        const in_ = index < across ? 300 : 800;
        track(pan, [[in_, { y: height * 0.3, o: 0 }, OUT], [in_ + 420, { y: 0, o: 1 }], ...toss.flatMap((at): Key[] => [[at - 160, {}, IN], [at - 40, { y: tall * 0.09, r: 8 }, OUT], [at + 90, { y: -tall * 0.08, r: -14 }, SOFT], [at + 380, { y: 0, r: 0 }], [at + 670, { y: 0 }], [at + 740, { y: tall * 0.06 }]]).filter(([at]) => at > in_ + 420), [4640, {}, IN], [5100, { o: 0 }]]);
      });
    });
    for (const at of toss) {
      b.say('swish', at);
      b.say('splash', at + 660);
    }
    b.say('trumpet', 4600);
  }],
  win: [8600, (p) => {
    p.sky('linear-gradient(#2c1840, #5c2f78)');
    // Paper lamps in the three colors over the street.
    const colors = ['#8c4ab8', '#4c9a5b', '#f0c04a'];
    const lamps = Math.max(5, Math.round(p.width / 70));
    range(lamps, (index) => {
      const x = (p.width * (index + 0.5)) / lamps;
      const drop = Math.sin(((index + 0.5) / lamps) * Math.PI) * p.room * 0.07;
      const lamp = p.prop('', x, 24, 24, p.floor - p.room * 0.88 + drop);
      lamp.style.cssText += `;border-radius:50%;background:radial-gradient(circle at 40% 35%, #ffffff, ${colors[index % 3]} 60%);box-shadow:0 0 16px 4px ${colors[index % 3]}80`;
      track(lamp, range(14, (beat): Key => [beat * 560 + (index % 3) * 180, { s: beat % 2 ? 1.12 : 0.92, o: beat % 2 ? 1 : 0.8 }, SOFT]));
    });
    p.prop('', p.width / 2, p.width, p.room * 0.12).style.background = '#3a1f4c';
    const high = Math.min(p.room * 0.74, p.width * 0.72);
    const wide = high * (50 / 64);
    const foot = p.floor - p.room * 0.04;
    const mid = p.width / 2;
    const lift = (index: number) => 1500 + index * 880;
    const last = lift(MASKS.length - 1);
    const cat = p.prop(catSitSvg(0, 'calm'), mid, wide, high, foot);
    const seen = p.prop(catSitSvg(0, 'happy'), mid, wide, high, foot);
    const pose: Key[] = [[200, { y: high * 1.2 }, OUT], [900, { y: 0 }], ...MASKS.flatMap((_, index): Key[] => [[lift(index), {}, OUT], [lift(index) + 150, { r: index % 2 ? 4 : -4 }], [lift(index) + 480, { r: 0 }]])];
    track(cat, [...pose, [last + 500, {}], [last + 510, { o: 0 }]]);
    track(seen, [[last + 480, { o: 0 }], [last + 500, { o: 1 }], [last + 900, {}, OUT], ...range(8, (beat): Key => [last + 1100 + beat * 230, { y: beat % 2 ? -high * 0.06 : 0, r: beat % 2 ? 4 : -4 }, SOFT])]);
    // The one on top is the first to go, so the last is put on first.
    for (let index = MASKS.length - 1; index >= 0; index -= 1) {
      const one = p.prop(MASKS[index]!, mid, wide, high, foot);
      const at = lift(index);
      const side = index % 2 ? 1 : -1;
      const before = index === 0 ? [] : ([[at - 881, { o: 0 }], [at - 880, { o: 1 }]] as Key[]);
      const rides = pose.filter(([time]) => time <= at && (index === 0 || time > at - 880));
      track(one, [...before.map(([time, state]): Key => [time, { ...state, y: 0 }]), ...rides, [at + 20, {}, OUT], [at + 330, { x: side * high * 0.12, y: -high * 0.34, r: side * 12 }, SOFT], [at + 900, { x: side * p.width * 0.34, y: -high * 0.08, r: side * 30, s: 0.56 }, SOFT], [at + 1500, { y: p.room * 0.7, r: side * 70 }]]);
      p.say('pop', at + 40);
    }
    // Everybody has beads to throw.
    range(14, (index) => {
      const size = Math.min(p.width * 0.13, 62);
      const beads = p.prop(svg('0 0 50 50', range(14, (bead) => `<circle cx="${(25 + Math.cos((bead / 14) * Math.PI * 2) * 20).toFixed(1)}" cy="${(25 + Math.sin((bead / 14) * Math.PI * 2) * 20).toFixed(1)}" r="4" fill="${colors[index % 3]}" stroke="#2c1840" stroke-width="1"/>`).join('')), p.random() * p.width, size, size, p.floor - p.room * (0.01 + p.random() * 0.03));
      const at = last + 500 + index * 90;
      beads.style.transformOrigin = '50% 50%';
      track(beads, [[at, { y: -p.floor, r: -200 }, IN], [at + 800, { y: 0, r: 0 }], [at + 900, { y: -12 }], [at + 1000, { y: 0 }]]);
      if (index % 3 === 0) p.say('rattle', at + 780);
    });
    p.say('trumpet', 400, last + 600);
    p.say('drum-slap', ...range(6, (index) => 900 + index * 440));
    p.voice('meow', last + 560);
  }],
  show: { shapes: ['coin', 'star', 'paper'], colors: ['#8c4ab8', '#4c9a5b', '#f0c04a', '#ffffff'], sounds: ['trumpet'] },
};
export default day;
