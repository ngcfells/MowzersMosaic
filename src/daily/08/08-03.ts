/** Watermelon Day: a big green rind splits, and the tiles are spat out as seeds, plip, plip; cats spit seeds at a tin, and where one missed a vine runs off with the fence. */
import { IN, OUT, SOFT, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [grows, splits, spits] = [100, 1150, 2000];
    const [wide, tall] = [width * 1.120, height * 1.120];
    // What is inside is under the tiles: they are the seeds, only nobody has seen it from this side.
    const flesh = b.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 1 C82 1 99 22 99 50 C99 78 82 99 50 99 C18 99 1 78 1 50 C1 22 18 1 50 1 Z" fill="#2c7c34" stroke="#143c1c" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M50 4 C80 4 96 24 96 50 C96 76 80 96 50 96 C20 96 4 76 4 50 C4 24 20 4 50 4 Z" fill="#e4f4c4"/><path d="M50 8 C78 8 92 26 92 50 C92 74 78 92 50 92 C22 92 8 74 8 50 C8 26 22 8 50 8 Z" fill="#f4485c"/></svg>', b.mid.x, b.mid.y, wide, tall, true);
    flesh.style.zIndex = '1';
    track(flesh, [[splits - 200, { o: 0 }], [splits - 100, { o: 1 }], ...range(12, (one): Key => [spits + one * 220, { s: one % 2 ? 0.975 : 1.015 }, SOFT]), [4750, { s: 1, y: 0 }, IN], [5450, { y: b.view.height }]]);
    const half = (side: -1 | 1) => `<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><g transform="${side > 0 ? 'translate(100 0) scale(-1 1)' : ''}"><path d="M100 2 C36 2 2 44 2 100 C2 156 36 198 100 198 Z" fill="#4cac4c" stroke="#143c1c" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M78 4 C62 40 74 70 62 100 C52 130 72 160 78 196 M40 24 C24 60 38 80 26 104 C20 130 34 150 42 178" fill="none" stroke="#1c6c2c" stroke-width="12" vector-effect="non-scaling-stroke"/></g></svg>`;
    for (const side of [-1, 1] as const) {
      const rind = b.prop(half(side), b.mid.x + (side * wide) / 4, b.mid.y, wide / 2 + 1, tall);
      rind.style.zIndex = '6';
      rind.style.transformOrigin = side < 0 ? '100% 100%' : '0 100%';
      track(rind, [[grows, { s: 0 }, OUT], [grows + 600, { s: 1.060 }, SOFT], [grows + 760, { s: 1, r: 0 }], [splits - 120, { r: 0, x: 0 }, SOFT], [splits - 40, { x: side * 3 }], [splits, { x: 0 }, OUT], [splits + 130, { r: side * 4, x: side * 6 }, IN], [splits + 700, { r: side * 88, x: side * width * 0.300 }], [splits + 900, { y: b.view.height * 0.800 }]]);
    }
    const order = [...b.tiles].map((tile) => ({ tile, own: b.random() })).sort((one, two) => one.own - two.own);
    for (const [index, { tile, own }] of order.entries()) {
      // Inside an ellipse there is no room for corners.
      const [px, py] = [(tile.dx / (width / 2)) * 0.800, (tile.dy / (height / 2)) * 0.800];
      const [ex, ey] = [px * Math.sqrt(1 - (py * py) / 2), py * Math.sqrt(1 - (px * px) / 2)];
      const seed = document.createElement('div');
      seed.style.cssText = 'position:absolute;inset:4%;z-index:6';
      seed.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true" style="display:block;width:100%;height:100%"><path d="M20 3 C28 14 32 22 30 29 C28 38 12 38 10 29 C8 22 12 14 20 3 Z" fill="#2c1410" stroke="#0c0404" stroke-width="2"/><path d="M16 22 C15 26 16 30 18 32" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity="0.700"/></svg>';
      tile.el.append(seed);
      track(seed, [[splits - 160, { o: 0 }], [splits - 120, { o: 1 }]]);
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: splits - 160, duration: 60, fill: 'both' }));
      const at = spits + (index / order.length) * 2500;
      const way = tile.dx < 0 ? -1 : 1;
      const turn = (Math.atan2(tile.dy, tile.dx) * 180) / Math.PI + 90;
      const [x, y] = [ex * (width / 2) - tile.dx, ey * (height / 2) - tile.dy];
      track(tile.el, [[splits - 150, { x: 0, y: 0, s: 1, r: 0 }], [splits - 120, { x, y, s: 0.620, r: turn }], [at, { s: 0.620 }, SOFT], [at + 90, { s: 0.420 }, OUT], [at + 330, { x: x + way * b.view.width * 0.180, y: y - height * (0.280 + own * 0.200), s: 0.800, r: turn + way * 200 }, IN], [at + 760, { x: x + way * b.view.width * 0.400, y: y + b.view.height * 0.700, r: turn + way * 460 }]]);
      if (index % Math.ceil(order.length / 14) === 0) b.say(index % 2 ? 'pop' : 'bubble', at + 90);
    }
    b.say('crackle', splits - 60);
    b.say('splash', splits + 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8cd4f4, #e4f8e0)');
    p.prop(hills('#7cc45c', '#98d478'), mid, w, h * 0.420);
    for (const [cx, cy, size] of [[0.200, 0.760, 0.260], [0.780, 0.660, 0.200], [0.480, 0.560, 0.150]] as const) { const cloud = p.prop(svg('0 0 120 60', '<path d="M18 54 C2 54 2 34 18 32 C18 14 42 8 52 22 C62 4 94 8 94 30 C116 30 118 54 98 54 Z" fill="#fff"/>'), w * cx, h * size, h * size * 0.500, p.floor - h * cy); track(cloud, [[0, { x: 0 }], [10000, { x: h * 0.120 }]]); }
    const span = Math.min(w * 0.960, h * 1.500);
    const L = '#3c2418';
    // The fence. It was there first.
    const boards = phone ? 7 : 13;
    const long = span * (phone ? 1 : 0.900);
    const [shoots, pulls] = [5000, 7000];
    const fence = p.prop(`<svg viewBox="0 0 ${boards * 20} 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22 H${boards * 20} V29 H0 Z M0 42 H${boards * 20} V49 H0 Z" fill="#e8d4b4" stroke="${L}" stroke-width="2"/>${range(boards, (one) => `<path d="M${one * 20 + 4} 58 V10 L${one * 20 + 10} 3 L${one * 20 + 16} 10 V58 Z" fill="#fff4e0" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>`).join('')}</svg>`, mid, long, h * 0.230, p.floor - h * 0.130);
    fence.style.zIndex = '2';
    fence.style.transformOrigin = '100% 100%';
    track(fence, [[pulls - 700, { r: 0 }, SOFT], ...range(5, (one): Key => [pulls - 600 + one * 120, { r: one % 2 ? 0.800 : -0.800, y: -h * 0.004 * one }, SOFT]), [pulls, { r: 0, y: -h * 0.030 }, IN], [pulls + 1500, { x: w * 0.500 + long * 0.700, y: -h * 0.080, r: 5 }]]);
    p.prop('', mid, w, h * 0.110).style.cssText += ';background:linear-gradient(#7cc45c, #5ca444);z-index:1';
    // The tin stands on a stump.
    const tinX = mid + span * (phone ? 0.320 : 0.290);
    const tinTop = p.floor - h * 0.250;
    p.prop(svg('0 0 60 40', `<path d="M8 8 V32 L2 39 H58 L52 32 V8 Z" fill="#a87448" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><ellipse cx="30" cy="8" rx="22" ry="6" fill="#e4bc88" stroke="${L}" stroke-width="2.600"/><ellipse cx="30" cy="8" rx="11" ry="3" fill="none" stroke="${L}" stroke-width="1.600"/>`), tinX, h * 0.190, h * 0.127, p.floor - h * 0.030).style.zIndex = '4';
    const tin = p.prop(svg('0 0 40 44', `<path d="M4 6 V38 C4 44 36 44 36 38 V6 Z" fill="#c4d0dc" stroke="${L}" stroke-width="2.600"/><path d="M4 16 V31 C12 35 28 35 36 31 V16 C28 20 12 20 4 16 Z" fill="#e8504c" stroke="${L}" stroke-width="1.800"/><ellipse cx="20" cy="6" rx="16" ry="4.600" fill="#5c6874" stroke="${L}" stroke-width="2.600"/>`), tinX, h * 0.095, h * 0.105, p.floor - h * 0.135);
    tin.style.zIndex = '5';
    // Three of them with a slice each. It is a serious sport.
    const cats = [{ paint: 0, x: phone ? -0.360 : -0.360 }, { paint: 3, x: phone ? -0.150 : -0.200 }, { paint: 4, x: phone ? 0.060 : -0.040 }];
    const tall = h * (phone ? 0.270 : 0.330);
    const shots: { cat: number; at: number; hit: boolean }[] = [{ cat: 0, at: 1100, hit: true }, { cat: 1, at: 2000, hit: true }, { cat: 2, at: 2900, hit: false }, { cat: 0, at: 3800, hit: true }];
    const foot = p.floor - h * 0.020;
    const missX = mid + span * (phone ? 0.180 : 0.130);
    const rindOf = '<path d="M4 47 C8 66 42 66 46 47 Z" fill="#f4485c" stroke="#143c1c" stroke-width="1.800" stroke-linejoin="round"/><path d="M4 47 C8 66 42 66 46 47" fill="none" stroke="#2c7c34" stroke-width="4"/><path d="M15 51 l1 3 M25 52 v3.400 M35 51 l-1 3" stroke="#2c1410" stroke-width="2.200" stroke-linecap="round"/>';
    for (const [index, { paint, x }] of cats.entries()) {
      const cx = mid + span * x;
      const mine = shots.filter(({ cat }) => cat === index);
      const slice = p.prop(svg('0 0 50 70', rindOf).replace('<svg ', '<svg overflow="visible" '), cx + tall * 0.020, tall * 0.700, tall * 0.980, foot + tall * 0.080);
      slice.style.zIndex = '7';
      const body = (mood: 'calm' | 'happy' | 'scared', puffed = false) => catSitSvg(paint, mood).replace(/<\/svg>$/, `${puffed ? `<ellipse cx="25" cy="27" rx="2.600" ry="3" fill="#7c2434" stroke="${L}" stroke-width="1.200"/>` : ''}</svg>`);
      const calm = p.prop(body('calm'), cx, tall * 0.780, tall, foot);
      const spit = p.prop(body('calm', true), cx, tall * 0.780, tall, foot);
      const stare = p.prop(body('scared'), cx, tall * 0.780, tall, foot);
      const glad = p.prop(body('happy'), cx, tall * 0.780, tall, foot);
      for (const one of [calm, spit, stare, glad]) one.style.zIndex = '6';
      track(calm, [[0, { o: 1, r: 0 }], ...mine.flatMap(({ at }): Key[] => [[at - 450, { r: 0 }, SOFT], [at - 80, { r: -13, sx: 1.060 }], [at - 1, { o: 1 }], [at, { o: 0, r: 0, sx: 1 }], [at + 299, { o: 0 }], [at + 300, { o: 1 }]]), [shoots + 200, { o: 1 }], [shoots + 201, { o: 0 }]]);
      track(spit, [[0, { o: 0 }], ...mine.flatMap(({ at }): Key[] => [[at - 1, { o: 0, r: -13 }], [at, { o: 1 }, OUT], [at + 90, { r: 12 }, SOFT], [at + 299, { r: 0, o: 1 }], [at + 300, { o: 0 }]])]);
      track(stare, [[shoots + 200, { o: 0 }], [shoots + 201, { o: 1 }, OUT], [shoots + 320, { y: -h * 0.020 }, IN], [shoots + 440, { y: 0 }], [pulls + 300, { r: 0 }, SOFT], [pulls + 1100, { r: 8 }], [8500, { r: 8 }], [8501, { o: 0 }]]);
      track(glad, [[8500, { o: 0, r: 8 }], [8501, { o: 1 }, SOFT], [8800, { r: 0, y: 0 }, OUT], [9000 + index * 90, { y: -h * 0.040 }, IN], [9200 + index * 90, { y: 0 }]]);
      track(slice, mine.length ? mine.flatMap(({ at }): Key[] => [[at - 700, { y: 0 }, SOFT], [at - 520, { y: -tall * 0.240 }, SOFT], [at - 400, { y: -tall * 0.240 }, SOFT], [at - 250, { y: 0 }]]) : [[0, {}]]);
      for (const { at, hit } of mine) {
        const from = { x: cx + tall * 0.120, y: foot - tall * 0.600 };
        const to = hit ? { x: tinX, y: tinTop } : { x: missX, y: p.floor - h * 0.030 };
        const seed = p.prop(svg('0 0 14 18', '<path d="M7 1 C11 7 13 10 12 13 C11 18 3 18 2 13 C1 10 3 7 7 1 Z" fill="#2c1410" stroke="#0c0404" stroke-width="1"/>'), from.x, h * 0.028, h * 0.036, from.y);
        seed.style.zIndex = '5';
        track(seed, [[at - 1, { o: 0 }], [at, { o: 1, x: 0, y: 0 }, OUT], [at + 320, { x: (to.x - from.x) * 0.550, y: -h * 0.250, r: 300 }, IN], [at + 640, { x: to.x - from.x, y: to.y - from.y, r: 640 }], [at + 660, { o: 0 }]]);
        p.say('pew', at);
        p.say(hit ? 'coin' : 'tok', at + 640);
      }
    }
    track(tin, [[1000, { r: 0 }], ...shots.filter(({ hit }) => hit).flatMap(({ at }): Key[] => [[at + 640, { r: 0 }, OUT], [at + 710, { r: 9 }, SOFT], [at + 800, { r: -6 }, SOFT], [at + 900, { r: 0 }]])]);
    // It did not go to waste. It went to work.
    const vine = p.prop(`<svg viewBox="0 0 200 100" aria-hidden="true" overflow="visible"><path class="stem" pathLength="100" d="M6 98 C2 80 16 70 26 78 C38 88 50 62 40 50 C30 40 46 26 62 34 C84 44 96 20 118 26 C140 32 150 14 176 18 C190 20 196 12 200 6" fill="none" stroke="#2c7c34" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 100"/>${[[26, 78, 0], [40, 50, 1], [62, 34, 2], [90, 32, 3], [118, 26, 4], [150, 20, 5], [178, 18, 6]].map(([x, y, one]) => `<g class="leaf" data-one="${one}" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y} C${x! - 16} ${y! - 4} ${x! - 14} ${y! - 20} ${x! - 4} ${y! - 20} C${x! - 2} ${y! - 28} ${x! + 12} ${y! - 26} ${x! + 11} ${y! - 16} C${x! + 20} ${y! - 10} ${x! + 12} ${y! + 2} ${x} ${y} Z" fill="#5cbc4c" stroke="#1c5c24" stroke-width="2.400" stroke-linejoin="round"/></g>`).join('')}</svg>`, missX + h * 0.300, h * 0.640, h * 0.320, p.floor - h * 0.030);
    vine.style.zIndex = '3';
    vine.querySelector('.stem')!.animate([{ strokeDasharray: '0 100', opacity: 0 }, { strokeDasharray: '1 100', opacity: 1, offset: 0.010 }, { strokeDasharray: '100 100', opacity: 1 }], { delay: shoots, duration: 1500, easing: 'ease-out', fill: 'both' });
    vine.querySelectorAll('.leaf').forEach((leaf, index) => leaf.animate([{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'scale(1.300) rotate(10deg)', offset: 0.700 }, { transform: 'none' }], { delay: shoots + 200 + index * 190, duration: 420, fill: 'both' }));
    track(vine, [[pulls, { x: 0 }, IN], [pulls + 1500, { x: w * 0.500 + long * 0.700 }]]);
    // On the end of it, there is a reason to come back next year.
    const melon = p.prop(svg('0 0 100 76', '<path d="M50 14 C46 6 52 2 60 4" fill="none" stroke="#2c7c34" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="44" rx="46" ry="30" fill="#4cac4c" stroke="#143c1c" stroke-width="3"/><path d="M50 14 C42 30 58 54 50 74 M26 20 C16 36 32 52 24 68 M74 20 C84 36 68 52 76 68" fill="none" stroke="#1c6c2c" stroke-width="6" stroke-linecap="round"/>'), missX, h * 0.260, h * 0.198, p.floor - h * 0.010);
    melon.style.zIndex = '6';
    track(melon, [[pulls + 900, { s: 0 }, OUT], [pulls + 1500, { s: 1.120 }, SOFT], [pulls + 1700, { s: 1 }]]);
    p.say('squeak', shoots, shoots + 500, shoots + 1000);
    p.say('clank', pulls);
    p.say('rattle', pulls + 100, pulls + 700);
    p.say('pop', pulls + 1400);
    p.voice('meow5', shoots + 260);
    p.voice('trill1', 8900);
  }],
  show: { shapes: ['drop', 'leaf', 'dot'], colors: ['#f4485c', '#4cac4c', '#2c1410', '#e4f4c4'] },
};
export default day;
