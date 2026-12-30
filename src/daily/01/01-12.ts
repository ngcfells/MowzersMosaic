/** Hot Tea Day: the board steeps until its tiles have dissolved like sugar; a kettle fills a tower of cups that run over into each other. */
import { IN, OUT, SOFT, headSvg, range, svg, track, type DayScene } from '../season-kit-daily';

const BAG = svg('0 0 60 150', '<path d="M30 60 V0" stroke="#8a7a62" stroke-width="2"/><rect x="18" y="0" width="24" height="20" rx="2" fill="#c8372d" stroke="#6b1a14" stroke-width="1.6"/><path d="M30 5 C36 5 37 14 30 16 C23 14 24 5 30 5 Z" fill="#fff3c4"/><path d="M14 74 L22 62 H38 L46 74 V140 H14 Z" fill="#f3e6cd" stroke="#a8926a" stroke-width="2" stroke-linejoin="round"/><path d="M18 100 H42 V136 H18 Z" fill="#7a4524" opacity="0.8"/>');
/** A cup with its saucer, 100 x 70; the tea stands at y 12. */
const cup = (color: string): string => `<ellipse cx="46" cy="64" rx="42" ry="6" fill="#fff" stroke="#6b5636" stroke-width="2"/><path d="M80 20 C100 16 100 46 72 44" fill="none" stroke="#6b5636" stroke-width="9"/><path d="M80 20 C100 16 100 46 72 44" fill="none" stroke="${color}" stroke-width="5"/><path d="M8 12 H84 C84 44 70 62 46 62 C22 62 8 44 8 12 Z" fill="${color}" stroke="#6b5636" stroke-width="2.4" stroke-linejoin="round"/><g fill="#ffffff" opacity="0.8"><circle cx="30" cy="36" r="4"/><circle cx="46" cy="42" r="4"/><circle cx="62" cy="36" r="4"/></g><ellipse cx="46" cy="12" rx="38" ry="6" fill="#5e3a1e" stroke="#6b5636" stroke-width="2"/><ellipse class="tea" cx="46" cy="12" rx="35" ry="5" fill="#c9742c"/>`;
const KETTLE = svg('0 0 130 110', '<path d="M36 30 C36 -6 92 -6 92 30" fill="none" stroke="#3a3f45" stroke-width="8" stroke-linecap="round"/><path d="M28 60 L6 34 L0 38 L-2 30 L14 24 L36 44 Z" fill="#d7dde2" stroke="#4a545c" stroke-width="3" stroke-linejoin="round"/><path d="M64 26 C104 26 112 60 108 98 H20 C16 60 24 26 64 26 Z" fill="#e4574b" stroke="#6b1a14" stroke-width="3"/><path d="M40 27 H88" stroke="#6b1a14" stroke-width="5" stroke-linecap="round"/><circle cx="64" cy="21" r="5" fill="#3a3f45"/><path d="M34 80 C32 62 38 46 48 40" fill="none" stroke="#ffb3a8" stroke-width="6" stroke-linecap="round"/><rect x="18" y="96" width="92" height="9" rx="4" fill="#4a545c"/>');

const day: DayScene = {
  reload: [5400, (b) => {
    const tea = b.prop('', b.mid.x, b.mid.y, b.box.width, b.box.height, true);
    tea.style.background = 'linear-gradient(#f3c98a, #c9742c 60%, #8f4a1b)';
    track(tea, [[500, { o: 0 }, SOFT], [2600, { o: 1 }], [4500, {}, SOFT], [5300, { o: 0 }]]);
    // The color comes out of the bag in swirls.
    range(7, (index) => {
      const size = b.box.width * (0.35 + 0.1 * (index % 4));
      const swirl = b.prop(svg('0 0 100 100', '<path d="M50 50 C54 40 68 46 64 58 C58 74 32 70 32 50 C32 26 66 20 80 42 C94 68 66 94 40 86" fill="none" stroke="#a3521c" stroke-width="7" stroke-linecap="round"/>'), b.mid.x + (index % 3 - 1) * b.box.width * 0.28, b.box.top + b.box.height * (0.22 + index * 0.1), size, size, true);
      track(swirl, [[700 + index * 170, { s: 0.1, o: 0, r: 0 }, SOFT], [1700 + index * 170, { s: 1, o: 0.75, r: 200 }, SOFT], [3300 + index * 100, { s: 1.5, o: 0, r: 420 }]]);
    });
    const wide = b.box.width * 0.34;
    const bag = b.prop(BAG, b.mid.x, b.box.top + wide * 0.75, wide, wide * 2.5);
    bag.style.transformOrigin = '50% 0';
    track(bag, [[0, { y: -wide * 3.4 }, OUT], [500, { y: 0 }], ...range(5, (dip) => [900 + dip * 380, { y: dip % 2 ? 0 : -wide * 0.5, r: dip % 2 ? 3 : -3 }, SOFT] as const), [2700, { y: 0, r: 0 }], [3000, {}, IN], [3600, { y: -wide * 3.6 }]]);
    for (const tile of b.tiles) {
      const near = Math.hypot(tile.dx, tile.y - (b.box.top + wide * 1.4)) / b.box.height;
      const at = 1500 + near * 1900 + b.random() * 500;
      // Sugar goes soft at the corners first.
      tile.el.animate([{ borderRadius: '0%', filter: 'none' }, { borderRadius: '50%', filter: 'sepia(1) saturate(2.4) brightness(1.5)' }], { delay: at - 500, duration: 900, fill: 'both' });
      tile.el.style.overflow = 'hidden';
      track(tile.el, [[at - 500, {}, SOFT], [at + 400, { s: 0.62, y: tile.size * 0.3, r: (b.random() - 0.5) * 60 }, SOFT], [at + 950, { s: 0, y: tile.size }]]);
      if (b.random() < 0.22) {
        const bubble = b.prop('', tile.x, tile.y, 7, 7);
        bubble.style.cssText += ';border-radius:50%;border:1.5px solid #fff3d6';
        track(bubble, [[at, { o: 0 }], [at + 60, { o: 0.9 }], [at + 800, { y: -tile.size * 2.6, o: 0 }]]);
      }
    }
    b.say('splash', 480);
    b.say('bubble', 1500, 2100, 2700, 3300);
  }],
  win: [8200, (p) => {
    p.sky('linear-gradient(#f6e0c4, #e0b58a)');
    const levels = 4;
    const tower = Math.min(p.room * 0.72, p.width * 0.72);
    const step = tower / levels;
    const wide = step * 1.24;
    const mid = p.width / 2;
    const colors = ['#8fc3c0', '#e8a0a0', '#a9b7e0', '#f0cf7a'];
    const top = p.floor - tower;
    const [pour, each] = [1900, 850];
    // From the top cup down: a row is filled, runs over, and fills the next.
    range(levels, (level) => {
      const foot = top + (level + 1) * step;
      const count = level + 1;
      range(count, (index) => {
        const x = mid + (index - (count - 1) / 2) * wide * 1.02;
        const box = p.prop(svg('0 0 100 70', cup(colors[(level + index) % 4]!)), x, wide, wide * 0.7, foot);
        track(box, [[100 + (levels - level) * 170 + index * 40, { y: -p.floor }, IN], [450 + (levels - level) * 170 + index * 40, { y: 0 }], [530 + (levels - level) * 170 + index * 40, { y: -5 }], [600 + (levels - level) * 170 + index * 40, { y: 0 }]]);
        const tea = box.querySelector<SVGElement>('.tea')!;
        const full = pour + 300 + level * each;
        tea.style.transformOrigin = '46px 12px';
        track(tea, [[full - 300, { s: 0 }, OUT], [full + 350, { s: 1 }]]);
        if (level < levels - 1) {
          for (const side of [-1, 1]) {
            const run = p.prop('', x + side * wide * 0.4 - wide * 0.04, Math.max(5, wide * 0.055), step * 0.98, foot + step * 0.36);
            run.style.cssText += ';transform-origin:50% 0;border-radius:6px;background:linear-gradient(90deg, #c9742c, #e59b52)';
            track(run, [[full + 350, { sy: 0, o: 1 }, IN], [full + 650, { sy: 1 }], [6300, {}, SOFT], [6900, { sx: 0.2, o: 0 }]]);
          }
        }
        const steam = p.prop(svg('0 0 40 50', '<path d="M12 48 C2 36 20 28 10 14 M28 48 C18 36 36 26 26 8" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'), x, wide * 0.4, wide * 0.5, foot - step * 0.62);
        track(steam, [[full + 500, { y: 10, o: 0 }], [full + 1000, { y: 0, o: 0.85 }], [full + 2600, { y: -16, o: 0 }]]);
      });
      p.say(level ? 'bubble' : 'splash', pour + 300 + level * each);
    });
    const kettle = Math.min(step * 1.45, p.room * 0.3);
    // The stream runs from the tip of the tilted spout into the middle of the top cup's tea, whatever the sizes are.
    const [tilt, lift] = [-30, step * 0.12];
    const [cos, sin] = [Math.cos((tilt * Math.PI) / 180), Math.sin((tilt * Math.PI) / 180)];
    // The tip from the point the kettle turns about, in the drawing's units (130 x 110, turning at 50% 60%).
    const [tipX, tipY] = [1 - 65, 35 - 66];
    const unit = kettle / 130;
    const tea = { x: mid - wide * 0.04, y: top + step - wide * 0.58 };
    const stand = top - kettle * 0.02;
    const spout = stand - kettle * 0.85 * 0.4 - lift + (tipX * sin + tipY * cos) * unit;
    const pot = p.prop(KETTLE, tea.x - (tipX * cos - tipY * sin) * unit, kettle, kettle * 0.85, stand);
    pot.style.transformOrigin = '50% 60%';
    track(pot, [[300, { x: p.width * 0.7 }, OUT], [900, { x: 0 }], ...range(8, (shake) => [1000 + shake * 60, { r: shake % 2 ? 2 : -2 }] as const), [1500, { r: 0 }, SOFT], [1850, { r: tilt, y: -lift }], [5600, {}, SOFT], [5950, { r: 0, y: 0 }], [6700, { x: p.width * 0.8 }]]);
    const stream = p.prop('', tea.x, Math.max(6, wide * 0.07), tea.y - spout, tea.y);
    stream.style.cssText += ';transform-origin:50% 0;border-radius:6px;background:linear-gradient(90deg, #c9742c, #e59b52)';
    track(stream, [[1880, { sy: 0 }, IN], [2080, { sy: 1 }], [5600, {}], [5750, { sx: 0 }]]);
    // The ones it is for.
    const head = Math.min(step * 0.9, p.width * 0.17);
    for (const side of [-1, 1]) {
      const cat = p.prop(headSvg(side > 0 ? 6 : 4), side < 0 ? head * 0.62 : p.width - head * 0.62, head, head * 0.87);
      track(cat, [[5500, { y: head }, OUT], [6000, { y: 0 }], [6500, { r: side * -8 }, SOFT], [7200, { r: 0 }]]);
    }
    p.say('fife', 1050);
    p.voice('purr', 6200);
  }],
  show: { shapes: ['leaf', 'drop', 'heart'], colors: ['#c9742c', '#8fc3c0', '#e8a0a0', '#fff3d6'], sounds: ['bubble'] },
};
export default day;
