/** Hammock Day: the board hangs by its corners, sags in the middle, and tips everybody out; a cat tries to get in a hammock seven ways, and the eighth is by falling out of a tree. */
import { IN, OUT, SOFT, cover, curledCat, hills, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5400, (b) => {
    const { left, right, top, width, height } = b.box;
    const [weaves, sags, tips] = [150, 900, 3300];
    const colors = ['#e8604c', '#fff0d0', '#3ca4a0', '#fff0d0', '#f0b43c', '#fff0d0'];
    const deep = height * 0.160;
    const sagAt = (x: number) => { const part = ((x - left) / width) * 2 - 1; return 1 - part * part; };
    for (const tile of b.tiles) {
      const own = b.random();
      const cloth = cover(tile, `inset:-1px;background:${colors[tile.col % colors.length]!}`, '<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 0 L40 40 M40 0 L0 40" stroke="#00000022" stroke-width="3"/></svg>');
      const at = weaves + ((tile.y - top) / height) * 400;
      track(cloth, [[at, { o: 0 }], [at + 220, { o: 1 }]]);
      const down = sagAt(tile.x) * deep;
      const low = 0.500 + ((tile.y - top) / height) * 0.500;
      const lean = ((left + width / 2 - tile.x) / width) * 34;
      const swing = (part: number) => ({ x: part * width * 0.045 * low, y: down * low });
      const side = 1;
      const goes = tips + ((right - tile.x) / width) * 420 + own * 120;
      // Down in the middle; a swing, quite pleasant; and then somebody at the end wanted to see something.
      track(tile.el, [[sags, { x: 0, y: 0, r: 0 }, IN], [sags + 260, { y: down * low * 1.250, r: lean * low }, SOFT], [sags + 460, { y: down * low * 0.850 }, SOFT], [sags + 640, { ...swing(0) }, SOFT], [sags + 1000, swing(1), SOFT], [sags + 1450, swing(-1), SOFT], [sags + 1900, swing(1), SOFT], [tips - 60, swing(0), IN], [goes, { x: width * 0.080, y: down * low + ((tile.x - left) / width) * height * 0.140, r: lean * low + 14 }, IN], [goes + 750 + own * 120, { x: side * (width * 0.300 + own * width * 0.300), y: b.view.height - tile.y + b.size * 2, r: 140 + own * 260 }]]);
    }
    for (const side of [-1, 1]) {
      const long = Math.max(60, top + 30);
      const rope = b.prop(`<svg viewBox="0 0 40 200" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0 V200" stroke="#6c4818" stroke-width="9"/><path d="M20 0 V200" stroke="#e0b870" stroke-width="5.500" stroke-dasharray="9 4"/></svg>`, side < 0 ? left + 4 : right - 4, top - long / 2 + 4, 18, long);
      rope.style.zIndex = '6';
      rope.style.transformOrigin = '50% 0';
      track(rope, [[sags - 300, { y: -long, sy: 1 }, OUT], [sags - 40, { y: 0 }], ...(side > 0 ? [[tips - 60, { sy: 1 }, IN] as Key, [tips + 40, { sy: 1.250 }] as Key, [tips + 100, { sy: 1, r: 0 }, OUT] as Key, [tips + 260, { sy: 0.500, r: -20 }, SOFT] as Key, [tips + 600, { sy: 0.800, r: 14 }, SOFT] as Key] : [[tips + 100, { r: 0 }, SOFT] as Key, [tips + 420, { r: 5 }, SOFT] as Key, [tips + 760, { r: -4 }, SOFT] as Key]), [4500, { r: 0 }, IN], [4900, { y: -long * 1.300 }]]);
    }
    b.say('twang', sags + 240, tips + 60);
    b.say('squeak', sags + 1000, sags + 1450, sags + 1900);
    b.say('tok', tips + 700, tips + 900, tips + 1100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.sky('linear-gradient(#8cd8f0, #f4f8d0)');
    p.prop(hills('#74b85c', '#a0d080'), mid, w, h * 0.300);
    const span = Math.min(w * 0.900, h * 1.080);
    const hang = p.floor - h * 0.400;
    const trunk = svg('0 0 60 200', '<path d="M16 200 C22 150 18 80 22 0 H40 C40 80 40 150 48 200 Z" fill="#8c6440" stroke="#3c2410" stroke-width="3" stroke-linejoin="round"/><path d="M28 40 q4 10 0 22 M34 100 q-4 12 0 24" fill="none" stroke="#5c3c20" stroke-width="3" stroke-linecap="round"/>');
    for (const side of [-1, 1]) { const tree = p.prop(trunk, mid + side * span * 0.470, h * 0.260, h * 0.866, p.floor - h * 0.020); tree.style.zIndex = '2'; }
    const crown = svg('0 0 160 90', '<path d="M18 72 C-4 58 8 32 30 34 C34 8 74 2 88 20 C108 4 142 16 136 42 C158 52 148 80 124 76 C102 92 46 92 18 72 Z" fill="#5cac4c" stroke="#24541c" stroke-width="3"/><path d="M46 46 q8 -8 16 0 M84 38 q8 -8 16 0 M72 62 q8 -8 16 0 M108 56 q6 -7 13 0" fill="none" stroke="#94d874" stroke-width="3.600" stroke-linecap="round"/>');
    for (const side of [-1, 1]) { const top = p.prop(crown, mid + side * span * 0.450, h * 0.620, h * 0.349, p.floor - h * 0.620); top.style.zIndex = '7'; track(top, range(7, (one): Key => [one * 1600, { r: (one % 2 ? 1 : -1) * side * 0.900 }, SOFT])); }
    // The bough: it looks as if it would hold.
    const [climbs, breaks, lands] = [6500, 7600, 8050];
    const bough = p.prop(svg('0 0 200 40', '<path d="M4 24 C60 8 130 10 196 20 L196 32 C130 24 60 24 4 34 Z" fill="#8c6440" stroke="#3c2410" stroke-width="3" stroke-linejoin="round"/><path d="M150 14 L158 2 M100 11 L94 0" stroke="#3c2410" stroke-width="5" stroke-linecap="round"/><ellipse cx="160" cy="2" rx="8" ry="4" fill="#5cac4c" stroke="#24541c" stroke-width="2"/>'), mid + span * 0.200, span * 0.500, span * 0.100, p.floor - h * 0.730);
    bough.style.zIndex = '6';
    bough.style.transformOrigin = '100% 60%';
    track(bough, [[climbs + 400, { r: 0 }, SOFT], [breaks - 200, { r: -3 }], [breaks - 120, { r: -4 }, IN], [breaks + 200, { r: -62 }, OUT], [breaks + 420, { r: -54 }, SOFT], [breaks + 650, { r: -59 }]]);
    const wide = span * 0.900;
    const net = (front: boolean) => `<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">${front
      ? '<path d="M44 26 C90 84 210 84 256 26 C214 104 86 104 44 26 Z" fill="#e8604c" stroke="#5c1810" stroke-width="3" stroke-linejoin="round"/><path d="M66 48 C110 92 190 92 234 48" fill="none" stroke="#fff0d0" stroke-width="5"/>'
      : '<path d="M2 4 L44 26 M2 4 L50 34 M298 4 L256 26 M298 4 L250 34" stroke="#6c4818" stroke-width="3"/><path d="M44 26 C100 58 200 58 256 26 C210 88 90 88 44 26 Z" fill="#b83c30" stroke="#5c1810" stroke-width="3" stroke-linejoin="round"/>'}</svg>`;
    const back = p.prop(net(false), mid, wide, h * 0.300, hang + h * 0.290);
    const front = p.prop(net(true), mid, wide, h * 0.300, hang + h * 0.290);
    back.style.zIndex = '3';
    front.style.zIndex = '5';
    const tries = 7;
    const each = 850;
    const at = (one: number) => 350 + one * each;
    // What the hammock does, seven times. It has nothing against anybody.
    const moves = (from: number, one: number): Key[] => ([
      [[from + 250, { sy: 1 }, SOFT], [from + 420, { sy: 1.060 }, SOFT], [from + 700, { sy: 1 }]],
      [[from + 260, { sy: 1 }, OUT], [from + 380, { sy: 1.350 }, SOFT], [from + 560, { sy: 0.850 }, SOFT], [from + 760, { sy: 1 }]],
      [[from + 260, { sy: 1 }, 'linear'], [from + 340, { sy: 0.050 }, 'linear'], [from + 420, { sy: -1 }, 'linear'], [from + 500, { sy: 0.050 }, 'linear'], [from + 580, { sy: 1 }]],
      [[from + 200, { x: 0 }, SOFT], [from + 380, { x: -h * 0.030 }, SOFT], [from + 620, { x: h * 0.030 }, SOFT], [from + 800, { x: 0 }]],
      [[from + 260, { sy: 1 }, OUT], [from + 420, { sy: 1.450 }, IN], [from + 500, { sy: 0.700 }, SOFT], [from + 700, { sy: 1 }]],
      [[from + 200, { x: 0 }, OUT], [from + 300, { x: h * 0.060 }, SOFT], [from + 560, { x: -h * 0.040 }, SOFT], [from + 800, { x: 0 }]],
      [[from + 300, { sy: 1 }, SOFT], [from + 440, { sy: 0.300 }, SOFT], [from + 620, { sy: 0.300 }, OUT], [from + 780, { sy: 1 }]],
    ] as readonly (readonly Key[])[])[one]!.slice();
    const pose: Key[] = range(tries, (one) => moves(at(one), one)).flat();
    const rest: Key[] = [[lands, { sy: 1, x: 0 }, OUT], [lands + 130, { sy: 1.450 }, SOFT], [lands + 330, { sy: 0.920 }, SOFT], [lands + 520, { sy: 1.080 }], ...range(4, (one): Key => [lands + 850 + one * 360, { x: (one % 2 ? 1 : -1) * h * 0.012 }, SOFT])];
    for (const part of [back, front]) { part.style.transformOrigin = '50% 4%'; track(part, [...pose, ...rest]); }
    const size = h * 0.250;
    const ground = p.floor - h * 0.030;
    const seat = hang + h * 0.230 - ground;
    const home = -span * 0.300;
    const other = span * 0.280;
    const cat = p.prop(sideSvg(0), mid, size, size * 0.600, ground);
    cat.style.zIndex = '4';
    cat.style.transformOrigin = '50% 60%';
    const lines: readonly (readonly Key[])[] = [
      // Over it.
      [[at(0), { x: home, y: 0, sx: 1, r: 0 }, OUT], [at(0) + 280, { x: 0, y: seat - h * 0.190, r: 0 }, IN], [at(0) + 560, { x: other, y: 0, r: 30 }, OUT], [at(0) + 680, { r: 0 }]],
      // Through it.
      [[at(1), { x: other, sx: -1 }, OUT], [at(1) + 160, { x: 0, y: seat - h * 0.150 }, IN], [at(1) + 330, { y: seat + h * 0.030 }], [at(1) + 500, { y: 0, r: 0 }, OUT], [at(1) + 620, { sy: 0.700 }, SOFT], [at(1) + 760, { sy: 1 }]],
      // Round it, twice.
      [[at(2), { x: 0, y: 0 }, OUT], [at(2) + 200, { y: seat, r: 0 }, 'linear'], [at(2) + 640, { r: -720 }, IN], [at(2) + 800, { x: home, y: 0 }]],
      // Under it.
      [[at(3), { x: home, sx: 1, r: -720 }, OUT], [at(3) + 180, { x: 0, y: seat + h * 0.080, r: -540 }], [at(3) + 620, { y: seat + h * 0.080 }, IN], [at(3) + 800, { y: 0, r: -540 }]],
      // High above it.
      [[at(4), { x: 0, y: 0, r: -720 }, OUT], [at(4) + 170, { y: seat - h * 0.120 }, IN], [at(4) + 400, { y: seat + h * 0.050 }, OUT], [at(4) + 640, { y: -h * 1.050, r: -360 }], [at(4) + 660, { x: other }, IN], [at(4) + 845, { y: 0, r: 0 }]],
      // Beside it, at a run.
      [[at(5), { x: other, y: 0, sx: -1, r: 0 }, IN], [at(5) + 230, { x: h * 0.090, y: seat + h * 0.060 }, OUT], [at(5) + 420, { x: h * 0.200, y: seat - h * 0.020, r: 90 }, IN], [at(5) + 700, { x: other, y: 0, r: 0 }]],
      // And in it, all of it, like a sausage in a roll.
      [[at(6), { x: other }, OUT], [at(6) + 230, { x: 0, y: seat - h * 0.080 }, IN], [at(6) + 330, { y: seat + h * 0.010 }], [at(6) + 640, { y: seat + h * 0.010 }, IN], [at(6) + 830, { x: h * 0.060, y: 0 }]],
    ];
    track(cat, [...lines.flat().map(([time, move, ease]): Key => (ease ? [time, move, ease] : [time, move])), [climbs - 100, { x: h * 0.060, sx: 1 }, OUT], [climbs + 250, { x: span * 0.440, y: 0, r: 0 }, SOFT], [climbs + 330, { r: -90 }, SOFT], [climbs + 750, { y: -h * 0.660 }, SOFT], [climbs + 800, { r: 0, sx: -1 }, OUT], [breaks - 150, { x: span * 0.080, y: -h * 0.690, o: 1 }], [breaks - 149, { o: 0 }]]);
    const falls = p.prop(catSitSvg(0, 'scared', 'flat'), mid + span * 0.060, size * 0.700, size * 0.900, ground - h * 0.690);
    falls.style.zIndex = '4';
    falls.style.transformOrigin = '50% 50%';
    track(falls, [[breaks - 150, { o: 0 }], [breaks - 149, { o: 1 }], [breaks, { y: 0, r: 0 }, IN], [lands, { y: seat + h * 0.690, x: -span * 0.060, r: -200, o: 1 }], [lands + 1, { o: 0 }]]);
    const asleep = p.prop(curledCat(0), mid, size * 1.050, size * 0.525, ground + seat - h * 0.005);
    asleep.style.zIndex = '4';
    track(asleep, [[lands, { o: 0, y: 0 }], [lands + 1, { o: 1 }, OUT], [lands + 130, { y: h * 0.110 }, SOFT], [lands + 330, { y: -h * 0.020 }, SOFT], [lands + 520, { y: h * 0.020 }], ...range(4, (one): Key => [lands + 850 + one * 360, { x: (one % 2 ? 1 : -1) * h * 0.012 }, SOFT])]);
    for (const one of range(9, (index) => index)) { const leaf = p.prop('<svg viewBox="0 0 30 20" aria-hidden="true"><path d="M2 10 C8 0 22 0 28 10 C22 20 8 20 2 10 Z M2 10 H22" fill="#7cc85c" stroke="#24541c" stroke-width="1.800"/></svg>', mid + ((one * 0.755) % 1 - 0.400) * span * 0.700, h * 0.050, h * 0.033, p.floor - h * 0.060); leaf.style.zIndex = '8'; const from = breaks + one * 60; track(leaf, [[from - 1, { y: -h * 0.680, o: 0 }], [from, { o: 1 }, SOFT], [from + 700, { y: -h * 0.450, x: h * 0.060, r: 90 }, SOFT], [from + 1300, { y: -h * 0.200, x: -h * 0.040, r: 0 }, SOFT], [Math.min(9990, from + 1900), { y: 0, x: h * 0.020, r: 60 }]]); }
    p.say('hop', ...range(tries, (one) => at(one) + 40));
    p.say('twang', at(1) + 340, at(4) + 420, lands);
    p.say('thud', at(1) + 500, at(3) + 800, at(4) + 840);
    p.say('spin', at(2) + 250);
    p.voice('meow3', at(4) + 500, 1.200);
    p.say('crackle', breaks - 60);
    p.voice('purr', lands + 800);
  }],
  show: { shapes: ['leaf', 'dot', 'heart'], colors: ['#e8604c', '#fff0d0', '#3ca4a0', '#7cc85c'] },
};
export default day;
