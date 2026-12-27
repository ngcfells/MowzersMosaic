/** Siblings Day: a line is drawn down the middle, this side is mine, and each tile is pulled both ways; two kittens fight over a blanket, tear it, and are asleep under both halves. */
import { IN, OUT, SOFT, curledCat, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const PATCHES = ['#e8707c', '#f6d878', '#7ab8d8', '#9ac878', '#c89ad8', '#f3a868'];
/** The blanket, from `from` to `to` of its eight columns; the edge in the middle is torn. */
const blanket = (from: number, to: number, torn: 'left' | 'right' | '') => {
  const [x0, x1] = [from * 20, to * 20];
  const rag = (x: number, out: number) => range(9, (one) => `L${x + (one % 2 ? out : -out * 0.4)} ${one * 10}`).join(' ');
  const edge = torn === 'right' ? `M${x0} 0 H${x1} ${rag(x1, 7)} H${x0} Z` : torn === 'left' ? `M${x1} 0 H${x0} ${rag(x0, -7)} H${x1} Z` : `M${x0} 0 H${x1} V80 H${x0} Z`;
  const id = `q${from}${to}0410`;
  return `<svg viewBox="${x0} 0 ${x1 - x0} 80" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="${id}"><path d="${edge}"/></clipPath></defs><g clip-path="url(#${id})">${range((to - from + 2) * 4, (one) => { const col = from - 1 + (one % (to - from + 2)); const row = Math.floor(one / (to - from + 2)); return `<path d="M${col * 20} ${row * 20} h20 v20 h-20 Z" fill="${PATCHES[(((col * 2 + row * 3) % 6) + 6) % 6]}"/>`; }).join('')}<path d="M${x0 - 20} 20 H${x1 + 20} M${x0 - 20} 40 H${x1 + 20} M${x0 - 20} 60 H${x1 + 20} ${range(to - from + 1, (one) => `M${(from + one) * 20} 0 V80`).join(' ')}" stroke="#fff" stroke-width="1.600" stroke-dasharray="4 3"/></g><path d="${edge}" fill="none" stroke="#7a4a5c" stroke-width="2.400" stroke-linejoin="round"/></svg>`;
};

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height, bottom } = b.box;
    // Chalk, straight down the middle.
    const line = b.prop('', b.mid.x, b.mid.y, 6, height * 1.04);
    line.style.cssText += ';background:repeating-linear-gradient(#ff5d73 0 14px, #ffb0bc 14px 18px);border-radius:4px;transform-origin:50% 0;z-index:4';
    track(line, [[450, { sy: 0 }, SOFT], [1100, { sy: 1 }], [4300, {}, OUT], [4420, { r: 3 }], [4540, { r: -3 }], [4800, { r: 0, o: 0 }]]);
    const chalk = b.prop(svg('0 0 16 40', '<path d="M2 4 H14 V34 L8 40 L2 34 Z" fill="#ffd0d8" stroke="#a02c44" stroke-width="2" stroke-linejoin="round"/>'), b.mid.x, top, 16, 40);
    chalk.style.zIndex = '4';
    track(chalk, [[430, { y: -40, o: 0 }], [450, { y: -18, o: 1 }, SOFT], [1100, { y: height - 14 }, OUT], [1350, { x: 60, y: height * 0.8, o: 0, r: 80 }]]);
    const tall = Math.min(height * 0.32, width * 0.34);
    // A row goes to one side, then to the other, each time a little farther.
    const pulls = [1500, 1950, 2400, 2800, 3150, 3450, 3700, 3900];
    for (const tile of b.tiles) {
      const first = tile.row % 2 ? 1 : -1;
      const keys: Key[] = [[1200, { x: 0 }]];
      for (const [index, at] of pulls.entries()) {
        const side = index % 2 ? -first : first;
        const far = b.size * (0.35 + index * 0.13);
        keys.push([at, {}, OUT], [at + 170, { x: side * far, sx: 1 + index * 0.05, sy: 1 - index * 0.03, r: side * 2 }]);
      }
      const side = b.random() < 0.5 ? -1 : 1;
      const at = 4350 + b.random() * 250;
      track(tile.el, [...keys, [at, {}, IN], [at + 90, { sx: 1.5, sy: 0.75 }, OUT], [at + 750, { x: side * b.view.width, y: (b.random() - 0.5) * height * 0.4, r: side * 260, sx: 1, sy: 1 }]]);
    }
    for (const side of [-1, 1]) {
      const kitten = b.prop(svg('0 0 100 60', `<g transform="${side < 0 ? 'translate(100 0) scale(-1 1)' : ''}">${sideSvg(side < 0 ? 0 : 1).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`), side < 0 ? left + tall * 0.5 : right - tall * 0.5, bottom - tall * 0.3, tall, tall * 0.6);
      kitten.style.zIndex = '4';
      kitten.style.transformOrigin = '50% 100%';
      const off = side * b.view.width * 0.6;
      track(kitten, [[600, { x: off }, OUT], [1150, { x: 0 }], ...pulls.flatMap((at, index): Key[] => [[at, {}, OUT], [at + 170, { x: side * (index % 2 ? -1 : 1) * tall * 0.13, r: (index % 2 ? -1 : 1) * side * 7 }]]), [4350, { r: 0 }, OUT], [4500, { x: side * tall * 0.35, r: side * 32 }, IN], [5300, { x: off, r: side * 60 }]]);
    }
    b.say('swish', 500);
    b.say('pluck', ...pulls);
    b.voice('kitten1', 1500);
    b.voice('kitten2', 2400);
    b.voice('meow3', 3300, 1.300);
    b.say('pop', 4400);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#3f4a7a, #6a6a9a)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // A bedroom: a window with the moon, two small beds that nobody uses.
    p.prop('', mid, w, h * 0.24).style.background = 'linear-gradient(#a87c5c, #7a5640)';
    p.prop(svg('0 0 80 80', '<path d="M4 4 H76 V76 H4 Z" fill="#1c2450" stroke="#e8d8c0" stroke-width="5"/><path d="M52 16 A16 16 0 1 0 62 42 A13 13 0 0 1 52 16 Z" fill="#fff0b8"/><path d="M40 4 V76 M4 40 H76" stroke="#e8d8c0" stroke-width="3"/><circle cx="18" cy="20" r="1.600" fill="#fff"/><circle cx="26" cy="58" r="1.600" fill="#fff"/>'), w * (phone ? 0.76 : 0.66), h * 0.27, h * 0.27, p.floor - h * 0.5);
    p.prop(svg('0 0 60 50', '<path d="M2 48 V6 H58 V48 Z" fill="#c89868" stroke="#5c3820" stroke-width="2.400"/><path d="M2 27 H58" stroke="#5c3820" stroke-width="2.400"/><circle cx="30" cy="17" r="2.400" fill="#5c3820"/><circle cx="30" cy="38" r="2.400" fill="#5c3820"/><path d="M14 6 C14 -8 28 -8 28 6 Z" fill="#e8707c" stroke="#5c3820" stroke-width="2"/><path d="M40 6 V-10 M34 -10 H46 L42 -20 H38 Z" fill="#ffe08a" stroke="#5c3820" stroke-width="2"/>'), w * (phone ? 0.18 : 0.26), h * 0.25, h * 0.21, p.floor - h * 0.22);
    p.prop('<svg viewBox="0 0 200 40" aria-hidden="true"><ellipse cx="100" cy="20" rx="99" ry="19" fill="#5c7a9a"/><ellipse cx="100" cy="20" rx="80" ry="14" fill="none" stroke="#f3e3c0" stroke-width="3"/></svg>', mid, Math.min(w * 0.96, h * 1.3), Math.min(w * 0.2, h * 0.26), p.floor - h * 0.01);
    const size = Math.min(h * 0.28, w * 0.25);
    const foot = p.floor - h * 0.09;
    const wide = Math.min(w * 0.44, h * 0.6);
    const tallCloth = wide * 0.34;
    // Whose is it? They lean back, one on each side, and the blanket gets longer.
    const [grab, tear] = [900, 4300];
    const tugs = range(8, (one) => grab + 300 + one * 380);
    const whole = p.prop(blanket(0, 8, ''), mid, wide, tallCloth, foot - size * 0.12);
    whole.style.transformOrigin = '50% 50%';
    track(whole, [[300, { y: tallCloth * 0.8, sy: 0.4 }], [grab, {}, OUT], [grab + 200, { y: 0, sy: 1 }], ...tugs.map((at, one): Key => [at + 160, { x: (one % 2 ? 1 : -1) * w * 0.035, sx: 1 + one * 0.025, sy: 1 - one * 0.05, r: one % 2 ? 2 : -2 }, SOFT]), [tear - 60, { x: 0, sx: 1.22, sy: 0.6, r: 0 }], [tear, { o: 1 }], [tear + 1, { o: 0 }]]);
    const nap = foot + h * 0.03;
    const lie = size * 0.95;
    const close = lie * 0.44;
    for (const side of [-1, 1] as const) {
      const paint = side < 0 ? 0 : 1;
      const coat = catCoat(paint);
      const x = mid + side * (wide / 2 + size * 0.26);
      const arm = `<path d="M${side < 0 ? 36 : 14} 40 L${side < 0 ? 52 : -2} 44" stroke="${coat.line}" stroke-width="9" stroke-linecap="round"/><path d="M${side < 0 ? 36 : 14} 40 L${side < 0 ? 52 : -2} 44" stroke="${coat.fur}" stroke-width="5.600" stroke-linecap="round"/>`;
      const kitten = p.prop(catSitSvg(paint, 'calm', 'flat', { front: side < 0 ? 'left' : 'right' }).replace(/<\/svg>$/, `${arm}</svg>`), x, size * 0.78, size, foot);
      const flung = side * w * (phone ? 0.03 : 0.08);
      track(kitten, [[200, { x: side * w * 0.5 }, OUT], [grab, { x: 0 }], ...tugs.map((at, one): Key => [at + 160, { x: (one % 2 ? 1 : -1) * w * 0.035, r: side * (8 + ((one % 2 ? 1 : -1) === side ? 9 : -4)) }, SOFT]), [tear - 60, { x: side * w * 0.015, r: side * 20 }], [tear, {}, OUT], [tear + 260, { x: flung, r: side * 80, y: 0 }], [tear + 700, {}, SOFT], [tear + 1000, { r: 0 }], [tear + 1010, { o: 1 }], [tear + 1020, { o: 0 }]]);
      // They look at the halves, and at each other.
      const sorry = p.prop(catSitSvg(paint, 'scared'), x, size * 0.78, size, foot);
      const steps = 6;
      const goal = mid + side * close - x;
      track(sorry, [[tear + 1009, { x: flung, o: 0 }], [tear + 1010, { o: 1 }], [tear + 1300, { r: 0 }, SOFT], [tear + 1500, { r: side * 9 }, SOFT], [tear + 1800, { r: 0 }], ...range(steps, (one): Key => [tear + 1800 + (one + 1) * 120, { x: flung + ((goal - flung) * (one + 1)) / steps, y: one % 2 ? 0 : -h * 0.018 }]), [6950, { o: 1 }, SOFT], [7150, { sy: 0.6 }], [7160, { o: 0 }]]);
      const sleeper = p.prop(side < 0 ? `<div style="transform:scaleX(-1);width:100%;height:100%">${curledCat(paint)}</div>` : curledCat(paint), mid + side * close, lie, lie * 0.5, nap);
      track(sleeper, [[7149, { o: 0 }], [7150, { o: 1, sy: 1 }, SOFT], [8100, { sy: 1.06 }, SOFT], [8900, { sy: 1 }, SOFT], [9600, { sy: 1.05 }]]);
      const half = p.prop(blanket(side < 0 ? 0 : 4, side < 0 ? 4 : 8, side < 0 ? 'right' : 'left'), mid + (side * wide) / 4, wide / 2, tallCloth, foot - size * 0.12);
      // Their heads lie together in the middle, and stay out of it.
      const over = side * (close + lie * 0.17 - wide / 4);
      const cloth = nap - (foot - size * 0.12);
      track(half, [[tear - 1, { o: 0 }], [tear, { o: 1, sx: 1.2 }, OUT], [tear + 300, { x: side * w * 0.05, y: -h * 0.12, sx: 1, r: side * 40 }, IN], [tear + 750, { x: side * wide * 0.1, y: size * 0.12, r: side * 6, sy: 0.5 }], [7250, {}, OUT], [7600, { x: over * 0.6, y: -h * 0.16, r: side * -8, sy: 0.9 }, SOFT], [8050, { x: over, y: cloth, r: side * 3, sy: (lie * 0.36) / tallCloth, sx: (lie * 0.62) / (wide / 2) }, SOFT], [8900, { sy: (lie * 0.385) / tallCloth }, SOFT], [9600, { sy: (lie * 0.36) / tallCloth }]]);
    }
    for (const index of range(10, (one) => one)) {
      const fluff = p.prop(svg('0 0 10 10', `<path d="M1 5 C1 1 5 2 6 1 C10 2 9 6 8 8 C5 10 1 9 1 5 Z" fill="${PATCHES[index % 6]}"/>`), mid, h * 0.018, h * 0.018, foot - size * 0.3);
      track(fluff, [[tear, { o: 0 }], [tear + 10, { o: 1 }, OUT], [tear + 350, { x: (index - 4.5) * w * 0.03, y: -h * (0.1 + (index % 3) * 0.05) }, SOFT], [tear + 1700, { x: (index - 4.5) * w * 0.045, y: size * 0.3, r: 200 }], [tear + 1900, { o: 0 }]]);
    }
    p.say('pluck', ...tugs.map((at) => at + 100));
    p.voice('meow3', 1500, 1.250);
    p.voice('meow4', 2700, 1.250);
    p.say('crackle', tear);
    p.say('stomp', tear + 260);
    p.voice('kitten1', tear + 1400);
    p.voice('purr', 7700);
  }],
  show: { shapes: ['heart', 'paw', 'star'], colors: PATCHES },
};
export default day;
