/** Hairball Awareness Day: the board heaves, once, twice, stops, and out it comes in one damp lump; everybody runs for the rug, and it was a squeaky toy. */
import { patched, patchedBack } from '../../ui/coat-marks';
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const L = '#38303c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const TUFTS = ['#b8b0c8', '#a8a0bc', '#c8c0d4', '#9c94b0'];
/** What came out: all of last month's brushing that was not done. */
const LUMP = svg('0 0 120 90', `<path d="M14 62 C4 50 12 34 26 32 C28 16 48 10 60 18 C74 6 96 14 98 32 C112 36 116 56 104 64 C98 80 76 84 62 78 C44 86 20 80 14 62 Z" fill="#b0a8c4" ${S}/><path d="M26 58 C24 40 48 34 58 46 C68 58 48 70 40 58 C36 48 58 26 78 36 C96 46 84 66 68 62 M34 34 C48 22 72 22 88 38 M92 52 C88 68 60 76 46 70" fill="none" stroke="#7c7494" stroke-width="3" stroke-linecap="round"/><path d="M12 48 L2 42 M30 30 L22 16 M62 17 L64 4 M94 24 L106 14 M108 54 L118 54 M84 78 L90 88 M36 76 L30 86" ${S} stroke-width="2.200"/><path d="M50 44 l14 -5 l5 14 l-14 5 Z M76 50 l11 3 l-3 11 l-11 -3 Z M34 50 l9 -4 l4 9 l-9 4 Z" fill="#8a7458" stroke="${L}" stroke-width="2"/><path d="M56 24 C62 20 70 20 76 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.800"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    // Up from the bottom it comes, and sinks back; higher, and sinks back. And then nothing. That is the worst part.
    const heaves = [[250, 1000, 0.500], [1150, 2050, 0.850]] as const;
    const [last, spits, lands, hooks] = [2950, 3500, 3900, 4450];
    const steps = 8;
    const goal = { x: b.mid.x, y: b.box.top + height * 0.420 };
    const size = Math.min(width * 0.420, height * 0.300);
    for (const tile of b.tiles) {
      const own = b.random();
      const part = (bottom - tile.y) / height;
      const keys: Key[] = [];
      for (const [from, till, high] of heaves) {
        for (const step of range(steps + 1, (index) => index)) {
          const way = step / steps;
          const front = Math.sin(Math.PI * way) * high;
          const bulge = Math.exp(-(((part - front) / 0.170) ** 2)) * Math.sin(Math.PI * way);
          keys.push([from + (till - from) * way, { x: tile.dx * 0.180 * bulge, y: -b.size * 0.450 * bulge, s: 1 + 0.140 * bulge }, 'linear']);
        }
      }
      const fluff = cover(tile, `inset:-7%;border-radius:42% 50% 46% 54%;background:${TUFTS[(tile.row * 3 + tile.col) % 4]!}`, svg('0 0 60 60', '<path d="M10 40 C10 14 48 10 48 32 C48 48 22 48 24 34 C26 24 40 26 38 34" fill="none" stroke="#7c7494" stroke-width="4" stroke-linecap="round"/>'));
      const at = last + 60 + own * 240;
      track(fluff, [[at, { o: 0 }], [at + 130, { o: 1 }]]);
      const turn = own * Math.PI * 2;
      const away = Math.sqrt((tile.row * 0.755 + tile.col * 0.570) % 1) * size * 0.400;
      keys.push([last, { x: 0, y: 0, s: 1, r: 0 }, IN], [spits + own * 60, { x: goal.x + Math.cos(turn) * away - tile.x, y: goal.y + Math.sin(turn) * away * 0.750 - tile.y, s: Math.min(1, (size * 0.230) / b.size), r: (own - 0.500) * 300, o: 1 }], [spits + 100, { o: 1 }], [spits + 101, { o: 0 }]);
      track(tile.el, keys);
    }
    const lump = b.prop(LUMP, goal.x, goal.y, size, size * 0.750);
    lump.style.zIndex = '6';
    lump.style.transformOrigin = '50% 100%';
    const down = bottom - goal.y - size * 0.375;
    const away = b.view.width - goal.x + size * 1.200;
    const slide = range(4, (one): Key => [hooks + 260 + one * 180, { x: (away * (one + 1)) / 5, sx: one % 2 ? 1.080 : 0.950 }, 'linear']);
    track(lump, [[spits + 60, { o: 0, s: 0.800 }], [spits + 100, { o: 1, s: 1 }, IN], [lands, { y: down }], [lands + 70, { sy: 0.550, sx: 1.350 }, OUT], [lands + 220, { sy: 1.120, sx: 0.930 }, SOFT], [lands + 340, { sy: 0.940, sx: 1.050 }, SOFT], [lands + 440, { sy: 1, sx: 1 }], [hooks + 80, { x: 0 }, SOFT], ...slide, [hooks + 980, { x: away }]]);
    // Nobody saw that. A paw comes round the edge and sees to it that nobody did.
    const coat = catCoat(0);
    const limb = 'M900 40 C600 20 260 66 46 34';
    const arm = b.prop(svg('0 0 120 70', `<path d="${limb}" fill="none" stroke="${coat.line}" stroke-width="36"/><path d="${limb}" fill="none" stroke="${coat.fur}" stroke-width="30"/><path d="${limb}" fill="none" stroke="${coat.mark}" stroke-width="30" stroke-dasharray="8 26"/><path d="M52 12 C40 2 28 6 28 14 C16 10 8 18 14 26 C4 30 6 42 18 43 C20 54 38 58 48 50 C62 48 66 22 52 12 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3"/><path d="M29 15 L38 22 M15 27 L28 30 M19 43 L30 39" stroke="${coat.line}" stroke-width="2.800" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), goal.x + size * 0.560, bottom - size * 0.420, size * 0.800, size * 0.467);
    arm.style.zIndex = '7';
    track(arm, [[lands + 200, { o: 0, x: away }], [lands + 201, { o: 1 }, OUT], [hooks, { x: size * 0.100, y: -size * 0.200 }, IN], [hooks + 80, { x: 0, y: 0 }, SOFT], ...slide.map(([at, pose]): Key => [at, { x: pose.x! }, 'linear']), [hooks + 980, { x: away }]]);
    const wet = b.prop(`<div style="position:absolute;inset:0;border-radius:50%;background:#8c9cb4"></div>`, goal.x, bottom - 3, size * 0.900, size * 0.090);
    wet.style.zIndex = '5';
    track(wet, [[lands, { o: 0, sx: 0.500 }, OUT], [lands + 250, { o: 0.450, sx: 1 }], [hooks + 600, { o: 0.450 }], [5450, { o: 0 }]]);
    b.say('servo', 450, 1400);
    b.say('tok', 700, 1650, 1850);
    b.voice('meow3', last, 0.700, 0.300);
    b.say('splash', spits + 40);
    b.say('stomp', lands);
    b.say('swish', hooks + 250);
  }],
  win: [9800, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#e8d8c4 0 72%, #a87c5c 72.300%, #94684c)');
    const [hup, freeze, runs, stand, turns, squeaks] = [900, 2500, 3300, 4300, 5700, 6300];
    const wall = p.floor * 0.720;
    const lamp = p.prop(svg('0 0 60 160', `<path d="M30 50 V152 M14 154 H46" ${S} fill="none" stroke-width="5"/><path d="M16 6 H44 L56 50 H4 Z" fill="#f4c46c" ${S}/>`), phone ? w * 0.120 : mid - h * 0.900, h * 0.200, h * 0.533, wall + h * 0.040);
    lamp.style.zIndex = '1';
    const picture = p.prop(svg('0 0 100 80', `<path d="M4 4 H96 V76 H4 Z" fill="#fff8ec" stroke="#8c6444" stroke-width="7"/><path d="M34 60 C24 52 26 34 32 24 L40 32 H60 L68 24 C74 34 76 52 66 60 Z" fill="#8c84a4"/>`), phone ? w * 0.680 : mid + h * 0.560, h * 0.300, h * 0.240, wall - h * 0.260);
    picture.style.zIndex = '1';
    // The rug. It is new.
    const rw = phone ? w * 0.660 : h * 1.050;
    const ground = p.floor - h * 0.060;
    const rug = p.prop(`<svg viewBox="0 0 300 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M30 4 H270 L296 56 H4 Z" fill="#c45c5c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M42 12 H258 L276 48 H24 Z" fill="none" stroke="#fce4b4" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M150 16 L200 30 L150 44 L100 30 Z" fill="#fce4b4"/></svg>`, mid, rw, h * 0.170, p.floor - h * 0.010);
    rug.style.zIndex = '2';
    const cs = h * (phone ? 0.330 : 0.400);
    // It has its back to us, and its shoulders go up and down. Everyone who has a cat knows this back.
    const own = catCoat(5);
    const behind = p.prop(svg('0 0 60 76', `<path d="M42 66 C56 70 58 56 50 50" fill="none" stroke="${own.line}" stroke-width="8" stroke-linecap="round"/><path d="M42 66 C56 70 58 56 50 50" fill="none" stroke="${own.marks?.tail ?? own.fur}" stroke-width="4.600" stroke-linecap="round"/><path d="M30 26 C46 28 52 50 48 72 H12 C8 50 14 28 30 26 Z" fill="${own.fur}" stroke="${own.line}" stroke-width="2.200"/>${patched('M30 26 C46 28 52 50 48 72 H12 C8 50 14 28 30 26 Z', own.marks?.top, `stroke="${own.line}" stroke-width="2.200"`, 'translate(5 -28) scale(0.5)')}<path d="M16 22 L14 4 L25 11 H35 L46 4 L44 22 C46 34 38 39 30 39 C22 39 14 34 16 22 Z" fill="${own.fur}" stroke="${own.line}" stroke-width="2.200" stroke-linejoin="round"/>${patchedBack('M16 22 L14 4 L25 11 H35 L46 4 L44 22 C46 34 38 39 30 39 C22 39 14 34 16 22 Z', own.marks, `stroke="${own.line}" stroke-width="2.200" stroke-linejoin="round"`, [30, 24, 16, 16])}`), mid, cs * 0.760, cs * 0.963, ground);
    behind.style.zIndex = '4';
    const heave = (from: number, count: number): Key[] => range(count, (one): Key[] => [[from + one * 420, { sy: 1, sx: 1, y: 0 }, IN], [from + one * 420 + 170, { sy: 0.820, sx: 1.110 }, OUT], [from + one * 420 + 330, { sy: 1.070, sx: 0.950 }, SOFT]]).flat();
    track(behind, [...heave(hup, 3), [freeze - 200, { sy: 1, sx: 1 }], ...heave(freeze + 500, 6), [turns, { sy: 1, sx: 1, o: 1 }, IN], [turns + 140, { sx: 0.050 }], [turns + 141, { o: 0 }]]);
    const toy = p.prop(svg('0 0 80 70', `<path d="M12 44 C10 62 66 66 70 46 C78 44 78 32 70 30 C62 40 50 38 46 34 C52 24 46 8 32 8 C18 8 14 22 20 32 C14 34 12 38 12 44 Z" fill="#fcd44c" ${S}/><path d="M17 20 L3 24 L16 30 Z" fill="#f08c3c" ${S}/><circle cx="29" cy="20" r="3.200" fill="${L}"/><path d="M38 46 C44 54 56 52 60 44" fill="none" ${S}/>`), mid, cs * 0.420, cs * 0.368, ground + h * 0.020);
    toy.style.zIndex = '6';
    const presses = [squeaks, squeaks + 500, squeaks + 1000, squeaks + 1500, squeaks + 2000, squeaks + 2500];
    track(toy, [[turns + 140, { o: 0 }], [turns + 141, { o: 1 }], ...presses.flatMap((at): Key[] => [[at, { sy: 1, sx: 1 }, IN], [at + 90, { sy: 0.520, sx: 1.250 }, OUT], [at + 260, { sy: 1.100, sx: 0.960 }, SOFT], [at + 360, { sy: 1, sx: 1 }]])]);
    const front = p.prop(catSitSvg(5, 'happy'), mid, cs * 0.750, cs * 0.960, ground);
    front.style.zIndex = '4';
    track(front, [[turns + 140, { o: 0, sx: 0.050 }], [turns + 141, { o: 1 }, OUT], [turns + 300, { sx: 1 }], ...presses.flatMap((at): Key[] => [[at - 110, { y: -h * 0.050 }, IN], [at + 60, { y: 0, sy: 0.940 }, OUT], [at + 230, { sy: 1 }]])]);
    // Everybody else. One has the newspaper, one the bucket, and one the thought that it is not going to look.
    const PAPER = `<path d="M6 46 H44 L48 60 H2 Z" fill="#f8f4e8" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M10 50 H24 M9 54 H24 M28 50 H40 M28 54 H42" stroke="#8c8890" stroke-width="1.500"/>`;
    const BUCKET = `<path d="M10 44 H40 L36 62 H14 Z" fill="#6c9cc4" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M10 44 C10 41 40 41 40 44 C40 47 10 47 10 44 Z" fill="#a4c8e4" stroke="${L}" stroke-width="1.300"/>`;
    const crowd = phone ? [[1, 0.110, -0.310, PAPER], [2, 0.890, 0.310, BUCKET]] as const : [[1, -0.880, -0.440, PAPER], [2, 0.880, 0.440, BUCKET], [0, -1.250, -0.760, ''], [4, 1.250, 0.760, '']] as const;
    for (const [one, [paint, home, by, thing]] of crowd.entries()) {
      const at = phone ? w * home : mid + h * home;
      const near = phone ? mid + w * by : mid + h * by;
      const foot = ground - (one % 2) * h * 0.020 + h * 0.030;
      const make = (mood: 'calm' | 'scared' | 'happy', held: string) => { const el = p.prop(catSitSvg(paint, mood).replace(/<\/svg>$/, `${held}</svg>`), at, cs * 0.780, cs, foot); el.style.zIndex = '5'; return el; };
      const [calm, wide, glad] = [make('happy', ''), make('scared', ''), make('happy', '')];
      const rush = make('scared', thing);
      const hops = 5;
      const go = runs + one * 90;
      const swapped = go + 60;
      const relief = squeaks + 250 + one * 130;
      track(calm, [[0, { o: 1 }], [900, { r: 2 }, SOFT], [1800, { r: -2 }, SOFT], [freeze, { r: 0 }], [freeze + 1, { o: 0 }]]);
      track(wide, [[freeze, { o: 0 }], [freeze + 1, { o: 1, sy: 1.080 }, OUT], [freeze + 200, { sy: 1 }], [swapped, { o: 1 }], [swapped + 1, { o: 0 }]]);
      track(rush, [[swapped, { o: 0 }], [swapped + 1, { o: 1 }, 'linear'], ...range(hops, (hop): Key[] => [[go + 100 + ((stand - runs) * (hop + 0.500)) / hops, { x: ((near - at) * (hop + 0.500)) / hops, y: -h * 0.055, r: near > at ? 7 : -7 }, 'linear'], [go + 100 + ((stand - runs) * (hop + 1)) / hops, { x: ((near - at) * (hop + 1)) / hops, y: 0 }, 'linear']]).flat(), [go + 1250, { r: 0 }], [relief, { o: 1 }], [relief + 1, { o: 0 }]]);
      track(glad, [[relief, { o: 0, x: near - at }], [relief + 1, { o: 1 }], ...range(6, (shake): Key => [relief + 200 + shake * 260, { y: shake % 2 ? 0 : -h * 0.018, r: shake % 2 ? 2 : -2 }, SOFT]), [relief + 2000, { y: 0, r: 0 }]]);
      if (thing) {
        // Not needed after all, and put down.
        const put = p.prop(thing === PAPER ? svg('0 40 50 24', PAPER) : svg('8 40 34 24', BUCKET), near, cs * (thing === PAPER ? 0.700 : 0.500), cs * 0.350, foot + h * 0.010);
        put.style.zIndex = '6';
        track(put, [[relief, { o: 0, y: -cs * 0.040 }], [relief + 1, { o: 1 }, IN], [relief + 200, { y: 0 }]]);
      }
    }
    for (const at of presses) for (const side of [-1, 1]) { const mark = p.prop(svg('0 0 40 40', '<path d="M8 32 C14 26 14 18 10 10 M20 34 C28 26 28 14 22 6" fill="none" stroke="#e8745c" stroke-width="5" stroke-linecap="round"/>'), mid + side * cs * 0.380, cs * 0.150, cs * 0.150, ground - h * 0.020); mark.style.zIndex = '6'; if (side < 0) mark.style.scale = '-1 1'; track(mark, [[at, { o: 0, s: 0.600 }], [at + 60, { o: 1 }], [at + 330, { s: 1.200, o: 0 }]]); }
    p.say('tok', ...range(3, (one) => hup + 170 + one * 420), ...range(6, (one) => freeze + 670 + one * 420));
    p.say('servo', hup + 120, hup + 960, freeze + 700);
    p.say('scuttle', runs + 100, runs + 600);
    p.voice('meow4', runs, 1.200, 0.400);
    p.say('squeak', ...presses);
    p.voice('snicker', squeaks + 700, 1, 0.450);
  }],
  show: { shapes: ['paw', 'heart', 'dot'], colors: ['#fcd44c', '#b0a8c4', '#e8745c', '#fff'] },
};
export default day;
