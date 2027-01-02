/** Asteroid Day: rocks tumble in, tiles break in halves and halves of halves till they are dust; a rock with a small worried face heads for Earth, and a big paw sends it round the sun. */
import { IN, OUT, SOFT, cover, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat } from '../../ui/pets';

const ROCK = '<path d="M14 24 C22 8 42 2 58 8 C76 12 92 28 90 48 C92 66 80 84 62 90 C44 96 22 90 12 74 C2 58 4 38 14 24 Z" fill="#9c8c84" stroke="#34282c" stroke-width="3.400" stroke-linejoin="round"/><g fill="#7c6c68" stroke="#54464a" stroke-width="2"><ellipse cx="30" cy="26" rx="9" ry="7"/><ellipse cx="74" cy="32" rx="7" ry="8"/><ellipse cx="24" cy="70" rx="7" ry="6"/><ellipse cx="66" cy="78" rx="9" ry="5"/></g>';
const WHOLE = 'polygon(0% 0%, 100% 0%, 50% 50%, 0% 0%, 0% 0%, 50% 50%, 0% 100%, 0% 0%)';
const BROKEN = 'polygon(14% 0%, 94% 0%, 54% 40%, 14% 0%, 0% 14%, 40% 54%, 0% 94%, 0% 14%)';

const day: DayScene = {
  reload: [5400, (b) => {
    const { top, width, height } = b.box;
    const bands = 3;
    const band = height / bands;
    const size = Math.min(band * 0.900, width * 0.520);
    const [first, each] = [450, 520];
    const reachAcross = width / 2 + b.view.width / 2 + size;
    const hits = (index: number, x: number) => { const way = index % 2 ? -1 : 1; return first + index * each + (0.500 + (way * (x - b.mid.x)) / (reachAcross * 2)) * 1100; };
    for (const index of range(bands, (one) => one)) {
      const way = index % 2 ? -1 : 1;
      const y = top + (index + 0.500) * band;
      const rock = b.prop(svg('0 0 96 96', ROCK), b.mid.x, y, size, size);
      rock.style.zIndex = '6';
      const start = first + index * each;
      track(rock, [[start, { x: -way * reachAcross, y: -band * 0.500, r: 0 }], [start + 1100, { x: way * reachAcross, y: band * 0.500, r: way * 540 }]]);
      b.say('whoosh', start + 100);
      b.say('boom', start + 480);
    }
    for (const tile of b.tiles) {
      const index = Math.min(bands - 1, Math.floor((tile.y - top) / band));
      const way = index % 2 ? -1 : 1;
      const hit = hits(index, tile.x) - 40;
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: hit, duration: 1, fill: 'forwards' });
      const again = Math.max(hit + 700, 2350 + b.random() * 350);
      const dust = again + 450 + b.random() * 300;
      const from = Math.sign(tile.y - (top + (index + 0.500) * band)) || 1;
      for (const half of [0, 1]) {
        const piece = cover(tile, `inset:0;background:linear-gradient(135deg, #8c7c6c, #6c5c50);${half ? 'rotate:180deg;' : ''}`);
        piece.animate([{ clipPath: WHOLE }, { clipPath: BROKEN }], { delay: again, duration: 160, fill: 'both', easing: OUT });
        const side = half ? 1 : -1;
        const [fx, fy] = [side * (0.200 + b.random() * 0.350) * b.size + way * b.size * 0.300, from * (0.150 + b.random() * 0.450) * b.size + side * b.size * 0.150];
        const drift = { x: fx * 1.700 + (b.random() - 0.500) * b.size, y: fy * 1.900 + (b.random() - 0.500) * b.size };
        track(piece, [[hit - 1, { o: 0 }], [hit, { o: 1, x: 0, y: 0, r: 0 }, OUT], [hit + 300, { x: fx, y: fy, r: side * (20 + b.random() * 50) }, SOFT], [again, { x: fx * 1.150, y: fy * 1.150 }, OUT], [again + 300, { ...drift, r: side * (80 + b.random() * 80) }, SOFT], [dust, { s: 1 }, IN], [dust + 350, { s: 0.280 }, SOFT], [dust + 1300, { x: drift.x + width * (0.200 + b.random() * 0.400), y: drift.y - b.size * (0.500 + b.random() * 2), s: 0.100, o: 0.900 }], [dust + 1400, { o: 0 }]]);
      }
    }
    b.say('crackle', 2450, 2800, 3200);
    b.say('gust', 3700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(circle at 50% 36%, #3c2458, #0c0a28 62%)');
    for (const one of range(phone ? 44 : 90, (each) => each)) {
      const size = h * (0.008 + (one % 4) * 0.004);
      const star = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.500" fill="#fff8e0"/></svg>', ((one * 0.755) % 1) * w, size, size, p.floor - ((one * 0.570) % 1) * h);
      if (one % 3 === 0) track(star, range(6, (each): Key => [each * 1900 + (one % 7) * 80, { o: (each + one) % 2 ? 1 : 0.300 }, SOFT]));
    }
    const sun = { x: mid, y: p.floor - h * 0.590, size: h * (phone ? 0.230 : 0.270) };
    const orbit = { x: Math.min(w * 0.400, h * 0.700), y: h * 0.120 };
    const path = p.prop(`<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="50" rx="98" ry="48" fill="none" stroke="#c8b8f0" stroke-width="1.600" stroke-dasharray="6 6" vector-effect="non-scaling-stroke" opacity="0.600"/></svg>`, sun.x, orbit.x * 2, orbit.y * 2, sun.y + orbit.y);
    path.style.transformOrigin = '50% 50%';
    const [near, swat, rounds] = [3500, 4100, 5000];
    track(path, [[rounds + 300, { s: 0.700, o: 0 }, OUT], [rounds + 1200, { s: 1, o: 1 }]]);
    const glow = p.prop(`<svg viewBox="0 0 200 200" aria-hidden="true"><g class="rays" style="transform-origin:100px 100px">${range(12, (one) => `<path d="M100 14 L108 40 H92 Z" fill="#ffb83c" transform="rotate(${one * 30} 100 100)"/>`).join('')}</g><circle cx="100" cy="100" r="54" fill="#ffd44c" stroke="#f08c1c" stroke-width="5"/><path d="M78 92 q7 -8 14 0 M108 92 q7 -8 14 0 M84 112 q16 14 32 0" fill="none" stroke="#8c4408" stroke-width="5" stroke-linecap="round"/><circle cx="74" cy="110" r="7" fill="#ff9c5c"/><circle cx="126" cy="110" r="7" fill="#ff9c5c"/></svg>`, sun.x, sun.size * 1.800, sun.size * 1.800, sun.y + sun.size * 0.900);
    glow.style.zIndex = '3';
    glow.querySelector('.rays')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(120deg)' }], { duration: 10000, fill: 'both' });
    // Earth, with everybody on it. It fills the foot of the page.
    const ball = h * 1.050;
    const earth = p.prop(svg('0 0 200 200', '<circle cx="100" cy="100" r="98" fill="#8cd8ff" opacity="0.250"/><circle cx="100" cy="100" r="92" fill="#4ca0d8" stroke="#1c4870" stroke-width="2.600"/><path d="M50 30 C70 14 92 22 90 38 C100 46 84 58 70 56 C62 70 44 62 42 48 C36 42 40 36 50 30 Z M118 22 C138 20 160 36 168 54 C160 64 146 54 138 58 C126 54 112 42 118 22 Z M100 66 C112 60 124 70 118 82 C106 88 96 78 100 66 Z" fill="#6cb85c" stroke="#2c6c30" stroke-width="2"/><path d="M60 22 q14 -8 26 -2 M128 34 q14 0 22 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.800"/>'), mid, ball, ball, p.floor + ball * 0.790);
    earth.style.zIndex = '5';
    earth.style.transformOrigin = '50% 50%';
    track(earth, [[0, { r: 0 }], [9950, { r: 18 }]]);
    const ground = p.floor - h * 0.170;
    // The paw is under it: whoever it belongs to lives on the other side and heard it coming.
    const { fur, line } = catCoat(MOWZER);
    const arm = h * 0.170;
    const long = h * 0.900;
    const paw = p.prop(reach(fur, line, Math.round((long / arm) * 40)), mid - h * 0.110, arm, long, p.floor + long - h * 0.330);
    paw.style.zIndex = '4';
    paw.style.transformOrigin = '50% 70%';
    track(paw, [[near - 500, { y: h * 0.400, r: 16 }, OUT], [near, { y: h * 0.060, r: 20 }, SOFT], [swat - 120, { y: h * 0.050, r: 26 }, IN], [swat, { y: -h * 0.020, r: 6 }, OUT], [swat + 220, { y: 0, r: -22 }, SOFT], [swat + 700, { r: -12 }, SOFT], [swat + 1100, { y: h * 0.060, r: 0 }, IN], [swat + 1700, { y: h * 0.450 }]]);
    const worried = '<path d="M30 45 L42 39 M68 45 L56 39" stroke="#241820" stroke-width="3.600" stroke-linecap="round"/><circle cx="39" cy="52" r="6.500" fill="#fff" stroke="#241820" stroke-width="2.200"/><circle cx="59" cy="52" r="6.500" fill="#fff" stroke="#241820" stroke-width="2.200"/><circle cx="40" cy="54" r="3" fill="#241820"/><circle cx="58" cy="54" r="3" fill="#241820"/><path d="M42 68 q7 -7 14 0" fill="none" stroke="#241820" stroke-width="3.200" stroke-linecap="round"/><path d="M78 44 q6 8 1 12 q-6 -2 -1 -12" fill="#8cd8ff" stroke="#2c6c9c" stroke-width="1.600"/>';
    const glad = '<path d="M33 50 q6 -8 12 0 M53 50 q6 -8 12 0" fill="none" stroke="#241820" stroke-width="3.600" stroke-linecap="round"/><path d="M38 60 q11 14 22 0 Z" fill="#c84c5c" stroke="#241820" stroke-width="2.600" stroke-linejoin="round"/>';
    const size = h * 0.150;
    // Down, and it would rather not. It did not choose the way.
    const hit = { x: -h * 0.030, y: ground - h * 0.120 - sun.y };
    const come: Key[] = [[600, { x: -w * 0.500 - size, y: -h * 0.420, s: 0.500, r: -14 }], [1500, { x: -w * 0.360, y: -h * 0.250, s: 0.650, r: 10 }], [2400, { x: -w * 0.250 , y: -h * 0.020, s: 0.850, r: -12 }], [3300, { x: -w * 0.120, y: hit.y * 0.660, s: 1, r: 12 }], [swat, { ...hit, s: 1.100, r: -8 }]];
    const turns = 1.550;
    const steps = 30;
    const begin = -0.180;
    const go = (step: number) => { const angle = (begin + (turns * step) / steps) * Math.PI * 2; return { x: Math.cos(angle) * orbit.x, y: Math.sin(angle) * orbit.y, deep: Math.sin(angle) }; };
    const spin = (step: number): Key => { const { x, y, deep } = go(step); return [rounds + (step / steps) * (9950 - rounds), { x, y, s: 0.860 + deep * 0.260, r: Math.sin(step) * 8 }]; };
    // In front of the sun it is before it, and behind it is behind: two of it, and one is always hidden.
    for (const layer of ['front', 'back'] as const) {
      const tail = layer === 'front' ? svg('0 0 96 96', `<g class="worried">${ROCK}${worried}</g><g class="glad">${ROCK}${glad}</g>`) : svg('0 0 96 96', `${ROCK}${glad}`);
      const rock = p.prop(tail, sun.x, size, size, sun.y + size / 2);
      rock.style.transformOrigin = '50% 50%';
      rock.style.zIndex = layer === 'front' ? '6' : '2';
      if (layer === 'front') {
        rock.querySelector('.worried')!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: swat + 350, duration: 1, fill: 'both' });
        rock.querySelector('.glad')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: swat + 350, duration: 1, fill: 'both' });
      }
      const seen = (step: number) => (go(step).deep >= 0 ? 'front' : 'back') === layer;
      const keys: Key[] = layer === 'front' ? [...come, [swat + 1, {}, OUT]] : [[0, { o: 0 }], [rounds - 1, { o: 0 }]];
      for (const step of range(steps + 1, (one) => one)) { const [at, pose] = spin(step); const shown = seen(step) ? 1 : 0; keys.push([at, { ...pose, o: shown }]); const next = step < steps ? (seen(step + 1) ? 1 : 0) : shown; if (next !== shown) keys.push([at + 1, { o: next }]); }
      if (layer === 'front' && !seen(0)) { const last = keys.findIndex(([at]) => at === rounds); keys.splice(last, 0, [rounds - 1, { ...go(0), s: 0.900, r: 0, o: 1 }]); }
      track(rock, keys);
    }
    // It leaves a little light where it has been.
    for (const one of range(18, (each) => each)) {
      const step = one * 1.600 + 1;
      const { x, y, deep } = go(step);
      const at = rounds + (step / steps) * (9950 - rounds) + 60;
      const spark = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 L12.400 7.600 L20 10 L12.400 12.400 L10 20 L7.600 12.400 L0 10 L7.600 7.600 Z" fill="#c4f0ff"/></svg>', sun.x + x, h * 0.050, h * 0.050, sun.y + y + h * 0.025);
      spark.style.zIndex = deep >= 0 ? '5' : '2';
      spark.style.transformOrigin = '50% 50%';
      if (at < 9500) track(spark, [[at, { s: 0 }, OUT], [at + 200, { s: 1 }, SOFT], [at + 900 > 9990 ? 9990 : at + 900, { s: 0, r: 90 }]]);
    }
    p.say('whoosh', 700, swat + 50);
    p.voice('kitten1', 1700);
    p.voice('kitten2', 3100, 1.200);
    p.say('spook', 2500);
    p.say('stomp', swat);
    p.say('theremin', rounds + 300);
    p.voice('trill1', rounds + 1500);
    p.voice('purr', 8300);
  }],
  show: { shapes: ['star', 'spark', 'paw'], colors: ['#ffd44c', '#4ca0d8', '#9c8c84', '#c4f0ff'] },
};
export default day;
