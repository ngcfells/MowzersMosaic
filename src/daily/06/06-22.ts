/** World Rainforest Day: drops patter from leaf to leaf, layer below layer, and wash the tiles down to the roots; eyes open in the dark green, pair after pair, and day shows whose they are. */
import { IN, OUT, SOFT, cover, range, svg, track, wildFace, type DayScene, type Key } from '../season-kit-daily';

/** A big leaf from the left, 200 x 90, its tip hanging at the right. */
const leaf = (fur: string, line: string) => svg('0 0 200 90', `<path d="M0 30 C40 -4 130 -2 196 74 C130 84 50 76 0 44 Z" fill="${fur}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="M0 37 C60 30 130 44 194 73 M36 32 L58 12 M36 38 L60 64 M76 36 L104 16 M76 40 L104 72 M116 46 L142 30 M118 50 L142 76" fill="none" stroke="${line}" stroke-width="2.200" stroke-linecap="round" opacity="0.700"/><path d="M20 24 C50 8 90 6 120 18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.300"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const mid = b.mid.x;
    const floors = 4;
    const gap = height / floors;
    const long = width * 0.780;
    const tall = Math.min(long * 0.450, gap * 0.900);
    const [grows, rains, leaves] = [200, 1300, 5000];
    const tip = (floor: number) => ({ x: floor % 2 ? right - long * 0.980 : left + long * 0.980, y: top + gap * (floor + 0.300) + tall * 0.300 });
    // Every tile gets the green of its own floor, and the wet.
    const greens = ['#9cd45c', '#6cb84c', '#3c9450', '#24704c'];
    for (const tile of b.tiles) {
      const floor = Math.min(floors - 1, Math.floor((tile.y - top) / gap));
      const wet = cover(tile, `inset:1px;border-radius:5px;background:linear-gradient(135deg, #ffffff50, transparent 45%), ${greens[floor]!}`);
      const hue = grows + b.random() * 700;
      track(wet, [[hue, { o: 0 }], [hue + 300, { o: 1 }]]);
      // The rain takes them from the lowest floor first. The others have to come all the way down.
      const goes = rains + (floors - 1 - floor) * 520 + b.random() * 480;
      const keys: Key[] = [[goes, { x: 0, y: 0, r: 0, s: 1 }, IN]];
      let at = goes;
      const steps = floors - floor;
      const each = 460 - steps * 30;
      for (const step of range(steps, (one) => one)) {
        const end = tip(floor + step);
        const spread = (b.random() - 0.500) * b.size;
        at += each * 0.550;
        keys.push([at, { x: end.x + spread - tile.x, y: end.y + spread * 0.400 - tile.y, r: (step % 2 ? -1 : 1) * 60 * (step + 1), s: 0.720 }, IN]);
        at += each * 0.450;
        const next = step + 1 < steps ? { x: end.x + spread - tile.x, y: end.y + gap * 0.720 - tile.y } : { x: end.x + spread - tile.x, y: b.view.height + b.size - tile.y };
        keys.push([at + (step + 1 < steps ? 0 : 250), next, SOFT]);
      }
      track(tile.el, keys);
    }
    for (const floor of range(floors, (one) => one)) {
      const flip = floor % 2 ? -1 : 1;
      const y = top + gap * (floor + 0.300);
      const one = b.prop(leaf(greens[floor]!, '#143c1c'), flip > 0 ? left + long / 2 - 6 : right + long / 2 + 6, y, long, tall);
      one.style.zIndex = '6';
      one.style.transformOrigin = '0 40%';
      // A leaf that is hit nods, and nods again, for as long as it rains.
      track(one, [[grows + floor * 180, { sx: 0, sy: 0.300, r: -flip * 30 }, OUT], [grows + 500 + floor * 180, { sx: flip, sy: 1, r: 0 }, SOFT], ...range(12, (beat): Key => [rains + floor * 60 + beat * 290, { r: beat % 2 ? 0 : flip * 5 }, SOFT]), [leaves, { r: 0 }, IN], [5520, { sx: 0, r: -flip * 30 }]]);
    }
    for (const drop of range(16, (one) => one)) {
      const one = b.prop('<svg viewBox="0 0 20 30" aria-hidden="true"><path d="M10 1 C16 12 19 16 19 21 C19 26 15 29 10 29 C5 29 1 26 1 21 C1 16 4 12 10 1 Z" fill="#6cc8f0" stroke="#1c5c8c" stroke-width="2"/><path d="M5 20 q1 5 5 6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>', 0, 0, 14, 21);
      one.style.zIndex = '7';
      const at = 700 + drop * 230;
      const from = mid - width * 0.300 + ((drop * 0.618) % 1) * width * 0.500;
      const keys: Key[] = [[at, { x: from, y: -30 }, IN]];
      let time = at;
      for (const floor of range(floors, (each) => each)) {
        const end = tip(floor);
        time += 130;
        keys.push([time, { x: floor ? tip(floor - 1).x : from, y: end.y - tall * 0.360 }, SOFT]);
        time += 130;
        keys.push([time, { x: end.x, y: end.y }, IN]);
      }
      keys.push([time + 260, { y: b.view.height + 40 }]);
      track(one, keys);
    }
    b.say('tok', ...range(9, (one) => 850 + one * 420));
    b.say('splash', 3300, 4300);
    b.say('hum', 900, 2700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#c4ec8c, #5cac5c)');
    const span = Math.min(w, h * 1.750);
    // Trunks, vines and leaves: what day will show.
    const trunk = '<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true"><path d="M18 0 C20 60 18 130 14 170 C10 186 2 194 0 200 H60 C56 192 48 184 46 168 C42 120 42 60 44 0 Z" fill="#8c6844" stroke="#3c2814" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M26 10 V80 M34 60 V150 M24 120 V170" stroke="#5c4028" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>';
    for (const x of phone ? [0.070, 0.930] : [0.050, 0.290, 0.720, 0.950]) p.prop(trunk, w * x, h * 0.140, h * 1.100, p.floor - h * 0.040);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V30 C60 6 120 40 200 24 C280 10 340 36 400 20 V100 Z" fill="#3c8c4c"/><path d="M0 100 V60 C100 44 280 70 400 50 V100 Z" fill="#246c40"/></svg>', mid, w, h * 0.200);
    for (const one of range(phone ? 6 : 12, (each) => each)) {
      const frond = p.prop(leaf(['#5cb84c', '#3c9c4c', '#7ccc54'][one % 3]!, '#1c4c24'), (one % 2 ? w : 0) + (one % 2 ? -1 : 1) * h * 0.140 + (phone ? 0 : ((one * 0.618) % 1) * w * 0.300 * (one % 2 ? -1 : 1)), h * 0.340, h * 0.153, p.floor - h * (0.120 + ((one * 5) % 7) * 0.130));
      track(frond, range(6, (each): Key => [each * 1900, { sx: one % 2 ? -1 : 1, r: (each + one) % 2 ? 4 : -4 }, SOFT]));
    }
    p.prop('<svg viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 C100 20 260 6 400 18 V28 C260 18 100 30 0 18 Z" fill="#8c6844" stroke="#3c2814" stroke-width="2.600" vector-effect="non-scaling-stroke"/></svg>', mid, w, h * 0.060, p.floor - h * 0.440);
    const night = p.sky('linear-gradient(#04140c, #0c2c1c)');
    const dawn = 6000;
    track(night, [[0, { o: 0.970 }], [dawn, { o: 0.970 }, SOFT], [dawn + 1300, { o: 0 }]]);
    const L = '#2c1c14';
    const sloth = svg('0 0 80 90', `<path d="M14 4 C10 24 18 40 26 48 M66 4 C70 24 62 40 54 48" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M14 4 C10 24 18 40 26 48 M66 4 C70 24 62 40 54 48" fill="none" stroke="#a88c6c" stroke-width="10.500" stroke-linecap="round"/><path d="M8 4 v-6 M14 2 v-6 M20 4 v-6 M60 4 v-6 M66 2 v-6 M72 4 v-6" stroke="#f4e8d0" stroke-width="3" stroke-linecap="round"/><path d="M16 60 C16 40 64 40 64 60 C66 80 54 88 40 88 C26 88 14 80 16 60 Z" fill="#a88c6c" stroke="${L}" stroke-width="2.600"/><circle cx="40" cy="52" r="20" fill="#e8d4b0" stroke="${L}" stroke-width="2.600"/><path d="M22 52 C26 44 36 46 34 54 C32 60 24 60 22 52 Z M58 52 C54 44 44 46 46 54 C48 60 56 60 58 52 Z" fill="#6c5038"/><ellipse cx="40" cy="57" rx="4.500" ry="3.200" fill="${L}"/><path d="M32 63 q8 6 16 0" fill="none" stroke="${L}" stroke-width="2.200" stroke-linecap="round"/>`);
    const frog = svg('0 0 80 60', `<path d="M8 54 C-2 44 6 30 18 34 M72 54 C82 44 74 30 62 34" fill="#e84c34" stroke="${L}" stroke-width="2.600"/><path d="M12 40 C12 22 68 22 68 40 C70 56 56 58 40 58 C24 58 10 56 12 40 Z" fill="#5ccc4c" stroke="${L}" stroke-width="2.600"/><circle cx="24" cy="20" r="12" fill="#5ccc4c" stroke="${L}" stroke-width="2.600"/><circle cx="56" cy="20" r="12" fill="#5ccc4c" stroke="${L}" stroke-width="2.600"/><path d="M22 42 q18 12 36 0" fill="none" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/><path d="M14 56 l-6 3 M22 58 l-2 3 M66 56 l6 3 M58 58 l2 3" stroke="#ff9c34" stroke-width="5" stroke-linecap="round"/>`);
    const monkey = svg('0 0 80 70', `<circle cx="10" cy="36" r="10" fill="#e8c090" stroke="${L}" stroke-width="2.600"/><circle cx="70" cy="36" r="10" fill="#e8c090" stroke="${L}" stroke-width="2.600"/><path d="M12 36 C10 12 26 4 40 4 C54 4 70 12 68 36 C68 56 56 66 40 66 C24 66 12 56 12 36 Z" fill="#8c5830" stroke="${L}" stroke-width="2.600"/><path d="M40 20 C48 10 62 18 60 32 C64 48 54 60 40 60 C26 60 16 48 20 32 C18 18 32 10 40 20 Z" fill="#f4d4a4"/><path d="M36 42 v2 M44 42 v2" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/><path d="M28 48 q12 10 24 0" fill="none" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/><path d="M40 4 C36 -2 42 -6 46 -4" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`);
    const toucan = svg('0 0 90 80', `<path d="M10 78 C2 50 12 26 36 24 C54 24 58 44 52 60 C46 74 26 80 10 78 Z" fill="#241c2c" stroke="#0c0810" stroke-width="2.600"/><path d="M28 50 C26 34 46 32 50 46 C50 58 34 64 28 50 Z" fill="#fff4c4"/><path d="M46 28 C62 14 86 20 88 40 C78 38 64 42 50 46 Z" fill="#ffa42c" stroke="#5c2c04" stroke-width="2.600" stroke-linejoin="round"/><path d="M82 28 C88 32 88 38 88 40 L80 39 Z" fill="#241c2c"/><path d="M50 40 C62 34 74 34 86 38" fill="none" stroke="#5c2c04" stroke-width="2"/><path d="M4 70 L-4 84 L14 80 Z" fill="#e84c4c" stroke="#0c0810" stroke-width="2"/>`);
    const spots = range(7, (one) => `<circle cx="${[14, 22, 38, 46, 30, 12, 48][one]!}" cy="${[20, 12, 12, 20, 8, 32, 32][one]!}" r="2.400" fill="none" stroke="#2c1606" stroke-width="1.700"/>`).join('');
    const jaguar = svg('0 0 60 54', wildFace({ fur: '#f0b44c', line: '#2c1606', mark: '#2c1606', pale: '#fff0d8' }, spots));
    /** The largest eyes in the wood are not eyes. Nobody who has one of these would tell. */
    const moth = svg('0 0 140 100', '<path d="M66 40 C50 4 6 0 4 24 C2 46 30 58 62 54 Z M74 40 C90 4 134 0 136 24 C138 46 110 58 78 54 Z" fill="#c88c54" stroke="#3c2010" stroke-width="2.800" stroke-linejoin="round"/><path d="M64 54 C40 52 20 66 28 84 C38 98 62 82 68 60 Z M76 54 C100 52 120 66 112 84 C102 98 78 82 72 60 Z" fill="#a86c3c" stroke="#3c2010" stroke-width="2.800" stroke-linejoin="round"/><path d="M12 18 C22 10 36 14 46 24 M128 18 C118 10 104 14 94 24" fill="none" stroke="#f0cc94" stroke-width="4" stroke-linecap="round"/><path d="M70 34 V72" stroke="#3c2010" stroke-width="9" stroke-linecap="round"/><path d="M68 32 C64 22 58 18 54 18 M72 32 C76 22 82 18 86 18" fill="none" stroke="#3c2010" stroke-width="2.400" stroke-linecap="round"/><path d="M66 42 q4 4 8 0" fill="none" stroke="#fff0d8" stroke-width="1.800" stroke-linecap="round"/><circle cx="67" cy="37" r="1.300" fill="#fff0d8"/><circle cx="73" cy="37" r="1.300" fill="#fff0d8"/>');
    type Folk = readonly [art: string, x: number, up: number, wide: number, ratio: number, eyes: readonly [number, number, number, number], color: string];
    const folk: readonly Folk[] = [
      // Where its eyes are, in parts of the picture: left, right, height, size.
      [frog, -0.330, 0.090, 0.190, 0.750, [0.300, 0.700, 0.333, 0.100], '#ffd83c'],
      [toucan, 0.330, 0.480, 0.220, 0.889, [0.420, 0.420, 0.430, 0.050], '#8ce4ff'],
      [monkey, -0.300, 0.470, 0.220, 0.875, [0.370, 0.630, 0.470, 0.055], '#ffb84c'],
      [sloth, 0.050, 0.170, 0.240, 1.125, [0.365, 0.635, 0.589, 0.045], '#fff4b8'],
      [jaguar, 0.320, 0.060, 0.270, 0.900, [0.320, 0.680, 0.480, 0.080], '#c8f04c'],
      [moth, 0, 0.600, 0.420, 0.714, [0.200, 0.800, 0.290, 0.090], '#ff8c5c'],
    ];
    for (const [index, [art, x, up, size, ratio, [one, two, high, big], color]] of folk.entries()) {
      const wide = h * size * (phone ? 0.900 : 1.100);
      const at = 900 + index * 760;
      const foot = p.floor - h * up;
      const body = p.prop(art, mid + x * span, wide, wide * ratio, foot);
      track(body, [[dawn, { o: 0 }], [dawn + 500, { o: 0 }, SOFT], [dawn + 1300, { o: 1 }], ...range(4, (each): Key => [dawn + 1700 + index * 60 + each * 480, { y: each % 2 ? 0 : -h * 0.018, r: each % 2 ? 3 : -3 }, SOFT])]);
      const round = wide * big;
      const last = index === folk.length - 1;
      for (const part of one === two ? [one] : [one, two]) {
        const eye = p.prop(svg('0 0 40 40', `<circle cx="20" cy="20" r="18" fill="${color}" stroke="#2c1606" stroke-width="2.400"/><${last ? 'circle cx="20" cy="20" r="9"' : 'ellipse cx="20" cy="20" rx="6" ry="11"'} fill="#120c08"/><circle cx="24" cy="13" r="3.600" fill="#fff"/>`), mid + x * span + (part - 0.500) * wide, round * 2, round * 2, foot - wide * ratio * (1 - high) + round);
        eye.style.transformOrigin = '50% 50%';
        // Lids go down at their own times. The last pair never blinks; that might have been a clue.
        const blinks = last ? [] : range(3, (each): Key[] => { const t = at + 900 + each * 1500 + index * 170; return t < 9700 ? [[t, { sy: 1 }], [t + 80, { sy: 0.080 }], [t + 190, { sy: 1 }]] : []; }).flat();
        eye.style.scale = last ? '1' : '1.900';
        eye.animate([{ scale: last ? '1' : '1.900' }, { scale: '1' }], { delay: dawn, duration: 900, fill: 'both', easing: SOFT });
        track(eye, [[at, { sx: 1, sy: 0 }, OUT], [at + 260, { sy: 1 }], ...blinks, ...(last ? range(4, (each): Key => [dawn + 1700 + index * 60 + each * 480, { y: each % 2 ? 0 : -h * 0.018 }, SOFT]) : [])]);
      }
      p.say('pop', at);
    }
    p.say('rattle', 1300, 3000);
    p.say('hop', 2100);
    p.say('spook', 4800);
    p.say('cheep', dawn + 600, dawn + 1500, dawn + 2300);
    p.say('fife', dawn + 1000);
  }],
  show: { shapes: ['leaf', 'drop', 'flower'], colors: ['#5ccc4c', '#9cd45c', '#ffa42c', '#e84c4c'] },
};
export default day;
