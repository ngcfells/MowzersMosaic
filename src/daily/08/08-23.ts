/** Ride the Wind Day: cats hold sheets by the corners, a gust comes, and the tiles go along as ballast that is dropped; a glider goes up in a slow spiral above a warm field, passing a hawk, who nods. */
import { patched } from '../../ui/coat-marks';
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { tailRoot } from '../../ui/tabby-marks';
import { MOWZER, catCoat } from '../../ui/pets';

/** A cat hanging by both front paws, seen from in front: 60 x 80, the paws at the top corners. */
const hanger = (paint: number) => { const { fur, line, mark, muzzle, marks } = catCoat(paint); const arms = 'M23 34 C16 26 10 16 8 6 M37 34 C44 26 50 16 52 6'; const legs = 'M24 60 C22 66 20 70 18 75 M36 60 C38 66 40 70 42 75'; return `<path d="M30 62 C30 74 42 72 42 80" fill="none" stroke="${line}" stroke-width="6" stroke-linecap="round"/><path d="M30 62 C30 74 42 72 42 80" fill="none" stroke="${marks?.tail ?? fur}" stroke-width="3" stroke-linecap="round"/><path d="${arms} ${legs}" fill="none" stroke="${line}" stroke-width="10" stroke-linecap="round"/><path d="${arms} ${legs}" fill="none" stroke="${fur}" stroke-width="6.400" stroke-linecap="round"/><path d="M19 38 C19 30 41 30 41 38 C44 50 42 64 30 65 C18 64 16 50 19 38 Z" fill="${fur}" stroke="${line}" stroke-width="2"/>${patched('M19 38 C19 30 41 30 41 38 C44 50 42 64 30 65 C18 64 16 50 19 38 Z', marks?.sit, `stroke="${line}" stroke-width="2"`, 'translate(7 6) scale(0.92)')}${tailRoot('M30 62 C30 74 42 72 42 80', 3, marks?.tail ?? fur, 24, '', marks?.tail ? 12 : 0)}${muzzle && !marks?.noBib ? `<ellipse cx="30" cy="51" rx="6.600" ry="9" fill="${muzzle}"/>` : ''}<path d="M17 24 L16 9 L25 15 H35 L44 9 L43 24 C45 34 38 39 30 39 C22 39 15 34 17 24 Z" fill="${fur}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>${patched('M17 24 L16 9 L25 15 H35 L44 9 L43 24 C45 34 38 39 30 39 C22 39 15 34 17 24 Z', marks?.face, `stroke="${line}" stroke-width="2" stroke-linejoin="round"`, 'translate(30 26) scale(14 13)')}${mark ? `<path d="M30 16 V21 M25 17 L26 21 M35 17 L34 21" stroke="${mark}" stroke-width="2" stroke-linecap="round"/>` : ''}<path d="M21 26 q3 -4 6 0 M33 26 q3 -4 6 0" fill="none" stroke="${paint === 2 || paint === 3 ? '#f0e8d8' : '#17120f'}" stroke-width="1.800" stroke-linecap="round"/><path d="M28 30 H32 L30 32.500 Z" fill="#e88c94"/><path d="M27 34 q3 3 6 0" fill="none" stroke="${paint === 2 || paint === 3 ? '#f0e8d8' : '#17120f'}" stroke-width="1.500" stroke-linecap="round"/>`; };

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const [arrive, gust, lift] = [150, 1500, 1900];
    const count = Math.max(2, Math.min(4, Math.round(width / 130)));
    const wide = width / count;
    const colors = ['#ff8c7c', '#8cd0e8', '#ffe07c', '#b4dc8c'];
    // Each has a sheet by two corners, and a share of the board tied to its feet.
    const flight = (one: number): { at: number; x: number; y: number; r: number }[] => { const sway = one % 2 ? 1 : -1; return [
      { at: lift + one * 170, x: 0, y: 0, r: 0 }, { at: lift + 500 + one * 170, x: sway * wide * 0.080, y: -height * 0.050, r: 7 }, { at: lift + 1000 + one * 170, x: wide * 0.100, y: -height * 0.120, r: -5 },
      { at: lift + 1500 + one * 170, x: wide * 0.250, y: -height * 0.240, r: 8 }, { at: lift + 2000 + one * 170, x: wide * 0.550, y: -height * 0.480, r: 4 }, { at: Math.min(5540, lift + 3000 + one * 170), x: width * 0.700 + b.view.width * 0.250, y: -height * 1.500, r: 14 },
    ]; };
    for (const tile of b.tiles) {
      const own = b.random();
      const one = Math.min(count - 1, Math.floor((tile.x - left) / wide));
      const path = flight(one);
      // From below they go first; it is the lowest that is the heaviest.
      const drops = lift + one * 170 + 350 + ((bottom - tile.y) / height) * 1500 + own * 260;
      const until = path.filter(({ at }) => at < drops);
      const [before, after] = [until.at(-1)!, path[until.length]!];
      const part = (drops - before.at) / (after.at - before.at);
      const mix = (from: number, to: number) => from + (to - from) * part;
      const now = { x: mix(before.x, after.x), y: mix(before.y, after.y) };
      track(tile.el, [[gust, { x: 0 }, SOFT], [gust + 200, { x: b.size * 0.200, r: 4 }, SOFT], [lift, { x: 0, r: 0 }], ...until.slice(1).map(({ at, x, y }): Key => [at, { x, y }]), [drops, { ...now, r: 0 }, IN], [Math.min(5570, drops + 750), { x: now.x + own * b.size * 2 - b.size, y: b.view.height - tile.y + b.size * 2, r: own * 300 - 150 }]]);
    }
    for (const one of range(count, (index) => index)) {
      const x = left + (one + 0.500) * wide;
      const size = Math.min(wide * 1.080, height * 0.340);
      const y = b.box.top + size * 0.520 + height * 0.110;
      const rider = b.prop(`<svg viewBox="0 0 120 160" aria-hidden="true" overflow="visible"><g class="sheet" style="transform-origin:60px 70px"><path d="M8 66 C2 34 24 4 60 4 C96 4 118 34 112 66 C104 54 92 52 84 62 C76 50 66 50 60 58 C54 50 44 50 36 62 C28 52 16 54 8 66 Z" fill="${colors[one]!}" stroke="#4c3c4c" stroke-width="3" stroke-linejoin="round"/><path d="M60 5 C46 20 38 40 36 60 M60 5 C74 20 82 40 84 60" fill="none" stroke="#fff" stroke-width="3" opacity="0.800"/></g><path d="M9 65 L38 90 M111 65 L82 90" stroke="#4c3c4c" stroke-width="2"/><g transform="translate(30 82)">${hanger([0, 5, 2, 4][one]!)}</g></svg>`, x, y, size, size * 1.333);
      rider.style.zIndex = '6';
      rider.querySelector('.sheet')!.animate([{ transform: 'scale(0.700, 0.400)', offset: 0 }, { transform: 'scale(0.700, 0.400)', offset: 0.270, easing: 'ease-out' }, { transform: 'scale(1.080, 1.080)', offset: 0.330, easing: 'ease-in-out' }, { transform: 'scale(0.980, 1)', offset: 0.420, easing: 'ease-in-out' }, { transform: 'scale(1.030, 1.030)', offset: 0.700, easing: 'ease-in-out' }, { transform: 'scale(1, 1)' }], { duration: 5600, fill: 'both' });
      track(rider, [[arrive + one * 120, { y: -height * 0.900, o: 1 }, OUT], [arrive + 600 + one * 120, { y: height * 0.030 }, SOFT], [arrive + 800 + one * 120, { y: 0 }], [gust, { y: 0 }, SOFT], ...flight(one).map(({ at, x: dx, y: dy, r }): Key => [at, { x: dx, y: dy, r }, SOFT])]);
    }
    for (const one of range(8, (index) => index)) { const puff = b.prop(svg('0 0 100 20', '<path d="M2 12 H74 C90 12 90 -2 78 2" fill="none" stroke="#a8c4d8" stroke-width="4" stroke-linecap="round"/>'), b.mid.x, b.box.top + ((one * 0.570) % 1) * height, width * 0.500, width * 0.100); puff.style.zIndex = '7'; const at = gust - 100 + one * 330; track(puff, [[at, { x: -b.view.width * 0.800, o: 0 }], [at + 60, { o: 1 }], [at + 800, { x: b.view.width * 0.800 }]]); }
    b.say('gust', gust, gust + 1200, gust + 2400);
    b.voice('meow3', gust + 250, 1.200, 0.500);
    b.voice('trill2', lift + 1500);
    b.say('tok', 2700, 3000, 3300, 3700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const sky = p.sky('linear-gradient(#3c94d8, #a4dcf4 60%, #f4f4cc)');
    sky.style.isolation = 'isolate';
    const L = '#2c3444';
    // The field gets smaller; that is how one notices.
    const field = p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24 C100 6 300 6 400 24 V200 H0 Z" fill="#a4cc6c"/><path d="M0 60 L120 34 L190 52 L60 110 L0 120 Z M200 50 L300 32 L400 54 V90 L300 92 Z" fill="#ecd06c"/><path d="M80 116 L210 60 L290 100 L180 190 Z" fill="#7cb458"/><path d="M300 104 L400 100 V190 L250 196 Z" fill="#d8b05c"/><path d="M190 14 C180 70 260 110 200 200" fill="none" stroke="#f4ecd4" stroke-width="7" vector-effect="non-scaling-stroke"/><path d="M96 82 h16 v12 h-16 Z M118 88 h12 v10 h-12 Z M330 66 h16 v12 h-16 Z" fill="#fff" stroke="#8c4434" stroke-width="2"/><path d="M94 82 l10 -9 l10 9 Z M328 66 l10 -9 l10 9 Z" fill="#c8543c"/><g fill="#4c8c44">${[[40, 40], [54, 44], [250, 46], [264, 42], [360, 140], [376, 150], [140, 168], [30, 150], [44, 160], [310, 170]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join('')}</g></svg>`, mid, w * 1.900, h * 0.900, p.floor + h * 0.080);
    field.style.zIndex = '1';
    track(field, [[0, { y: 0, s: 1 }, SOFT], [9000, { y: h * 0.330, s: 0.800 }]]);
    for (const one of range(phone ? 5 : 9, (index) => index)) { const cloud = p.prop(svg('0 0 120 50', '<path d="M10 44 C-2 44 0 26 16 26 C18 10 40 6 50 18 C62 2 92 6 92 24 C114 22 118 44 100 44 Z" fill="#fff"/>'), w * ((one * 0.755 + 0.100) % 1), h * (0.200 + (one % 3) * 0.090), h * (0.083 + (one % 3) * 0.037), p.floor - h * (0.350 + ((one * 0.570) % 1) * 0.650)); cloud.style.zIndex = one % 3 === 2 ? '5' : '1'; cloud.style.opacity = '0.900'; track(cloud, [[0, { y: -h * 0.200, o: 0.900 }], [10000, { y: h * (one % 3 === 2 ? 0.900 : 0.420) }]]); }
    // Round and up, round and up: near us it is large and goes one way, and far off small, the other.
    const rounds = 4;
    const [starts, ends] = [200, 9900];
    const steps = 80;
    const far = Math.min(w * 0.330, h * 0.560);
    const place = (time: number) => { const part = (time - starts) / (ends - starts); const a = part * rounds * Math.PI * 2 + 0.600; const depth = Math.cos(a); return { x: Math.sin(a) * far, y: -part * h * 0.600 + depth * h * 0.055, s: 0.720 + 0.280 * depth, way: depth, bank: -14 * Math.sin(a) }; };
    const wide = h * 0.460;
    const base = p.floor - h * 0.120;
    const pilot = catCoat(MOWZER);
    const head = `<path d="M-9 2 L-10 -10 L-3 -5 H3 L10 -10 L9 2 C10 9 5 12 0 12 C-5 12 -10 9 -9 2 Z" fill="${pilot.fur}" stroke="${pilot.line}" stroke-width="1.600" stroke-linejoin="round"/><path d="M-11 -1 H11" stroke="#5c3c24" stroke-width="3"/><circle cx="-4" cy="0" r="3.400" fill="#c4ecfc" stroke="${L}" stroke-width="1.500"/><circle cx="4" cy="0" r="3.400" fill="#c4ecfc" stroke="${L}" stroke-width="1.500"/><path d="M-3 7 q3 3 6 0" fill="none" stroke="${L}" stroke-width="1.400" stroke-linecap="round"/>`;
    const glider = p.prop(svg('0 0 200 80', `<path d="M42 40 L22 16 L34 15 L56 38 Z" fill="#e8504c" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><path d="M118 40 L74 12 L86 10 L136 38 Z" fill="#e4ecf4" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><path d="M20 40 C60 30 120 26 160 34 C178 38 186 46 178 50 C150 58 90 54 20 44 Z" fill="#fff" stroke="${L}" stroke-width="2.800" stroke-linejoin="round"/><g transform="translate(150 28) scale(1.150)">${head}</g><path d="M132 38 C136 20 166 20 172 40 Z" fill="#a4dcf4" fill-opacity="0.450" stroke="${L}" stroke-width="2.200"/><path d="M30 42 C80 50 140 52 178 48" fill="none" stroke="#e8504c" stroke-width="3.600"/><path d="M106 44 L62 76 L78 78 L130 48 Z" fill="#fff" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><path d="M70 71 L84 74" stroke="#e8504c" stroke-width="6"/><path d="M22 44 L8 50 L20 50 L36 46 Z" fill="#fff" stroke="${L}" stroke-width="2.200" stroke-linejoin="round"/>`).replace('<svg ', '<svg overflow="visible" '), mid, wide, wide * 0.400, base);
    glider.style.zIndex = '4';
    glider.style.transformOrigin = '50% 50%';
    track(glider, range(steps + 1, (one): Key => { const time = starts + (one / steps) * (ends - starts); const { x, y, s, way, bank } = place(time); const turn = Math.abs(way) < 0.150 ? 0.150 * Math.sign(way || 1) : Math.max(-1, Math.min(1, way * 1.700)); return [time, { x, y, s, sx: turn, r: bank * Math.sign(turn) * -0.500 - 4 * Math.sign(turn) }]; }));
    // The hawk has been up here since the morning. It has seen all sorts.
    const meets = 5600;
    const spot = place(meets);
    const hawkX = Math.max(-w * 0.500 + h * 0.150, Math.min(w * 0.500 - h * 0.150, (spot.x > 0 ? -1 : 1) * far * 0.300));
    const hawk = p.prop(svg('0 0 160 80', `<g class="wing" style="transform-origin:74px 42px"><path d="M74 38 C50 14 24 8 4 16 L16 22 L6 26 L20 31 L10 36 L28 40 C44 48 62 50 76 48 Z" fill="#a8703c" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/></g><g class="wing two" style="transform-origin:92px 42px"><path d="M88 38 C108 14 134 6 156 14 L144 20 L154 25 L140 30 L150 35 L132 39 C118 47 100 50 88 48 Z" fill="#b87c44" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/></g><path d="M64 60 L58 78 L72 74 L80 80 L88 74 L102 78 L96 60 Z" fill="#c8543c" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/><path d="M68 40 C66 58 74 68 80 68 C88 68 96 58 94 40 Z" fill="#f4e0c0" stroke="${L}" stroke-width="2.600"/><path d="M74 50 v4 M81 54 v4 M88 50 v4" stroke="#8c5c30" stroke-width="2.600" stroke-linecap="round"/><g class="head" style="transform-origin:81px 40px"><circle cx="81" cy="28" r="14" fill="#a8703c" stroke="${L}" stroke-width="2.600"/><path d="M70 23 L79 26 M92 23 L83 26" stroke="${L}" stroke-width="3" stroke-linecap="round"/><circle cx="75" cy="28" r="2.600" fill="#ffe05c" stroke="${L}" stroke-width="1.200"/><circle cx="87" cy="28" r="2.600" fill="#ffe05c" stroke="${L}" stroke-width="1.200"/><path d="M77 32 H85 L81 41 Z" fill="#ffb43c" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/></g>`).replace('<svg ', '<svg overflow="visible" '), mid + hawkX, h * 0.340, h * 0.170, base + spot.y - h * 0.020);
    hawk.style.zIndex = '3';
    track(hawk, [[meets - 2600, { y: -h * 0.500, x: w * 0.300, o: 0 }], [meets - 2599, { o: 1 }, SOFT], [meets - 900, { x: 0, y: 0, r: -4 }, SOFT], [meets - 200, { r: 3 }, SOFT], [meets + 500, { r: -3, y: h * 0.010 }, SOFT], [meets + 1300, { r: 2, y: 0 }, IN], [meets + 3300, { x: -w * 0.400, y: h * 0.700 }]]);
    hawk.querySelectorAll('.wing').forEach((wing, index) => wing.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${index ? -9 : 9}deg)` }], { duration: 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }));
    hawk.querySelector('.head')!.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(7px)', offset: 0.350 }, { transform: 'translateY(7px)', offset: 0.550 }, { transform: 'translateY(0)' }], { delay: meets, duration: 800, easing: 'ease-in-out' });
    // The air that carries it can be seen, if one is a bird.
    for (const one of range(6, (index) => index)) { const ring = p.prop(svg('0 0 200 50', '<path d="M20 34 C-10 14 60 2 110 6 C176 10 206 30 160 40 C130 47 90 46 70 42" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="16 9"/>'), mid, far * 2.300, far * 0.580, p.floor - h * 0.060); ring.style.zIndex = '2'; const at = 100 + one * 1500; track(ring, [[at, { y: 0, o: 0, s: 0.700 }], [at + 500, { o: 0.650 }], [at + 2600, { y: -h * 0.650, o: 0, s: 1 }]]); }
    p.say('gust', 300, 2700, 5200, 7600);
    p.voice('trill1', 1500);
    p.say('cheep', meets - 700, meets + 250);
    p.voice('meow1', meets + 900, 1, 0.500);
    p.voice('purr', 8600);
  }],
  show: { shapes: ['paper', 'leaf', 'star'], colors: ['#fff', '#e8504c', '#a4dcf4', '#ecd06c'] },
};
export default day;
