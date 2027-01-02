/** Ballpoint Pen Day: a pen scribbles over the tiles, round and round, to get the ink going; a cat signs its name with a flourish that goes round the page and underlines itself. */
import { IN, OUT, SOFT, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat } from '../../ui/pets';

const INK = '#2448b8';
/** The pen, 30 x 160, its point at 15, 159. */
const PEN = '<path d="M8 30 H22 V124 H8 Z" fill="#3c6cdc" stroke="#142458" stroke-width="2.200"/><path d="M8 124 H22 L17.500 150 H12.500 Z" fill="#e8c860" stroke="#142458" stroke-width="2.200" stroke-linejoin="round"/><path d="M12.500 150 H17.500 L15 159 Z" fill="#8c94a4" stroke="#142458" stroke-width="1.600" stroke-linejoin="round"/><path d="M8 30 C8 18 22 18 22 30 Z M12 20 V8 H18 V20" fill="#e8c860" stroke="#142458" stroke-width="2.200" stroke-linejoin="round"/><path d="M22 34 H27 V72" fill="none" stroke="#142458" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 34 H27 V72" fill="none" stroke="#e8c860" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 40 V116" stroke="#8cb0ff" stroke-width="2.600" stroke-linecap="round"/>';

type Spot = { x: number; y: number };
/** The points of a line of curves: a start, and then six numbers for each. */
const along = (start: readonly [number, number], curves: readonly (readonly number[])[], steps = 8): Spot[] => {
  const points: Spot[] = [{ x: start[0], y: start[1] }];
  for (const [ax, ay, bx, by, cx, cy] of curves as readonly (readonly [number, number, number, number, number, number])[]) {
    const { x, y } = points.at(-1)!;
    for (const one of range(steps, (each) => (each + 1) / steps)) {
      const rest = 1 - one;
      points.push({ x: rest ** 3 * x + 3 * rest * rest * one * ax + 3 * rest * one * one * bx + one ** 3 * cx, y: rest ** 3 * y + 3 * rest * rest * one * ay + 3 * rest * one * one * by + one ** 3 * cy });
    }
  }
  return points;
};
const pathOf = (points: readonly Spot[]) => `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;
/** How far along the line each of its points is, from 0 to 1. */
const shares = (points: readonly Spot[]): number[] => {
  const far = [0];
  for (const [index, { x, y }] of points.entries()) if (index) far.push(far[index - 1]! + Math.hypot(x - points[index - 1]!.x, y - points[index - 1]!.y));
  return far.map((one) => one / far.at(-1)!);
};

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    // Coils across, back, across: each row lies half over the one before, and nothing is left between.
    const rows = Math.max(4, Math.min(7, Math.round((height / width) * 4)));
    const band = height / rows;
    const coils = 11;
    const points: Spot[] = [];
    for (const row of range(rows, (one) => one)) for (const one of range(coils * 10, (each) => each)) {
      const part = one / (coils * 10);
      const x = row % 2 ? 1 - part : part;
      const turn = part * coils * Math.PI * 2;
      points.push({ x: width * (0.040 + x * 0.920) + Math.cos(turn) * band * 0.340, y: (row + 0.500) * band + Math.sin(turn) * band * 0.560 });
    }
    const [start, wet, end] = [450, 1350, 4050];
    const drawn = shares(points);
    const line = b.prop(`<svg viewBox="0 0 ${width.toFixed(0)} ${height.toFixed(0)}" aria-hidden="true" style="overflow:visible"><g fill="none" stroke-linejoin="round" stroke-linecap="round" pathLength="1"><path class="ink" d="${pathOf(points)}" stroke="#ffffff70" stroke-width="${(band * 0.050).toFixed(1)}" pathLength="1" stroke-dasharray="1.010" stroke-dashoffset="1.010"/><path class="ink blue" d="${pathOf(points)}" stroke="${INK}" stroke-width="${(band * 0.095).toFixed(1)}" pathLength="1" stroke-dasharray="1.010" stroke-dashoffset="1.010"/></g></svg>`, left + width / 2, top + height / 2, width, height);
    line.style.zIndex = '5';
    // For the first part of it there is only a groove, as there always is.
    const dry = 0.160;
    const when = (share: number) => (share < dry ? start + (share / dry) * (wet - start) : wet + 120 + ((share - dry) / (1 - dry)) * (end - wet - 120));
    const [groove, blue] = line.querySelectorAll('.ink');
    groove!.animate([{ strokeDashoffset: 1.010 }, { strokeDashoffset: 1.010 - dry }], { delay: start, duration: wet - start, fill: 'both' });
    blue!.setAttribute('stroke-dashoffset', '0');
    blue!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: wet + 100, duration: 30, fill: 'both' });
    blue!.animate([{ strokeDasharray: '0.001 3', strokeDashoffset: -dry }, { strokeDasharray: `${1 - dry} 3`, strokeDashoffset: -dry }], { delay: wet + 120, duration: end - wet - 120, fill: 'both' });
    const tall = Math.min(b.view.height * 0.420, 300);
    const pen = b.prop(svg('0 0 30 160', PEN), 0, 0, tall * 0.188, tall);
    pen.style.zIndex = '7';
    pen.style.transformOrigin = '50% 99.400%';
    const at = (one: number): Key[1] => ({ x: left + points[one]!.x, y: top + points[one]!.y - tall / 2 });
    const stops = range(Math.floor(points.length / 3), (one) => one * 3);
    held(b, pen, MOWZER, [0.5, 0.55], -80, [[start - 380, { ...at(0), y: -tall, r: 32 }, OUT], ...stops.filter((one) => drawn[one]! <= dry).map((one): Key => [when(drawn[one]!), { ...at(one), r: 32 }]), [wet + 40, { r: 20 }, OUT], [wet + 80, { r: 40 }], ...stops.filter((one) => drawn[one]! > dry).map((one): Key => [when(drawn[one]!), { ...at(one), r: 32 }]), [end + 60, {}, IN], [end + 480, { x: left + width + b.view.width * 0.600, y: -tall }]]);
    // The page is no good to anybody now.
    const crush = end + 250;
    for (const tile of b.tiles) {
      const seen = when(((Math.floor(Math.min(rows - 1, (tile.y - top) / band)) + 0.700)) / rows);
      track(tile.el, [[Math.max(wet, seen), { o: 1 }], [Math.max(wet, seen) + 350, { o: 0.550 }], [crush, { x: 0, y: 0, s: 1 }, SOFT], [crush + 420, { x: -tile.dx * 0.780, y: -tile.dy * 0.850, s: 0.550, r: (b.random() - 0.500) * 120 }], [crush + 500, { o: 0 }]]);
    }
    track(line, [[crush, { s: 1, o: 1 }, SOFT], [crush + 420, { s: 0.300, r: 40 }], [crush + 480, { o: 0 }]]);
    const size = Math.min(width, height) * 0.420;
    const ball = b.prop(svg('0 0 100 100', `<path d="M50 4 L74 10 L92 30 L96 54 L84 80 L60 96 L34 93 L12 78 L4 50 L12 24 L30 8 Z" fill="#fffdf4" stroke="#8c94a8" stroke-width="2.600" stroke-linejoin="round"/><path d="M30 8 L42 32 L74 10 M42 32 L12 40 M42 32 L58 56 L92 30 M58 56 L34 93 M58 56 L84 80 M12 78 L36 62" fill="none" stroke="#a8b0c4" stroke-width="2" stroke-linejoin="round"/><path d="M20 52 q8 -14 14 0 t14 2 M62 66 q8 -10 14 2 M52 20 q8 8 16 2" fill="none" stroke="${INK}" stroke-width="3.400" stroke-linecap="round"/>`), b.mid.x, b.mid.y, size);
    ball.style.zIndex = '6';
    track(ball, [[crush + 300, { s: 0.400, o: 0 }], [crush + 420, { s: 1, o: 1 }, OUT], [crush + 560, { y: -height * 0.080, r: -40 }, IN], [5550, { y: b.view.height, x: width * 0.400, r: 260 }]]);
    b.say('scuttle', start + 50, start + 500);
    b.say('tok', wet + 40, wet + 90);
    b.say('scuttle', ...range(6, (one) => wet + 250 + one * 440));
    b.say('crackle', crush + 60, crush + 300);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#a87850, #8c6040)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const [wide, tall] = [Math.min(w * 0.940, h * 1.700), h * 0.900];
    const [x0, y0] = [mid - wide / 2, p.floor - h * 0.030 - tall];
    // A sheet of good paper, on a desk. There is nothing on it but a line to sign on.
    p.prop(`<svg viewBox="0 0 ${wide.toFixed(0)} ${tall.toFixed(0)}" aria-hidden="true" style="filter:drop-shadow(0 4px 6px #0006)"><path d="M0 0 H${wide.toFixed(0)} V${tall.toFixed(0)} H0 Z" fill="#fffcf0"/></svg>`, mid, wide, tall, y0 + tall);
    // The name in one go, in a box of 250 x 100.
    const name = along([14, 82], [[24, 58, 30, 22, 36, 22], [42, 22, 38, 70, 40, 82], [46, 60, 56, 22, 62, 22], [68, 22, 58, 78, 68, 82], [78, 84, 76, 54, 90, 52], [102, 52, 102, 82, 89, 82], [78, 82, 80, 56, 93, 56], [99, 59, 105, 58, 110, 52], [106, 68, 107, 82, 115, 82], [123, 82, 126, 66, 126, 53], [124, 68, 125, 82, 134, 82], [144, 82, 146, 66, 142, 53], [146, 59, 152, 57, 156, 54], [164, 52, 170, 54, 178, 53], [172, 64, 162, 74, 157, 82], [168, 76, 180, 82, 175, 94], [170, 110, 152, 114, 153, 103], [154, 92, 176, 88, 188, 76], [200, 70, 206, 53, 196, 52], [184, 52, 184, 82, 199, 82], [208, 82, 214, 68, 218, 56], [222, 50, 226, 56, 224, 60], [230, 62, 236, 52, 238, 58], [236, 70, 232, 82, 242, 82]], 6);
    const scale = Math.min((wide * 0.700) / 250, (tall * 0.400) / 100);
    const at = { x: wide / 2 - 128 * scale, y: tall * 0.500 - 60 * scale };
    const word = name.map(({ x, y }) => ({ x: at.x + x * scale, y: at.y + y * scale }));
    const last = word.at(-1)!;
    const [edge, high, low] = [wide * 0.065, tall * 0.170, tall * 0.900];
    const under = at.y + 122 * scale;
    // Off the last letter, up the right side, a loop at each corner, all the way round, and home under the name.
    const flourish = along([last.x, last.y], [
      [last.x + wide * 0.080, last.y, wide - edge, tall * 0.560, wide - edge, tall * 0.380],
      [wide - edge, high * 0.850, wide * 0.780, high * 0.850, wide * 0.800, high * 1.450],
      [wide * 0.830, high * 2, wide * 0.980, high * 1.300, wide * 0.760, high],
      [wide * 0.560, high * 0.720, wide * 0.420, high * 1.260, wide * 0.240, high],
      [wide * 0.060, high * 0.800, wide * 0.100, high * 1.900, wide * 0.200, high * 1.500],
      [wide * 0.260, high * 0.950, edge, high * 0.900, edge, tall * 0.460],
      [edge, tall * 0.700, edge * 0.900, low, wide * 0.200, low],
      [wide * 0.300, low, wide * 0.260, tall * 0.780, wide * 0.170, tall * 0.830],
      [wide * 0.080, tall * 0.890, wide * 0.400, low * 1.030, wide * 0.620, low * 0.990],
      [wide * 0.900, low * 0.960, wide * 0.920, under, wide * 0.760, under],
      [wide * 0.560, under, wide * 0.400, under + 10 * scale, wide * 0.220, under + 3 * scale],
      [wide * 0.340, under + 14 * scale, wide * 0.560, under + 12 * scale, wide * 0.700, under + 9 * scale],
    ], 10);
    const points = [...word, ...flourish.slice(1)];
    const drawn = shares(points);
    const split = drawn[word.length - 1]!;
    const [starts, named, ends] = [1100, 4500, 8300];
    const when = (share: number) => (share < split ? starts + (share / split) * (named - starts) : named + ((share - split) / (1 - split)) * (ends - named));
    const thick = Math.max(3, h * 0.014);
    const ink = p.prop(`<svg viewBox="0 0 ${wide.toFixed(0)} ${tall.toFixed(0)}" aria-hidden="true" style="overflow:visible"><path d="${pathOf(points)}" fill="none" stroke="${INK}" stroke-width="${thick.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1.010" stroke-dashoffset="1.010"/></svg>`, mid, wide, tall, y0 + tall);
    ink.querySelector('path')!.animate([{ strokeDashoffset: 1.010, offset: 0 }, { strokeDashoffset: 1.010 - split, offset: (named - starts) / (ends - starts) }, { strokeDashoffset: 0, offset: 1 }], { delay: starts, duration: ends - starts, fill: 'both' });
    // The dot at the end is a paw. It is official now.
    const stamp = p.prop(svg('0 0 60 60', '<g fill="#c83048"><path d="M30 28 C40 28 48 38 46 47 C44 55 36 51 30 51 C24 51 16 55 14 47 C12 38 20 28 30 28 Z"/><ellipse cx="11" cy="28" rx="5.500" ry="7.500" transform="rotate(-24 11 28)"/><ellipse cx="23" cy="16" rx="5.500" ry="8" transform="rotate(-8 23 16)"/><ellipse cx="37" cy="16" rx="5.500" ry="8" transform="rotate(8 37 16)"/><ellipse cx="49" cy="28" rx="5.500" ry="7.500" transform="rotate(24 49 28)"/></g>'), x0 + wide * 0.840, h * 0.170, h * 0.170, y0 + under + h * 0.080);
    const stamped = ends + 750;
    track(stamp, [[stamped, { o: 0 }], [stamped + 1, { o: 1, r: 12, s: 1.060 }], [stamped + 120, { s: 1 }]]);
    // The one who signs: a paw, an arm as long as the desk is wide, and a pen that suits it.
    const coat = catCoat(MOWZER);
    const penTall = h * (phone ? 0.420 : 0.480);
    const unit = penTall / 160;
    const long = Math.round((h * 1.700) / unit);
    const [handX, handY] = [52, 84];
    const hand = p.prop(`<svg viewBox="0 0 160 ${long}" aria-hidden="true" style="overflow:visible"><g transform="translate(8 -8) rotate(28 15 159) translate(0 0)">${PEN}</g><path d="M${handX + 14} ${handY + 4} C${handX + 60} ${handY + 50} ${handX + 74} ${handY + 150} ${handX + 90} ${long}" fill="none" stroke="${coat.line}" stroke-width="43" stroke-linecap="round"/><path d="M${handX + 14} ${handY + 4} C${handX + 60} ${handY + 50} ${handX + 74} ${handY + 150} ${handX + 90} ${long}" fill="none" stroke="${coat.fur}" stroke-width="38" stroke-linecap="round"/><path d="M${handX + 34} ${handY + 46} l24 -10 M${handX + 48} ${handY + 78} l26 -8 M${handX + 58} ${handY + 114} l26 -6" stroke="${coat.mark ?? coat.line}" stroke-width="6" stroke-linecap="round"/><g fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.600"><ellipse cx="${handX - 4}" cy="${handY - 10}" rx="13" ry="9" transform="rotate(20 ${handX - 4} ${handY - 10})"/><ellipse cx="${handX - 9}" cy="${handY + 4}" rx="13" ry="9" transform="rotate(12 ${handX - 9} ${handY + 4})"/><ellipse cx="${handX - 8}" cy="${handY + 18}" rx="13" ry="9"/></g><path d="M${handX} ${handY - 14} C${handX + 30} ${handY - 26} ${handX + 40} ${handY + 10} ${handX + 26} ${handY + 28} C${handX + 14} ${handY + 34} ${handX + 2} ${handY + 28} ${handX - 2} ${handY + 22} Z" fill="${coat.fur}"/></svg>`, 0, 160 * unit, long * unit, long * unit);
    hand.style.zIndex = '5';
    // The point of the pen in the drawing is at 23, 151.
    const tip = { x: (80 - 23) * unit, y: -151 * unit };
    const go = (one: number): Key[1] => ({ x: x0 + points[one]!.x + tip.x, y: y0 + points[one]!.y + tip.y });
    const first = go(0);
    const away = { x: w + h * 0.500, y: h * 0.500 };
    track(hand, [[300, away, OUT], [starts - 80, { x: first.x!, y: first.y! - h * 0.030 }, IN], ...points.map((_, one): Key => [when(drawn[one]!), go(one)]).filter((_, one, all) => one % 2 === 0 || one === all.length - 1), [ends + 60, {}, OUT], [ends + 450, away]]);
    const stampArm = p.prop(`<svg viewBox="0 0 60 300" aria-hidden="true"><path d="M8 300 V34 C8 4 52 4 52 34 V300 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3"/><path d="M22 14 V28 M30 11 V27 M38 14 V28" stroke="${coat.line}" stroke-width="2.400" stroke-linecap="round"/></svg>`, x0 + wide * 0.840, h * 0.210, h * 1.050, y0 + under + h * 0.940);
    stampArm.style.zIndex = '5';
    track(stampArm, [[ends + 350, { y: h }, OUT], [stamped - 160, { y: -h * 0.030 }, IN], [stamped, { y: 0 }], [stamped + 130, {}, OUT], [stamped + 520, { y: h }]]);
    p.say('scuttle', 1200, 1900, 2600, 3300, 4000);
    p.say('swish', named + 200, named + 1100, named + 2000, named + 2900);
    p.say('squeak', ends);
    p.say('stamp', stamped);
    p.voice('purr', 6000);
    p.voice('trill2', stamped + 250);
  }],
  show: { shapes: ['paw', 'dot', 'paper'], colors: [INK, '#e8c860', '#c83048', '#fffcf0'] },
};
export default day;
