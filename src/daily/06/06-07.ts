/** Chocolate Ice Cream Day: the board melts from the top, and drips off the bottom edge; a scoop is set on a scoop on a scoop, the cone leans, and a tongue meets it on time. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catGrip, catSitSvg, sitShoulder } from '../../ui/pets';

const CHOC = '#7c4a30';
const DEEP = '#4c2814';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height, bottom } = b.box;
    const [melts, gone] = [1300, 4700];
    // Frozen through: every square is a square of ice cream, for a moment.
    for (const tile of b.tiles) {
      const at = 150 + (tile.row + tile.col) * 22;
      const ice = cover(tile, `inset:-1.500px;background:linear-gradient(135deg, #94603f, ${CHOC} 60%, #6a3c24);box-shadow:inset 2px 2px 0 #b08060, inset -2px -2px 0 ${DEEP}`);
      track(ice, [[at, { o: 0 }], [at + 260, { o: 1 }]]);
      // Each column has its own mind; the top goes first and takes the rest with it.
      const lag = 260 * Math.sin(tile.col * 1.300) + 160 * Math.sin(tile.col * 2.900);
      const goes = melts + ((tile.y - top) / height) * (gone - melts - 900) + lag + 260;
      const floor = bottom - tile.y;
      track(tile.el, [[goes - 300, { y: 0, sy: 1, sx: 1 }, IN], [goes, { y: b.size * 0.240, sy: 0.800, sx: 1.040 }, IN], [goes + 360, { y: Math.min(floor, b.size * 1.700), sy: 0.420, sx: 1.100 }, IN], [goes + 620, { y: Math.min(floor + b.size * 0.200, b.size * 3.200), sy: 0.120, o: 1 }], [goes + 640, { o: 0 }]]);
    }
    // What was the top edge comes down as a wave, and what is under the bottom edge hangs down in drips.
    const runs = Math.max(9, b.cols);
    const step = width / runs;
    const wave = b.prop(`<svg viewBox="0 0 ${runs * 20} 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 ${range(runs, (one) => `q10 ${one % 3 === 1 ? -26 : one % 3 ? -12 : -18} 20 0`).join(' ')} V60 H0 Z" fill="${CHOC}"/><path d="M0 20 ${range(runs, (one) => `q10 ${one % 3 === 1 ? -26 : one % 3 ? -12 : -18} 20 0`).join(' ')}" fill="none" stroke="#a87454" stroke-width="3"/></svg>`, b.mid.x, top, width * 1.010, b.size * 1.600);
    wave.style.zIndex = '5';
    track(wave, [[melts - 200, { o: 0, y: 0 }], [melts, { o: 1 }, SOFT], [gone, { y: height, sy: 1 }, IN], [gone + 250, { sy: 0.100, o: 1 }], [gone + 260, { o: 0 }]]);
    for (const one of range(runs, (each) => each)) {
      const x = left + (one + 0.500) * step;
      const thick = step * (0.720 + (one % 3) * 0.100);
      const long = height * (0.060 + ((one * 7) % 5) * 0.028);
      const drip = b.prop(`<div style="position:absolute;inset:0;background:linear-gradient(90deg, ${CHOC}, #94603f 40%, ${CHOC});border-radius:0 0 999px 999px"></div>`, x, bottom + long / 2 - 2, thick, long);
      drip.style.transformOrigin = '50% 0';
      drip.style.zIndex = '4';
      const at = melts + ((one * 11) % 7) * 160;
      track(drip, [[at, { sy: 0 }, OUT], [at + 1300, { sy: 1 }, SOFT], [at + 1900, { sy: 0.800 }, SOFT], [gone - 200, { sy: 1.200 }, IN], [gone + 420, { sy: 0, o: 1 }]]);
      for (const more of range(3, (each) => each)) {
        const falls = at + 800 + more * 860 + ((one * 5) % 4) * 90;
        if (falls > gone + 300) continue;
        const drop = b.prop(svg('0 0 20 28', `<path d="M10 1 C13 9 18 13 18 18.500 C18 24 14 27 10 27 C6 27 2 24 2 18.500 C2 13 7 9 10 1 Z" fill="${CHOC}" stroke="${DEEP}" stroke-width="1.600"/>`), x, bottom + long * 0.900, thick * 0.620, thick * 0.870);
        drop.style.zIndex = '4';
        track(drop, [[falls, { o: 1, s: 0.200, y: 0 }, OUT], [falls + 220, { s: 1 }, IN], [falls + 800, { y: b.view.height - bottom + 40 }]]);
      }
    }
    b.say('crackle', 300);
    b.say('bubble', ...range(8, (one) => melts + 500 + one * 420));
    b.say('splash', gone);
    b.voice('meow3', 1500, 1, 0.350);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#ffe4b8, #fff6e4)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('', mid, w, h * 0.160).style.background = '#e8b890';
    p.prop('', mid, w, h * 0.500, p.floor - h * 0.300).style.background = `repeating-linear-gradient(90deg, #ffffff70 0 ${(h * 0.080).toFixed(0)}px, #ff9c9c30 ${(h * 0.080).toFixed(0)}px ${(h * 0.160).toFixed(0)}px)`;
    // The cat has the cone. It has had it for a while, and nobody has told it to stop.
    const coat = catCoat(5);
    const tall = h * 0.340;
    const catX = mid - h * (phone ? 0.140 : 0.180);
    const foot = p.floor - h * 0.040;
    const hand: readonly [number, number] = [45, 38];
    const cone = '<path d="M36 14 H54 L46 42 H44 Z" fill="#e8b060" stroke="#7a4c14" stroke-width="1.500" stroke-linejoin="round"/><path d="M39 14 L49 32 M45 14 L51 24 M51 14 L41 32 M45 14 L38 24" stroke="#b07c30" stroke-width="0.900"/>';
    const cat = p.prop(catSitSvg(5, 'happy', 'up', { front: 'left' }).replace(/<\/svg>$/, `${catArm(coat, sitShoulder(1), hand)}${cone}${catGrip(coat, sitShoulder(1), hand)}</svg>`), catX, tall * 0.780, tall, foot);
    const base = { x: catX + ((45 - 25) / 64) * tall, y: foot - ((64 - 13) / 64) * tall };
    const count = 6;
    const ball = h * 0.125;
    const [first, each] = [900, 760];
    const placed = (one: number) => first + one * each;
    // How far the tower leans while it grows: to the right, to the right, and further to the right.
    const tower = p.prop('', base.x, ball, ball, base.y);
    tower.style.transformOrigin = '50% 100%';
    const COLORS = ['#7c4a30', '#8c5438', '#6c3c24', '#94603f', '#74442c', '#5c3018'];
    const lean = (one: number) => [0, 3, -4, 8, 15, 27][one]!;
    const meets = placed(count - 1) + 1050;
    const sway: Key[] = [[first, { r: 0 }, SOFT]];
    for (const one of range(count, (each_) => each_)) sway.push([placed(one), { r: one ? lean(one - 1) * 0.900 : 0 }, OUT], [placed(one) + 320, { r: lean(one) * 1.150 }, SOFT], [placed(one) + 620, { r: lean(one) }, one === count - 1 ? IN : SOFT]);
    track(tower, [...sway, [meets, { r: 38 }, OUT], [meets + 420, { r: 20 }, SOFT], [meets + 800, { r: 22 }, SOFT], [meets + 1250, { r: -4 }, SOFT], [meets + 1600, { r: 2 }, SOFT], [meets + 1850, { r: 0 }]]);
    const eats = meets + 2100;
    for (const one of range(count, (each_) => each_)) {
      const scoop = document.createElement('div');
      scoop.style.cssText = `position:absolute;left:0;bottom:${(one * 62).toFixed(0)}%;width:100%;height:100%;transform-origin:50% 100%`;
      scoop.innerHTML = svg('0 0 60 58', `<path d="M5 34 C2 14 14 3 30 3 C46 3 58 14 55 34 C58 46 48 44 44 49 C40 56 34 47 30 51 C24 57 20 47 15 50 C8 51 2 44 5 34 Z" fill="${COLORS[one]!}" stroke="#341808" stroke-width="2.400" stroke-linejoin="round"/><path d="M14 22 C16 14 22 10 29 9" fill="none" stroke="#ffffff70" stroke-width="4" stroke-linecap="round"/>${one === count - 1 ? '<circle cx="30" cy="0" r="7.500" fill="#e8304c" stroke="#5c0c1c" stroke-width="2"/><path d="M30 -7 C31 -14 36 -17 41 -17" fill="none" stroke="#3c6a24" stroke-width="2.400" stroke-linecap="round"/>' : ''}`);
      tower.append(scoop);
      const at = placed(one);
      // From the top down, and each with one lick.
      const licked = eats + (count - 1 - one) * 260;
      track(scoop, [[at - 380, { y: -h * 0.900, o: 1 }, IN], [at, { y: 0, sy: 0.760, sx: 1.120 }, OUT], [at + 140, { sy: 1.060, sx: 0.970 }, SOFT], [at + 280, { sy: 1, sx: 1 }], [licked, { s: 1 }, IN], [licked + 200, { s: 0.100, x: ball * 0.500, o: 1 }], [licked + 210, { o: 0 }]]);
      p.say('bubble', at);
    }
    track(cat, range(12, (one): Key => [900 + one * 760, { r: 0, sy: one % 2 ? 1 : 0.985 }, SOFT]));
    // A bigger cat, who only happened to be passing. Its tongue is as long as it has to be.
    const face = h * 0.520;
    const faceX = Math.min(w - face * (phone ? 0.180 : 0.420), mid + h * 0.640);
    const faceY = p.floor - h * 0.340;
    const whole = face * 1.720;
    const side = p.prop(catSitSvg(1, 'happy'), faceX, whole * 0.780, whole, faceY + (44 / 64) * whole);
    side.style.zIndex = '4';
    const out = w - faceX + face;
    track(side, [[placed(2), { x: out, r: 0 }, SOFT], [placed(2) + 900, { x: out * 0.350 }, SOFT], [placed(4), { x: out * 0.300 }, SOFT], [meets - 260, { x: 0, r: -2 }, SOFT], [meets + 800, { r: 0 }, SOFT], [eats, { r: -2 }], ...range(count, (one): Key => [eats + 130 + one * 260, { r: one % 2 ? -2 : 1 }, SOFT]), [eats + 1900, { r: 0 }, SOFT], [9900, { r: 4 }]]);
    const mouth = { x: faceX, y: faceY + face * 0.230 };
    const goal = (turn: number, up: number) => ({ x: base.x + Math.sin((turn * Math.PI) / 180) * up + ball * 0.420, y: base.y - Math.cos((turn * Math.PI) / 180) * up });
    const tongue = p.prop(`<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M100 4 H12 C-3 4 -3 20 12 20 H100 Z" fill="#ff8c9c" stroke="#a83c54" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M14 12 H100" stroke="#d8607c" stroke-width="1.800" vector-effect="non-scaling-stroke"/></svg>`, mouth.x - 50, 100, face * 0.170, mouth.y + face * 0.085);
    tongue.style.transformOrigin = '100% 50%';
    tongue.style.zIndex = '5';
    const lick = (turn: number, up: number): Key[1] => { const { x, y } = goal(turn, up); const [dx, dy] = [mouth.x - x, mouth.y - y]; return { sx: Math.hypot(dx, dy) / 100, r: (Math.atan2(dy, dx) * 180) / Math.PI }; };
    const high = ball * 0.620 * (count - 1.200);
    track(tongue, [[meets - 170, { sx: 0.020, o: 0, r: lick(38, high).r! }], [meets - 160, { o: 1 }, OUT], [meets, lick(38, high), OUT], [meets + 420, lick(20, high), SOFT], [meets + 800, lick(22, high), SOFT], [meets + 1250, lick(-4, high), SOFT], [meets + 1450, { sx: 0.020 }], [eats - 100, { sx: 0.020 }, OUT], ...range(count, (one): Key[] => [[eats + 60 + one * 260, lick(0, ball * 0.620 * (count - 0.500 - one)), IN], [eats + 200 + one * 260, { sx: 0.200 }, OUT]]).flat(), [eats + count * 260 + 100, { sx: 0.020 }], [eats + count * 260 + 110, { o: 0 }]]);
    const lost = p.prop(svg('0 0 40 40', '<path d="M20 4 V24" stroke="#5d4231" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="34" r="3.400" fill="#5d4231"/>'), catX, h * 0.080, h * 0.080, foot - tall * 1.030);
    track(lost, [[eats + count * 260 + 200, { s: 0 }, OUT], [eats + count * 260 + 420, { s: 1.200 }, SOFT], [eats + count * 260 + 540, { s: 1 }]]);
    p.voice('meow4', placed(4) + 300);
    p.say('squeak', placed(3) + 200, placed(5) + 300);
    p.voice('smack', meets);
    p.voice('smack', meets + 900, 1, 0.500);
    p.voice('smack', eats + 100, 1.100, 0.500);
    p.voice('smack', eats + 620, 1.200, 0.500);
    p.voice('smack', eats + 1140, 1.300, 0.500);
    p.voice('purr', eats + 1500, 0.800, 0.700);
  }],
  show: { shapes: ['drop', 'dot', 'heart'], colors: ['#7c4a30', '#e8b060', '#ff8c9c', '#e8304c'] },
};
export default day;
