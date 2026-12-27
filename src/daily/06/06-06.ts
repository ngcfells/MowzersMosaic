/** Yo-Yo Day: a yo-yo walks the dog down the columns, and the tiles wind up on its string; a yo-yo is thrown over the moon, hangs a while asleep, and comes back with the moon. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catSitSvg, sitShoulder } from '../../ui/pets';

const YOYO = '<circle cx="50" cy="50" r="47" fill="#e8405c" stroke="#5c1024" stroke-width="4"/><circle cx="50" cy="50" r="34" fill="none" stroke="#fff" stroke-width="5"/><path d="M50 26 L56 42 L73 43 L60 54 L64 71 L50 61 L36 71 L40 54 L27 43 L44 42 Z" fill="#ffd84c" stroke="#5c1024" stroke-width="2.400" stroke-linejoin="round"/>';
/** The moon, 100 x 100, with the face of somebody who was asleep a moment ago. */
const moon = (awake: boolean) => `<circle cx="50" cy="50" r="46" fill="#fff4c4" stroke="#c8a858" stroke-width="2.600"/><g fill="#ecd894"><circle cx="24" cy="34" r="8"/><circle cx="74" cy="72" r="10"/><circle cx="68" cy="22" r="6"/><circle cx="30" cy="78" r="5"/></g>${awake ? '<circle cx="38" cy="48" r="5.500" fill="#fff" stroke="#6a5424" stroke-width="2.200"/><circle cx="62" cy="48" r="5.500" fill="#fff" stroke="#6a5424" stroke-width="2.200"/><circle cx="38" cy="49" r="2.400" fill="#3c2c0c"/><circle cx="62" cy="49" r="2.400" fill="#3c2c0c"/><ellipse cx="50" cy="66" rx="5" ry="6" fill="#8a5c34"/>' : '<path d="M32 48 q6 5 12 0 M56 48 q6 5 12 0 M42 63 q8 7 16 0" fill="none" stroke="#6a5424" stroke-width="3" stroke-linecap="round"/>'}`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height, bottom } = b.box;
    const drops = Math.min(4, b.cols);
    const lane = width / drops;
    const [start, end] = [350, 5000];
    const each = (end - start) / drops;
    const big = Math.min(lane * 0.700, height * 0.180);
    const low = Math.min(bottom, b.view.height - big * 0.300) - big * 0.500;
    const high = -big;
    const string = b.prop('', 0, 0, 3, 100);
    string.style.background = '#8a6a5c';
    string.style.zIndex = '4';
    string.style.transformOrigin = '50% 0';
    const yoyo = b.prop(`<div class="turn" style="position:absolute;inset:0">${svg('0 0 100 100', YOYO)}</div>`, 0, 0, big);
    yoyo.style.zIndex = '7';
    yoyo.querySelector('.turn')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 420, iterations: Infinity });
    const keys: Key[] = [];
    const threads: Key[] = [];
    const rope = (y: number) => Math.max(0.010, y / 100);
    for (const index of range(drops, (one) => one)) {
      const at = start + index * each;
      const x0 = left + index * lane + big * 0.350;
      const x1 = left + (index + 1) * lane - big * 0.350;
      // Down; along the floor, as a dog would walk; and up with everything.
      const steps: [number, number, number, string?][] = [[0, x0, high, IN], [0.240, x0, low, SOFT], [0.310, x0 + (x1 - x0) * 0.250, low - big * 0.120, SOFT], [0.380, x0 + (x1 - x0) * 0.500, low, SOFT], [0.450, x0 + (x1 - x0) * 0.750, low - big * 0.120, SOFT], [0.520, x1, low, IN], [0.960, x1, high]];
      for (const [part, x, y, easing] of steps) {
        keys.push([at + part * each, { x, y }, easing]);
        threads.push([at + part * each, { x, y: 50, sy: rope(y) }, easing]);
      }
      for (const tile of b.tiles) {
        if (Math.min(drops - 1, Math.floor((tile.x - left) / lane)) !== index) continue;
        const along = (tile.x - left - index * lane) / lane;
        // The way back is slow, then fast: it takes each row as it comes by it.
        const passes = at + each * (0.520 + 0.440 * Math.max(0, (low - tile.y) / (low - high)) ** 0.620);
        const hit = at + each * (0.240 + along * 0.280);
        track(tile.el, [[hit, { x: 0, y: 0, r: 0, s: 1 }, OUT], [hit + 90, { y: -b.size * 0.200, r: along > 0.500 ? 8 : -8 }, SOFT], [Math.max(hit + 100, passes - 160), { y: 0, r: 0 }, IN], [Math.max(hit + 200, passes), { x: x1 - tile.x + (b.random() - 0.500) * big * 0.200, r: 200, s: 0.420 }, IN], [Math.max(hit + 201, at + each * 0.965), { y: high - tile.y - big * 0.200, r: 700 }]]);
      }
      b.say('whoosh', at + 60);
      b.say('tok', at + each * 0.240, at + each * 0.380);
      b.say('swish', at + each * 0.600);
    }
    track(yoyo, keys);
    track(string, threads);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#1c2458, #4c5498 75%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const night = (seed: number) => range(phone ? 18 : 40, (one) => `<circle cx="${((one * 61.800 + seed) % 100).toFixed(1)}" cy="${((one * 37 + seed * 3) % 78).toFixed(1)}" r="${(0.180 + (one % 3) * 0.090).toFixed(2)}" fill="#fff"/>`).join('');
    p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${night(7)}</svg>`, mid, w, h);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V70 C80 30 160 20 240 40 C310 56 360 70 400 62 V100 Z" fill="#2c4468" stroke="#1c2c48" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>', mid, w, h * 0.260);
    const lit = p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V70 C80 30 160 20 240 40 C310 56 360 70 400 62 V100 Z" fill="#6c94a8" stroke="#1c2c48" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>', mid, w, h * 0.260);
    const span = Math.min(w, h * 1.500);
    const tall = h * 0.360;
    const catX = mid - span * 0.260;
    const foot = p.floor - h * 0.130;
    const moonSize = h * 0.260;
    const high = { x: mid + span * 0.190, y: p.floor - h * 0.680 };
    const lands = { x: mid + span * (phone ? 0.230 : 0.160), y: foot - moonSize * 0.420 };
    // The cat's paw is where the string begins.
    const paw = { x: catX + ((44 - 25) / 64) * tall, y: foot - ((64 - 22) / 64) * tall };
    const coat = catCoat(0);
    const arms = catArm(coat, sitShoulder(1), [44, 22]);
    p.prop(catSitSvg(0, 'happy', 'up', { front: 'left' }).replace(/<\/svg>$/, `${arms}</svg>`), catX, tall * 0.780, tall, foot);
    const [throws, over, sleeps, tugs, home] = [1300, 2300, 5400, 5900, 7400];
    const size = h * 0.110;
    const moonBox = p.prop(`<div class="asleep" style="position:absolute;inset:0">${svg('0 0 100 100', moon(false))}</div><div class="awake" style="position:absolute;inset:0">${svg('0 0 100 100', moon(true))}</div>`, high.x, moonSize, moonSize, high.y + moonSize / 2);
    moonBox.style.transformOrigin = '50% 50%';
    const from = { x: high.x - lands.x, y: high.y - lands.y };
    track(moonBox, [[tugs - 200, { x: 0, y: 0, r: 0, s: 1 }, OUT], [tugs, { r: 9 }, SOFT], [tugs + 200, { r: -7, x: moonSize * 0.040 }, SOFT], [tugs + 350, { r: 0, x: 0 }, IN], [home, { x: -from.x, y: -from.y, s: 1.050, sy: 0.880 }, OUT], [home + 180, { y: -from.y - h * 0.060, sy: 1.040 }, IN], [home + 400, { y: -from.y, sy: 0.950 }, OUT], [home + 520, { sy: 1, s: 1 }, SOFT], [8600, { r: 0 }, SOFT], [9100, { r: -10 }, SOFT], [9900, { r: -6 }]]);
    const eyes: [number, number][] = [[0, 0], [tugs - 100, 0], [tugs, 1], [home + 900, 1], [home + 1000, 0], [10000, 0]];
    for (const [name, on] of [['.awake', 1], ['.asleep', 0]] as const) moonBox.querySelector(name)!.animate(eyes.map(([at, open]) => ({ offset: at / 10000, opacity: open === on ? 1 : 0 })), { duration: 10000, fill: 'both' });
    track(lit, [[tugs, { o: 0 }, IN], [home, { o: 1 }]]);
    // The yo-yo: up, round behind the moon, and down on the far side, where it sleeps on its string.
    const top = { x: high.x, y: high.y - moonSize * 0.500 };
    const hang = { x: high.x + moonSize * 0.530, y: high.y + moonSize * 0.750 };
    const spots = range(13, (one) => {
      const part = one / 12;
      // Up to the moon's crown at an even pace, then quickly past its edge, so that it falls behind and not in front.
      const x = part < 0.620 ? paw.x + (top.x - paw.x) * (part / 0.620) : top.x + (hang.x - top.x) * Math.min(1, (part - 0.620) / 0.170);
      const y = part < 0.620 ? paw.y + (top.y - size - paw.y) * Math.sin((part / 0.620) * (Math.PI / 2)) : top.y - size + (hang.y - top.y + size) * ((part - 0.620) / 0.380) ** 1.800;
      return { x, y };
    });
    const yoyo = p.prop(`<div class="turn" style="position:absolute;inset:0">${svg('0 0 100 100', YOYO)}</div>`, 0, size, size, size / 2);
    yoyo.style.zIndex = '5';
    yoyo.querySelector('.turn')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 500, iterations: Infinity });
    const loose = { x: paw.x + h * 0.010, y: paw.y + size * 0.900 };
    const back = { x: lands.x + moonSize * 0.530, y: lands.y + moonSize * 0.300 };
    track(yoyo, [[300, { ...loose }, SOFT], [700, { y: loose.y + h * 0.180 }, SOFT], [1100, { y: loose.y }, IN], ...spots.map(({ x, y }, index): Key => [throws + (index / 12) * (over - throws), { x, y }]), ...range(6, (one): Key => [over + 150 + one * 500, { x: hang.x + (one % 2 ? -1 : 1) * h * 0.016 * (1 - one / 7) }, SOFT]), [sleeps, { x: hang.x }, SOFT], [tugs, { x: hang.x - h * 0.030, y: hang.y - h * 0.050 }, SOFT], [tugs + 350, { x: hang.x, y: hang.y - h * 0.030 }, IN], [home, { x: back.x, y: back.y }, OUT], [home + 300, { y: foot - size * 0.400 }, SOFT], [home + 900, { x: Math.min(back.x + size * 0.600, w - size * 0.600) }]]);
    // The string is drawn anew as it goes: from the paw over the moon's crown to the yo-yo.
    const strings = p.prop(`<svg viewBox="0 0 ${w.toFixed(0)} ${(p.floor + 1).toFixed(0)}" aria-hidden="true" style="overflow:visible"><path class="up" d="M${paw.x.toFixed(1)} ${paw.y.toFixed(1)} Q${((paw.x + top.x) / 2 - h * 0.030).toFixed(1)} ${(top.y + h * 0.060).toFixed(1)} ${(top.x - moonSize * 0.250).toFixed(1)} ${(top.y + moonSize * 0.060).toFixed(1)} C${top.x.toFixed(1)} ${(top.y - moonSize * 0.070).toFixed(1)} ${(hang.x - moonSize * 0.060).toFixed(1)} ${(top.y + moonSize * 0.020).toFixed(1)} ${hang.x.toFixed(1)} ${high.y.toFixed(1)} L${hang.x.toFixed(1)} ${hang.y.toFixed(1)}" fill="none" stroke="#fff" stroke-width="2.200" pathLength="1" stroke-dasharray="1.010" stroke-dashoffset="1.010"/></svg>`, mid, w, p.floor + 1, p.floor);
    strings.querySelector('.up')!.animate([{ strokeDashoffset: 1.010, offset: 0 }, { strokeDashoffset: 0.360, offset: 0.620 }, { strokeDashoffset: 0.180, offset: 0.800 }, { strokeDashoffset: 0, offset: 1 }], { delay: throws, duration: over - throws, fill: 'both' });
    track(strings, [[tugs + 350, { o: 1 }], [tugs + 420, { o: 0 }]]);
    // While it comes, the string is one straight line that gets shorter.
    const pull = p.prop('', 0, 2.400, 100, 50);
    pull.style.background = '#fff';
    pull.style.transformOrigin = '50% 0';
    track(pull, [[tugs + 349, { o: 0 }], ...range(9, (one): Key => { const part = (one / 8) ** 1.800; const spot = { x: high.x + (lands.x - high.x) * part, y: high.y + (lands.y - high.y) * part }; const [dx, dy] = [spot.x - moonSize * 0.350 - paw.x, spot.y - paw.y]; return [tugs + 350 + (one / 8) * (home - tugs - 350), { o: one === 8 ? 0 : 1, x: paw.x, y: paw.y + 49, r: (Math.atan2(dy, dx) * 180) / Math.PI - 90, sy: Math.hypot(dx, dy) / 100 }]; })]);
    const Z = (at: number, x: number, y: number, s: number) => {
      const letter = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 H16 L4 16 H16" fill="none" stroke="#d8e0ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>', x, h * 0.050 * s, h * 0.050 * s, y);
      track(letter, [[at, { o: 0, y: 0 }], [at + 200, { o: 1 }], [at + 1100, { y: -h * 0.080, x: h * 0.030 }], [at + 1300, { o: 0 }]]);
    };
    const beside = hang.x + size * (phone ? -1.100 : 0.700);
    Z(over + 500, beside, hang.y - size * 0.200, 0.700);
    Z(over + 1100, beside + size * 0.100, hang.y - size * 0.300, 0.900);
    Z(over + 1700, beside, hang.y - size * 0.300, 1.100);
    p.say('swish', 500, throws, tugs);
    p.say('whoosh', throws + 200, tugs + 500);
    p.say('hum', over + 200);
    p.say('thud', home);
    p.say('tok', home + 400);
    p.voice('meow4', tugs - 100);
    p.voice('trill2', home + 700);
    p.voice('purr', 8600);
  }],
  show: { shapes: ['star', 'dot', 'spark'], colors: ['#e8405c', '#ffd84c', '#fff4c4', '#6c94e8'] },
};
export default day;
