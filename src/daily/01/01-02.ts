/** Happy Mew Year for Cats Day: a list of resolutions is shredded with the board; all the clocks strike mealtime. */
import { IN, OUT, SOFT, headSvg, range, svg, track, type DayScene } from '../season-kit-daily';

const CLAW = svg('0 0 100 160', '<g fill="none" stroke="#2b1a10" stroke-linecap="round">' + range(4, (index) => `<path d="M${22 + index * 19} 4 C${18 + index * 19} 50 ${26 + index * 19} 100 ${16 + index * 19} 156" stroke-width="3.4"/>`).join('') + '</g>');
const clock = (color: string): string => svg('0 0 60 90', `<path d="M10 40 C10 6 50 6 50 40 V66 H10 Z" fill="${color}" stroke="#4b2911" stroke-width="2.4"/><circle cx="30" cy="34" r="17" fill="#fff8e2" stroke="#4b2911" stroke-width="2"/><path class="big" style="transform-origin:30px 34px" d="M30 36 V21" stroke="#2b1a10" stroke-width="2.6" stroke-linecap="round"/><path d="M30 34 L38 40" stroke="#c8372d" stroke-width="3" stroke-linecap="round"/><g class="bob" style="transform-origin:30px 60px"><path d="M30 60 V80" stroke="#4b2911" stroke-width="2"/><circle cx="30" cy="82" r="6" fill="#f4c542" stroke="#8a6412" stroke-width="1.6"/></g>`);
const bowl = (color: string): string => svg('0 0 80 44', `<ellipse cx="40" cy="13" rx="33" ry="8" fill="#3b2516"/><g class="food"><path d="M9 14 C14 -4 28 -8 40 -8 C54 -8 66 -4 71 14 C60 20 20 20 9 14 Z" fill="#a8683a" stroke="#5c3417" stroke-width="1.6"/><g fill="#c98a52"><circle cx="26" cy="4" r="4"/><circle cx="41" cy="-1" r="4"/><circle cx="55" cy="5" r="4"/><circle cx="34" cy="9" r="4"/><circle cx="48" cy="10" r="4"/></g></g><path d="M5 12 C6 40 16 43 40 43 C64 43 74 40 75 12 C66 22 14 22 5 12 Z" fill="${color}" stroke="#2b1a10" stroke-width="1.8" stroke-linejoin="round"/><path d="M34 30 l6 -5 l6 5 l-6 5 Z" fill="#fff8e2"/>`);

const day: DayScene = {
  reload: [5000, (b) => {
    const strips = b.cols;
    const wide = b.box.width / strips;
    const [unroll, read, tear] = [350, 1250, 2650];
    const lines = range(9, (index) => 12 + index * 9.6);
    range(strips, (index) => {
      // A strip of the list, with its part of every line; the last line has been crossed out by a cat.
      const paper = b.prop(`<svg viewBox="${(index * 100) / strips} 0 ${100 / strips} 100" preserveAspectRatio="none" aria-hidden="true" style="overflow:hidden"><rect width="100" height="100" fill="#fff7df"/>${lines.map((y, line) => `<path d="M8 ${y} h5 M18 ${y} H${62 + ((line * 17) % 28)}" stroke="#6b5636" stroke-width="1.6"/>`).join('')}</svg>`, b.box.left + (index + 0.5) * wide, b.mid.y, wide + 0.6, b.box.height);
      paper.style.transformOrigin = '50% 0';
      const late = tear + 260 + Math.abs(index - strips / 2) * 40 + b.random() * 180;
      const fall = { y: b.box.height * 1.3, x: (b.random() - 0.5) * wide * 4, r: (b.random() - 0.5) * 50 };
      track(paper, [[unroll, { sy: 0 }, OUT], [read, { sy: 1 }], [late, {}, IN], [late + 900, { ...fall, sx: 0.5 }], [late + 920, { o: 0 }]]);
      for (const tile of b.tiles.filter(({ col }) => col === index)) {
        track(tile.el, [[late + 60, {}, IN], [late + 960, { x: fall.x * 0.8, y: fall.y, r: fall.r * 1.6 }], [late + 980, { o: 0 }]]);
      }
    });
    const cat = Math.min(b.box.width * 0.5, 170);
    const head = b.prop(headSvg(0, 'calm'), b.mid.x, b.box.bottom - cat * 0.3, cat, cat * 0.87);
    track(head, [[read - 500, { y: cat, o: 0 }], [read - 440, { o: 1 }, OUT], [read, { y: 0 }], [read + 350, { r: -7 }], [read + 700, { r: 7 }], [read + 1050, { r: -7 }], [tear - 100, { r: 0 }], [tear + 700, { y: 0 }, SOFT], [tear + 1500, { y: cat * 1.4, o: 0 }]]);
    const claws = b.prop(CLAW, b.mid.x, b.mid.y, b.box.width * 0.9, b.box.height);
    claws.style.transformOrigin = '50% 0';
    track(claws, [[tear, { sy: 0, o: 1 }, OUT], [tear + 260, { sy: 1 }], [tear + 420, { o: 0 }]]);
    b.say('swish', unroll, tear);
    b.say('crackle', tear + 220);
    b.voice('meow', read + 900);
  }],
  win: [7800, (p) => {
    p.sky('linear-gradient(#f7d9a8 0 62%, #b98352 62%)');
    const count = Math.max(4, Math.min(8, Math.floor(p.width / 95)));
    const step = p.width / count;
    const colors = ['#8a5228', '#4d7a86', '#a5484a', '#5f7d43'];
    const high = Math.min(p.room * 0.42, step * 1.35);
    const mealtime = 2200;
    range(count, (index) => {
      const x = step * (index + 0.5);
      const wall = p.prop(clock(colors[index % 4]!), x, high * 0.66, high, p.floor - p.room * 0.52);
      track(wall, [[mealtime, {}], ...range(10, (turn) => [mealtime + 60 + turn * 90, { r: turn % 2 ? 5 : -5 }] as const), [mealtime + 1000, { r: 0 }]]);
      track(wall.querySelector('.bob')!, range(18, (turn) => [turn * 420, { r: turn % 2 ? 16 : -16 }, SOFT] as const));
      track(wall.querySelector('.big')!, [[300, { r: -150 + index * 9 }], ...range(6, (tick) => [600 + tick * 300, { r: -125 + tick * 25 }, OUT] as const), [mealtime, { r: 0 }]]);
      const wide = Math.min(step * 0.86, p.room * 0.4);
      const cat = Math.min(step * 0.8, p.room * 0.42);
      const at = mealtime + 700 + index * 260;
      const eater = p.prop(headSvg(index), x, cat, cat * 0.87, p.floor - wide * 0.28);
      track(eater, [[at + 260, { y: cat }, OUT], [at + 560, { y: -cat * 0.12 }], [at + 700, { y: 0 }], ...range(6, (bite) => [at + 1100 + bite * 200, { y: bite % 2 ? 0 : cat * 0.16 }, SOFT] as const)]);
      const dish = p.prop(bowl(['#3d7fc4', '#d9483d', '#e0a02c', '#4c9a5b'][index % 4]!), x, wide, wide * 0.55);
      dish.querySelector<SVGElement>('.food')!.style.transformOrigin = '40px 16px';
      track(dish.querySelector('.food')!, [[at, { sy: 0, sx: 0.6 }, 'cubic-bezier(0.2, 1.7, 0.4, 1)'], [at + 420, { sy: 1, sx: 1 }]]);
      p.say('rattle', at);
    });
    p.say('tok', 600, 900, 1200, 1500, 1800);
    p.say('clank', mealtime, mealtime + 250, mealtime + 500);
    p.voice('meow', mealtime + 500);
    p.voice('purr', mealtime + 3300);
  }],
  show: { shapes: ['fish', 'paw', 'heart'], colors: ['#ff9f43', '#5cc8ff', '#ffcf3f', '#ffffff'] },
};
export default day;
