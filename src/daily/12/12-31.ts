/** New Year's Eve: the tiles themselves count three, two, one; twelve grapes at twelve strokes, and one cat's cheeks. */
import { firework } from '../../ui/season-kit';
import { IN, OUT, SOFT, range, svg, track, type DayScene } from '../season-kit-daily';

/** Figures of five by seven squares. */
const FIGURES = [
  ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
].map((rows) => rows.flatMap((row, y) => [...row].flatMap((sign, x) => (sign === '#' ? [{ x: x - 2, y: y - 3 }] : []))));

const TOWER = svg('0 0 90 200', '<path d="M12 200 V60 H78 V200 Z" fill="#c9b08a" stroke="#6a5333" stroke-width="3"/><path d="M4 60 L45 6 L86 60 Z" fill="#8a4a35" stroke="#4d2518" stroke-width="3" stroke-linejoin="round"/><circle cx="45" cy="96" r="25" fill="#fff8e2" stroke="#6a5333" stroke-width="3"/><path d="M45 96 V76 M45 96 V80" stroke="#2b1a10" stroke-width="3.6" stroke-linecap="round"/><g fill="#6a5333">' + range(12, (index) => `<circle cx="45" cy="75" r="1.7" transform="rotate(${index * 30} 45 96)"/>`).join('') + '</g><g class="bell" style="transform-origin:45px 36px"><path d="M45 34 C36 36 38 48 34 54 H56 C52 48 54 36 45 34 Z" fill="#f4c542" stroke="#8a6412" stroke-width="2"/><circle cx="45" cy="55.5" r="2.6" fill="#8a6412"/></g><path d="M34 200 V160 C34 146 56 146 56 160 V200 Z" fill="#6a5333"/>');
const GRAPE = svg('0 0 20 20', '<circle cx="10" cy="10" r="9" fill="#9ccc52" stroke="#567a24" stroke-width="1.4"/><path d="M5 8 C6 5 8 4 10 4" stroke="#e7f7c4" stroke-width="2" fill="none" stroke-linecap="round"/>');
/** Cheeks for a cat that has had a grape, or eleven. They are the cat's own fur. */
const CHEEKS = '<g class="cheeks" style="transform-origin:25px 25px"><g fill="#e8964a" stroke="#6b3a16" stroke-width="1.4"><circle cx="15.6" cy="25.6" r="6"/><circle cx="34.4" cy="25.6" r="6"/></g><path d="M21 27 Q25 30 29 27" fill="none" stroke="#6b3a16" stroke-width="1.6" stroke-linecap="round"/></g>';

const day: DayScene = {
  reload: [5400, (b) => {
    const step = Math.min(b.box.width / 5.6, b.box.height / 8);
    const at = [300, 1500, 2700];
    for (const [index, tile] of b.tiles.entries()) {
      const spots = FIGURES.map((figure) => figure[index % figure.length]!);
      const way = Math.atan2(tile.dy, tile.dx) + (b.random() - 0.5);
      const far = Math.max(b.view.width, b.view.height) * (0.6 + b.random() * 0.4);
      const big = step / tile.size;
      const go = (spot: { x: number; y: number }) => ({ x: spot.x * step - tile.dx, y: spot.y * step - tile.dy, s: big * 0.94 });
      track(tile.el, [
        [at[0]!, {}, SOFT], [at[0]! + 600, go(spots[0]!)],
        [at[1]!, {}, SOFT], [at[1]! + 480, go(spots[1]!)],
        [at[2]!, {}, SOFT], [at[2]! + 480, go(spots[2]!)],
        [3900, {}, SOFT], [4150, { x: -tile.dx, y: -tile.dy, s: big * 0.4 }, OUT],
        [5100, { x: Math.cos(way) * far - tile.dx, y: Math.sin(way) * far - tile.dy, s: big * 0.7, r: 500 * (b.random() - 0.5), o: 0 }],
      ]);
    }
    b.say('tok', 900, 1980, 3180);
    b.say('whoosh', 3950);
    b.say('boom', 4180);
  }],
  win: [8600, (p) => {
    p.sky('linear-gradient(#0d1436, #33306a)');
    const tall = p.room;
    const tower = p.prop(TOWER, p.width * 0.2, tall * 0.45, tall);
    const high = Math.min(tall * 0.62, p.width * 0.46);
    const x = p.width * 0.6;
    const eater = p.cat(0, x, high, p.floor, CHEEKS, 'calm');
    const cheeks = eater.querySelector('.cheeks')!;
    const mouth = p.floor - high * 0.59;
    const strokes = range(12, (index) => 900 + index * 400);
    track(cheeks, [[600, { s: 0.3, o: 0 }], ...strokes.flatMap((at, index) => [[at + 290, { s: 0.55 + index * 0.075, o: 1 }] as const, [at + 380, { sy: 0.9 }] as const, [at + 398, { sy: 1 }] as const])]);
    track(eater, strokes.flatMap((at) => [[at + 260, { sy: 1 }] as const, [at + 330, { sy: 0.97 }] as const, [at + 399, { sy: 1 }] as const]));
    const size = Math.max(10, high * 0.09);
    for (const [index, at] of strokes.entries()) {
      const from = x + ((index % 6) - 2.5) * size * 1.2 + high * 0.75;
      const foot = p.floor - Math.floor(index / 6) * size * 0.9;
      const grape = p.prop(GRAPE, from, size, size, foot);
      track(grape, [[at, {}, OUT], [at + 150, { x: (x - from) * 0.5, y: mouth - foot - high * 0.25 }, IN], [at + 300, { x: x - from, y: mouth - foot + size / 2, s: 0.6 }], [at + 310, { o: 0 }]]);
    }
    const bell = tower.querySelector('.bell')!;
    track(bell, [[800, { r: 0 }], ...strokes.map((at, index) => [at, { r: index % 2 ? 20 : -20 }, SOFT] as const), [6000, { r: 0 }]]);
    p.say('clank', ...strokes);
    p.say('chomp', ...strokes.filter((_, index) => index % 3 === 2).map((at) => at + 300));
    const colors = ['#ffd86b', '#ff6f91', '#7ad7ff', '#b7ff8a', '#ffffff', '#d3a6ff'];
    range(6, (index) => {
      const at = 6000 + index * 270;
      firework(p.scene, p.width * (0.12 + 0.152 * index), p.floor - tall * (0.62 + 0.3 * ((index * 7) % 3) / 2), p.floor, Math.min(p.width, tall) * 0.5, colors[index]!, at);
      p.say('boom', at);
    });
  }],
  show: { shapes: ['star', 'paper', 'spark'], colors: ['#ffd86b', '#ffffff', '#ff6f91', '#7ad7ff'], fire: true, sounds: ['trumpet'] },
};
export default day;
