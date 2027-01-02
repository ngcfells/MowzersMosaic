/** World UFO Day: overnight, rings and spirals are pressed into the field, and by morning the tiles lie flat; a saucer asks a farm cat the way, gets a yawn, and flies the way the tail points. */
import { IN, OUT, SOFT, cover, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [grows, begins, morning, goes] = [150, 900, 3700, 4500];
    // Wheat, from above, and night over it.
    const across = Math.min(width, height);
    const rings = [
      { x: b.mid.x, y: top + height * 0.460, r: across * 0.360, at: begins, ms: 1300 },
      { x: left + width * 0.220, y: top + height * 0.160, r: across * 0.120, at: begins + 1300, ms: 350 },
      { x: left + width * 0.780, y: top + height * 0.160, r: across * 0.120, at: begins + 1600, ms: 350 },
      { x: left + width * 0.780, y: top + height * 0.800, r: across * 0.120, at: begins + 1900, ms: 350 },
      { x: left + width * 0.220, y: top + height * 0.800, r: across * 0.120, at: begins + 2200, ms: 350 },
    ];
    for (const tile of b.tiles) {
      const lean = b.random() * 3;
      const straw = cover(tile, `inset:-1.500px;background:repeating-linear-gradient(${(84 + lean).toFixed(1)}deg, #d8a83c 0 2px, #f0c860 2px 5px, #c08c28 5px 6px)`);
      const at = grows + (1 - (tile.y - top) / height) * 300 + b.random() * 120;
      track(straw, [[at, { o: 0 }], [at + 260, { o: 1 }]]);
      const ring = rings.find((one) => Math.hypot(tile.x - one.x, tile.y - one.y) < one.r + b.size * 0.300);
      let pressed = false;
      if (ring) {
        const [dx, dy] = [tile.x - ring.x, tile.y - ring.y];
        const far = Math.hypot(dx, dy) / ring.r;
        const turn = Math.atan2(dy, dx);
        // The large one is a spiral: some of it stands, so that there is something to see.
        const arm = ring === rings[0] ? ((turn / (Math.PI * 2) + far * 2.200) % 1 + 1) % 1 : 0;
        pressed = ring !== rings[0] ? far > 0.500 || far < 0.250 : arm < 0.550 || far > 0.920;
        if (pressed) {
          const when = ring.at + (ring === rings[0] ? far * 0.700 + ((turn + Math.PI) / (Math.PI * 2)) * 0.300 : (turn + Math.PI) / (Math.PI * 2)) * ring.ms;
          const flat = document.createElement('div');
          flat.style.cssText = `position:absolute;inset:0;background:repeating-linear-gradient(${((turn * 180) / Math.PI).toFixed(0)}deg, #fbe8a8 0 3px, #ecd080 3px 6px)`;
          straw.append(flat);
          flat.animate([{ opacity: 0 }, { opacity: 1 }], { delay: when, duration: 160, fill: 'both' });
          track(tile.el, [[when, { s: 1 }, IN], [when + 110, { s: 0.940 }], [goes, { sy: 1, y: 0 }, IN], [goes + 500 + b.random() * 200, { sy: 0, y: b.size * 0.500 }]]);
        }
      }
      // By morning the rest has lain down too, to see what was so good about it.
      if (!pressed) { const lies = morning + 150 + b.random() * 360; track(tile.el, [[lies, { sy: 1, y: 0 }, IN], [lies + 260, { sy: 0.300, y: b.size * 0.350 }], [goes, {}, IN], [goes + 400 + b.random() * 200, { sy: 0, y: b.size * 0.500 }]]); }
    }
    const night = b.prop('<div style="position:absolute;inset:0;border-radius:6px;background:linear-gradient(#0c1444, #1c2458)"></div>', b.mid.x, b.mid.y, width + 6, height + 6);
    night.style.zIndex = '5';
    track(night, [[grows + 200, { o: 0 }], [begins - 100, { o: 0.620 }], [morning, { o: 0.620 }, SOFT], [morning + 500, { o: 0 }]]);
    // A lamp that goes round where nobody is.
    const wide = across * 0.440;
    const ship = b.prop(svg('0 0 120 120', '<circle cx="60" cy="60" r="58" fill="#c4ffb8" opacity="0.220"/><circle cx="60" cy="60" r="36" fill="#7c88a8" stroke="#1c2040" stroke-width="3"/><circle cx="60" cy="60" r="18" fill="#a8f0dc" stroke="#1c2040" stroke-width="3"/><path d="M50 54 C52 48 58 46 62 48" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g class="lamps" style="transform-origin:60px 60px" fill="#fff06c" stroke="#1c2040" stroke-width="1.800"><circle cx="60" cy="31" r="4"/><circle cx="85" cy="46" r="4"/><circle cx="85" cy="74" r="4"/><circle cx="60" cy="89" r="4"/><circle cx="35" cy="74" r="4"/><circle cx="35" cy="46" r="4"/></g>'), 0, 0, wide, wide);
    ship.style.zIndex = '7';
    ship.querySelector('.lamps')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 900, iterations: Infinity });
    const big = rings[0]!;
    track(ship, [[begins - 500, { x: -wide, y: -wide }, OUT], [begins, { x: big.x, y: big.y }], ...range(16, (one): Key => { const turn = -Math.PI + ((one + 1) / 16) * Math.PI * 6; const far = ((one + 1) / 16) * big.r * 0.900; return [begins + ((one + 1) / 16) * big.ms, { x: big.x + Math.cos(turn) * far, y: big.y + Math.sin(turn) * far }]; }), ...rings.slice(1).map(({ x, y, at }): Key => [at + 170, { x, y }, SOFT]), [begins + 2600, {}, IN], [morning - 50, { x: b.view.width + wide, y: -wide }]]);
    b.say('theremin', begins - 400, begins + 1500);
    b.say('hum', begins + 200, begins + 900);
    b.say('swish', begins + 400, begins + 1000);
    b.say('cheep', morning + 200, morning + 600);
    b.say('rattle', goes);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#101848, #4c4c90 70%, #a878a0)');
    const span = Math.min(w, h * 1.700);
    for (const one of range(phone ? 26 : 56, (each) => each)) {
      const size = h * (0.010 + (one % 3) * 0.005);
      const star = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.500" fill="#fff8d8"/></svg>', ((one * 0.755) % 1) * w, size, size, p.floor - h * (0.360 + ((one * 0.570) % 1) * 0.600));
      if (one % 2) track(star, range(6, (each): Key => [each * 1900 + (one % 7) * 90, { o: (each + one) % 4 < 2 ? 1 : 0.300 }, SOFT]));
    }
    p.prop(hills('#3c5c3c', '#2c4838'), mid, w, h * 0.340);
    const barnX = mid - span * (phone ? 0.300 : 0.340);
    p.prop(svg('0 0 120 100', '<path d="M84 98 V26 C84 14 110 14 110 26 V98 Z" fill="#b8c0cc" stroke="#241c30" stroke-width="3"/><path d="M84 42 H110 M84 60 H110 M84 78 H110" stroke="#7c8494" stroke-width="2.400"/><path d="M6 98 V44 L20 22 L46 10 L72 22 L86 44 V98 Z" fill="#b83c34" stroke="#2c0c10" stroke-width="3" stroke-linejoin="round"/><path d="M30 98 V62 H62 V98 Z M30 62 L62 98 M62 62 L30 98" fill="#8c2824" stroke="#fff0e0" stroke-width="3"/><path d="M36 32 H56 V48 H36 Z" fill="#ffd87c" stroke="#fff0e0" stroke-width="3"/>'), barnX, h * 0.420, h * 0.350, p.floor - h * 0.190);
    // A post by a road. It has sat there every evening for years, and nobody has asked it anything.
    const postX = mid + span * (phone ? 0.080 : 0.060);
    const tall = h * 0.300;
    const seat = p.floor - h * 0.260;
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 H400 M0 40 H400" stroke="#241810" stroke-width="7" vector-effect="non-scaling-stroke"/><path d="M0 20 H400 M0 40 H400" stroke="#9c7850" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>', mid, w, h * 0.170, p.floor - h * 0.060);
    for (const one of range(phone ? 3 : 7, (each) => each - (phone ? 1 : 3))) p.prop('<svg viewBox="0 0 20 80" preserveAspectRatio="none" aria-hidden="true"><path d="M2 80 V6 L10 1 L18 6 V80 Z" fill="#9c7850" stroke="#241810" stroke-width="2.600"/></svg>', postX + one * h * 0.330, h * 0.060, h * 0.250, p.floor - h * 0.020);
    const coat = catCoat(MOWZER);
    // The tail is its own thing: it hangs from the post, and it knows more than the cat does.
    const tail = p.prop(svg('0 0 100 24', `<path d="M8 12 H84" stroke="${coat.line}" stroke-width="19" stroke-linecap="round"/><path d="M8 12 H84" stroke="${coat.fur}" stroke-width="13" stroke-linecap="round"/><path d="M34 7 V17 M50 7 V17 M66 7 V17" stroke="${coat.tabby!.stripe}" stroke-width="5" stroke-linecap="round"/>`), postX + h * 0.130 + h * 0.040, h * 0.260, h * 0.062, seat + h * 0.010);
    tail.style.transformOrigin = '8% 50%';
    tail.style.zIndex = '3';
    const [comes, asks, yawns, points, leaves] = [900, 2700, 4000, 5500, 6700];
    track(tail, [[0, { r: 74 }, SOFT], ...range(5, (one): Key => [600 + one * 800, { r: one % 2 ? 82 : 66 }, SOFT]), [points, { r: 74 }, OUT], [points + 450, { r: -40 }, SOFT], [points + 620, { r: -30 }, SOFT], [points + 780, { r: -34 }], [leaves + 700, { r: -34 }, SOFT], [leaves + 1400, { r: 74 }, SOFT], [leaves + 2100, { r: 84 }, SOFT], [9900, { r: 68 }]]);
    const pose = (mood: 'calm' | 'happy', extra = '') => { const one = p.prop(catSitSvg(MOWZER, mood, 'up', { tail: false }).replace(/<\/svg>$/, `${extra}</svg>`), postX, tall * 0.780, tall, seat); one.style.zIndex = '4'; return one; };
    const awake = pose('calm');
    const yawn = pose('happy', '<path d="M20.500 24 C21 21.500 29 21.500 29.500 24 C31 31 28 33 25 33 C22 33 19 31 20.500 24 Z" fill="#7c2430" stroke="#7a3c08" stroke-width="1.300"/><path d="M22 31 C23 28.500 27 28.500 28 31 C27 32.500 23 32.500 22 31 Z" fill="#ff8c94"/><path d="M22 23.600 l0.800 2 l0.800 -2 M26.400 23.600 l0.800 2 l0.800 -2" fill="#fff"/>');
    const asleep = pose('happy');
    track(awake, [[asks - 600, { r: 0 }, SOFT], [asks - 200, { r: 5 }, SOFT], [asks + 300, { r: 0 }], [yawns, { o: 1 }], [yawns + 1, { o: 0 }]]);
    track(yawn, [[yawns, { o: 0 }], [yawns + 1, { o: 1, sy: 1 }, SOFT], [yawns + 500, { sy: 1.090, r: -6 }, SOFT], [yawns + 1050, { sy: 1.060, r: -4 }, SOFT], [points - 100, { sy: 1, r: 0 }], [points - 99, { o: 0 }]]);
    track(asleep, [[points - 100, { o: 0 }], [points - 99, { o: 1, sy: 1 }, SOFT], ...range(5, (one): Key => [points + 700 + one * 800, { sy: one % 2 ? 1 : 1.035 }, SOFT])]);
    // Somebody small, a long way from home, with a map that is the wrong way up.
    const ship = h * (phone ? 0.420 : 0.460);
    const shipX = mid + span * (phone ? -0.060 : -0.160);
    const saucer = p.prop(svg('0 0 160 110', '<path d="M46 52 C46 10 114 10 114 52 Z" fill="#b8f4ec" opacity="0.750" stroke="#1c2040" stroke-width="3"/><g class="pilot"><path d="M66 52 C62 40 66 24 80 24 C94 24 98 40 94 52 Z" fill="#8ce46c" stroke="#1c4c1c" stroke-width="2.600"/><path d="M72 25 L66 14 M88 25 L94 14" stroke="#1c4c1c" stroke-width="2.600" stroke-linecap="round"/><circle cx="66" cy="13" r="3" fill="#ffe04c" stroke="#1c4c1c" stroke-width="1.600"/><circle cx="94" cy="13" r="3" fill="#ffe04c" stroke="#1c4c1c" stroke-width="1.600"/><circle cx="73" cy="36" r="5.500" fill="#fff" stroke="#1c4c1c" stroke-width="1.800"/><circle cx="87" cy="36" r="5.500" fill="#fff" stroke="#1c4c1c" stroke-width="1.800"/><circle class="pupil" cx="74" cy="37" r="2.600" fill="#17120f"/><circle class="pupil" cx="88" cy="37" r="2.600" fill="#17120f"/><path d="M76 46 q4 3 8 0" fill="none" stroke="#1c4c1c" stroke-width="2.200" stroke-linecap="round"/></g><path d="M6 60 C30 44 130 44 154 60 C140 82 20 82 6 60 Z" fill="#98a4c4" stroke="#1c2040" stroke-width="3" stroke-linejoin="round"/><path d="M50 76 C60 86 100 86 110 76" fill="#6c789c" stroke="#1c2040" stroke-width="3"/><g class="lamps" fill="#ffe86c" stroke="#1c2040" stroke-width="2"><circle cx="30" cy="62" r="4.500"/><circle cx="55" cy="67" r="4.500"/><circle cx="80" cy="69" r="4.500"/><circle cx="105" cy="67" r="4.500"/><circle cx="130" cy="62" r="4.500"/></g>'), shipX, ship, ship * 0.688, seat - tall * 0.900);
    saucer.style.zIndex = '5';
    saucer.querySelector('.lamps')!.animate([{ opacity: 1 }, { opacity: 0.300 }, { opacity: 1 }], { duration: 500, iterations: Infinity });
    track(saucer, [[comes, { x: -w, y: -h * 0.200, r: -12 }, OUT], [comes + 900, { x: h * 0.060, y: 0, r: 8 }, SOFT], [comes + 1300, { x: 0, r: 0 }, SOFT], ...range(5, (one): Key => [asks + one * 600, { y: one % 2 ? 0 : -h * 0.025, r: one % 2 ? -3 : 3 }, SOFT]), [points + 200, { y: 0, r: 0 }, SOFT], [points + 700, { r: 12 }, SOFT], [leaves - 100, { r: 0, x: 0 }, SOFT], [leaves + 150, { x: -h * 0.080, y: h * 0.020, r: 10 }, IN], [leaves + 800, { x: w * 0.900 + h * 0.300, y: -h * 0.900, r: -30, s: 0.200 }]]);
    const bubble = (art: string, x: number, foot: number, size: number, from: number, to: number) => { const one = p.prop(svg('0 0 80 60', `<path d="M10 4 H70 C76 4 78 8 78 14 V34 C78 40 74 44 68 44 H34 L22 57 L23 44 H10 C4 44 2 40 2 34 V14 C2 8 4 4 10 4 Z" fill="#fff" stroke="#1c2040" stroke-width="3" stroke-linejoin="round"/>${art}`), x, size, size * 0.750, foot); one.style.zIndex = '6'; one.style.transformOrigin = '26% 96%'; track(one, [[from, { s: 0 }, OUT], [from + 200, { s: 1.100 }, SOFT], [from + 320, { s: 1 }], [to, {}, IN], [to + 150, { s: 0 }]]); };
    bubble('<path d="M14 30 C22 12 32 38 42 20" fill="none" stroke="#5c6ca8" stroke-width="3" stroke-dasharray="4 4"/><path d="M54 14 C54 8 66 8 65 15 C65 20 59 19 59 25 M59 31 v0.500" fill="none" stroke="#d8303c" stroke-width="5" stroke-linecap="round"/>', shipX + ship * 0.420, seat - tall * 0.900 - ship * 0.480, h * 0.220, asks, yawns + 300);
    // It leaves a line behind it. It was the right way; one likes to know that.
    const trail = p.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 98 C30 96 70 60 100 2" fill="none" stroke="#c4ffd8" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 9" vector-effect="non-scaling-stroke"/></svg>', (shipX + w) / 2 + h * 0.040, w - shipX, h * 0.420, seat - tall * 1.100);
    trail.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: leaves + 200, duration: 600, fill: 'both' });
    const wink = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0 L57 43 L100 50 L57 57 L50 100 L43 57 L0 50 L43 43 Z" fill="#e8fff0"/></svg>', w - h * 0.080, h * 0.170, h * 0.170, p.floor - h * 0.760);
    wink.style.transformOrigin = '50% 50%';
    track(wink, [[leaves + 750, { s: 0 }, OUT], [leaves + 950, { s: 1.200, r: 30 }, IN], [leaves + 1300, { s: 0, r: 60 }]]);
    p.say('theremin', comes, leaves);
    p.say('hum', comes + 800);
    p.say('squeak', asks, asks + 250);
    p.voice('meow5', yawns + 100, 0.700);
    p.say('swish', points + 100);
    p.say('coin', points + 700, leaves + 850);
    p.say('whoosh', leaves + 150);
    p.voice('purr', leaves + 1500, 0.800);
  }],
  show: { shapes: ['star', 'spark', 'dot'], colors: ['#8ce46c', '#b8f4ec', '#ffe86c', '#f0943c'] },
};
export default day;
