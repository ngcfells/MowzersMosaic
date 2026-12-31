/** Answer Your Cat's Questions Day: question marks hook the board away, unanswered; a cat asks for a bowl, a door, a bowl, and the armchair. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

/** A question mark that is a hook on a line: its dot hangs under it. 40 x 70, the hook's bend at the foot. */
const HOOK = (color: string): string => svg('0 0 40 70', `<path d="M20 0 V-900" stroke="#6b5a48" stroke-width="1.6"/><g fill="none" stroke-linecap="round"><path d="M8 20 C6 -2 36 -2 34 18 C32 32 20 30 20 46" stroke="#fff8e2" stroke-width="13"/><path d="M8 20 C6 -2 36 -2 34 18 C32 32 20 30 20 46" stroke="${color}" stroke-width="8"/></g><circle cx="20" cy="61" r="7" fill="${color}" stroke="#fff8e2" stroke-width="2.5"/>`);
const BOWL = '<ellipse cx="50" cy="42" rx="32" ry="7" fill="#5c3417"/><path d="M24 41 C30 24 70 24 76 41 Z" fill="#a8683a" stroke="#5c3417" stroke-width="2"/><path d="M16 42 C18 66 30 70 50 70 C70 70 82 66 84 42 C72 51 28 51 16 42 Z" fill="#3d7fc4" stroke="#1d3f66" stroke-width="2.4"/>';
const DOOR = '<rect x="28" y="12" width="44" height="66" fill="#a5673a" stroke="#4d2f17" stroke-width="2.6"/><path d="M35 19 h30 v18 h-30 Z M35 43 h30 v28 h-30 Z" fill="none" stroke="#4d2f17" stroke-width="2"/><circle cx="66" cy="45" r="2.6" fill="#ffd86b" stroke="#4d2f17"/>';
const CHAIR = '<path d="M20 20 C20 8 80 8 80 20 V54 H20 Z" fill="#b4586a" stroke="#5c2230" stroke-width="2.4"/><path d="M12 38 C12 30 24 30 24 38 V66 H12 Z M76 38 C76 30 88 30 88 38 V66 H76 Z" fill="#c96a7c" stroke="#5c2230" stroke-width="2.4"/><path d="M26 46 C30 40 70 40 74 46 V62 H26 Z" fill="#e8c65c" stroke="#8a6412" stroke-width="2.4"/><path d="M18 66 V74 M82 66 V74" stroke="#5c3417" stroke-width="6"/>';

const day: DayScene = {
  reload: [5200, (b) => {
    const across = Math.max(1, Math.round(Math.min(b.box.width, b.box.height) / 4 / b.size));
    const groups = new Map<string, typeof b.tiles>();
    for (const tile of b.tiles) {
      const key = `${Math.floor(tile.row / across)} ${Math.floor(tile.col / across)}`;
      groups.set(key, [...(groups.get(key) ?? []), tile]);
    }
    const order = [...groups.values()].map((group) => ({ group, turn: b.random() })).sort((one, two) => one.turn - two.turn);
    const gap = 3000 / order.length;
    const colors = ['#c8453d', '#2f7fae', '#5d8a3c', '#8a5cae'];
    for (const [index, { group }] of order.entries()) {
      const at = 700 + index * gap;
      const x = group.reduce((sum, tile) => sum + tile.x, 0) / group.length;
      const top = Math.min(...group.map((tile) => tile.y)) - b.size / 2;
      const size = Math.min(b.size * across * 0.52, 56);
      const up = top + b.size * across + 60;
      const hook = b.prop(HOOK(colors[index % 4]!), x, top + size * 0.5, size, size * 1.75);
      track(hook, [[at - 420, { y: -top - size * 2 }, OUT], [at, { y: 0 }], [at + 80, { y: size * 0.12 }, OUT], [at + 260, { y: -size * 0.5 }, IN], [at + 950, { y: -up - size }]]);
      // The bunch swings about the point it hangs from.
      const swing = index % 2 ? 9 : -9;
      for (const tile of group) {
        const [dx, dy] = [tile.x - x, tile.y - top];
        const hang = (deg: number, lift: number) => {
          const rad = (deg * Math.PI) / 180;
          return { x: dx * Math.cos(rad) - dy * Math.sin(rad) - dx, y: dx * Math.sin(rad) + dy * Math.cos(rad) - dy + lift, r: deg };
        };
        track(tile.el, [[at + 80, {}, OUT], [at + 260, hang(swing, -size * 0.6), IN], [at + 600, hang(-swing * 0.7, -up * 0.4)], [at + 950, hang(swing * 0.5, -up - size)], [at + 960, { o: 0 }]]);
      }
      if (index % 2 === 0) b.say('pluck', at + 80);
    }
    b.voice('meow3', 600);
    b.voice('trill1', 2600);
  }],
  win: [8600, (p) => {
    p.sky('linear-gradient(#dfe8f2 0 66%, #b99a78 66%)');
    const rug = p.prop('', p.width / 2, p.width * 0.94, p.room * 0.16, p.floor);
    rug.style.cssText += ';border-radius:50%;background:radial-gradient(#d98a7a 0 40%, #f0cfae 41% 60%, #b4586a 61%)';
    const high = Math.min(p.room * 0.42, p.width * 0.36);
    const x = p.width * 0.32;
    const foot = p.floor - p.room * 0.05;
    const comes = 5150;
    const chair = Math.min(p.room * 0.72, p.width * 0.52);
    const chairX = Math.min(p.width * 0.7, x + chair * 0.95);
    // The armchair: a pillow, a blanket on the seat, and nobody in it.
    const seat = p.prop(svg('0 0 120 120', '<path d="M20 18 C20 0 100 0 100 18 V84 H20 Z" fill="#b4586a" stroke="#5c2230" stroke-width="3"/><path d="M38 46 C46 50 74 50 82 46 C79 56 79 72 82 84 H38 C41 72 41 56 38 46 Z" fill="#7a9a6a" stroke="#40562f" stroke-width="2.6" stroke-linejoin="round"/><path d="M60 57 V73 M52 65 H68" stroke="#a9c49a" stroke-width="2.4" stroke-linecap="round"/><path d="M4 54 C4 42 24 42 24 54 V112 H4 Z M96 54 C96 42 116 42 116 54 V112 H96 Z" fill="#c96a7c" stroke="#5c2230" stroke-width="3"/><path d="M24 84 H96 V108 H24 Z" fill="#a34a5c" stroke="#5c2230" stroke-width="2.6"/><path d="M36 82 C44 74 76 74 84 82 V106 H36 Z" fill="#e8c65c" stroke="#8a6412" stroke-width="2.6"/><path d="M36 90 H84 M36 98 H84 M48 78 V106 M60 76 V106 M72 78 V106" stroke="#c89a34" stroke-width="2"/><path d="M14 113 V119 M106 113 V119" stroke="#5c3417" stroke-width="8"/>'), chairX, chair, chair);
    track(seat, [[comes, { x: p.width * 0.8 }, OUT], [comes + 700, { x: 0 }]]);
    const cat = p.prop(catSitSvg(5, 'calm'), x, high * (50 / 64), high, foot);
    const happy = p.prop(catSitSvg(5, 'happy'), x, high * (50 / 64), high, foot);
    const thoughts = [BOWL, DOOR, BOWL, CHAIR];
    const at = (index: number) => 700 + index * 1080;
    const asks: Key[] = range(4, (index) => index).flatMap((index): Key[] => [[at(index), { r: 0 }, SOFT], [at(index) + 220, { r: index % 2 ? 7 : -7 }], [at(index) + 700, {}, SOFT], [at(index) + 900, { r: 0 }]]);
    const jump = comes + 950;
    const [toX, toY] = [chairX - x, -(chair * 0.32) + (p.floor - foot)];
    const leap: Key[] = [[jump, { sy: 0.88 }, OUT], [jump + 260, { sy: 1.06, x: toX * 0.6, y: toY - high * 0.4 }, IN], [jump + 480, { sy: 0.9, x: toX, y: toY }], [jump + 620, { sy: 1 }]];
    const settle = jump + 900;
    track(cat, [[0, { o: 1 }], ...asks, ...leap, [settle, {}], [settle + 10, { o: 0 }]]);
    // Not there before the other one has landed.
    track(happy, [[0, { o: 0 }], [settle, { x: toX, y: toY }], [settle + 10, { o: 1 }, SOFT], [settle + 300, { sy: 0.93 }, SOFT], [settle + 800, { sy: 1 }, SOFT], [settle + 1300, { sy: 0.95 }, SOFT], [settle + 1800, { sy: 1 }]]);
    const cloud = Math.min(p.width * 0.5, p.room * 0.52);
    const cloudX = Math.min(p.width - cloud * 0.52, x + high * 0.62);
    const up = foot - high - p.room * 0.02;
    range(2, (index) => {
      const dot = p.prop('', x + high * (0.26 + index * 0.13), 11 + index * 8, 10 + index * 7, up - index * 13 + 10);
      dot.style.cssText += ';border-radius:50%;background:#fff;box-shadow:0 0 0 2px #7f93a8';
      track(dot, [[at(0) + 80 + index * 90, { s: 0 }, OUT], [at(0) + 230 + index * 90, { s: 1 }], [comes + 600, {}], [comes + 750, { s: 0 }]]);
    });
    const bubble = p.prop(svg('0 0 120 96', '<path d="M28 84 C6 88 0 66 12 56 C-2 40 14 20 30 26 C36 4 66 2 74 16 C94 4 114 20 106 40 C124 52 116 80 96 78 C84 96 54 96 48 86 C42 92 32 90 28 84 Z" fill="#ffffff" stroke="#7f93a8" stroke-width="2.6"/>'), cloudX, cloud, cloud * 0.8, up - 12);
    track(bubble, [[at(0) + 250, { s: 0 }, 'cubic-bezier(0.2, 1.6, 0.4, 1)'], [at(0) + 560, { s: 1 }], [comes + 600, {}, IN], [comes + 800, { s: 0 }]]);
    for (const [index, drawing] of thoughts.entries()) {
      const one = p.prop(svg('0 0 100 86', drawing), cloudX, cloud * 0.58, cloud * 0.5, up - 12 - cloud * 0.14);
      one.style.transformOrigin = '50% 50%';
      const last = index === thoughts.length - 1;
      const out = last ? comes + 550 : at(index + 1) + 120;
      track(one, [[at(index) + 330, { s: 0 }, 'cubic-bezier(0.2, 1.8, 0.4, 1)'], [at(index) + 600, { s: last ? 1.08 : 1 }], [out, {}, IN], [out + 140, { s: 0 }]]);
      p.say('pop', at(index) + 350);
      p.voice((['meow1', 'meow2', 'meow4', 'meow5'] as const)[index]!, at(index) + 60, 1, 0.5);
    }
    p.say('hop', jump);
    p.voice('purr', settle, 1, 0.6);
  }],
  show: { shapes: ['paw', 'heart', 'fish'], colors: ['#3d7fc4', '#e8c65c', '#b4586a', '#ffffff'] },
};
export default day;
