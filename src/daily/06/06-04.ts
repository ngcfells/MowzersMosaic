/** Hug Your Cat Day: a cat winds round and round the board like a scarf and rubs the tiles off with its cheek; a long line passes one hug along, and at the end it comes to the smallest. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catFace, catSitSvg, sitShoulder } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const coat = catCoat(0);
    // From outside to the middle, and its own tail is still coming in.
    const thick = Math.min(width, height) * 0.125;
    const rounds = 2.600;
    const point = (part: number) => {
      const turn = part * rounds * Math.PI * 2 - Math.PI * 0.750;
      const far = 1 - part * 0.900;
      return { x: width / 2 + Math.cos(turn) * (width * 0.500 - thick * 0.300) * far, y: height / 2 + Math.sin(turn) * (height * 0.500 - thick * 0.300) * far };
    };
    const count = 110;
    const enter = { x: -b.view.width * 0.600, y: -height * 0.050 };
    const points = [enter, { x: -thick * 2, y: -height * 0.020 }, ...range(count + 1, (one) => point(one / count))];
    const lengths = [0];
    for (const [index, spot] of points.entries()) if (index) lengths.push(lengths[index - 1]! + Math.hypot(spot.x - points[index - 1]!.x, spot.y - points[index - 1]!.y));
    const total = lengths.at(-1)!;
    const body = Math.min(total * 0.420, (width + height) * 1.300);
    const path = `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;
    const line = (color: string, wide: number, extra = '') => `<path class="fur" d="${path}" stroke="${color}" stroke-width="${wide.toFixed(1)}" stroke-dasharray="${body.toFixed(0)} ${(total * 2).toFixed(0)}"${extra}/>`;
    const cat = b.prop(`<svg viewBox="0 0 ${width.toFixed(0)} ${height.toFixed(0)}" aria-hidden="true" style="overflow:visible"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${line(coat.line, thick + 5)}${line(coat.fur, thick)}</g></svg>`, left + width / 2, top + height / 2, width, height);
    cat.style.zIndex = '6';
    const [start, end] = [250, 4500];
    const out = 5000;
    for (const one of cat.querySelectorAll('.fur')) one.animate([{ strokeDashoffset: body }, { strokeDashoffset: body - total }], { delay: start, duration: end - start, fill: 'both' });
    const big = thick * 2.150;
    const head = b.prop(`<svg viewBox="0 0 50 50" aria-hidden="true">${catFace(25, 27, 17, coat, 'happy')}</svg>`, left, top, big, big);
    head.style.zIndex = '7';
    const when = (index: number) => start + (lengths[index]! / total) * (end - start);
    track(head, [...points.map(({ x, y }, index): Key => [when(index), { x, y, r: Math.sin(index * 0.550) * 16 }]), [end + 60, { s: 1 }, SOFT], [end + 260, { s: 1.200, r: 0 }, IN], [out + 450, { s: 0, o: 0 }]]);
    track(cat, [[end + 60, { s: 1 }, SOFT], [end + 260, { s: 1.040 }, IN], [out + 450, { s: 0.100, o: 0 }]]);
    for (const tile of b.tiles) {
      // The cheek that gets to it first has it.
      let near = 0;
      let best = Infinity;
      for (const [index, spot] of points.entries()) {
        const far = Math.hypot(spot.x - (tile.x - left), spot.y - (tile.y - top));
        if (far < best - thick * 0.300) [near, best] = [index, far];
        if (far < thick * 1.100) { near = index; break; }
      }
      const at = when(near) + b.random() * 60;
      const next = points[Math.min(points.length - 1, near + 2)]!;
      const from = points[Math.max(0, near - 2)]!;
      const turn = Math.atan2(next.y - from.y, next.x - from.x) + (b.random() - 0.500);
      const [x, y] = [Math.cos(turn) * b.size * 2.400, Math.sin(turn) * b.size * 1.400];
      track(tile.el, [[at, { x: 0, y: 0, r: 0, o: 1 }, OUT], [at + 240, { x, y, r: 50 - b.random() * 100 }, IN], [at + 900, { x: x * 1.500, y: y + b.view.height * 0.600, r: 160 - b.random() * 320, o: 1 }], [at + 960, { o: 0 }]]);
    }
    b.voice('purr', 500, 1, 0.700);
    b.voice('purr', 2700, 1.050, 0.700);
    b.say('swish', 900, 1700, 2500, 3300, 4100);
    b.voice('trill1', end + 100);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#ffd8d0, #fff0e0)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('', mid, w, h * 0.180).style.background = 'linear-gradient(#e8a48c, #d88c78)';
    for (const one of range(phone ? 5 : 11, (each) => each)) p.prop(svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ffc0b8"/>'), ((one + 0.500) / (phone ? 5 : 11)) * w, h * 0.070, h * 0.065, p.floor - h * (0.620 + (one % 2) * 0.130));
    // From the biggest to the smallest, shoulder to shoulder.
    const cast = phone ? [[1, 1], [0, 0.800], [3, 0.640], [5, 0.500], [6, 0.340]] as const : [[1, 1], [0, 0.900], [3, 0.800], [5, 0.710], [2, 0.620], [4, 0.530], [6, 0.440], [0, 0.280]] as const;
    const sum = cast.reduce((all, [, size]) => all + size, 0);
    const tall = Math.min(h * 0.540, (w * 0.980) / (sum * 0.680));
    const foot = p.floor - h * 0.050;
    let x = mid - (sum * tall * 0.680) / 2;
    const [first, last] = [1000, 7100];
    const each = (last - first) / (cast.length - 1);
    const heart = p.prop(svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff5c78" stroke="#8a1c38" stroke-width="2" stroke-linejoin="round"/>'), 0, h * 0.080, h * 0.075, p.floor);
    heart.style.zIndex = '6';
    const path: Key[] = [];
    const spots = cast.map(([paint, size]) => { const own = tall * size; const spot = x + own * 0.340; x += own * 0.680; return { paint, size, own, x: spot }; });
    for (const [index, { paint, own, x: spot }] of spots.entries()) {
      const smallest = index === cast.length - 1;
      const gives = first + index * each;
      const gets = gives - each * 0.620;
      const place = p.prop(catSitSvg(paint, 'calm'), spot, own * 0.780, own, foot);
      const glad = p.prop(catSitSvg(paint, 'happy'), spot, own * 0.780, own, foot);
      place.style.zIndex = glad.style.zIndex = '2';
      const kiss = smallest ? 1 : 0.500;
      // Hugged from the left it closes its eyes; then it turns and does the same for the next.
      const got = index ? gets : 300;
      track(place, [[got, { o: 1 }], [got + 1, { o: 0 }]]);
      if (smallest) {
        track(glad, [[got, { o: 0, s: 1 }], [got + 1, { o: 1 }, SOFT], [got + 300, { sx: 0.880, sy: 1.060 }, SOFT], [got + 1100, { sx: 0.900, sy: 1.040 }, SOFT], [got + 1500, { sx: 1, sy: 1 }, SOFT], ...range(5, (one): Key => [got + 1750 + one * 200, { y: one % 2 ? 0 : -own * 0.240 * kiss }, SOFT]), [9950, { y: 0 }]]);
      } else {
        const next = spots[index + 1]!;
        const own2 = p.prop(catSitSvg(paint, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${catArm(catCoat(paint), sitShoulder(-1), [38, 46])}</svg>`), spot, own * 0.780, own, foot);
        own2.style.zIndex = '2';
        // The near arm goes round the neighbor, so it lies over them.
        const around = p.prop(`<svg viewBox="0 0 50 64" aria-hidden="true">${catArm(catCoat(paint), sitShoulder(1), [57, 64 - ((next.own * 0.480) / own) * 64])}</svg>`, spot, own * 0.780, own, foot);
        around.style.zIndex = '4';
        const lets = gives + each * 0.780;
        track(glad, [[got, { o: 0, r: 0 }], [got + 1, { o: 1 }, SOFT], [got + 200, { r: index ? 3 : 0 }, SOFT], [gives - 60, { r: 0 }], [gives - 59, { o: 0 }], [lets, { o: 0 }], [lets + 1, { o: 1 }, SOFT], [8400 + index * 50, { r: 0 }, SOFT], [8800 + index * 50, { r: 5 }, SOFT], [9300 + index * 50, { r: -4 }]]);
        for (const part of [own2, around]) track(part, [[gives - 60, { o: 0, r: 0 }], [gives - 59, { o: 1 }, SOFT], [gives + each * 0.250, { r: 9 }, SOFT], [gives + each * 0.550, { r: 8 }, SOFT], [lets, { r: 0 }], [lets + 1, { o: 0 }]]);
        path.push([gives - 50, { x: spot, y: foot - own - h * 0.020 - p.floor, s: 1 }, SOFT], [gives + each * 0.350, { x: (spot + next.x) / 2, y: foot - own - h * 0.070 - p.floor, s: 1.250 }, SOFT]);
      }
    }
    const end = spots.at(-1)!;
    path.push([last - each * 0.200, { x: Math.min(end.x, w - h * 0.110), y: foot - end.own - h * 0.030 - p.floor, s: 1 }, OUT], [last + 700, { y: foot - end.own - h * 0.160 - p.floor, s: 2.600 }, SOFT], [last + 1200, { s: 2.300 }, SOFT], [last + 1700, { s: 2.600 }, SOFT], [last + 2200, { s: 2.300 }]);
    track(heart, [[300, { x: spots[0]!.x, y: foot - spots[0]!.own - h * 0.020 - p.floor, s: 0, o: 0 }], [310, { o: 1 }, OUT], [700, { s: 1 }], ...path]);
    p.voice('purr', 1000, 0.700, 0.600);
    p.voice('purr', 3800, 1, 0.600);
    p.voice('kitten1', last + 200);
    p.voice('purr', last + 700, 1.500, 0.800);
    p.say('pluck', ...range(cast.length - 1, (one) => first + one * each + 100));
    p.say('jingle', last + 300);
  }],
  show: { shapes: ['heart', 'paw'], colors: ['#ff5c78', '#ffc0b8', '#e8964a', '#d88c78'] },
};
export default day;
