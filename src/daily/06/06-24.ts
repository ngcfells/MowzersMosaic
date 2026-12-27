/** Cat World Domination Day: a paw moves pieces over a map, and region after region gets a paw-print flag; a meeting of cats in armchairs before a globe votes, all in favor, for lunch. */
import { IN, OUT, SOFT, cover, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catGrip, catSitSvg, sitShoulder } from '../../ui/pets';

const PAW = '<path d="M0 6 C-5 6 -7 2 -4 -1 C-2 -4 2 -4 4 -1 C7 2 5 6 0 6 Z"/><circle cx="-6.500" cy="-4" r="2.200"/><circle cx="-2.400" cy="-7.500" r="2.300"/><circle cx="2.400" cy="-7.500" r="2.300"/><circle cx="6.500" cy="-4" r="2.200"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    // Countries of no atlas, each with its middle.
    const lands = ([[0.250, 0.240, '#d8c884'], [0.740, 0.180, '#b0cc84'], [0.560, 0.420, '#e0b088'], [0.200, 0.600, '#a4c4a0'], [0.760, 0.660, '#d4a8a8'], [0.420, 0.860, '#c4b4d4']] as const);
    const [draws, first, each, rolls] = [150, 900, 560, 4500];
    const paint = '#ff9c44';
    for (const tile of b.tiles) {
      const [px, py] = [(tile.x - left) / width, (tile.y - top) / height];
      const near = lands.map(([x, y], index) => ({ index, far: Math.hypot((px - x) * 1, (py - y) * 1.250) })).sort((one, two) => one.far - two.far)[0]!;
      const land = near.far < 0.215 + Math.sin(px * 19 + py * 13) * 0.045;
      const base = land ? lands[near.index]![2] : '#8cc4d8';
      const map = cover(tile, `inset:-1.500px;background:${land ? '' : 'linear-gradient(170deg, transparent 46%, #ffffff40 47% 52%, transparent 53%), '}${base}`);
      const at = draws + (px + py) * 260;
      track(map, [[at, { o: 0 }], [at + 260, { o: 1 }]]);
      if (land) {
        const ours = document.createElement('div');
        ours.style.cssText = `position:absolute;inset:0;background:${paint}`;
        map.append(ours);
        const turn = first + near.index * each + 420 + near.far * 900;
        ours.animate([{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1)' }], { delay: turn, duration: 200, fill: 'both', easing: OUT });
        track(tile.el, [[turn, { s: 1 }, OUT], [turn + 120, { s: 1.120 }, SOFT], [turn + 260, { s: 1 }], [rolls + (tile.row / b.rows) * 750, { o: 1 }], [rolls + (tile.row / b.rows) * 750 + 1, { o: 0 }]]);
      } else track(tile.el, [[rolls + (tile.row / b.rows) * 750, { o: 1 }], [rolls + (tile.row / b.rows) * 750 + 1, { o: 0 }]]);
    }
    const flagSize = Math.min(width * 0.170, 70);
    const spots = lands.map(([x, y]) => ({ x: left + x * width, y: top + y * height }));
    for (const [index, { x, y }] of spots.entries()) {
      const flag = b.prop(svg('0 0 50 50', `<path d="M10 48 V4" stroke="#4c2c10" stroke-width="4" stroke-linecap="round"/><path d="M12 5 C22 0 32 10 46 4 V28 C32 34 22 24 12 29 Z" fill="#fff8e8" stroke="#4c2c10" stroke-width="2.600" stroke-linejoin="round"/><g transform="translate(29 18)" fill="#4c2c10">${PAW}</g>`), x + flagSize * 0.300, y - flagSize * 0.400, flagSize, flagSize);
      flag.style.zIndex = '5';
      flag.style.transformOrigin = '20% 96%';
      const at = first + index * each + 460;
      const gone = rolls + ((y - flagSize * 0.500 - top) / height) * 750;
      track(flag, [[at, { sy: 0, r: 0 }, OUT], [at + 180, { sy: 1.200, r: -8 }, SOFT], [at + 320, { sy: 1, r: 5 }, SOFT], [at + 460, { r: 0 }], [Math.max(gone, at + 470), { o: 1 }], [Math.max(gone, at + 470) + 80, { o: 0 }]]);
      b.say('stamp', at);
    }
    // The piece is a small gray cat, cut from wood, and it is pushed as at any such table.
    const piece = b.prop(svg('0 0 40 50', '<path d="M6 48 C8 40 10 38 10 30 C2 22 4 10 6 2 L14 8 H26 L34 2 C36 10 38 22 30 30 C30 38 32 40 34 48 Z" fill="#6c6470" stroke="#241c28" stroke-width="2.800" stroke-linejoin="round"/><path d="M12 14 C14 10 18 10 20 10" fill="none" stroke="#b8b0bc" stroke-width="3" stroke-linecap="round"/>'), 0, 0, flagSize * 0.700, flagSize * 0.875);
    piece.style.zIndex = '6';
    const { fur, line } = catCoat(1);
    const arm = Math.min(width * 0.240, 92);
    const long = b.view.height * 1.500;
    const paw = b.prop(reach(fur, line, Math.round((long / arm) * 40)), 0, long / 2, arm, long);
    paw.style.zIndex = '7';
    // From the side, as one leans over a table.
    Object.assign((paw.firstElementChild as SVGElement).style, { transformOrigin: '50% 0%', transform: 'rotate(-34deg)' });
    const visit = (dx: number, dy: number, away: { x: number; y: number }): Key[] => [[300, away, OUT], ...spots.map(({ x, y }, index): Key[] => [[first + index * each, { ...(index ? { x: spots[index - 1]!.x + dx, y: spots[index - 1]!.y + dy } : { x: spots[0]!.x + dx, y: spots[0]!.y + dy }), s: 1 }, SOFT], [first + index * each + 380, { x: x + dx, y: y + dy }, SOFT]]).flat(), [first + 6 * each + 100, { x: spots[5]!.x + dx, y: spots[5]!.y + dy }, IN], [rolls + 250, { x: spots[5]!.x, y: b.view.height + flagSize }]];
    track(piece, visit(-flagSize * 0.500, 0, { x: spots[0]!.x, y: b.view.height + flagSize }));
    track(paw, visit(-flagSize * 0.200, flagSize * 0.100, { x: spots[0]!.x, y: b.view.height + flagSize }));
    // It is all ours. Roll it up.
    const roll = b.prop(`<div style="position:absolute;inset:0;border-radius:99px;background:linear-gradient(#fff4d8, #e8cc94 45%, #a87c40);border:2px solid #6c4818;box-sizing:border-box"></div>`, b.mid.x, top, width * 1.060, Math.max(22, height * 0.055));
    roll.style.zIndex = '8';
    track(roll, [[rolls - 350, { y: -b.view.height * 0.300, sy: 0.500 }, OUT], [rolls, { y: 0 }], [rolls + 760, { y: height, sy: 1.300 }, IN], [5560, { y: b.view.height + 40 }]]);
    b.voice('trill1', 1000, 0.900);
    b.say('swish', rolls + 50);
  }],
  win: [10000, (p) => {
    p.sky('radial-gradient(circle at 50% 40%, #6c3c34, #2c141c 75%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const span = Math.min(w, h * 1.750);
    p.prop('', mid, w, h * 0.260).style.background = 'linear-gradient(#5c2c24, #3c1c18)';
    p.prop('<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="20" rx="98" ry="18" fill="#8c2c34" stroke="#d8a454" stroke-width="2.600"/><ellipse cx="100" cy="20" rx="84" ry="13" fill="none" stroke="#d8a454" stroke-width="1.400"/></svg>', mid, span * 1.020, h * 0.250, p.floor - h * 0.010);
    // The plan. It has been covered with a cloth until all are seated.
    const chart = h * 0.340;
    const chartFoot = p.floor - h * 0.550;
    const chartProp = p.prop(svg('0 0 100 70', `<path d="M3 3 H97 V67 H3 Z" fill="#fff8e4" stroke="#d8a454" stroke-width="5"/><g class="map" fill="#a8b88c"><path d="M12 20 C20 12 34 14 36 24 C34 34 24 36 20 48 C14 40 8 30 12 20 Z M48 16 C62 10 84 14 88 26 C84 38 72 34 66 42 C58 38 46 30 48 16 Z M72 48 C80 44 88 48 86 56 C78 60 70 56 72 48 Z"/></g><g class="arrows" fill="none" stroke="#d8303c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M24 54 C36 60 48 54 56 40 M50 40 L57 38 L59 45"/><path d="M34 14 C40 8 48 8 54 12 M48 15 L55 13 L53 6"/></g><g class="lunch"><path d="M6 6 H94 V64 H6 Z" fill="#fff8e4"/><path d="M22 34 C34 18 58 18 68 34 C58 50 34 50 22 34 Z M66 34 L82 22 V46 Z" fill="#5c9cd0" stroke="#1c3c64" stroke-width="3" stroke-linejoin="round"/><circle cx="34" cy="31" r="2.600" fill="#1c3c64"/><path d="M46 26 q6 8 0 16 M55 26 q6 8 0 16" fill="none" stroke="#1c3c64" stroke-width="2.200"/></g>`), mid, chart * 1.430, chart, chartFoot);
    const [asks, votes, counts, opens] = [2500, 3900, 5600, 6500];
    chartProp.querySelector('.lunch')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: asks, duration: 300, fill: 'both' });
    // The globe stands on its table. It has a seam. Nobody has remarked on it yet.
    const globe = h * 0.260;
    const tableTop = p.floor - h * 0.200;
    p.prop(svg('0 0 120 60', '<path d="M52 14 H68 L72 52 H48 Z" fill="#6c4020" stroke="#2c1408" stroke-width="2.600"/><path d="M34 52 H86 V58 H34 Z" fill="#6c4020" stroke="#2c1408" stroke-width="2.600"/><ellipse cx="60" cy="12" rx="58" ry="9" fill="#9c6434" stroke="#2c1408" stroke-width="2.600"/>'), mid, globe * 1.300, globe * 0.650, p.floor - h * 0.040);
    const ball = (upper: boolean) => svg('0 0 100 50', `<clipPath id="lunch-${upper ? 'up' : 'low'}"><path d="${upper ? 'M4 50 A46 46 0 0 1 96 50 Z' : 'M4 0 A46 46 0 0 0 96 0 Z'}"/></clipPath><g clip-path="url(#lunch-${upper ? 'up' : 'low'})"><path d="M0 0 H100 V50 H0 Z" fill="#5cacd8"/><g class="turn"><g fill="#7cbc5c" stroke="#3c7c34" stroke-width="1.800" transform="translate(0 ${upper ? 0 : -50})">${[0, 100].map((x) => `<path transform="translate(${x} 0)" d="M12 22 C26 14 42 22 38 34 C42 46 28 52 30 66 C22 78 14 62 16 52 C4 44 2 30 12 22 Z M58 18 C72 10 92 16 90 32 C88 46 74 42 72 56 C62 58 54 34 58 18 Z M62 72 C72 66 84 70 82 80 C74 86 62 82 62 72 Z"/>`).join('')}</g></g></g><path d="${upper ? 'M4 50 A46 46 0 0 1 96 50' : 'M4 0 A46 46 0 0 0 96 0'}" fill="none" stroke="#1c3c64" stroke-width="3"/><path d="M4 ${upper ? 49 : 1} H96" stroke="#1c3c64" stroke-width="2.600"/>`);
    const inside = p.prop(svg('0 0 100 60', '<path d="M10 40 C24 14 62 12 76 34 C62 56 26 58 10 40 Z M72 34 L92 18 V50 Z" fill="#f0a08c" stroke="#7c2c24" stroke-width="3" stroke-linejoin="round"/><circle cx="26" cy="34" r="3" fill="#7c2c24"/><path d="M42 28 q7 9 0 18 M54 26 q7 10 0 20" fill="none" stroke="#7c2c24" stroke-width="2.400"/><path d="M30 12 C26 6 34 2 30 -6 M50 10 C46 4 54 0 50 -8 M68 14 C64 8 72 4 68 -4" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" opacity="0.850"/>').replace('<svg ', '<svg overflow="visible" '), mid, globe * 0.800, globe * 0.480, tableTop - globe * 0.420);
    track(inside, [[opens, { s: 0.300, o: 0 }], [opens + 100, { o: 1 }, OUT], [opens + 500, { s: 1.150 }, SOFT], [opens + 700, { s: 1 }]]);
    const low = p.prop(ball(false), mid, globe, globe / 2, tableTop);
    const up = p.prop(ball(true), mid, globe, globe / 2, tableTop - globe / 2 + 1);
    up.style.transformOrigin = '96% 100%';
    for (const half of [low, up]) half.querySelector('.turn')!.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-100px)' }], { duration: opens / 2, iterations: 2, fill: 'forwards' });
    track(up, [[opens, { r: 0 }, OUT], [opens + 400, { r: 100 }, SOFT], [opens + 560, { r: 90 }, SOFT], [opens + 700, { r: 95 }]]);
    // Armchairs in a half round, and in every one a chairman.
    const count = 4;
    const tall = h * (phone ? 0.270 : 0.360);
    const coats = [1, 3, 0, 5, 2, 6];
    for (const one of range(count, (each) => each)) {
      const from = one - (count - 1) / 2;
      const x = mid + Math.sign(from) * span * (phone ? 0.400 : Math.abs(from) > 1 ? 0.400 : 0.215);
      const outer = Math.abs(from) > count / 4;
      const foot = p.floor - h * (phone ? (outer ? 0.300 : 0.030) : outer ? 0.160 : 0.030);
      const across = phone ? (outer ? x : mid + Math.sign(from) * span * 0.290) : x;
      const wide = tall * 0.980;
      const paint = coats[one]!;
      const coat = catCoat(paint);
      const chair = p.prop(svg('0 0 100 100', '<path d="M16 60 C6 10 26 2 50 2 C74 2 94 10 84 60 Z" fill="#a83c44" stroke="#3c0c14" stroke-width="3" stroke-linejoin="round"/><g fill="#d8a454"><circle cx="34" cy="22" r="2.400"/><circle cx="50" cy="18" r="2.400"/><circle cx="66" cy="22" r="2.400"/><circle cx="42" cy="34" r="2.400"/><circle cx="58" cy="34" r="2.400"/></g><path d="M12 72 H88 V92 H12 Z" fill="#8c2c34" stroke="#3c0c14" stroke-width="3"/><path d="M16 92 V99 M84 92 V99" stroke="#3c0c14" stroke-width="6" stroke-linecap="round"/>'), across, wide * 1.150, tall * 1.180, foot + tall * 0.040);
      const side = (one % 2 ? 1 : -1) as 1 | -1;
      const high: readonly [number, number] = [25 + side * 17, 8];
      const raised = catSitSvg(paint, 'happy', 'up', { front: side > 0 ? 'left' : 'right', tail: false }).replace(/<\/svg>$/, `${catArm(coat, sitShoulder(side), high)}${catGrip(coat, sitShoulder(side), high)}</svg>`).replace('<svg ', '<svg overflow="visible" ');
      const sits = p.prop(catSitSvg(paint, 'calm', 'up', { tail: false }), across, tall * 0.780, tall, foot - tall * 0.080);
      const waves = p.prop(raised, across, tall * 0.780, tall, foot - tall * 0.080);
      const arms = p.prop(svg('0 0 100 50', '<path d="M4 16 C4 4 22 4 22 16 V46 H4 Z M78 16 C78 4 96 4 96 16 V46 H78 Z" fill="#a83c44" stroke="#3c0c14" stroke-width="3" stroke-linejoin="round"/>'), across, wide * 1.150, tall * 0.560, foot - tall * 0.020);
      for (const thing of [chair, sits, waves, arms]) thing.style.zIndex = outer ? '3' : '5';
      // One after another, as each sees how the others do; the last looks round first.
      const at = votes + one * 170 + (one === count - 1 ? 300 : 0);
      const down = 9999;
      track(sits, [[600 + one * 90, { r: 0 }, SOFT], [1100 + one * 90, { r: one % 2 ? 4 : -4 }, SOFT], [asks, { r: 0 }], [at - 1, { o: 1 }], [at, { o: 0 }]]);
      track(waves, [[at - 1, { o: 0 }], [at, { o: 1, y: h * 0.020 }, OUT], [at + 180, { y: -h * 0.025 }, SOFT], [at + 330, { y: 0 }, SOFT], ...range(7, (step): Key => [Math.max(opens, at + 340) + step * 400 + one * 30, { y: step % 2 ? 0 : -h * 0.022, r: step % 2 ? 0 : side * 3 }, SOFT]), [down, {}]]);
      p.voice((['meow1', 'meow2', 'meow3', 'meow4', 'meow5', 'trill1'] as const)[one]!, at, 1, 0.500);
    }
    p.say('rumble', 300);
    p.say('stamp', counts);
    p.say('pop', opens);
    p.say('trumpet', opens + 200);
    p.voice('purr', opens + 1200);
  }],
  show: { shapes: ['fish', 'paw', 'star'], colors: ['#ff9c44', '#5cacd8', '#7cbc5c', '#d8a454'] },
};
export default day;
