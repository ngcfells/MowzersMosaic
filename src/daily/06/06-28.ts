/** Christopher Street Day: a single tile changes color and stays, the next one dares to, and they go out dancing; windows along a dark street light up one after another, and from each somebody hangs a color. */
import { catSitSvg } from '../../ui/pets';
import { SITTING } from '../../ui/season-kit';
import { OUT, SOFT, cover, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const COLORS = ['#e84c4c', '#ff9c3c', '#ffdc4c', '#4cb86c', '#4c8ce0', '#9c5cc8'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const [alone, dares, dances, leaves] = [350, 1250, 2700, 4200];
    const first = b.tiles[Math.floor(b.rows * 0.560) * b.cols + Math.floor(b.cols * 0.400)] ?? b.tiles[0]!;
    const longest = Math.hypot(width, height);
    for (const tile of b.tiles) {
      const color = COLORS[(tile.row + tile.col) % COLORS.length]!;
      const coat = cover(tile, `inset:0;border-radius:16%;background:linear-gradient(135deg, #ffffff60, transparent 50%), ${color}`);
      const far = Math.hypot(tile.x - first.x, tile.y - first.y) / longest;
      const one = tile === first;
      // One. A long time nothing. Then one beside it, and one beside that, and then there is no counting them.
      const at = one ? alone : dares + Math.sqrt(far) * 1500 + b.random() * 160;
      track(coat, [[at, { o: 0, s: 0.300 }, OUT], [at + 200, { o: 1, s: 1 }]]);
      const beat = 250;
      const steps = Math.ceil((leaves - Math.max(dances, at + 340)) / beat);
      const start = Math.max(dances, at + 340);
      const way = tile.row % 2 ? 1 : -1;
      const keys: Key[] = [[at, { s: 1, x: 0, y: 0, r: 0 }, OUT], [at + 130, { s: one ? 1.500 : 1.250 }, SOFT], [at + 300, { s: one ? 1.150 : 1 }]];
      for (const step of range(Math.max(0, steps), (each) => each)) keys.push([start + step * beat, { x: (step % 4 < 2 ? 1 : -1) * way * b.size * 0.220 * (step % 2 ? 1 : 0), y: step % 2 ? -b.size * 0.240 : 0, r: step % 2 ? way * 9 : -way * 9, s: 1 }, SOFT]);
      // And out, a row to the left, a row to the right, hopping as they go.
      const goes = Math.max(leaves + (way > 0 ? 1 - (tile.x - left) / width : (tile.x - left) / width) * 300, start + Math.max(0, steps) * beat);
      const off = way > 0 ? b.view.width - tile.x + b.size * 2 : -(tile.x + b.size * 2);
      keys.push([goes, { x: 0, y: 0, r: 0 }, SOFT]);
      for (const step of range(6, (each) => each + 1)) keys.push([goes + step * 150, { x: off * (step / 6) ** 1.300, y: step % 2 ? -b.size * 0.550 : 0, r: step % 2 ? way * 14 : -way * 10 }, SOFT]);
      track(tile.el, keys);
    }
    b.say('pop', alone, dares, dares + 350, dares + 600, dares + 800, dares + 950);
    b.say('drum-slap', ...range(6, (one) => dances + one * 250));
    b.say('trumpet', dances + 100, leaves);
    b.voice('trill1', leaves + 300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#141430, #2c2850)');
    // House beside house, up to the roofs, in a street that has seen some nights.
    const rows = COLORS.length;
    const houses = phone ? 2 : 5;
    const perHouse = 2;
    const cols = houses * perHouse;
    const road = h * 0.120;
    const roofs = h * 0.120;
    const cell = (h - road - roofs) / rows;
    const wide = w / houses;
    const walls = ['#4c3c4c', '#3c4458', '#544040', '#404c4c', '#4c4058'];
    for (const one of range(houses, (each) => each)) {
      const lift = (one % 2) * h * 0.030;
      p.prop(`<div style="position:absolute;inset:0;background:repeating-linear-gradient(#00000020 0 1.500px, transparent 1.500px 9px), ${walls[one % walls.length]!};border:2px solid #1c1424;box-sizing:border-box"></div><div style="position:absolute;left:-1%;right:-1%;top:0;height:9px;background:#241c30;border:2px solid #14101c"></div>`, (one + 0.500) * wide, wide, h - road - roofs * 0.550 + lift, p.floor - road + 2);
    }
    p.prop('', w / 2, w, road).style.background = 'linear-gradient(#5c5468 0 16%, #34303c 16%)';
    const glow = p.sky('radial-gradient(ellipse at 50% 100%, #ffc87c40, transparent 75%)', 5200, 2200);
    glow.style.isolation = 'isolate';
    const pane = { w: Math.min(wide * 0.300, cell * 0.620), h: cell * 0.560 };
    const [starts, all] = [700, 6500];
    // The first is a window somewhere in the middle. After it there is a pause in which anything might happen.
    const firstRow = 3;
    const firstCol = Math.floor(cols / 2) - 1;
    const order = range(rows * cols, (index) => ({ row: Math.floor(index / cols), col: index % cols })).map((spot) => ({ ...spot, far: Math.hypot((spot.row - firstRow) * 1.100, (spot.col - firstCol) * (phone ? 1.200 : 0.850)) })).sort((one, two) => one.far - two.far);
    const farthest = order.at(-1)!.far;
    for (const [index, { row, col, far }] of order.entries()) {
      const x = (Math.floor(col / perHouse) + (col % perHouse ? 0.730 : 0.270)) * wide;
      const foot = p.floor - road - (rows - 1 - row) * cell - cell * 0.360;
      const at = index === 0 ? starts : 2300 + (far / farthest) * (all - 2600) + ((index * 7) % 5) * 50;
      const dark = p.prop('', x, pane.w, pane.h, foot);
      dark.style.cssText += ';background:#181828;border:2px solid #100c18;box-sizing:border-box';
      const color = COLORS[row]!;
      const lit = p.prop('', x, pane.w, pane.h, foot);
      lit.style.cssText += ';background:radial-gradient(circle at 50% 30%, #fff4c0, #ffc45c);border:2px solid #3c2414;box-sizing:border-box;overflow:hidden';
      track(lit, [[at, { o: 0 }], [at + 60, { o: 1 }], [at + 110, { o: 0.400 }], [at + 170, { o: 1 }]]);
      // At some of them one can see who it was.
      if (index % (phone ? 3 : 4) === 0) {
        const size = pane.w * 0.920;
        const who = p.prop(headSvg((index * 5 + 1) % 7), x, size, size * 0.867, foot + size * 0.020);
        track(who, [[at + 150, { y: 0, o: 0 }], [at + 160, { o: 1, s: 0.700 }, OUT], [at + 420, { s: 1 }, SOFT], ...range(5, (step): Key => [Math.max(all, at + 430) + step * 420 + (index % 4) * 40, { r: step % 2 ? 9 : -9 }, SOFT])]);
      }
      const cloth = p.prop(`<svg viewBox="0 0 60 40" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1 H59 V34 C52 40 46 32 38 36 C30 40 24 33 16 36 C10 39 6 34 1 36 Z" fill="${color}" stroke="#1c1424" stroke-width="2.400" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M20 3 C18 14 22 24 19 34 M41 3 C43 14 39 24 42 33" fill="none" stroke="#00000030" stroke-width="3"/><path d="M4 5 H56" stroke="#ffffff70" stroke-width="3"/></svg>`, x, Math.max(pane.w * 1.250, wide * 0.420), cell * 0.380, foot + cell * 0.370);
      cloth.style.transformOrigin = '50% 0';
      track(cloth, [[at + 300, { sy: 0 }, OUT], [at + 560, { sy: 1.200 }, SOFT], [at + 720, { sy: 0.940 }, SOFT], [at + 860, { sy: 1, r: 0 }], ...range(6, (step): Key => [Math.max(all + 200, at + 870) + step * 380 + col * 45, { r: step % 2 ? 3 : -3, sy: step % 2 ? 1.040 : 0.960 }, SOFT])]);
      if (index < 12) p.say('pluck', at + 40);
    }
    // Down in the street it has got about.
    const tall = h * 0.110;
    const count = phone ? 7 : 16;
    for (const one of range(count, (each) => each)) {
      const who = p.prop(catSitSvg((one * 3 + 2) % 7, 'happy'), ((one + 0.500) / count) * w, tall * 1.750 * SITTING, tall * 1.750, p.floor + tall * 0.740);
      who.style.zIndex = '4';
      const at = 5000 + ((one * 5) % count) * (1400 / count);
      track(who, [[at, { y: tall * 1.300 }, OUT], [at + 300, { y: 0 }, SOFT], ...range(10, (step): Key => [at + 520 + step * 260, { y: step % 2 ? 0 : -h * 0.028, r: step % 2 ? 7 : -7 }, SOFT])]);
    }
    for (const one of range(phone ? 9 : 16, (each) => each)) {
      const ribbon = p.prop(svg('0 0 20 40', `<path d="M10 2 C0 10 20 18 10 26 C4 32 14 36 10 39" fill="none" stroke="${COLORS[one % 6]!}" stroke-width="4" stroke-linecap="round"/>`), ((one * 0.618 + 0.100) % 1) * w, h * 0.030, h * 0.060, p.floor - h);
      ribbon.style.zIndex = '5';
      const at = all + 200 + one * 110;
      track(ribbon, [[at, { y: -h * 0.200 }], ...range(5, (step): Key => [at + (step + 1) * 330, { y: h * 0.190 * (step + 1), x: step % 2 ? h * 0.030 : -h * 0.030, r: step * 80 }, SOFT])]);
    }
    p.say('drum-slap', ...range(8, (one) => all + one * 380));
    p.say('trumpet', all, all + 1500);
    p.voice('meow4', 5300);
    p.voice('meow2', 6100);
    p.voice('trill1', 7400);
  }],
  show: { shapes: ['heart', 'paper', 'star'], colors: COLORS },
};
export default day;
