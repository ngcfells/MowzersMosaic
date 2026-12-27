/** I Love Horses Day: hoofbeats, the ground shakes, tiles bounce to the edge and over; a carousel horse breathes in, steps off its pole, and gallops out through the page. */
import { IN, OUT, SOFT, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

type Legs = readonly (readonly [number, number, number, number])[];
/** A horse from the side, 160 by 130, that looks to the right. Four legs: hip x, knee x, knee y, hoof x (hoof y is the ground unless the leg is up). */
const horse = (coat: string, mane: string, legs: Legs, extra = '', lift = 0) => {
  const line = '#2c1810';
  const leg = ([hip, knee, high, hoof]: Legs[number], back: boolean) => { const foot = 122 - lift - Math.max(0, 100 - high) * 0.300; const d = `M${hip} 78 L${knee} ${high} L${hoof} ${foot}`; return `<path d="${d}" fill="none" stroke="${line}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${coat}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"${back ? ' opacity="0.820"' : ''}/><path d="M${hoof - 5} ${foot + 1} L${hoof + 6} ${foot + 1} L${hoof + 8} ${foot + 8} H${hoof - 7} Z" fill="#4c3424" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>`; };
  return `${leg(legs[1]!, true)}${leg(legs[3]!, true)}<path d="M28 58 C8 52 2 72 6 94 C14 86 20 82 26 72 Z" fill="${mane}" stroke="${line}" stroke-width="2.600" stroke-linejoin="round"/>${leg(legs[0]!, false)}${leg(legs[2]!, false)}<path d="M24 66 C24 48 50 46 74 51 C90 52 98 46 106 32 L118 14 L121 3 L128 12 C140 18 150 30 154 38 C156 46 146 50 139 46 L128 42 C124 58 120 74 110 82 C92 92 48 92 34 86 C26 82 24 74 24 66 Z" fill="${coat}" stroke="${line}" stroke-width="2.800" stroke-linejoin="round"/><path d="M120 8 C106 6 98 18 96 30 C88 34 86 44 82 52 C94 54 102 46 108 34 C112 26 116 18 122 14 Z" fill="${mane}" stroke="${line}" stroke-width="2.400" stroke-linejoin="round"/><circle cx="130" cy="24" r="3" fill="#17120f"/><circle cx="149" cy="38" r="1.800" fill="${line}"/><path d="M142 44 q4 0 7 -2" fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round"/>${extra}`;
};
const strides: readonly Legs[] = [
  [[42, 24, 98, 10], [50, 34, 100, 22], [104, 128, 90, 146], [98, 118, 96, 134]],
  [[42, 48, 100, 34], [50, 60, 98, 48], [104, 118, 98, 104], [98, 104, 100, 88]],
  [[42, 58, 98, 66], [50, 66, 98, 80], [104, 96, 98, 80], [98, 88, 98, 72]],
];
const saddle = '<path d="M56 50 C64 46 78 48 84 52 L80 72 C74 78 62 78 56 72 Z" fill="#d83c5c" stroke="#5c0c20" stroke-width="2.400" stroke-linejoin="round"/><path d="M58 68 q4 5 8 0 t8 0 t6 0" fill="none" stroke="#ffd84c" stroke-width="2.800" stroke-linecap="round"/><path d="M109 44 C114 52 118 58 116 72" fill="none" stroke="#ffd84c" stroke-width="4" stroke-linecap="round"/><path d="M132 20 L140 44 M126 34 L147 30" stroke="#d83c5c" stroke-width="2.600" stroke-linecap="round"/><circle cx="112" cy="50" r="3" fill="#4cb8e8"/><circle cx="117" cy="62" r="3" fill="#4cb8e8"/>';

const day: DayScene = {
  reload: [5300, (b) => {
    const { bottom, width, height } = b.box;
    const [starts, near, passes] = [300, 2300, 3500];
    // Ta-da-dum. Ta-da-dum. Whatever it is, there are several, and they are not going round.
    const beats: number[] = [];
    for (let at = starts, gap = 460; at < passes + 700; at += gap, gap = Math.max(250, gap * 0.950)) beats.push(at);
    for (const tile of b.tiles) {
      const own = b.random();
      const side = tile.x < b.mid.x ? -1 : 1;
      const keys: Key[] = [];
      let x = 0;
      const leaves = Math.max(5, Math.min(beats.length - 2, Math.round(beats.length * (0.900 - (Math.abs(tile.x - b.mid.x) / width) * 0.900) + own * 2)));
      for (const [index, at] of beats.entries()) {
        if (index > leaves) break;
        const power = Math.min(1, (index + 1) / 9);
        const up = b.size * (0.080 + power * 0.900) * (0.500 + own * 0.600);
        const when = at + own * 40;
        keys.push([when, { x, y: 0, r: 0 }, OUT]);
        if (index === leaves) { keys.push([when + 220, { x: x + side * b.size * (1 + own * 2), y: -up * 2.200, r: side * 60 }, IN], [when + 950, { x: x + side * (b.view.width * 0.300 + own * width * 0.300), y: b.view.height - tile.y + b.size, r: side * 320 }]); break; }
        const move = power * b.size * 0.180 * side;
        keys.push([when + 95, { x: x + move * 0.500, y: -up, r: (own - 0.500) * 24 * power }, IN], [when + 190, { x: x + move, y: 0, r: 0 }]);
        x += move;
      }
      track(tile.el, keys);
    }
    b.voice('gallop', starts, 0.900, 0.400);
    b.say('drum-low', ...beats);
    b.say('rumble', near, near + 900);
    // And there they go, through the hole where the board was, without one look at it.
    const size = Math.min(width * 0.460, height * 0.380, 200);
    for (const [index, [coat, mane]] of ([['#a8683c', '#3c2010'], ['#f4ecdc', '#c8b48c'], ['#4c4450', '#17141c'], ['#d8a05c', '#fff4dc']] as const).entries()) {
      const at = passes + index * 190;
      for (const [stride, legs] of strides.entries()) {
        const one = b.prop(svg('0 0 160 134', horse(coat, mane, legs)), 0, bottom - height * 0.260 * (index % 3) - size * 0.400, size, size * 0.840);
        one.style.zIndex = String(9 - (index % 3));
        track(one, [[at, { x: -size, o: 0 }], ...range(9, (step): Key[] => { const when = at + (step * 1100) / 9; const show = step % 3 === stride ? 1 : 0; return [[when + 1, { o: show, x: -size + ((b.view.width + size * 2) * (when + 1 - at)) / 1100, y: stride === 1 ? -size * 0.090 : 0 }], [when + 120, { x: -size + ((b.view.width + size * 2) * (when + 120 - at)) / 1100 }]]; }).flat(), [at + 1110, { o: 0 }]]);
      }
    }
    b.voice('horse', passes + 100, 1, 0.700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#3c3474, #e88c7c 70%, #f8c88c)');
    p.prop(hills('#4c7c54', '#6c9c64'), mid, w, h * 0.240);
    const [breathes, blinks, steps, free, runs] = [1900, 2700, 3500, 4600, 5200];
    const wide = Math.min(w * 1.080, h * 1.300);
    const deck = p.floor - h * 0.110;
    const roof = p.prop(svg('0 0 300 90', `<path d="M150 4 L292 56 H8 Z" fill="#f4e4c0" stroke="#5c1c24" stroke-width="3" stroke-linejoin="round"/><path d="M150 4 L56 56 H104 Z M150 4 L126 56 H174 Z M150 4 L196 56 H244 Z" fill="#d83c5c"/><path d="M8 56 H292 V70 H8 Z" fill="#ffd84c" stroke="#5c1c24" stroke-width="3"/>${range(12, (one) => `<path d="M${8 + one * 23.670} 70 q11.830 18 23.670 0 Z" fill="${one % 2 ? '#f4e4c0' : '#d83c5c'}" stroke="#5c1c24" stroke-width="2"/><circle cx="${20 + one * 23.670}" cy="63" r="3.400" fill="#fff8d8"/>`).join('')}<circle cx="150" cy="5" r="5" fill="#ffd84c" stroke="#5c1c24" stroke-width="2"/>`), mid, wide, wide * 0.300, p.floor - h * 0.670);
    const base = p.prop(`<svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 6 H296 L284 38 H16 Z" fill="#d83c5c" stroke="#5c1c24" stroke-width="3" stroke-linejoin="round"/><path d="M12 14 H288" stroke="#ffd84c" stroke-width="4"/>${range(11, (one) => `<circle cx="${30 + one * 24}" cy="27" r="4" fill="#fff8d8"/>`).join('')}</svg>`, mid, wide, h * 0.120, p.floor - h * 0.010);
    const core = p.prop('', mid, wide * 0.200, h * 0.620, deck + h * 0.020);
    core.style.background = 'repeating-linear-gradient(90deg, #f4e4c0 0 14px, #e8b45c 14px 18px, #7cb8c8 18px 32px)';
    const size = Math.min(h * 0.480, w * 0.520);
    const pole = (x: number, back = false) => { const one = p.prop('', x, h * (back ? 0.012 : 0.018), h * 0.640, deck + h * 0.020); one.style.cssText += `;background:repeating-linear-gradient(160deg, #ffd84c 0 9px, #c8902c 9px 18px);z-index:${back ? 3 : 4}`; return one; };
    const rock: Legs = [[42, 30, 96, 18], [50, 62, 100, 74], [104, 124, 88, 118], [98, 116, 96, 108]];
    const art = (extra = '', lift = 0, legs = rock) => svg('0 0 160 134', horse('#fbf4e8', '#ffb84c', legs, saddle + extra, lift));
    // Its two neighbors go on going up and down. They have heard about freedom, and the grass is damp.
    for (const side of [-1, 1]) {
      const x = mid + side * wide * 0.360;
      pole(x, true);
      const friend = p.prop(svg('0 0 160 134', horse(side < 0 ? '#8cc8d8' : '#f0a4b8', side < 0 ? '#fff4dc' : '#8c3c5c', rock, saddle, 8)), x, size * 0.660, size * 0.550, deck - h * 0.080);
      friend.style.zIndex = '3';
      track(friend, range(9, (one): Key => [one * 1220, { y: (one % 2 ? 1 : -1) * side * h * 0.045 }, SOFT]));
    }
    const mast = pole(mid - size * 0.060);
    const foot = deck - h * 0.050;
    const stiff = p.prop(art('', 8), mid, size, size * 0.840, foot);
    stiff.style.zIndex = '5';
    track(stiff, [[0, { y: 0 }, SOFT], [600, { y: -h * 0.070 }, SOFT], [1250, { y: 0 }, SOFT], [breathes, { y: -h * 0.020, s: 1 }, SOFT], [breathes + 500, { sx: 1.040, sy: 1.060 }, SOFT], [breathes + 900, { sx: 1, sy: 1 }], [blinks + 200, { r: -2 }, SOFT], [blinks + 500, { r: 2 }, SOFT], [steps, { r: 0, y: -h * 0.020, o: 1 }], [steps + 1, { o: 0 }]]);
    const lid = p.prop(svg('0 0 160 134', '<circle cx="130" cy="24" r="5" fill="#fbf4e8"/><path d="M126 25 q4 3 8 0" fill="none" stroke="#2c1810" stroke-width="2.200" stroke-linecap="round"/>'), mid, size, size * 0.840, foot - h * 0.020);
    lid.style.zIndex = '6';
    track(lid, [[blinks - 200, { o: 0 }], [blinks - 199, { o: 1 }], [blinks - 60, { o: 1 }], [blinks - 59, { o: 0 }], [blinks + 200, { o: 0 }], [blinks + 201, { o: 1 }], [blinks + 330, { o: 1 }], [blinks + 331, { o: 0 }]]);
    // One hoof on the grass. Then the second, to make sure of the first.
    const walk = p.prop(art('', 0, [[42, 34, 100, 36], [50, 58, 100, 56], [104, 122, 94, 128], [98, 100, 100, 98]]), mid, size, size * 0.840, foot);
    walk.style.zIndex = '7';
    track(walk, [[steps, { o: 0, y: -h * 0.020 }], [steps + 1, { o: 1 }, SOFT], [steps + 350, { x: size * 0.150, y: -h * 0.060, r: 6 }, IN], [steps + 700, { x: size * 0.300, y: p.floor - foot - h * 0.012, r: 0 }, OUT], [steps + 850, { sy: 0.940 }, SOFT], [free, { sy: 1, x: size * 0.300 }, OUT], [free + 200, { r: -26, y: p.floor - foot - h * 0.050 }, SOFT], [runs - 100, { r: -20 }, IN], [runs, { r: 0, y: p.floor - foot - h * 0.012, o: 1 }], [runs + 1, { o: 0 }]]);
    // Once out to the right, and larger: and then toward us, across all of it, right through the paper.
    const lap = (from: number, to: number, x0: number, x1: number, scale: number, low: number, flip: boolean) => {
      const count = Math.round((to - from) / 110);
      for (const [stride, legs] of strides.entries()) {
        const one = p.prop(art('', 0, legs), mid, size, size * 0.840, p.floor);
        one.style.zIndex = '8';
        track(one, [[from, { x: x0, y: low, s: scale, sx: flip ? -1 : 1, o: 0 }], ...range(count, (step): Key[] => { const when = from + step * 110; const at = (time: number) => x0 + ((x1 - x0) * (time - from)) / (to - from); return [[when + 1, { o: step % 3 === stride ? 1 : 0, x: at(when + 1), y: low + (stride === 1 ? -h * 0.040 * scale : 0) }], [when + 109, { x: at(when + 109) }]]; }).flat(), [to + 1, { o: 0 }]]);
      }
    };
    const edge = w / 2 + size;
    lap(runs, runs + 880, size * 0.300, edge, 1, -h * 0.012, false);
    lap(runs + 1200, runs + 2410, edge, -edge, 0.700, -h * 0.130, true);
    lap(runs + 2600, runs + 4250, -edge * 1.300, edge * 1.500, phone ? 1.450 : 1.700, h * 0.030, false);
    // Where it stood there is a pole, a little surprised, and a daisy.
    track(mast, [[steps + 300, { r: 0 }, OUT], [steps + 380, { r: 1.500 }, SOFT], [steps + 480, { r: -1.200 }, SOFT], [steps + 600, { r: 0 }]]);
    for (const one of range(16, (index) => index)) { const at = runs + 100 + one * 260; const puff = p.prop(svg('0 0 40 24', '<path d="M4 20 C0 12 8 8 12 10 C14 2 26 2 28 10 C36 8 40 18 34 21 Z" fill="#f8e4c4" opacity="0.850"/>'), mid + (one < 3 ? size * 0.200 + one * w * 0.120 : one < 9 ? w * (0.450 - (one - 3) * 0.170) : -w * 0.500 + (one - 9) * w * 0.160), h * 0.090, h * 0.054, p.floor - (one >= 3 && one < 9 ? h * 0.130 : 0)); puff.style.zIndex = '7'; track(puff, [[at, { o: 0, s: 0.400 }], [at + 10, { o: 1 }, OUT], [Math.min(9990, at + 600), { s: 1.500, y: -h * 0.030, o: 0 }]]); }
    const calm = [roof, base, core];
    for (const [index, thing] of calm.entries()) { thing.style.zIndex = index === 0 ? '6' : index === 1 ? '4' : '2'; track(thing, [[runs + 2600, { y: 0 }], ...range(12, (one): Key => [runs + 2700 + one * 110, { y: one % 2 ? 0 : -h * 0.006 }])]); }
    p.say('fiddle', 200, 1000);
    p.say('squeak', steps + 100);
    p.say('stomp', steps + 700, steps + 900);
    p.voice('horse', free + 50);
    p.voice('gallop', runs);
    p.voice('gallop', runs + 2500, 0.900);
  }],
  show: { shapes: ['star', 'flower', 'heart'], colors: ['#d83c5c', '#ffd84c', '#fbf4e8', '#7cb8c8'] },
};
export default day;
