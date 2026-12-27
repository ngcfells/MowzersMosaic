/** International Leopard Day: something in a tree drops its tail through the board and hoists the tiles up into the branches; spots of sun on the forest floor shift, line up, and get up and walk. */
import { IN, OUT, SOFT, range, svg, track, wildSide, type DayScene, type Key, type WildCoat } from '../season-kit-daily';

const COAT: WildCoat = { fur: '#ecb45c', line: '#4a2c10', mark: '#5c3414', pale: '#fff0d4' };
/** A rosette, round about 0, 0. */
const ROSETTE = '<path d="M-4.200 -1.500 C-4 -4 -1.500 -4.600 0 -4.200 M2 -3.800 C4 -3 4.600 -0.800 4 1 M3 2.800 C1.500 4.400 -1 4.400 -2.500 3.400 M-4 2 C-4.600 1.400 -4.600 0.600 -4.400 0.200" fill="none" stroke="#5c3414" stroke-width="2.200" stroke-linecap="round"/><circle r="2" fill="#c8823c"/>';
const SPOTS: readonly (readonly [number, number])[] = [[28, 32], [38, 29], [37, 40], [48, 34], [58, 30], [57, 42], [68, 36], [78, 31], [77, 42], [88, 36], [92, 27], [47, 44]];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    // Leaves above, a branch, and what hangs from it is not a vine.
    const drops = Math.max(3, Math.min(4, Math.floor(b.cols / 2)));
    const lane = width / drops;
    const [start, each] = [900, 1020];
    const thick = Math.min(lane * 0.9, 90);
    const order = [1, 3, 0, 2].filter((one) => one < drops);
    const boughs = b.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 C100 50 260 34 400 56 V38 C260 14 100 30 0 8 Z" fill="#6a4a2c" stroke="#2c1a0c" stroke-width="2"/>${range(26, (one) => { const x = one * 16; const y = 26 + ((one * 29) % 22); return `<path d="M${x} ${y - 22} C${x + 18} ${y - 14} ${x + 18} ${y + 10} ${x + 4} ${y + 22} C${x - 12} ${y + 8} ${x - 14} ${y - 12} ${x} ${y - 22} Z" fill="${['#4c8a48', '#3a7040', '#6aa858'][one % 3]}" stroke="#1c3c20" stroke-width="1.600"/>`; }).join('')}</svg>`, b.view.width / 2, top - height * 0.03, b.view.width * 1.040, Math.max(130, height * 0.28));
    boughs.style.zIndex = '6';
    track(boughs, [[250, { y: -b.view.height * 0.4 }, OUT], [750, { y: 0 }], ...order.flatMap((_, turn): Key[] => [[start + turn * each + 640, { y: 0 }], [start + turn * each + 760, { y: 9 }, OUT], [start + turn * each + 960, { y: 0 }]]), [4950, {}, IN], [5450, { y: -b.view.height * 0.4 }]]);
    const tail = b.prop(svg('0 0 60 700', `<path d="M30 0 V620 C30 676 -4 684 0 650 C2 632 16 634 16 646" fill="none" stroke="${COAT.line}" stroke-width="24" stroke-linecap="round"/><path d="M30 0 V620 C30 676 -4 684 0 650 C2 632 16 634 16 646" fill="none" stroke="${COAT.fur}" stroke-width="18" stroke-linecap="round"/>${range(19, (one) => `<ellipse cx="${30 + (one % 2 ? 4 : -4)}" cy="${20 + one * 30}" rx="4.500" ry="6" fill="${COAT.mark}"/>`).join('')}<path d="M14 660 q-6 4 -12 -4 M22 648 q6 4 14 2" stroke="${COAT.mark}" stroke-width="6" stroke-linecap="round" fill="none"/>`), 0, 0, thick, (thick * 700) / 60);
    const tall = (thick * 700) / 60;
    tail.style.transformOrigin = '50% 0';
    tail.style.zIndex = '5';
    const hook = (y: number) => y - tall * 0.430;
    const keys: Key[] = [];
    for (const [turn, lane0] of order.entries()) {
      const at = start + turn * each;
      const x = left + (lane0 + 0.5) * lane;
      const deep = b.box.bottom - b.size;
      keys.push([at - 90, { x, y: hook(-thick), r: 0 }, OUT], [at + 330, { x, y: hook(deep), r: 3 }, SOFT], [at + 430, { r: -3 }, SOFT], [at + 520, { r: 0 }, IN], [at + 900, { x, y: hook(-thick * 1.500) }]);
      b.say('swish', at);
      b.say('whoosh', at + 520);
      for (const tile of b.tiles) {
        if (Math.min(drops - 1, Math.floor((tile.x - left) / lane)) !== lane0) continue;
        // Caught from the foot up: the hook gets to the high ones last.
        const up = at + 520 + 380 * Math.sqrt(Math.max(0, (deep - tile.y) / (deep + thick * 1.500)));
        track(tile.el, [[at + 200, { r: 0 }], [at + 330, { r: b.random() * 8 - 4 }], [up, { x: 0, y: 0 }], [Math.max(up + 1, at + 900), { x: (x - tile.x) * 0.6, y: -tile.y - b.size * 3, r: b.random() * 80 - 40 }]]);
      }
      for (const one of range(3, (index) => index)) {
        const leaf = b.prop('<svg viewBox="0 0 30 20" aria-hidden="true"><path d="M1 10 C8 -2 22 -2 29 10 C22 22 8 22 1 10 Z M1 10 H29" fill="#6aa858" stroke="#1c3c20" stroke-width="1.600"/></svg>', x + (one - 1) * lane * 0.4, top, 22, 15);
        leaf.style.zIndex = '5';
        const go = at + 760 + one * 90;
        track(leaf, [[go, { o: 0 }], [go + 10, { o: 1 }, SOFT], [go + 400, { x: 16, y: height * 0.2, r: 70 }, SOFT], [go + 800, { x: -14, y: height * 0.45, r: 20 }, SOFT], [go + 1200, { x: 10, y: height * 0.7, r: 90, o: 0 }]]);
      }
    }
    track(tail, keys);
    b.voice('purr', 300);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#2c5a40, #3f7a4c 50%, #2a5236)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    for (const index of range(phone ? 4 : 8, (one) => one)) {
      const x = w * ((index + 0.5) / (phone ? 4 : 8)) + ((index * 53) % 40) - 20;
      p.prop('', x, h * (0.060 + (index % 3) * 0.025), h * 1.200, p.floor - h * 0.24).style.background = index % 2 ? 'linear-gradient(90deg, #4a3a28, #6a5238 40%, #3a2c1e)' : 'linear-gradient(90deg, #3a3426, #55462f 40%, #2c281c)';
    }
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V14 C80 2 180 18 260 8 C320 2 370 10 400 6 V100 Z" fill="#8a7a48"/><path d="M0 100 V44 C100 34 220 50 400 36 V100 Z" fill="#7a6a3c"/></svg>`, mid, w, h * 0.34);
    for (const index of range(3, (one) => one)) {
      const ray = p.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M40 0 H62 L100 100 H12 Z" fill="#fff3b0" opacity="0.130"/></svg>', w * (0.2 + index * 0.3), h * 0.5, h * 1.100, p.floor - h * 0.08);
      track(ray, range(9, (one): Key => [one * 1200, { o: (one + index) % 2 ? 1 : 0.5 }, SOFT]));
    }
    const wide = Math.min(w * 0.72, h * 1.100);
    const tall = (wide * 70) / 130;
    const foot = p.floor - h * 0.07;
    const lies = 0.55;
    const spot = (wide * 11) / 130;
    const [lines, gets, walks] = [3100, 4700, 6900];
    const catX = phone ? w * 0.42 : mid - wide * 0.2;
    // Some of the light is only light.
    for (const index of range(phone ? 7 : 13, (one) => one)) {
      const x = w * ((index * 0.618 + 0.1) % 1);
      const y = p.floor - h * (0.015 + ((index * 0.377) % 1) * 0.220);
      const light = p.prop('<svg viewBox="0 0 40 20" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="20" cy="10" rx="19" ry="9" fill="#fff0a8" opacity="0.350"/><ellipse cx="20" cy="10" rx="12" ry="5.500" fill="#fff6cc" opacity="0.500"/></svg>', x, spot * (1 + (index % 3) * 0.4), spot * 0.55, y);
      track(light, range(9, (one): Key => [one * 1200, { o: (one + index) % 2 ? 1 : 0.550, x: (one % 2 ? 1 : -1) * w * 0.008 }, SOFT]));
    }
    const spotted = wildSide(COAT, SPOTS.map(([x, y]) => `<g transform="translate(${x} ${y})">${ROSETTE}</g>`).join(''));
    // Lying low: only what the light shows. Then the whole of it, up on four feet.
    const leopard = p.prop(spotted, catX, wide, tall, foot);
    const step = (from: number, to: number, begin: number, end: number, count: number): Key[] => range(count, (one): Key => [begin + ((one + 1) / count) * (end - begin), { x: from + ((to - from) * (one + 1)) / count, y: one % 2 ? 0 : -h * 0.008, r: one % 2 ? 0.700 : -0.700 }, SOFT]);
    track(leopard, [[gets - 700, { sy: lies, o: 0 }], [gets, { o: 1 }, SOFT], [gets + 700, { sy: 1.040 }, SOFT], [gets + 1000, { sy: 1 }], [gets + 1300, { sx: 1 }, SOFT], [gets + 1700, { sx: 1.040, sy: 0.950 }, SOFT], [gets + 2100, { sx: 1, sy: 1 }], ...step(0, w - catX + wide, walks, 9800, 10)]);
    for (const [index, [x, y]] of SPOTS.entries()) {
      const goal = { x: catX + ((x - 65) / 130) * wide, y: foot - (1 - y / 70) * tall * lies };
      const from = { x: w * ((index * 0.618 + 0.35) % 1), y: p.floor - h * (0.030 + ((index * 0.531) % 1) * 0.210) };
      const light = p.prop(svg('-7 -7 14 14', `<circle r="6.400" fill="#fff0a8" opacity="0.500"/><circle r="4.600" fill="#ffe48c"/>`), goal.x, spot, spot, goal.y + spot / 2);
      light.style.transformOrigin = '50% 50%';
      const go = 900 + index * 170;
      track(light, [[0, { x: from.x - goal.x, y: from.y - goal.y, sy: 0.500, sx: 1.200 }], [go, {}, SOFT], [go + 350, { x: (from.x - goal.x) * 0.850, y: from.y - goal.y }, SOFT], [go + 420, {}, SOFT], [Math.max(go + 1000, lines - 400 + index * 40), { x: 0, y: 0, sx: 1, sy: 0.8 }], [gets - 500, { o: 1 }], [gets, { o: 0 }]]);
    }
    // Ferns before it all.
    for (const [index, x] of (phone ? [0.02, 0.99] : [0.02, 0.24, 0.8, 0.99]).entries()) p.prop(svg('0 0 80 60', '<g fill="#1f4a2c" stroke="#0f2c18" stroke-width="1.400" stroke-linejoin="round"><path d="M40 60 C30 40 16 30 0 30 C16 22 36 32 42 56 Z M40 60 C36 34 28 18 14 8 C32 12 44 32 44 58 Z M40 60 C40 34 46 16 60 4 C58 20 52 40 44 60 Z M40 60 C50 40 62 30 80 30 C66 22 46 34 40 56 Z"/></g>'), w * x, h * 0.260, h * (0.17 + (index % 2) * 0.030), p.floor + h * 0.010);
    p.say('gust', 400);
    p.voice('purr', gets + 300, 0.700);
    p.say('snow', walks + 200, walks + 800, walks + 1400, walks + 2000);
  }],
  show: { shapes: ['leaf', 'paw', 'dot'], colors: ['#ecb45c', '#fff0a8', '#6aa858', '#5c3414'] },
};
export default day;
