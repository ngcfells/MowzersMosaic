/** World Elephant Day: a trunk takes hold of the edge of the board and shakes it like a rug; a little elephant holds its mother's tail, she holds her mother's, and so on over the hill. */
import { IN, OUT, SOFT, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#34384c';
const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, bottom, width, height } = b.box;
    const [reaches, takes, shakes, last] = [150, 1100, 1500, 4300];
    // It comes in at the lower right, feels along the edge, and has it.
    const wide = Math.max(width * 0.560, 150);
    const tall = wide * 1.100;
    const trunk = b.prop(svg('0 0 200 220', `<path d="M204 120 C150 128 116 116 96 84 C84 64 66 50 44 52 C30 54 22 64 26 74 C30 82 42 80 46 74 C58 72 62 88 72 106 C96 154 146 184 204 188 Z" fill="#9ca4b8" stroke="${L}" stroke-width="5" stroke-linejoin="round"/><path d="M78 70 C74 78 68 82 62 84 M94 92 C88 100 82 104 74 108 M112 110 C106 120 100 126 90 130 M134 122 C130 134 124 142 114 148 M160 127 C158 142 154 154 146 164 M184 126 C184 144 182 160 176 174" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round" opacity="0.600"/>`), Math.min(right + wide * 0.330, b.view.width - wide * 0.180), bottom - tall * 0.100, wide, tall);
    trunk.style.zIndex = '6';
    trunk.style.transformOrigin = '100% 70%';
    const beats = 6;
    const beat = (last - shakes) / beats;
    const pulls: Key[] = range(beats, (one): Key[] => { const at = shakes + one * beat; const far = 1 + one * 0.250; return [[at, { y: 0, r: 0 }, OUT], [at + beat * 0.400, { y: -height * 0.090 * far, r: 7 }, IN], [at + beat * 0.720, { y: height * 0.030 * far, r: -3 }, SOFT]]; }).flat();
    track(trunk, [[reaches, { x: b.view.width * 0.700 }, OUT], [reaches + 550, { x: width * 0.060, y: -height * 0.060 }, SOFT], [reaches + 750, { y: height * 0.020 }, SOFT], [takes, { x: 0, y: 0 }], ...pulls, [last, { x: 0, y: 0, r: 0 }, IN], [last + 900, { x: b.view.width * 0.900 }]]);
    // A rug: what is done at one end arrives at the other a little later, and larger.
    for (const tile of b.tiles) {
      const own = b.random();
      const far = (right - tile.x) / width;
      const late = far * 330 + ((bottom - tile.y) / height) * 120;
      const hold = 0.350 + far * 0.900;
      const drops = own < 0.720;
      const which = Math.floor(own * 7.300) + 0.500 > beats ? beats - 1 : Math.floor((own / 0.720) * beats);
      const waves: Key[] = range(drops ? Math.min(beats, which + 1) : beats, (one): Key[] => { const at = shakes + one * beat + late; const big = (1 + one * 0.250) * hold; return [[at, { y: 0, r: 0 }, OUT], [at + beat * 0.400, { y: -height * 0.090 * big, r: -9 * hold }, SOFT], [at + beat * 0.720, { y: height * 0.030 * big, r: 7 * hold }, SOFT]]; }).flat();
      // Dust, crumbs, numbers.
      if (drops) { const off = shakes + Math.min(beats - 1, which) * beat + late + beat * 0.720 + 10; track(tile.el, [[takes, { y: 0 }], ...waves, [off, { r: 0 }, OUT], [off + 160, { y: -b.size * 0.900, x: (own - 0.360) * b.size * 2, r: 60 }, IN], [off + 800, { y: b.view.height - tile.y + b.size * 2, x: (own - 0.360) * b.size * 5, r: 220 }]]); }
      else track(tile.el, [[takes, { y: 0 }], ...waves, [last + late, { x: 0, y: 0, r: 0 }, IN], [last + late * 0.600 + 1000, { x: b.view.width * 0.900, y: -height * 0.060 }]]);
    }
    b.say('stomp', reaches + 200, reaches + 600);
    b.say('swish', ...range(beats, (one) => shakes + one * beat));
    b.say('elephant', last + 100);
    if (left < 0) b.say('thud', last);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f4a86c, #ffe8b4 65%)');
    const sun = p.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" fill="#fff4c8"/></svg>', mid + Math.min(w * 0.220, h * 0.500), h * 0.300, h * 0.300, p.floor - h * 0.480);
    track(sun, [[0, { y: 0 }], [10000, { y: h * 0.160 }]]);
    p.prop(hills('#d49c5c', '#e4b47c'), mid, w, h * 0.500);
    // One hill, and a line that comes up one side of it.
    const hillH = h * (phone ? 0.260 : 0.420);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V84 C90 80 130 10 210 8 C290 6 330 60 400 70 V100 Z" fill="#9c7c44" stroke="#54401c" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>', mid, w * 1.020, hillH).style.zIndex = '2';
    const curve = (t: number) => { const pick = (a: number, c1: number, c2: number, z: number, s: number) => a * (1 - s) ** 3 + 3 * c1 * s * (1 - s) ** 2 + 3 * c2 * s * s * (1 - s) + z * s ** 3; const [x, y] = t < 0.500 ? [pick(0, 90, 130, 210, t * 2), pick(84, 80, 10, 8, t * 2)] : [pick(210, 290, 330, 400, t * 2 - 1), pick(8, 6, 60, 70, t * 2 - 1)]; return { x: mid + (x / 400 - 0.500) * w * 1.020, y: p.floor - hillH * (1 - y / 100) }; };
    /** Where the hill is at this x, and how steep. */
    const ground = (x: number) => { let [low, high] = [0, 1]; for (let step = 0; step < 18; step += 1) { const t = (low + high) / 2; if (curve(t).x < x) low = t; else high = t; } const t = (low + high) / 2; const [one, two] = [curve(Math.max(0, t - 0.020)), curve(Math.min(1, t + 0.020))]; const beyond = x < curve(0).x || x > curve(1).x; return { y: curve(t).y, r: beyond ? 0 : (Math.atan2(two.y - one.y, two.x - one.x) * 180) / Math.PI }; };
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    // Facing right, the trunk forward to the next tail; the tail is held out behind.
    const elephant = (tint: string, baby: boolean) => `<svg viewBox="0 0 160 110" aria-hidden="true" overflow="visible"><path d="M24 48 C12 50 4 54 -4 56" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M24 48 C12 50 4 54 -4 56" fill="none" stroke="${tint}" stroke-width="2.800" stroke-linecap="round"/>${[[30, 1], [82, 0]].map(([x, first]) => `<g class="leg" data-first="${first}" style="transform-box:fill-box;transform-origin:50% 0"><path d="M${x} 66 V104 H${x! + 20} V66 Z" fill="${tint}" ${S} style="filter:brightness(0.850)"/></g>`).join('')}<path d="M20 62 C16 26 44 14 72 16 C92 12 108 20 112 40 C114 66 104 78 86 80 H40 C28 80 22 74 20 62 Z" fill="${tint}" ${S}/>${[[42, 0], [94, 1]].map(([x, first]) => `<g class="leg" data-first="${first}" style="transform-box:fill-box;transform-origin:50% 0"><path d="M${x} 66 V104 H${x! + 20} V66 Z" fill="${tint}" ${S}/><path d="M${x! + 5} 102 v-4 M${x! + 10} 102 v-4 M${x! + 15} 102 v-4" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></g>`).join('')}<path d="M96 30 C98 8 134 4 140 28 C142 40 150 50 162 50 L163 58 C146 62 134 54 130 46 C120 60 98 54 96 30 Z" fill="${tint}" ${S}/>${baby ? '' : `<path d="M128 46 C134 50 138 56 146 58" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M128 46 C134 50 138 56 146 58" fill="none" stroke="#fff8e4" stroke-width="3.600" stroke-linecap="round"/>`}<g class="ear" style="transform-box:fill-box;transform-origin:85% 40%"><path d="M112 20 C94 6 74 18 78 40 C80 56 98 62 108 48 Z" fill="${tint}" ${S}/><path d="M104 26 C94 18 84 26 87 38 C89 46 98 50 102 44 Z" fill="#e8a8b4"/></g><circle cx="122" cy="28" r="3" fill="${L}"/><path d="M116 21 q6 -4 11 -1" fill="none" stroke="${L}" stroke-width="2.200" stroke-linecap="round"/></svg>`;
    const sizes = [0.340, 0.320, 0.290, 0.250, 0.170];
    const tints = ['#8c94a8', '#9ca4b8', '#8c94a8', '#a4acc0', '#b4bccc'];
    const unit = phone ? 0.560 : 0.800;
    // From one tail to the next, as far as a trunk goes.
    const spots: number[] = [0];
    for (const one of range(4, (index) => index)) spots.push(spots[one]! - ((sizes[one]! * 0.560 + sizes[one + 1]! * 0.560) * h * unit * 160) / 110);
    const steps = 46;
    const speed = (w * 1.030 - spots[4]! + h * 0.200) / 9300;
    for (const [index, size] of sizes.entries()) {
      const baby = index === 4;
      const tall = h * size * unit;
      const wide = (tall * 160) / 110;
      const one = p.prop(elephant(tints[index]!, baby), 0, wide, tall, p.floor);
      one.style.zIndex = '3';
      // The smallest one lets go once. There was a butterfly.
      const stray = (time: number) => (baby ? (time > 4600 && time < 6900 ? Math.sin(((time - 4600) / 2300) * Math.PI) * h * 0.110 : 0) : 0);
      track(one, range(steps + 1, (step): Key => { const time = (step / steps) * 9900; const x = -h * 0.060 + spots[index]! + speed * time - stray(time); const { y, r } = ground(x); return [time, { x, y: y - p.floor + h * 0.012 - (step % 2 ? 0 : h * 0.006), r: r * 0.900 }]; }));
      one.querySelectorAll<SVGElement>('.leg').forEach((leg) => leg.animate([{ transform: `rotate(${leg.dataset.first === '1' ? 13 : -13}deg)` }, { transform: `rotate(${leg.dataset.first === '1' ? -13 : 13}deg)` }], { duration: baby ? 300 : 460, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }));
      one.querySelector('.ear')!.animate([{ transform: 'rotate(0deg) scaleX(1)' }, { transform: 'rotate(5deg) scaleX(0.820)' }], { duration: 700 + index * 90, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    }
    const seenAt = (time: number) => { const x = -h * 0.060 + spots[4]! + speed * time; return { x, y: ground(x).y - h * 0.170 }; };
    const fly = p.prop('<svg viewBox="0 0 40 30" aria-hidden="true"><g class="wings" style="transform-origin:20px 15px"><path d="M20 15 C10 -2 -2 4 4 14 C-2 24 12 30 20 15 C28 30 42 24 36 14 C42 4 30 -2 20 15 Z" fill="#fff" stroke="#c8502c" stroke-width="2.400" stroke-linejoin="round"/></g><path d="M20 7 V24" stroke="#34384c" stroke-width="3" stroke-linecap="round"/></svg>', 0, h * 0.100, h * 0.075, 0);
    fly.style.zIndex = '4';
    fly.querySelector('.wings')!.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.300)' }], { duration: 130, iterations: Infinity, direction: 'alternate' });
    track(fly, [[3600, { x: w * 0.500, y: p.floor - h * 0.900, o: 0 }], [3700, { o: 1 }, SOFT], ...range(12, (one): Key => { const time = 4400 + one * 260; const spot = seenAt(time); return [time, { x: spot.x - h * 0.070 + (one % 2 ? h * 0.020 : -h * 0.020), y: spot.y - (one % 3) * h * 0.020 - (one > 8 ? (one - 8) * h * 0.070 : 0) }, SOFT]; }), [8200, { x: w * 0.080, y: p.floor - h * 0.950 }]]);
    for (const row of [0, 1]) { const grass = p.prop(`<svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">${range(30, (one) => { const at = 3 + one * 13.400; const high = 14 + ((one * 7 + row * 4) % 5) * 5; return `<path d="M${at - 4} 42 Q${at - 1} ${42 - high * 0.600} ${at + ((one + row) % 3) * 3 - 3} ${42 - high} Q${at + 3} ${42 - high * 0.500} ${at + 4} 42 Z" fill="${row ? '#6c5c2c' : '#84703c'}"/>`; }).join('')}</svg>`, mid, w * 1.040, h * (row ? 0.090 : 0.130)); grass.style.zIndex = '5'; }
    p.say('stomp', ...range(16, (one) => 300 + one * 560));
    p.say('elephant', 2600, 7100);
    p.voice('trill2', 4700, 1.300, 0.300);
    p.say('cheep', 1500, 8600);
  }],
  show: { shapes: ['heart', 'leaf', 'dot'], colors: ['#9ca4b8', '#f4a86c', '#fff4c8', '#9c7c44'] },
};
export default day;
