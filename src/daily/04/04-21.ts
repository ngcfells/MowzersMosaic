/** Creativity and Innovation Day: the tiles are bent into a paper clip, a boat, a hat, a swan, and the swan flies; a cat builds a chain of ramps, spoons and pulleys to pour one glass of milk, and it works. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catSitSvg } from '../../ui/pets';

type Spot = readonly [x: number, y: number];
/** `count` places along a line of corners, at the same distance from one another. */
const along = (corners: readonly Spot[], count: number): Spot[] => {
  const parts = corners.slice(1).map((to, index) => { const from = corners[index]!; return { from, to, long: Math.hypot(to[0] - from[0], to[1] - from[1]) }; });
  const all = parts.reduce((sum, { long }) => sum + long, 0);
  return range(count, (one): Spot => {
    let rest = (one / Math.max(1, count - 1)) * all;
    for (const { from, to, long } of parts) { if (rest <= long + 1e-6) { const part = long ? rest / long : 0; return [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part]; } rest -= long; }
    return corners.at(-1)!;
  });
};
const arc = (cx: number, cy: number, r: number, from: number, to: number, tall = r): Spot[] => range(13, (one): Spot => { const a = ((from + ((to - from) * one) / 12) * Math.PI) / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * tall]; });
/** Each on a sheet of 100 x 100. */
const CLIP: Spot[] = [[38, 30], [38, 68], ...arc(50, 68, 12, 180, 0), [62, 26], ...arc(46, 26, 16, 0, -180), [30, 74], ...arc(50, 76, 20, 180, 0), [70, 34]];
const BOAT: Spot[] = [[50, 62], [50, 10], [82, 54], [50, 54], [50, 62], [6, 62], [24, 88], [76, 88], [94, 62], [50, 62], [50, 14], [22, 52], [46, 52]];
const HAT: Spot[] = [[2, 78], [98, 78], [90, 86], [10, 86], [2, 78], [26, 78], [30, 20], ...arc(50, 20, 20, 180, 360, 7), [74, 78], [28, 64], [72, 64]];
const SWAN: Spot[] = [[88, 22], [76, 16], ...arc(68, 22, 9, -40, -180), [60, 32], [66, 48], ...arc(56, 60, 16, -40, 90), [30, 78], [10, 62], [2, 50], [24, 56], [46, 58], [30, 44], [20, 18], [44, 30], [58, 56], [36, 40], [28, 26]];

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const side = Math.min(width * 0.96, height * 0.8);
    const shapes = [CLIP, BOAT, HAT, SWAN].map((corners) => along(corners, b.tiles.length));
    const times = [600, 1500, 2350, 3200];
    const small = Math.min(0.72, (side * 0.055) / b.size);
    for (const [index, tile] of b.tiles.entries()) {
      const keys: Key[] = [[450, { x: 0, y: 0 }]];
      for (const [one, at] of times.entries()) {
        const [x, y] = shapes[one]![index]!;
        const lag = (index / b.tiles.length) * 160;
        keys.push([at + lag, {}, SOFT], [at + lag + 430, { x: b.mid.x + ((x - 50) / 100) * side - tile.x, y: b.mid.y + ((y - 50) / 100) * side - tile.y, s: small, r: (one + 1) * 90 }]);
      }
      // It beats its wing, twice on the spot and then in the air.
      const [x, y] = shapes[3]![index]!;
      const wing = x < 58 && y < 57 && x > 14 ? (57 - y) / 40 : 0;
      const at = { x: b.mid.x + ((x - 50) / 100) * side - tile.x, y: b.mid.y + ((y - 50) / 100) * side - tile.y };
      for (const beat of range(6, (one) => one)) {
        const gone = Math.max(0, beat - 1) / 4;
        const far = { x: gone ** 1.500 * b.view.width * 0.95, y: -(gone ** 1.300) * height * 0.62 };
        keys.push([3950 + beat * 260, { x: at.x + far.x, y: at.y + far.y + (beat % 2 ? wing * side * 0.42 : 0) }, SOFT]);
      }
      track(tile.el, keys);
    }
    b.say('swish', ...times);
    b.say('tok', 1080, 1980, 2830);
    b.voice('trill1', 3850);
    b.say('whoosh', 4300, 4850);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#f3e3c0, #e8cfa0)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V100 H0 Z" fill="#dcc08c" opacity="0.350"/><path d="M0 20 H400 M0 40 H400 M0 60 H400 M0 80 H400" stroke="#c8a870" stroke-width="0.500"/></svg>', mid, w, h * 0.94);
    p.prop('', mid, w, h * 0.1).style.background = 'linear-gradient(#a8764c, #7a5232)';
    // All of it is one drawing, 200 x 170 (or 130 wide on a phone), and every part of it moves when the one before arrives.
    const [W, H] = phone ? [130, 190] : [230, 150];
    const scale = Math.min((w * 0.98) / W, (h * 0.86) / H);
    const X = (x: number) => (phone ? x * 0.565 : x);
    const U = H - 150;
    // Ramps to and fro; under them a seesaw of a spoon; over it a string on two wheels; and at its end the jug.
    const [r1, r2] = [{ x0: X(38), y0: 28, x1: X(112), y1: 42 }, { x0: X(118), y0: 58, x1: X(48), y1: 74 }];
    const spoonX = X(58);
    const spoonY = 128 + U;
    const jugX = X(180);
    const jugY = 82 + U * 0.6;
    const wheel = [{ x: X(92), y: 12 }, { x: jugX + 9, y: 12 }] as const;
    const WOOD = 'stroke="#5c3820" stroke-width="1.600" stroke-linejoin="round"';
    const drawing = p.prop(svg(`0 0 ${W} ${H}`, `
      <g fill="#c89064" ${WOOD}><path d="M${r1.x0} ${r1.y0} L${r1.x1} ${r1.y1} l0 4 L${r1.x0} ${r1.y0 + 4} Z"/><path d="M${r2.x0} ${r2.y0} L${r2.x1} ${r2.y1} l0 4 L${r2.x0} ${r2.y0 + 4} Z"/></g>
      <path d="M${X(75)} ${r1.y0 + 10} V${H} M${X(83)} ${r2.y0 + 12} V${H}" stroke="#a87048" stroke-width="3" opacity="0.550"/>
      <g class="wheel" style="transform-origin:${wheel[0].x}px ${wheel[0].y}px"><circle cx="${wheel[0].x}" cy="${wheel[0].y}" r="7" fill="#e0a83c" stroke="#6a4810" stroke-width="1.600"/><path d="M${wheel[0].x - 5} ${wheel[0].y} h10 M${wheel[0].x} ${wheel[0].y - 5} v10" stroke="#6a4810" stroke-width="1.400"/></g>
      <g class="wheel" style="transform-origin:${wheel[1].x}px ${wheel[1].y}px"><circle cx="${wheel[1].x}" cy="${wheel[1].y}" r="7" fill="#e0a83c" stroke="#6a4810" stroke-width="1.600"/><path d="M${wheel[1].x - 5} ${wheel[1].y} h10 M${wheel[1].x} ${wheel[1].y - 5} v10" stroke="#6a4810" stroke-width="1.400"/></g>
      <path d="M${wheel[0].x} ${wheel[0].y - 7} H${wheel[1].x}" stroke="#c0304c" stroke-width="1.300"/>
      <path d="M${spoonX + 2} ${spoonY + 2} l-7 ${H - spoonY - 2} h14 Z" fill="#8a9aac" stroke="#3a4454" stroke-width="1.500" stroke-linejoin="round"/>
      <g class="weight"><path d="M${wheel[0].x - 7} ${wheel[0].y} V${64 + U * 0.5}" stroke="#c0304c" stroke-width="1.300"/><path d="M${wheel[0].x - 13} ${64 + U * 0.5} h12 l3 11 h-18 Z" fill="#5c6470" stroke="#23282f" stroke-width="1.500" stroke-linejoin="round"/></g>
      <g class="cord" style="transform-origin:${jugX + 16}px ${wheel[1].y}px"><path d="M${jugX + 16} ${wheel[1].y} v100" stroke="#c0304c" stroke-width="1.300"/></g>
      <path d="M${jugX - 9} ${jugY + 23} h30 v4 h-30 Z M${jugX + 14} ${jugY + 27} V${H}" fill="#c89064" stroke="#5c3820" stroke-width="1.600"/>
      <path class="milk" d="M${jugX - 13} ${jugY + 1} C${jugX - 17} ${jugY + 8} ${jugX - 17} ${H - 30} ${jugX - 17} ${H - 9}" fill="none" stroke="#fffdf6" stroke-width="3.400" stroke-linecap="round" pathLength="100" stroke-dasharray="100 200" stroke-dashoffset="100"/>
      <g class="jug" style="transform-origin:${jugX - 6}px ${jugY + 21}px"><path d="M${jugX + 14} ${jugY + 5} c9 0 9 12 -1 12" fill="none" stroke="#3a5a8a" stroke-width="2.400"/><path d="M${jugX - 9} ${jugY} L${jugX + 14} ${jugY} C${jugX + 12} ${jugY + 8} ${jugX + 18} ${jugY + 14} ${jugX + 14} ${jugY + 23} H${jugX - 5} C${jugX - 9} ${jugY + 14} ${jugX - 3} ${jugY + 8} ${jugX - 5} ${jugY + 4} Z" fill="#fff" stroke="#3a5a8a" stroke-width="1.800" stroke-linejoin="round"/><path d="M${jugX - 5} ${jugY + 14} h20" stroke="#5c8ac8" stroke-width="2.400"/></g>
      <clipPath id="g0421"><path d="M${jugX - 27} ${H - 27} H${jugX - 8} L${jugX - 10} ${H - 1} H${jugX - 25} Z"/></clipPath><g clip-path="url(#g0421)"><path class="full" d="M${jugX - 30} ${H - 22} h26 V${H} h-26 Z" fill="#fffdf6"/></g><path d="M${jugX - 27} ${H - 27} L${jugX - 25} ${H - 1} H${jugX - 10} L${jugX - 8} ${H - 27}" fill="#cfe8f4" fill-opacity="0.350" stroke="#5c8aa8" stroke-width="1.500" stroke-linejoin="round"/>
      <g class="spoon" style="transform-origin:${spoonX + 2}px ${spoonY}px"><path d="M${spoonX - 16} ${spoonY} H${spoonX + 24}" stroke="#3a4454" stroke-width="4" stroke-linecap="round"/><path d="M${spoonX - 16} ${spoonY} H${spoonX + 24}" stroke="#c8d2de" stroke-width="2" stroke-linecap="round"/><ellipse cx="${spoonX - 19}" cy="${spoonY}" rx="8" ry="3.600" fill="#c8d2de" stroke="#3a4454" stroke-width="1.500"/></g>
      <g class="pea"><circle cx="${spoonX + 23}" cy="${spoonY - 5}" r="3.800" fill="#e8c83c" stroke="#7a5c10" stroke-width="1.300"/></g>
      <g class="ball"><circle cx="0" cy="0" r="5.600" fill="#e0485c" stroke="#7a1426" stroke-width="1.500"/><path d="M-3.600 -3 L3.600 3" stroke="#fff" stroke-width="1.600"/></g>
    `), mid, W * scale, H * scale, p.floor - h * 0.075);
    const part = (name: string) => [...drawing.querySelectorAll<SVGGElement>(`.${name}`)];
    const play = (name: string, delay: number, duration: number, frames: Keyframe[], easing = 'linear') => part(name).forEach((el) => el.animate(frames, { delay, duration, easing, fill: 'both' }));
    const to = (x: number, y: number, turn = 0) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn}deg)`;
    // The ball: a push, down the one, down the other, and into the spoon.
    const bump = 1500;
    const lands = 4150;
    play('ball', bump, lands - bump, [
      { transform: to(r1.x0 + 5, r1.y0 - 5.500), easing: 'ease-in' }, { transform: to(r1.x1, r1.y1 - 5.500, 540), offset: 0.34, easing: 'ease-in' },
      { transform: to(X(121), r2.y0 - 4.500, 560), offset: 0.44, easing: 'ease-in' }, { transform: to(r2.x1, r2.y1 - 5.500, 0), offset: 0.8, easing: 'ease-in' }, { transform: to(spoonX - 19, spoonY - 6, -120) },
    ]);
    // The spoon goes down on this side, and what lay on the other side goes up, and hits the weight.
    const hits = lands + 520;
    play('spoon', lands, 160, [{ transform: 'rotate(10deg)' }, { transform: 'rotate(-14deg)' }], 'ease-out');
    part('ball').forEach((el) => el.animate([{ transform: to(spoonX - 19, spoonY - 6, -120) }, { transform: to(spoonX - 18, spoonY - 1, -120) }], { delay: lands, duration: 160, fill: 'forwards' }));
    const upTo = 80 + U * 0.5 - (spoonY - 5);
    play('pea', lands + 60, hits - lands - 60, [{ transform: to(0, 0), easing: 'ease-out' }, { transform: to(wheel[0].x - 7 - spoonX - 23, upTo) }]);
    part('pea').forEach((el) => el.animate([{ transform: to(wheel[0].x - 7 - spoonX - 23, upTo), easing: 'ease-in' }, { transform: to(wheel[0].x + 14 - spoonX - 23, H - 4 - spoonY + 5) }], { delay: hits, duration: 520, fill: 'forwards' }));
    // It was only waiting for that. Down it goes, and the string runs.
    const falls = hits + 60;
    const tipped = falls + 900;
    const pull = 26;
    play('weight', falls, tipped - falls, [{ transform: 'translateY(0)' }, { transform: 'translateY(-3px)', offset: 0.12, easing: 'ease-in' }, { transform: `translateY(${pull}px)` }]);
    play('wheel', falls + 100, tipped - falls - 100, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-250deg)' }], 'ease-in');
    // From the wheel to the handle, wherever that is while the jug turns about its foot.
    play('cord', falls + 100, tipped - falls - 100, range(14, (one): Keyframe => {
      const turn = ((-52 * one) / 13) * (Math.PI / 180);
      const [hx, hy] = [jugX - 6 + 25 * Math.cos(turn) + 15 * Math.sin(turn), jugY + 21 + 25 * Math.sin(turn) - 15 * Math.cos(turn)];
      const [dx, dy] = [hx - jugX - 16, hy - wheel[1].y];
      return { transform: `rotate(${((-Math.atan2(dx, dy) * 180) / Math.PI).toFixed(2)}deg) scaleY(${(Math.hypot(dx, dy) / 100).toFixed(4)})` };
    }), 'ease-in');
    play('jug', falls + 100, tipped - falls - 100, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-52deg)' }], 'ease-in');
    const poured = tipped + 1150;
    play('milk', tipped - 120, 320, [{ strokeDashoffset: '100' }, { strokeDashoffset: '0' }]);
    part('milk').forEach((el) => el.animate([{ strokeDashoffset: '0' }, { strokeDashoffset: '-100' }], { delay: poured, duration: 300, fill: 'forwards' }));
    play('full', tipped + 150, poured - tipped, [{ transform: 'translateY(26px)' }, { transform: 'translateY(0)' }]);
    // The inventor, with goggles.
    const size = Math.min(H * scale * 0.3, w * 0.24);
    const GOGGLES = '<path d="M12 14 H38" stroke="#5c3820" stroke-width="3"/><circle cx="20" cy="12" r="4.600" fill="#bfe8f4" stroke="#5c3820" stroke-width="1.800"/><circle cx="30" cy="12" r="4.600" fill="#bfe8f4" stroke="#5c3820" stroke-width="1.800"/>';
    const leftX = mid - (W * scale) / 2;
    const shelfFoot = p.floor - h * 0.075 - (H - r1.y0 - 6) * scale;
    p.prop(svg('0 0 60 12', '<path d="M0 0 H60 V7 H0 Z" fill="#c89064" stroke="#5c3820" stroke-width="2"/>'), leftX + X(18) * scale, X(40) * scale, 12, shelfFoot + 11).style.overflow = 'visible';
    const cat = p.prop(catSitSvg(MOWZER, 'happy').replace(/<\/svg>$/, `${GOGGLES}</svg>`), leftX + X(phone ? 20 : 18) * scale, size * 0.78, size, shelfFoot);
    const glassX = leftX + (jugX - 18) * scale;
    const drinkX = glassX - size * (phone ? 0.52 : 0.6) - (leftX + X(phone ? 20 : 18) * scale);
    const down = p.floor - h * 0.07 - shelfFoot;
    track(cat, [[400, { y: 0 }, SOFT], [1200, { r: -8 }, IN], [bump, { r: 13 }, OUT], [bump + 250, { r: 0 }], [3000, {}, SOFT], [3300, { r: 5 }], [lands, { r: 0 }], [tipped + 250, {}, OUT], [tipped + 480, { x: drinkX * 0.4, y: -h * 0.05 }, IN], [tipped + 850, { x: drinkX, y: down }, OUT], [tipped + 930, { sy: 0.86 }, SOFT], [tipped + 1080, { sy: 1 }], [poured + 350, {}, SOFT], ...range(8, (one): Key => [poured + 600 + one * 190, { r: one % 2 ? 9 : 14, y: down }, SOFT]), [9600, { r: 0 }]]);
    // It is drunk, too.
    part('full').forEach((el) => el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(13px)' }], { delay: poured + 600, duration: 1500, fill: 'forwards' }));
    p.say('tok', bump, 2450, 3650);
    p.say('spin', bump + 200, 2750);
    p.say('clank', lands);
    p.say('hop', hits);
    p.say('servo', falls + 100);
    p.say('stamp', tipped);
    p.voice('trill1', tipped + 350);
    p.voice('purr', poured + 700);
  }],
  show: { shapes: ['paper', 'star', 'spark'], colors: ['#e0485c', '#e0a83c', '#5c8ac8', '#fffdf6'] },
};
export default day;
