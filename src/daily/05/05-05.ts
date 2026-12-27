/** Cinco de Mayo: a weaver's loom throws its shuttle, and the tiles are woven into a bright cloth and folded; a town square paints itself on a long wall, and the painted musicians begin to play. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catSitSvg, sitShoulder } from '../../ui/pets';

const DYES = ['#d8344c', '#f0902c', '#ffd23c', '#3ca86c', '#2c8cb8', '#8a4cb0', '#e85c94'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    // The threads are up, all the way down; the shuttle brings the color.
    const warp = b.prop(`<svg viewBox="0 0 ${b.cols * 20} 100" preserveAspectRatio="none" aria-hidden="true">${range(b.cols * 2, (one) => `<path d="M${one * 10 + 5} 0 V100" stroke="#fff6e0" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`, b.mid.x, b.mid.y, width, height * 1.060);
    warp.style.zIndex = '4';
    track(warp, [[250, { sy: 0, o: 0 }], [260, { o: 0.9 }, OUT], [700, { sy: 1 }], [3500, {}], [3700, { o: 0 }]]);
    const [start, each] = [750, 2650 / b.rows];
    const long = Math.max(b.size * 1.8, 54);
    const shuttle = b.prop('<svg viewBox="0 0 80 24" aria-hidden="true"><path d="M1 12 C16 0 64 0 79 12 C64 24 16 24 1 12 Z" fill="#b87840" stroke="#4a280c" stroke-width="2.200"/><path d="M22 12 C28 5 52 5 58 12 C52 19 28 19 22 12 Z" fill="#ffd23c" stroke="#4a280c" stroke-width="1.500"/><path d="M30 8 V16 M36 7 V17 M42 7 V17 M48 8 V16" stroke="#d8344c" stroke-width="2"/></svg>', 0, 0, long, long * 0.3);
    shuttle.style.zIndex = '5';
    const edges = [left - long * 0.7, left + width + long * 0.7];
    track(shuttle, [[start - 200, { x: edges[0], y: top + b.size / 2, o: 0 }], [start - 100, { o: 1 }], ...range(b.rows, (row): Key[] => {
      const y = top + (row + 0.5) * b.size;
      return [[start + row * each, { x: edges[row % 2], y }], [start + row * each + each * 0.8, { x: edges[1 - (row % 2)], y }]];
    }).flat(), [start + b.rows * each, { o: 1 }], [start + b.rows * each + 80, { o: 0 }]]);
    // A comb comes down after each row, and it is a pattern: steps and diamonds.
    const band = (row: number, col: number): string => {
      const middle = Math.abs(col - (b.cols - 1) / 2);
      const step = (row + Math.floor(middle)) % 6;
      return step === 0 ? '#fff6e0' : DYES[(Math.floor(row / 2) + (step === 3 ? 3 : 0)) % DYES.length]!;
    };
    const half = 3850;
    const again = 4350;
    for (const tile of b.tiles) {
      const part = (tile.x - left) / width;
      const at = start + tile.row * each + each * 0.8 * (tile.row % 2 ? 1 - part : part);
      const dye = band(tile.row, tile.col);
      const cloth = cover(tile, `inset:-3.500%;background:repeating-linear-gradient(90deg, #00000014 0 2px, transparent 2px 5px), ${dye}`);
      track(cloth, [[at, { o: 0 }], [at + 60, { o: 1 }]]);
      // Folded: the top half over the lower, the left over the right; then put away.
      const up = tile.dy < 0;
      const leftHalf = tile.dx < 0;
      const y = up ? -2 * tile.dy : 0;
      const x = leftHalf ? -2 * tile.dx : 0;
      if (up) tile.el.style.zIndex = '4';
      const press = start + (tile.row + 1) * each;
      track(tile.el, [[press - 1, { y: 0 }], [press + 40, { y: b.size * 0.080 }], [press + 110, { y: 0 }], [Math.max(press + 111, half - 1), {}, IN], [half + 180, { y: y / 2, sy: up ? 0.060 : 1 }, OUT], [half + 360, { y, sy: 1 }], [again, {}, IN], [again + 170, { x: x / 2, sx: leftHalf ? 0.060 : 1 }, OUT], [again + 340, { x, sx: 1 }], [again + 500, {}, IN], [again + 1050, { x: x + b.view.width, r: 14 }]]);
    }
    b.say('swish', ...range(6, (one) => start + one * 440));
    b.say('tok', ...range(6, (one) => start + 200 + one * 440));
    b.say('stamp', half + 340, again + 330);
    b.say('whoosh', again + 560);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#9cd4f0, #dff0ec)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('', mid, w, h * 0.17).style.background = 'repeating-linear-gradient(90deg, #00000014 0 2px, transparent 2px 46px), linear-gradient(#d0b48c, #b09468)';
    const base = p.floor - h * 0.14;
    const wide = w * 1.020;
    const tall = h * 0.76;
    const plain = p.prop('', mid, wide, tall, base);
    plain.style.background = 'linear-gradient(#f3e8d4, #e4d4b8)';
    // The picture: a square with its church and arches, a hill, a sun. It comes up from left to right under a brush.
    const paint = p.prop('', mid, wide, tall, base);
    paint.style.cssText += ';overflow:hidden';
    const add = (html: string, css: string) => { const one = document.createElement('div'); one.style.cssText = `position:absolute;${css}`; one.innerHTML = html; paint.append(one); return one; };
    add('', 'inset:0;background:linear-gradient(#ffb84c, #ffdf8c 62%, #e07a4c 62%)');
    const unit = Math.min(w, tall * 2.200);
    const place = (x: number) => mid + (x - 0.5) * unit + (wide - w) / 2;
    const at = (x: number, bottom: number, width: number, height: number) => `left:${(place(x) - width / 2).toFixed(1)}px;bottom:${(tall * bottom).toFixed(1)}px;width:${width.toFixed(1)}px;height:${height.toFixed(1)}px`;
    const sun = add(svg('0 0 100 100', `${range(14, (one) => `<path d="M50 4 L55 20 H45 Z" fill="#d8344c" transform="rotate(${(one * 360) / 14} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="29" fill="#ffe45c" stroke="#d8344c" stroke-width="3"/>`), at(0.5, 0.560, tall * 0.4, tall * 0.4));
    add('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" style="width:100%;height:100%"><path d="M0 100 L70 30 L130 80 L210 14 L300 84 L350 44 L400 80 V100 Z" fill="#8a4cb0"/><path d="M0 100 L70 30 L84 42 L70 52 L52 48 Z M210 14 L232 32 L212 44 L190 34 Z" fill="#fff6e0"/></svg>', `left:0;right:0;bottom:${tall * 0.36}px;height:${tall * 0.36}px`);
    add(svg('0 0 120 100', '<path d="M6 100 V34 H30 V100 Z M90 100 V34 H114 V100 Z" fill="#e85c94" stroke="#5c1c3c" stroke-width="2"/><path d="M4 34 L18 10 L32 34 Z M88 34 L102 10 L116 34 Z" fill="#2c8cb8" stroke="#123c50" stroke-width="2" stroke-linejoin="round"/><path d="M18 10 V2 M14 5 H22 M102 10 V2 M98 5 H106" stroke="#5c1c3c" stroke-width="2"/><path d="M30 100 V48 C44 26 76 26 90 48 V100 Z" fill="#fff6e0" stroke="#5c1c3c" stroke-width="2"/><path d="M48 100 V76 C48 60 72 60 72 76 V100 Z" fill="#8a3c1c" stroke="#5c1c3c" stroke-width="2"/><path d="M12 48 H24 V62 H12 Z M96 48 H108 V62 H96 Z" fill="#5c1c3c"/><circle cx="60" cy="50" r="7" fill="#ffd23c" stroke="#5c1c3c" stroke-width="2"/>'), at(phone ? 0.5 : 0.18, 0.3, tall * 0.54, tall * 0.45));
    if (!phone) add(svg('0 0 200 80', `<path d="M2 80 V16 H198 V80 Z" fill="#3ca8a0" stroke="#124844" stroke-width="2"/><path d="M-2 16 H202 V6 H-2 Z" fill="#d8344c" stroke="#5c0c1c" stroke-width="2"/>${range(5, (one) => `<path d="M${12 + one * 38} 80 V44 C${12 + one * 38} 26 ${38 + one * 38} 26 ${38 + one * 38} 44 V80 Z" fill="#124844"/>`).join('')}`), at(0.82, 0.3, tall * 0.9, tall * 0.36));
    // Flags of cut paper from side to side, each a little different.
    const flags = phone ? 7 : 15;
    const bunting = add(`<svg viewBox="0 0 ${flags * 40} 60" preserveAspectRatio="none" aria-hidden="true" style="width:100%;height:100%"><path d="M0 4 Q${flags * 20} 14 ${flags * 40} 4" fill="none" stroke="#5c1c3c" stroke-width="2"/>${range(flags, (one) => { const drop = 5 + Math.sin(((one + 0.5) / flags) * Math.PI) * 5; return `<g transform="translate(${one * 40 + 4} ${drop.toFixed(1)})"><path d="M0 0 H32 V34 L28 40 L24 34 L20 40 L16 34 L12 40 L8 34 L4 40 L0 34 Z" fill="${DYES[one % 7]}"/><g fill="#ffdf8c">${one % 2 ? '<circle cx="16" cy="16" r="5"/><path d="M4 6 h5 v5 h-5 Z M23 6 h5 v5 h-5 Z M4 24 h5 v5 h-5 Z M23 24 h5 v5 h-5 Z"/>' : '<path d="M16 6 L22 16 L16 26 L10 16 Z M3 14 h5 v4 h-5 Z M24 14 h5 v4 h-5 Z"/>'}</g></g>`; }).join('')}</svg>`, `left:0;right:0;top:${tall * 0.040}px;height:${tall * 0.150}px`);
    bunting.style.transformOrigin = '50% 0';
    // The band. Until they are done they are only paint.
    const size = Math.min(tall * 0.56, unit * 0.3);
    const HAT = (tint: string) => `<path d="M-2 11 C6 16 44 16 52 11 C48 4 40 8 35 9 C34 -6 16 -6 15 9 C10 8 2 4 -2 11 Z" fill="#f3d8a0" stroke="#6a4010" stroke-width="1.600" stroke-linejoin="round"/><path d="M15 7 C22 10 28 10 35 7" fill="none" stroke="${tint}" stroke-width="3"/>`;
    const GUITAR = '<g transform="rotate(-22 24 46)"><path d="M28 43.500 H56 V48.500 H28 Z" fill="#6a3c1c" stroke="#2c1408" stroke-width="1.300"/><path d="M55 41.500 H62 V50.500 H55 Z" fill="#a8683c" stroke="#2c1408" stroke-width="1.300"/><path d="M2 46 C2 32 15 32 20 39 C25 35 34 37 34 46 C34 55 25 57 20 53 C15 60 2 60 2 46 Z" fill="#f0902c" stroke="#2c1408" stroke-width="1.600"/><circle cx="22" cy="46" r="3.600" fill="#2c1408"/><path d="M8 44.500 H60 M8 47.500 H60" stroke="#fff6dc" stroke-width="0.700"/></g>';
    const HORN = '<path d="M28 31 L50 26 C54 25 58 20 62 14 L66 38 C60 32 56 31 52 31 L29 35 Z" fill="#ffd23c" stroke="#6a4808" stroke-width="1.500" stroke-linejoin="round"/><path d="M36 33 C34 42 48 40 46 30" fill="none" stroke="#6a4808" stroke-width="4"/><path d="M36 33 C34 42 48 40 46 30" fill="none" stroke="#ffd23c" stroke-width="2"/>';
    const SHAKER = (x: number) => `<path d="M${x} 38 V28" stroke="#6a4010" stroke-width="2.600"/><ellipse cx="${x}" cy="22" rx="5.500" ry="7" fill="#3ca86c" stroke="#123c24" stroke-width="1.500"/><path d="M${x - 4.500} 20 H${x + 4.500} M${x - 5} 24 H${x + 5}" stroke="#ffd23c" stroke-width="1.600"/>`;
    const band = [
      { paint: 3, x: phone ? 0.2 : 0.38, tint: '#d8344c', thing: GUITAR, hands: [[1, [45, 37]], [-1, [22, 47]]] as const, tail: '' },
      { paint: 0, x: phone ? 0.5 : 0.54, tint: '#2c8cb8', thing: HORN, hands: [[1, [42, 35]], [-1, [33, 37]]] as const, tail: '' },
      { paint: 1, x: phone ? 0.81 : 0.7, tint: '#3ca86c', thing: '', hands: [[1, [45, 38]], [-1, [5, 38]]] as const, tail: `${SHAKER(46)}${SHAKER(4)}` },
    ];
    const plays = 5000;
    const beat = 300;
    for (const [index, one] of band.entries()) {
      const coat = catCoat(one.paint);
      const cat = add(catSitSvg(one.paint, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${HAT(one.tint)}${one.thing}${one.tail}${one.hands.map(([side, paw]) => `<g class="hand${side}">${catArm(coat, sitShoulder(side), paw)}</g>`).join('')}</svg>`), at(one.x, 0.060, size * 0.780, size));
      cat.style.transformOrigin = '50% 100%';
      track(cat, [[plays, { r: 0, y: 0 }], ...range(15, (step): Key => [plays + 150 + step * beat, { r: (step % 2 ? 1 : -1) * 4, y: step % 2 ? 0 : -h * 0.012, sy: step % 2 ? 0.970 : 1.030 }, SOFT])]);
      const hand = cat.querySelector<SVGGElement>('.hand-1')!;
      hand.style.transformOrigin = '16px 35px';
      hand.animate([{ transform: 'rotate(-7deg)' }, { transform: `rotate(${index === 1 ? 3 : 10}deg)` }, { transform: 'rotate(-7deg)' }], { delay: plays, duration: beat, iterations: 15, easing: 'ease-in-out' });
    }
    track(sun, [[plays, { r: 0 }], [9800, { r: 60 }]]);
    track(bunting, [[plays, { sy: 1 }], ...range(8, (one): Key => [plays + 300 + one * 550, { sy: one % 2 ? 1 : 1.100 }, SOFT])]);
    const [from, done] = [600, 4600];
    paint.animate([{ clipPath: 'polygon(0 0, 0% 0, -6% 25%, 0% 50%, -8% 75%, 0% 100%, 0 100%)' }, { clipPath: 'polygon(0 0, 108% 0, 102% 25%, 108% 50%, 100% 75%, 108% 100%, 0 100%)' }], { delay: from, duration: done - from, fill: 'both' });
    const brush = p.prop(svg('0 0 60 100', '<path d="M24 0 H36 L38 56 H22 Z" fill="#d8a45c" stroke="#5c3810" stroke-width="2.400"/><path d="M14 56 H46 V68 H14 Z" fill="#b8c0c8" stroke="#3a4048" stroke-width="2.200"/><path d="M14 68 H46 C48 82 40 92 30 100 C20 92 12 82 14 68 Z" fill="#e85c94" stroke="#5c1c3c" stroke-width="2.200" stroke-linejoin="round"/>'), 0, h * 0.13, h * 0.217, base - tall * 0.4);
    const strokes = 16;
    track(brush, [[from - 300, { x: -h * 0.2 }], ...range(strokes, (one): Key => [from + (one / (strokes - 1)) * (done - from), { x: (one / (strokes - 1)) * w * 1.040, y: one % 2 ? tall * 0.36 : -tall * 0.34, r: one % 2 ? 12 : -12 }, SOFT]), [done + 250, { x: w * 1.300 }]]);
    p.say('swish', ...range(8, (one) => from + one * 500));
    p.say('trumpet', plays + 200, plays + 2300);
    p.say('pluck', ...range(14, (one) => plays + 100 + one * beat));
    p.say('rattle', ...range(4, (one) => plays + 700 + one * 1000));
  }],
  show: { shapes: ['paper', 'flower', 'star'], colors: DYES },
};
export default day;
