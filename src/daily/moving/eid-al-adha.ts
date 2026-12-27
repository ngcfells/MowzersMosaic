/** Eid al-Adha: the tiles are put in three equal shares, for the home, for friends, for those in need; dawn over many roofs, and from each a carpet is unrolled till they are one field. */
import { OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    // Three dishes on the board, one like the other. What there is, is dealt out one by one.
    const lane = width / 3;
    const dish = Math.min(lane * 0.94, height * 0.34);
    const spots = range(3, (index) => ({ x: b.mid.x + (index - 1) * lane, y: b.mid.y + height * 0.06 }));
    const RIMS = ['#3c8a7a', '#b8843c', '#4a6aa8'];
    const plates = spots.map(({ x, y }, index) => {
      const one = b.prop(svg('0 0 100 100', `<circle cx="50" cy="50" r="48" fill="#fffaf0" stroke="${RIMS[index]}" stroke-width="3"/><circle cx="50" cy="50" r="39" fill="none" stroke="${RIMS[index]}" stroke-width="1.8"/>${range(12, (step) => `<path d="M50 4 L54 9 L50 14 L46 9 Z" fill="${RIMS[index]}" transform="rotate(${step * 30} 50 50)"/>`).join('')}`), x, y, dish);
      one.style.transformOrigin = '50% 50%';
      return one;
    });
    const each = Math.ceil(b.tiles.length / 3);
    const [start, end] = [900, 3300];
    const goes = 3900;
    const ways = [{ x: 0, y: 0, s: 1.05 }, { x: -1, y: 0, s: 1 }, { x: 1, y: 0, s: 1 }];
    // The middle one stays in the house; the other two are carried out, to the left and to the right.
    const away = (index: number): Key[] => {
      const { x } = ways[index === 1 ? 0 : index === 0 ? 1 : 2]!;
      return x ? [[goes, { x: 0 }, SOFT], [goes + 1400, { x: x * (b.view.width / 2 + dish) }]] : [[goes + 500, { o: 1 }, SOFT], [goes + 1400, { o: 0 }]];
    };
    for (const [index, plate] of plates.entries()) {
      const [first, ...rest] = away(index);
      track(plate, [[350 + index * 120, { s: 0, o: 0 }], [360 + index * 120, { o: 1 }, OUT], [750 + index * 120, { s: 1 }], first!, ...rest]);
      plate.style.zIndex = '3';
    }
    for (const [index, tile] of b.tiles.entries()) {
      const share = index % 3;
      const place = Math.floor(index / 3);
      // A sunflower's order: every share lies in the same even round.
      const far = Math.sqrt((place + 0.5) / each) * dish * 0.34;
      const turn = place * 2.39996;
      const spot = spots[share]!;
      const small = Math.min(1, (dish * 0.62) / Math.sqrt(each) / b.size);
      const goal = { x: spot.x + Math.cos(turn) * far - tile.x, y: spot.y + Math.sin(turn) * far - tile.y };
      const at = start + (index / b.tiles.length) * (end - start - 450);
      const warm = cover(tile, `inset:-4%;border-radius:34%;background:${['#e8c48c', '#d8a868', '#c88c54'][place % 3]};box-shadow:inset 0 -2px 0 #00000022`);
      track(warm, [[at, { o: 0 }], [at + 300, { o: 1 }]]);
      tile.el.style.zIndex = '4';
      const [first, ...rest] = away(share);
      track(tile.el, [[at, { x: 0, y: 0 }, SOFT], [at + 450, { ...goal, s: small }], ...([first!, ...rest].map(([when, pose, easing]): Key => [when, pose.x === undefined ? pose : { x: goal.x + pose.x }, easing]))]);
    }
    b.say('tok', ...range(9, (one) => start + 300 + one * 260));
    b.say('swish', goes + 100);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#2c3a68, #6a6090 55%, #c88c8c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const dawn = p.sky('linear-gradient(#8ac4e8, #f8dca8 58%, #ffc88c)');
    track(dawn, [[600, { o: 0 }, SOFT], [6200, { o: 1 }]]);
    const horizon = p.floor - h * 0.42;
    const sun = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#fff3c0" opacity="0.35"/><circle cx="50" cy="50" r="30" fill="#fff0b0"/></svg>', mid, h * 0.4, h * 0.4, horizon + h * 0.3);
    track(sun, [[900, { y: 0 }, SOFT], [7200, { y: -h * 0.3 }]]);
    // Many roofs, near and far; a dome and a tower among them.
    const far = phone ? 7 : 15;
    p.prop(`<svg viewBox="0 0 ${far * 40} 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 ${range(far, (one) => { const top = 46 + ((one * 29) % 30); return `V${top} H${(one + 1) * 40}`; }).join(' ')} V100 Z" fill="#a88ca8"/></svg>`, mid, w, h * 0.24, horizon + h * 0.03);
    p.prop(svg('0 0 100 140', '<path d="M16 140 V88 H84 V140 Z M22 88 C16 56 44 50 50 34 C56 50 84 56 78 88 Z" fill="#9a7e9e"/><path d="M50 34 V22" stroke="#9a7e9e" stroke-width="3"/><path d="M53 12 A7 7 0 1 0 53 24 A5.500 5.500 0 0 1 53 12 Z" fill="#f0d8a0"/><path d="M96 140 V44 H108 V140 Z M93 44 H111 L108 36 H96 Z M97 36 C97 26 102 24 102 14 C102 24 107 26 107 36 Z" fill="#9a7e9e"/>'), mid + (phone ? w * 0.24 : h * 0.5), h * 0.26, h * 0.364, horizon + h * 0.03);
    const homes = phone ? 5 : 9;
    const lane = w / homes;
    const base = horizon + h * 0.05;
    const WALLS = ['#f4e6d0', '#ecd4b8', '#f8eee0', '#e4ccb0'];
    for (const index of range(homes, (one) => one)) {
      const tall = h * (0.15 + ((index * 37) % 5) * 0.022);
      p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V8 H100 V100 Z" fill="${WALLS[index % 4]}" stroke="#8a6a54" stroke-width="1.6" vector-effect="non-scaling-stroke"/><path d="M-3 0 H103 V11 H-3 Z" fill="#fffaf0" stroke="#8a6a54" stroke-width="1.6" vector-effect="non-scaling-stroke"/><path d="M36 100 V62 C36 46 64 46 64 62 V100 Z" fill="${['#3c8a7a', '#8a5a3c', '#4a6aa8'][index % 3]}" stroke="#5c4030" stroke-width="1.600" vector-effect="non-scaling-stroke"/><path d="M12 44 V32 C12 24 26 24 26 32 V44 Z M74 44 V32 C74 24 88 24 88 32 V44 Z" fill="#ffe09a" stroke="#8a6a54" stroke-width="1.400" vector-effect="non-scaling-stroke"/></svg>`, (index + 0.5) * lane, lane * 0.98, tall, base);
    }
    // From each door a carpet, toward us: they widen as they come, and at the last there is no floor between them.
    const ground = p.prop('', mid, w, p.floor - base + 2);
    ground.style.background = 'linear-gradient(#d8bc94, #c8a87c)';
    const deep = p.floor - base;
    const DYES = [['#a83c4c', '#f3d8a0', '#5c1828'], ['#3c7a8a', '#f3e4c0', '#14404c'], ['#c88a3c', '#fff0d0', '#6a4010'], ['#4a6a4c', '#f0e0b0', '#1c3820'], ['#6a4a80', '#f3d8c0', '#30204a']] as const;
    const order = range(homes, (one) => one).sort((one, two) => Math.abs(one - (homes - 1) / 2) - Math.abs(two - (homes - 1) / 2));
    const spread = 1.9;
    const lineAt = (index: number, part: number) => mid + ((index / homes) * w - mid) * (1 + (spread - 1) * part);
    for (const [turn, index] of order.entries()) {
      const [dye, pale, dark] = DYES[index % 5]!;
      const door = (index + 0.5) * lane;
      const top = { left: door - lane * 0.16, right: door + lane * 0.16 };
      const low = { left: lineAt(index, 1), right: lineAt(index + 1, 1) };
      const quick = 0.16;
      const next = { left: lineAt(index, quick), right: lineAt(index + 1, quick) };
      const edge = (from: number, two: number, three: number, part: number) => (part < quick ? from + ((two - from) * part) / quick : two + ((three - two) * (part - quick)) / (1 - quick));
      const L = (part: number) => edge(top.left, next.left, low.left, part);
      const R = (part: number) => edge(top.right, next.right, low.right, part);
      const shape = (a: number, z: number, inset = 0) => { const l = (part: number) => L(part) + (R(part) - L(part)) * inset; const r = (part: number) => R(part) - (R(part) - L(part)) * inset; const y = (part: number) => part * deep; const bend = a < quick && z > quick; return `M${l(a).toFixed(1)} ${y(a).toFixed(1)} L${r(a).toFixed(1)} ${y(a).toFixed(1)} ${bend ? `L${r(quick).toFixed(1)} ${y(quick).toFixed(1)} ` : ''}L${r(z).toFixed(1)} ${y(z).toFixed(1)} L${l(z).toFixed(1)} ${y(z).toFixed(1)} ${bend ? `L${l(quick).toFixed(1)} ${y(quick).toFixed(1)} ` : ''}Z`; };
      // Bands and lozenges that get bigger as they come nearer.
      const bands = range(7, (one) => ((one + 1) / 8) ** 1.500);
      const pattern = bands.map((part, one) => {
        const y = part * deep;
        const [x0, x1] = [L(part), R(part)];
        const wide = x1 - x0;
        const big = (deep * (0.030 + part * 0.050));
        return one % 2
          ? `<path d="M${(x0 + wide * 0.12).toFixed(1)} ${y.toFixed(1)} L${(x0 + wide * 0.88).toFixed(1)} ${y.toFixed(1)}" stroke="${pale}" stroke-width="${(big * 0.350).toFixed(1)}"/>`
          : range(3, (step) => { const cx = x0 + wide * (0.25 + step * 0.25); return `<path d="M${cx.toFixed(1)} ${(y - big).toFixed(1)} L${(cx + wide * 0.090).toFixed(1)} ${y.toFixed(1)} L${cx.toFixed(1)} ${(y + big).toFixed(1)} L${(cx - wide * 0.090).toFixed(1)} ${y.toFixed(1)} Z" fill="${step === 1 ? pale : dark}"/>`; }).join('');
      }).join('');
      const rug = p.prop(`<svg viewBox="0 0 ${w.toFixed(0)} ${deep.toFixed(0)}" preserveAspectRatio="none" aria-hidden="true"><path d="${shape(0, 1)}" fill="${dye}" stroke="${dark}" stroke-width="1.500"/><path d="${shape(0.030, 0.970, 0.060)}" fill="none" stroke="${pale}" stroke-width="2.400"/>${pattern}</svg>`, mid, w, deep, p.floor);
      const at = 1500 + turn * (phone ? 620 : 380);
      const long = 2300;
      rug.animate([{ clipPath: 'inset(-2px -100% 100% -100%)' }, { clipPath: 'inset(-2px -100% -2px -100%)' }], { delay: at, duration: long, easing: 'linear', fill: 'both' });
      const roll = p.prop(`<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2 H98 V22 H2 Z" fill="${dye}" stroke="${dark}" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M12 2 V22 M88 2 V22 M30 2 V22 M70 2 V22" stroke="${pale}" stroke-width="3"/></svg>`, 0, 100, h * 0.050, base + h * 0.020);
      const moves = [0, quick, 0.400, 0.700, 1];
      track(roll, [[at - 350, { x: door, sx: (top.right - top.left) / 100, o: 0 }], [at, { o: 1 }], ...moves.slice(1).map((part): Key => [at + part * long, { x: (L(part) + R(part)) / 2, y: part * deep, sx: (R(part) - L(part)) / 100, sy: 1.200 - part * 0.700 }]), [at + long + 150, { o: 0 }]]);
      if (turn % 2 === 0) p.say('swish', at + 100);
    }
    const birds = p.prop(svg('0 0 120 40', '<path d="M4 20 q8 -10 14 0 q8 -10 14 0 M48 10 q7 -9 12 0 q7 -9 12 0 M84 26 q7 -9 12 0 q7 -9 12 0" fill="none" stroke="#5c4a6a" stroke-width="2.600" stroke-linecap="round"/>'), 0, h * 0.24, h * 0.080, horizon - h * 0.26);
    track(birds, [[2600, { x: -h * 0.2 }], [9800, { x: w * 0.8, y: -h * 0.080 }]]);
    p.say('gust', 500);
    p.say('cheep', 3000, 5200, 7400);
  }],
  show: { calm: true, shapes: ['dot', 'spark'], colors: ['#fff0b0', '#a83c4c', '#3c7a8a', '#c88a3c'] },
};
export default day;
