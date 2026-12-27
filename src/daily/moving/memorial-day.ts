/** Memorial Day: small flags are set in rows, one by one, and the tiles fade behind them; an empty chair on a porch, evening, and somebody lights the lamp beside it. */
import { OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catSitSvg, sitShoulder } from '../../ui/pets';

/** One small flag on its stick, 40 x 60: the union at the staff, seven red stripes and six white. */
const flag = svg('0 0 40 60', `<path d="M4 2 V59" stroke="#8a6a3c" stroke-width="2.200" stroke-linecap="round"/><circle cx="4" cy="2.500" r="2.200" fill="#d8b04c"/><path d="M5 5 H37 V24.500 H5 Z" fill="#fff"/>${range(7, (one) => `<path d="M5 ${5 + one * 3} H37 V${6.5 + one * 3} H5 Z" fill="#b8283c"/>`).join('')}<path d="M5 5 H18 V15.500 H5 Z" fill="#28386c"/><g fill="#fff">${range(12, (one) => `<circle cx="${7 + (one % 4) * 3}" cy="${7 + Math.floor(one / 4) * 3.200}" r="0.750"/>`).join('')}</g><path d="M5 5 H37 V24.500 H5 Z" fill="none" stroke="#5c5464" stroke-width="0.900"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    // A field of them: as many as can be told apart, and each has its own moment.
    const across = Math.max(4, Math.min(6, b.cols));
    const down = Math.max(4, Math.min(8, Math.round((height / width) * across)));
    const [wide, tall] = [width / across, height / down];
    const [start, end] = [500, 3500];
    const sets = (one: number, two: number) => start + ((two * across + one) / (across * down)) * (end - start);
    const size = Math.min(tall * 0.92, wide * 1.3);
    for (const tile of b.tiles) {
      const one = Math.min(across - 1, Math.floor((tile.x - left) / wide));
      const two = Math.min(down - 1, Math.floor((tile.y - top) / tall));
      const at = sets(one, two) + 350;
      track(tile.el, [[at, { o: 1 }, SOFT], [at + 900, { o: 0 }]]);
    }
    for (const two of range(down, (index) => index)) {
      for (const one of range(across, (index) => index)) {
        const at = sets(one, two);
        const small = b.prop(flag, left + (one + 0.5) * wide + size * 0.2, top + (two + 0.5) * tall, size * 0.667, size);
        small.style.transformOrigin = '10% 98%';
        const lift = (one + two) * 45;
        track(small, [[at, { y: -size * 0.28, o: 0 }, OUT], [at + 260, { y: 0, o: 1 }], [at + 261, { r: 0 }, SOFT], [4000 + lift * 0.5, { r: 0 }, SOFT], [4300 + lift * 0.5, { r: 2.500 }, SOFT], [4600 + lift * 0.5, { r: 0, o: 1 }, SOFT], [Math.max(5300, 5000 + lift * 0.5), { o: 0 }]]);
      }
      b.say('tok', sets(0, two) + 240);
    }
    b.say('gust', 3900);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#2c3460, #6a5a88 52%, #d8907c 84%, #f0b48c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    for (const index of range(phone ? 12 : 26, (one) => one)) {
      const star = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#fff8e0"/></svg>', ((index * 0.618) % 1) * w, 3 + (index % 3), 3 + (index % 3), p.floor - h * (0.62 + ((index * 37) % 34) / 100));
      track(star, [[2400 + index * 170, { o: 0 }, SOFT], [3600 + index * 170, { o: 0.850 }]]);
    }
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 C80 26 150 46 220 34 C290 22 350 40 400 28 V100 Z" fill="#5c5478"/><path d="M0 100 V70 C110 56 260 74 400 58 V100 Z" fill="#48486a"/></svg>', mid, w, h * 0.42, p.floor - h * 0.1);
    // The porch: a wall with a window at one side, posts and a rail before the hills, a roof over all.
    const deck = p.floor - h * 0.14;
    const span = Math.min(w, h * 1.9);
    const edge = mid - span / 2;
    const wall = span * 0.36;
    const right = edge + span;
    const wallMid = right - wall / 2 + (w - right) / 2;
    const wallWide = w - (right - wall);
    p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 V100 H0 Z" fill="#7c84a4"/>${range(13, (one) => `<path d="M0 ${one * 8} H100" stroke="#646c8c" stroke-width="1.600" vector-effect="non-scaling-stroke"/>`).join('')}<path d="M0 0 V100" stroke="#e4e0ec" stroke-width="9" vector-effect="non-scaling-stroke"/></svg>`, wallMid, wallWide, h * 0.76, deck);
    const pane = Math.min(wall * 0.6, h * 0.26);
    p.prop(svg('0 0 80 100', '<path d="M4 4 H76 V92 H4 Z" fill="#3c4468" stroke="#e4e0ec" stroke-width="6"/><path d="M40 4 V92 M4 48 H76" stroke="#e4e0ec" stroke-width="4"/><path d="M8 8 H36 C34 28 26 40 8 46 Z M72 8 H44 C46 28 54 40 72 46 Z" fill="#a8a0b8" opacity="0.500"/><path d="M0 92 H80 V99 H0 Z" fill="#e4e0ec"/>'), right - wall * 0.42, pane, pane * 1.25, deck - h * 0.24);
    p.prop(`<svg viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V16 H0 Z" fill="#4c4460"/><path d="M0 14 H400 V24 H0 Z" fill="#d0cce0"/></svg>`, mid, w, h * 0.09, deck - h * 0.73);
    const boards = phone ? 7 : 16;
    p.prop(`<svg viewBox="0 0 ${boards * 40} 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H${boards * 40} V60 H0 Z" fill="#8c7484"/><path d="M0 0 H${boards * 40} V7 H0 Z" fill="#a48c9c"/><path d="${range(boards, (one) => { const x = (one + 0.5) * 40; return `M${x} 7 L${x + (x - boards * 20) * 0.18} 60`; }).join(' ')}" stroke="#6a5466" stroke-width="2"/></svg>`, mid, w, h * 0.15);
    const railWide = w - wallWide;
    const pales = Math.max(5, Math.round(railWide / (h * 0.055)));
    p.prop(`<svg viewBox="0 0 ${pales * 10} 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 H${pales * 10} V11 H0 Z M0 50 H${pales * 10} V56 H0 Z ${range(pales, (one) => `M${one * 10 + 3.500} 10 h3 v41 h-3 Z`).join(' ')}" fill="#d0cce0"/></svg>`, railWide / 2, railWide, h * 0.2, deck + 2);
    const post = p.prop('', railWide * (phone ? 0.09 : 0.32), h * 0.035, h * 0.74, deck + 2);
    post.style.background = 'linear-gradient(90deg, #e4e0ec, #b8b4cc)';
    // Dark over everything, but not over the light that is to come.
    const dusk = p.prop('', mid, w * 1.02, h * 1.4, p.floor + 2);
    dusk.style.background = '#10142c';
    track(dusk, [[600, { o: 0.050 }, SOFT], [3600, { o: 0.460 }, SOFT], [5200, { o: 0.360 }]]);
    const chairX = phone ? mid - span * 0.22 : mid - span * 0.08;
    const tableX = chairX + h * (phone ? 0.27 : 0.3);
    const glow = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="daily-porch-glow"><stop offset="0" stop-color="#ffe0a0" stop-opacity="0.950"/><stop offset="0.400" stop-color="#ffc878" stop-opacity="0.420"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#daily-porch-glow)"/></svg>', tableX, h * 1.15, h * 1.15, deck - h * 0.27 + h * 0.575);
    glow.style.transformOrigin = '50% 50%';
    const lit = 4700;
    const glowing: Key[] = [[lit, { o: 0, s: 0.3 }, OUT], [lit + 900, { o: 0.900, s: 1 }, SOFT]];
    for (const step of range(5, (one) => one)) glowing.push([lit + 1700 + step * 800, { o: step % 2 ? 0.920 : 0.820, s: step % 2 ? 1 : 0.970 }, SOFT]);
    track(glow, glowing);
    // The chair: a blanket folded over its back, a cap on the seat. It has rocked, and it comes to rest.
    const tall = h * 0.46;
    const chair = p.prop(svg('0 0 100 120', '<path d="M6 106 C28 122 74 122 96 104" fill="none" stroke="#5c3c28" stroke-width="5.500" stroke-linecap="round"/><path d="M26 112 L24 8 M78 112 L76 70" stroke="#7a5438" stroke-width="6" stroke-linecap="round"/><path d="M20 6 C30 0 34 2 36 8 L40 70 H28 Z" fill="#8c6444" stroke="#4c2c1c" stroke-width="2.200" stroke-linejoin="round"/><path d="M26 66 H82 V75 H26 Z" fill="#9c7450" stroke="#4c2c1c" stroke-width="2.200" stroke-linejoin="round"/><path d="M34 46 H80 C84 46 84 52 80 52 H36 Z M74 52 V67" fill="#8c6444" stroke="#4c2c1c" stroke-width="2.600" stroke-linejoin="round"/><path d="M15 30 L14 36 M19 30 L18.500 36 M23 30 V36" stroke="#d8c8a8" stroke-width="1.600" stroke-linecap="round"/><path d="M13 30 L17 6 C22 -3 34 -3 38 5 L25 30 Z" fill="#8c4c44" stroke="#4c2420" stroke-width="2" stroke-linejoin="round"/><path d="M29 55 L29.500 61 M34 55 L34.500 61 M39 54.500 L39.500 60.500 M44 54 L44.500 60 M49 53.500 L49.500 59.500" stroke="#d8c8a8" stroke-width="1.600" stroke-linecap="round"/><path d="M21 5 C26 -4 37 -2 40 6 L52 53 L27 56 Z" fill="#b0645a" stroke="#4c2420" stroke-width="2" stroke-linejoin="round"/><path d="M23 18 L43 16 M25 34 L47 31.500 M26.500 48 L50.500 45 M29 1 L35 55 M35 0.500 L44 54" stroke="#ecd0a8" stroke-width="1.800"/>'), chairX, tall * 0.833, tall, deck + h * 0.05);
    track(chair, [[300, { r: 3 }, SOFT], ...range(5, (one): Key => [1000 + one * 720, { r: [-2.600, 2, -1.300, 0.600, 0][one]! }, SOFT])]);
    p.prop(svg('0 0 70 70', '<path d="M12 12 L18 68 M58 12 L52 68 M16 44 H54" stroke="#6a4830" stroke-width="5" stroke-linecap="round"/><path d="M2 4 H68 V13 H2 Z" fill="#9c7450" stroke="#4c2c1c" stroke-width="2.400" stroke-linejoin="round"/>'), tableX, h * 0.21, h * 0.21, deck + h * 0.045);
    const lampFoot = deck - h * 0.145;
    p.prop(svg('0 0 50 80', '<path d="M10 78 H40 L36 62 H14 Z" fill="#b08c4c" stroke="#5c4418" stroke-width="2.400" stroke-linejoin="round"/><path d="M15 62 C4 48 6 30 16 22 H34 C44 30 46 48 35 62 Z" fill="#f4f0e0" fill-opacity="0.300" stroke="#e8e4f0" stroke-width="2"/><path d="M14 22 H36 L32 12 H18 Z" fill="#b08c4c" stroke="#5c4418" stroke-width="2.400" stroke-linejoin="round"/><path d="M12 22 C-4 4 54 4 38 22" fill="none" stroke="#5c4418" stroke-width="2.200" transform="translate(0 -6)"/>'), tableX, h * 0.125, h * 0.2, lampFoot);
    const flame = p.prop(svg('0 0 20 34', '<path d="M10 0 C18 12 19 20 16 27 C13 34 7 34 4 27 C1 20 4 12 10 0 Z" fill="#ffb03c"/><path d="M10 12 C14 19 14 25 10 30 C6 25 6 19 10 12 Z" fill="#fff6c8"/>'), tableX, h * 0.036, h * 0.061, lampFoot - h * 0.045);
    track(flame, [[lit, { s: 0, o: 0 }], [lit + 10, { o: 1 }, OUT], [lit + 350, { s: 1.200 }, SOFT], ...range(8, (one): Key => [lit + 800 + one * 540, { s: 1, sy: one % 2 ? 1.080 : 0.920, r: one % 2 ? 3 : -3 }, SOFT])]);
    // It comes along the wall, lights it, and stays. It does not take the chair.
    const coat = catCoat(1);
    const own = h * (phone ? 0.31 : 0.36);
    const place = tableX + h * (phone ? 0.19 : 0.23);
    const MATCH = '<path d="M1 25 L-6 21" stroke="#d8b888" stroke-width="1.6" stroke-linecap="round"/><path class="match" d="M-6.500 21 C-10 18 -8 13 -6.500 10 C-4 13 -3 18 -6.500 21 Z" fill="#ffc04c"/>';
    const lights = p.prop(catSitSvg(1, 'calm', 'up', { front: 'right' }).replace(/<\/svg>$/, `${MATCH}${catArm(coat, sitShoulder(-1), [2, 26])}</svg>`), place, own * 0.78, own, deck + h * 0.075);
    const stays = p.prop(catSitSvg(1, 'calm'), place, own * 0.78, own, deck + h * 0.075);
    const from = w - place + own;
    track(lights, [[2300, { x: from }, SOFT], ...range(6, (one): Key => [2300 + (one + 1) * 330, { x: from * (1 - (one + 1) / 6), y: one % 2 ? 0 : -h * 0.008 }]), [lit + 500, { o: 1 }], [lit + 900, { o: 0 }]]);
    track(stays, [[lit + 450, { o: 0 }], [lit + 700, { o: 1 }], [lit + 1300, { r: 0 }, SOFT], [lit + 2300, { r: -4 }]]);
    lights.querySelector('.match')!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: lit + 250, duration: 200, fill: 'both' });
    p.say('candle', lit);
    p.say('crackle', lit + 60);
    p.say('gust', 700, 7200);
  }],
  show: { calm: true, still: true, shapes: ['dot'], colors: ['#ffe0a0', '#fff6c8'] },
};
export default day;
