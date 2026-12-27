/** Hug Your Cat Day: two arms close round the board, squeeze, and the tiles squirt out between them; a cat goes stiff in a hug, one paw pushing, then forgets, and hugs back. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catSitSvg, sitShoulder } from '../../ui/pets';

const KNIT = '#e0785c';
const KNIT_LINE = '#5c2414';
const SKIN = '#c88c60';
const SKIN_LINE = '#4c2c18';
const heart = '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff7a90" stroke="#8a2c44" stroke-width="1.800"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [comes, first, second] = [500, 1600, 2700];
    const thick = Math.min(height * 0.260, width * 0.420, 130);
    const long = b.view.width * 0.5 + width * 0.400;
    // Sleeves from both sides, one a little higher, a hand flat on the back of it all.
    for (const side of [-1, 1] as const) {
      const y = b.mid.y + side * thick * 0.420 + height * 0.040;
      const units = (long / thick) * 60;
      const arm = b.prop(`<div style="position:absolute;inset:0;transform:scaleX(${-side})">${svg(`0 0 ${units.toFixed(0)} 60`, `<path d="M${(units - 46).toFixed(0)} 14 C${(units - 26).toFixed(0)} 8 ${(units - 8).toFixed(0)} 10 ${(units - 3).toFixed(0)} 18 C${units.toFixed(0)} 24 ${units.toFixed(0)} 38 ${(units - 4).toFixed(0)} 44 C${(units - 12).toFixed(0)} 52 ${(units - 30).toFixed(0)} 50 ${(units - 46).toFixed(0)} 46 Z" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.400" stroke-linejoin="round"/><path d="M${(units - 18).toFixed(0)} 21 h15 M${(units - 18).toFixed(0)} 29 h17 M${(units - 18).toFixed(0)} 37 h15" stroke="${SKIN_LINE}" stroke-width="1.900" stroke-linecap="round"/><path d="M-10 4 H${(units - 52).toFixed(0)} V56 H-10 Z" fill="${KNIT}" stroke="${KNIT_LINE}" stroke-width="2.600"/><path d="M${(units - 58).toFixed(0)} 3 H${(units - 44).toFixed(0)} V57 H${(units - 58).toFixed(0)} Z" fill="#f09878" stroke="${KNIT_LINE}" stroke-width="2.400" stroke-linejoin="round"/>${range(Math.floor(units / 22) - 3, (one) => `<path d="M${one * 22 + 4} 14 q8 8 0 16 q8 8 0 16" fill="none" stroke="${KNIT_LINE}" stroke-width="1.700" opacity="0.450"/>`).join('')}`)}</div>`, b.mid.x + side * (long / 2 - width * 0.220), y, long, thick);
      arm.style.zIndex = String(side < 0 ? 6 : 7);
      const off = side * (long + width * 0.100);
      track(arm, [[comes, { x: off }, OUT], [first - 200, { x: side * width * 0.200 }, SOFT], [first + 250, { x: 0 }, SOFT], [first + 700, { x: side * width * 0.060 }, SOFT], [second - 100, { x: side * width * 0.040 }, IN], [second + 160, { x: -side * width * 0.140, sy: 1.080 }, SOFT], [4500, { x: -side * width * 0.200 }, SOFT], [4750, { sy: 1 }, IN], [5450, { x: off }]]);
    }
    for (const tile of b.tiles) {
      const near = Math.abs(tile.dy) / (height / 2);
      const up = tile.dy < 0 || (tile.dy === 0 && tile.col % 2 === 0) ? -1 : 1;
      // In at the waist first, and what was at the waist is the last to be out.
      const waist = 0.500 + 0.300 * near;
      const pops = second + 60 + (1 - near) * 1250 + b.random() * 160;
      const out = up * (b.view.height * 0.600 + b.size * 2);
      track(tile.el, [[first - 150, { x: 0, y: 0, sx: 1 }, SOFT], [first + 250, { x: -tile.dx * (1 - waist) * 0.600, sx: waist * 0.900 + 0.100, y: tile.dy * 0.050 }, SOFT], [first + 700, { x: -tile.dx * (1 - waist) * 0.420, y: tile.dy * 0.030, sx: 0.900 }, SOFT], [second - 90, { x: -tile.dx * (1 - waist) * 0.450 }, IN], [second + 50, { x: -tile.dx * (1 - waist) * 0.850, y: tile.dy * 0.120, sx: 0.720, sy: 1.100 }], [pops, { x: -tile.dx * 0.800, sx: 0.550, sy: 1.500 }, OUT], [pops + 260, { x: -tile.dx * 0.500 + (b.random() - 0.5) * b.size, y: up * (height * 0.500) - tile.dy * 1 }, OUT], [Math.min(5500, pops + 760), { x: tile.dx * (0.600 + b.random()) + (b.random() - 0.5) * width * 0.400, y: out - tile.dy * 0.200, r: up * (b.random() * 500 - 250), sx: 1, sy: 1 }]]);
    }
    b.say('squeak', first, second);
    b.say('pop', second + 160, second + 420, second + 700, second + 980, second + 1240);
    b.voice('meow3', second + 40, 1.300);
    b.voice('purr', 700);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#cfe0f0, #f0e4ec)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop(`<svg viewBox="0 0 ${phone ? 5 : 12} 8" preserveAspectRatio="none" aria-hidden="true">${range(phone ? 5 : 12, (one) => `<path d="M${one + 0.300} 0 h0.400 v8 h-0.400 Z" fill="#fff" opacity="0.450"/>`).join('')}</svg>`, mid, w, h);
    const big = Math.min(h * 0.86, w * 0.94);
    const foot = p.floor + big * 0.030;
    // Somebody, from the lap up, eyes shut already. It is their best one, and they say so every day.
    const person = p.prop(svg('0 0 120 120', `<path d="M24 122 C20 88 30 66 50 62 H70 C90 66 100 88 96 122 Z" fill="${KNIT}" stroke="${KNIT_LINE}" stroke-width="2.400" stroke-linejoin="round"/><path d="M50 50 V64 C54 70 66 70 70 64 V50 Z" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2"/><path d="M36 34 C30 60 34 72 40 76 C34 40 86 40 80 76 C88 70 90 56 84 34 C80 6 40 6 36 34 Z" fill="#3c2830" stroke="#1c1014" stroke-width="2" stroke-linejoin="round"/><path d="M42 34 C42 20 78 20 78 34 C79 50 70 58 60 58 C50 58 41 50 42 34 Z" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.200"/><path d="M42 32 C48 28 56 24 60 18 C64 24 72 28 78 32 C80 14 70 9 60 9 C50 9 40 14 42 32 Z" fill="#3c2830"/><path d="M48 38 q4 4 8 0 M64 38 q4 4 8 0" fill="none" stroke="${SKIN_LINE}" stroke-width="2" stroke-linecap="round"/><path d="M53 47 q7 7 14 0" fill="none" stroke="${SKIN_LINE}" stroke-width="2" stroke-linecap="round"/><circle cx="48" cy="45" r="3" fill="#e87c6c" opacity="0.450"/><circle cx="72" cy="45" r="3" fill="#e87c6c" opacity="0.450"/>`), mid, big, big, foot);
    const tall = big * 0.56;
    const catFoot = p.floor - big * 0.020;
    const coat = catCoat(1);
    const push = catArm(coat, sitShoulder(1), [40, 1]);
    const [squeeze, thaws, back] = [1500, 5000, 6300];
    const stiff = p.prop(catSitSvg(1, 'scared', 'flat', { front: 'left' }).replace(/<\/svg>$/, `${push}</svg>`), mid, tall * 0.780, tall, catFoot);
    const calm = p.prop(catSitSvg(1, 'calm', 'up', { front: 'left' }).replace(/<\/svg>$/, `<g class="arm">${push}</g></svg>`), mid, tall * 0.780, tall, catFoot);
    const melts = p.prop(catSitSvg(1, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${catArm(coat, sitShoulder(-1), [6, 14])}${catArm(coat, sitShoulder(1), [44, 14])}</svg>`), mid, tall * 0.780, tall, catFoot);
    // The arms that are round it, over everything.
    const arms = p.prop(svg('0 0 120 60', `<g class="hugl" style="transform-origin:26px 6px"><path d="M27 6 C16 26 24 44 62 42" fill="none" stroke="${KNIT_LINE}" stroke-width="16.500" stroke-linecap="round"/><path d="M27 6 C16 26 24 44 62 42" fill="none" stroke="${KNIT}" stroke-width="12" stroke-linecap="round"/><path d="M62 37 C70 34 78 37 78 42 C78 48 70 50 62 48 Z" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2" stroke-linejoin="round"/><path d="M71 40 h6 M71 44 h6" stroke="${SKIN_LINE}" stroke-width="1.400" stroke-linecap="round"/></g><g class="hugr" style="transform-origin:94px 6px"><path d="M93 6 C104 30 96 54 58 53" fill="none" stroke="${KNIT_LINE}" stroke-width="16.500" stroke-linecap="round"/><path d="M93 6 C104 30 96 54 58 53" fill="none" stroke="${KNIT}" stroke-width="12" stroke-linecap="round"/><path d="M58 48 C50 45 42 48 42 53 C42 59 50 61 58 59 Z" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2" stroke-linejoin="round"/><path d="M49 51 h-6 M49 55 h-6" stroke="${SKIN_LINE}" stroke-width="1.400" stroke-linecap="round"/></g>`), mid, big, big * 0.5, foot - big * 0.040);
    for (const [name, side] of [['.hugl', 1], ['.hugr', -1]] as const) arms.querySelector(name)!.animate([{ transform: `rotate(${side * 58}deg)` }, { transform: `rotate(${side * -4}deg)`, offset: 0.800 }, { transform: 'rotate(0deg)' }], { delay: squeeze - 900, duration: 1000, easing: 'ease-in-out', fill: 'both' });
    const gentle = (from: number, until: number): Key[] => { const keys: Key[] = []; for (let beat = 1; from + beat * 640 < until; beat += 1) keys.push([from + beat * 640, { sy: beat % 2 ? 1.020 : 1 }, SOFT]); return keys; };
    track(person, [[squeeze, { r: 0, sy: 1 }, SOFT], ...gentle(squeeze, 9800)]);
    track(stiff, [[300, { o: 1, y: 0 }], [squeeze - 100, { sy: 1 }, OUT], [squeeze + 60, { sy: 1.120, sx: 0.900 }, SOFT], [squeeze + 260, { sy: 1.070, sx: 0.930 }], ...range(4, (one): Key => [squeeze + 600 + one * 520, { r: one % 2 ? 0 : 3 }, SOFT]), [3700, { r: 0 }], [3701, { o: 0 }]]);
    track(calm, [[3700, { o: 0, sy: 1.070, sx: 0.930 }], [3701, { o: 1 }, SOFT], [thaws, { sy: 1.020, sx: 0.980 }, SOFT], [back, { sy: 0.980, sx: 1.020, r: 3 }], [back + 1, { o: 0 }]]);
    // The paw is still there, but it does not know any more what for.
    const paw = calm.querySelector<SVGGElement>('.arm')!;
    paw.style.transformOrigin = '33.6px 34.6px';
    paw.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: 0.300 }, { transform: 'rotate(16deg)', offset: 0.550 }, { transform: 'rotate(10deg)', offset: 0.700 }, { transform: 'rotate(38deg)' }], { delay: 3700, duration: back - 3700, easing: 'ease-in-out', fill: 'both' });
    track(melts, [[back, { o: 0, r: 3, sy: 0.980 }], [back + 1, { o: 1 }, SOFT], [back + 350, { r: -5, sy: 1.030 }, SOFT], [back + 700, { r: -3, sy: 1 }, SOFT], ...gentle(back + 700, 9800)]);
    for (const index of range(6, (one) => one)) {
      const at = back + 400 + index * 330;
      const love = p.prop(svg('0 0 30 28', heart), mid + (index % 2 ? 1 : -1) * big * (0.340 + (index % 3) * 0.050), h * 0.070, h * 0.066, foot - big * 0.560);
      track(love, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 260, { s: 1.100 }, SOFT], [Math.min(9900, at + 1500), { y: -h * 0.200, o: 0, r: index % 2 ? 14 : -14 }]]);
    }
    p.voice('meow4', squeeze + 40, 1.200);
    p.say('squeak', squeeze);
    p.voice('meow3', 2700, 0.800, 0.300);
    p.voice('purr', thaws, 0.900, 0.400);
    p.voice('trill1', back + 100);
    p.voice('purr', back + 700, 0.700, 0.800);
  }],
  show: { shapes: ['heart', 'paw'], colors: ['#ff7a90', '#e0785c', '#cfe0f0', '#ffd45c'] },
};
export default day;
