/** Tug-of-War Day: the board is pulled this way and that by a rope and goes with those who lose; a kitten joins in, and all of them are in one heap. */
import { IN, OUT, SOFT, reach, range, sideSvg, svg, track, armOn, type DayScene, type Key } from '../season-kit-daily';

const ROPE = (wide: number): string => `<svg viewBox="0 0 ${wide} 14" preserveAspectRatio="none" aria-hidden="true"><rect y="1.5" width="${wide}" height="11" rx="5" fill="#d9b06b" stroke="#6b4a1c" stroke-width="2"/>${range(Math.ceil(wide / 14), (index) => `<path d="M${index * 14} 12 l9 -10" stroke="#a57a38" stroke-width="2.4"/>`).join('')}</svg>`;
const FLAG = svg('0 0 30 50', '<path d="M8 0 H22 V44 L15 36 L8 44 Z" fill="#d9342c" stroke="#6b1410" stroke-width="2.4" stroke-linejoin="round"/>');

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height } = b.box;
    const view = b.view.width;
    // Where the rope is, moment by moment: parts of the board's width.
    const pull = [[900, 0], [1300, -0.12], [1700, -0.04], [2100, 0.14], [2500, 0.05], [2850, 0.2], [3200, 0.12], [3500, -0.06]] as const;
    const lost = 4200;
    const away = -(view / 2 + width);
    for (const tile of b.tiles) {
      const near = 1 - Math.abs(tile.dy) / (height / 2 + 1);
      // The rope takes its own row first, and what is farther off comes a little later.
      const late = (1 - near) * 130;
      const hold = 0.45 + near * 0.55;
      track(tile.el, [[pull[0][0], { x: 0 }, SOFT], ...pull.slice(1).map(([at, part], index): Key => [at + late, { x: part * width * hold, r: (index % 2 ? 1 : -1) * (2 + near * 3), y: b.size * 0.05 * (index % 2 ? 1 : -1) }, SOFT]), [3650 + late, { x: 0, r: 0 }, IN], [lost + late * 1.6 + b.random() * 160, { x: away, y: tile.dy * -0.4, r: -160 - b.random() * 200 }]]);
    }
    const rope = b.prop(ROPE(view * 3), b.mid.x, b.mid.y, view * 3, 16);
    const band = Math.min(width * 0.1, 34);
    const flag = b.prop(FLAG, b.mid.x, b.mid.y + band * 0.5, band, band * 1.7);
    flag.style.transformOrigin = '50% 10%';
    const moves: Key[] = [...pull.map(([at, part]): Key => [at, { x: part * width }, SOFT]), [3650, { x: 0 }, IN], [lost, { x: away }]];
    track(rope, [[300, { y: -b.view.height * 0.6 }, IN], [750, { y: 0 }], ...moves, [lost + 400, { o: 0 }]]);
    track(flag, [[300, { y: -b.view.height * 0.6 }, IN], [750, { y: 0 }], ...moves.map(([at, pose, easing], index): Key => [at, { ...pose, r: index % 2 ? 14 : -14 }, easing]), [lost + 400, { o: 0 }]]);
    const thick = armOn(b);
    for (const [side, fur, line] of [[-1, '#e8964a', '#6b3a16'], [1, '#b1b0ab', '#383735']] as const) {
      // Long enough that its end stays off the page when its cat goes through with the rope.
      const long = view * 2.5;
      const arm = b.prop(reach(fur, line, Math.round((long / thick) * 40)), b.mid.x + side * width * 0.46 + (side * long) / 2, b.mid.y, thick, long);
      arm.style.rotate = `${side * -90}deg`;
      // The one that is pulled along lets go, and draws its arm back.
      // Lying on its side: along the rope is its own up and down.
      track(arm, [[500, { y: view }, OUT], [850, { y: 0 }], ...moves.map(([at, pose, easing]): Key => [at, { y: pose.x! * side }, easing]), ...(side < 0 ? [[lost + 10, { o: 0 }] as Key] : [[lost + 60, {}, SOFT] as Key, [lost + 700, { y: view }] as Key])]);
    }
    b.say('twang', 1300, 2100, 2850);
    b.voice('meow2', 1000);
    b.voice('meow4', 2400);
    b.say('whoosh', 3700);
    b.say('thud', 4500);
  }],
  win: [8800, (p) => {
    p.sky('linear-gradient(#a9dcf3, #e3f3d6)');
    const [w, h] = [p.width, p.room];
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V22 C120 6 280 6 400 22 V100 Z" fill="#7dbb5c"/></svg>', w / 2, w, h * 0.32);
    const mid = w / 2;
    const each = Math.min(w * 0.17, h * 0.34);
    const size = each * 1.5;
    const foot = p.floor - h * 0.12;
    // The mouth of a cat from the side is at (84, 27) of 100 x 60.
    const level = foot - size * 0.6 + size * 0.27;
    p.prop('', mid, 5, h * 0.05, foot + h * 0.03).style.cssText += ';background:#ffffff;border-radius:2px';
    const joins = 3700;
    const yank = 4500;
    const pull: Key[] = [[900, { x: 0 }, SOFT], [1350, { x: each * 0.2 }, SOFT], [1700, { x: each * 0.05 }, SOFT], [2150, { x: each * 0.4 }, SOFT], [2500, { x: each * 0.25 }, SOFT], [2950, { x: each * 0.6 }, SOFT], [3300, { x: each * 0.45 }, SOFT], [joins, { x: each * 0.7 }, SOFT], [yank - 350, { x: each * 0.55 }, IN]];
    const rope = p.prop(ROPE(each * 7), mid, each * 4.4, 13, level + 8);
    track(rope, [[300, { o: 0 }], [600, { o: 1 }], ...pull, [yank, { x: -each * 1.2 }], [yank + 120, { r: 30, y: h * 0.1, o: 0 }]]);
    const flag = p.prop(FLAG, mid, each * 0.24, each * 0.4, level + each * 0.42);
    track(flag, [[300, { o: 0 }], [600, { o: 1 }], ...pull, [yank, { x: -each * 1.2 }], [yank + 120, { o: 0 }]]);
    // Two a side, and one more on the right, which is why it is winning.
    const cats = [{ side: -1, place: 0, paint: 0 }, { side: -1, place: 1, paint: 3 }, { side: 1, place: 0, paint: 1 }, { side: 1, place: 1, paint: 5 }, { side: 1, place: 2, paint: 2 }];
    const fits = w > each * 7.4;
    const heap = [[-0.62, 0, -12], [0.55, 0, 168], [0, 0.02, 8], [-0.3, 0.42, 172], [0.34, 0.44, -14]] as const;
    for (const [index, { side, place, paint }] of cats.entries()) {
      const x = mid + side * (each * 0.95 + place * each * (fits ? 1.2 : 0.62));
      const cat = p.prop(sideSvg(paint).replace('<svg ', side > 0 ? '<svg style="transform:scaleX(-1)" ' : '<svg '), x, size, size * 0.6, foot + (place % 2 ? h * 0.012 : 0));
      // About its middle: some of them land on their backs.
      cat.style.transformOrigin = '50% 50%';
      const [hx, hy, hr] = heap[index]!;
      const to = { x: mid - each * 0.3 + hx * size * 0.8 - x, y: -hy * size * 0.8 };
      const lands = yank + 520 + index * 90;
      track(cat, [[200, { x: side * w * 0.8 }, OUT], [700, { x: 0 }], ...pull.map(([at, pose, easing], beat): Key => [at, { x: pose.x!, r: side * (beat % 2 ? 9 : 3) }, easing]), [yank, { x: -each * (side > 0 ? 0.6 : 1), r: side * -10 }, OUT], [yank + 260 + index * 40, { x: to.x * 0.6 - each * 0.4, y: -h * (0.2 + index * 0.03), r: hr * 0.5 + side * 60 }, IN], [lands, { x: to.x, y: to.y, r: hr }, OUT], [lands + 110, { y: to.y - size * 0.06 }, IN], [lands + 220, { y: to.y }], [6300 + index * 60, {}, SOFT], ...range(6, (beat): Key => [6500 + index * 60 + beat * 210, { r: hr + (beat % 2 ? 3 : -3) }, SOFT])]);
    }
    const small = size * 0.56;
    const start = mid - each * (fits ? 3.1 : 2.1);
    const kitten = p.prop(sideSvg(4), start, small, small * 0.6, foot + h * 0.03);
    // It has no idea what this is, but there is a string.
    track(kitten, [[2500, { x: -w * 0.5 }], ...range(7, (step): Key => [2650 + step * 140, { x: -w * 0.5 * (1 - (step + 1) / 7), y: step % 2 ? 0 : -small * 0.14 }, SOFT]), [joins - 60, { y: 0, r: 0 }, OUT], [joins + 100, { r: -14 }], [yank - 350, {}, IN], [yank, { x: -each * 0.3, r: -26 }, OUT], [yank + 500, { x: mid - each * 0.3 - start, y: -h * 0.6, r: 200 }, IN], [yank + 1150, { y: -size * 0.84, r: 360 }, OUT], [yank + 1270, { y: -size * 0.94 }, IN], [yank + 1400, { y: -size * 0.84 }], [6600, {}, SOFT], ...range(6, (beat): Key => [6700 + beat * 200, { r: 360 + (beat % 2 ? 7 : -7) }, SOFT])]);
    p.say('twang', 1350, 2150, 2950);
    p.voice('meow2', 1000, 0.8);
    p.voice('meow4', 2300, 0.9);
    p.voice('kitten1', 3500);
    p.say('whoosh', yank);
    p.say('thud', yank + 540, yank + 640, yank + 740, yank + 840);
    p.voice('kitten2', yank + 1300);
    p.voice('purr', 6600);
  }],
  show: { shapes: ['paw', 'star', 'dot'], colors: ['#d9342c', '#d9b06b', '#7dbb5c', '#ffffff'] },
};
export default day;
